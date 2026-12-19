-- Run this once in Supabase → SQL Editor

create table if not exists public.quizzes (
  id text primary key,
  creator_name text not null,
  creator_avatar text not null,
  mode text not null,
  theme text not null,
  questions jsonb not null,
  owner_token text,
  created_at bigint not null
);

create table if not exists public.attempts (
  id text primary key,
  quiz_id text not null references public.quizzes(id) on delete cascade,
  player_name text not null,
  player_avatar text not null,
  score integer not null default 0,
  correct_count integer not null default 0,
  total_questions integer not null default 0,
  best_streak integer not null default 0,
  status text not null default 'graded',
  open_answers jsonb,
  owner_scores jsonb,
  created_at bigint not null
);

create index if not exists attempts_quiz_id_idx on public.attempts (quiz_id);

-- Public MVP policies (server API routes can also use service_role key)
alter table public.quizzes enable row level security;
alter table public.attempts enable row level security;

create policy "Allow public read quizzes" on public.quizzes for select using (true);
create policy "Allow public insert quizzes" on public.quizzes for insert with check (true);
create policy "Allow public update quizzes" on public.quizzes for update using (true);

create policy "Allow public read attempts" on public.attempts for select using (true);
create policy "Allow public insert attempts" on public.attempts for insert with check (true);
create policy "Allow public update attempts" on public.attempts for update using (true);

grant select, insert, update, delete on public.quizzes to anon, authenticated;
grant select, insert, update, delete on public.attempts to anon, authenticated;
