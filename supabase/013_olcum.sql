-- DengeTartı — 13. güncelleme (isteğe bağlı): bel ve kalça ölçümü etkinlik kaydı
-- Supabase → SQL Editor → New query → tamamını yapıştırıp Run. (Tekrar çalıştırılabilir)
-- Ölçümler profiles.form içinde durur, yeni tablo gerekmez. Bu dosya çalıştırılmazsa uygulama yine çalışır;
-- yalnızca yönetim panelindeki etkinlik listesinde ölçüm kaydının yanında bir de "Anketi güncelledi" satırı görünür.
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
      elsif tg_op = 'UPDATE' and old.form is not null
         and (new.form - 'bel' - 'olcumler' - 'ham') = (old.form - 'bel' - 'olcumler' - 'ham') then
        null; -- ölçümü uygulama kendisi 'olcum' olarak yazar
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
