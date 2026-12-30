// The form's server check (functions/api/lead.js) with Cloudflare and the database faked:
// no secrets = 503, no or bad token = nothing stored, a good token = exactly the form's
// fields stored. Runs in the build (build.mjs); the build fails if a check fails.
import { onRequestPost, network, ipHash } from "../functions/api/lead.js";

export async function testLeadFunction() {
  const problems = [];
  const ok = (cond, label) => { if (!cond) problems.push(label); };
  const env = { TURNSTILE_SECRET_KEY: "test-secret", SUPABASE_SERVICE_ROLE_KEY: "test-service" };
  const good = { name: "Test Person", email: "test@example.com", message: "hi", topic: "demo", lang: "en", page: "/en/contact/", token: "good-token", is_admin: true, id: "x" };
  const post = (body, e = env, headers = {}) => onRequestPost({ env: e, request: new Request("https://site.example/api/lead", { method: "POST", headers: { Origin: "https://site.example", ...headers }, body: typeof body === "string" ? body : JSON.stringify(body) }) });
  const calls = [];
  let answer = () => new Response(null, { status: 204 });
  const realFetch = globalThis.fetch;
  globalThis.fetch = async (url, init) => {
    calls.push({ url: String(url), init });
    if (String(url).includes("siteverify")) return new Response(JSON.stringify({ success: init.body.get("response") === "good-token" && init.body.get("secret") === "test-secret" }));
    return answer();
  };
  try {
    ok((await post(good, {})).status === 503 && calls.length === 0, "without the secrets it stores nothing (503)");
    ok((await post({ ...good, token: "" })).status === 400 && calls.length === 0, "no token: refused before any request");
    ok((await post("{not json")).status === 400, "broken JSON is refused");
    ok((await post("x".repeat(10_001))).status === 413, "an oversized body is refused");
    ok((await post({ ...good, email: "nope" })).status === 400, "an invalid email is refused");
    ok((await post(good, env, { Origin: "https://evil.example" })).status === 403 && calls.length === 0, "another site's page can't post here");
    ok((await post({ ...good, token: "bad-token" })).status === 403 && calls.length === 1, "a failed bot check stores nothing");
    calls.length = 0;
    const from = { "CF-Connecting-IP": "203.0.113.7" };
    const res = await post(good, env, from);
    const sent = calls[1] && JSON.parse(calls[1].init.body);
    ok(res.status === 201 && calls.length === 2 && calls[1].url.endsWith("/rest/v1/rpc/lead_submit"), "a good token stores the lead through lead_submit");
    ok(sent?.p_lead.name === "Test Person" && !("token" in sent.p_lead) && !("is_admin" in sent.p_lead) && !("id" in sent.p_lead) && !("website" in sent.p_lead), "only the form's own fields are stored");
    ok(calls[1]?.init.headers.apikey === "test-service" && calls[1].init.headers.Authorization === "Bearer test-service", "an older service key goes in both headers");
    ok(/^[0-9a-f]{64}$/.test(sent?.p_ip_hash) && !calls[1].init.body.includes("203.0.113.7"), "the address itself never reaches the database, only a hash");
    calls.length = 0;
    await post(good, { ...env, SUPABASE_SERVICE_ROLE_KEY: "sb_secret_x" }, from);
    ok(calls[1]?.init.headers.apikey === "sb_secret_x" && !("Authorization" in calls[1].init.headers), "a new secret key goes in apikey only");
    calls.length = 0;
    ok((await post({ ...good, website: "http://spam" })).status === 201 && calls.length === 0, "a filled hidden field stores nothing");
    for (const code of ["LEADS_TOO_MANY", "LEADS_BUSY"]) {
      answer = () => new Response(JSON.stringify({ message: code }), { status: 400 });
      ok((await post(good, env, from)).status === 429, `${code} answers 429`);
    }
    answer = () => new Response("down", { status: 500 });
    ok((await post(good, env, from)).status === 502, "a database error is not reported as sent");
    ok(network("2001:db8:0:1:aaaa::1") === network("2001:0db8:0000:0001:bbbb:cccc:dddd:eeee") && network("2001:db8::1") !== network("2001:db8:0:1::1") && network("203.0.113.7") === "203.0.113.7", "IPv6 counts per /64");
    const [a, b, c, d] = await Promise.all([ipHash("203.0.113.7", "k", "2026-12-30"), ipHash("203.0.113.7", "k", "2026-12-31"), ipHash("203.0.113.7", "other", "2026-12-30"), ipHash("203.0.113.7", "k", "2026-12-30")]);
    ok(a === d && a !== b && a !== c, "the hash changes every day and with the key");
  } finally {
    globalThis.fetch = realFetch;
  }
  return problems;
}
