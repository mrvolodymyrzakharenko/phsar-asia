-- Owner, 2026-12-25 (a listing showing someone's ID card): when a listing is deleted, its Telegram channel post and its
-- photos in storage go too. The bot (phsar-telegram, tick) does it from a 'delete' job in phsar.tg_outbox.
alter table phsar.tg_outbox drop constraint if exists tg_outbox_kind_check;
alter table phsar.tg_outbox add constraint tg_outbox_kind_check
  check (kind = any (array['new_listing','price_drop','owner_alert','dm','email','refresh','delete']));

create or replace function phsar.listing_deleted_cleanup() returns trigger
language plpgsql security definer set search_path = '' as $$
declare ph text[];
begin
  select coalesce(array_agg(substring(u from '/phsar-photos/(.+)$')), '{}') into ph
    from unnest(coalesce(old.photos, '{}')) u where u like '%/storage/v1/object/public/phsar-photos/%';
  if old.tg_message_id is not null or cardinality(ph) > 0 then
    insert into phsar.tg_outbox (kind, listing_id, payload)
    values ('delete', null, jsonb_build_object('msgs', case when old.tg_message_id is null then '[]'::jsonb else jsonb_build_array(old.tg_message_id) end,
                                              'photos', to_jsonb(ph), 'listing', old.code));
    perform phsar.tg_kick();
  end if;
  return old;
end $$;
revoke all on function phsar.listing_deleted_cleanup() from public, anon, authenticated;
drop trigger if exists phsar_listing_deleted_cleanup on phsar.listings;
create trigger phsar_listing_deleted_cleanup after delete on phsar.listings
  for each row execute function phsar.listing_deleted_cleanup();
