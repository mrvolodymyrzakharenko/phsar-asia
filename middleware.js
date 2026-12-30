// PHSAR.ASIA → /start (owner, 2026-12-21).
// Before launch (fewer than 50 live ads): /start shows the same registration page as phsar.asia – every visitor is
// sent to "/" (query kept, so Facebook/utm tracking still counts), whichever of the two links they clicked.
// Owner preview: phsar.asia/start/?preview=1 once → a cookie lets that browser see the portal on /start;
// phsar.asia/start/?preview=0 switches it off.
// From the 50th live ad on: the portal runs on the base domain (api/home.js) and /start always goes to "/".
// If Supabase can't be reached, visitors still get the registration page.
export const config = { matcher: ['/start', '/start/', '/services', '/services/', '/jobs', '/jobs/'] };

const SB_URL = 'https://uuzevmbfcxtvjuguiygy.supabase.co';
const SB_KEY = 'sb_publishable__Q20CYCQEZ3YzjiEeqpxkQ_W4dW-i34';
const GOAL = 50;
// owner 2026-12-23: registration page OFF for now – the portal runs as if launched (only the real ads show). Set to false to bring the registration page back.
const OPEN = true;

function toHome(u) { const q = new URLSearchParams(u.search); q.delete('preview'); const s = q.toString(); return u.origin + '/' + (s ? '?' + s : ''); }

export default async function middleware(request) {
  const u = new URL(request.url);
  const own = u.pathname.match(/^\/(services|jobs)\/?$/);   // 2026-12-30: same page, but open to Google while it has real ads (api/own.js)
  if (own) return new Response(null, { headers: { 'x-middleware-rewrite': u.origin + '/api/own?p=' + own[1] } });
  const pv = u.searchParams.get('preview');
  if (pv === '1' || pv === '0') {
    const q = new URLSearchParams(u.search); q.delete('preview'); const s = q.toString();
    return new Response(null, { status: 307, headers: {
      Location: u.origin + '/start/' + (s ? '?' + s : ''),
      'Set-Cookie': pv === '1' ? 'ph_preview=1; Path=/; Max-Age=31536000; SameSite=Lax; Secure' : 'ph_preview=; Path=/; Max-Age=0; SameSite=Lax; Secure',
      'Cache-Control': 'no-store' } });
  }
  const preview = /(?:^|;\s*)ph_(?:preview|member)=1/.test(request.headers.get('cookie') || '');   // ph_member (2026-12-22): signed up + posted an ad
  let launched = OPEN;
  if (!launched) try {
    const ac = new AbortController();
    const t = setTimeout(() => ac.abort(), 2000);
    const r = await fetch(SB_URL + '/rest/v1/rpc/phsar_ad_count', {
      method: 'POST', signal: ac.signal,
      headers: { apikey: SB_KEY, 'Content-Type': 'application/json' }, body: '{}'
    });
    clearTimeout(t);
    if (r.ok) { const n = await r.json(); launched = typeof n === 'number' && n >= GOAL; }
  } catch (e) { /* not launched */ }
  if (launched || !preview) {
    return new Response(null, { status: 307, headers: { Location: toHome(u), 'Cache-Control': 'no-store' } });
  }
  // owner preview before launch → the portal (start/index.html)
}
