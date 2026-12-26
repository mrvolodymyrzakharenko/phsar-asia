// PHSAR.ASIA → BUY / RENT / SELL PAGES (owner, 2026-12-25): one template, a real page for every category, item (each food too)
// and city – English at /buy/cars/phnom-penh, Khmer at /km/buy/cars/phnom-penh. Addresses, names, rules: lib/deals.js.
// The shell (header, footer, card scripts) is search/index.html, so these pages never differ from the rest of the site.
// Google gets only pages with at least one ad (city + item pages: at least 3 – lib/deals.js MIN) (plus the Sell pages of the categories); an empty page still opens and invites to post.
const fs = require('fs'), path = require('path');
const { rpc, listingPath, SITE } = require('../lib/seo');
const X = require('../lib/deals');
const { GUIDES } = require('../lib/guides-data');
const { D, CITY, TOP, RENT, NOSELL, OWN, url } = X;
const esc = t => String(t == null ? '' : t).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const json = o => JSON.stringify(o).replace(/</g, '\\u003c').replace(/\u2028|\u2029/g, '');
const web = u => /^https?:\/\//i.test(u || '');
function money(l) { if (l.price == null) return ''; const n = Number(l.price).toLocaleString('en-US', { maximumFractionDigits: 2 }); return (l.currency === 'KHR' ? '៛' : '$') + n; }

const SELL = { '': ['Sell anything', 'លក់គ្រប់យ៉ាង'], phones: ['Sell your phone'], motorbikes: ['Sell your motorbike'], cars: ['Sell your car'], property: ['Sell or rent out your property', 'លក់ ឬដាក់ជួលផ្ទះ និងដី'],
  electronics: ['Sell your electronics'], fashion: ['Sell your clothes and fashion'], furniture: ['Sell your furniture'], 'bus-tickets': ['Sell bus tickets'], more: ['Sell your other items', 'លក់ទំនិញផ្សេងៗ'],
  jobs: ['Post a job', 'ប្រកាសជ្រើសរើសបុគ្គលិក'], services: ['Advertise your service', 'ផ្សាយសេវាកម្មរបស់អ្នក'] };
const sp = t => (/[A-Za-z0-9]$/.test(t) ? t + ' ' : t);   // "ម៉ូតូ Honda លក់"
// what the page is about, without the city: [English, Khmer]
function what(p) {
  const c = D.cats[p.cat], i = p.item;
  if (p.deal === 'sell') { const s = SELL[p.cat]; return [s[0], s[1] || 'លក់' + c.km]; }
  const n = i ? [i.en, i.km] : !c ? ['Everything', 'ទំនិញគ្រប់ប្រភេទ'] : p.cat === 'more' ? ['Other items', 'ទំនិញផ្សេងៗ'] : [c.c, c.km];
  if (OWN[p.cat] || p.cat === 'bus-tickets' || (i && i.plain)) return n;   // "Bus tickets to Siem Reap", no "for sale"
  return p.deal === 'rent' ? [n[0] + ' for rent', sp(n[1]) + 'ជួល'] : [n[0] + ' for sale', sp(n[1]) + 'លក់'];
}
const full = (p, k) => { const w = what(p)[k];
  if (p.cat === 'bus-tickets' && p.deal === 'buy' && p.city) return k ? sp(w) + 'ពី' + p.city.km : w + ' from ' + p.city.en;   // the city is where the bus leaves from
  return k ? sp(w) + 'នៅ' + (p.city ? p.city.km : 'កម្ពុជា') : w + ' in ' + (p.city ? p.city.en : 'Cambodia'); };
