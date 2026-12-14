-- DengeTartı — 3. güncelleme: etkinlik kaydı (kim, ne zaman, ne yaptı)
-- Supabase → SQL Editor → New query → bu dosyanın tamamını yapıştırıp Run deyin.
-- Birden fazla kez çalıştırılsa da sorun çıkarmaz.

-- 0) Profil satırı eksik kalan üyeler için profil oluştur (admin panelinde görünmeleri için)
insert into public.profiles (id, ad, email)
select u.id, u.raw_user_meta_data ->> 'ad', u.email from auth.users u
on conflict (id) do nothing;
update public.profiles p set email = u.email from auth.users u where u.id = p.id and p.email is null;

-- 1) Etkinlik tablosu
create table if not exists public.activity_log (
  id bigint generated always as identity primary key,
  user_id uuid references auth.users (id) on delete cascade,
  email text,
  ad text,
  action text not null check (char_length(action) between 1 and 40),
  detail text check (detail is null or char_length(detail) <= 300),
  created_at timestamptz not null default now()
);
create index if not exists activity_log_created_idx on public.activity_log (created_at desc);
create index if not exists activity_log_user_idx on public.activity_log (user_id, created_at desc);
alter table public.activity_log enable row level security;

-- Saat, e-posta ve ad sunucuda doldurulur (uygulama tarafından değiştirilemez)
create or replace function public.activity_fill()
returns trigger
language plpgsql
security definer
set search_path = ''
as $$
begin
  new.created_at := now();
  if new.user_id is not null then
    select u.email into new.email from auth.users u where u.id = new.user_id;
    select p.ad into new.ad from public.profiles p where p.id = new.user_id;
  end if;
  return new;
end;
$$;
drop trigger if exists activity_fill on public.activity_log;
create trigger activity_fill before insert on public.activity_log
  for each row execute procedure public.activity_fill();

-- 2) Yetkiler: üye yalnızca kendi adına kayıt ekler; okuma, düzeltme, silme yok. Adminler okur.
revoke all on public.activity_log from anon, authenticated;
grant insert (user_id, action, detail) on public.activity_log to authenticated;
grant select on public.activity_log to authenticated;
do $$ begin
  execute format('grant usage on sequence %s to authenticated', pg_get_serial_sequence('public.activity_log', 'id'));
end $$;
drop policy if exists "kendi etkinligini yaz" on public.activity_log;
drop policy if exists "admin etkinlik okuma" on public.activity_log;
create policy "kendi etkinligini yaz" on public.activity_log for insert to authenticated with check (user_id = auth.uid());
create policy "admin etkinlik okuma" on public.activity_log for select to authenticated using (public.is_admin());

-- 3) Kayıt olma: profil + etkinlik
create or replace function public.handle_new_user()
returns trigger
language plpgsql
security definer
set search_path = ''
as $$
declare
  onay boolean := coalesce((new.raw_user_meta_data ->> 'kvkk')::boolean, false);
begin
  insert into public.profiles (id, ad, email, kvkk_onay, kvkk_onay_tarihi)
  values (new.id, new.raw_user_meta_data ->> 'ad', new.email, onay, case when onay then now() end)
  on conflict (id) do nothing;
  insert into public.activity_log (user_id, action, detail) values (new.id, 'kayit', 'Hesap oluşturuldu');
  return new;
end;
$$;

-- 4) Giriş yapma (Supabase her girişte last_sign_in_at alanını günceller)
create or replace function public.log_sign_in()
returns trigger
language plpgsql
security definer
set search_path = ''
as $$
begin
  if new.last_sign_in_at is distinct from old.last_sign_in_at and new.last_sign_in_at is not null then
    insert into public.activity_log (user_id, action, detail) values (new.id, 'giris', 'Giriş yaptı');
  end if;
  return new;
end;
$$;
drop trigger if exists on_auth_user_sign_in on auth.users;
create trigger on_auth_user_sign_in after update of last_sign_in_at on auth.users
  for each row execute procedure public.log_sign_in();

-- 5) Hesap silme: üyenin tüm kayıtları silinir (KVKK); yalnızca e-postası maskelenmiş tek bir "hesap silindi" satırı kalır
create or replace function public.delete_my_account()
returns void
language plpgsql
security definer
set search_path = ''
as $$
declare
  em text;
begin
  if auth.uid() is null then
    raise exception 'Oturum açılmamış';
  end if;
  select email into em from auth.users where id = auth.uid();
  insert into public.activity_log (user_id, email, action, detail)
  values (null, left(split_part(em, '@', 1), 2) || '***@' || split_part(em, '@', 2), 'hesap_silindi', 'Üye hesabını ve verilerini sildi');
  delete from auth.users where id = auth.uid();
end;
$$;
revoke all on function public.delete_my_account() from public, anon;
grant execute on function public.delete_my_account() to authenticated;
