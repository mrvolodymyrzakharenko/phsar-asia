-- Owner, 2026-12-23: "Ezt a hibát javítsd át" – the counter counts every live ad, no 3-per-account cap.
-- (The 10 new listings / account / 24 h limit from the fair-launch migration stays.)
create or replace function public.phsar_ad_count() returns integer
language sql stable security definer set search_path to ''
as $$ select count(*)::int from phsar.listings where status = 'active' $$;
grant execute on function public.phsar_ad_count() to anon, authenticated;