const T = {
  home: ['Home', 'ទំព័រដើម'], buy: ['Buy', 'ទិញ'], rent: ['Rent', 'ជួល'], sell: ['Sell', 'លក់'], find: ['Find', 'ស្វែងរក'], postad: ['Post an ad', 'ដាក់ផ្សាយ'],
  post: ['+ Post for free', '+ ដាក់លក់ឥតគិតថ្លៃ'], search: ['Search and filter', 'ស្វែងរក និងតម្រង'],
  leadBuy: ['Contact the seller directly on Telegram, WhatsApp or by phone. New ads every day, and posting is free.', 'ទាក់ទងអ្នកលក់ដោយផ្ទាល់តាម Telegram, WhatsApp ឬទូរស័ព្ទ។ មានការផ្សាយថ្មីៗរៀងរាល់ថ្ងៃ ហើយការដាក់ផ្សាយឥតគិតថ្លៃ។'],
  leadSell: ['Post your ad free in 2 minutes, on the website or from Telegram. Buyers contact you directly, and we take no commission.', 'ដាក់ផ្សាយឥតគិតថ្លៃក្នុងរយៈពេល ២ នាទី តាមគេហទំព័រ ឬតាម Telegram។ អ្នកទិញទាក់ទងអ្នកដោយផ្ទាល់ ហើយយើងមិនយកកម្រៃជើងសារទេ។'],
  none: ['No ads here yet', 'មិនទាន់មានការផ្សាយនៅទីនេះទេ'], first: ['Be the first – post your ad free and it shows here right away.', 'ក្លាយជាអ្នកដំបូង – ដាក់ផ្សាយឥតគិតថ្លៃ ហើយវានឹងបង្ហាញនៅទីនេះភ្លាមៗ។'],
  now: ['On PHSAR.ASIA now', 'កំពុងផ្សាយលើ PHSAR.ASIA'], how: ['How it works', 'របៀបដាក់ផ្សាយ'], cats: ['Categories', 'ប្រភេទ'], cities: ['Cities', 'ទីក្រុង'], brands: ['Brands', 'ម៉ាក'], all: ['All Cambodia', 'ទូទាំងកម្ពុជា'],
  s1: ['Add photos', 'បន្ថែមរូបភាព'], s1t: ['Up to 10 photos, from your phone or computer.', 'រហូតដល់ ១០ រូប ពីទូរស័ព្ទ ឬកុំព្យូទ័រ។'],
  s2: ['Write the price', 'ដាក់តម្លៃ'], s2t: ['Title, price, city and your contact.', 'ចំណងជើង តម្លៃ ទីក្រុង និងលេខទំនាក់ទំនង។'],
  s3: ['Buyers contact you', 'អ្នកទិញទាក់ទងអ្នក'], s3t: ['Directly on Telegram, WhatsApp or by phone.', 'ដោយផ្ទាល់តាម Telegram, WhatsApp ឬទូរស័ព្ទ។'] };

