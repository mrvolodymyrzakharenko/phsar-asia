// Server-only helpers for phsar-telegram: Supabase service calls and the Telegram Bot API.
const URL0 = Deno.env.get("SUPABASE_URL")!;
const KEY = Deno.env.get("SUPABASE_SERVICE_ROLE_KEY")!;
export function srvFetch(path: string, init: RequestInit & { headers?: Record<string, string> }) {
  return fetch(URL0 + path, { ...init, headers: { ...(init.headers || {}), apikey: KEY, Authorization: "Bearer " + KEY } });
}
export async function tgCall(t: string, method: string, body: unknown) {
  const r = await fetch("https://api.telegram.org/bot" + t + "/" + method, { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify(body) });
  return await r.json().catch(() => ({ ok: false }));
}
export function tgFile(t: string, path: string) {
  return fetch("https://api.telegram.org/file/bot" + t + "/" + path);
}
