(() => {
  'use strict';
  const DOCK_ID = 'hym-af-dock';
  const existing = document.getElementById(DOCK_ID);
  if (existing) { existing.style.display = 'flex'; return; }

  const CFG_KEY = 'hym_af_cfg_v4';
  const DEF = {
    theme: 'ISPMS Official', scale: 1, timer: 0,
    post: '2270', div: 'ময়মনসিংহ', dist: 'ময়মনসিংহ', upazila: 'গৌরীপুর',
    areaType: 'উপজেলা', subLoc: 'পৌরসভা', pourashava: 'GAURIPUR PAURASHAVA',
    mar: 'বিবাহিত', rel: 'ইসলাম', own: 'নিজস্ব', branch: 'গৌরীপুর শাখা',
    mfs: 'কোন হিসাব খোলা নাই', floor: 'মাটি',
    maleCount: '', femaleCount: '', membersText: '',
    nidText: '', personName: '', personFather: '', personMother: '', gender: 'নারী', activeStep: 1
  };
  let cfg = (() => { try { return { ...DEF, ...JSON.parse(localStorage.getItem(CFG_KEY) || '{}') }; } catch { return { ...DEF }; } })();
  const saveCfg = () => localStorage.setItem(CFG_KEY, JSON.stringify(cfg));

  const bn2en = s => String(s || '').replace(/[০-৯]/g, c => '0123456789'['০১২৩৪৫৬৭৮৯'.indexOf(c)]);
  const norm = s => bn2en(s).replace(/\s+/g, ' ').trim().toLowerCase();
  const fire = (e, t = ['input', 'change', 'blur']) => t.forEach(x => e.dispatchEvent(new Event(x, { bubbles: true })));
  
  const labelOf = e => {
    if (e.id) { const l = document.querySelector(`label[for="${CSS.escape(e.id)}"]`); if (l) return l.innerText; }
    const w = e.closest('.form-group,.mb-3,.field,.row,div');
    return w?.querySelector('label,.form-label')?.innerText || e.getAttribute('aria-label') || e.placeholder || e.name || '';
  };
  const findEl = (keys, sel = 'input,textarea,select') => {
    const ks = (Array.isArray(keys) ? keys : [keys]).map(norm);
    return [...document.querySelectorAll(sel)].find(e => e.offsetParent !== null && ks.some(k => norm(labelOf(e)).includes(k)));
  };
  const setVal = (e, v) => {
    if (!e || v === undefined || v === null || v === '') return false;
    const p = e.tagName === 'TEXTAREA' ? HTMLTextAreaElement.prototype : HTMLInputElement.prototype;
    const d = Object.getOwnPropertyDescriptor(p, 'value');
    d?.set ? d.set.call(e, String(v)) : e.value = String(v);
    fire(e); return true;
  };
  const selOpt = (e, t) => {
    if (!e || !t) return false;
    const trg = norm(t);
    if (e.tagName === 'SELECT') {
      const o = [...e.options].find(x => { const tx = norm(x.textContent); return tx === trg || tx.includes(trg); });
      if (o) { e.value = o.value; fire(e); return true; }
      return false;
    }
    e.click();
    setTimeout(() => {
      const m = [...document.querySelectorAll('[role="option"],li,.option,.dropdown-item')].find(x => x.offsetParent !== null && norm(x.textContent).includes(trg));
      if (m) m.click();
    }, 200);
    return true;
  };
  const pickRadio = (root, txt) => {
    const rs = [...root.querySelectorAll('input[type="radio"]')];
    const t = rs.find(r => norm(labelOf(r) || r.parentElement?.innerText || '').includes(norm(txt)));
    if (t && !t.checked) { t.click(); fire(t); return true; } return false;
  };
  const pickCheck = (root, txt) => {
    const cs = [...root.querySelectorAll('input[type="checkbox"]')];
    const t = cs.find(c => norm(labelOf(c) || c.parentElement?.innerText || '').includes(norm(txt)));
    if (t && !t.checked) { t.click(); fire(t); return true; } return false;
  };

  const parseNid = raw => {
    const txt = String(raw || '');
    const lines = txt.split(/\r?\n/).map(x => x.trim()).filter(Boolean);
    const out = {};
    for (const l of lines) {
      const cl = bn2en(l);
      const val = l.split(/[:：]/).slice(1).join(':').trim();
      if (/নাম\s*\(বাংলা\)|বাংলা\s*নাম|Name\s*\(Bangla\)/i.test(l) && val) out.bn = val;
      else if (/নাম\s*\(ইংরেজি\)|ইংরেজি\s*নাম|Name\s*\(English\)|Full\s*Name/i.test(l) && val) out.en = val;
      else if (/পিতা|Father/i.test(l) && val) { if (/ইংরেজি|English/i.test(l)) out.faEn = val; else out.faBn = val; }
      else if (/মাতা|Mother/i.test(l) && val) { if (/ইংরেজি|English/i.test(l)) out.moEn = val; else out.moBn = val; }
      else if (/জন্ম\s*তারিখ|Date\s*of\s*Birth|DOB/i.test(l) && val) {
        const m = cl.match(/\d{2}[\/\-]\d{2}[\/\-]\d{4}/); if (m) out.dob = m[0].replace(/-/g, '/');
      } else if (/লিঙ্গ|Gender|Sex/i.test(l) && val) {
        out.gender = /পুরুষ|male/i.test(val) ? 'পুরুষ' : (/নারী|female/i.test(val) ? 'নারী' : val);
      } else if (/মোবাইল|Mobile|Phone/i.test(l) && val) {
        const m = cl.match(/01\d{9}/); if (m) out.mob = m[0];
      }
    }
    const nid = bn2en(txt).match(/\b\d{10,17}\b/);
    if (nid) out.nid = nid[0];
    if (!out.bn) { const m = txt.match(/(?:নাম|Name)\s*[:：]\s*([^\n|]+)/i); if (m) out.bn = m[1].trim(); }
    return out;
  };
  const detectStep = () => {
    const T = document.body.innerText || '';
    if (/যাচাইকরণের ধরন/.test(T) && /জাতীয় পরিচিতি নম্বর/.test(T)) return 1;
    if (/পিতার নাম \(বাংলা\)/.test(T) && /বৈবাহিক অবস্থা/.test(T)) return 2;
    if (/ছবি ও সনাক্তকরণ/.test(T)) return 3;
    if (/যোগাযোগের তথ্য/.test(T) && /পোস্ট কোড/.test(T)) return 4;
    if (/ফ্যামিলি কার্ড অনুযায়ী বিস্তারিত/.test(T)) return 5;
    if (/ব্যাংক\/এমএফএস/.test(T)) return 6;
    if (/যোগ্যতার অন্যান্য/.test(T)) return 7;
    if (/সদস্য\s*[-–]\s*[১1]/.test(T)) return 8;
    if (/অর্থ ব্যবহার/.test(T)) return 9;
    return cfg.activeStep || 1;
  };

  const fillStep1 = () => {
    const p = parseNid(cfg.nidText);
    if (p.bn) setVal(findEl(['সম্পূর্ণ নাম (বাংলা)']), p.bn);
    if (p.en) setVal(findEl(['সম্পূর্ণ নাম (ইংরেজি)']), p.en);
    if (p.nid) setVal(findEl(['জাতীয় পরিচিতি নম্বর']), p.nid);
    if (p.dob) setVal(findEl(['জন্ম তারিখ'], 'input'), p.dob);
    selOpt(findEl(['লিঙ্গ'], 'select,input'), p.gender || cfg.gender || 'নারী');
    return p;
  };

  const fillStep2 = () => {
    const p = parseNid(cfg.nidText);
    if (p.faBn) setVal(findEl(['পিতার নাম (বাংলা)']), p.faBn);
    if (p.faEn) setVal(findEl(['পিতার নাম (ইংরেজি)']), p.faEn);
    if (p.moBn) setVal(findEl(['মাতার নাম (বাংলা)']), p.moBn);
    if (p.moEn) setVal(findEl(['মাতার নাম (ইংরেজি)']), p.moEn);
    selOpt(findEl(['বৈবাহিক অবস্থা'], 'select,input'), cfg.mar);
    selOpt(findEl(['ধর্ম'], 'select,input'), cfg.rel);
  };

  const fillStep4 = () => {
    selOpt(findEl(['বিভাগ'], 'select'), cfg.div);
    setTimeout(() => selOpt(findEl(['জেলা'], 'select'), cfg.dist), 250);
    setTimeout(() => selOpt(findEl(['এলাকার ধরন'], 'select'), cfg.areaType), 500);
    setTimeout(() => selOpt(findEl(['উপজেলা'], 'select'), cfg.upazila), 750);
    setTimeout(() => selOpt(findEl(['সাব লোকেশন'], 'select'), cfg.subLoc), 1000);
    setTimeout(() => selOpt(findEl(['পৌরসভা'], 'select'), cfg.pourashava), 1250);
    setVal(findEl(['পোস্ট কোড'], 'input'), cfg.post);
  };
  
  const fillStep5 = () => {
    selOpt(findEl(['পরিবারে হিজড়া সদস্য সংখ্যা'], 'select'), '0');
    selOpt(findEl(['সমাজসেবা অধিদপ্তর'], 'select,input'), 'না');
    selOpt(findEl(['মোবাইল ব্যাংকিং'], 'select,input'), cfg.mfs);
    selOpt(findEl(['বিদেশে বসবাসরত পরিবারের পুরুষ'], 'select'), '0');
    selOpt(findEl(['বিদেশে বসবাসরত পরিবারের মহিলা'], 'select'), '0');
    selOpt(findEl(['বিদেশে বসবাসরত পরিবারের হিজড়া'], 'select'), '0');
  };
  const fillStep6 = () => {
    selOpt(findEl(['অ্যাকাউন্টের মালিকানা'], 'select,input'), cfg.own);
    selOpt(findEl(['ব্যাংক শাখার নাম'], 'select,input'), cfg.branch);
  };

  const fillStep7 = () => {
    const map = [
      ['ক্ষুদ্র নৃগোষ্ঠী', 'না'], ['খানাটি বা বাসস্থানটি', 'পৌরসভা'],
      ['ভূমির মালিকানা', 'নিজস্ব'], ['পৃথক রান্নাঘর', 'না'], ['পৃথক খাবার ঘর', 'না'],
      ['ঘরের ছাদ', 'টিন/কাঠ'], ['ঘরের দেয়াল', 'টিন/কাঠ'], ['খাবার পানির উৎস', 'টিউবওয়েল'],
      ['রান্নার জ্বালানি', 'খড়/পাতা'], ['এলপিজি', '0'], ['পায়খানা', 'স্যানিটারি'],
      ['বিদ্যুতের উৎস', 'জাতীয় গ্রিড'], ['জমির পরিমাণ', '0.50 একর'],
      ['বিদেশ থেকে অর্থ', 'না'], ['শ্রম', 'অকৃষি'], ['ডিজেল', '0'], ['রুমের সংখ্যা', '1']
    ];
    map.forEach(([k, v]) => selOpt(findEl([k], 'select,input'), v));
    selOpt(findEl(['ফ্লোর'], 'select,input'), cfg.floor);
    ['মোবাইল ফোন', 'খাট', 'বৈদ্যুতিক পাখা', 'টিউবওয়েল'].forEach(k => pickCheck(document, k));
  };

  const fillStep8 = () => {
    const firstCard = [...document.querySelectorAll('div,section')].find(e => /সদস্য\s*[-–]\s*[১1]/.test(e.innerText || '') && e.querySelector('select'));
    if (firstCard) {
      selOpt(findEl(['পেশা', 'জীবিকা'], 'select') || firstCard.querySelector('select'), 'গৃহিণী');
      selOpt(findEl(['স্বাস্থ্য'], 'select') || firstCard.querySelectorAll('select')[1], 'কর্মক্ষম');
      setVal(findEl(['বার্ষিক আয়', 'আয়'], 'input'), '0');
      ['প্রতিবন্ধী', 'শিক্ষার্থী', 'সামাজিক নিরাপত্তা', 'সমাজসেবা'].forEach(k => pickRadio(firstCard, 'না'));
    }
    const rows = bn2en(cfg.membersText).split(/\r?\n/).map(x => x.trim()).filter(Boolean).map(l => ({
      age: +(l.match(/\b\d{1,2}\b/) || [])[0] || null,
      gender: /ছেলে|পুরুষ|male/i.test(l) ? 'পুরুষ' : (/মেয়ে|নারী|female/i.test(l) ? 'নারী' : null)
    }));
    const cards = [...document.querySelectorAll('div,section')].filter(e => /সদস্য\s*[-–]\s*\d+/.test(e.innerText || '') && e.querySelector('select'));
    cards.forEach((cd, i) => {
      if (i === 0) return;
      const r = rows[i - 1] || {};
      const ss = [...cd.querySelectorAll('select')];
      const G = k => ss.find(s => norm(labelOf(s)).includes(norm(k)));
      if (r.gender) selOpt(G('লিঙ্গ'), r.gender);
      selOpt(G('ধর্ম'), cfg.rel || 'ইসলাম');
      if (r.age !== null && r.age < 18) selOpt(G('বৈবাহিক'), 'অবিবাহিত'); else selOpt(G('বৈবাহিক'), cfg.mar);
      if (r.age !== null && r.age < 5) {
        selOpt(G('পড়তে লিখতে'), 'কোনোটিই পারি না');
        selOpt(G('শিক্ষাগত যোগ্যতা'), 'নিরক্ষর');
        selOpt(G('পেশা'), 'প্রযোজ্য নয়');
        selOpt(G('স্বাস্থ্য'), 'সম্পূর্ণ অক্ষম');
        setVal([...cd.querySelectorAll('input')].find(x => norm(labelOf(x)).includes('আয়')), '0');
      }
      ['প্রতিবন্ধী', 'শিক্ষার্থী', 'সামাজিক নিরাপত্তা', 'সমাজসেবা'].forEach(k => pickRadio(cd, 'না'));
    });
  };
  
  const fillStep9 = () => {
    const map = [
      ['খাদ্য ও পরিবারের', 1200], ['চিকিৎসা', 200], ['সন্তানের শিক্ষা', 100],
      ['বাসস্থান নির্মাণ', 200], ['পোশাক/বস্ত্র', 500], ['আয়বর্ধক কর্মসূচি', 100],
      ['সঞ্চয়', 100], ['ঋণ পরিশোধ', 100], ['অন্যান্য', 0]
    ];
    map.forEach(([k, v]) => setVal(findEl([k], 'input'), v));
  };
  const st = document.createElement('style');
  st.textContent = `
#${DOCK_ID}{position:fixed;right:16px;bottom:16px;width:400px;height:560px;max-width:95vw;min-width:300px;min-height:48px;resize:both;overflow:hidden;z-index:999999;border-radius:16px;display:flex;flex-direction:column;font:12.5px/1.45 "Noto Sans Bengali",system-ui,sans-serif;box-shadow:0 22px 50px rgba(2,6,23,.55);background:#f8fafc;color:#0f172a;border:1px solid #cbd5e1}
.hym-hd{display:flex;align-items:center;justify-content:space-between;padding:9px 12px;background:linear-gradient(135deg,#0b1e3f,#173a6b);color:#fff;cursor:move;user-select:none}
.hym-hd-l{display:flex;align-items:center;gap:7px;font-weight:700;font-size:12.5px}
.hym-hd-r{display:flex;align-items:center;gap:6px}
.hym-timer{background:rgba(16,185,129,.2);border:1px solid #10b981;color:#6ee7b7;padding:2px 9px;border-radius:999px;font-weight:700;font-size:11.5px}
.hym-ic{width:24px;height:24px;border-radius:50%;border:0;background:rgba(255,255,255,.12);color:#fff;cursor:pointer;font-size:12px;display:flex;align-items:center;justify-content:center}
.hym-tabs{display:grid;grid-template-columns:1fr 1fr;gap:8px;padding:9px 12px;background:#fff;border-bottom:1px solid #e2e8f0}
.hym-tab{padding:7px;border-radius:10px;border:1px solid #cbd5e1;background:#f1f5f9;font-weight:700;font-size:12px;cursor:pointer;color:#334155}
.hym-tab.on{background:#166534;color:#fff;border-color:#166534}
.hym-body{flex:1;overflow:auto;padding:12px;display:flex;flex-direction:column;gap:10px;background:#f8fafc}
.hym-card{background:#fff;border:1px solid #e2e8f0;border-radius:14px;padding:11px;display:flex;flex-direction:column;gap:8px}
.hym-btn{border:0;border-radius:999px;padding:10px 14px;font-weight:800;font-size:12.5px;cursor:pointer;color:#fff;background:linear-gradient(135deg,#1d4ed8,#2563eb);width:100%}
.hym-btn.green{background:linear-gradient(135deg,#15803d,#16a34a)}
.hym-btn.soft{background:#fff;color:#0f172a;border:1px solid #cbd5e1;border-radius:10px;font-weight:700;font-size:11.5px;padding:8px 10px}
.hym-btn.soft.on{background:#166534;color:#fff;border-color:#166534}
.hym-inp,.hym-ta{width:100%;padding:8px 10px;border-radius:10px;border:1px solid #cbd5e1;font:inherit;font-size:12px}
.hym-grid4{display:grid;grid-template-columns:1fr 1fr;gap:7px}
.hym-ft{display:flex;justify-content:space-between;padding:7px 12px;background:#fff;border-top:1px solid #e2e8f0;font-size:11px;color:#64748b;font-weight:600}
`;
  document.head.appendChild(st);

  const dock = document.createElement('div');
  dock.id = DOCK_ID;
  dock.innerHTML = `
<div class="hym-hd" id="hym-hd">
  <div class="hym-hd-l"><span>🛡</span><span id="hym-title">ধাপ ১ · যাচাইকরণ</span></div>
  <div class="hym-hd-r">
    <span class="hym-timer" id="hym-timer">⏱ 00:00</span>
    <button class="hym-ic" id="hym-refresh">⟳</button>
    <button class="hym-ic" id="hym-min">−</button>
  </div>
</div>
<div class="hym-tabs">
  <button class="hym-tab" id="tab-gen">সাধারণ</button>
  <button class="hym-tab on" id="tab-auto">অটো-ফিল</button>
</div>
<div class="hym-body" id="hym-body"></div>
<div class="hym-ft"><span id="hym-status">প্রস্তুত</span><span>Dev: HYM</span></div>`;
  document.body.appendChild(dock);

  const body = dock.querySelector('#hym-body');
  const title = dock.querySelector('#hym-title');
  const status = dock.querySelector('#hym-status');
  const timerEl = dock.querySelector('#hym-timer');
let activeTab = 'auto';
  let step = detectStep();
  const stepNames = { 1: 'যাচাইকরণ', 2: 'ব্যক্তিগত', 3: 'ছবি (ম্যানুয়াল)', 4: 'যোগাযোগ', 5: 'প্রোগ্রাম', 6: 'ব্যাংক/এমএফএস', 7: 'যোগ্যতার অন্যান্য', 8: 'সদস্য তালিকা', 9: 'অর্থ ব্যবহার' };

  let sec = 0, tInt = null;
  const startTimer = () => {
    if (tInt) clearInterval(tInt);
    tInt = setInterval(() => {
      sec++;
      timerEl.textContent = `⏱ ${String(Math.floor(sec / 60)).padStart(2, '0')}:${String(sec % 60).padStart(2, '0')}`;
    }, 1000);
  };
  startTimer();

  const updateTitle = () => {
    const bn = ['১', '২', '৩', '৪', '৫', '৬', '৭', '৮', '৯'][step - 1] || step;
    title.textContent = `ধাপ ${bn} · ${stepNames[step] || ''}`;
  };

  const renderAuto = () => {
    let html = '';
    if (step === 1) {
      html = `
      <div class="hym-card">
        <div style="display:flex;justify-content:space-between;align-items:center">
          <b>NID পেস্ট (AI / Google Lens)</b>
          <button class="hym-btn soft" id="hym-prompt" style="width:auto">Prompt কপি</button>
        </div>
        <textarea id="hym-nid-ta" class="hym-ta" rows="4" placeholder="NID বা জন্মনিবন্ধনের লেখা এখানে পেস্ট করুন...">${cfg.nidText || ''}</textarea>
        <div style="font-size:11px;color:#64748b">সেভড: ${cfg.personName || '—'}</div>
        <div style="display:flex;gap:6px">
          <button class="hym-btn" id="hym-fill-1" style="flex:1">ধাপ ১ Fill (সেভ + টাইমার)</button>
          <button class="hym-btn soft" id="hym-paste" style="width:70px">Paste</button>
          <button class="hym-btn soft" id="hym-clear" style="width:64px">Clear</button>
        </div>
      </div>`;
    } else if (step === 2) {
      const p = parseNid(cfg.nidText);
      html = `<div class="hym-card"><div style="font-size:11px;color:#64748b">ধাপ ১: ${p.bn || '—'} | পিতা: ${p.faBn || '—'} | মাতা: ${p.moBn || '—'}</div><button class="hym-btn" id="hym-fill-2">ধাপ ২ Fill (পিতা-মাতা + ${cfg.mar} + ${cfg.rel})</button></div>`;
    } else if (step === 3) {
      html = `<div class="hym-card" style="text-align:center;color:#475569">ছবি ও সনাক্তকরণ — ম্যানুয়াল ধাপ (কোনো অটো-অ্যাকশন নেই)</div>`;
    } else if (step === 4) {
      html = `<div class="hym-card"><button class="hym-btn" id="hym-fill-4">যোগাযোগ Fill (বিভাগ-জেলা-উপজেলা + পোস্ট ${cfg.post})</button></div>`;
    } else if (step === 5) {
      html = `<div class="hym-card"><button class="hym-btn" id="hym-fill-5">প্রোগ্রাম কমন Fill (অটো ৬টি ঘর)</button><div style="font-size:11px;color:#64748b">পুরুষ ও নারী সদস্য সংখ্যা আপনি নিজে সিলেক্ট করবেন।</div></div>`;
    } else if (step === 6) {
      html = `<div class="hym-card"><button class="hym-btn" id="hym-fill-6">ব্যাংক Fill (${cfg.own} + ${cfg.branch})</button></div>`;
    } else if (step === 7) {
      html = `<div class="hym-card"><button class="hym-btn" id="hym-fill-7">যোগ্যতার অন্যান্য Fill (সব ড্রপডাউন + চেকবক্স)</button></div>`;
    } else if (step === 8) {
      html = `<div class="hym-card"><label style="font-size:11px;font-weight:700">অতিরিক্ত সদস্য (প্রতি লাইনে: মেয়ে ১৬, ছেলে ৪)</label><textarea id="hym-mem-ta" class="hym-ta" rows="2">${cfg.membersText || ''}</textarea><button class="hym-btn" id="hym-fill-8">সদস্য তালিকা Fill (১নং + পরবর্তী)</button></div>`;
    } else if (step === 9) {
      html = `<div class="hym-card"><button class="hym-btn green" id="hym-fill-9">অর্থ ব্যবহার Fill (মোট ২৫০০৳)</button></div>`;
    }
    return html;
  };

  const renderGen = () => {
    return `
    <div class="hym-card">
      <b>ডিফল্ট সেটিংস</b>
      <label style="font-size:11px">পোস্ট কোড<input class="hym-inp" data-cfg="post" value="${cfg.post}"></label>
      <label style="font-size:11px">বিভাগ<input class="hym-inp" data-cfg="div" value="${cfg.div}"></label>
      <label style="font-size:11px">জেলা<input class="hym-inp" data-cfg="dist" value="${cfg.dist}"></label>
      <label style="font-size:11px">উপজেলা<input class="hym-inp" data-cfg="upazila" value="${cfg.upazila}"></label>
      <label style="font-size:11px">পৌরসভা<input class="hym-inp" data-cfg="pourashava" value="${cfg.pourashava}"></label>
      <label style="font-size:11px">ব্যাংক শাখা<input class="hym-inp" data-cfg="branch" value="${cfg.branch}"></label>
      <label style="font-size:11px">ডিফল্ট ধর্ম<input class="hym-inp" data-cfg="rel" value="${cfg.rel}"></label>
      <div class="hym-grid4">
        <button class="hym-btn soft ${cfg.floor === 'মাটি' ? 'on' : ''}" data-floor="মাটি">ফ্লোর: মাটি</button>
        <button class="hym-btn soft ${cfg.floor === 'ঢালাই' ? 'on' : ''}" data-floor="ঢালাই">ফ্লোর: ঢালাই</button>
      </div>
      <button class="hym-btn green" id="hym-save">সেট করুন</button>
    </div>`;
  };

  const bind = () => {
    const ta = body.querySelector('#hym-nid-ta');
    if (ta) ta.oninput = () => { cfg.nidText = ta.value; saveCfg(); };
    const b1 = body.querySelector('#hym-fill-1');
    if (b1) b1.onclick = () => { if (ta) cfg.nidText = ta.value; const p = parseNid(cfg.nidText); cfg.personName = p.bn || ''; cfg.personFather = p.faBn || ''; cfg.personMother = p.moBn || ''; saveCfg(); fillStep1(); status.textContent = 'ধাপ ১ সম্পন্ন'; };
    const paste = body.querySelector('#hym-paste');
    if (paste) paste.onclick = async () => { try { const t = await navigator.clipboard.readText(); ta.value = t; cfg.nidText = t; saveCfg(); } catch { status.textContent = 'ক্লিপবোর্ড পড়া যায়নি'; } };
    const clr = body.querySelector('#hym-clear');
    if (clr) clr.onclick = () => { ta.value = ''; cfg.nidText = ''; saveCfg(); };
    const prm = body.querySelector('#hym-prompt');
    if (prm) prm.onclick = () => { const txt = 'এই NID/জন্মনিবন্ধন কার্ড থেকে নিচের ফরম্যাটে তথ্য দিন:\nনাম (বাংলা): ...\nনাম (ইংরেজি): ...\nপিতা (বাংলা): ...\nপিতা (ইংরেজি): ...\nমাতা (বাংলা): ...\nমাতা (ইংরেজি): ...\nNID: ...\nজন্ম তারিখ: DD/MM/YYYY\nলিঙ্গ: নারী/পুরুষ'; navigator.clipboard.writeText(txt); status.textContent = 'Prompt কপি হয়েছে'; };
    const b2 = body.querySelector('#hym-fill-2'); if (b2) b2.onclick = () => { fillStep2(); status.textContent = 'ধাপ ২ সম্পন্ন'; };
    const b4 = body.querySelector('#hym-fill-4'); if (b4) b4.onclick = () => { fillStep4(); status.textContent = 'ধাপ ৪ সম্পন্ন'; };
    const b5 = body.querySelector('#hym-fill-5'); if (b5) b5.onclick = () => { fillStep5(); status.textContent = 'ধাপ ৫ সম্পন্ন'; };
    const b6 = body.querySelector('#hym-fill-6'); if (b6) b6.onclick = () => { fillStep6(); status.textContent = 'ধাপ ৬ সম্পন্ন'; };
    const b7 = body.querySelector('#hym-fill-7'); if (b7) b7.onclick = () => { fillStep7(); status.textContent = 'ধাপ ৭ সম্পন্ন'; };
    const mta = body.querySelector('#hym-mem-ta'); if (mta) mta.oninput = () => { cfg.membersText = mta.value; saveCfg(); };
    const b8 = body.querySelector('#hym-fill-8'); if (b8) b8.onclick = () => { if (mta) cfg.membersText = mta.value; saveCfg(); fillStep8(); status.textContent = 'ধাপ ৮ সম্পন্ন'; };
    const b9 = body.querySelector('#hym-fill-9'); if (b9) b9.onclick = () => { fillStep9(); status.textContent = 'ধাপ ৯ সম্পন্ন'; };
    body.querySelectorAll('[data-cfg]').forEach(inp => inp.oninput = () => { cfg[inp.dataset.cfg] = inp.value; saveCfg(); });
    body.querySelectorAll('[data-floor]').forEach(btn => btn.onclick = () => { cfg.floor = btn.dataset.floor; saveCfg(); render(); });
    const sv = body.querySelector('#hym-save'); if (sv) sv.onclick = () => { saveCfg(); status.textContent = 'সেটিংস সংরক্ষিত'; };
  };

  const render = () => {
    step = detectStep(); cfg.activeStep = step; saveCfg(); updateTitle();
    dock.querySelector('#tab-gen').classList.toggle('on', activeTab === 'gen');
    dock.querySelector('#tab-auto').classList.toggle('on', activeTab === 'auto');
    body.innerHTML = activeTab === 'auto' ? renderAuto() : renderGen();
    bind();
  };

  dock.querySelector('#tab-gen').onclick = () => { activeTab = 'gen'; render(); };
  dock.querySelector('#tab-auto').onclick = () => { activeTab = 'auto'; render(); };
  dock.querySelector('#hym-refresh').onclick = () => { sec = 0; render(); };

  let min = false;
  dock.querySelector('#hym-min').onclick = () => {
    min = !min;
    body.style.display = min ? 'none' : 'flex';
    dock.querySelector('.hym-tabs').style.display = min ? 'none' : 'grid';
    dock.querySelector('.hym-ft').style.display = min ? 'none' : 'flex';
    dock.style.height = min ? '46px' : '560px';
  };

  let drag = 0, dx = 0, dy = 0;
  const hd = dock.querySelector('#hym-hd');
  hd.onmousedown = e => { drag = 1; dx = e.clientX - dock.offsetLeft; dy = e.clientY - dock.offsetTop; };
  document.onmousemove = e => { if (!drag) return; dock.style.left = Math.max(0, e.clientX - dx) + 'px'; dock.style.top = Math.max(0, e.clientY - dy) + 'px'; dock.style.right = 'auto'; dock.style.bottom = 'auto'; };
  document.onmouseup = () => drag = 0;

  render();
})();
