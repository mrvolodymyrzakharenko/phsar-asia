-- 2026-12-23: Telegram outbox job lease – stops several parallel ticks from sending the same job twice
alter table phsar.tg_outbox add column if not exists claimed_at timestamptz;
