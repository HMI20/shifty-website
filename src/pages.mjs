import { tr, href } from "./layout.mjs";
import { SIGNUP_URL, DEMO_URL, SUPABASE_URL, SUPABASE_KEY, TURNSTILE_SITE_KEY } from "./config.mjs";

// Cloudflare Turnstile (off until TURNSTILE_SITE_KEY is set, see config.mjs): the form then
// carries the widget and posts to the Pages Function /api/lead, which checks the token.
const turnstileAttr = TURNSTILE_SITE_KEY ? ` data-turnstile="/api/lead"` : "";
const turnstileBox = TURNSTILE_SITE_KEY
  ? `\n      <div class="cf-turnstile" data-sitekey="${TURNSTILE_SITE_KEY}" data-size="flexible"></div>\n      <script src="https://challenges.cloudflare.com/turnstile/v0/api.js" async defer></script>`
  : "";
import { pricingCards, money, priceFor, PRICE, SMALL_PRICE, SMALL_MAX, SMALL_LOCATIONS } from "./plans.mjs";
import { faq } from "./faq.mjs";
import { companyDetails } from "./company.mjs";

export function pricing(lang) {
  const t = tr(lang);
  const m = (n) => money(lang, n);
  // [label, monthly price]
  const examples = [
    [t(`حتى ${SMALL_MAX} موظفين وحتى موقعين`, `Up to ${SMALL_MAX} employees and ${SMALL_LOCATIONS} locations`), SMALL_PRICE],
    ...[30, 75, 150].map((n) => [t(`${n} موظفًا`, `${n} employees`), n * PRICE]),
  ];
  // First-year total for a monthly example price: the flat price, or PRICE × employees.
  const yearOf = (p) => priceFor(p === SMALL_PRICE ? 1 : Math.round(p / PRICE), true).total;
  return `
<section class="page-head">
  <div class="wrap">
    <span class="pill">🎁 ${t("الأسبوع الأول مجانًا — دون بطاقة ائتمان", "Your first week is free — no credit card")}</span>
    <h1>${t("أسعار تناسب حجم شركتك", "Pricing that fits your agency")}</h1>
    <p class="lead">${t(`${m(SMALL_PRICE)} شهريًا للشركات حتى ${SMALL_MAX} موظفين وحتى موقعين. من ${SMALL_MAX + 1} موظفًا: ${m(PRICE)} لكل موظف شهريًا مهما كان عدد المواقع. جميع المميزات مشمولة في الحالتين.`, `${m(SMALL_PRICE)} a month for companies with up to ${SMALL_MAX} employees and up to ${SMALL_LOCATIONS} locations. From ${SMALL_MAX + 1} employees: ${m(PRICE)} per employee per month, however many locations. Every feature included either way.`)}</p>
  </div>
</section>
<section class="pricing-page">
  <div class="wrap">
    ${pricingCards(lang)}
    <h2 class="sec-title small">${t("أمثلة على السعر", "Price examples")}</h2>
    <div class="table-wrap">
      <table class="cmp">
        <thead><tr><th>${t("حجم الشركة", "Company size")}</th><th>${t("شهري", "Monthly")}</th><th class="us">${t("سنوي — السنة الأولى", "Yearly — year one")}</th></tr></thead>
        <tbody>${examples.map(([label, p]) => `<tr><td>${label}</td><td>${t(`${m(p)} شهريًا`, `${m(p)} / month`)}</td><td class="us">${t(`${m(yearOf(p))} سنويًا`, `${m(yearOf(p))} / year`)} <s>${m(p * 12)}</s></td></tr>`).join("")}</tbody>
      </table>
    </div>
    <div class="pay-box">
      <div>
        <h3>💳 ${t("الدفع", "Payment")}</h3>
        <p>${t("بعد التجربة المجانية لمدة 7 أيام يُغلق الحساب أمام التعديل إلى أن تشترك، وتبقى بياناتك محفوظة. للاشتراك تواصل معنا وسنرسل إليك فاتورة تدفعها بالتحويل البنكي. لا يوجد دفع إلكتروني بالبطاقة.", "After the 7-day free trial your account is paused for editing until you subscribe; your data is kept. To subscribe, contact us and we'll send an invoice to pay by bank transfer. There's no online card checkout.")}</p>
      </div>
      <a class="btn btn-primary" href="${href(lang, "/contact/")}?topic=subscribe">${t("أريد الاشتراك", "I want to subscribe")}</a>
    </div>
    <h2 class="sec-title small">${t("أسئلة عن الدفع", "Billing questions")}</h2>
    <div class="narrow">${faq(lang, "billing")}</div>
    <div class="final-cta inline">
      <h2>${t("جرّب أولًا، ثم قرّر.", "Try first, decide later.")}</h2>
      <a class="btn btn-primary btn-lg" href="${SIGNUP_URL}">${t("ابدأ تجربتك المجانية", "Start your free trial")}</a>
    </div>
  </div>
</section>`;
}

