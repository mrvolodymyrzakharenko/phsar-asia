// PHSAR.ASIA TELEGRAM BOT (owner, 2026-12-21: "be kell kötni minden ami a telegrammal megy"; 2026-11: no AI in the bot, top-tier bot).
// Supabase edge function "phsar-telegram" (shared project, phsar prefix). verify_jwt = false – every entry checks its own secret.
//   POST (Telegram webhook, header X-Telegram-Bot-Api-Secret-Token) → the bot
//   POST ?a=tick   (header x-phsar-cron, from the DB trigger / pg_cron) → channel posts, follower messages, price drops
//   POST ?a=login  {code} → after the person pressed "Confirm" in the bot: one-time token for Supabase Auth (verify type=magiclink)
//   POST ?a=admin_status|admin_setup|admin_test {k, token?, channel?} → /admin Overview → Telegram bot (admin key checked in the DB)
import postgres from "https://deno.land/x/postgresjs@v3.4.5/mod.js";

const SITE = "https://phsar.asia";
const SB_URL = Deno.env.get("SUPABASE_URL")!;
const SRV = Deno.env.get("SUPABASE_SERVICE_ROLE_KEY")!;
const FN_URL = SB_URL + "/functions/v1/phsar-telegram";
const sql = postgres(Deno.env.get("SUPABASE_DB_URL")!, { prepare: false, max: 3, idle_timeout: 20 });

const CATS = ["Phones", "Motorbikes", "Cars", "Property", "Electronics", "Jobs", "Services", "Fashion", "Furniture", "Food", "More"];
const ICON: Record<string, string> = { Phones: "📱", Motorbikes: "🛵", Cars: "🚗", Property: "🏠", Electronics: "💻", Jobs: "💼", Services: "🛠", Fashion: "👗", Furniture: "🛋", Food: "🍜", More: "✨" };
const CITIES = ["Phnom Penh", "Siem Reap", "Sihanoukville", "Battambang", "Kampot", "Kep", "Kampong Cham", "Kandal", "Takeo"];
const SUPPORT = "websupportasia";

