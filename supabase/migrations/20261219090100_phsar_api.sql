-- PHSAR.ASIA API: the site only calls these public.phsar_* functions (supabase.rpc('phsar_...')).

create or replace function phsar.listing_json(l phsar.listings, s phsar.sellers) returns json
language sql stable set search_path = '' as $$
  select json_build_object(
    'id', l.code, 'title', l.title, 'price', l.price, 'currency', l.currency, 'unit', l.price_unit,
    'cat', l.category, 'subcat', l.subcategory, 'brand', l.brand, 'city', l.city, 'area', l.area,
    'lat', l.lat, 'lng', l.lng, 'desc', l.description, 'specs', l.specs, 'photos', l.photos,
    'status', l.status, 'top', l.top, 'views', l.views, 'created_at', l.created_at,
    'seller', json_build_object('id', s.slug, 'name', s.name, 'type', s.seller_type,
                                'verified', s.verified_at is not null, 'logo', s.logo_url))
$$;

-- list / search listings
create or replace function public.phsar_listings(
  p_category text default null, p_subcategory text default null, p_brand text default null,
  p_q text default null, p_city text default null, p_seller text default null,
  p_limit int default 40, p_offset int default 0)
returns json language sql stable security definer set search_path = '' as $$
  select coalesce(json_agg(phsar.listing_json(l, s) order by l.top desc, l.created_at desc), '[]'::json)
  from (
    select l.* from phsar.listings l join phsar.sellers s on s.id = l.seller_id
    where l.status = 'active'
      and (p_category is null or l.category = p_category)
      and (p_subcategory is null or l.subcategory = p_subcategory)
      and (p_brand is null or l.brand = p_brand)
      and (p_city is null or l.city = p_city)
      and (p_seller is null or s.slug = p_seller)
      and (p_q is null or l.title ilike '%' || p_q || '%' or l.description ilike '%' || p_q || '%')
    order by l.top desc, l.created_at desc
    limit least(greatest(p_limit, 1), 100) offset greatest(p_offset, 0)
  ) l join phsar.sellers s on s.id = l.seller_id
$$;

-- one listing (counts a view) with saves count
create or replace function public.phsar_listing(p_code text)
returns json language plpgsql security definer set search_path = '' as $$
declare l phsar.listings; s phsar.sellers;
begin
  update phsar.listings set views = views + 1 where code = p_code and status <> 'hidden' returning * into l;
  if not found then return null; end if;
  select * into s from phsar.sellers where id = l.seller_id;
  return (phsar.listing_json(l, s)::jsonb
          || jsonb_build_object('saves', (select count(*) from phsar.favorites f where f.listing_id = l.id)))::json;
end $$;

-- advertisers (shops page) with rating, listing and sold counts
create or replace function public.phsar_sellers(p_type text default null)
returns json language sql stable security definer set search_path = '' as $$
  select coalesce(json_agg(json_build_object(
    'id', s.slug, 'name', s.name, 'type', s.seller_type, 'verified', s.verified_at is not null,
    'since', extract(year from s.created_at)::int, 'city', s.city, 'area', s.area, 'about', s.about,
    'hours', s.hours, 'tg', s.telegram, 'logo', s.logo_url,
    'rating', (select round(avg(r.rating)::numeric, 1) from phsar.reviews r where r.seller_id = s.id),
    'reviews', (select count(*) from phsar.reviews r where r.seller_id = s.id),
    'listings', (select count(*) from phsar.listings l where l.seller_id = s.id and l.status = 'active'),
    'sold', (select count(*) from phsar.listings l where l.seller_id = s.id and l.status = 'sold')
  ) order by s.verified_at is null, s.name), '[]'::json)
  from phsar.sellers s where p_type is null or s.seller_type = p_type
$$;

create or replace function public.phsar_seller_reviews(p_seller text, p_limit int default 20)
returns json language sql stable security definer set search_path = '' as $$
  select coalesce(json_agg(json_build_object('author', r.author, 'rating', r.rating, 'body', r.body, 'created_at', r.created_at)
                  order by r.created_at desc), '[]'::json)
  from (select r.* from phsar.reviews r join phsar.sellers s on s.id = r.seller_id
        where s.slug = p_seller order by r.created_at desc limit least(greatest(p_limit,1),100)) r
$$;

create or replace function public.phsar_jobs(p_category text default null, p_city text default null)
returns json language sql stable security definer set search_path = '' as $$
  select coalesce(json_agg(json_build_object(
    'id', j.code, 't', j.title, 'co', j.company, 'cat', j.category, 'type', j.job_type, 'city', j.city, 'area', j.area,
    'min', j.salary_min, 'max', j.salary_max, 'lang', j.languages, 'details', j.details, 'example', j.is_example,
    'v', s.verified_at is not null, 'seller', s.slug, 'date', j.created_at::date
  ) order by j.created_at desc), '[]'::json)
  from phsar.jobs j left join phsar.sellers s on s.id = j.seller_id
  where j.status = 'active' and (p_category is null or j.category = p_category) and (p_city is null or j.city = p_city)
