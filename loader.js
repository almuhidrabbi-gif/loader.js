(() => {
  'use strict';
  const DOCK_ID = 'al-muhid-dock';
  const old = document.getElementById(DOCK_ID);
  if (old) { old.style.display = 'flex'; return; }

  const CFG_KEY = 'al_muhid_cfg_v7';
  const DEF = {
    post: '2270', div: 'ময়মনসিংহ', dist: 'ময়মনসিংহ', upazila: 'গৌরীপুর',
    areaType: 'উপজেলা', subLoc: 'পৌরসভা', pourashava: 'GAURIPUR PAURASHAVA',
    mar: 'বিবাহিত', rel: 'ইসলাম', own: 'নিজস্ব', branch: 'গৌরীপুর শাখা',
    mfs: 'কোন হিসাব খোলা নাই', floor: 'ঢালাই', ward: 'ওয়ার্ড নং ০১',
    maleCount: '১', femaleCount: '২', khanarMembers: '১', khanarChild: '১',
    nidText: '', memberTexts: { 1:'', 2:'', 3:'', 4:'', 5:'' },
    activeStep: 1, currentMemberTab: 1, manualStep: 0
  };
  let cfg = (() => { try { return { ...DEF, ...JSON.parse(localStorage.getItem(CFG_KEY) || '{}') }; } catch { return { ...DEF }; } })();
  if (!cfg.memberTexts) cfg.memberTexts = { 1:'', 2:'', 3:'', 4:'', 5:'' };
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
      const par = cur.parentElement; if (!par) break;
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

  const findEl = (keys, sel = 'input,textarea,select,[role="combobox"]', root = document) => {
    const ks = (Array.isArray(keys) ? keys : [keys]).map(cleanText);
    const all = [...root.querySelectorAll(sel)].filter(e => e.getClientRects().length > 0);
    let found = all.find(e => {
      const ls = getLabelText(e);
      return ks.some(k => ls.some(l => l.includes(k) || k.includes(l)));
    });
    if (found) return found;
    const cands = [...root.querySelectorAll('label,.form-label,span,p,div,legend,dt,th')].filter(e => {
      if (e.getClientRects().length === 0) return false;
      if (e.querySelector('input,select,textarea')) return false;
      const t = cleanText(e.innerText || '');
      return t && t.length < 120 && ks.some(k => t.includes(k) || k.includes(t));
    });
    for (const c of cands) {
      let cont = c.closest('.form-group,.mb-3,.field,div') || c.parentElement;
      if (cont) {
        const ctrl = cont.querySelector(sel); if (ctrl) return ctrl;
        let ns = c.nextElementSibling;
        if (ns) { const c2 = ns.matches(sel) ? ns : ns.querySelector(sel); if (c2) return c2; }
        let p2 = c.parentElement?.nextElementSibling;
        if (p2) { const c3 = p2.matches(sel) ? p2 : p2.querySelector(sel); if (c3) return c3; }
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
      ['input','change','blur'].forEach(t => { try { e.dispatchEvent(new Event(t, { bubbles: true, composed: true })); } catch {} });
      return true;
    } catch { return false; }
  };

  const parseNid = raw => {
    const txt = String(raw || '');
    const cl = bn2en(txt);
    const out = {};
    const nidM = cl.match(/\b\d{10,17}\b/); if (nidM) out.nid = nidM[0];
    const dobM = cl.match(/\b(\d{1,2})[\/\-\.](\d{1,2})[\/\-\.](\d{2,4})\b/);
    if (dobM) out.dob = `${dobM[1].padStart(2,'0')}/${dobM[2].padStart(2,'0')}/${dobM[3].length===2 ? '20'+dobM[3] : dobM[3]}`;
    if (out.dob) {
      const parts = out.dob.split('/');
      const y = +parts[2], m = +parts[1], d = +parts[0];
      const now = new Date();
      let age = now.getFullYear() - y;
      if (now.getMonth()+1 < m || (now.getMonth()+1 === m && now.getDate() < d)) age--;
      out.age = age;
    }
    const genderM = txt.match(/নারী|মহিলা|female|পুরুষ|male|ছেলে|মেয়ে/i);
    if (genderM) out.gender = /নারী|মহিলা|female|মেয়ে/i.test(genderM[0]) ? 'নারী' : 'পুরুষ';
    const lines = txt.split(/\r?\n/).map(x => x.trim()).filter(Boolean);
    for (const l of lines) {
      const val = l.split(/[:：]/).slice(1).join(':').trim();
      if (!val) continue;
      if (/পিতা|father/i.test(l)) {
        if (/[\u0980-\u09FF]/.test(val)) out.faBn = val; else out.faEn = val;
      } else if (/মাতা|mother/i.test(l)) {
        if (/[\u0980-\u09FF]/.test(val)) out.moBn = val; else out.moEn = val;
      } else if (/নাম|name/i.test(l) && !/পিতা|মাতা|father|mother/i.test(l)) {
        if (/[\u0980-\u09FF]/.test(val)) out.bn = val; else out.en = val;
      }
    }
    if (!out.bn) {
      const bLine = lines.find(l => /[\u0980-\u09FF]{3,}/.test(l) && !/পিতা|মাতা|নাম|ঠিকানা/i.test(l));
      if (bLine) out.bn = bLine.replace(/^(নাম|name)[:：\s]*/i, '').trim();
    }
    if (!out.en) {
      const eLine = lines.find(l => /^[A-Za-z\s.]{4,}$/.test(l));
      if (eLine) out.en = eLine.trim();
    }
    return out;
  };
  const selOpt = (e, t) => {
    if (!e || !t) return false;
    const trg = cleanText(t);
    if (e.tagName === 'SELECT') {
      const o = [...e.options].find(x => cleanText(x.textContent).includes(trg) || trg.includes(cleanText(x.textContent)));
      if (o) { e.value = o.value; fire(e); return true; }
      return false;
    }
    try {
      const clickTarget = e.closest('[class*="control"],[class*="select"],[role="combobox"],.form-control') || e;
      ['mousedown','mouseup','click'].forEach(ev => clickTarget.dispatchEvent(new MouseEvent(ev, { bubbles: true, cancelable: true })));
      e.focus(); e.click();
    } catch {}
    setTimeout(() => {
      const opts = [...document.querySelectorAll('[role="option"],[class*="option"],[class*="menu"] li,.dropdown-item,li')].filter(x => x.getClientRects().length > 0);
      const m = opts.find(x => cleanText(x.textContent).includes(trg) || trg.includes(cleanText(x.textContent)));
      if (m) ['mouseover','mousedown','mouseup','click'].forEach(ev => m.dispatchEvent(new MouseEvent(ev, { bubbles: true, cancelable: true })));
    }, 260);
    return true;
  };

  const pickChoice = (root, txt, type='radio') => {
    const trg = cleanText(txt);
    const inputs = [...root.querySelectorAll(`input[type="${type}"]`)];
    let t = inputs.find(r => cleanText((r.closest('label')?.innerText) || r.parentElement?.innerText || getLabelText(r).join(' ')).includes(trg));
    if (!t) {
      const lab = [...root.querySelectorAll('label,span,div,td')].find(x => cleanText(x.innerText) === trg || cleanText(x.innerText).includes(trg));
      if (lab) {
        const inp = lab.querySelector(`input[type="${type}"]`) || (lab.previousElementSibling?.matches?.(`input[type="${type}"]`) ? lab.previousElementSibling : null) || (lab.nextElementSibling?.matches?.(`input[type="${type}"]`) ? lab.nextElementSibling : null);
        if (inp) t = inp; else { lab.click(); return true; }
      }
    }
    if (t) { if (!t.checked) { t.click(); fire(t); } return true; }
    return false;
  };

  const detectStep = () => {
    const T = document.body.innerText || '';
    if (/যাচাইকরণ/.test(T) && /এনআইডি|জাতীয় পরিচিতি/.test(T)) return 1;
    if (/পিতার নাম/.test(T) && /বৈবাহিক অবস্থা/.test(T)) return 2;
    if (/ছবি/.test(T) && /সনাক্তকরণ/.test(T)) return 3;
    if (/যোগাযোগের তথ্য/.test(T) && /পোস্ট কোড/.test(T)) return 4;
    if (/পরিবারে পুরুষ সদস্য|হিজড়া সদস্য/.test(T)) return 5;
    if (/ব্যাংক/.test(T) && /শাখা/.test(T)) return 6;
    if (/নৃগোষ্ঠী|রান্নাঘর|পায়খানা|মেঝে/.test(T)) return 7;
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
    selOpt(findEl(['জাতীয়তা']), 'বাংলাদেশী');
  };

  const fillStep4 = () => {
    selOpt(findEl(['বিভাগ']), cfg.div);
    setTimeout(() => selOpt(findEl(['জেলা']), cfg.dist), 320);
    setTimeout(() => selOpt(findEl(['এলাকার ধরন']), cfg.areaType), 640);
    setTimeout(() => selOpt(findEl(['উপজেলা']), cfg.upazila), 960);
    setTimeout(() => selOpt(findEl(['সাব লোকেশন']), cfg.subLoc), 1280);
    setTimeout(() => selOpt(findEl(['পৌরসভা']), cfg.pourashava), 1600);
    setTimeout(() => { if (cfg.ward) selOpt(findEl(['ওয়ার্ড','ওয়ার্ড']), cfg.ward); }, 1950);
    setTimeout(() => setVal(findEl(['পোস্ট কোড']), cfg.post), 2150);
  };

  const fillStep5 = () => {
    const wait = (fn, ms) => setTimeout(fn, ms);
    wait(() => selOpt(findEl(['পরিবারে পুরুষ সদস্য সংখ্যা']), cfg.maleCount), 80);
    wait(() => selOpt(findEl(['পরিবারে নারী সদস্য সংখ্যা']), cfg.femaleCount), 320);
    wait(() => selOpt(findEl(['পরিবারে হিজড়া সদস্য সংখ্যা','হিজড়া সদস্য']), '0'), 560);
    wait(() => selOpt(findEl(['সমাজসেবা অধিদপ্তর','প্রশিক্ষণ বা আর্থিক সুবিধা']), 'না'), 800);
    wait(() => selOpt(findEl(['মোবাইল ব্যাংকিং','মোবাইল নাম্বারটি','খানা প্রধানের প্রদত্ত মোবাইল']), cfg.mfs), 1040);
    wait(() => selOpt(findEl(['বিদেশে বসবাসরত পরিবারের পুরুষ']), '0'), 1280);
    wait(() => selOpt(findEl(['বিদেশে বসবাসরত পরিবারের মহিলা','বিদেশে বসবাসরত পরিবারের নারী']), '0'), 1520);
    wait(() => selOpt(findEl(['বিদেশে বসবাসরত পরিবারের হিজড়া']), '0'), 1760);
  };

  const fillStep6 = () => {
    selOpt(findEl(['অ্যাকাউন্টের মালিকানা','মালিকানা']), cfg.own);
    setTimeout(() => selOpt(findEl(['ব্যাংক শাখার নাম','শাখার নাম','শাখা']), cfg.branch), 300);
  };
  const fillStep7 = () => {
    const wait = (fn, ms) => setTimeout(fn, ms);
    wait(() => selOpt(findEl(['ক্ষুদ্র নৃগোষ্ঠী']), 'না'), 80);
    wait(() => selOpt(findEl(['খানাটি বা বাসস্থানটি','খানার অবস্থান']), 'পৌরসভা'), 220);
    wait(() => selOpt(findEl(['ভূমির বা বসতবাড়ির মালিকানা','ভূমির মালিকানা']), 'নিজস্ব'), 360);
    wait(() => selOpt(findEl(['খানার সদস্য সংখ্যা','সদস্য সংখ্যা']), cfg.khanarMembers), 500);
    wait(() => selOpt(findEl(['শিশু সদস্য সংখ্যা','শিশু সদস্য']), cfg.khanarChild), 640);
    wait(() => selOpt(findEl(['পৃথক রান্নাঘর','পৃথক রান্নার']), 'না'), 780);
    wait(() => selOpt(findEl(['পৃথক খাবার ঘর','পৃথক কক্ষ']), 'না'), 920);
    wait(() => selOpt(findEl(['মেঝে','ফ্লোর']), cfg.floor || 'ঢালাই'), 1060);
    wait(() => selOpt(findEl(['ছাদ']), 'টিন/কাঠ'), 1200);
    wait(() => selOpt(findEl(['দেয়াল']), 'টিন/কাঠের'), 1340);
    wait(() => selOpt(findEl(['পানির উৎস','খাবার পানির']), 'টিউবওয়েল'), 1480);
    wait(() => selOpt(findEl(['জ্বালানি','রান্নার জ্বালানি']), 'খড়/পাতা/তুষ'), 1620);
    wait(() => selOpt(findEl(['এলপিজি']), '0'), 1760);
    wait(() => selOpt(findEl(['পায়খানা','টয়লেট']), 'স্যানিটারি'), 1900);
    wait(() => selOpt(findEl(['বিদ্যুৎ','বিদ্যুতের উৎস']), 'জাতীয় গ্রিড'), 2040);
    wait(() => selOpt(findEl(['জমির পরিমাণ','জমির পরিমান']), '0.50 একর'), 2180);
    wait(() => selOpt(findEl(['বিদেশ থেকে অর্থ','বিদেশ থাকে অর্থ']), 'না'), 2320);
    wait(() => selOpt(findEl(['শ্রম','শ্রমিক']), 'অকৃষি'), 2460);
    wait(() => setVal(findEl(['ডিজেল']), '0'), 2600);
    wait(() => ['মোবাইল ফোন','বৈদ্যুতিক পাখা','খাট','টিউবওয়েল'].forEach(k => pickChoice(document, k, 'checkbox')), 2740);
    wait(() => setVal(findEl(['মোট রুমের সংখ্যা','রুমের সংখ্যা']), '0'), 2900);
  };

  const fillMemberCard = (card, idx, rawText) => {
    const p = parseNid(rawText || '');
    const root = card || document;
    const setIn = (keys, val) => setVal(findEl(keys, 'input,textarea,select', root), val);
    const selIn = (keys, val) => selOpt(findEl(keys, 'input,textarea,select,[role="combobox"]', root), val);

    if (p.bn) setIn(['নাম (বাংলা)','সম্পূর্ণ নাম (বাংলা)','বাংলা নাম'], p.bn);
    if (p.en) setIn(['নাম (ইংরেজি)','সম্পূর্ণ নাম (ইংরেজি)','ইংরেজি নাম'], p.en);
    if (p.nid) setIn(['জাতীয় পরিচিতি নম্বর','জন্ম নিবন্ধন','এনআইডি','NID'], p.nid);
    if (p.dob) setIn(['জন্ম তারিখ','Date of Birth'], p.dob);
    if (p.gender) selIn(['লিঙ্গ','Gender'], p.gender);
    selIn(['ধর্ম'], cfg.rel || 'ইসলাম');

    if (p.age !== undefined && p.age < 18) selIn(['বৈবাহিক'], 'অবিবাহিত');
    else selIn(['বৈবাহিক'], cfg.mar);

    if (idx === 1) {
      selIn(['জীবিকা','পেশা'], 'গৃহিণী');
      selIn(['স্বাস্থ্য'], 'কর্মক্ষম');
      setIn(['বার্ষিক আয়','আয়'], '0');
      ['প্রতিবন্ধী','শিক্ষার্থী','সামাজিক নিরাপত্তা','সমাজসেবা'].forEach(k => pickChoice(root, 'না', 'radio'));
    } else {
      if (p.age !== undefined && p.age < 5) {
        selIn(['পড়তে লিখতে'], 'কোনোটিই পারি না');
        selIn(['শিক্ষাগত যোগ্যতা'], 'নিরক্ষর');
        selIn(['পেশা','জীবিকা'], 'প্রযোজ্য নয়');
        selIn(['স্বাস্থ্য'], 'সম্পূর্ণ অক্ষম');
        setIn(['বার্ষিক আয়','আয়'], '0');
      }
      ['প্রতিবন্ধী','শিক্ষার্থী','সামাজিক নিরাপত্তা','সমাজসেবা'].forEach(k => pickChoice(root, 'না', 'radio'));
    }
  };

  const fillStep8 = (tabIdx) => {
    const idx = tabIdx || cfg.currentMemberTab || 1;
    const raw = cfg.memberTexts[idx] || cfg.nidText || '';
    const cards = [...document.querySelectorAll('div,section')].filter(e => /সদস্য\s*[-–]?\s*[১২৩৪৫1-5]/.test(e.innerText || '') && e.querySelector('input,select'));
    if (cards.length) {
      const matchCard = cards.find(c => new RegExp(`সদস্য\\s*[-–]?\\s*[${'১২৩৪৫'[idx-1]}|${idx}]`).test(c.innerText || '')) || cards[idx-1] || cards[0];
      fillMemberCard(matchCard, idx, raw);
    } else {
      fillMemberCard(document, idx, raw);
    }
  };

  const fillStep9 = () => {
    const map = [
      ['খাদ্য',1200], ['চিকিৎসা',200], ['সন্তানের শিক্ষা',100],
      ['বাসস্থান',200], ['পোশাক',500], ['আয়বর্ধক',100],
      ['সঞ্চয়',100], ['ঋণ',100], ['অন্যান্য',200]
    ];
    map.forEach(([k,v], i) => setTimeout(() => setVal(findEl([k]), v), i * 120));
  };
  const st = document.createElement('style');
  st.textContent = `
#${DOCK_ID}{position:fixed;right:18px;bottom:18px;width:410px;height:580px;max-width:95vw;min-width:310px;min-height:50px;z-index:999999;border-radius:26px;display:flex;flex-direction:column;overflow:hidden;font:13px/1.45 -apple-system,BlinkMacSystemFont,"SF Pro Text","Noto Sans Bengali",system-ui,sans-serif;background:rgba(255,255,255,0.72);backdrop-filter:blur(24px) saturate(180%);-webkit-backdrop-filter:blur(24px) saturate(180%);border:1px solid rgba(255,255,255,0.65);box-shadow:0 18px 45px rgba(15,23,42,0.28), inset 0 1px 0 rgba(255,255,255,0.7);color:#1c1c1e;transition:width .15s,height .15s}
#${DOCK_ID}.dark{background:rgba(24,28,38,0.76);color:#f2f2f7;border-color:rgba(255,255,255,0.18)}
.hym-hd{display:flex;align-items:center;justify-content:space-between;padding:10px 14px;background:rgba(255,255,255,0.55);border-bottom:1px solid rgba(255,255,255,0.55);cursor:grab;user-select:none;backdrop-filter:blur(15px)}
#${DOCK_ID}.dark .hym-hd{background:rgba(40,46,60,0.6);border-bottom-color:rgba(255,255,255,0.1)}
.hym-hd:active{cursor:grabbing}
.hym-hd-l{display:flex;align-items:center;gap:7px;font-weight:800;font-size:13.5px;letter-spacing:.2px}
.hym-badge{color:#007aff;font-size:15px}
.hym-hd-r{display:flex;align-items:center;gap:5px}
.hym-timer{background:rgba(52,199,89,0.18);border:1px solid rgba(52,199,89,0.45);color:#1a7f37;padding:2px 8px;border-radius:999px;font-weight:700;font-size:11px}
#${DOCK_ID}.dark .hym-timer{color:#6ee7b7}
.hym-ic{width:26px;height:26px;border-radius:50%;border:1px solid rgba(255,255,255,0.6);background:rgba(255,255,255,0.55);color:#1c1c1e;cursor:pointer;font-size:12.5px;display:flex;align-items:center;justify-content:center;box-shadow:0 1px 3px rgba(0,0,0,0.08)}
.hym-ic.active{background:#007aff;color:#fff;border-color:#007aff}
#${DOCK_ID}.dark .hym-ic{background:rgba(255,255,255,0.14);color:#fff;border-color:rgba(255,255,255,0.2)}
.hym-tabs{display:grid;grid-template-columns:1fr 1fr;gap:8px;padding:8px 12px;background:rgba(255,255,255,0.35);border-bottom:1px solid rgba(0,0,0,0.06)}
#${DOCK_ID}.dark .hym-tabs{background:rgba(255,255,255,0.05);border-bottom-color:rgba(255,255,255,0.08)}
.hym-tab{padding:7px;border-radius:12px;border:1px solid rgba(0,0,0,0.08);background:rgba(255,255,255,0.65);font-weight:700;font-size:12px;cursor:pointer;color:#1c1c1e}
.hym-tab.on{background:#34c759;color:#fff;border-color:#34c759;box-shadow:0 4px 12px rgba(52,199,89,0.32)}
.hym-body{flex:1;overflow:auto;padding:12px;display:flex;flex-direction:column;gap:10px}
.hym-card{background:rgba(255,255,255,0.68);border:1px solid rgba(255,255,255,0.75);border-radius:18px;padding:12px;display:flex;flex-direction:column;gap:8px;box-shadow:0 4px 16px rgba(15,23,42,0.06)}
#${DOCK_ID}.dark .hym-card{background:rgba(44,50,66,0.55);border-color:rgba(255,255,255,0.12)}
.hym-btn{border:0;border-radius:14px;padding:10px 14px;font-weight:800;font-size:12.5px;cursor:pointer;color:#fff;background:linear-gradient(135deg,#007aff,#0a84ff);width:100%;box-shadow:0 5px 14px rgba(0,122,255,0.3)}
.hym-btn.green{background:linear-gradient(135deg,#34c759,#28a745);box-shadow:0 5px 14px rgba(52,199,89,0.3)}
.hym-btn.soft{background:rgba(255,255,255,0.75);color:#1c1c1e;border:1px solid rgba(0,0,0,0.1);border-radius:12px;font-weight:700;font-size:11.5px;padding:8px 10px;box-shadow:none}
.hym-btn.soft.on{background:#007aff;color:#fff;border-color:#007aff}
#${DOCK_ID}.dark .hym-btn.soft{background:rgba(255,255,255,0.12);color:#fff;border-color:rgba(255,255,255,0.15)}
.hym-inp,.hym-ta{width:100%;padding:8px 10px;border-radius:12px;border:1px solid rgba(0,0,0,0.12);font:inherit;font-size:12px;background:rgba(255,255,255,0.8);box-sizing:border-box;color:#1c1c1e}
#${DOCK_ID}.dark .hym-inp,#${DOCK_ID}.dark .hym-ta{background:rgba(255,255,255,0.09);color:#fff;border-color:rgba(255,255,255,0.18)}
.hym-grid4{display:grid;grid-template-columns:1fr 1fr;gap:7px}
.hym-grid5{display:grid;grid-template-columns:repeat(5,1fr);gap:5px}
.hym-grid9{display:grid;grid-template-columns:repeat(9,1fr);gap:4px}
.hym-chip{padding:7px 2px;border-radius:11px;border:1px solid rgba(0,0,0,0.1);background:rgba(255,255,255,0.78);font-weight:800;font-size:12px;cursor:pointer;text-align:center;color:#1c1c1e}
.hym-chip.on{background:#007aff;color:#fff;border-color:#007aff;box-shadow:0 3px 10px rgba(0,122,255,0.28)}
#${DOCK_ID}.dark .hym-chip{background:rgba(255,255,255,0.12);color:#fff;border-color:rgba(255,255,255,0.16)}
.hym-stepbtn{padding:6px 0;border-radius:10px;border:1px solid rgba(0,0,0,0.1);background:rgba(255,255,255,0.75);font-weight:800;font-size:11.5px;cursor:pointer;color:#1c1c1e}
.hym-stepbtn.on{background:#007aff;color:#fff;border-color:#007aff}
.hym-ft{display:flex;justify-content:space-between;padding:8px 14px;background:rgba(255,255,255,0.5);border-top:1px solid rgba(0,0,0,0.06);font-size:11px;color:#3a3a3c;font-weight:600}
#${DOCK_ID}.dark .hym-ft{background:rgba(255,255,255,0.04);color:#d1d1d6;border-top-color:rgba(255,255,255,0.08)}
`;
  document.head.appendChild(st);

  const dock = document.createElement('div');
  dock.id = DOCK_ID;
  dock.innerHTML = `
<div class="hym-hd" id="hym-hd">
  <div class="hym-hd-l"><span class="hym-badge">🛡</span><span id="hym-title">AL MUHID · ধাপ ১</span></div>
  <div class="hym-hd-r">
    <span class="hym-timer" id="hym-timer">⏱ 00:00</span>
    <button class="hym-ic" id="hym-size-dec" title="ছোট করুন">−</button>
    <button class="hym-ic" id="hym-size-inc" title="বড় করুন">+</button>
    <button class="hym-ic" id="hym-move" title="মুভ মোড (ড্র্যাগ করুন)">✥</button>
    <button class="hym-ic" id="hym-theme" title="থিম">🌓</button>
    <button class="hym-ic" id="hym-min" title="মিনিমাইজ">⌄</button>
  </div>
</div>
<div class="hym-tabs">
  <button class="hym-tab" id="tab-gen">সাধারণ</button>
  <button class="hym-tab on" id="tab-auto">অটো-ফিল</button>
</div>
<div class="hym-body" id="hym-body"></div>
<div class="hym-ft"><span id="hym-status">প্রস্তুত</span><span>AL MUHID · Dev: HYM</span></div>`;
  document.body.appendChild(dock);

  const body = dock.querySelector('#hym-body');
  const title = dock.querySelector('#hym-title');
  const status = dock.querySelector('#hym-status');
  const timerEl = dock.querySelector('#hym-timer');
  let activeTab = 'auto';
  let step = detectStep();
  const stepNames = {1:'যাচাইকরণ',2:'ব্যক্তিগত',3:'ছবি (ম্যানুয়াল)',4:'যোগাযোগ',5:'প্রোগ্রাম',6:'ব্যাংক/এমএফএস',7:'যোগ্যতার অন্যান্য',8:'সদস্য তালিকা',9:'অর্থ ব্যবহার'};

  let sec = 0;
  setInterval(() => {
    sec++;
    timerEl.textContent = `⏱ ${String(Math.floor(sec/60)).padStart(2,'0')}:${String(sec%60).padStart(2,'0')}`;
  }, 1000);

  const updateTitle = () => {
    const bn = ['১','২','৩','৪','৫','৬','৭','৮','৯'][step-1] || step;
    title.textContent = `AL MUHID · ধাপ ${bn} · ${stepNames[step] || ''}`;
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
        <textarea id="hym-nid-ta" class="hym-ta" rows="4" placeholder="নাম: ...&#10;Name: ...&#10;পিতা: ...&#10;Father: ...&#10;মাতা: ...&#10;NID: ...&#10;জন্ম তারিখ: DD/MM/YYYY">${cfg.nidText||''}</textarea>
        <div style="display:flex;gap:6px">
          <button class="hym-btn" id="hym-fill-1" style="flex:1">ধাপ ১ Fill</button>
          <button class="hym-btn soft" id="hym-paste" style="width:68px">Paste</button>
          <button class="hym-btn soft" id="hym-clear" style="width:62px">Clear</button>
        </div>
      </div>`;
    else if (step===2) inner = `<div class="hym-card"><button class="hym-btn" id="hym-fill-2">ধাপ ২ Fill (পিতা-মাতা + বিবাহিত + ইসলাম)</button><div style="font-size:11px;opacity:.7">মোবাইল ও বয়স আপনি নিজে পূরণ করবেন।</div></div>`;
    else if (step===3) inner = `<div class="hym-card" style="text-align:center;opacity:.8">ছবি ও সনাক্তকরণ — ম্যানুয়াল ধাপ (কোনো অটো-অ্যাকশন নেই)</div>`;
    else if (step===4) {
      let wardBtns = '';
      for (let i=1;i<=9;i++) {
        const bn = ['০১','০২','০৩','০৪','০৫','০৬','০৭','০৮','০৯'][i-1];
        const val = `ওয়ার্ড নং ${bn}`;
        wardBtns += `<button class="hym-chip ${cfg.ward===val?'on':''}" data-ward="${val}">${bn}</button>`;
      }
      inner = `
        <div class="hym-card">
          <b style="font-size:12px">ওয়ার্ড সিলেক্ট করুন (১–৯)</b>
          <div class="hym-grid9">${wardBtns}</div>
          <button class="hym-btn" id="hym-fill-4">ধাপ ৪ Fill (বিভাগ/জেলা/উপজেলা + ওয়ার্ড + ${cfg.post})</button>
          <div style="font-size:11px;opacity:.7">বাড়ির ঠিকানা আপনি নিজে লিখবেন।</div>
        </div>`;
    }
    else if (step===5) {
      const chips = key => ['১','২','৩','৪'].map(n => `<button class="hym-chip ${cfg[key]===n?'on':''}" data-key="${key}" data-val="${n}">${n}</button>`).join('');
      inner = `
        <div class="hym-card">
          <b style="font-size:12px">পুরুষ সদস্য সংখ্যা (১–৪)</b>
          <div class="hym-grid4">${chips('maleCount')}</div>
          <b style="font-size:12px;margin-top:4px">নারী সদস্য সংখ্যা (১–৪)</b>
          <div class="hym-grid4">${chips('femaleCount')}</div>
          <button class="hym-btn" id="hym-fill-5" style="margin-top:4px">ধাপ ৫ Fill (হিজড়া 0, সুবিধা না, MFS খালি, বিদেশে 0)</button>
        </div>`;
    }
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
      <div class="hym-grid4">
        <button class="hym-btn soft ${cfg.rel==='ইসলাম'?'on':''}" data-rel="ইসলাম">ধর্ম: ইসলাম</button>
        <button class="hym-btn soft ${cfg.rel==='হিন্দু'?'on':''}" data-rel="হিন্দু">ধর্ম: হিন্দু</button>
      </div>
      <div class="hym-grid4">
        <button class="hym-btn soft ${cfg.mar==='বিবাহিত'?'on':''}" data-mar="বিবাহিত">বিবাহিত</button>
        <button class="hym-btn soft ${cfg.mar==='অবিবাহিত'?'on':''}" data-mar="অবিবাহিত">অবিবাহিত</button>
      </div>
      <button class="hym-btn green" id="hym-save">সেট করুন</button>
    </div>`;
  const renderStep6to9 = () => {
    if (step===6) return `<div class="hym-card"><button class="hym-btn" id="hym-fill-6">ধাপ ৬ Fill (${cfg.own} + ${cfg.branch})</button></div>`;
    if (step===7) {
      const chips5 = key => ['১','২','৩','৪','৫'].map(n => `<button class="hym-chip ${cfg[key]===n?'on':''}" data-key="${key}" data-val="${n}">${n}</button>`).join('');
      return `
        <div class="hym-card">
          <b style="font-size:12px">খানার সদস্য সংখ্যা (১–৫)</b>
          <div class="hym-grid5">${chips5('khanarMembers')}</div>
          <b style="font-size:12px">খানার শিশু সদস্য (১–৫)</b>
          <div class="hym-grid5">${chips5('khanarChild')}</div>
          <b style="font-size:12px">খানার মেঝে</b>
          <div class="hym-grid4">
            <button class="hym-btn soft ${cfg.floor==='ঢালাই'?'on':''}" data-floor="ঢালাই">ঢালাই</button>
            <button class="hym-btn soft ${cfg.floor==='মাটি'?'on':''}" data-floor="মাটি">মাটি</button>
          </div>
          <button class="hym-btn" id="hym-fill-7">ধাপ ৭ Fill (সব ড্রপডাউন + চেকবক্স)</button>
        </div>`;
    }
    if (step===8) {
      const tabs = [1,2,3,4,5].map(i => `<button class="hym-chip ${cfg.currentMemberTab===i?'on':''}" data-mtab="${i}">সদস্য ${['১','২','৩','৪','৫'][i-1]}</button>`).join('');
      const cur = cfg.currentMemberTab || 1;
      return `
        <div class="hym-card">
          <b style="font-size:12px">সদস্য সিলেক্ট করুন (১–৫)</b>
          <div class="hym-grid5">${tabs}</div>
          <textarea id="hym-mem-ta" class="hym-ta" rows="4" placeholder="সদস্য ${cur}-এর NID/জন্মনিবন্ধনের ডেটা পেস্ট করুন...">${cfg.memberTexts[cur]||''}</textarea>
          <button class="hym-btn" id="hym-fill-8">সদস্য ${cur} Fill</button>
          <div style="font-size:11px;opacity:.7">সদস্য ১-এর ক্ষেত্রে শুধু পেশা/স্বাস্থ্য/আয়/৪টি রেডিও ফিল হবে।</div>
        </div>`;
    }
    if (step===9) return `<div class="hym-card"><button class="hym-btn green" id="hym-fill-9">ধাপ ৯ Fill (মোট ২৫০০৳)</button></div>`;
    return '';
  };

  const bind = () => {
    body.querySelectorAll('.hym-stepbtn').forEach(b => b.onclick = () => { cfg.manualStep = +b.dataset.step; step = cfg.manualStep; saveCfg(); updateTitle(); render(); });
    const ta = body.querySelector('#hym-nid-ta'); if (ta) ta.oninput = () => { cfg.nidText = ta.value; saveCfg(); };
    const paste = body.querySelector('#hym-paste'); if (paste) paste.onclick = async () => { try { const t = await navigator.clipboard.readText(); ta.value = t; cfg.nidText = t; saveCfg(); status.textContent = 'পেস্ট হয়েছে'; } catch { status.textContent = 'ক্লিপবোর্ড পারমিশন দিন'; } };
    const clr = body.querySelector('#hym-clear'); if (clr) clr.onclick = () => { ta.value=''; cfg.nidText=''; saveCfg(); };
    const prm = body.querySelector('#hym-prompt'); if (prm) prm.onclick = () => { navigator.clipboard.writeText('NID/জন্মনিবন্ধন থেকে নিচের ফরম্যাটে দিন:\nনাম: (বাংলা)\nName: (English)\nপিতা: (বাংলা)\nFather: (English)\nমাতা: (বাংলা)\nMother: (English)\nNID: ...\nজন্ম তারিখ: DD/MM/YYYY\nলিঙ্গ: নারী/পুরুষ'); status.textContent = 'Prompt কপি হয়েছে'; };
    const f1 = body.querySelector('#hym-fill-1'); if (f1) f1.onclick = () => { if (ta) cfg.nidText = ta.value; saveCfg(); fillStep1(); status.textContent = 'ধাপ ১ সম্পন্ন'; };
    const f2 = body.querySelector('#hym-fill-2'); if (f2) f2.onclick = () => { fillStep2(); status.textContent = 'ধাপ ২ সম্পন্ন'; };
    const f4 = body.querySelector('#hym-fill-4'); if (f4) f4.onclick = () => { fillStep4(); status.textContent = 'ধাপ ৪ সম্পন্ন'; };
    const f5 = body.querySelector('#hym-fill-5'); if (f5) f5.onclick = () => { fillStep5(); status.textContent = 'ধাপ ৫ সম্পন্ন'; };
    const f6 = body.querySelector('#hym-fill-6'); if (f6) f6.onclick = () => { fillStep6(); status.textContent = 'ধাপ ৬ সম্পন্ন'; };
    const f7 = body.querySelector('#hym-fill-7'); if (f7) f7.onclick = () => { fillStep7(); status.textContent = 'ধাপ ৭ সম্পন্ন'; };
    const mta = body.querySelector('#hym-mem-ta'); if (mta) mta.oninput = () => { cfg.memberTexts[cfg.currentMemberTab] = mta.value; saveCfg(); };
    const f8 = body.querySelector('#hym-fill-8'); if (f8) f8.onclick = () => { if (mta) cfg.memberTexts[cfg.currentMemberTab] = mta.value; saveCfg(); fillStep8(cfg.currentMemberTab); status.textContent = `সদস্য ${cfg.currentMemberTab} সম্পন্ন`; };
    const f9 = body.querySelector('#hym-fill-9'); if (f9) f9.onclick = () => { fillStep9(); status.textContent = 'ধাপ ৯ সম্পন্ন'; };

    body.querySelectorAll('[data-ward]').forEach(b => b.onclick = () => { cfg.ward = b.dataset.ward; saveCfg(); render(); });
    body.querySelectorAll('.hym-chip[data-key]').forEach(ch => ch.onclick = () => { cfg[ch.dataset.key] = ch.dataset.val; saveCfg(); render(); });
    body.querySelectorAll('[data-floor]').forEach(b => b.onclick = () => { cfg.floor = b.dataset.floor; saveCfg(); render(); });
    body.querySelectorAll('[data-mtab]').forEach(b => b.onclick = () => { cfg.currentMemberTab = +b.dataset.mtab; saveCfg(); render(); });
    body.querySelectorAll('[data-cfg]').forEach(i => i.oninput = () => { cfg[i.dataset.cfg] = i.value; saveCfg(); });
    body.querySelectorAll('[data-rel]').forEach(b => b.onclick = () => { cfg.rel = b.dataset.rel; saveCfg(); render(); });
    body.querySelectorAll('[data-mar]').forEach(b => b.onclick = () => { cfg.mar = b.dataset.mar; saveCfg(); render(); });
    const sv = body.querySelector('#hym-save'); if (sv) sv.onclick = () => { saveCfg(); status.textContent = 'সেটিংস সংরক্ষিত'; };
  };

  const render = () => {
    if (cfg.manualStep) step = cfg.manualStep; else step = detectStep();
    cfg.activeStep = step; saveCfg(); updateTitle();
    dock.querySelector('#tab-gen').classList.toggle('on', activeTab==='gen');
    dock.querySelector('#tab-auto').classList.toggle('on', activeTab==='auto');
    body.innerHTML = activeTab==='auto' ? (renderAuto() + renderStep6to9()) : renderGen();
    bind();
  };

  dock.querySelector('#tab-gen').onclick = () => { activeTab='gen'; render(); };
  dock.querySelector('#tab-auto').onclick = () => { activeTab='auto'; render(); };
  dock.querySelector('#hym-theme').onclick = () => dock.classList.toggle('dark');

  // Size + / −
  let w = 410, h = 580;
  dock.querySelector('#hym-size-inc').onclick = () => { w = Math.min(620, w+40); h = Math.min(760, h+40); dock.style.width = w+'px'; dock.style.height = h+'px'; };
  dock.querySelector('#hym-size-dec').onclick = () => { w = Math.max(310, w-40); h = Math.max(300, h-40); dock.style.width = w+'px'; dock.style.height = h+'px'; };

  // Minimize
  let min = false;
  dock.querySelector('#hym-min').onclick = () => {
    min = !min;
    body.style.display = min ? 'none' : 'flex';
    dock.querySelector('.hym-tabs').style.display = min ? 'none' : 'grid';
    dock.querySelector('.hym-ft').style.display = min ? 'none' : 'flex';
    dock.style.height = min ? '50px' : h+'px';
  };

  // Move Mode & Drag
  let moveMode = false;
  const moveBtn = dock.querySelector('#hym-move');
  moveBtn.onclick = () => { moveMode = !moveMode; moveBtn.classList.toggle('active', moveMode); status.textContent = moveMode ? 'মুভ মোড অন — ড্র্যাগ করুন' : 'মুভ মোড অফ'; };
  let drag = 0, dx = 0, dy = 0;
  const startDrag = (e) => {
    if (!moveMode && e.target !== dock.querySelector('#hym-hd') && !e.target.closest('#hym-hd')) return;
    drag = 1;
    const cx = e.touches ? e.touches[0].clientX : e.clientX;
    const cy = e.touches ? e.touches[0].clientY : e.clientY;
    dx = cx - dock.offsetLeft; dy = cy - dock.offsetTop;
  };
  const doDrag = (e) => {
    if (!drag) return;
    const cx = e.touches ? e.touches[0].clientX : e.clientX;
    const cy = e.touches ? e.touches[0].clientY : e.clientY;
    dock.style.left = Math.max(0, cx - dx) + 'px';
    dock.style.top = Math.max(0, cy - dy) + 'px';
    dock.style.right = 'auto'; dock.style.bottom = 'auto';
  };
  dock.addEventListener('mousedown', startDrag);
  document.addEventListener('mousemove', doDrag);
  document.addEventListener('mouseup', () => drag = 0);
  dock.addEventListener('touchstart', startDrag, { passive: true });
  document.addEventListener('touchmove', doDrag, { passive: true });
  document.addEventListener('touchend', () => drag = 0);

  render();
})();