function card(l, k) {
  const ph = (l.photos || []).filter(web)[0], c = D.cats[String(l.cat).toLowerCase().replace(/\s+/g, '-')];
  return `<a class="card" href="${esc(listingPath(l))}"><div class="ph">${ph ? `<img src="${esc(ph)}" alt="${esc(l.title)}">` : ''}<div class="pov">${esc(money(l))}</div></div><div class="cb"><h3 class="ct">${esc(l.title)}</h3><div class="loc"><b>●</b> ${esc([c ? (k ? c.km : c.c) : l.cat, l.area || (CITY[l.city] || {}).en || l.city].filter(Boolean).join(' · '))}</div></div></a>`;
}
function main(p, k, list) {
  const t = n => T[n][k], u = q => esc(url(q, k)), c = D.cats[p.cat], own = OWN[p.cat], sell = p.deal === 'sell', h1 = full(p, k);
  // path
  const up = own && !sell ? [['/' + p.cat, c.c, c.km]] : [[url({ deal: p.deal, cat: '' }, k), T[p.deal][0], T[p.deal][1]]].concat(c ? [[url({ deal: p.deal, cat: p.cat }, k), c.c === 'More' ? 'Other' : c.c, c.km]] : []);
  if (p.item) up.push([url({ deal: p.deal, cat: p.cat, item: p.item }, k), p.item.t, p.item.brand || p.item.km]);
  if (p.city) up.push([url(p, k), p.city.en, p.city.km]);
  const path_ = [['/', T.home[0], T.home[1]]].concat(up), back = path_[path_.length - 2];
  const nav = `<nav class="ph-cclose ph-ccb" aria-label="Breadcrumb"><span class="cc-bc">${path_.map((x, i) => i < path_.length - 1 ? `<a href="${esc(x[0])}">${esc(x[1 + k])}</a><i>/</i>` : `<b>${esc(x[1 + k])}</b>`).join('')}</span><a class="ls-back" href="${esc(back[0])}" aria-label="Back to ${esc(back[1])}"><svg class="cc-ar" viewBox="0 0 24 24" aria-hidden="true"><path d="M15 5l-7 7 7 7"/></svg></a></nav>`;
  // Buy | Rent | Sell for the same category and city
  const tabs = [['buy', own ? 'find' : 'buy']]; if (!p.cat || RENT[p.cat]) tabs.push(['rent', 'rent']); if (!NOSELL[p.cat]) tabs.push(['sell', own ? 'postad' : 'sell']);
  const href = d => { const q = { deal: d, cat: p.cat, item: d === 'sell' || (d === 'rent' && p.item && p.item.norent) ? undefined : p.item, city: p.city }; return own && d === 'buy' && !p.city && !p.item ? '/' + p.cat : url(q, k); };
  const seg = tabs.length > 1 ? `<nav class="dl-seg" aria-label="Buy, rent or sell">${tabs.map(([d, n]) => `<a href="${esc(href(d))}"${d === p.deal ? ' aria-current="page"' : ''}>${t(n)}</a>`).join('')}</nav>` : '';
  const pq = '/post' + (c ? '?cat=' + encodeURIComponent(c.c) : '') + (p.city ? (c ? '&' : '?') + 'city=' + encodeURIComponent(p.city.en) : '');
  const sq = '/' + (p.cat || p.city ? '?' : '') + [p.cat && 'cat=' + p.cat, p.city && 'city=' + encodeURIComponent(p.city.en)].filter(Boolean).join('&');
  const show = sell ? list.slice(0, 6) : list.slice(0, 60);
  const grid = show.length ? `<section class="block ph-first lp-list" aria-labelledby="dlH"><div class="bh"><h2 id="dlH">${sell ? t('now') : esc(what(p)[k])}</h2></div><div class="row4 ph-cards ph-row6 lp-grid" id="lpGrid">${show.map(l => card(l, k)).join('')}</div></section>`
    : sell ? '' : `<section class="dl-none"><b>${t('none')}</b><p>${t('first')}</p><a class="btn red" href="${esc(pq)}">${t('post')}</a></section>`;
  const steps = sell ? `<section class="pt-sec"><div class="bh"><h2>${t('how')}</h2></div><ol class="pt-steps">${[1, 2, 3].map(n => `<li><i>${n}</i><b>${t('s' + n)}</b><span>${t('s' + n + 't')}</span></li>`).join('')}</ol></section>` : '';
  const pill = (q, txt, on) => `<a href="${u(q)}"${on ? ' aria-current="page"' : ''}>${esc(txt)}</a>`, box = (h, a) => a.length ? `<section class="dl-sec"><h2>${esc(h)}</h2><div class="dl-pills" data-notr>${a.join('')}</div></section>` : '';
  // links to every item: a city page keeps its city
  let links = '';
  const cq = x => Object.assign({ deal: p.deal, city: p.city }, x);
  if (!c || sell) links += box(t('cats'), Object.keys(D.cats).filter(s => (p.deal !== 'rent' || RENT[s]) && (!sell || !NOSELL[s]) && (p.deal !== 'buy' || !OWN[s] || p.city)).map(s => pill(cq({ cat: s }), s === 'more' ? (k ? 'ផ្សេងៗ' : 'Other') : k ? D.cats[s].km : D.cats[s].c, s === p.cat)));
  else {
    const it = c.items.filter(i => !(p.deal === 'rent' && i.norent)), nm = i => i.brand || (k ? i.km : i.t);
    links += box(t('cats'), it.filter(i => i.sub).map(i => pill(cq({ cat: p.cat, item: i }), nm(i), p.item === i)));
    if (p.cat === 'food') { const only = p.item && (p.item.sub || p.item.g);
      it.filter(i => i.sub && (!only || i.sub === only)).forEach(g => { links += box(nm(g), it.filter(i => i.g === g.sub).map(i => pill(cq({ cat: 'food', item: i }), nm(i), p.item === i))); }); }
    links += box(t('brands'), it.filter(i => i.brand).map(i => pill(cq({ cat: p.cat, item: i }), nm(i), p.item === i)));
  }
  links += box(t('cities'), [own && !sell && !p.item ? `<a href="/${p.cat}">${t('all')}</a>` : pill(Object.assign({}, p, { city: undefined }), t('all'), !p.city)].concat(TOP.map(s => pill(Object.assign({}, p, { city: CITY[s] }), k ? CITY[s].km : CITY[s].en, p.city === CITY[s]))));
  const gd = GUIDES.filter(g => g.on.some(o => o === p.cat || (sell && o === '*sell') || (p.city && o === '@' + p.city.s)));
  links += box(k ? 'ការណែនាំ' : 'Guides', gd.map(g => `<a href="${(k ? '/km' : '') + '/guides/' + g.s}">${esc(g.t[k])}</a>`));
  return `<main id="app"><div class="wrap dl">
  <section class="hero ph-hero pt-hero ph-catsel ls-top">${nav}
    <h1 class="pg-h1">${esc(h1)}</h1>
    <p class="pt-lead">${t(sell ? 'leadSell' : 'leadBuy')}</p>
    ${seg}
    <div class="pt-hb"><a class="btn red" href="${esc(pq)}">${t('post')}</a>${sell ? '' : `<a class="btn ghost" href="${esc(sq)}">${t('search')}</a>`}</div>
  </section>
  ${sell ? steps + grid : grid}
  ${links}
</div></main>`;
}
function page(p, km, list, sellers, ok) {
  const k = km ? 1 : 0, sell = p.deal === 'sell', index = ok && (list.length >= (p.city && p.item ? X.MIN : 1) || (sell && !p.city)), en = SITE + url(p), kh = SITE + url(p, 1), me = km ? kh : en;
  const h1 = full(p, k), title = h1 + (sell ? (k ? ' – ឥតគិតថ្លៃ' : ' – free') : '') + ' | PHSAR.ASIA', desc = h1 + (k ? '។ ' : '. ') + T[sell ? 'leadSell' : 'leadBuy'][k];
  let h = fs.readFileSync(path.join(process.cwd(), 'search/index.html'), 'utf8');
  const put = (re, v) => { h = h.replace(re, () => v); };
  put('<html lang="en">', `<html lang="${km ? 'km' : 'en'}">`);
  put(/<title>[\s\S]*?<\/title>/, `<title>${esc(title)}</title>`);
  put(/<meta name="description"[^>]*>/, `<meta name="description" content="${esc(desc)}">`);
  put(/<meta property="og:title"[^>]*>/, `<meta property="og:title" content="${esc(title)}">\n<meta property="og:url" content="${esc(me)}">`);
  put(/<meta property="og:description"[^>]*>/, `<meta property="og:description" content="${esc(desc)}">`);
  // the address decides the language here (Khmer after /km), before js/lang.js looks at it
  put(/<meta name="robots"[^>]*>/, `<meta name="robots" content="${index ? 'index,follow,max-image-preview:large' : 'noindex,follow'}">\n<link rel="canonical" href="${esc(me)}">\n<link rel="alternate" hreflang="en" href="${esc(en)}">\n<link rel="alternate" hreflang="km" href="${esc(kh)}">\n<link rel="alternate" hreflang="x-default" href="${esc(en)}">\n<script>try{sessionStorage.setItem('phLang','${km ? 'km' : 'en'}')}catch(e){}</script>`);
  const ld = [{ '@type': 'BreadcrumbList', itemListElement: [['PHSAR.ASIA', SITE + '/'], [h1, me]].map((b, i) => ({ '@type': 'ListItem', position: i + 1, name: b[0], item: b[1] })) }];
  if (list.length) ld.push({ '@type': 'ItemList', itemListElement: list.slice(0, 30).map((l, i) => ({ '@type': 'ListItem', position: i + 1, url: SITE + listingPath(l), name: l.title })) });
  put('</head>', `<link rel="stylesheet" href="/css/partners.css?v=1">\n<link rel="stylesheet" href="/css/page.css?v=1">\n<link rel="stylesheet" href="/css/listing.css?v=17">\n<link rel="stylesheet" href="/css/deal.css?v=1">\n<script type="application/ld+json">${json({ '@context': 'https://schema.org', '@graph': ld })}</script>\n</head>`);
  put(/<main id="app">[\s\S]*<\/main>/, main(p, k, list));
  const used = {}, show = sell ? list.slice(0, 6) : list.slice(0, 60); show.forEach(l => { used[l.seller.id] = 1; });
  put(/<script src="\/js\/listings\.js[^>]*><\/script>\n?/, '');
  put(/<script src="\/api\/live"><\/script>/, `<script>window.PH_LIVE=${json({ listings: show, sellers: sellers.filter(s => used[s.id]) })};</script>`);
  put(/<script src="\/js\/search\.js[^>]*><\/script>\n?/, ''); put(/<script src="\/js\/listings-page\.js[^>]*><\/script>\n?/, '');
  return h;
}
function out(res, code, html, cache) { res.statusCode = code; res.setHeader('Content-Type', 'text/html; charset=utf-8'); res.setHeader('Cache-Control', cache); res.end(html); }

module.exports = async (req, res) => {
  const U = new URL(req.url, SITE), m = X.parse(U.pathname), q0 = U.searchParams;
  ['0', '1'].forEach(x => q0.delete(x)); const qs = q0.toString() ? '?' + q0 : '';
  if (!m) {
    let h = fs.readFileSync(path.join(process.cwd(), 'search/index.html'), 'utf8');
    h = h.replace(/<main id="app">[\s\S]*<\/main>/, '<main id="app"><div class="wrap"><section class="hero ph-hero pt-hero ph-catsel"><h1 class="pg-h1">Page not found</h1><div class="pt-hb"><a class="btn red" href="/">See all listings →</a></div></section></div></main>');
    return out(res, 404, h, 'public, max-age=0, s-maxage=60');
  }
  const right = m.to || url(m.p, m.km);
  if (right !== U.pathname) { res.statusCode = m.to ? 302 : 301; res.setHeader('Location', right + qs); res.setHeader('Cache-Control', 'public, max-age=0, must-revalidate'); return res.end(); }
  let all = [], sellers = [], ok = true;
  try { [all, sellers] = await Promise.all([X.listings(), rpc('phsar_sellers').catch(() => [])]); } catch (e) { ok = false; }
  out(res, ok ? 200 : 503, page(m.p, m.km, all.filter(l => X.match(l, m.p)), sellers || [], ok), ok ? 'public, max-age=0, s-maxage=60, stale-while-revalidate=300' : 'no-store');
};
