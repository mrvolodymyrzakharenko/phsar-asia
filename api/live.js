// PHSAR.ASIA → LIVE LISTINGS (owner, 2026-12-21: "a hirdetés az oldalon és a boltban is jelenjen meg").
// Served at /api/live as a plain script, loaded right after js/listings.js (blocking, before every script that reads
// the listings). It hands the real listings and advertisers from Supabase (public.phsar_listings / phsar_sellers –
// filled by /post and by the Telegram bot) to js/live.js as window.PH_LIVE, which merges them into PH_LISTINGS /
// PH_SELLERS / PH_POS and puts their cards on the page. Cached at the Vercel edge for 15 s, so a new listing is
// live within seconds and the database is asked at most a few times a minute. If Supabase is slow (> 3 s) or down,
// the page still loads with what it has.
const SB_URL = 'https://uuzevmbfcxtvjuguiygy.supabase.co';
const SB_KEY = 'sb_publishable__Q20CYCQEZ3YzjiEeqpxkQ_W4dW-i34';

function rpc(name, body, signal, fail) {
  return fetch(SB_URL + '/rest/v1/rpc/' + name, {
    method: 'POST', signal,
    headers: { apikey: SB_KEY, 'Content-Type': 'application/json' },
    body: JSON.stringify(body || {})
  }).then(r => { if (!r.ok) throw new Error(r.status); return r.json(); }).catch(() => { fail(); return []; });
}

module.exports = async (req, res) => {
  const ac = new AbortController();
  const t = setTimeout(() => ac.abort(), 3000);
  let listings = [], sellers = [], ok = true;
  const fail = () => { ok = false; };
  try {
    const pages = await Promise.all([0, 100, 200].map(o => rpc('phsar_listings', { p_limit: 100, p_offset: o }, ac.signal, fail)));
    const seen = {};
    pages.forEach(p => (Array.isArray(p) ? p : []).forEach(l => { if (l && l.id && !seen[l.id]) { seen[l.id] = 1; listings.push(l); } }));
    sellers = await rpc('phsar_sellers', {}, ac.signal, fail);
    if (!Array.isArray(sellers)) sellers = [];
  } catch (e) { ok = false; }
  clearTimeout(t);
  const data = JSON.stringify({ at: new Date().toISOString(), listings, sellers }).replace(/</g, '\\u003c').replace(/\u2028|\u2029/g, '');
  res.statusCode = 200;
  res.setHeader('Content-Type', 'application/javascript; charset=utf-8');
  // a failed fetch is cached only briefly so the next visitor gets fresh data
  res.setHeader('Cache-Control', ok ? 'public, max-age=0, s-maxage=15, stale-while-revalidate=300' : 'public, max-age=0, s-maxage=2');
  res.end('window.PH_LIVE=' + data + ';');
};
