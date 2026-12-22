(() => {
'use strict';
const HOST_ID = 'hym-glass-widget-host';
if (document.getElementById(HOST_ID)) return;

const STORAGE_KEY = 'hym_glass_widget_v4_member_card';
const sleep = ms => new Promise(r => setTimeout(r, ms));
const bn2en = s => String(s || '').replace(/[০-৯]/g, d => '০১২৩৪৫৬৭৮৯'.indexOf(d));
const en2bn = n => String(n).replace(/\d/g, d => '০১২৩৪৫৬৭৮৯'[d]);
const norm = s => String(s || '').normalize('NFC').replace(/[\u200b\u200c\u200d]/g, '').replace(/[০-৯]/g, d => '0123456789'['০১২৩৪৫৬৭৮৯'.indexOf(d)]).replace(/[\s\-–—_:：|।,\(\)\/\.\*]+/g, '').toLowerCase();
const spaceNorm = s => String(s || '').replace(/\s+/g, ' ').trim();

const STEPS = [
  { id: 1,  name: 'যাচাইকরণ',            noAutofill: false },
  { id: 2,  name: 'ব্যক্তিগত তথ্য',        noAutofill: false },
  { id: 3,  name: 'ছবি ও সনাক্তকরণ',       noAutofill: true  },
  { id: 4,  name: 'যোগাযোগের তথ্য',        noAutofill: false },
  { id: 5,  name: 'প্রোগ্রাম অনুযায়ী তথ্য', noAutofill: false },
  { id: 6,  name: 'ব্যাংক/এমএফএস তথ্য',    noAutofill: false },
  { id: 7,  name: 'যোগ্যতার অন্যান্য তথ্য',noAutofill: false },
  { id: 8,  name: 'পারিবারিক তথ্য',        noAutofill: false },
  { id: 9,  name: 'অর্থ ব্যবহার',          noAutofill: false },
  { id: 10, name: 'অতিরিক্ত তথ্য',         noAutofill: true  },
  { id: 11, name: 'সম্মতি ও ঘোষণা',        noAutofill: true  }
];

const MEMBER_COLORS = {
  1: { main: '#2563eb', tint: '#eff6ff' },
  2: { main: '#059669', tint: '#ecfdf5' },
  3: { main: '#7c3aed', tint: '#f5f3ff' },
  4: { main: '#d97706', tint: '#fffbeb' },
  5: { main: '#db2777', tint: '#fdf2f8' }
};

const DEFAULTS = {
  step: 1,
  activeMember: 1,
  theme: 'sage',
  scale: 100,
  minimized: false,
  autoSync: true,
  elapsed: 0,
  pos: { x: null, y: null },
  area: {
    div: 'ময়মনসিংহ',
    dist: 'ময়মনসিংহ',
    areaType: 'উপজেলা',
    upazila: 'গৌরীপুর',
    subLoc: 'গৌরীপুর',
    pourashava: 'GAURIPUR PAURASHAVA',
    ward: 'ওয়ার্ড নং ০২',
    post: '2270',
    village: '',
    branch: 'গৌরীপুর শাখা',
    bank: 'সোনালী ব্যাংক',
    sameAddress: true
  },
  step5: { social: 'না', mfs: 'বিকাশ', abroadMale: '০', abroadFemale: '০', abroadThird: '০' },
  step7: {
    ethnicity: 'না', residence: 'জেলা পৌরসভা', landOwnership: 'নিজস্ব',
    spouseEdu: 'স্বামী নেই', separateKitchen: 'না', separateRoom: 'না',
    roof: 'টিন/কাঠ', wall: 'টিন/কাঠের', water: 'টিউবওয়েল',
    fuel: 'খড়/পাতা', lpg: '০ কেজি', toilet: 'স্যানিটারি/উত্তর ল্যাট্রিন',
    electricity: 'জাতীয় গ্রিড', landSize: '০.০০ একর বা তার কম',
    foreignRemittance: 'না', workType: 'অকৃষি খাতে শ্রম', diesel: '০ কেজি', roomCount: '১',
    assets: ['মোবাইল ফোন', 'খাট', 'বৈদ্যুতিক পাখা', 'টিউবওয়েল']
  },
  step9: { food: 1200, medical: 200, education: 0, housing: 300, clothing: 500, income: 0, savings: 200, debt: 100, other: 0 },
  members: {
    1: { relation: 'নিজ', nameBn: '', nameEn: '', idType: '1', idNo: '', dob: '', gender: '', marital: '', religion: 'ইসলাম', fatherBn: '', fatherEn: '', motherBn: '', motherEn: '', literacy: '', education: '', isStudent: '', job: '', health: '', income: '' },
    2: { relation: '', nameBn: '', nameEn: '', idType: '1', idNo: '', dob: '', gender: '', marital: '', religion: '', fatherBn: '', fatherEn: '', motherBn: '', motherEn: '', literacy: '', education: '', isStudent: '', job: '', health: '', income: '' },
    3: { relation: '', nameBn: '', nameEn: '', idType: '1', idNo: '', dob: '', gender: '', marital: '', religion: '', fatherBn: '', fatherEn: '', motherBn: '', motherEn: '', literacy: '', education: '', isStudent: '', job: '', health: '', income: '' },
    4: { relation: '', nameBn: '', nameEn: '', idType: '1', idNo: '', dob: '', gender: '', marital: '', religion: '', fatherBn: '', fatherEn: '', motherBn: '', motherEn: '', literacy: '', education: '', isStudent: '', job: '', health: '', income: '' },
    5: { relation: '', nameBn: '', nameEn: '', idType: '1', idNo: '', dob: '', gender: '', marital: '', religion: '', fatherBn: '', fatherEn: '', motherBn: '', motherEn: '', literacy: '', education: '', isStudent: '', job: '', health: '', income: '' }
  },
  applied: { 1: false, 2: false, 3: false, 4: false, 5: false },
  ocrRaw: ''
};

function mergeDeep(base, ext) {
  const out = Object.assign({}, base);
  if (!ext || typeof ext !== 'object') return out;
  for (const k of Object.keys(ext)) {
    if (ext[k] && typeof ext[k] === 'object' && !Array.isArray(ext[k])) {
      out[k] = mergeDeep(base[k] || {}, ext[k]);
    } else if (ext[k] !== undefined) {
      out[k] = ext[k];
    }
  }
  return out;
}
let state = mergeDeep(DEFAULTS, (() => {
  try { return JSON.parse(localStorage.getItem(STORAGE_KEY) || 'null'); } catch { return null; }
})());

const save = () => { try { localStorage.setItem(STORAGE_KEY, JSON.stringify(state)); } catch {} };
const copyText = t => {
  try { navigator.clipboard?.writeText(t); return; } catch {}
  try {
    const ta = document.createElement('textarea');
    ta.value = t; document.body.appendChild(ta); ta.select();
    document.execCommand('copy'); ta.remove();
  } catch {}
};

function normalizeDob(raw = '') {
  const s = bn2en(raw).trim().replace(/[-.]/g, '/');
  if (/^\d{4}\/\d{1,2}\/\d{1,2}$/.test(s)) {
    const [y, m, d] = s.split('/');
    return `${d.padStart(2, '0')}/${m.padStart(2, '0')}/${y}`;
  }
  const m = s.match(/^(\d{1,2})\/(\d{1,2})\/(\d{4})$/);
  if (m) return `${m[1].padStart(2, '0')}/${m[2].padStart(2, '0')}/${m[3]}`;
  return s;
}

function calcAge(dob) {
  const m = bn2en(dob || '').match(/(\d{1,2})[\/\-.](\d{1,2})[\/\-.](\d{4})/);
  if (!m) return null;
  const d = +m[1], mo = +m[2], y = +m[3];
  const now = new Date();
  let age = now.getFullYear() - y;
  if (now.getMonth() + 1 < mo || (now.getMonth() + 1 === mo && now.getDate() < d)) age--;
  return age;
}

function makeOcrPrompt() {
  return [
    'তুমি বাংলাদেশের NID ও জন্মনিবন্ধন সনদের OCR ডেটা এক্সট্রাক্টর। ছবিতে একাধিক সদস্যের ডকুমেন্ট থাকতে পারে।',
    'প্রতিটি সদস্যের জন্য হুবহু নিচের ফরম্যাটে আউটপুট দাও:',
    '[MEMBER-1]',
    'নাম (বাংলা): ...',
    'নাম (ইংরেজি): ...',
    'পিতা (বাংলা): ...',
    'পিতা (ইংরেজি): ...',
    'মাতা (বাংলা): ...',
    'মাতা (ইংরেজি): ...',
    'লিঙ্গ: নারী/পুরুষ',
    'জন্ম তারিখ: DD/MM/YYYY',
    'নম্বরের ধরন: NID / জন্ম নিবন্ধন',
    'নম্বর: ...',
    '[/MEMBER-1]',
    'নিয়ম: বাংলা-ইংরেজি নাম মেশাবে না, জন্ম তারিখ DD/MM/YYYY, নম্বর স্পেস ছাড়া ১০–১৭ ডিজিট, না থাকলে ফাঁকা রাখবে।'
  ].join('\n');
}

function parseOcrText(raw) {
  const txt = String(raw || '').trim();
  if (!txt) return [];
  if (txt.startsWith('{') || txt.startsWith('[')) {
    try {
      const j = JSON.parse(txt), arr = Array.isArray(j) ? j : [j];
      return arr.map((o, i) => ({
        memberIndex: Number(o.memberIndex || o.index || i + 1),
        relation: o.relation || '',
        nameBn: o.nameBn || o.bn || o.name || '',
        nameEn: o.nameEn || o.en || '',
        idType: (o.idType === '2' || /জন্ম/.test(o.idType || '')) ? '2' : '1',
        idNo: bn2en(o.nid || o.idNo || o.id || '').replace(/\D/g, ''),
        dob: normalizeDob(o.dob || ''),
        gender: o.gender || '',
        marital: o.marital || o.mar || '',
        religion: o.religion || '',
        fatherBn: o.fatherBn || o.faBn || '',
        fatherEn: o.fatherEn || o.faEn || '',
        motherBn: o.motherBn || o.moBn || '',
        motherEn: o.motherEn || o.moEn || ''
      }));
    } catch {}
  }
  const blocks = [...txt.matchAll(/\[MEMBER[-_ ]?(\d+)\]([\s\S]*?)\[\/MEMBER[-_ ]?\1\]/gi)];
  if (blocks.length) {
    return blocks.map(m => {
      const b = m[2], idx = +m[1];
      const pick = re => { const mm = b.match(re); return mm ? mm[1].trim() : ''; };
      const idTypeRaw = pick(/(?:নম্বরের\s*ধরন|ধরন)\s*[:：|]\s*(.+)/i);
      return {
        memberIndex: idx,
        relation: pick(/(?:সম্পর্ক)\s*[:：|]\s*(.+)/i),
        nameBn: pick(/(?:নাম\s*\(বাংলা\)|নাম)\s*[:：|]\s*(.+)/i),
        nameEn: pick(/(?:নাম\s*\(ইংরেজি\))\s*[:：|]\s*(.+)/i),
        idType: /জন্ম/.test(idTypeRaw) ? '2' : '1',
        idNo: bn2en(pick(/(?:নম্বর|এনআইডি|জন্মনিবন্ধন)\s*[:：|]\s*(\d{10,17})/i)).replace(/\D/g, ''),
        dob: normalizeDob(pick(/(?:জন্ম\s*তারিখ)\s*[:：|]\s*(.+)/i)),
        gender: pick(/(?:লিঙ্গ)\s*[:：|]\s*(.+)/i),
        marital: pick(/(?:বৈবাহিক)\s*[:：|]\s*(.+)/i),
        religion: pick(/(?:ধর্ম)\s*[:：|]\s*(.+)/i),
        fatherBn: pick(/(?:পিতা\s*\(বাংলা\)|পিতা|পিতার\s*নাম)\s*[:：|]\s*(.+)/i),
        fatherEn: pick(/(?:পিতা\s*\(ইংরেজি\))\s*[:：|]\s*(.+)/i),
        motherBn: pick(/(?:মাতা\s*\(বাংলা\)|মাতা|মাতার\s*নাম)\s*[:：|]\s*(.+)/i),
        motherEn: pick(/(?:মাতা\s*\(ইংরেজি\))\s*[:：|]\s*(.+)/i)
      };
    });
  }
  return [];
}

function applyChildParentFallback() {
  const m1 = state.members[1] || {};
  let spouseKey = 0;
  for (let i = 2; i <= 5; i++) {
    if (/স্বামী|স্ত্রী/.test(state.members[i]?.relation || '')) { spouseKey = i; break; }
  }
  const sp = spouseKey ? state.members[spouseKey] : null;
  const m1Male = /পুরুষ/.test(m1.gender || '');
  const spMale = sp && /পুরুষ/.test(sp.gender || '');

  for (let i = 2; i <= 5; i++) {
    const m = state.members[i];
    if (!m || (!m.nameBn && !m.nameEn)) continue;
    if (/পুত্র|কন্যা|ছেলে|মেয়ে|সন্তান/.test(m.relation || '')) {
      if (!m.fatherBn || !m.fatherEn) {
        if (m1Male && m1.nameBn) { m.fatherBn = m.fatherBn || m1.nameBn; m.fatherEn = m.fatherEn || m1.nameEn; }
        else if (sp && spMale && sp.nameBn) { m.fatherBn = m.fatherBn || sp.nameBn; m.fatherEn = m.fatherEn || sp.nameEn; }
      }
      if (!m.motherBn || !m.motherEn) {
        if (!m1Male && m1.nameBn) { m.motherBn = m.motherBn || m1.nameBn; m.motherEn = m.motherEn || m1.nameEn; }
        else if (sp && !spMale && sp.nameBn) { m.motherBn = m.motherBn || sp.nameBn; m.motherEn = m.motherEn || sp.nameEn; }
      }
    }
  }
}

/* ================= PORTAL DOM & VUETIFY ENGINE (code.js integrated) ================= */
function detectPageStep() {
  const active = document.querySelector('.family-card-form-step--active');
  if (active) {
    const all = [...document.querySelectorAll('.family-card-form-step')];
    const idx = all.indexOf(active) + 1;
    if (idx >= 1 && idx <= 11) return idx;
  }
  const activeTab = document.querySelector('[id^="tab-"][aria-selected="true"], .v-tab--active[href*="tab-"], [data-step].active');
  if (activeTab) {
    const m = (activeTab.id || activeTab.getAttribute('href') || activeTab.dataset.step || '').match(/([1-9])/);
    if (m) return Number(m[1]);
  }
  const cards = [...document.querySelectorAll('.family-card-form-card')].filter(e => e.getClientRects().length > 0);
  if (cards.length) {
    const tab = cards[cards.length - 1].getAttribute('data-family-card-tab');
    const tabMap = { '0': 1, '1': 2, '9': 3, '2': 4, '3': 5, '4': 6, '5': 7, '6': 8, '10': 9, '7': 10, '11': 11 };
    if (tabMap[tab]) return tabMap[tab];
  }
  return state.step || 1;
}

function goToPortalStep(n) {
  const all = [...document.querySelectorAll('.family-card-form-step')];
  if (all[n - 1]) { all[n - 1].click(); return true; }
  return false;
}

function getActiveFormRoot() {
  const cards = [...document.querySelectorAll('.family-card-form-card')].filter(e => e.getClientRects().length > 0);
  if (cards.length) return cards[cards.length - 1];
  const form = document.querySelector('form');
  return form || document.body;
}

function setNativeValue(el, value) {
  if (!el || value === undefined || value === null || String(value) === '') return false;
  const val = String(value).trim();
  try {
    const wasDis = el.disabled, wasRo = el.readOnly;
    if (wasDis) el.disabled = false;
    if (wasRo) el.readOnly = false;
    const proto = el.tagName === 'TEXTAREA' ? HTMLTextAreaElement.prototype : HTMLInputElement.prototype;
    const desc = Object.getOwnPropertyDescriptor(proto, 'value');
    desc?.set?.call(el, val);
    el.dispatchEvent(new Event('input', { bubbles: true, composed: true }));
    el.dispatchEvent(new Event('change', { bubbles: true, composed: true }));
    el.dispatchEvent(new Event('blur', { bubbles: true, composed: true }));
    const tf = el.closest('.v-input');
    if (tf && tf.__vue__) {
      try { tf.__vue__.internalValue = val; tf.__vue__.lazyValue = val; tf.__vue__.$emit('input', val); tf.__vue__.$emit('change', val); } catch {}
    }
    if (wasDis) el.disabled = true;
    if (wasRo) el.readOnly = true;
    return true;
  } catch { return false; }
}

function mapCardFields(card) {
  const map = {};
  card.querySelectorAll('.v-input, .keyboard-datepicker').forEach(wrap => {
    const labelEl = wrap.closest('.col, [class*="col-"]')?.querySelector('label') || wrap.querySelector('label');
    const label = spaceNorm(labelEl?.textContent || '');
    const input = wrap.querySelector('input:not([type="hidden"]):not([type="radio"]):not([type="checkbox"])');
    if (!label || !input) return;
    const isSelect = wrap.classList.contains('v-select') || wrap.classList.contains('v-autocomplete');
    const isDisabled = input.disabled || wrap.classList.contains('v-input--is-disabled');
    const isReadonly = input.readOnly || wrap.classList.contains('v-input--is-readonly');
    map[label] = { label, el: input, wrap, isSelect, isDisabled, isReadonly, value: input.value };
  });
  return map;
}

async function selectVuetifyOptionByWrap(wrapOrInput, optionText) {
  if (!wrapOrInput || !optionText) return false;
  const wrap = wrapOrInput.closest?.('.v-input') || wrapOrInput.wrap || wrapOrInput;
  const activator = wrap.querySelector("[role='button'], [role='combobox'], .v-input__slot") || wrap.querySelector('input') || wrap;
  activator.click();
  await sleep(200);

  const menuId = activator.getAttribute?.('aria-owns');
  const menu = menuId ? document.getElementById(menuId) : null;
  const items = [
    ...(menu ? menu.querySelectorAll('.v-list-item') : []),
    ...document.querySelectorAll('.v-menu__content.menuable__content__active .v-list-item, .v-menu__content .v-list-item')
  ].filter(i => i.getClientRects().length > 0);

  const tn = norm(optionText);
  let target = items.find(item => norm(item.textContent) === tn);
  if (!target) target = items.find(item => norm(item.textContent).includes(tn) || tn.includes(norm(item.textContent)));
  if (target) {
    target.click();
    await sleep(160);
    return true;
  }
  document.body.click();
  return false;
}

function findFieldInContainer(container, labelRegexList) {
  if (!container) return null;
  const regs = labelRegexList.map(r => r instanceof RegExp ? r : new RegExp(r, 'i'));
  const wraps = [...container.querySelectorAll('.v-input, .keyboard-datepicker')];
  for (const wrap of wraps) {
    const labelEl = wrap.closest('.col, [class*="col-"]')?.querySelector('label') || wrap.querySelector('label');
    const label = spaceNorm(labelEl?.textContent || '');
    if (!label) continue;
    const n = norm(label);
    if (regs.some(r => r.test(n) || r.test(label))) {
      const input = wrap.querySelector('input:not([type="hidden"]):not([type="radio"]):not([type="checkbox"]), textarea');
      return { wrap, input, label, isSelect: wrap.classList.contains('v-select') || wrap.classList.contains('v-autocomplete') };
    }
  }
  return null;
}

async function setFieldByLabel(container, labelRegexList, value) {
  if (!value && value !== 0) return false;
  const f = findFieldInContainer(container, labelRegexList);
  if (!f) return false;
  if (f.isSelect) return await selectVuetifyOptionByWrap(f.wrap, String(value));
  if (f.input) return setNativeValue(f.input, value);
  return false;
}

function setRadioGroup(container, groupLabelRegex, optionLabelRegex) {
  if (!container) return false;
  const groups = [...container.querySelectorAll('.v-input--radio-group')];
  for (const g of groups) {
    const txt = norm(g.innerText || '');
    if (groupLabelRegex.test(txt)) {
      const radios = [...g.querySelectorAll('input[type="radio"]')];
      const target = radios.find(r => optionLabelRegex.test(norm(r.closest('label')?.innerText || r.parentElement?.innerText || '')));
      if (target) { target.click(); return true; }
    }
  }
  return false;
}

function clickCheckboxByLabel(container, regex) {
  if (!container) return false;
  const cbs = [...container.querySelectorAll('input[type="checkbox"]')];
  for (const cb of cbs) {
    const lbl = norm(cb.closest('.v-input')?.innerText || cb.parentElement?.innerText || '');
    if (regex.test(lbl)) {
      if (!cb.checked) cb.click();
      return true;
    }
  }
  return false;
}

/* ================= STEP FILLERS ================= */
async function fillStep1() {
  const root = getActiveFormRoot();
  let n = 0;
  const m1 = state.members[1] || {};
  if (await setFieldByLabel(root, [/ভাতাকার্যক্রম/], 'ফ্যামিলি কার্ড')) n++;
  await sleep(200);
  if (setRadioGroup(root, /যাচাইকরণেরধরন|পরিচিতিনম্বর/, m1.idType === '2' ? /জন্ম/ : /জাতীয়|এনআইডি/)) n++;
  await sleep(200);
  if (await setFieldByLabel(root, [/সম্পূর্ণনামবাংলা|সম্পুর্ণনামবাংলা/], m1.nameBn)) n++;
  if (await setFieldByLabel(root, [/সম্পূর্ণনামইংরেজি|সম্পুর্ণনামইংরেজি/], m1.nameEn)) n++;
  if (await setFieldByLabel(root, [/জাতীয়পরিচিতিনম্বর|এনআইডি/], m1.idNo)) n++;
  await sleep(500);
  if (await setFieldByLabel(root, [/জন্মতারিখ/], m1.dob)) n++;
  if (await setFieldByLabel(root, [/^লিঙ্গ/], m1.gender)) n++;
  return n;
}

async function fillStep2() {
  const root = getActiveFormRoot();
  let n = 0;
  const m1 = state.members[1] || {};
  if (await setFieldByLabel(root, [/পিতারনামবাংলা/], m1.fatherBn)) n++;
  if (await setFieldByLabel(root, [/পিতারনামইংরেজি/], m1.fatherEn)) n++;
  if (await setFieldByLabel(root, [/মাতারনামবাংলা/], m1.motherBn)) n++;
  if (await setFieldByLabel(root, [/মাতারনামইংরেজি/], m1.motherEn)) n++;
  if (await setFieldByLabel(root, [/বৈবাহিকঅবস্থা/], m1.marital || 'বিবাহিত')) n++;
  if (await setFieldByLabel(root, [/^ধর্ম/], m1.religion || 'ইসলাম')) n++;
  return n;
}

async function fillStep4() {
  const root = getActiveFormRoot();
  const a = state.area;
  let n = 0;
  const list = [
    [/বিভাগ/, a.div], [/^জেলা/, a.dist], [/এলাকারধরন/, a.areaType],
    [/^উপজেলা/, a.upazila], [/সাবলোকেশন/, a.subLoc], [/^পৌরসভা/, a.pourashava],
    [/ওয়ার্ড|ওয়ার্ড/, a.ward]
  ];
  for (const [re, val] of list) {
    if (await setFieldByLabel(root, [re], val)) n++;
    await sleep(180);
  }
  if (await setFieldByLabel(root, [/পোস্টকোড/], a.post)) n++;
  if (await setFieldByLabel(root, [/গ্রাম|বাড়ি|রোড|ব্লক|সেকশন/], a.village)) n++;
  if (a.sameAddress && clickCheckboxByLabel(root, /তথ্যসংগ্রহেরঠিকানাএকই/)) n++;
  return n;
}

async function fillStep5() {
  const root = getActiveFormRoot();
  let n = 0;
  const countM = Object.values(state.members).filter(m => m && (m.nameBn || m.nameEn) && /পুরুষ/.test(m.gender || '')).length;
  const countF = Object.values(state.members).filter(m => m && (m.nameBn || m.nameEn) && /নারী/.test(m.gender || '')).length;
  const pairs = [
    [/পুরুষসদস্যসংখ্যা/, en2bn(countM) || '০'],
    [/নারীসদস্যসংখ্যা/, en2bn(countF) || '০'],
    [/হিজড়াসদস্যসংখ্যা|হিজড়াসদস্যসংখ্যা/, '০'],
    [/সমাজসেবা/, state.step5.social],
    [/মোবাইলব্যাংকিং/, state.step5.mfs],
    [/বিদেশে.*পুরুষ/, state.step5.abroadMale],
    [/বিদেশে.*মহিলা|বিদেশে.*নারী/, state.step5.abroadFemale],
    [/বিদেশে.*হিজড়া|বিদেশে.*হিজড়া/, state.step5.abroadThird]
  ];
  for (const [re, val] of pairs) {
    if (await setFieldByLabel(root, [re], val)) n++;
    await sleep(160);
  }
  return n;
}

async function fillStep6() {
  const root = getActiveFormRoot();
  let n = 0;
  if (setRadioGroup(root, /অ্যাকাউন্টধরন/, /ব্যাংক/)) n++;
  await sleep(250);
  if (await setFieldByLabel(root, [/অ্যাকাউন্টেরমালিকানা/, 'নিজ'])) n++;
  if (await setFieldByLabel(root, [/ব্যাংকেরনাম/], state.area.bank)) n++;
  if (await setFieldByLabel(root, [/ব্যাংকশাখারনাম/], state.area.branch)) n++;
  return n;
}

async function fillStep7() {
  const root = getActiveFormRoot();
  const s7 = state.step7;
  let n = 0;
  const totalM = Object.values(state.members).filter(m => m && (m.nameBn || m.nameEn)).length;
  const childM = Object.values(state.members).filter(m => {
    if (!m || (!m.nameBn && !m.nameEn)) return false;
    const age = calcAge(m.dob);
    return age !== null && age < 18;
  }).length;
  const m1 = state.members[1] || {};
  const pairs = [
    [/ক্ষুদ্রনৃগোষ্ঠী/, s7.ethnicity],
    [/কোথায়অবস্থিত|কোথায়অবস্থিত/, s7.residence],
    [/মালিকানাধরণ/, s7.landOwnership],
    [/খানারসদস্যসংখ্যা/, en2bn(totalM) || '১'],
    [/খানারশিশুসংখ্যা/, en2bn(childM) || '০'],
    [/খানারপ্রধানেরবয়স/, calcAge(m1.dob) !== null ? en2bn(calcAge(m1.dob)) + ' বছর' : '৪১-৫৯ বছর'],
    [/খানাপ্রধানেরশিক্ষা/, 'নিরক্ষর'],
    [/স্বামীরশিক্ষা/, s7.spouseEdu],
    [/পৃথকরান্নাঘর/, s7.separateKitchen],
    [/পৃথকখাবারঘর|পৃথককক্ষ/, s7.separateRoom],
    [/প্রধানঘরেরছাদ/, s7.roof],
    [/প্রধানঘরেরদেয়াল/, s7.wall],
    [/খাবারপানিরউৎস/, s7.water],
    [/রান্নারজ্বালানি/, s7.fuel],
    [/এলপিজি/, s7.lpg],
    [/পায়খানা|টয়লেট/, s7.toilet],
    [/বিদ্যুৎলাইনেরউৎস/, s7.electricity],
    [/মোটজমিরপরিমাণ/, s7.landSize],
    [/বিদেশে.*অর্থ/, s7.foreignRemittance],
    [/কৃষিঅথবাঅকৃষিশ্রমিক/, s7.workType],
    [/ডিজেল/, s7.diesel],
    [/মোটরুম|মোটকক্ষ/, s7.roomCount]
  ];
  for (const [re, val] of pairs) {
    if (await setFieldByLabel(root, [re], val)) n++;
    await sleep(140);
  }
  if (clickCheckboxByLabel(root, /^মাটি$/)) n++;
  for (const asset of (s7.assets || [])) {
    if (clickCheckboxByLabel(root, new RegExp(asset.slice(0, 5)))) n++;
  }
  return n;
}

async function fillStep9() {
  const root = getActiveFormRoot();
  const nums = [...root.querySelectorAll('input[type="number"]')];
  const s9 = state.step9;
  const vals = [s9.food, s9.medical, s9.education, s9.housing, s9.clothing, s9.income, s9.savings, s9.debt, s9.other];
  let n = 0;
  for (let i = 0; i < Math.min(nums.length, vals.length); i++) {
    if (setNativeValue(nums[i], vals[i])) n++;
  }
  return n;
}

/* ================= STEP 8: MEMBER CARDS (code.js + code.txt spec) ================= */
async function fcFillMemberSafe(memberIndex, data, { expectedId = '', allowDisabled = false } = {}) {
  const cards = [...document.querySelectorAll('.fm-member-card')];
  const card = cards[memberIndex - 1];
  if (!card) throw new Error(`সদস্য কার্ড #${memberIndex} পাওয়া যায়নি`);

  const fields = mapCardFields(card);
  const idField = Object.entries(fields).find(([k]) => /এনআইডি|জন্মনিবন্ধন/.test(k))?.[1];
  if (expectedId && idField && spaceNorm(idField.value) && spaceNorm(idField.value) !== spaceNorm(expectedId)) {
    throw new Error(`সেফগার্ড ব্লক: কার্ড #${memberIndex} এর আইডি (${idField.value}) মেলেনি (${expectedId})`);
  }

  // Manual fields regex — never autofill these on portal
  const MANUAL_SKIP = /পড়তে|লিখতে|শিক্ষাগত|শিক্ষার্থী|জীবিকা|পেশা|স্বাস্থ্য|আয়|আয়/i;

  let filled = 0;
  for (const [labelPart, val] of Object.entries(data)) {
    if (val === undefined || val === null || val === '') continue;
    const entry = Object.entries(fields).find(([k]) => k.includes(labelPart))?.[1];
    if (!entry) continue;
    if (MANUAL_SKIP.test(entry.label)) continue; // never auto-touch manual fields
    if ((entry.isDisabled || entry.isReadonly) && !allowDisabled) continue;

    if (entry.isSelect) {
      const ok = await selectVuetifyOptionByWrap(entry.wrap, String(val));
      if (ok) filled++;
    } else {
      if (setNativeValue(entry.el, String(val))) filled++;
    }
    await sleep(80);
  }

  // ID Type radio inside card
  const m = state.members[memberIndex] || {};
  if (m.idType) {
    const radios = [...card.querySelectorAll('input[type="radio"]')];
    const target = radios.find(r => r.value === String(m.idType)) ||
      radios.find(r => norm((r.closest('label')?.innerText || r.parentElement?.innerText || '')).includes(m.idType === '2' ? 'জন্ম' : 'জাতীয়'));
    if (target && !target.checked) { target.click(); filled++; }
  }
  return filled;
}

async function fillStep8(targetMemberIndex = 0) {
  applyChildParentFallback();
  let total = 0;
  const idxList = targetMemberIndex > 1
    ? [targetMemberIndex]
    : [1, 2, 3, 4, 5].filter(i => state.members[i] && (state.members[i].nameBn || state.members[i].nameEn));

  for (const idx of idxList) {
    const m = state.members[idx] || {};
    const payload = {
      'সম্পূর্ণ নাম (বাংলা)': m.nameBn,
      'সম্পুর্ণ নাম বাংলায়': m.nameBn,
      'নাম (বাংলা)': m.nameBn,
      'সম্পূর্ণ নাম (ইংরেজি)': m.nameEn,
      'সম্পুর্ণ নাম ইংরেজিতে': m.nameEn,
      'নাম (ইংরেজি)': m.nameEn,
      'খানাপ্রধানের সাথে সম্পর্ক': m.relation,
      'সম্পর্ক': m.relation,
      'পিতার নাম (বাংলা)': m.fatherBn,
      'পিতার নাম (ইংরেজি)': m.fatherEn,
      'মাতার নাম (বাংলা)': m.motherBn,
      'মাতার নাম (ইংরেজি)': m.motherEn,
      'লিঙ্গ': m.gender,
      'বৈবাহিক অবস্থা': m.marital,
      'ধর্ম': m.religion || 'ইসলাম',
      'জন্ম তারিখ': m.dob,
      'এনআইডি': m.idNo,
      'জন্মনিবন্ধন নম্বর': m.idNo
    };
    try {
      const c = await fcFillMemberSafe(idx, payload, { expectedId: '', allowDisabled: false });
      total += c;
      state.applied[idx] = true;
    } catch (e) {
      console.warn(e.message);
    }
    await sleep(180);
  }
  save();
  return total;
}

/* ================= SHADOW DOM WIDGET (HYM Liquid Glass) ================= */
const THEMES = {
  sage:   { bg: 'linear-gradient(155deg,rgba(220,247,232,.58),rgba(16,122,86,.42) 55%,rgba(11,36,28,.82))', accent: 'linear-gradient(135deg,#0f8a57,#19b374)', ink: '#f4fff9', card: 'rgba(255,255,255,.16)', border: 'rgba(255,255,255,.34)' },
  sunset: { bg: 'linear-gradient(155deg,rgba(255,112,82,.45),rgba(124,58,237,.38) 55%,rgba(20,24,42,.82))', accent: 'linear-gradient(135deg,#ff7a59,#7c5cff)', ink: '#ffffff', card: 'rgba(255,255,255,.14)', border: 'rgba(255,255,255,.30)' },
  slate:  { bg: 'linear-gradient(155deg,rgba(186,230,253,.40),rgba(59,130,246,.35) 55%,rgba(15,23,42,.84))', accent: 'linear-gradient(135deg,#0284c7,#4f46e5)', ink: '#f8fafc', card: 'rgba(255,255,255,.14)', border: 'rgba(255,255,255,.28)' }
};

const host = document.createElement('div');
host.id = HOST_ID;
host.style.cssText = 'position:fixed;inset:0;pointer-events:none;z-index:2147483647;';
const root = host.attachShadow({ mode: 'open' });

function paintShell() {
  const th = THEMES[state.theme] || THEMES.sage;
  root.innerHTML = `
  <style>
    :host { all: initial; font-family: "Hind Siliguri", "Noto Sans Bengali", system-ui, sans-serif; }
    .wrap {
      position: fixed; right: 12px; bottom: 12px;
      width: 440px; max-width: calc(100vw - 18px); max-height: 90vh;
      display: flex; flex-direction: column; pointer-events: auto;
      transform: scale(${state.scale / 100}); transform-origin: bottom right;
      color: ${th.ink}; background: ${th.bg};
      backdrop-filter: blur(22px) saturate(170%); -webkit-backdrop-filter: blur(22px) saturate(170%);
      border: 1px solid ${th.border}; border-radius: 24px;
      box-shadow: 0 24px 64px rgba(0,0,0,0.38), inset 0 1px 0 rgba(255,255,255,0.45);
      overflow: hidden;
    }
    .hdr { display: flex; align-items: center; justify-content: space-between; gap: 6px; padding: 10px 12px; background: rgba(255,255,255,0.12); border-bottom: 1px solid ${th.border}; cursor: grab; touch-action: none; user-select: none; }
    .title { font-weight: 800; font-size: 13.5px; white-space: nowrap; }
    .tools { display: flex; gap: 4px; align-items: center; }
    .ibtn { border: 1px solid ${th.border}; background: rgba(255,255,255,0.18); color: ${th.ink}; border-radius: 999px; padding: 3px 8px; font-size: 11px; cursor: pointer; }
    .ibtn.on { background: #fff; color: #0f291e; font-weight: 700; }
    .step-pill { display: flex; align-items: center; gap: 8px; padding: 5px 12px; margin: 6px 10px 0; border-radius: 999px; background: ${th.accent}; color: #fff; font-weight: 800; font-size: 12px; align-self: flex-start; }
    .step-pill b { font-size: 18px; line-height: 1; background: rgba(255,255,255,0.26); padding: 1px 8px; border-radius: 999px; }
    .strip { display: grid; grid-template-columns: repeat(4, 1fr); gap: 4px; padding: 6px 8px; background: rgba(0,0,0,0.16); border-bottom: 1px solid ${th.border}; }
    .sbtn { padding: 5px 3px; border-radius: 9px; border: 1px solid ${th.border}; background: rgba(255,255,255,0.10); color: ${th.ink}; font-weight: 700; font-size: 10px; cursor: pointer; text-align: center; line-height: 1.2; }
    .sbtn.no-autofill { border: 2px solid #dc2626; background: rgba(220,38,38,0.24); }
    .sbtn.active { background: ${th.accent}; color: #fff; }
    .sbtn.active.no-autofill { background: #dc2626; color: #fff; border-color: #fff; }
    .body { padding: 9px; overflow-y: auto; display: flex; flex-direction: column; gap: 8px; }
    .card { background: ${th.card}; border: 1px solid ${th.border}; border-radius: 16px; padding: 9px; display: flex; flex-direction: column; gap: 6px; }
    .row { display: flex; gap: 5px; flex-wrap: wrap; align-items: center; }
    .between { justify-content: space-between; }
    .lbl { font-size: 11px; font-weight: 700; }
    .meta { font-size: 11px; opacity: 0.92; }
    .mbar { display: flex; gap: 8px; margin-bottom: 4px; flex-wrap: wrap; align-items: center; }
    .mbtn { width: 38px; height: 38px; border-radius: 50%; border: 2px solid transparent; background: #dc2626; color: #fff; font-weight: 800; font-size: 15px; cursor: pointer; box-shadow: 0 5px 12px rgba(220,38,38,0.3); }
    .mbtn.complete { background: #059669; box-shadow: 0 5px 12px rgba(5,150,105,0.35); }
    .mbtn.active { border-color: #fff; transform: scale(1.08); }
    .grid2 { display: grid; grid-template-columns: 1fr 1fr; gap: 5px; }
    .fbox { background: rgba(255,255,255,0.14); border: 1px solid ${th.border}; border-radius: 10px; padding: 4px 6px; display: flex; flex-direction: column; gap: 2px; }
    .fbox label { font-size: 10px; font-weight: 700; opacity: 0.9; }
    .fbox input, .fbox select { width: 100%; border: 1px solid rgba(255,255,255,0.28); border-radius: 6px; background: rgba(0,0,0,0.26); color: #fff; padding: 4px 6px; font-size: 11px; box-sizing: border-box; }
    .fbox select option { background: #1e293b; color: #fff; }
    .manual-box { border: 1px dashed rgba(255,255,255,0.45); border-radius: 12px; padding: 7px; background: rgba(0,0,0,0.16); display: flex; flex-direction: column; gap: 5px; }
    .manual-box h4 { margin: 0; font-size: 11px; color: #fde68a; }
    textarea { width: 100%; box-sizing: border-box; min-height: 54px; border-radius: 10px; border: 1px solid ${th.border}; background: rgba(0,0,0,0.28); color: #fff; padding: 6px; font-size: 11px; }
    .bigbtn { width: 100%; border: 0; border-radius: 999px; padding: 11px; background: #09090b; color: #fff; font-weight: 800; font-size: 14px; cursor: pointer; box-shadow: 0 8px 20px rgba(0,0,0,0.24); }
    .bigbtn.state-success { background: #059669; }
    .bigbtn.state-error { background: #dc2626; }
    .chip { border: 1px solid ${th.border}; background: rgba(255,255,255,0.14); color: ${th.ink}; border-radius: 999px; padding: 5px 9px; font-size: 11px; cursor: pointer; font-weight: 600; }
    .chip.on { background: #fff; color: #0b2b1e; font-weight: 700; }
    .ftr { display: flex; justify-content: space-between; align-items: center; padding: 6px 11px; font-size: 11px; background: rgba(0,0,0,0.28); border-top: 1px solid ${th.border}; }
    .hide { display: none !important; }
  </style>
  <div class="wrap" id="wrap">
    <div class="hdr" id="drag">
      <span class="title" id="hdrTitle">HYM · ধাপ ১</span>
      <div class="tools">
        <span class="ibtn" id="tm">00:00</span>
        <button class="ibtn ${state.autoSync ? 'on' : ''}" id="syncBtn">Sync</button>
        <button class="ibtn" id="auditBtn">🔍</button>
        <button class="ibtn" id="minBtn">—</button>
        <button class="ibtn" id="closeBtn">✕</button>
      </div>
    </div>
    <div class="step-pill"><span id="stepName">যাচাইকরণ</span><b id="stepNum">১</b></div>
    <div class="strip" id="strip"></div>
    <div class="body" id="body"></div>
    <div class="ftr"><span id="st">প্রস্তুত</span><span>HYM Dev</span></div>
  </div>`;
  bindChrome();
  renderStrip();
  renderBody();
}

function bindChrome() {
  const wrap = root.getElementById('wrap');
  const drag = root.getElementById('drag');
  if (state.pos.x !== null && state.pos.y !== null) {
    wrap.style.left = state.pos.x + 'px'; wrap.style.top = state.pos.y + 'px';
    wrap.style.right = 'auto'; wrap.style.bottom = 'auto';
  }
  let d = null;
  drag.onpointerdown = e => {
    if (e.target.closest('button')) return;
    const r = wrap.getBoundingClientRect();
    d = { x: e.clientX - r.left, y: e.clientY - r.top };
    drag.setPointerCapture(e.pointerId);
  };
  drag.onpointermove = e => {
    if (!d) return;
    const x = Math.max(4, Math.min(window.innerWidth - wrap.offsetWidth - 4, e.clientX - d.x));
    const y = Math.max(4, Math.min(window.innerHeight - wrap.offsetHeight - 4, e.clientY - d.y));
    wrap.style.left = x + 'px'; wrap.style.top = y + 'px';
    wrap.style.right = 'auto'; wrap.style.bottom = 'auto';
    state.pos = { x, y };
  };
  drag.onpointerup = () => { if (d) { d = null; save(); } };

  root.getElementById('syncBtn').onclick = () => {
    state.autoSync = !state.autoSync;
    save(); paintShell();
    if (state.autoSync) syncPortalStep(true);
  };
  root.getElementById('minBtn').onclick = () => { state.minimized = !state.minimized; save(); paintShell(); };
  root.getElementById('closeBtn').onclick = () => { host.remove(); };
  root.getElementById('auditBtn').onclick = () => {
    if (window.fcPreviewMembers) {
      console.log('FC Preview:', window.fcPreviewMembers());
      root.getElementById('st').textContent = `কার্ড: ${document.querySelectorAll('.fm-member-card').length} | ধাপ: ${detectPageStep()}`;
    }
  };
}

function renderStrip() {
  const s = root.getElementById('strip');
  s.innerHTML = STEPS.map(x => `<button class="sbtn ${x.noAutofill ? 'no-autofill' : ''} ${state.step === x.id ? 'active' : ''}" data-step="${x.id}">${en2bn(x.id)}. ${x.name}</button>`).join('');
  s.querySelectorAll('.sbtn').forEach(b => {
    b.onclick = () => {
      state.step = Number(b.dataset.step); save();
      goToPortalStep(state.step);
      paintShell();
    };
  });
}

function renderMemberEditor() {
  const idx = state.activeMember;
  const c = MEMBER_COLORS[idx];
  const m = state.members[idx] || {};
  const body = root.getElementById('body');
  const s = STEPS[state.step - 1];

  const titleText = `AL MUHID · ধাপ ${en2bn(state.step)} · ${s.name}`;
  root.getElementById('hdrTitle').textContent = titleText;
  root.getElementById('stepName').textContent = s.name;
  root.getElementById('stepNum').textContent = en2bn(state.step);

  if (state.minimized) { body.classList.add('hide'); return; }
  body.classList.remove('hide');

  if (s.noAutofill) {
    body.innerHTML = `
      <div class="card">
        <div class="lbl" style="color:#fca5a5">সতর্কতা: "${s.name}" ধাপে অটোফিল নিষিদ্ধ (লাল মার্ক)।</div>
        <button class="bigbtn state-error" id="bigBtn">ব্লক! এই ধাপে অটোফিল হবে না</button>
      </div>`;
    return;
  }

  if (state.step === 8) {
    // Member 1-5 selector + code.txt exact layout
    body.innerHTML = `
      <div class="card">
        <div class="between row">
          <span class="lbl">সদস্য বাছুন (লাল = বাকি, সবুজ = সম্পন্ন)</span>
          <div class="row">
            <button class="chip" id="parseOcrBtn">OCR পেস্ট Apply</button>
            <button class="chip" id="promptBtn">AI Prompt কপি</button>
          </div>
        </div>
        <div class="mbar" id="mbar"></div>
        <textarea id="ocrBox" placeholder="[MEMBER-1]...[/MEMBER-1] অথবা JSON পেস্ট করুন">${state.ocrRaw || ''}</textarea>
      </div>

      <div class="card" style="border-color:${c.main}">
        <div class="between row">
          <span class="lbl" style="background:${c.main};padding:2px 8px;border-radius:6px">[MEMBER-${en2bn(idx)}] · ${m.relation || 'সদস্য'}</span>
          <div class="row">
            <button class="chip" id="autoMemberBtn">✓ Auto</button>
            <button class="chip" id="resetMemberBtn">↻ Reset</button>
          </div>
        </div>

        <div class="grid2">
          <div class="fbox"><label>সম্পর্ক</label>
            <select data-mf="relation">
              ${['নিজ (আবেদনকারী)', 'স্বামী', 'স্ত্রী', 'পুত্র', 'কন্যা', 'পিতা', 'মাতা', 'ভাই', 'বোন', 'নাতি', 'নাতনি', 'অন্যান্য']
                .map(o => `<option value="${o.replace(' (আবেদনকারী)', '')}" ${norm(m.relation) === norm(o) || (idx === 1 && o.includes('নিজ')) ? 'selected' : ''}>${o}</option>`).join('')}
            </select>
          </div>
          <div class="fbox"><label>লিঙ্গ</label>
            <select data-mf="gender">
              ${['নারী', 'পুরুষ'].map(o => `<option ${m.gender === o ? 'selected' : ''}>${o}</option>`).join('')}
            </select>
          </div>
          <div class="fbox"><label>নাম (বাংলা)</label><input data-mf="nameBn" value="${(m.nameBn || '').replace(/"/g, '&quot;')}" /></div>
          <div class="fbox"><label>বৈবাহিক অবস্থা</label>
            <select data-mf="marital">
              ${['বিবাহিত', 'অবিবাহিত', 'বিধবা', 'বিপত্নীক', 'তালাকপ্রাপ্ত'].map(o => `<option ${m.marital === o ? 'selected' : ''}>${o}</option>`).join('')}
            </select>
          </div>
          <div class="fbox"><label>নাম (ইংরেজি)</label><input data-mf="nameEn" value="${(m.nameEn || '').replace(/"/g, '&quot;')}" /></div>
          <div class="fbox"><label>ধর্ম</label>
            <select data-mf="religion">
              ${['ইসলাম', 'হিন্দু', 'বৌদ্ধ', 'খ্রিষ্টান', 'অন্যান্য'].map(o => `<option ${m.religion === o ? 'selected' : ''}>${o}</option>`).join('')}
            </select>
          </div>
          <div class="fbox"><label>আইডি নম্বর (NID/জন্মনিবন্ধন)</label><input data-mf="idNo" value="${(m.idNo || '').replace(/"/g, '&quot;')}" /></div>
          <div class="fbox"><label>জন্ম তারিখ (DD/MM/YYYY)</label><input data-mf="dob" value="${(m.dob || '').replace(/"/g, '&quot;')}" /></div>
          <div class="fbox"><label>পিতার নাম (বাংলা)</label><input data-mf="fatherBn" value="${(m.fatherBn || '').replace(/"/g, '&quot;')}" /></div>
          <div class="fbox"><label>পিতার নাম (ইংরেজি)</label><input data-mf="fatherEn" value="${(m.fatherEn || '').replace(/"/g, '&quot;')}" /></div>
          <div class="fbox"><label>মাতার নাম (বাংলা)</label><input data-mf="motherBn" value="${(m.motherBn || '').replace(/"/g, '&quot;')}" /></div>
          <div class="fbox"><label>মাতার নাম (ইংরেজি)</label><input data-mf="motherEn" value="${(m.motherEn || '').replace(/"/g, '&quot;')}" /></div>
        </div>

        <div class="manual-box">
          <h4>ম্যানুয়াল ঘর (অটোফিল হবে না — আপনি সিলেক্ট/লিখবেন)</h4>
          <div class="grid2">
            <div class="fbox"><label>পড়তে/লিখতে পারেন</label>
              <select data-mf="literacy" disabled>
                <option value="">সিলেক্ট করুন</option>
                <option>কোনোটিই না</option><option>শুধু পড়া</option><option>পড়া+লেখা</option>
              </select>
            </div>
            <div class="fbox"><label>শিক্ষাগত যোগ্যতা</label>
              <select data-mf="education" disabled><option value="">সিলেক্ট করুন</option></select>
            </div>
            <div class="fbox"><label>বর্তমানে শিক্ষার্থী</label>
              <select data-mf="isStudent" disabled><option value="">না</option><option>হ্যাঁ</option></select>
            </div>
            <div class="fbox"><label>জীবিকা/পেশা</label>
              <select data-mf="job" disabled><option value="">সিলেক্ট করুন</option></select>
            </div>
            <div class="fbox"><label>স্বাস্থ্য অবস্থা/কর্মক্ষমতা</label>
              <select data-mf="health" disabled><option value="">সিলেক্ট করুন</option></select>
            </div>
            <div class="fbox"><label>বাৎসরিক আয়</label><input data-mf="income" disabled placeholder="হাতে লিখুন" /></div>
          </div>
        </div>

        <button class="bigbtn" id="bigBtn">এই ধাপ (সদস্য ${en2bn(idx)}) অটোফিল করুন</button>
        <button class="chip" id="fillAllMembersBtn" style="text-align:center;">সব সদস্য (১–৫) কার্ডে অটোফিল</button>
      </div>`;

    // Bind member buttons
    const mbar = root.getElementById('mbar');
    for (let i = 1; i <= 5; i++) {
      const b = document.createElement('button');
      b.className = 'mbtn' + (state.applied[i] ? ' complete' : '') + (state.activeMember === i ? ' active' : '');
      b.textContent = en2bn(i);
      b.onclick = () => { state.activeMember = i; save(); renderMemberEditor(); };
      mbar.appendChild(b);
    }

    // Bind auto field inputs
    body.querySelectorAll('[data-mf]').forEach(el => {
      if (el.disabled) return;
      el.oninput = el.onchange = () => {
        state.members[idx][el.dataset.mf] = el.value;
        applyChildParentFallback();
        save();
      };
    });

    root.getElementById('autoMemberBtn').onclick = async () => {
      state.applied[idx] = true; save();
      await fillStep8(idx);
      root.getElementById('st').textContent = `সদস্য ${en2bn(idx)} অটোফিল সম্পন্ন`;
      renderMemberEditor();
    };

    root.getElementById('resetMemberBtn').onclick = () => {
      state.members[idx] = mergeDeep(DEFAULTS.members[1], { relation: '', nameBn: '', nameEn: '', idNo: '', dob: '', gender: '', fatherBn: '', fatherEn: '', motherBn: '', motherEn: '', religion: '' });
      state.applied[idx] = false; save(); renderMemberEditor();
    };

    const ocrBox = root.getElementById('ocrBox');
    ocrBox.oninput = () => { state.ocrRaw = ocrBox.value; save(); };

    root.getElementById('parseOcrBtn').onclick = () => {
      const list = parseOcrText(ocrBox.value);
      if (!list.length) { root.getElementById('st').textContent = 'কোনো সদস্য পাওয়া যায়নি'; return; }
      list.forEach((o, i) => {
        const k = Math.max(1, Math.min(5, o.memberIndex || i + 1));
        state.members[k] = Object.assign({}, state.members[k], o);
        state.applied[k] = true;
      });
      applyChildParentFallback(); save(); renderMemberEditor();
      root.getElementById('st').textContent = `${list.length} জন সদস্য লোড হয়েছে`;
    };

    root.getElementById('promptBtn').onclick = () => {
      copyText(makeOcrPrompt());
      root.getElementById('st').textContent = 'AI Prompt কপি হয়েছে';
    };

    root.getElementById('bigBtn').onclick = runCurrentAutofill;
    root.getElementById('fillAllMembersBtn').onclick = async () => {
      const c = await fillStep8(0);
      root.getElementById('st').textContent = `সব সদস্য কার্ডে ${c}টি ফিল্ড বসেছে`;
    };
    return;
  }

  // Non-member steps (1,2,4,5,6,7,9)
  body.innerHTML = `
    <div class="card">
      <div class="lbl">ধাপ ${en2bn(state.step)} · ${s.name}</div>
      <button class="bigbtn" id="bigBtn">এই ফ্রম অটোফিল করুন</button>
      <button class="chip" id="fillAllBtn" style="text-align:center;">১→৯ সব ধাপ অটোফিল</button>
    </div>
    <div class="card">
      <div class="lbl">দ্রুত সদস্য সারাংশ (ধাপ ৮)</div>
      <div class="meta">সদস্য ১: <b>${state.members[1]?.nameBn || 'খালি'}</b></div>
    </div>`;
  root.getElementById('bigBtn').onclick = runCurrentAutofill;
  root.getElementById('fillAllBtn').onclick = fillAllSequential;
}

async function runCurrentAutofill() {
  const s = STEPS[state.step - 1];
  const btn = root.querySelector('#bigBtn');
  if (!btn) return;
  if (s.noAutofill) {
    btn.className = 'bigbtn state-error';
    btn.textContent = 'ব্লক! এই ধাপে অটোফিল নিষিদ্ধ';
    return;
  }
  btn.className = 'bigbtn';
  btn.textContent = '⏳ ফিল হচ্ছে...';
  try {
    let n = 0;
    if (state.step === 1) n = await fillStep1();
    else if (state.step === 2) n = await fillStep2();
    else if (state.step === 4) n = await fillStep4();
    else if (state.step === 5) n = await fillStep5();
    else if (state.step === 6) n = await fillStep6();
    else if (state.step === 7) n = await fillStep7();
    else if (state.step === 8) n = await fillStep8(state.activeMember);
    else if (state.step === 9) n = await fillStep9();

    btn.className = 'bigbtn state-success';
    btn.textContent = `সফল! ${s.name} — ${n}টি ফিল্ড`;
    root.getElementById('st').textContent = `ধাপ ${en2bn(state.step)} সম্পন্ন`;
    save();
  } catch (e) {
    btn.className = 'bigbtn state-error';
    btn.textContent = 'ত্রুটি: ' + e.message;
  }
}

async function fillAllSequential() {
  for (let s = 1; s <= 9; s++) {
    if (s === 3) continue;
    goToPortalStep(s);
    await sleep(300);
    state.step = s; save(); paintShell();
    const btn = root.querySelector('#bigBtn');
    if (btn) await runCurrentAutofill();
    await sleep(250);
  }
}

let lastStep = 0;
function syncPortalStep(force = false) {
  if (!state.autoSync && !force) return;
  const cur = detectPageStep();
  if (cur && cur !== lastStep) {
    lastStep = cur;
    state.step = cur;
    save();
    paintShell();
  }
}

// Expose safe helpers for console
window.fcPreviewMembers = () => [...document.querySelectorAll('.fm-member-card')].map((card, idx) => ({
  memberIndex: idx + 1,
  title: spaceNorm(card.querySelector('.fm-member-title')?.textContent || ''),
  fields: mapCardFields(card)
}));
window.fcFillMemberSafe = fcFillMemberSafe;

document.body.appendChild(host);
paintShell();
syncPortalStep(true);

setInterval(() => {
  state.elapsed = (state.elapsed || 0) + 1;
  const tm = root.getElementById('tm');
  if (tm) tm.textContent = `${String(Math.floor(state.elapsed / 60)).padStart(2, '0')}:${String(state.elapsed % 60).padStart(2, '0')}`;
  if (state.autoSync) syncPortalStep();
}, 1000);

new MutationObserver(() => syncPortalStep()).observe(document.body, { childList: true, subtree: true, attributes: true, attributeFilter: ['class', 'aria-selected'] });
})();
