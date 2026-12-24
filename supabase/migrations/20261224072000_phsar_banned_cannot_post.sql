-- BANNED ACCOUNTS (owner, 2026-12-24): a banned account can't sign in, but a sign-in it already holds keeps working for up to an hour.
-- So the database itself also refuses any live listing from a banned account: no new ad, and no switching a hidden one back on.
create or replace function phsar.listing_ban_check() returns trigger
language plpgsql security definer set search_path = '' as $$
begin
  if new.status is distinct from 'hidden' and exists (
    select 1 from phsar.sellers s join auth.users u on u.id = s.user_id
    where s.id = new.seller_id and u.banned_until > now()) then
    raise exception 'phsar_banned' using errcode = '23514';
  end if;
  return new;
end $$;
revoke all on function phsar.listing_ban_check() from public, anon, authenticated;
drop trigger if exists phsar_listing_ban_check on phsar.listings;
create trigger phsar_listing_ban_check before insert or update on phsar.listings
  for each row execute function phsar.listing_ban_check();
