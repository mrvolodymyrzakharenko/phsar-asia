// PHSAR.ASIA → /start switch (owner, 2026-12-21): until the first 50 live ads, phsar.asia shows the registration
// (Coming Soon) page and the portal runs on /start. From the 50th live ad on, the portal runs on the base domain
// (api/home.js serves it on "/"), and every /start address is sent there, query kept (/start/?cat=cars → /?cat=cars).
// Runs only for /start; if Supabase can't be reached, /start keeps working as before.
export const config = { matcher: ['/start', '/start/'] };

const SB_URL = 'https://uuzevmbfcxtvjuguiygy.supabase.co';
const SB_KEY = 'sb_publishable__Q20CYCQEZ3YzjiEeqpxkQ_W4dW-i34';
const GOAL = 50;

export default async function middleware(request) {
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
