// Checks on the finished dist/ folder; build.mjs stops the build when one finds a problem.
import { existsSync, readFileSync, readdirSync, statSync } from "node:fs";
import { join, relative } from "node:path";

const walk = (d) => readdirSync(d).flatMap((f) => (statSync(join(d, f)).isDirectory() ? walk(join(d, f)) : [join(d, f)]));

/** Links inside the site that lead nowhere, and inline code the site's policy would block. */
export function checkLinks(dir, redirects = []) {
  const problems = new Set();
  const to = redirects.map((r) => r.split(" ")[1]).filter((p) => !p.includes(":"));
  const built = (p) => existsSync(join(dir, p, "index.html")) || (existsSync(join(dir, p)) && statSync(join(dir, p)).isFile());
  for (const p of to) if (!built(p)) problems.add(`_redirects leads to ${p}, which was not built`);
  for (const f of walk(dir).filter((x) => x.endsWith(".html"))) {
    const html = readFileSync(f, "utf8"), at = relative(dir, f);
    for (const m of html.matchAll(/\s(?:href|src|data-download)="(\/[^"#?]*)[^"]*"/g)) if (!built(m[1])) problems.add(`${at} links to ${m[1]}, which was not built`);
    if (/<[a-z][^>]*\son[a-z]+\s*=\s*"/i.test(html)) problems.add(`${at} has an inline handler (on…="")`);
    if (/<style\b/i.test(html)) problems.add(`${at} has a <style> element`);
  }
  return [...problems];
}

/** Source maps, .env files, backups, hidden files, source code and secret keys. */
export function checkLeftovers(dir) {
  const problems = [];
  for (const f of walk(dir)) {
    const name = relative(dir, f), text = readFileSync(f, "latin1");
    if (/\.map$|(^|\/)\.|\.(bak|backup|old|orig|save|sw[op]|tmp|log|mjs|ts|sql|py|pem|key|zip|t?gz)$|~$/i.test(name)) problems.push(`${name} must not be published`);
    if (/[#@]\s*sourceMappingURL\s*=/.test(text)) problems.push(`${name} points to a source map`);
    if (/sb_secret_[\w-]{8,}|-----BEGIN [A-Z ]*PRIVATE KEY-----|\bgh[pousr]_[A-Za-z0-9]{30,}/.test(text)) problems.push(`${name} holds a secret key`);
    for (const m of text.matchAll(/eyJ[\w-]{10,}\.(eyJ[\w-]{10,})\./g)) if (/service_role/.test(Buffer.from(m[1], "base64url").toString())) problems.push(`${name} holds a service_role key`);
  }
  return problems;
}
