// PHSAR.ASIA → A LISTING'S OWN PAGE (owner, 2026-12-23: "a felugró ablak külön HTML tartalom legyen … a keresőből új lap").
// On the site a card still opens the popup (js/popup.js). The same listing also has a real page of its own, written on the
// server: /listing/<words>-<code>. Google, Facebook and Telegram read this one, and whoever comes from a search result or a
// shared link lands on it. Old /listing/?id=<code> links are sent on to the right address.
// Header, footer and bottom bar come from about/index.html, so they never differ from the other pages.
const fs = require('fs');
const path = require('path');
const { rpc, listingPath, SITE } = require('../lib/seo');

const KM = { Cars: 'រថយន្ត', Property: 'ផ្ទះ និងដី', Phones: 'ទូរស័ព្ទ', Electronics: 'អេឡិចត្រូនិច', Motorbikes: 'ម៉ូតូ', Jobs: 'ការងារ',
  Services: 'សេវាកម្ម', Fashion: 'សម្លៀកបំពាក់', Furniture: 'គ្រឿងសង្ហារិម', Food: 'អាហារ' };
const esc = t => String(t == null ? '' : t).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const catUrl = c => (KM[c] ? '/' + c.toLowerCase() : '/more');
function money(n, cur) { if (n == null || n === '') return 'Price on request'; n = Number(n);
  return cur === 'KHR' ? '៛' + n.toLocaleString('en-US') : '$' + n.toLocaleString('en-US', { maximumFractionDigits: 2 }); }
