-- BANK QR CODES ARE NOT ADS (owner, 2026-12-24). Every ad that goes live (website or Telegram bot) has its photos read by
-- phsar.asia/api/qrcheck. Its Telegram channel post waits for the answer; if none comes within 3 minutes the post goes out as usual.
create table if not exists phsar.qr_checks (
  token uuid primary key default gen_random_uuid(),
  listing_id bigint not null references phsar.listings(id) on delete cascade,
  created_at timestamptz not null default now(),
  done_at timestamptz,
  bad boolean
);
create index if not exists phsar_qr_checks_listing on phsar.qr_checks (listing_id);
alter table phsar.qr_checks enable row level security;
revoke all on phsar.qr_checks from public, anon, authenticated;

create or replace function phsar.qr_check_start() returns trigger
language plpgsql security definer set search_path = '' as $$
declare t uuid;
begin
  if new.status <> 'active' or coalesce(cardinality(new.photos), 0) = 0 then return new; end if;
  if tg_op = 'UPDATE' and old.status = 'active' and new.photos is not distinct from old.photos then return new; end if;
  insert into phsar.qr_checks (listing_id) values (new.id) returning token into t;
  update phsar.tg_outbox set claimed_at = now() where kind = 'new_listing' and listing_id = new.id and done_at is null;
  perform net.http_post(url := 'https://phsar.asia/api/qrcheck', headers := '{"Content-Type":"application/json"}'::jsonb,
    body := jsonb_build_object('token', t), timeout_milliseconds := 60000);
  return new;
exception when others then return new;   -- the check must never stop a real ad
end $$;
revoke all on function phsar.qr_check_start() from public, anon, authenticated;
-- the name sorts after phsar_listings_tg, so the channel job already exists when this runs
drop trigger if exists phsar_listings_zqr on phsar.listings;
create trigger phsar_listings_zqr after insert or update of status, photos on phsar.listings
  for each row execute function phsar.qr_check_start();

create or replace function public.phsar_qr_job(p_token uuid) returns json
language sql stable security definer set search_path = '' as $$
  select json_build_object('photos', coalesce((select json_agg(u) from (
      select case when p like 'https://uuzevmbfcxtvjuguiygy.supabase.co/storage/v1/object/public/phsar-photos/%' then p
                  when p !~ '^(https?:|/)' then 'https://uuzevmbfcxtvjuguiygy.supabase.co/storage/v1/object/public/phsar-photos/' || p end u
      from unnest(l.photos || s.logo_url) p) x where u is not null), '[]'::json))
  from phsar.qr_checks q join phsar.listings l on l.id = q.listing_id join phsar.sellers s on s.id = l.seller_id
  where q.token = p_token and q.done_at is null and q.created_at > now() - interval '15 minutes'
$$;

create or replace function public.phsar_qr_done(p_token uuid, p_bad boolean) returns boolean
language plpgsql security definer set search_path = '' as $$
declare v_id bigint; r record; v_chat bigint;
begin
  update phsar.qr_checks set done_at = now(), bad = p_bad
    where token = p_token and done_at is null and created_at > now() - interval '15 minutes' returning listing_id into v_id;
  if v_id is null then return false; end if;
  if not coalesce(p_bad, false) then
    update phsar.tg_outbox set claimed_at = null where kind = 'new_listing' and listing_id = v_id and done_at is null and tries = 0;
    if found then perform phsar.tg_kick(); end if;
    return true;
  end if;
  delete from phsar.tg_outbox where kind in ('new_listing', 'price_drop') and listing_id = v_id and done_at is null;
  update phsar.listings set status = 'hidden' where id = v_id and status = 'active';
  select l.title, s.user_id, s.name into r from phsar.listings l join phsar.sellers s on s.id = l.seller_id where l.id = v_id;
  select t.tg_id into v_chat from phsar.tg_users t where t.user_id = r.user_id and not t.blocked limit 1;
  if v_chat is not null then
    insert into phsar.tg_outbox (kind, listing_id, payload) values ('dm', null, jsonb_build_object('chat', v_chat, 'text',
      '⛔ ការផ្សាយរបស់អ្នកត្រូវបានលាក់ ព្រោះវាមាន QR កូដធនាគារ។ សូមដាក់រូបថតទំនិញ ឬសេវាកម្មដែលអ្នកលក់។' || E'\n\n' ||
      '⛔ Your ad was hidden because it has a bank QR code. Please post photos of the product or service you sell.',
      'rows', jsonb_build_array(jsonb_build_array(jsonb_build_array('➕ ប្រកាសលក់ · Post a listing', 'm:post')))));
  end if;
  perform phsar.owner_alert('⛔ Banki QR-kód miatt elrejtve: „' || replace(replace(replace(coalesce(r.title, ''), '&', '&amp;'), '<', '&lt;'), '>', '&gt;')
    || '” – ' || replace(replace(replace(coalesce(r.name, ''), '&', '&amp;'), '<', '&lt;'), '>', '&gt;'), 'https://phsar.asia/admin', 'Admin');
  return true;
end $$;
revoke all on function public.phsar_qr_job(uuid) from public;
revoke all on function public.phsar_qr_done(uuid, boolean) from public;
grant execute on function public.phsar_qr_job(uuid) to anon, authenticated;
grant execute on function public.phsar_qr_done(uuid, boolean) to anon, authenticated;
