(() => {
'use strict';
const DOCK_ID = 'al-muhid-dock';
if (document.getElementById(DOCK_ID)) { document.getElementById(DOCK_ID).style.display = 'flex'; return; }

const KEY = 'al_muhid_cfg_v21';
const DEF = {
  theme: 'sunset', bgImg: '', autoSync: false,
  mobile: '', addr: '', post: '2270',
  div: 'ময়মনসিংহ', dist: 'ময়মনসিংহ', upazila: 'গৌরীপুর',
  areaType: 'উপজেলা', subLoc: 'পৌরসভা', pourashava: 'GAURIPUR PAURASHAVA',
  mar: 'বিবাহিত', rel: 'ইসলাম', own: 'নিজস্ব', bank: 'সোনালী ব্যাংক', branch: 'গৌরীপুর শাখা',
  mfs: 'কোন হিসাব খোলা নাই', floor: 'উভয়', ward: 'ওয়ার্ড নং ০৫',
  maleCount: '১', femaleCount: '১', totalMembers: '২', childUnder18: '০',
  roomCount: '১', headAge: '৪১-৫৯ বছর', headEdu: 'নিরক্ষর',
  spouseEdu: 'স্বামী নেই/ প্রযোজ্য নয়',
  ocrInput: '', parsedDocs: [], memberConfigs: [], members: {},
  activeStep: 1, manualStep: 0
};
let cfg = (() => {
  try {
    const s = JSON.parse(localStorage.getItem(KEY) || '{}');
    return { ...DEF, ...s, parsedDocs: s.parsedDocs || [], memberConfigs: s.memberConfigs || [], members: s.members || {} };
  } catch { return { ...DEF }; }
})();
const save = () => { try { localStorage.setItem(KEY, JSON.stringify(cfg)); } catch {} };

const bn2en = s => String(s || '').replace(/[০-৯]/g, c => '0123456789'['০১২৩৪৫৬৭৮৯'.indexOf(c)]);
const en2bn = s => String(s || '').replace(/[0-9]/g, d => '০১২৩৪৫৬৭৮৯'[+d]);
const norm = s => bn2en(s).replace(/[\*:：|।,\(\)]/g, ' ').replace(/\s+/g, ' ').trim().toLowerCase();
const wait = ms => new Promise(r => setTimeout(r, ms));
const isVis = el => !!(el && el.getClientRects().length > 0 && getComputedStyle(el).visibility !== 'hidden' && getComputedStyle(el).display !== 'none');
const inDock = el => !!(el && el.closest && el.closest('#' + DOCK_ID));

const fire = e => ['focus', 'input', 'change', 'blur'].forEach(t => {
  try { e.dispatchEvent(new Event(t, { bubbles: true, composed: true })); } catch {}
});
const mark = el => {
  if (!el) return;
  try {
    const o = el.style.outline;
    el.style.outline = '2px solid #34c759';
    setTimeout(() => { el.style.outline = o; }, 1800);
  } catch {}
};

const setText = (el, val) => {
  if (!el || val === undefined || val === null || val === '') return false;
  let v = String(val).trim();
  try {
    if (el.type === 'date') {
      const m = bn2en(v).match(/(\d{1,2})[\/\-\.](\d{1,2})[\/\-\.](\d{4})/);
      if (m) v = `${m[3]}-${m[2].padStart(2, '0')}-${m[1].padStart(2, '0')}`;
    } else if (el.type === 'number') {
      v = bn2en(v).replace(/[^\d.]/g, '');
    }
    el.scrollIntoView({ block: 'center', behavior: 'instant' });
    el.focus();
    if (el.select && el.type !== 'date') el.select();
    if (el.type !== 'date') {
      try { document.execCommand('insertText', false, v); } catch {}
    }
    const proto = el.tagName === 'TEXTAREA' ? HTMLTextAreaElement.prototype : HTMLInputElement.prototype;
    const desc = Object.getOwnPropertyDescriptor(proto, 'value');
    if (desc && desc.set) desc.set.call(el, v);
    if (el._valueTracker) { try { el._valueTracker.setValue(''); } catch {} }
    try {
      el.dispatchEvent(new InputEvent('input', { bubbles: true, cancelable: true, composed: true, data: v, inputType: 'insertText' }));
    } catch {
      el.dispatchEvent(new Event('input', { bubbles: true, composed: true }));
    }
    el.dispatchEvent(new Event('change', { bubbles: true, composed: true }));
    el.dispatchEvent(new Event('blur', { bubbles: true, composed: true }));
    if (el.type === 'date' && el.value !== v) {
      el.value = v;
      el.dispatchEvent(new Event('input', { bubbles: true }));
      el.dispatchEvent(new Event('change', { bubbles: true }));
    }
    mark(el);
    return true;
  } catch { return false; }
};

const fireClick = el => {
  if (!el) return;
  const o = { bubbles: true, cancelable: true, composed: true, view: window };
  ['pointerdown', 'mousedown', 'pointerup', 'mouseup', 'click'].forEach(t => {
    try { el.dispatchEvent(t.startsWith('pointer') ? new PointerEvent(t, o) : new MouseEvent(t, o)); } catch {}
  });
  try { el.click && el.click(); } catch {}
};

const getOpts = anchor => {
  const out = [], seen = new Set();
  const add = el => {
    if (!el || seen.has(el) || !isVis(el) || inDock(el)) return;
    const txt = (el.innerText || '').trim();
    if (!txt || txt.length > 100) return;
    if (el.querySelector('input,select,textarea')) return;
    if ([...el.children].some(ch => norm(ch.innerText || '') === norm(txt))) return;
    seen.add(el);
    out.push({ el, text: norm(txt) });
  };
  document.querySelectorAll('[role="option"]').forEach(add);
  if (out.length) return out;
  const r = anchor.getBoundingClientRect();
  const cands = [];
  document.querySelectorAll('[role="listbox"],[role="menu"],[class*="dropdown"],[class*="popup"],[class*="menu"],[class*="overlay"],[class*="portal"],[class*="listbox"],[class*="options"]').forEach(el => {
    if (!isVis(el) || inDock(el)) return;
    const b = el.getBoundingClientRect();
    if (b.width > 20 && b.height > 10 && b.width < 950 && b.height < 950) cands.push(el);
  });
  document.querySelectorAll('body *').forEach(el => {
    if (!isVis(el) || inDock(el)) return;
    const cs = getComputedStyle(el);
    if ((cs.position === 'absolute' || cs.position === 'fixed') && (parseInt(cs.zIndex || '0', 10) || 0) >= 50) {
      const b = el.getBoundingClientRect();
      if (b.width > 20 && b.height > 10 && b.width < 950 && b.height < 950 && el.innerText && el.innerText.trim().length < 900) cands.push(el);
    }
  });
  const scored = cands.map(el => {
    const b = el.getBoundingClientRect();
    const dy = Math.min(Math.abs(b.top - r.bottom), Math.abs(b.bottom - r.top), Math.abs(b.top - r.top));
    const dx = Math.abs(b.left - r.left);
    return { el, score: dy * 2 + dx };
  }).filter(x => x.score < 1200).sort((a, b) => a.score - b.score);
  scored.slice(0, 3).forEach(x => {
    x.el.querySelectorAll('li,[role="option"],button,[class*="option"],[class*="item"],div,span').forEach(add);
  });
  return out;
};

const setDrop = async (el, target) => {
  if (!el || target === undefined || target === null || target === '') return false;
  const t = String(target).trim(), trg = norm(t);
  if (!trg) return false;
  if (el.tagName === 'SELECT') {
    const o = [...el.options].find(x => norm(x.textContent) === trg)
      || [...el.options].find(x => norm(x.textContent).includes(trg) || trg.includes(norm(x.textContent)));
    if (o) { el.value = o.value; fire(el); mark(el); return true; }
    return false;
  }
  if (norm(el.value || '') === trg) { mark(el); return true; }

  try { el.scrollIntoView({ block: 'center' }); } catch {}
  await wait(60);
  const ctrl = el.closest('.ant-select-selector,[class*="select-selector"],[class*="select"],[role="combobox"],[class*="control"]') || el.parentElement || el;
  fireClick(ctrl);
  if (ctrl !== el) try { el.focus(); } catch {}

  let opts = [];
  for (let i = 0; i < 6; i++) { await wait(110); opts = getOpts(el); if (opts.length) break; }
  if (!opts.length) {
    fireClick(el);
    for (let i = 0; i < 6; i++) { await wait(110); opts = getOpts(el); if (opts.length) break; }
  }
  if (opts.length) {
    const ex = opts.filter(o => o.text === trg);
    let list = ex;
    if (!list.length) {
      const inc = opts.filter(o => o.text.includes(trg));
      list = inc.length ? inc : opts.filter(o => trg.includes(o.text));
    }
    if (list.length) {
      list.sort((a, b) => Math.abs(a.text.length - trg.length) - Math.abs(b.text.length - trg.length));
      let c = list[0].el;
      const anc = c.closest('[role="option"],li,[class*="option"],[class*="item"]');
      if (anc) c = anc;
      try { c.scrollIntoView({ block: 'nearest' }); } catch {}
      fireClick(c);
      await wait(120);
      try { el.dispatchEvent(new KeyboardEvent('keydown', { key: 'Escape', code: 'Escape', keyCode: 27, bubbles: true })); } catch {}
      try { el.blur(); } catch {}
      mark(el);
      return true;
    }
  }
  // Fallback: search nearby exact text element
  const r0 = el.getBoundingClientRect();
  const near = [...document.querySelectorAll('li,div,span,button,p')].filter(x => {
    if (!isVis(x) || inDock(x)) return false;
    if (x.querySelector('input,select,textarea')) return false;
    if (norm(x.innerText || '') !== trg) return false;
    const br = x.getBoundingClientRect();
    return Math.abs(br.top - r0.bottom) < 450 || Math.abs(br.top - r0.top) < 450;
  });
  if (near.length) {
    near.sort((a, b) => (a.innerText || '').length - (b.innerText || '').length);
    fireClick(near[0]);
    await wait(120);
    try { el.blur(); } catch {}
    mark(el);
    return true;
  }
  // Last fallback: type into searchable input
  setText(el, t);
  await wait(200);
  try { el.dispatchEvent(new KeyboardEvent('keydown', { key: 'Enter', code: 'Enter', keyCode: 13, which: 13, bubbles: true })); } catch {}
  await wait(100);
  try { el.blur(); } catch {}
  mark(el);
  return true;
};

const pickCheck = lbl => {
  const t = norm(lbl);
  const labels = [...document.querySelectorAll('label,span,td,div')].filter(x => isVis(x) && !inDock(x) && norm(x.innerText).includes(t) && norm(x.innerText).length < 100);
  for (const l of labels) {
    let c = l.querySelector('input[type="checkbox"]');
    if (!c && l.getAttribute('for')) {
      const f = document.getElementById(l.getAttribute('for'));
      if (f && f.type === 'checkbox') c = f;
    }
    if (!c) c = l.closest('label,div,td,tr')?.querySelector('input[type="checkbox"]');
    if (c && !c.checked) { c.click(); fire(c); mark(c); return true; }
    if (c && c.checked) return true;
  }
  return false;
};

const calcAge = dob => {
  const m = bn2en(dob).match(/(\d{1,2})[\/\-\.](\d{1,2})[\/\-\.](\d{4})/);
  if (!m) return null;
  const [dd, mm, yy] = [+m[1], +m[2], +m[3]];
  const n = new Date();
  let a = n.getFullYear() - yy;
  if (n.getMonth() + 1 < mm || (n.getMonth() + 1 === mm && n.getDate() < dd)) a--;
  return a;
};
const ageBracket = a => {
  if (a === null) return '৪১-৫৯ বছর';
  if (a <= 17) return '১৮ বছরের কম';
  if (a <= 24) return '১৮-২৪ বছর';
  if (a <= 40) return '২৫-৪০ বছর';
  if (a <= 59) return '৪১-৫৯ বছর';
  return '৬০ বছর বা তার বেশি';
};
  const getLabelText = (el, root = document.body) => {
  let parts = [];
  if (el.id) {
    try { const l = document.querySelector(`label[for="${CSS.escape(el.id)}"]`); if (l && !inDock(l)) parts.push(l.innerText); } catch {}
  }
  if (el.getAttribute('aria-label')) parts.push(el.getAttribute('aria-label'));
  if (el.placeholder) parts.push(el.placeholder);
  if (el.name) parts.push(el.name);
  let cur = el;
  for (let d = 0; d < 6 && cur; d++) {
    let sib = cur.previousElementSibling, cnt = 0;
    while (sib && cnt < 3) {
      if (!inDock(sib) && sib.innerText && sib.innerText.trim().length > 0 && sib.innerText.trim().length < 150 && !sib.querySelector('input,select,textarea')) {
        parts.push(sib.innerText);
      }
      sib = sib.previousElementSibling; cnt++;
    }
    const par = cur.parentElement;
    if (par) {
      const labels = par.querySelectorAll(':scope > label, :scope > .form-label, :scope > legend, :scope > span, :scope > div > label, :scope > div > .form-label');
      labels.forEach(lb => {
        if (!inDock(lb) && lb.innerText && lb.innerText.trim().length > 0 && lb.innerText.trim().length < 150 && !lb.querySelector('input,select,textarea')) {
          parts.push(lb.innerText);
        }
      });
    }
    if (cur === root) break;
    cur = par;
  }
  return norm(parts.join(' '));
};

const findField = (regexes, root = document.body, selector = 'input[type="text"],input[type="number"],input[type="date"],input:not([type]),select,textarea') => {
  const regs = (Array.isArray(regexes) ? regexes : [regexes]).map(r => r instanceof RegExp ? r : new RegExp(r, 'i'));
  const els = [...root.querySelectorAll(selector)].filter(el => isVis(el) && !inDock(el));
  let best = null, bestScore = -1;
  for (const el of els) {
    const lb = getLabelText(el, root);
    for (const r of regs) {
      if (r.test(lb)) {
        let score = 10;
        if (lb.length < 65) score += 5;
        if (lb.length < 35) score += 3;
        if (score > bestScore) { best = el; bestScore = score; }
        break;
      }
    }
  }
  return best;
};

const parseOcrBlock = raw => {
  const txt = String(raw || ''), cl = bn2en(txt), out = {};
  const nid = cl.replace(/[\s\-]/g, '').match(/\b\d{10,17}\b/);
  if (nid) out.nid = nid[0];
  const d1 = cl.match(/\b(\d{1,2})[\/\-\.](\d{1,2})[\/\-\.](\d{2,4})\b/);
  if (d1) {
    const y = d1[3].length === 2 ? (d1[3] > 30 ? '19' + d1[3] : '20' + d1[3]) : d1[3];
    out.dob = `${d1[1].padStart(2, '0')}/${d1[2].padStart(2, '0')}/${y}`;
  }
  const gm = txt.match(/নারী|মহিলা|female|মেয়ে|পুরুষ|male|ছেলে/i);
  if (gm) out.gender = /নারী|মহিলা|female|মেয়ে/i.test(gm[0]) ? 'নারী' : 'পুরুষ';
  const lines = txt.split(/\r?\n/).map(x => x.trim()).filter(Boolean);
  for (const l of lines) {
    const val = l.split(/[:：]/).slice(1).join(':').trim();
    if (!val || /^n\/?a$/i.test(val)) continue;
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

const parseAll = raw => {
  const txt = String(raw || '');
  const blocks = [...txt.matchAll(/\[MEMBER-?(\d)\]([\s\S]*?)\[\/MEMBER-?\d\]/gi)];
  let list = [];
  if (blocks.length) {
    list = blocks.map(m => ({ idx: +m[1], ...parseOcrBlock(m[2]), raw: m[2] }));
  } else if (txt.trim()) {
    list = txt.split(/\n[-=]{3,}\n/).map(x => x.trim()).filter(Boolean).map((p, i) => ({ idx: i + 1, ...parseOcrBlock(p), raw: p }));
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
জাতীয় পরিচিতি নম্বর (এনআইডি) / জন্ম নিবন্ধন: ...
[/MEMBER-1]

[MEMBER-2]
... (একই ফরম্যাট)
[/MEMBER-2]

নিয়ম:
১. বাংলা ও ইংরেজি নাম কখনো মেশাবে না।
২. জন্ম তারিখ DD/MM/YYYY ফরম্যাটে হবে।
৩. NID বা জন্ম নিবন্ধন নম্বর স্পেস ছাড়া ইংরেজি সংখ্যায় হবে।
৪. কার্ডে পিতা/মাতার নাম না থাকলে "N/A" লিখবে (সিস্টেম বাবা-মায়ের নাম থেকে অটো কপি করবে)।
৫. সন্তানের জন্ম নিবন্ধনে পিতা-মাতার নাম থাকলে তা অবশ্যই উল্লেখ করবে।
৬. পিতা ও মাতার নাম যদি কার্ডে শুধু বাংলায় থাকে, তবে তার সঠিক ইংরেজি বানান/উচ্চারণ (English transliteration) নিজে অনুবাদ করে "পিতা (ইংরেজি)" ও "মাতা (ইংরেজি)" ঘরে দাও; আবার শুধু ইংরেজি থাকলে বাংলা লিপ্যন্তর করে "পিতা (বাংলা)" ও "মাতা (বাংলা)" ঘরে দাও।`;

const EDU = ['নিরক্ষর/কোনো শিক্ষা প্রতিষ্ঠানে যায়নি','১ম-৫ম','৬ষ্ঠ–৭ম','৮ম–৯ম','এসএসসি/দাখিল/সমমান','এইচএসসি/আলিম/এ-লেভেল','স্নাতক/সমমান','স্নাতকোত্তর/সমমান'];
const OCC = ['গৃহিণী','বেকার','ছাত্র/ছাত্রী','দিনমজুর','কৃষি শ্রমিক','অকৃষি খাতে শ্রম','ব্যবসায়ী','চাকরি','প্রবাসী','প্রযোজ্য নয়','অন্যান্য'];
const HEALTH = ['কর্মক্ষম','আংশিক কর্মক্ষম','সম্পূর্ণ অক্ষম'];
const REL = ['নিজ','স্বামী','স্ত্রী','পুত্র','কন্যা','পিতা','মাতা','ভাই','বোন','নাতি','নাতনি','অন্যান্য'];
const RELIG = ['ইসলাম','হিন্দু','বৌদ্ধ','খ্রিষ্টান','অন্যান্য'];
const LIT = ['কোনোটিই পারেন না','পড়তে পারেন','পড়তে ও লিখতে পারেন'];

const litFromEdu = e => (!e || /নিরক্ষর|কোনো শিক্ষা/.test(e)) ? 'কোনোটিই পারেন না' : 'পড়তে ও লিখতে পারেন';
const edu7 = e => {
  if (!e || /নিরক্ষর/.test(e)) return 'নিরক্ষর';
  if (/১ম-৫ম/.test(e)) return 'প্রাথমিক';
  if (/৬ষ্ঠ|৭ম|৮ম|৯ম/.test(e)) return 'নিম্ন মাধ্যমিক';
  if (/এসএসসি|দাখিল/.test(e)) return 'মাধ্যমিক';
  if (/এইচএসসি|আলিম/.test(e)) return 'উচ্চ মাধ্যমিক';
  if (/স্নাতক/.test(e)) return 'স্নাতক';
  return e;
};

const spouseStatus = (age, edu) => {
  const un = !edu || /নিরক্ষর|কোনো শিক্ষা|প্রাথমিক|১ম-৫ম/.test(edu);
  const occ = un ? 'দিনমজুর' : 'ব্যবসায়ী';
  if (age === null) return { health: 'কর্মক্ষম', income: '105000', occ };
  if (age <= 50) {
    const inc = Math.max(105000, 140000 - age * 700);
    return { health: 'কর্মক্ষম', income: String(Math.round(inc / 1000) * 1000), occ };
  }
  if (age <= 60) {
    const inc = 100000 - (age - 50) * 3500;
    return { health: 'কর্মক্ষম', income: String(Math.max(61000, Math.round(inc / 1000) * 1000)), occ };
  }
  const inc = Math.max(24000, 58000 - (age - 60) * 2000);
  return { health: 'আংশিক কর্মক্ষম', income: String(Math.round(inc / 1000) * 1000), occ: 'প্রযোজ্য নয়' };
};
  const rebuild = () => {
  const docs = cfg.parsedDocs || [], cfgs = cfg.memberConfigs || [];
  if (!cfgs.length) return;
  const members = { 1: {}, 2: {}, 3: {}, 4: {}, 5: {} };
  const appRel = cfgs[0]?.religion || cfg.rel || 'ইসলাম';
  let hasSpouse = false;

  cfgs.forEach((c, i) => {
    const idx = i + 1;
    const doc = docs[c.nameIdx] || docs[i] || {};
    const age = calcAge(doc.dob);
    const rel = c.relation || (idx === 1 ? 'নিজ' : '');
    const isSpouse = /স্বামী|স্ত্রী/.test(rel);
    const isChild = /পুত্র|কন্যা|ছেলে|মেয়ে|সন্তান/.test(rel);
    if (isSpouse) hasSpouse = true;

    let gender = c.gender || doc.gender || '';
    if (!gender) {
      if (/স্বামী|পুত্র|পিতা|ভাই|নাতি/.test(rel)) gender = 'পুরুষ';
      else if (/স্ত্রী|কন্যা|মাতা|বোন|নাতনি/.test(rel)) gender = 'নারী';
      else gender = idx === 1 ? 'নারী' : 'পুরুষ';
    }

    const edu = c.edu || EDU[0];
    const lit = c.lit || litFromEdu(edu);
    let occ = c.occ || (idx === 1 ? 'গৃহিণী' : 'বেকার');
    let health = c.health || 'কর্মক্ষম';
    let income = c.income !== undefined && c.income !== '' ? String(c.income) : '';

    if (idx === 1) {
      if (age !== null && age < 60) {
        if (!c.occ) occ = 'গৃহিণী';
        if (!c.health) health = 'কর্মক্ষম';
        if (income === '') income = '0';
      } else if (age !== null && age >= 60) {
        if (!c.health) health = 'আংশিক কর্মক্ষম';
        if (income === '') income = '0';
      }
    } else if (isSpouse) {
      const st = spouseStatus(age, edu);
      if (!c.health) health = st.health;
      if (income === '') income = st.income;
      if (!c.occ) occ = st.occ;
    } else if (isChild) {
      if (income === '') income = '0';
      if (age !== null && age < 5) { occ = 'প্রযোজ্য নয়'; health = 'সম্পূর্ণ অক্ষম'; }
      else if (!c.health) health = 'কর্মক্ষম';
    } else {
      if (income === '') income = '0';
      if (age !== null && age < 5) { occ = 'প্রযোজ্য নয়'; health = 'সম্পূর্ণ অক্ষম'; }
    }
    if (age !== null && age < 5) { occ = 'প্রযোজ্য নয়'; health = 'সম্পূর্ণ অক্ষম'; income = '0'; }
    if (c.health) health = c.health;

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
      rel: rel || (idx === 1 ? 'নিজ' : ''),
      religion: appRel, marital, edu, lit, occ, stu, health, income: String(income)
    };
  });

  const app = members[1];
  const sp = Object.values(members).find(m => /স্বামী|স্ত্রী/.test(m.rel || ''));
  [2, 3, 4, 5].forEach(i => {
    const m = members[i];
    if (!m || !m.bn) return;
    if (/পুত্র|কন্যা|ছেলে|মেয়ে|সন্তান/.test(m.rel)) {
      if (!m.faBn) m.faBn = sp?.bn || app?.faBn || '';
      if (!m.faEn) m.faEn = sp?.en || app?.faEn || '';
      if (!m.moBn) m.moBn = (app?.gender === 'নারী' ? app.bn : sp?.bn) || app?.moBn || '';
      if (!m.moEn) m.moEn = (app?.gender === 'নারী' ? app.en : sp?.en) || app?.moEn || '';
    }
  });

  Object.values(members).forEach(m => {
    if (m.age !== null && m.age < 5) {
      m.lit = 'কোনোটিই পারেন না';
      m.edu = EDU[0];
      m.occ = 'প্রযোজ্য নয়';
      m.health = 'সম্পূর্ণ অক্ষম';
      m.stu = 'না';
      m.income = '0';
    }
  });

  cfg.members = members;
  cfg.rel = appRel;
  cfg.mar = members[1]?.marital || cfg.mar;
  const vm = Object.values(members).filter(m => m && m.bn);
  cfg.maleCount = en2bn(Math.max(1, vm.filter(m => m.gender === 'পুরুষ').length));
  cfg.femaleCount = en2bn(Math.max(1, vm.filter(m => m.gender === 'নারী').length));
  cfg.totalMembers = en2bn(vm.length || 1);
  cfg.childUnder18 = en2bn(vm.filter(m => m.age !== null && m.age < 18).length);
  cfg.headAge = ageBracket(app?.age);
  cfg.headEdu = edu7(cfgs[0]?.edu || EDU[0]);
  const scfg = cfgs.find(c => /স্বামী|স্ত্রী/.test(c.relation || ''));
  cfg.spouseEdu = hasSpouse && scfg ? edu7(scfg.edu) : 'স্বামী নেই/ প্রযোজ্য নয়';
  save();
};

const findHead = keys => {
  const ks = keys.map(norm);
  return [...document.querySelectorAll('div,span,h1,h2,h3,h4,h5,h6,p,strong,section')]
    .filter(el => isVis(el) && !inDock(el) && el.innerText && el.innerText.trim().length < 55 && ks.some(k => norm(el.innerText).includes(k)))
    .sort((a, b) => (a.innerText || '').length - (b.innerText || '').length)[0] || null;
};

const detectStep = () => {
  if (findHead(['সদস্য - ১', 'সদস্য - ২', 'সদস্য ১', 'সদস্য ২'])) return 8;
  if (findHead(['অর্থ ব্যবহার']) && findHead(['খাদ্য ও পরিবারের'])) return 9;
  if (findHead(['যোগ্যতার অন্যান্য তথ্য'])) return 7;
  if (findHead(['ব্যাংক/এমএফএস', 'ব্যাংক শাখার নাম'])) return 6;
  if (findHead(['ফ্যামিলি কার্ড অনুযায়ী বিস্তারিত'])) return 5;
  if (findHead(['যোগাযোগের তথ্য']) && findHead(['পোস্ট কোড'])) return 4;
  if (findHead(['ছবি ও সনাক্তকরণ'])) return 3;
  if (findHead(['যাচাইকরণ']) && findHead(['জাতীয় পরিচিতি নম্বর'])) return 1;
  if (findHead(['ব্যক্তিগত তথ্য']) && findHead(['বৈবাহিক অবস্থা'])) return 2;
  return cfg.activeStep || 1;
};

const fillStep1 = async () => {
  const m = cfg.members[1] || {};
  const bh = findField([/ভাতা কার্যক্রম|ডাটা কার্যক্রম/]) || findField([/ফ্যামিলি কার্ড/]);
  if (bh) await setDrop(bh, 'ফ্যামিলি কার্ড');
  await wait(100);

  const sec = findHead(['যাচাইকরণ'])?.closest('div,section') || document.body;
  const rads = [...sec.querySelectorAll('input[type="radio"]')].filter(el => isVis(el) && !inDock(el));
  const nr = rads.find(r => r.value === '1') || rads[0];
  if (nr && !nr.checked) { nr.click(); fire(nr); }

  const elBn = findField([/সম্পূর্ণ নাম.*বাংলা|বাংলা.*নাম|নাম.*বাংলায়/], sec) || findField([/বাংলা নাম|নাম বাংলায়/], document);
  const elEn = findField([/সম্পূর্ণ নাম.*ইংরেজি|ইংরেজি.*নাম|নাম.*ইংরেজিতে/], sec) || findField([/ইংরেজি নাম|নাম ইংরেজিতে/], document);
  const elNid = findField([/জাতীয় পরিচিতি নম্বর|এনআইডি/], sec) || findField([/জাতীয় পরিচিতি নম্বর|এনআইডি/], document);
  const elDob = findField([/জন্ম তারিখ/], sec) || findField([/জন্ম তারিখ/], document);
  const elGen = findField([/লিঙ্গ/], sec) || findField([/লিঙ্গ/], document);

  if (elBn && m.bn) setText(elBn, m.bn);
  if (elEn && m.en) setText(elEn, m.en);
  if (elNid && m.nid) setText(elNid, m.nid);
  if (elDob && m.dob) setText(elDob, m.dob);
  if (elGen) await setDrop(elGen, m.gender || 'নারী');
};

const fillStep2 = async () => {
  const m = cfg.members[1] || {};
  const sec = findHead(['ব্যক্তিগত তথ্য'])?.closest('div,section') || document.body;
  const elFaBn = findField([/পিতার নাম.*বাংলা|বাংলা.*পিতা/], sec);
  const elFaEn = findField([/পিতার নাম.*ইংরেজি|ইংরেজি.*পিতা/], sec);
  const elMoBn = findField([/মাতার নাম.*বাংলা|বাংলা.*মাতা/], sec);
  const elMoEn = findField([/মাতার নাম.*ইংরেজি|ইংরেজি.*মাতা/], sec);
  const elMob = findField([/মোবাইল/], sec);
  const elMar = findField([/বৈবাহিক/], sec);
  const elRel = findField([/ধর্ম/], sec);
  const elNat = findField([/জাতীয়তা/], sec);
  const elAge = findField([/বয়স/], sec);

  if (elFaBn && m.faBn) setText(elFaBn, m.faBn);
  if (elFaEn && m.faEn) setText(elFaEn, m.faEn);
  if (elMoBn && m.moBn) setText(elMoBn, m.moBn);
  if (elMoEn && m.moEn) setText(elMoEn, m.moEn);
  if (elMob && cfg.mobile) setText(elMob, cfg.mobile);
  await wait(100);
  if (elMar) await setDrop(elMar, m.marital || cfg.mar);
  await wait(120);
  if (elRel) await setDrop(elRel, m.religion || cfg.rel);
  if (elNat && !elNat.value.trim()) setText(elNat, 'বাংলাদেশী');
  if (elAge && m.age && !elAge.value.trim()) setText(elAge, String(m.age));
};

const fillStep4 = async () => {
  let cb = [...document.querySelectorAll('input[type="checkbox"]')].find(c => isVis(c) && !inDock(c) && /একই|স্থায়ী/.test((c.closest('label,div')?.innerText || '') + (c.previousElementSibling?.innerText || '')));
  if (cb && !cb.checked) { cb.click(); fire(cb); await wait(200); }

  const sec = findHead(['যোগাযোগের তথ্য'])?.closest('div,section') || document.body;
  const pairs = [
    [/বিভাগ/, cfg.div],
    [/জেলা/, cfg.dist],
    [/এলাকার ধরন/, cfg.areaType],
    [/উপজেলা/, cfg.upazila],
    [/সাব লোকেশন/, cfg.subLoc],
    [/পৌরসভা/, cfg.pourashava],
    [/ওয়ার্ড|ওয়ার্ড/, cfg.ward],
    [/পোস্ট কোড/, cfg.post || '2270'],
    [/গ্রাম|বাড়ি|ঠিকানা/, cfg.addr]
  ];
  for (const [re, val] of pairs) {
    if (!val) continue;
    const el = findField([re], sec);
    if (el) {
      if (/পোস্ট কোড|গ্রাম|বাড়ি|ঠিকানা/.test(re.source)) setText(el, val);
      else await setDrop(el, val);
      await wait(160);
    }
  }
};
  const fillStep5 = async () => {
  const sec = findHead(['ফ্যামিলি কার্ড অনুযায়ী বিস্তারিত'])?.closest('div,section') || document.body;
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
    const el = findField([re], sec);
    if (el) { await setDrop(el, val); await wait(170); }
  }
};

const fillStep6 = async () => {
  const sec = findHead(['ব্যাংক/এমএফএস', 'ব্যাংক শাখার নাম'])?.closest('div,section') || document.body;
  const elOwn = findField([/মালিকানা/], sec);
  const elBank = findField([/ব্যাংকের নাম/], sec);
  const elBr = findField([/শাখা/], sec);
  if (elOwn) { await setDrop(elOwn, cfg.own || 'নিজস্ব'); await wait(120); }
  if (elBank && !elBank.value.trim()) { await setDrop(elBank, cfg.bank || 'সোনালী ব্যাংক'); await wait(120); }
  if (elBr) { await setDrop(elBr, cfg.branch || 'গৌরীপুর শাখা'); await wait(120); }
};

const fillStep7 = async () => {
  const sec = findHead(['যোগ্যতার অন্যান্য তথ্য'])?.closest('div,section') || document.body;
  const items = [
    [/নৃগোষ্ঠী/, 'না'],
    [/বাসস্থান|অবস্থান/, 'জেলা পৌরসভা/উপজেলার পৌরসভা/যে কোন পৌরসভায়'],
    [/ভূমির.*মালিকানা|বসতবাড়ির/, 'নিজস্ব'],
    [/খানার সদস্য সংখ্যা/, cfg.totalMembers || '২'],
    [/খানার শিশু|শিশু সদস্য/, cfg.childUnder18 || '০'],
    [/প্রধানের বয়স/, cfg.headAge || '৪১-৫৯ বছর'],
    [/খানা প্রধানের শিক্ষা/, cfg.headEdu || 'নিরক্ষর'],
    [/স্বামীর শিক্ষা/, cfg.spouseEdu || 'স্বামী নেই/ প্রযোজ্য নয়'],
    [/পৃথক রান্নাঘর/, 'না'],
    [/পৃথক খাবার|পৃথক কক্ষ/, 'না'],
    [/ছাদ/, 'টিন/কাঠ'],
    [/দেয়াল/, 'টিন/কাঠের'],
    [/পানির উৎস/, 'টিউবওয়েল'],
    [/জ্বালানি/, 'খড়/পাতা/তুষ/ভুষি'],
    [/এলপিজি/, '০ কেজি'],
    [/পায়খানা|টয়লেট/, 'স্যানিটারি/ উন্নত ল্যাট্রিন'],
    [/বিদ্যুৎ/, 'জাতীয় গ্রিড'],
    [/জমির পরিমাণ/, '০.৫০ একর বা তার কম'],
    [/বিদেশ থেকে অর্থ/, 'না'],
    [/শ্রম/, 'অকৃষি খাতে শ্রম'],
    [/ডিজেল/, '০ কেজি'],
    [/রুমের সংখ্যা|রুম/, en2bn(cfg.roomCount || '১')]
  ];
  for (const [re, val] of items) {
    const el = findField([re], sec);
    if (el) { await setDrop(el, val); await wait(130); }
  }
  if (cfg.floor === 'ঢালাই' || cfg.floor === 'উভয়') pickCheck('ঢালাই');
  if (cfg.floor === 'মাটি' || cfg.floor === 'উভয়') pickCheck('মাটি');
  ['মোবাইল ফোন', 'খাট', 'বৈদ্যুতিক পাখা', 'টিউবওয়েল'].forEach(k => pickCheck(k));
};

const fillStep9 = async () => {
  const has = Object.values(cfg.members || {}).some(m => m && (m.stu === 'হ্যাঁ' || /ছাত্র|ছাত্রী|শিক্ষার্থী/.test(m.occ || '')));
  const map = has
    ? [[/খাদ্য/, '1000'], [/চিকিৎসা/, '200'], [/সন্তানের শিক্ষা|শিক্ষা/, '200'], [/বাসস্থান/, '300'], [/পোশাক/, '500'], [/আয়বর্ধক/, '0'], [/সঞ্চয়/, '200'], [/ঋণ/, '100'], [/অন্যান্য/, '0']]
    : [[/খাদ্য/, '1200'], [/চিকিৎসা/, '200'], [/সন্তানের শিক্ষা|শিক্ষা/, '0'], [/বাসস্থান/, '300'], [/পোশাক/, '500'], [/আয়বর্ধক/, '0'], [/সঞ্চয়/, '200'], [/ঋণ/, '100'], [/অন্যান্য/, '0']];

  const sec = findHead(['অর্থ ব্যবহার'])?.closest('div,section') || document.body;
  for (const [re, val] of map) {
    const el = findField([re], sec, 'input[type="number"],input[type="text"]');
    if (el) { setText(el, val); await wait(80); }
  }
};
  const getMemberCards = () => {
  const all = [...document.querySelectorAll('div,span,h1,h2,h3,h4,h5,h6,p,strong')].filter(el => {
    if (!isVis(el) || inDock(el)) return false;
    const t = (el.innerText || '').trim();
    return t.length > 0 && t.length < 50 && /^সদস্য\s*[-–]?\s*[১২৩৪৫1-5](\s|$|\(|-)/.test(t);
  });
  const heads = all.filter(h => !all.some(o => o !== h && h.contains(o)));
  const cards = [];
  heads.forEach((h, i) => {
    const next = heads[i + 1];
    let cur = h.parentElement;
    let best = null;
    while (cur && cur !== document.body) {
      if (next && cur.contains(next)) break;
      const ctrls = [...cur.querySelectorAll('input,select,textarea,[role="combobox"]')].filter(el => isVis(el) && !inDock(el));
      if (ctrls.length >= 8) { best = cur; break; }
      cur = cur.parentElement;
    }
    if (best) cards.push({ idx: i + 1, el: best, title: h.innerText.trim() });
  });
  return cards;
};

const fillMemberCard = async (card, idx) => {
  const root = card.el;
  const d = cfg.members[idx] || {};

  const tFields = [
    [/সম্পূর্ণ নাম.*বাংলায়|নাম.*বাংলা/, d.bn],
    [/সম্পূর্ণ নাম.*ইংরেজিতে|নাম.*ইংরেজি/, d.en],
    [/খানাপ্রধানের সাথে সম্পর্ক|সম্পর্ক/, d.rel],
    [/পিতার নাম/, d.faBn],
    [/মাতার নাম/, d.moBn],
    [/লিঙ্গ/, d.gender],
    [/বৈবাহিক/, d.marital],
    [/ধর্ম/, d.religion],
    [/জন্ম তারিখ/, d.dob],
    [/পরিচিতি নম্বর|জন্ম নিবন্ধন/, d.nid],
    [/পড়তে লিখতে/, d.lit],
    [/শিক্ষাগত যোগ্যতা/, d.edu],
    [/জীবিকা|পেশা/, d.occ],
    [/স্বাস্থ্য/, d.health],
    [/বার্ষিক আয়|আয়/, d.income]
  ];

  for (const [re, val] of tFields) {
    if (val === undefined || val === null || val === '') continue;
    const el = findField([re], root);
    if (!el) continue;
    if (/জন্ম তারিখ|পরিচিতি|নিবন্ধন|আয়|পিতার নাম|মাতার নাম|নাম.*বাংলা|নাম.*ইংরেজি/.test(re.source)) {
      setText(el, val);
    } else {
      await setDrop(el, val);
    }
    await wait(90);
  }

  // Radio groups
  const rads = [...root.querySelectorAll('input[type="radio"]')].filter(el => isVis(el) && !inDock(el));
  const groups = [];
  rads.forEach(r => { if (r.name && !groups.includes(r.name)) groups.push(r.name); });
  const pick = (grp, val, txt) => {
    let t = grp.find(r => r.value === val);
    if (!t && txt) t = grp.find(r => norm((r.closest('label')?.innerText) || r.parentElement?.innerText || '').includes(norm(txt)));
    if (t && !t.checked) { t.click(); fire(t); mark(t); }
  };
  if (groups.length) {
    const g0 = rads.filter(r => r.name === groups[0]);
    pick(g0, d.idType || '1', d.idType === '2' ? 'জন্মনিবন্ধন' : 'জাতীয় পরিচিতি');
    if (groups[1]) {
      const g1 = rads.filter(r => r.name === groups[1]);
      if (d.stu === 'হ্যাঁ') pick(g1, '1', 'হ্যাঁ');
      else pick(g1, '0', 'না');
    }
    for (let gi = 2; gi < groups.length; gi++) {
      pick(rads.filter(r => r.name === groups[gi]), '0', 'না');
      await wait(40);
    }
  }
  return true;
};

const fillAllMembers = async () => {
  if (cfg.memberConfigs && cfg.memberConfigs.length && cfg.parsedDocs && cfg.parsedDocs.length) rebuild();
  const cards = getMemberCards();
  let count = 0;
  for (const c of cards) {
    if (!cfg.members[c.idx]?.bn && !cfg.members[c.idx]?.en && c.idx > 1) continue;
    const ok = await fillMemberCard(c, c.idx);
    if (ok) count++;
    await wait(160);
  }
  return count;
};

const fillCurrent = async () => {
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
  };
const THEMES = {
  sunset: 'linear-gradient(135deg,rgba(255,94,58,.86),rgba(255,153,102,.68),rgba(138,43,226,.76))',
  violet: 'linear-gradient(135deg,rgba(88,86,214,.88),rgba(155,89,182,.72),rgba(52,152,219,.78))',
  carbon: 'linear-gradient(135deg,rgba(16,20,30,.94),rgba(30,36,52,.9))',
  frost: 'linear-gradient(135deg,rgba(245,247,250,.92),rgba(220,230,245,.88))'
};

const st = document.createElement('style');
st.textContent = `#${DOCK_ID}{position:fixed;right:14px;bottom:14px;width:450px;height:660px;max-width:95vw;min-width:300px;min-height:48px;z-index:999999;border-radius:28px;display:flex;flex-direction:column;overflow:hidden;font:13px/1.45 -apple-system,BlinkMacSystemFont,"SF Pro Text","Noto Sans Bengali",system-ui,sans-serif;box-shadow:0 22px 55px rgba(0,0,0,.45),inset 0 1px 0 rgba(255,255,255,.45);backdrop-filter:blur(22px) saturate(180%);-webkit-backdrop-filter:blur(22px) saturate(180%);border:1.5px solid rgba(255,255,255,.35);color:#fff}
#${DOCK_ID} .hym-bglayer{position:absolute;inset:-20px;background-size:cover;background-position:center;filter:blur(14px) brightness(.8);z-index:0;pointer-events:none}
#${DOCK_ID} .hym-bgmesh{position:absolute;inset:0;z-index:0;pointer-events:none}
#${DOCK_ID} .hym-content{position:relative;z-index:2;display:flex;flex-direction:column;flex:1;overflow:hidden}
.hym-hd{display:flex;align-items:center;justify-content:space-between;padding:10px 13px;background:rgba(255,255,255,.14);border-bottom:1px solid rgba(255,255,255,.22);cursor:grab;user-select:none}
.hym-hd-l{display:flex;align-items:center;gap:7px;font-weight:800;font-size:13.5px}
.hym-avatar{width:28px;height:28px;border-radius:50%;border:1.5px solid rgba(255,255,255,.65);background-size:cover;background-position:center;background-color:rgba(255,255,255,.25)}
.hym-hd-r{display:flex;align-items:center;gap:5px}
.hym-timer{background:rgba(255,255,255,.18);border:1px solid rgba(255,255,255,.4);padding:2px 8px;border-radius:999px;font-weight:700;font-size:10.5px}
.hym-ic{width:25px;height:25px;border-radius:50%;border:1px solid rgba(255,255,255,.38);background:rgba(255,255,255,.18);color:inherit;cursor:pointer;font-size:12px;display:flex;align-items:center;justify-content:center}
.hym-ic.active{background:#007aff;color:#fff;border-color:#007aff}
.hym-tabs{display:grid;grid-template-columns:1fr 1fr;gap:8px;padding:8px 12px;background:rgba(255,255,255,.1);border-bottom:1px solid rgba(255,255,255,.18)}
.hym-tab{padding:7px;border-radius:12px;border:1px solid rgba(255,255,255,.25);background:rgba(255,255,255,.15);font-weight:700;font-size:12px;cursor:pointer;color:inherit}
.hym-tab.on{background:rgba(52,199,89,.88);color:#fff;border-color:rgba(52,199,89,.95)}
.hym-body{flex:1;overflow:auto;padding:10px;display:flex;flex-direction:column;gap:8px}
.hym-card{background:rgba(255,255,255,.16);border:1px solid rgba(255,255,255,.28);border-radius:18px;padding:11px;display:flex;flex-direction:column;gap:7px;box-shadow:0 8px 24px rgba(0,0,0,.14),inset 0 1px 0 rgba(255,255,255,.25);backdrop-filter:blur(14px)}
.hym-btn{border:0;border-radius:13px;padding:9px 12px;font-weight:800;font-size:12px;cursor:pointer;color:#fff;background:linear-gradient(135deg,#ff6b6b,#ff8e53);width:100%;box-shadow:0 4px 12px rgba(0,0,0,.22)}
.hym-btn.blue{background:linear-gradient(135deg,#007aff,#5856d6)}
.hym-btn.green{background:linear-gradient(135deg,#34c759,#28a745)}
.hym-btn.red{background:linear-gradient(135deg,#ff3b30,#dc2626)}
.hym-btn.soft{background:rgba(255,255,255,.22);color:inherit;border:1px solid rgba(255,255,255,.35);border-radius:11px;font-weight:700;font-size:11px;padding:7px 9px;box-shadow:none}
.hym-btn.soft.on{background:#007aff;color:#fff;border-color:#007aff}
.hym-inp,.hym-ta,.hym-sel{width:100%;padding:7px 9px;border-radius:11px;border:1px solid rgba(255,255,255,.32);font:inherit;font-size:12px;background:rgba(0,0,0,.22);color:inherit;box-sizing:border-box}
#${DOCK_ID} select option{background:#1e2230;color:#fff}
.hym-grid2{display:grid;grid-template-columns:1fr 1fr;gap:6px}
.hym-grid3{display:grid;grid-template-columns:repeat(3,1fr);gap:5px}
.hym-grid9{display:grid;grid-template-columns:repeat(9,1fr);gap:3px}
.hym-chip{padding:6px 2px;border-radius:10px;border:1px solid rgba(255,255,255,.3);background:rgba(255,255,255,.16);font-weight:800;font-size:11.5px;cursor:pointer;text-align:center;color:inherit}
.hym-chip.on{background:#007aff;color:#fff;border-color:#007aff}
.hym-lbl{font-size:11px;font-weight:700;opacity:.92;display:block;margin-bottom:2px}
.hym-ft{display:flex;justify-content:space-between;padding:6px 12px;background:rgba(255,255,255,.12);border-top:1px solid rgba(255,255,255,.18);font-size:10.5px;font-weight:600}`;
document.head.appendChild(st);

const dock = document.createElement('div');
dock.id = DOCK_ID;
dock.innerHTML = `<div class="hym-bglayer" id="hym-bglayer"></div><div class="hym-bgmesh" id="hym-bgmesh"></div><div class="hym-content"><div class="hym-hd" id="hym-hd"><div class="hym-hd-l"><div class="hym-avatar" id="hym-avatar"></div><span id="hym-title">AL MUHID</span></div><div class="hym-hd-r"><span class="hym-timer" id="hym-timer">⏱ 00:00</span><button class="hym-ic" id="hym-dec">−</button><button class="hym-ic" id="hym-inc">+</button><button class="hym-ic" id="hym-move">✥</button><button class="hym-ic" id="hym-th">🎨</button><button class="hym-ic" id="hym-clear-all">🧹</button><button class="hym-ic" id="hym-min">⌄</button><button class="hym-ic" id="hym-close-app" style="background:rgba(255,59,48,.55)">✕</button></div></div><div class="hym-tabs"><button class="hym-tab" id="tab-gen">থিম ও সেটিংস</button><button class="hym-tab on" id="tab-auto">অটো-ফিল বোর্ড</button></div><div class="hym-body" id="hym-body"></div><div class="hym-ft"><span id="hym-status">প্রস্তুত</span><span>AL MUHID · v21</span></div></div>`;
document.body.appendChild(dock);
const body = dock.querySelector('#hym-body'), title = dock.querySelector('#hym-title'), status = dock.querySelector('#hym-status'), timerEl = dock.querySelector('#hym-timer');

const applyTheme = () => {
  const th = THEMES[cfg.theme] || THEMES.sunset;
  dock.querySelector('#hym-bgmesh').style.background = cfg.bgImg ? 'rgba(15,20,35,.35)' : th;
  const b = dock.querySelector('#hym-bglayer'), a = dock.querySelector('#hym-avatar');
  if (cfg.bgImg) { b.style.backgroundImage = `url(${cfg.bgImg})`; b.style.display = 'block'; a.style.backgroundImage = `url(${cfg.bgImg})`; }
  else { b.style.display = 'none'; a.style.backgroundImage = 'none'; }
  dock.style.color = cfg.theme === 'frost' && !cfg.bgImg ? '#1c1c1e' : '#fff';
};
applyTheme();

let activeTab = 'auto', step = detectStep(), sec = 0;
const stepNames = { 1: 'যাচাইকরণ', 2: 'ব্যক্তিগত', 3: 'ছবি', 4: 'যোগাযোগ', 5: 'প্রোগ্রাম', 6: 'ব্যাংক', 7: 'যোগ্যতা', 8: 'সদস্য ফরম', 9: 'অর্থ ব্যবহার' };
setInterval(() => { sec++; timerEl.textContent = `⏱ ${String(Math.floor(sec / 60)).padStart(2, '0')}:${String(sec % 60).padStart(2, '0')}`; }, 1000);

const stepBar = () => '<div class="hym-grid9">' + [1,2,3,4,5,6,7,8,9].map(i => `<button class="hym-chip ${step === i ? 'on' : ''}" data-step="${i}">${['১','২','৩','৪','৫','৬','৭','৮','৯'][i-1]}</button>`).join('') + '</div>';
const optsHtml = (arr, sel) => arr.map(o => `<option ${sel === o ? 'selected' : ''}>${o}</option>`).join('');
const nameOpts = sel => (cfg.parsedDocs || []).map((d, i) => `<option value="${i}" ${sel === i ? 'selected' : ''}>${d.bn || d.en || ('সদস্য ' + (i + 1))}</option>`).join('');

const memberCard = i => {
  const c = cfg.memberConfigs[i] || { nameIdx: i, relation: i === 0 ? 'নিজ' : (i === 1 ? 'স্বামী' : 'পুত্র'), gender: '', edu: EDU[0], occ: i === 0 ? 'গৃহিণী' : 'বেকার', religion: cfg.rel || 'ইসলাম', lit: LIT[0], health: 'কর্মক্ষম', income: i === 0 ? '0' : '' };
  const relList = REL.filter(x => x !== 'নিজ');
  if (i === 0) {
    return `<div class="hym-card"><b>সদস্য ১ (আবেদনকারী)</b><label class="hym-lbl">নাম<select class="hym-sel" data-mc="0:nameIdx">${nameOpts(c.nameIdx)}</select></label><div class="hym-grid2"><label class="hym-lbl">শিক্ষা<select class="hym-sel" data-mc="0:edu">${optsHtml(EDU, c.edu)}</select></label><label class="hym-lbl">পেশা<select class="hym-sel" data-mc="0:occ">${optsHtml(OCC, c.occ)}</select></label></div><div class="hym-grid2"><label class="hym-lbl">লিঙ্গ<select class="hym-sel" data-mc="0:gender">${optsHtml(['নারী','পুরুষ'], c.gender || 'নারী')}</select></label><label class="hym-lbl">ধর্ম<select class="hym-sel" data-mc="0:religion">${optsHtml(RELIG, c.religion)}</select></label></div><div class="hym-grid2"><label class="hym-lbl">স্বাস্থ্য<select class="hym-sel" data-mc="0:health">${optsHtml(HEALTH, c.health || 'কর্মক্ষম')}</select></label><label class="hym-lbl">আয়<input class="hym-inp" data-mc="0:income" value="${c.income ?? '0'}"></label></div><div class="hym-grid2"><label class="hym-lbl">পড়তে/লিখতে<select class="hym-sel" data-mc="0:lit">${optsHtml(LIT, c.lit)}</select></label></div></div>`;
  }
  return `<div class="hym-card"><b>সদস্য ${en2bn(i + 1)}</b><label class="hym-lbl">নাম<select class="hym-sel" data-mc="${i}:nameIdx">${nameOpts(c.nameIdx)}</select></label><div class="hym-grid2"><label class="hym-lbl">সম্পর্ক<select class="hym-sel" data-mc="${i}:relation">${optsHtml(relList, c.relation || (i === 1 ? 'স্বামী' : 'পুত্র'))}</select></label><label class="hym-lbl">লিঙ্গ<select class="hym-sel" data-mc="${i}:gender">${optsHtml(['নারী','পুরুষ'], c.gender || '')}</select></label></div><div class="hym-grid2"><label class="hym-lbl">শিক্ষা<select class="hym-sel" data-mc="${i}:edu">${optsHtml(EDU, c.edu)}</select></label><label class="hym-lbl">পেশা<select class="hym-sel" data-mc="${i}:occ">${optsHtml(OCC, c.occ)}</select></label></div><div class="hym-grid2"><label class="hym-lbl">স্বাস্থ্য<select class="hym-sel" data-mc="${i}:health">${optsHtml(HEALTH, c.health || 'কর্মক্ষম')}</select></label><label class="hym-lbl">আয়<input class="hym-inp" data-mc="${i}:income" value="${c.income || ''}"></label></div><div class="hym-grid2"><label class="hym-lbl">পড়তে/লিখতে<select class="hym-sel" data-mc="${i}:lit">${optsHtml(LIT, c.lit)}</select></label></div></div>`;
};

const renderSmart = () => {
  const docs = cfg.parsedDocs || [];
  let cards = '';
  if (docs.length) {
    cards += `<div style="font-weight:800;font-size:12px">📋 সদস্য কনফিগারেশন (${docs.length} জন)</div>`;
    for (let i = 0; i < docs.length; i++) cards += memberCard(i);
    cards += '<button class="hym-btn green" id="hym-confirm-family">✅ কনফার্ম ও ধাপ ৮-এ অটোফিল</button>';
  }
  return `<div class="hym-card"><div style="display:flex;justify-content:space-between;align-items:center"><b>🧠 স্মার্ট ফ্যামিলি স্ক্যান ডায়ালগ</b><button class="hym-btn soft" id="hym-copy-ai" style="width:auto">AI Prompt কপি</button></div><label class="hym-lbl">OCR/AI আউটপুট পেস্ট করুন:<textarea id="hym-ocr-ta" class="hym-ta" rows="3" placeholder="[MEMBER-1]...[/MEMBER-1]">${cfg.ocrInput || ''}</textarea></label><button class="hym-btn blue" id="hym-submit-ocr">📥 সাবমিট (সদস্য কার্ড তৈরি করুন)</button></div>${cards}`;
};

const renderLinked = () => `<div class="hym-card"><b>🔗 সব ধাপের লিংকড কনফিগারেশন</b><div class="hym-grid2"><label class="hym-lbl">খানাপ্রধানের ফোন<input class="hym-inp" data-cfg="mobile" value="${cfg.mobile}"></label><label class="hym-lbl">বাড়ির ঠিকানা<input class="hym-inp" data-cfg="addr" value="${cfg.addr}"></label></div><div class="hym-grid2"><label class="hym-lbl">ওয়ার্ড<select class="hym-sel" data-cfg="ward">${[1,2,3,4,5,6,7,8,9].map(i => { const v = `ওয়ার্ড নং ০${i}`; return `<option ${cfg.ward === v ? 'selected' : ''}>${v}</option>`; }).join('')}</select></label><label class="hym-lbl">পোস্ট কোড<input class="hym-inp" data-cfg="post" value="${cfg.post}"></label></div><div class="hym-grid2"><label class="hym-lbl">পুরুষ সদস্য<input class="hym-inp" data-cfg="maleCount" value="${cfg.maleCount}"></label><label class="hym-lbl">নারী সদস্য<input class="hym-inp" data-cfg="femaleCount" value="${cfg.femaleCount}"></label></div><div class="hym-grid3"><label class="hym-lbl">মোট সদস্য<input class="hym-inp" data-cfg="totalMembers" value="${cfg.totalMembers}"></label><label class="hym-lbl">&lt;১৮<input class="hym-inp" data-cfg="childUnder18" value="${cfg.childUnder18}"></label><label class="hym-lbl">রুম<input class="hym-inp" data-cfg="roomCount" value="${cfg.roomCount}"></label></div><div class="hym-grid2"><label class="hym-lbl">খানাপ্রধান শিক্ষা<input class="hym-inp" data-cfg="headEdu" value="${cfg.headEdu}"></label><label class="hym-lbl">স্বামীর শিক্ষা<input class="hym-inp" data-cfg="spouseEdu" value="${cfg.spouseEdu}"></label></div><div class="hym-grid3"><button class="hym-btn soft ${cfg.floor === 'ঢালাই' ? 'on' : ''}" data-floor="ঢালাই">ঢালাই</button><button class="hym-btn soft ${cfg.floor === 'মাটি' ? 'on' : ''}" data-floor="মাটি">মাটি</button><button class="hym-btn soft ${cfg.floor === 'উভয়' ? 'on' : ''}" data-floor="উভয়">উভয়</button></div><div class="hym-grid2"><label class="hym-lbl">মোবাইল ব্যাংকিং<select class="hym-sel" data-cfg="mfs">${['কোন হিসাব খোলা নাই','বিকাশ','নগদ','রকেট','উপায়','এমক্যাশ'].map(o => `<option ${cfg.mfs === o ? 'selected' : ''}>${o}</option>`).join('')}</select></label><label class="hym-lbl">ব্যাংক শাখা<input class="hym-inp" data-cfg="branch" value="${cfg.branch}"></label></div><button class="hym-btn green" id="apply-linked">🔄 কনফিগারেশন প্রয়োগ করুন</button></div>`;

const renderAuto = () => `${stepBar()}${renderSmart()}${renderLinked()}<div class="hym-card"><div style="display:flex;justify-content:space-between;align-items:center"><b>⚡ ধাপ ${['১','২','৩','৪','৫','৬','৭','৮','৯'][step - 1]} · ${stepNames[step] || ''}</b><button class="hym-btn soft ${cfg.autoSync ? 'on' : ''}" id="toggle-sync" style="width:auto">${cfg.autoSync ? 'অটো-সিঙ্ক: ON' : 'অটো-সিঙ্ক: OFF'}</button></div><button class="hym-btn" id="fill-current">⚡ এই ধাপ ফিল করুন</button>${step === 8 ? '<button class="hym-btn green" id="fill-members-direct">🟢 সব সদস্য কার্ডে অটোফিল করুন</button>' : ''}<div class="hym-grid2" style="margin-top:4px"><button class="hym-btn soft" id="hym-clear-box" style="background:rgba(255,149,0,.35)">🧹 উইজার্ড বক্স ক্লিয়ার</button><button class="hym-btn red" id="hym-close-btn">✕ এপ ক্লোজ</button></div></div>`;

const renderGen = () => `<div class="hym-card"><b>🎨 গ্লাস থিম ও ব্লার ছবি</b><div class="hym-grid2"><button class="hym-btn soft ${cfg.theme === 'sunset' ? 'on' : ''}" data-theme="sunset">Glassy Sunset</button><button class="hym-btn soft ${cfg.theme === 'violet' ? 'on' : ''}" data-theme="violet">Glassy Violet</button><button class="hym-btn soft ${cfg.theme === 'carbon' ? 'on' : ''}" data-theme="carbon">Carbon Glass</button><button class="hym-btn soft ${cfg.theme === 'frost' ? 'on' : ''}" data-theme="frost">Frost Light</button></div><label class="hym-lbl">🖼️ ব্লার ব্যাকগ্রাউন্ড ছবি:<input type="file" id="hym-bg-file" accept="image/*" class="hym-inp" style="padding:4px"></label>${cfg.bgImg ? '<button class="hym-btn soft" id="hym-bg-clear">ব্যাকগ্রাউন্ড ছবি মুছুন</button>' : ''}<label class="hym-lbl">বিভাগ<input class="hym-inp" data-cfg="div" value="${cfg.div}"></label><label class="hym-lbl">জেলা<input class="hym-inp" data-cfg="dist" value="${cfg.dist}"></label><label class="hym-lbl">উপজেলা<input class="hym-inp" data-cfg="upazila" value="${cfg.upazila}"></label><label class="hym-lbl">পৌরসভা<input class="hym-inp" data-cfg="pourashava" value="${cfg.pourashava}"></label><label class="hym-lbl">ব্যাংক শাখা<input class="hym-inp" data-cfg="branch" value="${cfg.branch}"></label><button class="hym-btn green" id="save-cfg">সেট করুন</button><div class="hym-grid2" style="margin-top:4px"><button class="hym-btn soft" id="hym-clear-box2" style="background:rgba(255,149,0,.35)">🧹 উইজার্ড বক্স ক্লিয়ার</button><button class="hym-btn red" id="hym-close-btn2">✕ এপ ক্লোজ</button></div></div>`;

const clearBox = () => {
  cfg.ocrInput = ''; cfg.parsedDocs = []; cfg.memberConfigs = []; cfg.members = {};
  cfg.mobile = ''; cfg.addr = ''; cfg.maleCount = '১'; cfg.femaleCount = '১';
  cfg.totalMembers = '০'; cfg.childUnder18 = '০';
  save(); render(); status.textContent = '🧹 উইজার্ড বক্স ক্লিয়ার হয়েছে';
};

const bind = () => {
  body.querySelectorAll('[data-step]').forEach(b => b.onclick = () => { cfg.manualStep = +b.dataset.step; step = cfg.manualStep; save(); render(); });
  body.querySelectorAll('[data-floor]').forEach(b => b.onclick = () => { cfg.floor = b.dataset.floor; save(); render(); });
  body.querySelectorAll('[data-theme]').forEach(b => b.onclick = () => { cfg.theme = b.dataset.theme; save(); applyTheme(); render(); });

  const bg = body.querySelector('#hym-bg-file');
  if (bg) bg.onchange = e => {
    const f = e.target.files && e.target.files[0]; if (!f) return;
    const r = new FileReader();
    r.onload = () => {
      const img = new Image();
      img.onload = () => {
        const cv = document.createElement('canvas'), mw = 600, sc = Math.min(1, mw / img.width);
        cv.width = Math.round(img.width * sc); cv.height = Math.round(img.height * sc);
        cv.getContext('2d').drawImage(img, 0, 0, cv.width, cv.height);
        cfg.bgImg = cv.toDataURL('image/jpeg', .72); save(); applyTheme(); render();
      };
      img.src = r.result;
    };
    r.readAsDataURL(f);
  };
  const bc = body.querySelector('#hym-bg-clear'); if (bc) bc.onclick = () => { cfg.bgImg = ''; save(); applyTheme(); render(); };

  const ta = body.querySelector('#hym-ocr-ta'); if (ta) ta.oninput = () => { cfg.ocrInput = ta.value; save(); };
  const cp = body.querySelector('#hym-copy-ai'); if (cp) cp.onclick = () => { navigator.clipboard.writeText(AI_PROMPT); status.textContent = 'AI Prompt কপি হয়েছে'; };
  const sub = body.querySelector('#hym-submit-ocr');
  if (sub) sub.onclick = () => {
    if (ta) cfg.ocrInput = ta.value;
    const docs = parseAll(cfg.ocrInput);
    cfg.parsedDocs = docs;
    cfg.memberConfigs = docs.map((d, i) => {
      const age = calcAge(d.dob);
      const rel = i === 0 ? 'নিজ' : (i === 1 ? 'স্বামী' : 'পুত্র');
      const sp = i === 1 ? spouseStatus(age, EDU[0]) : null;
      return {
        nameIdx: i, relation: rel, gender: d.gender || (i === 0 ? 'নারী' : 'পুরুষ'),
        edu: EDU[0], occ: i === 0 ? 'গৃহিণী' : (i === 1 ? sp.occ : 'বেকার'),
        religion: i === 0 ? (cfg.rel || 'ইসলাম') : (cfg.memberConfigs[0]?.religion || 'ইসলাম'),
        lit: LIT[0], health: i === 1 ? sp.health : 'কর্মক্ষম',
        income: i === 0 ? '0' : (i === 1 ? sp.income : '0')
      };
    });
    rebuild(); save(); render();
    status.textContent = `✅ ${docs.length} জন সদস্য তৈরি হয়েছে`;
  };

  body.querySelectorAll('[data-mc]').forEach(el => {
    const [is, key] = el.dataset.mc.split(':'), i = +is;
    const upd = () => {
      if (!cfg.memberConfigs[i]) cfg.memberConfigs[i] = {};
      cfg.memberConfigs[i][key] = key === 'nameIdx' ? +el.value : el.value;
      if (key === 'edu') cfg.memberConfigs[i].lit = litFromEdu(el.value);
      if (i === 0 && key === 'religion') cfg.memberConfigs.forEach(c => c.religion = el.value);
      rebuild(); save();
    };
    if (el.tagName === 'SELECT') { el.onchange = () => { upd(); render(); }; }
    else { el.oninput = () => { upd(); }; }
  });

  const cf = body.querySelector('#hym-confirm-family');
  if (cf) cf.onclick = async () => {
    rebuild(); render();
    if (detectStep() === 8) {
      status.textContent = '⏳ সদস্য কার্ডে ফিল হচ্ছে...';
      const c = await fillAllMembers();
      status.textContent = `✅ ${c} জন সদস্য কার্ডে ফিল হয়েছে`;
    } else status.textContent = '✅ সদস্য ডেটা প্রস্তুত (ধাপ ৮-এ গিয়ে ফিল করুন)';
  };

  const al = body.querySelector('#apply-linked');
  if (al) al.onclick = () => { save(); rebuild(); render(); status.textContent = '✅ সব ধাপের কনফিগ লিংক হয়েছে'; };

  const ts = body.querySelector('#toggle-sync');
  if (ts) ts.onclick = () => { cfg.autoSync = !cfg.autoSync; save(); render(); status.textContent = cfg.autoSync ? 'অটো-সিঙ্ক চালু' : 'অটো-সিঙ্ক বন্ধ'; };

  const fc = body.querySelector('#fill-current');
  if (fc) fc.onclick = async () => { status.textContent = '⏳ ফিল হচ্ছে...'; await fillCurrent(); status.textContent = `✅ ধাপ ${step} ফিল সম্পন্ন`; };

  const fm = body.querySelector('#fill-members-direct');
  if (fm) fm.onclick = async () => { status.textContent = '⏳ সব সদস্য কার্ডে ফিল হচ্ছে...'; const c = await fillAllMembers(); status.textContent = `✅ ${c} জন সদস্য কার্ডে ফিল হয়েছে`; };

  const c1 = body.querySelector('#hym-clear-box'); if (c1) c1.onclick = clearBox;
  const c2 = body.querySelector('#hym-clear-box2'); if (c2) c2.onclick = clearBox;
  const x1 = body.querySelector('#hym-close-btn'); if (x1) x1.onclick = () => { dock.style.display = 'none'; };
  const x2 = body.querySelector('#hym-close-btn2'); if (x2) x2.onclick = () => { dock.style.display = 'none'; };

  body.querySelectorAll('[data-cfg]').forEach(i => i.oninput = i.onchange = () => { cfg[i.dataset.cfg] = i.value; save(); });
  const sv = body.querySelector('#save-cfg');
  if (sv) sv.onclick = () => { save(); rebuild(); render(); status.textContent = 'সেভ হয়েছে'; };
};

const render = () => {
  title.textContent = `AL MUHID · ধাপ ${['১','২','৩','৪','৫','৬','৭','৮','৯'][step - 1] || step} · ${stepNames[step] || ''}`;
  body.innerHTML = activeTab === 'auto' ? renderAuto() : renderGen();
  bind();
};

let last = step, busy = false;
setInterval(async () => {
  const d = detectStep();
  if (d !== last) {
    last = d; cfg.activeStep = d; cfg.manualStep = 0; step = d; save(); render();
    status.textContent = `🔍 ধাপ ${step} (${stepNames[step] || ''}) শনাক্ত`;
    if (cfg.autoSync && d !== 3 && !busy) {
      busy = true; status.textContent = `⚡ ধাপ ${step} অটো-ফিল হচ্ছে...`;
      await wait(600);
      try { await fillCurrent(); status.textContent = `✅ ধাপ ${step} অটো-ফিল সম্পন্ন`; } catch {}
      busy = false;
    }
  }
}, 1000);

dock.querySelector('#tab-gen').onclick = () => { activeTab = 'gen'; render(); };
dock.querySelector('#tab-auto').onclick = () => { activeTab = 'auto'; render(); };
dock.querySelector('#hym-th').onclick = () => { const ks = Object.keys(THEMES); cfg.theme = ks[(ks.indexOf(cfg.theme) + 1) % ks.length]; save(); applyTheme(); };
dock.querySelector('#hym-clear-all').onclick = clearBox;
dock.querySelector('#hym-close-app').onclick = () => { dock.style.display = 'none'; };

let w = 450, h = 660;
dock.querySelector('#hym-inc').onclick = () => { w = Math.min(650, w + 40); h = Math.min(790, h + 40); dock.style.width = w + 'px'; dock.style.height = h + 'px'; };
dock.querySelector('#hym-dec').onclick = () => { w = Math.max(300, w - 40); h = Math.max(300, h - 40); dock.style.width = w + 'px'; dock.style.height = h + 'px'; };
let min = false;
dock.querySelector('#hym-min').onclick = () => { min = !min; body.style.display = min ? 'none' : 'flex'; dock.querySelector('.hym-tabs').style.display = min ? 'none' : 'grid'; dock.querySelector('.hym-ft').style.display = min ? 'none' : 'flex'; dock.style.height = min ? '48px' : h + 'px'; };

let mv = false, drag = 0, dx = 0, dy = 0;
const mvb = dock.querySelector('#hym-move');
mvb.onclick = () => { mv = !mv; mvb.classList.toggle('active', mv); status.textContent = mv ? 'মুভ মোড অন' : 'মুভ মোড অফ'; };
const sd = e => {
  if (!mv && !e.target.closest('#hym-hd')) return;
  drag = 1;
  const x = e.touches ? e.touches[0].clientX : e.clientX;
  const y = e.touches ? e.touches[0].clientY : e.clientY;
  dx = x - dock.offsetLeft; dy = y - dock.offsetTop;
};
const dd = e => {
  if (!drag) return;
  const x = e.touches ? e.touches[0].clientX : e.clientX;
  const y = e.touches ? e.touches[0].clientY : e.clientY;
  dock.style.left = Math.max(0, x - dx) + 'px'; dock.style.top = Math.max(0, y - dy) + 'px';
  dock.style.right = 'auto'; dock.style.bottom = 'auto';
};
dock.addEventListener('mousedown', sd); document.addEventListener('mousemove', dd); document.addEventListener('mouseup', () => drag = 0);
dock.addEventListener('touchstart', sd, { passive: true }); document.addEventListener('touchmove', dd, { passive: true }); document.addEventListener('touchend', () => drag = 0);

render();
})();
