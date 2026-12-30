// Builds the static site into dist/: Arabic at the root, English under /en/, Dutch under /nl/.
// No dependencies — run with `node build.mjs`.
import { mkdirSync, writeFileSync, cpSync, rmSync, existsSync } from "node:fs";
import { dirname, join } from "node:path";
import { page, tr, logo, href, LANGS, missingNl, monitorScript } from "./src/layout.mjs";
import { SITE_URL, APP_URL, DEMO_URL, SUPABASE_URL, SENTRY_DSN, TURNSTILE_SITE_KEY } from "./src/config.mjs";
import { siteHeaders } from "./src/headers.mjs";
import { checkLinks, checkLeftovers } from "./tools/check-dist.mjs";
import { faqList } from "./src/faq.mjs";
import { PRICE, SMALL_PRICE, YEARLY_FIRST_YEAR_DISCOUNT } from "./src/plans.mjs";
import { SECTORS, sectorPath, sectorPage, sectorFaqLd } from "./src/sectors.mjs";
import { home } from "./src/home.mjs";
import { pricing, contact, call, template, notFound } from "./src/pages.mjs";
import { privacy, terms, refund, cookies } from "./src/legal.mjs";
import { missingCompany } from "./src/company.mjs";
import { testPricing } from "./tools/test-pricing.mjs";
import { testLeadFunction } from "./tools/test-lead-function.mjs";

// A wrong price formula stops the build (throws).
testPricing();
// The forms' server check (Turnstile) must refuse what it should (throws).
{
  const problems = await testLeadFunction();
  if (problems.length) throw new Error("functions/api/lead.js: " + problems.join("; "));
}

const out = "dist";
rmSync(out, { recursive: true, force: true });
const write = (file, text) => { mkdirSync(dirname(join(out, file)), { recursive: true }); writeFileSync(join(out, file), text); };

// The yearly discount as a whole percent, from the same price file as the price card.
const OFF = Math.round(YEARLY_FIRST_YEAR_DISCOUNT * 100);

const routes = [
  { path: "/", render: home, active: "", title: () => "", desc: (t) => t("جداول شفتات لكل عمل يعتمد على الشفتات — فنادق، مطاعم، مستشفيات، أمن، وشركات توظيف: طلبات كل موقع عبر رابط، توزيع بالسحب، تحذير ومنع للحجز المزدوج، وساعات الشهر جاهزة. جرّبه مجانًا 7 أيام.", "Shift scheduling for any business that runs on shifts — hotels, restaurants, healthcare, security and staffing agencies: requests by link, drag-and-drop scheduling, double bookings warned about and blocked, monthly hours ready. Free for 7 days.") },
  { path: "/pricing/", render: pricing, active: "pricing", title: (t) => t("الأسعار", "Pricing"), desc: (t) => t(`Rosterzo بسعر ${SMALL_PRICE}€ شهريًا حتى 10 موظفين وموقعين، و${PRICE}€ لكل موظف شهريًا من 11 موظفًا، بجميع المميزات. خصم ${OFF}% على السنة الأولى في الاشتراك السنوي. تجربة مجانية 7 أيام.`, `Rosterzo costs €${SMALL_PRICE} a month for up to 10 employees and 2 locations, and €${PRICE} per employee per month from 11, with every feature included. ${OFF}% off the first year on yearly billing. 7-day free trial.`) },
  { path: "/contact/", render: contact, active: "contact", title: (t) => t("تواصل معنا", "Contact"), desc: (t) => t("تواصل معنا للاشتراك، أو لحجز عرض، أو لطرح أي سؤال عن Rosterzo.", "Contact us to subscribe, book a demo or ask anything about Rosterzo.") },
  { path: "/call/", render: call, active: "", title: (t) => t("احجز مكالمة مجانية", "Book a free call"), desc: (t) => t("احجز مكالمة مجانية مدتها 15 دقيقة مع فريق Rosterzo: نعرض لك البرنامج على حالتك ونجيب عن أسئلتك.", "Book a free 15-minute call with the Rosterzo team: we show you the app on your own case and answer your questions.") },
  { path: "/template/", render: template, active: "", title: (t) => t("قالب جدول شفتات Excel مجاني", "Free Excel shift schedule template"), desc: (t) => t("نزّل قالب Excel مجانيًا لجدول الشفتات الأسبوعي: موظفون، أيام، شفتات، ومجموع الساعات لكل موظف.", "Download a free Excel template for a weekly shift schedule: employees, days, shifts and total hours per employee.") },
  { path: "/privacy/", render: privacy, active: "", title: (t) => t("سياسة الخصوصية", "Privacy policy"), desc: (t) => t("كيف يتعامل Rosterzo مع البيانات: المسؤول، والأساس القانوني، ومدة الاحتفاظ، والمعالجون الفرعيون، وحقوقك.", "How Rosterzo handles data: controller, legal bases, retention, subprocessors and your rights.") },
  { path: "/terms/", render: terms, active: "", title: (t) => t("الشروط والأحكام", "Terms and conditions"), desc: (t) => t("شروط Rosterzo: التجربة، والباقات، والأسعار والضريبة، والفوترة، والتجديد، والإلغاء، والبيانات، والمسؤولية.", "Rosterzo terms: trial, plans, prices and VAT, invoicing, renewal, cancellation, data and liability.") },
  { path: "/refund/", render: refund, active: "", title: (t) => t("سياسة الاسترداد", "Refund policy"), desc: (t) => t("ضمان استرداد المبلغ خلال 30 يومًا لأول اشتراك مدفوع: الشروط وكيفية الطلب.", "The 30-day money-back guarantee on the first paid subscription: conditions and how to ask.") },
  { path: "/cookies/", render: cookies, active: "", title: (t) => t("ملفات تعريف الارتباط", "Cookies"), desc: (t) => t("لا يستخدم موقع Rosterzo ملفات تعريف ارتباط ولا أدوات تتبع.", "The Rosterzo website uses no cookies and no tracking.") },
];

