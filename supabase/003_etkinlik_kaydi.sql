-- DengeTartı — 3. güncelleme: etkinlik kaydı (kim, ne zaman, ne yaptı)
-- Bu dosyayı önceden çalıştırdıysanız da yeniden çalıştırın; güvenle tekrar edilebilir.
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
  -- uygulamadan gelen kayıtlarda saat her zaman sunucu saati; SQL Editor'den yapılan geçmiş aktarımında verilen saat korunur
  if auth.uid() is not null or new.created_at is null then
    new.created_at := now();
  end if;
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

-- 6) Günlük kayıtlardaki değişiklikler (yemek, su, egzersiz, adım) veritabanında otomatik kaydedilir.
--    Böylece uygulamanın eski sürümünü kullanan üyelerin işlemleri de akışa düşer.
create or replace function public.log_day_change()
returns trigger
language plpgsql
security definer
set search_path = ''
as $$
declare
  r jsonb;
  tag text := case when new.day <> (now() at time zone 'Europe/Istanbul')::date
                   then ' (' || to_char(new.day, 'DD.MM.YYYY') || ' için)' else '' end;
  oi jsonb := case when tg_op = 'UPDATE' then coalesce(old.items, '[]'::jsonb) else '[]'::jsonb end;
  oa jsonb := case when tg_op = 'UPDATE' then coalesce(old.act, '[]'::jsonb) else '[]'::jsonb end;
  ow int := case when tg_op = 'UPDATE' then old.water else 0 end;
begin
  begin
    for r in select value from jsonb_array_elements(coalesce(new.items, '[]'::jsonb))
             except all select value from jsonb_array_elements(oi) loop
      insert into public.activity_log (user_id, action, detail) values (new.user_id, 'yemek_ekle', left(
        case r ->> 'o' when 'kahvalti' then 'Kahvaltı' when 'ogle' then 'Öğle' when 'aksam' then 'Akşam' when 'ara' then 'Ara öğün' else 'Öğün' end
        || ': ' || coalesce(r ->> 'n', '?') || ' · ' || coalesce(r ->> 'kc', '?') || ' kcal' || tag, 300));
    end loop;
    for r in select value from jsonb_array_elements(oi)
             except all select value from jsonb_array_elements(coalesce(new.items, '[]'::jsonb)) loop
      insert into public.activity_log (user_id, action, detail) values (new.user_id, 'yemek_sil', left(coalesce(r ->> 'n', '?') || tag, 300));
    end loop;
    for r in select value from jsonb_array_elements(coalesce(new.act, '[]'::jsonb))
             except all select value from jsonb_array_elements(oa) loop
      if coalesce(r ->> 'adim', '0') <> '0' then
        insert into public.activity_log (user_id, action, detail) values (new.user_id, 'adim', left((r ->> 'adim') || ' adım · ' || coalesce(r ->> 'kc', '?') || ' kcal' || tag, 300));
      else
        insert into public.activity_log (user_id, action, detail) values (new.user_id, 'egz_ekle', left(coalesce(r ->> 'n', '?') || ' · ' || coalesce(r ->> 'm', '?') || ' dk · ' || coalesce(r ->> 'kc', '?') || ' kcal' || tag, 300));
      end if;
    end loop;
    for r in select value from jsonb_array_elements(oa)
             except all select value from jsonb_array_elements(coalesce(new.act, '[]'::jsonb)) loop
      insert into public.activity_log (user_id, action, detail) values (new.user_id, 'egz_sil', left(coalesce(r ->> 'n', '?') || tag, 300));
    end loop;
    if new.water <> ow then
      insert into public.activity_log (user_id, action, detail) values (new.user_id, 'su', new.water || ' bardak' || tag);
    end if;
  exception when others then
    null;  -- kayıt yazılamasa bile üyenin verisi kaydedilmeye devam eder
  end;
  return new;
end;
$$;
drop trigger if exists log_day_change on public.day_logs;
create trigger log_day_change after insert or update on public.day_logs
  for each row execute procedure public.log_day_change();

