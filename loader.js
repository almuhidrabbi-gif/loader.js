(() => {
'use strict';
const DOCK_ID='al-muhid-dock';
if(window.__AL_MUHID_FC_TIMER){clearInterval(window.__AL_MUHID_FC_TIMER);window.__AL_MUHID_FC_TIMER=null;}
const oldDock=document.getElementById(DOCK_ID);if(oldDock)oldDock.remove();
const oldStyle=document.getElementById('al-muhid-fc-style');if(oldStyle)oldStyle.remove();
const KEY='al_muhid_cfg_v230';
const DEF={theme:'sunset',bgImg:'',autoSync:false,mobile:'',addr:'',post:'',div:'',dist:'',upazila:'',areaType:'',subLoc:'',pourashava:'',mar:'',rel:'',own:'',bank:'',branch:'',mfs:'',floor:'',ward:'',maleCount:'',femaleCount:'',thirdGenderCount:'',totalMembers:'',childUnder18:'',roomCount:'',headAge:'',headEdu:'',spouseEdu:'',socialBenefit:'',abroadMale:'',abroadFemale:'',abroadThirdGender:'',ethnicity:'',residence:'',landOwnership:'',separateKitchen:'',separateRoom:'',roof:'',wall:'',waterSource:'',fuel:'',lpg:'',toilet:'',electricity:'',landSize:'',foreignRemittance:'',workType:'',diesel:'',expFood:'',expMedical:'',expEducation:'',expHousing:'',expClothing:'',expIncome:'',expSavings:'',expDebt:'',expOther:'',ocrInput:'',parsedDocs:[],memberConfigs:[],members:{},activeStep:1,manualStep:0};
let cfg=(()=>{try{const s=JSON.parse(localStorage.getItem(KEY)||'{}');return{...DEF,...s,parsedDocs:s.parsedDocs||[],memberConfigs:s.memberConfigs||[],members:s.members||{}};}catch{return{...DEF};}})();
const save=()=>{try{localStorage.setItem(KEY,JSON.stringify(cfg));}catch{}};
const bn2en=s=>String(s||'').replace(/[০-৯]/g,c=>'0123456789'['০১২৩৪৫৬৭৮৯'.indexOf(c)]);
const en2bn=s=>String(s||'').replace(/[0-9]/g,d=>'০১২৩৪৫৬৭৮৯'[+d]);
const bnNorm=s=>{try{return String(s||'').normalize('NFC').replace(/[\u200c\u200d]/g,'');}catch{return String(s||'');}};
const norm=s=>bnNorm(bn2en(s)).replace(/[\*:：|।,\(\)\-–—_]/g,' ').replace(/\s+/g,' ').trim().toLowerCase();
const wait=ms=>new Promise(r=>setTimeout(r,ms));
const isVis=el=>!!(el&&el.getClientRects().length>0&&getComputedStyle(el).visibility!=='hidden'&&getComputedStyle(el).display!=='none');
const inDock=el=>!!(el&&el.closest&&el.closest('#'+DOCK_ID));
const fire=e=>['focus','input','change','blur'].forEach(t=>{try{e.dispatchEvent(new Event(t,{bubbles:true,composed:true}));}catch{}});
const mark=el=>{if(!el)return;try{const o=el.style.outline;el.style.outline='2px solid #34c759';setTimeout(()=>{el.style.outline=o;},1800);}catch{}};
const DBG=true;
const logBuf=[];
const dlog=(...a)=>{const m=a.map(x=>typeof x==='object'?JSON.stringify(x):String(x)).join(' ');logBuf.push(new Date().toISOString().slice(11,19)+' '+m);if(logBuf.length>200)logBuf.shift();if(DBG)try{console.log('[AL-MUHID]',...a);}catch{}};
const setText=(el,val)=>{
  if(!el||el.disabled||val===undefined||val===null||val==='')return false;
  let v=String(val).trim();
  try{
    if(el.type==='date'){
      const m=bn2en(v).match(/(\d{1,2})[\/\-.](\d{1,2})[\/\-.](\d{4})/);
      if(m)v=`${m[3]}-${m[2].padStart(2,'0')}-${m[1].padStart(2,'0')}`;
    }else if(el.type==='number'||el.type==='tel'){
      v=bn2en(v).replace(/[^\d.]/g,'');
    }
    el.scrollIntoView({block:'center'});
    try{el.focus();}catch{}
    if(el.select&&el.type!=='date'&&!el.readOnly)try{el.select();}catch{}
    const p=el.tagName==='TEXTAREA'?HTMLTextAreaElement.prototype:HTMLInputElement.prototype;
    const d=Object.getOwnPropertyDescriptor(p,'value');
    if(d&&d.set)d.set.call(el,v);
    if(el._valueTracker){try{el._valueTracker.setValue('');}catch{}}
    try{el.dispatchEvent(new InputEvent('input',{bubbles:true,cancelable:true,composed:true,data:v,inputType:'insertText'}));}catch{el.dispatchEvent(new Event('input',{bubbles:true,composed:true}));}
    el.dispatchEvent(new Event('change',{bubbles:true,composed:true}));
    try{el.dispatchEvent(new Event('blur',{bubbles:true,composed:true}));}catch{}
    if(el.type==='date'&&el.value!==v){el.value=v;el.dispatchEvent(new Event('input',{bubbles:true}));el.dispatchEvent(new Event('change',{bubbles:true}));}
    mark(el);
    dlog('setText OK:',el.tagName,el.type||'',v.slice(0,30));
    return true;
  }catch(e){dlog('setText FAIL:',e.message);return false;}
};
const fireClick=el=>{
  if(!el)return;
  const o={bubbles:true,cancelable:true,composed:true,view:window};
  ['pointerdown','mousedown','pointerup','mouseup'].forEach(t=>{try{el.dispatchEvent(t.startsWith('pointer')?new PointerEvent(t,o):new MouseEvent(t,o));}catch{}});
  try{el.click();}catch{try{el.dispatchEvent(new MouseEvent('click',o));}catch{}}
};
// Vuetify-অপ্টিমাইজড getOpts: .v-menu__content, .v-list-item সহ
const getOpts=anchor=>{
  const out=[],seen=new Set();
  const r=anchor.getBoundingClientRect();
  const near=el=>{const b=el.getBoundingClientRect();const dy=Math.min(Math.abs(b.top-r.bottom),Math.abs(b.bottom-r.top),Math.abs(b.top-r.top));return dy<700;};
  const add=el=>{
    if(!el||seen.has(el)||!isVis(el)||inDock(el))return;
    const txt=(el.innerText||'').trim();
    if(!txt||txt.length>150)return;
    if(el.querySelector('input,select,textarea'))return;
    if([...el.children].some(ch=>norm(ch.innerText||'')===norm(txt)))return;
    seen.add(el);out.push({el,text:norm(txt)});
  };
  // 1) Vuetify menu (highest priority)
  document.querySelectorAll('.v-menu__content,.v-select-list,.v-autocomplete__content').forEach(m=>{
    if(!isVis(m)||inDock(m))return;
    const b=m.getBoundingClientRect();
    if(b.width<20||b.height<10)return;
    if(!near(m))return;
    m.querySelectorAll('.v-list-item,[role="option"]').forEach(add);
  });
  if(out.length)return out;
  // 2) role=option near anchor
  document.querySelectorAll('[role="option"]').forEach(o=>{if(isVis(o)&&!inDock(o)&&near(o))add(o);});
  if(out.length)return out;
  // 3) generic popup containers
  const cands=[];
  document.querySelectorAll('[role="listbox"],[role="menu"],[class*="dropdown"],[class*="popup"],[class*="overlay"],[class*="portal"],[class*="options"]').forEach(el=>{
    if(!isVis(el)||inDock(el))return;
    const b=el.getBoundingClientRect();
    if(b.width>20&&b.height>10&&b.width<950&&b.height<950)cands.push(el);
  });
  cands.filter(near).forEach(c=>{c.querySelectorAll('li,[role="option"],button,[class*="option"],[class*="item"],.v-list-item').forEach(add);});
  return out;
};
// Vuetify-অপ্টিমাইজড setDrop
const setDrop=async(el,target)=>{
  if(!el||target===undefined||target===null||target==='')return false;
  const t=String(target).trim(),trg=norm(t);
  if(!trg)return false;
  if(el.tagName==='SELECT'){
    const o=[...el.options].find(x=>norm(x.textContent)===trg||norm(x.value)===trg);
    if(!o){dlog('setDrop NATIVE no match:',trg);return false;}
    const setter=Object.getOwnPropertyDescriptor(HTMLSelectElement.prototype,'value')?.set;
    if(setter)setter.call(el,o.value);else el.value=o.value;
    el.dispatchEvent(new Event('input',{bubbles:true,composed:true}));
    el.dispatchEvent(new Event('change',{bubbles:true,composed:true}));
    await wait(40);const ok=el.value===o.value;if(ok)mark(el);
    dlog('setDrop NATIVE:',ok?'OK':'FAIL',trg);return ok;
  }
  if(norm(el.value||'')===trg){mark(el);dlog('setDrop ALREADY:',trg);return true;}
  try{el.scrollIntoView({block:'center'});}catch{}
  await wait(80);
  // Vuetify wrapper chain: slot → control → select → parent → input
  const wrappers=[
    el.closest('.v-input__slot'),
    el.closest('.v-select__slot'),
    el.closest('.v-input__control'),
    el.closest('.v-input'),
    el.parentElement,
    el
  ].filter(Boolean).filter((v,i,a)=>a.indexOf(v)===i);
  let opts=[];
  for(const w of wrappers){
    fireClick(w);
    if(w!==el)try{el.focus();}catch{}
    for(let i=0;i<6;i++){await wait(120);opts=getOpts(el);if(opts.length)break;}
    if(opts.length)break;
  }
  if(!opts.length){
    dlog('setDrop NO-OPTS for:',trg);
    try{el.blur();}catch{}
    return false;
  }
  // Find best match
  const exact=opts.filter(o=>o.text===trg);
  let list=exact;
  if(!list.length){const inc=opts.filter(o=>o.text.includes(trg));list=inc.length?inc:opts.filter(o=>trg.includes(o.text)&&o.text.length>2);}
  if(!list.length){
    dlog('setDrop NO-MATCH:',trg,'| opts:',opts.slice(0,5).map(o=>o.text));
    try{el.dispatchEvent(new KeyboardEvent('keydown',{key:'Escape',code:'Escape',keyCode:27,bubbles:true}));}catch{}
    try{el.blur();}catch{}
    return false;
  }
  list.sort((a,b)=>Math.abs(a.text.length-trg.length)-Math.abs(b.text.length-trg.length));
  let c=list[0].el;
  const anc=c.closest('.v-list-item,[role="option"],li,[class*="option"],[class*="item"]');
  if(anc)c=anc;
  try{c.scrollIntoView({block:'nearest'});}catch{}
  fireClick(c);
  await wait(180);
  // Verify: check visible input value OR hidden sibling value
  const hidden=el.nextElementSibling&&el.nextElementSibling.type==='hidden'?el.nextElementSibling:null;
  const visible=norm(el.value||el.getAttribute('aria-valuetext')||el.innerText||'');
  const hiddenVal=hidden?(hidden.value||''):'';
  const okVisible=visible===trg||visible.includes(trg)||(trg.includes(visible)&&visible.length>2);
  const okHidden=hiddenVal!==''&&(visible!==''||true); // hidden set = partial ok
  const ok=okVisible||okHidden;
  try{el.dispatchEvent(new KeyboardEvent('keydown',{key:'Escape',code:'Escape',keyCode:27,bubbles:true}));}catch{}
  try{el.blur();}catch{}
  if(ok)mark(el);
  dlog('setDrop VUETIFY:',ok?'OK':'FAIL',trg,'| vis="'+visible.slice(0,20)+'" hid="'+hiddenVal.slice(0,10)+'"');
  return ok;
};
const pickCheck=lbl=>{
  const t=norm(lbl);
  const ls=[...document.querySelectorAll('label,.v-label,span,td,div')].filter(x=>isVis(x)&&!inDock(x)&&norm(x.innerText).includes(t)&&norm(x.innerText).length<100);
  for(const l of ls){
    let c=l.querySelector('input[type="checkbox"]');
    if(!c&&l.getAttribute('for')){const f=document.getElementById(l.getAttribute('for'));if(f&&f.type==='checkbox')c=f;}
    if(!c)c=l.closest('label,div,td,tr')?.querySelector('input[type="checkbox"]');
    if(c&&!c.checked){c.click();fire(c);mark(c);return true;}
    if(c&&c.checked)return true;
  }
  return false;
};
const calcAge=dob=>{const m=bn2en(dob).match(/(\d{1,2})[\/\-.](\d{1,2})[\/\-.](\d{4})/);if(!m)return null;const [dd,mm,yy]=[+m[1],+m[2],+m[3]];const n=new Date();let a=n.getFullYear()-yy;if(n.getMonth()+1<mm||(n.getMonth()+1===mm&&n.getDate()<dd))a--;return a;};
const getLabelText=(el,root=document.body)=>{
  let parts=[];
  if(el.id){try{const l=document.querySelector(`label[for="${CSS.escape(el.id)}"]`);if(l&&!inDock(l))parts.push(l.innerText);}catch{}}
  if(el.getAttribute('aria-label'))parts.push(el.getAttribute('aria-label'));
  if(el.placeholder)parts.push(el.placeholder);
  const add=n=>{if(!n||inDock(n))return;const t=(n.innerText||'').trim();if(t&&t.length>0&&t.length<120&&!n.querySelector('input,select,textarea'))parts.push(t);};
  add(el.previousElementSibling);
  // Vuetify: .v-label inside slot chain
  try{
    const slot=el.closest('.v-input__slot,.v-select__slot,.v-text-field__slot');
    if(slot){
      slot.querySelectorAll('.v-label,label').forEach(add);
      const sel=slot.querySelector('.v-select__selections');
      if(sel)sel.parentElement&&sel.parentElement.querySelectorAll('.v-label,label').forEach(add);
    }
  }catch{}
  let par=el.parentElement,d=0;
  while(par&&d<4){
    if(par!==root){
      par.querySelectorAll(':scope > label,:scope > .v-label,:scope > .form-label,:scope > legend').forEach(add);
      add(par.previousElementSibling);
    }
    if(par===root)break;
    par=par.parentElement;d++;
  }
  return norm(parts.join(' '));
};
const findField=(regs,root=document.body,selector='input[type="text"],input[type="tel"],input[type="email"],input[type="number"],input[type="date"],input:not([type]),select,textarea,[contenteditable="true"]')=>{
  const rs=(Array.isArray(regs)?regs:[regs]).map(r=>r instanceof RegExp?r:new RegExp(r,'i'));
  const els=[...root.querySelectorAll(selector)].filter(el=>isVis(el)&&!inDock(el));
  let best=null,bestLen=9999;
  for(const el of els){
    const lb=getLabelText(el,root);
    if(!lb)continue;
    for(const r of rs){
      if(r.test(lb)){if(lb.length<bestLen){best=el;bestLen=lb.length;}break;}
    }
  }
  return best;
};
const parseOcrBlock=raw=>{
  const txt=String(raw||'').replace(/\u00a0/g,' '),out={};
  const lines=txt.split(/\r?\n/).map(x=>x.replace(/[•●▪]/g,' ').trim()).filter(Boolean);
  const clean=v=>String(v||'').replace(/^\s*[-:：|]+\s*/,'').replace(/\s{2,}/g,' ').trim();
  const valFor=re=>{for(const l of lines){if(re.test(l)){const m=l.match(/(?:[:：|]|\s{2,})\s*(.+)$/);if(m&&clean(m[1]))return clean(m[1]);}}return '';};
  const pick=ps=>{for(const re of ps){const v=valFor(re);if(v)return v;}return '';};
  out.bn=pick([/^(?:সম্পূর্ণ\s*)?নাম\s*\(?(?:বাংলা|বাংলায়)\)?\s*[:：|]/i,/^(?:বাংলা\s*)?নাম\s*[:：|]/i,/^name\s*\(?(?:bangla|bengali)\)?\s*[:：|]/i]);
  out.en=pick([/^(?:সম্পূর্ণ\s*)?নাম\s*\(?(?:ইংরেজি|ইংরেজিতে)\)?\s*[:：|]/i,/^ইংরেজি\s*নাম\s*[:：|]/i,/^(?:full\s*)?name\s*\(?(?:english)\)?\s*[:：|]/i]);
  out.faBn=pick([/^(?:পিতা|পিতার নাম|father)\s*\(?(?:বাংলা|বাংলায়|bangla)\)?\s*[:：|]/i,/^পিতার নাম\s*[:：|]/i]);
  out.faEn=pick([/^(?:পিতা|পিতার নাম|father)\s*\(?(?:ইংরেজি|ইংরেজিতে|english)\)?\s*[:：|]/i,/^father(?:'s)?\s*name\s*[:：|]/i]);
  out.moBn=pick([/^(?:মাতা|মাতার নাম|mother)\s*\(?(?:বাংলা|বাংলায়|bangla)\)?\s*[:：|]/i,/^মাতার নাম\s*[:：|]/i]);
  out.moEn=pick([/^(?:মাতা|মাতার নাম|mother)\s*\(?(?:ইংরেজি|ইংরেজিতে|english)\)?\s*[:：|]/i,/^mother(?:'s)?\s*name\s*[:：|]/i]);
  const idLine=lines.find(l=>/এন\s*আই\s*ডি|জাতীয় পরিচিতি|nid|জন্ম নিবন্ধন|birth registration|নিবন্ধন নম্বর/i.test(l));
  const idD=(idLine||'').replace(/[০-৯]/g,c=>'0123456789'['০১২৩৪৫৬৭৮৯'.indexOf(c)]).match(/(?:^|\D)(\d{10,17})(?:\D|$)/);
  if(idD)out.nid=idD[1];
  const dm=txt.replace(/[০-৯]/g,c=>'0123456789'['০১২৩৪৫৬৭৮৯'.indexOf(c)]).match(/(?:জন্ম\s*তারিখ|date\s*of\s*birth|dob)\s*[:：|]?\s*(\d{1,2}[\/\-.]\d{1,2}[\/\-.]\d{2,4})/i);
  if(dm){const a=dm[1].split(/[\/\-.]/).map(Number);let [dd,mm,yy]=a;if(yy<100)yy+=yy>30?1900:2000;if(dd>=1&&dd<=31&&mm>=1&&mm<=12&&yy>=1900&&yy<=new Date().getFullYear())out.dob=`${String(dd).padStart(2,'0')}/${String(mm).padStart(2,'0')}/${yy}`;}
  const gm=txt.match(/(?:লিঙ্গ|gender)\s*[:：|]?\s*(নারী|মহিলা|female|মেয়ে|পুরুষ|male|ছেলে)/i);
  if(gm)out.gender=/নারী|মহিলা|female|মেয়ে/i.test(gm[1])?'নারী':'পুরুষ';
  if(/জন্ম\s*নিবন্ধন|birth\s*registration/i.test(txt))out.idType='2';
  else if(/জাতীয়\s*পরিচিতি|এন\s*আই\s*ডি|\bnid\b/i.test(txt))out.idType='1';
  else out.idType='';
  return out;
};
const parseAll=raw=>{
  const txt=String(raw||'');
  const bl=[...txt.matchAll(/\[MEMBER[-_ ]?(\d+)\]([\s\S]*?)\[\/MEMBER[-_ ]?\1\]/gi)];
  let list=[];
  if(bl.length)list=bl.map(m=>({idx:+m[1],...parseOcrBlock(m[2]),raw:m[2]}));
  else if(txt.trim())list=txt.split(/\n[-=]{3,}\n/).map(x=>x.trim()).filter(Boolean).map((p,i)=>({idx:i+1,...parseOcrBlock(p),raw:p}));
  list.sort((a,b)=>a.idx-b.idx);
  return list.map((d,i)=>({...d,idx:i+1}));
};
const AI_PROMPT=`তুমি বাংলাদেশের NID ও জন্মনিবন্ধন সনদের OCR ডেটা এক্সট্রাক্টর। ছবিতে একাধিক সদস্যের ডকুমেন্ট থাকতে পারে। প্রতিটি সদস্যের জন্য হুবহু নিচের ফরম্যাটে আউটপুট দাও:\n[MEMBER-1]\nনাম (বাংলা): ...\nনাম (ইংরেজি): ...\nপিতা (বাংলা): ...\nপিতা (ইংরেজি): ...\nমাতা (বাংলা): ...\nমাতা (ইংরেজি): ...\nলিঙ্গ: নারী/পুরুষ\nজন্ম তারিখ: DD/MM/YYYY\nনম্বরের ধরন: NID / জন্ম নিবন্ধন\nনম্বর: ...\n[/MEMBER-1]\n\nনিয়ম:\n১. বাংলা ও ইংরেজি নাম কখনো মেশাবে না।\n২. জন্ম তারিখ DD/MM/YYYY ফরম্যাটে হবে।\n৩. নম্বরের ধরন আলাদা করে NID অথবা জন্ম নিবন্ধন লিখবে; নম্বর স্পেস ছাড়া ইংরেজি সংখ্যায় হবে।\n৭. OCR-এ নেই এমন তথ্য বানিয়ে লিখবে না।\n৪. কার্ডে পিতা/মাতার নাম না থাকলে ফাঁকা রাখবে।`;
const EDU=['নিরক্ষর/কোনো শিক্ষা প্রতিষ্ঠানে যায়নি','১ম-৫ম','৬ষ্ঠ–৭ম','৮ম–৯ম','এসএসসি/দাখিল/সমমান','এইচএসসি/আলিম/এ-লেভেল','স্নাতক/সমমান','স্নাতকোত্তর/সমমান'];
const OCC=['গৃহিণী','বেকার','ছাত্র/ছাত্রী','দিনমজুর','কৃষি শ্রমিক','অকৃষি খাতে শ্রম','ব্যবসায়ী','চাকরি','প্রবাসী','প্রযোজ্য নয়','অন্যান্য'];
const HEALTH=['কর্মক্ষম','আংশিক কর্মক্ষম','সম্পূর্ণ অক্ষম'];
const REL=['নিজ','স্বামী','স্ত্রী','পুত্র','কন্যা','পিতা','মাতা','ভাই','বোন','নাতি','নাতনি','অন্যান্য'];
const RELIG=['ইসলাম','হিন্দু','বৌদ্ধ','খ্রিষ্টান','অন্যান্য'];
const LIT=['কোনোটিই পারেন না','পড়তে পারেন','পড়তে ও লিখতে পারেন'];
const litFromEdu=e=>!e||/নিরক্ষর|কোনো শিক্ষা/.test(e)?'কোনোটিই পারেন না':'পড়তে ও লিখতে পারেন';
const edu7=e=>{if(!e||/নিরক্ষর/.test(e))return'নিরক্ষর';if(/১ম-৫ম/.test(e))return'প্রাথমিক';if(/৬ষ্ঠ|৭ম|৮ম|৯ম/.test(e))return'নিম্ন মাধ্যমিক';if(/এসএসসি|দাখিল/.test(e))return'মাধ্যমিক';if(/এইচএসসি|আলিম/.test(e))return'উচ্চ মাধ্যমিক';if(/স্নাতক/.test(e))return'স্নাতক';return e;};
const rebuild=()=>{
  const docs=cfg.parsedDocs||[],cfgs=cfg.memberConfigs||[];
  if(!cfgs.length)return;
  const members={1:{},2:{},3:{},4:{},5:{}};
  const appRel=cfgs[0]?.religion||cfg.rel||'';
  let hasSpouse=false;
  cfgs.forEach((c,i)=>{
    const idx=i+1,doc=docs[c.nameIdx]||docs[i]||{},age=calcAge(doc.dob);
    const rel=c.relation||(idx===1?'নিজ':'');
    if(/স্বামী|স্ত্রী/.test(rel))hasSpouse=true;
    members[idx]={bn:doc.bn||'',en:doc.en||'',nid:doc.nid||'',dob:doc.dob||'',faBn:doc.faBn||'',faEn:doc.faEn||'',moBn:doc.moBn||'',moEn:doc.moEn||'',gender:c.gender||doc.gender||'',age,idType:doc.idType||'',rel:rel||(idx===1?'নিজ':''),religion:c.religion||'',marital:c.marital||'',edu:c.edu||'',lit:c.lit||'',occ:c.occ||'',stu:c.stu||'',health:c.health||'',income:c.income!==undefined&&c.income!==''?String(c.income):''};
  });
  cfg.members=members;cfg.rel=appRel;cfg.mar=members[1]?.marital||cfg.mar;
  const vm=Object.values(members).filter(m=>m&&m.bn);
  cfg.maleCount=en2bn(vm.filter(m=>m.gender==='পুরুষ').length);
  cfg.femaleCount=en2bn(vm.filter(m=>m.gender==='নারী').length);
  cfg.totalMembers=en2bn(vm.length);
  cfg.childUnder18=en2bn(vm.filter(m=>m.age!==null&&m.age<18).length);
  cfg.headAge=cfgs[0]?.headAge||'';
  cfg.headEdu=cfgs[0]?.edu?edu7(cfgs[0].edu):'';
  const scfg=cfgs.find(c=>/স্বামী|স্ত্রী/.test(c.relation||''));
  cfg.spouseEdu=hasSpouse&&scfg?.edu?edu7(scfg.edu):'';
  save();
};
const findHead=keys=>{
  const ks=keys.map(k=>norm(k));
  return [...document.querySelectorAll('div,span,h1,h2,h3,h4,h5,h6,p,strong,section,h3')].filter(el=>{
    if(!isVis(el)||inDock(el))return false;
    const t=norm(el.innerText||'');
    return t&&el.innerText.trim().length<55&&ks.some(k=>t.includes(k));
  }).sort((a,b)=>(a.innerText||'').length-(b.innerText||'').length)[0]||null;
};
const detectStep=()=>{
  if(findHead(['ফ্যামিলি সদস্য']))return 8;
  if(findHead(['অর্থ ব্যবহার']))return 9;
  if(findHead(['যোগ্যতার অন্যান্য তথ্য']))return 7;
  if(findHead(['ব্যাংক/এমএফএস']))return 6;
  if(findHead(['ফ্যামিলি কার্ড অনুযায়ী বিস্তারিত']))return 5;
  if(findHead(['যোগাযোগের তথ্য']))return 4;
  if(findHead(['ছবি ও সনাক্তকরণ']))return 3;
  if(findHead(['যাচাইকরণ'])&&findField([/জাতীয় পরিচিতি নম্বর|এনআইডি/]))return 1;
  if(findHead(['ব্যক্তিগত তথ্য'])&&findField([/বৈবাহিক/]))return 2;
  return cfg.activeStep||1;
};
const fillStep1=async()=>{
  const m=cfg.members[1]||{};
  const bh=findField([/ভাতা কার্যক্রম|ডাটা কার্যক্রম/]);
  if(bh)await setDrop(bh,'ফ্যামিলি কার্ড');
  await wait(150);
  const sec=findHead(['যাচাইকরণ'])?.closest('.v-expansion-panel-content,.v-expansion-panel,div,section')||document.body;
  const rads=[...sec.querySelectorAll('input[type="radio"]')].filter(el=>isVis(el)&&!inDock(el));
  let nr=null;
  if(m.idType){
    nr=rads.find(r=>r.value===String(m.idType));
    if(!nr)nr=rads.find(r=>{const t=norm((r.closest('label')?.innerText)||r.parentElement?.innerText||'');return m.idType==='1'?t.includes('জাতীয় পরিচিতি')||t.includes('এনআইডি'):t.includes('জন্ম নিবন্ধন');});
  }
  if(nr&&!nr.checked){nr.click();fire(nr);mark(nr);}
  const f=(regs)=>findField(regs,sec)||findField(regs,document);
  const elBn=f([/সম্পূর্ণ নাম.*বাংলা|বাংলা.*নাম|নাম.*বাংলায়/]);
  const elEn=f([/সম্পূর্ণ নাম.*ইংরেজি|ইংরেজি.*নাম|নাম.*ইংরেজিতে/]);
  const elNid=f([/জাতীয় পরিচিতি নম্বর|এনআইডি/]);
  const elDob=f([/জন্ম তারিখ/]);
  const elGen=f([/লিঙ্গ/]);
  if(elBn&&m.bn)setText(elBn,m.bn);
  if(elEn&&m.en)setText(elEn,m.en);
  if(elNid&&m.nid&&m.idType)setText(elNid,m.nid);
  if(elDob&&m.dob)setText(elDob,m.dob);
  if(elGen&&m.gender)await setDrop(elGen,m.gender);
};
const fillStep2=async()=>{
  const m=cfg.members[1]||{};
  const sec=findHead(['ব্যক্তিগত তথ্য'])?.closest('.v-expansion-panel-content,.v-expansion-panel,div,section')||document.body;
  const f=(regs)=>findField(regs,sec);
  const elFaBn=f([/পিতার নাম.*বাংলা|বাংলা.*পিতা/]);
  const elFaEn=f([/পিতার নাম.*ইংরেজি|ইংরেজি.*পিতা/]);
  const elMoBn=f([/মাতার নাম.*বাংলা|বাংলা.*মাতা/]);
  const elMoEn=f([/মাতার নাম.*ইংরেজি|ইংরেজি.*মাতা/]);
  const elMob=f([/মোবাইল/]);
  const elMar=f([/বৈবাহিক/]);
  const elRel=f([/ধর্ম/]);
  const elAge=f([/বয়স/]);
  const elGen=f([/লিঙ্গ/]);
  if(elFaBn&&m.faBn)setText(elFaBn,m.faBn);
  if(elFaEn&&m.faEn)setText(elFaEn,m.faEn);
  if(elMoBn&&m.moBn)setText(elMoBn,m.moBn);
  if(elMoEn&&m.moEn)setText(elMoEn,m.moEn);
  if(elMob&&cfg.mobile)setText(elMob,cfg.mobile);
  await wait(120);
  if(elGen&&m.gender)await setDrop(elGen,m.gender);
  await wait(120);
  if(elMar)await setDrop(elMar,m.marital||cfg.mar);
  await wait(150);
  if(elRel)await setDrop(elRel,m.religion||cfg.rel);
  if(elAge&&m.age&&!elAge.value.trim())setText(elAge,String(m.age));
};
const fillStep4=async()=>{
  const sec=findHead(['যোগাযোগের তথ্য'])?.closest('.v-expansion-panel-content,.v-expansion-panel,div,section')||document.body;
  const pairs=[[/বিভাগ/,cfg.div],[/জেলা/,cfg.dist],[/এলাকার ধরন/,cfg.areaType],[/উপজেলা/,cfg.upazila],[/সাব লোকেশন/,cfg.subLoc],[/পৌরসভা/,cfg.pourashava],[/ওয়ার্ড|ওয়ার্ড/,cfg.ward],[/পোস্ট কোড/,cfg.post],[/গ্রাম|বাড়ি|ঠিকানা/,cfg.addr]];
  for(const [re,val] of pairs){
    if(!val)continue;
    const el=findField([re],sec);
    if(el){
      if(/পোস্ট কোড|গ্রাম|বাড়ি|ঠিকানা/.test(re.source))setText(el,val);
      else await setDrop(el,val);
      await wait(200);
    }
  }
};
const fillStep5=async()=>{
  const sec=findHead(['ফ্যামিলি কার্ড অনুযায়ী বিস্তারিত'])?.closest('.v-expansion-panel-content,.v-expansion-panel,div,section')||document.body;
  const items=[[/পুরুষ সদস্য/,cfg.maleCount],[/নারী সদস্য/,cfg.femaleCount],[/হিজড়া/,cfg.thirdGenderCount],[/সমাজসেবা|প্রশিক্ষণ|আর্থিক সুবিধা/,cfg.socialBenefit],[/মোবাইল ব্যাংকিং|হিসাব নম্বর/,cfg.mfs],[/বিদেশে.*পুরুষ/,cfg.abroadMale],[/বিদেশে.*মহিলা|বিদেশে.*নারী/,cfg.abroadFemale],[/বিদেশে.*হিজড়া/,cfg.abroadThirdGender]];
  for(const [re,val] of items){
    if(!val)continue;
    const el=findField([re],sec);
    if(el){const ok=await setDrop(el,val);dlog('step5:',re.source,'=>',ok);await wait(200);}
  }
};
const fillStep6=async()=>{
  const sec=findHead(['ব্যাংক/এমএফএস'])?.closest('.v-expansion-panel-content,.v-expansion-panel,div,section')||document.body;
  const elOwn=findField([/মালিকানা/],sec),elBank=findField([/ব্যাংকের নাম/],sec),elBr=findField([/শাখা/],sec);
  if(elOwn&&cfg.own){await setDrop(elOwn,cfg.own);await wait(180);}
  if(elBank&&cfg.bank){await setDrop(elBank,cfg.bank);await wait(180);}
  if(elBr&&cfg.branch){await setDrop(elBr,cfg.branch);await wait(180);}
};
const fillStep7=async()=>{
  const sec=findHead(['যোগ্যতার অন্যান্য তথ্য'])?.closest('.v-expansion-panel-content,.v-expansion-panel,div,section')||document.body;
  const items=[[/নৃগোষ্ঠী/,cfg.ethnicity],[/বাসস্থান|অবস্থান/,cfg.residence],[/ভূমির.*মালিকানা|বসতবাড়ির/,cfg.landOwnership],[/খানার সদস্য সংখ্যা/,cfg.totalMembers],[/খানার শিশু|শিশু সদস্য/,cfg.childUnder18],[/প্রধানের বয়স/,cfg.headAge],[/খানা প্রধানের শিক্ষা/,cfg.headEdu],[/স্বামীর শিক্ষা/,cfg.spouseEdu],[/পৃথক রান্নাঘর/,cfg.separateKitchen],[/পৃথক খাবার|পৃথক কক্ষ/,cfg.separateRoom],[/ছাদ/,cfg.roof],[/দেয়াল/,cfg.wall],[/পানির উৎস/,cfg.waterSource],[/জ্বালানি/,cfg.fuel],[/এলপিজি/,cfg.lpg],[/পায়খানা|টয়লেট/,cfg.toilet],[/বিদ্যুৎ/,cfg.electricity],[/জমির পরিমাণ/,cfg.landSize],[/বিদেশ থেকে অর্থ/,cfg.foreignRemittance],[/শ্রম/,cfg.workType],[/ডিজেল/,cfg.diesel],[/রুমের সংখ্যা|রুম/,cfg.roomCount]];
  for(const [re,val] of items){
    if(!val)continue;
    const el=findField([re],sec);
    if(el){await setDrop(el,val);await wait(180);}
  }
  if(cfg.floor)pickCheck(cfg.floor);
};
const fillStep9=async()=>{
  const map=[[/খাদ্য/,cfg.expFood],[/চিকিৎসা/,cfg.expMedical],[/সন্তানের শিক্ষা|শিক্ষা/,cfg.expEducation],[/বাসস্থান/,cfg.expHousing],[/পোশাক/,cfg.expClothing],[/আয়বর্ধক/,cfg.expIncome],[/সঞ্চয়/,cfg.expSavings],[/ঋণ/,cfg.expDebt],[/অন্যান্য/,cfg.expOther]];
  const sec=findHead(['অর্থ ব্যবহার'])?.closest('.v-expansion-panel-content,.v-expansion-panel,div,section')||document.body;
  for(const [re,val] of map){
    if(!val)continue;
    const el=findField([re],sec,'input[type="number"],input[type="text"]');
    if(el){setText(el,val);await wait(80);}
  }
};
const getMemberCards=()=>{
  const all=[...document.querySelectorAll('div,span,h1,h2,h3,h4,h5,h6,p,strong')].filter(el=>{
    if(!isVis(el)||inDock(el))return false;
    const t=(el.innerText||'').trim();
    return t.length>0&&t.length<50&&/^(?:সদস্য\s*(?:নং|নম্বর)?\s*[-–—]?\s*[১২৩৪৫1-5]|সদস্য\s*\d)\b/.test(t);
  });
  const heads=all.filter(h=>!all.some(o=>o!==h&&h.contains(o)));
  const cards=[];
  heads.forEach((h,i)=>{
    const next=heads[i+1];
    let cur=h.parentElement,best=null;
    while(cur&&cur!==document.body){
      if(next&&cur.contains(next))break;
      const ctrls=[...cur.querySelectorAll('input,select,textarea,[role="combobox"]')].filter(el=>isVis(el)&&!inDock(el));
      if(ctrls.length>=8){best=cur;break;}
      cur=cur.parentElement;
    }
    if(best)cards.push({idx:i+1,el:best,title:h.innerText.trim()});
  });
  return cards;
};
const fillMemberCard=async(card,idx)=>{
  const root=card.el,d=cfg.members[idx]||{};let filled=0;
  const tFields=[[/সম্পূর্ণ নাম.*বাংলায়|নাম.*বাংলা/,d.bn],[/সম্পূর্ণ নাম.*ইংরেজিতে|নাম.*ইংরেজি/,d.en],[/খানাপ্রধানের সাথে সম্পর্ক|সম্পর্ক/,d.rel],[/পিতার নাম/,d.faBn],[/মাতার নাম/,d.moBn],[/লিঙ্গ/,d.gender],[/বৈবাহিক/,d.marital],[/ধর্ম/,d.religion],[/জন্ম তারিখ/,d.dob],[/পরিচিতি নম্বর|জন্ম নিবন্ধন/,d.nid],[/পড়তে লিখতে/,d.lit],[/শিক্ষাগত যোগ্যতা/,d.edu],[/জীবিকা|পেশা/,d.occ],[/স্বাস্থ্য/,d.health],[/বার্ষিক আয়|আয়/,d.income]];
  for(const [re,val] of tFields){
    if(val===undefined||val===null||val==='')continue;
    const el=findField([re],root);
    if(!el)continue;
    if(/জন্ম তারিখ|পরিচিতি|নিবন্ধন|আয়|পিতার নাম|মাতার নাম|নাম.*বাংলা|নাম.*ইংরেজি/.test(re.source)){if(setText(el,val))filled++;}
    else if(await setDrop(el,val))filled++;
    await wait(100);
  }
  const rads=[...root.querySelectorAll('input[type="radio"]')].filter(el=>isVis(el)&&!inDock(el));
  const groups=[];
  rads.forEach(r=>{if(r.name&&!groups.includes(r.name))groups.push(r.name);});
  const pick=(grp,val,txt)=>{
    let t=grp.find(r=>r.value===val);
    if(!t&&txt)t=grp.find(r=>norm((r.closest('label')?.innerText)||r.parentElement?.innerText||'').includes(norm(txt)));
    if(t&&!t.checked){t.click();fire(t);mark(t);return true;}return !!t?.checked;
  };
  if(groups.length){
    const g0=rads.filter(r=>r.name===groups[0]);
    if(d.idType&&pick(g0,d.idType,d.idType==='2'?'জন্মনিবন্ধন':'জাতীয় পরিচিতি'))filled++;
    if(groups[1]){const g1=rads.filter(r=>r.name===groups[1]);if(d.stu==='হ্যাঁ'){if(pick(g1,'1','হ্যাঁ'))filled++;}else if(d.stu==='না'){if(pick(g1,'0','না'))filled++;}}
  }
  dlog('member',idx,'filled:',filled);
  return {filled};
};
const fillAllMembers=async()=>{
  if(cfg.memberConfigs&&cfg.memberConfigs.length&&cfg.parsedDocs&&cfg.parsedDocs.length)rebuild();
  const cards=getMemberCards();
  dlog('getMemberCards:',cards.length);
  let count=0;
  for(const c of cards){
    if(!cfg.members[c.idx]?.bn&&!cfg.members[c.idx]?.en&&c.idx>1)continue;
    const r=await fillMemberCard(c,c.idx);if(r&&r.filled>0)count+=r.filled;
    await wait(200);
  }
  return count;
};
const fillByNum=async n=>{
  if(n===1)await fillStep1();
  else if(n===2)await fillStep2();
  else if(n===4)await fillStep4();
  else if(n===5)await fillStep5();
  else if(n===6)await fillStep6();
  else if(n===7)await fillStep7();
  else if(n===8)await fillAllMembers();
  else if(n===9)await fillStep9();
};
const fillCurrent=async()=>{
  if(cfg.parsedDocs&&cfg.parsedDocs.length&&cfg.memberConfigs&&cfg.memberConfigs.length)rebuild();
  return await fillByNum(cfg.manualStep||detectStep());
};
const THEMES={sunset:'linear-gradient(135deg,rgba(255,94,58,.86),rgba(255,153,102,.68),rgba(138,43,226,.76))',violet:'linear-gradient(135deg,rgba(88,86,214,.88),rgba(155,89,182,.72),rgba(52,152,219,.78))',carbon:'linear-gradient(135deg,rgba(16,20,30,.94),rgba(30,36,52,.9))',frost:'linear-gradient(135deg,rgba(245,247,250,.92),rgba(220,230,245,.88))'};
const st=document.createElement('style');st.id='al-muhid-fc-style';
st.textContent=`#${DOCK_ID}{position:fixed;right:14px;bottom:14px;width:450px;height:660px;max-width:95vw;min-width:300px;min-height:48px;z-index:999999;border-radius:28px;display:flex;flex-direction:column;overflow:hidden;font:13px/1.45 -apple-system,BlinkMacSystemFont,"SF Pro Text","Noto Sans Bengali",system-ui,sans-serif;box-shadow:0 22px 55px rgba(0,0,0,.45),inset 0 1px 0 rgba(255,255,255,.45);backdrop-filter:blur(22px) saturate(180%);-webkit-backdrop-filter:blur(22px) saturate(180%);border:1.5px solid rgba(255,255,255,.35);color:#fff}
#${DOCK_ID} .hym-bglayer{position:absolute;inset:-20px;background-size:cover;background-position:center;filter:blur(14px) brightness(.8);z-index:0;pointer-events:none}
#${DOCK_ID} .hym-bgmesh{position:absolute;inset:0;z-index:0;pointer-events:none}
#${DOCK_ID} .hym-content{position:relative;z-index:2;display:flex;flex-direction:column;flex:1;overflow:hidden}
.hym-hd{display:flex;align-items:center;justify-content:space-between;padding:10px 13px;background:rgba(255,255,255,.14);border-bottom:1px solid rgba(255,255,255,.22);cursor:grab;user-select:none}
.hym-hd-l{display:flex;align-items:center;gap:7px;font-weight:800;font-size:13.5px}
.hym-avatar{width:28px;height:28px;border-radius:50%;border:1.5px solid rgba(255,255,255,.65);background-size:cover;background-position:center;background-color:rgba(255,255,255,.25)}
.hym-hd-r{display:flex;align-items:center;gap:5px;flex-wrap:wrap}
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
.hym-ft{display:flex;justify-content:space-between;padding:6px 12px;background:rgba(255,255,255,.12);border-top:1px solid rgba(255,255,255,.18);font-size:10.5px;font-weight:600}
.hym-diag{position:absolute;inset:0;z-index:20;background:rgba(0,0,0,.96);padding:12px;overflow:auto;font:11px/1.45 monospace;color:#fff;border-radius:28px}
.hym-diag pre{white-space:pre-wrap;word-break:break-all;margin:0}
.hym-diag-bar{display:flex;justify-content:space-between;margin-bottom:8px;gap:6px;position:sticky;top:0;background:rgba(0,0,0,.96);padding-bottom:6px;z-index:1}
.hym-diag-bar button{background:#007aff;color:#fff;border:0;padding:6px 12px;border-radius:10px;font-weight:700;font-size:12px;cursor:pointer}
.hym-diag-bar button.close{background:#ff3b30}`;
document.head.appendChild(st);
const dock=document.createElement('div');
dock.id=DOCK_ID;
dock.innerHTML=`<div class="hym-bglayer" id="hym-bglayer"></div><div class="hym-bgmesh" id="hym-bgmesh"></div><div class="hym-content"><div class="hym-hd" id="hym-hd"><div class="hym-hd-l"><div class="hym-avatar" id="hym-avatar"></div><span id="hym-title">AL MUHID</span></div><div class="hym-hd-r"><span class="hym-timer" id="hym-timer">⏱ 00:00</span><button class="hym-ic" id="hym-dec">−</button><button class="hym-ic" id="hym-inc">+</button><button class="hym-ic" id="hym-move">✥</button><button class="hym-ic" id="hym-diag-btn" title="Diagnostic">🔍</button><button class="hym-ic" id="hym-th">🎨</button><button class="hym-ic" id="hym-clear-all">🧹</button><button class="hym-ic" id="hym-min">⌄</button><button class="hym-ic" id="hym-close-app" style="background:rgba(255,59,48,.55)">✕</button></div></div><div class="hym-tabs"><button class="hym-tab" id="tab-gen">থিম ও সেটিংস</button><button class="hym-tab on" id="tab-auto">অটো-ফিল বোর্ড</button></div><div class="hym-body" id="hym-body"></div><div class="hym-ft"><span id="hym-status">প্রস্তুত</span><span>AL MUHID v21.3 · Vuetify FIX</span></div></div>`;
document.body.appendChild(dock);
const body=dock.querySelector('#hym-body'),title=dock.querySelector('#hym-title'),status=dock.querySelector('#hym-status'),timerEl=dock.querySelector('#hym-timer');
const applyTheme=()=>{const th=THEMES[cfg.theme]||THEMES.sunset;dock.querySelector('#hym-bgmesh').style.background=cfg.bgImg?'rgba(15,20,35,.35)':th;const b=dock.querySelector('#hym-bglayer'),a=dock.querySelector('#hym-avatar');if(cfg.bgImg){b.style.backgroundImage=`url(${cfg.bgImg})`;b.style.display='block';a.style.backgroundImage=`url(${cfg.bgImg})`;}else{b.style.display='none';a.style.backgroundImage='none';}dock.style.color=cfg.theme==='frost'&&!cfg.bgImg?'#1c1c1e':'#fff';};
applyTheme();
let activeTab='auto',step=detectStep(),sec=0;
const stepNames={1:'যাচাইকরণ',2:'ব্যক্তিগত',3:'ছবি',4:'যোগাযোগ',5:'প্রোগ্রাম',6:'ব্যাংক',7:'যোগ্যতা',8:'সদস্য ফরম',9:'অর্থ ব্যবহার'};
setInterval(()=>{sec++;timerEl.textContent=`⏱ ${String(Math.floor(sec/60)).padStart(2,'0')}:${String(sec%60).padStart(2,'0')}`;},1000);
const stepBar=()=>'<div class="hym-grid9">'+[1,2,3,4,5,6,7,8,9].map(i=>`<button class="hym-chip ${step===i?'on':''}" data-step="${i}">${['১','২','৩','৪','৫','৬','৭','৮','৯'][i-1]}</button>`).join('')+'</div>';
const optsHtml=(arr,sel)=>arr.map(o=>`<option ${sel===o?'selected':''}>${o}</option>`).join('');
const nameOpts=sel=>(cfg.parsedDocs||[]).map((d,i)=>`<option value="${i}" ${sel===i?'selected':''}>${d.bn||d.en||('সদস্য '+(i+1))}</option>`).join('');
const memberCard=i=>{
  const c=cfg.memberConfigs[i]||{nameIdx:i,relation:i===0?'নিজ':'',gender:'',edu:'',occ:'',religion:'',lit:'',health:'',income:'',marital:''};
  const relList=REL.filter(x=>x!=='নিজ');
  if(i===0)return `<div class="hym-card"><b>সদস্য ১ (আবেদনকারী)</b><label class="hym-lbl">নাম<select class="hym-sel" data-mc="0:nameIdx">${nameOpts(c.nameIdx)}</select></label><div class="hym-grid2"><label class="hym-lbl">শিক্ষা<select class="hym-sel" data-mc="0:edu">${optsHtml(EDU,c.edu)}</select></label><label class="hym-lbl">পেশা<select class="hym-sel" data-mc="0:occ">${optsHtml(OCC,c.occ)}</select></label></div><div class="hym-grid2"><label class="hym-lbl">লিঙ্গ<select class="hym-sel" data-mc="0:gender">${optsHtml(['নারী','পুরুষ'],c.gender)}</select></label><label class="hym-lbl">ধর্ম<select class="hym-sel" data-mc="0:religion">${optsHtml(RELIG,c.religion)}</select></label></div><div class="hym-grid2"><label class="hym-lbl">স্বাস্থ্য<select class="hym-sel" data-mc="0:health">${optsHtml(HEALTH,c.health)}</select></label><label class="hym-lbl">আয়<input class="hym-inp" data-mc="0:income" value="${c.income??''}"></label></div><div class="hym-grid2"><label class="hym-lbl">পড়তে/লিখতে<select class="hym-sel" data-mc="0:lit">${optsHtml(LIT,c.lit)}</select></label></div></div>`;
  return `<div class="hym-card"><b>সদস্য ${en2bn(i+1)}</b><label class="hym-lbl">নাম<select class="hym-sel" data-mc="${i}:nameIdx">${nameOpts(c.nameIdx)}</select></label><div class="hym-grid2"><label class="hym-lbl">সম্পর্ক<select class="hym-sel" data-mc="${i}:relation">${optsHtml(relList,c.relation)}</select></label><label class="hym-lbl">লিঙ্গ<select class="hym-sel" data-mc="${i}:gender">${optsHtml(['নারী','পুরুষ'],c.gender||'')}</select></label></div><div class="hym-grid2"><label class="hym-lbl">শিক্ষা<select class="hym-sel" data-mc="${i}:edu">${optsHtml(EDU,c.edu)}</select></label><label class="hym-lbl">পেশা<select class="hym-sel" data-mc="${i}:occ">${optsHtml(OCC,c.occ)}</select></label></div><div class="hym-grid2"><label class="hym-lbl">স্বাস্থ্য<select class="hym-sel" data-mc="${i}:health">${optsHtml(HEALTH,c.health)}</select></label><label class="hym-lbl">আয়<input class="hym-inp" data-mc="${i}:income" value="${c.income||''}"></label></div><div class="hym-grid2"><label class="hym-lbl">পড়তে/লিখতে<select class="hym-sel" data-mc="${i}:lit">${optsHtml(LIT,c.lit)}</select></label></div></div>`;
};
const renderSmart=()=>{
  const docs=cfg.parsedDocs||[];
  let cards='';
  if(docs.length){
    cards+=`<div style="font-weight:800;font-size:12px">📋 সদস্য কনফিগারেশন (${docs.length} জন)</div>`;
    for(let i=0;i<docs.length;i++)cards+=memberCard(i);
    cards+='<button class="hym-btn green" id="hym-confirm-family">✅ কনফার্ম ও ধাপ ৮-এ অটোফিল</button>';
  }
  return `<div class="hym-card"><div style="display:flex;justify-content:space-between;align-items:center"><b>🧠 স্মার্ট ফ্যামিলি স্ক্যান ডায়ালগ</b><button class="hym-btn soft" id="hym-copy-ai" style="width:auto">AI Prompt কপি</button></div><label class="hym-lbl">OCR/AI আউটপুট পেস্ট করুন:<textarea id="hym-ocr-ta" class="hym-ta" rows="3" placeholder="[MEMBER-1]...[/MEMBER-1]">${cfg.ocrInput||''}</textarea></label><button class="hym-btn blue" id="hym-submit-ocr">📥 সাবমিট (সদস্য কার্ড তৈরি করুন)</button></div>${cards}`;
};
const renderLinked=()=>`<div class="hym-card"><b>🔗 সব ধাপের লিংকড কনফিগারেশন</b><div class="hym-grid2"><label class="hym-lbl">খানাপ্রধানের ফোন<input class="hym-inp" data-cfg="mobile" value="${cfg.mobile}"></label><label class="hym-lbl">বাড়ির ঠিকানা<input class="hym-inp" data-cfg="addr" value="${cfg.addr}"></label></div><div class="hym-grid2"><label class="hym-lbl">ওয়ার্ড<select class="hym-sel" data-cfg="ward">${[1,2,3,4,5,6,7,8,9].map(i=>{const v=`ওয়ার্ড নং ০${i}`;return `<option ${cfg.ward===v?'selected':''}>${v}</option>`;}).join('')}</select></label><label class="hym-lbl">পোস্ট কোড<input class="hym-inp" data-cfg="post" value="${cfg.post}"></label></div><div class="hym-grid2"><label class="hym-lbl">পুরুষ সদস্য<input class="hym-inp" data-cfg="maleCount" value="${cfg.maleCount}"></label><label class="hym-lbl">নারী সদস্য<input class="hym-inp" data-cfg="femaleCount" value="${cfg.femaleCount}"></label></div><div class="hym-grid3"><label class="hym-lbl">মোট সদস্য<input class="hym-inp" data-cfg="totalMembers" value="${cfg.totalMembers}"></label><label class="hym-lbl">&lt;১৮<input class="hym-inp" data-cfg="childUnder18" value="${cfg.childUnder18}"></label><label class="hym-lbl">রুম<input class="hym-inp" data-cfg="roomCount" value="${cfg.roomCount}"></label></div><div class="hym-grid2"><label class="hym-lbl">খানাপ্রধান শিক্ষা<input class="hym-inp" data-cfg="headEdu" value="${cfg.headEdu}"></label><label class="hym-lbl">স্বামীর শিক্ষা<input class="hym-inp" data-cfg="spouseEdu" value="${cfg.spouseEdu}"></label></div><div class="hym-grid3"><button class="hym-btn soft ${cfg.floor==='ঢালাই'?'on':''}" data-floor="ঢালাই">ঢালাই</button><button class="hym-btn soft ${cfg.floor==='মাটি'?'on':''}" data-floor="মাটি">মাটি</button><button class="hym-btn soft ${cfg.floor==='উভয়'?'on':''}" data-floor="উভয়">উভয়</button></div><div class="hym-grid2"><label class="hym-lbl">মোবাইল ব্যাংকিং<select class="hym-sel" data-cfg="mfs">${['কোন হিসাব খোলা নাই','বিকাশ','নগদ','রকেট','উপায়','এমক্যাশ'].map(o=>`<option ${cfg.mfs===o?'selected':''}>${o}</option>`).join('')}</select></label><label class="hym-lbl">ব্যাংক শাখা<input class="hym-inp" data-cfg="branch" value="${cfg.branch}"></label></div><button class="hym-btn green" id="apply-linked">🔄 কনফিগারেশন প্রয়োগ করুন</button></div>`;
const renderStepButtons=()=>`<div class="hym-card"><b>🎯 ধাপ অনুযায়ী আলাদা অটোফিল</b><div class="hym-grid3">${[1,2,3,4,5,6,7,8,9].map(i=>`<button class="hym-btn ${i===3?'soft':'blue'}" data-fill-step="${i}">ধাপ ${['১','২','৩','৪','৫','৬','৭','৮','৯'][i-1]} ${i===3?'(ম্যানুয়াল)':'ফিল'}</button>`).join('')}</div></div>`;
const renderAuto=()=>`${stepBar()}${renderStepButtons()}${renderSmart()}${renderLinked()}<div class="hym-card"><div style="display:flex;justify-content:space-between;align-items:center"><b>⚡ বর্তমান ধাপ: ${stepNames[step]||''}</b><button class="hym-btn soft ${cfg.autoSync?'on':''}" id="toggle-sync" style="width:auto">${cfg.autoSync?'অটো-সিঙ্ক: ON':'অটো-সিঙ্ক: OFF'}</button></div><button class="hym-btn" id="fill-current">⚡ এই ধাপ ফিল করুন</button>${step===8?'<button class="hym-btn green" id="fill-members-direct">🟢 সব সদস্য কার্ডে অটোফিল করুন</button>':''}<div class="hym-grid2" style="margin-top:4px"><button class="hym-btn soft" id="hym-clear-box" style="background:rgba(255,149,0,.35)">🧹 উইজার্ড বক্স ক্লিয়ার</button><button class="hym-btn red" id="hym-close-btn">✕ এপ ক্লোজ</button></div></div>`;
const renderGen=()=>`<div class="hym-card"><b>🎨 গ্লাস থিম ও ব্লার ছবি</b><div class="hym-grid2"><button class="hym-btn soft ${cfg.theme==='sunset'?'on':''}" data-theme="sunset">Glassy Sunset</button><button class="hym-btn soft ${cfg.theme==='violet'?'on':''}" data-theme="violet">Glassy Violet</button><button class="hym-btn soft ${cfg.theme==='carbon'?'on':''}" data-theme="carbon">Carbon Glass</button><button class="hym-btn soft ${cfg.theme==='frost'?'on':''}" data-theme="frost">Frost Light</button></div><label class="hym-lbl">🖼️ ব্লার ব্যাকগ্রাউন্ড ছবি:<input type="file" id="hym-bg-file" accept="image/*" class="hym-inp" style="padding:4px"></label>${cfg.bgImg?'<button class="hym-btn soft" id="hym-bg-clear">ব্যাকগ্রাউন্ড ছবি মুছুন</button>':''}<label class="hym-lbl">বিভাগ<input class="hym-inp" data-cfg="div" value="${cfg.div}"></label><label class="hym-lbl">জেলা<input class="hym-inp" data-cfg="dist" value="${cfg.dist}"></label><label class="hym-lbl">উপজেলা<input class="hym-inp" data-cfg="upazila" value="${cfg.upazila}"></label><label class="hym-lbl">পৌরসভা<input class="hym-inp" data-cfg="pourashava" value="${cfg.pourashava}"></label><label class="hym-lbl">ব্যাংক শাখা<input class="hym-inp" data-cfg="branch" value="${cfg.branch}"></label><button class="hym-btn green" id="save-cfg">সেট করুন</button></div>`;
const clearBox=()=>{const keep={theme:cfg.theme,bgImg:cfg.bgImg};cfg={...DEF,...keep};save();render();status.textContent='🧹 সব ফর্ম-ডেটা মুছে ফেলা হয়েছে';};
// MOBILE DIAGNOSTIC MODAL
const showDiagnostic=()=>{
  const fields=[...document.querySelectorAll('input,select,textarea')].filter(f=>!f.closest('#'+DOCK_ID));
  const ftype=f=>{
    if(f.tagName==='SELECT')return 'native-sel';
    if(f.nextElementSibling&&f.nextElementSibling.type==='hidden')return 'vuetify-sel';
    if(f.closest('.v-select'))return 'v-select';
    if(f.closest('.v-autocomplete'))return 'v-autocomplete';
    if(f.type==='radio')return 'radio';
    if(f.type==='checkbox')return 'checkbox';
    if(f.readOnly)return 'readonly';
    return f.type||'text';
  };
  const lines=[];
  lines.push('=== AL MUHID DIAGNOSTIC ===');
  lines.push('URL: '+location.href.slice(0,80));
  lines.push('Step detected: '+detectStep());
  lines.push('Dock mounted: YES');
  lines.push('parsedDocs: '+(cfg.parsedDocs||[]).length);
  lines.push('memberConfigs: '+(cfg.memberConfigs||[]).length);
  lines.push('memberCards: '+getMemberCards().length);
  lines.push('Total fields: '+fields.length);
  lines.push('');
  lines.push('=== FIELD LIST (first 100) ===');
  fields.slice(0,100).forEach((f,i)=>{
    const label=(getLabelText(f)||'(no label)').slice(0,45);
    const hid=f.nextElementSibling&&f.nextElementSibling.type==='hidden'?f.nextElementSibling.value:'';
    lines.push(`#${i} [${ftype(f)}] id="${f.id}" ${f.disabled?'DIS ':''}${f.readOnly?'RO ':''}v="${(f.value||'').slice(0,25)}" hid="${hid.slice(0,10)}" lbl="${label}"`);
  });
  lines.push('');
  lines.push('=== RECENT LOGS (last 60) ===');
  lines.push(...logBuf.slice(-60));
  const text=lines.join('\n');
  const ov=document.createElement('div');
  ov.className='hym-diag';
  ov.innerHTML=`<div class="hym-diag-bar"><b style="padding:6px 0">🔍 DIAGNOSTIC</b><div><button id="diag-copy">📋 COPY</button> <button class="close" id="diag-close">✕</button></div></div><pre>${text.replace(/[&<>]/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;'})[c])}</pre>`;
  dock.appendChild(ov);
  ov.querySelector('#diag-close').onclick=()=>ov.remove();
  ov.querySelector('#diag-copy').onclick=async()=>{
    try{await navigator.clipboard.writeText(text);status.textContent='✅ Copied! Paste in chat';ov.querySelector('#diag-copy').textContent='✅ COPIED';}
    catch{try{const ta=document.createElement('textarea');ta.value=text;ta.style.position='fixed';ta.style.opacity='0';document.body.appendChild(ta);ta.select();document.execCommand('copy');ta.remove();status.textContent='✅ Copied (fallback)';ov.querySelector('#diag-copy').textContent='✅ COPIED';}catch{alert(text.slice(0,2000));}}
  };
  status.textContent='🔍 Diagnostic shown';
};
const bind=()=>{
  body.querySelectorAll('[data-step]').forEach(b=>b.onclick=()=>{cfg.manualStep=+b.dataset.step;step=cfg.manualStep;save();render();});
  body.querySelectorAll('[data-floor]').forEach(b=>b.onclick=()=>{cfg.floor=b.dataset.floor;save();render();});
  body.querySelectorAll('[data-theme]').forEach(b=>b.onclick=()=>{cfg.theme=b.dataset.theme;save();applyTheme();render();});
  body.querySelectorAll('[data-fill-step]').forEach(b=>b.onclick=async()=>{
    const n=+b.dataset.fillStep;
    if(n===3){status.textContent='ধাপ ৩ ম্যানুয়াল';return;}
    status.textContent=`⏳ ধাপ ${n} ফিল হচ্ছে...`;
    try{await fillByNum(n);status.textContent=`✅ ধাপ ${n} শেষ — যাচাই করুন`;}catch(e){status.textContent='❌ '+e.message;}
  });
  const bg=body.querySelector('#hym-bg-file');
  if(bg)bg.onchange=e=>{const f=e.target.files&&e.target.files[0];if(!f)return;const r=new FileReader();r.onload=()=>{const img=new Image();img.onload=()=>{const cv=document.createElement('canvas'),mw=600,sc=Math.min(1,mw/img.width);cv.width=Math.round(img.width*sc);cv.height=Math.round(img.height*sc);cv.getContext('2d').drawImage(img,0,0,cv.width,cv.height);cfg.bgImg=cv.toDataURL('image/jpeg',.72);save();applyTheme();render();};img.src=r.result;};r.readAsDataURL(f);};
  const bc=body.querySelector('#hym-bg-clear');if(bc)bc.onclick=()=>{cfg.bgImg='';save();applyTheme();render();};
  const ta=body.querySelector('#hym-ocr-ta');if(ta)ta.oninput=()=>{cfg.ocrInput=ta.value;save();};
  const cp=body.querySelector('#hym-copy-ai');if(cp)cp.onclick=()=>{navigator.clipboard.writeText(AI_PROMPT);status.textContent='AI Prompt কপি হয়েছে';};
  const sub=body.querySelector('#hym-submit-ocr');
  if(sub)sub.onclick=()=>{
    if(ta)cfg.ocrInput=ta.value;
    const docs=parseAll(cfg.ocrInput);
    cfg.parsedDocs=docs;
    cfg.memberConfigs=docs.map((d,i)=>({nameIdx:i,relation:i===0?'নিজ':'',gender:d.gender||'',edu:'',occ:'',religion:'',lit:'',health:'',income:'',marital:'',stu:''}));
    rebuild();save();render();
    status.textContent=`✅ ${docs.length} জন সদস্য তৈরি`;
  };
  body.querySelectorAll('[data-mc]').forEach(el=>{
    const [is,key]=el.dataset.mc.split(':'),i=+is;
    const upd=()=>{if(!cfg.memberConfigs[i])cfg.memberConfigs[i]={};cfg.memberConfigs[i][key]=key==='nameIdx'?+el.value:el.value;if(key==='edu')cfg.memberConfigs[i].lit=litFromEdu(el.value);if(i===0&&key==='religion')cfg.memberConfigs.forEach(c=>c.religion=el.value);rebuild();save();};
    if(el.tagName==='SELECT'){el.onchange=()=>{upd();render();};}else{el.oninput=()=>{upd();};}
  });
  const cf=body.querySelector('#hym-confirm-family');
  if(cf)cf.onclick=async()=>{
    rebuild();render();
    if(detectStep()===8){status.textContent='⏳ সদস্য কার্ডে ফিল...';const c=await fillAllMembers();status.textContent=`✅ ${c}টি ফিল্ড বসেছে; যাচাই করুন`;}
    else status.textContent='✅ সদস্য ডেটা প্রস্তুত (ধাপ ৮-এ যান)';
  };
  const al=body.querySelector('#apply-linked');if(al)al.onclick=()=>{save();rebuild();render();status.textContent='✅ কনফিগ লিংক হয়েছে';};
  const ts=body.querySelector('#toggle-sync');
  if(ts)ts.onclick=async()=>{
    cfg.autoSync=!cfg.autoSync;save();render();
    status.textContent=cfg.autoSync?'অটো-সিঙ্ক ON':'অটো-সিঙ্ক OFF';
    if(cfg.autoSync){status.textContent='⏳ ফিল করছি...';try{await fillCurrent();status.textContent='✅ ফিল সম্পন্ন';}catch(e){status.textContent='❌ '+e.message;}}
  };
  const fc=body.querySelector('#fill-current');
  if(fc)fc.onclick=async()=>{status.textContent='⏳ ফিল হচ্ছে...';try{await fillCurrent();status.textContent=`✅ ধাপ ${step} শেষ — যাচাই করুন`;}catch(e){status.textContent='❌ '+e.message;}};
  const fm=body.querySelector('#fill-members-direct');
  if(fm)fm.onclick=async()=>{status.textContent='⏳ সব সদস্য কার্ডে ফিল...';const c=await fillAllMembers();status.textContent=`✅ ${c}টি ফিল্ড বসেছে; যাচাই করুন`;};
  const c1=body.querySelector('#hym-clear-box');if(c1)c1.onclick=clearBox;
  const x1=body.querySelector('#hym-close-btn');if(x1)x1.onclick=()=>{dock.style.display='none';};
  body.querySelectorAll('[data-cfg]').forEach(i=>i.oninput=i.onchange=()=>{cfg[i.dataset.cfg]=i.value;save();});
  const sv=body.querySelector('#save-cfg');if(sv)sv.onclick=()=>{save();rebuild();render();status.textContent='সেভ হয়েছে';};
};
const render=()=>{title.textContent=`AL MUHID v21.3 · ধাপ ${['১','২','৩','৪','৫','৬','৭','৮','৯'][step-1]||step} · ${stepNames[step]||''}`;body.innerHTML=activeTab==='auto'?renderAuto():renderGen();bind();};
let last=step,busy=false;
if(cfg.autoSync){
  setTimeout(async()=>{if(busy)return;busy=true;status.textContent='⚡ প্রাথমিক অটোফিল...';try{await fillCurrent();status.textContent='✅ প্রাথমিক অটোফিল শেষ';}catch(e){status.textContent='❌ '+e.message;}busy=false;},2000);
}
window.__AL_MUHID_FC_TIMER=setInterval(async()=>{
  const d=detectStep();
  if(d!==last){
    last=d;cfg.activeStep=d;cfg.manualStep=0;step=d;save();render();
    status.textContent=`🔍 ধাপ ${step} (${stepNames[step]||''}) শনাক্ত`;
    if(cfg.autoSync&&d!==3&&!busy){
      busy=true;status.textContent=`⚡ ধাপ ${step} অটোফিল...`;
      await wait(600);
      try{await fillCurrent();status.textContent=`✅ ধাপ ${step} শেষ`;}catch(e){status.textContent='❌ '+e.message;}
      busy=false;
    }
  }
},1000);
dock.querySelector('#tab-gen').onclick=()=>{activeTab='gen';render();};
dock.querySelector('#tab-auto').onclick=()=>{activeTab='auto';render();};
dock.querySelector('#hym-diag-btn').onclick=showDiagnostic;
dock.querySelector('#hym-th').onclick=()=>{const ks=Object.keys(THEMES);cfg.theme=ks[(ks.indexOf(cfg.theme)+1)%ks.length];save();applyTheme();};
dock.querySelector('#hym-clear-all').onclick=clearBox;
dock.querySelector('#hym-close-app').onclick=()=>{dock.style.display='none';};
let w=450,h=660;
dock.querySelector('#hym-inc').onclick=()=>{w=Math.min(650,w+40);h=Math.min(790,h+40);dock.style.width=w+'px';dock.style.height=h+'px';};
dock.querySelector('#hym-dec').onclick=()=>{w=Math.max(300,w-40);h=Math.max(300,h-40);dock.style.width=w+'px';dock.style.height=h+'px';};
let min=false;
dock.querySelector('#hym-min').onclick=()=>{min=!min;body.style.display=min?'none':'flex';dock.querySelector('.hym-tabs').style.display=min?'none':'grid';dock.querySelector('.hym-ft').style.display=min?'none':'flex';dock.style.height=min?'48px':h+'px';};
let mv=false,drag=0,dx=0,dy=0;
const mvb=dock.querySelector('#hym-move');
mvb.onclick=()=>{mv=!mv;mvb.classList.toggle('active',mv);status.textContent=mv?'মুভ মোড অন':'মুভ মোড অফ';};
const sd=e=>{if(!mv&&!e.target.closest('#hym-hd'))return;drag=1;const x=e.touches?e.touches[0].clientX:e.clientX,y=e.touches?e.touches[0].clientY:e.clientY;dx=x-dock.offsetLeft;dy=y-dock.offsetTop;};
const dd=e=>{if(!drag)return;const x=e.touches?e.touches[0].clientX:e.clientX,y=e.touches?e.touches[0].clientY:e.clientY;dock.style.left=Math.max(0,x-dx)+'px';dock.style.top=Math.max(0,y-dy)+'px';dock.style.right='auto';dock.style.bottom='auto';};
dock.addEventListener('mousedown',sd);document.addEventListener('mousemove',dd);document.addEventListener('mouseup',()=>drag=0);
dock.addEventListener('touchstart',sd,{passive:true});document.addEventListener('touchmove',dd,{passive:true});document.addEventListener('touchend',()=>drag=0);
render();
window.__AL_MUHID_DEBUG=()=>{console.log('=== DEBUG ===',{step:detectStep(),cards:getMemberCards().length,docs:(cfg.parsedDocs||[]).length,cfgs:(cfg.memberConfigs||[]).length});return 'printed';};
window.__AL_MUHID_DIAG=showDiagnostic;
})();


