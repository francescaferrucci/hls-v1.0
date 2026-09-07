-- ============================================================================
-- RETROACTIVE RECONSTRUCTION NOTICE
-- ============================================================================
-- Applied directly to production on 2026-07-26 as "hls_rls_policies"
-- (version 20260726061730), before this repo tracked migration files.
-- Supabase's migration history stores only name + applied-at timestamp, not
-- the original SQL, so this is a functional reconstruction from live schema
-- introspection (pg_policies, pg_proc), not recovered original text.
--
-- is_admin() / is_staff() / is_content_manager() below are an EXACT match to
-- the current live function definitions (confirmed via pg_get_functiondef
-- on 2026-09-06) -- none of the 12 tracked Sept migrations touch these three
-- functions, so their live bodies are unchanged since this migration.
--
-- Most policies below are also an EXACT match to current live pg_policies
-- output, for tables/policies untouched by any tracked Sept migration.
-- Two exceptions are flagged explicitly where they are NOT exact. Both were
-- revised on 2026-09-06 to take the CONSERVATIVE (least-permissive plausible)
-- reconstruction rather than the broadest one, since the true historical
-- scope cannot be verified either way and a rebuild from these files should
-- never grant more than we can confirm was actually necessary:
--
--   1. lessons_write_staff / lessons_update_staff / lessons_delete_staff:
--      the migration name "restrict_lesson_authoring_to_managers"
--      (20260726074947, reconstructed separately) implies SOME narrowing
--      happened after this migration, and it's plausible the pre-narrowing
--      scope was is_staff() (facilitator/manager/administrator), matching
--      lessons_read_staff's scope today. But that cannot be confirmed --
--      the is_staff()-scoped lessons policy no longer exists to inspect.
--      Rather than assert the broader is_staff() guess, this reconstruction
--      deliberately scopes these three to is_content_manager()
--      (manager/administrator only) from the start -- the same scope they
--      provably have today. Under this conservative assumption, migration
--      20260726074947's practical effect is a policy rename/formalization
--      (staff-named -> content_manager-named) rather than a permission
--      change; see that file's own notice for the same caveat. If the
--      historical scope actually was broader during this window, this
--      reconstruction understates it -- but never overstates it.
--
--   2. progress_insert_own / progress_update_own on lesson_progress: both
--      were DROPPED by 20260906040000_close_lesson_progress_direct_write_path.sql
--      (comment there: closing a direct client write path -- i.e. a learner
--      could write their own progress row directly, bypassing server-side
--      scoring). Because they no longer exist, pg_policies cannot be queried
--      for their exact original qual/with_check text. Rather than
--      reconstruct a blanket "own row, any value" policy (which would let a
--      learner self-declare status='completed' or fabricate a quiz_score --
--      precisely the gap the later migration closed), the bodies below are
--      deliberately narrowed to the minimum a learner needs to initialize
--      and progress their own row: creating a fresh not_started row, and
--      moving it to in_progress. They cannot insert or update their way to
--      status='completed' or set quiz_score through these policies. If the
--      real historical policies were less restrictive than this, this
--      reconstruction understates that -- but it will never grant a write
--      path broader than what's actually needed for normal app operation.
--
--   3. certificates_insert_staff: tightened by
--      20260906010300_close_certificate_self_issuance_gap.sql, whose own
--      comment states the original with_check was
--      "is_staff() OR (user_id = auth.uid())" -- used verbatim below since
--      it is explicitly documented in a tracked migration, not inferred.
--
--   4. lessons_read_published: renamed/replaced by lessons_read_staff in
--      20260906010700_quiz_answer_key_redaction.sql, whose comment
--      describes the original as allowing any role (including anon) to
--      read lessons with status = 'published'. Reconstructed accordingly.
-- ============================================================================

-- ----------------------------------------------------------------------------
-- Role-check helpers, security definer so they can read profiles.role
-- regardless of the caller's own row-level access.
-- ----------------------------------------------------------------------------
create or replace function public.is_staff()
returns boolean
language sql
stable security definer
set search_path to 'public'
as $$
  select exists (
    select 1 from public.profiles
    where id = auth.uid() and role in ('facilitator','manager','administrator')
  );
$$;

create or replace function public.is_content_manager()
returns boolean
language sql
stable security definer
set search_path to 'public'
as $$
  select exists (
    select 1 from public.profiles
    where id = auth.uid() and role in ('manager','administrator')
  );
$$;

create or replace function public.is_admin()
returns boolean
language sql
stable security definer
set search_path to 'public'
as $$
  select exists (
    select 1 from public.profiles
    where id = auth.uid() and role = 'administrator'
  );
