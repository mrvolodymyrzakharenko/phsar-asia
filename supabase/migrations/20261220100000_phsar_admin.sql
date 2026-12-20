-- PHSAR.ASIA admin dashboard (/admin) + visitor statistics.
-- Owner, 2026-12-20: no sign-in – the admin link carries a secret key (/admin?k=…); the page keeps it on that device.
-- Only the SHA-256 of the key is stored (phsar.admin_keys) – this repository is public. Every phsar_admin_* function checks it.

create table if not exists phsar.admins (
  email      text primary key check (email = lower(email)),
  created_at timestamptz not null default now()
);
alter table phsar.admins enable row level security;
insert into phsar.admins(email) values ('info@phsar.asia'), ('mr.volodymyrzakharenko@gmail.com') on conflict do nothing;

create table if not exists phsar.admin_keys (
  hash       text primary key,
  created_at timestamptz not null default now()
);
alter table phsar.admin_keys enable row level security;
insert into phsar.admin_keys(hash) values ('88e86bbd2618d39b57657e1439e0796a438bb7c0d525e4b47f3afbacce160f33') on conflict do nothing;

create or replace function phsar.is_admin(p_key text) returns boolean
language sql stable security definer set search_path = '' as $$
  select (p_key is not null and exists (select 1 from phsar.admin_keys k where k.hash = encode(sha256(convert_to(p_key, 'UTF8')), 'hex')))
      or exists (select 1 from phsar.admins a join auth.users u on lower(u.email) = a.email where u.id = auth.uid())
$$;

create or replace function public.phsar_admin_check(p_key text) returns boolean
language sql stable security definer set search_path = '' as $$ select phsar.is_admin(p_key) $$;

-- numbers + latest items for the overview
create or replace function public.phsar_admin_overview(p_key text) returns json
language plpgsql stable security definer set search_path = '' as $$
begin
  if not phsar.is_admin(p_key) then raise exception 'not admin' using errcode = '42501'; end if;
  return json_build_object(
    'listings',  (select count(*) from phsar.listings),
    'active',    (select count(*) from phsar.listings where status = 'active'),
    'hidden',    (select count(*) from phsar.listings where status = 'hidden'),
    'sold',      (select count(*) from phsar.listings where status = 'sold'),
    'new7',      (select count(*) from phsar.listings where created_at > now() - interval '7 days'),
    'views',     (select coalesce(sum(views),0) from phsar.listings),
    'sellers',   (select count(*) from phsar.sellers),
    'verified',  (select count(*) from phsar.sellers where verified_at is not null),
    'users',     (select count(*) from auth.users where raw_user_meta_data->>'signup_site' = 'phsar'),
    'reports',   (select count(*) from phsar.reports),
    'reports7',  (select count(*) from phsar.reports where created_at > now() - interval '7 days'),
    'verify',    (select count(*) from phsar.verify_requests where status = 'pending'),
    'partners',  (select count(*) from phsar.partner_requests where status = 'new'),
    'support',   (select count(*) from phsar.support_requests where status in ('new','open')),
    'jobs',      (select count(*) from phsar.jobs where status = 'active'),
    'services',  (select count(*) from phsar.services where status = 'active'),
    'favorites', (select count(*) from phsar.favorites),
    'alerts',    (select count(*) from phsar.price_alerts),
    'by_cat',    (select coalesce(json_agg(json_build_object('cat', category, 'n', n) order by n desc), '[]'::json)
                    from (select category, count(*) n from phsar.listings group by category) c),
    'by_day',    (select coalesce(json_agg(json_build_object('d', d, 'n', n) order by d), '[]'::json)
                    from (select g::date d, (select count(*) from phsar.listings l where l.created_at::date = g::date) n
                          from generate_series(current_date - 13, current_date, interval '1 day') g) x)
  );
end $$;

-- one list function for every section
create or replace function public.phsar_admin_list(p_key text, p_kind text, p_q text default null, p_status text default null,
  p_limit int default 50, p_offset int default 0) returns json
