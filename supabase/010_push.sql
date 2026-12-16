-- DengeTartı — 10. güncelleme: telefon bildirimleri (web push) ve otomatik bildirim ayarları
-- Supabase → SQL Editor → New query → tamamını yapıştırıp Run. (Tekrar çalıştırılabilir)
-- Üye "Bildirimleri aç" dediğinde telefonunun bildirim adresi burada saklanır; yönetici admin panelinden gönderir.

create table if not exists public.push_subs (
  id bigint generated always as identity primary key,
  user_id uuid not null references auth.users (id) on delete cascade,
  endpoint text not null unique check (endpoint ~ '^https://'),
  p256dh text not null,
  auth text not null,
  ua text,
  created_at timestamptz not null default now()
);
create index if not exists push_subs_user_idx on public.push_subs (user_id);
alter table public.push_subs enable row level security;
revoke all on public.push_subs from anon, authenticated;
grant select, delete on public.push_subs to authenticated;
drop policy if exists "push okuma" on public.push_subs;
drop policy if exists "push silme" on public.push_subs;
create policy "push okuma" on public.push_subs for select to authenticated using (user_id = auth.uid() or public.is_admin());
create policy "push silme" on public.push_subs for delete to authenticated using (user_id = auth.uid() or public.is_admin());

-- Kaydet / güncelle (aynı telefon başka hesapla giriş yaparsa adres yeni hesaba geçer)
create or replace function public.push_save(ep text, k text, a text, agent text default null)
returns text language plpgsql security definer set search_path = '' as $$
begin
  if auth.uid() is null then raise exception 'Oturum açılmamış'; end if;
  if ep is null or ep !~ '^https://' or char_length(ep) > 1000 or coalesce(k, '') = '' or coalesce(a, '') = '' then return 'gecersiz'; end if;
  insert into public.push_subs (user_id, endpoint, p256dh, auth, ua) values (auth.uid(), ep, k, a, left(agent, 200))
  on conflict (endpoint) do update set user_id = excluded.user_id, p256dh = excluded.p256dh, auth = excluded.auth, ua = excluded.ua;
  return 'ok';
end $$;
create or replace function public.push_remove(ep text)
returns void language sql security definer set search_path = '' as $$
  delete from public.push_subs where endpoint = ep and user_id = auth.uid();
$$;
revoke all on function public.push_save(text, text, text, text) from public, anon;
revoke all on function public.push_remove(text) from public, anon;
grant execute on function public.push_save(text, text, text, text) to authenticated;
grant execute on function public.push_remove(text) to authenticated;

-- Otomatik bildirim ayarları (admin panelinden açılıp kapanır)
create table if not exists public.app_settings (
  key text primary key,
  value jsonb not null,
  updated_at timestamptz not null default now()
);
alter table public.app_settings enable row level security;
revoke all on public.app_settings from anon, authenticated;
grant select, insert, update on public.app_settings to authenticated;
drop policy if exists "ayar okuma" on public.app_settings;
drop policy if exists "ayar yazma" on public.app_settings;
drop policy if exists "ayar guncelleme" on public.app_settings;
create policy "ayar okuma" on public.app_settings for select to authenticated using (true);
create policy "ayar yazma" on public.app_settings for insert to authenticated with check (public.is_admin());
create policy "ayar guncelleme" on public.app_settings for update to authenticated using (public.is_admin()) with check (public.is_admin());
insert into public.app_settings (key, value) values ('push', '{"bildirim": true, "destek": true, "kosu": true}') on conflict (key) do nothing;
