(() => {
  'use strict';
  const DOCK_ID = 'al-muhid-dock';
  const old = document.getElementById(DOCK_ID);
  if (old) { old.style.display = 'flex'; return; }

  const CFG_KEY = 'al_muhid_cfg_v17';
  const DEF = {
    theme: 'sunset', bgImg: '', autoSync: true,
    post: '2270', addr: '',
    div: 'ময়মনসিংহ', dist: 'ময়মনসিংহ', upazila: 'গৌরীপুর',
    areaType: 'উপজেলা', subLoc: 'পৌরসভা', pourashava: 'GAURIPUR PAURASHAVA',
    mar: 'বিবাহিত', rel: 'ইসলাম', own: 'নিজস্ব', bank: 'সোনালী ব্যাংক', branch: 'গৌরীপুর শাখা',
    mfs: 'কোন হিসাব খোলা নাই', floor: 'উভয়', ward: 'ওয়ার্ড নং ০৫',
    maleCount: '', femaleCount: '', totalMembers: '৩', childUnder18: '০',
    roomCount: '১', headAge: '৪১-৫৯ বছর', headEdu: 'নিরক্ষর',
    spouseEdu: 'স্বামী নেই/ প্রযোজ্য নয়',
    ocrInput: '', parsedDocs: [], memberConfigs: [], members: {},
    activeStep: 1, manualStep: 0
  };
  let cfg = (() => {
    try {
      const s = JSON.parse(localStorage.getItem(CFG_KEY) || '{}');
      return { ...DEF, ...s, members: s.members || {}, parsedDocs: s.parsedDocs || [], memberConfigs: s.memberConfigs || [] };
    } catch { return { ...DEF }; }
  })();
  const saveCfg = () => { try { localStorage.setItem(CFG_KEY, JSON.stringify(cfg)); } catch {} };

  const bn2en = s => String(s||'').replace(/[০-৯]/g, c => '0123456789'['০১২৩৪৫৬৭৮৯'.indexOf(c)]);
  const en2bn = s => String(s||'').replace(/[0-9]/g, d => '০১২৩৪৫৬৭৮৯'[+d]);
  const norm = s => bn2en(s).replace(/[\*:：|।,\-\(\)]/g,' ').replace(/\s+/g,' ').trim().toLowerCase();
  const wait = ms => new Promise(r => setTimeout(r, ms));
  const isVis = el => !!(el && el.getClientRects().length > 0 && getComputedStyle(el).visibility !== 'hidden' && getComputedStyle(el).display !== 'none');
  const inDock = el => !!(el && el.closest && el.closest('#' + DOCK_ID));

  const fireAll = e => ['focus','input','change','blur'].forEach(t => {
    try { e.dispatchEvent(new Event(t, { bubbles: true, composed: true })); } catch {}
  });

  const setText = (e, v) => {
    if (!e || v === undefined || v === null) return false;
    v = String(v);
    try {
      e.scrollIntoView({ block: 'center' });
      e.focus();
      if (e.select) e.select();
      document.execCommand('insertText', false, v);
      const proto = e.tagName === 'TEXTAREA' ? HTMLTextAreaElement.prototype : HTMLInputElement.prototype;
      const desc = Object.getOwnPropertyDescriptor(proto, 'value');
      if (desc && desc.set) desc.set.call(e, v);
      if (e._valueTracker) { try { e._valueTracker.setValue(''); } catch {} }
      fireAll(e);
      if (e.value !== v) { e.value = v; fireAll(e); }
      return true;
    } catch { return false; }
  };

  const dispatchClick = el => {
    if (!el) return;
    const o = { bubbles: true, cancelable: true, composed: true, view: window };
    try { el.dispatchEvent(new PointerEvent('pointerdown', o)); } catch {}
    try { el.dispatchEvent(new MouseEvent('mousedown', o)); } catch {}
    try { el.dispatchEvent(new PointerEvent('pointerup', o)); } catch {}
    try { el.dispatchEvent(new MouseEvent('mouseup', o)); } catch {}
    try { el.dispatchEvent(new MouseEvent('click', o)); } catch {}
    try { el.click && el.click(); } catch {}
  };

  const getFieldLabel = el => {
    let parts = [];
    if (el.id) { try { const l = document.querySelector(`label[for="${CSS.escape(el.id)}"]`); if (l) parts.push(l.innerText); } catch {} }
    if (el.getAttribute('aria-label')) parts.push(el.getAttribute('aria-label'));
    if (el.placeholder) parts.push(el.placeholder);
    if (el.name) parts.push(el.name);
    const addPrev = n => {
      if (n && n.innerText && n.innerText.trim().length && n.innerText.length < 140 && !n.querySelector('input,select,textarea')) parts.push(n.innerText);
    };
    addPrev(el.previousElementSibling);
    if (el.parentElement) {
      addPrev(el.parentElement.previousElementSibling);
      const lab = el.parentElement.querySelector(':scope > label, :scope > .form-label, :scope > legend');
      if (lab) parts.push(lab.innerText);
      let sib = el.parentElement.previousElementSibling;
      if (sib) addPrev(sib);
    }
    let cur = el, d = 0;
    while (cur && d < 3) {
      const par = cur.parentElement; if (!par) break;
      let sib = cur.previousElementSibling, c = 0;
      while (sib && c < 2) { addPrev(sib); sib = sib.previousElementSibling; c++; }
      const lab2 = par.querySelector(':scope > label, :scope > .form-label, :scope > legend');
      if (lab2) parts.push(lab2.innerText);
      cur = par; d++;
    }
    return norm(parts.join(' '));
  };

  const isExcludedInput = el => {
    if (!el || inDock(el)) return true;
    if (el.closest('aside,nav,[class*="sidebar"],[class*="sidenav"],[role="navigation"]')) return true;
    const tx = getFieldLabel(el);
    if (/(ভাতা কার্যক্রম|ডাটা কার্যক্রম)/.test(tx)) return true;
    return false;
  };

  const getPopupOptionElements = anchorEl => {
    const out = [];
    const seen = new Set();
    const add = el => {
      if (!el || seen.has(el) || !isVis(el) || inDock(el)) return;
      const txt = (el.innerText || '').trim();
      if (!txt || txt.length > 90) return;
      if (el.querySelector('input,select,textarea')) return;
      const childSame = [...el.children].some(ch => norm(ch.innerText || '') === norm(txt));
      if (childSame) return;
      seen.add(el);
      out.push({ el, text: norm(txt) });
    };
    [...document.querySelectorAll('[role="option"]')].forEach(add);
    if (out.length) return out;

    const rect = anchorEl.getBoundingClientRect();
    const cands = [...document.querySelectorAll('[role="listbox"],[role="menu"],.ant-select-dropdown,[class*="dropdown"],[class*="popup"],[class*="menu"],[class*="overlay"],[class*="portal"],[class*="listbox"],[class*="options"]')]
      .filter(el => {
        if (!isVis(el) || inDock(el)) return false;
        const r = el.getBoundingClientRect();
        return r.width > 20 && r.height > 10 && r.width < 900 && r.height < 800;
      });
    [...document.querySelectorAll('body *')].forEach(el => {
      if (!isVis(el) || inDock(el)) return;
      const cs = getComputedStyle(el);
      if ((cs.position === 'absolute' || cs.position === 'fixed') && (parseInt(cs.zIndex || '0', 10) || 0) >= 50) {
        const r = el.getBoundingClientRect();
        if (r.width > 20 && r.height > 10 && r.width < 900 && r.height < 800 && el.innerText && el.innerText.trim().length < 800) cands.push(el);
      }
    });
    const scored = cands.map(el => {
      const r = el.getBoundingClientRect();
      const dy = Math.min(Math.abs(r.top - rect.bottom), Math.abs(r.bottom - rect.top), Math.abs(r.top - rect.top));
      const dx = Math.abs(r.left - rect.left);
      return { el, score: dy * 2 + dx };
    }).filter(x => x.score < 950).sort((a, b) => a.score - b.score);

    scored.slice(0, 3).forEach(x => {
      [...x.el.querySelectorAll('li,[role="option"],button,[class*="option"],[class*="item"],div,span')].forEach(add);
    });
    return out;
  };

  const setDrop = async (el, target) => {
    if (!el || target === undefined || target === null) return false;
    const targetStr = String(target).trim();
    const trg = norm(targetStr);
    if (!trg) return false;

    if (el.tagName === 'SELECT') {
      const opt = [...el.options].find(o => norm(o.textContent) === trg)
        || [...el.options].find(o => norm(o.textContent).includes(trg) || trg.includes(norm(o.textContent)));
      if (opt) { el.value = opt.value; fireAll(el); return true; }
      return false;
    }

    try { el.scrollIntoView({ block: 'center' }); } catch {}
    await wait(60);

    const ctrl = el.closest('.ant-select-selector,[class*="select-selector"],[class*="select"],[role="combobox"],[class*="control"]') || el.parentElement || el;
    dispatchClick(ctrl);
    if (ctrl !== el) try { el.focus(); } catch {}

    let options = [];
    for (let i = 0; i < 6; i++) {
      await wait(120);
      options = getPopupOptionElements(el);
      if (options.length) break;
    }
    if (!options.length) {
      dispatchClick(el);
      for (let i = 0; i < 6; i++) {
        await wait(120);
        options = getPopupOptionElements(el);
        if (options.length) break;
      }
    }

    if (options.length) {
      const exact = options.filter(o => o.text === trg);
      const partial = options.filter(o => o.text.includes(trg) || trg.includes(o.text));
      const list = exact.length ? exact : partial;
      if (list.length) {
        list.sort((a, b) => a.text.length - b.text.length);
        let clickEl = list[0].el;
        const optAnc = clickEl.closest('[role="option"],li,[class*="option"]');
        if (optAnc) clickEl = optAnc;
        try { clickEl.scrollIntoView({ block: 'nearest' }); } catch {}
        dispatchClick(clickEl);
        await wait(140);
        try { el.dispatchEvent(new KeyboardEvent('keydown', { key: 'Escape', code: 'Escape', keyCode: 27, bubbles: true })); } catch {}
        try { el.blur(); } catch {}
        return true;
      }
    }

    try {
      el.focus();
      if (el.select) el.select();
      document.execCommand('insertText', false, targetStr);
      const proto = el.tagName === 'TEXTAREA' ? HTMLTextAreaElement.prototype : HTMLInputElement.prototype;
      const desc = Object.getOwnPropertyDescriptor(proto, 'value');
      if (desc && desc.set) desc.set.call(el, targetStr);
      el.dispatchEvent(new Event('input', { bubbles: true, composed: true }));
      el.dispatchEvent(new Event('change', { bubbles: true, composed: true }));
      await wait(300);
      options = getPopupOptionElements(el);
      const m = options.find(o => o.text.includes(trg));
      if (m) { dispatchClick(m.el); await wait(120); try { el.blur(); } catch {} return true; }
      try { el.dispatchEvent(new KeyboardEvent('keydown', { key: 'Enter', code: 'Enter', keyCode: 13, which: 13, bubbles: true })); } catch {}
      await wait(100);
    } catch {}
    return false;
  };

  const pickCheck = lbl => {
    const t = norm(lbl);
    const labels = [...document.querySelectorAll('label,span,td,div')]
      .filter(x => isVis(x) && !inDock(x) && norm(x.innerText).includes(t) && norm(x.innerText).length < 100);
    for (const l of labels) {
      let c = l.querySelector('input[type="checkbox"]');
      if (!c && l.getAttribute('for')) {
        const f = document.getElementById(l.getAttribute('for'));
        if (f && f.type === 'checkbox') c = f;
      }
      if (!c) c = l.closest('label,div,td,tr')?.querySelector('input[type="checkbox"]');
      if (c && !c.checked) { c.click(); fireAll(c); return true; }
      if (c && c.checked) return true;
    }
    return false;
  };

  const calcAge = dob => {
    const m = bn2en(dob).match(/(\d{1,2})[\/\-\.](\d{1,2})[\/\-\.](\d{4})/);
    if (!m) return null;
    const [dd, mm, yy] = [+m[1], +m[2], +m[3]];
    const now = new Date();
    let age = now.getFullYear() - yy;
    if (now.getMonth() + 1 < mm || (now.getMonth() + 1 === mm && now.getDate() < dd)) age--;
    return age;
  };

  const mapAgeBracket = age => {
    if (age === null) return '৪১-৫৯ বছর';
    if (age <= 17) return '১৮ বছরের কম';
    if (age <= 24) return '১৮-২৪ বছর';
    if (age <= 40) return '২৫-৪০ বছর';
    if (age <= 59) return '৪১-৫৯ বছর';
    return '৬০ বছর বা তার বেশি';
  };
  const parseOcrBlock = raw => {
    const txt = String(raw || ''), cl = bn2en(txt), out = {};
    const nid = cl.replace(/[\s\-]/g, '').match(/\b\d{10,17}\b/);
    if (nid) out.nid = nid[0];
    const d1 = cl.match(/\b(\d{1,2})[\/\-\.](\d{1,2})[\/\-\.](\d{2,4})\b/);
    if (d1) {
      const y = d1[3].length === 2 ? (d1[3] > 30 ? '19' + d1[3] : '20' + d1[3]) : d1[3];
      out.dob = `${d1[1].padStart(2,'0')}/${d1[2].padStart(2,'0')}/${y}`;
    }
    const gm = txt.match(/নারী|মহিলা|female|মেয়ে|পুরুষ|male|ছেলে/i);
    if (gm) out.gender = /নারী|মহিলা|female|মেয়ে/i.test(gm[0]) ? 'নারী' : 'পুরুষ';

    const lines = txt.split(/\r?\n/).map(x => x.trim()).filter(Boolean);
    for (const l of lines) {
      const val = l.split(/[:：]/).slice(1).join(':').trim();
      if (!val) continue;
      if (/পিতা|father/i.test(l)) {
        if (/ইংরেজি|english/i.test(l) || (!/[\u0980-\u09FF]/.test(val) && /[A-Za-z]/.test(val))) out.faEn = val;
        else out.faBn = val;
      } else if (/মাতা|mother/i.test(l)) {
        if (/ইংরেজি|english/i.test(l) || (!/[\u0980-\u09FF]/.test(val) && /[A-Za-z]/.test(val))) out.moEn = val;
        else out.moBn = val;
      } else if (/নাম|name/i.test(l) && !/পিতা|মাতা|father|mother/i.test(l)) {
        if (/ইংরেজি|english/i.test(l) || (!/[\u0980-\u09FF]/.test(val) && /[A-Za-z]/.test(val))) out.en = val;
        else out.bn = val;
      }
    }
    if (!out.bn) {
      const b = lines.find(l => /[\u0980-\u09FF]{3,}/.test(l) && !/পিতা|মাতা|নাম|ঠিকানা/i.test(l));
      if (b) out.bn = b.replace(/^(নাম|name)[:：\s]*/i, '').trim();
    }
    if (!out.en) {
      const e = lines.find(l => /^[A-Za-z\s.]{4,}$/.test(l));
      if (e) out.en = e.trim();
    }
    out.idType = (out.nid && out.nid.length >= 15 && /^[12]\d{3}/.test(out.nid)) ? '2' : '1';
    return out;
  };

  const parseAllOcr = raw => {
    const txt = String(raw || '');
    const blocks = [...txt.matchAll(/\[MEMBER-?(\d)\]([\s\S]*?)\[\/MEMBER-?\d\]/gi)];
    let list = [];
    if (blocks.length) {
      list = blocks.map(m => ({ idx: +m[1], ...parseOcrBlock(m[2]), raw: m[2] }));
    } else if (txt.trim()) {
      const parts = txt.split(/\n[-=]{3,}\n/).map(x => x.trim()).filter(Boolean);
      list = parts.map((p, i) => ({ idx: i + 1, ...parseOcrBlock(p), raw: p }));
    }
    list.sort((a, b) => a.idx - b.idx);
    return list.map((d, i) => ({ ...d, idx: i + 1 }));
  };

  const AI_PROMPT = `তুমি বাংলাদেশের NID ও জন্মনিবন্ধন সনদের OCR ডেটা এক্সট্রাক্টর। ছবিতে একাধিক সদস্যের ডকুমেন্ট থাকতে পারে। প্রতিটি সদস্যের জন্য হুবহু নিচের ফরম্যাটে আউটপুট দাও:

[MEMBER-1]
নাম (বাংলা): ...
নাম (ইংরেজি): ...
পিতা (বাংলা): ...
পিতা (ইংরেজি): ...
মাতা (বাংলা): ...
মাতা (ইংরেজি): ...
লিঙ্গ: নারী/পুরুষ
জন্ম তারিখ: DD/MM/YYYY
জাতীয় পরিচিতি নম্বর (এনআইডি): ...
[/MEMBER-1]

[MEMBER-2]
... (একই ফরম্যাট)
[/MEMBER-2]

নিয়ম:
১. বাংলা ও ইংরেজি নাম কখনো মেশাবে না।
২. জন্ম তারিখ DD/MM/YYYY ফরম্যাটে হবে।
৩. NID বা জন্ম নিবন্ধন নম্বর স্পেস ছাড়া ইংরেজি সংখ্যায় হবে।
৪. কার্ডে না থাকলে "N/A" লিখবে।`;

  const EDU_OPTS = [
    'নিরক্ষর/কোনো শিক্ষা প্রতিষ্ঠানে যায়নি', '১ম-৫ম', '৬ষ্ঠ–৭ম', '৮ম–৯ম',
    'এসএসসি/দাখিল/সমমান', 'এইচএসসি/আলিম/এ-লেভেল', 'স্নাতক/সমমান', 'স্নাতকোত্তর/সমমান'
  ];
  const OCC_OPTS = [
    'গৃহিণী', 'বেকার', 'ছাত্র/ছাত্রী', 'দিনমজুর', 'কৃষি শ্রমিক', 'অকৃষি খাতে শ্রম',
    'ব্যবসায়ী', 'চাকরি', 'প্রবাসী', 'প্রযোজ্য নয়', 'অন্যান্য'
  ];
  const REL_OPTS = ['নিজ', 'স্বামী', 'স্ত্রী', 'পুত্র', 'কন্যা', 'পিতা', 'মাতা', 'ভাই', 'বোন', 'নাতি', 'নাতনি', 'অন্যান্য'];
  const RELIGION_OPTS = ['ইসলাম', 'হিন্দু', 'বৌদ্ধ', 'খ্রিষ্টান', 'অন্যান্য'];
  const LIT_OPTS = ['কোনোটিই পারেন না', 'পড়তে পারেন', 'পড়তে ও লিখতে পারেন'];

  const getLitFromEdu = edu => (!edu || /নিরক্ষর|কোনো শিক্ষা/.test(edu)) ? 'কোনোটিই পারেন না' : 'পড়তে ও লিখতে পারেন';
  const eduToStep7 = edu => {
    if (!edu || /নিরক্ষর/.test(edu)) return 'নিরক্ষর';
    if (/১ম-৫ম/.test(edu)) return 'প্রাথমিক';
    if (/৬ষ্ঠ|৭ম|৮ম|৯ম/.test(edu)) return 'নিম্ন মাধ্যমিক';
    if (/এসএসসি|দাখিল/.test(edu)) return 'মাধ্যমিক';
    if (/এইচএসসি|আলিম/.test(edu)) return 'উচ্চ মাধ্যমিক';
    if (/স্নাতক/.test(edu)) return 'স্নাতক';
    return edu;
  };

  const buildFamilyFromConfigs = () => {
    const docs = cfg.parsedDocs || [];
    const cfgs = cfg.memberConfigs || [];
    if (!cfgs.length) return;

    const members = { 1:{}, 2:{}, 3:{}, 4:{}, 5:{} };
    const appReligion = cfgs[0]?.religion || cfg.rel || 'ইসলাম';
    let hasSpouse = false, spouseCfg = null, spouseDoc = null;

    const calcSpouseStatus = (age, edu) => {
      const isUneducated = !edu || /নিরক্ষর|কোনো শিক্ষা|প্রাথমিক|১ম-৫ম/.test(edu);
      const baseOcc = isUneducated ? 'দিনমজুর' : 'ব্যবসায়ী';
      if (age === null) return { health: 'কর্মক্ষম', income: '50000', occ: baseOcc };
      if (age <= 50) {
        const inc = Math.max(105000, 140000 - age * 700);
        return { health: 'কর্মক্ষম', income: String(Math.round(inc / 1000) * 1000), occ: baseOcc };
      } else if (age <= 60) {
        const inc = 100000 - (age - 50) * 3500;
        return { health: 'কর্মক্ষম', income: String(Math.max(61000, Math.round(inc / 1000) * 1000)), occ: baseOcc };
      } else {
        const inc = Math.max(24000, 58000 - (age - 60) * 2000);
        return { health: 'আংশিক কর্মক্ষম', income: String(Math.round(inc / 1000) * 1000), occ: 'প্রযোজ্য নয়' };
      }
    };

    cfgs.forEach((c, i) => {
      const idx = i + 1;
      const doc = docs[c.nameIdx] || docs[i] || {};
      const age = calcAge(doc.dob);
      let gender = doc.gender || '';
      if (!gender) {
        if (/স্বামী|পুত্র|পিতা|ভাই|নাতি/.test(c.relation || '')) gender = 'পুরুষ';
        else if (/স্ত্রী|কন্যা|মাতা|বোন|নাতনি/.test(c.relation || '')) gender = 'নারী';
        else gender = idx === 1 ? 'নারী' : 'পুরুষ';
      }
      const isSpouse = /স্বামী|স্ত্রী/.test(c.relation || '');
      const isChild = /পুত্র|কন্যা|ছেলে|মেয়ে|সন্তান/.test(c.relation || '');
      if (isSpouse) { hasSpouse = true; spouseCfg = c; spouseDoc = doc; }

      const edu = c.edu || EDU_OPTS[0];
      const lit = c.lit || getLitFromEdu(edu);
      let occ = c.occ || (idx === 1 ? 'গৃহিণী' : 'বেকার');
      let health = (age !== null && age < 5) ? 'সম্পূর্ণ অক্ষম' : 'কর্মক্ষম';
      let income = '';

      if (idx === 1) {
        if (age !== null && age < 60) {
          occ = 'গৃহিণী'; health = 'কর্মক্ষম'; income = '0';
        } else if (age !== null && age >= 60) {
          health = 'আংশিক কর্মক্ষম'; income = '0';
        }
      } else if (isSpouse) {
        const st = calcSpouseStatus(age, edu);
        health = st.health; income = st.income;
        if (!c.occ) occ = st.occ;
      } else if (isChild) {
        income = '0';
        if (age !== null && age < 5) { occ = 'প্রযোজ্য নয়'; health = 'সম্পূর্ণ অক্ষম'; }
        else { health = 'কর্মক্ষম'; }
      } else {
        if (age !== null && age < 5) { occ = 'প্রযোজ্য নয়'; health = 'সম্পূর্ণ অক্ষম'; income = '0'; }
        else income = '0';
      }

      const stu = (/ছাত্র|ছাত্রী|শিক্ষার্থী/.test(occ) && (age === null || age <= 34)) ? 'হ্যাঁ' : 'না';

      let marital = 'বিবাহিত';
      if (idx === 1) marital = hasSpouse ? 'বিবাহিত' : 'বিধবা';
      else if (isSpouse) marital = 'বিবাহিত';
      else if (isChild) marital = 'অবিবাহিত';
      else if (age !== null && age < 18) marital = 'অবিবাহিত';

      members[idx] = {
        bn: doc.bn || '', en: doc.en || '', nid: doc.nid || '', dob: doc.dob || '',
        faBn: doc.faBn || '', faEn: doc.faEn || '', moBn: doc.moBn || '', moEn: doc.moEn || '',
        gender, age, idType: doc.idType || '1',
        rel: c.relation || (idx === 1 ? 'নিজ' : ''),
        religion: appReligion, marital, edu, lit, occ, stu, health, income
      };
    });

    if (members[1]) members[1].marital = hasSpouse ? 'বিবাহিত' : 'বিধবা';

    const app = members[1];
    [2,3,4,5].forEach(i => {
      const m = members[i]; if (!m || !m.bn) return;
      if (/পুত্র|কন্যা|ছেলে|মেয়ে|সন্তান/.test(m.rel)) {
        if (spouseDoc) {
          if (app.gender === 'নারী') {
            m.moBn = app.bn; m.faBn = spouseDoc.bn || m.faBn;
            m.moEn = app.en; m.faEn = spouseDoc.en || m.faEn;
          } else {
            m.faBn = app.bn; m.moBn = spouseDoc.bn || m.moBn;
            m.faEn = app.en; m.moEn = spouseDoc.en || m.moEn;
          }
        }
      }
    });

    Object.values(members).forEach(m => {
      if (m.age !== null && m.age < 5) {
        m.lit = 'কোনোটিই পারেন না';
        m.edu = EDU_OPTS[0];
        m.occ = 'প্রযোজ্য নয়';
        m.health = 'সম্পূর্ণ অক্ষম';
        m.stu = 'না';
        m.income = '0';
      }
    });

    cfg.members = members;
    cfg.rel = appReligion;
    cfg.mar = members[1]?.marital || cfg.mar;

    const validM = Object.values(members).filter(m => m && m.bn);
    const males = validM.filter(m => m.gender === 'পুরুষ').length;
    const females = validM.filter(m => m.gender === 'নারী').length;
    const under18 = validM.filter(m => m.age !== null && m.age < 18).length;
    cfg.maleCount = en2bn(Math.max(1, males));
    cfg.femaleCount = en2bn(Math.max(1, females));
    cfg.totalMembers = en2bn(validM.length || 1);
    cfg.childUnder18 = en2bn(under18);

    cfg.headAge = mapAgeBracket(app.age);
    cfg.headEdu = eduToStep7(cfgs[0]?.edu || EDU_OPTS[0]);
    cfg.spouseEdu = hasSpouse && spouseCfg ? eduToStep7(spouseCfg.edu) : 'স্বামী নেই/ প্রযোজ্য নয়';

    saveCfg();
  };
  const findPortalHeader = keyList => {
    const ks = keyList.map(norm);
    const els = [...document.querySelectorAll('div,span,h1,h2,h3,h4,h5,h6,p,strong,section')].filter(el => {
      if (!isVis(el) || inDock(el)) return false;
      const t = norm(el.innerText || '');
      return t.length > 0 && t.length < 50 && ks.some(k => t === k || t.includes(k));
    });
    return els.sort((a,b) => (a.innerText||'').length - (b.innerText||'').length)[0] || null;
  };

  const detectStep = () => {
    if (findPortalHeader(['সদস্য - ১','সদস্য - ২','সদস্য ১','সদস্য ২'])) return 8;
    if (findPortalHeader(['অর্থ ব্যবহার']) && findPortalHeader(['খাদ্য ও পরিবারের'])) return 9;
    if (findPortalHeader(['যোগ্যতার অন্যান্য তথ্য'])) return 7;
    if (findPortalHeader(['ব্যাংক/এমএফএস','ব্যাংক শাখার নাম'])) return 6;
    if (findPortalHeader(['ফ্যামিলি কার্ড অনুযায়ী বিস্তারিত'])) return 5;
    if (findPortalHeader(['যোগাযোগের তথ্য']) && findPortalHeader(['পোস্ট কোড'])) return 4;
    if (findPortalHeader(['ছবি ও সনাক্তকরণ'])) return 3;
    if (findPortalHeader(['যাচাইকরণের ধরন','যাচাইকরণ']) && findPortalHeader(['জাতীয় পরিচিতি নম্বর'])) return 1;
    if (findPortalHeader(['ব্যক্তিগত তথ্য']) && findPortalHeader(['বৈবাহিক অবস্থা'])) return 2;
    return cfg.activeStep || 1;
  };

  const getSectionContainer = step => {
    const headerMap = {
      1: ['যাচাইকরণ'], 2: ['ব্যক্তিগত তথ্য'], 4: ['যোগাযোগের তথ্য'],
      5: ['ফ্যামিলি কার্ড অনুযায়ী বিস্তারিত'], 6: ['ব্যাংক/এমএফএস','ব্যাংক তথ্য'],
      7: ['যোগ্যতার অন্যান্য তথ্য'], 9: ['অর্থ ব্যবহার']
    };
    const head = findPortalHeader(headerMap[step] || []);
    if (!head) return null;
    let cur = head.parentElement, guard = 0;
    while (cur && cur !== document.body && guard < 6) {
      const ctrls = [...cur.querySelectorAll('input[type="text"],input[type="number"],select')].filter(el => isVis(el) && !inDock(el) && !isExcludedInput(el));
      if (ctrls.length >= 2) return cur;
      cur = cur.parentElement; guard++;
    }
    return head.parentElement || null;
  };

  const getControlsIn = root => {
    if (!root) return { texts: [], radios: [], checkboxes: [] };
    const texts = [...root.querySelectorAll('input[type="text"],input[type="number"],input:not([type]),select,textarea')]
      .filter(el => isVis(el) && !inDock(el) && !isExcludedInput(el));
    const radios = [...root.querySelectorAll('input[type="radio"]')].filter(el => isVis(el) && !inDock(el));
    const checkboxes = [...root.querySelectorAll('input[type="checkbox"]')].filter(el => isVis(el) && !inDock(el));
    return { texts, radios, checkboxes };
  };

  const fillStep1 = async () => {
    const m = cfg.members[1] || {};
    const bhataInput = [...document.querySelectorAll('input,select')].find(el => isVis(el) && !inDock(el) && /ভাতা কার্যক্রম|ডাটা কার্যক্রম/.test(getFieldLabel(el)));
    if (bhataInput) { await setDrop(bhataInput, 'ফ্যামিলি কার্ড'); await wait(200); }

    const sec = getSectionContainer(1) || document.body;
    const { texts, radios } = getControlsIn(sec);
    const nidR = radios.find(r => r.value === '1') || radios[0];
    if (nidR && !nidR.checked) { nidR.click(); fireAll(nidR); }

    const byLabel = (re) => texts.find(el => re.test(getFieldLabel(el)));
    const elBn = byLabel(/বাংলা|bangla/i) || texts[0];
    const elEn = byLabel(/ইংরেজি|english/i) || texts[1];
    const elNid = byLabel(/পরিচিতি|এনআইডি|nid/i) || texts[2];
    const elDob = byLabel(/জন্ম তারিখ|dob/i) || texts[3];
    const elGen = byLabel(/লিঙ্গ|gender/i) || texts[4];

    if (elBn && m.bn) setText(elBn, m.bn);
    if (elEn && m.en) setText(elEn, m.en);
    if (elNid && m.nid) setText(elNid, m.nid);
    if (elDob && m.dob) setText(elDob, m.dob);
    if (elGen) await setDrop(elGen, m.gender || 'নারী');
  };

  const fillStep2 = async () => {
    const m = cfg.members[1] || {};
    const sec = getSectionContainer(2) || document.body;
    const { texts } = getControlsIn(sec);
    const byLabel = (re) => texts.find(el => re.test(getFieldLabel(el)));

    const faBn = byLabel(/পিতা.*বাংলা|বাংলা.*পিতা/);
    const faEn = byLabel(/পিতা.*ইংরেজি|ইংরেজি.*পিতা/);
    const moBn = byLabel(/মাতা.*বাংলা|বাংলা.*মাতা/);
    const moEn = byLabel(/মাতা.*ইংরেজি|ইংরেজি.*মাতা/);
    const mar = byLabel(/বৈবাহিক/);
    const rel = byLabel(/ধর্ম/);
    const nat = byLabel(/জাতীয়তা/);
    const ageEl = byLabel(/বয়স/);

    if (faBn && m.faBn) setText(faBn, m.faBn);
    if (faEn && m.faEn) setText(faEn, m.faEn);
    if (moBn && m.moBn) setText(moBn, m.moBn);
    if (moEn && m.moEn) setText(moEn, m.moEn);
    await wait(120);
    if (mar) await setDrop(mar, m.marital || cfg.mar);
    await wait(160);
    if (rel) await setDrop(rel, m.religion || cfg.rel);
    if (nat && !nat.value.trim()) setText(nat, 'বাংলাদেশী');
    if (ageEl && m.age && !ageEl.value.trim()) setText(ageEl, String(m.age));
  };

  const fillStep4 = async () => {
    const sec = getSectionContainer(4) || document.body;
    const { texts } = getControlsIn(sec);
    const byLabel = (re) => texts.find(el => re.test(getFieldLabel(el)));

    const items = [
      [/বিভাগ/, cfg.div],
      [/জেলা/, cfg.dist],
      [/এলাকার ধরন/, cfg.areaType],
      [/উপজেলা/, cfg.upazila],
      [/সাব লোকেশন/, cfg.subLoc],
      [/পৌরসভা/, cfg.pourashava],
      [/ওয়ার্ড|ওয়ার্ড/, cfg.ward]
    ];
    for (const [re, val] of items) {
      const el = byLabel(re);
      if (el && val) { await setDrop(el, val); await wait(280); }
    }
    const postEl = byLabel(/পোস্ট কোড/);
    if (postEl) setText(postEl, cfg.post || '2270');
    // দ্বিতীয় ঠিকানা ব্লকের "একই ঠিকানা" চেকবক্স থাকলে টিক দেওয়া
    const sameCheck = [...document.querySelectorAll('label,span,div')].find(el => isVis(el) && !inDock(el) && /একই|স্থায়ী ঠিকানা/.test(el.innerText || '') && (el.innerText||'').length < 60);
    if (sameCheck) {
      const cb = sameCheck.querySelector('input[type="checkbox"]') || sameCheck.closest('div,label')?.querySelector('input[type="checkbox"]');
      if (cb && !cb.checked) { cb.click(); fireAll(cb); }
    }
  };

  const fillStep5 = async () => {
    const sec = getSectionContainer(5) || document.body;
    const { texts } = getControlsIn(sec);
    const byLabel = (re) => texts.find(el => re.test(getFieldLabel(el)));

    const items = [
      [/পুরুষ সদস্য/, cfg.maleCount || '১'],
      [/নারী সদস্য/, cfg.femaleCount || '১'],
      [/হিজড়া/, '০'],
      [/সমাজসেবা|প্রশিক্ষণ|আর্থিক সুবিধা/, 'না'],
      [/মোবাইল ব্যাংকিং|হিসাব নম্বর/, cfg.mfs || 'কোন হিসাব খোলা নাই'],
      [/বিদেশে.*পুরুষ/, '০'],
      [/বিদেশে.*মহিলা|বিদেশে.*নারী/, '০'],
      [/বিদেশে.*হিজড়া/, '০']
    ];
    for (const [re, val] of items) {
      const el = byLabel(re);
      if (el) { await setDrop(el, val); await wait(220); }
    }
  };

  const fillStep6 = async () => {
    const sec = getSectionContainer(6) || document.body;
    const { texts } = getControlsIn(sec);
    const byLabel = (re) => texts.find(el => re.test(getFieldLabel(el)));

    const ownEl = byLabel(/মালিকানা/);
    const bankEl = byLabel(/ব্যাংকের নাম/);
    const brEl = byLabel(/শাখা/);

    if (ownEl) { await setDrop(ownEl, cfg.own || 'নিজস্ব'); await wait(180); }
    if (bankEl && !bankEl.value.trim()) { await setDrop(bankEl, cfg.bank || 'সোনালী ব্যাংক'); await wait(180); }
    if (brEl) { await setDrop(brEl, cfg.branch || 'গৌরীপুর শাখা'); await wait(180); }
  };

  const fillStep7 = async () => {
    const sec = getSectionContainer(7) || document.body;
    const { texts } = getControlsIn(sec);
    const byLabel = (re) => texts.find(el => re.test(getFieldLabel(el)));

    const items = [
      [/নৃগোষ্ঠী/, 'না'],
      [/বাসস্থানটি|খানার অবস্থান/, 'জেলা পৌরসভা/উপজেলার পৌরসভা/যে কোন পৌরসভায়'],
      [/ভূমির.*মালিকানা|বসতবাড়ির মালিকানা/, 'নিজস্ব'],
      [/খানার সদস্য সংখ্যা/, cfg.totalMembers || '৩'],
      [/খানার শিশু সংখ্যা|শিশু সদস্য/, cfg.childUnder18 || '০'],
      [/খানার প্রধানের বয়স/, cfg.headAge || '৪১-৫৯ বছর'],
      [/খানা প্রধানের শিক্ষা/, cfg.headEdu || 'নিরক্ষর'],
      [/স্বামীর শিক্ষা/, cfg.spouseEdu || 'স্বামী নেই/ প্রযোজ্য নয়'],
      [/পৃথক রান্নাঘর|পৃথক রান্নার/, 'না'],
      [/পৃথক খাবার ঘর|পৃথক কক্ষ/, 'না'],
      [/ছাদ/, 'টিন/কাঠ'],
      [/দেয়াল/, 'টিন/কাঠের'],
      [/পানির উৎস/, 'টিউবওয়েল'],
      [/জ্বালানি/, 'খড়/পাতা/তুষ/ভুষি'],
      [/এলপিজি/, '০ কেজি'],
      [/পায়খানা|টয়লেট/, 'স্যানিটারি/ উন্নত ল্যাট্রিন'],
      [/বিদ্যুৎ/, 'জাতীয় গ্রিড'],
      [/জমির পরিমাণ|জমির পরিমান/, '০.৫০ একর বা তার কম'],
      [/বিদেশ থেকে অর্থ|বিদেশ থাকে অর্থ/, 'না'],
      [/শ্রম/, 'অকৃষি খাতে শ্রম'],
      [/ডিজেল/, '০ কেজি'],
      [/মোট রুমের সংখ্যা|রুমের সংখ্যা/, en2bn(cfg.roomCount || '১')]
    ];
    for (const [re, val] of items) {
      const el = byLabel(re);
      if (el) { await setDrop(el, val); await wait(160); }
    }
    if (cfg.floor === 'ঢালাই' || cfg.floor === 'উভয়') pickCheck('ঢালাই');
    if (cfg.floor === 'মাটি' || cfg.floor === 'উভয়') pickCheck('মাটি');
    ['মোবাইল ফোন', 'খাট', 'বৈদ্যুতিক পাখা', 'টিউবওয়েল'].forEach(k => pickCheck(k));
  };

  const fillStep9 = async () => {
    const hasStudent = Object.values(cfg.members || {}).some(m => m && (m.stu === 'হ্যাঁ' || /ছাত্র|ছাত্রী|শিক্ষার্থী/.test(m.occ || '')));
    const vals = hasStudent
      ? [1000, 200, 200, 300, 500, 0, 200, 100, 0]
      : [1200, 200, 0, 300, 500, 0, 200, 100, 0];
    const sec = getSectionContainer(9) || document.body;
    const nums = [...sec.querySelectorAll('input[type="number"],input[type="text"]')]
      .filter(el => isVis(el) && !inDock(el));
    for (let i = 0; i < vals.length && i < nums.length; i++) {
      setText(nums[i], String(vals[i]));
      await wait(90);
    }
  };
  const findMemberCards = () => {
    const allHeads = [...document.querySelectorAll('div,span,h1,h2,h3,h4,h5,h6,p,strong')].filter(el => {
      if (!isVis(el) || inDock(el)) return false;
      const t = (el.innerText || '').trim();
      return t.length > 0 && t.length < 45 && /^সদস্য\s*[-–]?\s*[১২৩৪৫1-5](\s|$|\()/.test(t);
    });
    const heads = allHeads.filter(h => !allHeads.some(o => o !== h && h.contains(o)));
    const cards = [];
    heads.forEach((h, i) => {
      const next = heads[i + 1];
      let cur = h.parentElement;
      let best = null;
      while (cur && cur !== document.body) {
        if (next && cur.contains(next)) break;
        const ctrls = [...cur.querySelectorAll('input[type="text"],input[type="number"],select')].filter(el => isVis(el) && !inDock(el));
        if (ctrls.length >= 8) { best = cur; break; }
        cur = cur.parentElement;
      }
      if (best) cards.push({ idx: i + 1, el: best });
    });
    return cards;
  };

  const fillMemberCard = async (idx, cardEl) => {
    const root = cardEl || (findMemberCards().find(c => c.idx === idx)?.el);
    if (!root) return false;
    const { texts, radios } = getControlsIn(root);
    if (!texts.length) return false;
    const d = cfg.members[idx] || {};

    const byLabel = (re) => texts.find(el => re.test(getFieldLabel(el)));
    const pickText = (re, fallbackIdx) => byLabel(re) || texts[fallbackIdx];

    const elBn = pickText(/বাংলায়|বাংলা নাম/, 0);
    const elEn = pickText(/ইংরেজিতে|ইংরেজি নাম/, 1);
    const elRel = pickText(/খানাপ্রধানের সাথে সম্পর্ক|সম্পর্ক/, 2);
    const elFa = pickText(/পিতার নাম/, 3);
    const elMo = pickText(/মাতার নাম/, 4);
    const elGen = pickText(/লিঙ্গ/, 5);
    const elMar = pickText(/বৈবাহিক/, 6);
    const elReligion = pickText(/ধর্ম/, 7);
    const elDob = pickText(/জন্ম তারিখ/, 8);
    const elNid = pickText(/পরিচিতি নম্বর|জন্ম নিবন্ধন/, 9);
    const elLit = pickText(/পড়তে লিখতে/, 10);
    const elEdu = pickText(/শিক্ষাগত যোগ্যতা/, 11);
    const elOcc = pickText(/জীবিকা|পেশা/, 12);
    const elHealth = pickText(/স্বাস্থ্য/, 13);
    const elIncome = pickText(/বার্ষিক আয়/, 14);

    if (elBn && d.bn) setText(elBn, d.bn);
    if (elEn && d.en) setText(elEn, d.en);
    if (elRel && d.rel) await setDrop(elRel, d.rel);
    await wait(100);
    if (elFa && d.faBn) setText(elFa, d.faBn);
    if (elMo && d.moBn) setText(elMo, d.moBn);
    if (elGen) await setDrop(elGen, d.gender || 'নারী');
    await wait(100);
    if (elMar) await setDrop(elMar, d.marital || (idx === 1 ? 'বিবাহিত' : 'অবিবাহিত'));
    await wait(100);
    if (elReligion) await setDrop(elReligion, d.religion || cfg.rel);
    if (elDob && d.dob) setText(elDob, d.dob);
    if (elNid && d.nid) setText(elNid, d.nid);
    if (elLit) await setDrop(elLit, d.lit || 'কোনোটিই পারেন না');
    await wait(100);
    if (elEdu) await setDrop(elEdu, d.edu || 'নিরক্ষর/কোনো শিক্ষা প্রতিষ্ঠানে যায়নি');
    await wait(100);
    if (elOcc) await setDrop(elOcc, d.occ || (idx === 1 ? 'গৃহিণী' : 'বেকার'));
    await wait(100);
    if (elHealth) await setDrop(elHealth, d.health || 'কর্মক্ষম');
    await wait(100);
    if (elIncome && d.income !== '' && d.income !== undefined) setText(elIncome, String(d.income));

    const groups = [];
    radios.forEach(r => { if (r.name && !groups.includes(r.name)) groups.push(r.name); });
    const pickNo = grp => {
      const t = grp.find(r => r.value === '0') || grp[grp.length - 1];
      if (t && !t.checked) { t.click(); fireAll(t); }
    };
    const pickYes = grp => {
      const t = grp.find(r => r.value === '1') || grp[0];
      if (t && !t.checked) { t.click(); fireAll(t); }
    };
    if (groups.length) {
      const g0 = radios.filter(r => r.name === groups[0]);
      const idVal = d.idType || '1';
      const idR = g0.find(r => r.value === idVal) || g0[0];
      if (idR && !idR.checked) { idR.click(); fireAll(idR); }

      if (groups[1]) {
        const g1 = radios.filter(r => r.name === groups[1]);
        if (d.stu === 'হ্যাঁ') pickYes(g1); else pickNo(g1);
      }
      for (let gi = 2; gi < groups.length; gi++) {
        const gr = radios.filter(r => r.name === groups[gi]);
        pickNo(gr);
        await wait(60);
      }
    }
    return true;
  };

  const fillAllMembers = async () => {
    if (cfg.memberConfigs && cfg.memberConfigs.length && cfg.parsedDocs && cfg.parsedDocs.length) {
      buildFamilyFromConfigs();
    }
    const cards = findMemberCards();
    if (!cards.length) return 0;
    let count = 0;
    for (const c of cards) {
      if (!cfg.members[c.idx]?.bn && !cfg.members[c.idx]?.en && c.idx > 1) continue;
      const ok = await fillMemberCard(c.idx, c.el);
      if (ok) count++;
      await wait(220);
    }
    return count;
  };

  const fillCurrentStep = async () => {
    const s = detectStep();
    if (s === 1) await fillStep1();
    else if (s === 2) await fillStep2();
    else if (s === 4) await fillStep4();
    else if (s === 5) await fillStep5();
    else if (s === 6) await fillStep6();
    else if (s === 7) await fillStep7();
    else if (s === 8) await fillAllMembers();
    else if (s === 9) await fillStep9();
  };
  const THEMES = {
    sunset: { bg: 'linear-gradient(135deg, rgba(255,94,58,0.86), rgba(255,153,102,0.68), rgba(138,43,226,0.76))' },
    violet: { bg: 'linear-gradient(135deg, rgba(88,86,214,0.88), rgba(155,89,182,0.72), rgba(52,152,219,0.78))' },
    carbon: { bg: 'linear-gradient(135deg, rgba(16,20,30,0.94), rgba(30,36,52,0.9))' },
    frost:  { bg: 'linear-gradient(135deg, rgba(245,247,250,0.92), rgba(220,230,245,0.88))' }
  };

  const st = document.createElement('style');
  st.textContent = `
#${DOCK_ID}{position:fixed;right:14px;bottom:14px;width:440px;height:640px;max-width:95vw;min-width:300px;min-height:48px;z-index:999999;border-radius:28px;display:flex;flex-direction:column;overflow:hidden;font:13px/1.45 -apple-system,BlinkMacSystemFont,"SF Pro Text","Noto Sans Bengali",system-ui,sans-serif;box-shadow:0 22px 55px rgba(0,0,0,0.45), inset 0 1px 0 rgba(255,255,255,0.45);backdrop-filter:blur(22px) saturate(180%);-webkit-backdrop-filter:blur(22px) saturate(180%);border:1.5px solid rgba(255,255,255,0.35);color:#fff}
#${DOCK_ID} .hym-bglayer{position:absolute;inset:-20px;background-size:cover;background-position:center;filter:blur(14px) brightness(0.8);z-index:0;pointer-events:none}
#${DOCK_ID} .hym-bgmesh{position:absolute;inset:0;z-index:0;pointer-events:none}
#${DOCK_ID} .hym-content{position:relative;z-index:2;display:flex;flex-direction:column;flex:1;overflow:hidden}
.hym-hd{display:flex;align-items:center;justify-content:space-between;padding:10px 13px;background:rgba(255,255,255,0.14);border-bottom:1px solid rgba(255,255,255,0.22);cursor:grab;user-select:none}
.hym-hd-l{display:flex;align-items:center;gap:7px;font-weight:800;font-size:13.5px}
.hym-avatar{width:28px;height:28px;border-radius:50%;border:1.5px solid rgba(255,255,255,0.65);background-size:cover;background-position:center;background-color:rgba(255,255,255,0.25)}
.hym-hd-r{display:flex;align-items:center;gap:5px}
.hym-timer{background:rgba(255,255,255,0.18);border:1px solid rgba(255,255,255,0.4);padding:2px 8px;border-radius:999px;font-weight:700;font-size:10.5px}
.hym-ic{width:25px;height:25px;border-radius:50%;border:1px solid rgba(255,255,255,0.38);background:rgba(255,255,255,0.18);color:inherit;cursor:pointer;font-size:12px;display:flex;align-items:center;justify-content:center}
.hym-ic.active{background:#007aff;color:#fff;border-color:#007aff}
.hym-tabs{display:grid;grid-template-columns:1fr 1fr;gap:8px;padding:8px 12px;background:rgba(255,255,255,0.1);border-bottom:1px solid rgba(255,255,255,0.18)}
.hym-tab{padding:7px;border-radius:12px;border:1px solid rgba(255,255,255,0.25);background:rgba(255,255,255,0.15);font-weight:700;font-size:12px;cursor:pointer;color:inherit}
.hym-tab.on{background:rgba(52,199,89,0.88);color:#fff;border-color:rgba(52,199,89,0.95)}
.hym-body{flex:1;overflow:auto;padding:10px;display:flex;flex-direction:column;gap:8px}
.hym-card{background:rgba(255,255,255,0.16);border:1px solid rgba(255,255,255,0.28);border-radius:18px;padding:11px;display:flex;flex-direction:column;gap:7px;box-shadow:0 8px 24px rgba(0,0,0,0.14), inset 0 1px 0 rgba(255,255,255,0.25);backdrop-filter:blur(14px)}
.hym-btn{border:0;border-radius:13px;padding:9px 12px;font-weight:800;font-size:12px;cursor:pointer;color:#fff;background:linear-gradient(135deg,#ff6b6b,#ff8e53);width:100%;box-shadow:0 4px 12px rgba(0,0,0,0.22)}
.hym-btn.blue{background:linear-gradient(135deg,#007aff,#5856d6)}
.hym-btn.green{background:linear-gradient(135deg,#34c759,#28a745)}
.hym-btn.red{background:linear-gradient(135deg,#ff3b30,#dc2626)}
.hym-btn.soft{background:rgba(255,255,255,0.22);color:inherit;border:1px solid rgba(255,255,255,0.35);border-radius:11px;font-weight:700;font-size:11px;padding:7px 9px;box-shadow:none}
.hym-btn.soft.on{background:#007aff;color:#fff;border-color:#007aff}
.hym-inp,.hym-ta,.hym-sel{width:100%;padding:7px 9px;border-radius:11px;border:1px solid rgba(255,255,255,0.32);font:inherit;font-size:12px;background:rgba(0,0,0,0.2);color:inherit;box-sizing:border-box}
#${DOCK_ID} select option{background:#1e2230;color:#fff}
.hym-grid2{display:grid;grid-template-columns:1fr 1fr;gap:6px}
.hym-grid3{display:grid;grid-template-columns:repeat(3,1fr);gap:5px}
.hym-grid4{display:grid;grid-template-columns:repeat(4,1fr);gap:5px}
.hym-grid5{display:grid;grid-template-columns:repeat(5,1fr);gap:4px}
.hym-grid9{display:grid;grid-template-columns:repeat(9,1fr);gap:3px}
.hym-chip{padding:6px 2px;border-radius:10px;border:1px solid rgba(255,255,255,0.3);background:rgba(255,255,255,0.16);font-weight:800;font-size:11.5px;cursor:pointer;text-align:center;color:inherit}
.hym-chip.on{background:#007aff;color:#fff;border-color:#007aff}
.hym-lbl{font-size:11px;font-weight:700;opacity:.92;display:block;margin-bottom:2px}
.hym-ft{display:flex;justify-content:space-between;padding:6px 12px;background:rgba(255,255,255,0.12);border-top:1px solid rgba(255,255,255,0.18);font-size:10.5px;font-weight:600}
`;
  document.head.appendChild(st);

  const dock = document.createElement('div');
  dock.id = DOCK_ID;
  dock.innerHTML = `
<div class="hym-bglayer" id="hym-bglayer"></div>
<div class="hym-bgmesh" id="hym-bgmesh"></div>
<div class="hym-content">
  <div class="hym-hd" id="hym-hd">
    <div class="hym-hd-l">
      <div class="hym-avatar" id="hym-avatar"></div>
      <span id="hym-title">AL MUHID · ধাপ ১</span>
    </div>
    <div class="hym-hd-r">
      <span class="hym-timer" id="hym-timer">⏱ 00:00</span>
      <button class="hym-ic" id="hym-dec">−</button>
      <button class="hym-ic" id="hym-inc">+</button>
      <button class="hym-ic" id="hym-move">✥</button>
      <button class="hym-ic" id="hym-th">🎨</button>
      <button class="hym-ic" id="hym-clear-all" title="উইজার্ড বক্স ক্লিয়ার">🧹</button>
      <button class="hym-ic" id="hym-min">⌄</button>
      <button class="hym-ic" id="hym-close-app" title="এপ ক্লোজ" style="background:rgba(255,59,48,0.55)">✕</button>
    </div>
  </div>
  <div class="hym-tabs">
    <button class="hym-tab" id="tab-gen">থিম ও সেটিংস</button>
    <button class="hym-tab on" id="tab-auto">অটো-ফিল বোর্ড</button>
  </div>
  <div class="hym-body" id="hym-body"></div>
  <div class="hym-ft"><span id="hym-status">প্রস্তুত</span><span>AL MUHID · v17</span></div>
</div>`;
  document.body.appendChild(dock);
  const body = dock.querySelector('#hym-body'), title = dock.querySelector('#hym-title'), status = dock.querySelector('#hym-status'), timerEl = dock.querySelector('#hym-timer');

  const applyTheme = () => {
    const th = THEMES[cfg.theme] || THEMES.sunset;
    dock.querySelector('#hym-bgmesh').style.background = cfg.bgImg ? 'rgba(15,20,35,0.35)' : th.bg;
    const bgL = dock.querySelector('#hym-bglayer'), av = dock.querySelector('#hym-avatar');
    if (cfg.bgImg) { bgL.style.backgroundImage = `url(${cfg.bgImg})`; bgL.style.display = 'block'; av.style.backgroundImage = `url(${cfg.bgImg})`; }
    else { bgL.style.display = 'none'; av.style.backgroundImage = 'none'; }
    dock.style.color = cfg.theme === 'frost' && !cfg.bgImg ? '#1c1c1e' : '#ffffff';
  };
  applyTheme();
  let activeTab = 'auto', step = detectStep(), sec = 0;
  const stepNames = {1:'যাচাইকরণ',2:'ব্যক্তিগত',3:'ছবি',4:'যোগাযোগ',5:'প্রোগ্রাম',6:'ব্যাংক',7:'যোগ্যতা',8:'সদস্য ফরম',9:'অর্থ ব্যবহার'};
  setInterval(() => { sec++; timerEl.textContent = `⏱ ${String(Math.floor(sec/60)).padStart(2,'0')}:${String(sec%60).padStart(2,'0')}`; }, 1000);

  const stepBar = () => '<div class="hym-grid9">' + [1,2,3,4,5,6,7,8,9].map(i => `<button class="hym-chip ${step===i?'on':''}" data-step="${i}">${['১','২','৩','৪','৫','৬','৭','৮','৯'][i-1]}</button>`).join('') + '</div>';
  const optsHtml = (arr, sel) => arr.map(o => `<option ${sel===o?'selected':''}>${o}</option>`).join('');
  const nameOptsHtml = (selIdx) => (cfg.parsedDocs||[]).map((d, i) => `<option value="${i}" ${selIdx===i?'selected':''}>${d.bn || d.en || ('সদস্য ' + (i+1))}</option>`).join('');

  const renderSmartBoard = () => {
    const docs = cfg.parsedDocs || [];
    let cards = '';
    if (docs.length) {
      cards += `<div style="font-weight:800;font-size:12px">📋 সদস্য সিলেকশন (${docs.length} জন)</div>`;
      for (let i = 0; i < docs.length; i++) {
        const c = cfg.memberConfigs[i] || { nameIdx: i, relation: i===0?'নিজ':(i===1?'স্বামী':'পুত্র'), edu: EDU_OPTS[0], occ: i===0?'গৃহিণী':'বেকার', religion: cfg.rel||'ইসলাম', lit: 'কোনোটিই পারেন না' };
        if (i === 0) {
          cards += `<div class="hym-card"><b>সদস্য ১ (আবেদনকারী)</b>
            <label class="hym-lbl">নাম<select class="hym-sel" data-mc="0:nameIdx">${nameOptsHtml(c.nameIdx)}</select></label>
            <div class="hym-grid2">
              <label class="hym-lbl">শিক্ষা<select class="hym-sel" data-mc="0:edu">${optsHtml(EDU_OPTS, c.edu)}</select></label>
              <label class="hym-lbl">পেশা<select class="hym-sel" data-mc="0:occ">${optsHtml(OCC_OPTS, c.occ)}</select></label>
            </div>
            <div class="hym-grid2">
              <label class="hym-lbl">ধর্ম<select class="hym-sel" data-mc="0:religion">${optsHtml(RELIGION_OPTS, c.religion)}</select></label>
              <label class="hym-lbl">পড়তে/লিখতে<select class="hym-sel" data-mc="0:lit">${optsHtml(LIT_OPTS, c.lit)}</select></label>
            </div></div>`;
        } else {
          const relList = REL_OPTS.filter(x => x !== 'নিজ');
          const relSel = c.relation || (i===1 ? 'স্বামী' : 'পুত্র');
          cards += `<div class="hym-card"><b>সদস্য ${en2bn(i+1)}</b>
            <label class="hym-lbl">নাম<select class="hym-sel" data-mc="${i}:nameIdx">${nameOptsHtml(c.nameIdx)}</select></label>
            <label class="hym-lbl">আবেদনকারীর সাথে সম্পর্ক<select class="hym-sel" data-mc="${i}:relation">${optsHtml(relList, relSel)}</select></label>
            <div class="hym-grid2">
              <label class="hym-lbl">শিক্ষা<select class="hym-sel" data-mc="${i}:edu">${optsHtml(EDU_OPTS, c.edu)}</select></label>
              <label class="hym-lbl">পেশা<select class="hym-sel" data-mc="${i}:occ">${optsHtml(OCC_OPTS, c.occ)}</select></label>
            </div></div>`;
        }
      }
      cards += `<button class="hym-btn green" id="hym-confirm-family">✅ কনফার্ম ও সদস্য কার্ডে অটোফিল</button>`;
    }
    return `
      <div class="hym-card">
        <div style="display:flex;justify-content:space-between;align-items:center">
          <b>🧠 স্মার্ট ফ্যামিলি স্ক্যান ডায়ালগ</b>
          <button class="hym-btn soft" id="hym-copy-ai" style="width:auto">AI Prompt কপি</button>
        </div>
        <label class="hym-lbl">OCR/AI আউটপুট পেস্ট করুন ([MEMBER-1]...):
          <textarea id="hym-ocr-ta" class="hym-ta" rows="3" placeholder="[MEMBER-1] ... [/MEMBER-1]">${cfg.ocrInput||''}</textarea>
        </label>
        <button class="hym-btn blue" id="hym-submit-ocr">📥 সাবমিট (সদস্য কার্ড তৈরি করুন)</button>
      </div>
      ${cards}`;
  };

  const renderLinkedBoxes = () => `
    <div class="hym-card">
      <b>🔗 সব ধাপের লিংকড কনফিগারেশন</b>
      <div class="hym-grid2">
        <label class="hym-lbl">ওয়ার্ড (ধাপ ৪)
          <select class="hym-sel" data-cfg="ward">
            ${[1,2,3,4,5,6,7,8,9].map(i => { const v = `ওয়ার্ড নং ০${i}`; return `<option ${cfg.ward===v?'selected':''}>${v}</option>`; }).join('')}
          </select>
        </label>
        <label class="hym-lbl">পোস্ট কোড<input class="hym-inp" data-cfg="post" value="${cfg.post}"></label>
      </div>
      <div class="hym-grid2">
        <label class="hym-lbl">পুরুষ সদস্য<input class="hym-inp" data-cfg="maleCount" value="${cfg.maleCount}"></label>
        <label class="hym-lbl">নারী সদস্য<input class="hym-inp" data-cfg="femaleCount" value="${cfg.femaleCount}"></label>
      </div>
      <div class="hym-grid3">
        <label class="hym-lbl">মোট সদস্য<input class="hym-inp" data-cfg="totalMembers" value="${cfg.totalMembers}"></label>
        <label class="hym-lbl">&lt;১৮ সদস্য<input class="hym-inp" data-cfg="childUnder18" value="${cfg.childUnder18}"></label>
        <label class="hym-lbl">রুম<input class="hym-inp" data-cfg="roomCount" value="${cfg.roomCount}"></label>
      </div>
      <div class="hym-grid2">
        <label class="hym-lbl">খানাপ্রধান শিক্ষা<input class="hym-inp" data-cfg="headEdu" value="${cfg.headEdu}"></label>
        <label class="hym-lbl">স্বামীর শিক্ষা<input class="hym-inp" data-cfg="spouseEdu" value="${cfg.spouseEdu}"></label>
      </div>
      <div class="hym-grid3">
        <button class="hym-btn soft ${cfg.floor==='ঢালাই'?'on':''}" data-floor="ঢালাই">ঢালাই</button>
        <button class="hym-btn soft ${cfg.floor==='মাটি'?'on':''}" data-floor="মাটি">মাটি</button>
        <button class="hym-btn soft ${cfg.floor==='উভয়'?'on':''}" data-floor="উভয়">উভয়</button>
      </div>
      <label class="hym-lbl">মোবাইল ব্যাংকিং
        <select class="hym-sel" data-cfg="mfs">
          ${['কোন হিসাব খোলা নাই','বিকাশ','নগদ','রকেট','উপায়','এমক্যাশ'].map(o => `<option ${cfg.mfs===o?'selected':''}>${o}</option>`).join('')}
        </select>
      </label>
      <button class="hym-btn green" id="apply-linked">🔄 কনফিগারেশন প্রয়োগ করুন</button>
    </div>`;

  const renderAuto = () => {
    let inner = renderSmartBoard() + renderLinkedBoxes();
    inner += `
      <div class="hym-card">
        <div style="display:flex;justify-content:space-between;align-items:center">
          <b>⚡ ধাপ ${['১','২','৩','৪','৫','৬','৭','৮','৯'][step-1]} · ${stepNames[step]||''}</b>
          <button class="hym-btn soft ${cfg.autoSync?'on':''}" id="toggle-sync" style="width:auto">${cfg.autoSync?'অটো-সিঙ্ক: ON':'অটো-সিঙ্ক: OFF'}</button>
        </div>
        <button class="hym-btn" id="fill-current">⚡ এই ধাপ ফিল করুন</button>
        ${step === 8 ? '<button class="hym-btn green" id="fill-members-direct">🟢 সব সদস্য কার্ডে অটোফিল করুন</button>' : ''}
        <div class="hym-grid2" style="margin-top:4px">
          <button class="hym-btn soft" id="hym-clear-box" style="background:rgba(255,149,0,0.35)">🧹 উইজার্ড বক্স ক্লিয়ার</button>
          <button class="hym-btn red" id="hym-close-btn">✕ এপ ক্লোজ</button>
        </div>
      </div>`;
    return stepBar() + inner;
  };

  const renderGen = () => `
    <div class="hym-card">
      <b>🎨 গ্লাস থিম ও ব্লার ছবি</b>
      <div class="hym-grid2">
        <button class="hym-btn soft ${cfg.theme==='sunset'?'on':''}" data-theme="sunset">Glassy Sunset</button>
        <button class="hym-btn soft ${cfg.theme==='violet'?'on':''}" data-theme="violet">Glassy Violet</button>
        <button class="hym-btn soft ${cfg.theme==='carbon'?'on':''}" data-theme="carbon">Carbon Glass</button>
        <button class="hym-btn soft ${cfg.theme==='frost'?'on':''}" data-theme="frost">Frost Light</button>
      </div>
      <label class="hym-lbl">🖼️ ব্লার ব্যাকগ্রাউন্ড ছবি:
        <input type="file" id="hym-bg-file" accept="image/*" class="hym-inp" style="padding:4px">
      </label>
      ${cfg.bgImg ? `<button class="hym-btn soft" id="hym-bg-clear">ব্যাকগ্রাউন্ড ছবি মুছুন</button>` : ''}
      <label class="hym-lbl">বিভাগ<input class="hym-inp" data-cfg="div" value="${cfg.div}"></label>
      <label class="hym-lbl">জেলা<input class="hym-inp" data-cfg="dist" value="${cfg.dist}"></label>
      <label class="hym-lbl">উপজেলা<input class="hym-inp" data-cfg="upazila" value="${cfg.upazila}"></label>
      <label class="hym-lbl">পৌরসভা<input class="hym-inp" data-cfg="pourashava" value="${cfg.pourashava}"></label>
      <label class="hym-lbl">ব্যাংক শাখা<input class="hym-inp" data-cfg="branch" value="${cfg.branch}"></label>
      <button class="hym-btn green" id="save-cfg">সেট করুন</button>
      <div class="hym-grid2" style="margin-top:4px">
        <button class="hym-btn soft" id="hym-clear-box2" style="background:rgba(255,149,0,0.35)">🧹 উইজার্ড বক্স ক্লিয়ার</button>
        <button class="hym-btn red" id="hym-close-btn2">✕ এপ ক্লোজ</button>
      </div>
    </div>`;

  const clearWizardBox = () => {
    cfg.ocrInput = '';
    cfg.parsedDocs = [];
    cfg.memberConfigs = [];
    cfg.members = {};
    cfg.maleCount = '';
    cfg.femaleCount = '';
    cfg.totalMembers = '০';
    cfg.childUnder18 = '০';
    saveCfg();
    render();
    status.textContent = '🧹 উইজার্ড বক্স ও ডেটা ক্লিয়ার হয়েছে';
  };

  const bind = () => {
    body.querySelectorAll('[data-step]').forEach(b => b.onclick = () => { cfg.manualStep = +b.dataset.step; step = cfg.manualStep; saveCfg(); render(); });
    body.querySelectorAll('[data-floor]').forEach(b => b.onclick = () => { cfg.floor = b.dataset.floor; saveCfg(); render(); });
    body.querySelectorAll('[data-theme]').forEach(b => b.onclick = () => { cfg.theme = b.dataset.theme; saveCfg(); applyTheme(); render(); });

    const bgFile = body.querySelector('#hym-bg-file');
    if (bgFile) bgFile.onchange = e => {
      const f = e.target.files && e.target.files[0]; if (!f) return;
      const r = new FileReader();
      r.onload = () => {
        const img = new Image();
        img.onload = () => {
          const cv = document.createElement('canvas'), maxW = 600, scale = Math.min(1, maxW / img.width);
          cv.width = Math.round(img.width * scale); cv.height = Math.round(img.height * scale);
          cv.getContext('2d').drawImage(img, 0, 0, cv.width, cv.height);
          cfg.bgImg = cv.toDataURL('image/jpeg', 0.72);
          saveCfg(); applyTheme(); render();
        };
        img.src = r.result;
      };
      r.readAsDataURL(f);
    };
    const bgClr = body.querySelector('#hym-bg-clear');
    if (bgClr) bgClr.onclick = () => { cfg.bgImg = ''; saveCfg(); applyTheme(); render(); };

    const ota = body.querySelector('#hym-ocr-ta'); if (ota) ota.oninput = () => { cfg.ocrInput = ota.value; saveCfg(); };
    const cai = body.querySelector('#hym-copy-ai'); if (cai) cai.onclick = () => { navigator.clipboard.writeText(AI_PROMPT); status.textContent = 'AI Prompt কপি হয়েছে'; };
    const sub = body.querySelector('#hym-submit-ocr'); if (sub) sub.onclick = () => {
      if (ota) cfg.ocrInput = ota.value;
      const docs = parseAllOcr(cfg.ocrInput);
      cfg.parsedDocs = docs;
      cfg.memberConfigs = docs.map((d, i) => ({
        nameIdx: i, relation: i === 0 ? 'নিজ' : (i === 1 ? 'স্বামী' : 'পুত্র'),
        edu: EDU_OPTS[0], occ: i === 0 ? 'গৃহিণী' : 'বেকার',
        religion: i === 0 ? (cfg.rel || 'ইসলাম') : (cfg.memberConfigs[0]?.religion || 'ইসলাম'),
        lit: LIT_OPTS[0]
      }));
      buildFamilyFromConfigs();
      saveCfg(); render();
      status.textContent = `✅ ${docs.length} জন সদস্য তৈরি হয়েছে`;
    };

    body.querySelectorAll('[data-mc]').forEach(el => el.onchange = () => {
      const [idxStr, key] = el.dataset.mc.split(':');
      const i = +idxStr;
      if (!cfg.memberConfigs[i]) cfg.memberConfigs[i] = {};
      cfg.memberConfigs[i][key] = key === 'nameIdx' ? +el.value : el.value;
      if (key === 'edu') cfg.memberConfigs[i].lit = getLitFromEdu(el.value);
      if (i === 0 && key === 'religion') cfg.memberConfigs.forEach(c => c.religion = el.value);
      buildFamilyFromConfigs(); saveCfg(); render();
    });

    const cf = body.querySelector('#hym-confirm-family'); if (cf) cf.onclick = async () => {
      buildFamilyFromConfigs(); render();
      if (detectStep() === 8) {
        status.textContent = '⏳ সদস্য কার্ডে ফিল হচ্ছে...';
        const c = await fillAllMembers();
        status.textContent = `✅ ${c} জন সদস্য কার্ডে ফিল হয়েছে`;
      } else {
        status.textContent = '✅ সদস্য ডেটা প্রস্তুত হয়েছে';
      }
    };

    const appLink = body.querySelector('#apply-linked'); if (appLink) appLink.onclick = () => {
      buildFamilyFromConfigs(); render();
      status.textContent = '✅ সব ধাপের কনফিগ লিংক হয়েছে';
    };

    const ts = body.querySelector('#toggle-sync'); if (ts) ts.onclick = () => {
      cfg.autoSync = !cfg.autoSync; saveCfg(); render();
      status.textContent = cfg.autoSync ? 'অটো-সিঙ্ক চালু' : 'অটো-সিঙ্ক বন্ধ';
    };

    const fc = body.querySelector('#fill-current'); if (fc) fc.onclick = async () => {
      status.textContent = '⏳ ফিল হচ্ছে...';
      await fillCurrentStep();
      status.textContent = `✅ ধাপ ${step} ফিল সম্পন্ন`;
    };

    const fmd = body.querySelector('#fill-members-direct'); if (fmd) fmd.onclick = async () => {
      status.textContent = '⏳ সব সদস্য কার্ডে ফিল হচ্ছে...';
      const c = await fillAllMembers();
      status.textContent = `✅ ${c} জন সদস্য কার্ডে ফিল হয়েছে`;
    };

    const clr1 = body.querySelector('#hym-clear-box'); if (clr1) clr1.onclick = clearWizardBox;
    const clr2 = body.querySelector('#hym-clear-box2'); if (clr2) clr2.onclick = clearWizardBox;
    const cls1 = body.querySelector('#hym-close-btn'); if (cls1) cls1.onclick = () => { dock.style.display = 'none'; };
    const cls2 = body.querySelector('#hym-close-btn2'); if (cls2) cls2.onclick = () => { dock.style.display = 'none'; };

    body.querySelectorAll('[data-cfg]').forEach(i => i.oninput = i.onchange = () => { cfg[i.dataset.cfg] = i.value; saveCfg(); });
    const sv = body.querySelector('#save-cfg'); if (sv) sv.onclick = () => { saveCfg(); render(); status.textContent = 'সেভ হয়েছে'; };
  };

  const render = () => {
    title.textContent = `AL MUHID · ধাপ ${['১','২','৩','৪','৫','৬','৭','৮','৯'][step-1]||step} · ${stepNames[step]||''}`;
    body.innerHTML = activeTab === 'auto' ? renderAuto() : renderGen();
    bind();
  };

  let lastAutoStep = step, autoBusy = false;
  setInterval(async () => {
    const detected = detectStep();
    if (detected !== lastAutoStep) {
      lastAutoStep = detected;
      cfg.activeStep = detected;
      cfg.manualStep = 0;
      step = detected;
      saveCfg();
      render();
      status.textContent = `🔍 ধাপ ${step} (${stepNames[step]||''}) শনাক্ত`;
      if (cfg.autoSync && detected !== 3 && !autoBusy) {
        autoBusy = true;
        status.textContent = `⚡ ধাপ ${step} অটো-ফিল হচ্ছে...`;
        await wait(650);
        try { await fillCurrentStep(); status.textContent = `✅ ধাপ ${step} অটো-ফিল সম্পন্ন`; } catch {}
        autoBusy = false;
      }
    }
  }, 1000);

  dock.querySelector('#tab-gen').onclick = () => { activeTab = 'gen'; render(); };
  dock.querySelector('#tab-auto').onclick = () => { activeTab = 'auto'; render(); };
  dock.querySelector('#hym-th').onclick = () => {
    const keys = Object.keys(THEMES);
    cfg.theme = keys[(keys.indexOf(cfg.theme) + 1) % keys.length];
    saveCfg(); applyTheme();
  };
  dock.querySelector('#hym-clear-all').onclick = clearWizardBox;
  dock.querySelector('#hym-close-app').onclick = () => { dock.style.display = 'none'; };

  let w = 440, h = 640;
  dock.querySelector('#hym-inc').onclick = () => { w = Math.min(650, w+40); h = Math.min(790, h+40); dock.style.width = w+'px'; dock.style.height = h+'px'; };
  dock.querySelector('#hym-dec').onclick = () => { w = Math.max(300, w-40); h = Math.max(300, h-40); dock.style.width = w+'px'; dock.style.height = h+'px'; };
  let min = false;
  dock.querySelector('#hym-min').onclick = () => { min = !min; body.style.display = min?'none':'flex'; dock.querySelector('.hym-tabs').style.display = min?'none':'grid'; dock.querySelector('.hym-ft').style.display = min?'none':'flex'; dock.style.height = min?'48px':h+'px'; };

  let mv = false, drag = 0, dx = 0, dy = 0;
  const mvBtn = dock.querySelector('#hym-move');
  mvBtn.onclick = () => { mv = !mv; mvBtn.classList.toggle('active', mv); status.textContent = mv ? 'মুভ মোড অন' : 'মুভ মোড অফ'; };
  const sDrag = e => {
    if (!mv && !e.target.closest('#hym-hd')) return;
    drag = 1;
    const x = e.touches ? e.touches[0].clientX : e.clientX;
    const y = e.touches ? e.touches[0].clientY : e.clientY;
    dx = x - dock.offsetLeft; dy = y - dock.offsetTop;
  };
  const dDrag = e => {
    if (!drag) return;
    const x = e.touches ? e.touches[0].clientX : e.clientX;
    const y = e.touches ? e.touches[0].clientY : e.clientY;
    dock.style.left = Math.max(0, x-dx)+'px'; dock.style.top = Math.max(0, y-dy)+'px';
    dock.style.right = 'auto'; dock.style.bottom = 'auto';
  };
  dock.addEventListener('mousedown', sDrag); document.addEventListener('mousemove', dDrag); document.addEventListener('mouseup', () => drag = 0);
  dock.addEventListener('touchstart', sDrag, { passive: true }); document.addEventListener('touchmove', dDrag, { passive: true }); document.addEventListener('touchend', () => drag = 0);

  render();
})();
