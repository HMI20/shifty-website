// Cloudflare Pages Function: POST /api/lead
//
// The website is static, so a bot check needs this one piece of server code. With Cloudflare
// Turnstile switched on (TURNSTILE_SITE_KEY at build time), the forms post here instead of
// straight to the database. This function checks the Turnstile token with Cloudflare, and
// stores the lead through lead_submit() (the app's migration 0042), which refuses more than
// 5 messages an hour from one address (the count starts again at midnight UTC, with the new
// hash). After 0043 this is the only way into `leads`.
//
// The visitor's IP address is never stored: the database gets a keyed hash of it that is
// different every day, and drops it after a day. (An IPv6 visitor counts per /64 network,
// because one connection can use any address in it.)
//
// Secrets, set in the Pages project (Settings → Variables and secrets), never in the code:
//   TURNSTILE_SECRET_KEY        the widget's secret key
//   SUPABASE_SERVICE_ROLE_KEY   a Supabase secret key (sb_secret_…, or the older service_role key)
// Optional: SUPABASE_URL (defaults to the project below).
// Without the two secrets it answers 503 and stores nothing.
const SUPABASE_URL = "https://lldzwktvaxjeajvwrvfq.supabase.co";
const VERIFY_URL = "https://challenges.cloudflare.com/turnstile/v0/siteverify";
const LIMITS = { name: 120, company: 160, email: 200, phone: 40, employees: 20, message: 2000, topic: 40, lang: 5, page: 200 };

/** New secret keys (sb_secret_…) go in `apikey` only; the older service_role key is a JWT and needs both. */
const serviceHeaders = (key) => ({ apikey: key, ...(key.startsWith("sb_") ? {} : { Authorization: `Bearer ${key}` }) });

/** What one visitor counts as: the IPv4 address, or the first half (/64) of an IPv6 one. */
export function network(ip) {
  if (!ip.includes(":")) return ip;
  const [head, tail] = ip.toLowerCase().split("::");
  const a = head ? head.split(":") : [];
  if (tail !== undefined) { const b = tail ? tail.split(":") : []; while (a.length + b.length < 8) a.push("0"); a.push(...b); }
  return a.slice(0, 4).map((x) => x.replace(/^0+(?=.)/, "")).join(":") + "::/64";
}
export async function ipHash(ip, secret, day = new Date().toISOString().slice(0, 10)) {
  const enc = new TextEncoder();
  const key = await crypto.subtle.importKey("raw", enc.encode(secret), { name: "HMAC", hash: "SHA-256" }, false, ["sign"]);
  const mac = new Uint8Array(await crypto.subtle.sign("HMAC", key, enc.encode(`lead-ip|${day}|${network(ip)}`)));
  return Array.from(mac, (b) => b.toString(16).padStart(2, "0")).join("");
}

const json = (status, body) => new Response(JSON.stringify(body), { status, headers: { "Content-Type": "application/json", "Cache-Control": "no-store" } });

export async function onRequestPost({ request, env }) {
  if (!env.TURNSTILE_SECRET_KEY || !env.SUPABASE_SERVICE_ROLE_KEY) return json(503, { error: "not_configured" });
  // only our own pages post here
  const origin = request.headers.get("Origin");
  if (origin && new URL(origin).host !== new URL(request.url).host) return json(403, { error: "origin" });
  const raw = await request.text();
  if (raw.length > 10_000) return json(413, { error: "too_large" });
  let body;
  try { body = JSON.parse(raw); } catch { return json(400, { error: "bad_json" }); }
  if (!body || typeof body !== "object" || Array.isArray(body)) return json(400, { error: "bad_json" });
  // the field people don't see: only a bot fills it. It hears "stored" and nothing is.
  if (typeof body.website === "string" && body.website) return json(201, { ok: true });
  const token = typeof body.token === "string" ? body.token : "";
  if (!token || token.length > 2048) return json(400, { error: "no_token" });

  // only the fields the form has, as text, cut to the database's lengths
  const lead = {};
  for (const [k, max] of Object.entries(LIMITS)) lead[k] = typeof body[k] === "string" ? body[k].trim().slice(0, max) : "";
  if (!lead.name || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(lead.email)) return json(400, { error: "invalid" });

  const form = new URLSearchParams({ secret: env.TURNSTILE_SECRET_KEY, response: token });
  const ip = request.headers.get("CF-Connecting-IP");
  if (ip) form.set("remoteip", ip);
  let verdict;
  try {
    verdict = await (await fetch(VERIFY_URL, { method: "POST", body: form })).json();
  } catch {
    return json(502, { error: "verify_unreachable" });
  }
  if (!verdict?.success) return json(403, { error: "bot_check_failed" });

  const res = await fetch(`${env.SUPABASE_URL || SUPABASE_URL}/rest/v1/rpc/lead_submit`, {
    method: "POST",
    headers: { ...serviceHeaders(env.SUPABASE_SERVICE_ROLE_KEY), "Content-Type": "application/json", "User-Agent": "rosterzo-website" },
    // no address (never on Cloudflare): everyone without one shares one limit
    body: JSON.stringify({ p_lead: lead, p_ip_hash: await ipHash(ip || "unknown", env.SUPABASE_SERVICE_ROLE_KEY) }),
  });
  if (!res.ok) {
    const why = await res.text().catch(() => "");
    return /LEADS_(TOO_MANY|BUSY)/.test(why) ? json(429, { error: "too_many" }) : json(502, { error: "not_saved" });
  }
  return json(201, { ok: true });
}

// Anything but POST.
export const onRequest = () => json(405, { error: "method" });
