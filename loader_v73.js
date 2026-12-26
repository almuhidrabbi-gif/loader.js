// AL_MUHID_PRO_MARKER — v7.4 Liquid Glass
(() => {
'use strict';
const HOST_ID = 'al-muhid-pro-host';
if (document.getElementById(HOST_ID)) return;

const VERSION = '7.4';
const STORAGE_KEY = 'al_muhid_pro_v74';
const OLD_KEYS = ['al_muhid_pro_v73','al_muhid_pro_v72'];

let timerInterval = null;
let stepObserver = null;
let lastStep = 0;
let syncLock = false;

const sleep = ms => new Promise(r => setTimeout(r, ms));
const bn2en = s => String(s || '').replace(/[০-৯]/g, d => '০১২৩৪৫৬৭৮৯'.indexOf(d));
const en2bn = n => String(n).replace(/\d/g, d => '০১২৩৪৫৬৭৮৯'[d]);
const norm = s => String(s || '').normalize('NFC')
  .replace(/[\u200b\u200c\u200d]/g, '')
  .replace(/[০-৯]/g, d => '0123456789'['০১২৩৪৫৬৭৮৯'.indexOf(d)])
  .replace(/[\s\-–—_:：|।,\(\)\/\.\*]+/g, '').toLowerCase();
const looseNorm = s => norm(s).replace(/[োৌ]/g, '').replace(/[াািীুূৃ]/g, '');
const spaceNorm = s => String(s || '').replace(/\s+/g, ' ').trim();

/* ============ SF SYMBOLS-STYLE ICONS ============ */
const IC = {
  dash:'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round"><rect x="3" y="3" width="7.5" height="7.5" rx="1.8"/><rect x="13.5" y="3" width="7.5" height="7.5" rx="1.8"/><rect x="3" y="13.5" width="7.5" height="7.5" rx="1.8"/><rect x="13.5" y="13.5" width="7.5" height="7.5" rx="1.8"/></svg>',
  hist:'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round"><path d="M3.5 12a8.5 8.5 0 1 0 2.7-6.2"/><path d="M3 4v4.8h4.8"/><path d="M12 7.5V12l3 1.8"/></svg>',
  reset:'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round"><path d="M3.5 12a8.5 8.5 0 1 0 2.7-6.2"/><path d="M3 4v4.8h4.8"/></svg>',
  close:'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.1" stroke-linecap="round"><path d="M6.5 6.5l11 11M17.5 6.5l-11 11"/></svg>',
  stop:'<svg viewBox="0 0 24 24" fill="currentColor"><rect x="5.5" y="5.5" width="13" height="13" rx="2.5"/></svg>',
  search:'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round"><circle cx="11" cy="11" r="7"/><path d="M20 20l-3.6-3.6"/></svg>',
  bolt:'<svg viewBox="0 0 24 24" fill="currentColor"><path d="M13.5 2L4 13.5h6.5L9.5 22l9.5-11.5h-6.5L13.5 2z"/></svg>',
  rocket:'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round"><path d="M5 16.5c-1.6 1.3-2 5-2 5s3.7-.4 5-2"/><path d="M12.5 15l-3.5-3.5c.5-3 2.5-7 7-9 2-1 4-1.5 5-1.5 0 1-.5 3-1.5 5-2 4.5-6 6.5-9 7z"/><circle cx="15.5" cy="8.5" r="1.6"/></svg>',
  users:'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round"><circle cx="9" cy="8" r="3.6"/><path d="M2.5 20c.5-3.6 3-5.6 6.5-5.6s6 2 6.5 5.6"/><circle cx="17" cy="9" r="2.6"/><path d="M16 14.5c2.5.3 4.5 2 5 5"/></svg>',
  cap:'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round"><path d="M2.5 9L12 4.5 21.5 9 12 13.5 2.5 9z"/><path d="M6.5 11.2v4.6c0 1.5 2.8 2.8 5.5 2.8s5.5-1.3 5.5-2.8v-4.6"/></svg>',
  phone:'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round"><path d="M5 3h3.5l1.5 5-2.5 1.5c1 3 3.5 5.5 6.5 6.5L15.5 13.5l5 1.5V19c0 1-1 2-2 2C10 21 3 14 3 5c0-1 1-2 2-2z"/></svg>',
  mobile:'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round"><rect x="6.5" y="2.5" width="11" height="19" rx="2.6"/><path d="M10.5 18.3h3"/></svg>',
  trash:'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round"><path d="M4 7h16"/><path d="M9 7V4.5h6V7"/><path d="M6 7l1 13h10l1-13"/></svg>',
  check:'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><path d="M5 12.5l4.5 4.5L19 7.5"/></svg>',
  warn:'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round"><path d="M12 3L2.5 20h19L12 3z"/><path d="M12 9.5v4.5"/><circle cx="12" cy="16.5" r="0.9" fill="currentColor"/></svg>',
  download:'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round"><path d="M12 3v12"/><path d="M7 11l5 5 5-5"/><path d="M4 20h16"/></svg>',
  sync:'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round"><path d="M4 12a8 8 0 0 1 14-5.3"/><path d="M20 12a8 8 0 0 1-14 5.3"/><path d="M18 3v4h-4"/><path d="M6 21v-4h4"/></svg>',
  lock:'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round"><rect x="5" y="10.5" width="14" height="10" rx="2.5"/><path d="M8 10.5V7.5a4 4 0 0 1 8 0v3"/></svg>'
};

/* ⭐ MEMBER COLORS 1-7 */
const MEMBER_COLORS = {
  1:{main:'#2563eb',tint:'#eff6ff'},
  2:{main:'#059669',tint:'#ecfdf5'},
  3:{main:'#7c3aed',tint:'#f5f3ff'},
  4:{main:'#d97706',tint:'#fffbeb'},
  5:{main:'#db2777',tint:'#fdf2f8'},
  6:{main:'#0891b2',tint:'#ecfeff'},
  7:{main:'#4f46e5',tint:'#eef2ff'}
};

const STEPS = [
  {id:1,name:'যাচাইকরণ',noAutofill:false,tab:'0'},
  {id:2,name:'ব্যক্তিগত তথ্য',noAutofill:false,tab:'1'},
  {id:3,name:'ছবি ও সনাক্তকরণ',noAutofill:true,tab:'9'},
  {id:4,name:'যোগাযোগের তথ্য',noAutofill:false,tab:'2'},
  {id:5,name:'প্রোগ্রাম অনুযায়ী তথ্য',noAutofill:false,tab:'3'},
  {id:6,name:'ব্যাংক/এমএফএস তথ্য',noAutofill:false,tab:'4'},
  {id:7,name:'যোগ্যতার অন্যান্য তথ্য',noAutofill:false,tab:'5'},
  {id:8,name:'পারিবারিক তথ্য',noAutofill:false,tab:'6'},
  {id:9,name:'অর্থ ব্যবহার',noAutofill:false,tab:'10'},
  {id:10,name:'অতিরিক্ত তথ্য',noAutofill:true,tab:'7'},
  {id:11,name:'সম্মতি ও ঘোষণা',noAutofill:true,tab:'11'}
];

const EDU_OPTS = [
  'নিরক্ষর/কোনো শিক্ষা প্রতিষ্ঠানে যায়নি','প্লে / নার্সারি / কেজি / প্রাক-প্রাথমিক',
  '১ম শ্রেণির শিক্ষার্থী','১ম–৪র্থ শ্রেণি পাশ','৫ম/পিইসি/ইবতেদায়ী','৬ষ্ঠ–৭ম',
  'অষ্টম শ্রেণি / জেএসসি / জেডিসি','৯ম','এসএসসি / দাখিল / ও-লেভেল',
  'এইচএসসি / আলিম / এ-লেভেল','স্নাতক (সম্মান)','স্নাতকোত্তর / কামিল',
  'পিএইচডি','এমবিবিএস/বিডিএস','নার্সিং/মিডওয়াইফারি','ইঞ্জিনিয়ারিং (বিএসসি+)'
];

const STEP7_EDU_OPTS = [
  'ক্লাস ১-৫ শ্রেণি পর্যন্ত',
  'ক্লাস ৬-১২ শ্রেণি পর্যন্ত',
  'ক্লাস ১৩ শ্রেণির বেশী',
  'নিরক্ষর',
  'স্বামী নেই/ প্রযোজ্য নয়'
];

const LIT_OPTS = ['পড়তে ও লিখতে পারেন','শুধু পড়তে পারেন','কোনোটিই পারেন না'];
const JOB_OPTS = [
  'কৃষিকাজ (শস্য/মৎস্য/প্রাণী/বন)','ব্যবসা','বেসরকারি চাকরি','সরকারি চাকরি',
  'কৃষি/অকৃষি দিনমজুর','গার্মেন্টস কর্মী','রিকশা/ভ্যানচালক','পরিবহন শ্রমিক',
  'গৃহকর্মী','ছাত্র/ছাত্রী','শিক্ষানবিশ','বেকার','অবসরপ্রাপ্ত/পেনশনভোগী',
  'বয়স্ক/অক্ষম/অসুস্থ','গৃহিণী','প্রযোজ্য নয় (শিশুদের ক্ষেত্রে)'
];
const HEALTH_OPTS = ['কর্মক্ষম','সম্পূর্ণ অক্ষম','আংশিক কর্মক্ষম','প্রতিবন্ধী'];
const INCOME_OPTS = ['0','8500','36000','85000','110000','150000','230000'];
const RELATION_OPTS = ['নিজ','স্বামী','স্ত্রী','পুত্র','কন্যা','পিতা','মাতা','ভাই','বোন','নাতি','নাতনি','অন্যান্য'];
const MARITAL_OPTS = ['বিবাহিত','অবিবাহিত','বিধবা','বিপত্নীক','তালাকপ্রাপ্ত'];
const RELIGION_OPTS = ['ইসলাম','হিন্দু','বৌদ্ধ','খ্রিষ্টান','অন্যান্য'];

const WARD_OPTS = Array.from({length:9}, (_,i) => 'ওয়ার্ড নং ' + en2bn(String(i+1).padStart(2,'0')));

function emptyMember(idx){
  const m = {relation:'',nameBn:'',nameEn:'',idType:'1',idNo:'',dob:'',gender:'',
    marital:'',religion:'',fatherBn:'',fatherEn:'',motherBn:'',motherEn:'',
    literacy:'',education:'',isStudent:'',job:'',health:'',income:'',ruleTag:'',idWarning:''};
  if (idx === 1){
    m.relation = 'নিজ'; m.gender = 'নারী'; m.marital = 'বিবাহিত'; m.religion = 'ইসলাম';
  } else {
    m.marital = 'অবিবাহিত';
  }
  return m;
}

const DEFAULTS = {
  step:1, activeMember:1, expandedMember:null, theme:'sage', scale:100, minimized:false, autoSync:true,
  dashboardOpen:true,
  elapsed:0, pos:{x:null,y:null},
  area:{div:'ময়মনসিংহ',dist:'ময়মনসিংহ',areaType:'উপজেলা',upazila:'গৌরীপুর',subLoc:'গৌরীপুর',
    pourashava:'GAURIPUR PAURASHAVA',ward:'ওয়ার্ড নং ০২',house:'',post:'2270',village:'',
    bank:'সোনালী ব্যাংক',branch:'গৌরীপুর শাখা',mobile:'',sameAddress:true},
  step5:{social:'না',mfs:'কোন হিসাব খোলা নেই',abroadMale:'০',abroadFemale:'০',abroadThird:'০'},
  step7:{ethnicity:'না',residence:'জেলা পৌরসভা',landOwnership:'নিজস্ব',
    headEdu:'নিরক্ষর', spouseEdu:'স্বামী নেই/ প্রযোজ্য নয়',
    separateKitchen:'না',separateRoom:'না',roof:'টিন/কাঠ',wall:'টিন/কাঠের',water:'টিউবওয়েল',
    fuel:'খড়/পাতা',lpg:'০ কেজি',toilet:'স্যানিটারি',electricity:'জাতীয় গ্রিড',
    landSize:'০.৫০',foreignRemittance:'না',workType:'অকৃষি খাতে শ্রম',diesel:'০ কেজি',
    roomCount:'১',assets:['মোবাইল ফোন','খাট','বৈদ্যুতিক পাখা','টিউবওয়েল']},
  step9:{food:1200,medical:200,education:0,housing:300,clothing:500,income:0,savings:200,debt:100,other:0},
  members:{1:emptyMember(1),2:emptyMember(2),3:emptyMember(3),4:emptyMember(4),5:emptyMember(5),6:emptyMember(6),7:emptyMember(7)},
  applied:{1:false,2:false,3:false,4:false,5:false,6:false,7:false},
  failedSteps:{}, ocrRaw:'', history: []
};

function mergeDeep(base, ext){
  const out = Object.assign({}, base);
  if (!ext || typeof ext !== 'object') return out;
  for (const k of Object.keys(ext)){
    if (ext[k] && typeof ext[k] === 'object' && !Array.isArray(ext[k])) out[k] = mergeDeep(base[k] || {}, ext[k]);
    else if (ext[k] !== undefined) out[k] = ext[k];
  }
  return out;
}

const logBuf=[];
function dlog(...a){
  const m=a.map(x=>typeof x==='object'?JSON.stringify(x):String(x)).join(' ');
  logBuf.push(new Date().toISOString().slice(11,19)+' '+m);
  if(logBuf.length>300)logBuf.shift();
  try{console.log('[AL-MUHID]',...a);}catch{}
}

function loadState(){
  try {
    let raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) for (const oldKey of OLD_KEYS){ raw = localStorage.getItem(oldKey); if (raw){ dlog('Migrated from', oldKey); break; } }
    return raw ? JSON.parse(raw) : null;
  } catch { return null; }
}

let state = mergeDeep(DEFAULTS, loadState());
if (!state.members) state.members = DEFAULTS.members;
for (let i=1;i<=7;i++){
  if (!state.members[i]) state.members[i] = emptyMember(i);
  if (typeof state.applied[i] !== 'boolean') state.applied[i] = false;
}
if (!state.expandedMember && state.expandedMember !== null) state.expandedMember = null;
if (typeof state.dashboardOpen !== 'boolean') state.dashboardOpen = true;
if (!Array.isArray(state.history)) state.history = [];
if (!state.step7.headEdu) state.step7.headEdu = 'নিরক্ষর';
if (!state.step7.spouseEdu) state.step7.spouseEdu = 'স্বামী নেই/ প্রযোজ্য নয়';
const save = ()=>{try{localStorage.setItem(STORAGE_KEY, JSON.stringify(state));}catch{}};

const copyText = t=>{
  try{navigator.clipboard?.writeText(t);return;}catch{}
  try{const ta=document.createElement('textarea');ta.value=t;document.body.appendChild(ta);ta.select();document.execCommand('copy');ta.remove();}catch{}
};

function normalizeDob(raw=''){
  const s = bn2en(raw).trim().replace(/[-.]/g,'/');
  if (/^\d{4}\/\d{1,2}\/\d{1,2}$/.test(s)){const [y,m,d]=s.split('/');return `${d.padStart(2,'0')}/${m.padStart(2,'0')}/${y}`;}
  const m = s.match(/^(\d{1,2})\/(\d{1,2})\/(\d{4})$/);
  if (m) return `${m[1].padStart(2,'0')}/${m[2].padStart(2,'0')}/${m[3]}`;
  return s;
}
function calcAge(dob){
  const m = bn2en(dob||'').match(/(\d{1,2})[\/\-.](\d{1,2})[\/\-.](\d{4})/);
  if (!m) return null;
  const d=+m[1],mo=+m[2],y=+m[3],now=new Date();
  let age=now.getFullYear()-y;
  if (now.getMonth()+1<mo || (now.getMonth()+1===mo && now.getDate()<d)) age--;
  return age;
}

function analyzeMemberId(m){
  if (!m) return;
  let digits = bn2en(m.idNo||'').replace(/\D/g,'');
  m.idNo = digits;
  if (digits.length===10 || digits.length===13){ m.idType='1'; m.idWarning=''; }
  else if (digits.length===17){
    if (!m.idType) m.idType='2';
    const yr = +digits.slice(0,4);
    if (m.idType==='2' && !m.dob && yr>=1950 && yr<=new Date().getFullYear()){
      m.idWarning = `জন্মসাল অনুমান: ${en2bn(yr)} (DOB দিন)`;
    } else m.idWarning='';
  } else if (digits.length>0) m.idWarning='আইডি দৈর্ঘ্য সন্দেহজনক (১০/১৩/১৭ প্রত্যাশিত)';
  else m.idWarning='';
}

function mapEduForStep7(edu){
  if (!edu) return 'নিরক্ষর';
  const n = norm(edu);
  if (/নিরক্ষর|কোনোশিক্ষা|কোনশিক্ষা|যায়নি/.test(n)) return 'নিরক্ষর';
  if (/স্নাতক|কামিল|পিএইচডি|এমবিবিএস|বিডিএস|নার্সিং|মিডওয়াইফারি|ইঞ্জিনিয়ারিং|বিএসসি|মাস্টার|ডিগ্রি/.test(n)) return 'ক্লাস ১৩ শ্রেণির বেশী';
  if (/এইচএসসি|আলিম|এলেভেল|এসএসসি|দাখিল|ওলেভেল|৯ম|অষ্টম|জেএসসি|জেডিসি|৬ষ্ঠ|৭ম|৮ম/.test(n)) return 'ক্লাস ৬-১২ শ্রেণি পর্যন্ত';
  if (/প্লে|নার্সারি|কেজি|প্রাক|১ম|২য়|৩য়|৪র্থ|৫ম|পিইসি|ইবতেদায়ী|প্রাথমিক/.test(n)) return 'ক্লাস ১-৫ শ্রেণি পর্যন্ত';
  return 'নিরক্ষর';
}

function getSpouseIdx(){
  for (let i=2;i<=7;i++) if (/স্বামী|স্ত্রী/.test(state.members[i]?.relation||'')) return i;
  return 0;
}

function syncStep7Edu(){
  const m1 = state.members[1] || {};
  const spouseIdx = getSpouseIdx();
  if (m1.education) state.step7.headEdu = mapEduForStep7(m1.education);
  if (spouseIdx && state.members[spouseIdx]?.education) state.step7.spouseEdu = mapEduForStep7(state.members[spouseIdx].education);
  else state.step7.spouseEdu = 'স্বামী নেই/ প্রযোজ্য নয়';
}

function applyMemberRules(idx){
  const m = state.members[idx];
  if (!m) return;
  if (idx === 1){
    if (!m.relation) m.relation = 'নিজ';
    if (!m.gender) m.gender = 'নারী';
    if (!m.marital) m.marital = 'বিবাহিত';
    if (!m.religion) m.religion = 'ইসলাম';
  } else if (/স্বামী|স্ত্রী/.test(m.relation || '')) m.marital = 'বিবাহিত';
  else m.marital = 'অবিবাহিত';
  analyzeMemberId(m);
  const age = calcAge(m.dob);
  if (age !== null){
    if (age < 5){
      m.education='নিরক্ষর/কোনো শিক্ষা প্রতিষ্ঠানে যায়নি';
      m.literacy='কোনোটিই পারেন না';
      m.isStudent='না';
      m.job='প্রযোজ্য নয় (শিশুদের ক্ষেত্রে)';
      m.health='সম্পূর্ণ অক্ষম';
      m.income='0';
      m.ruleTag='বয়স <৫ (১নং শর্ত)';
    } else if (age > 30){
      m.isStudent='না';
      m.health='কর্মক্ষম';
      if (!m.literacy) m.literacy='পড়তে ও লিখতে পারেন';
      if (!m.education) m.education='এসএসসি / দাখিল / ও-লেভেল';
      if (!m.job) m.job = (m.gender==='নারী')?'গৃহিণী':'ব্যবসা';
      if (!m.income) m.income='36000';
      m.ruleTag='বয়স >৩০ (২নং শর্ত)';
    } else {
      if (age>=3 && age<=34){ if (!m.isStudent) m.isStudent='না'; }
      else m.isStudent='না';
      if (m.isStudent==='হ্যাঁ') m.job='ছাত্র/ছাত্রী';
      if (!m.health) m.health='কর্মক্ষম';
      if (!m.literacy) m.literacy='পড়তে ও লিখতে পারেন';
      if (!m.education) m.education='নিরক্ষর/কোনো শিক্ষা প্রতিষ্ঠানে যায়নি';
      if (!m.job) m.job='বেকার';
      if (!m.income) m.income='0';
      m.ruleTag='সাধারণ';
    }
  } else m.ruleTag='DOB অপেক্ষমাণ';
}

function isMemberComplete(idx){
  const m = state.members[idx];
  if (!m) return false;
  const basic=['relation','nameBn','idNo','dob','gender'];
  if (basic.some(k=>!String(m[k]||'').trim())) return false;
  const six=['literacy','education','isStudent','job','health','income'];
  if (six.some(k=>!String(m[k]||'').trim())) return false;
  return true;
}
function getCompleteMemberIndices(){
  const arr=[];
  for (let i=1;i<=7;i++) if (isMemberComplete(i)) arr.push(i);
  return arr;
}

function applyChildParentFallback(){
  const m1 = state.members[1] || {};
  let spouseKey=0;
  for (let i=2;i<=7;i++){ if (/স্বামী|স্ত্রী/.test(state.members[i]?.relation||'')){spouseKey=i;break;} }
  const sp = spouseKey ? state.members[spouseKey] : null;
  const m1Male = /পুরুষ/.test(m1.gender||'');
  const spMale = sp && /পুরুষ/.test(sp.gender||'');
  for (let i=2;i<=7;i++){
    const m = state.members[i];
    if (!m || (!m.nameBn && !m.nameEn)) continue;
    if (/পুত্র|কন্যা|ছেলে|মেয়ে|সন্তান/.test(m.relation||'')){
      if (!m.fatherBn || !m.fatherEn){
        if (m1Male && m1.nameBn){ m.fatherBn=m.fatherBn||m1.nameBn; m.fatherEn=m.fatherEn||m1.nameEn; }
        else if (sp && spMale && sp.nameBn){ m.fatherBn=m.fatherBn||sp.nameBn; m.fatherEn=m.fatherEn||sp.nameEn; }
      }
      if (!m.motherBn || !m.motherEn){
        if (!m1Male && m1.nameBn){ m.motherBn=m.motherBn||m1.nameBn; m.motherEn=m.motherEn||m1.nameEn; }
        else if (sp && !spMale && sp.nameBn){ m.motherBn=m.motherBn||sp.nameBn; m.motherEn=m.motherEn||sp.nameEn; }
      }
    }
  }
}

function hasAnyStudent(){
  for (let i=1;i<=7;i++) if (state.members[i]?.isStudent === 'হ্যাঁ') return true;
  return false;
}

/* ============ HISTORY ============ */
function saveHistory(){
  try {
    const m1 = state.members[1];
    if (!m1 || (!m1.nameBn && !m1.nameEn)) return;
    const completeIdx = getCompleteMemberIndices();
    const entry = {
      id: Date.now(), timestamp: new Date().toISOString(), url: location.href,
      headName: m1.nameBn || m1.nameEn, headNameEn: m1.nameEn || '', headId: m1.idNo || '',
      memberCount: completeIdx.length,
      membersSummary: completeIdx.map(i => ({
        idx: i, name: state.members[i].nameBn || state.members[i].nameEn,
        relation: state.members[i].relation, isStudent: state.members[i].isStudent, idNo: state.members[i].idNo
      })),
      snapshot: JSON.parse(JSON.stringify(state.members)),
      step7Edu: { headEdu: state.step7.headEdu, spouseEdu: state.step7.spouseEdu }
    };
    const exIdx = entry.headId ? state.history.findIndex(h => h.headId === entry.headId) : -1;
    if (exIdx >= 0) state.history[exIdx] = entry;
    else { state.history.unshift(entry); if (state.history.length > 50) state.history.length = 50; }
    save();
    dlog('History saved:', entry.headName, entry.memberCount);
  } catch(e){ dlog('saveHistory err:', e.message); }
}

function showHistory(){
  const old = sr.querySelector('.history-modal'); if (old){ old.remove(); return; }
  const history = state.history || [];
  let html = '<div class="history-modal"><div class="history-header">';
  html += '<h3>অটোফিল হিস্ট্রি (' + en2bn(history.length) + ')</h3>';
  html += '<div class="row"><button class="chip danger" id="histClearAll">সব মুছুন</button><button class="chip danger" id="histClose">বন্ধ</button></div>';
  html += '</div>';
  if (!history.length){
    html += '<div style="padding:30px;text-align:center;opacity:.6;font-size:12px">কোনো হিস্ট্রি নেই।<br>অটোফিল সফল হলে এখানে রেকর্ড আসবে।</div>';
  } else {
    html += '<div class="history-list">';
    history.forEach(h => {
      const date = new Date(h.timestamp);
      const dateStr = date.toLocaleDateString('bn-BD') + ' ' + date.toLocaleTimeString('bn-BD', {hour:'2-digit',minute:'2-digit'});
      html += '<div class="history-item">';
      html += '<div class="hist-head"><b>' + (h.headName || 'নাম নেই') + '</b><span class="hist-count">' + en2bn(h.memberCount) + ' সদস্য</span></div>';
      html += '<div class="hist-meta">';
      if (h.headId) html += 'ID: ' + h.headId + ' · ';
      html += dateStr + '</div>';
      if (h.membersSummary && h.membersSummary.length){
        html += '<div class="hist-members">';
        h.membersSummary.forEach(mb => {
          html += '<span class="hmember">' + en2bn(mb.idx) + '. ' + (mb.name || '—') + ' (' + (mb.relation || '—') + ')' + (mb.isStudent === 'হ্যাঁ' ? ' ★' : '') + '</span>';
        });
        html += '</div>';
      }
      html += '<div class="hist-actions">';
      html += '<button class="chip" data-histload="' + h.id + '">লোড</button>';
      html += '<button class="chip danger" data-histdel="' + h.id + '">মুছুন</button>';
      html += '</div></div>';
    });
    html += '</div>';
  }
  html += '</div>';
  const div = document.createElement('div');
  div.className = 'history-modal';
  div.innerHTML = html;
  $('wrap').appendChild(div);
  div.querySelector('#histClose').onclick = () => div.remove();
  div.querySelector('#histClearAll').onclick = () => {
    if (!confirm('সব হিস্ট্রি মুছে ফেলবেন?')) return;
    state.history = []; save(); div.remove(); showHistory();
    $('st').textContent = 'হিস্ট্রি ক্লিয়ার হয়েছে';
  };
  div.querySelectorAll('[data-histload]').forEach(btn => {
    btn.onclick = () => {
      if (!confirm('বর্তমান সদস্য ডেটা প্রতিস্থাপন করা হবে। চালিয়ে যাবেন?')) return;
      const id = Number(btn.dataset.histload);
      const entry = state.history.find(h => h.id === id);
      if (!entry || !entry.snapshot) return;
      state.members = JSON.parse(JSON.stringify(entry.snapshot));
      for (let i=1;i<=7;i++){ if (!state.members[i]) state.members[i] = emptyMember(i); applyMemberRules(i); }
      if (entry.step7Edu){
        state.step7.headEdu = entry.step7Edu.headEdu || 'নিরক্ষর';
        state.step7.spouseEdu = entry.step7Edu.spouseEdu || 'স্বামী নেই/ প্রযোজ্য নয়';
      } else syncStep7Edu();
      save(); renderStrip(); renderBody(); div.remove();
      $('st').textContent = 'লোড হয়েছে: ' + (entry.headName || '');
    };
  });
  div.querySelectorAll('[data-histdel]').forEach(btn => {
    btn.onclick = () => {
      if (!confirm('এই হিস্ট্রি এন্ট্রি মুছবেন?')) return;
      const id = Number(btn.dataset.histdel);
      state.history = state.history.filter(h => h.id !== id);
      save(); div.remove(); showHistory();
    };
  });
}

function makeOcrPrompt(){
  return [
    'তুমি বাংলাদেশের NID ও জন্মনিবন্ধন সনদের OCR ডেটা এক্সট্রাক্টর।',
    'প্রতিটি সদস্যের জন্য হুবহু নিচের ফরম্যাটে আউটপুট দাও:',
    '[MEMBER-1]','সম্পর্ক: নিজ/স্বামী/স্ত্রী/পুত্র/কন্যা/পিতা/মাতা/...',
    'নাম (বাংলা): ...','নাম (ইংরেজি): ...','পিতা (বাংলা): ...','পিতা (ইংরেজি): ...',
    'মাতা (বাংলা): ...','মাতা (ইংরেজি): ...','লিঙ্গ: নারী/পুরুষ',
    'বৈবাহিক অবস্থা: বিবাহিত/অবিবাহিত/...','ধর্ম: ইসলাম/হিন্দু/...',
    'জন্ম তারিখ: DD/MM/YYYY','নম্বরের ধরন: NID / জন্ম নিবন্ধন','নম্বর: ...','[/MEMBER-1]',
    'নিয়ম: বাংলা-ইংরেজি নাম মেশাবে না, জন্ম তারিখ DD/MM/YYYY, নম্বর স্পেস ছাড়া ১০–১৭ ডিজিট, না থাকলে ফাঁকা রাখবে। (সর্বোচ্চ ৭ জন সদস্য: MEMBER-1 থেকে MEMBER-7)'
  ].join('\n');
}

function parseOcrText(raw){
  const txt = String(raw||'').trim();
  if (!txt) return [];
  if (txt.startsWith('{') || txt.startsWith('[')){
    try{
      const j=JSON.parse(txt), arr=Array.isArray(j)?j:[j];
      return arr.map((o,i)=>({
        memberIndex:Number(o.memberIndex||o.index||i+1),
        relation:o.relation||'',
        nameBn:o.nameBn||o.bn||o.name||'',
        nameEn:o.nameEn||o.en||'',
        idType:(o.idType==='2'||/জন্ম/.test(o.idType||''))?'2':'1',
        idNo:bn2en(o.nid||o.idNo||o.id||'').replace(/\D/g,''),
        dob:normalizeDob(o.dob||''),
        gender:o.gender||'', marital:o.marital||o.mar||'', religion:o.religion||'',
        fatherBn:o.fatherBn||o.faBn||'', fatherEn:o.fatherEn||o.faEn||'',
        motherBn:o.motherBn||o.moBn||'', motherEn:o.motherEn||o.moEn||''
      }));
    }catch{}
  }
  const blocks = [...txt.matchAll(/\[MEMBER[-_ ]?(\d+)\]([\s\S]*?)\[\/MEMBER[-_ ]?\1\]/gi)];
  if (blocks.length){
    return blocks.map(m=>{
      const b=m[2], idx=+m[1];
      const pick = re => { const mm = b.match(re); return (mm && mm[1]) ? mm[1].trim() : ''; };
      const idTypeRaw = pick(/(?:নম্বরের\s*ধরন|ধরন)\s*[:：|]\s*(.+)/i);
      return {
        memberIndex:idx,
        relation:pick(/(?:সম্পর্ক)\s*[:：|]\s*(.+)/i),
        nameBn:pick(/(?:নাম\s*\(বাংলা\)|নাম)\s*[:：|]\s*(.+)/i),
        nameEn:pick(/(?:নাম\s*\(ইংরেজি\))\s*[:：|]\s*(.+)/i),
        idType:/জন্ম/.test(idTypeRaw)?'2':'1',
        idNo:bn2en(pick(/(?:নম্বর|এনআইডি|জন্মনিবন্ধন)\s*[:：|]\s*(\d{10,17})/i)).replace(/\D/g,''),
        dob:normalizeDob(pick(/(?:জন্ম\s*তারিখ)\s*[:：|]\s*(.+)/i)),
        gender:pick(/(?:লিঙ্গ)\s*[:：|]\s*(.+)/i),
        marital:pick(/(?:বৈবাহিক)\s*[:：|]\s*(.+)/i),
        religion:pick(/(?:ধর্ম)\s*[:：|]\s*(.+)/i),
        fatherBn:pick(/(?:পিতা\s*\(বাংলা\)|পিতা|পিতার\s*নাম)\s*[:：|]\s*(.+)/i),
        fatherEn:pick(/(?:পিতা\s*\(ইংরেজি\))\s*[:：|]\s*(.+)/i),
        motherBn:pick(/(?:মাতা\s*\(বাংলা\)|মাতা|মাতার\s*নাম)\s*[:：|]\s*(.+)/i),
        motherEn:pick(/(?:মাতা\s*\(ইংরেজি\))\s*[:：|]\s*(.+)/i)
      };
    });
  }
  return [];
}

/* ================= PORTAL ENGINE ================= */
function detectPageStep(){
  const active = document.querySelector('.family-card-form-step--active');
  if (active){
    const all = [...document.querySelectorAll('.family-card-form-step')];
    const idx = all.indexOf(active)+1;
    if (idx>=1 && idx<=11) return idx;
  }
  const cards = [...document.querySelectorAll('.family-card-form-card')].filter(e=>e.getClientRects().length>0);
  if (cards.length){
    const tab = cards[cards.length-1].getAttribute('data-family-card-tab');
    const tabMap = {'0':1,'1':2,'9':3,'2':4,'3':5,'4':6,'5':7,'6':8,'10':9,'7':10,'11':11};
    if (tabMap[tab]) return tabMap[tab];
  }
  return state.step || 1;
}
function goToPortalStep(n){
  const all = [...document.querySelectorAll('.family-card-form-step')];
  if (all[n-1]){ all[n-1].click(); return true; }
  return false;
}
function getActiveFormRoot(){
  const stepNum = state.step || detectPageStep();
  const s = STEPS[stepNum-1] || STEPS[0];
  const cards = [...document.querySelectorAll('.family-card-form-card')].filter(e=>e.getClientRects().length>0);
  const card = cards[cards.length-1] || document.querySelector('.family-card-form-card');
  if (card){
    const panel = card.querySelector(`.v-expansion-panel[data-family-card-tab="${s.tab}"]`);
    if (panel) return panel;
    const visiblePanels = [...card.querySelectorAll('.v-expansion-panel')].filter(p=>p.getClientRects().length>0);
    if (visiblePanels.length) return visiblePanels[visiblePanels.length-1];
    return card;
  }
  const panels = [...document.querySelectorAll('.v-expansion-panel[data-family-card-tab]')].filter(p=>p.getClientRects().length>0);
  if (panels.length) return panels[panels.length-1];
  return document.querySelector('form') || document.body;
}

function setNativeValue(el, value){
  if (!el || value===undefined || value===null || String(value)==='') return false;
  const val = String(value).trim();
  try{
    const wasDis = el.disabled, wasRo = el.readOnly;
    if (wasDis) el.disabled = false;
    if (wasRo) el.readOnly = false;
    const proto = el.tagName==='TEXTAREA' ? HTMLTextAreaElement.prototype : HTMLInputElement.prototype;
    const desc = Object.getOwnPropertyDescriptor(proto,'value');
    desc?.set?.call(el, val);
    el.dispatchEvent(new Event('input',{bubbles:true,composed:true}));
    el.dispatchEvent(new Event('change',{bubbles:true,composed:true}));
    el.dispatchEvent(new Event('blur',{bubbles:true,composed:true}));
    const tf = el.closest('.v-input');
    if (tf && tf.__vue__){
      try{ tf.__vue__.internalValue = val; tf.__vue__.lazyValue = val; tf.__vue__.$emit('input', val); tf.__vue__.$emit('change', val); }catch{}
    }
    if (wasDis) el.disabled = true;
    if (wasRo) el.readOnly = true;
    return true;
  }catch{return false;}
}

function getLabelOfWrap(wrap){
  if (!wrap) return '';
  const inner = wrap.querySelector('.v-label, label');
  if (inner){
    const t = spaceNorm(inner.textContent);
    if (t && t.length > 2 && !/^(হ্যাঁ|হ্যা|না|পুরুষ|নারী)$/.test(t)) return t;
  }
  let sib = wrap.previousElementSibling;
  for (let i=0;i<5 && sib;i++, sib=sib.previousElementSibling){
    if (sib.classList?.contains('v-input') && !sib.classList?.contains('v-input--selection-controls')) break;
    if (sib.querySelectorAll('.v-input').length > 0) break;
    const t = spaceNorm(sib.textContent);
    if (t && t.length >= 4 && t.length < 350) return t;
  }
  let p = wrap.parentElement;
  for (let d=0; d<3 && p; d++, p=p.parentElement){
    const l = p.querySelector(':scope > label, :scope > .v-label, :scope > p, :scope > span');
    if (l && !l.contains(wrap)){
      const t = spaceNorm(l.textContent);
      if (t && t.length >= 4 && t.length < 350) return t;
    }
    const ps = p.previousElementSibling;
    if (ps && ps.querySelectorAll('.v-input').length === 0){
      const t = spaceNorm(ps.textContent);
      if (t && t.length >= 4 && t.length < 350) return t;
    }
  }
  const col = wrap.closest('.col,.v-col,[class*="col-"],.fm-member-card,.v-card');
  if (col){
    for (const child of col.children){
      if (child === wrap || child.contains(wrap)) break;
      if (child.classList?.contains('v-input--radio-group')) continue;
      if (child.querySelectorAll('.v-input').length > 0) continue;
      const t = spaceNorm(child.textContent);
      if (t && t.length >= 4 && t.length < 350) return t;
    }
  }
  return '';
}

function findFieldInContainer(container, labelRegexList){
  if (!container) return null;
  const regs = labelRegexList.map(r=>r instanceof RegExp?r:new RegExp(r,'i'));
  const wraps = [...container.querySelectorAll('.v-input, .keyboard-datepicker')];
  for (const wrap of wraps){
    if (wrap.classList.contains('v-input--radio-group')) continue;
    const label = getLabelOfWrap(wrap);
    if (!label) continue;
    const n = norm(label);
    if (regs.some(r=>r.test(n)||r.test(label))){
      const input = wrap.querySelector('input:not([type="hidden"]):not([type="radio"]):not([type="checkbox"]), textarea, select');
      if (!input && !wrap.classList.contains('v-select') && !wrap.classList.contains('v-autocomplete')) continue;
      return { wrap, input, label, isSelect: wrap.classList.contains('v-select')||wrap.classList.contains('v-autocomplete')||wrap.querySelector('select') };
    }
  }
  return null;
}

async function selectVuetifyOptionByWrap(wrapOrInput, optionText){
  if (!wrapOrInput || !optionText) return false;
  const wrap = wrapOrInput.closest?.('.v-input') || wrapOrInput.wrap || wrapOrInput;
  const tn = norm(optionText);
  const tnLoose = looseNorm(optionText);

  const nativeSel = wrap.querySelector('select');
  if (nativeSel && nativeSel.options.length){
    const opts = [...nativeSel.options];
    let found = opts.find(o => norm(o.textContent) === tn);
    if (!found) found = opts.find(o => { const t = norm(o.textContent); return t && (t.includes(tn) || tn.includes(t)); });
    if (!found) found = opts.find(o => { const t = looseNorm(o.textContent); return t && (t === tnLoose || t.includes(tnLoose) || tnLoose.includes(t)); });
    if (found){
      nativeSel.value = found.value; nativeSel.selectedIndex = found.index;
      nativeSel.dispatchEvent(new Event('input',{bubbles:true,composed:true}));
      nativeSel.dispatchEvent(new Event('change',{bubbles:true,composed:true}));
      return true;
    }
  }

  const vm = wrap.__vue__;
  const tryMatchInItems = (items) => {
    if (!Array.isArray(items) || !items.length) return null;
    const itText = it => typeof it==='object' ? (it.text||it.title||it.name||it.bn_name||it.en_name||it.value||'') : String(it);
    const itVal = it => typeof it==='object' ? (it.id!==undefined?it.id:(it.value!==undefined?it.value:it)) : it;
    let m = items.find(it => norm(itText(it)) === tn);
    if (!m) m = items.find(it => { const t = norm(itText(it)); return t && (t.includes(tn) || tn.includes(t)); });
    if (!m) m = items.find(it => { const t = looseNorm(itText(it)); return t && (t === tnLoose || t.includes(tnLoose) || tnLoose.includes(t)); });
    if (m) return {val: itVal(m), text: itText(m)};
    return null;
  };

  if (vm){
    const wasDis = vm.disabled;
    if (wasDis) try{ vm.disabled = false; }catch{}
    const items = vm.items || (vm.$props && vm.$props.items) || vm.listData || vm.filteredItems || [];
    const matched = tryMatchInItems(items);
    if (matched){
      try{
        if (typeof vm.setValue==='function') vm.setValue(matched.val);
        vm.internalValue = matched.val; vm.lazyValue = matched.val;
        vm.$emit('input', matched.val); vm.$emit('change', matched.val);
        if (wasDis) vm.disabled = true;
        return true;
      }catch{}
    }
    dlog('select miss:', optionText, '| avail:', Array.isArray(items)?items.slice(0,10).map(it=>typeof it==='object'?(it.text||it.name||it.value||''):it).join(' / '):'none');
    if (wasDis) try{ vm.disabled = true; }catch{}
  }

  const activator = wrap.querySelector("[role='button'],[role='combobox'],.v-input__slot") || wrap.querySelector('input') || wrap;
  activator.click();
  await sleep(300);
  const menuId = activator.getAttribute?.('aria-owns');
  const menu = menuId ? document.getElementById(menuId) : null;
  const menuItems = [
    ...(menu ? menu.querySelectorAll('.v-list-item') : []),
    ...document.querySelectorAll('.v-menu__content.menuable__content__active .v-list-item, .v-menu__content .v-list-item')
  ].filter(i => i.getClientRects().length > 0);
  let target = menuItems.find(item => norm(item.textContent) === tn);
  if (!target) target = menuItems.find(item => { const t = norm(item.textContent); return t && (t.includes(tn) || tn.includes(t)); });
  if (!target) target = menuItems.find(item => { const t = looseNorm(item.textContent); return t && (t === tnLoose || t.includes(tnLoose) || tnLoose.includes(t)); });
  if (target){ target.click(); await sleep(180); return true; }
  try{ document.body.click(); }catch{}
  return false;
}

async function setFieldByLabel(container, labelRegexList, value){
  if (value===undefined || value===null || value==='') return false;
  const f = findFieldInContainer(container, labelRegexList);
  if (!f) return false;
  if (f.isSelect) return await selectVuetifyOptionByWrap(f.wrap, String(value));
  if (f.input) return setNativeValue(f.input, value);
  return false;
}

function findRadioGroupByKeyword(container, keywordRegex){
  if (!container) return null;
  const groups = [...container.querySelectorAll('.v-input--radio-group')];
  for (const g of groups){
    let questionText = '';
    questionText += ' ' + (g.innerText || '');
    let prev = g.previousElementSibling;
    for (let i=0;i<5 && prev;i++, prev=prev.previousElementSibling){
      if (prev.classList?.contains('v-input--radio-group')) break;
      const text = spaceNorm(prev.textContent);
      if (text && text.length > 5 && text.length < 300) questionText += ' ' + text;
    }
    let p = g.parentElement;
    for (let d=0;d<3 && p && questionText.trim().length < 10;d++,p=p.parentElement){
      let pp = p.previousElementSibling;
      for (let j=0;j<3 && pp;j++,pp=pp.previousElementSibling){
        if (pp.classList?.contains('v-input--radio-group')) break;
        const text = spaceNorm(pp.textContent);
        if (text && text.length > 5 && text.length < 300) questionText += ' ' + text;
      }
    }
    const col = g.closest('.col,[class*="col-"]');
    if (col){
      for (const child of col.children){
        if (child === g || child.contains(g)) break;
        const text = spaceNorm(child.textContent);
        if (text && text.length > 5 && text.length < 300) questionText += ' ' + text;
      }
    }
    if (keywordRegex.test(norm(questionText))) return g;
  }
  return null;
}

function getRadioLabel(r){
  if (!r) return '';
  let lbl = r.closest('label');
  if (lbl && spaceNorm(lbl.textContent)) return lbl.textContent;
  if (r.id){
    try { const forLbl = document.querySelector(`label[for="${CSS.escape(r.id)}"]`); if (forLbl && spaceNorm(forLbl.textContent)) return forLbl.textContent; } catch {}
  }
  if (r.getAttribute && r.getAttribute('aria-label')) return r.getAttribute('aria-label');
  let sib = r.nextElementSibling;
  for (let i = 0; i < 4 && sib; i++, sib = sib.nextElementSibling){
    if (sib.tagName === 'LABEL' || sib.classList?.contains('v-label')) return sib.textContent;
    const innerL = sib.querySelector?.('label, .v-label');
    if (innerL && spaceNorm(innerL.textContent)) return innerL.textContent;
  }
  const parent = r.parentElement;
  if (parent){
    for (const child of parent.children){
      if (child === r) continue;
      if (child.tagName === 'LABEL' || child.classList?.contains('v-label')) return child.textContent;
    }
  }
  const wrapper = r.closest('.v-radio, .v-input--selection-controls__input, .v-input--radio-group__input');
  if (wrapper){
    const l = wrapper.querySelector('label, .v-label');
    if (l && spaceNorm(l.textContent)) return l.textContent;
    const wrapperText = spaceNorm(wrapper.textContent);
    if (wrapperText && wrapperText.length < 40) return wrapperText;
  }
  return '';
}

function triggerRadioClick(radio){
  if (!radio || radio.checked) return;
  const wrappers = [radio.closest('.v-radio'), radio.closest('.v-input--selection-controls__input'), radio.closest('.v-input--radio-group__input')].filter(Boolean);
  for (const w of wrappers){ try { w.click(); if (radio.checked) return; } catch {} }
  try { radio.click(); } catch {}
  try { radio.dispatchEvent(new Event('change', {bubbles: true})); radio.dispatchEvent(new Event('input', {bubbles: true})); radio.dispatchEvent(new Event('click', {bubbles: true})); } catch {}
}

function setRadioInGroup(group, optionLabelRegex){
  if (!group) return false;
  const radios = [...group.querySelectorAll('input[type="radio"]')];
  for (const r of radios){
    const lbl = getRadioLabel(r);
    if (optionLabelRegex.test(norm(lbl)) || optionLabelRegex.test(spaceNorm(lbl))){ triggerRadioClick(r); return true; }
  }
  return false;
}
function setRadioGroupByKeyword(container, keywordRegex, optionLabelRegex){
  const g = findRadioGroupByKeyword(container, keywordRegex);
  if (!g) return false;
  return setRadioInGroup(g, optionLabelRegex);
}

function getCheckboxLabel(cb){
  if (!cb) return '';
  if (cb.id){
    try{ const lbl = document.querySelector(`label[for="${CSS.escape(cb.id)}"]`); if (lbl && spaceNorm(lbl.textContent)) return spaceNorm(lbl.textContent); }catch{}
  }
  const wrapLbl = cb.closest('label');
  if (wrapLbl && spaceNorm(wrapLbl.textContent)) return spaceNorm(wrapLbl.textContent);
  const vInput = cb.closest('.v-input');
  if (vInput){ const inner = spaceNorm(vInput.textContent); if (inner && inner.length < 80) return inner; }
  let prev = cb.previousElementSibling;
  for (let i=0;i<4 && prev;i++, prev=prev.previousElementSibling){
    if (prev.classList?.contains('v-input--checkbox')) break;
    if (prev.tagName==='LABEL' && spaceNorm(prev.textContent)) return spaceNorm(prev.textContent);
    const l = prev.querySelector?.(':scope > label, label');
    if (l && spaceNorm(l.textContent) && l.textContent.trim().length > 2) return spaceNorm(l.textContent);
  }
  let p = cb.parentElement;
  for (let d=0;d<3 && p;d++,p=p.parentElement){
    let pp = p.previousElementSibling;
    for (let j=0;j<3 && pp;j++,pp=pp.previousElementSibling){
      if (pp.classList?.contains('v-input--checkbox')) break;
      if (pp.tagName==='LABEL' && spaceNorm(pp.textContent)) return spaceNorm(pp.textContent);
      const l = pp.querySelector?.(':scope > label, label');
      if (l && spaceNorm(l.textContent) && l.textContent.trim().length > 2) return spaceNorm(l.textContent);
    }
  }
  return '';
}
function clickCheckboxByLabel(container, regex){
  if (!container) return false;
  const cbs = [...container.querySelectorAll('input[type="checkbox"]')];
  for (const cb of cbs){
    const lbl = norm(getCheckboxLabel(cb));
    if (regex.test(lbl)){ if (!cb.checked) cb.click(); return true; }
  }
  return false;
}

/* ===== STEP FILLERS ===== */
async function trySetField(root, regs, val, key, tried){
  if (val===undefined || val===null || val===''){ if(tried) tried.push(`${key}:EMPTY`); return false; }
  let ok = await setFieldByLabel(root, regs, val);
  if (!ok) ok = await setFieldByLabel(document.body, regs, val);
  if (tried) tried.push(`${key}:${ok?'OK':'MISS'}`);
  return ok;
}

async function fillStep1(){
  const root = getActiveFormRoot();
  const m1 = state.members[1] || {};
  let n = 0; const tried = [];
  if (await trySetField(root, [/ভাতাকার্যক্রম/], 'ফ্যামিলি কার্ড', 'ভাতা', tried)) n++;
  await sleep(150);
  const radOK = setRadioGroupByKeyword(root,/যাচাইকরণেরধরন|পরিচিতিনম্বর/, m1.idType==='2'?/জন্ম/:/জাতীয়|এনআইডি/) ||
                setRadioGroupByKeyword(document.body,/যাচাইকরণেরধরন|পরিচিতিনম্বর/, m1.idType==='2'?/জন্ম/:/জাতীয়|এনআইডি/);
  if (radOK) n++;
  await sleep(150);
  if (await trySetField(root, [/সম্পূর্ণনামবাংলা|সম্পুর্ণনামবাংলা/], m1.nameBn, 'নামবাং', tried)) n++;
  if (await trySetField(root, [/সম্পূর্ণনামইংরেজি|সম্পুর্ণনামইংরেজি/], m1.nameEn, 'নামইং', tried)) n++;
  if (await trySetField(root, [/জাতীয়পরিচিতিনম্বর|এনআইডি/], m1.idNo, 'NID', tried)) n++;
  await sleep(400);
  if (await trySetField(root, [/জন্মতারিখ/], m1.dob, 'DOB', tried)) n++;
  if (await trySetField(root, [/^লিঙ্গ/], m1.gender, 'লিঙ্গ', tried)) n++;
  dlog('step1:', tried.join(' | '));
  if (n===0) state.failedSteps[1] = 'ফিল্ড মেলেনি ['+tried.join(',')+']';
  return n;
}

async function fillStep2(){
  const root = getActiveFormRoot();
  const m1 = state.members[1] || {};
  let n = 0; const tried = [];
  if (await trySetField(root, [/পিতারনামবাংলা/], m1.fatherBn, 'পিতাবাং', tried)) n++;
  if (await trySetField(root, [/পিতারনামইংরেজি/], m1.fatherEn, 'পিতাইং', tried)) n++;
  if (await trySetField(root, [/মাতারনামবাংলা/], m1.motherBn, 'মাতাবাং', tried)) n++;
  if (await trySetField(root, [/মাতারনামইংরেজি/], m1.motherEn, 'মাতাইং', tried)) n++;
  if (state.area.mobile && await trySetField(root, [/মোবাইল/], state.area.mobile, 'মোবাইল', tried)) n++;
  if (await trySetField(root, [/বৈবাহিকঅবস্থা/], m1.marital||'বিবাহিত', 'বৈবাহিক', tried)) n++;
  if (await trySetField(root, [/^ধর্ম/], m1.religion||'ইসলাম', 'ধর্ম', tried)) n++;
  dlog('step2:', tried.join(' | '));
  if (n===0) state.failedSteps[2] = 'ফিল্ড মেলেনি ['+tried.join(',')+']';
  return n;
}

async function fillStep4(){
  const root = getActiveFormRoot(); const a = state.area; let n = 0; const tried = [];
  const list = [
    [/বিভাগ/, a.div, 'বিভাগ'], [/^জেলা/, a.dist, 'জেলা'], [/এলাকারধরন/, a.areaType, 'এলাকা'],
    [/^উপজেলা/, a.upazila, 'উপজেলা'], [/সাবলোকেশন/, a.subLoc, 'সাব'], [/^পৌরসভা/, a.pourashava, 'পৌরসভা'],
    [/ওয়ার্ড|ওয়ার্ড/, a.ward, 'ওয়ার্ড']
  ];
  for (const [re, val, key] of list){ if (await trySetField(root, [re], val, key, tried)) n++; await sleep(160); }
  if (await trySetField(root, [/পোস্টকোড/], '2270', 'পোস্ট', tried)) n++;
  if (await trySetField(root, [/বাড়ি|বাড়ি|রোড|ব্লক|সেকশন|ঠিকানা/], a.house, 'বাড়ি', tried)) n++;
  if (await trySetField(root, [/গ্রাম/], a.village, 'গ্রাম', tried)) n++;
  if (a.sameAddress && clickCheckboxByLabel(root, /তথ্যসংগ্রহেরঠিকানাএকই/)) n++;
  dlog('step4:', tried.join(' | '));
  if (n===0) state.failedSteps[4] = 'ফিল্ড মেলেনি ['+tried.join(',')+']';
  return n;
}

async function selectMfsNoAccount(root){
  const allInputs = [...new Set([...(root ? root.querySelectorAll('.v-input') : []), ...document.querySelectorAll('.v-input')])];
  let mfsWrap = null;
  for (const w of allInputs){
    if (w.classList.contains('v-input--radio-group')) continue;
    const vm = w.__vue__;
    const items = vm ? (vm.items || (vm.$props && vm.$props.items) || []) : [];
    const itemsText = Array.isArray(items) ? items.map(it => typeof it==='object' ? (it.text||it.title||it.name||it.value||'') : String(it)).join(' ') : '';
    const lbl = getLabelOfWrap(w);
    if (/বিকাশ|নগদ|রকেট|ব্যাংকিং|হিসাবনম্বর/.test(itemsText) || /ব্যাংকিং|মোবাইলব্যাংকিং|হিসাবনম্বরআছেকি|এমএফএস|mfs/i.test(norm(lbl))){ mfsWrap = w; break; }
  }
  if (!mfsWrap){ dlog('MFS: wrap not found'); return false; }

  const nativeSel = mfsWrap.querySelector('select');
  if (nativeSel && nativeSel.options.length){
    let idx = -1;
    for (let i=0;i<nativeSel.options.length;i++){ if (/খোলানেই|হিসাবনেই|কোননেই|নেই/.test(norm(nativeSel.options[i].textContent))){ idx = i; break; } }
    if (idx === -1 && nativeSel.options.length >= 6) idx = 5;
    if (idx === -1) idx = nativeSel.options.length - 1;
    nativeSel.selectedIndex = idx;
    nativeSel.dispatchEvent(new Event('input',{bubbles:true,composed:true}));
    nativeSel.dispatchEvent(new Event('change',{bubbles:true,composed:true}));
    dlog('MFS native select idx:', idx);
    return true;
  }

  const vm = mfsWrap.__vue__;
  if (vm){
    const items = vm.items || (vm.$props && vm.$props.items) || vm.listData || [];
    if (Array.isArray(items) && items.length){
      const itText = it => typeof it==='object' ? (it.text||it.title||it.name||it.bn_name||it.en_name||it.value||'') : String(it);
      const itVal = it => typeof it==='object' ? (it.id!==undefined?it.id:(it.value!==undefined?it.value:it)) : it;
      let match = items.find(it => /খোলানেই|হিসাবনেই|কোননেই|কোনোহিসাব/.test(norm(itText(it))));
      if (!match && items.length >= 6) match = items[5];
      if (!match) match = items[items.length - 1];
      if (match){
        const val = itVal(match);
        try{ vm.disabled = false; if (typeof vm.setValue === 'function') vm.setValue(val); vm.internalValue = val; vm.lazyValue = val; vm.$emit('input', val); vm.$emit('change', val); dlog('MFS vm set:', itText(match)); return true; }catch{}
      }
    }
  }

  const activator = mfsWrap.querySelector('.v-input__slot, [role="button"], [role="combobox"]') || mfsWrap;
  activator.click();
  await sleep(350);
  const menuItems = [...document.querySelectorAll('.v-menu__content.menuable__content__active .v-list-item, .v-menu__content .v-list-item')].filter(i => i.getClientRects().length > 0);
  if (menuItems.length){
    let target = menuItems.find(i => /খোলানেই|হিসাবনেই|কোননেই/.test(norm(i.textContent)));
    if (!target && menuItems.length >= 6) target = menuItems[5];
    if (!target) target = menuItems[menuItems.length - 1];
    if (target){ target.click(); await sleep(200); dlog('MFS DOM clicked:', target.textContent.trim()); return true; }
  }
  return false;
}

async function fillStep5(){
  const root = getActiveFormRoot(); let n = 0; const tried = [];
  const comp = getCompleteMemberIndices();
  const countM = comp.filter(i=>/পুরুষ/.test(state.members[i]?.gender||'')).length;
  const countF = comp.filter(i=>/নারী/.test(state.members[i]?.gender||'')).length;
  const pairs = [
    [/পুরুষসদস্যসংখ্যা/, en2bn(countM), 'পুরুষ'],
    [/নারীসদস্যসংখ্যা/, en2bn(countF), 'নারী'],
    [/হিজড়াসদস্যসংখ্যা|হিজড়াসদস্যসংখ্যা/, '০', 'হিজড়া'],
    [/সমাজসেবা/, state.step5.social, 'সমাজসেবা'],
    [/বিদেশে.*পুরুষ/, state.step5.abroadMale, 'বিদেশপুরুষ'],
    [/বিদেশে.*মহিলা|বিদেশে.*নারী/, state.step5.abroadFemale, 'বিদেশমহিলা'],
    [/বিদেশে.*হিজড়া|বিদেশে.*হিজড়া/, state.step5.abroadThird, 'বিদেশহিজড়া']
  ];
  for (const [re, val, key] of pairs){ if (await trySetField(root, [re], val, key, tried)) n++; await sleep(140); }
  const mfsOk = await selectMfsNoAccount(root);
  if (mfsOk) n++;
  tried.push('MFS:' + (mfsOk ? 'OK(6th)' : 'MISS'));
  dlog('step5:', tried.join(' | '));
  if (n===0) state.failedSteps[5] = 'ফিল্ড মেলেনি ['+tried.join(',')+']';
  return n;
}

async function fillStep6(){
  const root = getActiveFormRoot(); let n = 0; const tried = [];
  const radOK = setRadioGroupByKeyword(root,/অ্যাকাউন্টধরন/,/ব্যাংক/) || setRadioGroupByKeyword(document.body,/অ্যাকাউন্টধরন/,/ব্যাংক/);
  if (radOK) n++;
  await sleep(220);
  if (await trySetField(root, [/অ্যাকাউন্টেরমালিকানা/], 'নিজ', 'মালিকানা', tried)) n++;
  if (await trySetField(root, [/ব্যাংকেরনাম/], state.area.bank, 'ব্যাংক', tried)) n++;
  if (await trySetField(root, [/ব্যাংকশাখারনাম/], state.area.branch, 'শাখা', tried)) n++;
  dlog('step6:', tried.join(' | '));
  if (n===0) state.failedSteps[6] = 'ফিল্ড মেলেনি ['+tried.join(',')+']';
  return n;
}

async function fillStep7(){
  const root = getActiveFormRoot(); const s7 = state.step7; let n = 0; const tried = [];
  const comp = getCompleteMemberIndices();
  const totalM = comp.length;
  const childM = comp.filter(i=>{const a=calcAge(state.members[i].dob);return a!==null&&a<18;}).length;
  const m1 = state.members[1] || {};
  const m1Age = calcAge(m1.dob);
  const spouseIdx = getSpouseIdx();
  const headEdu = s7.headEdu || mapEduForStep7(m1.education) || 'নিরক্ষর';
  const spouseEdu = spouseIdx
    ? (s7.spouseEdu && s7.spouseEdu !== 'স্বামী নেই/ প্রযোজ্য নয়' ? s7.spouseEdu : (mapEduForStep7(state.members[spouseIdx].education) || 'নিরক্ষর'))
    : 'স্বামী নেই/ প্রযোজ্য নয়';
  const pairs = [
    [/ক্ষুদ্রনৃগোষ্ঠী/, s7.ethnicity, 'নৃগোষ্ঠী'],
    [/কোথায়অবস্থিত|কোথায়অবস্থিত/, s7.residence, 'অবস্থান'],
    [/মালিকানাধরণ/, s7.landOwnership, 'মালিকানা'],
    [/খানারসদস্যসংখ্যা/, en2bn(totalM), 'সদস্যসংখ্যা'],
    [/খানারশিশুসংখ্যা/, en2bn(childM), 'শিশুসংখ্যা'],
    [/খানারপ্রধানেরবয়স/, m1Age!==null ? en2bn(m1Age) : '', 'প্রধানেরবয়স'],
    [/খানাপ্রধানের.*শিক্ষা|আবেদনকারীর.*শিক্ষা|প্রধানের.*শিক্ষা|খানাপ্রধান.*শিক্ষা|^সর্বোচ্চশিক্ষা$/, headEdu, 'প্রধানশিক্ষা'],
    [/স্বামীর.*শিক্ষা|স্বামী.*শিক্ষা/, spouseEdu, 'স্বামীশিক্ষা'],
    [/পৃথকরান্নাঘর/, s7.separateKitchen, 'রান্নাঘর'],
    [/পৃথকখাবারঘর|পৃথককক্ষ/, s7.separateRoom, 'খাবারঘর'],
    [/প্রধানঘরেরছাদ/, s7.roof, 'ছাদ'],
    [/প্রধানঘরেরদেয়াল/, s7.wall, 'দেয়াল'],
    [/খাবারপানিরউৎস/, s7.water, 'পানি'],
    [/রান্নারজ্বালানি/, s7.fuel, 'জ্বালানি'],
    [/এলপিজি/, s7.lpg, 'LPG'],
    [/পায়খানা|টয়লেট/, s7.toilet, 'টয়লেট'],
    [/বিদ্যুৎলাইনেরউৎস/, s7.electricity, 'বিদ্যুৎ'],
    [/মোটজমিরপরিমাণ/, s7.landSize, 'জমি'],
    [/বিদেশে.*অর্থ/, s7.foreignRemittance, 'বিদেশঅর্থ'],
    [/কৃষিঅথবাঅকৃষিশ্রমিক/, s7.workType, 'শ্রম'],
    [/ডিজেল/, s7.diesel, 'ডিজেল'],
    [/মোটরুম|মোটকক্ষ/, s7.roomCount, 'রুম']
  ];
  for (const [re, val, key] of pairs){ if (await trySetField(root, [re], val, key, tried)) n++; await sleep(130); }
  if (clickCheckboxByLabel(root, /^মাটি$/)) n++;
  if (clickCheckboxByLabel(root, /ঢালাই|সিমেন্ট|পোড়ামাটি/)) n++;
  for (const asset of (s7.assets || [])){
    let found = clickCheckboxByLabel(root, new RegExp(asset));
    if (!found){ const short = asset.split(/\s+/).pop(); if (short && short.length >= 3) found = clickCheckboxByLabel(root, new RegExp(short)); }
    if (found) n++;
  }
  dlog('step7:', tried.join(' | '));
  if (n===0) state.failedSteps[7] = 'ফিল্ড মেলেনি ['+tried.join(',')+']';
  return n;
}

async function fillPortalStep9(){
  const root = getActiveFormRoot();
  const nums = [...root.querySelectorAll('input[type="number"]')];
  const s9 = {...state.step9};
  if (hasAnyStudent()){ s9.education = 200; s9.food = 1000; }
  else { s9.education = 0; s9.food = 1200; }
  const vals = [s9.food,s9.medical,s9.education,s9.housing,s9.clothing,s9.income,s9.savings,s9.debt,s9.other];
  let n = 0;
  for (let i=0;i<Math.min(nums.length,vals.length);i++){ if (setNativeValue(nums[i], vals[i])) n++; }
  dlog('step9 filled:', n, 'of', nums.length, '| student?', hasAnyStudent());
  if (n===0) state.failedSteps[9] = 'কোনো number ইনপুট মেলেনি';
  return n;
}

function getPortalMemberBlocks(){
  const cards = [...document.querySelectorAll('.fm-member-card')];
  if (cards.length>=1) return cards;
  const root = getActiveFormRoot();
  const labels = [...root.querySelectorAll('label')].filter(l=>/নাম\s*বাংলায়|নাম\s*\(বাংলা\)/i.test(l.textContent||''));
  if (!labels.length) return [];
  const blocks = [];
  labels.forEach(lb=>{
    let up = lb.closest('.col,[class*="col-"],.v-card,.fm-member-card') || lb.parentElement;
    for (let d=0; d<4 && up.parentElement; d++){
      up = up.parentElement;
      if (up.querySelectorAll('.v-input,.keyboard-datepicker').length>=8) break;
    }
    blocks.push(up);
  });
  return blocks.filter((b,i,a)=>a.indexOf(b)===i);
}

async function fillOnePortalMemberCard(card, idx){
  const m = state.members[idx]; if (!m) return 0;
  let n = 0;
  if (await setFieldByLabel(card, [/সম্পূর্ণনামবাংলায়|সম্পূর্ণনাম\(বাংলা\)|সম্পুর্ণনামবাংলায়/], m.nameBn)) n++;
  if (await setFieldByLabel(card, [/সম্পূর্ণনামইংরেজিতে|সম্পূর্ণনাম\(ইংরেজি\)/], m.nameEn)) n++;
  if (await setFieldByLabel(card, [/পিতারনাম\(বাংলা\)|পিতারনামবাংলা/], m.fatherBn)) n++;
  if (m.fatherEn && await setFieldByLabel(card, [/পিতারনাম\(ইংরেজি\)/], m.fatherEn)) n++;
  if (await setFieldByLabel(card, [/মাতারনাম\(বাংলা\)|মাতারনামবাংলা/], m.motherBn)) n++;
  if (m.motherEn && await setFieldByLabel(card, [/মাতারনাম\(ইংরেজি\)/], m.motherEn)) n++;
  if (await setFieldByLabel(card, [/জন্মতারিখ/], m.dob)) n++;
  if (await setFieldByLabel(card, [/জাতীয়পরিচিতিনম্বর|এনআইডি|জন্মনিবন্ধননম্বর/], m.idNo)) n++;
  if (await setFieldByLabel(card, [/খানাপ্রধানেরসাথেসম্পর্ক|^সম্পর্ক$/], m.relation)) n++;
  if (await setFieldByLabel(card, [/^লিঙ্গ/], m.gender)) n++;
  const isSpouse = idx > 1 && /স্বামী|স্ত্রী/.test(m.relation || '');
  const maritalVal = (idx === 1 || isSpouse) ? (m.marital || 'বিবাহিত') : 'অবিবাহিত';
  if (await setFieldByLabel(card, [/বৈবাহিকঅবস্থা/], maritalVal)) n++;
  if (await setFieldByLabel(card, [/^ধর্ম/], m.religion||'ইসলাম')) n++;
  if (await setFieldByLabel(card, [/পড়তেলিখতেপারেন|পড়তেলিখতে/], m.literacy)) n++;
  if (await setFieldByLabel(card, [/শিক্ষাগতযোগ্যতা/], m.education)) n++;
  const jobValue = m.isStudent === 'হ্যাঁ' ? 'ছাত্র/ছাত্রী' : m.job;
  if (await setFieldByLabel(card, [/জীবিকা|পেশা/], jobValue)) n++;
  if (await setFieldByLabel(card, [/স্বাস্থ্যঅবস্থা|কর্মক্ষমতা/], m.health)) n++;
  if (await setFieldByLabel(card, [/বাৎসরিকআয়|বার্ষিকআয়|আয়/], m.income)) n++;
  if (setRadioGroupByKeyword(card, /পরিচয়পত্রেরধরন|পরিচয়পত্রেরধরন/, m.idType==='2'?/জন্ম/:/জাতীয়|এনআইডি/)) n++;
  const isStu = m.isStudent === 'হ্যাঁ';
  const stuKeywords = /বর্তমানেশিক্ষার্থী|শিক্ষার্থী|শিক্ষাপ্রতিষ্ঠানে|অধ্যয়নরত|অধ্যয়ন/i;
  const stuOptRe = isStu ? /হ্যাঁ|হ্যা|yes|true/i : /^না$|না|no|false/i;
  if (setRadioGroupByKeyword(card, stuKeywords, stuOptRe)) n++;
  if (setRadioGroupByKeyword(card, /সরকারিচাকুরিজীবী|mpo/i, /না/)) n++;
  if (setRadioGroupByKeyword(card, /সদস্যপ্রতিবন্ধী|প্রতিবন্ধীকিনা|প্রতিবন্ধী/i, /না/)) n++;
  if (setRadioGroupByKeyword(card, /সামাজিকনিরাপত্তা|সামাজিক নিরাপত্তা/i, /না/)) n++;
  if (setRadioGroupByKeyword(card, /সমাজসেবাঅধিদপ্তর|সমাজসেবা/i, /না/)) n++;
  return n;
}

async function fillStep8(targetIdx=0){
  applyChildParentFallback();
  const blocks = getPortalMemberBlocks();
  let total = 0;
  if (!blocks.length){ dlog('Step8: no cards'); state.failedSteps[8]='সদস্য কার্ড পাওয়া যায়নি'; return 0; }
  for (let cardIdx=0; cardIdx<blocks.length; cardIdx++){
    const memberNum = cardIdx+1;
    if (memberNum > 7) break;
    if (targetIdx>1 && memberNum!==targetIdx) continue;
    if (!isMemberComplete(memberNum)) continue;
    const card = blocks[cardIdx];
    try{
      const c = await fillOnePortalMemberCard(card, memberNum);
      total += c;
      state.applied[memberNum] = true;
      dlog('member', memberNum, 'filled:', c);
    }catch(e){ dlog('member', memberNum, 'err:', e.message); }
    await sleep(200);
  }
  if (total===0) state.failedSteps[8]='সদস্য কার্ডে কোনো ফিল্ড বসেনি';
  save();
  return total;
}

/* ============ RUNNERS ============ */
async function runCurrentAutofill(){
  const step = state.step || detectPageStep();
  const s = STEPS[step-1];
  if (!s) return;
  if (s.noAutofill){
    const st = $('st'); if (st) st.textContent = 'অটোফিল নিষিদ্ধ এই ধাপে';
    return;
  }
  const st = $('st'); if (st) st.textContent = 'ফিল হচ্ছে...';
  let n = 0;
  try {
    if (step===1) n = await fillStep1();
    else if (step===2) n = await fillStep2();
    else if (step===4) n = await fillStep4();
    else if (step===5) n = await fillStep5();
    else if (step===6) n = await fillStep6();
    else if (step===7) n = await fillStep7();
    else if (step===8) n = await fillStep8();
    else if (step===9) n = await fillPortalStep9();
  } catch(e){ dlog('autofill err:', e.message); }
  save(); renderStrip();
  if (n > 0){
    if (st) st.textContent = `${en2bn(n)} ফিল্ড পূরণ হয়েছে`;
    saveHistory();
  } else {
    if (st) st.textContent = 'কোনো ফিল্ড মেলেনি';
  }
}

async function autoSyncAll(){
  const st = $('st'); if (st) st.textContent = 'সব ধাপ চলছে...';
  for (let s=1; s<=11; s++){
    const stp = STEPS[s-1];
    if (stp.noAutofill) continue;
    goToPortalStep(s);
    state.step = s;
    await sleep(450);
    await runCurrentAutofill();
    await sleep(350);
  }
  if (st) st.textContent = 'সব ধাপ সম্পন্ন';
}

async function syncPortalStep(force=false){
  if (syncLock) return;
  syncLock = true;
  try {
    const detected = detectPageStep();
    if (!force && detected === lastStep) return;
    lastStep = detected;
    state.step = detected;
    save();
    renderStrip();
    renderBody();
    if (state.autoSync){
      const s = STEPS[detected-1];
      if (s && !s.noAutofill){
        await sleep(350);
        await runCurrentAutofill();
      }
    }
  } finally { syncLock = false; }
}

/* ================= THEMES — LIQUID GLASS ================= */
const THEMES = {
  sage:   {bg:'linear-gradient(155deg,rgba(220,247,232,.42),rgba(16,122,86,.34) 55%,rgba(11,36,28,.72))',hdrBg:'linear-gradient(135deg,rgba(16,122,86,.65),rgba(11,36,28,.55))',accent:'linear-gradient(135deg,#0f8a57,#19b374)',ink:'#f4fff9',card:'rgba(255,255,255,.14)',fboxBg:'rgba(255,255,255,.10)',border:'rgba(255,255,255,.28)',inputBg:'rgba(0,0,0,.28)',inputInk:'#fff',inputBorder:'rgba(255,255,255,.22)',glow:'0 0 32px rgba(25,179,116,.35)'},
  sunset: {bg:'linear-gradient(155deg,rgba(255,112,82,.40),rgba(124,58,237,.34) 55%,rgba(20,24,42,.72))',hdrBg:'linear-gradient(135deg,rgba(255,122,89,.65),rgba(124,58,237,.55))',accent:'linear-gradient(135deg,#ff7a59,#7c5cff)',ink:'#ffffff',card:'rgba(255,255,255,.14)',fboxBg:'rgba(255,255,255,.10)',border:'rgba(255,255,255,.26)',inputBg:'rgba(0,0,0,.28)',inputInk:'#fff',inputBorder:'rgba(255,255,255,.22)',glow:'0 0 32px rgba(124,92,255,.35)'},
  slate:  {bg:'linear-gradient(155deg,rgba(186,230,253,.38),rgba(59,130,246,.32) 55%,rgba(15,23,42,.72))',hdrBg:'linear-gradient(135deg,rgba(2,132,199,.65),rgba(79,70,229,.55))',accent:'linear-gradient(135deg,#0284c7,#4f46e5)',ink:'#f8fafc',card:'rgba(255,255,255,.14)',fboxBg:'rgba(255,255,255,.10)',border:'rgba(255,255,255,.24)',inputBg:'rgba(0,0,0,.28)',inputInk:'#fff',inputBorder:'rgba(255,255,255,.22)',glow:'0 0 32px rgba(79,70,229,.35)'},
  aurora: {bg:'linear-gradient(155deg,rgba(45,212,191,.34),rgba(168,85,247,.34) 55%,rgba(2,6,23,.74))',hdrBg:'linear-gradient(135deg,rgba(45,212,191,.65),rgba(168,85,247,.55))',accent:'linear-gradient(135deg,#2dd4bf,#a855f7)',ink:'#ecfeff',card:'rgba(255,255,255,.14)',fboxBg:'rgba(255,255,255,.10)',border:'rgba(255,255,255,.24)',inputBg:'rgba(0,0,0,.28)',inputInk:'#fff',inputBorder:'rgba(255,255,255,.22)',glow:'0 0 32px rgba(168,85,247,.4)'},
  crimson:{bg:'linear-gradient(155deg,rgba(254,202,202,.42),rgba(220,38,38,.34) 55%,rgba(69,10,10,.74))',hdrBg:'linear-gradient(135deg,rgba(239,68,68,.65),rgba(185,28,28,.55))',accent:'linear-gradient(135deg,#ef4444,#b91c1c)',ink:'#fff1f2',card:'rgba(255,255,255,.14)',fboxBg:'rgba(255,255,255,.10)',border:'rgba(255,255,255,.26)',inputBg:'rgba(0,0,0,.28)',inputInk:'#fff',inputBorder:'rgba(255,255,255,.22)',glow:'0 0 32px rgba(239,68,68,.4)'},
  amber:  {bg:'linear-gradient(155deg,rgba(254,243,199,.46),rgba(217,119,6,.34) 55%,rgba(69,26,3,.74))',hdrBg:'linear-gradient(135deg,rgba(245,158,11,.65),rgba(180,83,9,.55))',accent:'linear-gradient(135deg,#f59e0b,#b45309)',ink:'#fffbeb',card:'rgba(255,255,255,.14)',fboxBg:'rgba(255,255,255,.10)',border:'rgba(255,255,255,.28)',inputBg:'rgba(0,0,0,.28)',inputInk:'#fff',inputBorder:'rgba(255,255,255,.22)',glow:'0 0 32px rgba(245,158,11,.4)'},
  violet: {bg:'linear-gradient(155deg,rgba(233,213,255,.40),rgba(109,40,217,.34) 55%,rgba(46,16,101,.74))',hdrBg:'linear-gradient(135deg,rgba(139,92,246,.65),rgba(109,40,217,.55))',accent:'linear-gradient(135deg,#8b5cf6,#6d28d9)',ink:'#f5f3ff',card:'rgba(255,255,255,.14)',fboxBg:'rgba(255,255,255,.10)',border:'rgba(255,255,255,.26)',inputBg:'rgba(0,0,0,.28)',inputInk:'#fff',inputBorder:'rgba(255,255,255,.22)',glow:'0 0 32px rgba(139,92,246,.4)'},
  cyber:  {bg:'linear-gradient(155deg,rgba(6,182,212,.34),rgba(236,72,153,.34) 55%,rgba(15,23,42,.78))',hdrBg:'linear-gradient(135deg,rgba(6,182,212,.65),rgba(236,72,153,.55))',accent:'linear-gradient(135deg,#06b6d4,#ec4899)',ink:'#ecfeff',card:'rgba(255,255,255,.14)',fboxBg:'rgba(255,255,255,.10)',border:'rgba(255,255,255,.24)',inputBg:'rgba(0,0,0,.28)',inputInk:'#fff',inputBorder:'rgba(255,255,255,.22)',glow:'0 0 32px rgba(236,72,153,.4)'},
  ocean:  {bg:'linear-gradient(155deg,rgba(56,189,248,.38),rgba(29,78,216,.34) 55%,rgba(6,20,45,.74))',hdrBg:'linear-gradient(135deg,rgba(14,165,233,.65),rgba(30,64,175,.55))',accent:'linear-gradient(135deg,#0ea5e9,#1e40af)',ink:'#f0f9ff',card:'rgba(255,255,255,.14)',fboxBg:'rgba(255,255,255,.10)',border:'rgba(255,255,255,.28)',inputBg:'rgba(0,0,0,.28)',inputInk:'#fff',inputBorder:'rgba(255,255,255,.22)',glow:'0 0 32px rgba(14,165,233,.4)'},
  neon:   {bg:'linear-gradient(155deg,rgba(34,197,94,.38),rgba(236,72,153,.34) 55%,rgba(15,23,42,.78))',hdrBg:'linear-gradient(135deg,rgba(34,197,94,.65),rgba(236,72,153,.55))',accent:'linear-gradient(135deg,#22c55e,#ec4899)',ink:'#f0fdf4',card:'rgba(255,255,255,.12)',fboxBg:'rgba(255,255,255,.10)',border:'rgba(255,255,255,.26)',inputBg:'rgba(0,0,0,.28)',inputInk:'#fff',inputBorder:'rgba(255,255,255,.22)',glow:'0 0 32px rgba(34,197,94,.45)'},
  rose:   {bg:'linear-gradient(155deg,rgba(251,113,133,.38),rgba(190,24,93,.34) 55%,rgba(40,10,25,.74))',hdrBg:'linear-gradient(135deg,rgba(251,113,133,.65),rgba(190,24,93,.55))',accent:'linear-gradient(135deg,#fb7185,#be185d)',ink:'#fff1f2',card:'rgba(255,255,255,.14)',fboxBg:'rgba(255,255,255,.10)',border:'rgba(255,255,255,.28)',inputBg:'rgba(0,0,0,.28)',inputInk:'#fff',inputBorder:'rgba(255,255,255,.22)',glow:'0 0 32px rgba(251,113,133,.4)'},
  gold:   {bg:'linear-gradient(155deg,rgba(250,204,21,.38),rgba(180,83,9,.34) 55%,rgba(40,20,5,.74))',hdrBg:'linear-gradient(135deg,rgba(250,204,21,.65),rgba(180,83,9,.55))',accent:'linear-gradient(135deg,#facc15,#b45309)',ink:'#fffbeb',card:'rgba(255,255,255,.14)',fboxBg:'rgba(255,255,255,.10)',border:'rgba(255,255,255,.28)',inputBg:'rgba(0,0,0,.28)',inputInk:'#fff',inputBorder:'rgba(255,255,255,.22)',glow:'0 0 32px rgba(250,204,21,.4)'},
  midnight:{bg:'linear-gradient(155deg,rgba(99,102,241,.38),rgba(30,27,75,.44) 55%,rgba(5,5,20,.82))',hdrBg:'linear-gradient(135deg,rgba(99,102,241,.65),rgba(49,46,129,.55))',accent:'linear-gradient(135deg,#6366f1,#312e81)',ink:'#eef2ff',card:'rgba(255,255,255,.12)',fboxBg:'rgba(255,255,255,.10)',border:'rgba(255,255,255,.24)',inputBg:'rgba(0,0,0,.28)',inputInk:'#fff',inputBorder:'rgba(255,255,255,.22)',glow:'0 0 32px rgba(99,102,241,.45)'},
  candy:  {bg:'linear-gradient(155deg,rgba(244,114,182,.34),rgba(129,140,248,.34) 55%,rgba(30,20,50,.74))',hdrBg:'linear-gradient(135deg,rgba(244,114,182,.65),rgba(129,140,248,.55))',accent:'linear-gradient(135deg,#f472b6,#818cf8)',ink:'#fdf4ff',card:'rgba(255,255,255,.14)',fboxBg:'rgba(255,255,255,.10)',border:'rgba(255,255,255,.28)',inputBg:'rgba(0,0,0,.28)',inputInk:'#fff',inputBorder:'rgba(255,255,255,.22)',glow:'0 0 32px rgba(244,114,182,.4)'},
  portal: {isLight:true,bg:'linear-gradient(155deg,rgba(255,255,255,.88),rgba(227,242,253,.78) 55%,rgba(187,222,251,.72))',hdrBg:'linear-gradient(135deg,rgba(21,101,192,.88),rgba(25,118,210,.78))',accent:'linear-gradient(135deg,#1976d2,#42a5f5)',ink:'#0f172a',card:'rgba(255,255,255,.68)',fboxBg:'rgba(241,245,249,.68)',border:'rgba(25,118,210,.22)',inputBg:'rgba(255,255,255,.82)',inputInk:'#0f172a',inputBorder:'rgba(25,118,210,.28)',glow:'0 12px 32px rgba(25,118,210,.22)'},
  govbd:  {isLight:true,bg:'linear-gradient(155deg,rgba(240,253,244,.88),rgba(220,252,231,.78) 55%,rgba(187,247,208,.72))',hdrBg:'linear-gradient(135deg,rgba(0,106,78,.88),rgba(4,120,87,.78))',accent:'linear-gradient(135deg,#006a4e,#10b981)',ink:'#064e3b',card:'rgba(255,255,255,.68)',fboxBg:'rgba(240,253,244,.68)',border:'rgba(0,106,78,.22)',inputBg:'rgba(255,255,255,.82)',inputInk:'#064e3b',inputBorder:'rgba(0,106,78,.28)',glow:'0 12px 32px rgba(0,106,78,.22)'},
  material:{isLight:true,bg:'linear-gradient(155deg,rgba(248,250,252,.88),rgba(226,232,240,.78) 55%,rgba(203,213,225,.72))',hdrBg:'linear-gradient(135deg,rgba(2,119,189,.88),rgba(2,136,209,.78))',accent:'linear-gradient(135deg,#0288d1,#03a9f4)',ink:'#102a43',card:'rgba(255,255,255,.68)',fboxBg:'rgba(241,245,249,.68)',border:'rgba(2,136,209,.22)',inputBg:'rgba(255,255,255,.82)',inputInk:'#102a43',inputBorder:'rgba(2,136,209,.28)',glow:'0 12px 32px rgba(2,136,209,.20)'},
  paper:  {isLight:true,bg:'linear-gradient(155deg,rgba(255,255,255,.90),rgba(241,245,249,.80) 55%,rgba(226,232,240,.72))',hdrBg:'linear-gradient(135deg,rgba(30,41,59,.88),rgba(51,65,85,.78))',accent:'linear-gradient(135deg,#2563eb,#3b82f6)',ink:'#0f172a',card:'rgba(255,255,255,.72)',fboxBg:'rgba(248,250,252,.78)',border:'rgba(15,23,42,.18)',inputBg:'rgba(255,255,255,.86)',inputInk:'#0f172a',inputBorder:'rgba(15,23,42,.22)',glow:'0 12px 32px rgba(15,23,42,.16)'},
  softindigo:{isLight:true,bg:'linear-gradient(155deg,rgba(238,242,255,.88),rgba(224,231,255,.78) 55%,rgba(199,210,254,.72))',hdrBg:'linear-gradient(135deg,rgba(55,48,163,.88),rgba(79,70,229,.78))',accent:'linear-gradient(135deg,#4f46e5,#6366f1)',ink:'#1e1b4b',card:'rgba(255,255,255,.68)',fboxBg:'rgba(238,242,255,.68)',border:'rgba(79,70,229,.22)',inputBg:'rgba(255,255,255,.82)',inputInk:'#1e1b4b',inputBorder:'rgba(79,70,229,.28)',glow:'0 12px 32px rgba(79,70,229,.22)'},
  emeraldweb:{isLight:true,bg:'linear-gradient(155deg,rgba(240,253,250,.88),rgba(204,251,241,.78) 55%,rgba(153,246,228,.72))',hdrBg:'linear-gradient(135deg,rgba(15,118,110,.88),rgba(13,148,136,.78))',accent:'linear-gradient(135deg,#0d9488,#14b8a6)',ink:'#134e4a',card:'rgba(255,255,255,.68)',fboxBg:'rgba(240,253,250,.68)',border:'rgba(13,148,136,.22)',inputBg:'rgba(255,255,255,.82)',inputInk:'#134e4a',inputBorder:'rgba(13,148,136,.28)',glow:'0 12px 32px rgba(13,148,136,.22)'}
};
const THEME_KEYS = Object.keys(THEMES);

/* ================= SHADOW DOM ================= */
const host = document.createElement('div');
host.id = HOST_ID;
host.style.cssText = 'position:fixed;inset:0;pointer-events:none;z-index:2147483647;';
const sr = host.attachShadow({mode:'open'});
const $ = id => sr.getElementById(id);

function iconSvg(name, size=16){
  const svg = IC[name] || '';
  return `<span class="icn" style="display:inline-flex;align-items:center;justify-content:center;width:${size}px;height:${size}px;flex-shrink:0">${svg}</span>`;
}

function paintShell(){
  const th = THEMES[state.theme] || THEMES.sage;
  const hdrBg = th.hdrBg || 'linear-gradient(135deg,rgba(255,255,255,.22),rgba(255,255,255,.08))';
  const fboxBg = th.fboxBg || 'rgba(255,255,255,.10)';
  const inputBg = th.inputBg || 'rgba(0,0,0,0.28)';
  const inputInk = th.inputInk || '#fff';
  const inputBorder = th.inputBorder || 'rgba(255,255,255,0.22)';
  const isLight = !!th.isLight;

  sr.innerHTML = `
  <style>
    :host{all:initial;font-family:-apple-system,BlinkMacSystemFont,"SF Pro Display","SF Pro Text","Hind Siliguri","Noto Sans Bengali",system-ui,sans-serif;-webkit-font-smoothing:antialiased}
    .wrap{position:fixed;right:8px;top:8px;width:480px;max-width:calc(100vw - 16px);max-height:75vh;display:flex;flex-direction:column;pointer-events:auto;transform:scale(${state.scale/100});transform-origin:top right;color:${th.ink};background:${th.bg};backdrop-filter:blur(60px) saturate(210%) brightness(1.08);-webkit-backdrop-filter:blur(60px) saturate(210%) brightness(1.08);border:1px solid ${th.border};border-radius:30px;box-shadow:0 30px 80px rgba(0,0,0,0.35),0 10px 24px rgba(0,0,0,0.18),inset 0 1.5px 0 rgba(255,255,255,0.55),inset 0 -1px 0 rgba(255,255,255,0.12),${th.glow};overflow:hidden;transition:transform .15s ease;z-index:2147483647;isolation:isolate}
    .wrap::before{content:'';position:absolute;inset:0;border-radius:30px;background:linear-gradient(180deg,rgba(255,255,255,0.18),transparent 35%,rgba(255,255,255,0.04));pointer-events:none;z-index:0}
    .wrap::after{content:'';position:absolute;inset:0;border-radius:30px;background:radial-gradient(circle at 80% 0%,rgba(255,255,255,0.22),transparent 45%);pointer-events:none;z-index:0}
    .wrap>*{position:relative;z-index:1}
    .hdr{display:flex;align-items:center;justify-content:space-between;gap:6px;padding:12px 14px;background:${hdrBg};border-bottom:1px solid ${th.border};user-select:none;backdrop-filter:blur(30px) saturate(180%);-webkit-backdrop-filter:blur(30px) saturate(180%);cursor:grab;touch-action:none;color:#fff;position:relative}
    .hdr:active{cursor:grabbing}
    .hdr::before{content:'';position:absolute;inset:0;background:radial-gradient(circle at 20% 30%,rgba(255,255,255,.20),transparent 60%);pointer-events:none}
    .brand{display:flex;align-items:center;gap:7px;flex-shrink:0;position:relative;z-index:1;pointer-events:none}
    .brand .logo{width:32px;height:32px;border-radius:50%;background:${th.accent};display:flex;align-items:center;justify-content:center;font-weight:900;font-size:14px;color:#fff;box-shadow:0 4px 16px rgba(0,0,0,.35),inset 0 1px 0 rgba(255,255,255,.4);animation:logoPulse 2.5s ease-in-out infinite}
    @keyframes logoPulse{0%,100%{transform:scale(1)}50%{transform:scale(1.06)}}
    .brand .name{font-weight:900;font-size:13.5px;letter-spacing:.5px;color:#fff;text-shadow:0 1px 2px rgba(0,0,0,.3)}
    .brand .ver{font-size:8.5px;background:rgba(255,255,255,.28);padding:2px 7px;border-radius:999px;border:1px solid rgba(255,255,255,.40);font-weight:700;color:#fff;backdrop-filter:blur(10px);-webkit-backdrop-filter:blur(10px)}
    .dash-btn{flex:0 1 auto;margin:0 auto;border:1px solid rgba(255,255,255,.35);background:rgba(255,255,255,.18);color:#fff;padding:6px 12px;border-radius:999px;font-weight:700;font-size:11.5px;cursor:pointer;display:flex;align-items:center;gap:5px;box-shadow:0 2px 10px rgba(0,0,0,.18),inset 0 1px 0 rgba(255,255,255,.35);transition:all .2s;position:relative;z-index:1;letter-spacing:.2px;white-space:nowrap;backdrop-filter:blur(20px) saturate(180%);-webkit-backdrop-filter:blur(20px) saturate(180%)}
    .dash-btn:hover{transform:translateY(-1px);background:rgba(255,255,255,.26);box-shadow:0 4px 16px rgba(0,0,0,.25),inset 0 1px 0 rgba(255,255,255,.45)}
    .dash-btn:active{transform:scale(.97)}
    .hdr-right{display:flex;gap:4px;flex-shrink:0;position:relative;z-index:1}
    .ibtn{border:1px solid rgba(255,255,255,.30);background:rgba(255,255,255,.16);color:#fff;border-radius:50%;width:30px;height:30px;padding:0;cursor:pointer;font-weight:700;transition:all .14s;display:flex;align-items:center;justify-content:center;backdrop-filter:blur(20px) saturate(180%);-webkit-backdrop-filter:blur(20px) saturate(180%);box-shadow:inset 0 1px 0 rgba(255,255,255,.28),0 2px 8px rgba(0,0,0,.15)}
    .ibtn:hover{background:rgba(255,255,255,.26);transform:translateY(-1px)}
    .ibtn:active{transform:scale(.94)}
    .ibtn.on{background:#fff;color:#0f291e;font-weight:800;border-color:rgba(255,255,255,.9)}
    .ibtn.close-all{background:rgba(220,38,38,.60);border-color:rgba(239,68,68,.8)}
    .ibtn.close-all:hover{background:#dc2626}
    .ibtn.reset{background:rgba(245,158,11,.42);border-color:rgba(245,158,11,.7)}
    .ibtn.hist{background:rgba(6,182,212,.42);border-color:rgba(6,182,212,.7)}
    .toolstrip{display:flex;gap:5px;align-items:center;justify-content:center;padding:8px 10px;background:${isLight ? 'rgba(15,23,42,.05)' : 'rgba(0,0,0,.22)'};border-bottom:1px solid ${th.border};flex-wrap:wrap;position:relative;z-index:2;backdrop-filter:blur(20px) saturate(180%);-webkit-backdrop-filter:blur(20px) saturate(180%)}
    .toolstrip .ibtn{width:28px;height:28px}
    .themeSel{border:1px solid ${isLight ? 'rgba(15,23,42,.20)' : 'rgba(255,255,255,.35)'};background:${isLight ? 'rgba(255,255,255,.85)' : 'rgba(0,0,0,.35)'};color:${isLight ? '#0f172a' : '#fff'};border-radius:999px;padding:4px 9px;font-size:10.5px;font-weight:700;max-width:82px;cursor:pointer;backdrop-filter:blur(16px);-webkit-backdrop-filter:blur(16px);box-shadow:inset 0 1px 0 rgba(255,255,255,.2)}
    .themeSel option{background:#1e293b;color:#fff}
    .tm-pill{display:flex;align-items:center;gap:4px;padding:4px 9px;border-radius:999px;background:${isLight ? 'rgba(15,23,42,.08)' : 'rgba(0,0,0,.35)'};border:1px solid ${isLight ? 'rgba(15,23,42,.18)' : 'rgba(255,255,255,.28)'};font-size:10.5px;font-weight:800;color:${isLight ? '#0f172a' : '#fff'};min-height:28px}
    .step-pill{display:flex;align-items:center;gap:8px;padding:7px 14px;margin:8px 12px 0;border-radius:999px;background:${th.accent};color:#fff;font-weight:800;font-size:12.5px;align-self:flex-start;box-shadow:0 4px 14px rgba(0,0,0,.20),inset 0 1px 0 rgba(255,255,255,.35);position:relative;overflow:hidden}
    .step-pill::before{content:'';position:absolute;inset:0;background:linear-gradient(90deg,transparent,rgba(255,255,255,.35),transparent);animation:shine 3s linear infinite}
    @keyframes shine{0%{transform:translateX(-100%)}100%{transform:translateX(100%)}}
    .step-pill b{font-size:19px;line-height:1;background:rgba(255,255,255,0.28);padding:2px 9px;border-radius:999px;position:relative;backdrop-filter:blur(10px)}
    .strip{display:grid;grid-template-columns:repeat(4,1fr);gap:5px;padding:8px 10px;background:${isLight ? 'rgba(15,23,42,.04)' : 'rgba(0,0,0,.22)'};border-bottom:1px solid ${th.border};position:relative;z-index:2}
    .sbtn{padding:7px 4px;border-radius:12px;border:1px solid ${isLight ? 'rgba(15,23,42,.14)' : 'rgba(255,255,255,.32)'};background:${isLight ? 'rgba(255,255,255,.72)' : 'rgba(255,255,255,.12)'};color:${isLight ? '#0f172a' : '#fff'};font-weight:700;font-size:10.5px;cursor:pointer;text-align:center;line-height:1.2;position:relative;transition:all .18s;min-height:40px;display:flex;align-items:center;justify-content:center;backdrop-filter:blur(20px) saturate(180%);-webkit-backdrop-filter:blur(20px) saturate(180%);box-shadow:inset 0 1px 0 rgba(255,255,255,.28),0 1px 4px rgba(0,0,0,.08)}
    .sbtn:active{transform:scale(.96)}
    .sbtn.no-autofill{border:1.5px solid #dc2626;background:${isLight ? 'rgba(220,38,38,.14)' : 'rgba(220,38,38,0.30)'};color:${isLight ? '#b91c1c' : '#fff'}}
    .sbtn.active{background:${th.accent};color:#fff;border-color:transparent;transform:scale(1.04);box-shadow:0 4px 14px rgba(0,0,0,.22),inset 0 1px 0 rgba(255,255,255,.35)}
    .sbtn.active.no-autofill{background:#dc2626;color:#fff;border-color:#fff}
    .sbtn.fail{border:2px solid #f59e0b;background:rgba(245,158,11,.42);color:#fff;animation:pulseFail 1.2s infinite}
    .sbtn.fail::after{content:'!';position:absolute;top:-5px;right:-4px;background:#ef4444;color:#fff;border-radius:50%;width:14px;height:14px;font-size:9px;line-height:14px;text-align:center;font-weight:900;border:1.5px solid #fff}
    @keyframes pulseFail{0%,100%{box-shadow:0 0 0 0 rgba(245,158,11,.6)}50%{box-shadow:0 0 0 6px rgba(245,158,11,0)}}
    .body{padding:10px;overflow-y:auto;display:flex;flex-direction:column;gap:10px;flex:1}
    .card{background:${th.card};border:1px solid ${th.border};border-radius:18px;padding:10px;display:flex;flex-direction:column;gap:8px;backdrop-filter:blur(20px) saturate(180%);-webkit-backdrop-filter:blur(20px) saturate(180%);box-shadow:inset 0 1px 0 rgba(255,255,255,.22)}
    .row{display:flex;gap:6px;flex-wrap:wrap;align-items:center}
    .between{justify-content:space-between}
    .lbl{font-size:11.5px;font-weight:800;letter-spacing:.2px}
    .meta{font-size:10.5px;opacity:0.88;line-height:1.4}
    .muted{opacity:.6;font-style:italic}
    .mobile-input{width:100%;box-sizing:border-box;border:1px solid ${inputBorder};border-radius:14px;background:${inputBg};color:${inputInk};padding:11px 14px;font-size:15px;font-weight:700;letter-spacing:.6px;text-align:center;outline:none;backdrop-filter:blur(20px);-webkit-backdrop-filter:blur(20px);box-shadow:inset 0 1px 0 rgba(255,255,255,.15)}
    .mobile-input:focus{border-color:${th.border};box-shadow:0 0 0 3px rgba(59,130,246,.24),inset 0 1px 0 rgba(255,255,255,.15)}
    .dash-panel{display:flex;flex-direction:column;gap:10px}
    .dash-panel.hide{display:none}
    .dash-title{font-size:12px;font-weight:800;display:flex;align-items:center;gap:6px;padding-bottom:5px;border-bottom:1px dashed ${th.border}}
    .dash-section{background:${th.card};border:1px solid ${th.border};border-radius:16px;padding:10px;display:flex;flex-direction:column;gap:7px;backdrop-filter:blur(20px) saturate(180%);-webkit-backdrop-filter:blur(20px) saturate(180%);box-shadow:inset 0 1px 0 rgba(255,255,255,.22)}
    .member-dashboard{background:${th.card};padding:10px}
    .mcard{background:${fboxBg};border:1px solid ${th.border};border-radius:16px;overflow:hidden;transition:all .2s;box-shadow:0 3px 10px rgba(0,0,0,.08),inset 0 1px 0 rgba(255,255,255,.20);backdrop-filter:blur(16px) saturate(180%);-webkit-backdrop-filter:blur(16px) saturate(180%)}
    .mcard.expanded{box-shadow:0 6px 18px rgba(0,0,0,.16),inset 0 1px 0 rgba(255,255,255,.22)}
    .mcard-head{display:flex;align-items:center;gap:10px;padding:10px 12px;cursor:pointer;user-select:none;transition:background .15s}
    .mcard-head:active{background:rgba(128,128,128,.08)}
    .mnum{width:40px;height:40px;border-radius:50%;display:flex;align-items:center;justify-content:center;font-weight:900;font-size:16px;color:#fff;flex-shrink:0;box-shadow:0 4px 12px rgba(0,0,0,.28),inset 0 1px 0 rgba(255,255,255,.35)}
    .minfo{flex:1;min-width:0}
    .mname{font-weight:800;font-size:13px;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}
    .msub{font-size:10.5px;opacity:.85;margin-top:1px;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}
    .mstatus{font-size:16px;flex-shrink:0}
    .mchev{font-size:14px;opacity:.7;flex-shrink:0}
    .mcard-body{padding:10px;border-top:1px solid ${th.border};display:flex;flex-direction:column;gap:8px}
    .idwarn{font-size:11px;color:${isLight ? '#92400e' : '#fde68a'};padding:6px 9px;background:rgba(245,158,11,.20);border-radius:10px;border:1px solid rgba(245,158,11,.5)}
    .grid2{display:grid;grid-template-columns:1fr 1fr;gap:6px}
    .fbox{background:${fboxBg};border:1px solid ${th.border};border-radius:12px;padding:6px 8px;display:flex;flex-direction:column;gap:3px;transition:border-color .15s;backdrop-filter:blur(12px);-webkit-backdrop-filter:blur(12px)}
    .fbox:focus-within{border-color:${isLight ? '#2563eb' : '#fff'};box-shadow:0 0 0 2px rgba(59,130,246,.16)}
    .fbox label{font-size:10px;font-weight:700;opacity:0.92}
    .fbox input,.fbox select{width:100%;border:1px solid ${inputBorder};border-radius:9px;background:${inputBg};color:${inputInk};padding:6px 8px;font-size:12px;box-sizing:border-box;outline:none;font-weight:600}
    .fbox input:focus,.fbox select:focus{border-color:${isLight ? '#2563eb' : '#fff'}}
    .fbox select option{background:#1e293b;color:#fff}
    .fbox.warn{border-color:#f59e0b;background:rgba(245,158,11,.18)}
    .rulebox{border:1.5px dashed ${isLight ? 'rgba(180,83,9,.45)' : '#fde68a'};border-radius:14px;padding:9px;background:${isLight ? 'rgba(254,243,199,.45)' : 'rgba(0,0,0,0.18)'};display:flex;flex-direction:column;gap:6px}
    .rulebox h4{margin:0;font-size:11px;color:${isLight ? '#92400e' : '#fde68a'};font-weight:800}
    textarea{width:100%;box-sizing:border-box;min-height:60px;border-radius:12px;border:1px solid ${inputBorder};background:${inputBg};color:${inputInk};padding:8px;font-size:11px;font-family:ui-monospace,SFMono-Regular,monospace;resize:vertical;outline:none}
    .bigbtn{width:100%;border:0;border-radius:14px;padding:12px;background:#09090b;color:#fff;font-weight:800;font-size:14px;cursor:pointer;box-shadow:0 8px 20px rgba(0,0,0,0.28),inset 0 1px 0 rgba(255,255,255,.15);transition:transform .1s;letter-spacing:.2px;display:flex;align-items:center;justify-content:center;gap:8px}
    .bigbtn:active{transform:scale(.97)}
    .bigbtn.state-success{background:linear-gradient(135deg,#059669,#10b981)}
    .bigbtn.state-error{background:linear-gradient(135deg,#dc2626,#ef4444)}
    .bigbtn.sync-btn{background:linear-gradient(135deg,#007aff,#5856d6);box-shadow:0 8px 22px rgba(88,86,214,.42),inset 0 1px 0 rgba(255,255,255,.2)}
    .chip{border:1px solid ${isLight ? 'rgba(15,23,42,.18)' : 'rgba(255,255,255,.35)'};background:${isLight ? 'rgba(255,255,255,.72)' : 'rgba(255,255,255,.14)'};color:${isLight ? '#0f172a' : '#fff'};border-radius:999px;padding:6px 12px;font-size:11px;cursor:pointer;font-weight:700;transition:all .15s;min-height:30px;backdrop-filter:blur(16px);-webkit-backdrop-filter:blur(16px);display:inline-flex;align-items:center;gap:5px}
    .chip:active{transform:scale(.96)}
    .chip.on{background:${th.accent};color:#fff;border-color:transparent}
    .chip.danger{border-color:rgba(239,68,68,.7);background:rgba(239,68,68,.20);color:${isLight ? '#b91c1c' : '#fff'}}
    .ftr{display:flex;justify-content:space-between;align-items:center;padding:8px 14px;font-size:10.5px;background:${isLight ? 'rgba(15,23,42,.05)' : 'rgba(0,0,0,0.32)'};border-top:1px solid ${th.border};gap:6px;font-weight:700;backdrop-filter:blur(20px) saturate(180%);-webkit-backdrop-filter:blur(20px) saturate(180%)}
    .hide{display:none!important}
    .warn-banner{padding:8px 11px;border-radius:12px;background:rgba(220,38,38,.20);border:1px solid #dc2626;color:${isLight ? '#991b1b' : '#fff'};font-weight:700;font-size:11.5px;display:flex;align-items:center;gap:6px}
    .diag{position:absolute;inset:0;background:rgba(0,0,0,0.96);color:#fff;padding:12px;overflow:auto;font:10px/1.4 ui-monospace,SFMono-Regular,monospace;white-space:pre-wrap;z-index:30;border-radius:30px;backdrop-filter:blur(40px);-webkit-backdrop-filter:blur(40px)}
    .diag button{border:0;border-radius:10px;padding:7px 12px;font-weight:700;cursor:pointer;margin-bottom:6px;background:#059669;color:#fff;font-size:11px}
    .miniDock{position:fixed;right:14px;bottom:14px;display:none;align-items:center;gap:8px;padding:8px 12px 8px 10px;border-radius:999px;background:${th.accent};color:#fff;font-weight:800;font-size:12px;box-shadow:0 12px 28px rgba(0,0,0,.45),inset 0 1px 0 rgba(255,255,255,.35);cursor:pointer;pointer-events:auto;border:1.5px solid rgba(255,255,255,.55);z-index:2147483646;backdrop-filter:blur(30px) saturate(200%);-webkit-backdrop-filter:blur(30px) saturate(200%)}
    .miniDock.show{display:flex}
    .miniDock .dockLogo{width:26px;height:26px;border-radius:50%;background:rgba(255,255,255,.28);display:flex;align-items:center;justify-content:center;font-weight:900;font-size:12px;border:1px solid rgba(255,255,255,.5);box-shadow:inset 0 1px 0 rgba(255,255,255,.4)}
    .miniDock .dockStep{background:rgba(255,255,255,.30);padding:2px 9px;border-radius:999px;font-size:11px;border:1px solid rgba(255,255,255,.4)}
    .miniDock .dockRun{border:1.5px solid rgba(255,255,255,.7);background:rgba(255,255,255,.28);color:#fff;border-radius:50%;width:30px;height:30px;padding:0;cursor:pointer;display:flex;align-items:center;justify-content:center;box-shadow:0 3px 10px rgba(0,0,0,.25),inset 0 1px 0 rgba(255,255,255,.45);transition:all .14s;backdrop-filter:blur(10px);-webkit-backdrop-filter:blur(10px)}
    .miniDock .dockRun:hover{background:rgba(255,255,255,.42);transform:scale(1.06)}
    .miniDock .dockRun:active{transform:scale(.92)}
    .miniDock .dockRun.busy{background:rgba(0,0,0,.35);animation:spin 1s linear infinite}
    @keyframes spin{0%{transform:rotate(0deg)}100%{transform:rotate(360deg)}}
    .history-modal{position:absolute;inset:0;background:rgba(0,0,0,0.94);z-index:40;border-radius:30px;display:flex;flex-direction:column;color:#fff;padding:0;backdrop-filter:blur(40px);-webkit-backdrop-filter:blur(40px)}
    .history-header{display:flex;justify-content:space-between;align-items:center;padding:14px 16px;background:rgba(255,255,255,.10);border-bottom:1px solid rgba(255,255,255,.20);gap:8px;flex-wrap:wrap}
    .history-header h3{margin:0;font-size:15px;font-weight:900}
    .history-header .chip{color:#fff;background:rgba(255,255,255,.18);border-color:rgba(255,255,255,.45)}
    .history-list{flex:1;overflow-y:auto;padding:12px;display:flex;flex-direction:column;gap:10px}
    .history-item{background:rgba(255,255,255,.10);border:1px solid rgba(255,255,255,.20);border-radius:14px;padding:11px;backdrop-filter:blur(10px);-webkit-backdrop-filter:blur(10px)}
    .hist-head{display:flex;justify-content:space-between;align-items:center;margin-bottom:6px;gap:8px}
    .hist-head b{font-size:13px}
    .hist-count{font-size:10.5px;background:rgba(255,255,255,.20);padding:2px 9px;border-radius:999px;font-weight:700;white-space:nowrap}
    .hist-meta{font-size:10px;opacity:.75;margin-bottom:6px}
    .hist-members{display:flex;flex-wrap:wrap;gap:4px;margin-bottom:8px}
    .hmember{font-size:10px;background:rgba(255,255,255,.15);padding:2px 7px;border-radius:7px;border:1px solid rgba(255,255,255,.20)}
    .hist-actions{display:flex;gap:6px;justify-content:flex-end}
  </style>
  <div class="wrap" id="wrap">
    <div class="hdr" id="hdr">
      <div class="brand"><span class="logo">A</span><span class="name">AL MUHID</span><span class="ver">v${VERSION}</span></div>
      <button class="dash-btn" id="dashBtn">${iconSvg('dash',14)} <span>ড্যাশবোর্ড ${state.dashboardOpen?'▾':'▸'}</span></button>
      <div class="hdr-right">
        <button class="ibtn hist" id="histBtn" title="অটোফিল হিস্ট্রি">${iconSvg('hist',15)}</button>
        <button class="ibtn reset" id="resetBtn" title="সম্পূর্ণ রিসেট">${iconSvg('reset',15)}</button>
        <button class="ibtn" id="closeBtn" title="মিনিমাইজ">${iconSvg('close',14)}</button>
        <button class="ibtn close-all" id="closeAllBtn" title="সম্পূর্ণ বন্ধ">${iconSvg('stop',13)}</button>
      </div>
    </div>
    <div class="toolstrip">
      <span class="tm-pill" id="tm">00:00</span>
      <select class="themeSel" id="themeSel">${THEME_KEYS.map(k=>`<option value="${k}" ${state.theme===k?'selected':''}>${k}</option>`).join('')}</select>
      <button class="ibtn" id="zoomOut" title="ছোট">−</button>
      <button class="ibtn" id="zoomIn" title="বড়">+</button>
      <button class="ibtn ${state.autoSync?'on':''}" id="syncBtn" title="অটো-সিংক">${iconSvg('sync',14)}</button>
      <button class="ibtn" id="diagBtn" title="Diagnostic">${iconSvg('search',14)}</button>
    </div>
    <div class="step-pill"><span id="stepName">যাচাইকরণ</span><b id="stepNum">১</b></div>
    <div class="strip" id="strip"></div>
    <div class="body" id="body"></div>
    <div class="ftr"><span id="st">প্রস্তুত</span><span id="countInfo">সম্পূর্ণ: ০/৭</span></div>
  </div>
  <div class="miniDock" id="miniDock">
    <span class="dockLogo">A</span>
    <span>AL MUHID</span>
    <span class="dockStep" id="dockStep">১</span>
    <button class="dockRun" id="dockRun" title="এই ধাপ ফিল করুন">${iconSvg('bolt',15)}</button>
  </div>`;
  bindChrome();
  restorePos();
  setupHeaderDrag();
  renderStrip();
  renderBody();
}

function restorePos(){
  const wrap = $('wrap');
  if (!wrap) return;
  if (state.pos && state.pos.x !== null && state.pos.y !== null){
    const w = wrap.offsetWidth || 480;
    const h = wrap.offsetHeight || 500;
    const x = Math.max(4, Math.min(window.innerWidth - w - 4, state.pos.x));
    const y = Math.max(4, Math.min(window.innerHeight - h - 4, state.pos.y));
    wrap.style.left = x + 'px'; wrap.style.top = y + 'px';
    wrap.style.right = 'auto'; wrap.style.bottom = 'auto';
  }
}

function setupHeaderDrag(){
  const wrap = $('wrap');
  const hdr = $('hdr');
  if (!wrap || !hdr) return;
  let drag = null;
  hdr.addEventListener('pointerdown', (e) => {
    if (e.target.closest('button, select, input, .dash-btn, .ibtn')) return;
    const r = wrap.getBoundingClientRect();
    drag = { offX: e.clientX - r.left, offY: e.clientY - r.top, moved: false };
    try { hdr.setPointerCapture(e.pointerId); } catch {}
  });
  hdr.addEventListener('pointermove', (e) => {
    if (!drag) return;
    drag.moved = true;
    const w = wrap.offsetWidth, h = wrap.offsetHeight;
    const margin = 6;
    const maxX = Math.max(margin, window.innerWidth - w - margin);
    const maxY = Math.max(margin, window.innerHeight - h - margin);
    const x = Math.max(margin, Math.min(maxX, e.clientX - drag.offX));
    const y = Math.max(margin, Math.min(maxY, e.clientY - drag.offY));
    wrap.style.left = x + 'px'; wrap.style.top = y + 'px';
    wrap.style.right = 'auto'; wrap.style.bottom = 'auto';
    state.pos = {x, y};
  });
  const endDrag = () => { if (!drag) return; if (drag.moved) save(); drag = null; };
  hdr.addEventListener('pointerup', endDrag);
  hdr.addEventListener('pointercancel', endDrag);
}

function bindChrome(){
  const wrap = $('wrap');
  if (state.minimized){
    wrap.classList.add('hide');
    const md = $('miniDock'); if (md) md.classList.add('show');
  }

  $('dashBtn').onclick = ()=>{
    state.dashboardOpen = !state.dashboardOpen;
    save();
    const panel = $('dashPanel');
    if (panel) panel.classList.toggle('hide', !state.dashboardOpen);
    const btn = $('dashBtn');
    if (btn) btn.innerHTML = `${iconSvg('dash',14)} <span>ড্যাশবোর্ড ${state.dashboardOpen?'▾':'▸'}</span>`;
  };

  $('syncBtn').onclick = ()=>{ state.autoSync=!state.autoSync; save(); paintShell(); if (state.autoSync) syncPortalStep(true); const st=$('st'); if(st) st.textContent = state.autoSync?'অটো-সিংক চালু':'অটো-সিংক বন্ধ'; };
  $('themeSel').onchange = e=>{ state.theme=e.target.value; save(); paintShell(); };
  $('zoomIn').onclick = ()=>{ state.scale=Math.min(135, state.scale+10); save(); $('wrap').style.transform=`scale(${state.scale/100})`; };
  $('zoomOut').onclick = ()=>{ state.scale=Math.max(70, state.scale-10); save(); $('wrap').style.transform=`scale(${state.scale/100})`; };

  $('histBtn').onclick = showHistory;
  $('resetBtn').onclick = fullReset;

  $('closeBtn').onclick = ()=>{
    state.minimized = true; save();
    wrap.classList.add('hide');
    const md = $('miniDock'); if (md) md.classList.add('show');
    const st=$('st'); if(st) st.textContent = 'মিনিমাইজ — ব্যাকগ্রাউন্ডে চলছে';
  };

  $('closeAllBtn').onclick = ()=>{
    if (!confirm('উইজেট সম্পূর্ণ বন্ধ করবেন?\n\n• ব্যাকগ্রাউন্ড প্রসেস বন্ধ হবে\n• পুনরায় চালাতে bookmarklet ট্যাপ করুন')) return;
    fullClose();
  };

  $('miniDock').onclick = (e)=>{
    if (e.target.closest('#dockRun')) return;
    state.minimized=false; save();
    wrap.classList.remove('hide');
    const md = $('miniDock'); if (md) md.classList.remove('show');
  };

  /* ⭐ DOCK RUN — miniDock থেকে সরাসরি অটোফিল */
  const dockRun = $('dockRun');
  if (dockRun){
    dockRun.onclick = async (e)=>{
      e.stopPropagation();
      if (dockRun.classList.contains('busy')) return;
      dockRun.classList.add('busy');
      const st=$('st');
      try {
        await runCurrentAutofill();
      } finally {
        dockRun.classList.remove('busy');
      }
    };
  }

  $('diagBtn').onclick = showDiagnostic;
}

function fullClose(){
  try { if (timerInterval) clearInterval(timerInterval); } catch {}
  try { if (stepObserver) stepObserver.disconnect(); } catch {}
  timerInterval = null; stepObserver = null;
  try { host.remove(); } catch {}
}

function fullReset(){
  if (!confirm('সম্পূর্ণ রিসেট করবেন?\n\n• সব সদস্য ডেটা মুছে যাবে\n• সব সেটিংস মুছে যাবে\n• হিস্ট্রিও মুছে যাবে\n\nনিশ্চিত?')) return;
  try {
    localStorage.removeItem(STORAGE_KEY);
    OLD_KEYS.forEach(k => { try { localStorage.removeItem(k); } catch {} });
  } catch {}
  state = JSON.parse(JSON.stringify(DEFAULTS));
  try { state.step = detectPageStep() || 1; } catch {}
  lastStep = state.step;
  save(); paintShell();
  const st=$('st'); if(st) st.textContent = 'সম্পূর্ণ রিসেট সম্পন্ন';
}

function showDiagnostic(){
  const old = sr.querySelector('.diag'); if (old){ old.remove(); return; }
  const comp = getCompleteMemberIndices();
  const lines = [
    '=== AL MUHID v'+VERSION+' DIAGNOSTIC ===',
    'URL: '+location.href,
    'detectedStep: '+detectPageStep(),
    'completeMembers: '+JSON.stringify(comp),
    'portalBlocks: '+getPortalMemberBlocks().length,
    'hasStudent: '+hasAnyStudent(),
    'headEdu: '+state.step7.headEdu,
    'spouseEdu: '+state.step7.spouseEdu,
    'historyCount: '+(state.history||[]).length,
    'failedSteps: '+JSON.stringify(state.failedSteps),
    'dashboardOpen: '+state.dashboardOpen,
    'minimized: '+state.minimized,
    'expandedMember: '+state.expandedMember,
    '',
    '--- Members (1-7) ---',
    ...[1,2,3,4,5,6,7].map(i=>`#${i}: complete=${isMemberComplete(i)} age=${calcAge(state.members[i]?.dob)} idType=${state.members[i]?.idType} rel=${state.members[i]?.relation} gender=${state.members[i]?.gender} marital=${state.members[i]?.marital} student=${state.members[i]?.isStudent} rule=${state.members[i]?.ruleTag||'-'}`),
    '',
    '--- Logs (last 80) ---',
    ...logBuf.slice(-80)
  ].join('\n');
  const div = document.createElement('div'); div.className='diag';
  div.innerHTML = `<button id="diagCopy">COPY ALL</button><button id="diagClose" style="background:#dc2626;margin-left:6px">✕</button><div>${lines.replace(/[&<>]/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;'}[c]))}</div>`;
  $('wrap').appendChild(div);
  div.querySelector('#diagCopy').onclick = async ()=>{ try{ await navigator.clipboard.writeText(lines); const st=$('st'); if(st) st.textContent='Copied!'; }catch{ alert(lines.slice(0,2500)); } };
  div.querySelector('#diagClose').onclick = ()=>div.remove();
}

function renderStrip(){
  const s = $('strip'); if (!s) return;
  s.innerHTML = STEPS.map(x=>{
    const fail = state.failedSteps && state.failedSteps[x.id] ? 'fail' : '';
    return `<button class="sbtn ${x.noAutofill?'no-autofill':''} ${state.step===x.id?'active':''} ${fail}" data-step="${x.id}">${en2bn(x.id)}. ${x.name}</button>`;
  }).join('');
  s.querySelectorAll('.sbtn').forEach(b=>{
    b.onclick = ()=>{ state.step=Number(b.dataset.step); save(); goToPortalStep(state.step); paintShell(); };
  });
  const ci = $('countInfo');
  if (ci) ci.textContent = `সম্পূর্ণ: ${en2bn(getCompleteMemberIndices().length)}/${en2bn(7)}`;
}

function selectOptionsHtml(arr, sel){
  return arr.map(o=>`<option value="${o.replace(/"/g,'&quot;')}" ${norm(sel)===norm(o)?'selected':''}>${o}</option>`).join('');
}

function renderMemberCard(idx){
  const m = state.members[idx] || emptyMember(idx);
  const age = calcAge(m.dob);
  const complete = isMemberComplete(idx);
  const expanded = state.expandedMember === idx;
  const c = MEMBER_COLORS[idx] || {main:'#475569', tint:'#f8fafc'};
  const summary = `
    <div class="mcard-head" data-mexpand="${idx}">
      <div class="mnum" style="background:${c.main}">${en2bn(idx)}</div>
      <div class="minfo">
        <div class="mname">${m.nameBn || m.nameEn || '<span class="muted">নাম দিন</span>'}</div>
        <div class="msub">${m.relation || '—'} · ${m.gender || '—'}${age !== null ? ' · ' + en2bn(age) + ' বছর' : ''}${m.idNo ? ' · ' + m.idNo.slice(0,4) + '****' : ''}</div>
      </div>
      <div class="mstatus">${complete ? '✅' : '⚠'}</div>
      <div class="mchev">${expanded ? '▾' : '▸'}</div>
    </div>
  `;
  if (!expanded) return `<div class="mcard" data-mcard="${idx}">${summary}</div>`;
  const editor = `
    <div class="mcard-body">
      ${m.idWarning ? `<div class="idwarn">${iconSvg('warn',13)} ${m.idWarning}</div>` : ''}
      <div class="grid2">
        <div class="fbox"><label>সম্পর্ক</label><select data-mf="${idx}:relation">${selectOptionsHtml([''].concat(RELATION_OPTS), m.relation)}</select></div>
        <div class="fbox"><label>লিঙ্গ</label><select data-mf="${idx}:gender">${selectOptionsHtml(['','নারী','পুরুষ'], m.gender)}</select></div>
        <div class="fbox"><label>নাম (বাংলা)</label><input data-mf="${idx}:nameBn" value="${(m.nameBn||'').replace(/"/g,'&quot;')}"/></div>
        <div class="fbox"><label>নাম (ইংরেজি)</label><input data-mf="${idx}:nameEn" value="${(m.nameEn||'').replace(/"/g,'&quot;')}"/></div>
        <div class="fbox"><label>পরিচয়পত্রের ধরন</label><select data-mf="${idx}:idType"><option value="1" ${m.idType==='1'?'selected':''}>জাতীয় পরিচিতি (NID)</option><option value="2" ${m.idType==='2'?'selected':''}>জন্মনিবন্ধন</option></select></div>
        <div class="fbox ${m.idWarning?'warn':''}"><label>আইডি নম্বর</label><input data-mf="${idx}:idNo" inputmode="numeric" value="${(m.idNo||'').replace(/"/g,'&quot;')}"/></div>
        <div class="fbox"><label>জন্ম তারিখ (DD/MM/YYYY)</label><input data-mf="${idx}:dob" placeholder="DD/MM/YYYY" value="${(m.dob||'').replace(/"/g,'&quot;')}"/></div>
        <div class="fbox"><label>বৈবাহিক অবস্থা</label><select data-mf="${idx}:marital">${selectOptionsHtml([''].concat(MARITAL_OPTS), m.marital)}</select></div>
        <div class="fbox"><label>ধর্ম</label><select data-mf="${idx}:religion">${selectOptionsHtml([''].concat(RELIGION_OPTS), m.religion)}</select></div>
        <div class="fbox"><label>পিতার নাম (বাংলা)</label><input data-mf="${idx}:fatherBn" value="${(m.fatherBn||'').replace(/"/g,'&quot;')}"/></div>
        <div class="fbox"><label>পিতার নাম (ইংরেজি)</label><input data-mf="${idx}:fatherEn" value="${(m.fatherEn||'').replace(/"/g,'&quot;')}"/></div>
        <div class="fbox"><label>মাতার নাম (বাংলা)</label><input data-mf="${idx}:motherBn" value="${(m.motherBn||'').replace(/"/g,'&quot;')}"/></div>
        <div class="fbox"><label>মাতার নাম (ইংরেজি)</label><input data-mf="${idx}:motherEn" value="${(m.motherEn||'').replace(/"/g,'&quot;')}"/></div>
      </div>
      <div class="rulebox">
        <h4>৬টি শর্ত/ম্যানুয়াল ঘর — ${m.ruleTag || 'রুল অপেক্ষমাণ'}</h4>
        <div class="grid2">
          <div class="fbox"><label>পড়তে/লিখতে পারেন</label><select data-mf="${idx}:literacy">${selectOptionsHtml([''].concat(LIT_OPTS), m.literacy)}</select></div>
          <div class="fbox"><label>শিক্ষাগত যোগ্যতা</label><select data-mf="${idx}:education">${selectOptionsHtml([''].concat(EDU_OPTS), m.education)}</select></div>
          <div class="fbox"><label>বর্তমানে শিক্ষার্থী?</label><select data-mf="${idx}:isStudent">${selectOptionsHtml(['','হ্যাঁ','না'], m.isStudent)}</select></div>
          <div class="fbox"><label>জীবিকা/পেশা</label><select data-mf="${idx}:job">${selectOptionsHtml([''].concat(JOB_OPTS), m.job)}</select></div>
          <div class="fbox"><label>স্বাস্থ্য অবস্থা</label><select data-mf="${idx}:health">${selectOptionsHtml([''].concat(HEALTH_OPTS), m.health)}</select></div>
          <div class="fbox"><label>বাৎসরিক আয় (টাকায়)</label><select data-mf="${idx}:income">${selectOptionsHtml([''].concat(INCOME_OPTS), m.income)}</select></div>
        </div>
      </div>
      <div class="row between">
        <button class="chip" data-mauto="${idx}">${iconSvg('check',12)} Auto Fill (ধাপ ৮)</button>
        <button class="chip" data-mreset="${idx}">${iconSvg('reset',12)} Reset</button>
      </div>
    </div>
  `;
  return `<div class="mcard expanded" data-mcard="${idx}" style="border-color:${c.main}">${summary}${editor}</div>`;
}

function renderBody(){
  const body = $('body'); if (!body) return;
  const s = STEPS[state.step-1];
  const sn = $('stepName'); if (sn) sn.textContent = s.name;
  const stn = $('stepNum'); if (stn) stn.textContent = en2bn(state.step);
  const ds = $('dockStep'); if (ds) ds.textContent = en2bn(state.step);
  body.classList.toggle('hide', state.minimized);
  if (state.minimized) return;

  let html = '';
  html += `<div class="card">`;
  if (s.noAutofill){
    html += `<div class="warn-banner">${iconSvg('lock',14)} "${s.name}" ধাপে অটোফিল নিষিদ্ধ।</div>`;
    html += `<button class="bigbtn state-error" id="bigBtn">${iconSvg('lock',16)} এই ধাপে অটোফিল হবে না</button>`;
  } else {
    html += `<button class="bigbtn sync-btn" id="autoSyncAllBtn">${iconSvg('rocket',16)} অটো-সিংক (সব ধাপ ১→৯)</button>`;
    html += `<button class="bigbtn" id="bigBtn">${iconSvg('bolt',16)} এই ধাপ (${s.name}) ফিল করুন</button>`;
  }
  html += `</div>`;

  const dashCls = state.dashboardOpen ? '' : 'hide';
  html += `<div class="dash-panel ${dashCls}" id="dashPanel">`;

  html += `<div class="dash-section">`;
  html += `<div class="dash-title">${iconSvg('phone',14)} যোগাযোগ তথ্য</div>`;
  html += `<div class="grid2">`;
  html += `<div class="fbox"><label>ওয়ার্ড নং</label><select id="wardSel">${selectOptionsHtml(WARD_OPTS, state.area.ward)}</select></div>`;
  html += `<div class="fbox"><label>বাড়ি নং / ঠিকানা</label><input id="houseInp" value="${(state.area.house||'').replace(/"/g,'&quot;')}" placeholder="যেমন: বাড়ি নং ১২"/></div>`;
  html += `</div>`;
  html += `<div class="meta">পোস্ট কোড: <b>2270</b> (ফিক্সড) · ধাপ ৪-এ অটোফিল হবে</div>`;
  html += `</div>`;

  html += `<div class="dash-section">`;
  html += `<div class="dash-title">${iconSvg('mobile',14)} খানাপ্রধানের মোবাইল নম্বর</div>`;
  html += `<input id="wMobile" class="mobile-input" inputmode="tel" placeholder="01XXXXXXXXX" value="${(state.area.mobile||'').replace(/"/g,'&quot;')}"/>`;
  html += `</div>`;

  html += `<div class="dash-section">`;
  html += `<div class="dash-title">${iconSvg('cap',14)} খানা প্রধান ও স্বামীর সর্বোচ্চ শিক্ষা</div>`;
  html += `<div class="grid2">`;
  html += `<div class="fbox"><label>খানা প্রধান শিক্ষা</label><select id="headEduSel">${selectOptionsHtml(STEP7_EDU_OPTS, state.step7.headEdu)}</select></div>`;
  html += `<div class="fbox"><label>স্বামী শিক্ষা</label><select id="spouseEduSel">${selectOptionsHtml(STEP7_EDU_OPTS, state.step7.spouseEdu)}</select></div>`;
  html += `</div>`;
  html += `<div class="meta">ধাপ ৭-এ এই নির্বাচন অনুযায়ী অটোফিল হবে</div>`;
  html += `</div>`;

  html += `<div class="dash-section member-dashboard">`;
  html += `<div class="between row">`;
  html += `<span class="lbl">${iconSvg('users',14)} সদস্য ড্যাশবোর্ড (${en2bn(getCompleteMemberIndices().length)}/${en2bn(7)} সম্পূর্ণ)</span>`;
  html += `<div class="row">`;
  html += `<button class="chip" id="parseOcrBtn">OCR Apply</button>`;
  html += `<button class="chip" id="promptBtn">Prompt কপি</button>`;
  html += `<button class="chip danger" id="clearOcrBtn">${iconSvg('trash',12)} Clear</button>`;
  html += `<button class="chip danger" id="closeAllBtn2">${iconSvg('stop',12)} বন্ধ</button>`;
  html += `</div>`;
  html += `</div>`;
  html += `<textarea id="ocrBox" placeholder="[MEMBER-1]...[/MEMBER-1] অথবা JSON পেস্ট করুন (সর্বোচ্চ ৭ জন)">${state.ocrRaw||''}</textarea>`;
  for (let i = 1; i <= 7; i++) html += renderMemberCard(i);
  html += `</div>`;

  html += `</div>`;
  body.innerHTML = html;
  bindBodyEvents();
}

function bindBodyEvents(){
  const body = $('body'); if (!body) return;

  const bigBtn = $('bigBtn'); if (bigBtn) bigBtn.onclick = runCurrentAutofill;
  const autoSyncAllBtn = $('autoSyncAllBtn'); if (autoSyncAllBtn) autoSyncAllBtn.onclick = autoSyncAll;

  const wardSel = $('wardSel');
  if (wardSel) wardSel.onchange = ()=>{ state.area.ward = wardSel.value; save(); const st=$('st'); if(st) st.textContent = 'ওয়ার্ড: ' + wardSel.value; };
  const houseInp = $('houseInp');
  if (houseInp) houseInp.oninput = ()=>{ state.area.house = houseInp.value.trim(); save(); };

  const wm = $('wMobile');
  if (wm){
    wm.oninput = ()=>{ state.area.mobile = wm.value.trim(); save(); };
    wm.onchange = ()=>{ state.area.mobile = wm.value.replace(/[^\d+]/g,''); save(); };
  }

  const headEduSel = $('headEduSel');
  if (headEduSel) headEduSel.onchange = ()=>{ state.step7.headEdu = headEduSel.value; save(); const st=$('st'); if(st) st.textContent = 'খানা প্রধান শিক্ষা: ' + headEduSel.value; };
  const spouseEduSel = $('spouseEduSel');
  if (spouseEduSel) spouseEduSel.onchange = ()=>{ state.step7.spouseEdu = spouseEduSel.value; save(); const st=$('st'); if(st) st.textContent = 'স্বামী শিক্ষা: ' + spouseEduSel.value; };

  const ocrBox = $('ocrBox');
  if (ocrBox) ocrBox.oninput = ()=>{ state.ocrRaw = ocrBox.value; save(); };
  const parseBtn = $('parseOcrBtn');
  if (parseBtn) parseBtn.onclick = ()=>{
    const list = parseOcrText(ocrBox.value);
    if (!list.length){ const st=$('st'); if(st) st.textContent='কোনো সদস্য পাওয়া যায়নি'; return; }
    list.forEach((o,i)=>{
      const k = Math.max(1, Math.min(7, o.memberIndex || i+1));
      const merged = Object.assign({}, state.members[k]);
      for (const [key, val] of Object.entries(o)){
        if (val !== '' && val !== undefined && val !== null) merged[key] = val;
      }
      state.members[k] = merged;
      applyMemberRules(k);
      state.applied[k] = isMemberComplete(k);
    });
    applyChildParentFallback(); syncStep7Edu();
    save(); renderStrip(); renderBody();
    const st=$('st'); if(st) st.textContent = `${en2bn(list.length)} জন সদস্য লোড ও রুল প্রয়োগ`;
  };
  const promptBtn = $('promptBtn');
  if (promptBtn) promptBtn.onclick = ()=>{ copyText(makeOcrPrompt()); const st=$('st'); if(st) st.textContent='Prompt কপি হয়েছে'; };

  const clearOcrBtn = $('clearOcrBtn');
  if (clearOcrBtn) clearOcrBtn.onclick = ()=>{ state.ocrRaw=''; const box=$('ocrBox'); if(box) box.value=''; save(); const st=$('st'); if(st) st.textContent='OCR ইনপুট ক্লিয়ার হয়েছে'; };

  const closeAllBtn2 = $('closeAllBtn2');
  if (closeAllBtn2) closeAllBtn2.onclick = ()=>{ if (!confirm('উইজেট সম্পূর্ণ বন্ধ করবেন?')) return; fullClose(); };

  body.querySelectorAll('[data-mexpand]').forEach(el=>{
    el.onclick = ()=>{ const idx = +el.dataset.mexpand; state.expandedMember = (state.expandedMember === idx) ? null : idx; save(); renderBody(); };
  });

  body.querySelectorAll('[data-mf]').forEach(el=>{
    const parts = el.dataset.mf.split(':');
    const idx = +parts[0]; const key = parts[1];
    if (el.tagName === 'SELECT'){
      el.onchange = ()=>{
        let v = el.value.trim();
        state.members[idx][key] = v;
        if (key === 'isStudent' && v === 'হ্যাঁ') state.members[idx].job = 'ছাত্র/ছাত্রী';
        applyMemberRules(idx); applyChildParentFallback();
        if (key === 'education' || key === 'relation') syncStep7Edu();
        save(); renderStrip(); renderBody();
      };
    } else {
      el.oninput = ()=>{
        state.members[idx][key] = el.value;
        if (key === 'idNo' || key === 'dob') applyMemberRules(idx);
        save();
      };
      el.onchange = ()=>{
        state.members[idx][key] = el.value.trim();
        applyMemberRules(idx); applyChildParentFallback();
        if (key === 'education') syncStep7Edu();
        save(); renderStrip(); renderBody();
      };
    }
  });

  body.querySelectorAll('[data-mauto]').forEach(el=>{
    el.onclick = async ()=>{
      const idx = +el.dataset.mauto;
      const st=$('st'); if(st) st.textContent = 'সদস্য ' + en2bn(idx) + ' ফিল হচ্ছে...';
      await fillStep8(idx);
      save(); renderStrip(); renderBody();
      const st2=$('st'); if(st2) st2.textContent = 'সদস্য ' + en2bn(idx) + ' ফিল হয়েছে';
    };
  });

  body.querySelectorAll('[data-mreset]').forEach(el=>{
    el.onclick = ()=>{
      const idx = +el.dataset.mreset;
      if (!confirm('সদস্য ' + en2bn(idx) + ' এর সব ডেটা মুছবেন?')) return;
      state.members[idx] = emptyMember(idx);
      state.applied[idx] = false;
      applyMemberRules(idx); save(); renderStrip(); renderBody();
    };
  });
}

/* ================= STARTUP ================= */
document.body.appendChild(host);
paintShell();

try { state.step = detectPageStep() || 1; lastStep = state.step; save(); } catch {}
renderStrip(); renderBody();

/* Timer */
timerInterval = setInterval(()=>{
  state.elapsed = (state.elapsed||0) + 1;
  const t = state.elapsed;
  const mm = String(Math.floor(t/60)).padStart(2,'0');
  const ss = String(t%60).padStart(2,'0');
  const tm = $('tm'); if (tm) tm.textContent = en2bn(mm + ':' + ss);
}, 1000);

/* Step observer */
try {
  stepObserver = new MutationObserver(()=>{ syncPortalStep(false); });
  stepObserver.observe(document.body, {childList:true, subtree:true, attributes:true, attributeFilter:['class']});
} catch {}

dlog('AL MUHID v'+VERSION+' ready');
})();
