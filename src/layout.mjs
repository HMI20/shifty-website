import { SITE_URL, APP_URL, SIGNUP_URL, DEMO_URL, GOOGLE_SITE_VERIFICATION, BING_SITE_VERIFICATION, SENTRY_DSN } from "./config.mjs";
import { NL, NL_PATTERNS } from "./nl.mjs";
import { SECTORS, sectorPath } from "./sectors.mjs";
import { COMPANY } from "./company.mjs";

// Changes on every build so browsers fetch the new CSS/JS instead of a cached copy.
const V = Date.now().toString(36);

export const LANGS = ["ar", "en", "nl"];
const LANG_NAMES = { ar: "العربية", en: "English", nl: "Nederlands" };

// Picks the text for the page being built. Dutch is looked up by the English text in
// nl.mjs; an English text with no Dutch entry is collected here and fails the build.
export const missingNl = new Set();
export const tr = (lang) => (ar, en) => {
  if (lang === "ar") return ar;
  if (lang === "en") return en;
  if (en in NL) return NL[en];
  const rule = NL_PATTERNS.find(([re]) => re.test(en));
  if (rule) return en.replace(rule[0], rule[1]);
  missingNl.add(en);
  return en;
};

// "/pricing/" -> "/en/pricing/" or "/nl/pricing/" (Arabic is at the root).
export const href = (lang, path) => (lang === "ar" ? path : `/${lang}${path}`);

export const logo = (size = 34) => `
<svg class="logo-mark" width="${size}" height="${size}" viewBox="0 0 40 40" aria-hidden="true">
  <rect width="40" height="40" rx="11" fill="url(#lg)"/>
  <rect x="9" y="10" width="22" height="5" rx="2.5" fill="#ffd27a"/>
  <rect x="9" y="17.5" width="16" height="5" rx="2.5" fill="#9ec5ff"/>
  <rect x="9" y="25" width="19" height="5" rx="2.5" fill="#c9b8ff"/>
  <defs><linearGradient id="lg" x1="0" y1="0" x2="40" y2="40"><stop stop-color="#2b5cff"/><stop offset="1" stop-color="#1235a8"/></linearGradient></defs>
</svg>`;

// Error monitoring for the website (off while SENTRY_DSN is null): uncaught errors only, sent
// to Sentry's envelope API without an SDK; no query string, no form contents, at most 5 a page.
export const monitorScript = (dsn) => {
  const m = /^(https?):\/\/([^@/]+)@([^/]+)\/(\d+)\/?$/.exec(dsn);
  if (!m) throw new Error("SENTRY_DSN in src/config.mjs is not a DSN");
  const url = `${m[1]}://${m[3]}/api/${m[4]}/envelope/?sentry_key=${m[2]}&sentry_version=7`;
  return `(function(){var n=0;function s(t,v,st){if(n++>=5)return;var id=(crypto.randomUUID?crypto.randomUUID():String(Date.now())).replace(/-/g,"");var e={event_id:id,timestamp:Date.now()/1e3,platform:"javascript",level:"error",environment:"website",request:{url:location.origin+location.pathname},exception:{values:[{type:String(t).slice(0,100),value:String(v).replace(/[\\w.+-]+@[\\w.-]+/g,"[email]").slice(0,1000)}]},extra:{stack:String(st||"").split("?")[0].slice(0,2000)}};fetch(${JSON.stringify(url)},{method:"POST",keepalive:true,body:JSON.stringify({event_id:id})+"\\n"+JSON.stringify({type:"event"})+"\\n"+JSON.stringify(e)}).catch(function(){})}addEventListener("error",function(e){s(e.error&&e.error.name||"Error",e.message,e.error&&e.error.stack)});addEventListener("unhandledrejection",function(e){s("UnhandledRejection",e.reason&&e.reason.message||e.reason,e.reason&&e.reason.stack)})})();`;
};

const OG_LOCALE = { ar: "ar_AR", en: "en_GB", nl: "nl_NL" };

