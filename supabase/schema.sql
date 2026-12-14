-- DengeTartı veritabanı kurulumu
-- Supabase panelinde SQL Editor → New query → bu dosyanın tamamını yapıştırıp Run deyin.

-- 1) Profil: anket cevapları ve KVKK onayı
create table if not exists public.profiles (
  id uuid primary key references auth.users (id) on delete cascade,
  ad text,
  form jsonb,
  kvkk_onay boolean not null default false,
  kvkk_onay_tarihi timestamptz,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

-- 2) Günlük kayıtlar: yenenler, su, hareket
create table if not exists public.day_logs (
  user_id uuid not null references auth.users (id) on delete cascade,
  day date not null,
  items jsonb not null default '[]'::jsonb,
  water smallint not null default 0 check (water between 0 and 20),
  act jsonb not null default '[]'::jsonb,
  updated_at timestamptz not null default now(),
  primary key (user_id, day)
);

-- 3) Satır düzeyi güvenlik: herkes yalnızca kendi verisini görür ve değiştirir
alter table public.profiles enable row level security;
alter table public.day_logs enable row level security;

drop policy if exists "profil okuma" on public.profiles;
drop policy if exists "profil ekleme" on public.profiles;
drop policy if exists "profil guncelleme" on public.profiles;
drop policy if exists "profil silme" on public.profiles;
create policy "profil okuma" on public.profiles for select to authenticated using ((select auth.uid()) = id);
create policy "profil ekleme" on public.profiles for insert to authenticated with check ((select auth.uid()) = id);
create policy "profil guncelleme" on public.profiles for update to authenticated using ((select auth.uid()) = id) with check ((select auth.uid()) = id);
create policy "profil silme" on public.profiles for delete to authenticated using ((select auth.uid()) = id);

drop policy if exists "kayit okuma" on public.day_logs;
drop policy if exists "kayit ekleme" on public.day_logs;
drop policy if exists "kayit guncelleme" on public.day_logs;
drop policy if exists "kayit silme" on public.day_logs;
create policy "kayit okuma" on public.day_logs for select to authenticated using ((select auth.uid()) = user_id);
create policy "kayit ekleme" on public.day_logs for insert to authenticated with check ((select auth.uid()) = user_id);
create policy "kayit guncelleme" on public.day_logs for update to authenticated using ((select auth.uid()) = user_id) with check ((select auth.uid()) = user_id);
create policy "kayit silme" on public.day_logs for delete to authenticated using ((select auth.uid()) = user_id);

grant select, insert, update, delete on public.profiles to authenticated;
grant select, insert, update, delete on public.day_logs to authenticated;
revoke all on public.profiles from anon;
revoke all on public.day_logs from anon;

-- 4) Yeni üye olunca profil satırını ve KVKK onayını otomatik oluştur
create or replace function public.handle_new_user()
returns trigger
language plpgsql
security definer
set search_path = ''
as $$
declare
  onay boolean := coalesce((new.raw_user_meta_data ->> 'kvkk')::boolean, false);
begin
  insert into public.profiles (id, ad, kvkk_onay, kvkk_onay_tarihi)
  values (new.id, new.raw_user_meta_data ->> 'ad', onay, case when onay then now() end)
  on conflict (id) do nothing;
  return new;
end;
$$;

drop trigger if exists on_auth_user_created on auth.users;
create trigger on_auth_user_created
  after insert on auth.users
  for each row execute procedure public.handle_new_user();

-- 5) Kullanıcının kendi hesabını ve tüm verilerini silebilmesi (KVKK)
create or replace function public.delete_my_account()
returns void
language plpgsql
security definer
set search_path = ''
as $$
begin
  if auth.uid() is null then
    raise exception 'Oturum açılmamış';
  end if;
  delete from auth.users where id = auth.uid();  -- profiles ve day_logs "on delete cascade" ile silinir
end;
$$;

revoke all on function public.delete_my_account() from public, anon;
grant execute on function public.delete_my_account() to authenticated;


-- ===== 2. güncelleme (profil fotoğrafı ve admin paneli) =====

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
