// PHSAR.ASIA → HOMEPAGE SWITCH (owner, 2026-12-21: "ha megvan az 50 …, akkor működjön az oldal alap linken").
// "/" is rewritten here (vercel.json); /start is redirected to "/" by middleware.js once launched. Until the first 50 live ads are posted (public.phsar_ad_count – the same number
// the homepage counter shows) visitors get the Coming Soon page (coming-soon/index.html); from the 50th ad on, "/"
// serves the real portal homepage (start/index.html), with no redirect – the address stays phsar.asia.
// The count is cached at the Vercel edge for 60 s. If Supabase is slow or down, the Coming Soon page is shown
// (cached only briefly), so the homepage never breaks.
const fs = require('fs');
const path = require('path');
const SB_URL = 'https://uuzevmbfcxtvjuguiygy.supabase.co';
const SB_KEY = 'sb_publishable__Q20CYCQEZ3YzjiEeqpxkQ_W4dW-i34';
const GOAL = 50;

function file(rel) { return fs.readFileSync(path.join(process.cwd(), rel), 'utf8'); }

module.exports = async (req, res) => {
  let count = -1;
  const ac = new AbortController();
  const t = setTimeout(() => ac.abort(), 2500);
  try {
    const r = await fetch(SB_URL + '/rest/v1/rpc/phsar_ad_count', {
      method: 'POST', signal: ac.signal,
      headers: { apikey: SB_KEY, 'Content-Type': 'application/json' }, body: '{}'
    });
    if (r.ok) { const v = await r.json(); if (typeof v === 'number') count = v; }
  } catch (e) { /* fall back to Coming Soon */ }
  clearTimeout(t);
  const live = count >= GOAL;
  let html;
  try { html = file(live ? 'start/index.html' : 'coming-soon/index.html'); }
  catch (e) { html = file('coming-soon/index.html'); }
  res.statusCode = 200;
  res.setHeader('Content-Type', 'text/html; charset=utf-8');
  res.setHeader('X-Phsar-Home', live ? 'portal' : 'coming-soon');
  res.setHeader('Cache-Control', count < 0 ? 'public, max-age=0, s-maxage=5' : 'public, max-age=0, s-maxage=60, stale-while-revalidate=300');
  res.end(html);
};
