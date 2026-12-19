-- PHSAR.ASIA account page (/account): verification requests, Telegram alerts and one call for the whole dashboard.

create table if not exists phsar.verify_requests (
  id         bigint generated always as identity primary key,
  user_id    uuid not null references auth.users(id) on delete cascade,
  method     text not null check (method in ('phone','video','telegram','whatsapp')),
  contact    text not null check (char_length(contact) between 3 and 80),
  best_time  text check (char_length(best_time) <= 120),
  note       text check (char_length(note) <= 1000),
  status     text not null default 'pending' check (status in ('pending','verified','rejected')),
  created_at timestamptz not null default now()
);
create index if not exists phsar_verify_requests_user_idx on phsar.verify_requests (user_id, created_at desc);

create table if not exists phsar.account_alerts (
  user_id    uuid primary key references auth.users(id) on delete cascade,
  telegram   text not null check (char_length(telegram) between 2 and 40),
  kinds      text[] not null default array['messages','price','saved'],
  created_at timestamptz not null default now()
);

alter table phsar.verify_requests enable row level security;
alter table phsar.account_alerts enable row level security;

-- everything the dashboard needs, for the signed-in user only
create or replace function public.phsar_my_account()
returns json language sql stable security definer set search_path = '' as $$
  with s as (select * from phsar.sellers where user_id = auth.uid()),
       l as (select l.* from phsar.listings l join s on s.id = l.seller_id),
       v as (select status, method, created_at from phsar.verify_requests where user_id = auth.uid() order by created_at desc limit 1)
  select case when auth.uid() is null then json_build_object('ok', false, 'error', 'login') else json_build_object(
    'ok', true,
    'seller', (select json_build_object('id', s.slug, 'name', s.name, 'type', s.seller_type, 'verified', s.verified_at is not null,
                 'city', s.city, 'area', s.area, 'about', s.about, 'hours', s.hours, 'tg', s.telegram, 'phone', s.phone, 'logo', s.logo_url) from s),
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

create or replace function public.phsar_request_verify(p jsonb)
returns json language plpgsql security definer set search_path = '' as $$
declare v_uid uuid := auth.uid();
begin
  if v_uid is null then return json_build_object('ok', false, 'error', 'login'); end if;
  if exists (select 1 from phsar.verify_requests where user_id = v_uid and status = 'pending') then
    return json_build_object('ok', true, 'status', 'pending'); end if;
  insert into phsar.verify_requests(user_id, method, contact, best_time, note)
  values (v_uid, coalesce(p->>'method','phone'), trim(p->>'contact'), nullif(trim(p->>'time'),''), nullif(trim(p->>'note'),''));
  return json_build_object('ok', true, 'status', 'pending');
exception when check_violation or not_null_violation then
  return json_build_object('ok', false, 'error', 'invalid');
end $$;

create or replace function public.phsar_save_alerts(p_telegram text, p_kinds text[] default null)
returns json language plpgsql security definer set search_path = '' as $$
declare v_uid uuid := auth.uid(); v_tg text := nullif(regexp_replace(trim(coalesce(p_telegram,'')), '^@', ''), '');
begin
  if v_uid is null then return json_build_object('ok', false, 'error', 'login'); end if;
  if v_tg is null then delete from phsar.account_alerts where user_id = v_uid; return json_build_object('ok', true, 'on', false); end if;
  insert into phsar.account_alerts(user_id, telegram, kinds)
  values (v_uid, v_tg, coalesce(p_kinds, array['messages','price','saved']))
  on conflict (user_id) do update set telegram = excluded.telegram, kinds = excluded.kinds;
  return json_build_object('ok', true, 'on', true);
exception when check_violation then
  return json_build_object('ok', false, 'error', 'invalid');
end $$;

revoke execute on function public.phsar_my_account, public.phsar_request_verify, public.phsar_save_alerts from public, anon, authenticated;
grant execute on function public.phsar_my_account, public.phsar_request_verify, public.phsar_save_alerts to authenticated;
