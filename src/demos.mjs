// The animated feature demos. Each is static markup that assets/app.js plays as a
// looping scene while it is on screen (and shows in its finished state for reduced motion).
import { tr } from "./layout.mjs";

const days = (t) => [t("الاثنين", "Mon"), t("الثلاثاء", "Tue"), t("الأربعاء", "Wed"), t("الخميس", "Thu"), t("الجمعة", "Fri"), t("السبت", "Sat"), t("الأحد", "Sun")];
const shifts = (t) => [t("الصباح", "Morning"), t("المساء", "Evening"), t("الليل", "Night")];
export const people = (t) => [
  { n: t("حسن", "Hassan"), h: 215 },
  { n: t("لمياء", "Lamia"), h: 335 },
  { n: t("كريم", "Karim"), h: 150 },
  { n: t("سارة", "Sara"), h: 20 },
  { n: t("أحمد", "Ahmed"), h: 270 },
];
const chip = (p, extra = "", cls = "") => `<span class="chip ${cls}" style="--h:${p.h}" ${extra}>${p.n}</span>`;

const frame = (inner, label) => `<div class="screen" role="img" aria-label="${label}"><div class="screen-bar"><i></i><i></i><i></i></div>${inner}</div>`;

// 1. Drag and drop onto the weekly board.
export function boardDemo(lang) {
  const t = tr(lang);
  const P = people(t);
  const d = days(t).slice(0, 5);
  const s = shifts(t);
  // cell -> who lands there, in play order
  const plan = [[0, 0, 0], [1, 0, 1], [0, 1, 2], [2, 1, 0], [3, 2, 1], [1, 2, 3], [4, 0, 4], [2, 2, 4]];
  const grid = s.map((sn, si) => `
      <div class="g-row"><div class="g-shift sh-${si}">${sn}</div>${d.map((_, di) => `<div class="g-cell" data-cell="${si}-${di}"><b class="cnt">0/1</b></div>`).join("")}</div>`).join("");
  return frame(`
    <div class="demo demo-board" data-demo="board" data-plan='${JSON.stringify(plan)}'>
      <div class="db-side">
        <div class="db-title">${t("الموظفون", "Staff")}</div>
        ${P.map((p, i) => chip(p, `data-p="${i}"`)).join("")}
      </div>
      <div class="db-grid">
        <div class="g-row g-head"><div></div>${d.map((x) => `<div>${x}</div>`).join("")}</div>
        ${grid}
      </div>
      <div class="ghost" aria-hidden="true"></div>
      <div class="cursor" aria-hidden="true"></div>
    </div>`, t("عرض متحرك لسحب الموظفين إلى الشفتات", "Animation of dragging staff into shifts"));
}

// 2. The hotel fills in its own headcounts from a private link.
export function hotelDemo(lang) {
  const t = tr(lang);
  const s = shifts(t);
  return `<div class="demo demo-hotel" data-demo="hotel" role="img" aria-label="${t("مدير الفرع يحدد عدد الأشخاص من الهاتف", "A branch manager sets headcounts from a phone")}">
    <div class="phone">
      <div class="phone-notch"></div>
      <div class="ph-head">🍽️ ${t("مطعم ليالي", "Layali Restaurant")}<small>${t("طلبات الأسبوع القادم", "Next week's requests")}</small></div>
      ${s.map((sn, i) => `<div class="ph-row"><span>${t("الجمعة", "Friday")} · ${sn}</span><span class="stepper"><i>−</i><b data-step="${i}">0</b><i class="plus" data-plus="${i}">+</i></span></div>`).join("")}
      <div class="ph-save">${t("حفظ", "Save")}</div>
    </div>
    <div class="flow-arrow" aria-hidden="true"><span></span></div>
    <div class="mini-board">
      <div class="mb-title">${t("لوحة الشركة", "Your board")} · ${t("الجمعة", "Friday")}</div>
      ${s.map((sn, i) => `<div class="mb-row" data-mb="${i}"><span class="mb-name sh-${i}">${sn}</span><span class="mb-cell"><em>${t("مغلق", "Closed")}</em><b>0/0</b></span></div>`).join("")}
      <div class="toast ok" data-toast>✓ ${t("أرسل المطعم طلباته", "The restaurant sent its requests")}</div>
    </div>
  </div>`;
}

