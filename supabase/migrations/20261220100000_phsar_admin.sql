-- PHSAR.ASIA admin dashboard (/admin). Only e-mails in phsar.admins can use the phsar_admin_* functions.
-- Add an admin:  insert into phsar.admins(email) values ('name@example.com');

create table if not exists phsar.admins (
  email      text primary key check (email = lower(email)),
  created_at timestamptz not null default now()
);
alter table phsar.admins enable row level security;
insert into phsar.admins(email) values ('info@phsar.asia') on conflict do nothing;

create or replace function phsar.is_admin() returns boolean
language sql stable security definer set search_path = '' as $$
  select exists (select 1 from phsar.admins a join auth.users u on lower(u.email) = a.email where u.id = auth.uid())
$$;

create or replace function public.phsar_admin_check() returns boolean
language sql stable security definer set search_path = '' as $$ select phsar.is_admin() $$;

-- numbers + latest items for the overview
create or replace function public.phsar_admin_overview() returns json
language plpgsql stable security definer set search_path = '' as $$
begin
  if not phsar.is_admin() then raise exception 'not admin' using errcode = '42501'; end if;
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
create or replace function public.phsar_admin_list(p_kind text, p_q text default null, p_status text default null,
  p_limit int default 50, p_offset int default 0) returns json
language plpgsql stable security definer set search_path = '' as $$
declare r json; q text := nullif(trim(p_q), ''); lim int := least(greatest(coalesce(p_limit,50),1),200); off int := greatest(coalesce(p_offset,0),0);
begin
  if not phsar.is_admin() then raise exception 'not admin' using errcode = '42501'; end if;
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
create or replace function public.phsar_admin_set(p_kind text, p_id text, p_field text, p_value text) returns boolean
language plpgsql security definer set search_path = '' as $$
begin
  if not phsar.is_admin() then raise exception 'not admin' using errcode = '42501'; end if;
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

revoke all on function public.phsar_admin_overview(), public.phsar_admin_list(text,text,text,int,int), public.phsar_admin_set(text,text,text,text) from public, anon;
grant execute on function public.phsar_admin_check() to anon, authenticated;
grant execute on function public.phsar_admin_overview(), public.phsar_admin_list(text,text,text,int,int), public.phsar_admin_set(text,text,text,text) to authenticated;
