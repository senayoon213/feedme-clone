-- Saved articles: snapshot of a conversion result, owner-only access.
create table public.saved_articles (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null default auth.uid() references auth.users (id) on delete cascade,
  url text not null,
  title text not null default '',
  author text not null default '',
  content text not null,
  host text not null,
  saved_at timestamptz not null default now()
);

create index saved_articles_user_id_saved_at_idx
  on public.saved_articles (user_id, saved_at desc);

alter table public.saved_articles enable row level security;

-- Owners can read, add, and delete their own rows. No updates: a snapshot never changes.
revoke all on table public.saved_articles from anon, authenticated;
grant select, delete on table public.saved_articles to authenticated;
grant insert (url, title, author, content, host) on table public.saved_articles to authenticated;

create policy "saved_articles_select_own" on public.saved_articles
  for select to authenticated
  using ((select auth.uid()) = user_id);

create policy "saved_articles_insert_own" on public.saved_articles
  for insert to authenticated
  with check ((select auth.uid()) = user_id);

create policy "saved_articles_delete_own" on public.saved_articles
  for delete to authenticated
  using ((select auth.uid()) = user_id);
