// PHSAR.ASIA → HOMEPAGE (owner, 2026-12-21: the portal runs on the base domain – no /start link any more).
// "/" is rewritten here (vercel.json); /start and /start/ redirect to "/" (query kept, e.g. /?cat=cars, /?view=map).
// Until the first 50 live ads are posted (public.phsar_ad_count – the number the homepage counter shows) visitors get
// the Coming Soon page (coming-soon/index.html); from the 50th ad on, "/" serves the real portal (start/index.html is
// its source file), with no redirect – the address stays phsar.asia.
// Owner preview before launch: open phsar.asia/?preview=1 once – a cookie then shows the portal on "/" in that
// browser (phsar.asia/?preview=0 switches it off).
// The count is kept in memory for 30 s; if Supabase is slow or down, the Coming Soon page is shown, so "/" never breaks.
const fs = require('fs');
const path = require('path');
const SB_URL = 'https://uuzevmbfcxtvjuguiygy.supabase.co';
const SB_KEY = 'sb_publishable__Q20CYCQEZ3YzjiEeqpxkQ_W4dW-i34';
const GOAL = 50;
let memo = { at: 0, n: -1 };

function file(rel) { return fs.readFileSync(path.join(process.cwd(), rel), 'utf8'); }

async function adCount() {
  if (memo.n >= 0 && Date.now() - memo.at < 30000) return memo.n;
  const ac = new AbortController();
  const t = setTimeout(() => ac.abort(), 2500);
  let n = -1;
  try {
    const r = await fetch(SB_URL + '/rest/v1/rpc/phsar_ad_count', {
      method: 'POST', signal: ac.signal,
      headers: { apikey: SB_KEY, 'Content-Type': 'application/json' }, body: '{}'
    });
    if (r.ok) { const v = await r.json(); if (typeof v === 'number') n = v; }
  } catch (e) { /* fall back to Coming Soon */ }
  clearTimeout(t);
  if (n >= 0) memo = { at: Date.now(), n };
  return n;
}

module.exports = async (req, res) => {
  const url = new URL(req.url, 'https://phsar.asia');
  const pv = url.searchParams.get('preview');
  let preview = /(?:^|;\s*)ph_preview=1/.test(req.headers.cookie || '');
  if (pv === '1') { preview = true; res.setHeader('Set-Cookie', 'ph_preview=1; Path=/; Max-Age=31536000; SameSite=Lax; Secure'); }
  if (pv === '0') { preview = false; res.setHeader('Set-Cookie', 'ph_preview=; Path=/; Max-Age=0; SameSite=Lax; Secure'); }
  const count = await adCount();
  const live = count >= GOAL;
  let html;
  try { html = file(live || preview ? 'start/index.html' : 'coming-soon/index.html'); }
  catch (e) { html = file('coming-soon/index.html'); }
  res.statusCode = 200;
  res.setHeader('Content-Type', 'text/html; charset=utf-8');
  res.setHeader('X-Phsar-Home', live ? 'portal' : preview ? 'preview' : 'coming-soon');
  res.setHeader('Cache-Control', 'private, no-cache');   /* never shared-cached: the cookie decides per browser */
  res.end(html);
};