export function contact(lang) {
  const t = tr(lang);
  const topics = [
    ["subscribe", t("أريد الاشتراك بعد التجربة", "I want to subscribe after my trial")],
    ["demo", t("أريد عرضًا مع أحد أفراد الفريق", "I'd like a demo with the team")],
    ["business", t("شركة فيها أكثر من 150 موظفًا", "Agency with 150+ employees")],
    ["trial", t("أحتاج إلى مساعدة في التجربة", "Help with my trial")],
    ["other", t("أمر آخر", "Something else")],
  ];
  return `
<section class="page-head">
  <div class="wrap">
    <h1>${t("تواصل معنا", "Talk to us")}</h1>
    <p class="lead">${t("اترك بياناتك وسنرد عليك خلال يوم عمل واحد، سواء أردت الاشتراك، أو عرضًا للبرنامج، أو كان لديك سؤال.", "Leave your details and we'll reply within one business day — whether you want to subscribe, see a demo, or just have a question.")}</p>
  </div>
</section>
<section class="contact-sec">
  <div class="wrap contact-in">
    <form class="lead-form" data-lead data-url="${SUPABASE_URL}/rest/v1/leads" data-key="${SUPABASE_KEY}" data-lang="${lang}"${turnstileAttr} novalidate>
      <label>${t("كيف يمكننا مساعدتك؟", "What can we help with?")}
        <select name="topic">${topics.map(([v, l]) => `<option value="${v}">${l}</option>`).join("")}</select>
      </label>
      <div class="two">
        <label>${t("اسمك", "Your name")} *<input name="name" required maxlength="120" autocomplete="name"></label>
        <label>${t("اسم الشركة", "Company")}<input name="company" maxlength="160" autocomplete="organization"></label>
      </div>
      <div class="two">
        <label>${t("البريد الإلكتروني", "Email")} *<input name="email" type="email" required maxlength="200" autocomplete="email" dir="ltr"></label>
        <label>${t("الهاتف / واتساب", "Phone / WhatsApp")}<input name="phone" type="tel" maxlength="40" autocomplete="tel" dir="ltr"></label>
      </div>
      <label>${t("عدد موظفيك", "How many employees?")}
        <select name="employees">
          <option value="">—</option><option>1-15</option><option>16-50</option><option>51-150</option><option>150+</option>
        </select>
      </label>
      <label>${t("رسالتك", "Message")}<textarea name="message" rows="5" maxlength="2000"></textarea></label>
      <label class="hp" aria-hidden="true">Website<input name="website" tabindex="-1" autocomplete="off"></label>${turnstileBox}
      ${formNote(lang, t("نستخدم اسمك وبريدك الإلكتروني (إلزاميان) للرد على طلبك فقط، وما تكتبه في الحقول الاختيارية إن ملأتها. نحتفظ بها 12 شهرًا بعد آخر تواصل.", "We use your name and email (required) only to answer your request, plus the optional fields if you fill them in. We keep them for 12 months after our last contact."))}
      <label class="consent"><input type="checkbox" name="consent" required> <span>${t(`أوافق على أن تتواصلوا معي بخصوص طلبي، وفق <a href="${href(lang, "/privacy/")}">سياسة الخصوصية</a>.`, `I agree to be contacted about my request, as described in the <a href="${href(lang, "/privacy/")}">privacy policy</a>.`)}</span></label>
      <button class="btn btn-primary btn-lg btn-block" type="submit">${t("إرسال", "Send")}</button>
      <p class="form-msg" role="status" aria-live="polite"
        data-ok="${t("✓ وصلتنا رسالتك! سنرد عليك خلال يوم عمل واحد.", "✓ Got it! We'll get back to you within one business day.")}"
        data-err="${t("حدثت مشكلة في الإرسال. حاول مرة أخرى بعد قليل.", "Something went wrong. Please try again in a moment.")}"
        data-invalid="${t("أدخل اسمك وبريدًا إلكترونيًا صحيحًا، ووافق على التواصل.", "Please enter your name, a valid email, and tick the consent box.")}"
        data-sending="${t("جاري الإرسال…", "Sending…")}"></p>
    </form>
    <aside class="contact-side">
      <div class="side-card">
        <h3>🎁 ${t("لم تجرّبه بعد؟", "Haven't tried it yet?")}</h3>
        <p>${t("ابدأ أسبوعك المجاني الآن، دون بطاقة ائتمان.", "Start your free week now — no credit card.")}</p>
        <a class="btn btn-primary btn-block" href="${SIGNUP_URL}">${t("ابدأ مجانًا", "Start free")}</a>
      </div>
      <div class="side-card">
        <h3>⏱️ ${t("نرد بسرعة", "Fast replies")}</h3>
        <p>${t("نسعى إلى الرد على كل رسالة خلال يوم عمل واحد.", "We aim to answer every message within one business day.")}</p>
      </div>
      <div class="side-card">
        <h3>🇪🇺 ${t("كيف نستخدم بياناتك", "How we use your details")}</h3>
        <p>${t("نستخدم بياناتك فقط للرد عليك.", "We only use your details to reply to you.")}</p>
      </div>
      <div class="side-card" id="company">
        <h3>${t("بيانات الشركة", "Company details")}</h3>
        ${companyDetails(lang)}
      </div>
    </aside>
  </div>
</section>`;
}

