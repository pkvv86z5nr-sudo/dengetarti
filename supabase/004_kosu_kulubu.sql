-- DengeTartı — 4. güncelleme: koşu kulübü
-- Supabase → SQL Editor → New query → bu dosyanın tamamını yapıştırıp Run deyin.
-- Önce 003_etkinlik_kaydi.sql çalıştırılmış olmalı. Tekrar çalıştırılması güvenlidir.

-- 1) Tablolar
create table if not exists public.run_events (
  id bigint generated always as identity primary key,
  title text not null check (char_length(title) between 2 and 80),
  description text check (description is null or char_length(description) <= 600),
  starts_at timestamptz not null,
  location text not null check (char_length(location) between 2 and 120),
  map_url text check (map_url is null or map_url ~ '^https://'),
  distance_km numeric(5,1) check (distance_km is null or distance_km between 0.5 and 100),
  level text not null default 'Herkes' check (level in ('Herkes', 'Başlangıç', 'Orta', 'İleri')),
  capacity int check (capacity is null or capacity between 1 and 1000),
  cancelled boolean not null default false,
  created_by uuid default auth.uid() references auth.users (id) on delete set null,
  created_at timestamptz not null default now()
);
create index if not exists run_events_starts_idx on public.run_events (starts_at);

create table if not exists public.run_participants (
  event_id bigint not null references public.run_events (id) on delete cascade,
  user_id uuid not null references auth.users (id) on delete cascade,
  joined_at timestamptz not null default now(),
  primary key (event_id, user_id)
);
create index if not exists run_participants_user_idx on public.run_participants (user_id);

alter table public.run_events enable row level security;
alter table public.run_participants enable row level security;

-- 2) Yetkiler: herkes koşuları görür; yalnızca admin oluşturur/düzenler/siler.
--    Katılma ve ayrılma yalnızca aşağıdaki fonksiyonlarla (kontenjan kontrolü için).
revoke all on public.run_events from anon, authenticated;
revoke all on public.run_participants from anon, authenticated;
grant select, insert, update, delete on public.run_events to authenticated;
grant select on public.run_participants to authenticated;
do $$ begin
  execute format('grant usage on sequence %s to authenticated', pg_get_serial_sequence('public.run_events', 'id'));
end $$;

drop policy if exists "kosu okuma" on public.run_events;
drop policy if exists "kosu admin ekleme" on public.run_events;
drop policy if exists "kosu admin guncelleme" on public.run_events;
drop policy if exists "kosu admin silme" on public.run_events;
create policy "kosu okuma" on public.run_events for select to authenticated using (true);
create policy "kosu admin ekleme" on public.run_events for insert to authenticated with check (public.is_admin());
create policy "kosu admin guncelleme" on public.run_events for update to authenticated using (public.is_admin()) with check (public.is_admin());
create policy "kosu admin silme" on public.run_events for delete to authenticated using (public.is_admin());

drop policy if exists "katilim okuma" on public.run_participants;
create policy "katilim okuma" on public.run_participants for select to authenticated
  using (user_id = auth.uid() or public.is_admin());

-- 3) Üyenin göreceği liste: katılımcı sayısı ve "katıldım" bilgisi (diğer üyelerin kim olduğu gösterilmez)
drop function if exists public.run_list();
create function public.run_list()
returns table (id bigint, title text, description text, starts_at timestamptz, location text, map_url text,
               distance_km numeric, level text, capacity int, cancelled boolean, katilimci int, katildim boolean)
language sql
stable
security definer
set search_path = ''
as $$
  select e.id, e.title, e.description, e.starts_at, e.location, e.map_url, e.distance_km, e.level, e.capacity, e.cancelled,
         (select count(*) from public.run_participants p where p.event_id = e.id)::int,
         exists (select 1 from public.run_participants p where p.event_id = e.id and p.user_id = auth.uid())
  from public.run_events e
  where auth.uid() is not null and e.starts_at > now() - interval '60 days'
  order by e.starts_at;
$$;
revoke all on function public.run_list() from public, anon;
grant execute on function public.run_list() to authenticated;

-- 4) Katıl / ayrıl
create or replace function public.run_join(eid bigint)
returns text
language plpgsql
security definer
set search_path = ''
as $$
declare
  ev public.run_events%rowtype;
  n int;
begin
  if auth.uid() is null then raise exception 'Oturum açılmamış'; end if;
  select * into ev from public.run_events where id = eid for update;
  if not found then return 'yok'; end if;
  if ev.cancelled then return 'iptal'; end if;
  if ev.starts_at < now() then return 'gecmis'; end if;
  if exists (select 1 from public.run_participants where event_id = eid and user_id = auth.uid()) then return 'ok'; end if;
  select count(*) into n from public.run_participants where event_id = eid;
  if ev.capacity is not null and n >= ev.capacity then return 'dolu'; end if;
  insert into public.run_participants (event_id, user_id) values (eid, auth.uid());
  begin
    insert into public.activity_log (user_id, action, detail)
    values (auth.uid(), 'kosu_katil', left(ev.title || ' · ' || to_char(ev.starts_at at time zone 'Europe/Istanbul', 'DD.MM.YYYY HH24:MI'), 300));
  exception when others then null;
  end;
  return 'ok';
end;
$$;

create or replace function public.run_leave(eid bigint)
returns text
language plpgsql
security definer
set search_path = ''
as $$
declare
  t text;
begin
  if auth.uid() is null then raise exception 'Oturum açılmamış'; end if;
  delete from public.run_participants where event_id = eid and user_id = auth.uid();
  if found then
    select title into t from public.run_events where id = eid;
    begin
      insert into public.activity_log (user_id, action, detail) values (auth.uid(), 'kosu_ayril', left(coalesce(t, '?'), 300));
    exception when others then null;
    end;
  end if;
  return 'ok';
end;
$$;
revoke all on function public.run_join(bigint) from public, anon;
revoke all on function public.run_leave(bigint) from public, anon;
grant execute on function public.run_join(bigint) to authenticated;
grant execute on function public.run_leave(bigint) to authenticated;

-- 5) Admin işlemleri etkinlik akışına yazılır
create or replace function public.log_run_event()
returns trigger
language plpgsql
security definer
set search_path = ''
as $$
begin
  begin
    if tg_op = 'INSERT' then
      insert into public.activity_log (user_id, action, detail) values (auth.uid(), 'kosu_olustur',
        left(new.title || ' · ' || to_char(new.starts_at at time zone 'Europe/Istanbul', 'DD.MM.YYYY HH24:MI'), 300));
    elsif tg_op = 'UPDATE' then
      insert into public.activity_log (user_id, action, detail) values (auth.uid(), 'kosu_duzenle',
        left(new.title || case when new.cancelled and not old.cancelled then ' · iptal edildi'
                               when old.cancelled and not new.cancelled then ' · yeniden açıldı' else ' · düzenlendi' end, 300));
    elsif tg_op = 'DELETE' then
      insert into public.activity_log (user_id, action, detail) values (auth.uid(), 'kosu_duzenle', left(old.title || ' · silindi', 300));
    end if;
  exception when others then null;
  end;
  return coalesce(new, old);
end;
$$;
drop trigger if exists log_run_event on public.run_events;
create trigger log_run_event after insert or update or delete on public.run_events
  for each row execute procedure public.log_run_event();
