// PHSAR.ASIA TELEGRAM BOT (owner, 2026-12-21: "be kell kötni minden ami a telegrammal megy"; 2026-11: no AI in the bot, top-tier bot;
// 2026-12-22: "legyen a bot két nyelvű, khmer és angol – egyszerre": every message and button shows Khmer first, then English).
// Supabase edge function "phsar-telegram" (shared project, phsar prefix). verify_jwt = false – every entry checks its own secret (srv.ts).
//   POST (Telegram webhook) → the bot
//   POST ?a=tick   (from the DB trigger / pg_cron) → channel posts, follower messages, price drops
//   POST ?a=login  {code} → after the person pressed "Confirm" in the bot: one-time hash for Supabase Auth (verify type=magiclink)
//   POST ?a=admin_status|admin_setup|admin_test {k, token?, channel?} → /admin Overview → Telegram bot (admin key checked in the DB)
import { sessionEmail, sql, cfg, dropCfg, isHook, isCron, saveBot, setHook, srvFetch, tgCall, tgFile, FN_URL } from "./srv.ts";
import { KM } from "./km.ts";

const SITE = "https://phsar.asia";
const SB_URL = Deno.env.get("SUPABASE_URL")!;

const CATS = ["Phones", "Motorbikes", "Cars", "Property", "Electronics", "Jobs", "Services", "Fashion", "Furniture", "Food", "More", "Bus tickets"];   // new ones at the end: buttons in old messages hold the position
const ICON: Record<string, string> = { Phones: "📱", Motorbikes: "🛵", Cars: "🚗", Property: "🏠", Electronics: "💻", Jobs: "💼", Services: "🛠", Fashion: "👗", Furniture: "🛋", Food: "🍜", "Bus tickets": "🚌", More: "✨" };
const CITIES = ["Phnom Penh", "Siem Reap", "Sihanoukville", "Battambang", "Kampot", "Kep", "Kampong Cham", "Kandal", "Takeo"];
const SUPPORT = "websupportasia";

// ---------- two languages at once ----------
const km = (en: string) => KM[en] || en;
const L = (k: string, en: string) => `${k} · ${en}`;          // buttons: "ដាក់លក់ · Post"
const KE = (en: string) => KM[en] ? `${KM[en]} · ${en}` : en;  // a name in both languages
const TX = (k: string, en: string) => `${k}\n\n${en}`;          // messages: Khmer block, then English block