// What search engines and AI assistants read about the product (schema.org).
const strip = (html) => html.replace(/<[^>]+>/g, "");
const faqLd = (lang, which) => ({
  "@context": "https://schema.org", "@type": "FAQPage",
  mainEntity: faqList(lang, which).map(([q, a]) => ({ "@type": "Question", name: strip(q), acceptedAnswer: { "@type": "Answer", text: strip(a) } })),
});
const appLd = (lang, description) => ({
  "@context": "https://schema.org", "@type": "SoftwareApplication",
  name: "Rosterzo", url: SITE_URL + href(lang, "/"), description, inLanguage: lang,
  applicationCategory: "BusinessApplication", applicationSubCategory: "Employee scheduling software",
  operatingSystem: "Web, iOS, Android (browser)", availableLanguage: ["nl", "en", "ar"],
  offers: [
    { "@type": "Offer", name: "Up to 10 employees and 2 locations, per month", price: String(SMALL_PRICE), priceCurrency: "EUR" },
    { "@type": "Offer", name: "From 11 employees, per employee per month", price: String(PRICE), priceCurrency: "EUR" },
    { "@type": "Offer", name: "7-day free trial", price: "0", priceCurrency: "EUR" },
  ],
});
const orgLd = { "@context": "https://schema.org", "@type": "Organization", name: "Rosterzo", url: SITE_URL, logo: SITE_URL + "/assets/favicon.svg" };
const jsonLdFor = (lang, r, description) =>
  r.path === "/" ? [orgLd, appLd(lang, description), faqLd(lang, "general")]
  : r.path === "/pricing/" ? [appLd(lang, description), faqLd(lang, "billing")]
  : [];

for (const lang of LANGS) {
  const t = tr(lang);
  for (const r of routes) {
    const file = href(lang, r.path).slice(1) + "index.html";
    write(file, page({ lang, path: r.path, title: r.title(t), description: r.desc(t), active: r.active, body: r.render(lang), jsonLd: jsonLdFor(lang, r, r.desc(t)) }));
  }
}
// Dutch-only sector pages
for (const s of SECTORS)
  write("nl" + sectorPath(s) + "index.html", page({ lang: "nl", langs: ["nl"], path: sectorPath(s), title: s.title, description: s.description, body: sectorPage(s), jsonLd: [appLd("nl", s.description), sectorFaqLd(s)] }));
write("404.html", page({ lang: "ar", path: "/", title: "404", description: "", body: notFound("ar") }));
write("en/404.html", page({ lang: "en", path: "/", title: "404", description: "", body: notFound("en") }));
write("nl/404.html", page({ lang: "nl", path: "/", title: "404", description: "", body: notFound("nl") }));
// The company details still to fill in (src/company.mjs): shown as "after registration".
if (missingCompany().length) console.warn("Company details not filled in yet (src/company.mjs):", missingCompany().join(", "));
if (missingNl.size) {
  console.error("Dutch text missing in src/nl.mjs for:\n" + JSON.stringify([...missingNl], null, 1));
  process.exit(1);
}

