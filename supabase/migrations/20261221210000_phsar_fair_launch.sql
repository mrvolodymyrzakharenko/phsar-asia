-- FAIR LAUNCH (owner, 2026-12-21: "Igen, csináld meg" – fixes from the gap check)
-- 1) The homepage switch / counter (public.phsar_ad_count) counts at most 3 live ads per account, so one person
--    cannot post 50 junk ads and switch phsar.asia to the portal on his own.
-- 2) An account can post at most 10 new listings in 24 hours (site and Telegram bot alike – trigger on phsar.listings).
-- 3) The $10 boost gift is earned by registering AND posting an ad: a slot of the first 50 is taken only once the
--    account has at least one listing. Before that the dashboard shows "post an ad to get your $10" (need_ad).

create or replace function public.phsar_ad_count()
returns int language sql stable security definer set search_path = '' as $$
  select coalesce(sum(least(n, 3)), 0)::int
    from (select count(*) n from phsar.listings where status = 'active' group by seller_id) x
$$;
grant execute on function public.phsar_ad_count() to anon, authenticated;

create or replace function phsar.listing_daily_limit() returns trigger
language plpgsql security definer set search_path = '' as $$
begin
  if (select count(*) from phsar.listings where seller_id = new.seller_id and created_at > now() - interval '24 hours') >= 10 then
    raise exception 'phsar_daily_limit' using errcode = 'P0001';
  end if;
  return new;
end $$;
drop trigger if exists phsar_listing_daily_limit on phsar.listings;
create trigger phsar_listing_daily_limit before insert on phsar.listings
  for each row execute function phsar.listing_daily_limit();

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
exception
  when raise_exception then
    if sqlerrm = 'phsar_daily_limit' then return json_build_object('ok', false, 'error', 'limit'); end if;
    raise;
  when check_violation or not_null_violation or invalid_text_representation then
    return json_build_object('ok', false, 'error', 'invalid');
end $$;

create or replace function public.phsar_my_boost_gift(p_admin_key text default null)
returns json language plpgsql volatile security definer set search_path = '' as $$
declare g phsar.boost_gifts; n int;
begin
  if auth.uid() is null then return json_build_object('ok', false, 'error', 'login'); end if;
  if p_admin_key is not null and phsar.is_admin(p_admin_key) then
    insert into phsar.gift_excluded (user_id) values (auth.uid()) on conflict do nothing;
    delete from phsar.boost_gifts where user_id = auth.uid();
  end if;
  if exists (select 1 from phsar.gift_excluded where user_id = auth.uid()) then
    return json_build_object('ok', true, 'gift', false, 'excluded', true);
  end if;
  select * into g from phsar.boost_gifts where user_id = auth.uid();
  if not found then
    perform pg_advisory_xact_lock(hashtext('phsar_boost_gifts'));
    select count(*) into n from phsar.boost_gifts;
    if n >= 50 then return json_build_object('ok', true, 'gift', false); end if;
    if not exists (select 1 from phsar.listings l join phsar.sellers s on s.id = l.seller_id where s.user_id = auth.uid()) then
      return json_build_object('ok', true, 'gift', false, 'need_ad', true, 'left', 50 - n);
    end if;
    insert into phsar.boost_gifts (user_id, no) values (auth.uid(), coalesce((select max(no) from phsar.boost_gifts), 0) + 1)
    on conflict (user_id) do nothing;
    select * into g from phsar.boost_gifts where user_id = auth.uid();
  end if;
  if g.user_id is null then return json_build_object('ok', true, 'gift', false); end if;
  return json_build_object('ok', true, 'gift', true, 'no', g.no, 'amount', g.amount,
    'balance', g.amount - g.spent, 'created_at', g.created_at);
end $$;
revoke execute on function public.phsar_my_boost_gift(text) from public, anon, authenticated;
grant execute on function public.phsar_my_boost_gift(text) to authenticated;
