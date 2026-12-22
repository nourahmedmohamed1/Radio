/* ==========================================================================
   ELEG103 Medium-Wave Radio (M1–M4) — Interactive JavaScript
   Pure Vanilla JS · Zero External APIs · Zero Backend Required
   ========================================================================== */

(() => {
  "use strict";

  const $ = id => document.getElementById(id);
  const LS = {
    get(k) { try { return localStorage.getItem("radio26:" + k); } catch { return null; } },
    set(k, v) { try { localStorage.setItem("radio26:" + k, v); } catch {} }
  };

  /* ------------------------------------------------------------------------
     1. THEME TOGGLE (Light / Dark)
     ------------------------------------------------------------------------ */
  const themeBtn = $("themeToggle");
  function applyTheme(theme) {
    document.documentElement.dataset.theme = theme;
    if (themeBtn) themeBtn.textContent = theme === "dark" ? "☀️" : "🌙";
    LS.set("theme", theme);
  }
  applyTheme(LS.get("theme") || "light");
  if (themeBtn) {
    themeBtn.addEventListener("click", () => {
      applyTheme(document.documentElement.dataset.theme === "dark" ? "light" : "dark");
    });
  }

  /* ------------------------------------------------------------------------
     2. NAVIGATION, BURGER MENU, BACK-TO-TOP & SCROLL REVEAL
     ------------------------------------------------------------------------ */
  const burger = $("burger");
  const menu = $("menu");
  if (burger && menu) {
    burger.addEventListener("click", () => {
      const open = menu.classList.toggle("open");
      burger.setAttribute("aria-expanded", String(open));
    });
    menu.addEventListener("click", e => {
      if (e.target.tagName === "A") {
        menu.classList.remove("open");
        burger.setAttribute("aria-expanded", "false");
      }
    });
  }

  const navLinks = [...document.querySelectorAll("#menu a")];
  const secObserver = new IntersectionObserver(entries => {
    entries.forEach(entry => {
      if (entry.isIntersecting) {
        const id = entry.target.id;
        navLinks.forEach(a => a.classList.toggle("on", a.hash === "#" + id));
      }
    });
  }, { rootMargin: "-40% 0px -50% 0px" });
  document.querySelectorAll("main section[id]").forEach(s => secObserver.observe(s));

  const revealObs = new IntersectionObserver(entries => {
    entries.forEach(e => { if (e.isIntersecting) e.target.classList.add("in"); });
  }, { threshold: 0.08 });
  document.querySelectorAll(".reveal").forEach(el => revealObs.observe(el));

  const toTop = $("toTop");
  if (toTop) {
    window.addEventListener("scroll", () => {
      toTop.classList.toggle("show", window.scrollY > 420);
    }, { passive: true });
    toTop.addEventListener("click", () => window.scrollTo({ top: 0, behavior: "smooth" }));
  }

  /* ------------------------------------------------------------------------
     3. LIGHTBOX VIEWER
     ------------------------------------------------------------------------ */
  const box = $("box"), boxImg = $("boxImg"), boxCap = $("boxCap"), boxClose = $("boxClose");
  function openLightbox(src, caption = "") {
    if (!box) return;
    boxImg.src = src;
    boxImg.alt = caption || "Enlarged project photo";
    boxCap.textContent = caption;
    box.classList.add("open");
    boxClose?.focus();
  }
  function closeLightbox() { box?.classList.remove("open"); }
  boxClose?.addEventListener("click", closeLightbox);
  box?.addEventListener("click", e => { if (e.target === box) closeLightbox(); });
  document.addEventListener("keydown", e => { if (e.key === "Escape") closeLightbox(); });

  document.addEventListener("click", e => {
    const trigger = e.target.closest("[data-lightbox]");
    if (!trigger) return;
    const img = trigger.tagName === "IMG" ? trigger : trigger.querySelector("img");
    if (img && img.src) {
      openLightbox(img.src, trigger.dataset.cap || img.alt || "");
    }
  });

  /* ------------------------------------------------------------------------
     4. COMPONENTS, WORK PIPELINE, CHECKLISTS & CHALLENGES
     ------------------------------------------------------------------------ */
  const ic = b => `<svg viewBox="0 0 64 64" fill="none" stroke="currentColor" stroke-width="3.5" stroke-linecap="round" stroke-linejoin="round">${b}</svg>`;
  const COMP = [
    { n: "75-Turn Copper Coil", f: "The air-core inductor (L) of the tank circuit; stores energy in a magnetic field without needing a ferrite core.", s: ["N = 75 turns", "Air-core (no ferrite)"], i: ic('<rect x="6" y="22" width="52" height="22" rx="11" fill="none"/><path d="M16 22v22M25 22v22M34 22v22M43 22v22" stroke="#D47B57" stroke-width="4"/>') },
    { n: "Tuning Capacitor", f: "Variable capacitor (C); turning it changes C and shifts the resonant frequency f₀ = 1/(2π√(LC)).", s: ["20–280 pF"], i: ic('<path d="M6 32h18M40 32h18"/><path d="M24 14v36M40 14v36" stroke="#688A84" stroke-width="5"/><path d="M16 56L48 10" stroke="#D47B57"/>') },
    { n: "1N60P / 1N4148 Diode", f: "Conducts in one direction only, so just the signal peaks charge the detector capacitor.", s: ["Signal detector diode"], i: ic('<path d="M4 32h16M44 32h16"/><path d="M20 16v32l24-16z" fill="#D47B57"/><path d="M44 16v32" stroke-width="5"/>') },
    { n: "15 kΩ Resistor", f: "Discharge path for the detector; with C it sets how fast the output decays.", s: ["R = 15 kΩ"], i: ic('<path d="M4 32h10l5-12 8 24 8-24 8 24 5-12h12" stroke="#D47B57" stroke-width="4"/>') },
    { n: "3.3 nF Capacitor", f: "Holds the peak voltage in the detector, smoothing the carrier into an audio envelope.", s: ["C = 3.3 nF", "τ = RC ≈ 49.5 µs"], i: ic('<path d="M6 32h20M38 32h20"/><path d="M26 14v36M38 14v36" stroke="#688A84" stroke-width="5"/>') },
    { n: "Five-Turn Test Loop", f: "A small loop that couples a test signal into the coil for resonance measurements.", s: ["5 turns"], i: ic('<circle cx="32" cy="32" r="22" stroke="#D47B57" stroke-width="4"/><circle cx="32" cy="32" r="15" stroke="#688A84" stroke-width="4"/><circle cx="32" cy="32" r="8"/>') }
  ];
  const compGrid = $("compGrid");
  if (compGrid) {
    compGrid.innerHTML = COMP.map(c =>
      `<article class="card"><div class="ico">${c.i}</div><h3>${c.n}</h3><p>${c.f}</p>${c.s.map(s => `<span class="spec">${s}</span>`).join("")}</article>`
    ).join("");
  }

  /* Build Process Pipeline — ALL 14 pipeline images placed cleanly with captions */
  const PIPELINE = [
    {
      n: "01", title: "Getting the ESP32 Working", tag: "Board check",
      text: "We started by testing the ESP32 with a simple LED circuit to make sure the board was functioning correctly and that we could control its output. This same ESP32 setup was later used in our no-antenna experiments (M2 & M3).",
      images: [
        ["assets/images/esp_1.jpeg", "ESP32 board initial setup"],
        ["assets/images/esp_2.jpeg", "ESP32 breadboard LED test wiring"],
        ["assets/images/esp_3.jpeg", "ESP32 powered and running output check"],
        ["assets/images/esp_4.jpeg", "ESP32 LED verification complete"]
      ]
    },
    {
      n: "02", title: "Testing Our Homemade Coils", tag: "First attempt",
      text: "We experimented with our homemade 5-turn test loop and 75-turn air-core coil. Their inductance was too small for our initial setup, so they did not produce the expected results on the first pass.",
      images: [
        ["assets/images/coil_1.jpeg", "Homemade copper coil winding"],
        ["assets/images/coil_2.jpeg", "Testing coil inductance on the bench"],
        ["assets/images/coil_3.jpeg", "Homemade 5-turn test loop & coil"]
      ]
    },
    {
      n: "03", title: "Exploring an Old Radio", tag: "A successful alternative", ok: true,
      text: "We opened an old radio, explored its internal components, and removed its coils. After testing these coils in our circuit, we obtained successful AM reception results!",
      images: [
        ["assets/images/OldRadio_1.jpeg", "Disassembling the old AM radio"],
        ["assets/images/OldRadio_2.jpeg", "Inspecting internal radio coils"],
        ["assets/images/OldRadio_3.jpeg", "Testing salvaged coils in our circuit"]
      ]
    },
    {
      n: "04", title: "Building the XR2206 Function Generator", tag: "Test signal generation",
      text: "We also built our own function generator using the XR2206 IC to generate clean RF test signals for experimenting with and verifying our radio stages.",
      images: [
        ["assets/images/XR2206_1.jpeg", "XR2206 generator components & PCB"],
        ["assets/images/XR2206_2.jpeg", "Assembling the XR2206 module"],
        ["assets/images/XR2206_3.jpeg", "Testing XR2206 waveform output"],
        ["assets/images/XR2206_4.jpeg", "XR2206 generator connected for bench testing"],
        ["assets/images/small-func-gen.jpeg", "Compact XR2206 function generator in acrylic case"]
      ]
    }
  ];

  const tl = $("timeline");
  if (tl) {
    tl.innerHTML = PIPELINE.map(st => `
      <article class="stage reveal">
        <div class="badge">${st.n}</div>
        <div class="card">
          <div>
            <div class="lab">Stage ${st.n}</div>
            <h3>${st.title}</h3>
            <span class="result${st.ok ? " ok" : ""}">${st.tag}</span>
            <p>${st.text}</p>
          </div>
          <div class="gal${st.images.length < 2 ? " single" : ""}" data-i="0">
            <div class="vp">
              <div class="track">
                ${st.images.map(([src, cap]) => `
                  <div class="slide">
                    <img src="${src}" alt="${cap}" loading="lazy" data-lightbox data-cap="${st.title}: ${cap}">
                    <span class="gcap">${cap}</span>
                    <div class="ph"><span>Photo not found</span><small>${src}</small></div>
                  </div>
                `).join("")}
              </div>
            </div>
            <div class="gnav">
              <button type="button" data-d="-1" aria-label="Previous photo">‹</button>
              <div class="dots">${st.images.map((_, j) => `<i data-j="${j}"></i>`).join("")}</div>
              <button type="button" data-d="1" aria-label="Next photo">›</button>
            </div>
          </div>
        </div>
      </article>
    `).join("");

    tl.querySelectorAll(".slide img").forEach(im => {
      im.addEventListener("error", () => im.parentElement.classList.add("missing"));
    });
    tl.querySelectorAll(".gal").forEach(g => {
      const tr = g.querySelector(".track");
      const dots = [...g.querySelectorAll(".dots i")];
      const n = dots.length;
      const go = i => {
        i = (i + n) % n;
        g.dataset.i = i;
        tr.style.transform = `translateX(${-100 * i}%)`;
        dots.forEach((d, j) => d.classList.toggle("on", j === i));
      };
      g.querySelectorAll("button").forEach(b => b.onclick = () => go(+g.dataset.i + +b.dataset.d));
      dots.forEach(d => d.onclick = () => go(+d.dataset.j));
      go(0);
    });
    tl.querySelectorAll(".reveal").forEach(el => revealObs.observe(el));
  }

  /* M1 Steps */
  const STEPS = [
    ["Calculate the coil inductance", "Use Wheeler's formula with your coil's diameter and length.", "Calculator"],
    ["Calculate the capacitance for 819 kHz", "Rearrange: C = 1 / ((2πf)² L).", "Calculator"],
    ["Calculate the frequency range", "Evaluate f₀ at 20 pF and at 280 pF.", "Calculator"],
    ["Wind the 75-turn air-core coil", "Wind neatly around the PVC pipe and secure the ends.", "Hands-on"],
    ["Connect the tuning capacitor", "Connect it across the coil to form the tank circuit.", "Hands-on"],
    ["Build the peak detector", "Diode in series, then 15 kΩ resistor and 3.3 nF capacitor in parallel to ground.", "Hands-on"],
    ["Measure resonance and bandwidth", "Use the test loop and oscilloscope to find the peak response and its width.", "Measurement"],
    ["Test the detector output", "Vary the source amplitude and record the output.", "Measurement"]
  ];
  const sico = [
    '<circle cx="32" cy="32" r="20" stroke-dasharray="3 6"/><path d="M20 38l12-18 12 18z"/>',
    '<path d="M14 18h36M14 32h36M14 46h22"/>',
    '<path d="M6 40Q20 6 32 32T58 24"/>',
    '<rect x="6" y="22" width="52" height="22" rx="11"/><path d="M18 22v22M30 22v22M42 22v22"/>',
    '<path d="M22 14v36M40 14v36M6 32h16M40 32h18"/>',
    '<path d="M6 32h14M20 18v28l20-14zM44 18v28M44 32h14"/>',
    '<path d="M4 32q8-22 14 0t14 0 14 0 14 0"/>',
    '<path d="M8 50V30M24 50V18M40 50V36M56 50V10"/>'
  ];
  const stepList = $("stepList");
  function updSteps() {
    const n = document.querySelectorAll(".step.done").length;
    if ($("bar")) $("bar").style.width = (n / STEPS.length) * 100 + "%";
    if ($("pc")) $("pc").textContent = `${n} / ${STEPS.length}`;
  }
  if (stepList) {
    stepList.innerHTML = STEPS.map((s, i) => `
      <div class="step" tabindex="0" role="checkbox" aria-checked="false">
        <div class="num"><span>${i + 1}</span></div>
        <div><h3>${s[0]}</h3><p>${s[1]}</p><small>${s[2]}</small></div>
        <svg viewBox="0 0 64 64" fill="none" stroke="currentColor" stroke-width="3.5" stroke-linecap="round" stroke-linejoin="round">${sico[i]}</svg>
      </div>
    `).join("");
    stepList.querySelectorAll(".step").forEach((s, si) => {
      if (LS.get("m1step" + si) === "1") { s.classList.add("done"); s.setAttribute("aria-checked", "true"); }
      const toggle = () => {
        s.classList.toggle("done");
        LS.set("m1step" + si, s.classList.contains("done") ? "1" : "0");
        s.setAttribute("aria-checked", String(s.classList.contains("done")));
        updSteps();
      };
      s.onclick = toggle;
      s.onkeydown = e => { if (e.key === "Enter" || e.key === " ") { e.preventDefault(); toggle(); } };
    });
    updSteps();
  }

  function buildChecklist(hostId, key, items) {
    const host = $(hostId);
    if (!host) return;
    host.innerHTML = `<ul class="chk">${items.map((t, i) => `<li><label><input type="checkbox" data-k="c:${key}:${i}"><span>${t}</span></label></li>`).join("")}</ul><div class="prog cprog"><i></i></div><small class="cn"></small>`;
    const boxes = [...host.querySelectorAll("input")];
    const upd = () => {
      const n = boxes.filter(b => b.checked).length;
      host.querySelector(".prog i").style.width = (n / boxes.length) * 100 + "%";
      host.querySelector(".cn").textContent = `${n} of ${boxes.length} done · saved in this browser`;
    };
    boxes.forEach(b => {
      b.checked = LS.get(b.dataset.k) === "1";
      b.onchange = () => { LS.set(b.dataset.k, b.checked ? "1" : "0"); upd(); };
    });
    upd();
  }
  buildChecklist("ck-m2", "m2", [
    "Predict each stage's bias by hand (β = 100, V<sub>BE</sub> = 0.7 V, rail 3.9 V)",
    "Simulate in Qucs-S: DC operating point and AC from 300 kHz to 3 MHz",
    "Lay out in a line: IN + pot, Q1, Q2, detector + OUT, ≥ 10 rows between Q1's base and Q2's collector",
    "Check every part against the circuit; continuity test: V+ must not reach GND",
    "Mark V+ and check battery polarity (the 1N5819 blocks reversed supply)",
    "Wind the 6-turn link over the grounded end of M1's coil",
    "Measure the operating point (Table 4) & gain (Table 5)"
  ]);
  buildChecklist("ck-m3", "m3", [
    "Plan Board 1′ on paper with ≥ 10 holes between Q1's base and Q2's collector",
    "Solder Board 1′ part by part with M2's values",
    "Solder the LM386 audio board: 8-pin socket first, then parts and header",
    "Verify electrolytic polarities (10 µF pins 1–8, pin 7 bypass, 220 µF output)",
    "Continuity test V+/GND and pin 6/pin 4 before powering",
    "Join OUT → OUT and GND → GND; test speaker reception"
  ]);
  buildChecklist("ck-m4", "m4", [
    "Work the meter's numbers by hand (red LED drop, V<sub>Z</sub> range, T1–T4)",
    "Solder the meter on a dot board with IC sockets and decoupling caps",
    "Link audio board header V+ to its 4 AA red lead",
    "Join the 3 boards (Board 1′ V+ stays disconnected!)",
    "Zero between stations so the lowest LED just turns off"
  ]);

  const chAll = $("ch-all");
  if (chAll) {
    const CHALLENGES = [
      { t: "M1 · Homemade coils had low inductance", p: "Our 75-turn coil and 5-turn test loop did not give the expected results initially.", c: "Their inductance was too small for our target setup.", s: "We salvaged coils from an old AM radio and tested them — reception worked!" },
      { t: "M2 · Parasitic oscillation on breadboard", p: "With the generator off, TP2 can show a steady sine wave at a few MHz.", c: "Tiny stray capacitance feeds Q2's collector back to Q1's base.", s: "Keep ≥ 10 rows spacing, short flat leads, and board ≥ 15 cm from the tank." },
      { t: "M3 · Cold joints & speaker whistle", p: "Soldered boards can whistle while tuning.", c: "RF coupling via speaker leads or long traces.", s: "Keep shiny cone solder joints, move speaker leads away from tank, lower RF gain." },
      { t: "M4 · Zeroing & LED flicker", p: "LEDs jitter with sound or drift as batteries age.", c: "Audio rides on LEVEL; supply droop multiplies by 10 at v<sub>M</sub>.", s: "Smooth LEVEL with 100 kΩ + 1 µF (0.1 s) and derive zero from the red LED drop." }
    ];
    chAll.innerHTML = CHALLENGES.map(c => `
      <article>
        <h4 style="margin:0 0 6px;font-size:1.02rem">${c.t}</h4>
        <div class="chb">
          <div><h4>Problem</h4><p>${c.p}</p></div>
          <div><h4>Root cause</h4><p>${c.c}</p></div>
          <div><h4>Solution</h4><p>${c.s}</p></div>
        </div>
      </article>
    `).join("");
  }

  /* ------------------------------------------------------------------------
     5. PHYSICS CALCULATORS & SIMULATORS (M1, M2, M4)
     ------------------------------------------------------------------------ */
  const fmt = f => f >= 1e6 ? (f / 1e6).toFixed(3) + " MHz" : (f / 1e3).toFixed(1) + " kHz";
  const f0 = (L, C) => 1 / (2 * Math.PI * Math.sqrt(L * C));
  let L_val = 0;

  function wheeler() {
    const N = +($("N")?.value || 75);
    const d = +($("D")?.value || 5) / 2.54;
    const l = +($("Ln")?.value || 6) / 2.54;
    return 1e-6 * (N * N * d * d) / (18 * d + 40 * l);
  }
  function calcM1() {
    if (!$("Lout")) return;
    L_val = wheeler();
    const w = 2 * Math.PI * 819e3;
    const C = 1 / (w * w * L_val);
    $("Lout").textContent = (L_val * 1e6).toFixed(1);
    $("C819").textContent = (C * 1e12).toFixed(1);
    $("fmin").textContent = fmt(f0(L_val, 280e-12));
    $("fmax").textContent = fmt(f0(L_val, 20e-12));
    const ok = C >= 20e-12 && C <= 280e-12;
    $("c819msg").textContent = ok
      ? `✅ 819 kHz is reachable: set the capacitor to about ${(C * 1e12).toFixed(0)} pF.`
      : `⚠️ With this L, 819 kHz needs ${(C * 1e12).toFixed(0)} pF — outside the 20–280 pF range.`;
    sim1();
  }
  ["N", "D", "Ln"].forEach(id => $(id)?.addEventListener("input", calcM1));

  function sim1() {
    if (!$("dial") || !$("cap")) return;
    const cx = 150, cy = 165, R = 130, a0 = -160, a1 = -20;
    const pt = (a, r) => [cx + r * Math.cos(a * Math.PI / 180), cy + r * Math.sin(a * Math.PI / 180)];
    const C = +$("cap").value * 1e-12;
    const f = f0(L_val, C), fa = f0(L_val, 280e-12), fb = f0(L_val, 20e-12);
    const t = (Math.log(fb) - Math.log(f)) / (Math.log(fb) - Math.log(fa));
    const ang = a1 - (a1 - a0) * t, nd = pt(ang, R - 14);
    let s = `<path d="M${pt(a0, R).join(" ")}A${R} ${R} 0 0 1 ${pt(a1, R).join(" ")}L${cx + R} ${cy}H${cx - R}Z" fill="#FAF7F0" stroke="#202A35" stroke-width="4"/>`;
    for (let i = 0; i <= 20; i++) {
      const a = a0 + (a1 - a0) * i / 20;
      const [x1, y1] = pt(a, R - 4), [x2, y2] = pt(a, R - (i % 5 ? 14 : 24));
      s += `<path d="M${x1} ${y1}L${x2} ${y2}" stroke="#202A35" stroke-width="${i % 5 ? 2 : 3.5}" stroke-linecap="round"/>`;
    }
    const lab = (a, txt) => { const [x, y] = pt(a, R - 40); return `<text x="${x}" y="${y}" text-anchor="middle" font-family="Fredoka" font-size="13" fill="#688A84">${txt}</text>`; };
    s += lab(a0 + 8, (fb / 1e3).toFixed(0)) + lab(-90, "kHz") + lab(a1 - 8, (fa / 1e3).toFixed(0));
    s += `<path d="M${cx} ${cy}L${nd[0]} ${nd[1]}" stroke="#D47B57" stroke-width="5" stroke-linecap="round"/><circle cx="${cx}" cy="${cy}" r="14" fill="#688A84" stroke="#202A35" stroke-width="4"/>`;
    s += `<text x="${cx}" y="${cy - 48}" text-anchor="middle" font-family="Fredoka" font-size="26" fill="#202A35">${fmt(f)}</text>`;
    $("dial").innerHTML = s;
    $("capv").textContent = $("cap").value + " pF";
    $("cv").textContent = $("cap").value;
    $("fv").textContent = (f / 1e3).toFixed(1);
    const d = Math.abs(f - 819e3);
    $("tuneMsg").textContent = d < 8e3 ? "🎯 Locked onto 819 kHz!" : (f > 819e3 ? "Above 819 kHz — add capacitance." : "Below 819 kHz — reduce capacitance.");
  }
  $("cap")?.addEventListener("input", sim1);

  function sim2() {
    const c = $("cv2");
    if (!c) return;
    const A = +$("amp").value, Vd = +$("vd").value;
    $("ampv").textContent = A.toFixed(1) + " V";
    $("vdv").textContent = Vd.toFixed(2) + " V";
    const g = c.getContext("2d"), W = c.width, H = c.height, mid = H / 2;
    const T = 30e-6, dt = T / W / 2, fc = 819e3, tau = 15e3 * 3.3e-9, Vmax = 5.5;
    const y = v => mid - v / Vmax * (H / 2 - 14);
    g.clearRect(0, 0, W, H);
    g.strokeStyle = "#B9B5AA"; g.lineWidth = 1; g.setLineDash([4, 6]);
    g.beginPath(); g.moveTo(0, mid); g.lineTo(W, mid); g.stroke(); g.setLineDash([]);
    g.fillStyle = "#202A35"; g.font = "12px Nunito";
    g.fillText("+" + Vmax.toFixed(1) + " V", 4, 14); g.fillText("0 V", 4, mid - 4); g.fillText("time: 0 → 30 µs", W - 110, H - 6);
    let vo = 0, pi = [], po = [];
    for (let k = 0; k <= 2 * W; k++) {
      const t = k * dt, vi = A * Math.sin(2 * Math.PI * fc * t);
      if (vi - Vd > vo) vo = vi - Vd; else vo *= Math.exp(-dt / tau);
      if (k % 2 === 0) { pi.push([k / 2, y(vi)]); po.push([k / 2, y(vo)]); }
    }
    const draw = (p, col, w) => {
      g.beginPath(); p.forEach((q, i) => i ? g.lineTo(q[0], q[1]) : g.moveTo(q[0], q[1]));
      g.strokeStyle = col; g.lineWidth = w; g.lineJoin = "round"; g.stroke();
    };
    draw(pi, "#688A84", 2); draw(po, "#D47B57", 4);
    $("detMsg").textContent = `Input peak ${A.toFixed(1)} V → output settles near ${Math.max(0, A - Vd).toFixed(2)} V.`;
  }
  $("amp")?.addEventListener("input", sim2);
  $("vd")?.addEventListener("input", sim2);

  function m2calc(VR, RC, RF, B) {
    const VBE = 0.7, VT = 0.025;
    const IE = (VR - VBE) / (RC + RF / (B + 1));
    const IB = IE / (B + 1), IC = B * IB, gm = IC / VT;
    return { IE, IC, VC: VBE + RF * IB, gm, A: -gm * RC };
  }
  function m2ui() {
    if (!$("m2VR")) return;
    const r = m2calc(+$("m2VR").value, +$("m2RC").value * 1e3, +$("m2RF").value * 1e3, +$("m2B").value);
    const ok = r.IE > 0 && isFinite(r.IE);
    $("o_ie").textContent = ok ? (r.IE * 1e3).toFixed(3) : "–";
    $("o_ic").textContent = ok ? (r.IC * 1e3).toFixed(3) : "–";
    $("o_vc").textContent = ok ? r.VC.toFixed(2) : "–";
    $("o_gm").textContent = ok ? (r.gm * 1e3).toFixed(1) : "–";
    $("o_av").textContent = ok ? r.A.toFixed(1) : "–";
    $("o_ok").textContent = !ok ? "no bias" : (r.VC > 0.7 ? "active ✓" : "saturated ✗");
  }
  ["m2VR", "m2RC", "m2RF", "m2B"].forEach(id => $(id)?.addEventListener("input", m2ui));
  calcM1(); sim2(); m2ui();

  /* M4 Signal Meter Simulator */
  const TAPS = [10, 20, 42, 81].map(c => 6 * c / 149);
  if ($("mLeds") && $("mScale")) {
    const vm = (L, Z) => Math.max(0, Math.min(4.5, 11 * L - 10 * Z));
    $("mLeds").innerHTML = TAPS.map((t, i) => `<div class="led" data-k="${i}"><i></i>LED ${i + 1}<br><small>&gt; ${t.toFixed(2)} V</small></div>`).join("");
    TAPS.forEach((t, i) => $("mScale").insertAdjacentHTML("beforeend", `<div class="tk" style="left:${t / 4.5 * 100}%"><b>T${i + 1}</b></div>`));
    const leds = [...document.querySelectorAll("#mLeds .led")];
    const ui = () => {
      const Lv = +$("mLevel").value, Z = +$("mZero").value, v = vm(Lv, Z);
      $("mLevelv").textContent = Lv.toFixed(3) + " V";
      $("mZerov").textContent = Z.toFixed(3) + " V";
      $("mStrv").textContent = $("mStr").value + " mV";
      $("mVm").textContent = v.toFixed(2);
      $("mFill").style.width = (v / 4.5 * 100) + "%";
      let n = 0; leds.forEach((l, i) => { const on = v > TAPS[i]; l.classList.toggle("on", on); n += on; });
      $("mCnt").textContent = `${n} of 4`;
    };
    ["mLevel", "mZero", "mStr"].forEach(id => $(id).addEventListener("input", ui));
    $("mAuto").onclick = () => { $("mZero").value = Math.max(0.8491, Math.min(1.4151, (11 * +$("mLevel").value - 0.2) / 10)); ui(); };
    let busy = false;
    $("mSweep").onclick = () => {
      if (busy) return; busy = true;
      const base = +$("mLevel").value, A = +$("mStr").value / 1e3, t0 = performance.now(), D = 3500;
      (function frame(now) {
        const t = Math.min(1, (now - t0) / D);
        $("mLevel").value = base + A * Math.exp(-Math.pow((t - 0.5) / 0.17, 2));
        ui();
        if (t < 1) requestAnimationFrame(frame); else { $("mLevel").value = base; ui(); busy = false; }
      })(t0);
    };
    ui();
  }

  document.querySelectorAll("#ic g[data-info]").forEach(g => {
    g.onclick = () => {
      document.querySelectorAll("#ic g.sel").forEach(x => x.classList.remove("sel"));
      g.classList.add("sel");
      if ($("icInfo")) $("icInfo").textContent = g.dataset.info;
    };
  });

  /* ------------------------------------------------------------------------
     6. LAB DATA TABLES + EVALUATOR VIEW (?doctor=1)
     Real measured values from index 2 & M2 values.docx are ALWAYS visible.
     Empty / theoretical / unmeasured tables & rows carry .predicted-only
     and stay completely hidden until Evaluator View is turned ON!
     ------------------------------------------------------------------------ */
  const h2 = m2calc(3.9, 2e3, 100e3, 100);
  const predNote = `<p class="pred-note predicted-only">These values are predicted (theoretical) measurements and were not measured on the final hardware.</p>`;
  const pTag = `<span class="pred-badge">Predicted</span>`;
  const tablesHost = $("tablesHost");

  if (tablesHost) {
    tablesHost.innerHTML = `
      <!-- M2 Table 4: HAS REAL MEASURED DATA (from M2 values.docx + index 2) -->
      <div class="tbl-wrap">
        <div class="tw">
          <table class="tbl">
            <caption>Table M2-4 · Operating Point (Board 1′) — Real Measured &amp; Predicted</caption>
            <thead><tr><th>Source</th><th>Supply Current (mA)</th><th>Rail (V)</th><th>V<sub>C1</sub> (V)</th><th>V<sub>C2</sub>, TP2 (V)</th><th>TP3 at Rest (V)</th></tr></thead>
            <tbody>
              <tr>
                <th>Measured (Hardware)</th>
                <td class="real">2.18</td><td class="real">4.08</td><td class="real">1.662</td><td class="real">1.662</td><td class="real">3.408</td>
              </tr>
              <tr class="predicted-only">
                <th>Hand Calculation ${pTag}</th>
                <td class="pred-cell">2.16</td><td class="pred-cell">3.90</td><td class="pred-cell">${h2.VC.toFixed(2)} (calc: 1.76)</td><td class="pred-cell">${h2.VC.toFixed(2)} (calc: 1.71)</td><td class="pred-cell">1.01</td>
              </tr>
              <tr class="predicted-only">
                <th>Qucs-S (15 MHz load) ${pTag}</th>
                <td class="pred-cell">2.67</td><td class="pred-cell">3.76</td><td class="pred-cell">1.10</td><td class="pred-cell">1.09</td><td class="pred-cell">0.649</td>
              </tr>
            </tbody>
          </table>
        </div>
        ${predNote}
      </div>

      <!-- M2 Table 5: Real measured at 531 kHz & 1 MHz; predicted at 1.6 MHz -->
      <div class="tbl-wrap">
        <div class="tw">
          <table class="tbl">
            <caption>Table M2-5 · RF Gain (IN to TP2, generator at 0.1 V)</caption>
            <thead><tr><th>Source</th><th>531 kHz</th><th>1 MHz</th><th class="predicted-only">1.6 MHz ${pTag}</th></tr></thead>
            <tbody>
              <tr>
                <th>Measured (Hardware)</th>
                <td class="real">1170</td>
                <td class="real">935</td>
                <td class="pred-cell predicted-only">748 (predicted; outside scope range)</td>
              </tr>
              <tr class="predicted-only">
                <th>Qucs-S (with load) ${pTag}</th>
                <td class="pred-cell">1410</td>
                <td class="pred-cell">1140</td>
                <td class="pred-cell">853</td>
              </tr>
            </tbody>
          </table>
        </div>
        ${predNote}
      </div>

      <!-- M2 Table 6: Real measured rows 0.2–1.0 V; predicted/out-of-range rows hidden -->
      <div class="tbl-wrap">
        <div class="tw">
          <table class="tbl">
            <caption>Table M2-6 · Detector Response at 1 MHz (from M2 values.docx)</caption>
            <thead><tr><th>Generator (V)</th><th>IN (µV)</th><th>TP2 Amplitude (mV)</th><th>TP3 Rise (mV)</th></tr></thead>
            <tbody>
              <tr class="predicted-only"><th>0.05 V ${pTag}</th><td class="pred-cell">50</td><td class="pred-cell">Predicted – to be measured</td><td class="pred-cell">Predicted – to be measured</td></tr>
              <tr class="predicted-only"><th>0.10 V ${pTag}</th><td class="pred-cell">100–200</td><td class="pred-cell">Predicted – to be measured</td><td class="pred-cell">Predicted – to be measured</td></tr>
              <tr><th>0.20 V</th><td class="real">200</td><td class="real">0.214</td><td class="real">0.015</td></tr>
              <tr><th>0.30 V</th><td class="real">300</td><td class="real">0.332</td><td class="real">0.065</td></tr>
              <tr><th>0.50 V</th><td class="real">500</td><td class="real">0.5469</td><td class="real">0.145</td></tr>
              <tr><th>1.00 V</th><td class="real">1000</td><td class="real">1.035</td><td class="real">0.375</td></tr>
            </tbody>
          </table>
        </div>
        ${predNote}
      </div>

      <!-- M2 Table 7: No measured values yet -> HIDDEN until Evaluator View -->
      <div class="tbl-wrap predicted-only">
        <div class="tw">
          <table class="tbl">
            <caption>Table M2-7 · M1 &amp; M2 on the Test Loop (Generator 0.1 V) <span class="pred-badge">Predicted Measurements</span></caption>
            <thead><tr><th>Configuration</th><th>Tuned f₀ (kHz)</th><th>Loop Distance for 10–20 mV Rise (cm)</th><th>Pot Setting</th></tr></thead>
            <tbody>
              <tr><th>M1 alone</th><td class="pred-cell">~1000 (predicted)</td><td class="pred-cell">Predicted – to be measured</td><td class="pred-cell">N/A</td></tr>
              <tr><th>M1 + M2</th><td class="pred-cell">~1000 (predicted)</td><td class="pred-cell">Predicted – to be measured</td><td class="pred-cell">Predicted – to be measured</td></tr>
            </tbody>
          </table>
        </div>
        ${predNote}
      </div>

      <!-- M3 Tables (only breadboard measured row is visible by default) -->
      <div class="tbl-wrap">
        <div class="tw">
          <table class="tbl">
            <caption>Table M3-4 · Board 1′ Comparison (Breadboard vs. Soldered)</caption>
            <thead><tr><th>Build</th><th>Supply Current (mA)</th><th>Rail (V)</th><th>V<sub>C1</sub> (V)</th><th>V<sub>C2</sub>, TP2 (V)</th><th class="predicted-only">LEVEL at Rest (V) ${pTag}</th></tr></thead>
            <tbody>
              <tr><th>M2, breadboard</th><td class="real">2.18</td><td class="real">4.08</td><td class="real">1.3</td><td class="real">1.3</td><td class="pred-cell predicted-only">1.06 (nominal)</td></tr>
              <tr class="predicted-only"><th>M3, soldered ${pTag}</th><td class="pred-cell">~2.16 (theoretical)</td><td class="pred-cell">~3.90</td><td class="pred-cell">~${h2.VC.toFixed(2)}</td><td class="pred-cell">~${h2.VC.toFixed(2)}</td><td class="pred-cell">~1.06</td></tr>
            </tbody>
          </table>
        </div>
        ${predNote}
      </div>

      <div class="tbl-wrap predicted-only">
        <div class="tw">
          <table class="tbl">
            <caption>Table M3-5 · LM386 Audio Board Gain at 1 kHz <span class="pred-badge">Predicted Measurements</span></caption>
            <thead><tr><th>Source</th><th>Generator (V)</th><th>At Board (mV)</th><th>Speaker (V)</th><th>Gain (V/V)</th><th>Gain (dB)</th></tr></thead>
            <tbody>
              <tr><th>Hand (LM386)</th><td class="pred-cell">1.0</td><td class="pred-cell">~1.0 (via divider)</td><td class="pred-cell">~0.20</td><td class="pred-cell">200</td><td class="pred-cell">46 dB</td></tr>
              <tr><th>Measured</th><td class="pred-cell">Predicted – to be measured</td><td class="pred-cell">Predicted – to be measured</td><td class="pred-cell">Predicted – to be measured</td><td class="pred-cell">Predicted – to be measured</td><td class="pred-cell">Predicted – to be measured</td></tr>
            </tbody>
          </table>
        </div>
        ${predNote}
      </div>

      <div class="tbl-wrap predicted-only">
        <div class="tw">
          <table class="tbl">
            <caption>Table M4-4 · Signal Meter Comparator Taps &amp; Reference <span class="pred-badge">Predicted Measurements</span></caption>
            <thead><tr><th>Source</th><th>Red LED (V)</th><th>V<sub>Z</sub> Min (V)</th><th>V<sub>Z</sub> Max (V)</th><th>T<sub>1</sub> (V)</th><th>T<sub>2</sub> (V)</th><th>T<sub>3</sub> (V)</th><th>T<sub>4</sub> (V)</th></tr></thead>
            <tbody>
              <tr><th>Hand Calculation</th><td class="pred-cell">1.80</td><td class="pred-cell">0.8491</td><td class="pred-cell">1.4151</td><td class="pred-cell">0.4027</td><td class="pred-cell">0.8054</td><td class="pred-cell">1.6913</td><td class="pred-cell">3.2617</td></tr>
              <tr><th>Measured</th><td class="pred-cell">Predicted – to be measured</td><td class="pred-cell">Predicted – to be measured</td><td class="pred-cell">Predicted – to be measured</td><td class="pred-cell">Predicted – to be measured</td><td class="pred-cell">Predicted – to be measured</td><td class="pred-cell">Predicted – to be measured</td><td class="pred-cell">Predicted – to be measured</td></tr>
            </tbody>
          </table>
        </div>
        ${predNote}
      </div>

      <div class="tbl-wrap predicted-only">
        <div class="tw">
          <table class="tbl">
            <caption>Table M4-5 · LEVEL Rise to Light Each LED <span class="pred-badge">Predicted Measurements</span></caption>
            <thead><tr><th>Source</th><th>LED 1 (mV)</th><th>LED 2 (mV)</th><th>LED 3 (mV)</th><th>LED 4 (mV)</th></tr></thead>
            <tbody>
              <tr><th>Hand Calculation</th><td class="pred-cell">18.43</td><td class="pred-cell">55.03</td><td class="pred-cell">135.57</td><td class="pred-cell">278.34</td></tr>
              <tr><th>Measured</th><td class="pred-cell">Predicted – to be measured</td><td class="pred-cell">Predicted – to be measured</td><td class="pred-cell">Predicted – to be measured</td><td class="pred-cell">Predicted – to be measured</td></tr>
            </tbody>
          </table>
        </div>
        ${predNote}
      </div>
    `;
  }

  /* ------------------------------------------------------------------------
     7. PHOTO PLACEHOLDERS (FINAL RESULT + M2 BOARDS) & PDF PREVIEW
     ------------------------------------------------------------------------ */
  function attachImgFallback(imgId, fbId) {
    const img = $(imgId), fb = $(fbId);
    if (!img || !fb) return;
    const showFb = () => { img.style.display = "none"; fb.classList.add("show"); };
    img.addEventListener("error", showFb);
    if (img.complete && img.naturalWidth === 0) showFb();
  }
  attachImgFallback("m2-breadboard-photo", "m2BreadboardFallback");
  attachImgFallback("m2-dotboard-photo", "m2DotboardFallback");
  attachImgFallback("small-pot-photo", "smallPotFallback");
  attachImgFallback("big-pot-photo", "bigPotFallback");

  const finalVid = $("final-radio-video"), finalVidFb = $("finalVideoFallback"), finalSoundBtn = $("finalSoundBtn");
  if (finalVid) {
    finalVid.muted = true;
    const syncSoundBtn = () => {
      if (!finalSoundBtn) return;
      finalSoundBtn.hidden = !finalVid.muted;
    };
    const enableSoundAndPlay = () => {
      finalVid.muted = false;
      if (finalVid.paused) finalVid.play().catch(() => {});
      syncSoundBtn();
    };
    finalSoundBtn?.addEventListener("click", e => {
      e.stopPropagation();
      if (finalVid.muted) enableSoundAndPlay();
      else { finalVid.muted = true; syncSoundBtn(); }
    });
    finalVid.addEventListener("click", () => {
      if (finalVid.muted) { finalVid.muted = false; syncSoundBtn(); }
    });
    finalVid.addEventListener("volumechange", syncSoundBtn);
    syncSoundBtn();
  }
  if (finalVid && finalVidFb) {
    const showVidFb = () => { finalVid.style.display = "none"; finalVidFb.classList.add("show"); };
    finalVid.addEventListener("error", showVidFb);
    // If source fails to load quickly, ensure fallback is shown
    if (!finalVid.canPlayType) showVidFb();
    else {
      fetch(finalVid.getAttribute("src"), { method: "HEAD" })
        .then(r => { if (!r.ok) showVidFb(); })
        .catch(() => { /* file:// protocol may reject fetch; rely on error event */ });
    }
  }

  const togglePdfBtn = $("togglePdfPreview"), pdfFrame = $("pdfPreviewFrame");
  togglePdfBtn?.addEventListener("click", () => {
    const willOpen = pdfFrame.hasAttribute("hidden");
    if (willOpen) {
      if (!pdfFrame.src) pdfFrame.src = pdfFrame.dataset.src;
      pdfFrame.removeAttribute("hidden");
      togglePdfBtn.textContent = "✕ Hide Preview";
    } else {
      pdfFrame.setAttribute("hidden", "");
      togglePdfBtn.textContent = "👁 Preview";
    }
  });

  const pdfModal = $("pdfModal"), pdfModalFrame = $("pdfModalFrame");
  const pdfModalTitle = $("pdfModalTitle"), pdfModalDownload = $("pdfModalDownload"), pdfModalClose = $("pdfModalClose");
  function openPdfModal(src, title, downloadHref) {
    if (!pdfModal || !pdfModalFrame) return;
    if (pdfModalTitle) pdfModalTitle.textContent = title || "Document Preview";
    if (pdfModalDownload) pdfModalDownload.href = downloadHref || src;
    pdfModalFrame.src = src;
    pdfModal.hidden = false;
    pdfModalClose?.focus();
  }
  function closePdfModal() {
    if (!pdfModal) return;
    pdfModal.hidden = true;
    if (pdfModalFrame) pdfModalFrame.src = "";
  }
  document.querySelectorAll("[data-open-pdf]").forEach(btn => {
    btn.addEventListener("click", () => {
      const src = btn.dataset.openPdf;
      if (src) openPdfModal(src, btn.dataset.title, btn.dataset.download);
    });
  });
  pdfModalClose?.addEventListener("click", closePdfModal);
  pdfModal?.addEventListener("click", e => { if (e.target === pdfModal) closePdfModal(); });
  document.addEventListener("keydown", e => {
    if (e.key === "Escape" && pdfModal && !pdfModal.hidden) closePdfModal();
  });

  /* ------------------------------------------------------------------------
     8. INTERACTIVE RADIO GAME ("Tune the Radio") with REAL Channel Audio
     ------------------------------------------------------------------------ */
  const gKnob = $("gKnob"), gSlider = $("gSlider"), gCapLbl = $("gCapLbl");
  const gFreq = $("gFreq"), gBanner = $("gBanner"), gSigFill = $("gSigFill"), gSigPct = $("gSigPct");
  const gStationsEl = $("gStations"), gFoundEl = $("gFound"), gTimeEl = $("gTime"), gScoreEl = $("gScore");
  const gMuteBtn = $("gMute"), gResetBtn = $("gReset");
  const GAME_L = 2.5e-4; // 250 µH effective tank inductance -> ~600–2250 kHz range

  // Each station plays our REAL recorded radio audio from assets/videos/!
  const STATIONS = [
    { name: "Holy Quran Radio", freq: 819, tone: 523.25, src: "assets/videos/Holy Quran Radio.mp4" },
    { name: "Adhan Al-Ishaa (Ch 2)", freq: 1050, tone: 587.33, src: "assets/videos/Adhan Al-Ishaa.mp4" },
    { name: "Adhan Al-Ishaa (Ch 3)", freq: 1320, tone: 659.25, src: "assets/videos/Adhan Al-Ishaa2.mp4" },
    { name: "Second AM Channel", freq: 1680, tone: 783.99, src: "assets/videos/another channel.mp4" }
  ];

  // Hidden audio/video elements for real broadcast playback
  const stationPlayers = STATIONS.map(s => {
    const el = document.createElement("video");
    el.src = s.src;
    el.loop = true;
    el.preload = "none";
    el.playsInline = true;
    el.volume = 0;
    return el;
  });

  let foundSet = new Set();
  let audioCtx = null, noiseGain = null, toneOsc = null, toneGain = null;
  let muted = false, started = false, finished = false, startTs = 0, timerId = null, score = 0;
  let activeChannelIdx = -1;

  function stopAllStationAudio() {
    stationPlayers.forEach(p => { p.volume = 0; p.pause(); });
    activeChannelIdx = -1;
  }

  function initAudio() {
    if (audioCtx) { if (audioCtx.state === "suspended") audioCtx.resume(); return; }
    try {
      const AC = window.AudioContext || window.webkitAudioContext;
      if (!AC) return;
      audioCtx = new AC();
      // White noise static buffer
      const buf = audioCtx.createBuffer(1, audioCtx.sampleRate * 2, audioCtx.sampleRate);
      const data = buf.getChannelData(0);
      for (let i = 0; i < data.length; i++) data[i] = Math.random() * 2 - 1;
      const noise = audioCtx.createBufferSource();
      noise.buffer = buf; noise.loop = true;
      const filter = audioCtx.createBiquadFilter();
      filter.type = "bandpass"; filter.frequency.value = 1200; filter.Q.value = 0.8;
      noiseGain = audioCtx.createGain(); noiseGain.gain.value = 0;
      noise.connect(filter).connect(noiseGain).connect(audioCtx.destination);
      noise.start();

      toneOsc = audioCtx.createOscillator();
      toneOsc.type = "sine"; toneOsc.frequency.value = 523.25;
      toneGain = audioCtx.createGain(); toneGain.gain.value = 0;
      toneOsc.connect(toneGain).connect(audioCtx.destination);
      toneOsc.start();
    } catch {}
  }

  function playJingle() {
    if (muted || !audioCtx) return;
    const now = audioCtx.currentTime;
    const osc = audioCtx.createOscillator(), gn = audioCtx.createGain();
    osc.type = "triangle";
    osc.frequency.setValueAtTime(523, now);
    osc.frequency.setValueAtTime(659, now + 0.1);
    osc.frequency.setValueAtTime(784, now + 0.2);
    gn.gain.setValueAtTime(0.08, now);
    gn.gain.exponentialRampToValueAtTime(0.001, now + 0.45);
    osc.connect(gn).connect(audioCtx.destination);
    osc.start(now); osc.stop(now + 0.46);
  }

  function renderBadges() {
    if (!gStationsEl) return;
    gStationsEl.innerHTML = STATIONS.map((s, i) =>
      `<span class="st-chip${foundSet.has(i) ? " found" : ""}">${foundSet.has(i) ? `✓ ${s.name} (${s.freq} kHz)` : `Station #${i + 1} · ??? kHz`}</span>`
    ).join("");
    if (gFoundEl) gFoundEl.textContent = `${foundSet.size} / ${STATIONS.length}`;
  }

  function updateGame(C_pF) {
    C_pF = Math.max(20, Math.min(280, C_pF));
    if (gSlider) gSlider.value = C_pF;
    if (gCapLbl) gCapLbl.textContent = Math.round(C_pF) + " pF";
    if (gKnob) {
      const deg = -135 + ((C_pF - 20) / 260) * 270;
      gKnob.style.transform = `rotate(${deg}deg)`;
      gKnob.setAttribute("aria-valuenow", String(Math.round(C_pF)));
    }
    const freqKHz = f0(GAME_L, C_pF * 1e-12) / 1e3;
    if (gFreq) gFreq.textContent = `${freqKHz.toFixed(0)} kHz`;

    // Find nearest station
    let bestIdx = -1, bestDist = Infinity;
    STATIONS.forEach((s, i) => {
      const d = Math.abs(freqKHz - s.freq);
      if (d < bestDist) { bestDist = d; bestIdx = i; }
    });
    const strength = Math.max(0, Math.min(1, Math.exp(-Math.pow(bestDist / 52, 2))));
    const pct = Math.round(strength * 100);
    if (gSigFill) gSigFill.style.width = Math.max(4, pct) + "%";
    if (gSigPct) gSigPct.textContent = pct + "%";

    // Highlight live mini-diagram
    $("mc-tank")?.classList.toggle("active", strength > 0.25);
    $("mc-diode")?.classList.toggle("active", strength > 0.55);
    $("mc-audio")?.classList.toggle("locked", strength > 0.85);

    // Cross-fade static noise into our REAL recorded radio channel audio!
    if (!muted && started && !finished) {
      if (audioCtx && noiseGain) {
        noiseGain.gain.setTargetAtTime((1 - strength) * 0.04, audioCtx.currentTime, 0.05);
      }
      if (strength > 0.35 && bestIdx >= 0) {
        const vol = Math.min(1, Math.pow((strength - 0.3) / 0.7, 1.2));
        if (activeChannelIdx !== bestIdx) {
          stationPlayers.forEach((p, i) => {
            if (i === bestIdx) { p.volume = vol; p.play().catch(() => {}); }
            else { p.volume = 0; p.pause(); }
          });
          activeChannelIdx = bestIdx;
        } else {
          stationPlayers[bestIdx].volume = vol;
        }
        if (audioCtx && toneGain) toneGain.gain.setTargetAtTime(0, audioCtx.currentTime, 0.05);
      } else {
        stopAllStationAudio();
      }
    } else {
      if (audioCtx && noiseGain) noiseGain.gain.setTargetAtTime(0, audioCtx.currentTime, 0.05);
      if (audioCtx && toneGain) toneGain.gain.setTargetAtTime(0, audioCtx.currentTime, 0.05);
      stopAllStationAudio();
    }

    if (bestDist <= 22 && bestIdx >= 0) {
      if (!foundSet.has(bestIdx)) {
        foundSet.add(bestIdx);
        score += 250;
        if (gScoreEl) gScoreEl.textContent = String(score);
        playJingle();
        renderBadges();
        if (foundSet.size === STATIONS.length && !finished) {
          finished = true;
          clearInterval(timerId);
          const elapsed = (performance.now() - startTs) / 1000;
          score += Math.max(0, Math.round(400 - elapsed * 6));
          if (gScoreEl) gScoreEl.textContent = String(score);
          if (gBanner) gBanner.textContent = `🎉 All 4 stations found in ${elapsed.toFixed(1)} s! Score: ${score}`;
          return;
        }
      }
      if (!finished && gBanner) gBanner.textContent = `🎯 Locked onto ${STATIONS[bestIdx].name} (${STATIONS[bestIdx].freq} kHz)!`;
    } else if (!finished && gBanner) {
      gBanner.textContent = strength > 0.45 ? "📶 Signal getting stronger — keep fine-tuning!" : "Turn the knob to find a hidden station…";
    }
  }

  function startTimerIfNeeded() {
    if (started) return;
    started = true;
    startTs = performance.now();
    initAudio();
    timerId = setInterval(() => {
      if (!finished && gTimeEl) gTimeEl.textContent = ((performance.now() - startTs) / 1000).toFixed(1) + " s";
    }, 100);
  }

  if (gSlider && gKnob) {
    gSlider.addEventListener("input", () => { startTimerIfNeeded(); updateGame(+gSlider.value); });

    let dragging = false, startY = 0, startC = 150;
    const onDown = e => {
      dragging = true;
      startY = (e.touches ? e.touches[0].clientY : e.clientY);
      startC = +gSlider.value;
      startTimerIfNeeded();
      e.preventDefault();
    };
    const onMove = e => {
      if (!dragging) return;
      const y = (e.touches ? e.touches[0].clientY : e.clientY);
      updateGame(startC + (startY - y) * 0.9);
    };
    const onUp = () => { dragging = false; };
    gKnob.addEventListener("mousedown", onDown);
    window.addEventListener("mousemove", onMove);
    window.addEventListener("mouseup", onUp);
    gKnob.addEventListener("touchstart", onDown, { passive: false });
    window.addEventListener("touchmove", onMove, { passive: false });
    window.addEventListener("touchend", onUp);
    gKnob.addEventListener("keydown", e => {
      if (e.key === "ArrowRight" || e.key === "ArrowUp") { startTimerIfNeeded(); updateGame(+gSlider.value + 4); }
      if (e.key === "ArrowLeft" || e.key === "ArrowDown") { startTimerIfNeeded(); updateGame(+gSlider.value - 4); }
    });

    gMuteBtn?.addEventListener("click", () => {
      muted = !muted;
      gMuteBtn.textContent = muted ? "🔇 Muted" : "🔊 Audio On";
      gMuteBtn.setAttribute("aria-pressed", String(muted));
      updateGame(+gSlider.value);
    });

    gResetBtn?.addEventListener("click", () => {
      foundSet.clear(); started = false; finished = false; score = 0;
      stopAllStationAudio();
      clearInterval(timerId);
      if (gTimeEl) gTimeEl.textContent = "0.0 s";
      if (gScoreEl) gScoreEl.textContent = "0";
      renderBadges();
      updateGame(150);
    });

    renderBadges();
    updateGame(150);
  }

  /* ------------------------------------------------------------------------
     9. RADIO ASSISTANT CHATBOT (Expanded KB + Optional Gemini API Mode)
     ------------------------------------------------------------------------ */
  const KB = [
    {
      q: "How does the radio tune stations?",
      keywords: ["tune", "tuning", "station", "frequency", "resonance", "lc", "tank", "capacitor", "تردد", "توليف", "محطة", "مكثف"],
      a: "Our M1 tank circuit pairs an air-core coil (L) with a variable capacitor (C = 20–280 pF). Turning the capacitor changes the resonant frequency f₀ = 1 / (2π√(LC)) to lock onto a specific AM station while rejecting others.",
      video: { id: "vid-other", title: "Watch: Tuning to Another Channel" }
    },
    {
      q: "What does the coil do?",
      keywords: ["coil", "inductor", "turn", "turns", "75", "copper", "pvc", "loop", "wheeler", "inductance", "ملف", "نحاس", "لفات", "محاثة"],
      a: "The 75-turn copper coil acts as the inductor (L) in the LC tank circuit. It picks up electromagnetic radio waves and stores energy in a magnetic field. Wheeler's formula L(µH) = N²d²/(18d + 40ℓ) estimates its inductance. A 6-turn link coil passes the signal to M2."
    },
    {
      q: "Why no ferrite core?",
      keywords: ["ferrite", "core", "air", "air-core", "advantage", "difference", "فيرايت", "قلب", "هوائي"],
      a: "Unlike our teammates' designs, our radio did NOT need a ferrite core. Using an air-core coil simplified construction, avoided sourcing ferrite rods, and reduced overall build cost."
    },
    {
      q: "What do the diode and RC detector do?",
      keywords: ["diode", "detector", "1n60p", "1n4148", "envelope", "resistor", "15k", "3.3", "demodulator", "rectifier", "دايود", "كاشف", "مقاومة"],
      a: "The diode (1N60P in M1, 1N4148 in M2) lets only positive RF peaks pass. The 3.3 nF capacitor holds those peaks and the 15 kΩ resistor discharges slowly (τ = RC ≈ 49.5 µs), recovering the audio envelope!"
    },
    {
      q: "What do the transistors and LM386 do?",
      keywords: ["transistor", "2n3904", "amplifier", "amp", "rf", "m2", "m3", "lm386", "speaker", "audio", "bjt", "gain", "ترانزستور", "مكبر", "صوت", "سماعة"],
      a: "Two 2N3904 NPN transistors in M2 (Board 1′) amplify the weak millivolt RF signal before detection. Then the LM386 audio amplifier in M3 (gain 200 = 46 dB with a 10 µF cap across pins 1–8) drives our 8 Ω speaker.",
      video: { id: "vid-adhan2", title: "Watch: Adhan Al-Ishaa Audio Output" }
    },
    {
      q: "Why is reception weak indoors?",
      keywords: ["indoor", "inside", "building", "college", "wall", "weak", "signal", "noise", "interference", "داخلي", "المبنى", "ضعيف", "تشويش"],
      a: "Medium-wave AM reception is weaker inside the college building because concrete/steel walls and indoor electronics attenuate and interfere with the radio waves. Testing near a window or outdoors gives much clearer results!",
      video: { id: "vid-quran", title: "Watch: Holy Quran Radio Reception" }
    },
    {
      q: "What is the antenna for?",
      keywords: ["antenna", "wire", "capture", "wave", "هوائي", "انتينا"],
      a: "The antenna captures weak electromagnetic AM radio waves from the air and induces a tiny voltage in our tuned LC tank circuit."
    },
    {
      q: "Did you try it without an antenna? (M2 & M3)",
      keywords: ["without", "no antenna", "esp", "esp32", "experiment", "experiments", "بدون هوائي", "تجربة", "م2", "م3"],
      a: "Yes! During M2 and M3 we ran experiments using our ESP32-based setup to test whether the radio could operate without an external antenna. Check the 'Experiments: Testing Without Antenna (ESP)' section on this page for full details.",
      video: { id: "vid-adhan1", title: "Watch: Adhan Al-Ishaa Demo" }
    },
    {
      q: "What does the signal meter (M4) do?",
      keywords: ["meter", "m4", "led", "leds", "lm358", "lm339", "level", "comparator", "مؤشر", "ليد"],
      a: "M4 taps the detector's DC LEVEL voltage, smooths it with 100 kΩ + 1 µF (0.1 s), amplifies it via an LM358 (vM = 11·LEVEL − 10·VZ), and compares it on four LM339 comparators to light up 4 LEDs as you tune into a station."
    },
    {
      q: "What is Ohm's Law?",
      keywords: ["ohm", "voltage", "current", "resistance", "v=ir", "law", "أوم", "جهد", "تيار", "مقاومة"],
      a: "Ohm's Law states V = I × R, where V is voltage (volts), I is current (amps), and R is resistance (ohms). It's the foundation for calculating bias currents, resistor dividers, and LED current-limiting resistors."
    },
    {
      q: "What is a resistor and capacitor?",
      keywords: ["resistor", "capacitor", "rc", "time constant", "tau", "farad", "filtering", "decoupling", "مكثف", "مقاومة", "ثابت زمني"],
      a: "A resistor limits current and drops voltage. A capacitor stores energy in an electric field, blocks DC while passing AC, and smooths power rails (decoupling). Together they form RC filters with time constant τ = R × C."
    },
    {
      q: "How does AM modulation work?",
      keywords: ["am", "amplitude modulation", "carrier", "envelope", "medium wave", "mw", "broadcast", "تعديل", "موجة"],
      a: "In AM (Amplitude Modulation), a high-frequency carrier wave (530–1700 kHz for medium-wave) varies its amplitude in proportion to the audio sound. Our detector diode recovers that outer audio shape (envelope)!"
    },
    {
      q: "Why did you build the XR2206 generator?",
      keywords: ["xr2206", "function generator", "generator", "sine", "test signal", "مولد"],
      a: "We built an XR2206 function generator to produce clean, adjustable test sine waves on the bench so we could test and debug our tuner, RF amplifier, and detector even when indoor AM reception was weak."
    },
    {
      q: "Breadboard vs Dot Board vs PCB?",
      keywords: ["pcb", "breadboard", "dot board", "solder", "soldering", "oscillation", "parasitic", "بورد", "لحام"],
      a: "Breadboards are fast for prototyping but have stray capacitance (~pF) that can make high-gain RF stages oscillate. Dot boards are soldered and more stable. Our custom PCB prototype (see Limitations) will save even more space once refined!"
    },
    {
      q: "What is a decoupling capacitor?",
      keywords: ["decoupling", "bypass", "100nf", "10uf", "noise", "ripple", "تثبيت", "تشويش"],
      a: "Decoupling capacitors (like 100 nF + 10 µF across power rails) act like tiny local energy reservoirs that short high-frequency noise to ground and stop stages from interfering with each other through the battery wires."
    },
    {
      q: "What is ground (GND) and why are batteries separate?",
      keywords: ["gnd", "ground", "battery", "batteries", "power", "supply", "4.5", "6v", "1n5819", "أرضي", "بطارية"],
      a: "GND is the common 0 V reference shared by all three boards. Board 1′ runs on 3 AA cells (4.5 V) and the audio board + meter run on 4 AA cells (6 V). Never jumper Board 1′'s V+ to the audio board's V+ — they have different voltages!"
    },
    {
      q: "What is an op-amp vs comparator?",
      keywords: ["opamp", "op-amp", "comparator", "lm358", "lm339", "amplification", "مقارن", "مكبر عمليات"],
      a: "An op-amp (like LM358) uses negative feedback to amplify analog signals linearly (our M4 gain is 11). A comparator (like LM339) has open-collector output and acts like a sharp switch: it pulls an LED ON when vM crosses its tap voltage."
    },
    {
      q: "What is bandwidth and Q factor?",
      keywords: ["bandwidth", "q factor", "selectivity", "sharp", "resonance", "نطاق", "جودة"],
      a: "Bandwidth (BW) is the frequency width around resonance where signal power stays above half (−3 dB). Q = f₀ / BW measures how sharp the tuner is — higher Q separates nearby AM stations better!"
    }
  ];

  const chatFab = $("chatFab"), chatWin = $("chatWin"), chatClose = $("chatClose");
  const chatBody = $("chatBody"), chatForm = $("chatForm"), chatInput = $("chatInput");
  const chatSettingsBtn = $("chatSettingsBtn"), chatSettings = $("chatSettings");
  const geminiKeyInput = $("geminiKeyInput"), saveKeyBtn = $("saveKeyBtn"), chatModeLabel = $("chatModeLabel");

  function updateChatModeUI() {
    const k = LS.get("gemini_key") || "";
    if (geminiKeyInput) geminiKeyInput.value = k;
    if (chatModeLabel) chatModeLabel.textContent = k ? "AI API Mode ON + Built-in KB" : "Built-in KB (EN / عربي) · Optional API";
  }
  updateChatModeUI();
  chatSettingsBtn?.addEventListener("click", () => {
    if (chatSettings) chatSettings.hidden = !chatSettings.hidden;
  });
  saveKeyBtn?.addEventListener("click", () => {
    const val = (geminiKeyInput?.value || "").trim();
    LS.set("gemini_key", val);
    updateChatModeUI();
    if (chatSettings) chatSettings.hidden = true;
    appendMsg(val ? "✓ API key saved locally in your browser! I can now answer general electronics questions using Gemini API." : "API key cleared. Using built-in offline electronics & radio KB.", "bot");
  });

  async function askGeminiAPI(question) {
    const key = (LS.get("gemini_key") || "").trim();
    if (!key) return null;
    try {
      const resp = await fetch(`https://generativelanguage.googleapis.com/v1beta/models/gemini-2.0-flash:generateContent?key=${encodeURIComponent(key)}`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          contents: [{
            parts: [{
              text: "You are a helpful, concise electronics & radio engineering assistant for a university AM radio project (ELEG103: M1 LC tank 75-turn air-core coil & 20-280pF, M2 2N3904 RF amp, M3 LM386 audio amp, M4 LM358/LM339 signal meter). Answer clearly in 2-4 sentences:\n" + question
            }]
          }]
        })
      });
      if (!resp.ok) return null;
      const data = await resp.json();
      return data?.candidates?.[0]?.content?.parts?.[0]?.text?.trim() || null;
    } catch { return null; }
  }

  function scrollToVideo(vidId) {
    const el = $(vidId);
    if (!el) return;
    el.scrollIntoView({ behavior: "smooth", block: "center" });
    el.classList.add("highlight-vid");
    const vid = el.querySelector("video");
    if (vid) vid.play().catch(() => {});
    setTimeout(() => el.classList.remove("highlight-vid"), 2600);
  }

  function appendMsg(text, who = "bot", video = null, chips = null) {
    const div = document.createElement("div");
    div.className = `msg ${who}`;
    div.textContent = text;
    if (video) {
      const btn = document.createElement("button");
      btn.type = "button";
      btn.className = "vid-suggest";
      btn.innerHTML = `<span class="play-mini">▶</span><span><b>${video.title}</b><br><small>Click to scroll &amp; play</small></span>`;
      btn.onclick = () => scrollToVideo(video.id);
      div.appendChild(btn);
    }
    if (chips) {
      const cw = document.createElement("div");
      cw.className = "chat-chips";
      chips.forEach(qText => {
        const cb = document.createElement("button");
        cb.type = "button";
        cb.className = "chat-chip";
        cb.textContent = qText;
        cb.onclick = () => handleUserQuestion(qText);
        cw.appendChild(cb);
      });
      div.appendChild(cw);
    }
    chatBody.appendChild(div);
    chatBody.scrollTop = chatBody.scrollHeight;
  }

  function matchKB(query) {
    const q = query.toLowerCase().trim();
    if (!q) return null;
    let best = null, bestScore = 0;
    KB.forEach(item => {
      let sc = 0;
      item.keywords.forEach(kw => {
        if (q.includes(kw.toLowerCase())) sc += kw.length >= 4 ? 3 : 2;
      });
      if (item.q.toLowerCase().includes(q) && q.length > 3) sc += 4;
      if (sc > bestScore) { bestScore = sc; best = item; }
    });
    return bestScore >= 2 ? best : null;
  }

  async function handleUserQuestion(raw) {
    const text = raw.trim();
    if (!text) return;
    appendMsg(text, "user");
    const hit = matchKB(text);
    if (hit) {
      setTimeout(() => appendMsg(hit.a, "bot", hit.video || null), 150);
      return;
    }
    const apiKey = (LS.get("gemini_key") || "").trim();
    if (apiKey) {
      const apiAns = await askGeminiAPI(text);
      if (apiAns) {
        appendMsg(apiAns, "bot");
        return;
      }
    }
    setTimeout(() => {
      appendMsg(
        "I can help with our radio circuit & general electronics! Try one of these (or click ⚙️ to add a Gemini API key for unlimited AI questions):",
        "bot",
        null,
        ["How does the radio tune stations?", "What is Ohm's Law?", "How does AM modulation work?", "What does the signal meter (M4) do?", "Why no ferrite core?", "Did you try it without an antenna? (M2 & M3)"]
      );
    }, 150);
  }

  if (chatFab && chatWin && chatBody) {
    const starterChips = [
      "How does the radio tune stations?",
      "What does the coil do?",
      "Why no ferrite core?",
      "What is Ohm's Law?",
      "How does AM modulation work?",
      "Why is reception weak indoors?",
      "Did you try it without an antenna? (M2 & M3)"
    ];
    appendMsg("Hi! I'm your Radio Assistant. Ask me anything about our radio, or pick a quick question:", "bot", null, starterChips);

    const toggleChat = open => {
      chatWin.classList.toggle("open", open);
      chatFab.setAttribute("aria-expanded", String(open));
      const rg = $("robotGreeting");
      if (open && rg) rg.hidden = true;
      if (open) chatInput?.focus();
    };
    chatFab.addEventListener("click", () => toggleChat(!chatWin.classList.contains("open")));
    chatClose?.addEventListener("click", () => toggleChat(false));
    chatForm?.addEventListener("submit", e => {
      e.preventDefault();
      handleUserQuestion(chatInput.value);
      chatInput.value = "";
    });

    // Welcome Radio Robot Greeting on page open
    const rg = $("robotGreeting"), rgClose = $("rgClose"), rgAskBtn = $("rgAskBtn");
    if (rg) {
      setTimeout(() => {
        if (!chatWin.classList.contains("open")) rg.hidden = false;
      }, 900);
      rgClose?.addEventListener("click", () => { rg.hidden = true; });
      rgAskBtn?.addEventListener("click", () => { rg.hidden = true; toggleChat(true); });
    }
  }
})();
