-- DengeTartı — 5. güncelleme: koşu kartlarında katılımcıların profil fotoğrafı, maskelenmiş adı, yaşı ve kulüp koşu sayısı
-- Supabase → SQL Editor → New query → tamamını yapıştırıp Run. (004'ten sonra; tekrar çalıştırılabilir)
-- Tam adlar uygulamaya hiç gönderilmez; maskeleme veritabanında yapılır. Örnek: "Egemen Efe Ay" → "Eg*** A***"

create or replace function public.mask_name(n text)
returns text
language sql
immutable
set search_path = ''
as $$
  select case when coalesce(array_length(a, 1), 0) = 0 then 'Üye'
              when array_length(a, 1) = 1 then left(a[1], 2) || '***'
              else left(a[1], 2) || '*** ' || left(a[array_length(a, 1)], 1) || '***' end
  from (select array_remove(regexp_split_to_array(trim(coalesce(n, '')), '\s+'), '') as a) s;
$$;

drop function if exists public.run_list();
create function public.run_list()
returns table (id bigint, title text, description text, starts_at timestamptz, location text, map_url text,
               distance_km numeric, level text, capacity int, cancelled boolean, katilimci int, katildim boolean, kisiler jsonb)
language sql
stable
security definer
set search_path = ''
as $$
  select e.id, e.title, e.description, e.starts_at, e.location, e.map_url, e.distance_km, e.level, e.capacity, e.cancelled,
         (select count(*) from public.run_participants p where p.event_id = e.id)::int,
         exists (select 1 from public.run_participants p where p.event_id = e.id and p.user_id = auth.uid()),
         coalesce((select jsonb_agg(jsonb_build_object(
                     'ad', case when x.user_id = auth.uid() then 'Siz' else public.mask_name(x.ad) end,
                     'foto', x.avatar,
                     'ben', x.user_id = auth.uid(),
                     'yas', case when x.form ->> 'yas' ~ '^[0-9]{1,3}$' then (x.form ->> 'yas')::int end,
                     'kosu', (select count(*) from public.run_participants q join public.run_events qe on qe.id = q.event_id
                              where q.user_id = x.user_id and not qe.cancelled)::int) order by x.joined_at)
                   from (select p.user_id, p.joined_at, pr.ad, pr.avatar, pr.form
                         from public.run_participants p left join public.profiles pr on pr.id = p.user_id
                         where p.event_id = e.id order by p.joined_at limit 12) x), '[]'::jsonb)
  from public.run_events e
  where auth.uid() is not null and e.starts_at > now() - interval '60 days'
  order by e.starts_at;
$$;
revoke all on function public.run_list() from public, anon;
grant execute on function public.run_list() to authenticated;
