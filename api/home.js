// PHSAR.ASIA → HOMEPAGE SWITCH (owner, 2026-12-21: "ha megvan az 50 …, akkor működjön az oldal alap linken").
// "/" is rewritten here (vercel.json); /start is redirected to "/" by middleware.js once launched. Until the first 50 live ads are posted (public.phsar_ad_count – the same number
// the homepage counter shows) visitors get the Coming Soon page (coming-soon/index.html); from the 50th ad on, "/"
// serves the real portal homepage (start/index.html), with no redirect – the address stays phsar.asia.
// The count is cached at the Vercel edge for 60 s. If Supabase is slow or down, the Coming Soon page is shown
// (cached only briefly), so the homepage never breaks.
const fs = require('fs');
const path = require('path');
const SB_URL = 'https://uuzevmbfcxtvjuguiygy.supabase.co';
const SB_KEY = 'sb_publishable__Q20CYCQEZ3YzjiEeqpxkQ_W4dW-i34';
const GOAL = 50;
// owner 2026-12-23: registration page OFF for now – the portal runs as if launched (only the real ads show). Set to false to bring the registration page back.
const OPEN = true;
// owner 2026-12-22: before launch, people go straight to the sign-in page (/account – sign in, $10 gift line, 0/50 counter);
// link-preview robots (Facebook, Messenger, Telegram, WhatsApp…) still get the campaign page for its title/image.
const BOT = /facebookexternalhit|facebot|meta-externalagent|twitterbot|telegrambot|whatsapp|linkedinbot|slackbot|discordbot|skypeuripreview|pinterest|googlebot|bingbot|applebot|vkshare|line-poker|viber|kakaotalk|embedly|quora link preview|redditbot|ia_archiver/i;

function file(rel) { return fs.readFileSync(path.join(process.cwd(), rel), 'utf8'); }

module.exports = async (req, res) => {
  let count = -1;
  const ac = new AbortController();
  const t = setTimeout(() => ac.abort(), 2500);
  try {
    const r = await fetch(SB_URL + '/rest/v1/rpc/phsar_ad_count', {
      method: 'POST', signal: ac.signal,
      headers: { apikey: SB_KEY, 'Content-Type': 'application/json' }, body: '{}'
    });
    if (r.ok) { const v = await r.json(); if (typeof v === 'number') count = v; }
  } catch (e) { /* fall back to Coming Soon */ }
  clearTimeout(t);
  const member = /(?:^|;\s*)ph_member=1/.test(req.headers.cookie || '');   // owner 2026-12-22: signed up + posted an ad → sees the portal
  const live = OPEN || count >= GOAL || member;
  if (!live && !BOT.test(req.headers['user-agent'] || '')) {
    const q = (req.url || '').indexOf('?');
    res.statusCode = 307;
    res.setHeader('Location', '/account' + (q >= 0 ? req.url.slice(q) : ''));   // Facebook/utm query kept
    res.setHeader('Cache-Control', 'no-store');
    return res.end();
  }
  let html;
  try { html = file(live ? 'start/index.html' : 'coming-soon/index.html'); }
  catch (e) { html = file('coming-soon/index.html'); }
  if (live) {   // 2026-12-23, SEO: the example cards never reach Google – js/live.js puts the real ones in
    html = html.replace(/\s*<a class="card" href="\/listing\/\?id=ph-10\d\d"[\s\S]*?<\/a>/g, '')
      .replace(/<section class="block">(?=\s*<div class="bh"><h2>Recommended for you)/, '<section class="block" style="display:none">');
  }
  res.statusCode = 200;
  res.setHeader('Content-Type', 'text/html; charset=utf-8');
  res.setHeader('X-Phsar-Home', live ? 'portal' : 'coming-soon');
  res.setHeader('Cache-Control', (!live || member || OPEN) ? 'no-store' : 'public, max-age=0, s-maxage=60, stale-while-revalidate=300');
  res.end(html);
};