// 3. Rules the database won't let anyone break.
export function rulesDemo(lang) {
  const t = tr(lang);
  const P = people(t);
  const tries = [
    { who: 0, msg: t("حسن غير متاح ليلة الجمعة", "Hassan isn't available Friday nights"), cell: t("الجمعة · الليل", "Fri · Night") },
    { who: 1, msg: t("لمياء تعمل في الشفت نفسه في موقع آخر", "Lamia already works this shift somewhere else"), cell: t("السبت · الصباح", "Sat · Morning") },
    { who: 2, msg: t("اكتمل هذا الشفت — الفرع طلب 2 فقط", "This shift is full — the branch asked for 2"), cell: t("الأحد · المساء", "Sun · Evening") },
    { who: 3, msg: t("سارة غير مسموح لها بالعمل في هذا الموقع", "Sara isn't assigned to this location"), cell: t("الخميس · الصباح", "Thu · Morning") },
  ];
  return frame(`
    <div class="demo demo-rules" data-demo="rules" data-tries='${tries.length}'>
      ${tries.map((x, i) => `
      <div class="rule-try" data-try="${i}">
        <div class="rt-cell"><small>${x.cell}</small><span class="rt-slot"></span></div>
        ${chip(P[x.who], "", "rt-chip")}
        <div class="rt-msg">⛔ ${x.msg}</div>
      </div>`).join("")}
    </div>`, t("عرض متحرك لمنع الأخطاء", "Animation of blocked mistakes"));
}

// 4. Hours per month, with early/late adjustments.
export function hoursDemo(lang) {
  const t = tr(lang);
  const P = people(t);
  const rows = [
    [P[0], 168, "+1:30"],
    [P[1], 152, ""],
    [P[2], 176, "−0:30"],
    [P[4], 144, "+2:00"],
  ];
  return frame(`
    <div class="demo demo-hours" data-demo="hours">
      <div class="dh-cards">
        <div><small>${t("ساعات الشهر", "Hours this month")}</small><b data-count="640">0</b></div>
        <div><small>${t("شفتات", "Shifts")}</small><b data-count="80">0</b></div>
        <div><small>${t("تغطية المواقع", "Location coverage")}</small><b data-count="100" data-suffix="%">0</b></div>
      </div>
      <table class="dh-table">
        <thead><tr><th>${t("الموظف", "Employee")}</th><th>${t("الساعات", "Hours")}</th><th>${t("تعديل", "Adjust")}</th></tr></thead>
        <tbody>${rows.map(([p, h, adj]) => `<tr><td>${chip(p)}</td><td><b data-count="${h}">0</b></td><td>${adj ? `<span class="adj ${adj.startsWith("+") ? "up" : "down"}">${adj}</span>` : "—"}</td></tr>`).join("")}</tbody>
      </table>
      <div class="dh-actions"><span class="fake-btn pulse">⬇ ${t("تنزيل Excel", "Download Excel")}</span><span class="fake-btn">🖨 ${t("طباعة", "Print")}</span></div>
    </div>`, t("عرض لساعات الشهر لكل موظف", "Monthly hours per employee"));
}

// 5. The week as an image, straight to WhatsApp.
export function imageDemo(lang) {
  const t = tr(lang);
  const P = people(t);
  const d = days(t);
  const cells = [[0, 1, 0, 4, 1, 2, 0], [2, 3, 1, 2, 4, 3, 1], [4, 0, 3, 1, 2, 4, 3]];
  const img = `<div class="sched-img">
      <div class="si-head">🏨 ${t("فندق النيل", "Nile Hotel")} · ${t("الأسبوع القادم", "Next week")}</div>
      <div class="si-grid">${d.map((x) => `<span class="si-day">${x}</span>`).join("")}
      ${cells.map((row) => row.map((p) => `<span class="si-c" style="--h:${P[p].h}">${P[p].n}</span>`).join("")).join("")}</div>
    </div>`;
  return `<div class="demo demo-image" data-demo="image" role="img" aria-label="${t("يتحول الجدول إلى صورة ويُرسل عبر واتساب", "The schedule becomes an image and goes to WhatsApp")}">
    <div class="di-source">${img}<span class="fake-btn shot">📷 ${t("صورة الجدول", "Schedule image")}</span></div>
    <div class="phone wa">
      <div class="phone-notch"></div>
      <div class="wa-head"><span class="wa-av">👥</span>${t("فريق فندق النيل", "Nile Hotel team")}</div>
      <div class="wa-body">
        <div class="wa-msg in">${t("هل صدر الجدول؟", "Is the schedule out?")}</div>
        <div class="wa-msg out wa-pic">${img}<small>${t("جدول الأسبوع القادم 👆", "Next week's schedule 👆")} ✓✓</small></div>
        <div class="wa-msg in wa-late">${t("ممتاز، شكرًا! 🙏", "Perfect, thanks! 🙏")}</div>
      </div>
    </div>
  </div>`;
}

