// PHSAR.ASIA → FACEBOOK PAGE (owner, 2026-12-24): every new listing goes to the PHSAR.ASIA page (facebook.com/phsarasia), once.
// The database (pg_cron phsar-facebook, every minute) calls this with a listing's one-time token, after the bank-QR check.
// Text and photos come from the database, never from the request. Vercel env: FACEBOOK_PAGE_ID, FACEBOOK_PAGE_TOKEN.
const sharp = require('sharp');
const { rpc, listingPath, SITE } = require('../lib/seo');
const KM = require('../lib/km');
const GRAPH = 'https://graph.facebook.com/v27.0/';
const MAX_PHOTOS = 4;

function money(n, cur) {
  if (n == null || n === '') return 'សួរអ្នកលក់ · Price on request';
  n = Number(n);
  return cur === 'KHR' ? '៛' + n.toLocaleString('en-US') : '$' + n.toLocaleString('en-US', { maximumFractionDigits: 2 });
}
function text(l) {
  const u = String(l.unit || '').trim(), unit = !u || l.price == null ? '' : u[0] === '/' ? u : '/' + u.replace(/^per\s+/i, '');
  const both = t => (KM[t] ? KM[t] + ' · ' + t : t);   // Khmer + English, like the Telegram channel
  const place = [l.area, l.city && both(l.city)].filter(Boolean).join(', ');
  const tags = [...new Set([l.cat, l.subcat].filter(Boolean).flatMap(t => [KM[t] && '#' + KM[t].replace(/\s+/g, ''), '#' + t.replace(/[^A-Za-z0-9]/g, '')]))]
    .filter(t => t && t.length > 1).join(' ');
  let d = String(l.desc || '').trim();
  if (d.length > 400) d = d.slice(0, 397).replace(/\s+\S*$/, '') + '…';
  return `🛒 ${l.title}` + (l.cat ? `\n📂 ប្រភេទ · Category: ${both(l.cat)}` : '') + `\n💰 តម្លៃ · Price: ${money(l.price, l.currency)}${unit}` +
    (place ? `\n📍 ទីតាំង · Location: ${place}` : '') + (d ? `\n\n${d}` : '') +
    `\n\n👉 មើលលម្អិត និងទាក់ទងអ្នកលក់៖\n👉 See details and contact the seller:\n${SITE}${listingPath(l)}` + (tags ? `\n\n${tags}` : '');
}
async function graph(path, form, token) {
  form.append('access_token', token);
  const r = await fetch(GRAPH + path, { method: 'POST', body: form, signal: AbortSignal.timeout(25000) });
  const d = await r.json();
  if (!r.ok || d.error) {
    const e = new Error('facebook ' + ((d.error && d.error.code) || r.status) + ': ' + String((d.error && d.error.message) || 'failed').slice(0, 200));
    e.refused = true;   // Facebook answered no, so nothing was published
    throw e;
  }
  return d;
}
// The page's own token. Works whether Vercel holds the page token or the owner's personal one (which cannot post by itself).
let own = { at: 0, t: null };   // kept 10 minutes, a refusal 30 seconds
async function pageToken(page, token) {
  if (Date.now() - own.at < (own.t ? 600000 : 30000)) { if (own.t) return own.t; throw new Error('facebook token: still refused'); }
  own = { at: Date.now(), t: null };
  const r = await fetch(GRAPH + page + '?fields=access_token', { headers: { Authorization: 'Bearer ' + token }, signal: AbortSignal.timeout(10000) });
  const d = await r.json();
  if (d.error) throw new Error('facebook token ' + d.error.code + ': ' + String(d.error.message).slice(0, 200));
  if (!d.access_token) throw new Error('facebook token: no page access');
  own.t = d.access_token;
  return own.t;
}
async function upload(url, page, token) {
  const r = await fetch(url, { signal: AbortSignal.timeout(10000) });
  if (!r.ok) throw new Error('photo ' + r.status);
  const jpg = await sharp(Buffer.from(await r.arrayBuffer()), { limitInputPixels: 60e6 }).rotate().flatten({ background: '#fff' })
    .resize({ width: 2048, height: 2048, fit: 'inside', withoutEnlargement: true }).jpeg({ quality: 88 }).toBuffer();
  const f = new FormData();
  f.append('published', 'false');
  f.append('source', new Blob([jpg], { type: 'image/jpeg' }), 'photo.jpg');
  return (await graph(page + '/photos', f, token)).id;
}

module.exports = async (req, res) => {
  res.setHeader('Cache-Control', 'no-store');
  if (req.method !== 'POST') return res.status(405).json({ ok: false });
  const token = String((req.body && req.body.token) || '');
  if (!/^[0-9a-f-]{36}$/.test(token)) return res.status(400).json({ ok: false });
  const page = String(process.env.FACEBOOK_PAGE_ID || '').trim(), key = String(process.env.FACEBOOK_PAGE_TOKEN || '').trim();
  if (!/^\d+$/.test(page) || !key) return res.status(503).json({ ok: false, error: 'not connected' });   // not claimed: it waits
  let tok, job;
  // a wrong key in Vercel is not the listing's fault: it waits, no try is used up
  try { tok = await pageToken(page, key); } catch (e) { console.error('fbpost', e.message); return res.status(503).json({ ok: false, error: 'page token' }); }
  try { job = await rpc('phsar_fb_job', { p_token: token }); } catch (e) { console.error('fbpost', e.message); return res.status(500).json({ ok: false }); }
  if (!job) return res.status(404).json({ ok: false });

  let id = null, error = null, retry = true;
  try {
    const up = await Promise.allSettled((job.photos || []).slice(0, MAX_PHOTOS).map(u => upload(u, page, tok)));
    const media = up.filter(x => x.status === 'fulfilled').map(x => x.value);
    const bad = up.find(x => x.status === 'rejected');
    if (bad && !media.length) throw bad.reason;
    const f = new FormData();
    f.append('message', text(job.listing));
    if (media.length) media.forEach((m, i) => f.append(`attached_media[${i}]`, JSON.stringify({ media_fbid: m })));
    else f.append('link', SITE + listingPath(job.listing));
    // no clear answer from Facebook = it may be out already: better no second try than the same ad twice
    try { id = (await graph(page + '/feed', f, tok)).id; } catch (e) { retry = !!e.refused; throw e; }
  } catch (e) { error = e.message; console.error('fbpost', error); }

  for (let i = 0; i < 3; i++) {
    try { await rpc('phsar_fb_done', { p_token: token, p_post: id, p_error: error, p_retry: retry }); break; }
    catch (e) { console.error('fbpost done', e.message); }
  }
  return res.status(200).json({ ok: !!id });
};
module.exports.text = text;
