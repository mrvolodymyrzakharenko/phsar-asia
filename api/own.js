// PHSAR.ASIA → /services and /jobs for Google (owner, 2026-12-23, done 2026-12-30): the pages themselves are services/index.html and
// jobs/index.html, unchanged. They are shown to Google only while they have at least one real ad – with none they show example
// offers (js/services.js, js/jobs.js) and stay noindex. middleware.js sends both addresses here; the address does not change.
const fs = require('fs'), path = require('path');
const { listingPath, SITE } = require('../lib/seo');
const X = require('../lib/deals');

module.exports = async (req, res) => {
  const p = /jobs/.test((req.url || '').split('&')[0]) ? 'jobs' : 'services';
  let h = fs.readFileSync(path.join(process.cwd(), p, 'index.html'), 'utf8'), list = [], ok = true;
  try { list = (await X.listings()).filter(l => X.catOf(l) === p); } catch (e) { ok = false; }
  if (list.length) {
    const ld = { '@context': 'https://schema.org', '@type': 'ItemList', itemListElement: list.slice(0, 30).map((l, i) => ({ '@type': 'ListItem', position: i + 1, url: SITE + listingPath(l), name: l.title })) };
    h = h.replace(/<meta name="robots"[^>]*>/, () => `<meta name="robots" content="index,follow,max-image-preview:large">\n<link rel="canonical" href="${SITE}/${p}">\n<script type="application/ld+json">${JSON.stringify(ld).replace(/</g, '\\u003c')}</script>`);
  }
  res.statusCode = 200;
  res.setHeader('Content-Type', 'text/html; charset=utf-8');
  res.setHeader('Cache-Control', ok ? 'public, max-age=0, s-maxage=60, stale-while-revalidate=300' : 'no-store');
  res.end(h);
};
