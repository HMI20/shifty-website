import { tr } from "./layout.mjs";

/** The questions and answers as plain pairs (also used for the FAQ structured data). */
export function faqList(lang, which = "general") {
  const t = tr(lang);
  const general = [
    [t("كيف تعمل التجربة المجانية؟", "How does the free trial work?"),
      t("تنشئ حسابًا ببريدك الإلكتروني، وتستخدم Rosterzo بجميع مميزاته لمدة 7 أيام دون بطاقة ائتمان. إذا أعجبك، تواصل معنا لتفعيل الاشتراك، وتبقى جميع بياناتك كما هي.", "Sign up with your email and use every feature for 7 days, no credit card. If you like it, contact us and we'll activate your subscription — all your data stays exactly as it is.")],
    [t("ماذا يحدث بعد انتهاء الأسبوع؟", "What happens after the week?"),
      t("يُغلق الحساب أمام التعديل إلى أن تشترك، لكن بياناتك لا تُحذف. للاشتراك راسلنا من صفحة التواصل، فنرسل إليك فاتورة تدفعها بالتحويل البنكي ونعيد تفعيل حسابك في اليوم نفسه.", "Your account is paused for editing until you subscribe, but nothing is deleted. To subscribe, message us from the contact page: we'll send an invoice to pay by bank transfer and get you back the same day.")],
    [t("هل تحتاج الفروع أو العملاء إلى إنشاء حساب؟", "Do my branches or clients need an account?"),
      t("لا. يحصل كل فرع أو عميل على رابط خاص به يفتحه من أي هاتف، ويحدد عدد الأشخاص الذين يحتاجهم في كل شفت. ولا يرى أسماء موظفيك.", "No. Each branch or client gets a private link that opens on any phone to set headcounts per shift. They never see your employees' names.")],
    [t("هل يعمل على الهاتف؟", "Does it work on mobile?"),
      t("نعم، Rosterzo مصمَّم للهاتف أيضًا: واجهة ببطاقات الأيام وتعبئة الشفت بلمسة واحدة. ولا يحتاج إلى تثبيت أي شيء.", "Yes. Rosterzo has a dedicated phone layout with day cards and tap-to-fill shifts. Nothing to install.")],
    [t("بأي لغة يعمل البرنامج؟", "Which languages does the app support?"),
      t("بالعربية والإنجليزية والهولندية. يختار كل مستخدم لغته، وصفحة الرابط الخاص بكل موقع فيها اختيار للغة أيضًا.", "Arabic, English and Dutch. Each user picks their language, and each location's link page has its own language picker too.")],
    [t("هل بياناتي آمنة؟", "Is my data safe?"),
      t("بياناتك مخزَّنة على خوادم في أوروبا، وكل شركة ترى بياناتها فقط — وهذا مؤمَّن في قاعدة البيانات نفسها لا في الواجهة فقط.", "Your data lives on servers in Europe, and each company can only ever see its own data — enforced in the database itself, not just the screen.")],
    [t("هل يمكنني نقل جداولي السابقة؟", "Can I bring my existing schedules?"),
      t("نعم، تواصل معنا وسنساعدك. وإذا كان في شركتك أكثر من 150 موظفًا فسننقلها نحن بالكامل.", "Yes — just ask and we'll help. For agencies with 150+ employees we import it all for you.")],
  ];
  const billing = [
    [t("كيف أدفع؟", "How do I pay?"),
      t("بالتحويل البنكي بفاتورة شهرية أو سنوية. لا يوجد دفع إلكتروني بالبطاقة: تواصل معنا للاشتراك وسنرسل إليك الفاتورة.", "By bank transfer against a monthly or yearly invoice. There's no online card checkout: contact us to subscribe and we'll send the invoice.")],
    [t("ماذا لو تغيّر عدد موظفيّ؟", "What if my headcount changes?"),
      t("تُحسب الفاتورة على العدد الفعلي. زِد أو قلِّل في أي وقت، ويظهر الفرق في الفاتورة التالية. وإذا تجاوز عدد موظفيك 10 تنتقل من السعر لكل موقع إلى السعر لكل موظف.", "You're billed for your actual numbers. Add or remove people anytime; the difference shows on your next invoice. Once you pass 10 employees you move from per-location to per-employee pricing.")],
    [t("هل يوجد عقد أو التزام؟", "Is there a contract?"),
      t("لا. يمكنك إلغاء الاشتراك الشهري في أي وقت. وإذا دفعت سنويًا تحصل على خصم 30% على السنة الأولى.", "No. Monthly billing can be cancelled anytime. Pay yearly and get 30% off your first year.")],
    [t("هل يمكنني استرداد ما دفعته؟", "Can I get my money back?"),
      t("نعم. إن لم تكن راضيًا عن الخدمة، ألغِ اشتراكك خلال 30 يومًا من بدايته واطلب الاسترداد من صفحة التواصل، ونعيد إليك المبلغ الذي دفعته كاملًا.", "Yes. If you're not satisfied, cancel within 30 days of the start of your subscription and ask for a refund from the contact page. We refund everything you paid.")],
    [t("مَن يُحتسب «موظفًا»؟", "Who counts as an employee?"),
      t("من 11 موظفًا: كل موظف مسجَّل في Rosterzo ويُسجَّل في الشفتات، أما المواقع والعملاء ومشرفوك فلا يُحتسبون. حتى 10 موظفين: يُحتسب السعر بعدد المواقع لا بعدد الموظفين.", "From 11 employees: anyone in Rosterzo who gets scheduled into shifts — locations, clients and your office staff don't count. Up to 10 employees: you're priced by the number of locations, not people.")],
  ];
  return which === "billing" ? billing : general;
}

export function faq(lang, which = "general") {
  const list = faqList(lang, which);
  return `<div class="faq">${list.map(([q, a]) => `<details><summary>${q}</summary><p>${a}</p></details>`).join("")}</div>`;
}
