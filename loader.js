// ==UserScript==
// @name         HYM Liquid Glass Live-Sync Autofiller
// @namespace    https://hym.local/glass-autofiller
// @version      3.1.0
// @description  Liquid Glass step widget with debounced live sync, dynamic members & touch drag
// @match        *://*/*
// @grant        GM_setClipboard
// @run-at       document-idle
// ==/UserScript==

(function () {
  "use strict";

  const HOST_ID = "hym-glass-widget-host";
  if (document.getElementById(HOST_ID)) return;

  const STORAGE_KEY = "hym_glass_widget_v3_1";
  const DEFAULTS = {
    step: 1,
    autoSync: true,
    minimized: false,
    theme: "sage", // sage | sunset | slate
    scale: 100,
    pos: { x: null, y: null },
    elapsed: 0,
    area: {
      postCode: "2270",
      village: "পূর্ব দাপুনিয়া,গৌরীপুর",
      branch: "গৌরীপুর শাখা",
      religion: "ইসলাম",
      marital: "বিবাহিত",
      sameAddress: true
    },
    step1: {
      raw: "",
      name: "নাজমা বেগম",
      nid: "6856688830",
      dob: "1978-06-15",
      father: "মোঃ হাবিবুল্লাহ",
      mother: "আনোয়ারা বেগম"
    },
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
    step9: { hasStudent: true, total: 2500, edu: 500, savings: 0, loan: 0, note: "" }
  };

  function mergeDeep(base, ext) {
    const out = Object.assign({}, base);
    if (!ext || typeof ext !== "object") return out;
    for (const k of Object.keys(ext)) {
      if (ext[k] && typeof ext[k] === "object" && !Array.isArray(ext[k])) {
        out[k] = mergeDeep(base[k] || {}, ext[k]);
      } else if (ext[k] !== undefined) {
        out[k] = ext[k];
      }
    }
    return out;
  }

  let state = mergeDeep(DEFAULTS, (() => {
    try { return JSON.parse(localStorage.getItem(STORAGE_KEY) || "null"); }
    catch (_) { return null; }
  })());

  const save = () => {
    try { localStorage.setItem(STORAGE_KEY, JSON.stringify(state)); } catch (_) {}
  };

  const copyToClipboard = (txt) => {
    if (typeof GM_setClipboard === "function") {
      try { GM_setClipboard(txt); return; } catch (_) {}
    }
    navigator.clipboard?.writeText(txt).catch(() => {});
  };

  const makePrompt = (tag) => [
    `নিচের NID/জন্মনিবন্ধন ছবি/লেখা থেকে শুধু বৈধ JSON দিন (${tag}):`,
    '{"name":"","nid":"","dob":"","father":"","mother":"","gender":"","marital":"","relation":"","address":""}'
  ].join("\n");

  const parseIdentity = (raw) => {
    const s = String(raw || "");
    const grab = (re) => (s.match(re)?.[1] || "").trim();
    let jsonObj = null;
    const jsonMatch = s.match(/\{[\s\S]*\}/);
    if (jsonMatch) {
      try { jsonObj = JSON.parse(jsonMatch[0]); } catch (_) { jsonObj = null; }
    }
    return {
      name: (jsonObj?.name || grab(/(?:নাম|Name)\s*[:\-]\s*(.+)/i)).trim(),
      nid: (jsonObj?.nid || grab(/(?:NID|এনআইডি|জন্ম\s*নিবন্ধন|No\.?)\s*[:\-]?\s*([0-9]{10,17})/i)).trim(),
      dob: (jsonObj?.dob || grab(/(?:জন্ম|DOB|Birth)\s*[:\-]?\s*([0-9]{2,4}[\/\-][0-9]{1,2}[\/\-][0-9]{2,4})/i)).trim(),
      father: (jsonObj?.father || grab(/(?:পিতা|Father)\s*[:\-]\s*(.+)/i)).trim(),
      mother: (jsonObj?.mother || grab(/(?:মাতা|Mother)\s*[:\-]\s*(.+)/i)).trim()
    };
  };

  function detectPageStep() {
    const activeTab = document.querySelector('[id^="tab-"][aria-selected="true"], .v-tab--active[href*="tab-"], [data-step].active');
    if (activeTab) {
      const m = (activeTab.id || activeTab.getAttribute("href") || activeTab.dataset.step || "").match(/([1-9])/);
      if (m) return Number(m[1]);
    }
    const txt = (document.body?.innerText || "").slice(0, 2500);
    const map = [
      [9, /অর্থ\s*ব্যবহার|tab-9/i],
      [8, /পারিবারিক|সদস্য\s*বাছুন|tab-8/i],
      [7, /যোগ্যতা|খানা\s*সদস্য|tab-7/i],
      [6, /ব্যাংক\/এমএফএস|শাখা|tab-6/i],
      [5, /প্রোগ্রাম|মোবাইল\s*ব্যাংকিং|tab-5/i],
      [4, /যোগাযোগ|সংগ্রহের\s*ঠিকানা|tab-4/i],
      [2, /ব্যক্তিগত|বৈবাহিক|tab-2/i],
      [1, /যাচাইকরণ|NID\s*পেস্ট|tab-1/i]
    ];
    for (const [stepNo, re] of map) {
      if (re.test(txt)) return stepNo;
    }
    return null;
  }

  function setInputVal(el, val) {
    if (!el || el.disabled || val === undefined || val === null || String(val) === "") return false;
    const proto = el.tagName === "TEXTAREA" ? HTMLTextAreaElement.prototype : HTMLInputElement.prototype;
    const setter = Object.getOwnPropertyDescriptor(proto, "value")?.set;
    if (setter) setter.call(el, String(val));
    else el.value = String(val);
    el.dispatchEvent(new Event("input", { bubbles: true }));
    el.dispatchEvent(new Event("change", { bubbles: true }));
    return true;
  }

  function clickMatchingControl(labels) {
    const targets = Array.from(document.querySelectorAll("button, .v-btn, .v-chip, label, .v-list-item"));
    for (const want of labels) {
      if (!want) continue;
      const w = String(want).toLowerCase();
      const found = targets.find((el) => (el.textContent || "").trim().toLowerCase() === w);
      if (found) { found.click(); return true; }
    }
    return false;
  }

  function fillHintInputs(pairs) {
    let hit = 0;
    const list = Array.from(document.querySelectorAll("input:not([type='hidden']):not([type='checkbox']):not([type='radio']), textarea"));
    for (const el of list) {
      if (el.disabled) continue;
      const hint = [
        el.id, el.name, el.placeholder,
        el.getAttribute("aria-label"),
        el.closest(".v-input")?.querySelector("label")?.textContent
      ].filter(Boolean).join(" ").toLowerCase();

      for (const [keys, val] of pairs) {
        if (!val) continue;
        if (keys.some((k) => hint.includes(k))) {
          if (setInputVal(el, val)) hit++;
          break;
        }
      }
    }
    return hit;
  }

  function buildBudget(hasStudent) {
    const total = 2500;
    const edu = hasStudent ? 500 : 0;
    const rem = total - edu;
    const food = Math.round(rem * 0.55);
    const health = Math.round(rem * 0.25);
    const gen = Math.max(0, rem - food - health);
    state.step9 = {
      hasStudent,
      total,
      edu,
      savings: 0,
      loan: 0,
      note: hasStudent
        ? `শিক্ষা ${edu}৳ · খাদ্য ${food}৳ · স্বাস্থ্য ${health}৳ · আয় ${gen}৳`
        : `খাদ্য ${food}৳ · স্বাস্থ্য ${health}৳ · আয় ${gen}৳`
    };
    save();
  }

  function auditForm() {
    const inputs = Array.from(document.querySelectorAll("input, textarea, select"));
    const emptyRequired = inputs.filter((el) => el.required && !el.value).length;
    const w = document.getElementById("input-554");
    const b = document.getElementById("input-458");
    const warn = [];
    if (emptyRequired) warn.push(`${emptyRequired} required ফাঁকা`);
    if (w && !w.value) warn.push("input-554 ফাঁকা");
    if (b && !b.value) warn.push("input-458 সিঙ্ক নেই");
    return warn.length ? "⚠ " + warn.join(" | ") : `✓ DOM OK (${inputs.length} ফিল্ড)`;
  }

  const THEMES = {
    sage: {
      bg: "linear-gradient(155deg, rgba(220,247,232,0.58), rgba(16,122,86,0.42) 55%, rgba(11,36,28,0.78))",
      accent: "linear-gradient(135deg, #0f8a57, #19b374)",
      ink: "#f4fff9",
      card: "rgba(255,255,255,0.16)",
      border: "rgba(255,255,255,0.34)"
    },
    sunset: {
      bg: "linear-gradient(155deg, rgba(255,112,82,0.45), rgba(124,58,237,0.38) 55%, rgba(20,24,42,0.80))",
      accent: "linear-gradient(135deg, #ff7a59, #7c5cff)",
      ink: "#ffffff",
      card: "rgba(255,255,255,0.14)",
      border: "rgba(255,255,255,0.30)"
    },
    slate: {
      bg: "linear-gradient(155deg, rgba(186,230,253,0.40), rgba(59,130,246,0.35) 55%, rgba(15,23,42,0.82))",
      accent: "linear-gradient(135deg, #0284c7, #4f46e5)",
      ink: "#f8fafc",
      card: "rgba(255,255,255,0.14)",
      border: "rgba(255,255,255,0.28)"
    }
  };

  const host = document.createElement("div");
  host.id = HOST_ID;
  host.style.cssText = "position:fixed;inset:0;pointer-events:none;z-index:2147483647;";
  const root = host.attachShadow({ mode: "open" });

  function paintTheme() {
    const th = THEMES[state.theme] || THEMES.sage;
    root.innerHTML = `
      <style>
        :host { all: initial; font-family: "Hind Siliguri", "Noto Sans Bengali", system-ui, sans-serif; }
        .wrap {
          position: fixed; right: 14px; bottom: 14px;
          width: 386px; max-width: calc(100vw - 20px); max-height: 88vh;
          display: flex; flex-direction: column; pointer-events: auto;
          transform: scale(${state.scale / 100}); transform-origin: bottom right;
          color: ${th.ink}; background: ${th.bg};
          backdrop-filter: blur(22px) saturate(170%); -webkit-backdrop-filter: blur(22px) saturate(170%);
          border: 1px solid ${th.border}; border-radius: 24px;
          box-shadow: 0 24px 64px rgba(0,0,0,0.38), inset 0 1px 0 rgba(255,255,255,0.45);
          overflow: hidden;
        }
        .hdr {
          display: flex; align-items: center; justify-content: space-between; gap: 6px;
          padding: 11px 13px; background: rgba(255,255,255,0.12);
          border-bottom: 1px solid ${th.border};
          cursor: grab; touch-action: none; user-select: none;
        }
        .hdr:active { cursor: grabbing; }
        .title { font-weight: 700; font-size: 14px; white-space: nowrap; }
        .tools { display: flex; gap: 4px; align-items: center; }
        .ibtn {
          border: 1px solid ${th.border}; background: rgba(255,255,255,0.18);
          color: ${th.ink}; border-radius: 999px; padding: 3px 8px; font-size: 11px; cursor: pointer;
        }
        .ibtn.on { background: #fff; color: #0f291e; font-weight: 700; }
        .tabs {
          display: flex; gap: 5px; padding: 7px 10px; overflow-x: auto; scrollbar-width: none;
          background: rgba(0,0,0,0.16);
        }
        .tabs::-webkit-scrollbar { display: none; }
        .tbtn {
          flex: 0 0 auto; border: 1px solid ${th.border}; background: rgba(255,255,255,0.1);
          color: ${th.ink}; border-radius: 999px; padding: 5px 10px; font-size: 11px; font-weight: 600; cursor: pointer;
        }
        .tbtn.active { background: ${th.accent}; color: #fff; border-color: #fff; }
        .body { padding: 11px; overflow-y: auto; display: flex; flex-direction: column; gap: 9px; }
        .card {
          background: ${th.card}; border: 1px solid ${th.border};
          border-radius: 18px; padding: 11px; display: flex; flex-direction: column; gap: 8px;
        }
        .row { display: flex; gap: 6px; flex-wrap: wrap; align-items: center; }
        .between { justify-content: space-between; }
        .lbl { font-size: 12px; font-weight: 700; }
        .meta { font-size: 11px; opacity: 0.9; }
        textarea, input[type="text"] {
          width: 100%; box-sizing: border-box; border-radius: 12px;
          border: 1px solid ${th.border}; background: rgba(0,0,0,0.28);
          color: #fff; padding: 8px 10px; font-size: 12px; outline: none;
        }
        .fill-btn {
          width: 100%; border: 0; border-radius: 999px; padding: 10px 13px;
          background: ${th.accent}; color: #fff; font-weight: 700; font-size: 13px;
          cursor: pointer; box-shadow: 0 8px 20px rgba(0,0,0,0.24);
        }
        .chip {
          border: 1px solid ${th.border}; background: rgba(255,255,255,0.12);
          color: ${th.ink}; border-radius: 999px; padding: 5px 10px; font-size: 11px; cursor: pointer;
        }
        .chip.on { background: #fff; color: #0b2b1e; font-weight: 700; }
        .ftr {
          display: flex; justify-content: space-between; align-items: center;
          padding: 7px 13px; font-size: 11px; background: rgba(0,0,0,0.26);
          border-top: 1px solid ${th.border};
        }
        .hide { display: none !important; }
      </style>
      <div class="wrap" id="wrap">
        <div class="hdr" id="drag">
          <span class="title" id="hdrTitle">ধাপ ১ · যাচাইকরণ</span>
          <div class="tools">
            <span class="ibtn" id="tm">00:00</span>
            <button class="ibtn ${state.autoSync ? "on" : ""}" id="syncBtn" title="লাইভ পেজ সিঙ্ক">Sync</button>
            <button class="ibtn" id="auditBtn" title="DOM অডিট">🔍</button>
            <button class="ibtn" id="minBtn" title="মিনিমাইজ">—</button>
          </div>
        </div>
        <div class="tabs" id="tabs">
          ${[
            [1,"১·যাচাই"],[2,"২·ব্যক্তিগত"],[4,"৪·যোগাযোগ"],[5,"৫·প্রোগ্রাম"],
            [6,"৬·ব্যাংক"],[7,"৭·যোগ্যতা"],[8,"৮·পারিবারিক"],[9,"৯·অর্থ"],[99,"সেটিংস"]
          ].map(([n,l]) => `<button class="tbtn ${state.step===n?"active":""}" data-s="${n}">${l}</button>`).join("")}
        </div>
        <div class="body" id="body"></div>
        <div class="ftr">
          <span id="st">প্রস্তুত</span>
          <span>Dev: HYM</span>
        </div>
      </div>
    `;
    bindChrome();
    renderBody();
  }

  function bindChrome() {
    const wrap = root.getElementById("wrap");
    const drag = root.getElementById("drag");

    if (state.pos.x !== null && state.pos.y !== null) {
      wrap.style.left = state.pos.x + "px";
      wrap.style.top = state.pos.y + "px";
      wrap.style.right = "auto";
      wrap.style.bottom = "auto";
    }
    let d = null;
    drag.onpointerdown = (e) => {
      if (e.target.closest("button")) return;
      const r = wrap.getBoundingClientRect();
      d = { x: e.clientX - r.left, y: e.clientY - r.top };
      drag.setPointerCapture(e.pointerId);
    };
    drag.onpointermove = (e) => {
      if (!d) return;
      const x = Math.min(Math.max(6, window.innerWidth - wrap.offsetWidth - 6), Math.max(6, e.clientX - d.x));
      const y = Math.min(Math.max(6, window.innerHeight - wrap.offsetHeight - 6), Math.max(6, e.clientY - d.y));
      wrap.style.left = x + "px"; wrap.style.top = y + "px"; wrap.style.right = "auto"; wrap.style.bottom = "auto";
      state.pos = { x, y };
    };
    drag.onpointerup = () => { if (d) { d = null; save(); } };

    root.querySelectorAll(".tbtn").forEach((b) => {
      b.onclick = () => { state.step = Number(b.dataset.s); save(); paintTheme(); };
    });
    root.getElementById("syncBtn").onclick = () => {
      state.autoSync = !state.autoSync;
      save();
      if (state.autoSync) syncNow(true);
      paintTheme();
    };
    root.getElementById("auditBtn").onclick = () => { root.getElementById("st").textContent = auditForm(); };
    root.getElementById("minBtn").onclick = () => { state.minimized = !state.minimized; save(); paintTheme(); };
  }

  function runStepAutofill(stepNo) {
    const p = parseIdentity(state.step1.raw);
    if (p.name) state.step1.name = p.name;
    if (p.nid) state.step1.nid = p.nid;
    if (p.dob) state.step1.dob = p.dob;
    if (p.father) state.step1.father = p.father;
    if (p.mother) state.step1.mother = p.mother;

    let n = 0;
    if (stepNo === 1) {
      n = fillHintInputs([[["nid","এনআইডি"], state.step1.nid], [["dob","birth","জন্ম"], state.step1.dob], [["name","নাম"], state.step1.name]]);
    } else if (stepNo === 2) {
      n = fillHintInputs([[["father","পিতা"], state.step1.father], [["mother","মাতা"], state.step1.mother], [["religion","ধর্ম"], state.area.religion]]);
      clickMatchingControl([state.area.marital, state.area.religion]);
    } else if (stepNo === 4) {
      n = fillHintInputs([[["post","পোস্ট"], state.area.postCode], [["village","area","গ্রাম","মহল্লা"], state.area.village]]);
      const copyBox = document.getElementById("input-202");
      if (copyBox && copyBox.type === "checkbox" && state.area.sameAddress && !copyBox.checked) copyBox.click();
    } else if (stepNo === 5) {
      clickMatchingControl([String(state.step5.male), String(state.step5.female), state.step5.mfs]);
    } else if (stepNo === 6) {
      n = fillHintInputs([[["branch","শাখা"], state.step6.branch]]);
      clickMatchingControl([state.step6.holder, state.step6.branch]);
    } else if (stepNo === 7) {
      clickMatchingControl([state.step7.land, state.step7.headEdu, state.step7.spouseEdu, state.step7.floor, state.step7.toilet, ...state.step7.assets]);
    } else if (stepNo === 8) {
      const idx = state.step8.activeMember;
      const m = state.step8.members[idx] || {};
      const mp = parseIdentity(m.raw || "");
      n = fillHintInputs([[[`member_${idx}_nid`,"nid","জন্মনিবন্ধন"], mp.nid], [["income","আয়"], m.income]]);
      clickMatchingControl([m.relation, m.gender, m.marital, m.literacy, m.edu, m.job]);
    } else if (stepNo === 9) {
      n = fillHintInputs([[["education","শিক্ষা"], String(state.step9.edu)], [["total","মোট"], String(state.step9.total)]]);
    }
    save();
    const st = root.getElementById("st");
    if (st) st.textContent = `ধাপ ${stepNo} অটোফিল সম্পন্ন (${n} ঘর)`;
  }

  function renderBody() {
    const titles = {
      1:"ধাপ ১ · যাচাইকরণ", 2:"ধাপ ২ · ব্যক্তিগত", 4:"ধাপ ৪ · যোগাযোগ",
      5:"ধাপ ৫ · প্রোগ্রাম", 6:"ধাপ ৬ · ব্যাংক/এমএফএস", 7:"ধাপ ৭ · যোগ্যতা",
      8:"ধাপ ৮ · পারিবারিক", 9:"ধাপ ৯ · অর্থ ব্যবহার", 99:"সেটিংস"
    };
    const hdrTitle = root.getElementById("hdrTitle");
    const tabs = root.getElementById("tabs");
    const body = root.getElementById("body");
    if (hdrTitle) hdrTitle.textContent = titles[state.step] || "HYM Autofiller";
    tabs.classList.toggle("hide", state.minimized);
    body.classList.toggle("hide", state.minimized);
    if (state.minimized) return;

    const s = state.step;
    if (s === 1) {
      body.innerHTML = `<div class="card">
        <div class="row between"><span class="lbl">NID পেস্ট (AI / Google Lens)</span><div class="row"><button class="chip" id="cp1">Prompt কপি</button><button class="chip" id="clr1">Clear</button></div></div>
        <textarea id="r1" rows="3" placeholder="AI আউটপুট বা Google Lens লেখা পেস্ট করুন">${state.step1.raw}</textarea>
        <div class="meta">সেভড: <b>${state.step1.name}</b> (${state.step1.nid})</div>
        <button class="fill-btn" id="f1">ধাপ ১ Fill (সেভ + টাইমার)</button>
      </div>`;
      body.querySelector("#r1").oninput = (e) => { state.step1.raw = e.target.value; save(); };
      body.querySelector("#cp1").onclick = () => { copyToClipboard(makePrompt("ধাপ ১")); root.getElementById("st").textContent = "Prompt কপি হয়েছে"; };
      body.querySelector("#clr1").onclick = () => { state.step1.raw = ""; save(); renderBody(); };
      body.querySelector("#f1").onclick = () => runStepAutofill(1);
    } else if (s === 2) {
      body.innerHTML = `<div class="card">
        <div class="meta">${state.step1.name} | পিতা: ${state.step1.father} | মাতা: ${state.step1.mother}</div>
        <button class="fill-btn" id="f2">ধাপ ২ Fill (পিতা-মাতা + বিবাহিত + ইসলাম)</button>
      </div>`;
      body.querySelector("#f2").onclick = () => runStepAutofill(2);
    } else if (s === 4) {
      body.innerHTML = `<div class="card">
        <div class="lbl">ফ্যামিলি কার্ড তথ্য সংগ্রহের ঠিকানা</div>
        <button class="fill-btn" id="f4">যোগাযোগ Fill (${state.area.postCode} + ${state.area.village} + একই ✓)</button>
      </div>`;
      body.querySelector("#f4").onclick = () => runStepAutofill(4);
    } else if (s === 5) {
      body.innerHTML = `<div class="card">
        <button class="fill-btn" id="f5">প্রোগ্রাম কমন Fill (6টি ঘর অটো)</button>
        <div class="lbl">১. পরিবারে পুরুষ সদস্য (০–৪)</div>
        <div class="row">${[0,1,2,3,4].map(n => `<button class="chip ${state.step5.male===n?"on":""}" data-m="${n}">${n}</button>`).join("")}</div>
        <div class="lbl">২. পরিবারে নারী সদস্য (০–৪)</div>
        <div class="row">${[0,1,2,3,4].map(n => `<button class="chip ${state.step5.female===n?"on":""}" data-w="${n}">${n}</button>`).join("")}</div>
        <div class="lbl">৫. মোবাইল ব্যাংকিং</div>
        <div class="row">${["বিকাশ","নগদ"].map(k => `<button class="chip ${state.step5.mfs===k?"on":""}" data-mfs="${k}">${k}</button>`).join("")}</div>
      </div>`;
      body.querySelectorAll("[data-m]").forEach(b => b.onclick = () => { state.step5.male = Number(b.dataset.m); save(); renderBody(); });
      body.querySelectorAll("[data-w]").forEach(b => b.onclick = () => { state.step5.female = Number(b.dataset.w); save(); renderBody(); });
      body.querySelectorAll("[data-mfs]").forEach(b => b.onclick = () => { state.step5.mfs = b.dataset.mfs; save(); renderBody(); });
      body.querySelector("#f5").onclick = () => runStepAutofill(5);
    } else if (s === 6) {
      body.innerHTML = `<div class="card">
        <button class="fill-btn" id="f6">ব্যাংক কমন Fill (${state.step6.holder} + ${state.step6.branch})</button>
      </div>`;
      body.querySelector("#f6").onclick = () => runStepAutofill(6);
    } else if (s === 7) {
      body.innerHTML = `<div class="card">
        <button class="fill-btn" id="f7">যোগ্যতা কমন Fill (বিদেশ: না + সদস্য ${state.step7.hhSize} + ${state.step7.assets.length} সম্পদ ✓)</button>
        <div class="row">${["ঢালাই","মাটি"].map(fl => `<button class="chip ${state.step7.floor===fl?"on":""}" data-fl="${fl}">${fl}</button>`).join("")}</div>
        <div class="row">${["মোবাইল","পাখা","টিউবওয়েল","আলমারি","ফ্রিজ","খাট"].map(a => `<button class="chip ${state.step7.assets.includes(a)?"on":""}" data-a="${a}">${a}</button>`).join("")}</div>
      </div>`;
      body.querySelectorAll("[data-fl]").forEach(b => b.onclick = () => { state.step7.floor = b.dataset.fl; save(); renderBody(); });
      body.querySelectorAll("[data-a]").forEach(b => b.onclick = () => {
        const a = b.dataset.a;
        state.step7.assets = state.step7.assets.includes(a) ? state.step7.assets.filter(x => x !== a) : [...state.step7.assets, a];
        save(); renderBody();
      });
      body.querySelector("#f7").onclick = () => runStepAutofill(7);
    } else if (s === 8) {
      const idx = state.step8.activeMember;
      const m = state.step8.members[idx] || { raw:"", relation:"সদস্য", gender:"নারী", marital:"অবিবাহিত", literacy:"পড়া+লেখা", edu:"১ম-৪র্থ", job:"ছাত্র/ছাত্রী", income:"0" };
      body.innerHTML = `<div class="card">
        <button class="fill-btn" id="fAll8">সব সদস্যের কমন Fill (${state.step8.memberCount} জন)</button>
        <div class="row between"><span class="lbl">সদস্য বাছুন (মোট ${state.step8.memberCount} জন)</span><button class="chip" id="addM">+ সদস্য</button></div>
        <div class="row">${Array.from({length:state.step8.memberCount},(_,i)=>i+1).map(i=>`<button class="chip ${idx===i?"on":""}" data-mi="${i}">${i===1?"সদস্য 1 (নিজ)":"সদস্য "+i}</button>`).join("")}</div>
        <div class="row between"><span class="meta">সদস্য ${idx} — NID / জন্মনিবন্ধন</span><button class="chip" id="cpM">Prompt কপি</button></div>
        <textarea id="mRaw" rows="2" placeholder="AI আউটপুট বা Google Lens লেখা পেস্ট করুন">${m.raw || ""}</textarea>
        <button class="fill-btn" id="f8">সদস্য ${idx}-এ পেস্ট Fill</button>
        <div class="row">${["স্বামী","পুত্র","কন্যা","পিতা","মাতা"].map(r=>`<button class="chip ${m.relation===r?"on":""}" data-r="${r}">${r}</button>`).join("")}</div>
        <div class="row">${["গৃহিণী","ছাত্র/ছাত্রী","কৃষিকাজ","দিনমজুর","ব্যবসা"].map(j=>`<button class="chip ${m.job===j?"on":""}" data-j="${j}">${j}</button>`).join("")}</div>
      </div>`;
      body.querySelector("#addM").onclick = () => { state.step8.memberCount++; state.step8.activeMember = state.step8.memberCount; save(); renderBody(); };
      body.querySelectorAll("[data-mi]").forEach(b => b.onclick = () => { state.step8.activeMember = Number(b.dataset.mi); save(); renderBody(); });
      body.querySelector("#cpM").onclick = () => { copyToClipboard(makePrompt(`সদস্য ${idx}`)); root.getElementById("st").textContent = `সদস্য ${idx} Prompt কপি`; };
      body.querySelector("#mRaw").oninput = (e) => { state.step8.members[idx] = Object.assign({}, m, { raw: e.target.value }); save(); };
      body.querySelectorAll("[data-r]").forEach(b => b.onclick = () => { state.step8.members[idx] = Object.assign({}, m, { relation: b.dataset.r }); save(); renderBody(); });
      body.querySelectorAll("[data-j]").forEach(b => b.onclick = () => { state.step8.members[idx] = Object.assign({}, m, { job: b.dataset.j }); save(); renderBody(); });
      body.querySelector("#f8").onclick = () => runStepAutofill(8);
      body.querySelector("#fAll8").onclick = () => {
        const savedIdx = state.step8.activeMember;
        for (let i = 1; i <= state.step8.memberCount; i++) { state.step8.activeMember = i; runStepAutofill(8); }
        state.step8.activeMember = savedIdx;
        save();
        renderBody();
      };
    } else if (s === 9) {
      body.innerHTML = `<div class="card">
        <button class="fill-btn" id="b1">শিক্ষার্থী আছে — Random ২৫০০৳ (শিক্ষা 500৳)</button>
        <button class="chip" id="b0" style="padding:9px;text-align:center;">শিক্ষার্থী নেই — Random ২৫০০৳ (আয়বর্ধকসহ)</button>
        <div class="meta">সঞ্চয় ${state.step9.savings} · ঋণ ${state.step9.loan} · ${state.step9.note || "আবার চাপলেই নতুন Random ২৫০০৳"}</div>
      </div>`;
      body.querySelector("#b1").onclick = () => { buildBudget(true); runStepAutofill(9); renderBody(); };
      body.querySelector("#b0").onclick = () => { buildBudget(false); runStepAutofill(9); renderBody(); };
    } else {
      body.innerHTML = `<div class="card">
        <div class="lbl">Liquid Glass থিম</div>
        <div class="row">${["sage","sunset","slate"].map(k=>`<button class="chip ${state.theme===k?"on":""}" data-th="${k}">${k}</button>`).join("")}</div>
        <div class="lbl">পপ-আপ সাইজ (${state.scale}%)</div>
        <div class="row"><button class="chip" id="szM">- ছোট</button><button class="chip" id="szR">100%</button><button class="chip" id="szP">+ বড়</button></div>
        <input type="text" id="dPost" value="${state.area.postCode}" placeholder="পোস্ট কোড" />
        <input type="text" id="dArea" value="${state.area.village}" placeholder="গ্রাম/মহল্লা" />
        <input type="text" id="dBranch" value="${state.area.branch}" placeholder="ব্যাংক শাখা" />
        <button class="fill-btn" id="saveSet">সেভ করুন</button>
        <button class="chip" id="resetPos" style="text-align:center;">পজিশন রিসেট</button>
      </div>`;
      body.querySelectorAll("[data-th]").forEach(b => b.onclick = () => { state.theme = b.dataset.th; save(); paintTheme(); });
      body.querySelector("#szM").onclick = () => { state.scale = Math.max(75, state.scale - 10); save(); paintTheme(); };
      body.querySelector("#szR").onclick = () => { state.scale = 100; save(); paintTheme(); };
      body.querySelector("#szP").onclick = () => { state.scale = Math.min(130, state.scale + 10); save(); paintTheme(); };
      body.querySelector("#saveSet").onclick = () => {
        state.area.postCode = body.querySelector("#dPost").value.trim() || state.area.postCode;
        state.area.village = body.querySelector("#dArea").value.trim() || state.area.village;
        state.area.branch = body.querySelector("#dBranch").value.trim() || state.area.branch;
        state.step6.branch = state.area.branch;
        save(); root.getElementById("st").textContent = "সেটিংস সেভ হয়েছে";
      };
      body.querySelector("#resetPos").onclick = () => { state.pos = { x: null, y: null }; save(); paintTheme(); };
    }
  }

  let lastDetected = null;
  let syncTimer = null;

  function syncNow(force) {
    if (!state.autoSync && !force) return;
    const found = detectPageStep();
    if (found && found !== lastDetected && found !== state.step) {
      lastDetected = found;
      state.step = found;
      save();
      paintTheme();
    }
  }

  function scheduleSync() {
    if (!state.autoSync) return;
    clearTimeout(syncTimer);
    syncTimer = setTimeout(() => syncNow(false), 300);
  }

  document.body.appendChild(host);
  paintTheme();
  syncNow(true);

  setInterval(() => {
    state.elapsed += 1;
    const tm = root.getElementById("tm");
    if (tm) {
      tm.textContent = `${String(Math.floor(state.elapsed / 60)).padStart(2, "0")}:${String(state.elapsed % 60).padStart(2, "0")}`;
    }
  }, 1000);

  window.addEventListener("hashchange", scheduleSync);
  window.addEventListener("popstate", scheduleSync);
  const obs = new MutationObserver(scheduleSync);
  obs.observe(document.body, { childList: true, subtree: true, attributes: true, attributeFilter: ["aria-selected", "class"] });
})();
