create table public.legal_acceptances (
  user_id uuid not null references auth.users(id) on delete cascade,
  terms_version text not null,
  privacy_version text not null,
  accepted_at timestamptz not null default now(),
  constraint legal_acceptances_pkey primary key (user_id, terms_version, privacy_version),
  constraint legal_acceptances_current_versions_check check (
    terms_version = '2026-12-15'
    and privacy_version = '2026-12-15'
  )
);

alter table public.legal_acceptances enable row level security;

revoke all on table public.legal_acceptances from anon, authenticated;
grant select on table public.legal_acceptances to authenticated;
grant insert (user_id, terms_version, privacy_version)
  on table public.legal_acceptances to authenticated;

create policy "Users can view their own legal acceptances"
on public.legal_acceptances
for select
to authenticated
using ((select auth.uid()) = user_id);

create policy "Users can record their own current legal acceptance"
on public.legal_acceptances
for insert
to authenticated
with check (
  (select auth.uid()) = user_id
  and terms_version = '2026-12-15'
  and privacy_version = '2026-12-15'
);

comment on table public.legal_acceptances is
  'Server-timestamped record of a user accepting the current Goldanki Terms and Privacy Policy.';
comment on column public.legal_acceptances.accepted_at is
  'Database-generated timestamp. Authenticated users cannot provide or update this column.';
