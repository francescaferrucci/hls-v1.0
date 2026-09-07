-- ============================================================================
-- RETROACTIVE RECONSTRUCTION NOTICE -- INTERMEDIATE STEP, NOT EXACTLY RECOVERABLE
-- ============================================================================
-- Applied directly to production on 2026-07-26 as "fix_role_self_promotion"
-- (version 20260726070349). This is the first of a three-step fix sequence
-- for role-escalation protection on public.profiles:
--
--   1. fix_role_self_promotion            (this file)
--   2. fix_role_self_promotion_trigger    (20260726070404)
--   3. fix_role_trigger_allow_service     (20260726070423)
--
-- Supabase's migration history never stored the SQL text of any applied
-- migration -- only name + applied-at timestamp. Steps 1 and 2 were fully
-- overwritten by step 3's `create or replace function`, so their exact
-- original bodies are PERMANENTLY UNRECOVERABLE from the platform. Only
-- step 3's final body matches a still-live function and could be verified
-- against pg_get_functiondef() on 2026-09-06.
--
-- The body below is a best-effort reconstruction consistent with:
--   - the function/trigger names still live today,
--   - the migration name ("fix_role_self_promotion" implies this step
--     introduced or corrected the guard logic itself, before wiring it up
--     as a trigger in the next migration),
--   - the final step 3 body, which adds an `auth.uid() is not null` guard
--     explicitly to "allow service" (i.e. service-role-driven updates,
--     where auth.uid() is null, bypass the check) -- implying that guard
--     was ABSENT at this step.
--
-- Treat this file as illustrative of the fix's intent, not as recovered
-- original SQL.
-- ============================================================================

create or replace function public.prevent_role_self_escalation()
returns trigger
language plpgsql
security definer
set search_path to 'public'
as $$
begin
  if new.role is distinct from old.role and not public.is_admin() then
    raise exception 'Only administrators can change a user role';
  end if;
  return new;
end;
$$;
