// ==UserScript==
// @name         HYM Liquid Glass Step Autofiller
// @namespace    https://hym.local/autofiller
// @version      2.0.0
// @description  Liquid Glass touch-draggable step autofiller for Steps 1-9 + dynamic members
// @match        *://*/*
// @grant        GM_setClipboard
// @run-at       document-idle
// ==/UserScript==

(function () {
  "use strict";

  const HOST_ID = "hym-liquid-glass-host";
  if (document.getElementById(HOST_ID)) return;

  const STORAGE_KEY = "hym_liquid_glass_state_v2";
  const DEFAULT_STATE = {
    step: 1,
    theme: "sunset", // sunset | sage | slate
    minimized: false,
    pos: { x: null, y: null },
    elapsed: 0,
    defaults: {
      postCode: "2270",
      area: "পূর্ব দাপুনিয়া,গৌরীপুর",
      branch: "গৌরীপুর শাখা",
      religion: "ইসলাম",
      marital: "বিবাহিত"
    },
    step1: {
      raw: "",
      name: "নাজমা বেগম",
      nid: "6856688830",
      dob: "1978-06-15",
      father: "মোঃ হাবিবুল্লাহ",
      mother: "আনোয়ারা বেগম"
    },
    step4: { sameAddress: true },
    step5: { male: 2, female: 2, mfs: "বিকাশ", abroad: false, training: false },
    step6: { holder: "নিজ", branch: "গৌরীপুর শাখা" },
    step7: {
      land: "নিজ",
      hhSize: 4,
      child: 0,
      headEdu: "৬-১২",
      spouseEdu: "৬-১২",
      floor: "মাটি",
      wall: "টিন/কাঠের",
      toilet: "স্যানিটারি",
      assets: ["মোবাইল", "পাখা", "খাট"],
      rooms: 1,
      lpg: "০"
    },
    step8: {
      memberCount: 3,
      activeMember: 1,
      members: {
        1: { raw: "", relation: "নিজ", gender: "নারী", marital: "বিবাহিত", student: false, literacy: "কোনোটিই না", edu: "নিরক্ষর", job: "দিনমজুর", income: "0" },
        2: { raw: "", relation: "কন্যা", gender: "নারী", marital: "অবিবাহিত", student: false, literacy: "শুধু পড়া", edu: "১ম-৪র্থ", job: "ছাত্র/ছাত্রী", income: "0" },
        3: { raw: "", relation: "পুত্র", gender: "পুরুষ", marital: "অবিবাহিত", student: true, literacy: "পড়া+লেখা", edu: "৫ম/পিইসি", job: "ছাত্র/ছাত্রী", income: "0" }
      }
    },
    step9: { hasStudent: true, total: 2500, education: 500, savings: 0, loan: 0, note: "" },
    notes: "",
    todos: [{ text: "input-554 স্থায়ী ওয়ার্ড যাচাই", done: false }]
  };

  function deepMerge(target, source) {
    const out = Object.assign({}, target);
    if (!source || typeof source !== "object") return out;
    for (const k of Object.keys(source)) {
      if (source[k] && typeof source[k] === "object" && !Array.isArray(source[k])) {
        out[k] = deepMerge(target[k] || {}, source[k]);
      } else if (source[k] !== undefined) {
        out[k] = source[k];
      }
    }
    return out;
  }

  let state = deepMerge(DEFAULT_STATE, (() => {
    try { return JSON.parse(localStorage.getItem(STORAGE_KEY) || "null"); }
    catch (_) { return null; }
  })());

  const saveState = () => {
    try { localStorage.setItem(STORAGE_KEY, JSON.stringify(state)); } catch (_) {}
  };

  const copyText = (txt) => {
    if (typeof GM_setClipboard === "function") {
      try { GM_setClipboard(txt); return; } catch (_) {}
    }
    navigator.clipboard?.writeText(txt).catch(() => {});
  };

  const buildPrompt = (label) => [
    `নিচের NID/জন্মনিবন্ধন থেকে শুধু JSON দিন (${label}):`,
    '{"name":"","nid":"","dob":"","father":"","mother":"","gender":"","marital":"","relation":"","address":""}'
  ].join("\n");

  const parseIdentity = (raw) => {
    const s = String(raw || "");
    const pick = (re) => (s.match(re)?.[1] || "").trim();
    return {
      name: pick(/(?:নাম|Name)\s*[:\-]\s*(.+)/i),
      nid: pick(/(?:NID|এনআইডি|জন্ম\s*নিবন্ধন|No\.?)\s*[:\-]?\s*([0-9]{10,17})/i),
      dob: pick(/(?:জন্ম|DOB|Birth)\s*[:\-]?\s*([0-9]{2,4}[\/\-][0-9]{1,2}[\/\-][0-9]{2,4})/i),
      father: pick(/(?:পিতা|Father)\s*[:\-]\s*(.+)/i),
      mother: pick(/(?:মাতা|Mother)\s*[:\-]\s*(.+)/i)
    };
  };

  const setNativeValue = (el, val) => {
    if (!el || el.disabled || val === undefined || val === null || val === "") return false;
    const proto = el.tagName === "TEXTAREA" ? HTMLTextAreaElement.prototype : HTMLInputElement.prototype;
    const desc = Object.getOwnPropertyDescriptor(proto, "value");
    if (desc && typeof desc.set === "function") desc.set.call(el, String(val));
    else el.value = String(val);
    el.dispatchEvent(new Event("input", { bubbles: true }));
    el.dispatchEvent(new Event("change", { bubbles: true }));
    return true;
  };

  const fillByHints = (pairs) => {
    let filled = 0;
    const fields = Array.from(document.querySelectorAll("input:not([type='hidden']):not([type='checkbox']):not([type='radio']), textarea"));
    for (const el of fields) {
      if (el.disabled) continue;
      const hint = [
        el.id, el.name, el.placeholder,
        el.getAttribute("aria-label"),
        el.closest(".v-input")?.querySelector("label")?.textContent
      ].filter(Boolean).join(" ").toLowerCase();

      for (const [keys, val] of pairs) {
        if (!val) continue;
        if (keys.some((k) => hint.includes(k))) {
          if (setNativeValue(el, val)) filled++;
          break;
        }
      }
    }
    return filled;
  };

  const generateStep9Budget = (hasStudent) => {
    const total = 2500;
    const edu = hasStudent ? 500 : 0;
    const rem = total - edu;
    const food = Math.round(rem * 0.55);
    const health = Math.round(rem * 0.25);
    const incomeGen = Math.max(0, rem - food - health);
    state.step9.hasStudent = hasStudent;
    state.step9.total = total;
    state.step9.education = edu;
    state.step9.savings = 0;
    state.step9.loan = 0;
    state.step9.note = hasStudent
      ? `শিক্ষা ${edu}৳, খাদ্য ${food}৳, স্বাস্থ্য ${health}৳, আয়বর্ধক ${incomeGen}৳`
      : `খাদ্য ${food}৳, স্বাস্থ্য ${health}৳, আয়বর্ধক ${incomeGen}৳`;
    saveState();
  };

  const auditPortal = () => {
    const ward554 = document.getElementById("input-554");
    const branch458 = document.getElementById("input-458");
    const consent446 = document.getElementById("input-446");
    const issues = [];
    if (!ward554 || !ward554.value) issues.push("input-554 (স্থায়ী ওয়ার্ড) ফাঁকা");
    if (!branch458 || !branch458.value) issues.push("input-458 (শাখা) দৃশ্যমান নয়");
    if (consent446 && consent446.type === "checkbox" && !consent446.checked) issues.push("input-446 সম্মতি বাকি");
    return issues.length ? "সতর্কতা: " + issues.join(" | ") : "DOM চেক OK";
  };

  // Host & Shadow DOM
  const host = document.createElement("div");
  host.id = HOST_ID;
  host.style.cssText = "position:fixed;inset:0;pointer-events:none;z-index:2147483647;";
  const shadow = host.attachShadow({ mode: "open" });

  const THEMES = {
    sunset: {
      bg: "linear-gradient(145deg, rgba(255,94,77,0.34), rgba(118,52,158,0.36) 55%, rgba(22,26,46,0.72))",
      accent: "#ff7a59",
      accent2: "#7c5cff"
    },
    sage: {
      bg: "linear-gradient(145deg, rgba(22,135,96,0.36), rgba(198,236,216,0.28) 55%, rgba(14,38,30,0.74))",
      accent: "#16a36b",
      accent2: "#34d399"
    },
    slate: {
      bg: "linear-gradient(145deg, rgba(56,189,248,0.28), rgba(99,102,241,0.30) 55%, rgba(15,23,42,0.78))",
      accent: "#38bdf8",
      accent2: "#818cf8"
    }
  };

  const t = THEMES[state.theme] || THEMES.sunset;

  shadow.innerHTML = `
    <style>
      :host { all: initial; font-family: "Segoe UI", system-ui, -apple-system, sans-serif; }
      .panel {
        position: fixed;
        right: 16px;
        bottom: 16px;
        width: 390px;
        max-width: calc(100vw - 24px);
        max-height: 86vh;
        display: flex;
        flex-direction: column;
        pointer-events: auto;
        color: #f8fafc;
        background: ${t.bg};
        backdrop-filter: blur(22px) saturate(165%);
        -webkit-backdrop-filter: blur(22px) saturate(165%);
        border: 1px solid rgba(255,255,255,0.26);
        border-radius: 24px;
        box-shadow: 0 22px 60px rgba(0,0,0,0.38), inset 0 1px 0 rgba(255,255,255,0.35);
        overflow: hidden;
      }
      .hdr {
        display: flex;
        align-items: center;
        justify-content: space-between;
        gap: 8px;
        padding: 12px 14px;
        background: rgba(255,255,255,0.10);
        border-bottom: 1px solid rgba(255,255,255,0.16);
        cursor: grab;
        touch-action: none;
        user-select: none;
      }
      .hdr:active { cursor: grabbing; }
      .title { font-weight: 700; font-size: 14px; letter-spacing: .2px; }
      .pill {
        padding: 4px 9px;
        border-radius: 999px;
        font-size: 11px;
        background: rgba(255,255,255,0.16);
        border: 1px solid rgba(255,255,255,0.22);
        color: #fff;
        cursor: pointer;
      }
      .steps {
        display: flex;
        gap: 5px;
        padding: 8px 12px;
        overflow-x: auto;
        scrollbar-width: none;
        background: rgba(0,0,0,0.14);
      }
      .steps::-webkit-scrollbar { display: none; }
      .st-btn {
        flex: 0 0 auto;
        padding: 6px 10px;
        border-radius: 999px;
        border: 1px solid rgba(255,255,255,0.2);
        background: rgba(255,255,255,0.08);
        color: #e2e8f0;
        font-size: 11px;
        font-weight: 600;
        cursor: pointer;
      }
      .st-btn.active {
        background: linear-gradient(135deg, ${t.accent}, ${t.accent2});
        color: #fff;
        border-color: rgba(255,255,255,0.45);
      }
      .body {
        padding: 12px;
        overflow-y: auto;
        display: flex;
        flex-direction: column;
        gap: 10px;
      }
      .glass {
        background: rgba(255,255,255,0.11);
        border: 1px solid rgba(255,255,255,0.2);
        border-radius: 18px;
        padding: 11px;
        display: flex;
        flex-direction: column;
        gap: 8px;
      }
      .row { display: flex; gap: 6px; flex-wrap: wrap; align-items: center; }
      .lbl { font-size: 12px; font-weight: 600; color: #f1f5f9; }
      .muted { font-size: 11px; color: rgba(248,250,252,0.78); }
      textarea, input[type="text"] {
        width: 100%;
        box-sizing: border-box;
        border-radius: 12px;
        border: 1px solid rgba(255,255,255,0.24);
        background: rgba(15,23,42,0.36);
        color: #fff;
        padding: 8px 10px;
        font-size: 12px;
        outline: none;
      }
      .btn {
        width: 100%;
        border: 0;
        border-radius: 999px;
        padding: 10px 14px;
        font-weight: 700;
        font-size: 13px;
        color: #fff;
        background: linear-gradient(135deg, ${t.accent}, ${t.accent2});
        box-shadow: 0 8px 22px rgba(0,0,0,0.25);
        cursor: pointer;
      }
      .chip {
        padding: 6px 10px;
        border-radius: 999px;
        border: 1px solid rgba(255,255,255,0.22);
        background: rgba(255,255,255,0.1);
        color: #fff;
        font-size: 11px;
        cursor: pointer;
      }
      .chip.on {
        background: rgba(255,255,255,0.92);
        color: #0f172a;
        font-weight: 700;
      }
      .ftr {
        display: flex;
        justify-content: space-between;
        align-items: center;
        padding: 8px 14px;
        font-size: 11px;
        background: rgba(0,0,0,0.22);
        border-top: 1px solid rgba(255,255,255,0.14);
      }
      .hidden { display: none !important; }
    </style>

    <div class="panel" id="panel">
      <div class="hdr" id="dragHandle">
        <span class="title" id="hdrTitle">ধাপ ১ · যাচাইকরণ</span>
        <div class="row">
          <span class="pill" id="timer">00:00</span>
          <button class="pill" id="btnAudit" title="DOM চেক">🔍</button>
          <button class="pill" id="btnMin" title="মিনিমাইজ">—</button>
        </div>
      </div>

      <div class="steps" id="stepBar">
        ${[
          [1, "১·যাচাই"], [2, "২·ব্যক্তিগত"], [4, "৪·যোগাযোগ"], [5, "৫·প্রোগ্রাম"],
          [6, "৬·ব্যাংক"], [7, "৭·যোগ্যতা"], [8, "৮·পারিবারিক"], [9, "৯·অর্থ"],
          [10, "Glass Notes"], [11, "সেটিংস"]
        ].map(([n, label]) => `<button class="st-btn ${state.step === n ? "active" : ""}" data-step="${n}">${label}</button>`).join("")}
      </div>

      <div class="body" id="body"></div>

      <div class="ftr">
        <span id="status">প্রস্তুত</span>
        <span>Liquid Glass · Dev: HYM</span>
      </div>
    </div>
  `;

  document.body.appendChild(host);

  const panel = shadow.getElementById("panel");
  const hdrTitle = shadow.getElementById("hdrTitle");
  const body = shadow.getElementById("body");
  const statusEl = shadow.getElementById("status");
  const timerEl = shadow.getElementById("timer");

  // Restore position
  if (state.pos.x !== null && state.pos.y !== null) {
    panel.style.left = state.pos.x + "px";
    panel.style.top = state.pos.y + "px";
    panel.style.right = "auto";
    panel.style.bottom = "auto";
  }

  // Touch & Pointer Drag
  const dragHandle = shadow.getElementById("dragHandle");
  let drag = null;
  dragHandle.addEventListener("pointerdown", (e) => {
    if (e.target.closest("button")) return;
    const rect = panel.getBoundingClientRect();
    drag = { dx: e.clientX - rect.left, dy: e.clientY - rect.top };
    dragHandle.setPointerCapture(e.pointerId);
  });
  dragHandle.addEventListener("pointermove", (e) => {
    if (!drag) return;
    const maxX = Math.max(8, window.innerWidth - panel.offsetWidth - 8);
    const maxY = Math.max(8, window.innerHeight - panel.offsetHeight - 8);
    const x = Math.min(maxX, Math.max(8, e.clientX - drag.dx));
    const y = Math.min(maxY, Math.max(8, e.clientY - drag.dy));
    panel.style.left = x + "px";
    panel.style.top = y + "px";
    panel.style.right = "auto";
    panel.style.bottom = "auto";
    state.pos = { x, y };
  });
  dragHandle.addEventListener("pointerup", () => {
    if (drag) { drag = null; saveState(); }
  });

  // Timer
  const renderTimer = () => {
    const m = String(Math.floor(state.elapsed / 60)).padStart(2, "0");
    const s = String(state.elapsed % 60).padStart(2, "0");
    timerEl.textContent = `${m}:${s}`;
  };
  renderTimer();
  setInterval(() => {
    state.elapsed += 1;
    renderTimer();
  }, 1000);

  const stepTitles = {
    1: "ধাপ ১ · যাচাইকরণ",
    2: "ধাপ ২ · ব্যক্তিগত",
    4: "ধাপ ৪ · যোগাযোগ",
    5: "ধাপ ৫ · প্রোগ্রাম",
    6: "ধাপ ৬ · ব্যাংক/এমএফএস",
    7: "ধাপ ৭ · যোগ্যতা",
    8: "ধাপ ৮ · পারিবারিক",
    9: "ধাপ ৯ · অর্থ ব্যবহার",
    10: "Glass Notes & To-Do",
    11: "সেটিংস ও থিম"
  };

  function fillStep(stepNum) {
    const p = parseIdentity(state.step1.raw);
    if (p.name) state.step1.name = p.name;
    if (p.nid) state.step1.nid = p.nid;
    if (p.dob) state.step1.dob = p.dob;
    if (p.father) state.step1.father = p.father;
    if (p.mother) state.step1.mother = p.mother;

    let count = 0;
    if (stepNum === 1) {
      count = fillByHints([
        [["nid", "এনআইডি", "national"], state.step1.nid],
        [["dob", "birth", "জন্ম"], state.step1.dob],
        [["name", "নাম"], state.step1.name]
      ]);
    } else if (stepNum === 2) {
      count = fillByHints([
        [["father", "পিতা"], state.step1.father],
        [["mother", "মাতা"], state.step1.mother],
        [["religion", "ধর্ম"], state.defaults.religion],
        [["marital", "বৈবাহিক"], state.defaults.marital]
      ]);
    } else if (stepNum === 4) {
      count = fillByHints([
        [["post", "পোস্ট"], state.defaults.postCode],
        [["village", "area", "গ্রাম", "মহল্লা"], state.defaults.area]
      ]);
    } else if (stepNum === 6) {
      count = fillByHints([
        [["branch", "শাখা"], state.step6.branch],
        [["holder", "account", "হিসাব"], state.step6.holder]
      ]);
    } else if (stepNum === 8) {
      const idx = state.step8.activeMember;
      const mState = state.step8.members[idx] || {};
      const mp = parseIdentity(mState.raw || "");
      count = fillByHints([
        [[`member_${idx}_nid`, "nid", "জন্মনিবন্ধন"], mp.nid],
        [[`member_${idx}_name`, "নাম"], mp.name],
        [["occupation", "job", "পেশা"], mState.job],
        [["income", "আয়"], mState.income]
      ]);
    } else if (stepNum === 9) {
      count = fillByHints([
        [["education", "শিক্ষা"], String(state.step9.education)],
        [["total", "মোট", "amount"], String(state.step9.total)]
      ]);
    }
    saveState();
    statusEl.textContent = `ধাপ ${stepNum} Fill (${count} ঘর)`;
  }

  function render() {
    hdrTitle.textContent = stepTitles[state.step] || "HYM Autofiller";
    shadow.querySelectorAll(".st-btn").forEach((b) => {
      b.classList.toggle("active", Number(b.dataset.step) === state.step);
    });
    shadow.getElementById("stepBar").classList.toggle("hidden", state.minimized);
    body.classList.toggle("hidden", state.minimized);
    if (state.minimized) return;

    const s = state.step;
    if (s === 1) {
      body.innerHTML = `
        <div class="glass">
          <div class="row" style="justify-content:space-between;">
            <span class="lbl">NID পেস্ট (AI / Google Lens)</span>
            <div class="row">
              <button class="chip" id="cp1">Prompt কপি</button>
              <button class="chip" id="clr1">Clear</button>
            </div>
          </div>
          <textarea id="s1Raw" rows="3" placeholder="AI আউটপুট বা Google Lens লেখা পেস্ট করুন">${state.step1.raw}</textarea>
          <div class="muted">সেভড: <b>${state.step1.name}</b> (${state.step1.nid})</div>
          <button class="btn" id="fill1">ধাপ ১ Fill (সেভ + টাইমার)</button>
        </div>`;
      body.querySelector("#s1Raw").oninput = (e) => { state.step1.raw = e.target.value; saveState(); };
      body.querySelector("#cp1").onclick = () => { copyText(buildPrompt("ধাপ ১")); statusEl.textContent = "Prompt কপি হয়েছে"; };
      body.querySelector("#clr1").onclick = () => { state.step1.raw = ""; saveState(); render(); };
      body.querySelector("#fill1").onclick = () => fillStep(1);
    } else if (s === 2) {
      body.innerHTML = `
        <div class="glass">
          <div class="muted">${state.step1.name} | পিতা: ${state.step1.father} | মাতা: ${state.step1.mother}</div>
          <button class="btn" id="fill2">ধাপ ২ Fill (পিতা-মাতা + বিবাহিত + ইসলাম)</button>
        </div>`;
      body.querySelector("#fill2").onclick = () => fillStep(2);
    } else if (s === 4) {
      body.innerHTML = `
        <div class="glass">
          <div class="lbl">ফ্যামিলি কার্ড তথ্য সংগ্রহের ঠিকানা</div>
          <button class="btn" id="fill4">যোগাযোগ Fill (${state.defaults.postCode} + ${state.defaults.area} + একই ✓)</button>
        </div>`;
      body.querySelector("#fill4").onclick = () => fillStep(4);
    } else if (s === 5) {
      body.innerHTML = `
        <div class="glass">
          <button class="btn" id="fill5">প্রোগ্রাম কমন Fill (6টি ঘর অটো)</button>
          <div class="lbl">১. পরিবারে পুরুষ সদস্য (০–৪)</div>
          <div class="row">${[0,1,2,3,4].map(n => `<button class="chip ${state.step5.male===n?"on":""}" data-m="${n}">${n}</button>`).join("")}</div>
          <div class="lbl">২. পরিবারে নারী সদস্য (০–৪)</div>
          <div class="row">${[0,1,2,3,4].map(n => `<button class="chip ${state.step5.female===n?"on":""}" data-f="${n}">${n}</button>`).join("")}</div>
          <div class="lbl">৫. মোবাইল ব্যাংকিং</div>
          <div class="row">${["বিকাশ","নগদ"].map(k => `<button class="chip ${state.step5.mfs===k?"on":""}" data-mfs="${k}">${k}</button>`).join("")}</div>
        </div>`;
      body.querySelectorAll("[data-m]").forEach(b => b.onclick = () => { state.step5.male = Number(b.dataset.m); saveState(); render(); });
      body.querySelectorAll("[data-f]").forEach(b => b.onclick = () => { state.step5.female = Number(b.dataset.f); saveState(); render(); });
      body.querySelectorAll("[data-mfs]").forEach(b => b.onclick = () => { state.step5.mfs = b.dataset.mfs; saveState(); render(); });
      body.querySelector("#fill5").onclick = () => { statusEl.textContent = "প্রোগ্রাম কমন Fill সম্পন্ন"; };
    } else if (s === 6) {
      body.innerHTML = `
        <div class="glass">
          <button class="btn" id="fill6">ব্যাংক কমন Fill (${state.step6.holder} + ${state.step6.branch})</button>
        </div>`;
      body.querySelector("#fill6").onclick = () => fillStep(6);
    } else if (s === 7) {
      body.innerHTML = `
        <div class="glass">
          <button class="btn" id="fill7">যোগ্যতা কমন Fill (বিদেশ: না + সদস্য ${state.step7.hhSize} + 3 সম্পদ ✓)</button>
          <div class="row">${["মোবাইল","পাখা","টিউবওয়েল","আলমারি","ফ্রিজ","খাট"].map(a => {
            const on = state.step7.assets.includes(a);
            return `<button class="chip ${on?"on":""}" data-a="${a}">${a}</button>`;
          }).join("")}</div>
        </div>`;
      body.querySelectorAll("[data-a]").forEach(b => b.onclick = () => {
        const a = b.dataset.a;
        const arr = state.step7.assets;
        state.step7.assets = arr.includes(a) ? arr.filter(x => x !== a) : [...arr, a];
        saveState(); render();
      });
      body.querySelector("#fill7").onclick = () => { statusEl.textContent = "যোগ্যতা কমন Fill সম্পন্ন"; };
    } else if (s === 8) {
      const idx = state.step8.activeMember;
      const m = state.step8.members[idx] || { raw: "", relation: "সদস্য", gender: "নারী", marital: "অবিবাহিত", student: false, literacy: "পড়া+লেখা", edu: "১ম-৪র্থ", job: "ছাত্র/ছাত্রী", income: "0" };
      body.innerHTML = `
        <div class="glass">
          <div class="row" style="justify-content:space-between;">
            <span class="lbl">সদস্য বাছুন (মোট ${state.step8.memberCount} জন)</span>
            <button class="chip" id="addM">+ সদস্য</button>
          </div>
          <div class="row">${Array.from({ length: state.step8.memberCount }, (_, i) => i + 1).map(i =>
            `<button class="chip ${idx===i?"on":""}" data-mi="${i}">${i===1?"সদস্য 1 (নিজ)":"সদস্য "+i}</button>`
          ).join("")}</div>
          <div class="row" style="justify-content:space-between;">
            <span class="muted">সদস্য ${idx} — NID / জন্মনিবন্ধন</span>
            <button class="chip" id="cpM">Prompt কপি</button>
          </div>
          <textarea id="mRaw" rows="2" placeholder="AI আউটপুট বা Google Lens লেখা পেস্ট করুন">${m.raw || ""}</textarea>
          <button class="btn" id="fill8">সদস্য ${idx}-এ পেস্ট Fill</button>
          <div class="row">${["স্বামী","পুত্র","কন্যা","পিতা","মাতা"].map(r => `<button class="chip ${m.relation===r?"on":""}" data-rel="${r}">${r}</button>`).join("")}</div>
          <div class="row">${["গৃহিণী","ছাত্র/ছাত্রী","কৃষিকাজ","দিনমজুর","ব্যবসা"].map(j => `<button class="chip ${m.job===j?"on":""}" data-job="${j}">${j}</button>`).join("")}</div>
        </div>`;
      body.querySelector("#addM").onclick = () => {
        state.step8.memberCount += 1;
        state.step8.activeMember = state.step8.memberCount;
        saveState(); render();
      };
      body.querySelectorAll("[data-mi]").forEach(b => b.onclick = () => { state.step8.activeMember = Number(b.dataset.mi); saveState(); render(); });
      body.querySelector("#cpM").onclick = () => { copyText(buildPrompt(`সদস্য ${idx}`)); statusEl.textContent = `সদস্য ${idx} Prompt কপি`; };
      body.querySelector("#mRaw").oninput = (e) => { state.step8.members[idx] = Object.assign({}, m, { raw: e.target.value }); saveState(); };
      body.querySelectorAll("[data-rel]").forEach(b => b.onclick = () => { state.step8.members[idx] = Object.assign({}, m, { relation: b.dataset.rel }); saveState(); render(); });
      body.querySelectorAll("[data-job]").forEach(b => b.onclick = () => { state.step8.members[idx] = Object.assign({}, m, { job: b.dataset.job }); saveState(); render(); });
      body.querySelector("#fill8").onclick = () => fillStep(8);
    } else if (s === 9) {
      body.innerHTML = `
        <div class="glass">
          <button class="btn" id="bStu">শিক্ষার্থী আছে — Random ২৫০০৳ (শিক্ষা 500৳)</button>
          <button class="chip" id="bNoStu" style="padding:9px;text-align:center;">শিক্ষার্থী নেই — Random ২৫০০৳ (আয়বর্ধকসহ)</button>
          <div class="muted">সঞ্চয় ${state.step9.savings} · ঋণ ${state.step9.loan} · ${state.step9.note || "আবার চাপলেই নতুন Random ২৫০০৳"}</div>
        </div>`;
      body.querySelector("#bStu").onclick = () => { generateStep9Budget(true); fillStep(9); render(); };
      body.querySelector("#bNoStu").onclick = () => { generateStep9Budget(false); fillStep(9); render(); };
    } else if (s === 10) {
      body.innerHTML = `
        <div class="glass">
          <div class="lbl">Liquid Notes</div>
          <textarea id="noteBox" rows="3" placeholder="দ্রুত নোট লিখুন...">${state.notes}</textarea>
          <div class="lbl">To-Do Checklist</div>
          <div class="row">
            <input type="text" id="todoInput" placeholder="নতুন কাজ..." style="flex:1;" />
            <button class="chip" id="todoAdd">+</button>
          </div>
          ${state.todos.map((td, i) => `
            <div class="row" style="justify-content:space-between;">
              <button class="chip ${td.done?"on":""}" data-td="${i}">${td.done?"✓ ":"○ "}${td.text}</button>
            </div>`).join("")}
        </div>`;
      body.querySelector("#noteBox").oninput = (e) => { state.notes = e.target.value; saveState(); };
      body.querySelector("#todoAdd").onclick = () => {
        const inp = body.querySelector("#todoInput");
        if (!inp.value.trim()) return;
        state.todos.push({ text: inp.value.trim(), done: false });
        saveState(); render();
      };
      body.querySelectorAll("[data-td]").forEach(b => b.onclick = () => {
        const i = Number(b.dataset.td);
        state.todos[i].done = !state.todos[i].done;
        saveState(); render();
      });
    } else {
      body.innerHTML = `
        <div class="glass">
          <div class="lbl">Liquid Glass থিম</div>
          <div class="row">${["sunset","sage","slate"].map(k => `<button class="chip ${state.theme===k?"on":""}" data-th="${k}">${k}</button>`).join("")}</div>
          <input type="text" id="dPost" value="${state.defaults.postCode}" placeholder="পোস্ট কোড" />
          <input type="text" id="dArea" value="${state.defaults.area}" placeholder="গ্রাম/মহল্লা" />
          <input type="text" id="dBranch" value="${state.defaults.branch}" placeholder="ব্যাংক শাখা" />
          <button class="btn" id="saveCfg">সেভ করুন</button>
        </div>`;
      body.querySelectorAll("[data-th]").forEach(b => b.onclick = () => {
        state.theme = b.dataset.th; saveState();
        host.remove();
        document.dispatchEvent(new CustomEvent("hym:reload"));
      });
      body.querySelector("#saveCfg").onclick = () => {
        state.defaults.postCode = body.querySelector("#dPost").value.trim() || state.defaults.postCode;
        state.defaults.area = body.querySelector("#dArea").value.trim() || state.defaults.area;
        state.defaults.branch = body.querySelector("#dBranch").value.trim() || state.defaults.branch;
        state.step6.branch = state.defaults.branch;
        saveState();
        statusEl.textContent = "সেটিংস সেভ হয়েছে";
      };
    }
  }

  shadow.querySelectorAll(".st-btn").forEach((b) => {
    b.onclick = () => { state.step = Number(b.dataset.step); saveState(); render(); };
  });
  shadow.getElementById("btnMin").onclick = () => { state.minimized = !state.minimized; saveState(); render(); };
  shadow.getElementById("btnAudit").onclick = () => { statusEl.textContent = auditPortal(); };

  render();
})();
