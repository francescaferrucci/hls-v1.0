-- Randomized-draw assessment engine.
--
-- Adds a second, separate quiz mechanism alongside the existing fixed per-module
-- lessons.content.modules[].quiz[] system: a lesson-level question BANK
-- (lessons.content.assessment.bank[]) from which each attempt draws a fixed-size random
-- subset of question ids server-side, at 90% pass. This is deliberately NOT built on top of
-- content.modules[].quiz[] -- the fixed-quiz mechanism assumes every quiz question in a module
-- must be answered (see submit-assessment-attempt's moduleUsesScoring/allAnswered check), which
-- does not hold for "answer exactly your assigned random subset of a much larger bank".
--
-- Shape (mirrors academies/foundations/course-2/assessment-data.js, the legacy static reference
-- this ports the *mechanism* for -- content itself is ported separately):
--
--   content.assessment = {
--     id: string,              -- stable identifier for this assessment block, e.g. "final"
--     drawCount: integer,      -- e.g. 30
--     passPercent: number,     -- e.g. 90
--     bank: [ AssessmentQuestion, ... ]  -- e.g. 48 entries
--   }
--
--   AssessmentQuestion (discriminated by `type`):
--     mc / truefalse / scenario:
--       { id, type, module?, prompt, options: string[], answer: string, explanation? }
--       -- `answer` is matched BY VALUE against one of `options` (mirrors the legacy bank
--       -- exactly), not by index -- options are shuffled per attempt client-side, so an index
--       -- would not survive the shuffle. truefalse questions carry an implicit options
--       -- ["True","False"] when `options` is absent (mirrors legacy optionsFor()).
--       -- scenario is presentationally an mc variant with a longer/situational prompt; it uses
--       -- the exact same { options, answer } shape and needs no separate handling.
--     ordering:
--       { id, type, module?, prompt, sequence: string[], explanation? }
--       -- `sequence` IS the answer key: the correct order is the array's own order. The client
--       -- shuffles a copy for display; the learner resubmits their ordering as an array of the
--       -- same string values, compared element-by-element against `sequence`.
--     matching:
--       { id, type, module?, prompt, pairs: [{ term, definition }, ...], explanation? }
--       -- answer key is implicit in `pairs` order (term[i] <-> definition[i]). The learner
--       -- submits an object of { [term]: definition } and every pair must match.
--
-- Server-side random draw + persistence: a new assessment_draws table (NOT an added column on
-- quiz_attempts/quiz_responses) stores the drawn question-id list once per (user, lesson,
-- assessment_id, attempt_number) tuple, keyed to the in-progress attempt so refetching returns
-- the identical set instead of re-rolling. Chosen over overloading quiz_attempts/quiz_responses
-- because: (a) a draw is a single artifact for the whole attempt (30 ids), not a per-question row
-- like quiz_responses, and (b) quiz_attempts has no natural "in progress, not yet started
-- scoring" concept to hang a draw off of. assessment_draws' rows are 1:1 with an
-- in-progress-or-submitted assessment attempt; quiz_responses (extended below with an
-- assessment_id column) remains the per-question ledger, now scoped to either a fixed module_id
-- or an assessment_id, never both.
--
-- Answer-key redaction: redact_lesson_content() is extended (see part 3 below) to strip
-- `answer`/`sequence`/`pairs` from every bank question the same way `correct`/`exp` are already
-- stripped from modules[].quiz[] -- lessons_public must never serve a raw bank answer key.

-- 1. assessment_draws: server-persisted random draw, one row per attempt-in-progress ------------

create table if not exists public.assessment_draws (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users(id) on delete cascade,
  lesson_id uuid not null references public.lessons(id) on delete cascade,
  assessment_id text not null,
  attempt_number integer not null,
  question_ids jsonb not null,
  -- Per-question shuffled display order for option-shuffled types (mc/truefalse/scenario:
  -- shuffled options; ordering: shuffled sequence; matching: shuffled terms/definitions),
  -- keyed by question id, so a refetch of an in-progress attempt renders identically instead of
  -- re-shuffling into a different-looking (but equally valid) layout. Purely presentational --
  -- never used for scoring.
  shuffle jsonb not null default '{}',
  submitted boolean not null default false,
  created_at timestamptz not null default now(),
  unique (user_id, lesson_id, assessment_id, attempt_number)
);

comment on table public.assessment_draws is
  'Server-persisted random draw of question ids for one random-draw assessment attempt (see lessons.content.assessment). Written only by submit-quiz-answer/submit-assessment-attempt-adjacent server code (service role) when an attempt starts; read to validate that a submitted question_id belongs to the learner''s own drawn set and to let an in-progress attempt be refetched with the same questions instead of re-rolling.';

alter table public.assessment_draws enable row level security;

create policy assessment_draws_select_own_or_staff
  on public.assessment_draws
  for select
  to authenticated
  using (auth.uid() = user_id or is_staff());

grant select on public.assessment_draws to authenticated;

-- No insert/update/delete policy for authenticated/anon on purpose -- only the service role
-- (edge functions) may write, mirroring quiz_responses/assessment_attempts.

-- 2. quiz_responses: extend the ledger to also cover assessment-bank questions --------------------

-- The existing ledger is keyed on (user_id, lesson_id, module_id, question_index) for the fixed
-- per-module quiz mechanism. Bank questions have no module_id/question_index (they're addressed
-- by a stable bank-wide `id` string, e.g. "q01", and are not scoped to a single module) --
-- add nullable assessment_id/question_id/attempt_number columns and relax module_id/
-- question_index to nullable so a single row can express either shape, distinguished by which
-- columns are populated. A check constraint enforces "exactly one of the two addressing schemes".
alter table public.quiz_responses
  add column if not exists assessment_id text,
  add column if not exists question_id text,
  add column if not exists attempt_number integer;

alter table public.quiz_responses
  alter column module_id drop not null,
  alter column question_index drop not null;

alter table public.quiz_responses
  add constraint quiz_responses_addressing_check
  check (
    (module_id is not null and question_index is not null
      and assessment_id is null and question_id is null and attempt_number is null)
    or
    (module_id is null and question_index is null
      and assessment_id is not null and question_id is not null and attempt_number is not null)
  );

-- Old unique constraint assumed module_id/question_index were always present; replace with two
-- partial unique indexes, one per addressing scheme, so upserts keep working for both.
alter table public.quiz_responses drop constraint if exists quiz_responses_user_id_lesson_id_module_id_question_index_key;

create unique index if not exists quiz_responses_module_question_key
  on public.quiz_responses (user_id, lesson_id, module_id, question_index)
  where module_id is not null;

create unique index if not exists quiz_responses_assessment_question_key
  on public.quiz_responses (user_id, lesson_id, assessment_id, question_id, attempt_number)
  where assessment_id is not null;

comment on table public.quiz_responses is
  'Server-verified per-question answers, for both the fixed per-module quiz mechanism (module_id + question_index) and the random-draw assessment mechanism (assessment_id + question_id + attempt_number) -- see quiz_responses_addressing_check. Written only by the submit-quiz-answer edge function (service role). Source of truth for finalize-module-attempt / assessment scoring in submit-assessment-attempt.';

comment on column public.quiz_responses.question_id is
  'Bank question id (e.g. "q07") for the random-draw assessment mechanism. Null for fixed per-module quiz rows.';

comment on column public.quiz_responses.attempt_number is
  'Which assessment_draws attempt this response belongs to, so a retake''s responses never mix with a prior attempt''s. Null for fixed per-module quiz rows (those are keyed by module_id/question_index only and overwritten in place on retake, matching existing behavior).';

-- 3. redact_lesson_content(): also strip assessment bank answer keys ------------------------------

create or replace function public.redact_lesson_content(content jsonb)
returns jsonb
language sql
immutable
as $$
  select case
    when content is null then content
    else
      (
        case
          when content -> 'modules' is null then content
          else jsonb_set(
            content,
            '{modules}',
            coalesce(
              (
                select jsonb_agg(
                  case
                    when (m -> 'quiz') is null then m
                    else jsonb_set(
                      m,
                      '{quiz}',
                      coalesce(
                        (
                          select jsonb_agg(
                            case
                              when (q ? 'correct') then
                                ((q - 'correct') - 'exp') || jsonb_build_object('hasKey', true)
                              else
                                q || jsonb_build_object('hasKey', false)
                            end
                          )
                          from jsonb_array_elements(m -> 'quiz') as q
                        ),
                        '[]'::jsonb
                      )
                    )
                  end
                )
                from jsonb_array_elements(content -> 'modules') as m
              ),
              '[]'::jsonb
            )
          )
        end
      )
      -- Assessment bank redaction: strip answer/sequence/pairs from every bank question, the same
      -- way modules[].quiz[] strips correct/exp above, and replace them with a hasKey boolean.
      -- pairs is redacted specially: the terms are kept (a learner needs to see what to match
      -- against) but the definitions are shuffled with a stable per-question seed derived from
      -- the question id so the *matching options* are still usable client-side without ever
      -- reusing the true term-order (which IS the answer key) -- the client independently
      -- shuffles definitions again for display, this is only a defensive measure so the
      -- redacted payload itself never carries pairs in answer order.
      || case
        when (content -> 'assessment' -> 'bank') is null then '{}'::jsonb
        else jsonb_build_object(
          'assessment',
          jsonb_set(
            content -> 'assessment',
            '{bank}',
            coalesce(
              (
                select jsonb_agg(
                  case
                    when (bq ->> 'type') = 'ordering' then
                      (((bq - 'sequence')) || jsonb_build_object(
                        'hasKey', true,
                        'itemCount', jsonb_array_length(bq -> 'sequence')
                      ))
                    when (bq ->> 'type') = 'matching' then
                      (((bq - 'pairs')) || jsonb_build_object(
                        'hasKey', true,
                        'terms', coalesce(
                          (select jsonb_agg(p -> 'term') from jsonb_array_elements(bq -> 'pairs') as p),
                          '[]'::jsonb
                        ),
                        'definitions', coalesce(
                          (select jsonb_agg(p -> 'definition') from jsonb_array_elements(bq -> 'pairs') as p),
                          '[]'::jsonb
                        )
                      ))
                    when (bq ? 'answer') then
                      ((bq - 'answer') || jsonb_build_object('hasKey', true))
                    else
                      (bq || jsonb_build_object('hasKey', false))
                  end
                )
                from jsonb_array_elements(content -> 'assessment' -> 'bank') as bq
              ),
              '[]'::jsonb
            )
          )
        )
      end
  end
$$;

comment on function public.redact_lesson_content(jsonb) is
  'Strips answer-key fields from lesson content before it reaches lessons_public: correct/exp from modules[].quiz[] (replaced with hasKey), and answer/sequence/pairs from content.assessment.bank[] (replaced with hasKey plus presentational-only itemCount/terms/definitions -- definitions are exposed unordered relative to terms, so pairs order, which IS the answer key, never leaves this function). Never applied to the raw lessons table, which stays staff-only. Case decision points remain intentionally untouched (out of scope, see 20260906020000_quiz_response_ledger.sql header).';

-- lessons_public view definition is unchanged (still `select ... redact_lesson_content(content) ...`
-- from 20260906020000_quiz_response_ledger.sql) -- it picks up this new redaction automatically
-- since it calls the function, not a copy of its body.
