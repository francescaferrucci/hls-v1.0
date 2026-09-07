-- Close the direct lesson_progress write path.
--
-- Every legitimate write to lesson_progress now goes through a governed edge function
-- (record-completion, submit-assessment-attempt, and the manual/review "module_complete" kind
-- added to record-completion in this same change) using a service-role client, which bypasses
-- RLS entirely. Those functions are the only remaining writers: they validate every claim
-- against the lesson's live content and/or trusted ledgers (quiz_responses, completion_events)
-- before deriving what gets written into lesson_progress.status/completed_at/detail.
--
-- Before this migration, progress_insert_own/progress_update_own let any authenticated learner
-- INSERT or UPDATE their own lesson_progress row directly via the Supabase client, with no
-- column-level restriction -- e.g. setting status='completed', fabricating completed_at, or
-- overwriting detail.moduleScores/moduleProgress/checklist/casesCompleted/attested to whatever
-- they wanted, completely bypassing every trust boundary the edge functions above establish.
-- This was called out as a known, not-yet-closed gap in the header comments of
-- record-completion and submit-assessment-attempt (see 20260906030000, 20260906020000).
--
-- This migration removes the authenticated role's direct write path entirely (default deny).
-- progress_select_own is untouched -- learners and staff can still read progress normally.
drop policy if exists progress_insert_own on public.lesson_progress;
drop policy if exists progress_update_own on public.lesson_progress;

comment on table public.lesson_progress is
  'Learner progress toward lesson completion. Reads: owner or staff (progress_select_own). '
  'Writes: service-role only, via the record-completion and submit-assessment-attempt edge '
  'functions -- there is intentionally no INSERT/UPDATE policy for the authenticated role.';