function unit(l) { const u = String(l.unit || '').trim(); return !u || l.price == null ? '' : u[0] === '/' ? u : '/' + u.replace(/^per\s+/i, ''); }
const web = u => /^https?:\/\//i.test(u || '');
const day = iso => new Date(iso).toLocaleDateString('en-GB', { day: 'numeric', month: 'short', year: 'numeric', timeZone: 'Asia/Phnom_Penh' });
// "Hotline:\n076…" → "Hotline: 076…" on one line; no empty lines (owner, 2026-12-25: hely megtakarítás)
const tidy = t => String(t || '').replace(/\r/g, '').replace(/:[ \t]*\n\s*/g, ': ').replace(/\n\s*\n+/g, '\n').trim();
function cut(t, n) { t = String(t || '').replace(/\s+/g, ' ').trim(); return t.length <= n ? t : t.slice(0, n - 1).replace(/\s+\S*$/, '') + '…'; }
// same rules as js/popup.js
function digits(p) { p = String(p || '').replace(/[^\d+]/g, ''); if (!p) return ''; if (p[0] === '+') return p.slice(1); return p[0] === '0' ? '855' + p.slice(1) : p; }
function tgName(t) { t = String(t || '').trim().replace(/^@/, '').replace(/^(https?:\/\/)?(t\.me|telegram\.me)\//i, ''); return /^[A-Za-z]\w{3,31}$/.test(t) ? t : ''; }
const CI = { tg: '<svg class="ic" viewBox="0 0 24 24" aria-hidden="true"><path fill="currentColor" d="M20.7 4.1 3.1 10.9c-1.2.5-1.2 1.2-.2 1.5l4.5 1.4 1.7 5.3c.2.6.1.8.7.8.5 0 .7-.2.9-.5l2.2-2.1 4.6 3.4c.8.5 1.4.2 1.6-.8l3-14.3c.3-1.2-.5-1.8-1.4-1.5z"/></svg>',
  wa: '<svg class="ic" viewBox="0 0 24 24" aria-hidden="true"><path fill="currentColor" d="M12 3.5c-4.7 0-8.5 3.4-8.5 7.7 0 2.2 1 4.2 2.7 5.6l-.7 3.7 3.8-2c.9.3 1.8.4 2.7.4 4.7 0 8.5-3.4 8.5-7.7S16.7 3.5 12 3.5z"/></svg>',
  call: '<svg class="ic" viewBox="0 0 24 24" aria-hidden="true"><path fill="currentColor" d="M5 4h4l2 5-2.5 1.5a11 11 0 0 0 5 5L15 13l5 2v4a2 2 0 0 1-2 2A16 16 0 0 1 3 6a2 2 0 0 1 2-2"/></svg>' };
function contact(s) {
  const t = tgName(s.tg), d = digits(s.phone); let h = '', n = 0;
  if (!t && !d) return `<div class="pop-cbtn n1"><a class="tg" href="https://t.me/websupportasia" target="_blank" rel="noopener nofollow">${CI.tg}Telegram</a></div>`;
  if (t) { h += `<a class="tg" href="https://t.me/${esc(t)}" target="_blank" rel="noopener nofollow">${CI.tg}Telegram</a>`; n++; }
  if (d) { h += `<a class="wa" href="https://wa.me/${d}" target="_blank" rel="noopener nofollow">${CI.wa}WhatsApp</a>`; n++;
    if (d !== '855963068590') { h += `<a class="call" href="tel:+${d}">${CI.call}Call</a>`; n++; } }   /* owner, 2026-12-23: nobody calls him – his own number gets WhatsApp instead of Call */
  return `<div class="pop-cbtn n${n}">${h}</div>`;
}
// the same contacts as 3 round icons with "Contact seller" above them, beside the place (owner, 2026-12-25)
function contactIcons(s) {
  const t = tgName(s.tg), d = digits(s.phone); let h = '';
  if (!t && !d) h = `<a class="tg" href="https://t.me/websupportasia" target="_blank" rel="noopener nofollow" aria-label="Telegram" title="Telegram">${CI.tg}</a>`;
  if (t) h += `<a class="tg" href="https://t.me/${esc(t)}" target="_blank" rel="noopener nofollow" aria-label="Telegram" title="Telegram">${CI.tg}</a>`;
  if (d) { h += `<a class="wa" href="https://wa.me/${d}" target="_blank" rel="noopener nofollow" aria-label="WhatsApp" title="WhatsApp">${CI.wa}</a>`;
    if (d !== '855963068590') h += `<a class="call" href="tel:+${d}" aria-label="Call" title="Call">${CI.call}</a>`; }
  return `<div class="lsc-cico"><small>Contact seller</small><div>${h}</div></div>`;
}
const I = {
  share: '<svg viewBox="0 0 24 24"><circle cx="18" cy="5.5" r="2.5"/><circle cx="6" cy="12" r="2.5"/><circle cx="18" cy="18.5" r="2.5"/><path d="M8.2 10.8l7.6-4.1M8.2 13.2l7.6 4.1"/></svg>',
  tg: '<svg viewBox="0 0 24 24"><path d="M21 3.5L2.8 10.6l6.4 2.3L19 6.4l-7.6 8 .2 5.8 3.3-3.6 4 3z" stroke-linejoin="round"/></svg>',
  fb: '<svg viewBox="0 0 24 24" class="fill"><path d="M13.5 21v-7.6H16l.4-3h-2.9V8.6c0-.9.3-1.5 1.5-1.5h1.6V4.4c-.3 0-1.2-.1-2.3-.1-2.3 0-3.8 1.4-3.8 3.9v2.2H8v3h2.5V21z"/></svg>',
  wa: '<svg viewBox="0 0 24 24" class="fill"><path d="M12 3.5c-4.7 0-8.5 3.4-8.5 7.7 0 2.2 1 4.2 2.7 5.6l-.7 3.7 3.8-2c.9.3 1.8.4 2.7.4 4.7 0 8.5-3.4 8.5-7.7S16.7 3.5 12 3.5z"/></svg>',
  copy: '<svg viewBox="0 0 24 24"><rect x="8.5" y="8.5" width="11" height="11" rx="2"/><path d="M15.5 8.5V6a1.5 1.5 0 0 0-1.5-1.5H6A1.5 1.5 0 0 0 4.5 6v8A1.5 1.5 0 0 0 6 15.5h2.5"/></svg>',
  heart: '<svg viewBox="0 0 24 24"><path d="M12 20s-7-4.4-7-10a4 4 0 0 1 7-2.6A4 4 0 0 1 19 10c0 5.6-7 10-7 10z" stroke-linejoin="round"/></svg>',
  flag: '<svg viewBox="0 0 24 24"><path d="M5.5 21V4M5.5 4.5h11l-2.2 4 2.2 4h-11" stroke-linejoin="round"/></svg>',
  eye: '<svg viewBox="0 0 24 24"><path d="M2.5 12S6 5.5 12 5.5 21.5 12 21.5 12 18 18.5 12 18.5 2.5 12 2.5 12z" stroke-linejoin="round"/><circle cx="12" cy="12" r="2.8"/></svg>',
  badge: '<svg viewBox="0 0 24 24" width="15" height="15" aria-hidden="true"><path fill="currentColor" d="M12 2.5l2.4 1.8 3-.2.9 2.9 2.4 1.8-.9 2.9.9 2.9-2.4 1.8-.9 2.9-3-.2L12 21.5l-2.4-1.8-3 .2-.9-2.9-2.4-1.8.9-2.9-.9-2.9 2.4-1.8.9-2.9 3 .2z"/><path d="M8.5 12.2l2.4 2.4 4.6-4.8" fill="none" stroke="#fff" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/></svg>' };
const CHEV = d => `<svg viewBox="0 0 24 24" aria-hidden="true"><path d="${d}" stroke="currentColor" stroke-width="2.2" fill="none" stroke-linecap="round" stroke-linejoin="round"/></svg>`;
const PIN = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 21s-6.5-6-6.5-11a6.5 6.5 0 0 1 13 0c0 5-6.5 11-6.5 11z"/><circle cx="12" cy="10" r="2.3"/></svg>';
const box = p => `<div><small>${esc(p[0])}</small><b>${esc(p[1])}</b></div>`;

/* the advertiser's own Facebook page as a small icon (owner, 2026-12-26) – opened listing and shop page, not on the cards */
function soc(s){var h=[['fb','Facebook','<path fill="#1877f2" d="M12 2a10 10 0 0 0-1.6 19.9v-7H7.9V12h2.5V9.8c0-2.5 1.5-3.9 3.8-3.9 1.1 0 2.2.2 2.2.2v2.5h-1.2c-1.3 0-1.6.8-1.6 1.6V12h2.8l-.5 2.9h-2.3v7A10 10 0 0 0 12 2z"/>',/^https:\/\/(www\.facebook\.com|m\.me)\//],
  ['ig','Instagram','<path fill="none" stroke="#d62976" stroke-width="2" d="M7.5 3h9A4.5 4.5 0 0 1 21 7.5v9a4.5 4.5 0 0 1-4.5 4.5h-9A4.5 4.5 0 0 1 3 16.5v-9A4.5 4.5 0 0 1 7.5 3zM12 8a4 4 0 1 0 0 8 4 4 0 0 0 0-8z"/><circle cx="17" cy="7" r="1.3" fill="#d62976"/>',/^https:\/\/www\.instagram\.com\/[\w.]+$/],
  ['tt','TikTok','<path fill="#111" d="M16.6 5.8a4.3 4.3 0 0 1-1-2.8h-3.1v12.4a2.6 2.6 0 1 1-1.8-2.5V9.8a5.7 5.7 0 1 0 4.9 5.6V9a7.3 7.3 0 0 0 4.3 1.4V7.3a4.3 4.3 0 0 1-3.3-1.5z"/>',/^https:\/\/((www\.tiktok\.com\/@[\w.]+)|(v[tm]\.tiktok\.com\/\w+))$/]].map(function(n){var u=String(s&&s[n[0]]||'');
  return n[3].test(u)?'<a href="'+esc(u)+'" target="_blank" rel="noopener nofollow ugc" aria-label="'+n[1]+'" title="'+n[1]+'"><svg viewBox="0 0 24 24" aria-hidden="true">'+n[2]+'</svg><span data-notr>'+n[1]+'</span></a>':'';}).join('');
  return h?'<span class="ph-soc">'+h+'</span>':'';}

function mini(m) {
  const ph = (m.photos || []).filter(web)[0];
  return `<a class="pop-mini" href="${esc(listingPath(m))}"><span class="im">${ph ? `<img src="${esc(ph)}" alt="${esc(m.title)}" loading="lazy">` : ''}<em>${esc(money(m.price, m.currency))}<small>${esc(unit(m))}</small></em></span><b>${esc(m.title)}</b><small>${esc([m.cat, m.area || m.city].filter(Boolean).join(' · '))}</small></a>`;
}

function body(d) {
  const l = d.listing, s = l.seller, sold = l.status === 'sold', ph = (l.photos || []).filter(web), n = ph.length;
  const specs = (Array.isArray(l.specs) ? l.specs : []).filter(p => Array.isArray(p) && p[1]), f = specs.slice(0, 3), rest = specs.slice(3);
  const cond = ((specs.find(p => p[0] === 'Condition') || [])[1]) || '', other = specs.filter(p => p[0] !== 'Condition');
  const place = l.area || l.city || 'Cambodia';
  const old = l.old_price != null && l.price != null && Number(l.old_price) > Number(l.price) ? `<s class="pop-old">${esc(money(l.old_price, l.currency))}</s> ` : '';
  return `<main id="app"><div class="wrap">
  <section class="hero ph-hero pt-hero ph-catsel ls-top">
    <nav class="ph-cclose ph-ccb" aria-label="Breadcrumb"><span class="cc-bc"><a href="/">Home</a><i>/</i><a href="${catUrl(l.cat)}">${esc(l.cat)}</a><i>/</i><b data-notr>${esc(l.title)}</b></span><a class="ls-back" href="${catUrl(l.cat)}" aria-label="Back to ${esc(l.cat)}"><svg class="cc-ar" viewBox="0 0 24 24" aria-hidden="true"><path d="M15 5l-7 7 7 7"/></svg></a></nav>
  </section>
  <article class="ls lsc" id="ls" data-id="${esc(l.id)}">
   <div class="lsc-top">
      <div class="lsc-tools lsc-tm" role="group" aria-label="Share" data-nosnippet>
        <button type="button" data-a="share" aria-label="Share" title="Share">${I.share}</button><button type="button" data-a="stg" aria-label="Share on Telegram" title="Telegram">${I.tg}</button><button type="button" data-a="sfb" aria-label="Share on Facebook" title="Facebook">${I.fb}</button><button type="button" data-a="swa" aria-label="Share on WhatsApp" title="WhatsApp">${I.wa}</button><button type="button" data-a="copy" aria-label="Copy link" title="Copy link">${I.copy}</button><button type="button" data-a="save" aria-pressed="false" aria-label="Save listing" title="Save">${I.heart}</button><a href="/support?topic=report&amp;listing=${encodeURIComponent(SITE + listingPath(l))}" rel="nofollow" aria-label="Report listing" title="Report">${I.flag}</a>
        <span class="lsc-stats" aria-label="Listing stats"><span title="Views">${I.eye}<b>${Number(l.views || 0)}</b></span><span title="Saved">${I.heart}<b>${Number(d.saves || 0)}</b></span></span>
      </div>
    <div class="ls-gal lsc-gal">
      ${n ? `<div class="lsc-blur" id="lsBlur" style="background-image:url('${esc(ph[0])}')"></div>` : ''}
      <div class="ls-ph">${n ? `<img id="lsImg" src="${esc(ph[0])}" alt="${esc(l.title)} – ${esc(place)}" fetchpriority="high">` : ''}</div>
      <span class="pop-date">${esc(day(l.created_at))}</span>
      <span class="lsc-pbadge${l.price == null ? ' por' : ''}">${old}<b>${esc(money(l.price, l.currency))}</b>${unit(l) ? `<small>${esc(unit(l))}</small>` : ''}</span>
      ${n > 1 ? `<button type="button" class="pop-nav pop-prev" data-ls="-1" aria-label="Previous photo">${CHEV('M15 5l-7 7 7 7')}</button><button type="button" class="pop-nav pop-next" data-ls="1" aria-label="Next photo">${CHEV('M9 5l7 7-7 7')}</button>
      <div class="pop-dots ls-th">${ph.map((u, i) => `<a href="${esc(u)}" data-i="${i}" data-alt="${esc(l.title)} – photo ${i + 1}" aria-label="Photo ${i + 1}"${i ? '' : ' aria-current="true"'}></a>`).join('')}</div>` : ''}
    </div>
    <div class="lsc-side">
      <div class="lsc-tools lsc-td" role="group" aria-label="Share">
        <button type="button" data-a="share" aria-label="Share" title="Share">${I.share}</button><button type="button" data-a="stg" aria-label="Share on Telegram" title="Telegram">${I.tg}</button><button type="button" data-a="sfb" aria-label="Share on Facebook" title="Facebook">${I.fb}</button><button type="button" data-a="swa" aria-label="Share on WhatsApp" title="WhatsApp">${I.wa}</button><button type="button" data-a="copy" aria-label="Copy link" title="Copy link">${I.copy}</button><button type="button" data-a="save" aria-pressed="false" aria-label="Save listing" title="Save">${I.heart}</button><a href="/support?topic=report&amp;listing=${encodeURIComponent(SITE + listingPath(l))}" rel="nofollow" aria-label="Report listing" title="Report">${I.flag}</a>
        <span class="lsc-stats" aria-label="Listing stats"><span title="Views">${I.eye}<b>${Number(l.views || 0)}</b></span><span title="Saved">${I.heart}<b>${Number(d.saves || 0)}</b></span></span>
      </div>
      <div class="pop-tags">${sold ? '<span class="top">Sold</span>' : l.top ? '<span class="top">TOP</span>' : ''}<span>${esc(l.cat)}</span>${l.subcat ? `<span>${esc(l.subcat)}</span>` : ''}${s.verified ? '<span class="v">Verified seller</span>' : ''}${specs.map(p => `<span class="cond">${esc(p[0])}: <b>${esc(p[1])}</b></span>`).join('')}</div>
      <div class="lsc-trow"><h1 class="pop-title lsc-title" data-notr>${esc(l.title)}</h1><small class="lsc-posted">Posted ${esc(day(l.created_at))}</small></div>
      <div class="lsc-lrow"><p class="pop-loc">${PIN}<b>${esc(place)}</b></p>${sold ? '' : contactIcons(s)}</div>
      ${l.desc ? `<section class="lsc-sec lsc-desc"><h2 class="pop-h">Description</h2><p class="pop-desc lsc-dtxt" data-notr>${esc(tidy(l.desc))}</p></section>` : ''}
      <section class="lsc-sec lsc-selr" data-nosnippet id="lsSel"><h2 class="pop-h">Seller</h2>
      <div class="pop-sel"><div class="pop-av${web(s.logo) ? ' img' : ''}">${web(s.logo) ? `<img src="${esc(s.logo)}" alt="">` : esc(String(s.name || 'A').charAt(0))}</div><div><b data-notr>${esc(s.name)}</b>${s.verified ? `<span class="vb">${I.badge}Verified</span>` : ''}${soc(s)}<small><span>${esc(s.type)}</span> <span>· Member since</span> ${esc(d.since)}</small></div></div>
      <div class="pop-stat"><div><b>${Number(d.sold || 0).toLocaleString('en-US')}</b><small>${Number(d.sold || 0) === 1 ? 'item sold' : 'items sold'}</small></div><div><b>${Number(d.active || 0)}</b><small>active listings</small></div><button type="button" data-a="rev"><b class="lsRavg">–</b><small class="lsRn">no reviews yet</small></button></div></section>
      <section class="lsc-sec lsc-rev" data-nosnippet><h2 class="pop-h" id="lsRev">Reviews</h2><div class="pop-rlive" data-seller="${esc(s.id || '')}"><p class="pop-norev">Loading reviews…</p></div></section>
    </div>
   </div>
   <div class="lsc-foot">
      <section class="lsc-sec lsc-safe"><div class="pop-safe" data-nosnippet><b>Stay safe</b><span>Meet in a public place, check the item and any papers, and never pay before you have seen it.</span></div><small class="pop-id">Listing no. ${esc(l.id.toUpperCase())}</small></section>
   </div>
   <p class="pop-toast" role="status" aria-live="polite"></p>
  </article>
  <div class="pop-rep pop-wrv lsc-wrv" hidden><div class="pop-repbox" role="dialog" aria-modal="true" aria-labelledby="lsWrT"><h3 id="lsWrT">Rate this seller</h3><div class="pop-wstars" role="group" aria-label="Rating">${[1, 2, 3, 4, 5].map(v => `<button type="button" data-v="${v}" aria-label="${v} star${v > 1 ? 's' : ''}">★</button>`).join('')}</div><textarea maxlength="1000" rows="4" placeholder="How was it? (optional)"></textarea><div class="pop-repbtn"><button type="button" data-w="x">Cancel</button><button type="button" class="send" data-w="send">Send review</button></div></div></div>
  ${d.more && d.more.length ? `<section class="block ls-more"><div class="bh"><h2>More offers</h2><a class="more" href="/">See all →</a></div><div class="pop-more">${d.more.map(mini).join('')}</div></section>` : ''}
</div></main>`;
}

function jsonld(d, url) {
  const l = d.listing, s = l.seller, ph = (l.photos || []).filter(web), out = [{
    '@type': 'BreadcrumbList', itemListElement: [['PHSAR.ASIA', SITE + '/'], [l.cat, SITE + catUrl(l.cat)], [l.title, url]]
      .map((b, i) => ({ '@type': 'ListItem', position: i + 1, name: b[0], item: b[1] })) }];
  // job ads need fields we do not collect (JobPosting), so they only get the breadcrumb
  if (l.cat !== 'Jobs' && l.price != null) {
    const cond = String(((l.specs || []).find(p => p && p[0] === 'Condition') || [])[1] || '').toLowerCase();
    const u = unit(l).slice(1), offer = { '@type': 'Offer', url, price: String(l.price), priceCurrency: l.currency || 'USD',
      availability: 'https://schema.org/' + (l.status === 'sold' ? 'SoldOut' : 'InStock'),
      seller: { '@type': s.type === 'Owner' ? 'Person' : 'Organization', name: s.name } };
    if (cond) offer.itemCondition = 'https://schema.org/' + (cond === 'new' ? 'NewCondition' : 'UsedCondition');
    if (u) offer.priceSpecification = { '@type': 'UnitPriceSpecification', price: String(l.price), priceCurrency: l.currency || 'USD', unitText: u };
    const it = { '@type': l.cat === 'Services' ? 'Service' : 'Product', name: l.title, url, description: cut(l.desc || l.title, 500), offers: offer };
    if (ph.length) it.image = ph;
    if (l.brand && it['@type'] === 'Product') it.brand = { '@type': 'Brand', name: l.brand };
    out.push(it);
  }
  return JSON.stringify({ '@context': 'https://schema.org', '@graph': out }).replace(/</g, '\\u003c');
}

function page(o) {
  const cwd = process.cwd();
  let h = fs.readFileSync(path.join(cwd, 'about/index.html'), 'utf8');
  const put = (re, v) => { h = h.replace(re, () => v); };
  put(/<title>[\s\S]*?<\/title>/, `<title>${esc(o.title)}</title>`);
  put(/<meta name="description"[^>]*>/, `<meta name="description" content="${esc(o.desc)}">`);
  h = h.replace(/<meta (?:property="og:|name="twitter:)[^>]*>\n?/g, '');   // the listing has its own preview tags (o.head)
  put(/<link rel="canonical"[^>]*>\n?/, '');
  put(/<meta name="robots"[^>]*>\n?/, '');
  put('</head>', (o.head || '') + '<link rel="stylesheet" href="/css/listing.css?v=18">\n</head>');
  put(/<main id="app">[\s\S]*<\/main>/, o.main);
  put(' aria-current="page"', '');
  // the popup and the example listings are not needed here; the saved list and sign-in are
  // owner, 2026-12-25: "csináld meg fullra olyanra a hírdetési oldalakat mint a kártya" – the page shows the very same
  // listing popup (js/popup.js), only not floating: it sits in the page, and under it come the offer cards. The server-written
  // HTML stays as the readable fallback (and for Google) until the popup has opened.
  put(/<script src="\/js\/listings\.js[^>]*><\/script>\n?/, o.live ? `<script>window.PH_LIVE=${o.live};</script>\n<script src="/js/live.js?v=18"></script>\n` : '');
  if (!o.live) put(/<script src="\/js\/popup\.js[^>]*><\/script>\n?/, '');
  else h = h.replace(/(<script src="\/js\/popup\.js[^>]*><\/script>)/, m => m + '\n<script src="/js/lspage.js?v=4"></script>');
  if (!o.live) put(/<script src="\/vendor\/leaflet\/leaflet\.js[^>]*><\/script>\n?/, '');   // the Map button needs it (owner, 2026-12-25)
  put('<script src="/js/track.js', '<script src="/js/auth.js?v=2"></script>\n' + (o.live ? '' : '<script src="/js/listing.js?v=5"></script>\n') + '<script src="/js/saves.js?v=2"></script>\n<script src="/js/track.js');
  return h;
}

function send(res, code, html, cache) {
  res.statusCode = code;
  res.setHeader('Content-Type', 'text/html; charset=utf-8');
  res.setHeader('Cache-Control', cache);
  res.end(html);
}
function gone(res, code) {
  const t = code === 404 ? 'This listing is no longer available' : 'Please try again in a moment';
  if (code === 503) res.setHeader('Retry-After', '120');
  send(res, code, page({ title: t + ' | PHSAR.ASIA', desc: t, head: '<meta name="robots" content="noindex">\n',
    main: `<main id="app"><div class="wrap"><section class="hero ph-hero pt-hero ph-catsel"><a class="ph-cclose" href="/" aria-label="Close – back to main page"><span>Close – Back to main page</span></a><h1 class="pg-h1">${t}</h1><div class="pt-hb"><a class="btn red" href="/">See all listings →</a></div></section></div></main>` }),
    code === 404 ? 'public, max-age=0, s-maxage=60' : 'no-store');
}

module.exports = async (req, res) => {
  let raw = req.url || ''; try { raw = decodeURIComponent(raw); } catch (e) { /* keep as is */ }
  const m = raw.match(/ph-[0-9a-f]{8}(?![0-9a-z-])/i);
  if (!m) return gone(res, 404);
  let d;
  try { d = await rpc('phsar_listing_page', { p_code: m[0].toLowerCase() }); } catch (e) { return gone(res, 503); }
  if (!d || !d.listing) return gone(res, 404);
  const l = d.listing, p = listingPath(l), url = SITE + p, sold = l.status === 'sold';
  // any other address of this listing (old ?id= link, changed title) → the one right address; utm/fbclid are kept
  if (!raw.includes(p.slice('/listing/'.length))) {
    const q = new URL(req.url, SITE).searchParams; ['id', 'slug'].forEach(k => q.delete(k)); const s = q.toString();
    res.statusCode = 301; res.setHeader('Location', p + (s ? '?' + s : '')); res.setHeader('Cache-Control', 'public, max-age=0, must-revalidate'); return res.end();
  }
  const price = money(l.price, l.currency) + unit(l), place = [l.area, l.city].filter(Boolean).join(', ') || 'Cambodia';
  const title = cut(l.title, 70) + (l.price != null && !l.title.includes(money(l.price, l.currency)) ? ' – ' + price : '') + ` | ${l.city || 'Cambodia'} | PHSAR.ASIA`;
  const facts = [l.subcat].concat((l.specs || []).filter(Array.isArray).map(x => x[1])).filter(Boolean).slice(0, 4).join(' · ');
  const desc = l.desc ? cut(l.desc, 155) : cut(`${l.title} – ${price}, ${place}. ${facts ? facts + '. ' : ''}${KM[l.cat] ? KM[l.cat] + ' ' : ''}PHSAR.ASIA – contact the seller directly.`, 160);
  const img = (l.photos || []).filter(web)[0];
  const head = (sold ? '<meta name="robots" content="noindex">\n' : '<meta name="robots" content="index,follow,max-image-preview:large">\n') +
    `<link rel="canonical" href="${esc(url)}">\n<meta property="og:type" content="product">\n<meta property="og:site_name" content="PHSAR.ASIA">\n<meta property="og:url" content="${esc(url)}">\n` +
    `<meta property="og:title" content="${esc(l.title + ' – ' + price)}">\n<meta property="og:description" content="${esc(desc)}">\n` +
    (img ? `<meta property="og:image" content="${esc(img)}">\n<meta name="twitter:card" content="summary_large_image">\n` : '<meta property="og:image" content="https://phsar.asia/img/og-basket.jpg">\n') +
    `<script type="application/ld+json">${jsonld(d, url)}</script>\n`;
  const live = JSON.stringify({ listings: [l].concat((d.more || []).filter(m => m && m.id && m.status !== 'sold')),
    sellers: [Object.assign({}, l.seller, { since: d.since, sold: d.sold || 0, listings: d.active || 1 })] }).replace(/</g, '\\u003c');
  send(res, 200, page({ title, desc, head, main: body(d), live: sold ? '' : live }), 'public, max-age=0, s-maxage=60, stale-while-revalidate=300');
};
