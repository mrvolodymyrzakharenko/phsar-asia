-- BOOST (owner, 2026-12-21): advertisers boost a listing to the TOP spots for 3 / 7 / 15 / 30 days.
-- Paid from the $10 boost gift (first 50 accounts) or, without enough gift credit, requested and paid via
-- Telegram support – the admin starts it on /admin → Listings. A boost sets listings.top (everything already
-- sorts by top and shows the TOP badge) until boosted_until; phsar.boost_expire() (pg_cron, every 10 min) ends it.
-- The owner's own account is never part of the gift (phsar.gift_excluded; any account opened on the admin device too).

alter table phsar.listings add column if not exists boosted_until timestamptz;

create table if not exists phsar.gift_excluded (
  user_id    uuid primary key references auth.users(id) on delete cascade,
  created_at timestamptz not null default now()
);
alter table phsar.gift_excluded enable row level security;
insert into phsar.gift_excluded (user_id)
  select id from auth.users where lower(email) = 'mr.volodymyrzakharenko@gmail.com' on conflict do nothing;
delete from phsar.boost_gifts g using phsar.gift_excluded x where x.user_id = g.user_id;

create table if not exists phsar.boosts (
  id         bigint generated always as identity primary key,
  listing_id bigint not null references phsar.listings(id) on delete cascade,
  user_id    uuid references auth.users(id) on delete set null,
  days       int not null check (days in (3, 7, 15, 30)),
  cost       numeric(10,2) not null,
  paid_with  text not null check (paid_with in ('gift', 'telegram', 'admin')),
  status     text not null default 'active' check (status in ('requested', 'active', 'cancelled')),
  until      timestamptz,
  created_at timestamptz not null default now()
);
create index if not exists phsar_boosts_listing_idx on phsar.boosts (listing_id, created_at desc);
alter table phsar.boosts enable row level security;

create or replace function phsar.boost_price(p_days int) returns numeric
language sql immutable set search_path = '' as $$
  select case p_days when 3 then 2 when 7 then 4 when 15 then 7 when 30 then 10 end::numeric
$$;

create or replace function phsar.boost_apply(p_listing bigint, p_days int) returns timestamptz
language plpgsql security definer set search_path = '' as $$
declare u timestamptz;
begin
  update phsar.listings set top = true,
         boosted_until = greatest(now(), coalesce(boosted_until, now())) + make_interval(days => p_days)
   where id = p_listing returning boosted_until into u;
  return u;
end $$;
revoke execute on function phsar.boost_apply from public;

create or replace function phsar.boost_expire() returns void
language sql security definer set search_path = '' as $$
  update phsar.listings set top = false, boosted_until = null where boosted_until is not null and boosted_until < now();
$$;
do $$ begin
  perform cron.unschedule('phsar-boost-expire') where exists (select 1 from cron.job where jobname = 'phsar-boost-expire');
  perform cron.schedule('phsar-boost-expire', '*/10 * * * *', 'select phsar.boost_expire()');
end $$;

-- the gift: owner / admin device excluded
drop function if exists public.phsar_my_boost_gift();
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
    if n < 50 then
      insert into phsar.boost_gifts (user_id, no) values (auth.uid(), coalesce((select max(no) from phsar.boost_gifts), 0) + 1)
      on conflict (user_id) do nothing;
      select * into g from phsar.boost_gifts where user_id = auth.uid();
    end if;
  end if;
  if g.user_id is null then return json_build_object('ok', true, 'gift', false); end if;
  return json_build_object('ok', true, 'gift', true, 'no', g.no, 'amount', g.amount,
    'balance', g.amount - g.spent, 'created_at', g.created_at);
end $$;
revoke execute on function public.phsar_my_boost_gift(text) from public, anon, authenticated;
grant execute on function public.phsar_my_boost_gift(text) to authenticated;
-- numbers can have gaps after an exclusion; keep the 1..50 check meaningful by count, not by number
alter table phsar.boost_gifts drop constraint if exists boost_gifts_no_check;

