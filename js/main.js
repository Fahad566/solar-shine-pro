(function () {
  const S = window.SITE;
  const $ = (s, r = document) => r.querySelector(s);
  const $$ = (s, r = document) => [...r.querySelectorAll(s)];
  const rs = n => "Rs " + Number(n).toLocaleString("en-PK");

  /* ---------- nav ---------- */
  const nav = $("#nav"), burger = $("#burger"), links = $("#navLinks");
  const onScroll = () => nav.classList.toggle("solid", scrollY > 40);
  addEventListener("scroll", onScroll, { passive: true }); onScroll();
  burger.addEventListener("click", () => {
    const open = links.classList.toggle("open");
    burger.setAttribute("aria-expanded", open);
  });
  $$("a", links).forEach(a => a.addEventListener("click", () => { links.classList.remove("open"); burger.setAttribute("aria-expanded", false); }));

  /* ---------- reveal + counters ---------- */
  const io = new IntersectionObserver(es => es.forEach(e => {
    if (!e.isIntersecting) return;
    e.target.classList.add("in");
    $$("[data-count]", e.target).forEach(countUp);
    io.unobserve(e.target);
  }), { threshold: 0.15, rootMargin: "0px 0px -40px 0px" });
  // stagger siblings a little
  $$(".reveal").forEach(el => {
    const sibs = [...el.parentElement.children].filter(c => c.classList.contains("reveal"));
    el.style.transitionDelay = Math.min(sibs.indexOf(el), 5) * 80 + "ms";
    io.observe(el);
  });
  function countUp(el) {
    const end = +el.dataset.count, t0 = performance.now(), d = 1400;
    const tick = t => { const p = Math.min((t - t0) / d, 1); el.textContent = Math.round(end * (1 - Math.pow(1 - p, 3))); if (p < 1) requestAnimationFrame(tick); };
    requestAnimationFrame(tick);
  }

  /* ---------- before / after ---------- */
  const ba = $("#ba"), range = $("#baRange");
  range.addEventListener("input", () => ba.style.setProperty("--pos", range.value + "%"));
  // gentle hint animation once visible
  new IntersectionObserver((es, o) => es.forEach(e => {
    if (!e.isIntersecting) return; o.disconnect();
    let t0 = performance.now();
    const hint = t => { const p = (t - t0) / 1600; if (p > 1 || range.dataset.touched) return;
      const v = 50 + Math.sin(p * Math.PI * 2) * 18; ba.style.setProperty("--pos", v + "%"); range.value = v; requestAnimationFrame(hint); };
    setTimeout(() => requestAnimationFrame(t => { t0 = t; hint(t); }), 500);
  }), { threshold: .5 }).observe(ba);
  range.addEventListener("pointerdown", () => range.dataset.touched = 1);

  /* ---------- rates from config ---------- */
  $$("[data-rate]").forEach(el => {
    const k = el.dataset.rate, v = S.cleaning[k];
    el.textContent = k === "monthlyDiscount" ? v : rs(v);
  });

  /* ---------- kW packages ---------- */
  const PK = {
    3:  { for: "Chhota ghar: din mein fans, lights, fridge aur ek chhoti motor.", plates: "5–6 × 585W", inv: "4 kW hybrid", day: "11–13", month: "~350", roof: "~350 sq ft", cost: "Rs 3.5–4.5 lakh",
          runs: ["Fans + LED lights (poora ghar)", "Fridge, TV, washing machine", "Ek inverter AC sirf din mein (thori der)"] },
    5:  { for: "Sab se mashhoor: aam 5 marla / 10 marla ghar ke liye.", plates: "9 × 585W", inv: "6 kW hybrid", day: "18–22", month: "~600", roof: "~550 sq ft", cost: "Rs 5.5–7 lakh",
          runs: ["1 × 1.5 ton inverter AC din mein", "Fans, lights, fridge, TV", "Pani ki motor (1 HP)", "Net metering se bill bohat kam"] },
    10: { for: "Bara ghar ya 2 AC wala ghar, ya chhota office.", plates: "17–18 × 585W", inv: "10–12 kW hybrid", day: "38–44", month: "~1,200", roof: "~1,000 sq ft", cost: "Rs 9.5–12 lakh",
          runs: ["2–3 × 1.5 ton inverter AC din mein", "Poora ghar ka load + motor", "Net metering par bill zero ke qareeb"] },
    15: { for: "Kothi, dukaan, school, factory: custom design.", plates: "26+ × 585W", inv: "15 kW+ on-grid / hybrid", day: "60+", month: "~1,800+", roof: "1,500+ sq ft", cost: "Site visit ke baad",
          runs: ["4+ AC, commercial load", "3-phase system", "Tube well / industrial motor (alag design)"] }
  };
  const tabs = $("#kwTabs"), ink = $(".tab-ink", tabs), pkg = $("#pkg");
  function moveInk(b) { ink.style.width = b.offsetWidth + "px"; ink.style.transform = `translateX(${b.offsetLeft}px)`; }
  function showKw(kw, animate) {
    const p = PK[kw];
    $("#pkgKw").textContent = kw == 15 ? "15+" : kw;
    $("#pkgFor").textContent = p.for; $("#pkgPlates").textContent = p.plates; $("#pkgInv").textContent = p.inv;
    $("#pkgDay").textContent = p.day; $("#pkgMonth").textContent = p.month; $("#pkgRoof").textContent = p.roof; $("#pkgCost").textContent = p.cost;
    $("#pkgRuns").innerHTML = p.runs.map(r => `<li>${r}</li>`).join("");
    $("#pkgBook").dataset.kw = kw == 15 ? "15 kW" : kw + " kW";
    if (animate) { pkg.classList.remove("swap"); void pkg.offsetWidth; pkg.classList.add("swap"); }
  }
  $$("button", tabs).forEach(b => b.addEventListener("click", () => {
    $$("button", tabs).forEach(x => x.classList.toggle("on", x === b)); moveInk(b); showKw(b.dataset.kw, true);
  }));
  showKw(5);
  const initInk = () => moveInk($("button.on", tabs));
  addEventListener("load", initInk); addEventListener("resize", initInk); document.fonts && document.fonts.ready.then(initInk);

  /* ---------- brand tabs ---------- */
  $$("#brandTabs button").forEach(b => b.addEventListener("click", () => {
    $$("#brandTabs button").forEach(x => x.classList.toggle("on", x === b));
    $$(".brand-panel").forEach(p => p.classList.toggle("on", p.dataset.b === b.dataset.b));
  }));

  /* ---------- contact ---------- */
  const wa = "https://wa.me/" + S.whatsapp + "?text=" + encodeURIComponent("Assalam o Alaikum, mujhe solar ke baare mein maloomat chahiye.");
  $("#waFloat").href = wa; $("#waLink").href = wa;
  $("#callLink").href = "tel:" + S.phones[0].number.replace(/\s/g, "");
  $("#phoneList").innerHTML = S.phones.map(p => `<li><span>${p.label}</span><a href="tel:${p.number.replace(/\s/g, "")}">${p.number}</a></li>`).join("");
  $$("[data-site=address]").forEach(el => el.textContent = S.address);
  $("#mapFrame").src = "https://maps.google.com/maps?q=" + encodeURIComponent(S.mapQuery) + "&z=15&output=embed";
  /* ---------- google reviews ---------- */
  const R = S.reviews || {};
  const mapsSearch = "https://www.google.com/maps/search/" + encodeURIComponent(S.name + " " + S.mapQuery);
  $("#revRead").href = R.googleMapsUrl || mapsSearch;
  $("#revWrite").href = R.googleReviewUrl || R.googleMapsUrl || mapsSearch;
  if (R.trustindexId) {
    const box = $("#revWidget"), sc = document.createElement("script");
    sc.src = "https://cdn.trustindex.io/loader.js?" + encodeURIComponent(R.trustindexId);
    sc.async = true; sc.defer = true;
    box.hidden = false; box.appendChild(sc);
  }

  $("#yr").textContent = new Date().getFullYear();
})();
