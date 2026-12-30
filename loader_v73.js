// AL_MUHID_PRO_MARKER
(() => {
'use strict';
const HOST_ID = 'al-muhid-pro-host';
if (document.getElementById(HOST_ID)) return;

const VERSION = 'v7.8';
const STORAGE_KEY = 'al_muhid_pro_v73';
const OLD_KEY = 'al_muhid_pro_v74';

const sleep = ms => new Promise(r => setTimeout(r, ms));
const bn2en = s => String(s || '').replace(/[০-৯]/g, d => '০১২৩৪৫৬৭৮৯'.indexOf(d));
const en2bn = n => String(n).replace(/\d/g, d => '০১২৩৪৫৬৭৮৯'[d]);
const norm = s => String(s || '').normalize('NFC')
  .replace(/[\u200b\u200c\u200d]/g, '')
  .replace(/[০-৯]/g, d => '0123456789'['০১২৩৪৫৬৭৮৯'.indexOf(d)])
  .replace(/[\s\-–—_:：|।,\(\)\/\.\*]+/g, '').toLowerCase();
const spaceNorm = s => String(s || '').replace(/\s+/g, ' ').trim();
const escapeHtml = s => String(s || '').replace(/[&<>"']/g, c => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));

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

const MEMBER_COLORS = {
  1:{main:'#2563eb',tint:'#eff6ff'}, 2:{main:'#059669',tint:'#ecfdf5'},
  3:{main:'#7c3aed',tint:'#f5f3ff'}, 4:{main:'#d97706',tint:'#fffbeb'},
  5:{main:'#db2777',tint:'#fdf2f8'}
};

const EDU_OPTS = [
  'নিরক্ষর/কোনো শিক্ষা প্রতিষ্ঠানে যায়নি','প্লে / নার্সারি / কেজি / প্রাক-প্রাথমিক',
  '১ম শ্রেণির শিক্ষার্থী','১ম–৪র্থ শ্রেণি পাশ','৫ম/পিইসি/ইবতেদায়ী','৬ষ্ঠ–৭ম',
  'অষ্টম শ্রেণি / জেএসসি / জেডিসি','৯ম','এসএসসি / দাখিল / ও-লেভেল',
  'এইচএসসি / আলিম / এ-লেভেল','স্নাতক (সম্মান)','স্নাতকোত্তর / কামিল',
  'পিএইচডি','এমবিবিএস/বিডিএস','নার্সিং/মিডওয়াইফারি','ইঞ্জিনিয়ারিং (বিএসসি+)'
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

const GEMINI_PROMPT = 'তুমি বাংলাদেশের NID ও জন্মনিবন্ধন সনদের OCR ডেটা এক্সট্রাক্টর।\nছবিতে সকল সদস্যের জন্য হুবহু নিচের ফরম্যাটে আউটপুট দাও:\n[MEMBER-1]\nসম্পর্ক: নিজ/স্বামী/স্ত্রী/পুত্র/কন্যা/পিতা/মাতা/...\nনাম (বাংলা): ...\nনাম (ইংরেজি): ...\nপিতা (বাংলা): ...\nপিতা (ইংরেজি): ...\nমাতা (বাংলা): ...\nমাতা (ইংরেজি): ...\nলিঙ্গ: নারী/পুরুষ\nবৈবাহিক অবস্থা: বিবাহিত/অবিবাহিত/...\nধর্ম: ইসলাম/হিন্দু/...\nজন্ম তারিখ: DD/MM/YYYY\nনম্বরের ধরন: NID / জন্ম নিবন্ধন\nনম্বর: ...\n[/MEMBER-1]\nনিয়ম: বাংলা-ইংরেজি নাম মেশাবে না, জন্ম তারিখ DD/MM/YYYY, নম্বর স্পেস ছাড়া ১০–১৭ ডিজিট, না থাকলে ফাঁকা রাখবে।\nআইডিতে না থাকলে ট্রান্সলেট করে লিখবে,নাম এনালাইসিস করে লিঙ্গ নির্ধারণ হবে, সদস্য গুলোর মদ্যে বয়সে বড় নারী সদস্য MEMBER 1 হিসেবে সিলেক্ট হবে এবং তার বৈবাহিক অবস্থা বিবাহিত হবে,নারী ধর্ম ইসলাম হবে,Member 1 এর থেকে বয়সে বড় সদস্য কে স্বামী হিসেবে Member 2 তে সিলেক্ট হবে এবং বিবাহিত হবে , বাকি সদস্যদের তাদের সন্তান হিসেবে অবিবাহিত সিলেক্ট করা হবে, যদি জন্মনিবন্ধন এ সন্তানের পিতামাতার নাম উল্লেখ্য না থাকে তবে MEMBER 1&2 কে মাতাপিতা ধার্য করে নাম কপি করবে,,অনেক ছবি অস্পষ্ট থাকতে পারে উন্নত স্ক্যান প্রযুক্তি ব্যবহার করে সকল সদস্যদের তথ্য দেয়ার চেস্টা করবে।';

function emptyMember(idx){
  const m = {relation:'',nameBn:'',nameEn:'',idType:'1',idNo:'',dob:'',gender:'',
    marital:'',religion:'',fatherBn:'',fatherEn:'',motherBn:'',motherEn:'',
    literacy:'',education:'',isStudent:'',job:'',health:'',income:'',ruleTag:'',idWarning:''};
  if (idx === 1){ m.relation='নিজ'; m.gender='নারী'; m.marital='বিবাহিত'; m.religion='ইসলাম'; }
  return m;
}

const DEFAULTS = {
  step:1, activeMember:1, expandedMember:null, theme:'sage', scale:100, minimized:false, autoSync:true,
  elapsed:0, pos:{x:null,y:null}, view:'dashboard', showSteps:false, showAddrSet:true,
  geminiApiKey:'', scanImageBase64:'', scanResult:'', scanStatus:'', scanning:false,
  area:{div:'ময়মনসিংহ',dist:'ময়মনসিংহ',areaType:'উপজেলা',upazila:'গৌরীপুর',subLoc:'গৌরীপুর',
    pourashava:'GAURIPUR PAURASHAVA',ward:'ওয়ার্ড নং ০২',post:'2270',village:'',
    bank:'সোনালী ব্যাংক',branch:'গৌরীপুর শাখা',mobile:'',sameAddress:true},
  step5:{social:'না',mfs:'বিকাশ',abroadMale:'০',abroadFemale:'০',abroadThird:'০'},
  step7:{ethnicity:'না',residence:'জেলা পৌরসভা',landOwnership:'নিজস্ব',spouseEdu:'স্বামী নেই',
    separateKitchen:'না',separateRoom:'না',roof:'টিন/কাঠ',wall:'টিন/কাঠের',water:'টিউবওয়েল',
    fuel:'খড়/পাতা',lpg:'০ কেজি',toilet:'স্যানিটারি',electricity:'জাতীয় গ্রিড',
    landSize:'০.৫০',foreignRemittance:'না',workType:'অকৃষি খাতে শ্রম',diesel:'০ কেজি',
    roomCount:'১',assets:['মোবাইল ফোন','খাট','বৈদ্যুতিক পাখা','টিউবওয়েল']},
  step9:{food:1200,medical:200,education:0,housing:300,clothing:500,income:0,savings:200,debt:100,other:0},
  members:{1:emptyMember(1),2:emptyMember(2),3:emptyMember(3),4:emptyMember(4),5:emptyMember(5)},
  applied:{1:false,2:false,3:false,4:false,5:false},
  failedSteps:{}, ocrRaw:''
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
let state = mergeDeep(DEFAULTS, (() => {
  try { return JSON.parse(localStorage.getItem(STORAGE_KEY) || localStorage.getItem(OLD_KEY) || 'null'); } catch { return null; }
})());
if (!state.members) state.members = DEFAULTS.members;
const save = () => { try { localStorage.setItem(STORAGE_KEY, JSON.stringify(state)); } catch {} };
const copyText = t => {
  try { navigator.clipboard?.writeText(t); return; } catch {}
  try { const ta = document.createElement('textarea'); ta.value = t; document.body.appendChild(ta); ta.select(); document.execCommand('copy'); ta.remove(); } catch {}
};

const logBuf = [];
const dlog = (...a) => {
  const m = a.map(x => typeof x === 'object' ? JSON.stringify(x) : String(x)).join(' ');
  logBuf.push(new Date().toISOString().slice(11, 19) + ' ' + m);
  if (logBuf.length > 300) logBuf.shift();
  try { console.log('[AL-MUHID]', ...a); } catch {}
};

function normalizeDob(raw){
  const s = bn2en(raw || '').trim().replace(/[-.]/g, '/');
  if (/^\d{4}\/\d{1,2}\/\d{1,2}$/.test(s)) { const p = s.split('/'); return p[2].padStart(2,'0')+'/'+p[1].padStart(2,'0')+'/'+p[0]; }
  const m = s.match(/^(\d{1,2})\/(\d{1,2})\/(\d{4})$/);
  if (m) return m[1].padStart(2,'0')+'/'+m[2].padStart(2,'0')+'/'+m[3];
  return s;
}
function calcAge(dob){
  const m = bn2en(dob || '').match(/(\d{1,2})[\/\-.](\d{1,2})[\/\-.](\d{4})/);
  if (!m) return null;
  const d=+m[1], mo=+m[2], y=+m[3], now=new Date();
  let age = now.getFullYear() - y;
  if (now.getMonth()+1 < mo || (now.getMonth()+1 === mo && now.getDate() < d)) age--;
  return age;
}

function analyzeMemberId(m){
  if (!m) return;
  const digits = bn2en(m.idNo || '').replace(/\D/g, '');
  m.idNo = digits;
  if (digits.length===10 || digits.length===13){ m.idType='1'; m.idWarning=''; }
  else if (digits.length===17){
    if (!m.idType) m.idType='2';
    const yr = +digits.slice(0,4);
    m.idWarning = (m.idType==='2' && !m.dob && yr>=1950 && yr<=new Date().getFullYear()) ? ('জন্মসাল অনুমান: ' + en2bn(yr) + ' (DOB দিন)') : '';
  } else if (digits.length>0) m.idWarning = 'আইডি দৈর্ঘ্য সন্দেহজনক (১০/১৩/১৭ প্রত্যাশিত)';
  else m.idWarning = '';
}

function applyMemberRules(idx){
  const m = state.members[idx]; if (!m) return;
  if (idx === 1){
    if (!m.relation) m.relation='নিজ';
    if (!m.gender) m.gender='নারী';
    if (!m.marital) m.marital='বিবাহিত';
    if (!m.religion) m.religion='ইসলাম';
  }
  if (idx > 1 && /স্বামী|স্ত্রী/.test(m.relation||'')) m.marital='বিবাহিত';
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
      m.isStudent='না'; m.health='কর্মক্ষম';
      if (!m.literacy) m.literacy='পড়তে ও লিখতে পারেন';
      if (!m.education) m.education='এসএসসি / দাখিল / ও-লেভেল';
      if (!m.job) m.job = (m.gender==='নারী') ? 'গৃহিণী' : 'ব্যবসা';
      if (!m.income) m.income='36000';
      m.ruleTag='বয়স >৩০ (২নং শর্ত)';
    } else {
      if (age>=3 && age<=34){ if (!m.isStudent) m.isStudent='না'; } else m.isStudent='না';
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
  const m = state.members[idx]; if (!m) return false;
  if (['relation','nameBn','idNo','dob','gender'].some(k => !String(m[k]||'').trim())) return false;
  if (['literacy','education','isStudent','job','health','income'].some(k => !String(m[k]||'').trim())) return false;
  return true;
}
function getCompleteMemberIndices(){
  const arr=[]; for (let i=1;i<=5;i++) if (isMemberComplete(i)) arr.push(i); return arr;
}

function applyChildParentFallback(){
  const m1 = state.members[1] || {};
  let spouseKey=0;
  for (let i=2;i<=5;i++){ if (/স্বামী|স্ত্রী/.test(state.members[i]?.relation||'')){ spouseKey=i; break; } }
  const sp = spouseKey ? state.members[spouseKey] : null;
  const m1Male = /পুরুষ/.test(m1.gender||''), spMale = sp && /পুরুষ/.test(sp.gender||'');
  for (let i=2;i<=5;i++){
    const m = state.members[i]; if (!m || (!m.nameBn && !m.nameEn)) continue;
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

function mapEduForStep7(edu){
  if (!edu) return 'নিরক্ষর';
  const n = norm(edu);
  if (/নিরক্ষর/.test(n)) return 'নিরক্ষর';
  if (/প্রাথমিক|১ম|প্লে|নার্সারি|কেজি/.test(n)) return 'প্রাথমিক';
  if (/মাধ্যমিক|এসএসসি|দাখিল|৬ষ্ঠ|৭ম|৮ম|৯ম/.test(n)) return 'মাধ্যমিক';
  if (/উচ্চমাধ্যমিক|এইচএসসি|আলিম/.test(n)) return 'উচ্চ মাধ্যমিক';
  if (/স্নাতক|ডিগ্রি/.test(n)) return 'স্নাতক';
  return edu;
}

function parseOcrText(raw){
  const txt = String(raw || '').trim(); if (!txt) return [];
  if (txt.startsWith('{') || txt.startsWith('[')){
    try {
      const j = JSON.parse(txt), arr = Array.isArray(j) ? j : [j];
      return arr.map((o,i) => ({
        memberIndex: Number(o.memberIndex||o.index||i+1),
        relation:o.relation||'', nameBn:o.nameBn||o.bn||o.name||'', nameEn:o.nameEn||o.en||'',
        idType:(o.idType==='2'||/জন্ম/.test(o.idType||''))?'2':'1',
        idNo:bn2en(o.nid||o.idNo||o.id||'').replace(/\D/g,''),
        dob:normalizeDob(o.dob||''), gender:o.gender||'', marital:o.marital||o.mar||'',
        religion:o.religion||'', fatherBn:o.fatherBn||o.faBn||'', fatherEn:o.fatherEn||o.faEn||'',
        motherBn:o.motherBn||o.moBn||'', motherEn:o.motherEn||o.moEn||''
      }));
    } catch {}
  }
  const blocks = [...txt.matchAll(/\[MEMBER[-_ ]?(\d+)\]([\s\S]*?)\[\/MEMBER[-_ ]?\1\]/gi)];
  if (blocks.length){
    return blocks.map(m => {
      const b=m[2], idx=+m[1], pick=re=>{const mm=b.match(re);return mm?mm[1].trim():'';};
      const idTypeRaw = pick(/(?:নম্বরের\s*ধরন|ধরন)\s*[:：|]\s*(.+)/i);
      return {
        memberIndex:idx, relation:pick(/(?:সম্পর্ক)\s*[:：|]\s*(.+)/i),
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
  try {
    const jm = txt.match(/\{[\s\S]*\}/);
    if (jm){ const j=JSON.parse(jm[0]), arr=Array.isArray(j)?j:[j]; return arr; }
  } catch {}
  return [];
}

function compressImage(file){
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = e => {
      const img = new Image();
      img.onload = () => {
        const MAX=1600; let w=img.width, h=img.height;
        if (w>MAX){ h=h*MAX/w; w=MAX; } if (h>MAX){ w=w*MAX/h; h=MAX; }
        const cv=document.createElement('canvas'); cv.width=w; cv.height=h;
        cv.getContext('2d').drawImage(img,0,0,w,h);
        const dataUrl=cv.toDataURL('image/jpeg',0.85);
        resolve({base64:dataUrl.split(',')[1], previewUrl:dataUrl});
      };
      img.onerror = () => reject(new Error('ছবি পড়া যায়নি'));
      img.src = e.target.result;
    };
    reader.onerror = () => reject(new Error('ফাইল পড়া যায়নি'));
    reader.readAsDataURL(file);
  });
}

let _modelsCache = null;
let _workingModel = null;
function _isVisionCapableModel(name){
  const n = String(name||'').toLowerCase();
  if (!n.startsWith('gemini-')) return false;
  if (n.includes('tts') || n.includes('audio') || n.includes('embedding') || n.includes('aqa')) return false;
  if (n.includes('gemma')) return false;
  if (n.includes('learnlm')) return false;
  if (n.endsWith('-image') || n.includes('-image-')) return false;
  return true;
}
async function discoverModels(apiKey){
  if (_modelsCache && _modelsCache.length) return _modelsCache;
  try{
    const res = await fetch('https://generativelanguage.googleapis.com/v1beta/models', {
      headers: { 'x-goog-api-key': apiKey }
    });
    if (!res.ok) throw new Error('ListModels HTTP ' + res.status);
    const data = await res.json();
    const usable = (data.models || [])
      .filter(m => (m.supportedGenerationMethods || []).includes('generateContent'))
      .map(m => m.name.replace(/^models\//, ''))
      .filter(_isVisionCapableModel);
    const score = (m) => {
      const s = m.toLowerCase();
      if (s === 'gemini-2.5-flash') return 1;
      if (s === 'gemini-3-flash-preview') return 2;
      if (s === 'gemini-2.0-flash') return 3;
      if (s === 'gemini-flash-latest') return 4;
      if (s === 'gemini-2.0-flash-exp') return 5;
      if (s === 'gemini-2.5-pro') return 6;
      if (s === 'gemini-pro-latest') return 7;
      if (s === 'gemini-1.5-flash-latest' || s === 'gemini-1.5-flash') return 8;
      if (s === 'gemini-1.5-pro-latest' || s === 'gemini-1.5-pro') return 9;
      if (s.includes('flash') && !s.includes('thinking')) return 10;
      if (s.includes('pro')) return 11;
      return 99;
    };
    usable.sort((a,b)=>score(a)-score(b));
    if (usable.length > 0) _modelsCache = usable;
    dlog('Discovered models (filtered):', usable.slice(0,10).join(', '));
    return usable;
  }catch(e){
    dlog('discoverModels err:', e.message);
    return [];
  }
}

async function callGeminiVision(base64){
  const rawKey = String(state.geminiApiKey || '').replace(/[\u200b\u200c\u200d\s]/g, '').trim();
  if (!rawKey) throw new Error('আগে API key সেভ করুন');
  if (rawKey.length < 30) throw new Error('API key অসম্পূর্ণ — পুরো কী পেস্ট করুন');

  const discovered = await discoverModels(rawKey);
  const fallback = [
    'gemini-2.5-flash',
    'gemini-3-flash-preview',
    'gemini-2.0-flash',
    'gemini-flash-latest',
    'gemini-2.0-flash-exp',
    'gemini-2.5-pro',
    'gemini-pro-latest',
    'gemini-1.5-flash-latest'
  ];
  const tried = new Set();
  const candidates = [];
  if (_workingModel && !tried.has(_workingModel)) { candidates.push(_workingModel); tried.add(_workingModel); }
  for (const m of discovered.concat(fallback)){
    if (!tried.has(m)) { tried.add(m); candidates.push(m); }
  }
  if (!candidates.length) throw new Error('কোনো generateContent মডেল পাওয়া যায়নি');

  let lastErr = null;
  for (const model of candidates){
    try{
      dlog('Gemini try:', model);
      const res = await fetch('https://generativelanguage.googleapis.com/v1beta/models/'+model+':generateContent', {
        method:'POST',
        headers:{ 'Content-Type':'application/json', 'x-goog-api-key': rawKey },
        body: JSON.stringify({
          contents:[{ parts:[{text:GEMINI_PROMPT},{inline_data:{mime_type:'image/jpeg',data:base64}}] }],
          generationConfig:{temperature:0.2,maxOutputTokens:8192}
        })
      });
      if (!res.ok){
        const eb = await res.text().catch(()=> '');
        let msg = eb.slice(0,250);
        try { const j = JSON.parse(eb); if (j.error && j.error.message) msg = j.error.message; } catch {}
        const status = res.status;
        if (status === 401 || status === 403 || /API key not valid/i.test(msg)) {
          throw new Error('HTTP ' + status + ': ' + msg);
        }
        if (status === 404 || status === 400 || /not found|not supported|not enabled|modality|invalid argument/i.test(msg)) {
          dlog('Model skipped (' + model + '):', msg);
          lastErr = new Error('HTTP ' + status + ': ' + msg);
          continue;
        }
        throw new Error('HTTP ' + status + ': ' + msg);
      }
      const data = await res.json();
      const text = data && data.candidates && data.candidates[0] && data.candidates[0].content && data.candidates[0].content.parts && data.candidates[0].content.parts[0] && data.candidates[0].content.parts[0].text;
      if (!text) throw new Error('AI থেকে খালি রেসপন্স');
      _workingModel = model;
      dlog('Gemini OK with:', model);
      return text;
    }catch(e){
      lastErr = e;
      dlog('Gemini fail:', model, e.message);
      if (/API key not valid/i.test(e.message) || /^HTTP 401/.test(e.message) || /^HTTP 403/.test(e.message)) throw e;
    }
  }
  throw lastErr || new Error('সব মডেল ব্যর্থ');
}

function postProcessScannedMembers(){
  const items=[];
  for (let i=1;i<=5;i++){
    const m=state.members[i];
    if (m && (m.nameBn||m.nameEn) && m.dob) items.push({age:calcAge(m.dob)||0,gender:m.gender||'',member:Object.assign({},m)});
  }
  if (items.length<2) return;
  const females=items.filter(x=>/নারী/.test(x.gender)), males=items.filter(x=>/পুরুষ/.test(x.gender));
  if (!females.length || !males.length) return;
  females.sort((a,b)=>b.age-a.age);
  const m1=females[0];
  const olderMales=males.filter(x=>x.age>m1.age).sort((a,b)=>b.age-a.age);
  if (!olderMales.length) return;
  const m2=olderMales[0];
  const newM={};
  newM[1]=Object.assign({},m1.member,{relation:'নিজ',gender:'নারী',marital:'বিবাহিত',religion:'ইসলাম'});
  newM[2]=Object.assign({},m2.member,{relation:'স্বামী',marital:'বিবাহিত'});
  const rem=items.filter(x=>x!==m1&&x!==m2).sort((a,b)=>a.age-b.age);
  let ci=3;
  for (const it of rem){ if (ci>5) break; newM[ci]=Object.assign({},it.member,{relation:it.gender==='পুরুষ'?'পুত্র':'কন্যা',marital:'অবিবাহিত'}); ci++; }
  for (let i=1;i<=5;i++) if (!newM[i]) newM[i]=emptyMember(i);
  state.members=newM;
}

function detectPageStep(){
  const active=document.querySelector('.family-card-form-step--active');
  if (active){ const all=[...document.querySelectorAll('.family-card-form-step')]; const idx=all.indexOf(active)+1; if (idx>=1&&idx<=11) return idx; }
  const cards=[...document.querySelectorAll('.family-card-form-card')].filter(e=>e.getClientRects().length>0);
  if (cards.length){
    const tab=cards[cards.length-1].getAttribute('data-family-card-tab');
    const map={'0':1,'1':2,'9':3,'2':4,'3':5,'4':6,'5':7,'6':8,'10':9,'7':10,'11':11};
    if (map[tab]) return map[tab];
  }
  return state.step||1;
}
function goToPortalStep(n){ const all=[...document.querySelectorAll('.family-card-form-step')]; if (all[n-1]){ all[n-1].click(); return true; } return false; }
function getActiveFormRoot(){
  const s=STEPS[(state.step||detectPageStep())-1]||STEPS[0];
  const cards=[...document.querySelectorAll('.family-card-form-card')].filter(e=>e.getClientRects().length>0);
  const card=cards[cards.length-1]||document.querySelector('.family-card-form-card');
  if (card){
    const panel=card.querySelector('.v-expansion-panel[data-family-card-tab="'+s.tab+'"]');
    if (panel) return panel;
    const vp=[...card.querySelectorAll('.v-expansion-panel')].filter(p=>p.getClientRects().length>0);
    if (vp.length) return vp[vp.length-1];
    return card;
  }
  const panels=[...document.querySelectorAll('.v-expansion-panel[data-family-card-tab]')].filter(p=>p.getClientRects().length>0);
  if (panels.length) return panels[panels.length-1];
  return document.querySelector('form')||document.body;
}
function setNativeValue(el,value){
  if (!el||value===undefined||value===null||String(value)==='') return false;
  const val=String(value).trim();
  try{
    const wd=el.disabled, wr=el.readOnly;
    if (wd) el.disabled=false; if (wr) el.readOnly=false;
    const proto=el.tagName==='TEXTAREA'?HTMLTextAreaElement.prototype:HTMLInputElement.prototype;
    const setter=Object.getOwnPropertyDescriptor(proto,'value')?.set;
    if (setter) setter.call(el,val); else el.value=val;
    el.dispatchEvent(new Event('input',{bubbles:true,composed:true}));
    el.dispatchEvent(new Event('change',{bubbles:true,composed:true}));
    el.dispatchEvent(new Event('blur',{bubbles:true,composed:true}));
    const tf=el.closest('.v-input');
    if (tf&&tf.__vue__){ try{ tf.__vue__.internalValue=val; tf.__vue__.lazyValue=val; tf.__vue__.$emit('input',val); tf.__vue__.$emit('change',val); }catch{} }
    if (wd) el.disabled=true; if (wr) el.readOnly=true;
    return true;
  }catch{ return false; }
}
function getLabelOfWrap(wrap){
  if (!wrap) return '';
  const inner=wrap.querySelector(':scope > label, :scope > .v-label');
  if (inner && spaceNorm(inner.textContent) && inner.textContent.trim().length>2){
    const t=spaceNorm(inner.textContent);
    if (!/^(হ্যাঁ|হ্যা|না|পুরুষ|নারী)$/.test(t)) return t;
  }
  let sib=wrap.previousElementSibling;
  for (let i=0;i<4&&sib;i++,sib=sib.previousElementSibling){
    if (sib.classList?.contains('v-input')&&!sib.classList?.contains('v-input--selection-controls')) break;
    if (sib.tagName==='LABEL'&&spaceNorm(sib.textContent)) return spaceNorm(sib.textContent);
    const l=sib.querySelector?.(':scope > label, label, .v-label'); if (l&&spaceNorm(l.textContent)) return spaceNorm(l.textContent);
  }
  let p=wrap.parentElement;
  for (let d=0;d<3&&p;d++,p=p.parentElement){
    const l=p.querySelector?.(':scope > label, :scope > span > label, :scope > .v-label');
    if (l&&spaceNorm(l.textContent)&&l.textContent.trim().length>2) return spaceNorm(l.textContent);
    const ps=p.previousElementSibling;
    if (ps){ if (ps.tagName==='LABEL'&&spaceNorm(ps.textContent)) return spaceNorm(ps.textContent); const pl=ps.querySelector?.(':scope > label, label, .v-label'); if (pl&&spaceNorm(pl.textContent)) return spaceNorm(pl.textContent); }
  }
  const col=wrap.closest('.col,.v-col,[class*="col-"],.fm-member-card,.v-card');
  if (col){
    for (const ch of col.children){
      if (ch===wrap||ch.contains(wrap)) break;
      if (ch.tagName==='LABEL'&&spaceNorm(ch.textContent)) return spaceNorm(ch.textContent);
      const l=ch.querySelector?.(':scope > label, label'); if (l&&spaceNorm(l.textContent)&&!l.closest('.v-input--radio-group')) return spaceNorm(l.textContent);
    }
  }
  return '';
}
function findFieldInContainer(container,labelRegexList){
  if (!container) return null;
  const regs=labelRegexList.map(r=>r instanceof RegExp?r:new RegExp(r,'i'));
  for (const wrap of [...container.querySelectorAll('.v-input, .keyboard-datepicker')]){
    if (wrap.classList.contains('v-input--radio-group')) continue;
    const label=getLabelOfWrap(wrap); if (!label) continue;
    const n=norm(label);
    if (regs.some(r=>r.test(n)||r.test(label))){
      const input=wrap.querySelector('input:not([type="hidden"]):not([type="radio"]):not([type="checkbox"]), textarea');
      if (!input) continue;
      return {wrap,input,label,isSelect:wrap.classList.contains('v-select')||wrap.classList.contains('v-autocomplete')};
    }
  }
  return null;
}
async function selectVuetifyOptionByWrap(wrapOrInput,optionText){
  if (!wrapOrInput||!optionText) return false;
  const wrap=wrapOrInput.closest?.('.v-input')||wrapOrInput.wrap||wrapOrInput, tn=norm(optionText), vm=wrap.__vue__;
  if (vm){
    const wd=vm.disabled; if (wd) try{ vm.disabled=false; }catch{}
    const items=vm.items||(vm.$props&&vm.$props.items)||vm.listData||vm.filteredItems||[];
    if (Array.isArray(items)&&items.length){
      const itText=it=>typeof it==='object'?(it.text||it.title||it.name||it.bn_name||it.en_name||it.value||''):String(it);
      const itVal=it=>typeof it==='object'?(it.id!==undefined?it.id:(it.value!==undefined?it.value:it)):it;
      let match=items.find(it=>norm(itText(it))===tn);
      if (!match) match=items.find(it=>{const t=norm(itText(it));return t&&(t.includes(tn)||tn.includes(t));});
      if (match){
        const val=itVal(match);
        try{ if (typeof vm.setValue==='function') vm.setValue(val); vm.internalValue=val; vm.$emit('input',val); vm.$emit('change',val); if (wd) vm.disabled=true; return true; }catch{}
      }
      dlog('select miss:',optionText,'| avail:',items.slice(0,8).map(it=>itText(it)).join(' / '));
    }
    if (wd) try{ vm.disabled=true; }catch{}
  }
  const activator=wrap.querySelector("[role='button'],[role='combobox'],.v-input__slot")||wrap.querySelector('input')||wrap;
  activator.click(); await sleep(220);
  const menuId=activator.getAttribute?.('aria-owns'), menu=menuId?document.getElementById(menuId):null;
  const items=[...(menu?menu.querySelectorAll('.v-list-item'):[]),...document.querySelectorAll('.v-menu__content.menuable__content__active .v-list-item, .v-menu__content .v-list-item')].filter(i=>i.getClientRects().length>0);
  let target=items.find(item=>norm(item.textContent)===tn)||items.find(item=>norm(item.textContent).includes(tn)||tn.includes(norm(item.textContent)));
  if (target){ target.click(); await sleep(160); return true; }
  try{ document.body.click(); }catch{}
  return false;
}
async function setFieldByLabel(container,labelRegexList,value){
  if (value===undefined||value===null||value==='') return false;
  const f=findFieldInContainer(container,labelRegexList); if (!f) return false;
  if (f.isSelect) return await selectVuetifyOptionByWrap(f.wrap,String(value));
  if (f.input) return setNativeValue(f.input,value);
  return false;
}
function findRadioGroupByKeyword(container,keywordRegex){
  if (!container) return null;
  for (const g of [...container.querySelectorAll('.v-input--radio-group')]){
    let qt=' '+(g.innerText||''); let prev=g.previousElementSibling;
    for (let i=0;i<3&&prev;i++,prev=prev.previousElementSibling){
      if (prev.classList?.contains('v-input--radio-group')) break;
      if (prev.tagName==='LABEL'){ qt+=' '+prev.textContent; break; }
      const l=prev.querySelector?.(':scope > label, label'); if (l&&l.textContent.trim().length>2){ qt+=' '+l.textContent; break; }
    }
    const col=g.closest('.col,[class*="col-"]');
    if (col){ for (const ch of col.children){ if (ch===g||ch.contains(g)) break; if (ch.tagName==='LABEL') qt+=' '+ch.textContent; else { const l=ch.querySelector?.(':scope > label'); if (l&&l.textContent.trim().length>2) qt+=' '+l.textContent; } } }
    if (keywordRegex.test(norm(qt))) return g;
  }
  return null;
}
function setRadioInGroup(group,optionLabelRegex){
  if (!group) return false;
  const target=[...group.querySelectorAll('input[type="radio"]')].find(r=>optionLabelRegex.test(norm(r.closest('label')?.innerText||r.parentElement?.innerText||'')));
  if (target){ if (!target.checked){ target.click(); try{ target.dispatchEvent(new Event('change',{bubbles:true})); }catch{} } return true; }
  return false;
}
function setRadioGroupByKeyword(container,keywordRegex,optionLabelRegex){
  const g=findRadioGroupByKeyword(container,keywordRegex); return g?setRadioInGroup(g,optionLabelRegex):false;
}
function getCheckboxLabel(cb){
  if (!cb) return '';
  if (cb.id){ try{ const lbl=document.querySelector('label[for="'+CSS.escape(cb.id)+'"]'); if (lbl&&spaceNorm(lbl.textContent)) return spaceNorm(lbl.textContent); }catch{} }
  const wl=cb.closest('label'); if (wl&&spaceNorm(wl.textContent)) return spaceNorm(wl.textContent);
  const vi=cb.closest('.v-input'); if (vi){ const inner=spaceNorm(vi.textContent); if (inner&&inner.length<80) return inner; }
  let prev=cb.previousElementSibling;
  for (let i=0;i<4&&prev;i++,prev=prev.previousElementSibling){
    if (prev.classList?.contains('v-input--checkbox')) break;
    if (prev.tagName==='LABEL'&&spaceNorm(prev.textContent)) return spaceNorm(prev.textContent);
    const l=prev.querySelector?.(':scope > label, label'); if (l&&spaceNorm(l.textContent)&&l.textContent.trim().length>2) return spaceNorm(l.textContent);
  }
  let p=cb.parentElement;
  for (let d=0;d<3&&p;d++,p=p.parentElement){
    let pp=p.previousElementSibling;
    for (let j=0;j<3&&pp;j++,pp=pp.previousElementSibling){
      if (pp.classList?.contains('v-input--checkbox')) break;
      if (pp.tagName==='LABEL'&&spaceNorm(pp.textContent)) return spaceNorm(pp.textContent);
      const l=pp.querySelector?.(':scope > label, label'); if (l&&spaceNorm(l.textContent)&&l.textContent.trim().length>2) return spaceNorm(l.textContent);
    }
  }
  return '';
}
function clickCheckboxByLabel(container,regex){
  if (!container) return false;
  for (const cb of [...container.querySelectorAll('input[type="checkbox"]')]){
    if (regex.test(norm(getCheckboxLabel(cb)))){ if (!cb.checked) cb.click(); return true; }
  }
  return false;
}

async function trySetField(root,regs,val,key,tried){
  if (val===undefined||val===null||val===''){ if (tried) tried.push(key+':EMPTY'); return false; }
  let ok=await setFieldByLabel(root,regs,val);
  if (!ok) ok=await setFieldByLabel(document.body,regs,val);
  if (tried) tried.push(key+':'+(ok?'OK':'MISS'));
  return ok;
}
async function fillStep1(){
  const root=getActiveFormRoot(), m1=state.members[1]||{}; let n=0; const tried=[];
  if (await trySetField(root,[/ভাতাকার্যক্রম/],'ফ্যামিলি কার্ড','ভাতা',tried)) n++;
  await sleep(150);
  if (setRadioGroupByKeyword(root,/যাচাইকরণেরধরন|পরিচিতিনম্বর/,m1.idType==='2'?/জন্ম/:/জাতীয়|এনআইডি/)||setRadioGroupByKeyword(document.body,/যাচাইকরণেরধরন|পরিচিতিনম্বর/,m1.idType==='2'?/জন্ম/:/জাতীয়|এনআইডি/)) n++;
  await sleep(150);
  if (await trySetField(root,[/সম্পূর্ণনামবাংলা|সম্পুর্ণনামবাংলা/],m1.nameBn,'নামবাং',tried)) n++;
  if (await trySetField(root,[/সম্পূর্ণনামইংরেজি|সম্পুর্ণনামইংরেজি/],m1.nameEn,'নামইং',tried)) n++;
  if (await trySetField(root,[/জাতীয়পরিচিতিনম্বর|এনআইডি/],m1.idNo,'NID',tried)) n++;
  await sleep(400);
  if (await trySetField(root,[/জন্মতারিখ/],m1.dob,'DOB',tried)) n++;
  if (await trySetField(root,[/^লিঙ্গ/],m1.gender,'লিঙ্গ',tried)) n++;
  dlog('step1:',tried.join(' | '));
  if (n===0) state.failedSteps[1]='ফিল্ড মেলেনি ['+tried.join(',')+']';
  return n;
}
async function fillStep2(){
  const root=getActiveFormRoot(), m1=state.members[1]||{}; let n=0; const tried=[];
  if (await trySetField(root,[/পিতারনামবাংলা/],m1.fatherBn,'পিতাবাং',tried)) n++;
  if (await trySetField(root,[/পিতারনামইংরেজি/],m1.fatherEn,'পিতাইং',tried)) n++;
  if (await trySetField(root,[/মাতারনামবাংলা/],m1.motherBn,'মাতাবাং',tried)) n++;
  if (await trySetField(root,[/মাতারনামইংরেজি/],m1.motherEn,'মাতাইং',tried)) n++;
  if (state.area.mobile && await trySetField(root,[/মোবাইল/],state.area.mobile,'মোবাইল',tried)) n++;
  if (await trySetField(root,[/বৈবাহিকঅবস্থা/],m1.marital||'বিবাহিত','বৈবাহিক',tried)) n++;
  if (await trySetField(root,[/^ধর্ম/],m1.religion||'ইসলাম','ধর্ম',tried)) n++;
  dlog('step2:',tried.join(' | '));
  if (n===0) state.failedSteps[2]='ফিল্ড মেলেনি ['+tried.join(',')+']';
  return n;
}
async function fillStep4(){
  const root=getActiveFormRoot(), a=state.area; let n=0; const tried=[];
  const fillAll=async function(regexList,value,key){
    if (!value){ tried.push(key+':EMPTY'); return 0; }
    const regs=regexList.map(function(r){ return r instanceof RegExp?r:new RegExp(r,'i'); });
    let count=0;
    const wraps=[...root.querySelectorAll('.v-input, .keyboard-datepicker')];
    for (const wrap of wraps){
      if (wrap.classList.contains('v-input--radio-group')) continue;
      const label=getLabelOfWrap(wrap); if (!label) continue;
      const nn=norm(label);
      if (!regs.some(function(r){ return r.test(nn)||r.test(label); })) continue;
      const input=wrap.querySelector('input:not([type="hidden"]):not([type="radio"]):not([type="checkbox"]), textarea');
      if (!input) continue;
      const isSelect=wrap.classList.contains('v-select')||wrap.classList.contains('v-autocomplete');
      let ok=false;
      if (isSelect){
        ok=await selectVuetifyOptionByWrap(wrap,String(value));
        if (!ok){
          const alts=[bn2en(String(value)), String(value).replace(/^ওয়ার্ড\s*(নং)?\s*/,''), String(value).replace(/ওয়ার্ড\s*নং\s*/,'')];
          for (const alt of alts){ if (alt&&alt!==String(value)&&await selectVuetifyOptionByWrap(wrap,alt)){ ok=true; break; } }
        }
      } else {
        ok=setNativeValue(input,value);
      }
      if (ok) count++;
    }
    tried.push(key+':'+count);
    return count;
  };
  n += await fillAll([/ওয়ার্ড|ওয়ার্ড|\bward\b/i], a.ward, 'ward'); await sleep(180);
  n += await fillAll([/পোস্ট\s*কোড|\bpost\s*code\b/i], a.post, 'post'); await sleep(150);
  n += await fillAll([/গ্রাম|বাড়ি|রোড|ব্লক|সেকশন|\bvillage\b/i], a.village, 'village'); await sleep(150);
  for (const [re,val,key] of [
    [/বিভাগ|\bdivision\b/i, a.div, 'div'],
    [/^জেলা|\bdistrict\b/i, a.dist, 'dist'],
    [/এলাকার\s*ধরন|\barea\s*type\b/i, a.areaType, 'area'],
    [/^উপজেলা|\bupazila\b/i, a.upazila, 'upazila'],
    [/সাব\s*লোকেশন|\bsub\s*location\b/i, a.subLoc, 'subLoc'],
    [/^পৌরসভা|\bpourashava\b/i, a.pourashava, 'pourashava']
  ]){
    n += await fillAll([re], val, key); await sleep(150);
  }
  if (a.sameAddress && clickCheckboxByLabel(root, /তথ্যসংগ্রহেরঠিকানাএকই|same\s*address/i)) n++;
  dlog('step4:', tried.join(' | '));
  if (n===0) state.failedSteps[4]='ফিল্ড মেলেনি ['+tried.join(',')+']';
  return n;
}
async function fillStep5(){
  const root=getActiveFormRoot(); let n=0; const tried=[];
  const comp=getCompleteMemberIndices();
  const cm=comp.filter(i=>/পুরুষ/.test(state.members[i]?.gender||'')).length;
  const cf=comp.filter(i=>/নারী/.test(state.members[i]?.gender||'')).length;
  for (const [re,val,key] of [[/পুরুষসদস্যসংখ্যা/,en2bn(cm),'পুরুষ'],[/নারীসদস্যসংখ্যা/,en2bn(cf),'নারী'],[/হিজড়াসদস্যসংখ্যা|হিজড়াসদস্যসংখ্যা/,'০','হিজড়া'],[/সমাজসেবা/,state.step5.social,'সমাজসেবা'],[/মোবাইলব্যাংকিং/,state.step5.mfs,'MFS'],[/বিদেশে.*পুরুষ/,state.step5.abroadMale,'বিদেশপুরুষ'],[/বিদেশে.*মহিলা|বিদেশে.*নারী/,state.step5.abroadFemale,'বিদেশমহিলা'],[/বিদেশে.*হিজড়া|বিদেশে.*হিজড়া/,state.step5.abroadThird,'বিদেশহিজড়া']]){
    if (await trySetField(root,[re],val,key,tried)) n++; await sleep(140);
  }
  if (n===0) state.failedSteps[5]='ফিল্ড মেলেনি ['+tried.join(',')+']';
  return n;
}
async function fillStep6(){
  const root=getActiveFormRoot(); let n=0; const tried=[];
  if (setRadioGroupByKeyword(root,/অ্যাকাউন্টধরন/,/ব্যাংক/)||setRadioGroupByKeyword(document.body,/অ্যাকাউন্টধরন/,/ব্যাংক/)) n++;
  await sleep(220);
  if (await trySetField(root,[/অ্যাকাউন্টেরমালিকানা/],'নিজ','মালিকানা',tried)) n++;
  if (await trySetField(root,[/ব্যাংকেরনাম/],state.area.bank,'ব্যাংক',tried)) n++;
  if (await trySetField(root,[/ব্যাংকশাখারনাম/],state.area.branch,'শাখা',tried)) n++;
  if (n===0) state.failedSteps[6]='ফিল্ড মেলেনি ['+tried.join(',')+']';
  return n;
}
async function fillStep7(){
  const root=getActiveFormRoot(), s7=state.step7; let n=0; const tried=[];
  const comp=getCompleteMemberIndices(), tm=comp.length;
  const cm=comp.filter(i=>{const a=calcAge(state.members[i].dob);return a!==null&&a<18;}).length;
  const m1=state.members[1]||{}, m1Age=calcAge(m1.dob);
  for (const [re,val,key] of [
    [/ক্ষুদ্রনৃগোষ্ঠী/,s7.ethnicity,'নৃগোষ্ঠী'],[/কোথায়অবস্থিত|কোথায়অবস্থিত/,s7.residence,'অবস্থান'],[/মালিকানাধরণ/,s7.landOwnership,'মালিকানা'],
    [/খানারসদস্যসংখ্যা/,en2bn(tm),'সদস্যসংখ্যা'],[/খানারশিশুসংখ্যা/,en2bn(cm),'শিশুসংখ্যা'],
    [/খানারপ্রধানেরবয়স/,m1Age!==null?en2bn(m1Age):'','প্রধানেরবয়স'],[/খানাপ্রধানেরশিক্ষা/,mapEduForStep7(m1.education),'প্রধানশিক্ষা'],
    [/স্বামীরশিক্ষা/,s7.spouseEdu,'স্বামীশিক্ষা'],[/পৃথকরান্নাঘর/,s7.separateKitchen,'রান্নাঘর'],[/পৃথকখাবারঘর|পৃথককক্ষ/,s7.separateRoom,'খাবারঘর'],
    [/প্রধানঘরেরছাদ/,s7.roof,'ছাদ'],[/প্রধানঘরেরদেয়াল/,s7.wall,'দেয়াল'],[/খাবারপানিরউৎস/,s7.water,'পানি'],
    [/রান্নারজ্বালানি/,s7.fuel,'জ্বালানি'],[/এলপিজি/,s7.lpg,'LPG'],[/পায়খানা|টয়লেট/,s7.toilet,'টয়লেট'],
    [/বিদ্যুৎলাইনেরউৎস/,s7.electricity,'বিদ্যুৎ'],[/মোটজমিরপরিমাণ/,s7.landSize,'জমি'],[/বিদেশে.*অর্থ/,s7.foreignRemittance,'বিদেশঅর্থ'],
    [/কৃষিঅথবাঅকৃষিশ্রমিক/,s7.workType,'শ্রম'],[/ডিজেল/,s7.diesel,'ডিজেল'],[/মোটরুম|মোটকক্ষ/,s7.roomCount,'রুম']
  ]){
    if (await trySetField(root,[re],val,key,tried)) n++; await sleep(120);
  }
  if (clickCheckboxByLabel(root,/^মাটি$/)) n++;
  for (const a of (s7.assets||[])){ if (clickCheckboxByLabel(root,new RegExp(a.slice(0,5)))) n++; }
  if (n===0) state.failedSteps[7]='ফিল্ড মেলেনি ['+tried.join(',')+']';
  return n;
}
async function fillPortalStep9(){
  const root=getActiveFormRoot(), nums=[...root.querySelectorAll('input[type="number"]')], s9=state.step9;
  const vals=[s9.food,s9.medical,s9.education,s9.housing,s9.clothing,s9.income,s9.savings,s9.debt,s9.other];
  let n=0; for (let i=0;i<Math.min(nums.length,vals.length);i++) if (setNativeValue(nums[i],vals[i])) n++;
  if (n===0) state.failedSteps[9]='কোনো number ইনপুট মেলেনি';
  return n;
}

function getPortalMemberBlocks(){
  const cards=[...document.querySelectorAll('.fm-member-card')]; if (cards.length>=1) return cards;
  const root=getActiveFormRoot();
  const labels=[...root.querySelectorAll('label')].filter(l=>/নাম\s*বাংলায়|নাম\s*\(বাংলা\)/i.test(l.textContent||''));
  if (!labels.length) return [];
  const blocks=[];
  labels.forEach(lb=>{
    let up=lb.closest('.col,[class*="col-"],.v-card,.fm-member-card')||lb.parentElement;
    for (let d=0;d<4&&up.parentElement;d++){ up=up.parentElement; if (up.querySelectorAll('.v-input,.keyboard-datepicker').length>=8) break; }
    blocks.push(up);
  });
  return blocks.filter((b,i,a)=>a.indexOf(b)===i);
}
async function fillOnePortalMemberCard(card,idx){
  const m=state.members[idx]; if (!m) return 0; let n=0;
  if (await setFieldByLabel(card,[/সম্পূর্ণনামবাংলায়|সম্পূর্ণনাম\(বাংলা\)|সম্পুর্ণনামবাংলায়/],m.nameBn)) n++;
  if (await setFieldByLabel(card,[/সম্পূর্ণনামইংরেজিতে|সম্পূর্ণনাম\(ইংরেজি\)/],m.nameEn)) n++;
  if (await setFieldByLabel(card,[/পিতারনাম\(বাংলা\)|পিতারনামবাংলা/],m.fatherBn)) n++;
  if (m.fatherEn && await setFieldByLabel(card,[/পিতারনাম\(ইংরেজি\)/],m.fatherEn)) n++;
  if (await setFieldByLabel(card,[/মাতারনাম\(বাংলা\)|মাতারনামবাংলা/],m.motherBn)) n++;
  if (m.motherEn && await setFieldByLabel(card,[/মাতারনাম\(ইংরেজি\)/],m.motherEn)) n++;
  if (await setFieldByLabel(card,[/জন্মতারিখ/],m.dob)) n++;
  if (await setFieldByLabel(card,[/জাতীয়পরিচিতিনম্বর|এনআইডি|জন্মনিবন্ধননম্বর/],m.idNo)) n++;
  if (await setFieldByLabel(card,[/খানাপ্রধানেরসাথেসম্পর্ক|^সম্পর্ক$/],m.relation)) n++;
  if (await setFieldByLabel(card,[/^লিঙ্গ/],m.gender)) n++;
  if (await setFieldByLabel(card,[/বৈবাহিকঅবস্থা/],m.marital)) n++;
  if (await setFieldByLabel(card,[/^ধর্ম/],m.religion||'ইসলাম')) n++;
  if (await setFieldByLabel(card,[/পড়তেলিখতেপারেন|পড়তেলিখতে/],m.literacy)) n++;
  if (await setFieldByLabel(card,[/শিক্ষাগতযোগ্যতা/],m.education)) n++;
  if (await setFieldByLabel(card,[/জীবিকা|পেশা/],m.job)) n++;
  if (await setFieldByLabel(card,[/স্বাস্থ্যঅবস্থা|কর্মক্ষমতা/],m.health)) n++;
  if (await setFieldByLabel(card,[/বাৎসরিকআয়|বার্ষিকআয়|আয়/],m.income)) n++;
  if (setRadioGroupByKeyword(card,/পরিচয়পত্রেরধরন|পরিচয়পত্রেরধরন/,m.idType==='2'?/জন্ম/:/জাতীয়|এনআইডি/)) n++;
  if (setRadioGroupByKeyword(card,/বর্তমানেশিক্ষার্থী|শিক্ষার্থী/,m.isStudent==='হ্যাঁ'?/হ্যাঁ|হ্যা/:/না/)) n++;
  if (setRadioGroupByKeyword(card,/সরকারিচাকুরিজীবী|MPO/,/না/)) n++;
  if (setRadioGroupByKeyword(card,/সদস্যপ্রতিবন্ধীকিনা/,m.health==='প্রতিবন্ধী'?/হ্যাঁ|হ্যা/:/না/)) n++;
  if (setRadioGroupByKeyword(card,/সামাজিকনিরাপত্তাকর্মসূচি/,/না/)) n++;
  if (setRadioGroupByKeyword(card,/সমাজসেবাঅধিদপ্তর/,/না/)) n++;
  return n;
}
async function fillStep8(targetIdx){
  targetIdx = targetIdx || 0;
  applyChildParentFallback();
  const blocks=getPortalMemberBlocks(); let total=0;
  if (!blocks.length){ state.failedSteps[8]='সদস্য কার্ড পাওয়া যায়নি'; return 0; }
  for (let ci=0;ci<blocks.length;ci++){
    const mn=ci+1; if (targetIdx>1&&mn!==targetIdx) continue; if (!isMemberComplete(mn)) continue;
    try{ const c=await fillOnePortalMemberCard(blocks[ci],mn); total+=c; state.applied[mn]=true; }catch(e){ dlog('member',mn,'err:',e.message); }
    await sleep(180);
  }
  if (total===0) state.failedSteps[8]='সদস্য কার্ডে কোনো ফিল্ড বসেনি';
  save(); return total;
}

const THEMES = {
  sage:{bg:'linear-gradient(155deg,rgba(220,247,232,.62),rgba(16,122,86,.48) 55%,rgba(11,36,28,.88))',accent:'linear-gradient(135deg,#0f8a57,#19b374)',ink:'#f4fff9',card:'rgba(255,255,255,.18)',border:'rgba(255,255,255,.36)',glow:'0 0 24px rgba(25,179,116,.35)'},
  sunset:{bg:'linear-gradient(155deg,rgba(255,112,82,.52),rgba(124,58,237,.45) 55%,rgba(20,24,42,.88))',accent:'linear-gradient(135deg,#ff7a59,#7c5cff)',ink:'#ffffff',card:'rgba(255,255,255,.16)',border:'rgba(255,255,255,.32)',glow:'0 0 24px rgba(124,92,255,.35)'},
  slate:{bg:'linear-gradient(155deg,rgba(186,230,253,.48),rgba(59,130,246,.42) 55%,rgba(15,23,42,.88))',accent:'linear-gradient(135deg,#0284c7,#4f46e5)',ink:'#f8fafc',card:'rgba(255,255,255,.16)',border:'rgba(255,255,255,.30)',glow:'0 0 24px rgba(79,70,229,.35)'},
  aurora:{bg:'linear-gradient(155deg,rgba(45,212,191,.44),rgba(168,85,247,.44) 55%,rgba(2,6,23,.90))',accent:'linear-gradient(135deg,#2dd4bf,#a855f7)',ink:'#ecfeff',card:'rgba(255,255,255,.16)',border:'rgba(255,255,255,.30)',glow:'0 0 24px rgba(168,85,247,.4)'},
  crimson:{bg:'linear-gradient(155deg,rgba(254,202,202,.54),rgba(220,38,38,.44) 55%,rgba(69,10,10,.90))',accent:'linear-gradient(135deg,#ef4444,#b91c1c)',ink:'#fff1f2',card:'rgba(255,255,255,.16)',border:'rgba(255,255,255,.32)',glow:'0 0 24px rgba(239,68,68,.4)'},
  amber:{bg:'linear-gradient(155deg,rgba(254,243,199,.58),rgba(217,119,6,.44) 55%,rgba(69,26,3,.90))',accent:'linear-gradient(135deg,#f59e0b,#b45309)',ink:'#fffbeb',card:'rgba(255,255,255,.18)',border:'rgba(255,255,255,.36)',glow:'0 0 24px rgba(245,158,11,.4)'},
  violet:{bg:'linear-gradient(155deg,rgba(233,213,255,.52),rgba(109,40,217,.45) 55%,rgba(46,16,101,.90))',accent:'linear-gradient(135deg,#8b5cf6,#6d28d9)',ink:'#f5f3ff',card:'rgba(255,255,255,.17)',border:'rgba(255,255,255,.32)',glow:'0 0 24px rgba(139,92,246,.4)'},
  cyber:{bg:'linear-gradient(155deg,rgba(6,182,212,.44),rgba(236,72,153,.46) 55%,rgba(15,23,42,.92))',accent:'linear-gradient(135deg,#06b6d4,#ec4899)',ink:'#ecfeff',card:'rgba(255,255,255,.16)',border:'rgba(255,255,255,.30)',glow:'0 0 24px rgba(236,72,153,.4)'}
};
const THEME_KEYS = Object.keys(THEMES);

const host = document.createElement('div');
host.id = HOST_ID;
host.style.cssText = 'position:fixed;inset:0;pointer-events:none;z-index:2147483647;';
const sr = host.attachShadow({mode:'open'});
const $ = id => sr.getElementById(id);

function paintShell(){
  const th = THEMES[state.theme] || THEMES.sage;
  const themeOpts = THEME_KEYS.map(function(k){
    return '<option value="'+k+'" '+(state.theme===k?'selected':'')+'>'+k+'</option>';
  }).join('');
  sr.innerHTML = `
  <style>
    :host{all:initial;font-family:"Hind Siliguri","Noto Sans Bengali",system-ui,sans-serif;-webkit-tap-highlight-color:transparent}
    *{box-sizing:border-box}
    .wrap{position:fixed;right:12px;bottom:12px;width:460px;max-width:calc(100vw - 16px);max-height:calc(100vh - 24px);display:flex;flex-direction:column;pointer-events:auto;transform:scale(${state.scale/100});transform-origin:bottom right;color:${th.ink};background:${th.bg};backdrop-filter:blur(24px) saturate(180%);-webkit-backdrop-filter:blur(24px) saturate(180%);border:1.5px solid ${th.border};border-radius:26px;box-shadow:0 24px 64px rgba(0,0,0,0.5),0 0 0 1px rgba(255,255,255,0.08),inset 0 1px 0 rgba(255,255,255,0.55),inset 0 -1px 0 rgba(0,0,0,0.2),${th.glow};overflow:hidden;transition:transform .15s ease}
    .hdr{display:flex;align-items:center;justify-content:space-between;gap:4px;padding:9px 11px;background:linear-gradient(180deg,rgba(255,255,255,0.18) 0%,rgba(255,255,255,0.06) 100%);border-bottom:1px solid ${th.border};cursor:grab;touch-action:none;user-select:none;backdrop-filter:blur(20px) saturate(180%);-webkit-backdrop-filter:blur(20px) saturate(180%);flex-wrap:wrap}
    .brand{display:flex;align-items:center;gap:6px;flex-shrink:0}
    .brand .logo{width:28px;height:28px;border-radius:50%;background:${th.accent};display:flex;align-items:center;justify-content:center;font-weight:900;font-size:13px;box-shadow:0 6px 16px rgba(0,0,0,0.35),inset 0 1px 0 rgba(255,255,255,0.45);color:#fff}
    .brand .name{font-weight:900;font-size:14.5px;letter-spacing:.4px;background:linear-gradient(135deg,#ffffff 0%,#cbd5e1 100%);-webkit-background-clip:text;background-clip:text;-webkit-text-fill-color:transparent}
    .brand .ver{font-size:9px;background:rgba(255,255,255,.26);padding:1px 6px;border-radius:999px;border:1px solid ${th.border};font-weight:700}
    .tools{display:flex;gap:3px;align-items:center;flex-wrap:wrap;justify-content:flex-end}
    .ibtn{border:1px solid ${th.border};background:rgba(255,255,255,0.20);color:${th.ink};border-radius:10px;padding:5px 8px;font-size:12px;cursor:pointer;font-weight:700;min-width:30px;min-height:30px;display:inline-flex;align-items:center;justify-content:center;touch-action:manipulation;user-select:none;transition:all 0.18s cubic-bezier(0.4,0,0.2,1);position:relative}
    .ibtn:hover{background:rgba(255,255,255,0.35);transform:scale(1.08)}
    .ibtn:active{transform:scale(0.88);background:rgba(255,255,255,0.4)}
    .ibtn.on{background:#fff;color:#0f291e;font-weight:800;box-shadow:0 4px 12px rgba(0,0,0,0.25)}
    .ibtn.scanner{background:linear-gradient(135deg,#f59e0b,#d97706);color:#fff;border-color:transparent;box-shadow:0 4px 14px rgba(245,158,11,0.55)}
    .ibtn.scanner:hover{box-shadow:0 6px 20px rgba(245,158,11,0.7)}
    .themeSel{border:1px solid ${th.border};background:rgba(0,0,0,.30);color:${th.ink};border-radius:10px;padding:4px 6px;font-size:10.5px;font-weight:700;max-width:72px;min-height:30px;cursor:pointer}
    .themeSel option{background:#1e293b;color:#fff}
    .step-pill{display:flex;align-items:center;gap:8px;padding:8px 15px;margin:9px 12px 0;border-radius:999px;background:${th.accent};color:#fff;font-weight:800;font-size:12.5px;align-self:flex-start;box-shadow:0 6px 20px rgba(0,0,0,.35),inset 0 1px 0 rgba(255,255,255,0.3);cursor:pointer;user-select:none;touch-action:manipulation;transition:transform .12s;position:relative;overflow:hidden}
    .step-pill:active{transform:scale(.95)}
    .step-pill::before{content:'';position:absolute;top:0;left:-100%;width:100%;height:100%;background:linear-gradient(90deg,transparent,rgba(255,255,255,0.4),transparent);animation:pillShine 4s ease-in-out infinite;pointer-events:none}
    @keyframes pillShine{0%{left:-100%}50%,100%{left:200%}}
    .step-pill b{font-size:18px;line-height:1;background:rgba(255,255,255,0.30);padding:1px 8px;border-radius:999px;position:relative}
    .step-pill .chev{font-size:11px;opacity:.85;margin-left:8px;position:relative}
    .strip{display:none;grid-template-columns:repeat(4,1fr);gap:4px;padding:7px 9px;background:rgba(0,0,0,0.24);border-bottom:1px solid ${th.border}}
    .strip.show{display:grid}
    .sbtn{padding:7px 4px;border-radius:10px;border:1px solid ${th.border};background:rgba(255,255,255,0.14);color:${th.ink};font-weight:700;font-size:10.5px;cursor:pointer;text-align:center;line-height:1.2;min-height:40px;touch-action:manipulation;transition:all 0.18s}
    .sbtn:hover{background:rgba(255,255,255,0.25)}
    .sbtn:active{transform:scale(.92)}
    .sbtn.no-autofill{border:2px solid #dc2626;background:rgba(220,38,38,0.28)}
    .sbtn.active{background:${th.accent};color:#fff;border-color:#fff;transform:scale(1.05);box-shadow:0 6px 16px rgba(0,0,0,0.35)}
    .sbtn.active.no-autofill{background:#dc2626;color:#fff;border-color:#fff}
    .sbtn.fail{border:2px solid #f59e0b;background:rgba(245,158,11,.45);position:relative;animation:pulseAmber 1.5s infinite}
    @keyframes pulseAmber{0%,100%{box-shadow:0 0 0 0 rgba(245,158,11,0.5)}50%{box-shadow:0 0 0 6px rgba(245,158,11,0)}}
    .sbtn.fail::after{content:'!';position:absolute;top:-5px;right:-4px;background:#ef4444;color:#fff;border-radius:50%;width:14px;height:14px;font-size:10px;line-height:14px;text-align:center;font-weight:900;border:1.5px solid #fff}
    .body{padding:11px;overflow-y:auto;display:flex;flex-direction:column;gap:10px;flex:1;min-height:0}
    .body::-webkit-scrollbar{width:6px}
    .body::-webkit-scrollbar-track{background:rgba(0,0,0,0.1);border-radius:3px}
    .body::-webkit-scrollbar-thumb{background:rgba(255,255,255,0.25);border-radius:3px}
    .body::-webkit-scrollbar-thumb:hover{background:rgba(255,255,255,0.4)}
    .card{background:linear-gradient(160deg,rgba(255,255,255,0.18) 0%,rgba(255,255,255,0.08) 100%);border:1px solid ${th.border};border-radius:16px;padding:12px;display:flex;flex-direction:column;gap:9px;backdrop-filter:blur(12px) saturate(160%);-webkit-backdrop-filter:blur(12px) saturate(160%);box-shadow:0 4px 16px rgba(0,0,0,0.12),inset 0 1px 0 rgba(255,255,255,0.35);animation:cardIn 0.35s cubic-bezier(0.34,1.56,0.64,1)}
    @keyframes cardIn{from{opacity:0;transform:translateY(-6px)}to{opacity:1;transform:translateY(0)}}
    .row{display:flex;gap:6px;flex-wrap:wrap;align-items:center}
    .between{justify-content:space-between}
    .lbl{font-size:12px;font-weight:800;letter-spacing:.2px}
    .meta{font-size:11px;opacity:0.92;line-height:1.45}
    .muted{opacity:.6;font-style:italic}
    .mobile-input{width:100%;border:1.5px solid ${th.border};border-radius:12px;background:rgba(0,0,0,.30);color:#fff;padding:11px 14px;font-size:15px;font-weight:700;letter-spacing:.5px;text-align:center;outline:none;font-family:inherit;transition:all 0.2s}
    .mobile-input:focus{border-color:#fff;box-shadow:0 0 0 3px rgba(255,255,255,0.2)}
    .member-dashboard{background:linear-gradient(180deg,rgba(255,255,255,.14),rgba(255,255,255,.08));padding:11px}
    .mcard{background:linear-gradient(160deg,rgba(255,255,255,0.16) 0%,rgba(255,255,255,0.06) 100%);border:1.5px solid ${th.border};border-left:4px solid ${th.border};border-radius:14px;overflow:hidden;box-shadow:0 3px 10px rgba(0,0,0,0.12);transition:all 0.3s cubic-bezier(0.4,0,0.2,1)}
    .mcard:hover{border-color:rgba(255,255,255,0.5);box-shadow:0 8px 20px rgba(0,0,0,0.22);transform:translateY(-1px)}
    .mcard.expanded{box-shadow:0 10px 28px rgba(0,0,0,0.28)}
    .mcard.complete{border-left-color:#10b981;background:linear-gradient(160deg,rgba(16,185,129,0.16) 0%,rgba(255,255,255,0.06) 100%)}
    .mcard.incomplete{border-left-color:#f59e0b}
    .mcard-head{display:flex;align-items:center;gap:10px;padding:11px 12px;cursor:pointer;user-select:none;touch-action:manipulation;min-height:56px;transition:background 0.2s}
    .mcard-head:active{background:rgba(255,255,255,.10)}
    .mnum{width:40px;height:40px;border-radius:50%;display:flex;align-items:center;justify-content:center;font-weight:900;font-size:16px;color:#fff;flex-shrink:0;box-shadow:0 6px 16px rgba(0,0,0,.35),inset 0 1px 0 rgba(255,255,255,0.4);font-family:"SF Pro Display",system-ui,sans-serif}
    .minfo{flex:1;min-width:0}
    .mname{font-weight:800;font-size:13px;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}
    .msub{font-size:10.5px;opacity:.85;margin-top:2px;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}
    .mstatus{font-size:18px;flex-shrink:0}
    .mchev{font-size:14px;opacity:.7;flex-shrink:0;transition:transform .2s}
    .mcard.expanded .mchev{transform:rotate(90deg)}
    .mcard-body{padding:12px;border-top:1px solid ${th.border};display:flex;flex-direction:column;gap:9px}
    .idwarn{font-size:11px;color:#fde68a;padding:7px 10px;background:rgba(245,158,11,.24);border-radius:9px;border:1px solid rgba(245,158,11,.55);font-weight:600}
    .grid2{display:grid;grid-template-columns:1fr 1fr;gap:6px}
    .grid3{display:grid;grid-template-columns:repeat(3,1fr);gap:6px}
    .fbox{background:rgba(255,255,255,.14);border:1px solid ${th.border};border-radius:10px;padding:6px 8px;display:flex;flex-direction:column;gap:3px;transition:all 0.2s}
    .fbox:focus-within{border-color:rgba(255,255,255,0.7);background:rgba(255,255,255,0.20)}
    .fbox label{font-size:10px;font-weight:700;opacity:0.92}
    .fbox input,.fbox select{width:100%;border:1px solid rgba(255,255,255,0.30);border-radius:7px;background:rgba(0,0,0,0.32);color:#fff;padding:6px 8px;font-size:12px;outline:none;font-weight:600;font-family:inherit;min-height:32px;transition:all 0.2s}
    .fbox input:focus,.fbox select:focus{border-color:rgba(96,165,250,0.9);box-shadow:0 0 0 3px rgba(96,165,250,0.25);background:rgba(0,0,0,0.45)}
    .fbox select option{background:#1e293b;color:#fff}
    .fbox.warn{border-color:#f59e0b;background:rgba(245,158,11,.24)}
    .rulebox{border:1.5px dashed #fde68a;border-radius:12px;padding:9px;background:rgba(0,0,0,0.20);display:flex;flex-direction:column;gap:7px}
    .rulebox h4{margin:0;font-size:11.5px;color:#fde68a;font-weight:800}
    textarea{width:100%;min-height:60px;border-radius:10px;border:1px solid ${th.border};background:rgba(0,0,0,0.32);color:#fff;padding:9px;font-size:11.5px;font-family:monospace;resize:vertical;outline:none;transition:all 0.2s}
    textarea:focus{border-color:#fff;box-shadow:0 0 0 3px rgba(255,255,255,0.2)}
    .bigbtn{width:100%;border:0;border-radius:12px;padding:13px 16px;background:linear-gradient(135deg,#1e293b 0%,#0f172a 100%);color:#fff;font-weight:800;font-size:14px;cursor:pointer;box-shadow:0 8px 20px rgba(0,0,0,0.3),inset 0 1px 0 rgba(255,255,255,0.1);font-family:inherit;min-height:48px;touch-action:manipulation;user-select:none;transition:all 0.2s cubic-bezier(0.4,0,0.2,1);position:relative;overflow:hidden}
    .bigbtn:hover{transform:translateY(-1px);box-shadow:0 12px 26px rgba(0,0,0,0.35)}
    .bigbtn:active{transform:scale(0.96);box-shadow:0 4px 12px rgba(0,0,0,0.3)}
    .bigbtn::after{content:'';position:absolute;top:0;left:-100%;width:50%;height:100%;background:linear-gradient(90deg,transparent,rgba(255,255,255,0.15),transparent);transform:skewX(-20deg);transition:left 0.6s;pointer-events:none}
    .bigbtn:hover::after{left:150%}
    .bigbtn.state-success{background:linear-gradient(135deg,#059669,#10b981)}
    .bigbtn.state-error{background:linear-gradient(135deg,#dc2626,#ef4444)}
    .bigbtn.sync-btn{background:linear-gradient(135deg,#007aff,#5856d6);box-shadow:0 8px 22px rgba(88,86,214,0.45)}
    .chip{border:1px solid ${th.border};background:rgba(255,255,255,0.20);color:${th.ink};border-radius:999px;padding:7px 12px;font-size:11.5px;cursor:pointer;font-weight:700;min-height:36px;touch-action:manipulation;user-select:none;transition:all 0.18s;position:relative;overflow:hidden}
    .chip:hover{background:rgba(255,255,255,0.32);transform:translateY(-1px)}
    .chip:active{transform:scale(0.94);background:rgba(255,255,255,0.42)}
    .ftr{display:flex;justify-content:space-between;align-items:center;padding:9px 13px;font-size:11px;background:linear-gradient(180deg,rgba(0,0,0,0.34) 0%,rgba(0,0,0,0.45) 100%);border-top:1px solid rgba(255,255,255,0.16);gap:6px;font-weight:700;flex-shrink:0}
    .hide{display:none!important}
    .warn-banner{padding:10px 12px;border-radius:12px;background:rgba(220,38,38,.28);border:1px solid #dc2626;color:#fff;font-weight:700;font-size:12px}
    .diag{position:absolute;inset:0;background:rgba(0,0,0,0.96);color:#fff;padding:13px;overflow:auto;font:11px/1.45 monospace;white-space:pre-wrap;z-index:30;border-radius:26px}
    .diag::-webkit-scrollbar{width:6px}
    .diag::-webkit-scrollbar-track{background:rgba(0,0,0,0.2);border-radius:3px}
    .diag::-webkit-scrollbar-thumb{background:rgba(255,255,255,0.3);border-radius:3px}
    .diag button{border:0;border-radius:8px;padding:7px 12px;font-weight:700;cursor:pointer;margin-bottom:8px;background:#059669;color:#fff;font-size:12px}
    .miniDock{position:fixed;right:14px;bottom:14px;display:none;align-items:center;gap:9px;padding:10px 16px;border-radius:999px;background:${th.accent};color:#fff;font-weight:800;font-size:13px;box-shadow:0 12px 28px rgba(0,0,0,.5),inset 0 1px 0 rgba(255,255,255,0.3);cursor:pointer;pointer-events:auto;border:1.5px solid #fff;touch-action:manipulation;user-select:none}
    .miniDock.show{display:flex}
    .scanner-card{background:linear-gradient(160deg,rgba(255,255,255,.18),rgba(255,255,255,.08));padding:14px}
    .key-input{width:100%;border:1.5px solid ${th.border};border-radius:10px;background:rgba(0,0,0,.32);color:#fff;padding:10px 12px;font-size:12.5px;font-family:monospace;outline:none;font-weight:600;min-height:44px;letter-spacing:.3px;transition:all 0.2s}
    .key-input:focus{border-color:#fff;box-shadow:0 0 0 3px rgba(255,255,255,0.2)}
    .preview-box{border:2px dashed rgba(16,185,129,0.5);border-radius:16px;min-height:220px;max-height:340px;display:flex;align-items:center;justify-content:center;overflow:hidden;background:radial-gradient(circle at 50% 50%,rgba(16,185,129,0.08),transparent 70%),rgba(0,0,0,0.25);transition:all 0.3s}
    .preview-box.has-img{border-style:solid;border-color:#10b981;background:rgba(0,0,0,0.35);box-shadow:0 8px 24px rgba(16,185,129,0.25)}
    .preview-box img{max-width:100%;max-height:100%;object-fit:contain;border-radius:10px}
    .preview-placeholder{color:rgba(255,255,255,.55);font-size:12px;text-align:center;padding:24px;font-weight:600;line-height:1.6}
    .btn-upload{min-height:56px;padding:14px 16px;border-radius:14px;font-size:13.5px;font-weight:800;cursor:pointer;display:flex;align-items:center;justify-content:center;gap:8px;border:1.5px solid ${th.border};background:linear-gradient(160deg,rgba(255,255,255,0.25),rgba(255,255,255,0.10));color:#fff;box-shadow:0 4px 12px rgba(0,0,0,0.18),inset 0 1px 0 rgba(255,255,255,0.35);font-family:inherit;touch-action:manipulation;transition:all 0.2s}
    .btn-upload:hover{transform:translateY(-1px);box-shadow:0 6px 18px rgba(0,0,0,0.28)}
    .btn-upload:active{transform:scale(.95)}
    .btn-action{min-height:52px;padding:12px 14px;border-radius:13px;font-size:13px;font-weight:800;cursor:pointer;display:flex;align-items:center;justify-content:center;gap:6px;border:1.5px solid ${th.border};background:rgba(255,255,255,.22);color:#fff;box-shadow:0 4px 12px rgba(0,0,0,.18),inset 0 1px 0 rgba(255,255,255,0.25);font-family:inherit;touch-action:manipulation;transition:all 0.18s}
    .btn-action:hover{transform:translateY(-1px);box-shadow:0 6px 16px rgba(0,0,0,0.28)}
    .btn-action:active{transform:scale(.95)}
    .btn-action.primary{background:linear-gradient(135deg,#059669,#10b981);border-color:transparent;box-shadow:0 6px 18px rgba(16,185,129,0.45)}
    .btn-action.danger{background:linear-gradient(135deg,#dc2626,#ef4444);border-color:transparent;box-shadow:0 6px 18px rgba(239,68,68,0.45)}
    .btn-action:disabled{opacity:0.42;cursor:not-allowed;transform:none!important}
    .scan-status{padding:11px 14px;border-radius:12px;background:rgba(0,0,0,.34);font-size:12px;font-weight:700;color:#fff;text-align:center;border:1.5px solid ${th.border};min-height:42px;display:flex;align-items:center;justify-content:center;word-break:break-word;line-height:1.45;transition:all 0.3s}
    .scan-status.scanning{background:rgba(59,130,246,.35);border-color:#3b82f6;animation:pulseBlue 1.5s infinite}
    @keyframes pulseBlue{0%,100%{box-shadow:0 0 0 0 rgba(59,130,246,0.5)}50%{box-shadow:0 0 0 10px rgba(59,130,246,0)}}
    .scan-summary{padding:11px 14px;border-radius:12px;background:rgba(5,150,105,.24);border:1.5px solid #10b981;font-size:12px;color:#fff;line-height:1.6}
    .scan-summary .srow{display:flex;align-items:center;gap:8px;padding:3px 0}
    .scan-summary .snum{background:#fff;color:#059669;font-weight:900;border-radius:50%;width:22px;height:22px;display:inline-flex;align-items:center;justify-content:center;font-size:11px;flex-shrink:0}
  </style>
  <div class="wrap" id="wrap">
    <div class="hdr" id="drag">
      <div class="brand"><span class="logo">A</span><span class="name">AL MUHID</span><span class="ver">PRO ${VERSION}</span></div>
      <div class="tools">
        <span class="ibtn" id="tm">00:00</span>
        <select class="themeSel" id="themeSel">${themeOpts}</select>
        <button class="ibtn" id="zoomOut">−</button>
        <button class="ibtn" id="zoomIn">+</button>
        <button class="ibtn scanner" id="scannerBtn">📷</button>
        <button class="ibtn ${state.autoSync?'on':''}" id="syncBtn">🔄</button>
        <button class="ibtn" id="diagBtn">🔍</button>
        <button class="ibtn" id="reloadPageBtn" title="পেজ রিফ্রেশ">⟳</button>
        <button class="ibtn" id="minBtn">—</button>
        <button class="ibtn" id="closeBtn">✕</button>
      </div>
    </div>
    <div class="step-pill" id="stepPill"><span id="stepName">যাচাইকরণ</span><b id="stepNum">১</b><span class="chev" id="stepChev">▾</span></div>
    <div class="strip" id="strip"></div>
    <div class="body" id="body"></div>
    <div class="ftr"><span id="st">প্রস্তুত</span><span id="countInfo">সম্পূর্ণ: ০/৫</span></div>
  </div>
  <div class="miniDock" id="miniDock"><span>A</span><span>AL MUHID</span><span id="dockStep" style="background:rgba(255,255,255,.28);padding:2px 9px;border-radius:999px;">১</span></div>`;
  bindChrome();
  renderStrip();
  renderBody();
}

function bindChrome(){
  const wrap=$('wrap'), drag=$('drag');
  if (state.pos.x!==null && state.pos.y!==null){
    const maxX = Math.max(4, window.innerWidth - wrap.offsetWidth - 4);
    const maxY = Math.max(4, window.innerHeight - wrap.offsetHeight - 4);
    const x = Math.max(4, Math.min(maxX, state.pos.x));
    const y = Math.max(4, Math.min(maxY, state.pos.y));
    wrap.style.left=x+'px'; wrap.style.top=y+'px'; wrap.style.right='auto'; wrap.style.bottom='auto';
    state.pos={x:x,y:y}; save();
  }
  window.addEventListener('resize', function(){
    try{
      if (state.minimized) return;
      const r=wrap.getBoundingClientRect();
      if (r.right>window.innerWidth||r.bottom>window.innerHeight||r.left<0||r.top<0){
        wrap.style.left='auto'; wrap.style.top='auto';
        wrap.style.right='12px'; wrap.style.bottom='12px';
        state.pos={x:null,y:null}; save();
      }
    }catch(_){}
  });
  let d=null;
  drag.onpointerdown=function(e){ if (e.target.closest('button,select')) return; const r=wrap.getBoundingClientRect(); d={x:e.clientX-r.left,y:e.clientY-r.top}; try{drag.setPointerCapture(e.pointerId);}catch(_){} };
  drag.onpointermove=function(e){ if (!d) return; const x=Math.max(4,Math.min(window.innerWidth-wrap.offsetWidth-4,e.clientX-d.x)), y=Math.max(4,Math.min(window.innerHeight-wrap.offsetHeight-4,e.clientY-d.y)); wrap.style.left=x+'px'; wrap.style.top=y+'px'; wrap.style.right='auto'; wrap.style.bottom='auto'; state.pos={x:x,y:y}; };
  drag.onpointerup=function(){ if (d){ d=null; save(); } };
  const sb=$('scannerBtn'); if (sb) sb.onclick=function(){ if (state.minimized){ state.minimized=false; save(); wrap.classList.remove('hide'); $('miniDock').classList.remove('show'); } state.view=(state.view==='scanner')?'dashboard':'scanner'; save(); renderStrip(); renderBody(); };
  const sp=$('stepPill'); if (sp) sp.onclick=function(){ if (state.view!=='dashboard') return; state.showSteps=!state.showSteps; save(); renderStrip(); };
  const sy=$('syncBtn'); if (sy) sy.onclick=function(){ state.autoSync=!state.autoSync; save(); paintShell(); if (state.autoSync) syncPortalStep(true); };
  const ts=$('themeSel'); if (ts) ts.onchange=function(e){ state.theme=e.target.value; save(); paintShell(); };
  const zi=$('zoomIn'); if (zi) zi.onclick=function(){ state.scale=Math.min(135,state.scale+10); save(); $('wrap').style.transform='scale('+(state.scale/100)+')'; };
  const zo=$('zoomOut'); if (zo) zo.onclick=function(){ state.scale=Math.max(70,state.scale-10); save(); $('wrap').style.transform='scale('+(state.scale/100)+')'; };
  const mb=$('minBtn'); if (mb) mb.onclick=function(){ state.minimized=!state.minimized; save(); wrap.classList.toggle('hide',state.minimized); $('miniDock').classList.toggle('show',state.minimized); };
  const md=$('miniDock'); if (md) md.onclick=function(){ state.minimized=false; save(); wrap.classList.remove('hide'); md.classList.remove('show'); };
  const cb=$('closeBtn'); if (cb) cb.onclick=function(){ host.remove(); };
  const db=$('diagBtn'); if (db) db.onclick=showDiagnostic;
  const rlb=$('reloadPageBtn'); if (rlb) rlb.onclick=function(){ if (confirm('সম্পূর্ণ পেজ রিফ্রেশ করবেন? আপনার সদস্য ডেটা ও API key সেভ থাকবে।')) { save(); location.reload(); } };
}

function showDiagnostic(){
  const old=sr.querySelector('.diag'); if (old){ old.remove(); return; }
  const comp=getCompleteMemberIndices();
  const keyInfo = state.geminiApiKey ? (state.geminiApiKey.slice(0,4)+'...'+state.geminiApiKey.slice(-4)+' (len='+state.geminiApiKey.replace(/\s/g,'').length+')') : '(empty)';
  const memberLines = [1,2,3,4,5].map(function(i){
    return '#'+i+': complete='+isMemberComplete(i)+' age='+calcAge(state.members[i]?.dob)+' rel='+state.members[i]?.relation+' gender='+state.members[i]?.gender+' marital='+state.members[i]?.marital+' rule='+(state.members[i]?.ruleTag||'-');
  });
  const lines = [
    '=== AL MUHID '+VERSION+' DIAGNOSTIC ===',
    'URL: '+location.href, 'detectedStep: '+detectPageStep(),
    'view: '+state.view+' | showSteps: '+state.showSteps+' | showAddrSet: '+state.showAddrSet,
    'completeMembers: '+JSON.stringify(comp),
    'portalBlocks: '+getPortalMemberBlocks().length,
    'failedSteps: '+JSON.stringify(state.failedSteps),
    'geminiKey: '+keyInfo,
    'workingModel: '+(_workingModel||'(none)'),
    'modelsCached: '+(_modelsCache ? _modelsCache.slice(0,5).join(', ') : '(not yet fetched)'),
    '', '--- Members ---'
  ].concat(memberLines).concat(['', '--- Logs (last 80) ---']).concat(logBuf.slice(-80));
  const text = lines.join('\n');
  const div=document.createElement('div'); div.className='diag';
  div.innerHTML='<button id="diagCopy">📋 COPY ALL</button><button id="diagClose" style="background:#dc2626;margin-left:6px">✕</button><div>'+escapeHtml(text)+'</div>';
  $('wrap').appendChild(div);
  div.querySelector('#diagCopy').onclick=async function(){ try{ await navigator.clipboard.writeText(text); $('st').textContent='✅ Copied!'; }catch(_){ alert(text.slice(0,2500)); } };
  div.querySelector('#diagClose').onclick=function(){ div.remove(); };
}

function renderStrip(){
  const s=$('strip'); if (!s) return;
  if (state.view!=='dashboard' || !state.showSteps){ s.classList.remove('show'); return; }
  s.classList.add('show');
  s.innerHTML=STEPS.map(function(x){
    const fail=state.failedSteps&&state.failedSteps[x.id]?'fail':'';
    return '<button class="sbtn '+(x.noAutofill?'no-autofill':'')+' '+(state.step===x.id?'active':'')+' '+fail+'" data-step="'+x.id+'">'+en2bn(x.id)+'. '+x.name+'</button>';
  }).join('');
  s.querySelectorAll('.sbtn').forEach(function(b){ b.onclick=function(){ state.step=Number(b.dataset.step); save(); goToPortalStep(state.step); paintShell(); }; });
  const ci=$('countInfo'); if (ci) ci.textContent='সম্পূর্ণ: '+en2bn(getCompleteMemberIndices().length)+'/'+en2bn(5);
}

function selectOptionsHtml(arr,sel){
  return arr.map(function(o){
    return '<option value="'+escapeHtml(o)+'" '+(norm(sel)===norm(o)?'selected':'')+'>'+escapeHtml(o)+'</option>';
  }).join('');
}

function renderMemberCard(idx){
  const m=state.members[idx]||emptyMember(idx), age=calcAge(m.dob), complete=isMemberComplete(idx), expanded=state.expandedMember===idx, c=MEMBER_COLORS[idx];
  const stateClass = complete ? 'complete' : 'incomplete';
  const summary = '<div class="mcard-head" data-mexpand="'+idx+'"><div class="mnum" style="background:'+c.main+'">'+en2bn(idx)+'</div><div class="minfo"><div class="mname">'+(m.nameBn||m.nameEn||'<span class="muted">নাম দিন</span>')+'</div><div class="msub">'+(m.relation||'—')+' · '+(m.gender||'—')+(age!==null?' · '+en2bn(age)+' বছর':'')+(m.idNo?' · '+m.idNo.slice(0,4)+'****':'')+'</div></div><div class="mstatus">'+(complete?'✅':'⚠')+'</div><div class="mchev">▸</div></div>';
  if (!expanded) return '<div class="mcard '+stateClass+'" data-mcard="'+idx+'">'+summary+'</div>';
  const warnHtml = m.idWarning ? '<div class="idwarn">⚠ '+escapeHtml(m.idWarning)+'</div>' : '';
  const editor =
    '<div class="mcard-body">' + warnHtml +
    '<div class="grid2">' +
      '<div class="fbox"><label>সম্পর্ক</label><select data-mf="'+idx+':relation">'+selectOptionsHtml([''].concat(RELATION_OPTS),m.relation)+'</select></div>' +
      '<div class="fbox"><label>লিঙ্গ</label><select data-mf="'+idx+':gender">'+selectOptionsHtml(['','নারী','পুরুষ'],m.gender)+'</select></div>' +
      '<div class="fbox"><label>নাম (বাংলা)</label><input data-mf="'+idx+':nameBn" value="'+escapeHtml(m.nameBn||'')+'"/></div>' +
      '<div class="fbox"><label>নাম (ইংরেজি)</label><input data-mf="'+idx+':nameEn" value="'+escapeHtml(m.nameEn||'')+'"/></div>' +
      '<div class="fbox"><label>পরিচয়পত্রের ধরন</label><select data-mf="'+idx+':idType"><option value="1" '+(m.idType==='1'?'selected':'')+'>জাতীয় পরিচিতি (NID)</option><option value="2" '+(m.idType==='2'?'selected':'')+'>জন্মনিবন্ধন</option></select></div>' +
      '<div class="fbox '+(m.idWarning?'warn':'')+'"><label>আইডি নম্বর</label><input data-mf="'+idx+':idNo" inputmode="numeric" value="'+escapeHtml(m.idNo||'')+'"/></div>' +
      '<div class="fbox"><label>জন্ম তারিখ</label><input data-mf="'+idx+':dob" placeholder="DD/MM/YYYY" value="'+escapeHtml(m.dob||'')+'"/></div>' +
      '<div class="fbox"><label>বৈবাহিক অবস্থা</label><select data-mf="'+idx+':marital">'+selectOptionsHtml([''].concat(MARITAL_OPTS),m.marital)+'</select></div>' +
      '<div class="fbox"><label>ধর্ম</label><select data-mf="'+idx+':religion">'+selectOptionsHtml([''].concat(RELIGION_OPTS),m.religion)+'</select></div>' +
      '<div class="fbox"><label>পিতার নাম (বাংলা)</label><input data-mf="'+idx+':fatherBn" value="'+escapeHtml(m.fatherBn||'')+'"/></div>' +
      '<div class="fbox"><label>পিতার নাম (ইংরেজি)</label><input data-mf="'+idx+':fatherEn" value="'+escapeHtml(m.fatherEn||'')+'"/></div>' +
      '<div class="fbox"><label>মাতার নাম (বাংলা)</label><input data-mf="'+idx+':motherBn" value="'+escapeHtml(m.motherBn||'')+'"/></div>' +
      '<div class="fbox"><label>মাতার নাম (ইংরেজি)</label><input data-mf="'+idx+':motherEn" value="'+escapeHtml(m.motherEn||'')+'"/></div>' +
    '</div>' +
    '<div class="rulebox"><h4>৬টি শর্ত/ম্যানুয়াল ঘর — '+escapeHtml(m.ruleTag||'রুল অপেক্ষমাণ')+'</h4><div class="grid2">' +
      '<div class="fbox"><label>পড়তে/লিখতে পারেন</label><select data-mf="'+idx+':literacy">'+selectOptionsHtml([''].concat(LIT_OPTS),m.literacy)+'</select></div>' +
      '<div class="fbox"><label>শিক্ষাগত যোগ্যতা</label><select data-mf="'+idx+':education">'+selectOptionsHtml([''].concat(EDU_OPTS),m.education)+'</select></div>' +
      '<div class="fbox"><label>বর্তমানে শিক্ষার্থী?</label><select data-mf="'+idx+':isStudent">'+selectOptionsHtml(['','হ্যাঁ','না'],m.isStudent)+'</select></div>' +
      '<div class="fbox"><label>জীবিকা/পেশা</label><select data-mf="'+idx+':job">'+selectOptionsHtml([''].concat(JOB_OPTS),m.job)+'</select></div>' +
      '<div class="fbox"><label>স্বাস্থ্য অবস্থা</label><select data-mf="'+idx+':health">'+selectOptionsHtml([''].concat(HEALTH_OPTS),m.health)+'</select></div>' +
      '<div class="fbox"><label>বাৎসরিক আয় (টাকায়)</label><select data-mf="'+idx+':income">'+selectOptionsHtml([''].concat(INCOME_OPTS),m.income)+'</select></div>' +
    '</div></div>' +
    '<div class="row between"><button class="chip" data-mauto="'+idx+'">✓ Auto Fill (ধাপ ৮)</button><button class="chip" data-mreset="'+idx+'">↻ Reset</button></div></div>';
  return '<div class="mcard expanded '+stateClass+'" data-mcard="'+idx+'" style="border-left-color:'+c.main+'">'+summary+editor+'</div>';
}

function renderScanner(){
  const body=$('body'); if (!body) return;
  body.classList.remove('hide');
  const hasImg=!!state.scanImageBase64, scanning=!!state.scanning;
  let summary='';
  if (state.scanResult){
    const list=parseOcrText(state.scanResult);
    if (list.length){
      summary='<div class="scan-summary">';
      list.forEach(function(m,i){
        summary += '<div class="srow"><span class="snum">'+en2bn(i+1)+'</span><span>'+escapeHtml(m.nameBn||m.nameEn||'—')+' → MEMBER-'+en2bn(m.memberIndex||i+1)+'</span></div>';
      });
      summary+='</div>';
    }
  }
  const previewHtml = hasImg
    ? '<img src="data:image/jpeg;base64,'+state.scanImageBase64+'"/>'
    : '<div class="preview-placeholder">📷 ক্যামেরা বা 🖼️ গ্যালারি থেকে<br/>NID / জন্মনিবন্ধন সনদের ছবি নিন</div>';
  body.innerHTML =
    '<div class="card scanner-card"><div class="lbl">🔑 Gemini API Key</div>' +
      '<input id="geminiKeyInput" class="key-input" type="text" placeholder="AQ. ... অথবা AIzaSy..." value="'+escapeHtml(state.geminiApiKey||'')+'"/>' +
      '<div class="row"><button class="chip" id="saveKeyBtn">💾 সেভ</button><button class="chip" id="deleteKeyBtn">🗑️ মুছুন</button><span class="meta" id="keyStatus">'+(state.geminiApiKey?'✅ সেভ করা আছে':'⚠ সেভ করা নেই')+'</span></div>' +
    '</div>' +
    '<div class="card scanner-card"><div class="lbl">📸 ছবি প্রিভিউ</div>' +
      '<div class="preview-box '+(hasImg?'has-img':'')+'">'+previewHtml+'</div>' +
      '<div class="grid2"><button class="btn-upload" id="cameraBtn">📷 ক্যামেরা</button><button class="btn-upload" id="galleryBtn">🖼️ গ্যালারি</button></div>' +
      '<input type="file" id="cameraInput" accept="image/*" capture="environment" hidden/>' +
      '<input type="file" id="galleryInput" accept="image/*" hidden/>' +
    '</div>' +
    '<div class="card scanner-card"><div class="grid3">' +
      '<button class="btn-action primary" id="scanBtn" '+((!hasImg||scanning)?'disabled':'')+'>'+(scanning?'⏳...':'🔍 স্ক্যান')+'</button>' +
      '<button class="btn-action" id="refreshScanBtn" '+(scanning?'disabled':'')+'>🔄 রিফ্রেশ</button>' +
      '<button class="btn-action danger" id="deleteScanBtn" '+(scanning?'disabled':'')+'>🗑️ মুছুন</button>' +
    '</div>' +
    '<div class="scan-status '+(scanning?'scanning':'')+'" id="scanStatus">'+escapeHtml(state.scanStatus||'প্রস্তুত')+'</div>' +
    summary +
    '</div>' +
    '<div class="card"><button class="bigbtn" id="closeScanBtn">✅ ড্যাশবোর্ডে ফিরুন</button></div>';
  bindScannerEvents();
}

function bindScannerEvents(){
  const ki=$('geminiKeyInput'), sk=$('saveKeyBtn'), dk=$('deleteKeyBtn'), cb=$('cameraBtn'), gb=$('galleryBtn'), ci=$('cameraInput'), gi=$('galleryInput'), sb=$('scanBtn'), rb=$('refreshScanBtn'), db=$('deleteScanBtn'), cl=$('closeScanBtn');
  if (sk) sk.onclick=function(){
    const clean = (ki.value||'').replace(/[\u200b\u200c\u200d\s]/g,'').trim();
    state.geminiApiKey=clean; _modelsCache=null; _workingModel=null; save();
    const ks=$('keyStatus');
    if (ks) ks.textContent = clean ? ('✅ সেভ ('+clean.slice(0,4)+'...'+clean.slice(-4)+' · '+clean.length+')') : '⚠ খালি';
    $('st').textContent = clean ? 'API key সেভ হয়েছে' : 'API key খালি';
    if (ki) ki.value = clean;
  };
  if (dk) dk.onclick=function(){ state.geminiApiKey=''; _modelsCache=null; _workingModel=null; save(); renderBody(); $('st').textContent='API key মুছে ফেলা হয়েছে'; };
  if (cb) cb.onclick=function(){ ci&&ci.click(); };
  if (gb) gb.onclick=function(){ gi&&gi.click(); };
  const handleFile=async function(file){
    if (!file) return;
    try{
      state.scanStatus='⏳ ছবি প্রসেস হচ্ছে...'; save(); const st=$('scanStatus'); if (st) st.textContent=state.scanStatus;
      const res=await compressImage(file);
      state.scanImageBase64=res.base64; state.scanResult=''; state.scanStatus='✅ ছবি প্রস্তুত — এখন স্ক্যান চাপুন'; save(); renderBody();
    }catch(e){ state.scanStatus='❌ '+e.message; save(); const st=$('scanStatus'); if (st) st.textContent=state.scanStatus; }
  };
  if (ci) ci.onchange=function(e){ handleFile(e.target.files && e.target.files[0]); };
  if (gi) gi.onchange=function(e){ handleFile(e.target.files && e.target.files[0]); };
  if (sb) sb.onclick=async function(){
    if (!state.geminiApiKey){ $('scanStatus').textContent='❌ আগে API key সেভ করুন'; return; }
    if (!state.scanImageBase64){ $('scanStatus').textContent='❌ আগে ছবি দিন'; return; }
    state.scanning=true; state.scanStatus='⏳ Gemini-তে পাঠানো হচ্ছে...'; save(); renderBody();
    try{
      const text=await callGeminiVision(state.scanImageBase64);
      state.scanResult=text;
      const list=parseOcrText(text);
      if (!list.length){ state.scanStatus='⚠ স্ক্যান হয়েছে কিন্তু সদস্য পাওয়া যায়নি'; state.scanning=false; save(); renderBody(); return; }
      list.forEach(function(o,i){
        const k=Math.max(1,Math.min(5,o.memberIndex||i+1));
        const merged=Object.assign({},state.members[k]);
        Object.keys(o).forEach(function(key){ const val=o[key]; if (val!==''&&val!==undefined&&val!==null) merged[key]=val; });
        state.members[k]=merged;
      });
      postProcessScannedMembers();
      for (let i=1;i<=5;i++){ applyMemberRules(i); state.applied[i]=isMemberComplete(i); }
      applyChildParentFallback();
      state.scanStatus='✅ '+list.length+' জন সদস্য সফলভাবে লোড হয়েছে';
      state.scanning=false; save(); renderBody();
      await sleep(1500);
      state.view='dashboard'; state.expandedMember=1; save(); renderStrip(); renderBody();
      $('st').textContent='📷 স্ক্যান সম্পন্ন — '+list.length+' জন সদস্য লোড';
    }catch(e){ state.scanStatus='❌ '+e.message; state.scanning=false; save(); renderBody(); $('st').textContent='স্ক্যান ব্যর্থ'; }
  };
  if (rb) rb.onclick=function(){ state.scanImageBase64=''; state.scanResult=''; state.scanStatus='প্রিভিউ রিফ্রেশ হয়েছে'; save(); renderBody(); };
  if (db) db.onclick=function(){ if (!confirm('ছবি ও রেজাল্ট মুছে ফেলবেন?')) return; state.scanImageBase64=''; state.scanResult=''; state.scanStatus='সব মুছে ফেলা হয়েছে'; save(); renderBody(); };
  if (cl) cl.onclick=function(){ state.view='dashboard'; save(); renderStrip(); renderBody(); };
}

function renderDashboard(){
  const body=$('body'); if (!body) return;
  const s=STEPS[Math.max(1,Math.min(11,state.step||1))-1]||STEPS[0];
  body.classList.remove('hide');
  let html='<div class="card">';
  if (s.noAutofill){
    html+='<div class="warn-banner">⚠ "'+escapeHtml(s.name)+'" ধাপে অটোফিল নিষিদ্ধ (লাল মার্ক)।</div><button class="bigbtn state-error" id="bigBtn">ব্লক! এই ধাপে অটোফিল হবে না</button>';
  } else {
    html+='<button class="bigbtn sync-btn" id="autoSyncAllBtn">🚀 অটো-সিংক (সব ধাপ ১→৯ অটোফিল)</button><button class="bigbtn" id="bigBtn">⚡ এই ধাপ ('+escapeHtml(s.name)+') ফিল করুন</button>';
  }
  html+='</div>';
  html+='<div class="card"><div class="lbl">📱 ধাপ ২ — খানাপ্রধানের মোবাইল নম্বর</div><input id="wMobile" class="mobile-input" inputmode="tel" placeholder="01XXXXXXXXX" value="'+escapeHtml(state.area.mobile||'')+'"/></div>';
  html+='<div class="card"><div class="between row"><span class="lbl">📋 ঠিকানা ও ক্রাইটেরিয়া</span><button class="chip" id="toggleAddrSet">'+(state.showAddrSet?'▴ লুকান':'▾ দেখান')+'</button></div>';
  if (state.showAddrSet){
    html+='<div class="grid2">';
    html+='<div class="fbox"><label>ওয়ার্ড নং</label><input id="cWard" value="'+escapeHtml(state.area.ward||'')+'"/></div>';
    html+='<div class="fbox"><label>বাড়ি নং / গ্রাম</label><input id="cVillage" value="'+escapeHtml(state.area.village||'')+'"/></div>';
    html+='<div class="fbox"><label>পোস্ট কোড</label><input id="cPost" value="'+escapeHtml(state.area.post||'')+'"/></div>';
    html+='<div class="fbox"><label>বিভাগ</label><input id="cDiv" value="'+escapeHtml(state.area.div||'')+'"/></div>';
    html+='<div class="fbox"><label>জেলা</label><input id="cDist" value="'+escapeHtml(state.area.dist||'')+'"/></div>';
    html+='<div class="fbox"><label>উপজেলা</label><input id="cUpazila" value="'+escapeHtml(state.area.upazila||'')+'"/></div>';
    html+='<div class="fbox"><label>সাব লোকেশন</label><input id="cSubLoc" value="'+escapeHtml(state.area.subLoc||'')+'"/></div>';
    html+='<div class="fbox"><label>পৌরসভা</label><input id="cPourashava" value="'+escapeHtml(state.area.pourashava||'')+'"/></div>';
    html+='<div class="fbox"><label>ব্যাংক</label><input id="cBank" value="'+escapeHtml(state.area.bank||'')+'"/></div>';
    html+='<div class="fbox"><label>শাখা</label><input id="cBranch" value="'+escapeHtml(state.area.branch||'')+'"/></div>';
    html+='</div>';
  }
  html+='</div>';
  html+='<div class="card member-dashboard"><div class="between row"><span class="lbl">👥 সদস্য ড্যাশবোর্ড ('+en2bn(getCompleteMemberIndices().length)+'/'+en2bn(5)+' সম্পূর্ণ)</span><div class="row"><button class="chip" id="parseOcrBtn">OCR Apply</button><button class="chip" id="promptBtn">Prompt কপি</button><button class="chip" id="clearOcrBtn">🧹 Clear</button></div></div>';
  html+='<textarea id="ocrBox" placeholder="[MEMBER-1]...[/MEMBER-1] অথবা JSON পেস্ট করুন">'+escapeHtml(state.ocrRaw||'')+'</textarea>';
  for (let i=1;i<=5;i++) html+=renderMemberCard(i);
  html+='</div>';
  body.innerHTML=html;
  bindDashboardEvents();
}

function bindDashboardEvents(){
  const body=$('body'); if (!body) return;
  if ($('bigBtn')) $('bigBtn').onclick=runCurrentAutofill;
  if ($('autoSyncAllBtn')) $('autoSyncAllBtn').onclick=autoSyncAll;
  const wm=$('wMobile');
  if (wm){ wm.oninput=function(){ state.area.mobile=wm.value.trim(); save(); }; wm.onchange=function(){ state.area.mobile=wm.value.replace(/[^\d+]/g,''); save(); }; }
  const ob=$('ocrBox'); if (ob) ob.oninput=function(){ state.ocrRaw=ob.value; save(); };
  const co=$('clearOcrBtn'); if (co) co.onclick=function(){ state.ocrRaw=''; save(); renderBody(); $('st').textContent='OCR বক্স ক্লিয়ার'; };
  if ($('parseOcrBtn')) $('parseOcrBtn').onclick=function(){
    const list=parseOcrText(ob.value); if (!list.length){ $('st').textContent='কোনো সদস্য পাওয়া যায়নি'; return; }
    list.forEach(function(o,i){
      const k=Math.max(1,Math.min(5,o.memberIndex||i+1));
      const merged=Object.assign({},state.members[k]);
      Object.keys(o).forEach(function(key){ const val=o[key]; if (val!==''&&val!==undefined&&val!==null) merged[key]=val; });
      state.members[k]=merged; applyMemberRules(k); state.applied[k]=isMemberComplete(k);
    });
    applyChildParentFallback(); save(); renderStrip(); renderBody(); $('st').textContent=list.length+' জন সদস্য লোড ও রুল প্রয়োগ';
  };
  if ($('promptBtn')) $('promptBtn').onclick=function(){ copyText(GEMINI_PROMPT); $('st').textContent='Gemini Prompt কপি হয়েছে'; };
  const tgAdd=$('toggleAddrSet');
  if (tgAdd) tgAdd.onclick=function(){ state.showAddrSet=!state.showAddrSet; save(); renderBody(); };
  const bindArea=function(id,key){
    const el=$(id); if (!el) return;
    el.oninput=function(){ state.area[key]=el.value; save(); };
    el.onchange=function(){ state.area[key]=el.value.trim(); save(); };
  };
  bindArea('cWard','ward'); bindArea('cVillage','village'); bindArea('cPost','post');
  bindArea('cDiv','div'); bindArea('cDist','dist'); bindArea('cUpazila','upazila');
  bindArea('cSubLoc','subLoc'); bindArea('cPourashava','pourashava');
  bindArea('cBank','bank'); bindArea('cBranch','branch');
  body.querySelectorAll('[data-mexpand]').forEach(function(el){ el.onclick=function(){ const idx=+el.dataset.mexpand; state.expandedMember=(state.expandedMember===idx)?null:idx; save(); renderBody(); }; });
  body.querySelectorAll('[data-mf]').forEach(function(el){
    const parts=el.dataset.mf.split(':'), idx=+parts[0], key=parts[1];
    if (el.tagName==='SELECT'){
      el.onchange=function(){
        let v=el.value.trim();
        if (key==='dob') v=normalizeDob(el.value);
        state.members[idx][key]=v;
        if (key==='isStudent'&&v==='হ্যাঁ') state.members[idx].job='ছাত্র/ছাত্রী';
        applyMemberRules(idx); applyChildParentFallback(); save(); renderStrip(); renderBody();
      };
    } else {
      el.oninput=function(){ state.members[idx][key]=el.value; if (key==='idNo') analyzeMemberId(state.members[idx]); save(); };
      el.onchange=function(){
        let v=el.value.trim();
        if (key==='dob') v=normalizeDob(v);
        state.members[idx][key]=v;
        applyMemberRules(idx); applyChildParentFallback(); save(); renderStrip(); renderBody();
      };
    }
  });
  body.querySelectorAll('[data-mauto]').forEach(function(el){
    el.onclick=async function(){
      const idx=+el.dataset.mauto; applyMemberRules(idx);
      const c=await fillStep8(idx);
      $('st').textContent='সদস্য '+en2bn(idx)+' — '+c+'টি ফিল্ড বসেছে';
    };
  });
  body.querySelectorAll('[data-mreset]').forEach(function(el){
    el.onclick=function(){
      const idx=+el.dataset.mreset;
      state.members[idx]=emptyMember(idx); state.applied[idx]=false;
      save(); renderStrip(); renderBody(); $('st').textContent='সদস্য '+en2bn(idx)+' রিসেট হয়েছে';
    };
  });
}

function renderBody(){
  const body=$('body'); if (!body) return;
  const s=STEPS[Math.max(1,Math.min(11,state.step||1))-1]||STEPS[0];
  if ($('stepName')) $('stepName').textContent=s.name;
  if ($('stepNum')) $('stepNum').textContent=en2bn(state.step);
  if ($('dockStep')) $('dockStep').textContent=en2bn(state.step);
  if ($('stepChev')) $('stepChev').textContent=state.showSteps?'▴':'▾';
  body.classList.toggle('hide',state.minimized); if (state.minimized) return;
  if (state.view==='scanner') renderScanner(); else renderDashboard();
}

async function autoSyncAll(){
  const btn=$('autoSyncAllBtn'); if (btn){ btn.className='bigbtn state-success'; btn.textContent='⏳ অটো-সিংক চলছে...'; }
  for (let i=1;i<=5;i++) applyMemberRules(i); applyChildParentFallback(); save();
  state.failedSteps={}; let total=0;
  for (let s=1;s<=9;s++){
    if (s===3) continue;
    $('st').textContent='⏳ ধাপ '+en2bn(s)+' অটোফিল...'; goToPortalStep(s); await sleep(350);
    state.step=s; save(); renderStrip(); renderBody();
    let n=0, err='';
    try{
      if (s===1) n=await fillStep1(); else if (s===2) n=await fillStep2(); else if (s===4) n=await fillStep4();
      else if (s===5) n=await fillStep5(); else if (s===6) n=await fillStep6(); else if (s===7) n=await fillStep7();
      else if (s===8) n=await fillStep8(0); else if (s===9) n=await fillPortalStep9();
    }catch(e){ err=e.message; }
    total+=n||0; if ((n||0)===0||err) state.failedSteps[s]=err||'০ ফিল্ড ফিল হয়েছে'; else delete state.failedSteps[s];
    save(); renderStrip(); await sleep(280);
  }
  paintShell();
  const firstFail=Object.keys(state.failedSteps)[0];
  if (firstFail){ state.step=Number(firstFail); save(); goToPortalStep(state.step); paintShell(); $('st').textContent='⚠ ধাপ '+en2bn(firstFail)+' ব্যর্থ — ম্যানুয়ালি যাচাই করুন'; }
  else { state.step=9; save(); goToPortalStep(9); paintShell(); $('st').textContent='✅ অটো-সিংক সম্পন্ন (মোট '+total+'টি ফিল্ড)'; }
}

async function runCurrentAutofill(){
  const s=STEPS[Math.max(1,Math.min(11,state.step||1))-1]||STEPS[0], btn=$('bigBtn'); if (!btn) return;
  if (s.noAutofill){ btn.className='bigbtn state-error'; btn.textContent='ব্লক! এই ধাপে অটোফিল নিষিদ্ধ'; return; }
  btn.className='bigbtn'; btn.textContent='⏳ ফিল হচ্ছে...';
  try{
    if (state.step===8) for (let i=1;i<=5;i++) applyMemberRules(i);
    applyChildParentFallback(); let n=0, err='';
    try{
      if (state.step===1) n=await fillStep1(); else if (state.step===2) n=await fillStep2(); else if (state.step===4) n=await fillStep4();
      else if (state.step===5) n=await fillStep5(); else if (state.step===6) n=await fillStep6(); else if (state.step===7) n=await fillStep7();
      else if (state.step===8) n=await fillStep8(0); else if (state.step===9) n=await fillPortalStep9();
    }catch(e){ err=e.message; }
    if (n>0&&!err){ delete state.failedSteps[state.step]; btn.className='bigbtn state-success'; btn.textContent='সফল! '+s.name+' — '+n+'টি ফিল্ড'; $('st').textContent='ধাপ '+en2bn(state.step)+' সম্পন্ন'; }
    else { state.failedSteps[state.step]=err||'কোনো ফিল্ড মেলেনি'; btn.className='bigbtn state-error'; btn.textContent='ব্যর্থ! এই ধাপ ম্যানুয়ালি যাচাই করুন'; $('st').textContent='⚠ ধাপ '+en2bn(state.step)+' ব্যর্থ'; }
    save(); renderStrip();
  }catch(e){ state.failedSteps[state.step]=e.message; save(); btn.className='bigbtn state-error'; btn.textContent='ত্রুটি: '+e.message; renderStrip(); }
}

let lastStep=0;
function syncPortalStep(force){
  if (!state.autoSync&&!force) return;
  const cur=detectPageStep();
  if (cur&&cur!==lastStep){ lastStep=cur; state.step=cur; save(); paintShell(); }
}

window.__AL_MUHID_DEBUG = function(){ console.log('STATE',state); console.log('complete',getCompleteMemberIndices()); return 'debug printed'; };
document.body.appendChild(host);
paintShell();
syncPortalStep(true);

setInterval(function(){
  state.elapsed=(state.elapsed||0)+1; save();
  const tm=$('tm'); if (tm) tm.textContent=String(Math.floor(state.elapsed/60)).padStart(2,'0')+':'+String(state.elapsed%60).padStart(2,'0');
  if (state.autoSync) syncPortalStep();
},1000);

try{ new MutationObserver(function(){ syncPortalStep(); }).observe(document.body,{childList:true,subtree:true,attributes:true,attributeFilter:['class','aria-selected']}); }catch(_){}
})();