const cors = { "Access-Control-Allow-Origin": "*", "Access-Control-Allow-Headers": "content-type, authorization, apikey, x-client-info", "Access-Control-Allow-Methods": "POST, GET, OPTIONS" };
const json = (d: unknown, s = 200) => new Response(JSON.stringify(d), { status: s, headers: { ...cors, "Content-Type": "application/json" } });
const esc = (s: unknown) => String(s ?? "").replace(/[&<>]/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;" }[c]!));
const money = (p: unknown, cur = "USD", unit?: string | null) =>
  p == null ? "Price on request" : (cur === "KHR" ? "៛" + Number(p).toLocaleString("en-US") : "$" + Number(p).toLocaleString("en-US", { maximumFractionDigits: 2 })) + (unit ? " " + unit : "");
const link = (code: string) => `${SITE}/listing/?id=${encodeURIComponent(code)}`;
const photoUrl = (p?: string) => !p ? null : /^https?:/.test(p) ? p : p.startsWith("/") ? SITE + p : `${SB_URL}/storage/v1/object/public/phsar-photos/${p}`;

// ---------- config + Telegram API ----------
type Cfg = { bot_token: string | null; bot_username: string | null; channel: string; webhook_secret: string; cron_secret: string };
let cfgCache: { at: number; c: Cfg } | null = null;
async function cfg(fresh = false): Promise<Cfg> {
  if (!fresh && cfgCache && Date.now() - cfgCache.at < 30000) return cfgCache.c;
  const [c] = await sql`select bot_token, bot_username, channel, webhook_secret, cron_secret from phsar.tg_config where id = 1`;
  cfgCache = { at: Date.now(), c: c as Cfg };
  return c as Cfg;
}
async function tg(method: string, body: Record<string, unknown>, token?: string) {
  const t = token ?? (await cfg()).bot_token;
  if (!t) return { ok: false, description: "no bot token" };
  const r = await fetch(`https://api.telegram.org/bot${t}/${method}`, { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify(body) });
  return await r.json().catch(() => ({ ok: false }));
}
const send = (chat: number | string, text: string, extra: Record<string, unknown> = {}) =>
  tg("sendMessage", { chat_id: chat, text, parse_mode: "HTML", disable_web_page_preview: true, ...extra });
const ik = (rows: [string, string][][]) => ({ reply_markup: { inline_keyboard: rows.map((r) => r.map(([text, d]) => d.startsWith("http") ? { text, url: d } : { text, callback_data: d })) } });
const MENU = {
  reply_markup: {
    keyboard: [[{ text: "➕ Post a listing" }, { text: "📋 My listings" }], [{ text: "🔔 Alerts" }, { text: "🔎 Browse" }], [{ text: "📢 Channel" }, { text: "💬 Support" }]],
    resize_keyboard: true, is_persistent: true,
  },
};

// ---------- people ----------
type TU = { tg_id: number; user_id: string | null; username: string | null; first_name: string | null; state: any; follows: string[]; notify: boolean };
async function touch(from: any): Promise<TU> {
  const [u] = await sql`insert into phsar.tg_users (tg_id, username, first_name, lang)
    values (${from.id}, ${from.username ?? null}, ${from.first_name ?? null}, ${from.language_code ?? null})
    on conflict (tg_id) do update set username = excluded.username, first_name = excluded.first_name, lang = excluded.lang, blocked = false, seen_at = now()
    returning tg_id, user_id, username, first_name, state, follows, notify`;
  return u as TU;
}
const setState = (id: number, s: unknown) => sql`update phsar.tg_users set state = ${sql.json(s as any)} where tg_id = ${id}`;

// A Telegram person gets a PHSAR.ASIA account the first time it is needed (posting, website sign-in).
async function ensureAccount(u: TU): Promise<string> {
  if (u.user_id) return u.user_id;
  const email = `tg${u.tg_id}@telegram.phsar.asia`;
  let uid: string | null = null;
  const [ex] = await sql`select id from auth.users where email = ${email}`;
  if (ex) uid = ex.id;
  else {
    const r = await fetch(`${SB_URL}/auth/v1/admin/users`, {
      method: "POST", headers: { apikey: SRV, Authorization: `Bearer ${SRV}`, "Content-Type": "application/json" },
      body: JSON.stringify({ email, email_confirm: true, user_metadata: { full_name: u.first_name || u.username || "Telegram user", telegram: u.username, tg_id: u.tg_id, signup_site: "phsar" } }),
    });
    const d = await r.json();
    if (!r.ok) throw new Error("account: " + (d.msg || d.message || r.status));
    uid = d.id;
  }
  await sql`update phsar.tg_users set user_id = ${uid} where tg_id = ${u.tg_id} and user_id is null`;
  u.user_id = uid;
  await sql`insert into phsar.account_alerts (user_id, telegram) values (${uid}, ${u.username || String(u.tg_id)}) on conflict (user_id) do nothing`;
  return uid!;
}
async function ensureSeller(u: TU, phone?: string | null): Promise<string> {
  const uid = await ensureAccount(u);
  const [s] = await sql`select id from phsar.sellers where user_id = ${uid}`;
  if (s) {
    if (phone) await sql`update phsar.sellers set phone = coalesce(phone, ${phone}) where id = ${s.id}`;
    if (u.username) await sql`update phsar.sellers set telegram = coalesce(telegram, ${u.username}) where id = ${s.id}`;
    return s.id;
  }
  let name = (u.first_name || u.username || "Seller").trim().slice(0, 80);
  if (name.length < 2) name = name + " seller";
  const [n] = await sql`insert into phsar.sellers (user_id, slug, name, telegram, phone)
    values (${uid}, ${"tg-" + u.tg_id}, ${name}, ${u.username ?? null}, ${phone ?? null})
    on conflict (slug) do update set user_id = excluded.user_id returning id`;
  return n.id;
}

// ---------- texts ----------
function hello(u: TU) {
  return `👋 <b>Hi ${esc(u.first_name || "there")}, welcome to PHSAR.ASIA</b> – Cambodia's new generation marketplace.\n\n` +
    `Here you can do everything without opening the website:\n` +
    `➕ <b>Post a listing</b> – send photos, answer a few quick questions, done\n` +
    `📋 <b>My listings</b> – change the price, mark as sold, hide or show\n` +
    `🔔 <b>Alerts</b> – new listings in the categories you follow and price drops\n\n` +
    `Posting is <b>free</b>. Use the buttons below 👇`;
}
function listingCaption(l: any, head = "") {
  const place = [l.area, l.city].filter(Boolean).join(", ");
  const price = l.old_price && Number(l.old_price) > Number(l.price)
    ? `<s>${money(l.old_price, l.currency)}</s> <b>${money(l.price, l.currency, l.price_unit)}</b>` : `<b>${money(l.price, l.currency, l.price_unit)}</b>`;
  const tags = [l.category, l.subcategory, l.brand].filter(Boolean).map((t: string) => "#" + t.replace(/[^A-Za-z0-9]/g, "")).join(" ");
  let d = (l.description || "").trim();
  if (d.length > 300) d = d.slice(0, 297).trimEnd() + "…";
  return (head ? head + "\n\n" : "") + `${ICON[l.category] || "🛒"} <b>${esc(l.title)}</b>\n💰 ${price}` + (place ? `\n📍 ${esc(place)}` : "") +
    (d ? `\n\n${esc(d)}` : "") + (l.verified ? "\n\n✅ Verified seller" : "") + (tags ? `\n\n${esc(tags)}` : "");
}
async function getListing(where: { id?: number; code?: string }) {
  const rows = where.id
    ? await sql`select l.*, s.name seller_name, s.telegram seller_tg, s.phone seller_phone, s.verified_at is not null verified, s.user_id owner
        from phsar.listings l join phsar.sellers s on s.id = l.seller_id where l.id = ${where.id}`
    : await sql`select l.*, s.name seller_name, s.telegram seller_tg, s.phone seller_phone, s.verified_at is not null verified, s.user_id owner
        from phsar.listings l join phsar.sellers s on s.id = l.seller_id where l.code = ${where.code!}`;
  return rows[0] as any;
}
function listingButtons(l: any) {
  const row: [string, string][] = [["🔎 View on PHSAR.ASIA", link(l.code)]];
  if (l.seller_tg) row.push(["💬 Message seller", `https://t.me/${l.seller_tg.replace(/^@/, "")}`]);
  return ik([row]);
}
async function sendListing(chat: number | string, l: any, head = "", extra: Record<string, unknown> = {}) {
  const ph = photoUrl(l.photos?.[0]);
  const body = { chat_id: chat, parse_mode: "HTML", ...listingButtons(l), ...extra };
  if (ph) {
    const r = await tg("sendPhoto", { ...body, photo: ph, caption: listingCaption(l, head) });
    if (r.ok) return r;
  }
  return await tg("sendMessage", { ...body, text: listingCaption(l, head) + `\n\n${link(l.code)}` });
}

// ---------- posting from Telegram ----------
const STEPS = ["photos", "cat", "sub", "title", "price", "city", "desc", "phone", "preview"];
function parseCaption(t: string) {
  const lines = t.split(/\n+/).map((s) => s.trim()).filter(Boolean);
  const out: any = {};
  const pm = t.match(/(\$|usd)\s*([\d.,]+)|([\d.,]+)\s*(\$|usd|dollars?)/i);
  if (pm) out.price = Number((pm[2] || pm[3]).replace(/,/g, ""));
  const km = t.match(/([\d.,]+)\s*(៛|riel|khr)/i);
  if (!out.price && km) { out.price = Number(km[1].replace(/,/g, "")); out.currency = "KHR"; }
  if (lines[0]) out.title = lines[0].replace(/(\$|usd)\s*[\d.,]+|[\d.,]+\s*(\$|usd)/gi, "").trim().slice(0, 140);
  if (lines.length > 1) out.desc = lines.slice(1).join("\n").slice(0, 8000);
  return out;
}
function nextStep(d: any) {
  if (!d.photos?.length && !d.nophoto) return "photos";
  if (!d.cat) return "cat";
  if (!d.sub && subsOf(d.cat).length) return "sub";
  if (!d.title || d.title.length < 3) return "title";
  if (d.price === undefined) return "price";
  if (!d.city) return "city";
  if (d.desc === undefined) return "desc";
  if (d.phone === undefined) return "phone";
  return "preview";
}
const SUBS: Record<string, string[]> = {
  Phones: ["Smartphones", "Tablets", "Smartwatches", "Accessories", "Parts & repair", "Keypad phones", "SIM & numbers", "Refurbished"],
  Motorbikes: ["For sale", "For rent", "Scooters", "Electric", "Big bikes", "Parts", "Helmets & gear", "Plate numbers"],
  Cars: ["For sale", "For rent", "Vans & trucks", "Tuk tuk", "Parts", "Repair", "Bicycles", "Boats & other"],
  Property: ["Houses", "Apartments", "Condos", "Villas", "Rooms", "Shops", "Offices", "Land", "Shophouses", "Boreys"],
  Electronics: ["Laptops", "Computers", "Monitors", "TVs", "Speakers", "Headphones", "Cameras", "Gaming", "Air con", "Fridges", "Washers", "Kitchen"],
  Jobs: ["Sales & Retail", "Hospitality", "Restaurant & Kitchen", "Factory & Warehouse", "Delivery & Driving", "Office & Admin", "Construction", "Teaching", "IT & Tech", "Other"],
  Services: ["Home Repair", "Air-con & Appliances", "Cleaning & Maid", "Movers & Delivery", "Auto Services", "Phone & PC Repair", "Beauty & Spa", "Education & Training", "Travel & Tours", "Other Services"],
  Fashion: ["Women", "Men", "Kids", "Dresses", "Khmer wear", "Shoes", "Handbags", "Watches", "Jewelry", "Accessories"],
  Furniture: ["Sofas", "Beds", "Mattresses", "Tables", "Chairs", "Wardrobes", "Office", "Outdoor", "Kitchenware", "Home decor"],
  Food: ["Khmer dishes", "Street food", "Fruits", "Vegetables", "Meat & poultry", "Fish & seafood", "Desserts", "Bakery & cakes", "Coffee & tea", "Local products"],
  More: ["Pets", "Sports & fitness", "Books & music", "Baby & kids", "Health & beauty", "Tools & machines", "Plants & flowers", "Collectibles", "Other"],
};
const subsOf = (c: string) => SUBS[c] || [];
const grid = (items: string[], prefix: string, cols = 2, label = (s: string) => s) => {
  const rows: [string, string][][] = [];
  items.forEach((s, i) => { if (i % cols === 0) rows.push([]); rows[rows.length - 1].push([label(s), prefix + i]); });
  return rows;
};
async function ask(chat: number, u: TU, d: any) {
  const step = nextStep(d);
  d.step = step;
  await setState(u.tg_id, { post: d });
  const n = STEPS.indexOf(step) + 1, of = `<i>Step ${Math.min(n, 8)} of 8</i>\n`;
  const cancel: [string, string] = ["✖ Cancel", "p:cancel"];
  switch (step) {
    case "photos":
      return send(chat, of + "📸 <b>Send the photos</b> of what you sell (up to 10).\n\nTip: write the title and price as the photo caption, e.g. <code>iPhone 15 Pro 256GB $850</code> – we fill it in for you.",
        ik([[["No photos", "p:nophoto"], cancel]]));
    case "cat":
      return send(chat, of + "🗂 <b>Choose the category</b>", ik([...grid(CATS, "p:cat:", 3, (c) => `${ICON[c]} ${c}`), [cancel]]));
    case "sub":
      return send(chat, of + `${ICON[d.cat]} <b>${esc(d.cat)}</b> – choose the type`, ik([...grid(subsOf(d.cat), "p:sub:", 2), [["⬅ Back", "p:back:cat"], cancel]]));
    case "title":
      return send(chat, of + "✏️ <b>Write a short title</b>\nExample: <code>Honda Dream 2022, very good condition</code>", ik([[cancel]]));
    case "price":
      return send(chat, of + "💰 <b>What is the price?</b>\nType a number in dollars, e.g. <code>850</code> – or <code>850000 riel</code>.", ik([[["Price on request", "p:noprice"]], [cancel]]));
    case "city":
      return send(chat, of + "📍 <b>Where is it?</b> Choose or type your city / province.", ik([...grid(CITIES, "p:city:", 3), [cancel]]));
    case "desc":
      return send(chat, of + "📝 <b>Describe it</b> – condition, details, what is included. Or skip.", ik([[["Skip", "p:nodesc"], cancel]]));
    case "phone":
      await send(chat, of + "📞 <b>Phone number for buyers</b> – tap the button, type it, or skip.", {
        reply_markup: { keyboard: [[{ text: "📞 Share my phone number", request_contact: true }], [{ text: "Skip phone" }]], resize_keyboard: true, one_time_keyboard: true },
      });
      return;
    case "preview": {
      const l = { ...d, title: d.title, price: d.price, currency: d.currency || "USD", category: d.cat, subcategory: d.sub, city: d.city, description: d.desc, photos: d.photos, code: "preview" };
      const cap = listingCaption(l, "👀 <b>Preview</b> – this is how buyers will see it") + (d.photos?.length > 1 ? `\n\n🖼 ${d.photos.length} photos` : "");
      const kb = ik([[["✅ Publish", "p:publish"]], [["✏️ Title", "p:edit:title"], ["💰 Price", "p:edit:price"], ["📝 Text", "p:edit:desc"]], [["🗂 Category", "p:edit:cat"], ["📍 City", "p:edit:city"], cancel]]);
      const ph = photoUrl(d.photos?.[0]);
      await send(chat, "Almost done 👌", MENU);
      if (ph) { const r = await tg("sendPhoto", { chat_id: chat, photo: ph, caption: cap, parse_mode: "HTML", ...kb }); if (r.ok) return r; }
      return send(chat, cap, kb);
    }
  }
}
async function savePhoto(u: TU, fileId: string, uniq: string): Promise<string | null> {
  const uid = await ensureAccount(u);
  const f = await tg("getFile", { file_id: fileId });
  if (!f.ok) return null;
  const token = (await cfg()).bot_token;
  const bin = await fetch(`https://api.telegram.org/file/bot${token}/${f.result.file_path}`);
  if (!bin.ok) return null;
  const path = `${uid}/tg-${uniq}.jpg`;
  const up = await fetch(`${SB_URL}/storage/v1/object/phsar-photos/${path}`, {
    method: "POST", headers: { apikey: SRV, Authorization: `Bearer ${SRV}`, "Content-Type": "image/jpeg", "x-upsert": "true" }, body: await bin.arrayBuffer(),
  });
  return up.ok ? path : null;
}
async function publish(chat: number, u: TU, d: any) {
  const seller = await ensureSeller(u, d.phone || null);
  let title = (d.title || "").trim();
  if (title.length < 3) title = [d.brand, d.sub, d.cat].filter(Boolean).join(" ") || "Listing";
  const [l] = await sql`insert into phsar.listings (seller_id, title, price, currency, category, subcategory, city, description, photos, specs)
    values (${seller}, ${title.slice(0, 140)}, ${d.price ?? null}, ${d.currency || "USD"}, ${d.cat}, ${d.sub ?? null}, ${d.city ?? null},
            ${d.desc || null}, ${sql.array(d.photos || [])}::text[], ${sql.json([["Posted via", "Telegram"]])}) returning code`;
  await setState(u.tg_id, {});
  await send(chat, `🎉 <b>Your listing is live!</b>\n\nIt is on PHSAR.ASIA and will appear in our channel in a moment.\n${link(l.code)}\n\nManage it any time under 📋 <b>My listings</b>.`,
    ik([[["🔎 Open listing", link(l.code)]], [["✏️ Edit on the website", `${SITE}/post?edit=${l.code}`]], [["➕ Post another", "m:post"]]]));
  await send(chat, "What next? 👇", MENU);
}

// ---------- my listings ----------
async function myListings(chat: number, u: TU, off = 0) {
  if (!u.user_id) return send(chat, "You have no listings yet. Tap ➕ <b>Post a listing</b> – it takes a minute and it is free.", ik([[["➕ Post a listing", "m:post"]]]));
  const rows = await sql`select l.code, l.title, l.price, l.currency, l.price_unit, l.status, l.views,
      (select count(*) from phsar.favorites f where f.listing_id = l.id)::int saves
    from phsar.listings l join phsar.sellers s on s.id = l.seller_id where s.user_id = ${u.user_id}
    order by l.created_at desc limit 6 offset ${off}`;
  const [{ n }] = await sql`select count(*)::int n from phsar.listings l join phsar.sellers s on s.id = l.seller_id where s.user_id = ${u.user_id}`;
  if (!rows.length) return send(chat, "You have no listings yet. Tap ➕ <b>Post a listing</b> – it is free.", ik([[["➕ Post a listing", "m:post"]]]));
  await send(chat, `📋 <b>My listings</b> (${n})`);
  const ST: Record<string, string> = { active: "🟢 Active", sold: "✅ Sold", hidden: "⏸ Hidden" };
  for (const l of rows) {
    const kb: [string, string][][] = [[["💰 Change price", `l:price:${l.code}`], ["🔎 Open", link(l.code)]]];
    if (l.status === "active") kb.push([["✅ Mark as sold", `l:sold:${l.code}`], ["⏸ Hide", `l:hidden:${l.code}`]]);
    else kb.push([["🟢 Make active again", `l:active:${l.code}`]]);
    kb.push([["✏️ Edit on the website", `${SITE}/post?edit=${l.code}`]]);
    await send(chat, `<b>${esc(l.title)}</b>\n${money(l.price, l.currency, l.price_unit)} · ${ST[l.status] || l.status}\n👁 ${l.views} views · ♥ ${l.saves} saves`, ik(kb));
  }
  if (n > off + rows.length) await send(chat, `Showing ${off + 1}–${off + rows.length} of ${n}`, ik([[["More ▶", `m:my:${off + 6}`]]]));
}
async function ownListing(u: TU, code: string) {
  if (!u.user_id) return null;
  const [l] = await sql`select l.id, l.code, l.price, l.currency, l.title from phsar.listings l join phsar.sellers s on s.id = l.seller_id where l.code = ${code} and s.user_id = ${u.user_id}`;
  return l as any;
}

// ---------- alerts / follows ----------
async function alerts(chat: number, u: TU, msgId?: number) {
  const f = new Set(u.follows || []);
  const text = `🔔 <b>Alerts</b>\n\n` +
    `Follow categories and we send you every <b>new listing</b> in them. Price drops on listings you saved or put a price alert on come here too.\n\n` +
    `Status: ${u.notify ? "🟢 On" : "🔕 Paused"}`;
  const kb = ik([...grid(CATS, "f:", 3, (c) => (f.has(c) ? "✅ " : "") + c), [[u.notify ? "🔕 Pause all alerts" : "🔔 Turn alerts on", "f:toggle"]]]);
  if (msgId) return tg("editMessageText", { chat_id: chat, message_id: msgId, text, parse_mode: "HTML", ...kb });
  return send(chat, text, kb);
}

// ---------- browse ----------
async function browse(chat: number) {
  return send(chat, "🔎 <b>Browse PHSAR.ASIA</b> – the newest listings in a category:", ik(grid(CATS, "b:", 3, (c) => `${ICON[c]} ${c}`)));
}
async function latest(chat: number, cat: string) {
  const rows = await sql`select l.*, s.telegram seller_tg, s.verified_at is not null verified from phsar.listings l join phsar.sellers s on s.id = l.seller_id
    where l.status = 'active' and l.category = ${cat} order by l.top desc, l.created_at desc limit 5`;
  if (!rows.length) return send(chat, `No ${esc(cat)} listings yet – be the first!`, ik([[["➕ Post a listing", "m:post"], ["🔔 Follow " + cat, "f:" + CATS.indexOf(cat)]]]));
  for (const l of rows) await sendListing(chat, l);
  await send(chat, `More ${esc(cat)} on the website 👇`, ik([[["See all " + cat, `${SITE}/search?cat=${encodeURIComponent(cat)}`]], [["🔔 Follow " + cat, "f:" + CATS.indexOf(cat)]]]));
}

// ---------- the bot ----------
async function onStart(chat: number, u: TU, arg: string) {
  if (arg.startsWith("login_")) {
    const code = arg.slice(6);
    let [c] = await sql`select code from phsar.tg_codes where code = ${code} and kind = 'login' and used_at is null and expires_at > now()`;
    if (!c) { await new Promise((r) => setTimeout(r, 1500)); [c] = await sql`select code from phsar.tg_codes where code = ${code} and kind = 'login' and used_at is null and expires_at > now()`; }
    if (!c) return send(chat, "This sign-in link has expired. Go back to phsar.asia and tap <b>Continue with Telegram</b> again.", MENU);
    return send(chat, "🔐 <b>Sign in to PHSAR.ASIA?</b>\n\nTap <b>Confirm</b> only if you just tapped “Continue with Telegram” on phsar.asia yourself.",
      ik([[["✅ Confirm sign-in", "login:" + code]], [["✖ It wasn't me", "login_no:" + code]]]));
  }
  if (arg.startsWith("link_")) {
    const code = arg.slice(5);
    let [c] = await sql`select user_id from phsar.tg_codes where code = ${code} and kind = 'link' and used_at is null and expires_at > now()`;
    if (!c) { await new Promise((r) => setTimeout(r, 1500)); [c] = await sql`select user_id from phsar.tg_codes where code = ${code} and kind = 'link' and used_at is null and expires_at > now()`; }
    if (!c) return send(chat, "This link has expired. Open your account on phsar.asia and tap <b>Connect Telegram</b> again.", MENU);
    await sql`update phsar.tg_users set user_id = null where user_id = ${c.user_id} and tg_id <> ${u.tg_id}`;
    await sql`update phsar.tg_users set user_id = ${c.user_id}, notify = true where tg_id = ${u.tg_id}`;
    await sql`update phsar.tg_codes set used_at = now(), tg_id = ${u.tg_id}, confirmed_at = now() where code = ${code}`;
    await sql`insert into phsar.account_alerts (user_id, telegram) values (${c.user_id}, ${u.username || String(u.tg_id)})
      on conflict (user_id) do update set telegram = excluded.telegram`;
    return send(chat, "✅ <b>Telegram is connected to your PHSAR.ASIA account.</b>\n\nYou will get your alerts here, and you can manage your listings with 📋 <b>My listings</b>.", MENU);
  }
  if (arg.startsWith("pa_")) {
    const l = await getListing({ code: arg.slice(3) });
    if (!l) return send(chat, "This is an example listing, so there is no price alert for it. Tap 🔎 <b>Browse</b> to see real listings.", MENU);
    await sql`insert into phsar.price_alerts (listing_id, telegram, tg_id) values (${l.id}, ${String(u.tg_id)}, ${u.tg_id}) on conflict do nothing`;
    return send(chat, `🔔 <b>Price alert is on</b> for “${esc(l.title)}” (now ${money(l.price, l.currency, l.price_unit)}).\nWe message you here the moment it gets cheaper.`,
      ik([[["🔎 Open listing", link(l.code)]], [["🔕 Stop this alert", "pa_off:" + l.code]]]));
  }
  if (arg.startsWith("l_")) {
    const l = await getListing({ code: arg.slice(2) });
    if (l) return sendListing(chat, l);
  }
  if (arg === "post") return startPost(chat, u);
  if (arg === "my") return myListings(chat, u);
  if (arg === "alerts" || arg === "follow") return alerts(chat, u);
  await send(chat, hello(u), MENU);
}
async function startPost(chat: number, u: TU) {
  await ask(chat, u, {});
}
async function onMessage(m: any) {
  const chat = m.chat.id;
  if (m.chat.type !== "private") return;
  const u = await touch(m.from);
  const text: string = (m.text || "").trim();
  const d = u.state?.post;
  const wait = u.state?.wait;

  if (text.startsWith("/start")) { await setState(u.tg_id, {}); return onStart(chat, u, text.split(/\s+/)[1] || ""); }
  if (text === "/post" || text === "➕ Post a listing") return startPost(chat, u);
  if (text === "/my" || text === "📋 My listings") { await setState(u.tg_id, {}); return myListings(chat, u); }
  if (text === "/alerts" || text === "🔔 Alerts") return alerts(chat, u);
  if (text === "/browse" || text === "🔎 Browse") return browse(chat);
  if (text === "/channel" || text === "📢 Channel") {
    const ch = (await cfg()).channel.replace(/^@/, "");
    return send(chat, "📢 Every new listing goes to our channel.", ik([[["Join @" + ch, `https://t.me/${ch}`]]]));
  }
  if (text === "/support" || text === "💬 Support" || text === "/help")
    return send(chat, "💬 <b>Need help?</b> Write to our team – we answer fast.", ik([[["Message @" + SUPPORT, `https://t.me/${SUPPORT}`]], [["Help page", `${SITE}/support?topic=telegram`]]]));
  if (text === "/cancel") { await setState(u.tg_id, {}); return send(chat, "Cancelled.", MENU); }

  // waiting for a new price (My listings → Change price)
  if (wait?.price) {
    const p = Number(text.replace(/[^\d.]/g, ""));
    if (!p) return send(chat, "Please type the new price as a number, e.g. <code>790</code>.");
    const l = await ownListing(u, wait.price);
    await setState(u.tg_id, {});
    if (!l) return send(chat, "That listing was not found.", MENU);
    await sql`update phsar.listings set old_price = case when ${p} < price then price else null end, price = ${p} where id = ${l.id}`;
    return send(chat, `✅ New price for “${esc(l.title)}”: <b>${money(p, l.currency)}</b>` + (Number(l.price) > p ? "\nEveryone with a price alert gets a message now 📉" : ""), MENU);
  }

  if (d) {
    // photos (albums arrive as several messages)
    if (m.photo?.length) {
      const big = m.photo[m.photo.length - 1];
      const path = await savePhoto(u, big.file_id, big.file_unique_id);
      if (!path) return send(chat, "That photo could not be saved – please send it again.");
      const cap = m.caption ? parseCaption(m.caption) : {};
      const [r] = await sql`update phsar.tg_users set state = jsonb_set(state, '{post,photos}',
          (coalesce(state->'post'->'photos', '[]'::jsonb) || ${sql.json([path])}::jsonb)) where tg_id = ${u.tg_id} returning state`;
      const fill: Record<string, unknown> = {};
      for (const k of ["title", "price", "currency", "desc"]) if (cap[k] != null && r.state.post[k] == null) fill[k] = cap[k];
      if (Object.keys(fill).length) await sql`update phsar.tg_users set state = jsonb_set(state, '{post}', (state->'post') || ${sql.json(fill as any)}::jsonb) where tg_id = ${u.tg_id}`;
      // one answer per album: only the first photo of a media group replies
      const g = m.media_group_id || ("one" + m.message_id);
      const [first] = await sql`update phsar.tg_users set state = jsonb_set(state, '{post,mg}', to_jsonb(${g}::text))
        where tg_id = ${u.tg_id} and coalesce(state->'post'->>'mg','') <> ${g} returning tg_id`;
      if (!first) return;
      if (m.media_group_id) await new Promise((r) => setTimeout(r, 2500));
      const [s2] = await sql`select state from phsar.tg_users where tg_id = ${u.tg_id}`;
      const cur = s2.state.post;
      const n = cur.photos.length;
      if (n >= 10) return ask(chat, u, cur);
      await send(chat, `📸 ${n} photo${n > 1 ? "s" : ""} saved. Send more, or tap <b>Next</b>.`, ik([[["Next ▶", "p:next"]], [["✖ Cancel", "p:cancel"]]]));
      return;
    }
    if (m.contact && d.step === "phone") { d.phone = String(m.contact.phone_number).replace(/[^\d+]/g, ""); if (!d.phone.startsWith("+")) d.phone = "+" + d.phone; return ask(chat, u, d); }
    if (!text) return;
    switch (d.step) {
      case "photos": { const c = parseCaption(text); Object.assign(d, c); d.nophoto = true; return ask(chat, u, d); }
      case "title": if (text.length < 3) return send(chat, "A bit longer please (at least 3 letters)."); d.title = text.slice(0, 140); return ask(chat, u, d);
      case "price": {
        const khr = /៛|riel|khr/i.test(text), p = Number(text.replace(/[^\d.]/g, ""));
        if (!p && !/^0+$/.test(text)) return send(chat, "Please type the price as a number, e.g. <code>850</code>.");
        d.price = p || null; d.currency = khr ? "KHR" : "USD"; return ask(chat, u, d);
      }
      case "city": d.city = text.slice(0, 60); return ask(chat, u, d);
      case "desc": d.desc = text.slice(0, 8000); return ask(chat, u, d);
      case "phone": {
        if (/^skip/i.test(text)) { d.phone = null; return ask(chat, u, d); }
        const ph = text.replace(/[\s()-]/g, "");
        if (!/^\+?[0-9]{8,15}$/.test(ph)) return send(chat, "That doesn't look like a phone number. Example: <code>+85512345678</code> – or tap Skip phone.");
        d.phone = ph.startsWith("+") ? ph : ph.startsWith("0") ? "+855" + ph.slice(1) : "+" + ph; return ask(chat, u, d);
      }
      default: return ask(chat, u, d);
    }
  }
  if (m.photo?.length) { await setState(u.tg_id, { post: {} }); return onMessage(m); }
  await send(chat, hello(u), MENU);
}

async function onCallback(q: any) {
  const chat = q.message?.chat?.id, data: string = q.data || "";
  const u = await touch(q.from);
  const ack = (text?: string) => tg("answerCallbackQuery", { callback_query_id: q.id, text, show_alert: false });
  const d = u.state?.post || {};
  if (data.startsWith("login:") || data.startsWith("login_no:")) {
    const no = data.startsWith("login_no:"), code = data.split(":")[1];
    if (no) { await sql`update phsar.tg_codes set used_at = now() where code = ${code} and kind = 'login'`; await ack("Cancelled"); return tg("editMessageText", { chat_id: chat, message_id: q.message.message_id, text: "Sign-in cancelled. Nothing happened to your account." }); }
    await ensureAccount(u);
    const [c] = await sql`update phsar.tg_codes set confirmed_at = now(), tg_id = ${u.tg_id}
      where code = ${code} and kind = 'login' and used_at is null and expires_at > now() returning code`;
    await ack(c ? "Signed in" : "Expired");
    return tg("editMessageText", { chat_id: chat, message_id: q.message.message_id, parse_mode: "HTML",
      text: c ? "✅ <b>You are signed in.</b> Go back to phsar.asia – the page opens your account by itself." : "This sign-in link has expired. Tap Continue with Telegram on phsar.asia again." });
  }
  if (data.startsWith("pa_off:")) {
    await sql`delete from phsar.price_alerts a using phsar.listings l where l.id = a.listing_id and l.code = ${data.slice(7)} and a.tg_id = ${u.tg_id}`;
    await ack("Alert off"); return send(chat, "🔕 Price alert turned off.", MENU);
  }
  if (data === "m:post") { await ack(); return startPost(chat, u); }
  if (data.startsWith("m:my")) { await ack(); return myListings(chat, u, Number(data.split(":")[2] || 0)); }
  if (data.startsWith("b:")) { await ack(); return latest(chat, CATS[Number(data.slice(2))]); }
  if (data.startsWith("f:")) {
    if (data === "f:toggle") await sql`update phsar.tg_users set notify = not notify where tg_id = ${u.tg_id}`;
    else {
      const c = CATS[Number(data.slice(2))];
      await sql`update phsar.tg_users set notify = true, follows = case when ${c} = any(follows) then array_remove(follows, ${c}) else array_append(follows, ${c}) end where tg_id = ${u.tg_id}`;
    }
    const nu = await touch(q.from);
    await ack(data === "f:toggle" ? (nu.notify ? "Alerts on" : "Alerts paused") : "Saved");
    return alerts(chat, nu, q.message?.text?.startsWith("🔔") ? q.message.message_id : undefined);
  }
  if (data.startsWith("l:")) {
    const [, act, code] = data.split(":");
    const l = await ownListing(u, code);
    if (!l) { await ack("Not found"); return; }
    if (act === "price") { await setState(u.tg_id, { wait: { price: code } }); await ack(); return send(chat, `💰 Type the new price for “${esc(l.title)}” (now ${money(l.price, l.currency)}):`); }
    if (["sold", "hidden", "active"].includes(act)) {
      await sql`update phsar.listings set status = ${act} where id = ${l.id}`;
      await ack({ sold: "Marked as sold", hidden: "Hidden", active: "Active again" }[act]);
      return tg("editMessageReplyMarkup", { chat_id: chat, message_id: q.message.message_id, ...ik([[[{ sold: "✅ Sold", hidden: "⏸ Hidden", active: "🟢 Active" }[act]!, "m:my:0"]], [["📋 Refresh My listings", "m:my:0"]]]) });
    }
  }
  if (data.startsWith("p:")) {
    const [, a, v] = data.split(":");
    if (!u.state?.post && a !== "cancel") { await ack("Start again with Post a listing"); return startPost(chat, u); }
    await ack();
    switch (a) {
      case "cancel": await setState(u.tg_id, {}); return send(chat, "Cancelled – nothing was posted.", MENU);
      case "nophoto": d.nophoto = true; return ask(chat, u, d);
      case "next": d.nophoto = true; return ask(chat, u, d);
      case "cat": if (d.cat !== CATS[+v]) delete d.sub; d.cat = CATS[+v]; return ask(chat, u, d);
      case "sub": d.sub = subsOf(d.cat)[+v]; return ask(chat, u, d);
      case "back": delete d.cat; delete d.sub; return ask(chat, u, d);
      case "noprice": d.price = null; return ask(chat, u, d);
      case "city": d.city = CITIES[+v]; return ask(chat, u, d);
      case "nodesc": d.desc = ""; return ask(chat, u, d);
      case "edit":
        if (v === "cat") { delete d.cat; delete d.sub; } else if (v === "price") delete d.price; else if (v === "desc") delete d.desc; else delete d[v];
        return ask(chat, u, d);
      case "publish": {
        if (nextStep(d) !== "preview") return ask(chat, u, d);
        if (u.state?.post?.publishing) return;
        await sql`update phsar.tg_users set state = jsonb_set(state, '{post,publishing}', 'true') where tg_id = ${u.tg_id}`;
        try { return await publish(chat, u, d); } catch (e) {
          await sql`update phsar.tg_users set state = state #- '{post,publishing}' where tg_id = ${u.tg_id}`;
          console.error(e); return send(chat, "Sorry, the listing could not be saved. Please tap Publish again or write to @" + SUPPORT + ".");
        }
      }
    }
  }
  await ack();
}

// ---------- outbox: channel, followers, price drops ----------
async function tick() {
  const c = await cfg(true);
  if (!c.bot_token) return { ok: false, error: "no bot" };
  const jobs = await sql`update phsar.tg_outbox set tries = tries + 1 where id in (
      select id from phsar.tg_outbox where done_at is null and tries < 5 order by id limit 15 for update skip locked) returning *`;
  let done = 0;
  for (const j of jobs) {
    try {
      const l = await getListing({ id: j.listing_id });
      if (!l || l.status !== "active") { await sql`update phsar.tg_outbox set done_at = now(), error = 'not active' where id = ${j.id}`; continue; }
      if (j.kind === "new_listing") {
        if (!l.tg_posted_at) {
          const r = await sendListing(c.channel, l);
          if (r.ok) await sql`update phsar.listings set tg_posted_at = now(), tg_message_id = ${r.result.message_id} where id = ${l.id}`;
          else if (j.tries < 5) throw new Error("channel: " + (r.description || "failed"));
          const fol = await sql`select tg_id from phsar.tg_users where notify and not blocked and ${l.category} = any(follows)
            and (user_id is distinct from ${l.owner}) limit 2000`;
          for (const f of fol) await dm(f.tg_id, () => sendListing(f.tg_id, l, `🆕 <b>New in ${esc(l.category)}</b>`));
          const [own] = await sql`select tg_id from phsar.tg_users where user_id = ${l.owner} and not blocked`;
          if (own) await dm(own.tg_id, () => send(own.tg_id, `📢 Your listing “${esc(l.title)}” is now in the PHSAR.ASIA channel.`, ik([[["🔎 Open", link(l.code)]]])));
        }
      } else if (j.kind === "price_drop") {
        const was = j.payload?.was;
        const head = `📉 <b>Price drop!</b> Was ${money(was, l.currency)}, now ${money(l.price, l.currency, l.price_unit)}`;
        const to = await sql`select distinct t.tg_id from phsar.tg_users t where not t.blocked and t.notify and (
            t.tg_id in (select a.tg_id from phsar.price_alerts a where a.listing_id = ${l.id})
            or (t.user_id is not null and t.user_id in (select f.user_id from phsar.favorites f where f.listing_id = ${l.id})
                and coalesce((select 'price' = any(coalesce(aa.kinds, array['price'])) from phsar.account_alerts aa where aa.user_id = t.user_id), true)))
          and t.user_id is distinct from ${l.owner}`;
        for (const t of to) await dm(t.tg_id, () => sendListing(t.tg_id, l, head));
        if (l.tg_message_id) await tg("editMessageCaption", { chat_id: c.channel, message_id: l.tg_message_id, caption: listingCaption(l, "📉 <b>New lower price</b>"), parse_mode: "HTML", ...listingButtons(l) });
      }
      await sql`update phsar.tg_outbox set done_at = now(), error = null where id = ${j.id}`;
      done++;
    } catch (e) {
      await sql`update phsar.tg_outbox set error = ${String((e as Error).message || e).slice(0, 300)} where id = ${j.id}`;
    }
  }
  return { ok: true, done, jobs: jobs.length };
}
async function dm(id: number, fn: () => Promise<any>) {
  const r = await fn();
  if (!r.ok && /blocked|deactivated|not found/i.test(r.description || "")) await sql`update phsar.tg_users set blocked = true where tg_id = ${id}`;
  await new Promise((s) => setTimeout(s, 40));
}

// ---------- website sign-in ----------
async function login(code: string) {
  if (!/^[A-Za-z0-9]{20,40}$/.test(code || "")) return json({ ok: false, error: "invalid" });
  const [c] = await sql`select tg_id from phsar.tg_codes where code = ${code} and kind = 'login' and used_at is null and confirmed_at is not null and expires_at > now()`;
  if (!c) return json({ ok: true, waiting: true });
  const [t] = await sql`select t.tg_id, u.email from phsar.tg_users t join auth.users u on u.id = t.user_id where t.tg_id = ${c.tg_id}`;
  if (!t?.email) return json({ ok: false, error: "no_account" });
  const r = await fetch(`${SB_URL}/auth/v1/admin/generate_link`, {
    method: "POST", headers: { apikey: SRV, Authorization: `Bearer ${SRV}`, "Content-Type": "application/json" },
    body: JSON.stringify({ type: "magiclink", email: t.email }),
  });
  const d = await r.json();
  const hash = d?.properties?.hashed_token || d?.hashed_token;
  if (!r.ok || !hash) return json({ ok: false, error: "link" }, 500);
  await sql`update phsar.tg_codes set used_at = now() where code = ${code}`;
  return json({ ok: true, token_hash: hash });
}

// ---------- admin ----------
async function isAdmin(k: string) {
  if (!k) return false;
  const [r] = await sql`select phsar.is_admin(${k}) ok`;
  return !!r?.ok;
}
async function adminStatus() {
  const c = await cfg(true);
  const [n] = await sql`select (select count(*) from phsar.tg_users)::int users, (select count(*) from phsar.tg_users where user_id is not null)::int linked,
      (select count(*) from phsar.listings where tg_posted_at is not null)::int posted, (select count(*) from phsar.tg_outbox where done_at is null)::int waiting,
      (select error from phsar.tg_outbox where error is not null order by id desc limit 1) last_error`;
  let hook: any = null, chan: any = null;
  if (c.bot_token) {
    hook = (await tg("getWebhookInfo", {})).result || null;
    const me = await tg("getMe", {});
    if (me.ok) {
      const cm = await tg("getChatMember", { chat_id: c.channel, user_id: me.result.id });
      chan = cm.ok ? cm.result.status : (cm.description || "not found");
      await sql`update phsar.tg_config set channel_ok = ${cm.ok && ["administrator", "creator"].includes(cm.result.status)} where id = 1`;
    }
  }
  return { ok: true, on: !!c.bot_token, bot: c.bot_username, channel: c.channel, channel_status: chan,
    webhook: hook ? { url: hook.url === FN_URL, pending: hook.pending_update_count, error: hook.last_error_message || null } : null, ...n };
}
async function adminSetup(token: string, channel?: string) {
  token = (token || "").trim();
  if (!/^\d{5,15}:[A-Za-z0-9_-]{30,50}$/.test(token)) return json({ ok: false, error: "This is not a bot token. Copy the whole token BotFather sent you (numbers:letters)." });
  const me = await tg("getMe", {}, token);
  if (!me.ok) return json({ ok: false, error: "Telegram did not accept this token." });
  const c = await cfg(true);
  const ch = channel ? (channel.trim().startsWith("@") || channel.trim().startsWith("-") ? channel.trim() : "@" + channel.trim().replace(/^https?:\/\/t\.me\//, "")) : c.channel;
  const wh = await tg("setWebhook", { url: FN_URL, secret_token: c.webhook_secret, allowed_updates: ["message", "callback_query", "my_chat_member"], drop_pending_updates: true }, token);
  if (!wh.ok) return json({ ok: false, error: "Webhook: " + (wh.description || "failed") });
  await sql`update phsar.tg_config set bot_token = ${token}, bot_username = ${me.result.username}, bot_name = ${me.result.first_name}, channel = ${ch}, updated_at = now() where id = 1`;
  cfgCache = null;
  await tg("setMyCommands", { commands: [
    { command: "post", description: "Post a listing (free)" }, { command: "my", description: "My listings" },
    { command: "alerts", description: "New listings & price drops" }, { command: "browse", description: "Newest listings" },
    { command: "support", description: "Help & support" }] }, token);
  await tg("setMyDescription", { description: "PHSAR.ASIA – Cambodia's new generation marketplace. Post listings for free, manage them, and get new listings and price drops – all here in Telegram." }, token);
  await tg("setMyShortDescription", { short_description: "Post & manage free listings on PHSAR.ASIA, Cambodia's new marketplace." }, token);
  await tg("setChatMenuButton", { menu_button: { type: "commands" } }, token);
  return json(await adminStatus());
}

// ---------- entry ----------
Deno.serve(async (req) => {
  if (req.method === "OPTIONS") return new Response("ok", { headers: cors });
  const a = new URL(req.url).searchParams.get("a");
  try {
    if (!a) {
      const c = await cfg();
      if (!c.bot_token || req.headers.get("x-telegram-bot-api-secret-token") !== c.webhook_secret) return new Response("no", { status: 401 });
      const up = await req.json();
      if (up.message) await onMessage(up.message);
      else if (up.callback_query) await onCallback(up.callback_query);
      else if (up.my_chat_member?.chat?.type === "private" && up.my_chat_member.new_chat_member?.status === "kicked")
        await sql`update phsar.tg_users set blocked = true where tg_id = ${up.my_chat_member.chat.id}`;
      return new Response("ok");
    }
    if (a === "tick") {
      const c = await cfg(true);
      if (req.headers.get("x-phsar-cron") !== c.cron_secret) return new Response("no", { status: 401 });
      return json(await tick());
    }
    const b = req.method === "POST" ? await req.json().catch(() => ({})) : {};
    if (a === "login") return await login(b.code);
    if (a.startsWith("admin_")) {
      if (!(await isAdmin(b.k))) return json({ ok: false, error: "not admin" }, 403);
      if (a === "admin_status") return json(await adminStatus());
      if (a === "admin_setup") return await adminSetup(b.token, b.channel);
      if (a === "admin_test") {
        const c = await cfg(true);
        const r = await send(c.channel, "✅ PHSAR.ASIA bot is connected to this channel. New listings will appear here automatically.");
        return json({ ok: r.ok, error: r.ok ? null : r.description });
      }
    }
    return json({ ok: false, error: "unknown" }, 400);
  } catch (e) {
    console.error(e);
    return a ? json({ ok: false, error: "server" }, 500) : new Response("ok");
  }
});