cpSync("assets", join(out, "assets"), { recursive: true });
write("assets/favicon.svg", logo(40).replace('class="logo-mark" width="40" height="40" ', 'xmlns="http://www.w3.org/2000/svg" ').replace(' aria-hidden="true"', ""));
// Arabic lives at the root; /ar and /ar/... (typed or linked from elsewhere) go there.
// The plural "uitzendbureaus" address (reported 404 in the 24 Dec 2026 test) goes to the real singular page.
const plural = ["/nl/roostersoftware-uitzendbureaus", "/nl/roostersoftware-uitzendbureaus/"].map((p) => `${p} /nl/roostersoftware-uitzendbureau/ 301`);
// The template page was reported as /excel-template (404) in the 30 Dec 2026 test; the page is /template/.
const oldTemplate = LANGS.flatMap((l) => ["", "/"].map((end) => `${href(l, "/excel-template")}${end} ${href(l, "/template/")} 301`));
const redirects = ["/ar / 301", "/ar/ / 301", ...["", "/"].map((end) => `/ar/excel-template${end} /template/ 301`), "/ar/* /:splat 301", ...plural, ...oldTemplate];
write("_redirects", redirects.join("\n") + "\n");
write("robots.txt", `User-agent: *\nAllow: /\nSitemap: ${SITE_URL}/sitemap.xml\n`);
// A plain summary for AI assistants (llmstxt.org): what the product is, for whom, prices, links.
write("llms.txt", `# Rosterzo

> Rosterzo is online shift scheduling software (roostersoftware / personeelsplanning) for businesses that run on shifts: staffing agencies, healthcare and clinics, hotels and restaurants, cleaning and facilities, security, warehouses and retail. It is available in Dutch, English and Arabic, and data is stored in the EU.

## What it does
- Weekly schedule board per location: drag employees into shifts, or tap to fill on a phone.
- Each location or client gets a private link to send how many people it needs per shift; changes after sending need the company's approval.
- Warns about and blocks double bookings across locations, unavailable employees, overfilled shifts and less than 11 hours' rest (checked in the database when a shift is saved; a rest exception needs a confirmed, logged override).
- 1 to 4 shifts a day per location, each with its own times; fixed weekly templates.
- Monthly hours per employee and per location, with Excel download; early/late hour corrections.
- Employee accounts: each employee sees only their own shifts, monthly hours and availability on their phone, so the schedule no longer goes out as photos on WhatsApp.
- Payroll export: approved hours (never amounts) to the customer's payroll system as a file for Nmbrs, Loket.nl, AFAS or Exact. Rosterzo does not run payroll, calculate tax or issue legal Dutch payslips (loonstroken); the employer can upload the official payslip PDFs from its payroll provider so each employee sees only their own.
- Leave: accrual in hours calculated from the statutory minimum (4 x weekly hours per year) as a calculation aid, with requests and approvals. The employer configures it (extra weeks, adjustments) and remains responsible for applying the rules correctly, including carry-over and expiry.
- Employee calendar: each employee can add their own shifts to Google, Apple or Outlook calendar with a subscribe link that updates itself, or download an .ics file.
- Clocking: accurate clock-in and clock-out from the employee's phone, without extra hardware, with the company's approval before hours count.
- Import: employees and locations from Excel/CSV or a pasted table, or using AI; every row is previewed and approved before anything is saved.
- Payment: no online checkout. After the 7-day trial the account is paused for editing until you subscribe; to subscribe, contact us and pay by bank transfer against an invoice.
- Schedule as an image to share on WhatsApp.

## Pricing (EUR, excl. VAT)
- Up to 10 employees and up to 2 locations: ${SMALL_PRICE} per month.
- From 11 employees: ${PRICE} per employee per month, however many locations.
- 30% off the first year when paying yearly. 7-day free trial, no credit card. No long contract; monthly billing can be cancelled anytime.
- 30-day money-back guarantee: cancel within 30 days of the start of the first paid subscription and get a full refund.

## Links
- [Website (Nederlands)](${SITE_URL}/nl/)
- [Website (English)](${SITE_URL}/en/)
- [Pricing](${SITE_URL}/en/pricing/)
- [Live demo, no signup](${DEMO_URL})
- [Start a free trial](${APP_URL}/?signup)
- [Book a free 15-minute call](${SITE_URL}/en/call/)
- [Free Excel shift schedule template](${SITE_URL}/en/template/)
- [Contact](${SITE_URL}/en/contact/)
`);
const sitemapPaths = [...routes.flatMap((r) => LANGS.map((l) => href(l, r.path))), ...SECTORS.map((s) => "/nl" + sectorPath(s))];
// Every sitemap address must be a page this build wrote (a 404 in the sitemap fails the build).
const missingPages = sitemapPaths.filter((p) => !existsSync(join(out, p, "index.html")));
if (missingPages.length) throw new Error("sitemap.xml lists pages that were not built:\n" + missingPages.join("\n"));
write("sitemap.xml", `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n${sitemapPaths.map((p) => `  <url><loc>${SITE_URL}${p}</loc></url>`).join("\n")}\n</urlset>\n`);
write("_headers", siteHeaders({ supabaseUrl: SUPABASE_URL, sentryDsn: SENTRY_DSN, turnstile: !!TURNSTILE_SITE_KEY, inlineScripts: SENTRY_DSN ? [monitorScript(SENTRY_DSN)] : [] }));

// The finished files: every link inside the site must lead to a page or file that was built,
// nothing may rely on an inline script or handler (the policy above blocks them), and nothing
// private or left over may be published. Any of these fails the build.
{
  const problems = [...checkLinks(out, redirects), ...checkLeftovers(out)];
  if (problems.length) throw new Error("dist/:\n" + problems.join("\n"));
}
console.log("built", routes.length * LANGS.length + LANGS.length + SECTORS.length, "pages into", out);
