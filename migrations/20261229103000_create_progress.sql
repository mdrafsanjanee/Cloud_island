create table public.progress (
  owner_id   text primary key default auth.uid() references auth."user"(id) on delete cascade,
  data       jsonb not null default '{}'::jsonb check (pg_column_size(data) < 8192),
  updated_at timestamptz not null default now()
);

alter table public.progress enable row level security;

create policy "progress_select_own" on public.progress for select
  to authenticated using ((select auth.uid()) = owner_id);
create policy "progress_insert_own" on public.progress for insert
  to authenticated with check ((select auth.uid()) = owner_id);
create policy "progress_update_own" on public.progress for update
  to authenticated using ((select auth.uid()) = owner_id)
  with check ((select auth.uid()) = owner_id);

grant select, insert, update on public.progress to authenticated;
