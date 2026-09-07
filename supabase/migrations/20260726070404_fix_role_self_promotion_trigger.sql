-- ============================================================================
-- RETROACTIVE RECONSTRUCTION NOTICE
-- ============================================================================
-- Applied directly to production on 2026-07-26 as
-- "fix_role_self_promotion_trigger" (version 20260726070404). Second of the
-- three-step role-escalation fix sequence (see notice in
-- 20260726070349_fix_role_self_promotion.sql for full context and the
-- unrecoverability caveat that applies to this step too).
--
-- Unlike the function body in the previous file, wiring a BEFORE UPDATE
-- trigger to call prevent_role_self_escalation() is low-ambiguity: the
-- trigger name, timing, and target table below are an EXACT match to what
-- is still live today (confirmed via pg_trigger introspection on
-- 2026-09-06 -- "trg_prevent_role_self_escalation" on public.profiles).
-- Only the function body it calls (previous file) is a reconstruction.
-- ============================================================================

create trigger trg_prevent_role_self_escalation
  before update on public.profiles
  for each row execute function public.prevent_role_self_escalation();
