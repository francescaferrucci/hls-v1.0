-- Widen completion_events.kind CHECK constraint to allow 'module_complete'.
--
-- The record-completion edge function was extended (migration
-- 20260906040000_close_lesson_progress_direct_write_path.sql / v2 deploy) to accept a
-- module_complete kind for manual/review-mode module completions, as part of closing the direct
-- lesson_progress write path. The completion_events_kind_check constraint was never updated to
-- match, so every module_complete write failed with a CHECK violation, surfaced to learners as
-- "Progress could not be saved." This migration adds the missing allowed value. Additive and
-- reversible: only widens an existing CHECK, no data or RLS changes.

ALTER TABLE public.completion_events DROP CONSTRAINT completion_events_kind_check;

ALTER TABLE public.completion_events ADD CONSTRAINT completion_events_kind_check
  CHECK (kind = ANY (ARRAY['checklist_item'::text, 'case'::text, 'attestation'::text, 'module_complete'::text]));