-- boost an own listing: from the gift, or as a Telegram-paid request
create or replace function public.phsar_boost(p_code text, p_days int, p_pay text default 'gift')
returns json language plpgsql volatile security definer set search_path = '' as $$
declare r phsar.listings; c numeric := phsar.boost_price(p_days); bal numeric; u timestamptz; bid bigint;
begin
  if auth.uid() is null then return json_build_object('ok', false, 'error', 'login'); end if;
  if c is null then return json_build_object('ok', false, 'error', 'days'); end if;
  select x.* into r from phsar.listings x join phsar.sellers s on s.id = x.seller_id where x.code = p_code and s.user_id = auth.uid();
  if not found then return json_build_object('ok', false, 'error', 'listing'); end if;
  if r.status <> 'active' then return json_build_object('ok', false, 'error', 'not_live'); end if;
  if p_pay = 'gift' then
    select amount - spent into bal from phsar.boost_gifts where user_id = auth.uid() for update;
    if bal is null or bal < c then return json_build_object('ok', false, 'error', 'balance', 'balance', coalesce(bal, 0)); end if;
    update phsar.boost_gifts set spent = spent + c where user_id = auth.uid();
    u := phsar.boost_apply(r.id, p_days);
    insert into phsar.boosts (listing_id, user_id, days, cost, paid_with, status, until) values (r.id, auth.uid(), p_days, c, 'gift', 'active', u);
    return json_build_object('ok', true, 'until', u, 'balance', bal - c);
  end if;
  insert into phsar.boosts (listing_id, user_id, days, cost, paid_with, status) values (r.id, auth.uid(), p_days, c, 'telegram', 'requested')
  returning id into bid;
  return json_build_object('ok', true, 'requested', true, 'id', bid, 'cost', c);
end $$;
revoke execute on function public.phsar_boost(text, int, text) from public, anon, authenticated;
grant execute on function public.phsar_boost(text, int, text) to authenticated;

-- own listings now carry boosted_until and a waiting request
create or replace function public.phsar_my_listings()
returns json language sql stable security definer set search_path = '' as $$
  select coalesce(json_agg((phsar.listing_json(l, s)::jsonb || jsonb_build_object('boosted_until', l.boosted_until,
           'boost_req', (select b.days from phsar.boosts b where b.listing_id = l.id and b.status = 'requested' order by b.created_at desc limit 1)))
         order by l.created_at desc), '[]'::json)
  from phsar.listings l join phsar.sellers s on s.id = l.seller_id where s.user_id = auth.uid()
$$;

-- admin: listings rows show the boost; admin_set 'boost' (value = days) starts it and settles a waiting request
create or replace function public.phsar_admin_boosts(p_key text) returns json
language plpgsql stable security definer set search_path = '' as $$
declare r json;
begin
  if not phsar.is_admin(p_key) then raise exception 'not admin' using errcode = '42501'; end if;
  select coalesce(json_object_agg(l.code, json_build_object('until', l.boosted_until,
           'req', (select b.days from phsar.boosts b where b.listing_id = l.id and b.status = 'requested' order by b.created_at desc limit 1))), '{}'::json)
    into r from phsar.listings l
   where l.boosted_until is not null or exists (select 1 from phsar.boosts b where b.listing_id = l.id and b.status = 'requested');
  return r;
end $$;
revoke execute on function public.phsar_admin_boosts(text) from public;
grant execute on function public.phsar_admin_boosts(text) to anon, authenticated;

create or replace function public.phsar_admin_boost(p_key text, p_code text, p_days int) returns json
language plpgsql security definer set search_path = '' as $$
declare lid bigint; u timestamptz; req bigint;
begin
  if not phsar.is_admin(p_key) then raise exception 'not admin' using errcode = '42501'; end if;
  if phsar.boost_price(p_days) is null then raise exception 'bad days'; end if;
  select id into lid from phsar.listings where code = p_code;
  if lid is null then raise exception 'no listing'; end if;
  u := phsar.boost_apply(lid, p_days);
  select id into req from phsar.boosts where listing_id = lid and status = 'requested' and days = p_days order by created_at desc limit 1;
  if req is not null then update phsar.boosts set status = 'active', until = u where id = req;
  else insert into phsar.boosts (listing_id, days, cost, paid_with, status, until) values (lid, p_days, phsar.boost_price(p_days), 'admin', 'active', u); end if;
  return json_build_object('ok', true, 'until', u);
end $$;
revoke execute on function public.phsar_admin_boost(text, text, int) from public;
grant execute on function public.phsar_admin_boost(text, text, int) to anon, authenticated;
