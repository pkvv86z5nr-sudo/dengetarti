-- DengeTartı — 7. güncelleme: kişiye özel bildirimler
-- Supabase → SQL Editor → New query → tamamını yapıştırıp Run. (006'dan sonra; tekrar çalıştırılabilir)
-- Yönetici admin panelinden seçtiği üyelere bildirim gönderir; üye bildirimi uygulamadaki zil simgesinde görür.
-- Üye yalnızca kendi bildirimlerini görür ve yalnızca "okundu" bilgisini değiştirebilir.

-- 1) Tablo
create table if not exists public.notifications (
  id bigint generated always as identity primary key,
  user_id uuid not null references auth.users (id) on delete cascade,
  title text not null check (char_length(title) between 1 and 80),
  body text not null check (char_length(body) between 1 and 600),
  created_by uuid references auth.users (id) on delete set null,
  created_at timestamptz not null default now(),
  read_at timestamptz
);
create index if not exists notifications_user_idx on public.notifications (user_id, id desc);
alter table public.notifications enable row level security;

revoke all on public.notifications from anon, authenticated;
grant select, delete on public.notifications to authenticated;
grant update (read_at) on public.notifications to authenticated;

drop policy if exists "bildirim okuma" on public.notifications;
drop policy if exists "bildirim okundu" on public.notifications;
drop policy if exists "bildirim silme" on public.notifications;
create policy "bildirim okuma" on public.notifications for select to authenticated
  using (user_id = auth.uid() or public.is_admin());
create policy "bildirim okundu" on public.notifications for update to authenticated
  using (user_id = auth.uid()) with check (user_id = auth.uid());
create policy "bildirim silme" on public.notifications for delete to authenticated
  using (public.is_admin());

-- 2) Gönderme: yalnızca yönetici, bir ya da birden çok üyeye (en fazla 500)
create or replace function public.notify_send(uids uuid[], baslik text, mesaj text)
returns integer
language plpgsql
security definer
set search_path = ''
as $$
declare
  t text := trim(coalesce(baslik, ''));
  m text := trim(coalesce(mesaj, ''));
  n integer;
begin
  if not public.is_admin() then raise exception 'Yetkiniz yok'; end if;
  if t = '' or char_length(t) > 80 then raise exception 'Başlık 1–80 karakter olmalı'; end if;
  if m = '' or char_length(m) > 600 then raise exception 'Mesaj 1–600 karakter olmalı'; end if;
  if uids is null or cardinality(uids) = 0 then raise exception 'En az bir alıcı seçin'; end if;
  if cardinality(uids) > 500 then raise exception 'Tek seferde en fazla 500 alıcı'; end if;
  insert into public.notifications (user_id, title, body, created_by)
    select distinct u.id, t, m, auth.uid()
    from auth.users u where u.id = any (uids);
  get diagnostics n = row_count;
  return n;
end;
$$;
revoke all on function public.notify_send(uuid[], text, text) from public, anon;
grant execute on function public.notify_send(uuid[], text, text) to authenticated;

-- 3) Anlık iletim: uygulama açıkken bildirim beklemeden düşsün
do $$ begin
  alter publication supabase_realtime add table public.notifications;
exception when duplicate_object then null;
          when undefined_object then null;
end $$;
