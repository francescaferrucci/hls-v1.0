-- ============================================================================
-- RECONSTRUCTED, BUT EXACT MATCH TO LIVE PRODUCTION
-- ============================================================================
-- Applied directly to production on 2026-07-26 as
-- "restrict_lesson_authoring_to_managers" (version 20260726074947). The
-- migration name implies lesson authoring was narrowed from a broader
-- staff role (facilitator/manager/administrator) to content managers only
-- (manager/administrator, via is_content_manager()).
--
-- The resulting policy names, commands, and is_content_manager() scoping
-- below are an EXACT match to current live pg_policies output (confirmed
-- 2026-09-06) -- this DROP/CREATE pair is not in question.
--
-- What IS uncertain is the scope of the policies being dropped. As of
-- 2026-09-06, 20260726061730_hls_rls_policies.sql was revised to take the
-- CONSERVATIVE assumption that lessons_write_staff / lessons_update_staff /
-- lessons_delete_staff were already is_content_manager()-scoped, rather
-- than assuming the broader, unverifiable is_staff() scope the migration
-- name might suggest. Under that assumption, this migration's practical
-- effect is a policy rename/formalization (staff-named -> content_manager-
-- named) rather than an actual permission narrowing. The true historical
-- scope during that window cannot be confirmed either way -- this file's
-- own DROP/CREATE statements are correct and unaffected regardless, since
-- policies are dropped by name, not by the predicate they enforce.
-- ============================================================================

drop policy if exists lessons_write_staff on public.lessons;
drop policy if exists lessons_update_staff on public.lessons;
drop policy if exists lessons_delete_staff on public.lessons;

create policy lessons_write_content_manager on public.lessons
  for insert with check (is_content_manager());

create policy lessons_update_content_manager on public.lessons
  for update using (is_content_manager());

create policy lessons_delete_content_manager on public.lessons
  for delete using (is_content_manager());
