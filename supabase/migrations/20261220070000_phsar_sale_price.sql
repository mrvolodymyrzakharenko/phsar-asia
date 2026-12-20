-- SALE PRICE (owner, 2026-12-20: "legyen áthúzott ár! és utána az olcsóbb"): a listing may show its earlier, higher price
-- struck through, followed by the new, lower price. old_price is kept only when it is higher than the price.
alter table phsar.listings add column if not exists old_price numeric(14,2) check (old_price is null or old_price > 0);

create or replace function phsar.listing_json(l phsar.listings, s phsar.sellers) returns json
language sql stable set search_path = '' as $$
  select json_build_object(
    'id', l.code, 'title', l.title, 'price', l.price, 'old_price', l.old_price, 'currency', l.currency, 'unit', l.price_unit,
    'cat', l.category, 'subcat', l.subcategory, 'brand', l.brand, 'city', l.city, 'area', l.area,
    'lat', l.lat, 'lng', l.lng, 'desc', l.description, 'specs', l.specs, 'photos', l.photos,
    'status', l.status, 'top', l.top, 'views', l.views, 'created_at', l.created_at,
    'seller', json_build_object('id', s.slug, 'name', s.name, 'type', s.seller_type,
                                'verified', s.verified_at is not null, 'logo', s.logo_url))
$$;

create or replace function public.phsar_save_listing(p jsonb)
returns json language plpgsql security definer set search_path = '' as $$
declare v_uid uuid := auth.uid(); v_seller uuid; v_code text; v_old numeric;
begin
  if v_uid is null then return json_build_object('ok', false, 'error', 'login'); end if;
  select id into v_seller from phsar.sellers where user_id = v_uid;
  if v_seller is null then return json_build_object('ok', false, 'error', 'no_seller'); end if;
  v_old := nullif(p->>'old_price','')::numeric;
  if v_old is not null and (p->>'price' is null or v_old <= (p->>'price')::numeric) then v_old := null; end if;
  if p ? 'id' then
    update phsar.listings set
      title = p->>'title', price = (p->>'price')::numeric, old_price = v_old, currency = coalesce(p->>'currency','USD'), price_unit = p->>'unit',
      category = p->>'cat', subcategory = p->>'subcat', brand = p->>'brand', city = p->>'city', area = p->>'area',
      lat = (p->>'lat')::float8, lng = (p->>'lng')::float8, description = p->>'desc',
      specs = coalesce(p->'specs','[]'::jsonb),
      photos = coalesce(array(select jsonb_array_elements_text(p->'photos')), '{}')
    where code = p->>'id' and seller_id = v_seller
    returning code into v_code;
    if v_code is null then return json_build_object('ok', false, 'error', 'not_found'); end if;
  else
    insert into phsar.listings(seller_id, title, price, old_price, currency, price_unit, category, subcategory, brand, city, area, lat, lng, description, specs, photos)
    values (v_seller, p->>'title', (p->>'price')::numeric, v_old, coalesce(p->>'currency','USD'), p->>'unit', p->>'cat', p->>'subcat', p->>'brand',
            p->>'city', p->>'area', (p->>'lat')::float8, (p->>'lng')::float8, p->>'desc', coalesce(p->'specs','[]'::jsonb),
            coalesce(array(select jsonb_array_elements_text(p->'photos')), '{}'))
    returning code into v_code;
  end if;
  return json_build_object('ok', true, 'id', v_code);
exception when check_violation or not_null_violation or invalid_text_representation then
  return json_build_object('ok', false, 'error', 'invalid');
end $$;
revoke execute on function phsar.listing_json from public;
