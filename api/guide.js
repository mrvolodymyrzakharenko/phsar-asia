// PHSAR.ASIA → GUIDES (owner, 2026-12-25): /guides + /guides/<name> in English, the same after /km in Khmer. Texts: lib/guides-data.js.
// Shell (header, footer) = safety/index.html, so the pages never differ from the rest of the site.
const fs = require('fs'), path = require('path');
const { SITE } = require('../lib/seo');
const { D, CITY, parse, url } = require('../lib/deals');
const { CATS, GUIDES, DATE } = require('../lib/guides-data');
const esc = t => String(t).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const T = { home: ['Home', 'ទំព័រដើម'], all: ['Guides', 'ការណែនាំ'], h1: ['Buying, selling, renting and working in Cambodia', 'ការណែនាំអំពីការទិញ លក់ ជួល និងការងារនៅកម្ពុជា'],
  lead: ['Short, practical guides: what to check, what to ask and how to stay safe.', 'ការណែនាំខ្លីៗ ងាយអនុវត្ត៖ ត្រូវពិនិត្យអ្វី សួរអ្វី និងការពារខ្លួនដូចម្តេច។'],
  post: ['+ Post for free', '+ ដាក់លក់ឥតគិតថ្លៃ'], see: ['See the ads', 'មើលការផ្សាយ'], more: ['More guides', 'ការណែនាំផ្សេងទៀត'], src: ['Sources', 'ប្រភព'], upd: ['Checked on 25 December 2026', 'បានពិនិត្យនៅថ្ងៃទី ២៥ ខែធ្នូ ឆ្នាំ ២០២៦'],
  sale: [' for sale', 'លក់'], rent: [' for rent', 'ជួល'], shops: ['Shops', 'ហាង'], safety: ['Safety tips', 'គន្លឹះសុវត្ថិភាព'], support: ['Help & support', 'ជំនួយ'], jobs: ['Jobs', 'ការងារ'], services: ['Services', 'សេវាកម្ម'] };
