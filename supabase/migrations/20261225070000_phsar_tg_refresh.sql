-- owner, 2026-12-25: Telegram must open a listing without asking first. The channel posts now carry the address in the text;
-- outbox kind 'refresh' rewrites the posts that are already in the channel once (phsar-telegram ?a=tick).
alter table phsar.tg_outbox drop constraint if exists tg_outbox_kind_check;
alter table phsar.tg_outbox add constraint tg_outbox_kind_check check (kind in ('new_listing','price_drop','owner_alert','dm','email','refresh'));
