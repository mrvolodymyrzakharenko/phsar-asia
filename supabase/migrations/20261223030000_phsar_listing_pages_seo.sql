-- PHSAR.ASIA – every listing has its own HTML page for Google (owner, 2026-12-23).
-- Read-only: api/listing.js (page) and api/sitemap.js (sitemap.xml). Opening them on the server never counts a view.
create or replace function public.phsar_listing_page(p_code text)
returns json language sql stable security definer set search_path = '' as $$
  select json_build_object(
    'listing', phsar.listing_json(l, s),
    'saves', (select count(*) from phsar.favorites f where f.listing_id = l.id),
    'since', extract(year from s.created_at)::int,
    'active', (select count(*) from phsar.listings x where x.seller_id = s.id and x.status = 'active'),
    'sold', (select count(*) from phsar.listings x where x.seller_id = s.id and x.status = 'sold'),
    'more', (select coalesce(json_agg(phsar.listing_json(m, ms)), '[]'::json)
             from (select x.* from phsar.listings x where x.status = 'active' and x.id <> l.id
                   order by (x.category = l.category) desc, x.top desc, x.created_at desc limit 6) m
             join phsar.sellers ms on ms.id = m.seller_id))
  from phsar.listings l join phsar.sellers s on s.id = l.seller_id
  where l.code = p_code and l.status <> 'hidden'
$$;

create or replace function public.phsar_sitemap()
returns json language sql stable security definer set search_path = '' as $$
  select coalesce(json_agg(json_build_object('id', x.code, 'title', x.title, 'cat', x.category, 'subcat', x.subcategory,
                  'city', x.city, 'photo', x.photos[1], 'created_at', x.created_at) order by x.created_at desc), '[]'::json)
  from (select * from phsar.listings where status = 'active' order by created_at desc limit 40000) x
$$;

revoke execute on function public.phsar_listing_page(text), public.phsar_sitemap() from public;
grant execute on function public.phsar_listing_page(text), public.phsar_sitemap() to anon, authenticated;
