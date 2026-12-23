// Server-only helpers for phsar-telegram: database, bot settings, Supabase service calls and the Telegram Bot API.
import postgres from "https://deno.land/x/postgresjs@v3.4.5/mod.js";
const URL0 = Deno.env.get("SUPABASE_URL")!;
const KEY = Deno.env.get("SUPABASE_SERVICE_ROLE_KEY")!;
export const FN_URL = URL0 + "/functions/v1/phsar-telegram";
export const sql = postgres(Deno.env.get("SUPABASE_DB_URL")!, { prepare: false, max: 3, idle_timeout: 20 });

// e-mail of the signed-in person who called (Authorization: Bearer <their session>), or null
export async function sessionEmail(req: Request): Promise<string | null> {
  const h = req.headers.get("authorization") || "";
  if (!/^Bearer\s+ey/.test(h)) return null;
  const r = await fetch(URL0 + "/auth/v1/user", { headers: { apikey: KEY, Authorization: h } }).catch(() => null);
  if (!r || !r.ok) return null;
  const u = await r.json().catch(() => null);
  return u?.email ? String(u.email) : null;
}
export function srvFetch(path: string, init: RequestInit & { headers?: Record<string, string> }) {
  return fetch(URL0 + path, { ...init, headers: { ...(init.headers || {}), apikey: KEY, Authorization: "Bearer " + KEY } });
}

// bot settings (phsar.tg_config): t = bot token, bot = username, channel
export type Cfg = { t: string | null; bot: string | null; channel: string; hook: string; cron: string; owner: string | null };
let cache: { at: number; c: Cfg } | null = null;
export async function cfg(fresh = false): Promise<Cfg> {
  if (!fresh && cache && Date.now() - cache.at < 30000) return cache.c;
  const [r] = await sql`select bot_token, bot_username, channel, webhook_secret, cron_secret, owner_chat from phsar.tg_config where id = 1`;
  cache = { at: Date.now(), c: { t: r.bot_token, bot: r.bot_username, channel: r.channel, hook: r.webhook_secret, cron: r.cron_secret, owner: r.owner_chat ? String(r.owner_chat) : null } };
  return cache.c;
}
export const dropCfg = () => { cache = null; };
export async function isHook(req: Request) { const c = await cfg(); return !!c.t && req.headers.get("x-telegram-bot-api-secret-token") === c.hook; }
export async function isCron(req: Request) { const c = await cfg(true); return req.headers.get("x-phsar-cron") === c.cron; }
export async function saveBot(t: string, me: any, channel: string) {
  await sql`update phsar.tg_config set bot_token = ${t}, bot_username = ${me.username}, bot_name = ${me.first_name}, channel = ${channel}, updated_at = now() where id = 1`;
  cache = null;
}
export async function setHook(t: string) {
  const c = await cfg(true);
  return tgCall(t, "setWebhook", { url: FN_URL, secret_token: c.hook, allowed_updates: ["message", "callback_query", "my_chat_member"], drop_pending_updates: true });
}

// Telegram turns every "phsar.asia" in a text into a link, and a tap opens ANOTHER browser tab (owner 2026-12-21: "új lapon nyitja
// meg"). Plain mentions get an invisible word-joiner so they stay text; real links (https://phsar.asia/…, buttons) still work.
const noLink = (s: unknown) => typeof s === "string" ? s.replace(/(^|[^\/\w.-])(phsar)\.(asia)(?![\w\/])/gi, "$1$2\u2060.$3") : s;
export async function tgCall(t: string, method: string, body: Record<string, unknown>) {
  if (body && typeof body === "object") { if ("text" in body) body.text = noLink(body.text); if ("caption" in body) body.caption = noLink(body.caption); }
  const r = await fetch("https://api.telegram.org/bot" + t + "/" + method, { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify(body) });
  return await r.json().catch(() => ({ ok: false }));
}
export function tgFile(t: string, path: string) {
  return fetch("https://api.telegram.org/file/bot" + t + "/" + path);
}
