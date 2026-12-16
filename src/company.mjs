// The company behind Rosterzo, shown in the footer, on the contact page and at the top of
// every legal page. Fill these in once the company is registered: a field left null is
// shown as "published after registration", never invented. The build lists what is
// still missing.
export const COMPANY = {
  tradeName: "Rosterzo",
  legalName: null, // e.g. the registered name of the B.V. or eenmanszaak
  kvk: null, // Chamber of Commerce (KvK) number
  vat: null, // VAT id (btw-identificatienummer)
  address: null, // registered address
  email: null, // e.g. an address on the product's own domain once it is bought
  phone: null,
  court: null, // the district court for disputes (rechtbank), usually where the company is registered
};

// Set to true only after a lawyer has reviewed the privacy policy, terms, refund policy
// and cookie statement. Until then every legal page says it is a draft.
export const LEGAL_REVIEWED = false;

const LABELS = {
  tradeName: ["الاسم التجاري", "Trade name", "Handelsnaam"],
  legalName: ["الاسم القانوني", "Legal name", "Statutaire naam"],
  kvk: ["رقم السجل التجاري (KvK)", "Chamber of Commerce (KvK) number", "KvK-nummer"],
  vat: ["رقم ضريبة القيمة المضافة", "VAT number", "Btw-nummer"],
  address: ["العنوان", "Address", "Adres"],
  email: ["البريد الإلكتروني", "Email", "E-mail"],
  phone: ["الهاتف", "Phone", "Telefoon"],
};
const IDX = { ar: 0, en: 1, nl: 2 };
const PENDING = ["يُنشر هنا بعد تسجيل الشركة", "Published here once the company is registered", "Wordt hier vermeld zodra het bedrijf is ingeschreven"];

export const missingCompany = () => Object.keys(LABELS).filter((k) => !COMPANY[k]);

/** The company details as a definition list; a missing field says it is still to come. */
export function companyDetails(lang, cls = "company") {
  const i = IDX[lang];
  const rows = Object.keys(LABELS).map((k) => {
    const v = COMPANY[k];
    const value = v ? (k === "email" ? `<a href="mailto:${v}" dir="ltr">${v}</a>` : k === "phone" ? `<span dir="ltr">${v}</span>` : v) : `<span class="pending">${PENDING[i]}</span>`;
    return `<div><dt>${LABELS[k][i]}</dt><dd>${value}</dd></div>`;
  });
  return `<dl class="${cls}">${rows.join("")}</dl>`;
}