language plpgsql stable security definer set search_path = '' as $$
declare r json; q text := nullif(trim(p_q), ''); lim int := least(greatest(coalesce(p_limit,50),1),200); off int := greatest(coalesce(p_offset,0),0);
begin
  if not phsar.is_admin(p_key) then raise exception 'not admin' using errcode = '42501'; end if;
  if p_kind = 'listings' then
    select coalesce(json_agg(x), '[]'::json) into r from (
      select l.code id, l.title, l.price, l.currency, l.price_unit unit, l.category cat, l.subcategory subcat, l.city, l.area,
             l.photos, l.status, l.top, l.views, l.created_at, s.name seller, s.slug seller_id, s.verified_at is not null verified,
             (select count(*) from phsar.reports rp where rp.listing_id = l.id) reports
      from phsar.listings l join phsar.sellers s on s.id = l.seller_id
      where (p_status is null or l.status = p_status or (p_status = 'top' and l.top) or (p_status = 'reported' and exists(select 1 from phsar.reports rp where rp.listing_id = l.id)))
        and (q is null or l.title ilike '%'||q||'%' or l.code ilike '%'||q||'%' or s.name ilike '%'||q||'%' or l.category ilike '%'||q||'%')
      order by l.created_at desc limit lim offset off) x;
  elsif p_kind = 'sellers' then
    select coalesce(json_agg(x), '[]'::json) into r from (
      select s.slug id, s.name, s.seller_type type, s.city, s.area, s.phone, s.telegram, s.logo_url logo, s.verified_at is not null verified,
             s.created_at, u.email, (select count(*) from phsar.listings l where l.seller_id = s.id) listings
      from phsar.sellers s left join auth.users u on u.id = s.user_id
      where (p_status is null or (p_status = 'verified' and s.verified_at is not null) or (p_status = 'unverified' and s.verified_at is null) or s.seller_type = p_status)
        and (q is null or s.name ilike '%'||q||'%' or s.slug ilike '%'||q||'%' or u.email ilike '%'||q||'%' or s.phone ilike '%'||q||'%' or s.telegram ilike '%'||q||'%')
      order by s.created_at desc limit lim offset off) x;
  elsif p_kind = 'reports' then
    select coalesce(json_agg(x), '[]'::json) into r from (
      select rp.id, rp.reason, rp.note, rp.created_at, l.code listing, l.title, l.status, l.photos, s.name seller
      from phsar.reports rp join phsar.listings l on l.id = rp.listing_id join phsar.sellers s on s.id = l.seller_id
      where (q is null or rp.reason ilike '%'||q||'%' or rp.note ilike '%'||q||'%' or l.title ilike '%'||q||'%')
      order by rp.created_at desc limit lim offset off) x;
  elsif p_kind = 'verify' then
    select coalesce(json_agg(x), '[]'::json) into r from (
      select v.id, v.method, v.contact, v.best_time, v.note, v.status, v.created_at, u.email, s.name seller, s.slug seller_id
      from phsar.verify_requests v left join auth.users u on u.id = v.user_id left join phsar.sellers s on s.user_id = v.user_id
      where (p_status is null or v.status = p_status) and (q is null or v.contact ilike '%'||q||'%' or u.email ilike '%'||q||'%' or s.name ilike '%'||q||'%')
      order by v.created_at desc limit lim offset off) x;
  elsif p_kind = 'partners' then
    select coalesce(json_agg(x), '[]'::json) into r from (
      select p.id, p.kind, p.name, p.company, p.contact, p.email, p.city, p.website, p.message, p.status, p.created_at
      from phsar.partner_requests p
      where (p_status is null or p.status = p_status) and (q is null or p.name ilike '%'||q||'%' or p.company ilike '%'||q||'%' or p.contact ilike '%'||q||'%' or p.email ilike '%'||q||'%')
      order by p.created_at desc limit lim offset off) x;
  elsif p_kind = 'support' then
    select coalesce(json_agg(x), '[]'::json) into r from (
      select t.id, t.topic, t.name, t.contact, t.email, t.listing, t.message, t.status, t.created_at
      from phsar.support_requests t
      where (p_status is null or t.status = p_status) and (q is null or t.name ilike '%'||q||'%' or t.contact ilike '%'||q||'%' or t.message ilike '%'||q||'%' or t.email ilike '%'||q||'%')
      order by t.created_at desc limit lim offset off) x;
  elsif p_kind = 'jobs' then
    select coalesce(json_agg(x), '[]'::json) into r from (
      select j.code id, j.title, j.company, j.category cat, j.job_type, j.city, j.status, j.is_example, j.created_at
      from phsar.jobs j where (p_status is null or j.status = p_status) and (q is null or j.title ilike '%'||q||'%' or j.company ilike '%'||q||'%')
      order by j.created_at desc limit lim offset off) x;
  elsif p_kind = 'services' then
    select coalesce(json_agg(x), '[]'::json) into r from (
      select v.code id, v.title, v.category cat, v.subservice, v.city, v.status, v.is_example, v.created_at
      from phsar.services v where (p_status is null or v.status = p_status) and (q is null or v.title ilike '%'||q||'%' or v.category ilike '%'||q||'%')
      order by v.created_at desc limit lim offset off) x;
  elsif p_kind = 'admins' then
    select coalesce(json_agg(x), '[]'::json) into r from (select email, created_at from phsar.admins order by created_at) x;
  else raise exception 'unknown kind %', p_kind;
  end if;
  return r;
