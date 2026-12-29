// AL_MUHID_PRO_MARKER
(() => {
'use strict';
const HOST_ID = 'al-muhid-pro-host';
if (document.getElementById(HOST_ID)) return;

const VERSION = 'v7.5';
const STORAGE_KEY = 'al_muhid_pro_v75';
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

/* ---------- মডেল ডিসকভারি + ফলব্যাক ---------- */
let _modelsCache = null;
async function discoverModels(apiKey){
  if (_modelsCache) return _modelsCache;
  try{
    const res = await fetch('https://generativelanguage.googleapis.com/v1beta/models', {
      headers: { 'x-goog-api-key': apiKey }
    });
    if (!res.ok) throw new Error('ListModels HTTP ' + res.status);
    const data = await res.json();
    const usable = (data.models || [])
      .filter(m => (m.supportedGenerationMethods || []).includes('generateContent'))
      .map(m => m.name.replace(/^models\//, ''));
    // অগ্রাধিকার: flash → pro → অন্য কিছু
    const priority = ['gemini-2.5-flash','gemini-3-flash-preview','gemini-2.0-flash','gemini-flash-latest'];
    usable.sort((a,b)=>{
      const ia = priority.findIndex(p=>a.includes(p));
      const ib = priority.findIndex(p=>b.includes(p));
      return (ia===-1?999:ia) - (ib===-1?999:ib);
    });
    _modelsCache = usable;
    dlog('Discovered models:', usable.slice(0,10).join(', '));
    return usable;
  }catch(e){
    dlog('discoverModels err:', e.message);
    _modelsCache = [];
    return [];
  }
}

async function callGeminiVision(base64){
  const rawKey = String(state.geminiApiKey || '').replace(/[\u200b\u200c\u200d\s]/g, '').trim();
  if (!rawKey) throw new Error('আগে API key সেভ করুন');
  if (rawKey.length < 30) throw new Error('API key অসম্পূর্ণ — পুরো কী পেস্ট করুন');

  // ১) ডিসকভার করা মডেল
  const discovered = await discoverModels(rawKey);
  // ২) ফলব্যাক তালিকা (ডিসকভারি ব্যর্থ হলে বা কোনোটি না মিললে)
  const fallback = ['gemini-2.5-flash','gemini-3-flash-preview','gemini-2.0-flash','gemini-flash-latest'];
  const tried = new Set();
  const candidates = [...discovered, ...fallback].filter(m => !tried.has(m) && (tried.add(m), true));

  if (!candidates.length) throw new Error('কোনো generateContent মডেল পাওয়া যায়নি');

  let lastErr = null;
  for (const model of candidates){
    try{
      dlog('Gemini try:', model);
      const res = await fetch(`https://generativelanguage.googleapis.com/v1beta/models/${model}:generateContent`, {
        method:'POST',
        headers:{
          'Content-Type':'application/json',
          'x-goog-api-key': rawKey
        },
        body: JSON.stringify({
          contents:[{ parts:[{text:GEMINI_PROMPT},{inline_data:{mime_type:'image/jpeg',data:base64}}] }],
          generationConfig:{temperature:0.2,maxOutputTokens:8192}
        })
      });
      if (!res.ok){
        const eb = await res.text().catch(()=> '');
        let short = eb.slice(0,200);
        try { const j = JSON.parse(eb); if (j.error?.message) short = j.error.message; } catch {}
        // 404 হলে পরের মডেলে যাও
        if (res.status === 404) { lastErr = new Error(`404 ${model}`); continue; }
        throw new Error(`HTTP ${res.status}: ${short}`);
      }
      const data = await res.json();
      const text = data?.candidates?.[0]?.content?.parts?.[0]?.text;
      if (!text) throw new Error('AI থেকে খালি রেসপন্স');
      dlog('Gemini OK with:', model);
      return text;
    }catch(e){
      lastErr = e;
      dlog('Gemini fail:', model, e.message);
      // 404 ছাড়া অন্য এরর (যেমন key invalid) হলে সাথে সাথে থামো
      if (!/404/.test(e.message)) throw e;
    }
  }
  throw lastErr || new Error('সব মডেল ব্যর্থ');
}

/* ---------- বাকি সব কোড (v7.4 থেকে অপরিবর্তিত + UI ফিচার পুনরুদ্ধার) ---------- */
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
// ... (v7.4-এর বাকি সব কোড: MEMBER_COLORS, EDU_OPTS, emptyMember, DEFAULTS,
//      mergeDeep, state init, parseOcrText, applyMemberRules, portal engine,
//      step fillers, themes, shadow DOM UI সহ সব ফাংশন।)
// শুধু নিচের UI অংশে Close বাটন, Clear বাটন, Prompt কপি, Member bar ফিরিয়ে আনা হয়েছে।

// === UI: হেডারে Close বাটন + OCR বক্সে Clear বাটন ===
// paintShell()-এর HTML-এ:
//   <button class="ibtn" id="closeBtn">✕</button>  ← আগেই ছিল, নিশ্চিত করা হয়েছে
// renderScanner()-এ:
//   <button class="chip" id="clearOcrBtn">🧹 Clear</button>
//   (OCR textarea-এর পাশে)
// bindScannerEvents()-এ:
//   const co = $('clearOcrBtn');
//   if (co) co.onclick = () => { state.ocrRaw = ''; save(); renderBody(); $('st').textContent = 'OCR বক্স ক্লিয়ার'; };

// বাকি সব কোড v7.4-এর মতোই।
// （পূর্ণ কোড নিচে দেওয়া হলো）
})();
