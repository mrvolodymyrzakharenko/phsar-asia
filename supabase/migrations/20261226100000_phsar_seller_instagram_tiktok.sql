-- Advertiser's own Instagram and TikTok next to the Facebook page (owner, 2026-12-26). Optional, set in My account → Shop profile,
-- shown as small icons on the listing cards, in the opened listing's Seller box and on the shop page.
alter table phsar.sellers
  add column if not exists instagram text check (instagram ~ '^https://www\.instagram\.com/[A-Za-z0-9._]{1,30}$'),
  add column if not exists tiktok    text check (tiktok ~ '^https://(www\.tiktok\.com/@[A-Za-z0-9._]{2,30}|(vt|vm)\.tiktok\.com/[A-Za-z0-9]{4,30})$');

create or replace function phsar.listing_json(l phsar.listings, s phsar.sellers)
returns json language sql stable set search_path = '' as $$
  select json_build_object(
    'id', l.code, 'title', l.title, 'price', l.price, 'old_price', l.old_price, 'currency', l.currency, 'unit', l.price_unit,
    'cat', l.category, 'subcat', l.subcategory, 'brand', l.brand, 'city', l.city, 'area', l.area,
    'lat', l.lat, 'lng', l.lng, 'desc', l.description, 'specs', l.specs, 'photos', l.photos,
    'status', l.status, 'top', l.top, 'views', l.views, 'created_at', l.created_at,
    'seller', json_build_object('id', s.slug, 'name', s.name, 'type', s.seller_type,
                                'verified', s.verified_at is not null, 'logo', s.logo_url,
                                'phone', s.phone, 'wa', s.whatsapp, 'tg', phsar.seller_tg(s),
                                'fb', s.facebook, 'ig', s.instagram, 'tt', s.tiktok))
$$;

create or replace function public.phsar_sellers(p_type text default null)
returns json language sql stable security definer set search_path = '' as $$
  select coalesce(json_agg(json_build_object(
    'id', s.slug, 'name', s.name, 'type', s.seller_type, 'verified', s.verified_at is not null,
    'since', extract(year from s.created_at)::int, 'city', s.city, 'area', s.area, 'about', s.about,
    'hours', s.hours, 'tg', phsar.seller_tg(s), 'phone', s.phone, 'wa', s.whatsapp, 'logo', s.logo_url,
    'fb', s.facebook, 'ig', s.instagram, 'tt', s.tiktok,
    'rating', (select round(avg(r.rating)::numeric, 1) from phsar.reviews r where r.seller_id = s.id),
    'reviews', (select count(*) from phsar.reviews r where r.seller_id = s.id),
    'listings', (select count(*) from phsar.listings l where l.seller_id = s.id and l.status = 'active'),
    'sold', (select count(*) from phsar.listings l where l.seller_id = s.id and l.status = 'sold')
  ) order by s.verified_at is null, s.name), '[]'::json)
  from phsar.sellers s where p_type is null or s.seller_type = p_type
$$;

-- wa, logo and fb only change when the caller sends them, so saving one form never wipes what another form set
-- (Shop profile does not send the logo: saving it used to delete the advertiser's picture)
create or replace function public.phsar_save_my_seller(p jsonb)
returns json language plpgsql security definer set search_path = '' as $$
declare v_uid uuid := auth.uid(); s phsar.sellers;
begin
  if v_uid is null then return json_build_object('ok', false, 'error', 'login'); end if;
  insert into phsar.sellers(user_id, slug, name, seller_type, city, area, about, hours, telegram, phone, whatsapp, logo_url, facebook, instagram, tiktok)
  values (v_uid, 'u-' || substr(replace(v_uid::text,'-',''), 1, 10), p->>'name', coalesce(p->>'type','Owner'),
          p->>'city', p->>'area', p->>'about', p->>'hours', p->>'tg', p->>'phone', nullif(trim(p->>'wa'),''), p->>'logo',
          nullif(trim(p->>'fb'),''), nullif(trim(p->>'ig'),''), nullif(trim(p->>'tt'),''))
  on conflict (user_id) do update set
    name = excluded.name, seller_type = excluded.seller_type, city = excluded.city, area = excluded.area,
    about = excluded.about, hours = excluded.hours, telegram = excluded.telegram, phone = excluded.phone,
    logo_url  = case when p ? 'logo' then excluded.logo_url else phsar.sellers.logo_url end,
    whatsapp = case when p ? 'wa' then excluded.whatsapp else phsar.sellers.whatsapp end,
    facebook  = case when p ? 'fb' then excluded.facebook  else phsar.sellers.facebook end,
    instagram = case when p ? 'ig' then excluded.instagram else phsar.sellers.instagram end,
    tiktok    = case when p ? 'tt' then excluded.tiktok    else phsar.sellers.tiktok end
  returning * into s;
  return json_build_object('ok', true, 'id', s.slug);
exception when check_violation or not_null_violation then
  return json_build_object('ok', false, 'error', 'invalid');
end $$;

create or replace function public.phsar_my_account()
returns json language sql stable security definer set search_path = '' as $$
  with s as (select * from phsar.sellers where user_id = auth.uid()),
       l as (select l.* from phsar.listings l join s on s.id = l.seller_id),
       v as (select status, method, created_at from phsar.verify_requests where user_id = auth.uid() order by created_at desc limit 1)
  select case when auth.uid() is null then json_build_object('ok', false, 'error', 'login') else json_build_object(
    'ok', true,
    'seller', (select json_build_object('id', s.slug, 'name', s.name, 'type', s.seller_type, 'verified', s.verified_at is not null,
                 'city', s.city, 'area', s.area, 'about', s.about, 'hours', s.hours, 'tg', s.telegram, 'phone', s.phone, 'wa', s.whatsapp, 'logo', s.logo_url,
                 'fb', s.facebook, 'ig', s.instagram, 'tt', s.tiktok) from s),
    'verify', (select row_to_json(v) from v),
    'alerts', (select json_build_object('telegram', a.telegram, 'kinds', a.kinds) from phsar.account_alerts a where a.user_id = auth.uid()),
    'stats', json_build_object(
      'listings', (select count(*) from l),
      'live',     (select count(*) from l where status = 'active'),
      'sold',     (select count(*) from l where status = 'sold'),
      'hidden',   (select count(*) from l where status = 'hidden'),
      'views',    (select coalesce(sum(views), 0) from l),
      'saves',    (select count(*) from phsar.favorites f join l on l.id = f.listing_id),
      'saved',    (select count(*) from phsar.favorites f where f.user_id = auth.uid()),
      'reviews',  (select count(*) from phsar.reviews r join s on s.id = r.seller_id),
      'rating',   (select round(avg(rating)::numeric, 1) from phsar.reviews r join s on s.id = r.seller_id))
  ) end
$$;
