-- ============================================================================
-- RETROACTIVE RECONSTRUCTION NOTICE
-- ============================================================================
-- This migration was applied directly to the production database on
-- 2026-07-26 (recorded in Supabase's applied-migration history as
-- "hls_core_schema", version 20260726061712) *before* this repository
-- tracked migration files. Supabase's schema_migrations history stores only
-- the migration name and applied-at timestamp -- never the original SQL
-- text -- so the exact original statements cannot be retrieved from the
-- platform. There is no tool or API that returns literal historical
-- migration SQL.
--
-- The DDL below was reconstructed on 2026-09-06 by introspecting the live
-- production schema (yadypyjoflpxbkkrhmot) and subtracting everything
-- created or altered by the 12 migration files already tracked in this repo
-- (20260906010000 through 20260907030000). What remains -- these tables,
-- columns, and the original new-user provisioning trigger -- must have come
-- from this migration and "hls_rls_policies" (20260726061730).
--
-- Columns/tables added by LATER tracked migrations are deliberately
-- excluded here (e.g. profiles.location_id/manager_id/employee_id/
-- sso_subject/provisioned_via/last_synced_at, lessons.pass_threshold,
-- sign_offs.competency_id/evidence_url/expires_at, assignments.course_version_id,
-- lesson_progress.detail -- the last of which is its own legacy migration,
-- see 20260726071850).
--
-- This file is a functional reconstruction of the end state, not a
-- recovered original. The handle_new_user() function in particular was
-- fully replaced by 20260906010400_sso_profile_provisioning.sql, so its body
-- here is a best-effort reconstruction of what a minimal pre-SSO
-- provisioning function would have looked like, consistent with the
-- trigger name ("on_auth_user_created") confirmed still live today.
-- ============================================================================

-- gen_random_uuid() requires pgcrypto
create extension if not exists pgcrypto;

-- ----------------------------------------------------------------------------
-- profiles: one row per authenticated user, keyed to auth.users
-- ----------------------------------------------------------------------------
create table public.profiles (
  id uuid primary key references auth.users(id) on delete cascade,
  email text not null,
  full_name text,
  role text not null default 'learner'
    check (role in ('learner', 'facilitator', 'manager', 'administrator')),
  location text,
  job_title text,
  active boolean not null default true,
  created_at timestamptz not null default now()
);

comment on column public.profiles.location is
  'Free-text location as originally captured. Superseded by location_id once locations were normalized into their own table.';

-- ----------------------------------------------------------------------------
-- academies: top-level grouping above courses
-- ----------------------------------------------------------------------------
create table public.academies (
  id uuid primary key default gen_random_uuid(),
  slug text not null unique,
  title text not null,
  description text,
  icon text,
  sort_order integer not null default 0,
  status text not null default 'published'
    check (status in ('draft', 'published')),
  created_at timestamptz not null default now()
);

-- ----------------------------------------------------------------------------
-- courses
-- ----------------------------------------------------------------------------
create table public.courses (
  id uuid primary key default gen_random_uuid(),
  academy_id uuid not null references public.academies(id) on delete cascade,
  slug text not null,
  title text not null,
  description text,
  learning_objectives jsonb not null default '[]'::jsonb,
  sort_order integer not null default 0,
  status text not null default 'draft'
    check (status in ('draft', 'published')),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  unique (academy_id, slug)
);

-- ----------------------------------------------------------------------------
-- lessons
-- ----------------------------------------------------------------------------
create table public.lessons (
  id uuid primary key default gen_random_uuid(),
  course_id uuid not null references public.courses(id) on delete cascade,
  slug text not null,
  title text not null,
  summary text,
  sort_order integer not null default 0,
  status text not null default 'draft'
    check (status in ('draft', 'published')),
  content jsonb not null default '{}'::jsonb,
  quiz jsonb not null default '[]'::jsonb,
  requires_signoff boolean not null default false,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  unique (course_id, slug)
);

-- ----------------------------------------------------------------------------
-- assignments: who has been assigned a course or lesson, by whom
-- ----------------------------------------------------------------------------
create table public.assignments (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references public.profiles(id) on delete cascade,
  course_id uuid references public.courses(id) on delete cascade,
  lesson_id uuid references public.lessons(id) on delete cascade,
  assigned_by uuid references public.profiles(id),
  due_date date,
  created_at timestamptz not null default now()
);

-- ----------------------------------------------------------------------------
-- lesson_progress: per-user, per-lesson completion state
-- ----------------------------------------------------------------------------
create table public.lesson_progress (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references public.profiles(id) on delete cascade,
  lesson_id uuid not null references public.lessons(id) on delete cascade,
  status text not null default 'not_started'
    check (status in ('not_started', 'in_progress', 'completed')),
  quiz_score numeric,
  quiz_attempts integer not null default 0,
  completed_at timestamptz,
  updated_at timestamptz not null default now(),
  unique (user_id, lesson_id)
);

-- ----------------------------------------------------------------------------
-- sign_offs: facilitator-witnessed competency confirmations
-- ----------------------------------------------------------------------------
create table public.sign_offs (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references public.profiles(id) on delete cascade,
  lesson_id uuid not null references public.lessons(id) on delete cascade,
  status text not null default 'pending'
    check (status in ('pending', 'approved', 'rejected')),
  facilitator_id uuid references public.profiles(id),
  notes text,
  requested_at timestamptz not null default now(),
  decided_at timestamptz
);

-- ----------------------------------------------------------------------------
-- certificates: issued on course completion
-- ----------------------------------------------------------------------------
create table public.certificates (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references public.profiles(id) on delete cascade,
  course_id uuid not null references public.courses(id) on delete cascade,
  issued_at timestamptz not null default now(),
  certificate_number text not null unique,
  unique (user_id, course_id)
);

-- ----------------------------------------------------------------------------
-- New-user provisioning: create a profile row automatically on signup.
-- RECONSTRUCTED -- fully superseded by 20260906010400_sso_profile_provisioning.sql,
-- which rewrote this function for Entra SSO. This is a best-effort
-- reconstruction of the original manual-signup-era body, not recovered text.
-- ----------------------------------------------------------------------------
create or replace function public.handle_new_user()
returns trigger
language plpgsql
security definer
set search_path to 'public'
as $$
begin
  insert into public.profiles (id, email, full_name)
  values (
    new.id,
    new.email,
    coalesce(new.raw_user_meta_data ->> 'full_name', new.email)
  );
  return new;
end;
$$;

create trigger on_auth_user_created
  after insert on auth.users
  for each row execute function public.handle_new_user();
