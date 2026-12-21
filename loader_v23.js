(() => {
'use strict';
const DOCK_ID='al-muhid-dock';
if(window.__AL_MUHID_FC_TIMER){clearInterval(window.__AL_MUHID_FC_TIMER);window.__AL_MUHID_FC_TIMER=null;}
document.getElementById(DOCK_ID)?.remove();
document.getElementById('al-muhid-fc-style')?.remove();
const VERSION='v23.0';

const KEY='al_muhid_cfg_v230';
const DEF={
  theme:'sunset', bgImg:'', autoSync:true,
  mobile:'', addr:'', post:'2270', div:'ময়মনসিংহ', dist:'ময়মনসিংহ',
  areaType:'উপজেলা', upazila:'গৌরীপুর', subLoc:'গৌরীপুর',
  pourashava:'GAURIPUR PAURASHAVA', ward:'ওয়ার্ড নং ০১',
  mar:'বিবাহিত', rel:'ইসলাম', own:'নিজস্ব', bank:'সোনালী ব্যাংক', branch:'গৌরীপুর শাখা',
  mfs:'কোন হিসাব খোলা নাই', floor:'', maleCount:'', femaleCount:'',
  thirdGenderCount:'০', totalMembers:'', childUnder18:'', roomCount:'২',
  headAge:'', headEdu:'', spouseEdu:'প্রযোজ্য নয়', socialBenefit:'না',
  abroadMale:'০', abroadFemale:'০', abroadThirdGender:'০',
  ethnicity:'না', residence:'গৌরীপুর', landOwnership:'নিজস্ব',
  separateKitchen:'না', separateRoom:'না', roof:'মাটি', wall:'টিন/কাঠ',
  waterSource:'টিউবওয়েল', fuel:'কাঠ/বাঁশ/খড়/কুটি', lpg:'০',
  toilet:'স্যানিটারি/উত্তর ল্যাট্রিন', electricity:'জাতীয় গ্রিড',
  landSize:'০.০০ একর বা তার কম', foreignRemittance:'না',
  workType:'অকৃষি খাতে শ্রম', diesel:'০',
  expFood:'1200', expMedical:'200', expEducation:'0', expHousing:'300',
  expClothing:'500', expIncome:'0', expSavings:'200', expDebt:'100', expOther:'0',
  ocrInput:'', parsedDocs:[], memberConfigs:[], members:{}
};
let cfg=(()=>{
  try{
    const s=JSON.parse(localStorage.getItem(KEY)||'{}');
    return {...DEF, ...s, parsedDocs:s.parsedDocs||[], memberConfigs:s.memberConfigs||[], members:s.members||{}};
  }catch{return {...DEF};}
})();
const save=()=>{try{localStorage.setItem(KEY, JSON.stringify(cfg));}catch{}};

const bn2en=s=>String(s||'').replace(/[০-৯]/g,c=>'0123456789'['০১২৩৪৫৬৭৮৯'.indexOf(c)]);
const en2bn=s=>String(s||'').replace(/[0-9]/g,d=>'০১২৩৪৫৬৭৮৯'[+d]);
const norm=s=>String(s||'').normalize('NFC').replace(/[\u200b\u200c\u200d]/g,'')
  .replace(/[০-৯]/g,c=>'0123456789'['০১২৩৪৫৬৭৮৯'.indexOf(c)])
  .replace(/[\s\-–—_:：|।,\(\)\/\.]+/g,'').toLowerCase();
const wait=ms=>new Promise(r=>setTimeout(r,ms));
const isVis=el=>!!(el && el.getClientRects().length>0 && getComputedStyle(el).visibility!=='hidden' && getComputedStyle(el).display!=='none');
const inDock=el=>!!(el && el.closest && el.closest('#'+DOCK_ID));
const mark=el=>{if(!el)return;try{const o=el.style.outline;el.style.outline='2px solid #34c759';setTimeout(()=>{el.style.outline=o;},1500);}catch{}};
const fireClick=el=>{
  if(!el)return;
  try{el.scrollIntoView({block:'center'});}catch{}
  const o={bubbles:true,cancelable:true,composed:true,view:window};
  ['pointerdown','mousedown','pointerup','mouseup'].forEach(t=>{
    try{el.dispatchEvent(t.startsWith('pointer')?new PointerEvent(t,o):new MouseEvent(t,o));}catch{}
  });
  try{el.click();}catch{try{el.dispatchEvent(new MouseEvent('click',o));}catch{}}
};
const logBuf=[];
const dlog=(...a)=>{
  const m=a.map(x=>typeof x==='object'?JSON.stringify(x):String(x)).join(' ');
  logBuf.push(new Date().toISOString().slice(11,19)+' '+m);
  if(logBuf.length>300)logBuf.shift();
  try{console.log('[AL-MUHID]',...a);}catch{}
};

const setTextInput=(el,val)=>{
  if(!el||val===undefined||val===null||val==='')return false;
  const v=String(val).trim();
  try{
    if(el.type==='number'){try{el.disabled=false;el.readOnly=false;}catch{}}
    const proto=el.tagName==='TEXTAREA'?HTMLTextAreaElement.prototype:HTMLInputElement.prototype;
    const setter=Object.getOwnPropertyDescriptor(proto,'value')?.set;
    if(setter)setter.call(el,v); else el.value=v;
    if(el._valueTracker){try{el._valueTracker.setValue('');}catch{}}
    try{el.focus();}catch{}
    el.dispatchEvent(new Event('input',{bubbles:true,composed:true}));
    el.dispatchEvent(new Event('change',{bubbles:true,composed:true}));
    el.dispatchEvent(new Event('blur',{bubbles:true,composed:true}));
    const tf=el.closest('.v-text-field,.v-input');
    if(tf && tf.__vue__){
      try{
        if('internalValue' in tf.__vue__)tf.__vue__.internalValue=v;
        if('lazyValue' in tf.__vue__)tf.__vue__.lazyValue=v;
        tf.__vue__.$emit('input',v);
        tf.__vue__.$emit('change',v);
      }catch{}
    }
    mark(el);
    dlog('setText OK:',el.type||'text',v.slice(0,30));
    return true;
  }catch(e){dlog('setText FAIL:',e.message);return false;}
};hhere
  const itemText=it=>{
  if(it===null||it===undefined)return '';
  if(typeof it!=='object')return String(it);
  for(const k of ['name','bn_name','bnName','title','text','label','en_name','enName','value']){
    if(typeof it[k]==='string' && it[k].trim())return it[k];
  }
  return Object.values(it).filter(v=>typeof v==='string').join(' ');
};
const itemValue=it=>{
  if(it===null||it===undefined)return it;
  if(typeof it!=='object')return it;
  return it.id!==undefined?it.id:(it.value!==undefined?it.value:it);
};

const setVSelect=async(vSel,target)=>{
  if(!vSel||target===undefined||target===null||target==='')return false;
  const vm=vSel.__vue__;
  const tn=norm(target);
  if(!tn)return false;
  dlog('VSelect try:',target,'| hasVm:',!!vm,'| name:',vm?.$options?.name);

  const wasDis=vm&&vm.disabled;
  if(wasDis){try{vm.disabled=false;}catch{}}
  const finish=ok=>{
    if(wasDis){try{vm.disabled=true;}catch{}}
    return ok;
  };

  const tryFromItems=()=>{
    if(!vm)return false;
    let items=vm.items||(vm.$props&&vm.$props.items)||vm.listData||vm.filteredItems||[];
    if(!Array.isArray(items)||!items.length)return false;
    let match=items.find(it=>norm(itemText(it))===tn||String(itemValue(it))===String(target));
    if(!match)match=items.find(it=>{const t=norm(itemText(it));return t&&(t.includes(tn)||tn.includes(t));});
    if(!match)return false;
    const val=itemValue(match);
    try{
      if(typeof vm.setValue==='function'){vm.setValue(val);}
      if(typeof vm.selectItem==='function'){try{vm.selectItem(match);}catch{}}
      vm.internalValue=val;
      vm.$emit('input',val);
      vm.$emit('change',val);
      const inp=vSel.querySelector('input');
      if(inp){try{inp.value=itemText(match);}catch{}}
      mark(vSel);
      dlog('VSelect OK (vue):',target,'=>',itemText(match),'val:',val);
      return true;
    }catch(e){dlog('VSelect emit err:',e.message);return false;}
  };

  if(tryFromItems())return finish(true);
  const slot=vSel.querySelector('.v-input__slot')||vSel;
  fireClick(slot);
  await wait(350);
  if(tryFromItems()){try{document.body.click();}catch{}return finish(true);}

  const opts=[...document.querySelectorAll('.v-menu__content .v-list-item, [role="option"]')].filter(o=>isVis(o)&&!inDock(o));
  let opt=opts.find(o=>norm(o.innerText)===tn);
  if(!opt)opt=opts.find(o=>{const t=norm(o.innerText);return t&&(t.includes(tn)||tn.includes(t));});
  if(opt){
    fireClick(opt);
    await wait(250);
    mark(vSel);
    dlog('VSelect OK (dom):',target);
    return finish(true);
  }
  try{document.body.click();}catch{}
  dlog('VSelect FAIL:',target,'items:',((vm&&(vm.items||vm.$props?.items))||[]).length,'domOpts:',opts.length);
  return finish(false);
};
  const findPanel=kw=>{
  const panels=[...document.querySelectorAll('.v-expansion-panel')].filter(isVis);
  for(const p of panels){
    const h=p.querySelector('.v-expansion-panel-header');
    if(!h)continue;
    const ht=norm(h.innerText);
    if(kw.some(k=>ht.includes(norm(k)))){
      if(h.getAttribute('aria-expanded')==='false'){try{fireClick(h);}catch{}}
      return p;
    }
  }
  return null;
};
const panelVSelects=p=>p?[...p.querySelectorAll('.v-select')].filter(v=>isVis(v)&&!inDock(v)):[];
const panelTexts=p=>p?[...p.querySelectorAll('input[type="text"],input[type="number"],input[type="email"],textarea')].filter(el=>isVis(el)&&!el.closest('.v-select')&&!el.closest('.v-file-input')&&!inDock(el)):[];
const panelRadios=p=>p?[...p.querySelectorAll('input[type="radio"]')].filter(isVis):[];
const panelChecks=p=>p?[...p.querySelectorAll('input[type="checkbox"]')].filter(isVis):[];

const calcAge=dob=>{
  const m=bn2en(dob).match(/(\d{1,2})[\/\-.](\d{1,2})[\/\-.](\d{4})/);
  if(!m)return null;
  const [dd,mm,yy]=[+m[1],+m[2],+m[3]];
  const n=new Date();
  let a=n.getFullYear()-yy;
  if(n.getMonth()+1<mm||(n.getMonth()+1===mm&&n.getDate()<dd))a--;
  return a;
};
const parseOcrBlock=raw=>{
  const txt=String(raw||'').replace(/\u00a0/g,' '), out={};
  const lines=txt.split(/\r?\n/).map(x=>x.replace(/[•●▪]/g,' ').trim()).filter(Boolean);
  const clean=v=>String(v||'').replace(/^\s*[-:：|]+\s*/,'').replace(/\s{2,}/g,' ').trim();
  const valFor=re=>{
    for(const l of lines){
      if(re.test(l)){const m=l.match(/(?:[:：|]|\s{2,})\s*(.+)$/);if(m&&clean(m[1]))return clean(m[1]);}
    }
    return '';
  };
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
  if(dm){
    const a=dm[1].split(/[\/\-.]/).map(Number); let [dd,mm,yy]=a;
    if(yy<100)yy+=yy>30?1900:2000;
    if(dd>=1&&dd<=31&&mm>=1&&mm<=12&&yy>=1900&&yy<=new Date().getFullYear())
      out.dob=`${String(dd).padStart(2,'0')}/${String(mm).padStart(2,'0')}/${yy}`;
  }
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

const rebuild=()=>{
  const docs=cfg.parsedDocs||[], cfgs=cfg.memberConfigs||[];
  if(!cfgs.length)return;
  const members={};
  let male=0, female=0, under18=0;

  // First pass: build all members
  cfgs.forEach((c,i)=>{
    const idx=i+1;
    const doc=docs[c.nameIdx]||docs[i]||{};
    const age=calcAge(doc.dob);
    const gender=c.gender||doc.gender||'';
    if(gender==='পুরুষ')male++;
    if(gender==='নারী')female++;
    if(age!==null&&age<18)under18++;
    members[idx]={
      bn:doc.bn||'', en:doc.en||'', nid:doc.nid||'', dob:doc.dob||'',
      faBn:doc.faBn||'', faEn:doc.faEn||'', moBn:doc.moBn||'', moEn:doc.moEn||'',
      gender, age, idType:doc.idType||'',
      rel:c.relation||(idx===1?'নিজ':''),
      religion:c.religion||cfg.rel||'',
      marital:c.marital||cfg.mar||'',
      edu:c.edu||'', lit:c.lit||'', occ:c.occ||'', stu:c.stu||'',
      health:c.health||'', income:c.income!==undefined&&c.income!==''?String(c.income):''
    };
  });

  // ⭐ NEW: Child father/mother fallback from spouse + applicant
  const applicant=members[1];
  let spouseIdx=0;
  cfgs.forEach((c,i)=>{
    if(/স্বামী|স্ত্রী/.test(c.relation||''))spouseIdx=i+1;
  });
  const spouse=spouseIdx>0?members[spouseIdx]:null;
  const applicantMale=applicant?.gender==='পুরুষ';
  const spouseMale=spouse?.gender==='পুরুষ';

  cfgs.forEach((c,i)=>{
    const idx=i+1;
    const m=members[idx];
    if(!m)return;
    const rel=m.rel||'';
    const isChild=/পুত্র|কন্যা|ছেলে|মেয়ে|সন্তান/.test(rel);
    if(!isChild)return;

    // Father: applicant (if male) OR spouse (if male)
    if(!m.faBn || !m.faEn){
      if(applicantMale && applicant?.bn){
        m.faBn=m.faBn||applicant.bn;
        m.faEn=m.faEn||applicant.en;
        dlog('Child',idx,'faBn from applicant(male):',m.faBn);
      } else if(spouse && spouseMale && spouse.bn){
        m.faBn=m.faBn||spouse.bn;
        m.faEn=m.faEn||spouse.en;
        dlog('Child',idx,'faBn from spouse(male):',m.faBn);
      }
    }
    // Mother: applicant (if female) OR spouse (if female)
    if(!m.moBn || !m.moEn){
      if(!applicantMale && applicant?.bn){
        m.moBn=m.moBn||applicant.bn;
        m.moEn=m.moEn||applicant.en;
        dlog('Child',idx,'moBn from applicant(female):',m.moBn);
      } else if(spouse && !spouseMale && spouse.bn){
        m.moBn=m.moBn||spouse.bn;
        m.moEn=m.moEn||spouse.en;
        dlog('Child',idx,'moBn from spouse(female):',m.moBn);
      }
    }
  });

  cfg.members=members;
  cfg.maleCount=en2bn(male);
  cfg.femaleCount=en2bn(female);
  cfg.totalMembers=en2bn(cfgs.length);
  cfg.childUnder18=en2bn(under18);
  if(members[1]){
    cfg.headAge=members[1].age?en2bn(members[1].age):'';
    cfg.headEdu=members[1].edu||cfg.headEdu||'';
    cfg.mar=members[1].marital||cfg.mar;
    cfg.rel=members[1].religion||cfg.rel;
  }
  save();
};
  const fillStep1=async()=>{
  const m=cfg.members[1]||{};
  const p=findPanel(['যাচাইকরণ']); if(!p)return 0;
  const vs=panelVSelects(p), txs=panelTexts(p), rds=panelRadios(p);
  let cnt=0;
  if(vs[0]&&await setVSelect(vs[0],'ফ্যামিলি কার্ড'))cnt++;
  if(m.idType&&rds.length){
    const r=rds.find(x=>x.value===String(m.idType)) ||
            rds.find(x=>{const t=norm(x.parentElement?.innerText||'');return m.idType==='1'?t.includes('জাতীয়')||t.includes('এনআইডি'):t.includes('জন্ম');});
    if(r&&!r.checked){fireClick(r);mark(r);cnt++;}
  }
  await wait(250);
  const dobEl=txs.find(el=>/dd\/mm\/yyyy/i.test(el.placeholder||''));
  const beforeDob=dobEl?txs.filter(el=>el!==dobEl&&el.getBoundingClientRect().top<=dobEl.getBoundingClientRect().top+5):txs.slice(0,3);
  const [bnEl,enEl,nidEl]=beforeDob.slice(-3);
  if(bnEl&&m.bn){setTextInput(bnEl,m.bn);cnt++;}
  if(enEl&&m.en){setTextInput(enEl,m.en);cnt++;}
  if(nidEl&&m.nid){setTextInput(nidEl,m.nid);cnt++;}
  await wait(700);
  if(dobEl&&m.dob){setTextInput(dobEl,m.dob);cnt++;}
  if(m.gender&&vs.length>1){
    const gv=vs[vs.length-1];
    if(await setVSelect(gv,m.gender))cnt++;
  }
  return cnt;
};

const fillStep2=async()=>{
  const m=cfg.members[1]||{};
  const p=findPanel(['ব্যক্তিগততথ্য','ব্যক্তিগত তথ্য']); if(!p)return 0;
  const vs=panelVSelects(p), txs=panelTexts(p);
  let cnt=0;
  const [faBn,faEn,moBn,moEn]=txs;
  if(faBn&&m.faBn){setTextInput(faBn,m.faBn);cnt++;}
  if(faEn&&m.faEn){setTextInput(faEn,m.faEn);cnt++;}
  if(moBn&&m.moBn){setTextInput(moBn,m.moBn);cnt++;}
  if(moEn&&m.moEn){setTextInput(moEn,m.moEn);cnt++;}
  if(cfg.mobile&&txs[4]){setTextInput(txs[4],cfg.mobile);cnt++;}
  await wait(300);
  if(vs[0]&&await setVSelect(vs[0],m.marital||cfg.mar))cnt++;
  await wait(250);
  if(vs[1]&&await setVSelect(vs[1],m.religion||cfg.rel))cnt++;
  return cnt;
};
  const fillStep4=async()=>{
  const p=findPanel(['যোগাযোগেরতথ্য','যোগাযোগের তথ্য']); if(!p)return 0;
  const vs=panelVSelects(p), txs=panelTexts(p), cbs=panelChecks(p);
  let cnt=0;
  const seq=[
    [0,cfg.div||'ময়মনসিংহ',800],
    [1,cfg.dist||'ময়মনসিংহ',800],
    [2,cfg.areaType||'উপজেলা',800],
    [3,cfg.upazila||'গৌরীপুর',800],
    [4,cfg.subLoc||'গৌরীপুর',600],
    [5,cfg.pourashava||'GAURIPUR PAURASHAVA',600],
    [6,cfg.ward||'ওয়ার্ড নং ০১',300]
  ];
  for(const [i,val,w] of seq){
    if(vs[i]&&val){if(await setVSelect(vs[i],val))cnt++;await wait(w);}
  }
  if(txs[0]&&cfg.post){setTextInput(txs[0],cfg.post);cnt++;}
  if(txs[1]&&cfg.addr){setTextInput(txs[1],cfg.addr);cnt++;}
  if(cbs[0]&&!cbs[0].checked){fireClick(cbs[0]);mark(cbs[0]);cnt++;}
  return cnt;
};

const fillStep5=async()=>{
  const p=findPanel(['ফ্যামিলিকার্ডঅনুযায়ী','ফ্যামিলি কার্ড অনুযায়ী']); if(!p)return 0;
  const vs=panelVSelects(p);
  let cnt=0;
  const vals=[
    cfg.maleCount||'০', cfg.femaleCount||'০', cfg.thirdGenderCount||'০',
    cfg.socialBenefit||'না', cfg.mfs||'কোন হিসাব খোলা নাই',
    cfg.abroadMale||'০', cfg.abroadFemale||'০', cfg.abroadThirdGender||'০'
  ];
  for(let i=0;i<vs.length;i++){
    const val=vals[i];
    if(val){if(await setVSelect(vs[i],val))cnt++;await wait(220);}
  }
  return cnt;
};

const fillStep6=async()=>{
  const p=findPanel(['ব্যাংক/এমএফএস','ব্যাংক/এমএফএসতথ্য']); if(!p)return 0;
  const vs=panelVSelects(p), rds=panelRadios(p);
  let cnt=0;
  if(rds.length&&!rds[0].checked){fireClick(rds[0]);mark(rds[0]);cnt++;}
  await wait(400);
  const seq=[
    [0,cfg.own||'নিজস্ব',400],
    [1,cfg.bank||'সোনালী ব্যাংক',700],
    [2,cfg.branch||'গৌরীপুর শাখা',400]
  ];
  for(const [i,val,w] of seq){
    if(vs[i]&&val){if(await setVSelect(vs[i],val))cnt++;await wait(w);}
  }
  return cnt;
};
  const fillStep7=async()=>{
  const p=findPanel(['যোগ্যতারঅন্যান্যতথ্য','যোগ্যতার অন্যান্য তথ্য']); if(!p)return 0;
  const vs=panelVSelects(p), cbs=panelChecks(p), txs=panelTexts(p);
  let cnt=0;
  const vals=[
    cfg.ethnicity||'না', cfg.residence||'গৌরীপুর', cfg.landOwnership||'নিজস্ব',
    cfg.totalMembers||'', cfg.childUnder18||'', cfg.headAge||'', cfg.headEdu||'',
    cfg.spouseEdu||'প্রযোজ্য নয়', cfg.separateKitchen||'না', cfg.separateRoom||'না',
    cfg.wall||'টিন/কাঠ', cfg.waterSource||'টিউবওয়েল',
    cfg.fuel||'কাঠ/বাঁশ/খড়/কুটি', cfg.lpg||'০',
    cfg.toilet||'স্যানিটারি/উত্তর ল্যাট্রিন', cfg.electricity||'জাতীয় গ্রিড',
    cfg.landSize||'০.০০ একর বা তার কম', cfg.foreignRemittance||'না',
    cfg.workType||'অকৃষি খাতে শ্রম', cfg.diesel||'০'
  ];
  for(let i=0;i<Math.min(vs.length,vals.length);i++){
    const v=vals[i];
    if(v){if(await setVSelect(vs[i],v))cnt++;await wait(200);}
  }
  const wantCheck=['ঢালাই','মাটি','মোবাইলফোন','খাট','বৈদ্যুতিকপাখা','টিউবওয়েল','চেয়ার'];
  cbs.forEach(cb=>{
    const lbl=norm(cb.closest('label,div')?.innerText||cb.parentElement?.innerText||'');
    if(wantCheck.some(w=>lbl.includes(w)) && !cb.checked){fireClick(cb);mark(cb);cnt++;}
  });
  const roomEl=txs.find(el=>el.type==='number'||el.type==='text');
  if(roomEl&&cfg.roomCount){setTextInput(roomEl,cfg.roomCount);cnt++;}
  return cnt;
};

const fillStep8=async()=>{
  const p=findPanel(['ফ্যামিলিসদস্য','ফ্যামিলি সদস্য']); if(!p){dlog('step8: panel not found');return 0;}
  // Wait for cards to load (may be conditionally rendered)
  let cards=[];
  for(let i=0;i<5;i++){
    cards=[...p.querySelectorAll('.v-card')].filter(c=>c.querySelectorAll('input').length>=5);
    if(cards.length)break;
    await wait(800);
  }
  const activeCards=cards.filter(c=>{
    const firstText=[...c.querySelectorAll('input[type="text"]')].find(i=>!i.closest('.v-select'));
    return firstText && !firstText.disabled;
  });
  dlog('Step8 cards:',cards.length,'active:',activeCards.length);
  if(!activeCards.length)return 0;

  let cnt=0;
  for(let ci=0;ci<activeCards.length;ci++){
    const card=activeCards[ci];
    const memberIdx=ci+2;
    const m=cfg.members[memberIdx];
    if(!m){dlog('Step8 no member data for idx',memberIdx);continue;}
    const txs=panelTexts(card);
    const vs=panelVSelects(card);
    const rds=panelRadios(card);
    const dobEl=txs.find(e=>/dd\/mm\/yyyy/i.test(e.placeholder||''));
    const textsBefore=txs.filter(e=>e!==dobEl);
    if(textsBefore[0]&&m.bn){setTextInput(textsBefore[0],m.bn);cnt++;}
    if(textsBefore[1]&&m.en){setTextInput(textsBefore[1],m.en);cnt++;}
    if(textsBefore[2]&&m.faBn){setTextInput(textsBefore[2],m.faBn);cnt++;}
    if(textsBefore[3]&&m.moBn){setTextInput(textsBefore[3],m.moBn);cnt++;}
    if(dobEl&&m.dob){setTextInput(dobEl,m.dob);cnt++;}
    const nidEl=txs.find(e=>e!==dobEl && /numeric/i.test(e.getAttribute('inputmode')||''));
    if(nidEl&&m.nid){setTextInput(nidEl,m.nid);cnt++;}
    if(m.idType&&rds.length>=2){
      const r=rds.find(x=>x.value===String(m.idType));
      if(r&&!r.checked){fireClick(r);mark(r);cnt++;}
    }
    const vvals=[m.rel,m.gender,m.edu,m.occ,m.health,m.lit,m.marital,m.religion];
    for(let vi=0;vi<vs.length;vi++){
      const val=vvals[vi];
      if(val){if(await setVSelect(vs[vi],val))cnt++;await wait(180);}
    }
    await wait(300);
  }
  return cnt;
};

const fillStep9=async()=>{
  const p=findPanel(['অর্থব্যবহার','অর্থ ব্যবহার']); if(!p)return 0;
  const nums=[...p.querySelectorAll('input[type="number"],input[type="text"]')].filter(isVis);
  let cnt=0;
  const vals=[
    cfg.expFood,cfg.expMedical,cfg.expEducation,cfg.expHousing,cfg.expClothing,
    cfg.expIncome,cfg.expSavings,cfg.expDebt,cfg.expOther
  ];
  for(let i=0;i<Math.min(nums.length,vals.length);i++){
    if(vals[i]!==undefined&&vals[i]!==''){setTextInput(nums[i],vals[i]);cnt++;}
  }
  return cnt;
};

// ⭐ NEW: click "পরবর্তী ধাপ"
const clickNext=async()=>{
  const btns=[...document.querySelectorAll('button')].filter(b=>{
    if(!isVis(b)||inDock(b))return false;
    return /পরবর্তী\s*ধাপ/.test(b.innerText||'');
  });
  if(!btns.length){dlog('clickNext: no button');return false;}
  const preferred=btns.find(b=>b.classList.contains('family-card-form-footer__btn--next'))||btns[btns.length-1];
  dlog('clickNext:',preferred.className.slice(0,50));
  fireClick(preferred);
  await wait(1500);
  return true;
};

// ⭐ NEW: Detect current step (viewport + sidebar method)
const stepPanelMap=[
  [1,['যাচাইকরণ']],
  [2,['ব্যক্তিগততথ্য','ব্যক্তিগত তথ্য','ব্যক্তিগত']],
  [3,['ছবিওসনাক্তকরণ','ছবি ও সনাক্তকরণ','ছবি']],
  [4,['যোগাযোগেরতথ্য','যোগাযোগের তথ্য']],
  [5,['ফ্যামিলিকার্ডঅনুযায়ী','ফ্যামিলি কার্ড অনুযায়ী']],
  [6,['ব্যাংক/এমএফএস','ব্যাংক/এমএফএসতথ্য']],
  [7,['যোগ্যতারঅন্যান্যতথ্য','যোগ্যতার অন্যান্য তথ্য']],
  [8,['ফ্যামিলিসদস্য','ফ্যামিলি সদস্য']],
  [9,['অর্থব্যবহার','অর্থ ব্যবহার']]
];
const matchStepByText=(t)=>{
  for(const [num,kws] of stepPanelMap){
    if(kws.some(k=>t.includes(norm(k))))return num;
  }
  return 0;
};
const detectCurrentStep=()=>{
  // Method 1: sidebar active item
  const sb=document.querySelector('.family-card-sidebar');
  if(sb){
    const active=sb.querySelector('.v-list-item--active,[class*="step"][class*="active"]');
    if(active){
      const n=matchStepByText(norm(active.innerText));
      if(n)return n;
    }
  }
  // Method 2: panel closest to viewport center
  const panels=[...document.querySelectorAll('.v-expansion-panel')].filter(isVis);
  if(panels.length){
    const cy=window.innerHeight/2;
    let best=null,bestD=99999;
    panels.forEach(p=>{
      const r=p.getBoundingClientRect();
      if(r.bottom<0||r.top>window.innerHeight)return;
      const visTop=Math.max(r.top,0);
      const visBot=Math.min(r.bottom,window.innerHeight);
      const mid=(visTop+visBot)/2;
      const d=Math.abs(mid-cy);
      if(d<bestD){bestD=d;best=p;}
    });
    if(best){
      const h=best.querySelector('.v-expansion-panel-header');
      if(h){const n=matchStepByText(norm(h.innerText));if(n)return n;}
    }
  }
  return cfg.activeStep||1;
};

// ⭐ UPDATED: Master fill with wizard navigation
const fillAllSteps=async(cb)=>{
  rebuild();
  let total=0;
  const order=[
    {n:1, fn:fillStep1, advance:true},
    {n:2, fn:fillStep2, advance:true},
    {n:3, fn:null, advance:true, skip:true},
    {n:4, fn:fillStep4, advance:true},
    {n:5, fn:fillStep5, advance:true},
    {n:6, fn:fillStep6, advance:true},
    {n:7, fn:fillStep7, advance:true},
    {n:8, fn:fillStep8, advance:true},
    {n:9, fn:fillStep9, advance:false}
  ];
  for(const t of order){
    const cur=detectCurrentStep();
    dlog(`fillAll: target step ${t.n}, detected ${cur}`);
    // If not on this step, try next click to reach
    let tries=0;
    while(detectCurrentStep()!==t.n && tries<3){
      if(!await clickNext())break;
      tries++;
      await wait(600);
    }
    if(t.skip){
      if(cb)cb(`⏭️ ধাপ ৩ ম্যানুয়াল (ছবি/স্বাক্ষর) — এগোচ্ছি`);
      if(t.advance){await clickNext();await wait(1200);}
      continue;
    }
    if(cb)cb(`⏳ ধাপ ${t.n} ফিল হচ্ছে...`);
    let c=0;
    try{
      c=await t.fn();
      total+=c||0;
      if(cb)cb(`✅ ধাপ ${t.n}: ${c}টি ফিল্ড`);
    }catch(e){
      dlog(`step ${t.n} err:`,e.message);
      if(cb)cb(`❌ ধাপ ${t.n}: ${e.message}`);
    }
    await wait(600);
    if(t.advance){
      const moved=await clickNext();
      if(moved&&cb)cb(`➡️ ধাপ ${t.n+1}-এ যাচ্ছি`);
      await wait(1000);
    }
  }
  if(cb)cb(`✅ শেষ! মোট ${total}টি ফিল্ড`);
  return total;
};
  const st=document.createElement('style'); st.id='al-muhid-fc-style';
st.textContent=`#${DOCK_ID}{position:fixed;right:10px;bottom:10px;width:420px;max-width:95vw;height:620px;max-height:85vh;z-index:999999;border-radius:22px;display:flex;flex-direction:column;overflow:hidden;font:12px/1.4 system-ui,sans-serif;color:#fff;box-shadow:0 16px 40px rgba(0,0,0,.5);border:1.5px solid rgba(255,255,255,.35);background:linear-gradient(135deg,rgba(255,94,58,.92),rgba(138,43,226,.9))}
#${DOCK_ID} .hd{display:flex;justify-content:space-between;align-items:center;padding:8px 12px;background:rgba(0,0,0,.25);font-weight:800;font-size:13px}
#${DOCK_ID} .hd button{background:rgba(255,255,255,.2);border:1px solid rgba(255,255,255,.4);color:#fff;border-radius:8px;padding:3px 8px;font-size:12px;cursor:pointer}
#${DOCK_ID} .stepbar{padding:6px 12px;background:rgba(0,0,0,.35);font-size:12px;font-weight:700;display:flex;justify-content:space-between;align-items:center}
#${DOCK_ID} .stepbar .badge{background:#34c759;padding:2px 10px;border-radius:999px;font-size:11px}
#${DOCK_ID} .bd{flex:1;overflow:auto;padding:8px;display:flex;flex-direction:column;gap:6px}
#${DOCK_ID} .card{background:rgba(255,255,255,.14);border:1px solid rgba(255,255,255,.25);border-radius:14px;padding:8px;display:flex;flex-direction:column;gap:5px}
#${DOCK_ID} .btn{border:0;border-radius:10px;padding:8px;font-weight:800;font-size:12px;color:#fff;background:#007aff;cursor:pointer;width:100%}
#${DOCK_ID} .btn.g{background:#34c759} #${DOCK_ID} .btn.o{background:#ff9500} #${DOCK_ID} .btn.r{background:#ff3b30}
#${DOCK_ID} .g2{display:grid;grid-template-columns:1fr 1fr;gap:4px} #${DOCK_ID} .g3{display:grid;grid-template-columns:repeat(3,1fr);gap:4px}
#${DOCK_ID} .btn.s{background:rgba(255,255,255,.22);border:1px solid rgba(255,255,255,.35);padding:6px 4px;font-size:11px}
#${DOCK_ID} input,#${DOCK_ID} textarea,#${DOCK_ID} select{width:100%;padding:5px 7px;border-radius:8px;border:1px solid rgba(255,255,255,.35);background:rgba(0,0,0,.3);color:#fff;font-size:11px;box-sizing:border-box}
#${DOCK_ID} .st{padding:5px 10px;background:rgba(0,0,0,.3);font-size:11px;font-weight:600;display:flex;justify-content:space-between;gap:6px}
#${DOCK_ID} .diag{position:absolute;inset:0;background:rgba(0,0,0,.95);padding:10px;overflow:auto;font:10px/1.4 monospace;white-space:pre-wrap;z-index:10}`;
document.head.appendChild(st);

const dock=document.createElement('div'); dock.id=DOCK_ID;
dock.innerHTML=`<div class="hd"><span>AL MUHID ${VERSION}</span><div><button id="d-diag">🔍</button> <button id="d-min">⌄</button> <button id="d-x">✕</button></div></div>
<div class="stepbar"><span id="step-text">ধাপ ১ · যাচাইকরণ</span><span class="badge" id="step-badge">SYNC ON</span></div>
<div class="bd">
  <div class="card">
    <button class="btn g" id="run-all">🚀 সব ধাপ অটোফিল</button>
    <div class="g3">
      <button class="btn s" data-f="1">১ যাচাই</button>
      <button class="btn s" data-f="2">২ ব্যক্তি</button>
      <button class="btn s" data-f="4">৪ ঠিকানা</button>
      <button class="btn s" data-f="5">৫ প্রোগ্রাম</button>
      <button class="btn s" data-f="6">৬ ব্যাংক</button>
      <button class="btn s" data-f="7">৭ যোগ্যতা</button>
      <button class="btn s" data-f="8">৮ সদস্য</button>
      <button class="btn s" data-f="9">৯ অর্থ</button>
    </div>
  </div>
  <div class="card">
    <b>OCR / সদস্য ডেটা</b>
    <textarea id="ocr-ta" rows="3" placeholder="[MEMBER-1]...[/MEMBER-1]">${cfg.ocrInput||''}</textarea>
    <button class="btn" id="ocr-sub">📥 সাবমিট OCR</button>
  </div>
  <div class="card">
    <b>ম্যানুয়াল / ক্রাইটেরিয়া</b>
    <div class="g2">
      <input placeholder="মোবাইল" id="c-mobile" value="${cfg.mobile}">
      <input placeholder="গ্রাম/বাড়ি" id="c-addr" value="${cfg.addr}">
      <input placeholder="ওয়ার্ড" id="c-ward" value="${cfg.ward}">
      <input placeholder="পোস্ট" id="c-post" value="${cfg.post}">
      <input placeholder="রুম" id="c-room" value="${cfg.roomCount}">
      <input placeholder="বিভাগ" id="c-div" value="${cfg.div}">
      <input placeholder="জেলা" id="c-dist" value="${cfg.dist}">
      <input placeholder="উপজেলা" id="c-upa" value="${cfg.upazila}">
      <input placeholder="পৌরসভা" id="c-pou" value="${cfg.pourashava}">
      <input placeholder="ব্যাংক" id="c-bank" value="${cfg.bank}">
      <input placeholder="শাখা" id="c-branch" value="${cfg.branch}">
    </div>
    <button class="btn o" id="save-cfg">সেভ করুন</button>
  </div>
  <div class="card"><button class="btn r" id="clear-all">🧹 সব ডেটা মুছুন</button></div>
</div>
<div class="st"><span id="status">প্রস্তুত — 🚀 চাপুন</span></div>`;
document.body.appendChild(dock);

const bodyEl=dock.querySelector('.bd'), statusEl=dock.querySelector('#status');
const stepTextEl=dock.querySelector('#step-text'), stepBadgeEl=dock.querySelector('#step-badge');
let diagEl=null;
let currentStep=detectCurrentStep();

const STEP_NAMES={1:'যাচাইকরণ',2:'ব্যক্তিগত',3:'ছবি',4:'যোগাযোগ',5:'প্রোগ্রাম',6:'ব্যাংক',7:'যোগ্যতা',8:'সদস্য ফরম',9:'অর্থ ব্যবহার'};
const STEP_BN={1:'১',2:'২',3:'৩',4:'৪',5:'৫',6:'৬',7:'৭',8:'৮',9:'৯'};
const setStatus=t=>{statusEl.textContent=t;};
const updateStepBadge=()=>{
  stepTextEl.textContent=`ধাপ ${STEP_BN[currentStep]||currentStep} · ${STEP_NAMES[currentStep]||''}`;
};

// ⭐ Auto-sync: watch step changes
let syncTimer=setInterval(()=>{
  const detected=detectCurrentStep();
  if(detected!==currentStep){
    dlog('step changed:',currentStep,'->',detected);
    currentStep=detected;
    cfg.activeStep=detected;
    save();
    updateStepBadge();
    if(cfg.autoSync&&detected!==3){
      setStatus(`🔍 ধাপ ${detected} শনাক্ত — অটো-ফিল শুরু...`);
      setTimeout(async()=>{
        try{
          rebuild();
          if(detected===1)await fillStep1();
          else if(detected===2)await fillStep2();
          else if(detected===4)await fillStep4();
          else if(detected===5)await fillStep5();
          else if(detected===6)await fillStep6();
          else if(detected===7)await fillStep7();
          else if(detected===8)await fillStep8();
          else if(detected===9)await fillStep9();
          setStatus(`✅ ধাপ ${detected} অটো-ফিল সম্পন্ন`);
        }catch(e){setStatus('❌ '+e.message);}
      },600);
    } else {
      setStatus(`🔍 ধাপ ${detected} শনাক্ত`);
    }
  }
},800);
window.__AL_MUHID_FC_TIMER=syncTimer;

const showDiag=()=>{
  if(diagEl){diagEl.remove();diagEl=null;return;}
  const panels=[...document.querySelectorAll('.v-expansion-panel-header')].map(h=>h.innerText.trim().slice(0,40));
  const lines=[
    `=== DIAGNOSTIC ${VERSION} ===`,
    'URL: '+location.href,
    'parsedDocs: '+(cfg.parsedDocs||[]).length,
    'memberConfigs: '+(cfg.memberConfigs||[]).length,
    'members built: '+Object.keys(cfg.members||{}).length,
    'currentStep: '+currentStep,
    'autoSync: '+cfg.autoSync,
    'Panels: '+panels.join(' | '),
    '',
    '--- Members ---',
    ...Object.entries(cfg.members||{}).map(([k,m])=>`[${k}] bn="${m.bn}" en="${m.en}" rel="${m.rel}" gender="${m.gender}" faBn="${m.faBn}" moBn="${m.moBn}"`),
    '',
    '--- Logs (last 60) ---',
    ...logBuf.slice(-60)
  ].join('\n');
  diagEl=document.createElement('div');
  diagEl.className='diag';
  diagEl.innerHTML=`<button class="btn g" id="diag-copy" style="margin-bottom:6px">📋 COPY ALL</button><div>${lines.replace(/[&<>]/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;'})[c])}</div>`;
  dock.appendChild(diagEl);
  diagEl.querySelector('#diag-copy').onclick=async()=>{
    try{await navigator.clipboard.writeText(lines);setStatus('✅ Copied!');}
    catch{alert(lines.slice(0,3000));}
  };
};

dock.querySelector('#d-diag').onclick=showDiag;
dock.querySelector('#d-min').onclick=()=>{bodyEl.style.display=bodyEl.style.display==='none'?'flex':'none';};
dock.querySelector('#d-x').onclick=()=>{clearInterval(syncTimer);dock.remove();};

dock.querySelector('#run-all').onclick=async()=>{
  setStatus('⏳ শুরু হচ্ছে...');
  cfg.autoSync=false;  // temporarily disable during master fill
  try{
    await fillAllSteps(setStatus);
    cfg.autoSync=true;
    setStatus(`✅ শেষ! ম্যানুয়াল: ছবি/স্বাক্ষর/মোবাইল/ব্লক/অ্যাকাউন্ট নং`);
  }catch(e){cfg.autoSync=true;setStatus('❌ '+e.message);}
};

dock.querySelectorAll('[data-f]').forEach(b=>{
  b.onclick=async()=>{
    const n=+b.dataset.f;
    setStatus('⏳ ধাপ '+n+'...');
    cfg.autoSync=false;
    try{
      rebuild();
      let c=0;
      if(n===1)c=await fillStep1(); else if(n===2)c=await fillStep2();
      else if(n===4)c=await fillStep4(); else if(n===5)c=await fillStep5();
      else if(n===6)c=await fillStep6(); else if(n===7)c=await fillStep7();
      else if(n===8)c=await fillStep8(); else if(n===9)c=await fillStep9();
      setStatus(`✅ ধাপ ${n}: ${c}টি ফিল্ড`);
    }catch(e){setStatus('❌ '+e.message);}
    finally{cfg.autoSync=true;}
  };
});

dock.querySelector('#ocr-sub').onclick=()=>{
  const ta=dock.querySelector('#ocr-ta'); if(!ta)return;
  cfg.ocrInput=ta.value; save();
  const docs=parseAll(cfg.ocrInput);
  cfg.parsedDocs=docs;
  cfg.memberConfigs=docs.map((d,i)=>({
    nameIdx:i, relation:i===0?'নিজ':'', gender:d.gender||'',
    edu:'', occ:'', religion:cfg.rel, lit:'', health:'', income:'', marital:cfg.mar, stu:''
  }));
  rebuild(); save();
  setStatus(`✅ ${docs.length} জন সদস্য লোড হয়েছে`);
};

dock.querySelector('#save-cfg').onclick=()=>{
  const g=id=>dock.querySelector(id)?.value.trim();
  Object.assign(cfg,{
    mobile:g('#c-mobile'), addr:g('#c-addr'), ward:g('#c-ward'), post:g('#c-post'),
    roomCount:g('#c-room'), div:g('#c-div'), dist:g('#c-dist'), upazila:g('#c-upa'),
    pourashava:g('#c-pou'), bank:g('#c-bank'), branch:g('#c-branch')
  });
  save(); rebuild();
  setStatus('✅ সেটিংস সেভ হয়েছে');
};

dock.querySelector('#clear-all').onclick=()=>{
  if(!confirm('সব ডেটা মুছবেন?'))return;
  localStorage.removeItem(KEY); location.reload();
};

updateStepBadge();
rebuild();
setStatus('প্রস্তুত — 🚀 সব ধাপ অটোফিল চাপুন');
})();