end $$;

-- one change function for every section
create or replace function public.phsar_admin_set(p_key text, p_kind text, p_id text, p_field text, p_value text) returns boolean
language plpgsql security definer set search_path = '' as $$
begin
  if not phsar.is_admin(p_key) then raise exception 'not admin' using errcode = '42501'; end if;
  if p_kind = 'listings' then
    if p_field = 'status' then update phsar.listings set status = p_value where code = p_id;
    elsif p_field = 'top' then update phsar.listings set top = (p_value = 'true') where code = p_id;
    elsif p_field = 'delete' then delete from phsar.listings where code = p_id;
    else raise exception 'bad field'; end if;
  elsif p_kind = 'sellers' then
    if p_field = 'verified' then update phsar.sellers set verified_at = case when p_value = 'true' then coalesce(verified_at, now()) end where slug = p_id;
    elsif p_field = 'hide_all' then update phsar.listings set status = 'hidden' where seller_id = (select id from phsar.sellers where slug = p_id) and status = 'active';
    else raise exception 'bad field'; end if;
  elsif p_kind = 'reports' then
    if p_field = 'dismiss' then delete from phsar.reports where id = p_id::bigint; else raise exception 'bad field'; end if;
  elsif p_kind = 'verify' then
    if p_field = 'status' then
      update phsar.verify_requests set status = p_value where id = p_id::bigint;
      update phsar.sellers set verified_at = case when p_value = 'verified' then coalesce(verified_at, now()) else verified_at end
        where user_id = (select user_id from phsar.verify_requests where id = p_id::bigint);
    else raise exception 'bad field'; end if;
  elsif p_kind = 'partners' then
    if p_field = 'status' then update phsar.partner_requests set status = p_value where id = p_id::bigint; else raise exception 'bad field'; end if;
  elsif p_kind = 'support' then
    if p_field = 'status' then update phsar.support_requests set status = p_value where id = p_id::bigint; else raise exception 'bad field'; end if;
  elsif p_kind = 'jobs' then
    if p_field = 'status' then update phsar.jobs set status = p_value where code = p_id; else raise exception 'bad field'; end if;
  elsif p_kind = 'services' then
    if p_field = 'status' then update phsar.services set status = p_value where code = p_id; else raise exception 'bad field'; end if;
  elsif p_kind = 'admins' then
    if p_field = 'add' then insert into phsar.admins(email) values (lower(trim(p_id))) on conflict do nothing;
    elsif p_field = 'remove' then
      if (select count(*) from phsar.admins) <= 1 then raise exception 'last admin'; end if;
      delete from phsar.admins where email = lower(trim(p_id));
    else raise exception 'bad field'; end if;
  else raise exception 'unknown kind %', p_kind;
  end if;
  return true;