// Links into the app and the live demo carry the page's language, so a visitor on /en/
// or /nl/ lands on signup, login or the demo in that language (the app reads ?lang=).
const withAppLang = (html, lang) =>
  html
    .replaceAll(`href="${SIGNUP_URL}"`, `href="${SIGNUP_URL}&lang=${lang}"`)
    .replaceAll(`href="${APP_URL}"`, `href="${APP_URL}/?lang=${lang}"`)
    .replaceAll(`href="${DEMO_URL}"`, `href="${DEMO_URL}/?lang=${lang}"`);

export const page = (opts) => withAppLang(pageHtml(opts), opts.lang);

// langs: the languages this page exists in (the Dutch sector pages are Dutch only).
function pageHtml({ lang, path, title, description, body, active = "", jsonLd = [], langs = LANGS }) {
  const t = tr(lang);
  const others = LANGS.filter((l) => l !== lang);
  // A page that doesn't exist in the other language links to that language's home page.
  const langLinks = (cls = "") => others.map((o) => `<a${cls} href="${href(o, langs.includes(o) ? path : "/")}" hreflang="${o}" lang="${o}">${LANG_NAMES[o]}</a>`).join("");
  const nav = [
    ["features", "/#features", t("المميزات", "Features")],
    ["pricing", "/pricing/", t("الأسعار", "Pricing")],
    ["demo", DEMO_URL, t("جرّب العرض المباشر", "Live demo")],
    ["contact", "/contact/", t("تواصل معنا", "Contact")],
  ];
  const link = (p) => (p.startsWith("http") ? p : href(lang, p));
  const ext = (p) => (p.startsWith("http") ? ' target="_blank" rel="noopener"' : "");
  const fullTitle = title ? `${title} · ${t("Rosterzo", "Rosterzo")}` : t("Rosterzo — جداول شفتات لكل عمل يعتمد على الشفتات", "Rosterzo — shift scheduling for every shift-based business");
  return `<!doctype html>
<html lang="${lang}" dir="${lang === "ar" ? "rtl" : "ltr"}">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>${fullTitle}</title>
<meta name="description" content="${description}">
<link rel="canonical" href="${SITE_URL}${href(lang, path)}">
${langs.length > 1 ? langs.map((l) => `<link rel="alternate" hreflang="${l}" href="${SITE_URL}${href(l, path)}">`).join("\n") + `\n<link rel="alternate" hreflang="x-default" href="${SITE_URL}${href("en", path)}">` : ""}
<meta property="og:site_name" content="Rosterzo">
<meta property="og:locale" content="${OG_LOCALE[lang]}">
${jsonLd.map((o) => `<script type="application/ld+json">${JSON.stringify(o).replace(/</g, "\\u003c")}</script>`).join("\n")}
<meta property="og:type" content="website">
<meta property="og:title" content="${fullTitle}">
<meta property="og:description" content="${description}">
<meta property="og:url" content="${SITE_URL}${href(lang, path)}">
<meta name="twitter:card" content="summary">
<meta name="theme-color" content="#0b1430">
<link rel="icon" href="/assets/favicon.svg" type="image/svg+xml">
${GOOGLE_SITE_VERIFICATION ? `<meta name="google-site-verification" content="${GOOGLE_SITE_VERIFICATION}">` : ""}
${BING_SITE_VERIFICATION ? `<meta name="msvalidate.01" content="${BING_SITE_VERIFICATION}">` : ""}
${SENTRY_DSN ? `<script>${monitorScript(SENTRY_DSN)}</script>` : ""}
<link rel="stylesheet" href="/assets/styles.css?v=${V}">
<script defer src="/assets/pricing.js?v=${V}"></script>
<script defer src="/assets/app.js?v=${V}"></script>
</head>
<body class="${active ? "page-" + active : ""}">
<a class="skip" href="#main">${t("انتقل إلى المحتوى", "Skip to content")}</a>
<header class="nav" id="top">
  <div class="wrap nav-in">
    <a class="brand" href="${href(lang, "/")}" aria-label="${t("Rosterzo — الرئيسية", "Rosterzo — home")}">${logo()}<span>${t("Rosterzo", "Rosterzo")}</span></a>
    <nav class="nav-links" aria-label="${t("القائمة", "Menu")}">
      ${nav.map(([k, p, label]) => `<a href="${link(p)}"${ext(p)}${k === active ? ' aria-current="page"' : ""}>${label}</a>`).join("")}
    </nav>
    <div class="nav-actions">
      ${langLinks(' class="lang"')}
      <a class="nav-login" href="${APP_URL}">${t("دخول", "Log in")}</a>
      <a class="btn btn-primary btn-sm" href="${SIGNUP_URL}">${t("ابدأ مجانًا", "Start free")}</a>
      <button class="menu-btn" aria-label="${t("القائمة", "Menu")}" aria-expanded="false" aria-controls="mnav"><span></span><span></span><span></span></button>
    </div>
  </div>
  <nav class="mnav" id="mnav" hidden>
    ${nav.map(([, p, label]) => `<a href="${link(p)}"${ext(p)}>${label}</a>`).join("")}
    <a href="${APP_URL}">${t("الدخول إلى البرنامج", "Log in to the app")}</a>
    ${langLinks()}
    <a class="btn btn-primary" href="${SIGNUP_URL}">${t("ابدأ تجربتك المجانية — 7 أيام", "Start your 7-day free trial")}</a>
  </nav>
</header>
<main id="main">
${body}
</main>
<footer class="foot">
  <div class="wrap foot-in">
    <div class="foot-brand">
      <a class="brand" href="${href(lang, "/")}">${logo(30)}<span>${t("Rosterzo", "Rosterzo")}</span></a>
      <p>${t("جداول شفتات لكل عمل يعتمد على الشفتات: فنادق، مطاعم، مستشفيات، أمن، وشركات توظيف. صُمّم داخل شركة توظيف حقيقية، لحل مشكلات حقيقية.", "Shift scheduling for any business that runs on shifts: hotels, restaurants, healthcare, security and staffing agencies. Built inside a real staffing company, for real problems.")}</p>
      <p class="foot-eu">🇪🇺 ${t("بياناتك مخزَّنة على خوادم في أوروبا", "Your data is stored on servers in Europe")}</p>
    </div>
    <div>
      <h2 class="foot-h">${t("المنتج", "Product")}</h2>
      <a href="${href(lang, "/")}#features">${t("المميزات", "Features")}</a>
      <a href="${href(lang, "/pricing/")}">${t("الأسعار", "Pricing")}</a>
      <a href="${DEMO_URL}" target="_blank" rel="noopener">${t("العرض المباشر", "Live demo")}</a>
      <a href="${APP_URL}">${t("الدخول إلى البرنامج", "Log in")}</a>
    </div>
    ${lang === "nl" ? `<div>
      <h2 class="foot-h">Sectoren</h2>
      ${SECTORS.map((s) => `<a href="/nl${sectorPath(s)}">${s.title}</a>`).join("\n      ")}
    </div>` : ""}
    <div>
      <h2 class="foot-h">${t("الشركة", "Company")}</h2>
      <a href="${href(lang, "/contact/")}">${t("تواصل معنا", "Contact")}</a>
      <a href="${href(lang, "/call/")}">${t("احجز مكالمة 15 دقيقة", "Book a 15-minute call")}</a>
      <a href="${href(lang, "/template/")}">${t("قالب جدول Excel مجاني", "Free Excel schedule template")}</a>
      <a href="${href(lang, "/privacy/")}">${t("الخصوصية", "Privacy")}</a>
      <a href="${href(lang, "/terms/")}">${t("الشروط", "Terms")}</a>
      <a href="${href(lang, "/refund/")}">${t("سياسة الاسترداد", "Refund policy")}</a>
      <a href="${href(lang, "/cookies/")}">${t("ملفات تعريف الارتباط", "Cookies")}</a>
    </div>
  </div>
  <div class="wrap foot-bottom">© <span data-year>2026</span> ${COMPANY.legalName || "Rosterzo"}. ${t("جميع الحقوق محفوظة.", "All rights reserved.")}${COMPANY.kvk ? ` · ${t("رقم السجل التجاري", "KvK")} ${COMPANY.kvk}` : ""}${COMPANY.vat ? ` · ${t("رقم الضريبة", "VAT")} ${COMPANY.vat}` : ""} · <a href="${href(lang, "/contact/")}#company">${t("بيانات الشركة", "Company details")}</a></div>
</footer>
</body>
</html>
`;
}
