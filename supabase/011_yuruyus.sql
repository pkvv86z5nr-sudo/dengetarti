-- DengeTartı — 11. güncelleme: yürüyüş başlatma ve konum paylaşımı
-- Supabase → SQL Editor → New query → tamamını yapıştırıp Run. (Tekrar çalıştırılabilir)
-- Üye "Yürüyüşe başla" dediğinde, izin verirse başlangıç (ve bitiş) noktası kaydedilir.
-- Yürüyüş boyunca sürekli takip yapılmaz. Konumu yalnızca üyenin kendisi ve yöneticiler görür.
-- 30 günden eski yürüyüşlerin koordinatları otomatik silinir (süre ve kalori kalır).

create table if not exists public.walks (
  id bigint generated always as identity primary key,
  user_id uuid not null default auth.uid() references auth.users (id) on delete cascade,
  started_at timestamptz not null default now(),
  ended_at timestamptz,
  lat double precision check (lat between -90 and 90),
  lng double precision check (lng between -180 and 180),
  acc real check (acc >= 0),
  end_lat double precision check (end_lat between -90 and 90),
  end_lng double precision check (end_lng between -180 and 180),
  end_acc real check (end_acc >= 0),
  minutes int check (minutes between 0 and 1440),
  kc int check (kc between 0 and 10000),
  check ((lat is null) = (lng is null)),
  check ((end_lat is null) = (end_lng is null))
);
create index if not exists walks_user_idx on public.walks (user_id, started_at desc);
create index if not exists walks_started_idx on public.walks (started_at desc);
-- aynı anda tek açık yürüyüş
create unique index if not exists walks_one_open on public.walks (user_id) where ended_at is null;

alter table public.walks enable row level security;
revoke all on public.walks from anon, authenticated;
grant select, delete on public.walks to authenticated;
grant insert (lat, lng, acc) on public.walks to authenticated;
grant update (ended_at, end_lat, end_lng, end_acc, minutes, kc) on public.walks to authenticated;

drop policy if exists "yuruyus okuma" on public.walks;
drop policy if exists "yuruyus ekleme" on public.walks;
drop policy if exists "yuruyus bitirme" on public.walks;
drop policy if exists "yuruyus silme" on public.walks;
create policy "yuruyus okuma" on public.walks for select to authenticated using (user_id = auth.uid() or public.is_admin());
create policy "yuruyus ekleme" on public.walks for insert to authenticated with check (user_id = auth.uid());
create policy "yuruyus bitirme" on public.walks for update to authenticated using (user_id = auth.uid()) with check (user_id = auth.uid());
create policy "yuruyus silme" on public.walks for delete to authenticated using (user_id = auth.uid() or public.is_admin());

-- 30 günden eski koordinatları temizle (her yeni yürüyüşte çalışır)
create or replace function public.walks_forget_old()
returns trigger language plpgsql security definer set search_path = '' as $$
begin
  update public.walks set lat = null, lng = null, acc = null, end_lat = null, end_lng = null, end_acc = null
   where started_at < now() - interval '30 days' and (lat is not null or end_lat is not null);
  -- 12 saatten uzun süredir açık kalan (bitirilmeyen) yürüyüşleri kapat
  update public.walks set ended_at = started_at + interval '12 hours'
   where user_id = new.user_id and ended_at is null and started_at < now() - interval '12 hours';
  return new;
end $$;
revoke all on function public.walks_forget_old() from public, anon, authenticated;
drop trigger if exists walks_forget_old on public.walks;
create trigger walks_forget_old before insert on public.walks for each row execute function public.walks_forget_old();

-- yönetici paneli canlı görsün
do $$ begin
  if not exists (select 1 from pg_publication_tables where pubname = 'supabase_realtime' and schemaname = 'public' and tablename = 'walks') then
    alter publication supabase_realtime add table public.walks;
  end if;
end $$;
