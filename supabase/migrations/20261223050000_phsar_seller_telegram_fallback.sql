-- PHSAR.ASIA (owner, 2026-12-23: "ha telegrammal regisztrált, akkor legyen kint"): the advertiser's Telegram shown on the site is
-- the one on the profile; if that is empty, the username of the Telegram account they signed up with / connected.
create or replace function phsar.seller_tg(s phsar.sellers)
returns text language sql stable set search_path = '' as $$
  select coalesce(nullif(trim(s.telegram), ''),
                  (select nullif(t.username, '') from phsar.tg_users t where t.user_id = s.user_id limit 1))
$$;
revoke execute on function phsar.seller_tg(phsar.sellers) from public;

create or replace function phsar.listing_json(l phsar.listings, s phsar.sellers)
returns json language sql stable set search_path = '' as $$
  select json_build_object(
    'id', l.code, 'title', l.title, 'price', l.price, 'old_price', l.old_price, 'currency', l.currency, 'unit', l.price_unit,
    'cat', l.category, 'subcat', l.subcategory, 'brand', l.brand, 'city', l.city, 'area', l.area,
    'lat', l.lat, 'lng', l.lng, 'desc', l.description, 'specs', l.specs, 'photos', l.photos,
    'status', l.status, 'top', l.top, 'views', l.views, 'created_at', l.created_at,
    'seller', json_build_object('id', s.slug, 'name', s.name, 'type', s.seller_type,
                                'verified', s.verified_at is not null, 'logo', s.logo_url,
                                'phone', s.phone, 'tg', phsar.seller_tg(s)))
$$;

create or replace function public.phsar_sellers(p_type text default null)
returns json language sql stable security definer set search_path = '' as $$
  select coalesce(json_agg(json_build_object(
    'id', s.slug, 'name', s.name, 'type', s.seller_type, 'verified', s.verified_at is not null,
    'since', extract(year from s.created_at)::int, 'city', s.city, 'area', s.area, 'about', s.about,
    'hours', s.hours, 'tg', phsar.seller_tg(s), 'phone', s.phone, 'logo', s.logo_url,
    'rating', (select round(avg(r.rating)::numeric, 1) from phsar.reviews r where r.seller_id = s.id),
    'reviews', (select count(*) from phsar.reviews r where r.seller_id = s.id),
    'listings', (select count(*) from phsar.listings l where l.seller_id = s.id and l.status = 'active'),
    'sold', (select count(*) from phsar.listings l where l.seller_id = s.id and l.status = 'sold')
  ) order by s.verified_at is null, s.name), '[]'::json)
  from phsar.sellers s where p_type is null or s.seller_type = p_type
$$;
