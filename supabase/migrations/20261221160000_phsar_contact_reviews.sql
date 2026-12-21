-- PHSAR.ASIA – buyers reach the advertiser + real seller reviews (owner, 2026-12-21: "old meg", "élesítsd az értékelést").
-- 1) The advertiser's own phone and Telegram (given on /post or in the bot as the listing's contact) are part of every
--    listing and of the shops list, so Call / WhatsApp / Telegram go to the advertiser, not to PHSAR.ASIA support.
-- 2) phsar_add_review: signed-in buyers rate an advertiser 1–5 stars with an optional comment – one review per buyer per
--    advertiser (writing again updates it), never your own. phsar_seller_reviews also returns the review id.

create or replace function phsar.listing_json(l phsar.listings, s phsar.sellers)
returns json language sql stable set search_path = '' as $$
  select json_build_object(
    'id', l.code, 'title', l.title, 'price', l.price, 'old_price', l.old_price, 'currency', l.currency, 'unit', l.price_unit,
    'cat', l.category, 'subcat', l.subcategory, 'brand', l.brand, 'city', l.city, 'area', l.area,
    'lat', l.lat, 'lng', l.lng, 'desc', l.description, 'specs', l.specs, 'photos', l.photos,
    'status', l.status, 'top', l.top, 'views', l.views, 'created_at', l.created_at,
    'seller', json_build_object('id', s.slug, 'name', s.name, 'type', s.seller_type,
                                'verified', s.verified_at is not null, 'logo', s.logo_url,
                                'phone', s.phone, 'tg', s.telegram))
$$;
revoke execute on function phsar.listing_json from public;

create or replace function public.phsar_sellers(p_type text default null)
returns json language sql stable security definer set search_path = '' as $$
  select coalesce(json_agg(json_build_object(
    'id', s.slug, 'name', s.name, 'type', s.seller_type, 'verified', s.verified_at is not null,
    'since', extract(year from s.created_at)::int, 'city', s.city, 'area', s.area, 'about', s.about,
    'hours', s.hours, 'tg', s.telegram, 'phone', s.phone, 'logo', s.logo_url,
    'rating', (select round(avg(r.rating)::numeric, 1) from phsar.reviews r where r.seller_id = s.id),
    'reviews', (select count(*) from phsar.reviews r where r.seller_id = s.id),
    'listings', (select count(*) from phsar.listings l where l.seller_id = s.id and l.status = 'active'),
    'sold', (select count(*) from phsar.listings l where l.seller_id = s.id and l.status = 'sold')
  ) order by s.verified_at is null, s.name), '[]'::json)
  from phsar.sellers s where p_type is null or s.seller_type = p_type
$$;

create or replace function public.phsar_seller_reviews(p_seller text, p_limit int default 20)
returns json language sql stable security definer set search_path = '' as $$
  select coalesce(json_agg(json_build_object('id', r.id, 'author', r.author, 'rating', r.rating, 'body', r.body,
                  'created_at', r.created_at, 'mine', r.user_id is not null and r.user_id = auth.uid())
                  order by r.created_at desc), '[]'::json)
  from (select r.* from phsar.reviews r join phsar.sellers s on s.id = r.seller_id
        where s.slug = p_seller order by r.created_at desc limit least(greatest(p_limit,1),100)) r
$$;

create unique index if not exists phsar_reviews_one_per_user on phsar.reviews (seller_id, user_id) where user_id is not null;

create or replace function public.phsar_add_review(p_seller text, p_rating int, p_body text default null)
returns json language plpgsql security definer set search_path = '' as $$
declare v_uid uuid := auth.uid(); s phsar.sellers; v_author text; m jsonb; v_email text;
begin
  if v_uid is null then return json_build_object('ok', false, 'error', 'login'); end if;
  if p_rating is null or p_rating < 1 or p_rating > 5 then return json_build_object('ok', false, 'error', 'rating'); end if;
  select * into s from phsar.sellers where slug = p_seller;
  if not found then return json_build_object('ok', false, 'error', 'not_found'); end if;
  if s.user_id = v_uid then return json_build_object('ok', false, 'error', 'own'); end if;
  select raw_user_meta_data, email into m, v_email from auth.users where id = v_uid;
  v_author := nullif(trim(coalesce(m->>'full_name', m->>'name', split_part(coalesce(v_email, ''), '@', 1))), '');
  v_author := left(coalesce(split_part(v_author, ' ', 1), 'Buyer'), 60);
  insert into phsar.reviews(seller_id, user_id, author, rating, body)
  values (s.id, v_uid, v_author, p_rating, nullif(left(trim(coalesce(p_body, '')), 1000), ''))
  on conflict (seller_id, user_id) where user_id is not null
  do update set rating = excluded.rating, body = excluded.body, created_at = now();
  return json_build_object('ok', true,
    'rating', (select round(avg(r.rating)::numeric, 1) from phsar.reviews r where r.seller_id = s.id),
    'reviews', (select count(*) from phsar.reviews r where r.seller_id = s.id));
end $$;

revoke execute on function public.phsar_add_review from public, anon, authenticated;
grant execute on function public.phsar_add_review to authenticated;
grant execute on function public.phsar_sellers, public.phsar_seller_reviews to anon, authenticated;
