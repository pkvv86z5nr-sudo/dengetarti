-- DengeTartı — 12. güncelleme: ağırlık antrenmanı kayıtları
-- Supabase → SQL Editor → New query → tamamını yapıştırıp Run. (Tekrar çalıştırılabilir)
-- Üyenin antrenmanları (hareket, set, kilo, tekrar) ve kendi programları.
-- Bu kayıtları yalnızca üyenin kendisi görür.

create table if not exists public.workouts (
  id uuid primary key,
  user_id uuid not null default auth.uid() references auth.users (id) on delete cascade,
  title text not null check (char_length(title) between 1 and 60),
  started_at timestamptz not null,
  ended_at timestamptz not null,
  minutes int not null check (minutes between 1 and 720),
  kc int not null default 0 check (kc between 0 and 10000),
  volume numeric(10,1) not null default 0 check (volume >= 0),
  sets int not null check (sets between 1 and 500),
  data jsonb not null check (jsonb_typeof(data) = 'object' and pg_column_size(data) < 65536),
  created_at timestamptz not null default now()
);
create index if not exists workouts_user_idx on public.workouts (user_id, started_at desc);

create table if not exists public.gym_prefs (
  user_id uuid primary key default auth.uid() references auth.users (id) on delete cascade,
  routines jsonb not null default '[]'::jsonb check (jsonb_typeof(routines) = 'array' and pg_column_size(routines) < 65536),
  custom jsonb not null default '[]'::jsonb check (jsonb_typeof(custom) = 'array' and pg_column_size(custom) < 32768),
  updated_at timestamptz not null default now()
);

alter table public.workouts enable row level security;
alter table public.gym_prefs enable row level security;
revoke all on public.workouts from anon, authenticated;
revoke all on public.gym_prefs from anon, authenticated;
grant select, insert, update, delete on public.workouts to authenticated;
grant select, insert, update, delete on public.gym_prefs to authenticated;

drop policy if exists "antrenman kendi" on public.workouts;
create policy "antrenman kendi" on public.workouts for all to authenticated
  using ((select auth.uid()) = user_id) with check ((select auth.uid()) = user_id);
drop policy if exists "program kendi" on public.gym_prefs;
create policy "program kendi" on public.gym_prefs for all to authenticated
  using ((select auth.uid()) = user_id) with check ((select auth.uid()) = user_id);
