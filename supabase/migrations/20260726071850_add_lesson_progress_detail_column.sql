-- ============================================================================
-- RECONSTRUCTED, BUT EXACT MATCH TO LIVE PRODUCTION
-- ============================================================================
-- Applied directly to production on 2026-07-26 as
-- "add_lesson_progress_detail_column" (version 20260726071850). Simple,
-- unambiguous column addition -- the current live column definition
-- (jsonb, not null, default '{}') was confirmed via schema introspection on
-- 2026-09-06 and is reproduced exactly below.
-- ============================================================================

alter table public.lesson_progress
  add column if not exists detail jsonb not null default '{}'::jsonb;

comment on column public.lesson_progress.detail is
  'Free-form per-lesson progress detail (e.g. module-level breakdowns). Written only by trusted edge functions using the service role.';
