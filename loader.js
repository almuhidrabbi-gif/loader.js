(() => {
  'use strict';
  const DOCK_ID = 'al-muhid-dock';
  const old = document.getElementById(DOCK_ID);
  if (old) { old.style.display = 'flex'; return; }

  const CFG_KEY = 'al_muhid_cfg_v13';
  const DEF = {
    theme: 'sunset',
    bgImg: '',
    autoSync: true,
    post: '2270', addr: '',
    div: 'ময়মনসিংহ', dist: 'ময়মনসিংহ', upazila: 'গৌরীপুর',
    areaType: 'উপজেলা', subLoc: 'পৌরসভা', pourashava: 'GAURIPUR PAURASHAVA',
    mar: 'বিবাহিত', rel: 'ইসলাম', own: 'নিজস্ব', bank: 'সোনালী ব্যাংক', branch: 'গৌরীপুর শাখা',
    mfs: 'কোন হিসাব খোলা নাই', floor: 'ঢালাই', ward: 'ওয়ার্ড নং ০৫',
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

  const fireAll = e => ['focus','input','change','blur'].forEach(t => {
    try { e.dispatchEvent(new Event(t, { bubbles: true, composed: true })); } catch {}
  });

  const setText = (e, v) => {
    if (!e || v === undefined || v === null || v === '') return false;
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

  const setDrop = async (e, target) => {
    if (!e || !target) return false;
    const trg = norm(target);
    if (e.tagName === 'SELECT') {
      const o = [...e.options].find(x => norm(x.textContent).includes(trg) || trg.includes(norm(x.textContent)));
      if (o) { e.value = o.value; fireAll(e); return true; }
      return false;
    }
    try {
      e.scrollIntoView({ block: 'center' });
      const clickEl = e.closest('[class*="control"],[class*="select"]') || e;
      ['mousedown','mouseup','click'].forEach(ev => clickEl.dispatchEvent(new MouseEvent(ev, { bubbles: true, cancelable: true })));
      e.focus(); e.click();
    } catch {}
    await wait(260);
    const opts = [...document.querySelectorAll('[role="option"], li, [class*="option"], .dropdown-item, div, span')].filter(el => {
      if (!isVis(el) || el.closest('#' + DOCK_ID)) return false;
      if (el.querySelector('input,select,textarea,li,[role="option"]')) return false;
      const tx = norm(el.innerText || '');
      return tx && tx.length > 0 && tx.length < 85 && (tx === trg || tx.includes(trg) || trg.includes(tx));
    });
    if (opts.length) {
      opts.sort((a, b) => (a.innerText || '').length - (b.innerText || '').length);
      ['mouseover','mousedown','mouseup','click'].forEach(ev => opts[0].dispatchEvent(new MouseEvent(ev, { bubbles: true, cancelable: true })));
      await wait(90);
      return true;
    }
    setText(e, target);
    await wait(150);
    return false;
  };

  const pickCheck = lbl => {
    const t = norm(lbl);
    const labels = [...document.querySelectorAll('label,span,td,div')].filter(x => isVis(x) && !x.closest('#'+DOCK_ID) && norm(x.innerText).includes(t) && norm(x.innerText).length < 90);
    for (const l of labels) {
      const c = l.querySelector('input[type="checkbox"]') || l.closest('label,div,td')?.querySelector('input[type="checkbox"]');
      if (c && !c.checked) { c.click(); fireAll(c); return true; }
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
      if (/পিতা|father/i.test(l)) { if (/[\u0980-\u09FF]/.test(val)) out.faBn = val; else out.faEn = val; }
      else if (/মাতা|mother/i.test(l)) { if (/[\u0980-\u09FF]/.test(val)) out.moBn = val; else out.moEn = val; }
      else if (/নাম|name/i.test(l) && !/পিতা|মাতা|father|mother/i.test(l)) {
        if (/[\u0980-\u09FF]/.test(val)) out.bn = val; else out.en = val;
      }
    }
    if (!out.bn) { const b = lines.find(l => /[\u0980-\u09FF]{3,}/.test(l) && !/পিতা|মাতা|নাম|ঠিকানা/i.test(l)); if (b) out.bn = b.replace(/^(নাম|name)[:：\s]*/i, '').trim(); }
    if (!out.en) { const e = lines.find(l => /^[A-Za-z\s.]{4,}$/.test(l)); if (e) out.en = e.trim(); }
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

  const getLitFromEdu = edu => {
    if (!edu || /নিরক্ষর|কোনো শিক্ষা/.test(edu)) return 'কোনোটিই পারেন না';
    return 'পড়তে ও লিখতে পারেন';
  };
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
    const members = { 1:{}, 2:{}, 3:{}, 4:{}, 5:{} };
    const appReligion = cfgs[0]?.religion || cfg.rel || 'ইসলাম';
    let hasHusband = false, husbandCfg = null, husbandDoc = null;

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
      if (/স্বামী/.test(c.relation || '')) { hasHusband = true; husbandCfg = c; husbandDoc = doc; }

      const edu = c.edu || EDU_OPTS[0];
      const lit = c.lit || getLitFromEdu(edu);
      const occ = c.occ || (idx === 1 ? 'গৃহিণী' : 'বেকার');
      const stu = (/ছাত্র|ছাত্রী|শিক্ষার্থী/.test(occ) && (age === null || age <= 34)) ? 'হ্যাঁ' : 'না';

      let marital = 'বিবাহিত';
      if (idx === 1) marital = hasHusband ? 'বিবাহিত' : 'বিধবা';
      else if (/পুত্র|কন্যা|ছেলে|মেয়ে|সন্তান/.test(c.relation || '') || (age !== null && age < 18)) marital = 'অবিবাহিত';
      else marital = 'বিবাহিত';

      members[idx] = {
        bn: doc.bn || '', en: doc.en || '', nid: doc.nid || '', dob: doc.dob || '',
        faBn: doc.faBn || '', faEn: doc.faEn || '', moBn: doc.moBn || '', moEn: doc.moEn || '',
        gender, age, idType: doc.idType || '1',
        rel: c.relation || (idx === 1 ? 'নিজ' : ''),
        religion: appReligion, marital, edu, lit, occ, stu,
        health: (age !== null && age < 5) ? 'সম্পূর্ণ অক্ষম' : 'কর্মক্ষম',
        income: ''
      };
    });

    if (members[1]) members[1].marital = hasHusband ? 'বিবাহিত' : 'বিধবা';

    const app = members[1];
    [2,3,4,5].forEach(i => {
      const m = members[i]; if (!m || !m.bn) return;
      if (/পুত্র|কন্যা|ছেলে|মেয়ে|সন্তান/.test(m.rel)) {
        if (husbandDoc) {
          if (app.gender === 'নারী') {
            m.moBn = app.bn; m.faBn = husbandDoc.bn || m.faBn;
            m.moEn = app.en; m.faEn = husbandDoc.en || m.faEn;
          } else {
            m.faBn = app.bn; m.moBn = husbandDoc.bn || m.moBn;
            m.faEn = app.en; m.moEn = husbandDoc.en || m.moEn;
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
        m.income = '';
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
    cfg.spouseEdu = hasHusband && husbandCfg ? eduToStep7(husbandCfg.edu) : 'স্বামী নেই/ প্রযোজ্য নয়';

    saveCfg();
  };
  const getInputsByStepSection = (step, expectedCount) => {
    const headerMap = {
      1: ['যাচাইকরণ'],
      2: ['ব্যক্তিগত তথ্য'],
      4: ['যোগাযোগের তথ্য'],
      5: ['ফ্যামিলি কার্ড অনুযায়ী বিস্তারিত'],
      6: ['ব্যাংক/এমএফএস', 'ব্যাংক তথ্য'],
      7: ['যোগ্যতার অন্যান্য তথ্য'],
      8: ['সদস্য - ১', 'সদস্য - ২', 'সদস্য ১'],
      9: ['অর্থ ব্যবহার']
    };
    const keys = headerMap[step] || [];
    const heads = [...document.querySelectorAll('h1,h2,h3,h4,h5,h6,div,span,p,strong')].filter(el => {
      if (!isVis(el) || el.closest('#' + DOCK_ID)) return false;
      const t = norm(el.innerText || '');
      return t.length > 0 && t.length < 55 && keys.some(k => t.includes(norm(k)));
    });
    // সবচেয়ে নিচের/সঠিক হেডার নেওয়া
    const head = heads[heads.length - 1];
    if (head) {
      let cont = head.parentElement;
      let guard = 0;
      while (cont && cont.querySelectorAll('input[type="text"],input[type="number"],select').length < expectedCount && guard < 6) {
        cont = cont.parentElement; guard++;
      }
      if (cont) {
        const vis = [...cont.querySelectorAll('input[type="text"],input[type="number"],select')].filter(el => isVis(el) && !el.closest('#' + DOCK_ID));
        if (vis.length >= expectedCount - 2) return vis;
      }
    }
    // ফলব্যাক: পুরো পেজ থেকে `ভাতা কার্যক্রম` বাদ দিয়ে
    const all = [...document.querySelectorAll('input[type="text"],input[type="number"],select')].filter(el => {
      if (!isVis(el) || el.closest('#' + DOCK_ID)) return false;
      const lb = norm(el.placeholder || el.value || '');
      if (/ফ্যামিলি কার্ড|ভাতা কার্যক্রম/.test(lb)) return false;
      return true;
    });
    return all;
  };

  const detectStep = () => {
    const T = document.body.innerText || '';
    if (/যাচাইকরণ/.test(T) && /জাতীয় পরিচিতি নম্বর/.test(T)) return 1;
    if (/পিতার নাম \(বাংলা\)/.test(T) && /বৈবাহিক অবস্থা/.test(T)) return 2;
    if (/ছবি/.test(T) && /সনাক্তকরণ/.test(T)) return 3;
    if (/যোগাযোগের তথ্য/.test(T) && /পোস্ট কোড/.test(T)) return 4;
    if (/পরিবারে পুরুষ সদস্য/.test(T) && /হিজড়া সদস্য/.test(T)) return 5;
    if (/ব্যাংক/.test(T) && /শাখা/.test(T)) return 6;
    if (/নৃগোষ্ঠী/.test(T) && /রান্নাঘর/.test(T)) return 7;
    if (/সদস্য\s*[-–]?\s*[১1]/.test(T) && /জীবিকা|পেশা/.test(T)) return 8;
    if (/অর্থ ব্যবহার/.test(T)) return 9;
    return cfg.activeStep || 1;
  };

  const fillStep1 = async () => {
    const m = cfg.members[1] || {};
    const inp = getInputsByStepSection(1, 5);
    // রেডিও: এনআইডি (val=1)
    const r = [...document.querySelectorAll('input[type="radio"]')].find(x => isVis(x) && !x.closest('#'+DOCK_ID) && x.value === '1');
    if (r && !r.checked) { r.click(); fireAll(r); }
    if (m.bn && inp[0]) setText(inp[0], m.bn);
    if (m.en && inp[1]) setText(inp[1], m.en);
    if (m.nid && inp[2]) setText(inp[2], m.nid);
    if (m.dob && inp[3]) setText(inp[3], m.dob);
    if (inp[4]) await setDrop(inp[4], m.gender || 'নারী');
  };

  const fillStep2 = async () => {
    const m = cfg.members[1] || {};
    const inp = getInputsByStepSection(2, 9);
    if (m.faBn && inp[0]) setText(inp[0], m.faBn);
    if (m.faEn && inp[1]) setText(inp[1], m.faEn);
    if (m.moBn && inp[2]) setText(inp[2], m.moBn);
    if (m.moEn && inp[3]) setText(inp[3], m.moEn);
    // inp[4] = মোবাইল (ম্যানুয়াল, ফাঁকা রাখা হবে)
    await wait(100);
    if (inp[5]) await setDrop(inp[5], m.marital || cfg.mar);
    await wait(160);
    if (inp[6]) await setDrop(inp[6], m.religion || cfg.rel);
    if (inp[7] && !inp[7].value.trim()) setText(inp[7], 'বাংলাদেশী');
    if (inp[8] && m.age && !inp[8].value.trim()) setText(inp[8], String(m.age));
  };

  const fillStep4 = async () => {
    const inp = getInputsByStepSection(4, 8);
    const vals = [cfg.div, cfg.dist, cfg.areaType, cfg.upazila, cfg.subLoc, cfg.pourashava, cfg.ward];
    for (let i = 0; i < vals.length; i++) {
      if (inp[i]) { await setDrop(inp[i], vals[i]); await wait(180); }
    }
    if (inp[7]) setText(inp[7], cfg.post || '2270');
    if (inp[8] && cfg.addr) setText(inp[8], cfg.addr); // না দিলে ম্যানুয়াল ফাঁকা থাকবে
  };

  const fillStep5 = async () => {
    const inp = getInputsByStepSection(5, 8);
    const vals = [cfg.maleCount || '১', cfg.femaleCount || '১', '০', 'না', cfg.mfs || 'কোন হিসাব খোলা নাই', '০', '০', '০'];
    for (let i = 0; i < vals.length; i++) {
      if (inp[i]) { await setDrop(inp[i], vals[i]); await wait(180); }
    }
  };

  const fillStep6 = async () => {
    const inp = getInputsByStepSection(6, 2);
    if (inp[0]) await setDrop(inp[0], cfg.own || 'নিজস্ব');
    await wait(150);
    if (inp[1]) await setDrop(inp[1], cfg.branch || 'গৌরীপুর শাখা');
  };

  const fillStep7 = async () => {
    const inp = getInputsByStepSection(7, 20);
    const vals = [
      'না',
      'জেলা পৌরসভা/উপজেলার পৌরসভা/যে কোন পৌরসভায়',
      'নিজস্ব',
      cfg.totalMembers || '৩',
      cfg.childUnder18 || '০',
      cfg.headAge || '৪১-৫৯ বছর',
      cfg.headEdu || 'নিরক্ষর',
      cfg.spouseEdu || 'স্বামী নেই/ প্রযোজ্য নয়',
      'না', 'না',
      'টিন/কাঠ', 'টিন/কাঠের', 'টিউবওয়েল',
      'খড়/পাতা/তুষ/ভুষি', '০ কেজি',
      'স্যানিটারি/ উন্নত ল্যাট্রিন', 'জাতীয় গ্রিড',
      '০.৫০ একর বা তার কম', 'না', 'অকৃষি খাতে শ্রম', '০ কেজি',
      en2bn(cfg.roomCount || '১')
    ];
    for (let i = 0; i < vals.length && i < inp.length; i++) {
      if (inp[i]) { await setDrop(inp[i], vals[i]); await wait(150); }
    }
    if (cfg.floor === 'ঢালাই' || cfg.floor === 'উভয়') pickCheck('ঢালাই');
    if (cfg.floor === 'মাটি' || cfg.floor === 'উভয়') pickCheck('মাটি');
    ['মোবাইল ফোন', 'বৈদ্যুতিক পাখা', 'খাট', 'টিউবওয়েল'].forEach(k => pickCheck(k));
  };

  const fillStep9 = async () => {
    const nums = [...document.querySelectorAll('input[type="number"]')].filter(el => isVis(el) && !el.closest('#' + DOCK_ID));
    const vals = [1200, 200, 0, 300, 500, 0, 200, 100, 0];
    for (let i = 0; i < vals.length && i < nums.length; i++) {
      setText(nums[i], String(vals[i]));
      await wait(90);
    }
  };
  const getMemberCardInputs = idx => {
    const bnList = ['১','২','৩','৪','৫'];
    const bn = bnList[idx - 1];
    const allHeads = [...document.querySelectorAll('h1,h2,h3,h4,h5,h6,div,span,strong,p')].filter(el => {
      if (!isVis(el) || el.closest('#' + DOCK_ID)) return false;
      const t = norm(el.innerText || '');
      return t.length > 0 && t.length < 45 && new RegExp(`^সদস্য\\s*[-–]?\\s*[${bn}${idx}]`).test(t);
    });
    const targetHead = allHeads.find(el => new RegExp(`সদস্য\\s*[-–]?\\s*[${bn}${idx}]\\b`).test(norm(el.innerText||'')));
    if (!targetHead) return null;

    // পরবর্তী সদস্যের হেডার খুঁজে বাউন্ডারি তৈরি
    let nextHead = null;
    const all = [...document.querySelectorAll('h1,h2,h3,h4,h5,h6,div,span,strong,p')].filter(el => isVis(el) && !el.closest('#'+DOCK_ID));
    const startIdx = all.indexOf(targetHead);
    for (let i = startIdx + 1; i < all.length; i++) {
      const t = norm(all[i].innerText || '');
      if (t.length < 45 && /^সদস্য\s*[-–]?\s*[১২৩৪৫1-5]\b/.test(t)) { nextHead = all[i]; break; }
    }
    const inRange = el => {
      if (!isVis(el) || el.closest('#' + DOCK_ID)) return false;
      if (targetHead.compareDocumentPosition(el) & Node.DOCUMENT_POSITION_FOLLOWING) {
        if (!nextHead) return true;
        return !!(el.compareDocumentPosition(nextHead) & Node.DOCUMENT_POSITION_FOLLOWING);
      }
      return false;
    };
    const texts = [...document.querySelectorAll('input[type="text"],input[type="number"]')].filter(inRange);
    const radios = [...document.querySelectorAll('input[type="radio"]')].filter(inRange);
    return { texts, radios };
  };

  const fillMemberCard = async idx => {
    const found = getMemberCardInputs(idx);
    if (!found || !found.texts.length) return false;
    const { texts, radios } = found;
    const d = cfg.members[idx] || {};

    if (d.bn && texts[0]) setText(texts[0], d.bn);
    if (d.en && texts[1]) setText(texts[1], d.en);
    if (texts[2]) await setDrop(texts[2], d.rel || (idx === 1 ? 'নিজ' : 'পুত্র'));
    await wait(100);
    if (d.faBn && texts[3]) setText(texts[3], d.faBn);
    if (d.moBn && texts[4]) setText(texts[4], d.moBn);
    if (texts[5]) await setDrop(texts[5], d.gender || 'নারী');
    await wait(100);
    if (texts[6]) await setDrop(texts[6], d.marital || 'অবিবাহিত');
    await wait(100);
    if (texts[7]) await setDrop(texts[7], d.religion || cfg.rel);
    if (d.dob && texts[8]) setText(texts[8], d.dob);
    if (d.nid && texts[9]) setText(texts[9], d.nid);

    if (texts[10]) await setDrop(texts[10], d.lit || 'কোনোটিই পারেন না');
    await wait(90);
    if (texts[11]) await setDrop(texts[11], d.edu || 'নিরক্ষর/কোনো শিক্ষা প্রতিষ্ঠানে যায়নি');
    await wait(90);
    if (texts[12]) await setDrop(texts[12], d.occ || (idx === 1 ? 'গৃহিণী' : 'বেকার'));
    await wait(90);
    if (texts[13]) await setDrop(texts[13], d.health || 'কর্মক্ষম');
    // texts[14] = বার্ষিক আয় -> ম্যানুয়াল, ফাঁকা রাখা হবে

    const groups = [];
    radios.forEach(r => { if (r.name && !groups.includes(r.name)) groups.push(r.name); });
    if (groups.length) {
      const g0 = radios.filter(r => r.name === groups[0]);
      const idVal = d.idType || '1';
      const idR = g0.find(r => r.value === idVal) || g0[0];
      if (idR && !idR.checked) { idR.click(); fireAll(idR); }

      if (groups[1]) {
        const g1 = radios.filter(r => r.name === groups[1]);
        const wantVal = d.stu === 'হ্যাঁ' ? '1' : '0';
        const r1 = g1.find(r => r.value === wantVal) || g1[g1.length - 1];
        if (r1 && !r1.checked) { r1.click(); fireAll(r1); }
      }
      for (let gi = 2; gi < groups.length; gi++) {
        const gr = radios.filter(r => r.name === groups[gi]);
        const no = gr.find(r => r.value === '0') || gr[gr.length - 1];
        if (no && !no.checked) { no.click(); fireAll(no); }
      }
    }
    return true;
  };

  const fillAllMembers = async () => {
    buildFamilyFromConfigs();
    let count = 0;
    for (let i = 1; i <= 5; i++) {
      if (!cfg.members[i]?.bn && !cfg.members[i]?.en && i > 1) continue;
      const ok = await fillMemberCard(i);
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
      <button class="hym-ic" id="hym-dec" title="ছোট">−</button>
      <button class="hym-ic" id="hym-inc" title="বড়">+</button>
      <button class="hym-ic" id="hym-move" title="মুভ">✥</button>
      <button class="hym-ic" id="hym-th" title="থিম">🎨</button>
      <button class="hym-ic" id="hym-min" title="মিনিমাইজ">⌄</button>
    </div>
  </div>
  <div class="hym-tabs">
    <button class="hym-tab" id="tab-gen">থিম ও সেটিংস</button>
    <button class="hym-tab on" id="tab-auto">অটো-ফিল বোর্ড</button>
  </div>
  <div class="hym-body" id="hym-body"></div>
  <div class="hym-ft"><span id="hym-status">প্রস্তুত</span><span>AL MUHID · v13</span></div>
</div>`;
  document.body.appendChild(dock);
  const body = dock.querySelector('#hym-body'), title = dock.querySelector('#hym-title'), status = dock.querySelector('#hym-status'), timerEl = dock.querySelector('#hym-timer');
  const applyTheme = () => {
    const th = THEMES[cfg.theme] || THEMES.sunset;
    dock.querySelector('#hym-bgmesh').style.background = cfg.bgImg ? 'rgba(15,20,35,0.35)' : th.bg;
    const bgL = dock.querySelector('#hym-bglayer');
    const av = dock.querySelector('#hym-avatar');
    if (cfg.bgImg) {
      bgL.style.backgroundImage = `url(${cfg.bgImg})`;
      bgL.style.display = 'block';
      av.style.backgroundImage = `url(${cfg.bgImg})`;
    } else {
      bgL.style.display = 'none';
      av.style.backgroundImage = 'none';
    }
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
          cards += `
            <div class="hym-card">
              <b>সদস্য ১ (আবেদনকারী)</b>
              <label class="hym-lbl">নাম<select class="hym-sel" data-mc="0:nameIdx">${nameOptsHtml(c.nameIdx)}</select></label>
              <div class="hym-grid2">
                <label class="hym-lbl">শিক্ষা<select class="hym-sel" data-mc="0:edu">${optsHtml(EDU_OPTS, c.edu)}</select></label>
                <label class="hym-lbl">পেশা<select class="hym-sel" data-mc="0:occ">${optsHtml(OCC_OPTS, c.occ)}</select></label>
              </div>
              <div class="hym-grid2">
                <label class="hym-lbl">ধর্ম<select class="hym-sel" data-mc="0:religion">${optsHtml(RELIGION_OPTS, c.religion)}</select></label>
                <label class="hym-lbl">পড়তে/লিখতে<select class="hym-sel" data-mc="0:lit">${optsHtml(LIT_OPTS, c.lit)}</select></label>
              </div>
            </div>`;
        } else {
          const relList = REL_OPTS.filter(x => x !== 'নিজ');
          const relSel = c.relation || (i===1 ? 'স্বামী' : 'পুত্র');
          cards += `
            <div class="hym-card">
              <b>সদস্য ${en2bn(i+1)}</b>
              <label class="hym-lbl">নাম<select class="hym-sel" data-mc="${i}:nameIdx">${nameOptsHtml(c.nameIdx)}</select></label>
              <label class="hym-lbl">আবেদনকারীর সাথে সম্পর্ক<select class="hym-sel" data-mc="${i}:relation">${optsHtml(relList, relSel)}</select></label>
              <div class="hym-grid2">
                <label class="hym-lbl">শিক্ষা<select class="hym-sel" data-mc="${i}:edu">${optsHtml(EDU_OPTS, c.edu)}</select></label>
                <label class="hym-lbl">পেশা<select class="hym-sel" data-mc="${i}:occ">${optsHtml(OCC_OPTS, c.occ)}</select></label>
              </div>
            </div>`;
        }
      }
      cards += `<button class="hym-btn green" id="hym-confirm-family">✅ কনফার্ম ও লিংক করুন (মোট: ${cfg.totalMembers} · <১৮: ${cfg.childUnder18})</button>`;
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
        <label class="hym-lbl">পুরুষ সদস্য (ধাপ ৫)<input class="hym-inp" data-cfg="maleCount" value="${cfg.maleCount}"></label>
        <label class="hym-lbl">নারী সদস্য (ধাপ ৫)<input class="hym-inp" data-cfg="femaleCount" value="${cfg.femaleCount}"></label>
      </div>
      <div class="hym-grid3">
        <label class="hym-lbl">মোট সদস্য (ধাপ ৭)<input class="hym-inp" data-cfg="totalMembers" value="${cfg.totalMembers}"></label>
        <label class="hym-lbl">&lt;১৮ সদস্য<input class="hym-inp" data-cfg="childUnder18" value="${cfg.childUnder18}"></label>
        <label class="hym-lbl">রুম সংখ্যা<input class="hym-inp" data-cfg="roomCount" value="${cfg.roomCount}"></label>
      </div>
      <div class="hym-grid2">
        <label class="hym-lbl">খানাপ্রধান শিক্ষা<input class="hym-inp" data-cfg="headEdu" value="${cfg.headEdu}"></label>
        <label class="hym-lbl">স্বামীর শিক্ষা<input class="hym-inp" data-cfg="spouseEdu" value="${cfg.spouseEdu}"></label>
      </div>
      <div class="hym-grid2">
        <button class="hym-btn soft ${cfg.floor==='ঢালাই'?'on':''}" data-floor="ঢালাই">ফ্লোর: ঢালাই</button>
        <button class="hym-btn soft ${cfg.floor==='মাটি'?'on':''}" data-floor="মাটি">ফ্লোর: মাটি</button>
      </div>
      <label class="hym-lbl">মোবাইল ব্যাংকিং (ধাপ ৫)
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
        <button class="hym-btn green" id="fill-all-steps">🚀 সব সদস্য কার্ড ও বর্তমান ধাপ ফিল</button>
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
    </div>`;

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
          const cv = document.createElement('canvas');
          const maxW = 600, scale = Math.min(1, maxW / img.width);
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
      status.textContent = `✅ ${docs.length} জন সদস্য তৈরি ও লিংক হয়েছে`;
    };

    body.querySelectorAll('[data-mc]').forEach(el => el.onchange = () => {
      const [idxStr, key] = el.dataset.mc.split(':');
      const i = +idxStr;
      if (!cfg.memberConfigs[i]) cfg.memberConfigs[i] = {};
      cfg.memberConfigs[i][key] = key === 'nameIdx' ? +el.value : el.value;
      if (key === 'edu') cfg.memberConfigs[i].lit = getLitFromEdu(el.value);
      if (i === 0 && key === 'religion') cfg.memberConfigs.forEach(c => c.religion = el.value);
      buildFamilyFromConfigs();
      saveCfg(); render();
    });

    const cf = body.querySelector('#hym-confirm-family'); if (cf) cf.onclick = () => {
      buildFamilyFromConfigs(); render();
      status.textContent = `✅ লিংকড · মোট ${cfg.totalMembers} জন, <১৮: ${cfg.childUnder18} জন`;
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
    const fa = body.querySelector('#fill-all-steps'); if (fa) fa.onclick = async () => {
      status.textContent = '⏳ সব ধাপ ফিল হচ্ছে...';
      buildFamilyFromConfigs();
      if (detectStep() === 8) {
        const c = await fillAllMembers();
        status.textContent = `✅ ${c} জন সদস্য কার্ডে ফিল হয়েছে`;
      } else {
        await fillCurrentStep();
        status.textContent = `✅ ধাপ ${step} ফিল সম্পন্ন`;
      }
    };

    body.querySelectorAll('[data-cfg]').forEach(i => i.oninput = i.onchange = () => { cfg[i.dataset.cfg] = i.value; saveCfg(); });
    const sv = body.querySelector('#save-cfg'); if (sv) sv.onclick = () => { saveCfg(); render(); status.textContent = 'সেভ হয়েছে'; };
  };

  const render = () => {
    title.textContent = `AL MUHID · ধাপ ${['১','২','৩','৪','৫','৬','৭','৮','৯'][step-1]||step} · ${stepNames[step]||''}`;
    body.innerHTML = activeTab === 'auto' ? renderAuto() : renderGen();
    bind();
  };

  // SPA অটো-ডিটেকশন ও অটো-সিঙ্ক (পেজ রিলোড ছাড়াই ধাপ বদলালে কাজ করবে)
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
