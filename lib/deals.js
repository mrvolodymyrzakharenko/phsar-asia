// PHSAR.ASIA – Buy / Rent / Sell pages: addresses, names and which listing belongs where.
// Owner, 2026-12-25: a real page for every category, every item (each food too) and every city, in English and Khmer.
// Used by api/deal.js (the page) and api/sitemap.js. Names: lib/deals-data.js.
//   /buy/cars   /buy/cars/toyota/phnom-penh   /rent/property/condos/siem-reap   /sell/phones/phnom-penh   /buy/phnom-penh
//   /jobs/phnom-penh   /services/repair/…     Khmer: the same address after /km
// Food has only Buy. Rent only where the Post page offers it.
const { rpc } = require('./seo');
const D = require('./deals-data');
const CITY = {}; D.cities.forEach(([s, en, km]) => { CITY[s] = { s, en, km }; });
const KNOWN = new Set(D.cities.map(c => c[1]));
const RENT = { cars: 1, motorbikes: 1, property: 1 }, NOSELL = { food: 1 }, OWN = { jobs: 1, services: 1 };
const TOP = ['phnom-penh', 'siem-reap', 'sihanoukville', 'battambang', 'kampot', 'kep', 'kampong-cham', 'poipet', 'bavet', 'koh-kong', 'takeo'];
for (const k in D.cats) { const m = D.cats[k]; m.by = {}; m.items.forEach(i => { m.by[i.s] = i; }); }

function dealOf(l) {
  const spec = (Array.isArray(l.specs) ? l.specs : []).filter(p => p && /^deal$/i.test(p[0])).map(p => p[1])[0] || '';
  const s = spec + ' ' + (l.subcat || '');
  if (/for rent/i.test(s)) return 'rent'; if (/for sale/i.test(s)) return 'buy';
  if (/\bfor sale\b|លក់/i.test(l.title || '')) return 'buy';
  return /\bfor (rent|lease)\b|\brental\b|ជួល/i.test(l.title || '') || /month|day/i.test(l.unit || '') ? 'rent' : 'buy';
}
const catOf = l => String(l.cat || 'More').toLowerCase().replace(/\s+/g, '-');
function isItem(l, i) {
  if (i.sub) return l.subcat === i.sub;
  if (i.brand) return String(l.brand || '').toLowerCase() === i.brand.toLowerCase();
  if (l.subcat && l.subcat !== i.g) return false;                       // a dish: inside its own food group
  const t = String(l.title || ''); return t.includes(i.km) || (!!i.rx && new RegExp(i.rx, 'i').test(t)) || t.toLowerCase().includes(i.en.toLowerCase());
}
// Poipet and Bavet are towns: the Post page saves them as the district of their province (2026-12-29)
const inCity = (l, c) => l.city === c.en || (!!l.city && !KNOWN.has(l.city) && String(l.city).includes(c.km)) ||   // a city typed in Khmer in the bot
  (/^(poipet|bavet)$/.test(c.s) && String(l.area || '').toLowerCase().split(/[,\s]+/).some(a => a === c.en.toLowerCase() || a.includes(c.km)));
// p = {deal, cat, item, city}; Sell shows what is already for sale (prices to compare with)
function match(l, p) {
  const c = catOf(l);
  if (p.cat ? c !== p.cat : OWN[c]) return false;
  if (!OWN[c] && dealOf(l) !== (p.deal === 'rent' ? 'rent' : 'buy')) return false;
  if (p.city && !inCity(l, p.city)) return false;
  return !p.item || isItem(l, p.item);
}
function url(p, km) {
  const own = p.deal !== 'sell' && OWN[p.cat];
  return (km ? '/km' : '') + '/' + [own ? p.cat : p.deal, own ? '' : p.cat, p.item && p.item.s, p.city && p.city.s].filter(Boolean).join('/');
}
// address → {p, km} | {to: right address} | null
function parse(pathname) {
  let a = pathname.toLowerCase().split('/').filter(Boolean); const km = a[0] === 'km'; if (km) a = a.slice(1);
  const pre = km ? '/km' : ''; let deal = a.shift(), cat = '';
  if (OWN[deal]) { cat = deal; deal = 'buy'; if (!a.length) return { to: '/' + cat }; }
  else if (!/^(buy|rent|sell)$/.test(deal || '')) return null;
  else if (D.cats[a[0]]) { cat = a.shift(); if (deal !== 'sell' && OWN[cat]) return { to: a.length ? pre + '/' + [cat].concat(a).join('/') : '/' + cat }; }
  const p = { deal, cat };
  if (cat && a[0] && D.cats[cat].by[a[0]]) p.item = D.cats[cat].by[a.shift()];
  if (a[0] && CITY[a[0]]) p.city = CITY[a.shift()];
  if (a.length) return null;
  if ((deal === 'sell' && NOSELL[cat]) || (deal === 'rent' && cat && (!RENT[cat] || (p.item && p.item.norent)))) return { to: url(Object.assign({}, p, { deal: 'buy' }), km) };
  if (deal === 'sell' && p.item) return { to: url({ deal, cat, city: p.city }, km) };
  return { p, km };
}
const MIN = 3;   // owner, 2026-12-25: a city + item page (…/cars/toyota/phnom-penh) goes to Google only from 3 ads – fewer would only repeat other pages
let C = null, T = 0;
async function listings() {   // live ads, newest first; kept for a minute
  if (C && Date.now() - T < 60000) return C;
  const pages = await Promise.all([0, 100, 200, 300, 400].map(o => rpc('phsar_listings', { p_limit: 100, p_offset: o }))), seen = {}, out = [];
  pages.forEach(x => (x || []).forEach(l => { if (l && l.id && l.seller && !seen[l.id]) { seen[l.id] = 1; out.push(l); } }));
  out.sort((a, b) => new Date(b.created_at) - new Date(a.created_at));
  C = out; T = Date.now(); return out;
}
// every page worth a place in Google: only where there is an ad (Sell without a city always – it is a page of its own)
function live(list) {
  const u = new Map(), num = {}, put = (p, l) => { const k = url(p), d = l ? l.created_at : ''; if (p.city && p.item) { num[k] = (num[k] || 0) + 1; if (num[k] < MIN) return; } if (!u.has(k) || u.get(k) < d) u.set(k, d); };
  put({ deal: 'sell', cat: '' }); Object.keys(D.cats).forEach(c => { if (!NOSELL[c]) put({ deal: 'sell', cat: c }); });
  list.forEach(l => {
    const cat = D.cats[catOf(l)] ? catOf(l) : 'more', own = OWN[cat], deal = own ? 'buy' : dealOf(l), city = Object.values(CITY).find(c => c.en === l.city) || Object.values(CITY).find(c => inCity(l, c));
    if (deal === 'rent' && !RENT[cat]) { put({ deal, cat: '' }, l); if (city) put({ deal, cat: '', city }, l); return; }
    const its = D.cats[cat].items.filter(i => isItem(l, i) && !(deal === 'rent' && i.norent));
    [undefined, city].forEach((ct, n) => { if (n && !ct) return;
      if (!own) put({ deal, cat: '', city: ct }, l);
      if (!own || ct) put({ deal, cat, city: ct }, l);
      its.forEach(item => put({ deal, cat, item, city: ct }, l));
      if (n && deal === 'buy' && !NOSELL[cat]) put({ deal: 'sell', cat, city: ct }, l); });
    if (city && !own && deal === 'buy') put({ deal: 'sell', cat: '', city }, l);
  });
  return u;
}
module.exports = { dealOf, catOf, MIN, D, CITY, TOP, RENT, NOSELL, OWN, match, url, parse, listings, live };
