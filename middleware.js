// PHSAR.ASIA → /start switch (owner, 2026-12-21): until the first 50 live ads, phsar.asia shows the registration
// (Coming Soon) page and the portal runs on /start. From the 50th live ad on, the portal runs on the base domain
// (api/home.js serves it on "/"), and every /start address is sent there, query kept (/start/?cat=cars → /?cat=cars).
// Runs only for /start; if Supabase can't be reached, /start keeps working as before.
export const config = { matcher: ['/start', '/start/'] };

const SB_URL = 'https://uuzevmbfcxtvjuguiygy.supabase.co';
const SB_KEY = 'sb_publishable__Q20CYCQEZ3YzjiEeqpxkQ_W4dW-i34';
const GOAL = 50;

export default async function middleware(request) {
  // Facebook / Instagram ad clicks that land on /start go to the registration page on "/" instead (owner, 2026-12-21:
  // the paid ad pointed at /start/); the query (utm_*, fbclid) is kept so the visit still counts as the ad's.
  const u0 = new URL(request.url);
  const src = (u0.searchParams.get('utm_source') || '').toLowerCase();
  if (u0.searchParams.has('fbclid') || ['fb', 'facebook', 'ig', 'instagram'].includes(src)) {
    return Response.redirect(u0.origin + '/' + u0.search, 307);
  }
  try {
    const ac = new AbortController();
    const t = setTimeout(() => ac.abort(), 2000);
    const r = await fetch(SB_URL + '/rest/v1/rpc/phsar_ad_count', {
      method: 'POST', signal: ac.signal,
      headers: { apikey: SB_KEY, 'Content-Type': 'application/json' }, body: '{}'
    });
    clearTimeout(t);
    if (r.ok) {
      const n = await r.json();
      if (typeof n === 'number' && n >= GOAL) {
        const u = new URL(request.url);
        return Response.redirect(u.origin + '/' + u.search, 307);
      }
    }
  } catch (e) { /* keep /start */ }
  // no return → the request continues to start/index.html
}