const cors = { "Access-Control-Allow-Origin": "*", "Access-Control-Allow-Headers": "content-type, authorization, apikey, x-client-info", "Access-Control-Allow-Methods": "POST, GET, OPTIONS" };
const json = (d: unknown, s = 200) => new Response(JSON.stringify(d), { status: s, headers: { ...cors, "Content-Type": "application/json" } });
const esc = (s: unknown) => String(s ?? "").replace(/[&<>]/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;" }[c]!));
const money = (p: unknown, cur = "USD", unit?: string | null) =>
  p == null ? L("សាកសួរតម្លៃ", "Price on request") : (cur === "KHR" ? "៛" + Number(p).toLocaleString("en-US") : "$" + Number(p).toLocaleString("en-US", { maximumFractionDigits: 2 })) + (unit ? " " + unit : "");
// link in the text, not a button: Telegram asks before opening buttons (owner, 2026-12-25)
const link = (code: string) => `${SITE}/listing/${encodeURIComponent(code)}`;
const view = (code: string) => `👉 ${L("មើល", "View")}: ${link(code)}`;
const photoUrl = (p?: string) => !p ? null : /^https?:/.test(p) ? p : p.startsWith("/") ? SITE + p : `${SB_URL}/storage/v1/object/public/phsar-photos/${p}`;

// ---------- Telegram API ----------
async function tg(method: string, body: Record<string, unknown>, bt?: string) {
  const t = bt ?? (await cfg()).t;
  if (!t) return { ok: false, description: "no bot" };
  return await tgCall(t, method, body);
}
const send = (chat: number | string, text: string, extra: Record<string, unknown> = {}) =>
  tg("sendMessage", { chat_id: chat, text, parse_mode: "HTML", disable_web_page_preview: true, ...extra });
const ik = (rows: [string, string][][]) => ({ reply_markup: { inline_keyboard: rows.map((r) => r.map(([text, d]) => d.startsWith("http") ? { text, url: d } : { text, callback_data: d })) } });
const MENU = {
  reply_markup: {
    keyboard: [[{ text: "➕ ដាក់លក់ · Post" }, { text: "📋 ការផ្សាយរបស់ខ្ញុំ · My listings" }],
      [{ text: "🔔 ការជូនដំណឹង · Alerts" }, { text: "🔎 ស្វែងរក · Browse" }],
      [{ text: "📢 ឆានែល · Channel" }, { text: "💬 ជំនួយ · Support" }]],
    resize_keyboard: true, is_persistent: true,
  },
};
const CANCEL: [string, string] = ["✖ បោះបង់ · Cancel", "p:cancel"];

// commands, description and menu – once per start of the function (cheap, idempotent)
let metaDone = false;
async function meta(bt?: string) {
  if (metaDone && !bt) return;
  metaDone = true;
  await tg("setMyCommands", { commands: [
    { command: "post", description: "ដាក់លក់ · Post a listing (free)" }, { command: "my", description: "ការផ្សាយរបស់ខ្ញុំ · My listings" },
    { command: "alerts", description: "ការជូនដំណឹង · New listings & price drops" }, { command: "browse", description: "ស្វែងរក · Newest listings" },
    { command: "support", description: "ជំនួយ · Help & support" }] }, bt);
  await tg("setMyDescription", { description:
    "PHSAR.ASIA – ទីផ្សារជំនាន់ថ្មីរបស់កម្ពុជា។ ដាក់លក់ឥតគិតថ្លៃ គ្រប់គ្រងការផ្សាយ និងទទួលការផ្សាយថ្មីៗ និងការចុះតម្លៃ – ទាំងអស់នៅក្នុង Telegram។\n\n" +
    "PHSAR.ASIA – Cambodia's new generation marketplace. Post listings for free, manage them, and get new listings and price drops – all here in Telegram." }, bt);
  await tg("setMyShortDescription", { short_description: "ដាក់លក់ឥតគិតថ្លៃលើ PHSAR.ASIA · Post & manage free listings on PHSAR.ASIA" }, bt);
  await tg("setChatMenuButton", { menu_button: { type: "commands" } }, bt);
}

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
    const r = await srvFetch("/auth/v1/admin/users", {
      method: "POST", headers: { "Content-Type": "application/json" },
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
  const n = esc(u.first_name || "");
  return TX(
    `👋 <b>សួស្តី ${n}! សូមស្វាគមន៍មកកាន់ PHSAR.ASIA</b> – ទីផ្សារជំនាន់ថ្មីរបស់កម្ពុជា។\n\n` +
    `នៅទីនេះ អ្នកអាចធ្វើបានគ្រប់យ៉ាងដោយមិនចាំបាច់បើកគេហទំព័រ៖\n` +
    `➕ <b>ដាក់លក់</b> – ផ្ញើរូបភាព ឆ្លើយសំណួរខ្លីៗ រួចរាល់\n` +
    `📋 <b>ការផ្សាយរបស់ខ្ញុំ</b> – ប្តូរតម្លៃ ដាក់ថាលក់ហើយ លាក់ ឬបង្ហាញ\n` +
    `🔔 <b>ការជូនដំណឹង</b> – ការផ្សាយថ្មីៗក្នុងប្រភេទដែលអ្នកតាមដាន និងការចុះតម្លៃ\n` +
    `ការដាក់លក់គឺ <b>ឥតគិតថ្លៃ</b>។`,
    `👋 <b>Hi ${n || "there"}, welcome to PHSAR.ASIA</b> – Cambodia's new generation marketplace.\n\n` +
    `Here you can do everything without opening the website:\n` +
    `➕ <b>Post a listing</b> – send photos, answer a few quick questions, done\n` +
    `📋 <b>My listings</b> – change the price, mark as sold, hide or show\n` +
    `🔔 <b>Alerts</b> – new listings in the categories you follow and price drops\n` +
    `Posting is <b>free</b>. Use the buttons below 👇`);
}
function listingCaption(l: any, head = "") {
  const place = [l.area, l.city ? KE(l.city) : null].filter(Boolean).join(", ");
  const price = l.old_price && Number(l.old_price) > Number(l.price)
    ? `<s>${money(l.old_price, l.currency)}</s> <b>${money(l.price, l.currency, l.price_unit)}</b>` : `<b>${money(l.price, l.currency, l.price_unit)}</b>`;
  const tags = [l.category, l.subcategory, l.brand].filter(Boolean)
    .flatMap((t: string) => [KM[t] ? "#" + KM[t].replace(/\s+/g, "") : null, "#" + t.replace(/[^A-Za-z0-9]/g, "")]).filter(Boolean).join(" ");
  let d = (l.description || "").trim();
  if (d.length > 300) d = d.slice(0, 297).trimEnd() + "…";
  return (head ? head + "\n\n" : "") + `${ICON[l.category] || "🛒"} <b>${esc(l.title)}</b>\n💰 ${price}` + (place ? `\n📍 ${esc(place)}` : "") +
    (d ? `\n\n${esc(d)}` : "") + (l.verified ? "\n\n✅ " + L("អ្នកលក់ដែលបានផ្ទៀងផ្ទាត់", "Verified seller") : "") +
    (/^ph-/.test(l.code || "") ? "\n\n" + view(l.code) : "") + (tags ? `\n\n${esc(tags)}` : "");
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
  const rows: [string, string][][] = [];
  if (l.seller_tg) rows.push([["💬 ផ្ញើសារទៅអ្នកលក់ · Message seller", `https://t.me/${l.seller_tg.replace(/^@/, "")}`]]);
  return ik(rows);
}
async function sendListing(chat: number | string, l: any, head = "", extra: Record<string, unknown> = {}) {
  const ph = photoUrl(l.photos?.[0]);
  const body = { chat_id: chat, parse_mode: "HTML", ...listingButtons(l), ...extra };
  if (ph) {
    const r = await tg("sendPhoto", { ...body, photo: ph, caption: listingCaption(l, head) });
    if (r.ok) return r;
  }
  return await tg("sendMessage", { ...body, text: listingCaption(l, head) });
}

// ---------- posting from Telegram ----------
const STEPS = ["photos", "cat", "sub", "title", "price", "city", "desc", "phone", "preview"];
function parseCaption(t: string) {
  const lines = t.split(/\n+/).map((s) => s.trim()).filter(Boolean);
  const out: any = {};
  const pm = t.match(/(\$|usd)\s*([\d.,]+)|([\d.,]+)\s*(\$|usd|dollars?|ដុល្លារ)/i);
  if (pm) out.price = Number((pm[2] || pm[3]).replace(/,/g, ""));
  const kr = t.match(/([\d.,]+)\s*(៛|riel|khr|រៀល)/i);
  if (!out.price && kr) { out.price = Number(kr[1].replace(/,/g, "")); out.currency = "KHR"; }
  if (lines[0]) out.title = lines[0].replace(/(\$|usd)\s*[\d.,]+|[\d.,]+\s*(\$|usd|ដុល្លារ)/gi, "").trim().slice(0, 140);
  if (lines.length > 1) out.desc = lines.slice(1).join("\n").slice(0, 8000);
  return out;
}
function nextStep(d: any) {
  if (!d.photos?.length) return "photos";   // at least 1 photo is a must (owner 2026-12-26: ads without a photo were empty)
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
  Food: ["Khmer dishes", "Street food", "Fruits", "Vegetables", "Meat", "Fish & seafood", "Desserts", "Bakery & cakes", "Coffee & tea", "Local products", "Sausage"],
  "Bus tickets": ["To Phnom Penh", "To Siem Reap", "To Sihanoukville", "To Kampot", "To Kep", "To Battambang", "To Koh Kong", "To Poipet", "To Kampong Cham", "To Kampong Thom", "To Kratie", "To Mondulkiri", "To Ratanakiri", "To Stung Treng", "To Preah Vihear", "To Ho Chi Minh", "To Bangkok", "To Laos"],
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
  const n = Math.min(STEPS.indexOf(step) + 1, 8), of = `<i>ជំហាន ${n}/8 · Step ${n} of 8</i>\n`;
  switch (step) {
    case "photos":
      return send(chat, of + TX(
        "📸 <b>ផ្ញើរូបភាព</b>ទំនិញដែលអ្នកលក់ (យ៉ាងតិច 1 រហូតដល់ 10)។\nគន្លឹះ៖ សរសេរចំណងជើង និងតម្លៃនៅក្រោមរូបភាព ឧ. <code>iPhone 15 Pro 256GB $850</code> – យើងបំពេញឲ្យអ្នកដោយស្វ័យប្រវត្តិ។",
        "📸 <b>Send the photos</b> of what you sell (at least 1, up to 10).\nTip: write the title and price as the photo caption, e.g. <code>iPhone 15 Pro 256GB $850</code> – we fill it in for you."),
        ik([[CANCEL]]));
    case "cat":
      return send(chat, of + "🗂 <b>ជ្រើសរើសប្រភេទ</b>\n<b>Choose the category</b>", ik([...grid(CATS, "p:cat:", 2, (c) => `${ICON[c]} ${KE(c)}`), [CANCEL]]));
    case "sub":
      return send(chat, of + `${ICON[d.cat]} <b>${esc(KE(d.cat))}</b>\nជ្រើសរើសប្រភេទរង · Choose the type`,
        ik([...grid(subsOf(d.cat), "p:sub:", 2, KE), [["⬅ ថយក្រោយ · Back", "p:back:cat"], CANCEL]]));
    case "title":
      return send(chat, of + TX("✏️ <b>សរសេរចំណងជើងខ្លី</b>", "✏️ <b>Write a short title</b>") + "\n\nឧទាហរណ៍ · Example: <code>Honda Dream 2022, very good condition</code>", ik([[CANCEL]]));
    case "price":
      return send(chat, of + TX("💰 <b>តម្លៃប៉ុន្មាន?</b>\nវាយលេខជាដុល្លារ ឧ. <code>850</code> ឬ <code>850000 រៀល</code>។",
        "💰 <b>What is the price?</b>\nType a number in dollars, e.g. <code>850</code> – or <code>850000 riel</code>."),
        ik([[["សាកសួរតម្លៃ · Price on request", "p:noprice"]], [CANCEL]]));
    case "city":
      return send(chat, of + TX("📍 <b>នៅឯណា?</b> ជ្រើសរើស ឬវាយបញ្ចូលទីក្រុង/ខេត្តរបស់អ្នក។", "📍 <b>Where is it?</b> Choose or type your city / province."),
        ik([...grid(CITIES, "p:city:", 2, KE), [CANCEL]]));
    case "desc":
      return send(chat, of + TX("📝 <b>ពិពណ៌នាទំនិញ</b> – ស្ថានភាព ព័ត៌មានលម្អិត និងអ្វីដែលភ្ជាប់មកជាមួយ។ ឬរំលង។",
        "📝 <b>Describe it</b> – condition, details, what is included. Or skip."), ik([[["⏭ រំលង · Skip", "p:nodesc"]], [CANCEL]]));
    case "phone":
      await send(chat, of + TX("📞 <b>លេខទូរស័ព្ទសម្រាប់អ្នកទិញ</b> – ចុចប៊ូតុង វាយបញ្ចូល ឬរំលង។",
        "📞 <b>Phone number for buyers</b> – tap the button, type it, or skip."), {
        reply_markup: { keyboard: [[{ text: "📞 ចែករំលែកលេខរបស់ខ្ញុំ · Share my number", request_contact: true }], [{ text: "⏭ រំលង · Skip" }]], resize_keyboard: true, one_time_keyboard: true },
      });
      return;
    case "preview": {
      const l = { ...d, title: d.title, price: d.price, currency: d.currency || "USD", category: d.cat, subcategory: d.sub, city: d.city, description: d.desc, photos: d.photos, code: "preview" };
      const cap = listingCaption(l, "👀 <b>មើលជាមុន</b> – អ្នកទិញនឹងឃើញដូចនេះ\n<b>Preview</b> – this is how buyers will see it") +
        (d.photos?.length > 1 ? `\n\n🖼 ${d.photos.length} រូបភាព · photos` : "");
      const kb = ik([[["✅ ផ្សាយ · Publish", "p:publish"]],
        [["✏️ ចំណងជើង · Title", "p:edit:title"], ["💰 តម្លៃ · Price", "p:edit:price"]],
        [["📝 ការពិពណ៌នា · Text", "p:edit:desc"], ["🗂 ប្រភេទ · Category", "p:edit:cat"]],
        [["📍 ទីតាំង · City", "p:edit:city"], CANCEL]]);
      const ph = photoUrl(d.photos?.[0]);
      await send(chat, "ជិតរួចរាល់ហើយ · Almost done 👌", MENU);
      if (ph) { const r = await tg("sendPhoto", { chat_id: chat, photo: ph, caption: cap, parse_mode: "HTML", ...kb }); if (r.ok) return r; }
      return send(chat, cap, kb);
    }
  }
}
async function savePhoto(u: TU, fileId: string, uniq: string): Promise<string | null> {
  const uid = await ensureAccount(u);
  const f = await tg("getFile", { file_id: fileId });
  if (!f.ok) return null;
  const bin = await tgFile((await cfg()).t!, f.result.file_path);
  if (!bin.ok) return null;
  const path = `${uid}/tg-${uniq}.jpg`;
  const up = await srvFetch(`/storage/v1/object/phsar-photos/${path}`, {
    method: "POST", headers: { "Content-Type": "image/jpeg", "x-upsert": "true" }, body: await bin.arrayBuffer(),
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
  await send(chat, TX(
    `🎉 <b>ការផ្សាយរបស់អ្នកដំណើរការហើយ!</b>\nវាមាននៅលើ PHSAR.ASIA ហើយនឹងបង្ហាញក្នុងឆានែលរបស់យើងបន្តិចទៀតនេះ។ អ្នកអាចគ្រប់គ្រងវាគ្រប់ពេលនៅ 📋 <b>ការផ្សាយរបស់ខ្ញុំ</b>។`,
    `🎉 <b>Your listing is live!</b>\nIt is on PHSAR.ASIA and will appear in our channel in a moment. Manage it any time under 📋 <b>My listings</b>.`) + `\n\n${link(l.code)}`,
    ik([[["✏️ កែប្រែលើគេហទំព័រ · Edit on website", `${SITE}/post?edit=${l.code}`]], [["➕ ដាក់លក់ម្តងទៀត · Post another", "m:post"]]]));
  await send(chat, "បន្ទាប់មកទៀត? · What next? 👇", MENU);
}

// ---------- my listings ----------
const NONE = () => TX("អ្នកមិនទាន់មានការផ្សាយនៅឡើយទេ។ ចុច ➕ <b>ដាក់លក់</b> – ចំណាយពេលតែមួយនាទី និងឥតគិតថ្លៃ។",
  "You have no listings yet. Tap ➕ <b>Post a listing</b> – it takes a minute and it is free.");
async function myListings(chat: number, u: TU, off = 0) {
  if (!u.user_id) return send(chat, NONE(), ik([[["➕ ដាក់លក់ · Post a listing", "m:post"]]]));
  const rows = await sql`select l.code, l.title, l.price, l.currency, l.price_unit, l.status, l.views,
      (select count(*) from phsar.favorites f where f.listing_id = l.id)::int saves
    from phsar.listings l join phsar.sellers s on s.id = l.seller_id where s.user_id = ${u.user_id}
    order by l.created_at desc limit 6 offset ${off}`;
  const [{ n }] = await sql`select count(*)::int n from phsar.listings l join phsar.sellers s on s.id = l.seller_id where s.user_id = ${u.user_id}`;
  if (!rows.length) return send(chat, NONE(), ik([[["➕ ដាក់លក់ · Post a listing", "m:post"]]]));
  await send(chat, `📋 <b>ការផ្សាយរបស់ខ្ញុំ · My listings</b> (${n})`);
  const ST: Record<string, string> = { active: "🟢 កំពុងផ្សាយ · Active", sold: "✅ លក់ហើយ · Sold", hidden: "⏸ បានលាក់ · Hidden" };
  for (const l of rows) {
    const kb: [string, string][][] = [[["💰 ប្តូរតម្លៃ · Change price", `l:price:${l.code}`]]];
    if (l.status === "active") kb.push([["✅ លក់ហើយ · Sold", `l:sold:${l.code}`], ["⏸ លាក់ · Hide", `l:hidden:${l.code}`]]);
    else kb.push([["🟢 ផ្សាយម្តងទៀត · Make active", `l:active:${l.code}`]]);
    kb.push([["✏️ កែប្រែលើគេហទំព័រ · Edit on website", `${SITE}/post?edit=${l.code}`]]);
    await send(chat, `<b>${esc(l.title)}</b>\n${money(l.price, l.currency, l.price_unit)}\n${ST[l.status] || l.status}\n👁 ${l.views} អ្នកមើល · views   ♥ ${l.saves} ការរក្សាទុក · saves\n${view(l.code)}`, ik(kb));
  }
  if (n > off + rows.length) await send(chat, `${off + 1}–${off + rows.length} / ${n}`, ik([[["បន្ថែម ▶ · More", `m:my:${off + 6}`]]]));
}
async function ownListing(u: TU, code: string) {
  if (!u.user_id) return null;
  const [l] = await sql`select l.id, l.code, l.price, l.currency, l.title from phsar.listings l join phsar.sellers s on s.id = l.seller_id where l.code = ${code} and s.user_id = ${u.user_id}`;
  return l as any;
}

// ---------- alerts / follows ----------
async function alerts(chat: number, u: TU, msgId?: number) {
  const f = new Set(u.follows || []);
  const text = `🔔 <b>ការជូនដំណឹង · Alerts</b>\n\n` + TX(
    `តាមដានប្រភេទ ហើយយើងនឹងផ្ញើរាល់ <b>ការផ្សាយថ្មី</b> ក្នុងប្រភេទទាំងនោះមកអ្នក។ ការចុះតម្លៃលើការផ្សាយដែលអ្នកបានរក្សាទុក ឬបើកការជូនដំណឹងពីតម្លៃ ក៏នឹងមកទីនេះដែរ។`,
    `Follow categories and we send you every <b>new listing</b> in them. Price drops on listings you saved or put a price alert on come here too.`) +
    `\n\n${u.notify ? "🟢 បើក · On" : "🔕 បានផ្អាក · Paused"}`;
  const kb = ik([...grid(CATS, "f:", 2, (c) => (f.has(c) ? "✅ " : "") + KE(c)),
    [[u.notify ? "🔕 ផ្អាកការជូនដំណឹង · Pause alerts" : "🔔 បើកការជូនដំណឹង · Turn alerts on", "f:toggle"]]]);
  if (msgId) return tg("editMessageText", { chat_id: chat, message_id: msgId, text, parse_mode: "HTML", ...kb });
  return send(chat, text, kb);
}

// ---------- browse ----------
async function browse(chat: number) {
  return send(chat, "🔎 <b>ស្វែងរក · Browse</b>\nការផ្សាយថ្មីៗតាមប្រភេទ · The newest listings in a category:", ik(grid(CATS, "b:", 2, (c) => `${ICON[c]} ${KE(c)}`)));
}
async function latest(chat: number, cat: string) {
  const rows = await sql`select l.*, s.telegram seller_tg, s.verified_at is not null verified from phsar.listings l join phsar.sellers s on s.id = l.seller_id
    where l.status = 'active' and l.category = ${cat} order by l.top desc, l.created_at desc limit 5`;
  const fol: [string, string] = ["🔔 តាមដាន · Follow " + cat, "f:" + CATS.indexOf(cat)];
  if (!rows.length) return send(chat, TX(`មិនទាន់មានការផ្សាយ${km(cat)}នៅឡើយទេ – ក្លាយជាអ្នកដំបូង!`, `No ${esc(cat)} listings yet – be the first!`),
    ik([[["➕ ដាក់លក់ · Post", "m:post"]], [fol]]));
  for (const l of rows) await sendListing(chat, l);
  await send(chat, `${km(cat)}បន្ថែមទៀតនៅលើគេហទំព័រ · More ${esc(cat)} on the website 👇`,
    ik([[["មើលទាំងអស់ · See all", `${SITE}/search?cat=${encodeURIComponent(cat)}`]], [fol]]));
}

// ---------- the bot ----------
async function onStart(chat: number, u: TU, arg: string) {
  if (arg.startsWith("login_")) {
    const code = arg.slice(6);
    let [c] = await sql`select code from phsar.tg_codes where code = ${code} and kind = 'login' and used_at is null and expires_at > now()`;
    if (!c) { await new Promise((r) => setTimeout(r, 1500)); [c] = await sql`select code from phsar.tg_codes where code = ${code} and kind = 'login' and used_at is null and expires_at > now()`; }
    if (!c) return send(chat, TX("តំណចូលគណនីនេះផុតកំណត់ហើយ។ ត្រឡប់ទៅ phsar.asia ហើយចុច <b>Continue with Telegram</b> ម្តងទៀត។",
      "This sign-in link has expired. Go back to phsar.asia and tap <b>Continue with Telegram</b> again."), MENU);
    return send(chat, TX("🔐 <b>ចូលគណនី PHSAR.ASIA?</b>\nចុច <b>បញ្ជាក់</b> លុះត្រាតែអ្នកទើបតែចុច “Continue with Telegram” នៅលើ phsar.asia ដោយខ្លួនឯង។",
      "🔐 <b>Sign in to PHSAR.ASIA?</b>\nTap <b>Confirm</b> only if you just tapped “Continue with Telegram” on phsar.asia yourself."),
      ik([[["✅ បញ្ជាក់ · Confirm", "login:" + code]], [["✖ មិនមែនខ្ញុំទេ · It wasn't me", "login_no:" + code]]]));
  }
  if (arg.startsWith("link_")) {
    const code = arg.slice(5);
    let [c] = await sql`select user_id from phsar.tg_codes where code = ${code} and kind = 'link' and used_at is null and expires_at > now()`;
    if (!c) { await new Promise((r) => setTimeout(r, 1500)); [c] = await sql`select user_id from phsar.tg_codes where code = ${code} and kind = 'link' and used_at is null and expires_at > now()`; }
    if (!c) return send(chat, TX("តំណនេះផុតកំណត់ហើយ។ បើកគណនីរបស់អ្នកនៅ phsar.asia ហើយចុច <b>Connect Telegram</b> ម្តងទៀត។",
      "This link has expired. Open your account on phsar.asia and tap <b>Connect Telegram</b> again."), MENU);
    await sql`update phsar.tg_users set user_id = null where user_id = ${c.user_id} and tg_id <> ${u.tg_id}`;
    await sql`update phsar.tg_users set user_id = ${c.user_id}, notify = true where tg_id = ${u.tg_id}`;
    await sql`update phsar.tg_codes set used_at = now(), tg_id = ${u.tg_id}, confirmed_at = now() where code = ${code}`;
    await sql`insert into phsar.account_alerts (user_id, telegram) values (${c.user_id}, ${u.username || String(u.tg_id)})
      on conflict (user_id) do update set telegram = excluded.telegram`;
    return send(chat, TX("✅ <b>Telegram ត្រូវបានភ្ជាប់ជាមួយគណនី PHSAR.ASIA របស់អ្នកហើយ។</b>\nអ្នកនឹងទទួលការជូនដំណឹងនៅទីនេះ ហើយអាចគ្រប់គ្រងការផ្សាយរបស់អ្នកតាម 📋 <b>ការផ្សាយរបស់ខ្ញុំ</b>។",
      "✅ <b>Telegram is connected to your PHSAR.ASIA account.</b>\nYou will get your alerts here, and you can manage your listings with 📋 <b>My listings</b>."), MENU);
  }
  if (arg.startsWith("pa_")) {
    const l = await getListing({ code: arg.slice(3) });
    if (!l) return send(chat, TX("នេះជាការផ្សាយគំរូ ដូច្នេះមិនមានការជូនដំណឹងពីតម្លៃទេ។ ចុច 🔎 <b>ស្វែងរក</b> ដើម្បីមើលការផ្សាយពិតៗ។",
      "This is an example listing, so there is no price alert for it. Tap 🔎 <b>Browse</b> to see real listings."), MENU);
    await sql`insert into phsar.price_alerts (listing_id, telegram, tg_id) values (${l.id}, ${String(u.tg_id)}, ${u.tg_id}) on conflict do nothing`;
    const p = money(l.price, l.currency, l.price_unit), t = esc(l.title);
    return send(chat, TX(`🔔 <b>បានបើកការជូនដំណឹងពីតម្លៃ</b> សម្រាប់ “${t}” (ឥឡូវ ${p})។\nយើងនឹងផ្ញើសារមកទីនេះភ្លាមៗពេលតម្លៃចុះ។`,
      `🔔 <b>Price alert is on</b> for “${t}” (now ${p}).\nWe message you here the moment it gets cheaper.`) + `\n\n${view(l.code)}`,
      ik([[["🔕 បិទការជូនដំណឹងនេះ · Stop this alert", "pa_off:" + l.code]]]));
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
// the bottom menu (Khmer · English labels; old English-only keyboards still work – matched by the emoji)
const isBtn = (t: string, emoji: string, cmd: string) => t === cmd || t.startsWith(emoji);
async function onMessage(m: any) {
  const chat = m.chat.id;
  if (m.chat.type !== "private") return;
  const u = await touch(m.from);
  const text: string = (m.text || "").trim();
  const d = u.state?.post;
  const wait = u.state?.wait;

  if (text.startsWith("/start")) { await setState(u.tg_id, {}); return onStart(chat, u, text.split(/\s+/)[1] || ""); }
  if (isBtn(text, "➕", "/post")) return startPost(chat, u);
  if (isBtn(text, "📋", "/my")) { await setState(u.tg_id, {}); return myListings(chat, u); }
  if (isBtn(text, "🔔", "/alerts")) return alerts(chat, u);
  if (isBtn(text, "🔎", "/browse")) return browse(chat);
  if (isBtn(text, "📢", "/channel")) {
    const ch = (await cfg()).channel.replace(/^@/, "");
    return send(chat, "📢 រាល់ការផ្សាយថ្មីត្រូវបានផ្សាយក្នុងឆានែលរបស់យើង។\nEvery new listing goes to our channel.", ik([[["ចូលឆានែល · Join @" + ch, `https://t.me/${ch}`]]]));
  }
  if (isBtn(text, "💬", "/support") || text === "/help")
    return send(chat, TX("💬 <b>ត្រូវការជំនួយ?</b> សរសេរមកក្រុមការងាររបស់យើង – យើងឆ្លើយតបលឿន។", "💬 <b>Need help?</b> Write to our team – we answer fast."),
      ik([[["ផ្ញើសារ · Message @" + SUPPORT, `https://t.me/${SUPPORT}`]], [["ទំព័រជំនួយ · Help page", `${SITE}/support?topic=telegram`]]]));
  if (text === "/cancel") { await setState(u.tg_id, {}); return send(chat, "បានបោះបង់ · Cancelled.", MENU); }

  // waiting for a new price (My listings → Change price)
  if (wait?.price) {
    const p = Number(text.replace(/[^\d.]/g, ""));
    if (!p) return send(chat, "សូមវាយតម្លៃថ្មីជាលេខ ឧ. <code>790</code>។\nPlease type the new price as a number, e.g. <code>790</code>.");
    const l = await ownListing(u, wait.price);
    await setState(u.tg_id, {});
    if (!l) return send(chat, "រកមិនឃើញការផ្សាយនោះទេ។\nThat listing was not found.", MENU);
    await sql`update phsar.listings set old_price = case when ${p} < price then price else null end, price = ${p} where id = ${l.id}`;
    const t = esc(l.title), np = money(p, l.currency);
    return send(chat, `✅ តម្លៃថ្មីសម្រាប់ “${t}”: <b>${np}</b>\nNew price for “${t}”: <b>${np}</b>` +
      (Number(l.price) > p ? "\n\n📉 អ្នកដែលបើកការជូនដំណឹងពីតម្លៃនឹងទទួលបានសារឥឡូវនេះ។\nEveryone with a price alert gets a message now." : ""), MENU);
  }

  if (d) {
    // photos (albums arrive as several messages)
    if (m.photo?.length) {
      const big = m.photo[m.photo.length - 1];
      const path = await savePhoto(u, big.file_id, big.file_unique_id);
      if (!path) return send(chat, "មិនអាចរក្សាទុករូបភាពនេះបានទេ – សូមផ្ញើម្តងទៀត។\nThat photo could not be saved – please send it again.");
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
      await send(chat, `📸 បានរក្សាទុករូបភាព ${n}។ ផ្ញើបន្ថែម ឬចុច <b>បន្ទាប់</b>។\n${n} photo${n > 1 ? "s" : ""} saved. Send more, or tap <b>Next</b>.`,
        ik([[["បន្ទាប់ ▶ · Next", "p:next"]], [CANCEL]]));
      return;
    }
    if (m.contact && d.step === "phone") { d.phone = String(m.contact.phone_number).replace(/[^\d+]/g, ""); if (!d.phone.startsWith("+")) d.phone = "+" + d.phone; return ask(chat, u, d); }
    if (!text) return;
    switch (d.step) {
      case "photos": { const c = parseCaption(text); Object.assign(d, c); await setState(u.tg_id, { post: d });
        return send(chat, "📸 សូមផ្ញើរូបភាពយ៉ាងតិច 1 – ការប្រកាសដោយគ្មានរូបភាពមិនអាចធ្វើបានទេ។\nPlease send at least 1 photo – a listing can't go out without one.", ik([[CANCEL]])); }
      case "title": if (text.length < 3) return send(chat, "សូមសរសេរឲ្យវែងជាងនេះបន្តិច (យ៉ាងតិច 3 អក្សរ)។\nA bit longer please (at least 3 letters)."); d.title = text.slice(0, 140); return ask(chat, u, d);
      case "price": {
        const khr = /៛|riel|khr|រៀល/i.test(text), p = Number(text.replace(/[^\d.]/g, ""));
        if (!p && !/^0+$/.test(text)) return send(chat, "សូមវាយតម្លៃជាលេខ ឧ. <code>850</code>។\nPlease type the price as a number, e.g. <code>850</code>.");
        d.price = p || null; d.currency = khr ? "KHR" : "USD"; return ask(chat, u, d);
      }
      case "city": d.city = text.slice(0, 60); return ask(chat, u, d);
      case "desc": d.desc = text.slice(0, 8000); return ask(chat, u, d);
      case "phone": {
        if (/^⏭|^skip|រំលង/i.test(text)) { d.phone = null; return ask(chat, u, d); }
        const ph = text.replace(/[\s()-]/g, "");
        if (!/^\+?[0-9]{8,15}$/.test(ph)) return send(chat, "នេះមិនមែនជាលេខទូរស័ព្ទទេ។ ឧទាហរណ៍៖ <code>+85512345678</code> – ឬចុច រំលង។\nThat doesn't look like a phone number. Example: <code>+85512345678</code> – or tap Skip.");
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
    if (no) {
      await sql`update phsar.tg_codes set used_at = now() where code = ${code} and kind = 'login'`; await ack("បានបោះបង់ · Cancelled");
      return tg("editMessageText", { chat_id: chat, message_id: q.message.message_id, text: "បានបោះបង់ការចូលគណនី។ គ្មានអ្វីកើតឡើងចំពោះគណនីរបស់អ្នកទេ។\nSign-in cancelled. Nothing happened to your account." });
    }
    await ensureAccount(u);
    const [c] = await sql`update phsar.tg_codes set confirmed_at = now(), tg_id = ${u.tg_id}
      where code = ${code} and kind = 'login' and used_at is null and expires_at > now() returning code`;
    await ack(c ? "✅" : "⌛");
    return tg("editMessageText", { chat_id: chat, message_id: q.message.message_id, parse_mode: "HTML",
      text: c ? TX("✅ <b>អ្នកបានចូលគណនីហើយ។</b>\nគ្រាន់តែត្រឡប់ទៅកម្មវិធីរុករករបស់អ្នក – ទំព័រ PHSAR.ASIA បានចូលគណនីឲ្យអ្នករួចហើយ។ មិនចាំបាច់ចុចអ្វីនៅទីនេះទេ។",
        "✅ <b>You are signed in.</b>\nJust switch back to your browser – the PHSAR.ASIA page has already signed you in. No need to tap anything here.")
        : "តំណនេះផុតកំណត់ហើយ។ ចុច Continue with Telegram នៅលើ phsar.asia ម្តងទៀត។\nThis sign-in link has expired. Tap Continue with Telegram on phsar.asia again." });
  }
  if (data.startsWith("pa_off:")) {
    await sql`delete from phsar.price_alerts a using phsar.listings l where l.id = a.listing_id and l.code = ${data.slice(7)} and a.tg_id = ${u.tg_id}`;
    await ack("🔕"); return send(chat, "🔕 បានបិទការជូនដំណឹងពីតម្លៃ។\nPrice alert turned off.", MENU);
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
    await ack(data === "f:toggle" ? (nu.notify ? "🔔 បើក · On" : "🔕 បានផ្អាក · Paused") : "✅ បានរក្សាទុក · Saved");
    return alerts(chat, nu, q.message?.text?.startsWith("🔔") ? q.message.message_id : undefined);
  }
  if (data.startsWith("l:")) {
    const [, act, code] = data.split(":");
    const l = await ownListing(u, code);
    if (!l) { await ack("រកមិនឃើញ · Not found"); return; }
    if (act === "price") {
      await setState(u.tg_id, { wait: { price: code } }); await ack();
      const t = esc(l.title), p = money(l.price, l.currency);
      return send(chat, `💰 វាយតម្លៃថ្មីសម្រាប់ “${t}” (បច្ចុប្បន្ន ${p})៖\nType the new price for “${t}” (now ${p}):`);
    }
    if (["sold", "hidden", "active"].includes(act)) {
      await sql`update phsar.listings set status = ${act} where id = ${l.id}`;
      const lbl = { sold: "✅ លក់ហើយ · Sold", hidden: "⏸ បានលាក់ · Hidden", active: "🟢 កំពុងផ្សាយ · Active" }[act]!;
      await ack(lbl);
      return tg("editMessageReplyMarkup", { chat_id: chat, message_id: q.message.message_id, ...ik([[[lbl, "m:my:0"]], [["📋 ការផ្សាយរបស់ខ្ញុំ · My listings", "m:my:0"]]]) });
    }
  }
  if (data.startsWith("p:")) {
    const [, a, v] = data.split(":");
    if (!u.state?.post && a !== "cancel") { await ack(); return startPost(chat, u); }
    await ack();
    switch (a) {
      case "cancel": await setState(u.tg_id, {}); return send(chat, "បានបោះបង់ – មិនមានអ្វីត្រូវបានផ្សាយទេ។\nCancelled – nothing was posted.", MENU);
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
          console.error(e);
          return send(chat, `សូមអភ័យទោស មិនអាចរក្សាទុកការផ្សាយបានទេ។ សូមចុច ផ្សាយ ម្តងទៀត ឬសរសេរមក @${SUPPORT}។\nSorry, the listing could not be saved. Please tap Publish again or write to @${SUPPORT}.`);
        }
      }
    }
  }
  await ack();
}

// ---------- outbox: channel, followers, price drops ----------
async function tick() {
  const c = await cfg(true);
  if (!c.t) return { ok: false, error: "no bot" };
  // 2026-12-23 fix (owner: "tg-ben többszörösen szerepel a hirdetés"): several ticks run at once when many listings are
  // inserted together – a job is now leased for 3 minutes (claimed_at), so no other tick takes it while it is being sent.
  const jobs = await sql`update phsar.tg_outbox set tries = tries + 1, claimed_at = now() where id in (
      select id from phsar.tg_outbox where done_at is null and tries < 5
        and (claimed_at is null or claimed_at < now() - interval '3 minutes')
      order by id limit 15 for update skip locked) returning *`;
  let done = 0;
  for (const j of jobs) {
    try {
      // email: welcome email to Google / email sign-ups the bot can't reach (owner 2026-12-22), sent through Resend
      if (j.kind === "email") {
        const key = Deno.env.get("RESEND_API_KEY");
        if (!key) { await sql`update phsar.tg_outbox set done_at = now(), error = 'no RESEND_API_KEY' where id = ${j.id}`; continue; }
        const r = await fetch("https://api.resend.com/emails", {
          method: "POST", headers: { Authorization: `Bearer ${key}`, "Content-Type": "application/json" },
          body: JSON.stringify({ from: `PHSAR.ASIA <${Deno.env.get("FROM_PHSAR") || "system@phsar.asia"}>`, to: [String(j.payload?.to)],
            subject: String(j.payload?.subject || "PHSAR.ASIA"), html: String(j.payload?.html || ""), text: String(j.payload?.text || "") }),
          signal: AbortSignal.timeout(15000),
        });
        if (!r.ok) throw new Error("email: " + r.status + " " + (await r.text()).slice(0, 200));
        await sql`update phsar.tg_outbox set done_at = now(), error = null where id = ${j.id}`;
        done++; continue;
      }
      // owner_alert: to the owner (new account / listing / $10 gift); dm: one message to one person (welcome nudge, 2026-12-22)
      if (j.kind === "owner_alert" || j.kind === "dm") {
        const to = j.kind === "dm" ? j.payload?.chat : c.owner;
        if (!to) { await sql`update phsar.tg_outbox set done_at = now(), error = 'no chat' where id = ${j.id}`; continue; }
        const kb = Array.isArray(j.payload?.rows) ? ik(j.payload.rows) : j.payload?.url ? ik([[[String(j.payload?.button || "🔎 Open"), String(j.payload.url)]]]) : {};
        const r = await send(to, String(j.payload?.text || ""), kb);
        if (!r.ok && j.kind === "dm" && /blocked|deactivated|not found/i.test(r.description || "")) {
          await sql`update phsar.tg_users set blocked = true where tg_id = ${to}`;
          await sql`update phsar.tg_outbox set done_at = now(), error = ${r.description || "blocked"} where id = ${j.id}`; continue;
        }
        if (!r.ok) throw new Error(j.kind + ": " + (r.description || "failed"));
        await sql`update phsar.tg_outbox set done_at = now(), error = null where id = ${j.id}`;
        done++; continue;
      }
      // delete (owner 2026-12-25, a listing with someone's ID card): a deleted listing's channel post and its photos go too
      if (j.kind === "delete") {
        for (const m of (Array.isArray(j.payload?.msgs) ? j.payload.msgs : [])) {
          const r = await tg("deleteMessage", { chat_id: c.channel, message_id: Number(m) });
          if (!r.ok && !/not found|can't be deleted|MESSAGE_ID_INVALID/i.test(r.description || "")) throw new Error("delete: " + (r.description || "failed"));
        }
        const ph = (Array.isArray(j.payload?.photos) ? j.payload.photos : []).filter((x: unknown) => typeof x === "string" && x);
        if (ph.length) {
          const r = await srvFetch("/storage/v1/object/phsar-photos", { method: "DELETE", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ prefixes: ph }) });
          if (!r.ok) throw new Error("photos: " + r.status + " " + (await r.text()).slice(0, 200));
        }
        await sql`update phsar.tg_outbox set done_at = now(), error = null where id = ${j.id}`;
        done++; continue;
      }
      const l = await getListing({ id: j.listing_id });
      // rewrite a post already in the channel
      if (j.kind === "refresh") {
        if (l?.tg_message_id && l.status === "active") {
          const b = { chat_id: c.channel, message_id: l.tg_message_id, parse_mode: "HTML", ...listingButtons(l) };
          let r = await tg("editMessageCaption", { ...b, caption: listingCaption(l) });
          if (!r.ok && /no caption/i.test(r.description || "")) r = await tg("editMessageText", { ...b, text: listingCaption(l) });
          if (!r.ok && !/not modified/i.test(r.description || "")) throw new Error("refresh: " + (r.description || "failed"));
        }
        await sql`update phsar.tg_outbox set done_at = now(), error = null where id = ${j.id}`;
        done++; continue;
      }
      if (!l || l.status !== "active") { await sql`update phsar.tg_outbox set done_at = now(), error = 'not active' where id = ${j.id}`; continue; }
      if (j.kind === "new_listing") {
        // claim the listing first (atomic) – a listing can go to the channel only once, whatever runs in parallel
        const [mine] = await sql`update phsar.listings set tg_posted_at = now() where id = ${l.id} and tg_posted_at is null returning id`;
        if (mine) {
          const r = await sendListing(c.channel, l);
          if (r.ok) await sql`update phsar.listings set tg_message_id = ${r.result.message_id} where id = ${l.id}`;
          else { await sql`update phsar.listings set tg_posted_at = null where id = ${l.id}`; if (j.tries < 5) throw new Error("channel: " + (r.description || "failed")); }
          const fol = await sql`select tg_id from phsar.tg_users where notify and not blocked and ${l.category} = any(follows)
            and (user_id is distinct from ${l.owner}) limit 2000`;
          for (const f of fol) await dm(f.tg_id, () => sendListing(f.tg_id, l, `🆕 <b>ថ្មីក្នុង${km(l.category)} · New in ${esc(l.category)}</b>`));
          const [own] = await sql`select tg_id from phsar.tg_users where user_id = ${l.owner} and not blocked`;
          const t = esc(l.title);
          if (own) await dm(own.tg_id, () => send(own.tg_id, `📢 ការផ្សាយ “${t}” របស់អ្នកឥឡូវនេះមាននៅក្នុងឆានែល PHSAR.ASIA ហើយ។\nYour listing “${t}” is now in the PHSAR.ASIA channel.\n\n${view(l.code)}`));
        }
      } else if (j.kind === "price_drop") {
        const was = j.payload?.was;
        const head = `📉 <b>ចុះតម្លៃ! · Price drop!</b>\n${money(was, l.currency)} → <b>${money(l.price, l.currency, l.price_unit)}</b>`;
        const to = await sql`select distinct t.tg_id from phsar.tg_users t where not t.blocked and t.notify and (
            t.tg_id in (select a.tg_id from phsar.price_alerts a where a.listing_id = ${l.id})
            or (t.user_id is not null and t.user_id in (select f.user_id from phsar.favorites f where f.listing_id = ${l.id})
                and coalesce((select 'price' = any(coalesce(aa.kinds, array['price'])) from phsar.account_alerts aa where aa.user_id = t.user_id), true)))
          and t.user_id is distinct from ${l.owner}`;
        for (const t of to) await dm(t.tg_id, () => sendListing(t.tg_id, l, head));
        if (l.tg_message_id) await tg("editMessageCaption", { chat_id: c.channel, message_id: l.tg_message_id, caption: listingCaption(l, "📉 <b>តម្លៃថ្មីទាបជាងមុន · New lower price</b>"), parse_mode: "HTML", ...listingButtons(l) });
      }
      await sql`update phsar.tg_outbox set done_at = now(), error = null where id = ${j.id}`;
      done++;
    } catch (e) {
      await sql`update phsar.tg_outbox set error = ${String((e as Error).message || e).slice(0, 300)}, claimed_at = null where id = ${j.id}`;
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
  const r = await srvFetch("/auth/v1/admin/generate_link", {
    method: "POST", headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ type: "magiclink", email: t.email }),
  });
  const d = await r.json();
  const hash = d?.properties?.hashed_token || d?.hashed_token;
  if (!r.ok || !hash) return json({ ok: false, error: "link" }, 500);
  await sql`update phsar.tg_codes set used_at = now() where code = ${code}`;
  return json({ ok: true, token_hash: hash });
}

// ---------- admin ----------
// admin = the admin key (old /admin?k= link) OR a signed-in admin account (owner 2026-12-23: the admin panel opens for a
// signed-in admin – the Telegram bot card then sends the person's session instead of a key)
async function isAdmin(k: string, req: Request) {
  if (k) { const [r] = await sql`select phsar.is_admin(${k}) ok`; if (r?.ok) return true; }
  const email = await sessionEmail(req);
  if (!email) return false;
  const [a] = await sql`select exists (select 1 from phsar.admins where email = lower(${email})) ok`;
  return !!a?.ok;
}
async function adminStatus() {
  const c = await cfg(true);
  const [n] = await sql`select (select count(*) from phsar.tg_users)::int users, (select count(*) from phsar.tg_users where user_id is not null)::int linked,
      (select count(*) from phsar.listings where tg_posted_at is not null)::int posted, (select count(*) from phsar.tg_outbox where done_at is null)::int waiting,
      (select error from phsar.tg_outbox where error is not null order by id desc limit 1) last_error`;
  let hook: any = null, chan: any = null;
  if (c.t) {
    hook = (await tg("getWebhookInfo", {})).result || null;
    const me = await tg("getMe", {});
    if (me.ok) {
      const cm = await tg("getChatMember", { chat_id: c.channel, user_id: me.result.id });
      chan = cm.ok ? cm.result.status : (cm.description || "not found");
      await sql`update phsar.tg_config set channel_ok = ${cm.ok && ["administrator", "creator"].includes(cm.result.status)} where id = 1`;
    }
  }
  return { ok: true, on: !!c.t, bot: c.bot, channel: c.channel, channel_status: chan,
    webhook: hook ? { url: hook.url === FN_URL, pending: hook.pending_update_count, error: hook.last_error_message || null } : null, ...n };
}
async function adminSetup(bt: string, channel?: string) {
  bt = (bt || "").trim();
  if (!/^\d{5,15}:[\w-]{30,50}$/.test(bt)) return json({ ok: false, error: "This is not what BotFather sent. Copy the whole code (numbers:letters)." });
  const me = await tg("getMe", {}, bt);
  if (!me.ok) return json({ ok: false, error: "Telegram did not accept this code." });
  const c = await cfg(true);
  const ch = channel ? (channel.trim().startsWith("@") || channel.trim().startsWith("-") ? channel.trim() : "@" + channel.trim().replace(/^https?:\/\/t\.me\//, "")) : c.channel;
  const wh = await setHook(bt);
  if (!wh.ok) return json({ ok: false, error: "Webhook: " + (wh.description || "failed") });
  await saveBot(bt, me.result, ch);
  dropCfg();
  await meta(bt);
  return json(await adminStatus());
}

// ---------- entry ----------
Deno.serve(async (req) => {
  if (req.method === "OPTIONS") return new Response("ok", { headers: cors });
  const a = new URL(req.url).searchParams.get("a");
  try {
    if (!a) {
      if (!(await isHook(req))) return new Response("no", { status: 401 });
      const up = await req.json();
      meta().catch(() => {});
      if (up.message) await onMessage(up.message);
      else if (up.callback_query) await onCallback(up.callback_query);
      else if (up.my_chat_member?.chat?.type === "private" && up.my_chat_member.new_chat_member?.status === "kicked")
        await sql`update phsar.tg_users set blocked = true where tg_id = ${up.my_chat_member.chat.id}`;
      return new Response("ok");
    }
    if (a === "tick") {
      if (!(await isCron(req))) return new Response("no", { status: 401 });
      return json(await tick());
    }
    const b = req.method === "POST" ? await req.json().catch(() => ({})) : {};
    if (a === "login") return await login(b.code);
    if (a.startsWith("admin_")) {
      if (!(await isAdmin(b.k, req))) return json({ ok: false, error: "not admin" }, 403);
      if (a === "admin_status") return json(await adminStatus());
      if (a === "admin_setup") return await adminSetup(b.token, b.channel);
      if (a === "admin_test") {
        const c = await cfg(true);
        const r = await send(c.channel, TX("✅ PHSAR.ASIA bot ត្រូវបានភ្ជាប់ជាមួយឆានែលនេះ។ ការផ្សាយថ្មីៗនឹងបង្ហាញនៅទីនេះដោយស្វ័យប្រវត្តិ។",
          "✅ PHSAR.ASIA bot is connected to this channel. New listings will appear here automatically."));
        return json({ ok: r.ok, error: r.ok ? null : r.description });
      }
    }
    return json({ ok: false, error: "unknown" }, 400);
  } catch (e) {
    console.error(e);
    return a ? json({ ok: false, error: "server" }, 500) : new Response("ok");
  }
});
