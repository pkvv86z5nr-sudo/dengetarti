-- DengeTartı — 8. güncelleme: üyelik avantajları (anlaşmalı yerler ve indirimler)
-- Supabase → SQL Editor → New query → tamamını yapıştırıp Run. (Tekrar çalıştırılabilir)
-- Liste herkese açık bir sayfada (/avantajlar) gösterilir; Wallet kartındaki "Üyelik avantajları" düğmesi oraya gider.
-- Yalnızca yöneticiler ekler, düzenler, siler.

create table if not exists public.partners (
  id bigint generated always as identity primary key,
  name text not null check (char_length(name) between 2 and 80),
  discount text not null check (char_length(discount) between 1 and 60),
  category text not null default 'Diğer' check (category in ('Spor', 'Sağlıklı yemek', 'Kafe', 'Sağlık', 'Mağaza', 'Diğer')),
  address text check (address is null or char_length(address) <= 160),
  map_url text check (map_url is null or map_url ~ '^https://'),
  note text check (note is null or char_length(note) <= 300),
  active boolean not null default true,
  sort int not null default 0,
  created_at timestamptz not null default now()
);
alter table public.partners enable row level security;

revoke all on public.partners from anon, authenticated;
grant select on public.partners to anon, authenticated;
grant insert, update, delete on public.partners to authenticated;
do $$ begin
  execute format('grant usage on sequence %s to authenticated', pg_get_serial_sequence('public.partners', 'id'));
end $$;

drop policy if exists "avantaj okuma" on public.partners;
drop policy if exists "avantaj herkese acik" on public.partners;
drop policy if exists "avantaj admin ekleme" on public.partners;
drop policy if exists "avantaj admin guncelleme" on public.partners;
drop policy if exists "avantaj admin silme" on public.partners;
-- Giriş yapmamış ziyaretçi yalnızca yayındakileri görür (is_admin anon için çağrılamaz, bu yüzden ayrı kural)
create policy "avantaj herkese acik" on public.partners for select to anon using (active);
create policy "avantaj okuma" on public.partners for select to authenticated using (active or public.is_admin());
create policy "avantaj admin ekleme" on public.partners for insert to authenticated with check (public.is_admin());
create policy "avantaj admin guncelleme" on public.partners for update to authenticated using (public.is_admin()) with check (public.is_admin());
create policy "avantaj admin silme" on public.partners for delete to authenticated using (public.is_admin());
