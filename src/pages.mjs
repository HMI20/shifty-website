import { tr, href } from "./layout.mjs";
import { SIGNUP_URL, DEMO_URL, SUPABASE_URL, SUPABASE_KEY } from "./config.mjs";
import { pricingCards, money, priceFor, PRICE, SMALL_PRICE, SMALL_MAX, SMALL_LOCATIONS } from "./plans.mjs";
import { faq } from "./faq.mjs";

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
    <form class="lead-form" data-lead data-url="${SUPABASE_URL}/rest/v1/leads" data-key="${SUPABASE_KEY}" data-lang="${lang}" novalidate>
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
      <label class="hp" aria-hidden="true">Website<input name="website" tabindex="-1" autocomplete="off"></label>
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
        <p>${t("نرد على كل رسالة خلال يوم عمل واحد، وغالبًا في اليوم نفسه.", "We answer every message within one business day — usually the same day.")}</p>
      </div>
      <div class="side-card">
        <h3>🇪🇺 ${t("بياناتك آمنة", "Your data is safe")}</h3>
        <p>${t("نستخدم بياناتك فقط للرد عليك.", "We only use your details to reply to you.")}</p>
      </div>
    </aside>
  </div>
</section>`;
}

// The shared end of the short forms (call, template): spam trap, consent, button, messages.
const formEnd = (lang, button, ok) => {
  const t = tr(lang);
  return `
      <label class="hp" aria-hidden="true">Website<input name="website" tabindex="-1" autocomplete="off"></label>
      <label class="consent"><input type="checkbox" name="consent" required> <span>${t(`أوافق على أن تتواصلوا معي بخصوص طلبي، وفق <a href="${href(lang, "/privacy/")}">سياسة الخصوصية</a>.`, `I agree to be contacted about my request, as described in the <a href="${href(lang, "/privacy/")}">privacy policy</a>.`)}</span></label>
      <button class="btn btn-primary btn-lg btn-block" type="submit">${button}</button>
      <p class="form-msg" role="status" aria-live="polite"
        data-ok="${ok}"
        data-err="${t("حدثت مشكلة في الإرسال. حاول مرة أخرى بعد قليل.", "Something went wrong. Please try again in a moment.")}"
        data-invalid="${t("أدخل اسمك وبريدًا إلكترونيًا صحيحًا، ووافق على التواصل.", "Please enter your name, a valid email, and tick the consent box.")}"
        data-sending="${t("جاري الإرسال…", "Sending…")}"></p>`;
};
const formStart = (lang, topic, note) => `<form class="lead-form" data-lead data-url="${SUPABASE_URL}/rest/v1/leads" data-key="${SUPABASE_KEY}" data-lang="${lang}" data-note="${note}" novalidate>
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
      ${formEnd(lang, t("احجز المكالمة", "Book the call"), t("✓ وصلنا طلبك! سنؤكد لك الموعد بالبريد الإلكتروني خلال يوم عمل واحد.", "✓ Got it! We'll confirm the time by email within one business day."))}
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
      ${formEnd(lang, t("أرسل وأظهر رابط التنزيل", "Send and show the download"), t("✓ شكرًا! القالب جاهز للتنزيل:", "✓ Thanks! Your template is ready:"))}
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
        <p>${t("Rosterzo يمنع الحجز المزدوج، ويستقبل طلبات المواقع عبر رابط، ويحسب ساعات الشهر تلقائيًا.", "Rosterzo blocks double bookings, takes location requests by link and counts the month's hours for you.")}</p>
        <a class="btn btn-primary btn-block" href="${SIGNUP_URL}">${t("ابدأ مجانًا", "Start free")}</a>
      </div>
    </aside>
  </div>
</section>`;
}

const legal = (lang, title, updated, sections) => {
  const t = tr(lang);
  return `