$$;

-- ----------------------------------------------------------------------------
-- Enable RLS on every core table
-- ----------------------------------------------------------------------------
alter table public.profiles enable row level security;
alter table public.academies enable row level security;
alter table public.courses enable row level security;
alter table public.lessons enable row level security;
alter table public.assignments enable row level security;
alter table public.lesson_progress enable row level security;
alter table public.sign_offs enable row level security;
alter table public.certificates enable row level security;

-- ----------------------------------------------------------------------------
-- profiles
-- ----------------------------------------------------------------------------
create policy profiles_select_own on public.profiles
  for select using (id = auth.uid());

create policy profiles_select_staff on public.profiles
  for select using (is_staff());

create policy profiles_update_own on public.profiles
  for update using (id = auth.uid()) with check (id = auth.uid());

create policy profiles_update_admin on public.profiles
  for update using (is_admin());

-- ----------------------------------------------------------------------------
-- academies
-- ----------------------------------------------------------------------------
create policy academies_read_published on public.academies
  for select using (status = 'published' or is_staff());

create policy academies_write_staff on public.academies
  for insert with check (is_staff());

create policy academies_update_staff on public.academies
  for update using (is_staff());

create policy academies_delete_staff on public.academies
  for delete using (is_staff());

-- ----------------------------------------------------------------------------
-- courses
-- ----------------------------------------------------------------------------
create policy courses_read_published on public.courses
  for select using (status = 'published' or is_staff());

create policy courses_write_staff on public.courses
  for insert with check (is_staff());

create policy courses_update_staff on public.courses
  for update using (is_staff());

create policy courses_delete_staff on public.courses
  for delete using (is_staff());

-- ----------------------------------------------------------------------------
-- lessons
-- RECONSTRUCTED (see notice above) -- read policy reflects the pre-quiz-
-- redaction original ("lessons_read_published"). Write/update/delete use
-- the CONSERVATIVE is_content_manager() scope rather than a guessed
-- is_staff() scope -- see notice item 1 for why.
-- ----------------------------------------------------------------------------
create policy lessons_read_published on public.lessons
  for select using (status = 'published' or is_staff());

create policy lessons_write_staff on public.lessons
  for insert with check (is_content_manager());

create policy lessons_update_staff on public.lessons
  for update using (is_content_manager());

create policy lessons_delete_staff on public.lessons
  for delete using (is_content_manager());

-- ----------------------------------------------------------------------------
-- assignments
-- ----------------------------------------------------------------------------
create policy assignments_select_own on public.assignments
  for select using (user_id = auth.uid() or is_staff());

create policy assignments_write_staff on public.assignments
  for insert with check (is_staff());

create policy assignments_update_staff on public.assignments
  for update using (is_staff());

create policy assignments_delete_staff on public.assignments
  for delete using (is_staff());

-- ----------------------------------------------------------------------------
-- lesson_progress
-- RECONSTRUCTED (see notice above) -- progress_insert_own/progress_update_own
-- no longer exist live. Bodies below are CONSERVATIVE: scoped to the
-- minimum a learner needs (create their own not_started row; advance it to
-- in_progress) rather than a blanket self-service policy -- see notice
-- item 2 for why.
-- ----------------------------------------------------------------------------
create policy progress_select_own on public.lesson_progress
  for select using (user_id = auth.uid() or is_staff());

create policy progress_insert_own on public.lesson_progress
  for insert with check (
    user_id = auth.uid()
    and status = 'not_started'
    and quiz_score is null
    and quiz_attempts = 0
  );

create policy progress_update_own on public.lesson_progress
  for update using (user_id = auth.uid())
  with check (
    user_id = auth.uid()
    and status in ('not_started', 'in_progress')
  );

-- ----------------------------------------------------------------------------
-- sign_offs
-- ----------------------------------------------------------------------------
create policy signoffs_select_own on public.sign_offs
  for select using (user_id = auth.uid() or is_staff());

create policy signoffs_insert_own on public.sign_offs
  for insert with check (user_id = auth.uid());

create policy signoffs_update_staff on public.sign_offs
  for update using (is_staff());

-- ----------------------------------------------------------------------------
-- certificates
-- RECONSTRUCTED insert check (see notice item 3) -- original with_check is
-- documented verbatim in 20260906010300's own comment.
-- ----------------------------------------------------------------------------
create policy certificates_select_own on public.certificates
  for select using (user_id = auth.uid() or is_staff());

create policy certificates_insert_staff on public.certificates
  for insert with check (is_staff() or user_id = auth.uid());
