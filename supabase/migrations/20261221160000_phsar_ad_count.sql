-- Homepage ads counter (owner, 2026-12-21): number of live listings, readable by anyone.
create or replace function public.phsar_ad_count()
returns int language sql stable security definer set search_path = '' as $$
  select count(*)::int from phsar.listings where status = 'active'
$$;
grant execute on function public.phsar_ad_count() to anon, authenticated;