<section class="page-head"><div class="wrap"><h1>${title}</h1><p class="lead">${t("آخر تحديث", "Last updated")}: ${updated}</p></div></section>
<section class="legal"><div class="wrap narrow">${sections.map(([h, p]) => `<h2>${h}</h2><p>${p}</p>`).join("")}</div></section>`;
};

export function privacy(lang) {
  const t = tr(lang);
  return legal(lang, t("سياسة الخصوصية", "Privacy policy"), t("20 أكتوبر 2026", "20 October 2026"), [
    [t("مَن نحن", "Who we are"), t("Rosterzo برنامج لجداول الشفتات لكل عمل يعتمد على الشفتات. توضح هذه السياسة كيف نتعامل مع البيانات في هذا الموقع وفي البرنامج.", "Rosterzo is shift-scheduling software for shift-based businesses. This policy explains how we handle data on this website and in the app.")],
    [t("البيانات التي نجمعها", "What we collect"), t("من نموذج التواصل: الاسم، والشركة، والبريد الإلكتروني، ورقم الهاتف، وعدد الموظفين، ورسالتك. في البرنامج: البريد الإلكتروني للحساب، وبيانات شركتك التي تدخلها أنت (مواقع العمل، الموظفون، الشفتات، الساعات).", "From the contact form: name, company, email, phone, company size and your message. In the app: your account email and the company data you enter (locations, employees, shifts, hours).")],
    [t("لماذا نجمعها", "Why"), t("للرد عليك، ولتشغيل البرنامج لك. لا نبيع بياناتك ولا نستخدمها في الإعلانات.", "To reply to you and to run the service for you. We never sell your data or use it for advertising.")],
    [t("أين تُخزَّن", "Where it is stored"), t("على خوادم Supabase في أوروبا، والموقع مستضاف على Cloudflare. كل شركة ترى بياناتها فقط.", "On Supabase servers in Europe; the website is hosted on Cloudflare. Each company can only access its own data.")],
    [t("حقوقك", "Your rights"), t("يمكنك طلب نسخة من بياناتك، أو تعديلها، أو حذفها في أي وقت من صفحة التواصل. وإذا كنت في الاتحاد الأوروبي فلك جميع الحقوق الواردة في اللائحة العامة لحماية البيانات (GDPR).", "You can request a copy, correction or deletion of your data at any time via the contact page. If you're in the EU, you have all rights under the GDPR.")],
    [t("ملفات تعريف الارتباط", "Cookies"), t("هذا الموقع لا يستخدم ملفات تعريف ارتباط للتتبع أو الإعلانات. يحفظ البرنامج فقط ما يلزم لإبقائك مسجَّل الدخول.", "This website uses no tracking or advertising cookies. The app only stores what it needs to keep you signed in.")],
  ]);
}

export function terms(lang) {
  const t = tr(lang);
  return legal(lang, t("شروط الاستخدام", "Terms of use"), t("11 ديسمبر 2026", "11 December 2026"), [
    [t("لمن هذه الخدمة", "Who the service is for"), t("Rosterzo خدمة للشركات ولمن يعملون لديها. ليست موجهة للأطفال، ولا يجوز إنشاء حساب لمن هو دون 13 عامًا.", "Rosterzo is for businesses and the people who work for them. It is not meant for children, and no account may be created for anyone under 13.")],
    [t("التجربة المجانية", "Free trial"), t("تحصل كل شركة جديدة على تجربة مجانية لمدة 7 أيام بجميع المميزات، دون بطاقة ائتمان. بعد التجربة يُغلق الحساب أمام التعديل إلى حين الاشتراك، ولا تُحذف بياناتك.", "Every new company gets a 7-day free trial with all features and no card. Afterwards the account is paused for editing until you subscribe; your data is not deleted.")],
    [t("الاشتراك والدفع", "Subscription and payment"), t(`للشركات حتى ${SMALL_MAX} موظفين ${money(lang, SMALL_PRICE)} شهريًا (حتى موقعين)، وللشركات من ${SMALL_MAX + 1} موظفًا يُحتسب عن كل موظف يُسجَّل في الشفتات، شهريًا أو سنويًا. للاشتراك السنوي خصم 30% على السنة الأولى فقط، ثم يتجدد بالسعر العادي ما لم نتفق على غير ذلك. الأسعار باليورو ولا تشمل الضريبة، والدفع حاليًا بالتحويل البنكي بفاتورة.`, `Companies with up to ${SMALL_MAX} employees pay ${money(lang, SMALL_PRICE)} a month (up to ${SMALL_LOCATIONS} locations); companies with ${SMALL_MAX + 1} or more are priced per scheduled employee, billed monthly or yearly. Yearly billing gets 30% off the first year only, then renews at the regular price unless agreed otherwise. Prices are in EUR excluding VAT; payment is currently by bank transfer against an invoice.`)],
    [t("الإلغاء", "Cancellation"), t("يمكنك إلغاء الاشتراك الشهري في أي وقت، ويسري الإلغاء من الشهر التالي.", "Monthly billing can be cancelled anytime, effective from the next billing month.")],
    [t("ضمان استرداد المبلغ خلال 30 يومًا", "30-day money-back guarantee"), t("إن لم تكن راضيًا عن الخدمة، يمكنك إلغاء اشتراكك خلال 30 يومًا من بداية أول اشتراك مدفوع لك، وطلب الاسترداد من صفحة التواصل. نعيد إليك كامل المبلغ الذي دفعته عن هذا الاشتراك، سواء كان شهريًا أو سنويًا.", "If you're not satisfied with the service, you can cancel within 30 days of the start of your first paid subscription and ask for a refund through the contact page. We refund the full amount you paid for that subscription, whether monthly or yearly.")],
    [t("بياناتك", "Your data"), t("بياناتك ملك لك. يمكنك طلب نسخة منها أو حذفها في أي وقت.", "Your data belongs to you. You can request an export or deletion at any time.")],
    [t("الاستخدام المسموح", "Acceptable use"), t("يُمنع استخدام البرنامج في أي أمر مخالف للقانون أو محاولة الوصول إلى بيانات شركات أخرى.", "Don't use the service for anything unlawful or try to access other companies' data.")],
    [t("المسؤولية", "Liability"), t("نبذل كل ما في وسعنا ليبقى البرنامج متاحًا وبياناتك آمنة، لكن البرنامج يُقدَّم «كما هو». قد تُحدَّث هذه الشروط، وسنبلغك بأي تغيير مهم.", "We do our best to keep the service running and your data safe, but it is provided “as is”. These terms may be updated; we'll tell you about important changes.")],
  ]);
}

export function notFound(lang) {
  const t = tr(lang);
  return `<section class="page-head nf"><div class="wrap"><h1>404</h1><p class="lead">${t("هذه الصفحة غير موجودة.", "This page doesn't exist.")}</p><a class="btn btn-primary" href="${href(lang, "/")}">${t("العودة إلى الرئيسية", "Back home")}</a></div></section>`;
}
