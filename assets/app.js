// Site behaviour: mobile menu, pricing toggle, savings calculator, the contact form,
// and the looping feature demos (played only while on screen).
(() => {
  const $ = (s, r = document) => r.querySelector(s);
  const $$ = (s, r = document) => [...r.querySelectorAll(s)];
  const lang = document.documentElement.lang;
  const ar = lang === "ar", nl = lang === "nl";
  const reduce = matchMedia("(prefers-reduced-motion: reduce)").matches;
  const sleep = (ms) => new Promise((r) => setTimeout(r, ms));

  $$("[data-year]").forEach((el) => (el.textContent = new Date().getFullYear()));

  // ---------- mobile menu ----------
  const menuBtn = $(".menu-btn"), mnav = $("#mnav");
  menuBtn?.addEventListener("click", () => {
    const open = menuBtn.getAttribute("aria-expanded") !== "true";
    menuBtn.setAttribute("aria-expanded", open);
    mnav.hidden = !open;
  });
  const closeMenu = () => { mnav.hidden = true; menuBtn.setAttribute("aria-expanded", "false"); };
  mnav?.addEventListener("click", (e) => { if (e.target.closest("a")) closeMenu(); });
  // Escape or a tap outside the bar closes the menu too.
  document.addEventListener("keydown", (e) => { if (e.key === "Escape" && mnav && !mnav.hidden) { closeMenu(); menuBtn.focus(); } });
  document.addEventListener("click", (e) => { if (mnav && !mnav.hidden && !e.target.closest(".nav")) closeMenu(); });

  // ---------- pricing: monthly / yearly and the per-employee total ----------
  const money = (n) => {
    const loc = nl ? "nl" : "en";
    const v = Number.isInteger(n) ? n.toLocaleString(loc) : n.toLocaleString(loc, { minimumFractionDigits: 2, maximumFractionDigits: 2 });
    return ar ? `${v}€` : nl ? `€ ${v}` : `€${v}`;
  };
  $$("[data-price]").forEach((box) => {
    const scope = box.parentElement;
    const group = $(".billing-toggle", scope);
    const range = $("[data-emp-range]", box);
    let mode = "monthly";
    const update = () => {
      const n = Number(range.value);
      $("[data-emp]", box).textContent = n;
      // The maths is in assets/pricing.js (shared with the build and its test).
      const p = window.rosterzoPrice(n, mode === "yearly");
      $$("[data-tier]", box).forEach((el) => el.classList.toggle("on", (el.dataset.tier === "small") === p.small));
      $("[data-total]", box).textContent = money(p.total);
      const was = $("[data-was]", box);
      was.hidden = mode === "monthly";
      was.textContent = money(p.full);
      // Show the sum: unit [× employees] [× 12] = total
      const parts = [money(p.unit), ...(p.small ? [] : [String(p.units)]), ...(p.months > 1 ? ["12"] : [])];
      $("[data-calc-label]", box).textContent = box.dataset["calc" + (p.small ? "Small" : "Team") + (mode === "yearly" ? "Yearly" : "Monthly")] + ":";
      $("[data-calc-sum]", box).textContent = parts.length > 1 ? `${parts.join(" × ")} = ${money(p.total)}` : money(p.total);
    };
    group?.addEventListener("click", (e) => {
      const btn = e.target.closest("[data-billing]");
      if (!btn) return;
      mode = btn.dataset.billing;
      $$("[data-billing]", group).forEach((b) => b.setAttribute("aria-pressed", b === btn));
      $$("[data-monthly]", scope).forEach((el) => (el.textContent = el.dataset[mode]));
      update();
    });
    range.addEventListener("input", update);
    update();
  });

  // ---------- savings calculator ----------
  const roi = $("[data-roi]");
  if (roi) {
    const update = () => {
      const v = Object.fromEntries([...new FormData(roi)].map(([k, x]) => [k, Number(x)]));
      $$("[data-out]", roi).forEach((o) => (o.textContent = v[o.dataset.out]));
      const hours = Math.round(v.hours * 0.7 * 4.33);
      const saved = Math.round(hours * v.rate);
      // The prices come from pricing.js (loaded before this file), the same as the price card.
      const { small, total: cost } = window.rosterzoPrice(v.employees, false);
      const x = Math.round((saved / cost) * 10) / 10;
      $('[data-res="plan"]', roi).textContent = ar
        ? (small ? `Rosterzo لموقع واحد (حتى 10 موظفين) بسعر ${money(cost)} شهريًا` : `Rosterzo لـ ${v.employees} موظف بسعر ${money(cost)} شهريًا`) + (x >= 1 ? ` — أي أن ما ستوفّره نحو ${x} أضعاف التكلفة.` : ".")
        : nl
        ? (small ? `Rosterzo voor één locatie (tot 10 medewerkers) kost ${money(cost)} per maand` : `Rosterzo voor ${v.employees} medewerkers kost ${money(cost)} per maand`) + (x >= 1 ? ` — u bespaart ongeveer ${x}× de kosten.` : ".")
        : (small ? `Rosterzo for one location (up to 10 employees) is ${money(cost)}/month` : `Rosterzo for ${v.employees} employees is ${money(cost)}/month`) + (x >= 1 ? ` — you'd save about ${x}× the cost.` : ".");
    };
    roi.addEventListener("input", update);
    roi.addEventListener("submit", (e) => e.preventDefault()); // Enter in a field must not reload the page
    update();
  }

  // ---------- contact form -> Supabase leads ----------
  // The contact form, and the short ones (call, template): data-note and [data-extra] fields
  // go in front of the message, and data-download shows a download link once sent.
  const form = $("[data-lead]");
  if (form) {
    const topic = new URLSearchParams(location.search).get("topic");
    if (topic && form.topic.querySelector?.(`option[value="${CSS.escape(topic)}"]`)) form.topic.value = topic;
    const val = (name) => (form.elements[name]?.value ?? "").trim();
    const msg = $(".form-msg", form);
    const say = (key, cls = "") => { msg.textContent = msg.dataset[key]; msg.className = "form-msg " + cls; };
    form.addEventListener("submit", async (e) => {
      e.preventDefault();
      if (form.website.value) return say("ok", "ok"); // bots fill the hidden field
      const email = form.email.value.trim();
      if (!form.name.value.trim() || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email) || !form.consent.checked) return say("invalid", "err");
      const extra = [form.dataset.note, ...$$("[data-extra]", form).filter((el) => el.value).map((el) => `${el.dataset.extra}: ${el.value}`)].filter(Boolean).join(" | ");
      const body = {
        name: val("name"), company: val("company"), email,
        phone: val("phone"), employees: val("employees"), message: [extra, val("message")].filter(Boolean).join("\n").slice(0, 2000),
        topic: form.topic.value, lang: form.dataset.lang, page: location.pathname,
      };
      const btn = $("button[type=submit]", form);
      btn.disabled = true;
      say("sending");
      try {
        // With Turnstile on (data-turnstile), the form goes to our own function, which checks
        // the token before it stores the lead; without it, straight to the database as before.
        const checked = form.dataset.turnstile;
        const token = checked ? (form.elements["cf-turnstile-response"]?.value ?? "") : "";
        if (checked && !token) { btn.disabled = false; return say("invalid", "err"); }
        const res = checked
          ? await fetch(checked, { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ ...body, token, website: form.website.value }) })
          : await fetch(form.dataset.url, {
            method: "POST",
            headers: { apikey: form.dataset.key, "Content-Type": "application/json", Prefer: "return=minimal" },
            body: JSON.stringify(body),
          });
        if (!res.ok) throw new Error(String(res.status));
        form.classList.add("sent");
        say("ok", "ok");
        const dl = $(".dl-link", form);
        if (dl) { dl.href = form.dataset.download; dl.hidden = false; }
      } catch {
        window.turnstile?.reset(); // a token works once: get a new one for the next try
        btn.disabled = false;
        say("err", "err");
      }
    });
  }

  // ---------- demos ----------
  // Position of an element inside its demo, in layout pixels (ignores the hero's 3D tilt).
  const pos = (el, root) => {
    let x = 0, y = 0;
    for (let n = el; n && n !== root; n = n.offsetParent) { x += n.offsetLeft; y += n.offsetTop; }
    return { x, y, w: el.offsetWidth, h: el.offsetHeight };
  };
  const move = (el, from, to, ms) =>
    el.animate([{ transform: `translate(${from.x}px,${from.y}px)` }, { transform: `translate(${to.x}px,${to.y}px)` }],
      { duration: ms, easing: "cubic-bezier(.45,.05,.3,1)", fill: "forwards" }).finished;

  const scenes = {
    async board(root, alive) {
      const plan = JSON.parse(root.dataset.plan);
      const ghost = $(".ghost", root), cursor = $(".cursor", root);
      const cells = $$(".g-cell", root);
      cells.forEach((c) => { $$(".chip", c).forEach((x) => x.remove()); c.classList.remove("full", "hot"); $(".cnt", c).textContent = "0/1"; });
      if (reduce) return plan.forEach(([d, s, p]) => drop(d, s, p));
      function drop(d, s, p) {
        const cell = $(`[data-cell="${s}-${d}"]`, root);
        const src = $(`[data-p="${p}"]`, root);
        cell.insertBefore(src.cloneNode(true), $(".cnt", cell)).removeAttribute("data-p");
        cell.classList.add("full");
        $(".cnt", cell).textContent = "1/1";
      }
      await sleep(600);
      for (const [d, s, p] of plan) {
        if (!alive()) return;
        const src = $(`[data-p="${p}"]`, root);
        const cell = $(`[data-cell="${s}-${d}"]`, root);
        const a = pos(src, root), b = pos(cell, root);
        ghost.innerHTML = src.outerHTML;
        cursor.style.opacity = ghost.style.opacity = 1;
        src.classList.add("lift");
        const from = { x: a.x, y: a.y }, to = { x: b.x + 4, y: b.y + 6 };
        const cf = { x: a.x + a.w / 2, y: a.y + a.h / 2 }, ct = { x: to.x + 14, y: to.y + 10 };
        await Promise.all([move(ghost, from, to, 900), move(cursor, cf, ct, 900).then(() => cell.classList.add("hot"))]);
        src.classList.remove("lift");
        ghost.style.opacity = 0;
        drop(d, s, p);
        await sleep(250);
        cell.classList.remove("hot");
        await sleep(250);
      }
      cursor.style.opacity = 0;
      await sleep(2600);
    },

    async hotel(root, alive) {
      const want = [2, 1, 1];
      const rows = $$("[data-mb]", root), steps = $$("[data-step]", root), toast = $("[data-toast]", root);
      const closed = ar ? "مغلق" : nl ? "Gesloten" : "Closed", open = ar ? "مطلوب" : nl ? "Nodig" : "Needed";
      const reset = () => {
        steps.forEach((s) => (s.textContent = 0));
        rows.forEach((r) => { r.classList.remove("open"); $("em", r).textContent = closed; $("b", r).textContent = "0/0"; });
        toast.classList.remove("show"); root.classList.remove("flowing");
      };
      const openAll = () => rows.forEach((r, i) => { r.classList.add("open"); $("em", r).textContent = open; $("b", r).textContent = `0/${want[i]}`; });
      reset();
      if (reduce) { want.forEach((n, i) => (steps[i].textContent = n)); openAll(); return; }
      await sleep(700);
      for (let i = 0; i < 3; i++)
        for (let k = 0; k < want[i]; k++) {
          if (!alive()) return;
          const plus = $(`[data-plus="${i}"]`, root);
          plus.classList.add("tap"); await sleep(160); plus.classList.remove("tap");
          steps[i].textContent = k + 1; await sleep(380);
        }
      const save = $(".ph-save", root);
      save.classList.add("tap"); await sleep(200); save.classList.remove("tap");
      root.classList.add("flowing"); await sleep(1100); root.classList.remove("flowing");
      for (let i = 0; i < 3; i++) {
        rows[i].classList.add("open"); $("em", rows[i]).textContent = open; $("b", rows[i]).textContent = `0/${want[i]}`;
        await sleep(300);
      }
      toast.classList.add("show");
      await sleep(3200);
    },

    async rules(root, alive) {
      const tries = $$(".rule-try", root);
      tries.forEach((t) => t.classList.remove("active", "done"));
      if (reduce) return tries.forEach((t) => t.classList.add("done"));
      await sleep(500);
      for (const t of tries) {
        if (!alive()) return;
        const chip = $(".rt-chip", t), slot = $(".rt-slot", t);
        const dx = slot.getBoundingClientRect().left - chip.getBoundingClientRect().left;
        chip.style.setProperty("--dx", dx + "px");
        t.classList.add("active");
        await sleep(1900);
        t.classList.replace("active", "done");
      }
      await sleep(2600);
    },

    async hours(root, alive) {
      const nums = $$("[data-count]", root);
      const show = (k) => nums.forEach((n) => (n.textContent = Math.round(n.dataset.count * k) + (n.dataset.suffix || "")));
      if (reduce) return show(1);
      show(0);
      await sleep(400);
      for (let i = 1; i <= 30; i++) { if (!alive()) return; show(i / 30); await sleep(40); }
      await sleep(4500);
    },

    async image(root, alive) {
      const shot = $(".shot", root);
      root.classList.remove("sent", "replied");
      if (reduce) return root.classList.add("sent", "replied");
      await sleep(900);
      if (!alive()) return;
      shot.classList.add("tap"); await sleep(250); shot.classList.remove("tap");
      await sleep(400);
      root.classList.add("sent"); await sleep(1300);
      root.classList.add("replied"); await sleep(3000);
    },

    async staff(root, alive) {
      const tabs = $$("[data-st-tab]", root), views = $$("[data-st-view]", root);
      const show = (i) => { tabs.forEach((x, j) => x.classList.toggle("on", i === j)); views.forEach((x, j) => x.classList.toggle("on", i === j)); };
      const cards = $$(".st-shift", root), hours = $("[data-st-hours]", root), cell = $("[data-st-new]", root);
      const toast = $("[data-st-toast]", root), sent = $("[data-st-sent]", root);
      show(0);
      cards.forEach((c) => c.classList.toggle("in", false));
      hours.textContent = 0;
      [cell, toast, sent].forEach((x, i) => x.classList.toggle(i ? "show" : "x", false));
      if (reduce) { cards.forEach((c) => c.classList.add("in")); hours.textContent = 152; return; }
      await sleep(600);
      toast.classList.add("show"); await sleep(1200); toast.classList.toggle("show", false);
      for (const c of cards) { if (!alive()) return; c.classList.add("in"); await sleep(450); }
      await sleep(1400);
      show(1);
      for (let i = 1; i <= 20; i++) { if (!alive()) return; hours.textContent = Math.round((152 * i) / 20); await sleep(40); }
      await sleep(1600);
      show(2); await sleep(900);
      if (!alive()) return;
      cell.classList.add("x"); await sleep(500); sent.classList.add("show");
      await sleep(2600);
    },

    async sync(root, alive) {
      const [laptop, phone] = [$$(".laptop [data-sync]", root), $$(".phone [data-sync]", root)];
      const extra = $$(".sync-chips .chip", root);
      const reset = () => [...laptop, ...phone].forEach((c, i) => $$(".chip", c).forEach((x, j) => (i % 3 || j) && x.remove()));
      reset();
      const add = (cells, i, chip) => { cells[i].append(chip.cloneNode(true)); cells[i].classList.add("flash"); setTimeout(() => cells[i].classList.remove("flash"), 700); };
      if (reduce) { add(laptop, 1, extra[0]); add(phone, 1, extra[0]); add(laptop, 2, extra[1]); add(phone, 2, extra[1]); return; }
      for (const [i, from, to] of [[1, laptop, phone], [2, phone, laptop]]) {
        await sleep(1100);
        if (!alive()) return;
        add(from, i, extra[i - 1]);
        root.classList.add("pulsing"); await sleep(900); root.classList.remove("pulsing");
        add(to, i, extra[i - 1]);
      }
      await sleep(2600);
    },
  };

  $$("[data-demo]").forEach((root) => {
    const scene = scenes[root.dataset.demo];
    let visible = false, running = false;
    const loop = async () => {
      if (running) return;
      running = true;
      try { while (visible) { await scene(root, () => visible); if (reduce) break; } }
      finally { running = false; }
    };
    new IntersectionObserver(([e]) => { visible = e.isIntersecting; if (visible) loop(); }, { threshold: 0.35 }).observe(root);
  });
})();