// The shared end of the short forms (call, template): spam trap, consent, button, messages.
// What the form collects and why, shown above the consent box (privacy by design: say it where the data is typed).
const formNote = (lang, text) => `<p class="form-note">${text} <a href="${href(lang, "/privacy/")}">${tr(lang)("سياسة الخصوصية", "Privacy policy")}</a></p>`;
const formEnd = (lang, button, ok, note, consent) => {
  const t = tr(lang);
  return `
      <label class="hp" aria-hidden="true">Website<input name="website" tabindex="-1" autocomplete="off"></label>${turnstileBox}
      ${formNote(lang, note)}
      <label class="consent"><input type="checkbox" name="consent" required> <span>${consent || t(`أوافق على أن تتواصلوا معي بخصوص طلبي، وفق <a href="${href(lang, "/privacy/")}">سياسة الخصوصية</a>.`, `I agree to be contacted about my request, as described in the <a href="${href(lang, "/privacy/")}">privacy policy</a>.`)}</span></label>
      <button class="btn btn-primary btn-lg btn-block" type="submit">${button}</button>
      <p class="form-msg" role="status" aria-live="polite"
        data-ok="${ok}"
        data-err="${t("حدثت مشكلة في الإرسال. حاول مرة أخرى بعد قليل.", "Something went wrong. Please try again in a moment.")}"
        data-invalid="${t("أدخل اسمك وبريدًا إلكترونيًا صحيحًا، ووافق على التواصل.", "Please enter your name, a valid email, and tick the consent box.")}"
        data-sending="${t("جاري الإرسال…", "Sending…")}"></p>`;
};
const formStart = (lang, topic, note) => `<form class="lead-form" data-lead data-url="${SUPABASE_URL}/rest/v1/leads" data-key="${SUPABASE_KEY}" data-lang="${lang}"${turnstileAttr} data-note="${note}" novalidate>
      <input type="hidden" name="topic" value="${topic}">`;

