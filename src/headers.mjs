// The website's _headers file (Cloudflare Pages): written by build.mjs.
//
// Content-Security-Policy: scripts only from this site. The one inline script there can be
// (error reports, when SENTRY_DSN is set) is allowed by its SHA-256; the JSON-LD blocks are
// data, not scripts, so the policy doesn't touch them. Inline style="…" attributes stay
// allowed (the demos carry their colours in them); they can't run code.
// Strict-Transport-Security has no "preload" and no includeSubDomains: pages.dev isn't ours.
import { createHash } from "node:crypto";

export function siteHeaders({ supabaseUrl, sentryDsn = null, turnstile = false, inlineScripts = [] }) {
  const cf = turnstile ? ["https://challenges.cloudflare.com"] : [];
  const sentry = sentryDsn ? [`https://${new URL(sentryDsn).host}`] : [];
  const hashes = [...new Set(inlineScripts)].map((s) => `'sha256-${createHash("sha256").update(s, "utf8").digest("base64")}'`);
  const csp = [
    ["default-src", "'self'"],
    ["script-src", "'self'", ...hashes, ...cf],
    ["style-src", "'self'", "'unsafe-inline'"],
    ["style-src-elem", "'self'"],
    ["img-src", "'self'", "data:"],
    // the forms: straight to the database, or with Turnstile on only to our own /api/lead
    ["connect-src", "'self'", ...(turnstile ? cf : [supabaseUrl]), ...sentry],
    ["frame-src", ...(cf.length ? cf : ["'none'"])],
    ["object-src", "'none'"],
    ["base-uri", "'none'"],
    ["form-action", "'self'"],
    ["frame-ancestors", "'none'"],
  ].map((d) => d.join(" ")).join("; ");
  if (csp.length > 1900) throw new Error("_headers: the policy is too long for Cloudflare (2000 characters a line)");
  return `/assets/*
  Cache-Control: public, max-age=3600
/*
  ! Access-Control-Allow-Origin
  Content-Security-Policy: ${csp}
  Strict-Transport-Security: max-age=31536000
  Permissions-Policy: camera=(), microphone=(), geolocation=(), payment=(), usb=(), serial=(), bluetooth=(), hid=(), midi=(), display-capture=(), browsing-topics=()
  X-Content-Type-Options: nosniff
  Referrer-Policy: strict-origin-when-cross-origin
  X-Frame-Options: DENY
`;
}
