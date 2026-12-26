// Builds lib/deals-data.js (names for the Buy / Rent / Sell pages, English + Khmer) from the lists the site already uses:
// js/post.js (sub-categories, brands, cities), start/index.html (every food item) and js/lang-km.js (Khmer).
// Run after changing one of those lists:  node lib/deals-build.js
const fs = require('fs'), path = require('path');
const R = f => fs.readFileSync(path.join(__dirname, '..', f), 'utf8');
global.window = {}; (0, eval)(R('js/lang-km.js'));
const KM = Object.assign({}, require('./km.js'), global.window.PH_KM);
KM['Kep crab'] = KM['Kep crab'] || 'ក្តាមកែប';
const post = R('js/post.js'), ev = s => (0, eval)('(' + s + ')');
const CATS = ev(post.match(/var CATS=(\{[\s\S]*?\});\n/)[1]), CITIES = ev(post.match(/var CITIES=(\[[\s\S]*?\]);/)[1]).concat('Poipet', 'Bavet');
const start = R('start/index.html'), food = start.slice(start.indexOf(" food:{label:'Food categories'"));
const obj = k => ev(food.match(new RegExp('^\\s*' + k + ':(\\{.*\\}),?\\s*$', 'm'))[1]);
const DISH = obj('MODELS'), DRX = obj('MRX');
const slug = t => t.normalize('NFKD').replace(/[\u0300-\u036f]/g, '').toLowerCase().replace(/&/g, ' and ').replace(/['’]/g, '').replace(/[^a-z0-9]+/g, '-').replace(/^-+|-+$/g, '');
const km = t => { if (!KM[t]) miss.push(t); return KM[t] || t; }, miss = [];
// category word used beside a brand or an unclear sub-category ("Parts" → "Car parts")
const ONE = { Cars: 'Car', Motorbikes: 'Motorbike', Phones: 'Phone', Electronics: 'Electronics' };
const AFTER = { Parts: 1, 'Parts & repair': 1, Repair: 1, Finance: 1, Accessories: 1 };           // Khmer: word + category
const FIX = { Motorbikes: { Electric: 'Electric motorbikes' }, Fashion: { Women: "Women's fashion", Men: "Men's fashion", Kids: "Kids' fashion", Accessories: 'Fashion accessories' },
  Furniture: { Office: 'Office furniture', Outdoor: 'Outdoor furniture', Bathroom: 'Bathroom furniture', Household: 'Household items' }, Electronics: { Kitchen: 'Kitchen appliances', Gaming: 'Gaming gear' } };
const PLAIN = { Repair: 1, 'Parts & repair': 0, Finance: 1, 'Trade-in': 1, Tailoring: 1, Catering: 1 };   // a service: no "for sale"
const NORENT = { Parts: 1, Repair: 1, Finance: 1, 'Helmets & gear': 1, 'Plate numbers': 1 };
const out = { cities: CITIES.map(c => [slug(c), c, km(c)]), cats: {} }, cs = new Set(out.cities.map(c => c[0]));
for (const c of Object.keys(CATS)) {
  const items = [], seen = new Set(cs), k = km(c === 'More' ? 'Other' : c);
  const add = (s, o) => { if (!s || seen.has(s)) return; seen.add(s); items.push(Object.assign({ s }, o)); };
  for (const x of CATS[c].s) {
    if (/^(For sale|For rent|Other|Other Services)$/.test(x)) continue;
    let en = (FIX[c] || {})[x] || (AFTER[x] && ONE[c] ? ONE[c] + ' ' + x.toLowerCase() : x), kh = km(x);
    if (AFTER[x] && c !== 'Furniture') kh += k; else if ((FIX[c] || {})[x] && !['Kitchen', 'Gaming', 'Household'].includes(x)) kh = k + kh;
    if (c === 'Bus tickets') { en = 'Bus tickets ' + x.replace(/^To /, 'to '); kh = k + kh; }
    const o = { t: x, en, km: kh, sub: x }; if (PLAIN[x]) o.plain = 1; if (NORENT[x]) o.norent = 1; add(slug(x), o);
    if (c === 'Food') for (const d of DISH[x] || []) add(slug(d), { t: d, en: d, km: km(d), g: x, rx: DRX[d] ? DRX[d].source : '' });
  }
  for (const b of CATS[c].b || []) add(slug(b), { t: b, en: b + ' ' + c.toLowerCase(), km: (ONE[c] && c !== 'Electronics' ? k + ' ' : '') + b, brand: b });
  out.cats[slug(c)] = { c, km: k, items };
}
fs.writeFileSync(path.join(__dirname, 'deals-data.js'), '// Written by lib/deals-build.js – do not edit by hand.\nmodule.exports = ' + JSON.stringify(out) + ';\n');
console.log(Object.entries(out.cats).map(([k, v]) => k + ' ' + v.items.length).join(', '), '| no Khmer:', miss.join(', ') || 'none');
