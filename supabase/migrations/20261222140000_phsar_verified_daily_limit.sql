-- DAILY AD LIMIT (owner, 2026-12-22): a normal account can post 10 new ads in 24 hours, a Verified account 50.
create or replace function phsar.listing_daily_limit() returns trigger
language plpgsql security definer set search_path = '' as $$
declare v_max int;
begin
  select case when verified_at is not null then 50 else 10 end into v_max from phsar.sellers where id = new.seller_id;
  if (select count(*) from phsar.listings where seller_id = new.seller_id and created_at > now() - interval '24 hours') >= coalesce(v_max, 10) then
    raise exception 'phsar_daily_limit' using errcode = 'P0001';
  end if;
  return new;
end $$;
