// PHSAR.ASIA → TELEGRAM BOT LINKS (owner, 2026-12-21: "be kell kötni minden ami a telegrammal megy").
// Every Telegram button on the site points to /tg?start=<what> (post, my, alerts, login_<code>, link_<code>, pa_<listing>).
// Here we look up the bot's username (set once on /admin → Overview → Telegram bot) and send the visitor to t.me/<bot>?start=…
// Until a bot is connected the links open the channel, so nothing on the site is ever a dead end.
const SB_URL = 'https://uuzevmbfcxtvjuguiygy.supabase.co';
const SB_KEY = 'sb_publishable__Q20CYCQEZ3YzjiEeqpxkQ_W4dW-i34';
let cache = { at: 0, bot: null };

module.exports = async (req, res) => {
  const q = new URL(req.url, 'https://phsar.asia').searchParams;
  const start = String(q.get('start') || '').replace(/[^A-Za-z0-9_-]/g, '').slice(0, 64);
  let bot = cache.bot;
  if (!bot || Date.now() - cache.at > 60000) {
    try {
      const r = await fetch(SB_URL + '/rest/v1/rpc/phsar_tg_info', { method: 'POST', headers: { apikey: SB_KEY, 'Content-Type': 'application/json' }, body: '{}' });
      const d = await r.json();
      bot = d && d.bot ? d.bot : null;
      cache = { at: Date.now(), bot };
    } catch (e) { /* keep the old one */ }
  }
  const to = bot ? 'https://t.me/' + bot + (start ? '?start=' + start : '') : 'https://t.me/phsar_asia';
  res.statusCode = 302;
  res.setHeader('Location', to);
  res.setHeader('Cache-Control', 'no-store');
  res.end();
};