// 6. Live sync between the laptop and the phone.
export function syncDemo(lang) {
  const t = tr(lang);
  const P = people(t);
  const s = shifts(t);
  const col = () => s.map((sn, i) => `<div class="sy-row"><span class="sh-${i}">${sn}</span><span class="sy-cell" data-sync="${i}">${i === 0 ? chip(P[0]) : ""}</span></div>`).join("");
  return `<div class="demo demo-sync" data-demo="sync" role="img" aria-label="${t("يظهر التعديل على جميع الأجهزة في اللحظة نفسها", "Changes appear on every device instantly")}">
    <div class="laptop"><div class="lp-screen"><div class="sy-title">💻 ${t("المكتب", "Office")}</div>${col()}</div><div class="lp-base"></div></div>
    <div class="sync-wave" aria-hidden="true"><i></i><i></i><i></i></div>
    <div class="phone sm"><div class="phone-notch"></div><div class="sy-title">📱 ${t("وأنت خارج المكتب", "On the go")}</div>${col()}</div>
    <div class="sync-chips" hidden>${chip(P[1])}${chip(P[3])}</div>
  </div>`;
}

// 7. Each employee opens their own account: own shifts, hours and availability.
export function staffDemo(lang) {
  const t = tr(lang);
  const me = people(t)[0];
  const d = days(t);
  const mine = [
    [d[0], t("فندق النيل", "Nile Hotel"), "07:00 – 15:00"],
    [d[2], t("مطعم ليالي", "Layali Restaurant"), "12:00 – 17:00"],
    [d[4], t("فندق النيل", "Nile Hotel"), "15:00 – 23:00"],
  ];
  const off = [[1, 2], [4, 0], [6, 1]];
  return `<div class="demo demo-staff" data-demo="staff" role="img" aria-label="${t("الموظف يفتح حسابه ويرى شفتاته وساعاته", "An employee opens their account and sees their shifts and hours")}">
    <div class="phone staff-phone">
      <div class="phone-notch"></div>
      <div class="st-head"><span class="st-av" style="--h:${me.h}">${me.n.slice(0, 1)}</span><div><b>${me.n}</b><small>Rosterzo</small></div></div>
      <div class="st-toast" data-st-toast>🔔 ${t("جدول الأسبوع القادم جاهز", "Next week's schedule is ready")}</div>
      <div class="st-tabs"><span data-st-tab="0" class="on">${t("جدولي", "My shifts")}</span><span data-st-tab="1">${t("ساعاتي", "My hours")}</span><span data-st-tab="2">${t("مواعيدي", "Availability")}</span></div>
      <div class="st-view on" data-st-view="0">
        ${mine.map(([day, place, time]) => `<div class="st-shift"><b>${day}</b><span>${place}</span><em dir="ltr">${time}</em></div>`).join("")}
      </div>
      <div class="st-view" data-st-view="1">
        <div class="st-big"><b data-st-hours>0</b><small>${t("ساعة هذا الشهر", "hours this month")}</small></div>
        ${[38, 40, 36, 38].map((h, i) => `<div class="st-week"><span>${t(`الأسبوع ${i + 1}`, `Week ${i + 1}`)}</span><b>${h}</b></div>`).join("")}
      </div>
      <div class="st-view" data-st-view="2">
        <div class="st-grid"><span></span>${shifts(t).map((s) => `<span class="st-p">${s}</span>`).join("")}
        ${d.map((day, i) => `<span class="st-day">${day}</span>${[0, 1, 2].map((p) => `<i${off.some(([a, b]) => a === i && b === p) ? ' class="x"' : ""}${i === 5 && p === 2 ? " data-st-new" : ""}></i>`).join("")}`).join("")}</div>
        <div class="st-sent" data-st-sent>✓ ${t("أُرسل الطلب للشركة", "Request sent to the company")}</div>
      </div>
    </div>
    <ul class="st-notes">
      <li>🚫📷 ${t("لا صور للجدول", "No schedule photos")}</li>
      <li>🚫💬 ${t("لا رسائل واتساب", "No WhatsApp messages")}</li>
      <li>✅ ${t("كل موظف يرى جدوله", "Everyone sees their own shifts")}</li>
    </ul>
  </div>`;
}