// A 15-minute call. Saved as a lead (topic "demo") with the preferred time in the message;
// the owner then confirms the time by email or phone.
export function call(lang) {
  const t = tr(lang);
  return `
<section class="page-head">
  <div class="wrap">
    <span class="pill">📞 ${t("مجانًا — 15 دقيقة — دون التزام", "Free — 15 minutes — no obligation")}</span>
    <h1>${t("احجز مكالمة مجانية مدتها 15 دقيقة", "Book a free 15-minute call")}</h1>
    <p class="lead">${t("أخبرنا بالوقت الذي يناسبك. نتصل بك أو نرسل إليك رابط مكالمة فيديو، ونعرض لك Rosterzo على حالتك ونجيب عن أسئلتك.", "Tell us when suits you. We call you or send a video link, show you Rosterzo on your own case and answer your questions.")}</p>
  </div>
</section>
<section class="contact-sec">
  <div class="wrap contact-in">
    ${formStart(lang, "demo", "15-minute call")}
      <div class="two">
        <label>${t("اسمك", "Your name")} *<input name="name" required maxlength="120" autocomplete="name"></label>
        <label>${t("اسم الشركة", "Company")}<input name="company" maxlength="160" autocomplete="organization"></label>
      </div>
      <div class="two">
        <label>${t("البريد الإلكتروني", "Email")} *<input name="email" type="email" required maxlength="200" autocomplete="email" dir="ltr"></label>
        <label>${t("الهاتف / واتساب", "Phone / WhatsApp")}<input name="phone" type="tel" maxlength="40" autocomplete="tel" dir="ltr"></label>
      </div>
      <div class="two">
        <label>${t("اليوم المفضل", "Preferred day")}<input name="day" type="date" data-extra="Day"></label>
        <label>${t("الوقت المفضل", "Preferred time")}
          <select name="when" data-extra="Time">
            <option value="Morning 9-12">${t("صباحًا (9–12)", "Morning (9–12)")}</option>
            <option value="Afternoon 12-17">${t("بعد الظهر (12–17)", "Afternoon (12–17)")}</option>
            <option value="Evening 17-20">${t("مساءً (17–20)", "Evening (17–20)")}</option>
          </select>
        </label>
      </div>
      <div class="two">
        <label>${t("لغة المكالمة", "Language of the call")}
          <select name="calllang" data-extra="Language">
            ${["Nederlands", "English", "العربية"].map((l, i) => `<option${["nl", "en", "ar"][i] === lang ? " selected" : ""}>${l}</option>`).join("")}
          </select>
        </label>
        <label>${t("عدد موظفيك", "How many employees?")}
          <select name="employees"><option value="">—</option><option>1-15</option><option>16-50</option><option>51-150</option><option>150+</option></select>
        </label>
      </div>
      <label>${t("ما الذي تريد أن نتحدث عنه؟ (اختياري)", "What would you like to talk about? (optional)")}<textarea name="message" rows="3" maxlength="1500"></textarea></label>
      ${formEnd(lang, t("احجز المكالمة", "Book the call"), t("✓ وصلنا طلبك! سنؤكد لك الموعد بالبريد الإلكتروني خلال يوم عمل واحد.", "✓ Got it! We'll confirm the time by email within one business day."),
        t("نستخدم اسمك وبريدك الإلكتروني (إلزاميان) واليوم والوقت واللغة لترتيب المكالمة فقط، وما تكتبه في الحقول الاختيارية إن ملأتها. نحتفظ بها 12 شهرًا بعد آخر تواصل.", "We use your name and email (required) and the day, time and language only to arrange the call, plus the optional fields if you fill them in. We keep them for 12 months after our last contact."))}
    </form>
    <aside class="contact-side">
      <div class="side-card">
        <h3>🗓️ ${t("كيف تسير المكالمة؟", "How the call goes")}</h3>
        <p>${t("تخبرنا كيف تُعدّ جداولك اليوم، ونريك كيف تبدو في Rosterzo، ثم تسأل ما تشاء.", "You tell us how you schedule today, we show you how it looks in Rosterzo, then you ask anything.")}</p>
      </div>
      <div class="side-card">
        <h3>▶ ${t("لا تريد الانتظار؟", "Don't want to wait?")}</h3>
        <p>${t("افتح العرض المباشر ببيانات وهمية، دون تسجيل.", "Open the live demo with sample data, no signup.")}</p>
        <a class="btn btn-ghost btn-block" href="${DEMO_URL}" target="_blank" rel="noopener">${t("افتح العرض المباشر", "Open the live demo")}</a>
      </div>
    </aside>
  </div>
</section>`;
}

