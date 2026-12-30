// PHSAR.ASIA → /sitemap.xml: the list Google reads – the main pages and the own page of every live listing
// (owner, 2026-12-23). A new ad is in it within minutes, a sold or removed one drops out by itself.
const { rpc, listingPath, SITE } = require('../lib/seo');
const deals = require('../lib/deals');   // Buy / Rent / Sell pages, English + Khmer – only those with an ad (owner, 2026-12-25)
const { GUIDES } = require('../lib/guides-data');
const PAGES = ['/', '/km', '/en', '/shops', '/about', '/how-it-works', '/safety', '/support', '/partners', '/terms', '/privacy']
  .concat(...['', '/km'].map(l => [l + '/guides'].concat(GUIDES.map(g => l + '/guides/' + g.s))));
const x = t => String(t).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&apos;' }[c]));

module.exports = async (req, res) => {
  let rows;
  try { rows = await rpc('phsar_sitemap'); }
  catch (e) { res.statusCode = 503; res.setHeader('Retry-After', '300'); res.setHeader('Cache-Control', 'no-store'); return res.end('Try again later'); }
  const urls = PAGES.map(p => '<url><loc>' + SITE + p + '</loc></url>').concat(rows.map(l =>
    '<url><loc>' + x(SITE + listingPath(l)) + '</loc><lastmod>' + new Date(l.created_at).toISOString() + '</lastmod>' +
    (l.photo ? '<image:image><image:loc>' + x(l.photo) + '</image:loc></image:image>' : '') + '</url>'));
  try { const own = (await deals.listings()).map(deals.catOf); ['services', 'jobs'].forEach(c => { if (own.includes(c)) urls.push('<url><loc>' + SITE + '/' + c + '</loc></url>'); }); } catch (e) { /* the rest still goes out */ }
  try { deals.live(await deals.listings()).forEach((d, p) => ['', '/km'].forEach(l => urls.push('<url><loc>' + x(SITE + l + p) + '</loc>' + (d ? '<lastmod>' + new Date(d).toISOString() + '</lastmod>' : '') + '</url>'))); }
  catch (e) { /* the rest of the list still goes out */ }
  res.statusCode = 200;
  res.setHeader('Content-Type', 'application/xml; charset=utf-8');
  res.setHeader('Cache-Control', 'public, max-age=0, s-maxage=300, stale-while-revalidate=3600');
  res.end('<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9" xmlns:image="http://www.google.com/schemas/sitemap-image/1.1">\n' + urls.join('\n') + '\n</urlset>\n');
};
