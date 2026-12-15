begin;

create table if not exists public.chokai_learning_progress (
  owner uuid primary key references auth.users(id) on delete cascade,
  revision bigint not null check (revision > 0),
  document jsonb not null check (
    jsonb_typeof(document) = 'object'
    and document ? 'records' and jsonb_typeof(document->'records') = 'object'
    and document ? 'devices' and jsonb_typeof(document->'devices') = 'object'
    and octet_length(document::text) <= 1100000
  )
);

alter table public.chokai_learning_progress enable row level security;
revoke all on table public.chokai_learning_progress from public, anon, authenticated;
grant select, insert, update on table public.chokai_learning_progress to authenticated;

drop policy if exists chokai_read on public.chokai_learning_progress;
create policy chokai_read on public.chokai_learning_progress for select to authenticated
  using ((select auth.uid()) = owner);

drop policy if exists chokai_insert on public.chokai_learning_progress;
create policy chokai_insert on public.chokai_learning_progress for insert to authenticated
  with check ((select auth.uid()) = owner);

drop policy if exists chokai_update on public.chokai_learning_progress;
create policy chokai_update on public.chokai_learning_progress for update to authenticated
  using ((select auth.uid()) = owner)
  with check ((select auth.uid()) = owner);

commit;
