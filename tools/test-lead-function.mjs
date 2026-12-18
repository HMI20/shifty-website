// The form's server check (functions/api/lead.js) with Cloudflare and the database faked:
// no secrets = 503, no or bad token = nothing stored, a good token = exactly the form's
// fields stored. Runs in the build (build.mjs); the build fails if a check fails.
import { onRequestPost } from "../functions/api/lead.js";

export async function testLeadFunction() {
  const problems = [];
  const ok = (cond, label) => { if (!cond) problems.push(label); };
  const env = { TURNSTILE_SECRET_KEY: "test-secret", SUPABASE_SERVICE_ROLE_KEY: "test-service" };
  const good = { name: "Test Person", email: "test@example.com", message: "hi", topic: "demo", lang: "en", page: "/en/contact/", token: "good-token", is_admin: true, id: "x" };
  const post = (body, e = env, headers = {}) => onRequestPost({ env: e, request: new Request("https://site.example/api/lead", { method: "POST", headers: { Origin: "https://site.example", ...headers }, body: typeof body === "string" ? body : JSON.stringify(body) }) });
  const calls = [];
  const realFetch = globalThis.fetch;
  globalThis.fetch = async (url, init) => {
    calls.push({ url: String(url), init });
    if (String(url).includes("siteverify")) return new Response(JSON.stringify({ success: init.body.get("response") === "good-token" && init.body.get("secret") === "test-secret" }));
    return new Response(null, { status: 201 });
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
    const res = await post(good);
    const saved = calls[1] && JSON.parse(calls[1].init.body);
    ok(res.status === 201 && calls.length === 2 && calls[1].url.endsWith("/rest/v1/leads"), "a good token stores the lead");
    ok(saved && saved.name === "Test Person" && !("token" in saved) && !("is_admin" in saved) && !("id" in saved), "only the form's own fields are stored");
    ok(calls[1]?.init.headers.apikey === "test-service", "the lead is stored with the service key from the environment");
  } finally {
    globalThis.fetch = realFetch;
  }
  return problems;
}
