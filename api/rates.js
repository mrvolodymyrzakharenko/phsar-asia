// PHSAR.ASIA → /api/rates: today's exchange rates (1 USD = …) for the currency button in the header (js/currency.js, 2026-12-29).
// Source: the free, public-domain currency-api on the jsDelivr CDN (new rates every day). Cached at the edge for 6 hours;
// if it can't be reached the page shows the prices as posted – never a guessed rate.
const SRC = ['https://cdn.jsdelivr.net/npm/@fawazahmed0/currency-api@latest/v1/currencies/usd.min.json', 'https://latest.currency-api.pages.dev/v1/currencies/usd.min.json'];
const WANT = ['khr', 'thb', 'cny', 'jpy', 'eur'];
module.exports = async (req, res) => {
  let out = null;
  for (const u of SRC) {
    try {
      const r = await fetch(u, { signal: AbortSignal.timeout(3000) });
      if (!r.ok) continue;
      const d = await r.json(), x = { USD: 1 };
      if (WANT.every(k => d.usd && d.usd[k] > 0)) { WANT.forEach(k => { x[k.toUpperCase()] = d.usd[k]; }); out = { date: d.date, rates: x }; break; }
    } catch (e) { /* the next source */ }
  }
  res.statusCode = out ? 200 : 503;
  res.setHeader('Content-Type', 'application/json; charset=utf-8');
  res.setHeader('Cache-Control', out ? 'public, max-age=3600, s-maxage=21600, stale-while-revalidate=86400' : 'no-store');
  res.end(JSON.stringify(out || { error: 'unavailable' }));
};
