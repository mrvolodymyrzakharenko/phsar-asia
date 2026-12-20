// PHSAR.ASIA VISITOR STATISTICS (owner, 2026-12-20: "visitor mérő kell", like yourhome.asia's admin): js/track.js sends one beacon
// per page shown (only after a real touch/scroll/key or 8 s visible, never from the admin's own browser – localStorage phNoCount).
// Here we add country/city from Vercel's headers and the browser/OS from the user agent, mark bots, and store ONE row in
// phsar.pageviews through public.phsar_track (publishable key). NO cookie, NO IP address is stored.
const SB_URL = 'https://osocxhmniltiekgavslq.supabase.co';
const SB_KEY = 'sb_publishable_hbf8GHO4SuFMTD0agChDbg_U9ObE3hz';
const BOT = /bot|crawl|spider|slurp|preview|headless|lighthouse|pingdom|monitor|curl|wget|python|axios|node-fetch|go-http|facebookexternalhit|whatsapp|telegrambot|vercel/i;
// FACEBOOK'S AD CHECKER (owner, 2026-11-27: "a robotot… ne tüntesd fel" – but "hiába szerverparkos városok, lehet onnan rendes
// vizitor is"): the town is NEVER a reason. A visit is marked as a bot only by its behaviour: the UA test above, the webdriver flag,
// or – outside Cambodia – a system / screen that cannot belong together (an Android/iPhone "desktop", a Windows "tablet").
const mismatch = (os, device) => ((os === 'Android' || os === 'iOS') && device === 'desktop') || (os === 'Windows' && (device === 'tablet' || device === 'mobile')) || os === 'Other';
const cut = (s, n) => (s == null ? null : String(s).slice(0, n) || null);

function browserOf(ua) {
  if (/FBAN|FBAV|FB_IAB/i.test(ua)) return 'Facebook app';
  if (/Instagram/i.test(ua)) return 'Instagram app';
  if (/Telegram/i.test(ua)) return 'Telegram app';
  if (/Line\//i.test(ua)) return 'LINE app';
  if (/Edg\//i.test(ua)) return 'Edge';
  if (/OPR\/|Opera/i.test(ua)) return 'Opera';
  if (/SamsungBrowser/i.test(ua)) return 'Samsung';
  if (/UCBrowser/i.test(ua)) return 'UC Browser';
  if (/Firefox|FxiOS/i.test(ua)) return 'Firefox';
  if (/Chrome|CriOS/i.test(ua)) return 'Chrome';
  if (/Safari/i.test(ua)) return 'Safari';
  return 'Other';
}
function osOf(ua) {
  if (/iPhone|iPad|iPod/i.test(ua)) return 'iOS';
  if (/Android/i.test(ua)) return 'Android';
  if (/Windows/i.test(ua)) return 'Windows';
  if (/Mac OS X|Macintosh/i.test(ua)) return 'macOS';
  if (/Linux/i.test(ua)) return 'Linux';
  return 'Other';
}

module.exports = async (req, res) => {
  res.setHeader('Cache-Control', 'no-store');
  if (req.method !== 'POST') { res.statusCode = 405; return res.end(); }
  try {
    let b = req.body;
    if (!b || typeof b === 'string') { try { b = JSON.parse(b || '{}'); } catch { b = {}; } }
    if (!b.path && !req.body) {
      const chunks = []; for await (const c of req) chunks.push(c);
      try { b = JSON.parse(Buffer.concat(chunks).toString('utf8') || '{}'); } catch { b = {}; }
    }
    const ua = String(req.headers['user-agent'] || '');
    const h = k => { const v = req.headers[k]; try { return v ? decodeURIComponent(String(v)) : null; } catch { return String(v); } };
    const row = {
      path: cut(String(b.path || '/').split('#')[0], 300) || '/',
      visitor: cut(b.v, 64), ref: cut(b.ref, 120), utm: cut(b.utm, 120), lang: cut(b.lang, 8),
      device: cut(b.device, 16), browser: browserOf(ua), os: osOf(ua),
      country: cut(h('x-vercel-ip-country'), 4), city: cut(h('x-vercel-ip-city'), 60),
      is_bot: !ua || BOT.test(ua) || !!b.wd,
    };
    if (!row.is_bot && row.country !== 'KH' && mismatch(row.os, row.device)) row.is_bot = true;
    const r = await fetch(SB_URL + '/rest/v1/rpc/phsar_track', {
      method: 'POST', headers: { apikey: SB_KEY, 'Content-Type': 'application/json' },
      body: JSON.stringify({ p: row }),
    });
    res.statusCode = r.ok ? 204 : 202; res.end();
  } catch (e) { res.statusCode = 202; res.end(); }
};
