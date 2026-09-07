-- ============================================================================
-- RECONSTRUCTED, BUT EXACT MATCH TO LIVE PRODUCTION
-- ============================================================================
-- Applied directly to production on 2026-07-26 as
-- "fix_role_trigger_allow_service" (version 20260726070423). Third and
-- final step of the role-escalation fix sequence (see notice in
-- 20260726070349_fix_role_self_promotion.sql for the sequence overview).
--
-- Unlike the first two steps in this sequence, this file's body is NOT a
-- guess: it is copied verbatim from pg_get_functiondef() against the live
-- production function on 2026-09-06, which has not been touched by any of
-- the 12 migrations tracked elsewhere in this repo. The added
-- `auth.uid() is not null` clause is what "allow service" refers to in the
-- migration name -- when a service-role-authenticated call updates
-- profiles.role directly (auth.uid() returns null outside a user JWT
-- context), the check is skipped rather than raising.
-- ============================================================================

create or replace function public.prevent_role_self_escalation()
returns trigger
language plpgsql
security definer
set search_path to 'public'
as $$
begin
  if new.role is distinct from old.role and auth.uid() is not null and not public.is_admin() then
    raise exception 'Only administrators can change a user role';
  end if;
  return new;
end;
$$;
