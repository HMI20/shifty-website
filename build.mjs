// Builds the static site into dist/: Arabic at the root, English under /en/, Dutch under /nl/.
// No dependencies — run with `node build.mjs`.
import { mkdirSync, writeFileSync, cpSync, rmSync } from "node:fs";
import { dirname, join } from "node:path";
import { page, tr, logo, href, LANGS, missingNl } from "./src/layout.mjs";
import { SITE_URL } from "./src/config.mjs";
import { home } from "./src/home.mjs";
import { pricing, contact, call, template, privacy, terms, notFound } from "./src/pages.mjs";

const out = "dist";
rmSync(out, { recursive: true, force: true });
const write = (file, text) => { mkdirSync(dirname(join(out, file)), { recursive: true }); writeFileSync(join(out, file), text); };

const routes = [
  { path: "/", render: home, active: "", title: () => "", desc: (t) => t("جداول شفتات لكل عمل يعتمد على الشفتات — فنادق، مطاعم، مستشفيات، أمن، وشركات توظيف: طلبات كل موقع عبر رابط، توزيع بالسحب، منع الحجز المزدوج، وساعات الشهر جاهزة. جرّبه مجانًا 7 أيام.", "Shift scheduling for any business that runs on shifts — hotels, restaurants, healthcare, security and staffing agencies: requests by link, drag-and-drop scheduling, no double bookings, monthly hours ready. Free for 7 days.") },
  { path: "/pricing/", render: pricing, active: "pricing", title: (t) => t("الأسعار", "Pricing"), desc: (t) => t("Rosterzo بسعر 49.99€ لكل موقع شهريًا حتى 10 موظفين، و4€ لكل موظف شهريًا من 11 موظفًا، بجميع المميزات. خصم 30% على السنة الأولى في الاشتراك السنوي. تجربة مجانية 7 أيام.", "Rosterzo costs €49.99 per location per month for up to 10 employees, and €4 per employee per month from 11, with every feature included. 30% off the first year on yearly billing. 7-day free trial.") },
  { path: "/contact/", render: contact, active: "contact", title: (t) => t("تواصل معنا", "Contact"), desc: (t) => t("تواصل معنا للاشتراك، أو لحجز عرض، أو لطرح أي سؤال عن Rosterzo.", "Contact us to subscribe, book a demo or ask anything about Rosterzo.") },
  { path: "/call/", render: call, active: "", title: (t) => t("احجز مكالمة مجانية", "Book a free call"), desc: (t) => t("احجز مكالمة مجانية مدتها 15 دقيقة مع فريق Rosterzo: نعرض لك البرنامج على حالتك ونجيب عن أسئلتك.", "Book a free 15-minute call with the Rosterzo team: we show you the app on your own case and answer your questions.") },
  { path: "/template/", render: template, active: "", title: (t) => t("قالب جدول شفتات Excel مجاني", "Free Excel shift schedule template"), desc: (t) => t("نزّل قالب Excel مجانيًا لجدول الشفتات الأسبوعي: موظفون، أيام، شفتات، ومجموع الساعات لكل موظف.", "Download a free Excel template for a weekly shift schedule: employees, days, shifts and total hours per employee.") },
  { path: "/privacy/", render: privacy, active: "", title: (t) => t("سياسة الخصوصية", "Privacy policy"), desc: (t) => t("كيف يتعامل Rosterzo مع بياناتك.", "How Rosterzo handles your data.") },
  { path: "/terms/", render: terms, active: "", title: (t) => t("شروط الاستخدام", "Terms of use"), desc: (t) => t("شروط استخدام Rosterzo والتجربة المجانية.", "Rosterzo terms of use and free trial.") },
];

for (const lang of LANGS) {
  const t = tr(lang);
  for (const r of routes) {
    const file = href(lang, r.path).slice(1) + "index.html";
    write(file, page({ lang, path: r.path, title: r.title(t), description: r.desc(t), active: r.active, body: r.render(lang) }));
  }
}
write("404.html", page({ lang: "ar", path: "/", title: "404", description: "", body: notFound("ar") }));
write("en/404.html", page({ lang: "en", path: "/", title: "404", description: "", body: notFound("en") }));
write("nl/404.html", page({ lang: "nl", path: "/", title: "404", description: "", body: notFound("nl") }));
if (missingNl.size) {
  console.error("Dutch text missing in src/nl.mjs for:\n" + JSON.stringify([...missingNl], null, 1));
  process.exit(1);
}

cpSync("assets", join(out, "assets"), { recursive: true });
write("assets/favicon.svg", logo(40).replace('class="logo-mark" width="40" height="40" ', 'xmlns="http://www.w3.org/2000/svg" ').replace(' aria-hidden="true"', ""));
write("robots.txt", `User-agent: *\nAllow: /\nSitemap: ${SITE_URL}/sitemap.xml\n`);
write("sitemap.xml", `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n${routes.flatMap((r) => LANGS.map((l) => href(l, r.path))).map((p) => `  <url><loc>${SITE_URL}${p}</loc></url>`).join("\n")}\n</urlset>\n`);
write("_headers", `/assets/*\n  Cache-Control: public, max-age=3600\n/*\n  X-Content-Type-Options: nosniff\n  Referrer-Policy: strict-origin-when-cross-origin\n  X-Frame-Options: DENY\n`);
console.log("built", routes.length * LANGS.length + LANGS.length, "pages into", out);
