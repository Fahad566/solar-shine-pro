(function () {
  const S = window.SITE;
  const $ = (s, r = document) => r.querySelector(s);
  const $$ = (s, r = document) => [...r.querySelectorAll(s)];
  const form = $("#bookForm"), cal = $("#cal"), slotsBox = $("#slots"), err = $("#formErr");
  const DOW = ["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"];
  const MON = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"];
  const iso = d => `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-${String(d.getDate()).padStart(2, "0")}`;
  const nice = d => `${DOW[d.getDay()]}, ${d.getDate()} ${MON[d.getMonth()]} ${d.getFullYear()}`;

  /* ---------- busy days: config + optional Google Sheet ---------- */
  const busy = {}; // "2026-12-05" -> Set("morning") or Set("*")
  function addBusy(line) {
    const [date, slot] = String(line).trim().split(/[\s,;]+/);
    if (!/^\d{4}-\d{2}-\d{2}$/.test(date || "")) return;
    (busy[date] = busy[date] || new Set()).add(slot ? slot.toLowerCase() : "*");
  }
  S.blocked.forEach(addBusy);

  async function loadSheet() {
    if (!S.sheetCsvUrl) return;
    try {
      const txt = await (await fetch(S.sheetCsvUrl + (S.sheetCsvUrl.includes("?") ? "&" : "?") + "t=" + Date.now())).text();
      txt.split(/\r?\n/).slice(1).forEach(row => {
        const [d, s] = row.split(",").map(x => (x || "").replace(/"/g, "").trim());
        addBusy(d + (s ? " " + s : ""));
      });
    } catch (e) { console.warn("Sheet load failed, using config only", e); }
  }
  const slotFree = (date, id) => !(busy[date] && (busy[date].has("*") || busy[date].has(id)));
  const dayState = date => {
    const free = S.slots.filter(s => slotFree(date, s.id)).length;
    return free === 0 ? "full" : free < S.slots.length ? "half" : "free";
  };

  /* ---------- calendar ---------- */
  let selDate = null, selSlot = null;
  function renderCal() {
    const start = new Date(); start.setHours(0, 0, 0, 0); start.setDate(start.getDate() + 1); // kal se
    const days = [];
    for (let i = 0; i < S.daysAhead; i++) { const d = new Date(start); d.setDate(start.getDate() + i); days.push(d); }
    const first = days[0], last = days[days.length - 1];
    let html = `<p class="cal-month">${MON[first.getMonth()]}${first.getMonth() !== last.getMonth() ? " – " + MON[last.getMonth()] : ""} ${last.getFullYear()}</p>`;
    html += DOW.map(d => `<span class="cal-dow">${d}</span>`).join("");
    html += "<span class='pad'></span>".repeat(first.getDay());
    days.forEach(d => {
      const k = iso(d), off = S.weeklyOff.includes(d.getDay()), st = off ? "full" : dayState(k);
      const lbl = st === "full" ? (off ? "Off" : "Booked") : st === "half" ? "1 slot" : "Free";
      html += `<button type="button" class="day ${st === "half" ? "half" : ""}" data-d="${k}" ${st === "full" ? "disabled" : ""} aria-label="${nice(d)} ${lbl}">${d.getDate()}<small>${lbl}</small></button>`;
    });
    cal.innerHTML = html;
    $$(".day", cal).forEach(b => b.addEventListener("click", () => pickDate(b)));
  }
  function pickDate(b) {
    $$(".day", cal).forEach(x => x.classList.toggle("sel", x === b));
    selDate = b.dataset.d; selSlot = null;
    form.date.value = selDate; form.slot.value = "";
    slotsBox.innerHTML = S.slots.map(s => `<button type="button" class="slot" data-s="${s.id}" ${slotFree(selDate, s.id) ? "" : "disabled"}><b>${s.label}</b>${s.time}</button>`).join("");
    $$(".slot", slotsBox).forEach(sb => sb.addEventListener("click", () => {
      $$(".slot", slotsBox).forEach(x => x.classList.toggle("sel", x === sb));
      selSlot = sb.dataset.s; form.slot.value = selSlot; err.textContent = "";
    }));
    const freeOnes = $$(".slot:not(:disabled)", slotsBox);
    if (freeOnes.length === 1) freeOnes[0].click();
  }

  /* ---------- service-dependent fields + estimate ---------- */
  const svc = () => form.service.value;
  function syncFields() {
    const s = svc();
    $("#fPlates").hidden = !(s === "Cleaning" || s === "Inspection / Maintenance");
    $("#fKw").hidden = s === "Cleaning";
    $("#fPlan").hidden = s !== "Cleaning";
    estimate();
  }
  function estimate() {
    const box = $("#estimate"), n = parseInt(form.plates.value, 10);
    if (svc() !== "Cleaning" || !n) { box.hidden = true; return; }
    const c = S.cleaning, plan = form.plan.value;
    let one = Math.max(n * c.perPlate, c.minimumCharge), txt;
    if (plan === "Monthly") {
      const per = Math.round(one * (1 - c.monthlyDiscount / 100));
      $("#estAmount").textContent = "Rs " + (per * 2).toLocaleString("en-PK") + " / mahina";
      txt = `${n} plates · 2 visits × Rs ${per.toLocaleString("en-PK")} (${c.monthlyDiscount}% off)`;
    } else if (plan === "Yearly contract") {
      $("#estAmount").textContent = "Custom quote"; txt = `${n} plates · rate WhatsApp par`;
    } else {
      $("#estAmount").textContent = "Rs " + one.toLocaleString("en-PK");
      txt = `${n} plates × Rs ${c.perPlate}` + (n * c.perPlate < c.minimumCharge ? ` (minimum Rs ${c.minimumCharge})` : "");
    }
    $("#estNote").textContent = txt + ". Final rate site par confirm hoga.";
    box.hidden = false;
  }
  form.addEventListener("change", e => { if (["service", "plan", "kw", "place"].includes(e.target.name)) syncFields(); });
  form.plates.addEventListener("input", estimate);

  /* buttons around the site that pre-fill the form */
  $$("[data-pick]").forEach(a => a.addEventListener("click", () => {
    const r = form.querySelector(`input[name=service][value="${a.dataset.pick}"]`); if (r) r.checked = true;
    if (a.dataset.plan) form.plan.value = a.dataset.plan;
    if (a.dataset.kw) [...form.kw.options].forEach(o => { if (o.text === a.dataset.kw) form.kw.value = o.value || o.text; });
    syncFields();
  }));

  /* ---------- submit -> WhatsApp ---------- */
  form.addEventListener("submit", e => {
    e.preventDefault(); err.textContent = "";
    $$(".field.bad", form).forEach(f => f.classList.remove("bad"));
    const need = ["name", "phone", "address"].filter(k => !form[k].value.trim());
    need.forEach(k => form[k].closest(".field").classList.add("bad"));
    const phoneOk = /^(\+?92|0)?3\d{9}$/.test(form.phone.value.replace(/[\s-]/g, ""));
    if (!selDate) return fail("Pehle koi free din chunein.", cal);
    if (!selSlot) return fail("Subah ya shaam ka time chunein.", slotsBox);
    if (need.length) return fail("Naam, phone aur address zaroori hain.", form[need[0]]);
    if (!phoneOk) { form.phone.closest(".field").classList.add("bad"); return fail("Phone number sahi likhein (03xx xxxxxxx).", form.phone); }

    const s = svc(), slot = S.slots.find(x => x.id === selSlot), d = new Date(selDate + "T00:00");
    const L = ["*Assalam o Alaikum! Nayi booking — " + S.name + "*", "", "*Service:* " + s];
    if (s === "Cleaning") { L.push("*Plan:* " + form.plan.value); }
    if (!$("#fPlates").hidden && form.plates.value) L.push("*Plates:* " + form.plates.value);
    if (!$("#fKw").hidden && form.kw.value) L.push("*System:* " + form.kw.value);
    L.push("*Jagah:* " + form.place.value);
    L.push("*Date:* " + nice(d), "*Time:* " + slot.label + " (" + slot.time + ")", "");
    L.push("*Naam:* " + form.name.value.trim(), "*Phone:* " + form.phone.value.trim(), "*Address:* " + form.address.value.trim());
    if (form.notes.value.trim()) L.push("*Note:* " + form.notes.value.trim());
    if (!$("#estimate").hidden) L.push("", "_Website estimate: " + $("#estAmount").textContent + "_");
    L.push("", "Please confirm kar dein.");

    window.open("https://wa.me/" + S.whatsapp + "?text=" + encodeURIComponent(L.join("\n")), "_blank", "noopener");
  });
  function fail(msg, el) { err.textContent = msg; (el.scrollIntoView ? el : form).scrollIntoView({ behavior: "smooth", block: "center" }); if (el.focus) el.focus({ preventScroll: true }); }

  syncFields();
  loadSheet().then(renderCal);
})();
