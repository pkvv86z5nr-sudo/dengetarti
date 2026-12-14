-- DengeTartı — 6. güncelleme: koşu sohbeti
-- Supabase → SQL Editor → New query → tamamını yapıştırıp Run. (005'ten sonra; tekrar çalıştırılabilir)
-- Sohbet modu her koşu için admin panelinden seçilir:
--   kapali   : sohbet görünmez
--   yonetici : yalnızca yöneticiler yazar, katılımcılar okur
--   herkes   : koşuya katılan herkes yazar

-- 1) Koşuya sohbet modu
alter table public.run_events add column if not exists chat text not null default 'kapali';
do $$ begin
  alter table public.run_events add constraint run_events_chat_chk check (chat in ('kapali', 'yonetici', 'herkes'));
exception when duplicate_object then null;
end $$;

-- 2) Mesajlar
create table if not exists public.run_messages (
  id bigint generated always as identity primary key,
  event_id bigint not null references public.run_events (id) on delete cascade,
  user_id uuid references auth.users (id) on delete cascade,
  yonetici boolean not null default false,
  body text not null check (char_length(body) between 1 and 500),
  created_at timestamptz not null default now()
);
create index if not exists run_messages_event_idx on public.run_messages (event_id, id);
alter table public.run_messages enable row level security;
revoke all on public.run_messages from anon, authenticated;
grant select, delete on public.run_messages to authenticated;

create or replace function public.run_chat_access(eid bigint)
returns boolean
language sql
stable
security definer
set search_path = ''
as $$
  select public.is_admin()
      or (exists (select 1 from public.run_participants p where p.event_id = eid and p.user_id = auth.uid())
          and exists (select 1 from public.run_events e where e.id = eid and e.chat <> 'kapali'));
$$;
revoke all on function public.run_chat_access(bigint) from public, anon;
grant execute on function public.run_chat_access(bigint) to authenticated;

drop policy if exists "sohbet okuma" on public.run_messages;
drop policy if exists "sohbet silme" on public.run_messages;
create policy "sohbet okuma" on public.run_messages for select to authenticated using (public.run_chat_access(event_id));
create policy "sohbet silme" on public.run_messages for delete to authenticated using (public.is_admin() or user_id = auth.uid());

-- 3) Mesaj gönderme (kurallar sunucuda)
create or replace function public.run_send(eid bigint, msg text)
returns text
language plpgsql
security definer
set search_path = ''
as $$
declare
  c text;
  m text := trim(coalesce(msg, ''));
  adm boolean := public.is_admin();
begin
  if auth.uid() is null then raise exception 'Oturum açılmamış'; end if;
  if m = '' or char_length(m) > 500 then return 'gecersiz'; end if;
  select chat into c from public.run_events where id = eid;
  if not found then return 'yok'; end if;
  if not adm then
    if not exists (select 1 from public.run_participants where event_id = eid and user_id = auth.uid()) then return 'katilimci_degil'; end if;
    if c <> 'herkes' then return 'kapali'; end if;
    if exists (select 1 from public.run_messages where user_id = auth.uid() and created_at > now() - interval '2 seconds') then return 'hizli'; end if;
  end if;
  insert into public.run_messages (event_id, user_id, yonetici, body) values (eid, auth.uid(), adm, m);
  return 'ok';
end;
$$;
revoke all on function public.run_send(bigint, text) from public, anon;
grant execute on function public.run_send(bigint, text) to authenticated;

-- 4) Üyenin göreceği mesajlar: gönderenin adı maskelenir, yöneticiler "Kulüp yöneticisi" görünür
drop function if exists public.run_chat(bigint, bigint);
create function public.run_chat(eid bigint, after_id bigint default 0)
returns table (id bigint, k text, ad text, ben boolean, yonetici boolean, body text, created_at timestamptz)
language sql
stable
security definer
set search_path = ''
as $$
  select x.id, x.k, x.ad, x.ben, x.yonetici, x.body, x.created_at from (
    select m.id, md5(coalesce(m.user_id::text, '') || ':' || eid::text) as k,
           case when m.user_id = auth.uid() then 'Siz' when m.yonetici then 'Kulüp yöneticisi' else public.mask_name(pr.ad) end as ad,
           m.user_id = auth.uid() as ben, m.yonetici, m.body, m.created_at
    from public.run_messages m left join public.profiles pr on pr.id = m.user_id
    where m.event_id = eid and m.id > coalesce(after_id, 0) and public.run_chat_access(eid)
    order by m.id desc limit 200) x
  order by x.id;
$$;
revoke all on function public.run_chat(bigint, bigint) from public, anon;
grant execute on function public.run_chat(bigint, bigint) to authenticated;

-- Sohbette yazanların fotoğrafları (her kişi için bir kez yüklenir)
drop function if exists public.run_chat_people(bigint);
create function public.run_chat_people(eid bigint)
returns table (k text, foto text)
language sql
stable
security definer
set search_path = ''
as $$
  select distinct on (m.user_id) md5(coalesce(m.user_id::text, '') || ':' || eid::text), pr.avatar
  from public.run_messages m left join public.profiles pr on pr.id = m.user_id
  where m.event_id = eid and not m.yonetici and public.run_chat_access(eid);
$$;
revoke all on function public.run_chat_people(bigint) from public, anon;
grant execute on function public.run_chat_people(bigint) to authenticated;

-- 5) Koşu listesine sohbet modu ve son mesaj numarası (okunmamış göstergesi için)
drop function if exists public.run_list();
create function public.run_list()
returns table (id bigint, title text, description text, starts_at timestamptz, location text, map_url text,
               distance_km numeric, level text, capacity int, cancelled boolean, katilimci int, katildim boolean,
               kisiler jsonb, chat text, son_mesaj bigint)
language sql
stable
security definer
set search_path = ''
as $$
  select e.id, e.title, e.description, e.starts_at, e.location, e.map_url, e.distance_km, e.level, e.capacity, e.cancelled,
         (select count(*) from public.run_participants p where p.event_id = e.id)::int,
         exists (select 1 from public.run_participants p where p.event_id = e.id and p.user_id = auth.uid()),
         coalesce((select jsonb_agg(jsonb_build_object(
                     'ad', case when x.user_id = auth.uid() then 'Siz' else public.mask_name(x.ad) end,
                     'foto', x.avatar,
                     'ben', x.user_id = auth.uid(),
                     'yas', case when x.form ->> 'yas' ~ '^[0-9]{1,3}$' then (x.form ->> 'yas')::int end,
                     'kosu', (select count(*) from public.run_participants q join public.run_events qe on qe.id = q.event_id
                              where q.user_id = x.user_id and not qe.cancelled)::int) order by x.joined_at)
                   from (select p.user_id, p.joined_at, pr.ad, pr.avatar, pr.form
                         from public.run_participants p left join public.profiles pr on pr.id = p.user_id
                         where p.event_id = e.id order by p.joined_at limit 12) x), '[]'::jsonb),
         e.chat,
         case when public.run_chat_access(e.id) then (select max(m.id) from public.run_messages m where m.event_id = e.id) end
  from public.run_events e
  where auth.uid() is not null and e.starts_at > now() - interval '60 days'
  order by e.starts_at;
$$;
revoke all on function public.run_list() from public, anon;
grant execute on function public.run_list() to authenticated;
