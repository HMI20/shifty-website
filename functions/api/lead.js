// Cloudflare Pages Function: POST /api/lead
//
// The website is static, so a bot check needs this one piece of server code. With Cloudflare
// Turnstile switched on (TURNSTILE_SITE_KEY at build time), the forms post here instead of
// straight to the database. This function checks the Turnstile token with Cloudflare and
// only then stores the lead.
//
// Secrets, set in the Pages project (Settings → Variables and secrets), never in the code:
//   TURNSTILE_SECRET_KEY        the widget's secret key
//   SUPABASE_SERVICE_ROLE_KEY   lets this function insert once the public insert right on
//                               `leads` is taken away (the step that makes the check binding)
// Optional: SUPABASE_URL (defaults to the project below).
// Without the two secrets it answers 503 and stores nothing.
const SUPABASE_URL = "https://lldzwktvaxjeajvwrvfq.supabase.co";
const VERIFY_URL = "https://challenges.cloudflare.com/turnstile/v0/siteverify";
const LIMITS = { name: 120, company: 160, email: 200, phone: 40, employees: 20, message: 2000, topic: 40, lang: 5, page: 200 };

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

  const res = await fetch(`${env.SUPABASE_URL || SUPABASE_URL}/rest/v1/leads`, {
    method: "POST",
    headers: {
      apikey: env.SUPABASE_SERVICE_ROLE_KEY, Authorization: `Bearer ${env.SUPABASE_SERVICE_ROLE_KEY}`,
      "Content-Type": "application/json", Prefer: "return=minimal",
    },
    body: JSON.stringify(lead),
  });
  if (!res.ok) return json(res.status === 400 || res.status === 409 ? 429 : 502, { error: "not_saved" });
  return json(201, { ok: true });
}

// Anything but POST.
export const onRequest = () => json(405, { error: "method" });
