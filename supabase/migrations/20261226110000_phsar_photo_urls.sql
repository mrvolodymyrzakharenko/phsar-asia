-- owner, 2026-12-26: photos of a listing posted in the Telegram bot did not show on the site. The bot stores the bare storage
-- path ("<user>/tg-….jpg"); the site, the sitemap and the clean-up after a delete expect the full address.
-- One place for every way of posting: the database always keeps the full address.
create or replace function phsar.listing_photo_urls() returns trigger language plpgsql set search_path to '' as $$
begin
  if new.photos is not null then
    new.photos := array(select case when p ~* '^(https?:|/)' then p
        else 'https://uuzevmbfcxtvjuguiygy.supabase.co/storage/v1/object/public/phsar-photos/' || p end
      from unnest(new.photos) with ordinality x(p, n) where coalesce(p, '') <> '' order by n);
  end if;
  return new;
end $$;
drop trigger if exists phsar_listing_photo_urls on phsar.listings;
create trigger phsar_listing_photo_urls before insert or update of photos on phsar.listings for each row execute function phsar.listing_photo_urls();
-- the listings already stored with a bare path
update phsar.listings set photos = photos where exists (select 1 from unnest(photos) p where p !~* '^(https?:|/)');
