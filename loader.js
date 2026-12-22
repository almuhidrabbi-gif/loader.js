(() => {
'use strict';
const ROOT_ID='al-muhid-pro-root';
document.getElementById(ROOT_ID)?.remove();
document.getElementById('al-muhid-pro-style')?.remove();
const style=document.createElement('style');
style.id='al-muhid-pro-style';
style.textContent=`
#${ROOT_ID}{position:fixed;right:10px;bottom:10px;width:min(460px,96vw);max-height:92vh;z-index:999999;overflow-y:auto;border-radius:20px;box-shadow:0 20px 50px rgba(0,0,0,.45);font-family:"Segoe UI",system-ui,sans-serif;color:#0f172a;background:var(--wallpaper,radial-gradient(circle at 12% 12%,#bae6fd,#ddd6fe 46%,#fce7f3 95%));padding:8px;box-sizing:border-box}
#${ROOT_ID} *{box-sizing:border-box;font-family:inherit}
#${ROOT_ID}[data-theme="iphone-dark"]{--bg:rgba(15,23,42,.86);--panel:rgba(30,41,59,.88);--border:rgba(255,255,255,.2);--text:#f8fafc;--muted:#cbd5e1;--accent:#38bdf8;--accent-2:#818cf8;--btn-bg:rgba(51,65,85,.9);--btn-text:#f8fafc;--wallpaper:radial-gradient(circle at 15% 15%,#0f172a,#1e1b4b 55%,#020617 100%)}
#${ROOT_ID}[data-theme="iphone-light"]{--bg:rgba(255,255,255,.75);--panel:rgba(255,255,255,.9);--border:rgba(15,23,42,.15);--text:#0f172a;--muted:#334155;--accent:#007aff;--accent-2:#5ac8fa;--btn-bg:rgba(255,255,255,.95);--btn-text:#0f172a;--wallpaper:radial-gradient(circle at 10% 10%,#bae6fd,#ddd6fe 45%,#fce7f3 95%)}
#${ROOT_ID}[data-theme="win11"]{--bg:rgba(243,243,243,.9);--panel:rgba(255,255,255,.92);--border:rgba(0,0,0,.12);--text:#1c1c1c;--muted:#525252;--accent:#0067c0;--accent-2:#0099bc;--btn-bg:rgba(255,255,255,.96);--btn-text:#1c1c1c;--wallpaper:linear-gradient(135deg,#c7e0f4,#e5e7eb 50%,#d8e6f8)}
#${ROOT_ID}[data-theme="aurora"]{--bg:rgba(12,20,38,.88);--panel:rgba(19,32,56,.9);--border:rgba(45,212,191,.36);--text:#ecfeff;--muted:#99f6e4;--accent:#2dd4bf;--accent-2:#a855f7;--btn-bg:rgba(20,184,166,.28);--btn-text:#ecfeff;--wallpaper:radial-gradient(circle at 80% 10%,#0d9488,#1e1b4b 50%,#020617 95%)}
#${ROOT_ID}[data-theme="emerald"]{--bg:rgba(6,78,59,.5);--panel:rgba(255,255,255,.88);--border:rgba(167,243,208,.5);--text:#022c22;--muted:#064e3b;--accent:#059669;--accent-2:#10b981;--btn-bg:rgba(236,253,245,.92);--btn-text:#022c22;--wallpaper:linear-gradient(135deg,#a7f3d0,#d1fae5 50%,#6ee7b7)}
#${ROOT_ID}[data-theme="sunset"]{--bg:rgba(255,247,237,.8);--panel:rgba(255,255,255,.9);--border:rgba(251,146,60,.45);--text:#431407;--muted:#7c2d12;--accent:#ea580c;--accent-2:#db2777;--btn-bg:rgba(255,237,213,.95);--btn-text:#431407;--wallpaper:linear-gradient(135deg,#fed7aa,#fecdd3 55%,#fde68a)}
#${ROOT_ID} .al-widget{background:var(--bg);color:var(--text);border:1px solid var(--border);border-radius:18px;overflow:hidden;backdrop-filter:blur(18px)}
#${ROOT_ID} .al-header{display:flex;flex-wrap:wrap;justify-content:space-between;align-items:center;gap:6px;padding:8px 10px;background:var(--panel);border-bottom:1px solid var(--border)}
#${ROOT_ID} .brand{display:flex;align-items:center;gap:6px;font-weight:800;font-size:15px}
#${ROOT_ID} .brand-badge{padding:2px 7px;border-radius:999px;font-size:10px;color:#fff;background:linear-gradient(135deg,var(--accent),var(--accent-2))}
#${ROOT_ID} .controls{display:flex;flex-wrap:wrap;gap:4px;align-items:center}
#${ROOT_ID} .btn{border:1px solid var(--border);background:var(--btn-bg);color:var(--btn-text);padding:5px 9px;border-radius:9px;cursor:pointer;font-weight:600;font-size:11.5px}
#${ROOT_ID} .btn-primary{background:linear-gradient(135deg,var(--accent),var(--accent-2));color:#fff;border-color:transparent}
#${ROOT_ID} .btn-danger{background:#dc2626;color:#fff;border-color:transparent}
#${ROOT_ID} .btn-success{background:#059669;color:#fff;border-color:transparent}
#${ROOT_ID} .btn-lg{font-size:15px;line-height:1;padding:3px 8px;font-weight:800}
#${ROOT_ID} select.theme-select{border:1px solid var(--border);background:var(--btn-bg);color:var(--btn-text);padding:4px 6px;border-radius:8px;font-weight:600;font-size:11px}
#${ROOT_ID} .tabs{display:flex;justify-content:space-between;align-items:center;padding:6px 10px 0;gap:6px}
#${ROOT_ID} .tab-group{display:flex;gap:4px}
#${ROOT_ID} .tab{padding:5px 9px;border-radius:9px 9px 0 0;border:1px solid var(--border);border-bottom:none;background:transparent;color:var(--muted);font-weight:700;font-size:11px;cursor:pointer}
#${ROOT_ID} .tab.active{background:var(--panel);color:var(--text);border-color:var(--accent)}
#${ROOT_ID} .active-step-pill{display:flex;align-items:center;gap:6px;padding:4px 10px;border-radius:999px;background:linear-gradient(135deg,var(--accent),var(--accent-2));color:#fff;font-weight:800;font-size:11px}
#${ROOT_ID} .active-step-num{font-size:17px;line-height:1;padding:1px 7px;border-radius:999px;background:rgba(255,255,255,.26)}
#${ROOT_ID} .step-strip{display:grid;grid-template-columns:repeat(4,minmax(0,1fr));gap:4px;padding:6px 8px;background:var(--panel);border-top:1px solid var(--border);border-bottom:1px solid var(--border)}
#${ROOT_ID} .step-btn{padding:5px 3px;border-radius:8px;border:1px solid var(--border);background:var(--btn-bg);color:var(--text);font-weight:700;font-size:10px;cursor:pointer;text-align:center;line-height:1.2}
#${ROOT_ID} .step-btn.no-autofill{border:2px solid #dc2626;background:rgba(220,38,38,.14)}
#${ROOT_ID} .step-btn.active{background:linear-gradient(135deg,var(--accent),var(--accent-2));color:#fff;transform:scale(1.03)}
#${ROOT_ID} .step-btn.active.no-autofill{background:#dc2626;color:#fff;border-color:#fff}
#${ROOT_ID} .al-body{padding:8px;display:flex;flex-direction:column;gap:8px}
#${ROOT_ID} .card{background:var(--panel);border:1px solid var(--border);border-radius:12px;padding:9px;margin-bottom:6px}
#${ROOT_ID} .card h3{margin:0 0 6px;font-size:13px;display:flex;justify-content:space-between;align-items:center;gap:6px}
#${ROOT_ID} .member-bar{display:flex;flex-wrap:wrap;gap:7px;margin-bottom:8px;align-items:center}
#${ROOT_ID} .member-num-btn{width:38px;height:38px;border-radius:50%;border:2px solid transparent;background:#dc2626;color:#fff;font-weight:800;font-size:15px;cursor:pointer}
#${ROOT_ID} .member-num-btn.complete{background:#059669}
#${ROOT_ID} .member-num-btn.active{border-color:#0f172a;transform:scale(1.08)}
#${ROOT_ID} .member-table-wrap{border-radius:10px;overflow:hidden;border:2px solid #2563eb}
#${ROOT_ID} .member-table{width:100%;border-collapse:collapse;font-size:11px;background:rgba(255,255,255,.92);color:#0f172a}
#${ROOT_ID} .member-table th{text-align:left;padding:5px 6px;color:#fff;font-weight:700;font-size:11px}
#${ROOT_ID} .member-table td{padding:4px 6px;border-bottom:1px solid rgba(15,23,42,.1)}
#${ROOT_ID} .member-table input{width:100%;border:1px solid rgba(15,23,42,.2);border-radius:6px;padding:4px 6px;font-size:11px;background:#fff;color:#0f172a}
#${ROOT_ID} .blocked-banner{padding:7px 9px;border-radius:10px;margin-bottom:6px;background:rgba(220,38,38,.16);border:1px solid #dc2626;color:#991b1b;font-weight:700;font-size:11.5px;display:none}
#${ROOT_ID} .blocked-banner.show{display:block}
#${ROOT_ID} textarea.paste-box{width:100%;min-height:64px;border-radius:10px;border:1px solid var(--border);background:rgba(255,255,255,.86);color:#0f172a;padding:6px;font-size:11px}
#${ROOT_ID} .row{display:flex;flex-wrap:wrap;gap:6px;margin-top:6px;align-items:center}
#${ROOT_ID} .photo-box{border:2px dashed var(--border);border-radius:12px;min-height:130px;display:flex;flex-direction:column;align-items:center;justify-content:center;overflow:hidden;background:rgba(255,255,255,.2);text-align:center;padding:6px;font-size:11px}
#${ROOT_ID} .photo-box img{width:100%;max-height:150px;object-fit:cover;border-radius:8px;display:none}
#${ROOT_ID} .photo-box.has-img img{display:block}
#${ROOT_ID} .photo-box.has-img .photo-placeholder{display:none}
#${ROOT_ID} .dashboard-footer{padding:8px 10px;background:var(--panel);border-top:1px solid var(--border);display:flex;flex-direction:column;gap:6px}
#${ROOT_ID} .big-autofill-btn{width:100%;padding:12px;border-radius:12px;border:none;background:#09090b;color:#fff;font-size:15px;font-weight:800;cursor:pointer;box-shadow:0 8px 18px rgba(0,0,0,.25)}
#${ROOT_ID} .big-autofill-btn.state-success{background:#059669}
#${ROOT_ID} .big-autofill-btn.state-error{background:#dc2626}
#${ROOT_ID} .mini-dock{position:fixed;right:16px;bottom:16px;display:none;align-items:center;gap:8px;padding:8px 14px;border-radius:999px;background:linear-gradient(135deg,#007aff,#5ac8fa);color:#fff;font-weight:800;box-shadow:0 10px 24px rgba(0,0,0,.35);cursor:pointer;z-index:999998;font-size:12px}
#${ROOT_ID} .mini-dock.show{display:flex}
#${ROOT_ID} .status-bar{font-size:11px;color:var(--muted);margin-top:4px;font-weight:600}
#${ROOT_ID} .error-list{display:flex;flex-direction:column;gap:5px;max-height:180px;overflow-y:auto}
#${ROOT_ID} .error-item{padding:6px 8px;border-radius:8px;font-size:11px;border-left:3px solid #d97706;background:rgba(245,158,11,.14)}
#${ROOT_ID} .error-item.err{border-left-color:#dc2626;background:rgba(220,38,38,.14)}
#${ROOT_ID} .error-item.ok{border-left-color:#059669;background:rgba(5,150,105,.14)}
#${ROOT_ID} .hidden-pane{display:none}
#${ROOT_ID} .collapsed{display:none!important}
`;
document.head.appendChild(style);

const root=document.createElement('div');
root.id=ROOT_ID;
root.setAttribute('data-theme','iphone-light');
root.innerHTML=`
<div id="alProWidget" class="al-widget">
  <div class="al-header">
    <div class="brand"><span>AL MUHID</span><span class="brand-badge">FINAL PRO</span></div>
    <div class="controls">
      <select id="themeSelect" class="theme-select">
        <option value="iphone-light">Light</option>
        <option value="iphone-dark">Dark</option>
        <option value="win11">Win11</option>
        <option value="aurora">Aurora</option>
        <option value="emerald">Emerald</option>
        <option value="sunset">Sunset</option>
      </select>
      <button id="zoomOut" class="btn btn-lg">−</button>
      <button id="zoomIn" class="btn btn-lg">+</button>
      <button id="clearAll" class="btn btn-danger">ক্লিয়ার</button>
      <button id="minBtn" class="btn">_</button>
      <button id="closeBtn" class="btn">✕</button>
    </div>
  </div>
  <div class="tabs">
    <div class="tab-group">
      <button class="tab active" data-tab="steps">শুমারির ধাপ ও সদস্য</button>
      <button class="tab" data-tab="errors">ত্রুটি শনাক্ত</button>
    </div>
    <div class="active-step-pill"><span id="activeStepLabel">যাচাইকরণ</span><span id="bigStepNum" class="active-step-num">১</span></div>
  </div>
  <div id="stepStrip" class="step-strip"></div>
  <div class="al-body">
    <div id="pane-steps">
      <div id="blockedBanner" class="blocked-banner">সতর্কতা: এই ধাপে (ছবি ও সনাক্তকরণ / অতিরিক্ত তথ্য / সম্মতি ও ঘোষণা) কোনো অটোফিল হবে না।</div>
      <div class="card">
        <h3><span id="memberTitle">সদস্য ১ — ডাটা টেবিল</span><span style="font-size:10px;">লাল=বাকি | সবুজ=সম্পন্ন</span></h3>
        <div id="memberBar" class="member-bar"></div>
        <div id="memberTableWrap" class="member-table-wrap">
          <table class="member-table"><thead><tr id="memberTableHead"><th style="width:38%;">তথ্যের নাম</th><th>মান / ইনপুট</th></tr></thead><tbody id="memberTableBody"></tbody></table>
        </div>
        <div class="row"><button id="applyMemberBtn" class="btn btn-success">Apply ও সদস্য সম্পন্ন করুন</button></div>
      </div>
      <div class="card">
        <h3><span>OCR JSON / টেক্সট পেস্ট বক্স</span></h3>
        <textarea id="pasteBox" class="paste-box" placeholder='{"memberIndex":1,"nameBn":"","nameEn":"","nid":"","dob":"","relation":"","occupation":"","income":""} অথবা [MEMBER-1]...[/MEMBER-1]'></textarea>
        <div class="row">
          <button id="parseApplyBtn" class="btn btn-primary">পেস্ট ডাটা Apply করুন</button>
          <button id="syncBtn" class="btn">মূল পেইজ সিংক</button>
        </div>
        <div id="statusMsg" class="status-bar">প্রস্তুত। ৩, ১০ ও ১১ নং ধাপে অটোফিল বন্ধ।</div>
      </div>
    </div>
    <div id="pane-errors" class="card hidden-pane">
      <h3><span>অটোফিল ত্রুটি শনাক্তকারী</span><button id="rescanBtn" class="btn btn-primary">পুনরায় স্ক্যান</button></h3>
      <div id="errorList" class="error-list"><div class="error-item ok">স্ক্যান করতে ক্লিক করুন।</div></div>
    </div>
    <div class="card">
      <h3><span>প্রোফাইল ছবি</span><label class="btn" style="font-size:10px;">ছবি<input id="photoInput" type="file" accept="image/*" hidden /></label></h3>
      <div id="photoBox" class="photo-box"><img id="userPhoto" alt="Photo" src="" /><div class="photo-placeholder">ছবি সিলেক্ট করুন</div></div>
    </div>
  </div>
  <div class="dashboard-footer">
    <div class="row" style="justify-content:space-between;">
      <div style="display:flex;gap:6px;flex-wrap:wrap;">
        <button id="submitBtn" class="btn btn-success">সাবমিট</button>
        <button id="deleteMemberBtn" class="btn btn-danger">মুছে ফেলুন</button>
        <button id="fillAllStepsBtn" class="btn btn-primary">১→৯ সব ধাপ ফিল</button>
      </div>
      <span id="footerStatus" style="font-size:11px;font-weight:700;color:var(--muted);">অবস্থা: অপেক্ষমাণ</span>
    </div>
    <button id="bigAutofillBtn" class="big-autofill-btn">এই ফ্রম অটোফিল করুন</button>
  </div>
</div>
<div id="miniDock" class="mini-dock"><span>AL MUHID</span><span id="dockStep" style="background:rgba(255,255,255,.25);padding:1px 7px;border-radius:999px;">১</span></div>
`;
document.body.appendChild(root);

const $ = id => root.querySelector('#'+id);
const bnToEnDigit = (s="") => String(s).replace(/[০-৯]/g,d=>"০১২৩৪৫৬৭৮৯".indexOf(d));
const enToBnDigit = n => String(n).replace(/\d/g,d=>"০১২৩৪৫৬৭৮৯"[d]);
const norm = s => String(s||"").normalize("NFC").replace(/[\u200b\u200c\u200d]/g,"").replace(/[০-৯]/g,d=>"0123456789"["০১২৩৪৫৬৭৮৯".indexOf(d)]).replace(/[\s\-–—_:：|।,\(\)\/\.\*]+/g,"").toLowerCase();

const STEPS = [
  { id:1,  name:"যাচাইকরণ",              noAutofill:false, tab:"0" },
  { id:2,  name:"ব্যক্তিগত তথ্য",          noAutofill:false, tab:"1" },
  { id:3,  name:"ছবি ও সনাক্তকরণ",         noAutofill:true,  tab:"9" },
  { id:4,  name:"যোগাযোগের তথ্য",          noAutofill:false, tab:"2" },
  { id:5,  name:"প্রোগ্রাম অনুযায়ী তথ্য",   noAutofill:false, tab:"3" },
  { id:6,  name:"ব্যাংক/এমএফএস তথ্য",      noAutofill:false, tab:"4" },
  { id:7,  name:"যোগ্যতার অন্যান্য তথ্য",  noAutofill:false, tab:"5" },
  { id:8,  name:"পারিবারিক তথ্য",          noAutofill:false, tab:"6" },
  { id:9,  name:"অর্থ ব্যবহার",            noAutofill:false, tab:"10" },
  { id:10, name:"অতিরিক্ত তথ্য",           noAutofill:true,  tab:"7" },
  { id:11, name:"সম্মতি ও ঘোষণা",          noAutofill:true,  tab:"11" }
];

const MEMBER_COLORS = {
  1:{main:"#2563eb",tint:"#eff6ff"}, 2:{main:"#059669",tint:"#ecfdf5"},
  3:{main:"#7c3aed",tint:"#f5f3ff"}, 4:{main:"#d97706",tint:"#fffbeb"},
  5:{main:"#db2777",tint:"#fdf2f8"}
};

const FIELDS = [
  { key:"nameBn",     label:"নাম (বাংলা)" },
  { key:"nameEn",     label:"নাম (ইংরেজি)" },
  { key:"nid",        label:"এনআইডি / জন্মনিবন্ধন" },
  { key:"dob",        label:"জন্ম তারিখ (DD/MM/YYYY)" },
  { key:"relation",   label:"সম্পর্ক" },
  { key:"fatherBn",   label:"পিতার নাম (বাংলা)" },
  { key:"motherBn",   label:"মাতার নাম (বাংলা)" },
  { key:"gender",     label:"লিঙ্গ" },
  { key:"education",  label:"শিক্ষাগত যোগ্যতা" },
  { key:"occupation", label:"পেশা" },
  { key:"income",     label:"আয়" }
];

const state = {
  currentStep:1, activeMember:1, scale:1, theme:"iphone-light",
  members:{1:{},2:{},3:{},4:{},5:{}},
  applied:{1:false,2:false,3:false,4:false,5:false},
  photo:"", autoFilling:false
};

function loadState(){
  try{
    const s=JSON.parse(localStorage.getItem("al_muhid_final_v25")||"{}");
    Object.assign(state,s);
    if(!state.members)state.members={1:{},2:{},3:{},4:{},5:{}};
    if(!state.applied)state.applied={1:false,2:false,3:false,4:false,5:false};
  }catch{}
}
function saveState(){try{localStorage.setItem("al_muhid_final_v25",JSON.stringify(state));}catch{}}

function normalizeDob(raw=""){
  const s=bnToEnDigit(raw).trim().replace(/[-.]/g,"/");
  if(/^\d{4}\/\d{1,2}\/\d{1,2}$/.test(s)){
    const [y,m,d]=s.split("/");
    return `${d.padStart(2,"0")}/${m.padStart(2,"0")}/${y}`;
  }
  const m=s.match(/^(\d{1,2})\/(\d{1,2})\/(\d{4})$/);
  if(m)return `${m[1].padStart(2,"0")}/${m[2].padStart(2,"0")}/${m[3]}`;
  return s;
}

function parseOcrText(raw){
  const txt=String(raw||"").trim();
  if(!txt)return [];
  if(txt.startsWith("{")||txt.startsWith("[")){
    try{
      const j=JSON.parse(txt);
      const arr=Array.isArray(j)?j:[j];
      return arr.map((o,i)=>({
        memberIndex:Number(o.memberIndex||o.index||i+1),
        nameBn:o.nameBn||o.bn||o.name||"",
        nameEn:o.nameEn||o.en||"",
        nid:bnToEnDigit(o.nid||o.id||"").replace(/\D/g,""),
        dob:normalizeDob(o.dob||""),
        relation:o.relation||"",
        occupation:o.occupation||o.occ||"",
        income:bnToEnDigit(o.income||"").replace(/[^\d.]/g,""),
        fatherBn:o.fatherBn||o.faBn||"",
        motherBn:o.motherBn||o.moBn||"",
        gender:o.gender||"",
        marital:o.marital||o.mar||""
      }));
    }catch{}
  }
  const blocks=[...txt.matchAll(/\[MEMBER[-_ ]?(\d+)\]([\s\S]*?)\[\/MEMBER[-_ ]?\1\]/gi)];
  if(blocks.length){
    return blocks.map(m=>{
      const b=m[2], idx=+m[1];
      const pick=re=>{const mm=b.match(re);return mm?mm[1].trim():"";};
      return {
        memberIndex:idx,
        nameBn:pick(/নাম\s*\(বাংলা\)\s*[:：|]\s*(.+)/i)||pick(/নাম\s*[:：|]\s*([^\r\n]+)/i),
        nameEn:pick(/নাম\s*\(ইংরেজি\)\s*[:：|]\s*(.+)/i),
        fatherBn:pick(/পিতা\s*\(বাংলা\)\s*[:：|]\s*(.+)/i),
        motherBn:pick(/মাতা\s*\(বাংলা\)\s*[:：|]\s*(.+)/i),
        gender:pick(/লিঙ্গ\s*[:：|]\s*(.+)/i),
        dob:normalizeDob(pick(/জন্ম\s*তারিখ\s*[:：|]\s*(.+)/i)),
        nid:bnToEnDigit(pick(/নম্বর\s*[:：|]\s*(\d{10,17})/i)).replace(/\D/g,""),
        relation:pick(/সম্পর্ক\s*[:：|]\s*(.+)/i),
        occupation:pick(/পেশা\s*[:：|]\s*(.+)/i),
        income:bnToEnDigit(pick(/আয়\s*[:：|]\s*(.+)/i)).replace(/[^\d.]/g,"")
      };
    });
  }
  return [{memberIndex:state.activeMember,nameBn:txt,nameEn:"",nid:"",dob:"",relation:"",occupation:"",income:""}];
}

function applyChildParentFallback(){
  const m1=state.members[1]||{};
  let spouseKey=0;
  for(let i=2;i<=5;i++){
    if(/স্বামী|স্ত্রী/.test(state.members[i]?.relation||"")){spouseKey=i;break;}
  }
  const sp=spouseKey?state.members[spouseKey]:null;
  const m1Male=/পুরুষ/.test(m1.gender||"");
  for(let i=2;i<=5;i++){
    const m=state.members[i];
    if(!m||!m.nameBn)continue;
    if(/পুত্র|কন্যা|ছেলে|মেয়ে|সন্তান/.test(m.relation||"")){
      if(!m.fatherBn){
        if(m1Male&&m1.nameBn)m.fatherBn=m1.nameBn;
        else if(sp&&/পুরুষ/.test(sp.gender||"")&&sp.nameBn)m.fatherBn=sp.nameBn;
      }
      if(!m.motherBn){
        if(!m1Male&&m1.nameBn)m.motherBn=m1.nameBn;
        else if(sp&&/নারী/.test(sp.gender||"")&&sp.nameBn)m.motherBn=sp.nameBn;
      }
    }
  }
}

function getPortalStep(){
  const active=document.querySelector('.family-card-form-step--active');
  if(active){
    const all=[...document.querySelectorAll('.family-card-form-step')];
    const idx=all.indexOf(active)+1;
    if(idx>=1&&idx<=11)return idx;
  }
  return state.currentStep||1;
}

function goToPortalStep(n){
  const all=[...document.querySelectorAll('.family-card-form-step')];
  const el=all[n-1];
  if(el){el.click();return true;}
  return false;
}

function getPortalPanel(stepNum){
  const s=STEPS[stepNum-1];
  if(!s)return null;
  const byTab=document.querySelector(`.family-card-form-card[data-family-card-tab="${s.tab}"]`);
  if(byTab)return byTab;
  const vis=[...document.querySelectorAll('.family-card-form-card')].filter(e=>e.getClientRects().length>0);
  if(vis.length)return vis[vis.length-1];
  return document.querySelector('form')||document.body;
}

function findInputByLabel(container, regexList){
  if(!container)return null;
  const regs=regexList.map(r=>r instanceof RegExp?r:new RegExp(r,'i'));
  const inputs=[...container.querySelectorAll('input[type="text"],input[type="number"],input[type="email"],textarea')].filter(el=>!el.closest('.v-select')&&el.type!=='hidden');
  for(const el of inputs){
    const block=el.closest('.v-input,.keyboard-datepicker,.col,.row')||el.parentElement;
    const lbl=(block?.querySelector('label')?.innerText||block?.parentElement?.querySelector('label')?.innerText||'').trim();
    if(!lbl)continue;
    const n=norm(lbl);
    if(regs.some(r=>r.test(n)||r.test(lbl)))return el;
  }
  return null;
}

function findVSelectByLabel(container, regexList){
  if(!container)return null;
  const regs=regexList.map(r=>r instanceof RegExp?r:new RegExp(r,'i'));
  const selects=[...container.querySelectorAll('.v-select')];
  for(const vs of selects){
    const block=vs.closest('.col,.row')||vs.parentElement;
    const lbl=(block?.querySelector('label')?.innerText||vs.parentElement?.querySelector('label')?.innerText||'').trim();
    if(!lbl)continue;
    const n=norm(lbl);
    if(regs.some(r=>r.test(n)||r.test(lbl)))return vs;
  }
  return null;
}

function setNativeInput(el, val){
  if(!el||val===undefined||val===null||val==='')return false;
  const v=String(val).trim();
  try{
    const wasDis=el.disabled;
    if(wasDis)el.disabled=false;
    const setter=Object.getOwnPropertyDescriptor(HTMLInputElement.prototype,'value')?.set;
    if(setter)setter.call(el,v); else el.value=v;
    el.dispatchEvent(new Event('input',{bubbles:true,composed:true}));
    el.dispatchEvent(new Event('change',{bubbles:true,composed:true}));
    el.dispatchEvent(new Event('blur',{bubbles:true,composed:true}));
    const tf=el.closest('.v-input');
    if(tf&&tf.__vue__){
      try{tf.__vue__.internalValue=v;tf.__vue__.lazyValue=v;tf.__vue__.$emit('input',v);tf.__vue__.$emit('change',v);}catch{}
    }
    if(wasDis)el.disabled=true;
    return true;
  }catch{return false;}
}

function itemText(it){
  if(it===null||it===undefined)return '';
  if(typeof it!=='object')return String(it);
  for(const k of ['name','bn_name','bnName','title','text','label','en_name','enName']){
    if(typeof it[k]==='string'&&it[k].trim())return it[k];
  }
  return String(it.value||it.id||'');
}
function itemValue(it){
  if(it===null||it===undefined)return it;
  if(typeof it!=='object')return it;
  return it.id!==undefined?it.id:(it.value!==undefined?it.value:it);
}

async function setVuetifySelect(vSel, target){
  if(!vSel||target===undefined||target===null||target==='')return false;
  const tn=norm(target);
  if(!tn)return false;
  const vm=vSel.__vue__;
  if(vm){
    const wasDis=vm.disabled;
    if(wasDis)try{vm.disabled=false;}catch{}
    let items=vm.items||(vm.$props&&vm.$props.items)||vm.listData||vm.filteredItems||[];
    if(Array.isArray(items)&&items.length){
      let match=items.find(it=>norm(itemText(it))===tn);
      if(!match)match=items.find(it=>{const t=norm(itemText(it));return t&&(t.includes(tn)||tn.includes(t));});
      if(match){
        const val=itemValue(match);
        try{
          if(typeof vm.setValue==='function')vm.setValue(val);
          vm.internalValue=val;
          vm.$emit('input',val);
          vm.$emit('change',val);
          if(wasDis)vm.disabled=true;
          return true;
        }catch{}
      }
    }
    if(wasDis)try{vm.disabled=true;}catch{}
  }
  try{
    const slot=vSel.querySelector('.v-input__slot')||vSel;
    slot.click();
    await new Promise(r=>setTimeout(r,300));
    const opts=[...document.querySelectorAll('.v-menu__content .v-list-item')].filter(o=>getComputedStyle(o).display!=='none');
    let opt=opts.find(o=>norm(o.innerText)===tn)||opts.find(o=>norm(o.innerText).includes(tn));
    if(opt){opt.click();await new Promise(r=>setTimeout(r,150));return true;}
  }catch{}
  return false;
}

function setRadioInBlock(container, blockLabelRegex, optionText){
  if(!container)return false;
  const regs=Array.isArray(blockLabelRegex)?blockLabelRegex:[blockLabelRegex];
  const blocks=[...container.querySelectorAll('.v-input--radio-group')];
  for(const b of blocks){
    const txt=norm(b.innerText||"");
    if(regs.some(r=>r.test(txt))){
      const radios=[...b.querySelectorAll('input[type="radio"]')];
      const target=radios.find(r=>norm(r.closest('label')?.innerText||'').includes(norm(optionText)));
      if(target){target.click();return true;}
    }
  }
  return false;
}

function clickCheckboxByLabel(container, labelRegex){
  if(!container)return false;
  const regs=Array.isArray(labelRegex)?labelRegex:[labelRegex];
  const cbs=[...container.querySelectorAll('input[type="checkbox"]')];
  for(const cb of cbs){
    const lbl=norm(cb.closest('.v-input')?.innerText||cb.parentElement?.innerText||'');
    if(regs.some(r=>r.test(lbl))){
      if(!cb.checked)cb.click();
      return true;
    }
  }
  return false;
}

async function fillPortalStep1(){
  const p=getPortalPanel(1); if(!p)return 0;
  let n=0;
  if(await setVuetifySelect(findVSelectByLabel(p,[/ভাতাকার্যক্রম/]),'ফ্যামিলি কার্ড'))n++;
  const m1=state.members[1]||{};
  if(setRadioInBlock(p,[/যাচাইকরণেরধরন/],'এনআইডি'))n++;
  await new Promise(r=>setTimeout(r,200));
  const bn=findInputByLabel(p,[/সম্পূর্ণনামবাংলা/]);
  const en=findInputByLabel(p,[/সম্পূর্ণনামইংরেজি/]);
  const nid=findInputByLabel(p,[/জাতীয়পরিচিতিনম্বর/]);
  const dob=findInputByLabel(p,[/জন্মতারিখ/]);
  if(bn&&m1.nameBn){setNativeInput(bn,m1.nameBn);n++;}
  if(en&&m1.nameEn){setNativeInput(en,m1.nameEn);n++;}
  if(nid&&m1.nid){setNativeInput(nid,m1.nid);n++;}
  await new Promise(r=>setTimeout(r,500));
  if(dob&&m1.dob){setNativeInput(dob,m1.dob);n++;}
  if(m1.gender){if(await setVuetifySelect(findVSelectByLabel(p,[/^লিঙ্গ/]),m1.gender))n++;}
  return n;
}

async function fillPortalStep2(){
  const p=getPortalPanel(2); if(!p)return 0;
  let n=0; const m1=state.members[1]||{};
  const faBn=findInputByLabel(p,[/পিতারনামবাংলা/]);
  const moBn=findInputByLabel(p,[/মাতারনামবাংলা/]);
  if(faBn&&m1.fatherBn){setNativeInput(faBn,m1.fatherBn);n++;}
  if(moBn&&m1.motherBn){setNativeInput(moBn,m1.motherBn);n++;}
  if(m1.marital){if(await setVuetifySelect(findVSelectByLabel(p,[/বৈবাহিকঅবস্থা/]),m1.marital))n++;}
  if(m1.religion){if(await setVuetifySelect(findVSelectByLabel(p,[/^ধর্ম$/]),m1.religion))n++;}
  return n;
}

async function fillPortalStep4(){
  const p=getPortalPanel(4); if(!p)return 0;
  let n=0;
  const pairs=[
    [/বিভাগ/,'ময়মনসিংহ'], [/^জেলা/,'ময়মনসিংহ'], [/এলাকারধরন/,'উপজেলা'],
    [/^উপজেলা/,'গৌরীপুর'], [/সাবলোকেশন/,'পৌরসভা'], [/^পৌরসভা/,'GAURIPUR PAURASHAVA'],
    [/ওয়ার্ড|ওয়ার্ড/,'ওয়ার্ড নং ০২']
  ];
  for(const [re,val] of pairs){
    const vs=findVSelectByLabel(p,[re]);
    if(vs){if(await setVuetifySelect(vs,val))n++;await new Promise(r=>setTimeout(r,200));}
  }
  const post=findInputByLabel(p,[/পোস্টকোড/]);
  if(post){setNativeInput(post,'2270');n++;}
  return n;
}

async function fillPortalStep5(){
  const p=getPortalPanel(5); if(!p)return 0;
  let n=0;
  const vals=[[/পুরুষসদস্যসংখ্যা/,'৩'],[/নারীসদস্যসংখ্যা/,'২'],[/হিজড়াসদস্যসংখ্যা|হিজড়াসদস্যসংখ্যা/,'০'],
    [/সমাজসেবা/,'না'],[/মোবাইলব্যাংকিং/,'বিকাশ'],[/বিদেশে.*পুরুষ/,'০'],[/বিদেশে.*মহিলা/,'০'],[/বিদেশে.*হিজড়া|বিদেশে.*হিজড়া/,'০']];
  for(const [re,val] of vals){
    const vs=findVSelectByLabel(p,[re]);
    if(vs){if(await setVuetifySelect(vs,val))n++;await new Promise(r=>setTimeout(r,180));}
  }
  return n;
}

async function fillPortalStep6(){
  const p=getPortalPanel(6); if(!p)return 0;
  let n=0;
  if(setRadioInBlock(p,[/অ্যাকাউন্টধরন/],'ব্যাংক'))n++;
  await new Promise(r=>setTimeout(r,250));
  const vals=[[/অ্যাকাউন্টেরমালিকানা/,'নিজ'],[/ব্যাংকেরনাম/,'সোনালী ব্যাংক'],[/ব্যাংকশাখারনাম/,'গৌরীপুর শাখা']];
  for(const [re,val] of vals){
    const vs=findVSelectByLabel(p,[re]);
    if(vs){if(await setVuetifySelect(vs,val))n++;await new Promise(r=>setTimeout(r,200));}
  }
  return n;
}

async function fillPortalStep7(){
  const p=getPortalPanel(7); if(!p)return 0;
  let n=0;
  const vlist=[
    [/ক্ষুদ্রনৃগোষ্ঠী/,'না'],
    [/কোথায়অবস্থিত|কোথায়অবস্থিত/,'জেলা পৌরসভা'],
    [/মালিকানাধরণ/,'নিজস্ব'],
    [/খানারসদস্যসংখ্যা/,'৩'],
    [/খানারশিশুসংখ্যা/,'০'],
    [/খানারপ্রধানেরবয়স/,'৪১-৫৯ বছর'],
    [/খানাপ্রধানেরশিক্ষা/,'নিরক্ষর'],
    [/স্বামীরশিক্ষা/,'স্বামী নেই'],
    [/পৃথকরান্নাঘর/,'না'],
    [/পৃথকখাবারঘর|পৃথককক্ষ/,'না'],
    [/প্রধানঘরেরছাদ/,'টিন/কাঠ'],
    [/প্রধানঘরেরদেয়াল/,'টিন/কাঠের'],
    [/খাবারপানিরউৎস/,'টিউবওয়েল'],
    [/রান্নারজ্বালানি/,'খড়/পাতা'],
    [/এলপিজি/,'০ কেজি'],
    [/পায়খানা|টয়লেট/,'স্যানিটারি'],
    [/বিদ্যুৎলাইনেরউৎস/,'জাতীয় গ্রিড'],
    [/মোটজমিরপরিমাণ/,'০.৫০ একর'],
    [/বিদেশে.*অর্থ/,'না'],
    [/কৃষিঅথবাঅকৃষিশ্রমিক/,'অকৃষি খাতে শ্রম'],
    [/ডিজেল/,'০ কেজি'],
    [/মোটরুম|মোটকক্ষ/,'১']
  ];
  for(const [re,val] of vlist){
    const vs=findVSelectByLabel(p,[re]);
    if(vs){if(await setVuetifySelect(vs,val))n++;await new Promise(r=>setTimeout(r,160));}
  }
  if(clickCheckboxByLabel(p,/^মাটি$/))n++;
  if(clickCheckboxByLabel(p,/মোবাইলফোন/))n++;
  if(clickCheckboxByLabel(p,/বৈদ্যুতিকপাখা/))n++;
  if(clickCheckboxByLabel(p,/^খাট$/))n++;
  if(clickCheckboxByLabel(p,/টিউবওয়েল/))n++;
  return n;
}

async function fillPortalStep8Member(memberIndex){
  const p=getPortalPanel(8); if(!p)return 0;
  const cards=[...p.querySelectorAll('.fm-member-card')].filter(c=>!c.classList.contains('fm-member-card--self'));
  const card=cards[memberIndex-2];
  if(!card)return 0;
  const m=state.members[memberIndex]||{};
  let n=0;
  const bn=findInputByLabel(card,[/নামবাংলায়/]);
  const en=findInputByLabel(card,[/নামইংরেজিতে/]);
  const fa=findInputByLabel(card,[/পিতারনাম/]);
  const mo=findInputByLabel(card,[/মাতারনাম/]);
  const dob=findInputByLabel(card,[/জন্মতারিখ/]);
  const nid=findInputByLabel(card,[/এনআইডি|জন্মনিবন্ধননম্বর/]);
  const income=findInputByLabel(card,[/বাৎসরিকআয়|বার্ষিকআয়/]);
  if(bn&&m.nameBn){setNativeInput(bn,m.nameBn);n++;}
  if(en&&m.nameEn){setNativeInput(en,m.nameEn);n++;}
  if(fa&&m.fatherBn){setNativeInput(fa,m.fatherBn);n++;}
  if(mo&&m.motherBn){setNativeInput(mo,m.motherBn);n++;}
  if(dob&&m.dob){setNativeInput(dob,m.dob);n++;}
  if(nid&&m.nid){setNativeInput(nid,m.nid);n++;}
  if(income&&m.income){setNativeInput(income,m.income);n++;}
  const vsMap=[
    [/খানাপ্রধানেরসাথেসম্পর্ক|সম্পর্ক/, m.relation],
    [/^লিঙ্গ/, m.gender],
    [/বৈবাহিকঅবস্থা/, m.marital||'অবিবাহিত'],
    [/^ধর্ম/, m.religion||'হিন্দু'],
    [/পড়তেলিখতেপারেন/, m.literacy||'পড়তে ও লিখতে পারেন'],
    [/শিক্ষাগতযোগ্যতা/, m.education||'এসএসসি'],
    [/জীবিকা|পেশা/, m.occupation||'বেকার'],
    [/স্বাস্থ্যঅবস্থা/, m.health||'কর্মক্ষম']
  ];
  for(const [re,val] of vsMap){
    if(!val)continue;
    const vs=findVSelectByLabel(card,[re]);
    if(vs){if(await setVuetifySelect(vs,val))n++;await new Promise(r=>setTimeout(r,150));}
  }
  return n;
}

async function fillPortalStep9(){
  const p=getPortalPanel(9); if(!p)return 0;
  const nums=[...p.querySelectorAll('input[type="number"]')];
  const vals=[1200,200,0,300,500,0,200,100,0];
  let n=0;
  for(let i=0;i<Math.min(nums.length,vals.length);i++){
    if(setNativeInput(nums[i],vals[i]))n++;
  }
  return n;
}

function applyTheme(t){state.theme=t;root.setAttribute('data-theme',t);$('themeSelect').value=t;saveState();}
function applyScale(){root.style.transform=`scale(${state.scale})`;root.style.transformOrigin='bottom right';saveState();}
function resetBigBtn(){const b=$('bigAutofillBtn');b.classList.remove('state-success','state-error');b.textContent='এই ফ্রম অটোফিল করুন';}

function renderSteps(){
  const strip=$('stepStrip'); strip.innerHTML='';
  STEPS.forEach(s=>{
    const b=document.createElement('button');
    b.className='step-btn'+(s.noAutofill?' no-autofill':'')+(s.id===state.currentStep?' active':'');
    b.textContent=`${enToBnDigit(s.id)}. ${s.name}`;
    b.onclick=()=>selectStep(s.id);
    strip.appendChild(b);
  });
}

function selectStep(num,fromSync=false){
  state.currentStep=Math.max(1,Math.min(11,num));
  const s=STEPS[state.currentStep-1];
  $('bigStepNum').textContent=enToBnDigit(s.id);
  $('activeStepLabel').textContent=s.name;
  $('dockStep').textContent=enToBnDigit(s.id);
  $('blockedBanner').classList.toggle('show',s.noAutofill);
  renderSteps(); resetBigBtn();
  if(!fromSync&&!s.noAutofill)goToPortalStep(s.id);
  saveState();
}

function renderMemberBar(){
  const bar=$('memberBar'); bar.innerHTML='';
  for(let i=1;i<=5;i++){
    const b=document.createElement('button');
    b.className='member-num-btn'+(state.applied[i]?' complete':'')+(state.activeMember===i?' active':'');
    b.textContent=enToBnDigit(i);
    b.onclick=()=>selectMember(i);
    bar.appendChild(b);
  }
}

function selectMember(num){
  state.activeMember=num;
  const c=MEMBER_COLORS[num];
  $('memberTitle').textContent=`সদস্য ${enToBnDigit(num)} — ডাটা টেবিল`;
  $('memberTableWrap').style.borderColor=c.main;
  $('memberTableHead').style.background=c.main;
  const tbody=$('memberTableBody'); tbody.innerHTML='';
  const m=state.members[num]||{};
  FIELDS.forEach(f=>{
    const tr=document.createElement('tr'); tr.style.background=c.tint;
    const td1=document.createElement('td'); td1.innerHTML=`<strong>${f.label}</strong>`;
    const td2=document.createElement('td');
    const inp=document.createElement('input'); inp.value=m[f.key]||"";
    inp.oninput=()=>{
      if(!state.members[num])state.members[num]={};
      state.members[num][f.key]=inp.value;
      state.applied[num]=false;
      renderMemberBar(); resetBigBtn(); saveState();
    };
    td2.appendChild(inp); tr.append(td1,td2); tbody.appendChild(tr);
  });
  renderMemberBar(); saveState();
}

async function runUnifiedAutofill(){
  const step=STEPS[state.currentStep-1];
  const bigBtn=$('bigAutofillBtn');
  if(step.noAutofill){
    bigBtn.classList.remove('state-success'); bigBtn.classList.add('state-error');
    bigBtn.textContent=`ব্লক! "${step.name}" ধাপে অটোফিল নিষিদ্ধ`;
    $('footerStatus').textContent='লাল মার্ক করা ধাপে অটোফিল বন্ধ।';
    return;
  }
  if(state.autoFilling)return;
  state.autoFilling=true;
  bigBtn.textContent='⏳ ফিল হচ্ছে...';
  try{
    applyChildParentFallback();
    let count=0;
    if(state.currentStep===1)count=await fillPortalStep1();
    else if(state.currentStep===2)count=await fillPortalStep2();
    else if(state.currentStep===4)count=await fillPortalStep4();
    else if(state.currentStep===5)count=await fillPortalStep5();
    else if(state.currentStep===6)count=await fillPortalStep6();
    else if(state.currentStep===7)count=await fillPortalStep7();
    else if(state.currentStep===8){
      if(state.activeMember>1)count=await fillPortalStep8Member(state.activeMember);
      else{
        for(let i=2;i<=5;i++){
          if(state.members[i]?.nameBn)count+=await fillPortalStep8Member(i);
        }
      }
      state.applied[state.activeMember]=true; renderMemberBar();
    }
    else if(state.currentStep===9)count=await fillPortalStep9();

    bigBtn.classList.remove('state-error'); bigBtn.classList.add('state-success');
    bigBtn.textContent=`সফল! "${step.name}" — ${count}টি ফিল্ড`;
    $('footerStatus').textContent=`সফল: ধাপ ${enToBnDigit(step.id)} আপডেট।`;
  }catch(e){
    bigBtn.classList.remove('state-success'); bigBtn.classList.add('state-error');
    bigBtn.textContent='ত্রুটি: '+e.message;
  }finally{state.autoFilling=false;}
}

async function fillAllSequential(){
  for(let s=1;s<=9;s++){
    if([3].includes(s))continue;
    goToPortalStep(s);
    await new Promise(r=>setTimeout(r,350));
    selectStep(s,true);
    await runUnifiedAutofill();
    await new Promise(r=>setTimeout(r,350));
  }
  $('footerStatus').textContent='১→৯ সব ধাপ ফিল সম্পন্ন';
}

$('themeSelect').onchange=e=>applyTheme(e.target.value);
$('zoomIn').onclick=()=>{state.scale=Math.min(1.4,state.scale+.08);applyScale();};
$('zoomOut').onclick=()=>{state.scale=Math.max(.68,state.scale-.08);applyScale();};
$('minBtn').onclick=()=>{$('alProWidget').classList.add('collapsed');$('miniDock').classList.add('show');};
$('closeBtn').onclick=()=>{$('alProWidget').classList.add('collapsed');$('miniDock').classList.add('show');};
$('miniDock').onclick=()=>{$('alProWidget').classList.remove('collapsed');$('miniDock').classList.remove('show');};
$('bigAutofillBtn').onclick=runUnifiedAutofill;
$('fillAllStepsBtn').onclick=fillAllSequential;
$('applyMemberBtn').onclick=()=>{
  const mNum=state.activeMember, m=state.members[mNum]||{};
  const ok=(m.nameBn||m.nameEn)&&m.nid&&m.dob;
  state.applied[mNum]=!!ok; renderMemberBar(); saveState();
  $('footerStatus').textContent=ok?`সদস্য ${enToBnDigit(mNum)} সম্পন্ন (সবুজ)।`:`নাম, NID ও জন্ম তারিখ দিন।`;
};
$('parseApplyBtn').onclick=()=>{
  const list=parseOcrText($('pasteBox').value);
  if(!list.length){$('statusMsg').textContent='কিছু পাওয়া যায়নি';return;}
  list.forEach((o,i)=>{
    const idx=Math.max(1,Math.min(5,o.memberIndex||i+1));
    state.members[idx]={...state.members[idx],...o};
    state.applied[idx]=true;
  });
  applyChildParentFallback();
  selectMember(state.activeMember);
  $('statusMsg').textContent=`${list.length} জন সদস্য Apply হয়েছে।`;
  saveState();
};
$('deleteMemberBtn').onclick=()=>{
  state.members[state.activeMember]={}; state.applied[state.activeMember]=false;
  selectMember(state.activeMember); resetBigBtn(); saveState();
};
$('clearAll').onclick=()=>{
  localStorage.removeItem("al_muhid_final_v25");
  state.members={1:{},2:{},3:{},4:{},5:{}};
  state.applied={1:false,2:false,3:false,4:false,5:false};
  selectMember(1); selectStep(1); saveState();
};
$('syncBtn').onclick=()=>{const s=getPortalStep();selectStep(s,true);};
$('rescanBtn').onclick=()=>{
  const list=$('errorList'); list.innerHTML='';
  const s=STEPS[state.currentStep-1];
  list.innerHTML=s.noAutofill
    ?`<div class="error-item err">এই ধাপে (${s.name}) অটোফিল নিষিদ্ধ।</div>`
    :`<div class="error-item ok">"${s.name}" ধাপ অটোফিলের জন্য প্রস্তুত।</div>`;
};
$('photoInput').onchange=e=>{
  const f=e.target.files?.[0]; if(!f)return;
  const r=new FileReader();
  r.onload=()=>{state.photo=r.result;$('userPhoto').src=state.photo;$('photoBox').classList.add('has-img');saveState();};
  r.readAsDataURL(f);
};
root.querySelectorAll('.tab').forEach(t=>{
  t.onclick=()=>{
    root.querySelectorAll('.tab').forEach(x=>x.classList.toggle('active',x===t));
    $('pane-steps').classList.toggle('hidden-pane',t.dataset.tab!=='steps');
    $('pane-errors').classList.toggle('hidden-pane',t.dataset.tab!=='errors');
  };
});

setInterval(()=>{
  const s=getPortalStep();
  if(s!==state.currentStep)selectStep(s,true);
},600);

loadState();
if(state.photo){$('userPhoto').src=state.photo;$('photoBox').classList.add('has-img');}
applyTheme(state.theme||'iphone-light');
applyScale();
selectMember(state.activeMember||1);
selectStep(getPortalStep(),true);
})();