const sp = t => (/[A-Za-z0-9]$/.test(t) ? t + ' ' : t);
const addr = (g, k) => (k ? '/km' : '') + '/guides' + (g ? '/' + g.s : '');
// name + address of a page a guide leads to
function link(u, k) {
  if (T[u.slice(1)]) return [u, T[u.slice(1)][k]];
  const p = parse(u).p, c = D.cats[p.cat], own = p.cat === 'jobs' || p.cat === 'services', i = p.item;
  let n = p.deal === 'sell' ? (k ? 'លក់' + (c ? c.km : 'គ្រប់យ៉ាង') : 'Sell ' + (c ? c.c.toLowerCase() : 'anything')) : i ? (k ? i.km : i.en) : c ? (k ? c.km : c.c) : k ? 'ទំនិញគ្រប់ប្រភេទ' : 'Everything';
  if (p.deal !== 'sell' && !own) n = k ? sp(n) + T[p.deal === 'rent' ? 'rent' : 'sale'][1] : n + T[p.deal === 'rent' ? 'rent' : 'sale'][0];
  if (p.city) n = k ? sp(n) + 'នៅ' + p.city.km : n + ' in ' + p.city.en;
  return [url(p, k), n];
}
const crumb = (list, k) => { const back = list[list.length - 2]; return `<nav class="ph-cclose ph-ccb" aria-label="Breadcrumb"><span class="cc-bc">${list.map((x, i) => i < list.length - 1 ? `<a href="${esc(x[0])}">${esc(x[1])}</a><i>/</i>` : `<b>${esc(x[1])}</b>`).join('')}</span><a class="ls-back" href="${esc(back[0])}" aria-label="Back"><svg class="cc-ar" viewBox="0 0 24 24" aria-hidden="true"><path d="M15 5l-7 7 7 7"/></svg></a></nav>`; };
const pills = (h, a) => `<section class="dl-sec"><h2>${esc(h)}</h2><div class="dl-pills" data-notr>${a.map(x => `<a href="${esc(x[0])}">${esc(x[1])}</a>`).join('')}</div></section>`;
function main(g, k) {
  const list = [['/', T.home[k]], [addr(null, k), T.all[k]]]; if (g) list.push([addr(g, k), CATS[g.c][k]]);
  const pq = g ? '/post' + (g.post ? '?cat=' + g.post : g.city ? '?city=' + encodeURIComponent(g.city) : '') : '/post';
  const hero = `<section class="hero ph-hero pt-hero ph-catsel ls-top">${crumb(list, k)}
    <h1 class="pg-h1">${esc(g ? g.t[k] : T.h1[k])}</h1><p class="pt-lead">${esc(g ? g.d[k] : T.lead[k])}</p>
    <div class="pt-hb"><a class="btn red" href="${esc(pq)}">${T.post[k]}</a><a class="btn ghost" href="${g ? esc(link(g.to[0], k)[0]) : '/'}">${T.see[k]}</a></div></section>`;
  const body = !g ? `<section class="pt-sec gd-hub">${GUIDES.map(x => `<a class="pt-card" href="${addr(x, k)}"><span>${esc(CATS[x.c][k])}</span><h2>${esc(x.t[k])}</h2><p>${esc(x.d[k])}</p></a>`).join('')}</section>`
    : `<article class="pt-sec gd-doc">${g.b.map(b => `<section class="pg-block"><h2>${esc(b[0][k])}</h2><ul>${b[1].map(l => `<li>${esc(l[k])}</li>`).join('')}</ul></section>`).join('')}</article>
  ${pills(T.see[k], g.to.map(u => link(u, k)))}
  ${pills(T.more[k], GUIDES.filter(x => x !== g).map(x => [addr(x, k), x.t[k]]))}
  <section class="dl-sec gd-src"><h2>${g.src ? T.src[k] + ' · ' : ''}<time datetime="${DATE}">${T.upd[k]}</time></h2>${g.src ? `<ul data-notr>${g.src.map(s => `<li><a href="${esc(s[1])}" target="_blank" rel="noopener">${esc(s[0])}</a></li>`).join('')}</ul>` : ''}</section>`;
  return `<main id="app"><div class="wrap dl gd">${hero}${body}</div></main>`;
}
function page(g, k) {
  const en = SITE + addr(g, 0), kh = SITE + addr(g, 1), me = k ? kh : en, h1 = g ? g.t[k] : T.h1[k], title = h1 + ' | PHSAR.ASIA', desc = g ? g.d[k] : T.lead[k];
  let h = fs.readFileSync(path.join(process.cwd(), 'safety/index.html'), 'utf8');
  const put = (re, v) => { h = h.replace(re, () => v); };
  put('<html lang="en">', `<html lang="${k ? 'km' : 'en'}">`);
  put(/<title>[\s\S]*?<\/title>/, `<title>${esc(title)}</title>`);
  put(/<meta name="description"[^>]*>/, `<meta name="description" content="${esc(desc)}">`);
  put(/<meta property="og:title"[^>]*>/, `<meta property="og:title" content="${esc(title)}">\n<meta property="og:url" content="${me}">`);
  put(/<meta property="og:description"[^>]*>/, `<meta property="og:description" content="${esc(desc)}">`);
  // the address decides the language here, before js/lang.js looks at it (same as api/deal.js)
  put(/<link rel="canonical"[^>]*>/, `<link rel="canonical" href="${me}">\n<link rel="alternate" hreflang="en" href="${en}">\n<link rel="alternate" hreflang="km" href="${kh}">\n<link rel="alternate" hreflang="x-default" href="${en}">\n<script>try{sessionStorage.setItem('phLang','${k ? 'km' : 'en'}')}catch(e){}</script>`);
  const bc = [['PHSAR.ASIA', SITE + '/'], [T.all[k], SITE + addr(null, k)]]; if (g) bc.push([h1, me]);
  const ld = [{ '@type': 'BreadcrumbList', itemListElement: bc.map((b, i) => ({ '@type': 'ListItem', position: i + 1, name: b[0], item: b[1] })) }];
  if (g) ld.push({ '@type': 'Article', headline: h1, description: desc, inLanguage: k ? 'km' : 'en', datePublished: DATE, dateModified: DATE, mainEntityOfPage: me, image: SITE + '/img/og-basket.jpg', author: { '@type': 'Organization', name: 'PHSAR.ASIA', url: SITE }, publisher: { '@type': 'Organization', name: 'PHSAR.ASIA', url: SITE } });
  put('</head>', `<link rel="stylesheet" href="/css/listing.css?v=17">\n<link rel="stylesheet" href="/css/deal.css?v=1">\n<link rel="stylesheet" href="/css/guide.css?v=1">\n<script type="application/ld+json">${JSON.stringify({ '@context': 'https://schema.org', '@graph': ld }).replace(/</g, '\\u003c')}</script>\n</head>`);
  put(' class="dr-support" aria-current="page"', ' class="dr-support"');
  put(/<main id="app">[\s\S]*<\/main>/, main(g, k));
  return h;
}
module.exports = (req, res) => {
  const U = new URL(req.url, SITE), a = U.pathname.toLowerCase().split('/').filter(Boolean), k = a[0] === 'km' ? 1 : 0; if (k) a.shift();
  const g = a[1] ? GUIDES.find(x => x.s === a[1]) : null, bad = a[0] !== 'guides' || a.length > 2 || (a[1] && !g), right = bad ? addr(null, k) : addr(g, k);
  if (right !== U.pathname) { res.statusCode = bad ? 302 : 301; res.setHeader('Location', right); res.setHeader('Cache-Control', 'public, max-age=0, must-revalidate'); return res.end(); }
  res.statusCode = 200; res.setHeader('Content-Type', 'text/html; charset=utf-8');
  res.setHeader('Cache-Control', 'public, max-age=0, s-maxage=300, stale-while-revalidate=3600'); res.end(page(g, k));
};