-- 7) Profil değişiklikleri (anket, kilo, fotoğraf, ad, admin yetkisi)
create or replace function public.log_profile_change()
returns trigger
language plpgsql
security definer
set search_path = ''
as $$
begin
  begin
    if new.form is not null and (tg_op = 'INSERT' or new.form is distinct from old.form) then
      if tg_op = 'UPDATE' and old.form is not null
         and (new.form - 'kilo' - 'kilo0' - 'kilolar' - 'ham') = (old.form - 'kilo' - 'kilo0' - 'kilolar' - 'ham') then
        insert into public.activity_log (user_id, action, detail) values (new.id, 'kilo', coalesce(new.form ->> 'kilo', '?') || ' kg');
      else
        insert into public.activity_log (user_id, action, detail) values (new.id, 'anket',
          case when tg_op = 'INSERT' or old.form is null then 'Anketi doldurdu' else 'Anketi güncelledi' end
          || ' · ' || coalesce(new.form ->> 'kilo', '?') || ' kg, hedef ' || coalesce(new.form ->> 'hkilo', '–') || ' kg');
      end if;
    end if;
    if tg_op = 'UPDATE' then
      if new.avatar is distinct from old.avatar then
        insert into public.activity_log (user_id, action, detail) values (new.id, 'foto', case when new.avatar is null then 'Profil fotoğrafını kaldırdı' else 'Profil fotoğrafını değiştirdi' end);
      end if;
      if new.ad is distinct from old.ad then
        insert into public.activity_log (user_id, action, detail) values (new.id, 'ad', left('Adını değiştirdi: ' || coalesce(new.ad, ''), 300));
      end if;
      if new.is_admin is distinct from old.is_admin then
        insert into public.activity_log (user_id, action, detail) values (new.id, 'yetki', case when new.is_admin then 'Admin yetkisi verildi' else 'Admin yetkisi kaldırıldı' end);
      end if;
    end if;
  exception when others then
    null;
  end;
  return new;
end;
$$;
drop trigger if exists log_profile_change on public.profiles;
create trigger log_profile_change after insert or update on public.profiles
  for each row execute procedure public.log_profile_change();

-- 8) Geçmişi akışa aktar: kayıt tarihi, son giriş, anket ve son 60 günün günlük kayıtları
--    (tekrar çalıştırılırsa önceki aktarım silinip yeniden yapılır)
delete from public.activity_log where detail like '% · geçmiş kayıt';
insert into public.activity_log (user_id, action, detail, created_at)
  select u.id, 'kayit', 'Hesap oluşturuldu · geçmiş kayıt', u.created_at from auth.users u
  where not exists (select 1 from public.activity_log a where a.user_id = u.id and a.action = 'kayit');
insert into public.activity_log (user_id, action, detail, created_at)
  select u.id, 'giris', 'Son giriş · geçmiş kayıt', u.last_sign_in_at from auth.users u
  where u.last_sign_in_at is not null
    and not exists (select 1 from public.activity_log a where a.user_id = u.id and a.action = 'giris' and a.created_at >= u.last_sign_in_at);
insert into public.activity_log (user_id, action, detail, created_at)
  select p.id, 'anket', 'Anket bilgileri · ' || coalesce(p.form ->> 'kilo', '?') || ' kg, hedef ' || coalesce(p.form ->> 'hkilo', '–') || ' kg · geçmiş kayıt',
         coalesce(p.updated_at, p.created_at)
  from public.profiles p where p.form is not null;
insert into public.activity_log (user_id, action, detail, created_at)
  select d.user_id, 'yemek_ekle',
         to_char(d.day, 'DD.MM') || ' günü ' || jsonb_array_length(d.items) || ' yiyecek · '
         || coalesce((select round(sum((e ->> 'kc')::numeric)) from jsonb_array_elements(d.items) e), 0) || ' kcal · geçmiş kayıt',
         d.updated_at
  from public.day_logs d where jsonb_array_length(d.items) > 0 and d.day >= current_date - 60;
insert into public.activity_log (user_id, action, detail, created_at)
  select d.user_id, 'egz_ekle',
         to_char(d.day, 'DD.MM') || ' günü ' || jsonb_array_length(d.act) || ' hareket · '
         || coalesce((select round(sum((e ->> 'kc')::numeric)) from jsonb_array_elements(d.act) e), 0) || ' kcal · geçmiş kayıt',
         d.updated_at
  from public.day_logs d where jsonb_array_length(coalesce(d.act, '[]'::jsonb)) > 0 and d.day >= current_date - 60;
insert into public.activity_log (user_id, action, detail, created_at)
  select d.user_id, 'su', to_char(d.day, 'DD.MM') || ' günü ' || d.water || ' bardak · geçmiş kayıt', d.updated_at
  from public.day_logs d where d.water > 0 and d.day >= current_date - 60;

-- Kontrol: aşağıdaki sorgu üye başına kaç etkinlik olduğunu gösterir
select coalesce(ad, email) as uye, count(*) as etkinlik, max(created_at) as son
from public.activity_log group by 1 order by 3 desc;
