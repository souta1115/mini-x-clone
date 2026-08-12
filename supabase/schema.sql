-- Supabase SQL Editor でこのファイルの中身をそのまま実行してください。
-- つぶやき(tweets)テーブルとRLS(Row Level Security)ポリシーを作成します。

create table if not exists public.tweets (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users(id) on delete cascade,
  username text not null,
  content text not null check (char_length(content) between 1 and 280),
  created_at timestamptz not null default now()
);

create index if not exists tweets_created_at_idx on public.tweets (created_at desc);

alter table public.tweets enable row level security;

-- 誰でも(ログイン中のユーザーなら)つぶやきを閲覧できる
create policy "Tweets are viewable by authenticated users"
  on public.tweets for select
  to authenticated
  using (true);

-- 自分のuser_idでのみ投稿できる
create policy "Users can insert their own tweets"
  on public.tweets for insert
  to authenticated
  with check (auth.uid() = user_id);

-- 自分の投稿のみ削除できる
create policy "Users can delete their own tweets"
  on public.tweets for delete
  to authenticated
  using (auth.uid() = user_id);