end $$;


-- ===================== VISITORS (like yourhome.asia's) =====================
-- api/track.js stores one row per shown page (country/city from Vercel, browser/OS from the user agent). No cookie, no IP.
create table if not exists phsar.pageviews (
  id         bigint generated always as identity primary key,
  created_at timestamptz not null default now(),
  path       text not null,
  visitor    text,
  ref        text,
  utm        text,
  lang       text,
  device     text,
  browser    text,
  os         text,
  country    text,
  city       text,
  is_bot     boolean not null default false
);
create index if not exists phsar_pageviews_created_idx on phsar.pageviews (created_at desc);
create index if not exists phsar_pageviews_visitor_idx on phsar.pageviews (visitor, created_at);
alter table phsar.pageviews enable row level security;

create or replace function public.phsar_track(p jsonb) returns void
language sql security definer set search_path = '' as $$
  insert into phsar.pageviews(path, visitor, ref, utm, lang, device, browser, os, country, city, is_bot)
  values (left(coalesce(p->>'path','/'),300), left(p->>'visitor',64), left(p->>'ref',120), left(p->>'utm',120), left(p->>'lang',8),
          left(p->>'device',16), left(p->>'browser',30), left(p->>'os',20), left(p->>'country',4), left(p->>'city',60),
          coalesce((p->>'is_bot')::boolean, false))
$$;

create or replace function public.phsar_admin_visitors(p_key text, p_days int default 30, p_tz text default 'Asia/Phnom_Penh') returns json
language plpgsql stable security definer set search_path = '' as $$
declare tz text := coalesce(nullif(p_tz,''),'Asia/Phnom_Penh'); d int := least(greatest(coalesce(p_days,30),1),365);
  t0 timestamptz := (date_trunc('day', now() at time zone tz) - make_interval(days => d - 1)) at time zone tz;
  td timestamptz := date_trunc('day', now() at time zone tz) at time zone tz;
begin
  if not phsar.is_admin(p_key) then raise exception 'not admin' using errcode = '42501'; end if;
  return (with v as (select * from phsar.pageviews where not is_bot and created_at >= t0),
    firsts as (select visitor, min(created_at) f from phsar.pageviews where not is_bot and visitor is not null group by visitor)
  select json_build_object(
    'online',   (select count(distinct visitor) from phsar.pageviews where not is_bot and created_at > now() - interval '5 minutes'),
    'today',    (select count(distinct visitor) from phsar.pageviews where not is_bot and created_at >= td),
    'today_pv', (select count(*) from phsar.pageviews where not is_bot and created_at >= td),
    'visitors', (select count(distinct visitor) from v),
    'views',    (select count(*) from v),
    'new',      (select count(*) from firsts where f >= t0),
    'bots',     (select count(*) from phsar.pageviews where is_bot and created_at >= t0),
    'by_day',   (select coalesce(json_agg(json_build_object('d', g::date, 'v', (select count(distinct visitor) from v where (v.created_at at time zone tz)::date = g::date),
                   'p', (select count(*) from v where (v.created_at at time zone tz)::date = g::date)) order by g), '[]'::json)
                 from generate_series((now() at time zone tz)::date - (d - 1), (now() at time zone tz)::date, interval '1 day') g),
    'by_hour',  (select coalesce(json_agg(json_build_object('h', h, 'n', (select count(*) from v where extract(hour from v.created_at at time zone tz) = h)) order by h), '[]'::json)
                 from generate_series(0,23) h),
    'sources',  (select coalesce(json_agg(json_build_object('k', k, 'n', n) order by n desc), '[]'::json) from (select coalesce(ref,'Direct') k, count(distinct visitor) n from v group by 1 order by 2 desc limit 12) x),
    'utm',      (select coalesce(json_agg(json_build_object('k', k, 'n', n) order by n desc), '[]'::json) from (select utm k, count(distinct visitor) n from v where utm is not null group by 1 order by 2 desc limit 12) x),
    'countries',(select coalesce(json_agg(json_build_object('k', k, 'n', n) order by n desc), '[]'::json) from (select coalesce(country,'??') k, count(distinct visitor) n from v group by 1 order by 2 desc limit 12) x),
    'cities',   (select coalesce(json_agg(json_build_object('k', k, 'c', c, 'n', n) order by n desc), '[]'::json) from (select coalesce(city,'Unknown') k, max(country) c, count(distinct visitor) n from v group by 1 order by 3 desc limit 12) x),
    'langs',    (select coalesce(json_agg(json_build_object('k', k, 'n', n) order by n desc), '[]'::json) from (select coalesce(lang,'?') k, count(distinct visitor) n from v group by 1 order by 2 desc limit 8) x),
    'devices',  (select coalesce(json_agg(json_build_object('k', k, 'n', n) order by n desc), '[]'::json) from (select coalesce(device,'?') k, count(distinct visitor) n from v group by 1 order by 2 desc) x),
    'browsers', (select coalesce(json_agg(json_build_object('k', k, 'n', n) order by n desc), '[]'::json) from (select coalesce(browser,'?') k, count(distinct visitor) n from v group by 1 order by 2 desc limit 10) x),
    'systems',  (select coalesce(json_agg(json_build_object('k', k, 'n', n) order by n desc), '[]'::json) from (select coalesce(os,'?') k, count(distinct visitor) n from v group by 1 order by 2 desc limit 8) x),
    'pages',    (select coalesce(json_agg(json_build_object('k', k, 'n', n, 'u', u) order by n desc), '[]'::json) from (select path k, count(*) n, count(distinct visitor) u from v group by 1 order by 2 desc limit 15) x)
  ));
end $$;

create or replace function public.phsar_admin_live(p_key text, p_minutes int default 30) returns json
language plpgsql stable security definer set search_path = '' as $$
declare m int := least(greatest(coalesce(p_minutes,30),1),1440);
begin
  if not phsar.is_admin(p_key) then raise exception 'not admin' using errcode = '42501'; end if;
  return (select coalesce(json_agg(x order by x.last desc), '[]'::json) from (
    select pv.visitor, max(pv.created_at) last, min(pv.created_at) first,
      (array_agg(pv.path order by pv.created_at desc))[1] page,
      (array_agg(pv.path order by pv.created_at))[1:12] pages, count(*) views,
      max(pv.country) country, max(pv.city) city, max(pv.device) device, max(pv.browser) browser, max(pv.os) os, max(pv.lang) lang,
      (array_agg(pv.ref order by pv.created_at))[1] ref, max(pv.utm) utm,
      max(pv.created_at) > now() - interval '5 minutes' online,
      not exists (select 1 from phsar.pageviews o where o.visitor = pv.visitor and o.created_at < now() - make_interval(mins => m)) is_new
    from phsar.pageviews pv where not pv.is_bot and pv.created_at > now() - make_interval(mins => m) and pv.visitor is not null
    group by pv.visitor order by max(pv.created_at) desc limit 100) x);
end $$;

revoke all on function public.phsar_admin_overview(text), public.phsar_admin_list(text,text,text,text,int,int), public.phsar_admin_set(text,text,text,text,text),
  public.phsar_admin_visitors(text,int,text), public.phsar_admin_live(text,int), public.phsar_track(jsonb), public.phsar_admin_check(text) from public;
grant execute on function public.phsar_admin_overview(text), public.phsar_admin_list(text,text,text,text,int,int), public.phsar_admin_set(text,text,text,text,text),
  public.phsar_admin_visitors(text,int,text), public.phsar_admin_live(text,int), public.phsar_track(jsonb), public.phsar_admin_check(text) to anon, authenticated;
