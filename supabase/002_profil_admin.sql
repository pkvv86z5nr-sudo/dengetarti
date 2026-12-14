-- DengeTartı — 2. güncelleme: profil fotoğrafı, e-posta ve admin paneli
-- Supabase → SQL Editor → New query → bu dosyanın tamamını yapıştırıp Run deyin.
-- Birden fazla kez çalıştırılsa da sorun çıkarmaz.

-- 1) Yeni sütunlar
alter table public.profiles add column if not exists email text;
alter table public.profiles add column if not exists avatar text;
alter table public.profiles add column if not exists is_admin boolean not null default false;

-- Var olan üyelerin e-postasını doldur
update public.profiles p set email = u.email from auth.users u where u.id = p.id and p.email is null;

-- 2) Yeni üye olunca e-postayı da kaydet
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
  return new;
end;
$$;

-- 3) Kullanıcılar yalnızca belirli sütunları değiştirebilir (kendini admin yapamaz, KVKK kaydını değiştiremez)
revoke insert, update on public.profiles from authenticated;
grant insert (id, ad, form, avatar, updated_at) on public.profiles to authenticated;
grant update (ad, form, avatar, updated_at) on public.profiles to authenticated;

-- 4) Admin kontrolü
create or replace function public.is_admin()
returns boolean
language sql
stable
security definer
set search_path = ''
as $$
  select coalesce((select p.is_admin from public.profiles p where p.id = auth.uid()), false);
$$;
revoke all on function public.is_admin() from public, anon;
grant execute on function public.is_admin() to authenticated;

-- 5) Adminler tüm profilleri ve günlük kayıtları okuyabilir (yalnızca okuma)
drop policy if exists "admin profil okuma" on public.profiles;
drop policy if exists "admin kayit okuma" on public.day_logs;
create policy "admin profil okuma" on public.profiles for select to authenticated using (public.is_admin());
create policy "admin kayit okuma" on public.day_logs for select to authenticated using (public.is_admin());

-- 6) Kendinizi admin yapmak için aşağıdaki satırdaki e-postayı kendi e-postanızla değiştirip
--    sadece bu satırı ayrıca çalıştırın:
-- update public.profiles set is_admin = true where email = 'SIZIN-EPOSTANIZ@ornek.com';