// The free Excel template: an email, then the download link appears.
export function template(lang) {
  const t = tr(lang);
  return `
<section class="page-head">
  <div class="wrap">
    <span class="pill">📊 ${t("مجانًا — ملف Excel", "Free — Excel file")}</span>
    <h1>${t("قالب جدول شفتات Excel مجاني", "Free Excel shift schedule template")}</h1>
    <p class="lead">${t("جدول أسبوعي جاهز: اكتب أسماء موظفيك، واختر الشفت لكل يوم من قائمة، ويحسب الملف ساعات كل موظف وعدد الأشخاص في كل شفت.", "A ready weekly schedule: type your employees' names, pick each day's shift from a list, and the file counts each employee's hours and the people in every shift.")}</p>
  </div>
</section>
<section class="contact-sec">
  <div class="wrap contact-in">
    ${formStart(lang, "other", "Excel template download").replace("data-lead", `data-lead data-download="/assets/rosterzo-shift-schedule-${lang}.xlsx"`)}
      <div class="two">
        <label>${t("اسمك", "Your name")} *<input name="name" required maxlength="120" autocomplete="name"></label>
        <label>${t("اسم الشركة", "Company")}<input name="company" maxlength="160" autocomplete="organization"></label>
      </div>
      <label>${t("البريد الإلكتروني", "Email")} *<input name="email" type="email" required maxlength="200" autocomplete="email" dir="ltr"></label>
      ${formEnd(lang, t("أرسل وأظهر رابط التنزيل", "Send and show the download"), t("✓ شكرًا! القالب جاهز للتنزيل:", "✓ Thanks! Your template is ready:"),
        t("نستخدم اسمك وبريدك الإلكتروني لنعرف مَن نزّل القالب، ولنراسلك عن Rosterzo إن وافقت. لا نشرة بريدية ولا مشاركة مع أي جهة. نحتفظ بها 12 شهرًا.", "We use your name and email to know who downloaded the template and, if you agree, to email you about Rosterzo. No newsletter, never shared. We keep them for 12 months."),
        t(`أوافق على أن يراسلني Rosterzo بالبريد الإلكتروني بخصوص القالب وRosterzo، ويمكنني سحب موافقتي في أي وقت (<a href="${href(lang, "/privacy/")}">سياسة الخصوصية</a>).`, `I agree that Rosterzo may email me about the template and Rosterzo. I can withdraw this at any time (<a href="${href(lang, "/privacy/")}">privacy policy</a>).`))}
      <a class="btn btn-primary btn-lg btn-block dl-link" hidden download>⬇ ${t("نزّل القالب (Excel)", "Download the template (Excel)")}</a>
    </form>
    <aside class="contact-side">
      <div class="side-card">
        <h3>📋 ${t("ماذا في القالب؟", "What's in the template?")}</h3>
        <ul class="ticks">
          <li>${t("أسبوع كامل، من الاثنين إلى الأحد", "A full week, Monday to Sunday")}</li>
          <li>${t("3 شفتات بمواعيد تغيّرها أنت", "3 shifts with times you can change")}</li>
          <li>${t("مجموع ساعات كل موظف تلقائيًا", "Each employee's hours added up for you")}</li>
          <li>${t("عدد الأشخاص في كل شفت كل يوم", "People per shift for every day")}</li>
        </ul>
      </div>
      <div class="side-card">
        <h3>🚀 ${t("حين يضيق بك Excel", "When Excel gets too small")}</h3>
        <p>${t("Rosterzo ينبّهك ويمنع الحجز المزدوج قبل الحفظ، ويستقبل طلبات المواقع عبر رابط، ويحسب ساعات الشهر تلقائيًا.", "Rosterzo warns about and blocks double bookings before they're saved, takes location requests by link and counts the month's hours for you.")}</p>
        <a class="btn btn-primary btn-block" href="${SIGNUP_URL}">${t("ابدأ مجانًا", "Start free")}</a>
      </div>
    </aside>
  </div>
</section>`;
}

export function notFound(lang) {
  const t = tr(lang);
  return `<section class="page-head nf"><div class="wrap"><h1>404</h1><p class="lead">${t("هذه الصفحة غير موجودة.", "This page doesn't exist.")}</p><a class="btn btn-primary" href="${href(lang, "/")}">${t("العودة إلى الرئيسية", "Back home")}</a></div></section>`;
}
