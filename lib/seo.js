// PHSAR.ASIA – shared by api/listing.js and api/sitemap.js: database call + the address of a listing's own page.
const SB_URL = 'https://uuzevmbfcxtvjuguiygy.supabase.co';
const SB_KEY = 'sb_publishable__Q20CYCQEZ3YzjiEeqpxkQ_W4dW-i34';
const SITE = 'https://phsar.asia';

async function rpc(name, body) {
  const r = await fetch(SB_URL + '/rest/v1/rpc/' + name, {
    method: 'POST', signal: AbortSignal.timeout(6000),
    headers: { apikey: SB_KEY, 'Content-Type': 'application/json' }, body: JSON.stringify(body || {})
  });
  if (!r.ok) throw new Error(name + ' ' + r.status);
  return r.json();
}
const ascii = t => String(t || '').normalize('NFKD').replace(/[\u0300-\u036f]/g, '').toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-+|-+$/g, '');
// /listing/toyota-alphard-vip-phnom-penh-ph-242e0eaa – the code at the end finds the listing, the words are for people and
// Google. A Khmer title has no Latin letters to use, so its address is made of the category instead.
function listingPath(l) {
  const khmer = /[\u1780-\u17ff]/.test(l.title || '');
  let s = khmer ? ascii([l.cat, l.subcat].filter(Boolean).join(' ')) : ascii(l.title);
  if (s.length > 60) s = s.slice(0, 60).replace(/-[^-]*$/, '');
  const c = ascii(l.city);
  if (c && !s.includes(c)) s += '-' + c;
  return '/listing/' + (s ? s.replace(/^-+/, '') + '-' : '') + l.id;
}
module.exports = { rpc, listingPath, SITE };