$$;

create or replace function public.phsar_services(p_category text default null, p_city text default null)
returns json language sql stable security definer set search_path = '' as $$
  select coalesce(json_agg(json_build_object(
    'id', v.code, 't', v.title, 'cat', v.category, 'sub', v.subservice, 'city', v.city, 'area', v.area,
    'from', v.price_from, 'details', v.details, 'photos', v.photos, 'example', v.is_example,
    'v', s.verified_at is not null, 'seller', s.slug
  ) order by v.created_at desc), '[]'::json)
  from phsar.services v left join phsar.sellers s on s.id = v.seller_id
  where v.status = 'active' and (p_category is null or v.category = p_category) and (p_city is null or v.city = p_city)
$$;

-- report a listing (anyone)
create or replace function public.phsar_report(p_code text, p_reason text, p_note text default null)
returns json language plpgsql security definer set search_path = '' as $$
declare v_id bigint;
begin
  select id into v_id from phsar.listings where code = p_code;
  if v_id is null then return json_build_object('ok', false, 'error', 'not_found'); end if;
  insert into phsar.reports(listing_id, user_id, reason, note) values (v_id, auth.uid(), left(p_reason, 40), left(p_note, 1000));
  return json_build_object('ok', true);
end $$;

-- price alert via Telegram (anyone)
create or replace function public.phsar_price_alert(p_code text, p_telegram text)
returns json language plpgsql security definer set search_path = '' as $$
declare v_id bigint; v_tg text := nullif(regexp_replace(trim(coalesce(p_telegram,'')), '^@', ''), '');
begin
  select id into v_id from phsar.listings where code = p_code and status = 'active';
  if v_id is null or v_tg is null then return json_build_object('ok', false, 'error', 'invalid'); end if;
  insert into phsar.price_alerts(listing_id, telegram) values (v_id, v_tg) on conflict do nothing;
  return json_build_object('ok', true);
end $$;

-- ===== signed-in users =====
create or replace function public.phsar_toggle_favorite(p_code text)
returns json language plpgsql security definer set search_path = '' as $$
declare v_id bigint; v_uid uuid := auth.uid();
begin
  if v_uid is null then return json_build_object('ok', false, 'error', 'login'); end if;
  select id into v_id from phsar.listings where code = p_code;
  if v_id is null then return json_build_object('ok', false, 'error', 'not_found'); end if;
  delete from phsar.favorites where user_id = v_uid and listing_id = v_id;
  if found then return json_build_object('ok', true, 'saved', false); end if;
  insert into phsar.favorites(user_id, listing_id) values (v_uid, v_id);
  return json_build_object('ok', true, 'saved', true);
end $$;

create or replace function public.phsar_my_favorites()
returns json language sql stable security definer set search_path = '' as $$
  select coalesce(json_agg(phsar.listing_json(l, s) order by f.created_at desc), '[]'::json)
  from phsar.favorites f join phsar.listings l on l.id = f.listing_id join phsar.sellers s on s.id = l.seller_id
  where f.user_id = auth.uid()
$$;

-- create / update the signed-in user's advertiser profile ("verified" is set by admins only)
create or replace function public.phsar_save_my_seller(p jsonb)
returns json language plpgsql security definer set search_path = '' as $$
declare v_uid uuid := auth.uid(); s phsar.sellers;
begin
  if v_uid is null then return json_build_object('ok', false, 'error', 'login'); end if;
  insert into phsar.sellers(user_id, slug, name, seller_type, city, area, about, hours, telegram, phone, logo_url)
  values (v_uid, 'u-' || substr(replace(v_uid::text,'-',''), 1, 10), p->>'name', coalesce(p->>'type','Owner'),
          p->>'city', p->>'area', p->>'about', p->>'hours', p->>'tg', p->>'phone', p->>'logo')
  on conflict (user_id) do update set
    name = excluded.name, seller_type = excluded.seller_type, city = excluded.city, area = excluded.area,
    about = excluded.about, hours = excluded.hours, telegram = excluded.telegram, phone = excluded.phone, logo_url = excluded.logo_url
  returning * into s;
  return json_build_object('ok', true, 'id', s.slug);
exception when check_violation or not_null_violation then
  return json_build_object('ok', false, 'error', 'invalid');
end $$;

