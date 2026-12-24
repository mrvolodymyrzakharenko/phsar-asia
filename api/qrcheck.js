// PHSAR.ASIA – BANK QR CODES ARE NOT ADS (owner, 2026-12-24). Second check, on the server: it also covers ads posted with the
// Telegram bot and anyone who gets round the check in the browser (js/qrguard.js).
// The database (phsar.qr_check_start) calls this for every ad that goes live, with a one-time token. The photos come from the
// database, never from the request. Result → phsar_qr_done: a bank QR hides the ad, otherwise it goes on to the Telegram channel.
const sharp = require('sharp');
const jsQR = require('../vendor/jsqr/jsqr.min.js');
const isPay = require('../vendor/jsqr/paycode.js');
const { rpc } = require('../lib/seo');

async function photoHasPay(url) {
  const r = await fetch(url, { signal: AbortSignal.timeout(10000) });
  if (!r.ok) throw new Error('photo ' + r.status);
  const src = Buffer.from(await r.arrayBuffer());
  const { data, info } = await sharp(src, { limitInputPixels: 60e6 }).rotate().flatten({ background: '#fff' })
    .resize({ width: 1600, height: 1600, fit: 'inside', withoutEnlargement: true }).png({ compressionLevel: 1 }).toBuffer({ resolveWithObject: true });
  const W = info.width, H = info.height;
  const tries = [1000, 700, 1600, 450, 300].map(s => [0, 0, W, H, s]);
  // parts of the photo: finds a code when the picture holds two of them
  for (const [x, y, w, h] of [[0, 0, 1, .6], [0, .4, 1, .6], [0, 0, .6, 1], [.4, 0, .6, 1]])
    tries.push([Math.floor(x * W), Math.floor(y * H), Math.max(1, Math.floor(w * W)), Math.max(1, Math.floor(h * H)), 900]);
  const t0 = Date.now();
  for (const [left, top, width, height, s] of tries) {
    if (Date.now() - t0 > 6000) break;
    const o = await sharp(data).extract({ left, top, width, height }).resize({ width: s, height: s, fit: 'inside' })
      .ensureAlpha().raw().toBuffer({ resolveWithObject: true });
    const q = jsQR(new Uint8ClampedArray(o.data), o.info.width, o.info.height);
    if (q && isPay(q.data)) return true;
  }
  return false;
}

module.exports = async (req, res) => {
  res.setHeader('Cache-Control', 'no-store');
  if (req.method !== 'POST') return res.status(405).json({ ok: false });
  const token = String((req.body && req.body.token) || '');
  if (!/^[0-9a-f-]{36}$/.test(token)) return res.status(400).json({ ok: false });
  try {
    const job = await rpc('phsar_qr_job', { p_token: token });
    if (!job) return res.status(404).json({ ok: false });
    let bad = false, failed = 0;
    for (const u of job.photos || []) {
      try { if (await photoHasPay(u)) { bad = true; break; } } catch (e) { failed++; console.error('qrcheck', e.message); }
    }
    await rpc('phsar_qr_done', { p_token: token, p_bad: bad });
    return res.status(200).json({ ok: true, bad, failed });
  } catch (e) { console.error('qrcheck', e.message); return res.status(500).json({ ok: false }); }
};
module.exports.photoHasPay = photoHasPay;
