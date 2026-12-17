import { readFileSync } from "node:fs";
import vm from "node:vm";
import { tr, href } from "./layout.mjs";
import { SIGNUP_URL } from "./config.mjs";

// The prices and the maths live in assets/pricing.js, which the page also loads for the
// calculator; the build runs the same file here (and tools/test-pricing.mjs checks it).
const ctx = {};
vm.runInNewContext(readFileSync(new URL("../assets/pricing.js", import.meta.url), "utf8"), ctx);
/** (employees, yearly) -> { small, unit, units, months, total, full }, see assets/pricing.js */
export const priceFor = ctx.rosterzoPrice;
const P = ctx.rosterzoPrices;
export const PRICE = P.price;
export const SMALL_PRICE = P.small;
export const SMALL_MAX = P.smallMax;
export const SMALL_LOCATIONS = P.smallLocations;
export const YEARLY_FIRST_YEAR_DISCOUNT = P.discount;
const YEARLY = priceFor(SMALL_MAX + 1, true).unit;
const SMALL_YEARLY = priceFor(1, true).unit;

export const money = (lang, n) => {
  const s = Number.isInteger(n) ? String(n) : n.toFixed(2);
  // Dutch writes "€ 49,99"
  return lang === "ar" ? `${s}€` : lang === "nl" ? `€ ${s.replace(".", ",")}` : `€${s}`;
};

export function included(lang) {
  const t = tr(lang);
  return [
    t("لوحة الأسبوع بالسحب والإفلات", "Drag-and-drop weekly board"),
    t("رابط خاص لكل فرع أو عميل", "Private link for every location"),
    t("تحذير ومنع للحجز المزدوج والتعارضات عند الحفظ", "Warns about and blocks double bookings and clashes when saving"),
    t("جداول ثابتة ومتغيرة لكل موقع", "Fixed and changing schedules"),
    t("ساعات الشهر وتنزيل Excel", "Monthly hours + Excel export"),
    t("تعديل ساعات الحضور المبكر والانصراف المتأخر", "Early/late hours adjustments"),
    t("صورة الجدول لواتساب", "Schedule image for WhatsApp"),
    t("واجهة مخصصة للهاتف", "Dedicated phone layout"),
    t("دعم عبر واتساب والبريد الإلكتروني", "Support by WhatsApp and email"),
  ];
}