-- create (no code) or update (own code) a listing
create or replace function public.phsar_save_listing(p jsonb)
returns json language plpgsql security definer set search_path = '' as $$
declare v_uid uuid := auth.uid(); v_seller uuid; v_code text;
begin
  if v_uid is null then return json_build_object('ok', false, 'error', 'login'); end if;
  select id into v_seller from phsar.sellers where user_id = v_uid;
  if v_seller is null then return json_build_object('ok', false, 'error', 'no_seller'); end if;
  if p ? 'id' then
    update phsar.listings set
      title = p->>'title', price = (p->>'price')::numeric, currency = coalesce(p->>'currency','USD'), price_unit = p->>'unit',
      category = p->>'cat', subcategory = p->>'subcat', brand = p->>'brand', city = p->>'city', area = p->>'area',
      lat = (p->>'lat')::float8, lng = (p->>'lng')::float8, description = p->>'desc',
      specs = coalesce(p->'specs','[]'::jsonb),
      photos = coalesce(array(select jsonb_array_elements_text(p->'photos')), '{}')
    where code = p->>'id' and seller_id = v_seller
    returning code into v_code;
    if v_code is null then return json_build_object('ok', false, 'error', 'not_found'); end if;
  else
    insert into phsar.listings(seller_id, title, price, currency, price_unit, category, subcategory, brand, city, area, lat, lng, description, specs, photos)
    values (v_seller, p->>'title', (p->>'price')::numeric, coalesce(p->>'currency','USD'), p->>'unit', p->>'cat', p->>'subcat', p->>'brand',
            p->>'city', p->>'area', (p->>'lat')::float8, (p->>'lng')::float8, p->>'desc', coalesce(p->'specs','[]'::jsonb),
            coalesce(array(select jsonb_array_elements_text(p->'photos')), '{}'))
    returning code into v_code;
  end if;
  return json_build_object('ok', true, 'id', v_code);
exception when check_violation or not_null_violation or invalid_text_representation then
  return json_build_object('ok', false, 'error', 'invalid');
end $$;

create or replace function public.phsar_set_listing_status(p_code text, p_status text)
returns json language plpgsql security definer set search_path = '' as $$
declare v_uid uuid := auth.uid();
begin
  if v_uid is null then return json_build_object('ok', false, 'error', 'login'); end if;
  if p_status not in ('active','sold','hidden') then return json_build_object('ok', false, 'error', 'invalid'); end if;
  update phsar.listings l set status = p_status from phsar.sellers s
   where l.code = p_code and s.id = l.seller_id and s.user_id = v_uid;
  return json_build_object('ok', found);
end $$;

create or replace function public.phsar_my_listings()
returns json language sql stable security definer set search_path = '' as $$
  select coalesce(json_agg(phsar.listing_json(l, s) order by l.created_at desc), '[]'::json)
  from phsar.listings l join phsar.sellers s on s.id = l.seller_id where s.user_id = auth.uid()
$$;

-- who may call what
revoke execute on function public.phsar_listings, public.phsar_listing, public.phsar_sellers, public.phsar_seller_reviews,
  public.phsar_jobs, public.phsar_services, public.phsar_report, public.phsar_price_alert,
  public.phsar_toggle_favorite, public.phsar_my_favorites, public.phsar_save_my_seller, public.phsar_save_listing,
  public.phsar_set_listing_status, public.phsar_my_listings from public, anon, authenticated;
grant execute on function public.phsar_listings, public.phsar_listing, public.phsar_sellers, public.phsar_seller_reviews,
  public.phsar_jobs, public.phsar_services, public.phsar_report, public.phsar_price_alert to anon, authenticated;
grant execute on function public.phsar_toggle_favorite, public.phsar_my_favorites, public.phsar_save_my_seller,
  public.phsar_save_listing, public.phsar_set_listing_status, public.phsar_my_listings to authenticated;
revoke execute on function phsar.listing_json, phsar.touch_updated_at from public;

-- photos: public bucket, users upload only into their own folder (<user id>/...)
insert into storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
values ('phsar-photos', 'phsar-photos', true, 10485760, array['image/jpeg','image/png','image/webp'])
on conflict (id) do nothing;

drop policy if exists "phsar photos insert own" on storage.objects;
create policy "phsar photos insert own" on storage.objects for insert to authenticated
  with check (bucket_id = 'phsar-photos' and (storage.foldername(name))[1] = (select auth.uid())::text);
drop policy if exists "phsar photos update own" on storage.objects;
create policy "phsar photos update own" on storage.objects for update to authenticated
  using (bucket_id = 'phsar-photos' and (storage.foldername(name))[1] = (select auth.uid())::text);
drop policy if exists "phsar photos delete own" on storage.objects;
create policy "phsar photos delete own" on storage.objects for delete to authenticated
  using (bucket_id = 'phsar-photos' and (storage.foldername(name))[1] = (select auth.uid())::text);
