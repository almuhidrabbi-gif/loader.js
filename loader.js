(() => {
  'use strict';
  const DOCK_ID = 'hym-af-dock';
  const old = document.getElementById(DOCK_ID);
  if (old) { old.style.display = 'flex'; return; }

  const CFG_KEY = 'hym_af_cfg_v5';
  const DEF = {
    post: '2270', div: 'ময়মনসিংহ', dist: 'ময়মনসিংহ', upazila: 'গৌরীপুর',
    areaType: 'উপজেলা', subLoc: 'পৌরসভা', pourashava: 'GAURIPUR PAURASHAVA',
    mar: 'বিবাহিত', rel: 'ইসলাম', own: 'নিজস্ব', branch: 'গৌরীপুর শাখা',
    mfs: 'কোন হিসাব খোলা নাই', floor: 'মাটি',
    membersText: '', nidText: '', activeStep: 1
  };
  let cfg = (() => { try { return { ...DEF, ...JSON.parse(localStorage.getItem(CFG_KEY) || '{}') }; } catch { return { ...DEF }; } })();
  const saveCfg = () => localStorage.setItem(CFG_KEY, JSON.stringify(cfg));

  const bn2en = s => String(s || '').replace(/[০-৯]/g, c => '0123456789'['০১২৩৪৫৬৭৮৯'.indexOf(c)]);
  const cleanText = s => bn2en(s).replace(/[\*:：]/g, ' ').replace(/\s+/g, ' ').trim().toLowerCase();
  const fire = (e) => {
    try { e.focus(); } catch {}
    ['input', 'change', 'blur'].forEach(t => {
      try { e.dispatchEvent(new Event(t, { bubbles: true, composed: true })); } catch {}
    });
  };

  const getLabelText = e => {
    let arr = [];
    if (e.id) {
      try { const l = document.querySelector(`label[for="${CSS.escape(e.id)}"]`); if (l) arr.push(l.innerText); } catch {}
    }
    if (e.getAttribute('aria-label')) arr.push(e.getAttribute('aria-label'));
    if (e.placeholder) arr.push(e.placeholder);
    let cur = e, depth = 0;
    while (cur && depth < 6) {
      const par = cur.parentElement;
      if (!par) break;
      let sib = cur.previousElementSibling, cnt = 0;
      while (sib && cnt < 3) {
        if (/^(LABEL|SPAN|P|DIV|LEGEND|DT|TH)$/.test(sib.tagName)) {
          const txt = sib.innerText || '';
          if (txt.trim().length > 0 && txt.trim().length < 120 && !sib.querySelector('input,select,textarea')) arr.push(txt);
        }
        sib = sib.previousElementSibling; cnt++;
      }
      const directLab = par.querySelector(':scope > label, :scope > .form-label, :scope > legend');
      if (directLab) arr.push(directLab.innerText);
      cur = par; depth++;
    }
    return arr.map(cleanText).filter(Boolean);
  };

  const findEl = (keys, sel = 'input,textarea,select,[role="combobox"]') => {
    const ks = (Array.isArray(keys) ? keys : [keys]).map(cleanText);
    const all = [...document.querySelectorAll(sel)].filter(e => e.getClientRects().length > 0);
    // 1) Direct label match
    let found = all.find(e => {
      const ls = getLabelText(e);
      return ks.some(k => ls.some(l => l.includes(k) || k.includes(l)));
    });
    if (found) return found;
    // 2) Reverse label-first search
    const cands = [...document.querySelectorAll('label,.form-label,span,p,div,legend,dt,th')].filter(e => {
      if (e.getClientRects().length === 0) return false;
      if (e.querySelector('input,select,textarea')) return false;
      const t = cleanText(e.innerText || '');
      return t && t.length < 120 && ks.some(k => t.includes(k) || k.includes(t));
    });
    for (const c of cands) {
      let cont = c.closest('.form-group,.mb-3,.field,div') || c.parentElement;
      if (cont) {
        const ctrl = cont.querySelector(sel);
        if (ctrl) return ctrl;
        let ns = c.nextElementSibling;
        if (ns) {
          const c2 = ns.matches(sel) ? ns : ns.querySelector(sel);
          if (c2) return c2;
        }
        let p2 = c.parentElement?.nextElementSibling;
        if (p2) {
          const c3 = p2.matches(sel) ? p2 : p2.querySelector(sel);
          if (c3) return c3;
        }
      }
    }
    return null;
  };

  const setVal = (e, v) => {
    if (!e || v === undefined || v === null || v === '') return false;
    try {
      let val = String(v);
      if (e.type === 'date') {
        const m = val.match(/(\d{1,2})[\/\-](\d{1,2})[\/\-](\d{4})/);
        if (m) val = `${m[3]}-${m[2].padStart(2,'0')}-${m[1].padStart(2,'0')}`;
      }
      e.focus();
      const proto = e.tagName === 'TEXTAREA' ? HTMLTextAreaElement.prototype :
                    e.tagName === 'SELECT' ? HTMLSelectElement.prototype : HTMLInputElement.prototype;
      const desc = Object.getOwnPropertyDescriptor(proto, 'value');
      if (desc && desc.set) desc.set.call(e, val); else e.value = val;
      if (e._valueTracker) { try { e._valueTracker.setValue(''); } catch {} }
      ['input', 'change', 'blur'].forEach(t => {
        try { e.dispatchEvent(new Event(t, { bubbles: true, composed: true })); } catch {}
      });
      return true;
    } catch { return false; }
  };

  const parseNid = raw => {
    const txt = String(raw || '');
    const cl = bn2en(txt);
    const out = {};
    const nidM = cl.match(/\b\d{10,17}\b/);
    if (nidM) out.nid = nidM[0];
    const dobM = cl.match(/\b(\d{1,2})[\/\-\.](\d{1,2})[\/\-\.](\d{2,4})\b/);
    if (dobM) out.dob = `${dobM[1].padStart(2,'0')}/${dobM[2].padStart(2,'0')}/${dobM[3].length===2 ? '20'+dobM[3] : dobM[3]}`;
    const genderM = txt.match(/নারী|মহিলা|female|পুরুষ|male/i);
    if (genderM) out.gender = /নারী|মহিলা|female/i.test(genderM[0]) ? 'নারী' : 'পুরুষ';
    const lines = txt.split(/\r?\n/).map(x=>x.trim()).filter(Boolean);
    for (const l of lines) {
      const val = l.split(/[:：]/).slice(1).join(':').trim();
      if (/পিতা|father/i.test(l) && val) { if (/ইংরেজি|english/i.test(l)) out.faEn = val; else out.faBn = val; }
      else if (/মাতা|mother/i.test(l) && val) { if (/ইংরেজি|english/i.test(l)) out.moEn = val; else out.moBn = val; }
      else if (/নাম|name/i.test(l) && val && !/পিতা|মাতা|father|mother/i.test(l)) {
        if (/ইংরেজি|english/i.test(l)) out.en = val; else out.bn = val;
      }
    }
    if (!out.bn) {
      const bnLine = lines.find(l => /[\u0980-\u09FF]{3,}/.test(l) && !/পিতা|মাতা|নাম|ঠিকানা/i.test(l));
      if (bnLine) out.bn = bnLine.replace(/^(নাম|name)[:：\s]*/i, '').trim();
    }
    if (!out.en) {
      const enLine = lines.find(l => /^[A-Za-z\s.]{4,}$/.test(l));
      if (enLine) out.en = enLine.trim();
    }
    if (!out.faBn) {
      const l = lines.find(x => /পিতা|father/i.test(x));
      if (l) out.faBn = l.split(/[:：]/).slice(1).join(':').trim() || l.replace(/পিতা|father/i,'').trim();
    }
    if (!out.moBn) {
      const l = lines.find(x => /মাতা|mother/i.test(x));
      if (l) out.moBn = l.split(/[:：]/).slice(1).join(':').trim() || l.replace(/মাতা|mother/i,'').trim();
    }
    return out;
  };
  const selOpt = (e, t) => {
    if (!e || !t) return false;
    const trg = cleanText(t);
    if (e.tagName === 'SELECT') {
      const o = [...e.options].find(x => cleanText(x.textContent).includes(trg));
      if (o) { e.value = o.value; fire(e); return true; }
      return false;
    }
    // Custom dropdown / React-Select / combobox
    try {
      const clickTarget = e.closest('[class*="control"],[class*="select"],[role="combobox"],.form-control') || e;
      ['mousedown','mouseup','click'].forEach(ev => clickTarget.dispatchEvent(new MouseEvent(ev, { bubbles: true, cancelable: true })));
      e.focus(); e.click();
    } catch {}
    setTimeout(() => {
      const opts = [...document.querySelectorAll('[role="option"],[class*="option"],[class*="menu"] li,.dropdown-item,li')].filter(x => x.getClientRects().length > 0);
      const m = opts.find(x => cleanText(x.textContent).includes(trg) || trg.includes(cleanText(x.textContent)));
      if (m) {
        ['mouseover','mousedown','mouseup','click'].forEach(ev => m.dispatchEvent(new MouseEvent(ev, { bubbles: true, cancelable: true })));
      }
    }, 350);
    return true;
  };

  const pickChoice = (root, txt, type='radio') => {
    const trg = cleanText(txt);
    const inputs = [...root.querySelectorAll(`input[type="${type}"]`)];
    let t = inputs.find(r => {
      const l = cleanText((r.closest('label')?.innerText) || r.parentElement?.innerText || getLabelText(r).join(' '));
      return l.includes(trg);
    });
    if (!t) {
      const lab = [...root.querySelectorAll('label,span,div')].find(x => cleanText(x.innerText) === trg || cleanText(x.innerText).includes(trg));
      if (lab) {
        const inp = lab.querySelector(`input[type="${type}"]`) || (lab.previousElementSibling?.matches?.(`input[type="${type}"]`) ? lab.previousElementSibling : null) || (lab.nextElementSibling?.matches?.(`input[type="${type}"]`) ? lab.nextElementSibling : null);
        if (inp) t = inp; else { lab.click(); return true; }
      }
    }
    if (t) {
      if (!t.checked) { t.click(); fire(t); }
      return true;
    }
    return false;
  };

  const detectStep = () => {
    const T = document.body.innerText || '';
    if (/যাচাইকরণ/.test(T) && (/এনআইডি|জাতীয় পরিচিতি/.test(T))) return 1;
    if (/পিতার নাম/.test(T) && /বৈবাহিক অবস্থা/.test(T)) return 2;
    if (/ছবি/.test(T) && /সনাক্তকরণ/.test(T)) return 3;
    if (/যোগাযোগের তথ্য/.test(T) && /পোস্ট কোড/.test(T)) return 4;
    if (/পরিবারে পুরুষ সদস্য|হিজড়া সদস্য/.test(T)) return 5;
    if (/ব্যাংক/.test(T) && /শাখা/.test(T)) return 6;
    if (/নৃগোষ্ঠী|রান্নাঘর|পায়খানা/.test(T)) return 7;
    if (/সদস্য\s*[-–]?\s*[১1]|জীবিকা/.test(T) && /পেশা|স্বাস্থ্য/.test(T)) return 8;
    if (/অর্থ ব্যবহার|খাদ্য ও পরিবার/.test(T)) return 9;
    return cfg.activeStep || 1;
  };

  const fillStep1 = () => {
    const p = parseNid(cfg.nidText);
    if (p.bn) setVal(findEl(['সম্পূর্ণ নাম (বাংলা)','বাংলা নাম']), p.bn);
    if (p.en) setVal(findEl(['সম্পূর্ণ নাম (ইংরেজি)','ইংরেজি নাম']), p.en);
    if (p.nid) setVal(findEl(['জাতীয় পরিচিতি নম্বর','এনআইডি','NID']), p.nid);
    if (p.dob) setVal(findEl(['জন্ম তারিখ','Date of Birth']), p.dob);
    selOpt(findEl(['লিঙ্গ','Gender']), p.gender || 'নারী');
    return p;
  };

  const fillStep2 = () => {
    const p = parseNid(cfg.nidText);
    if (p.faBn) setVal(findEl(['পিতার নাম (বাংলা)']), p.faBn);
    if (p.faEn) setVal(findEl(['পিতার নাম (ইংরেজি)']), p.faEn);
    if (p.moBn) setVal(findEl(['মাতার নাম (বাংলা)']), p.moBn);
    if (p.moEn) setVal(findEl(['মাতার নাম (ইংরেজি)']), p.moEn);
    selOpt(findEl(['বৈবাহিক অবস্থা']), cfg.mar);
    selOpt(findEl(['ধর্ম']), cfg.rel);
  };

  const fillStep4 = () => {
    selOpt(findEl(['বিভাগ']), cfg.div);
    setTimeout(() => selOpt(findEl(['জেলা']), cfg.dist), 350);
    setTimeout(() => selOpt(findEl(['এলাকার ধরন']), cfg.areaType), 700);
    setTimeout(() => selOpt(findEl(['উপজেলা']), cfg.upazila), 1050);
    setTimeout(() => selOpt(findEl(['সাব লোকেশন']), cfg.subLoc), 1400);
    setTimeout(() => selOpt(findEl(['পৌরসভা']), cfg.pourashava), 1750);
    setVal(findEl(['পোস্ট কোড']), cfg.post);
  };
  const fillStep5 = () => {
    selOpt(findEl(['হিজড়া সদস্য']), '0');
    selOpt(findEl(['সমাজসেবা অধিদপ্তর','প্রশিক্ষণ বা আর্থিক সুবিধা']), 'না');
    selOpt(findEl(['মোবাইল ব্যাংকিং']), cfg.mfs);
    selOpt(findEl(['বিদেশে বসবাসরত পরিবারের পুরুষ']), '0');
    selOpt(findEl(['বিদেশে বসবাসরত পরিবারের মহিলা','মহিলা সদস্য']), '0');
    selOpt(findEl(['বিদেশে বসবাসরত পরিবারের হিজড়া']), '0');
  };

  const fillStep6 = () => {
    selOpt(findEl(['অ্যাকাউন্টের মালিকানা','মালিকানা']), cfg.own);
    selOpt(findEl(['ব্যাংক শাখার নাম','শাখার নাম','শাখা']), cfg.branch);
  };

  const fillStep7 = () => {
    const map = [
      ['ক্ষুদ্র নৃগোষ্ঠী','না'], ['খানাটি বা বাসস্থানটি','পৌরসভা'],
      ['ভূমির মালিকানা','নিজস্ব'], ['পৃথক রান্নাঘর','না'], ['পৃথক খাবার ঘর','না'],
      ['ছাদ','টিন/কাঠ'], ['দেয়াল','টিন/কাঠ'], ['পানির উৎস','টিউবওয়েল'],
      ['জ্বালানি','খড়/পাতা'], ['এলপিজি','0'], ['পায়খানা','স্যানিটারি'],
      ['বিদ্যুৎ','জাতীয় গ্রিড'], ['জমির পরিমাণ','0.50 একর'],
      ['বিদেশ থেকে অর্থ','না'], ['শ্রম','অকৃষি'], ['ডিজেল','0'], ['রুমের সংখ্যা','1']
    ];
    map.forEach(([k,v]) => selOpt(findEl([k]), v));
    selOpt(findEl(['ফ্লোর','মেঝে']), cfg.floor);
    ['মোবাইল ফোন','খাট','বৈদ্যুতিক পাখা','টিউবওয়েল'].forEach(k => pickChoice(document, k, 'checkbox'));
  };

  const fillStep8 = () => {
    const cards = [...document.querySelectorAll('div,section')].filter(e => /সদস্য\s*[-–]?\s*[১২৩1-9]/.test(e.innerText || '') && e.querySelector('input,select'));
    const firstCard = cards[0] || document;
    selOpt(findEl(['জীবিকা','পেশা']) || firstCard.querySelector('select'), 'গৃহিণী');
    selOpt(findEl(['স্বাস্থ্য']), 'কর্মক্ষম');
    setVal(findEl(['বার্ষিক আয়','আয়']), '0');
    ['প্রতিবন্ধী','শিক্ষার্থী','সামাজিক নিরাপত্তা','সমাজসেবা'].forEach(k => pickChoice(firstCard, 'না', 'radio'));

    const rows = bn2en(cfg.membersText).split(/\r?\n/).map(x=>x.trim()).filter(Boolean).map(l => ({
      age: +(l.match(/\b\d{1,2}\b/)||[])[0] || null,
      gender: /ছেলে|পুরুষ|male/i.test(l) ? 'পুরুষ' : (/মেয়ে|নারী|female/i.test(l) ? 'নারী' : null)
    }));
    cards.slice(1).forEach((cd, idx) => {
      const r = rows[idx] || {};
      if (r.gender) selOpt(findEl(['লিঙ্গ']) || cd.querySelector('select'), r.gender);
      selOpt(findEl(['ধর্ম']), cfg.rel);
      if (r.age !== null && r.age < 18) selOpt(findEl(['বৈবাহিক']), 'অবিবাহিত'); else selOpt(findEl(['বৈবাহিক']), cfg.mar);
      if (r.age !== null && r.age < 5) {
        selOpt(findEl(['পড়তে লিখতে']), 'কোনোটিই পারি না');
        selOpt(findEl(['শিক্ষাগত যোগ্যতা']), 'নিরক্ষর');
        selOpt(findEl(['পেশা']), 'প্রযোজ্য নয়');
        selOpt(findEl(['স্বাস্থ্য']), 'সম্পূর্ণ অক্ষম');
        setVal(findEl(['আয়']), '0');
      }
      ['প্রতিবন্ধী','শিক্ষার্থী','সামাজিক নিরাপত্তা','সমাজসেবা'].forEach(k => pickChoice(cd, 'না', 'radio'));
    });
  };

  const fillStep9 = () => {
    const map = [['খাদ্য',1200],['চিকিৎসা',200],['শিক্ষা',100],['বাসস্থান',200],['পোশাক',500],['আয়বর্ধক',100],['সঞ্চয়',100],['ঋণ',100],['অন্যান্য',0]];
    map.forEach(([k,v]) => setVal(findEl([k]), v));
  };
  const st = document.createElement('style');
  st.textContent = `
#${DOCK_ID}{position:fixed;right:16px;bottom:16px;width:400px;height:560px;max-width:95vw;min-width:300px;resize:both;overflow:hidden;z-index:999999;border-radius:16px;display:flex;flex-direction:column;font:12.5px/1.45 "Noto Sans Bengali",system-ui,sans-serif;box-shadow:0 22px 50px rgba(2,6,23,.55);background:#f8fafc;color:#0f172a;border:1px solid #cbd5e1}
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
.hym-inp,.hym-ta{width:100%;padding:8px 10px;border-radius:10px;border:1px solid #cbd5e1;font:inherit;font-size:12px;box-sizing:border-box}
.hym-grid4{display:grid;grid-template-columns:1fr 1fr;gap:7px}
.hym-grid9{display:grid;grid-template-columns:repeat(9,1fr);gap:3px}
.hym-stepbtn{border:1px solid #cbd5e1;background:#fff;border-radius:6px;padding:4px 0;font-size:11px;font-weight:800;cursor:pointer}
.hym-stepbtn.on{background:#1d4ed8;color:#fff;border-color:#1d4ed8}
.hym-ft{display:flex;justify-content:space-between;padding:7px 12px;background:#fff;border-top:1px solid #e2e8f0;font-size:11px;color:#64748b;font-weight:600}
`;
  document.head.appendChild(st);

  const dock = document.createElement('div');
  dock.id = DOCK_ID;
  dock.innerHTML = `
<div class="hym-hd" id="hym-hd">
  <div class="hym-hd-l"><span>🛡</span><span id="hym-title">ধাপ ১</span></div>
  <div class="hym-hd-r">
    <span class="hym-timer" id="hym-timer">⏱ 00:00</span>
    <button class="hym-ic" id="hym-refresh" title="Refresh">⟳</button>
    <button class="hym-ic" id="hym-min" title="Minimize">−</button>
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
  let manualStep = 0;
  let step = detectStep();
  const stepNames = {1:'যাচাইকরণ',2:'ব্যক্তিগত',3:'ছবি (ম্যানুয়াল)',4:'যোগাযোগ',5:'প্রোগ্রাম',6:'ব্যাংক/এমএফএস',7:'যোগ্যতার অন্যান্য',8:'সদস্য তালিকা',9:'অর্থ ব্যবহার'};

  let sec = 0;
  setInterval(() => {
    sec++;
    timerEl.textContent = `⏱ ${String(Math.floor(sec/60)).padStart(2,'0')}:${String(sec%60).padStart(2,'0')}`;
  }, 1000);

  const updateTitle = () => {
    const bn = ['১','২','৩','৪','৫','৬','৭','৮','৯'][step-1] || step;
    title.textContent = `ধাপ ${bn} · ${stepNames[step] || ''}`;
  };

  const stepBar = () => {
    let h = '<div class="hym-grid9">';
    for (let i=1;i<=9;i++) h += `<button class="hym-stepbtn ${step===i?'on':''}" data-step="${i}">${['১','২','৩','৪','৫','৬','৭','৮','৯'][i-1]}</button>`;
    h += '</div>';
    return h;
  };

  const renderAuto = () => {
    let inner = '';
    if (step===1) inner = `
      <div class="hym-card">
        <div style="display:flex;justify-content:space-between;align-items:center">
          <b>NID পেস্ট (AI / Google Lens)</b>
          <button class="hym-btn soft" id="hym-prompt" style="width:auto">Prompt কপি</button>
        </div>
        <textarea id="hym-nid-ta" class="hym-ta" rows="4" placeholder="NID বা জন্মনিবন্ধনের লেখা এখানে পেস্ট করুন...">${cfg.nidText||''}</textarea>
        <div style="display:flex;gap:6px">
          <button class="hym-btn" id="hym-fill-1" style="flex:1">ধাপ ১ Fill</button>
          <button class="hym-btn soft" id="hym-paste" style="width:70px">Paste</button>
          <button class="hym-btn soft" id="hym-clear" style="width:64px">Clear</button>
        </div>
        <button class="hym-btn soft" id="hym-debug" style="background:#fef3c7;border-color:#f59e0b">🔍 Test/Debug বর্তমান পেজ</button>
      </div>`;
    else if (step===2) inner = `<div class="hym-card"><button class="hym-btn" id="hym-fill-2">ধাপ ২ Fill (পিতা-মাতা + বিবাহিত + ইসলাম)</button><button class="hym-btn soft" id="hym-debug">🔍 Test/Debug</button></div>`;
    else if (step===3) inner = `<div class="hym-card" style="text-align:center;color:#475569">ছবি ও সনাক্তকরণ — ম্যানুয়াল ধাপ (কোনো অটো-অ্যাকশন নেই)</div>`;
    else if (step===4) inner = `<div class="hym-card"><button class="hym-btn" id="hym-fill-4">ধাপ ৪ Fill (বিভাগ/জেলা/উপজেলা + ${cfg.post})</button><div style="font-size:11px;color:#64748b">ওয়ার্ড ও ঠিকানা আপনি নিজে করবেন।</div></div>`;
    else if (step===5) inner = `<div class="hym-card"><button class="hym-btn" id="hym-fill-5">ধাপ ৫ Fill (হিজড়া 0, সুবিধা না, MFS খালি, বিদেশে 0)</button></div>`;
    else if (step===6) inner = `<div class="hym-card"><button class="hym-btn" id="hym-fill-6">ধাপ ৬ Fill (${cfg.own} + ${cfg.branch})</button></div>`;
    else if (step===7) inner = `<div class="hym-card"><button class="hym-btn" id="hym-fill-7">ধাপ ৭ Fill (ড্রপডাউন + চেকবক্স + ফ্লোর ${cfg.floor})</button></div>`;
    else if (step===8) inner = `<div class="hym-card"><label style="font-size:11px;font-weight:700">অতিরিক্ত সদস্য (প্রতি লাইনে: মেয়ে ১৬, ছেলে ৪)</label><textarea id="hym-mem-ta" class="hym-ta" rows="2">${cfg.membersText||''}</textarea><button class="hym-btn" id="hym-fill-8">ধাপ ৮ Fill</button></div>`;
    else if (step===9) inner = `<div class="hym-card"><button class="hym-btn green" id="hym-fill-9">ধাপ ৯ Fill (মোট ২৫০০৳)</button></div>`;
    return stepBar() + inner;
  };

  const renderGen = () => `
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
        <button class="hym-btn soft ${cfg.floor==='মাটি'?'on':''}" data-floor="মাটি">ফ্লোর: মাটি</button>
        <button class="hym-btn soft ${cfg.floor==='ঢালাই'?'on':''}" data-floor="ঢালাই">ফ্লোর: ঢালাই</button>
      </div>
      <button class="hym-btn green" id="hym-save">সেট করুন</button>
    </div>`;

  const bind = () => {
    body.querySelectorAll('.hym-stepbtn').forEach(b => b.onclick = () => { manualStep = +b.dataset.step; step = manualStep; updateTitle(); render(); });
    const ta = body.querySelector('#hym-nid-ta'); if (ta) ta.oninput = () => { cfg.nidText = ta.value; saveCfg(); };
    const paste = body.querySelector('#hym-paste'); if (paste) paste.onclick = async () => { try { const t = await navigator.clipboard.readText(); ta.value = t; cfg.nidText = t; saveCfg(); status.textContent = 'পেস্ট হয়েছে'; } catch { status.textContent = 'ক্লিপবোর্ড পারমিশন দিন'; } };
    const clr = body.querySelector('#hym-clear'); if (clr) clr.onclick = () => { ta.value=''; cfg.nidText=''; saveCfg(); };
    const prm = body.querySelector('#hym-prompt'); if (prm) prm.onclick = () => { navigator.clipboard.writeText('NID/জন্মনিবন্ধন থেকে বাংলা ও ইংরেজি নাম, পিতা-মাতার নাম, NID নম্বর, জন্ম তারিখ (DD/MM/YYYY), লিঙ্গ বের করুন।'); status.textContent = 'Prompt কপি হয়েছে'; };
    const dbg = body.querySelector('#hym-debug');
    if (dbg) dbg.onclick = () => {
      const inputs = [...document.querySelectorAll('input,select,textarea,[role="combobox"]')].filter(e=>e.getClientRects().length>0);
      console.log('--- HYM Debug ---', inputs.length, 'controls');
      inputs.forEach((e,i)=>console.log(i, e.tagName, e.type||'', '| labels:', getLabelText(e), '| id:', e.id, '| name:', e.name, '| ph:', e.placeholder));
      alert(`মোট ${inputs.length}টি কন্ট্রোল পাওয়া গেছে। F12 Console-এ বিস্তারিত দেখুন।`);
    };
    const f1 = body.querySelector('#hym-fill-1'); if (f1) f1.onclick = () => { if (ta) cfg.nidText = ta.value; saveCfg(); fillStep1(); status.textContent = 'ধাপ ১ Fill হয়েছে'; };
    const f2 = body.querySelector('#hym-fill-2'); if (f2) f2.onclick = () => { fillStep2(); status.textContent = 'ধাপ ২ Fill হয়েছে'; };
    const f4 = body.querySelector('#hym-fill-4'); if (f4) f4.onclick = () => { fillStep4(); status.textContent = 'ধাপ ৪ Fill হয়েছে'; };
    const f5 = body.querySelector('#hym-fill-5'); if (f5) f5.onclick = () => { fillStep5(); status.textContent = 'ধাপ ৫ Fill হয়েছে'; };
    const f6 = body.querySelector('#hym-fill-6'); if (f6) f6.onclick = () => { fillStep6(); status.textContent = 'ধাপ ৬ Fill হয়েছে'; };
    const f7 = body.querySelector('#hym-fill-7'); if (f7) f7.onclick = () => { fillStep7(); status.textContent = 'ধাপ ৭ Fill হয়েছে'; };
    const mta = body.querySelector('#hym-mem-ta'); if (mta) mta.oninput = () => { cfg.membersText = mta.value; saveCfg(); };
    const f8 = body.querySelector('#hym-fill-8'); if (f8) f8.onclick = () => { if (mta) cfg.membersText = mta.value; saveCfg(); fillStep8(); status.textContent = 'ধাপ ৮ Fill হয়েছে'; };
    const f9 = body.querySelector('#hym-fill-9'); if (f9) f9.onclick = () => { fillStep9(); status.textContent = 'ধাপ ৯ Fill হয়েছে'; };
    body.querySelectorAll('[data-cfg]').forEach(i => i.oninput = () => { cfg[i.dataset.cfg] = i.value; saveCfg(); });
    body.querySelectorAll('[data-floor]').forEach(b => b.onclick = () => { cfg.floor = b.dataset.floor; saveCfg(); render(); });
    const sv = body.querySelector('#hym-save'); if (sv) sv.onclick = () => { saveCfg(); status.textContent = 'সেটিংস সংরক্ষিত'; };
  };

  const render = () => {
    if (!manualStep) step = detectStep(); else step = manualStep;
    cfg.activeStep = step; saveCfg(); updateTitle();
    dock.querySelector('#tab-gen').classList.toggle('on', activeTab==='gen');
    dock.querySelector('#tab-auto').classList.toggle('on', activeTab==='auto');
    body.innerHTML = activeTab==='auto' ? renderAuto() : renderGen();
    bind();
  };

  dock.querySelector('#tab-gen').onclick = () => { activeTab='gen'; render(); };
  dock.querySelector('#tab-auto').onclick = () => { activeTab='auto'; render(); };
  dock.querySelector('#hym-refresh').onclick = () => { manualStep = 0; sec = 0; render(); };

  let min = false;
  dock.querySelector('#hym-min').onclick = () => {
    min = !min;
    body.style.display = min ? 'none' : 'flex';
    dock.querySelector('.hym-tabs').style.display = min ? 'none' : 'grid';
    dock.querySelector('.hym-ft').style.display = min ? 'none' : 'flex';
    dock.style.height = min ? '46px' : '560px';
  };

  let drag=0, dx=0, dy=0;
  const hd = dock.querySelector('#hym-hd');
  hd.onmousedown = e => { drag=1; dx=e.clientX-dock.offsetLeft; dy=e.clientY-dock.offsetTop; };
  document.onmousemove = e => { if (!drag) return; dock.style.left=Math.max(0,e.clientX-dx)+'px'; dock.style.top=Math.max(0,e.clientY-dy)+'px'; dock.style.right='auto'; dock.style.bottom='auto'; };
  document.onmouseup = () => drag=0;

  render();
})();
