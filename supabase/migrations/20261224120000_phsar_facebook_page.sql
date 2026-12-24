-- NEW LISTINGS → THE PHSAR.ASIA FACEBOOK PAGE (owner, 2026-12-24). Only listings posted from now on, each one once.
-- pg_cron (every minute) hands waiting listings to phsar.asia/api/fbpost, after the bank-QR check (or 3 minutes without an answer).
create table if not exists phsar.fb_posts (
  listing_id bigint primary key references phsar.listings(id) on delete cascade,
  token      uuid not null unique default gen_random_uuid(),
  created_at timestamptz not null default now(),
  claimed_at timestamptz,
  tries      int not null default 0,
  done_at    timestamptz,
  post_id    text,
  error      text
);
alter table phsar.fb_posts enable row level security;
revoke all on phsar.fb_posts from public, anon, authenticated;

create or replace function phsar.fb_listing_new() returns trigger
language plpgsql security definer set search_path = '' as $$
begin
  if new.status = 'active' and new.created_at > now() - interval '3 days' and (tg_op = 'INSERT' or old.status is distinct from 'active') then
    insert into phsar.fb_posts (listing_id) values (new.id) on conflict do nothing;
  end if;
  return new;
exception when others then return new;   -- Facebook must never stop a real ad
end $$;
revoke all on function phsar.fb_listing_new() from public, anon, authenticated;
drop trigger if exists phsar_listings_fb on phsar.listings;
create trigger phsar_listings_fb after insert or update of status on phsar.listings
  for each row execute function phsar.fb_listing_new();

create or replace function phsar.fb_cron() returns void
language plpgsql security definer set search_path = '' as $$
declare r record;
begin
  for r in
    select f.token from phsar.fb_posts f join phsar.listings l on l.id = f.listing_id
    where f.done_at is null and f.tries < 5 and l.status = 'active' and f.created_at > now() - interval '3 days'
      and (f.claimed_at is null or f.claimed_at < now() - interval '5 minutes')
      and not exists (select 1 from phsar.qr_checks q where q.listing_id = l.id and q.done_at is null and q.created_at > now() - interval '3 minutes')
    order by f.created_at limit 2
  loop
    perform net.http_post(url := 'https://phsar.asia/api/fbpost', headers := '{"Content-Type":"application/json"}'::jsonb,
      body := jsonb_build_object('token', r.token), timeout_milliseconds := 60000);
  end loop;
end $$;
revoke all on function phsar.fb_cron() from public, anon, authenticated;

create or replace function public.phsar_fb_job(p_token uuid) returns json
language plpgsql security definer set search_path = '' as $$
declare v_id bigint;
begin
  update phsar.fb_posts f set claimed_at = now(), tries = tries + 1
    where f.token = p_token and f.done_at is null and f.tries < 5
      and (f.claimed_at is null or f.claimed_at < now() - interval '5 minutes')
      and exists (select 1 from phsar.listings l where l.id = f.listing_id and l.status = 'active')
    returning f.listing_id into v_id;
  if v_id is null then return null; end if;
  return (select json_build_object('listing', phsar.listing_json(l, s), 'photos', coalesce((select json_agg(u order by n) from (
      select n, case when p like 'https://uuzevmbfcxtvjuguiygy.supabase.co/storage/v1/object/public/phsar-photos/%' then p
                     when p !~ '^(https?:|/)' then 'https://uuzevmbfcxtvjuguiygy.supabase.co/storage/v1/object/public/phsar-photos/' || p end u
      from unnest(l.photos) with ordinality x(p, n)) y where u is not null), '[]'::json))
    from phsar.listings l join phsar.sellers s on s.id = l.seller_id where l.id = v_id);
end $$;

create or replace function public.phsar_fb_done(p_token uuid, p_post text, p_error text, p_retry boolean) returns boolean
language plpgsql security definer set search_path = '' as $$
declare r phsar.fb_posts;
begin
  update phsar.fb_posts set post_id = left(p_post, 80), error = left(p_error, 300),
      done_at = case when p_post is not null or not coalesce(p_retry, true) or tries >= 5 then now() end
    where token = p_token and done_at is null and claimed_at is not null returning * into r;
  if r.listing_id is null then return false; end if;
  if r.post_id is null and r.done_at is not null then
    perform phsar.owner_alert('⚠️ Facebook: egy hirdetés nem került ki az oldalra.' || E'\n' ||
      replace(replace(replace(coalesce(r.error, ''), '&', '&amp;'), '<', '&lt;'), '>', '&gt;'), 'https://www.facebook.com/phsarasia', 'Facebook');
  end if;
  return true;
end $$;
revoke all on function public.phsar_fb_job(uuid) from public;
revoke all on function public.phsar_fb_done(uuid, text, text, boolean) from public;
grant execute on function public.phsar_fb_job(uuid) to anon, authenticated;
grant execute on function public.phsar_fb_done(uuid, text, text, boolean) to anon, authenticated;

select cron.schedule('phsar-facebook', '* * * * *', 'select phsar.fb_cron()');
