// Server-only helpers for phsar-telegram: Supabase service calls and the Telegram Bot API.
const URL0 = Deno.env.get("SUPABASE_URL")!;
const KEY = Deno.env.get("SUPABASE_SERVICE_ROLE_KEY")!;
export function srvFetch(path: string, init: RequestInit & { headers?: Record<string, string> }) {
  return fetch(URL0 + path, { ...init, headers: { ...(init.headers || {}), apikey: KEY, Authorization: "Bearer " + KEY } });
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