export function pricingCards(lang) {
  const t = tr(lang);
  const m = (n) => money(lang, n);
  return `
  <ul class="promo">
    <li>🎉 <b>${t("خصم 30% على السنة الأولى", "30% off your first year")}</b> ${t("عند الدفع السنوي", "when you pay yearly")}</li>
    <li>🛡️ <b>${t("ضمان استرداد كامل خلال 30 يومًا", "30-day money-back guarantee")}</b> ${t("إن لم تكن راضيًا عن الخدمة", "if you're not satisfied")}</li>
  </ul>
  <div class="billing-toggle" role="group" aria-label="${t("دورة الدفع", "Billing period")}">
    <button type="button" data-billing="monthly" aria-pressed="true">${t("شهري", "Monthly")}</button>
    <button type="button" data-billing="yearly" aria-pressed="false">${t("سنوي", "Yearly")} <span class="save">${t("خصم 30% في السنة الأولى", "30% off year one")}</span></button>
  </div>
  <div class="plans one" data-price
    data-calc-small-monthly="${t(`سعر ثابت حتى ${SMALL_MAX} موظفين`, `Flat price for up to ${SMALL_MAX} employees`)}"
    data-calc-small-yearly="${t("السعر الشهري بعد الخصم × 12 شهرًا", "Monthly price after the discount × 12 months")}"
    data-calc-team-monthly="${t("سعر الموظف × عدد الموظفين", "Price per employee × employees")}"
    data-calc-team-yearly="${t("سعر الموظف بعد الخصم × عدد الموظفين × 12 شهرًا", "Price per employee after the discount × employees × 12 months")}">
    <article class="plan popular">
      <span class="plan-badge">${t("باقتان. جميع المميزات.", "Two plans. Every feature.")}</span>
      <div class="plan-main">
        <div class="tiers">
          <div class="tier" data-tier="small">
            <small>${t(`حتى ${SMALL_MAX} موظفين`, `Up to ${SMALL_MAX} employees`)}</small>
            <b data-monthly="${m(SMALL_PRICE)}" data-yearly="${m(SMALL_YEARLY)}">${m(SMALL_PRICE)}</b>
            <span>${t(`شهريًا، حتى موقعين`, `per month, up to ${SMALL_LOCATIONS} locations`)}</span>
          </div>
          <div class="tier" data-tier="team">
            <small>${t(`${SMALL_MAX + 1} موظفًا فأكثر`, `${SMALL_MAX + 1} employees or more`)}</small>
            <b data-monthly="${m(PRICE)}" data-yearly="${m(YEARLY)}">${m(PRICE)}</b>
            <span>${t("لكل موظف شهريًا", "per employee / month")}</span>
          </div>
        </div>
        <p class="price-note" data-monthly="${t("يُدفع شهريًا، ويمكنك الإلغاء في أي وقت", "Billed monthly, cancel anytime")}" data-yearly="${t("خصم 30% على السنة الأولى عند الدفع السنوي، ثم يتجدد بالسعر العادي", "30% off your first year when you pay yearly, then it renews at the regular price")}">${t("يُدفع شهريًا، ويمكنك الإلغاء في أي وقت", "Billed monthly, cancel anytime")}</p>
        <label class="calc">
          <span>${t("عدد موظفيك", "Your employees")}: <output data-emp>20</output></span>
          <input type="range" min="1" max="200" value="20" data-emp-range aria-label="${t("عدد موظفيك", "Your employees")}">
        </label>
        <div class="total">
          <small data-monthly="${t("ما ستدفعه شهريًا", "You pay per month")}" data-yearly="${t("ما ستدفعه في السنة الأولى", "You pay for year one")}">${t("ما ستدفعه شهريًا", "You pay per month")}</small>
          <b data-total>${m(PRICE * 20)}</b>
          <s data-was hidden></s>
          <p class="calc-line"><span data-calc-label></span> <span dir="ltr" data-calc-sum></span></p>
        </div>
        <a class="btn btn-primary btn-block btn-lg" href="${SIGNUP_URL}">${t("ابدأ تجربتك المجانية — 7 أيام", "Start your 7-day free trial")}</a>
      </div>
      <div class="plan-side">
        <h3>${t("كل هذا مشمول:", "Everything included:")}</h3>
        <ul class="ticks">${included(lang).map((l) => `<li>${l}</li>`).join("")}</ul>
      </div>
    </article>
  </div>
  <div class="big-co">
    <div><b>🏢 ${t("أكثر من 150 موظفًا؟", "More than 150 employees?")}</b> ${t("تواصل معنا للحصول على سعر خاص، ونقل بياناتك السابقة، وتدريب فريقك.", "Talk to us about volume pricing, importing your data and onboarding your team.")}</div>
    <a class="btn btn-ghost" href="${href(lang, "/contact/")}?topic=business">${t("تواصل معنا", "Talk to us")}</a>
  </div>
  <p class="plans-note">${t(`حتى ${SMALL_MAX} موظفين: سعر ثابت ${m(SMALL_PRICE)} شهريًا، ويشمل حتى موقعين. من ${SMALL_MAX + 1} موظفًا: تدفع فقط عن الموظفين الذين يُسجَّلون في الشفتات، والمواقع مجانًا. المشرفون في مكتبك مجانًا في الباقتين. الأسعار باليورو ولا تشمل ضريبة القيمة المضافة (BTW/VAT).`, `Up to ${SMALL_MAX} employees: one flat price of ${m(SMALL_PRICE)} a month, covering up to ${SMALL_LOCATIONS} locations. From ${SMALL_MAX + 1} employees: you only pay for employees who get scheduled, and locations are free. Your office staff are free on both. Prices in EUR, excluding VAT.`)}</p>`;
}
