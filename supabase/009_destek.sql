-- DengeTartı — 9. güncelleme: "Yetkiliyle görüş" (üye ↔ yönetici destek sohbeti)
-- Supabase → SQL Editor → New query → tamamını yapıştırıp Run. (007'den sonra; tekrar çalıştırılabilir)
-- Her üyenin yöneticilerle tek bir sohbeti vardır. Üye yalnızca kendi sohbetini görür; yöneticiler hepsini görür ve yanıtlar.
-- Yönetici yanıt verince üyenin zil simgesine bildirim düşer (007_ozel_bildirim.sql gerekir).

create table if not exists public.support_messages (
  id bigint generated always as identity primary key,
  user_id uuid not null references auth.users (id) on delete cascade,   -- sohbetin sahibi (üye)
  from_admin boolean not null default false,
  sender uuid references auth.users (id) on delete set null,
  body text not null check (char_length(body) between 1 and 1000),
  created_at timestamptz not null default now(),
  read_at timestamptz                                                      -- karşı taraf okuduğunda
);
create index if not exists support_messages_user_idx on public.support_messages (user_id, id);
alter table public.support_messages enable row level security;
revoke all on public.support_messages from anon, authenticated;
grant select on public.support_messages to authenticated;

drop policy if exists "destek okuma" on public.support_messages;
create policy "destek okuma" on public.support_messages for select to authenticated
  using (user_id = auth.uid() or public.is_admin());

-- Üye mesaj gönderir
create or replace function public.support_send(mesaj text)
returns text language plpgsql security definer set search_path = '' as $$
declare m text := trim(coalesce(mesaj, ''));
begin
  if auth.uid() is null then raise exception 'Oturum açılmamış'; end if;
  if m = '' or char_length(m) > 1000 then return 'gecersiz'; end if;
  if exists (select 1 from public.support_messages where user_id = auth.uid() and not from_admin and created_at > now() - interval '2 seconds') then return 'hizli'; end if;
  insert into public.support_messages (user_id, from_admin, sender, body) values (auth.uid(), false, auth.uid(), m);
  return 'ok';
end $$;

-- Yönetici yanıtlar (+ üyenin ziline bildirim)
create or replace function public.support_reply(uid uuid, mesaj text)
returns text language plpgsql security definer set search_path = '' as $$
declare m text := trim(coalesce(mesaj, ''));
begin
  if not public.is_admin() then raise exception 'Yetkiniz yok'; end if;
  if m = '' or char_length(m) > 1000 then return 'gecersiz'; end if;
  if not exists (select 1 from auth.users where id = uid) then return 'yok'; end if;
  insert into public.support_messages (user_id, from_admin, sender, body) values (uid, true, auth.uid(), m);
  begin
    insert into public.notifications (user_id, title, body, created_by)
      values (uid, 'Yetkili yanıt verdi', left(m, 200) || case when char_length(m) > 200 then '…' else '' end, auth.uid());
  exception when undefined_table then null;
  end;
  return 'ok';
end $$;

-- Okundu işaretleri: üye yöneticinin mesajlarını, yönetici üyenin mesajlarını okur
create or replace function public.support_read(uid uuid default null)
returns void language plpgsql security definer set search_path = '' as $$
begin
  if uid is null then
    update public.support_messages set read_at = now() where user_id = auth.uid() and from_admin and read_at is null;
  elsif public.is_admin() then
    update public.support_messages set read_at = now() where user_id = uid and not from_admin and read_at is null;
  end if;
end $$;

revoke all on function public.support_send(text) from public, anon;
revoke all on function public.support_reply(uuid, text) from public, anon;
revoke all on function public.support_read(uuid) from public, anon;
grant execute on function public.support_send(text) to authenticated;
grant execute on function public.support_reply(uuid, text) to authenticated;
grant execute on function public.support_read(uuid) to authenticated;

-- Anlık iletim
do $$ begin
  alter publication supabase_realtime add table public.support_messages;
exception when duplicate_object then null;
          when undefined_object then null;
end $$;
