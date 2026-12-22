(() => {
'use strict';
const HOST_ID='al-muhid-pro-host';
if(document.getElementById(HOST_ID))return;

const STORAGE_KEY='al_muhid_pro_v4_final';
const sleep=ms=>new Promise(r=>setTimeout(r,ms));
const bn2en=s=>String(s||'').replace(/[০-৯]/g,d=>'০১২৩৪৫৬৭৮৯'.indexOf(d));
const en2bn=n=>String(n).replace(/\d/g,d=>'০১২৩৪৫৬৭৮৯'[d]);
const norm=s=>String(s||'').normalize('NFC').replace(/[\u200b\u200c\u200d]/g,'').replace(/[০-৯]/g,d=>'0123456789'['০১২৩৪৫৬৭৮৯'.indexOf(d)]).replace(/[\s\-–—_:：|।,\(\)\/\.\*]+/g,'').toLowerCase();

const STEPS=[
  {id:1,name:'যাচাইকরণ',noAutofill:false,tab:'0'},
  {id:2,name:'ব্যক্তিগত তথ্য',noAutofill:false,tab:'1'},
  {id:3,name:'ছবি ও সনাক্তকরণ',noAutofill:true,tab:'9'},
  {id:4,name:'যোগাযোগের তথ্য',noAutofill:false,tab:'2'},
  {id:5,name:'প্রোগ্রাম অনুযায়ী তথ্য',noAutofill:false,tab:'3'},
  {id:6,name:'ব্যাংক/এমএফএস তথ্য',noAutofill:false,tab:'4'},
  {id:7,name:'যোগ্যতার অন্যান্য তথ্য',noAutofill:false,tab:'5'},
  {id:8,name:'পারিবারিক তথ্য',noAutofill:false,tab:'6'},
  {id:9,name:'অর্থ ব্যবহার',noAutofill:false,tab:'10'},
  {id:10,name:'অতিরিক্ত তথ্য',noAutofill:true,tab:'7'},
  {id:11,name:'সম্মতি ও ঘোষণা',noAutofill:true,tab:'11'}
];

const MEMBER_COLORS={
  1:{main:'#2563eb',tint:'#eff6ff'},
  2:{main:'#059669',tint:'#ecfdf5'},
  3:{main:'#7c3aed',tint:'#f5f3ff'},
  4:{main:'#d97706',tint:'#fffbeb'},
  5:{main:'#db2777',tint:'#fdf2f8'}
};

const FIELDS=[
  {key:'nameBn',label:'নাম (বাংলা)'},{key:'nameEn',label:'নাম (ইংরেজি)'},
  {key:'nid',label:'এনআইডি / জন্মনিবন্ধন'},{key:'dob',label:'জন্ম তারিখ (DD/MM/YYYY)'},
  {key:'relation',label:'সম্পর্ক'},{key:'fatherBn',label:'পিতার নাম (বাংলা)'},
  {key:'motherBn',label:'মাতার নাম (বাংলা)'},{key:'gender',label:'লিঙ্গ'},
  {key:'education',label:'শিক্ষাগত যোগ্যতা'},{key:'occupation',label:'পেশা'},
  {key:'income',label:'আয়'}
];

const DEFAULTS={
  step:1,activeMember:1,theme:'sage',scale:100,minimized:false,autoSync:true,
  elapsed:0,pos:{x:null,y:null},
  area:{
    div:'ময়মনসিংহ',dist:'ময়মনসিংহ',areaType:'উপজেলা',upazila:'গৌরীপুর',
    subLoc:'গৌরীপুর',pourashava:'GAURIPUR PAURASHAVA',ward:'ওয়ার্ড নং ০২',
    post:'2270',addr:'',bank:'সোনালী ব্যাংক',branch:'গৌরীপুর শাখা',sameAddress:true
  },
  step5:{social:'না',mfs:'কোন হিসাব খোলা নাই',abroadMale:'০',abroadFemale:'০',abroadThird:'০'},
  step7:{
    ethnicity:'না',residence:'জেলা পৌরসভা',landOwnership:'নিজস্ব',
    spouseEdu:'স্বামী নেই',separateKitchen:'না',separateRoom:'না',
    roof:'টিন/কাঠ',wall:'টিন/কাঠের',water:'টিউবওয়েল',
    fuel:'খড়/পাতা',lpg:'০ কেজি',toilet:'স্যানিটারি/উত্তর ল্যাট্রিন',
    electricity:'জাতীয় গ্রিড',landSize:'০.০০ একর বা তার কম',
    foreignRemittance:'না',workType:'অকৃষি খাতে শ্রম',diesel:'০ কেজি',roomCount:'১',
    assets:['মোবাইল ফোন','খাট','বৈদ্যুতিক পাখা','টিউবওয়েল']
  },
  step9:{food:1200,medical:200,education:0,housing:300,clothing:500,income:0,savings:200,debt:100,other:0},
  members:{1:{},2:{},3:{},4:{},5:{}},
  applied:{1:false,2:false,3:false,4:false,5:false},
  ocrRaw:''
};

function mergeDeep(base,ext){
  const out=Object.assign({},base);
  if(!ext||typeof ext!=='object')return out;
  for(const k of Object.keys(ext)){
    if(ext[k]&&typeof ext[k]==='object'&&!Array.isArray(ext[k]))out[k]=mergeDeep(base[k]||{},ext[k]);
    else if(ext[k]!==undefined)out[k]=ext[k];
  }
  return out;
}
let state=mergeDeep(DEFAULTS,(()=>{try{return JSON.parse(localStorage.getItem(STORAGE_KEY)||'null');}catch{return null;}})());
const save=()=>{try{localStorage.setItem(STORAGE_KEY,JSON.stringify(state));}catch{}};
const copyText=t=>{
  try{navigator.clipboard?.writeText(t);return;}catch{}
  try{const ta=document.createElement('textarea');ta.value=t;document.body.appendChild(ta);ta.select();document.execCommand('copy');ta.remove();}catch{}
};

function normalizeDob(raw=''){
  const s=bn2en(raw).trim().replace(/[-.]/g,'/');
  if(/^\d{4}\/\d{1,2}\/\d{1,2}$/.test(s)){const [y,m,d]=s.split('/');return `${d.padStart(2,'0')}/${m.padStart(2,'0')}/${y}`;}
  const m=s.match(/^(\d{1,2})\/(\d{1,2})\/(\d{4})$/);
  if(m)return `${m[1].padStart(2,'0')}/${m[2].padStart(2,'0')}/${m[3]}`;
  return s;
}

function parseOcrText(raw){
  const txt=String(raw||'').trim();
  if(!txt)return [];
  if(txt.startsWith('{')||txt.startsWith('[')){
    try{
      const j=JSON.parse(txt),arr=Array.isArray(j)?j:[j];
      return arr.map((o,i)=>({
        memberIndex:Number(o.memberIndex||o.index||i+1),
        nameBn:o.nameBn||o.bn||o.name||'',
        nameEn:o.nameEn||o.en||'',
        nid:bn2en(o.nid||o.id||'').replace(/\D/g,''),
        dob:normalizeDob(o.dob||''),
        relation:o.relation||'',occupation:o.occupation||o.occ||'',
        income:bn2en(o.income||'').replace(/[^\d.]/g,''),
        fatherBn:o.fatherBn||o.faBn||'',motherBn:o.motherBn||o.moBn||'',
        gender:o.gender||'',marital:o.marital||o.mar||''
      }));
    }catch{}
  }
  const blocks=[...txt.matchAll(/\[MEMBER[-_ ]?(\d+)\]([\s\S]*?)\[\/MEMBER[-_ ]?\1\]/gi)];
  if(blocks.length){
    return blocks.map(m=>{
      const b=m[2],idx=+m[1],pick=re=>{const mm=b.match(re);return mm?mm[1].trim():'';};
      return{
        memberIndex:idx,
        nameBn:pick(/নাম\s*\(বাংলা\)\s*[:：|]\s*(.+)/i)||pick(/নাম\s*[:：|]\s*([^\r\n]+)/i),
        nameEn:pick(/নাম\s*\(ইংরেজি\)\s*[:：|]\s*(.+)/i),
        fatherBn:pick(/পিতা\s*\(বাংলা\)\s*[:：|]\s*(.+)/i),
        motherBn:pick(/মাতা\s*\(বাংলা\)\s*[:：|]\s*(.+)/i),
        gender:pick(/লিঙ্গ\s*[:：|]\s*(.+)/i),
        dob:normalizeDob(pick(/জন্ম\s*তারিখ\s*[:：|]\s*(.+)/i)),
        nid:bn2en(pick(/নম্বর\s*[:：|]\s*(\d{10,17})/i)).replace(/\D/g,''),
        relation:pick(/সম্পর্ক\s*[:：|]\s*(.+)/i),
        occupation:pick(/পেশা\s*[:：|]\s*(.+)/i),
        income:bn2en(pick(/আয়\s*[:：|]\s*(.+)/i)).replace(/[^\d.]/g,'')
      };
    });
  }
  return [];
}

function applyChildParentFallback(){
  const m1=state.members[1]||{};
  let spouseKey=0;
  for(let i=2;i<=5;i++){
    if(/স্বামী|স্ত্রী/.test(state.members[i]?.relation||'')){spouseKey=i;break;}
  }
  const sp=spouseKey?state.members[spouseKey]:null;
  const m1Male=/পুরুষ/.test(m1.gender||'');
  for(let i=2;i<=5;i++){
    const m=state.members[i];
    if(!m||!m.nameBn)continue;
    if(/পুত্র|কন্যা|ছেলে|মেয়ে|সন্তান/.test(m.relation||'')){
      if(!m.fatherBn){
        if(m1Male&&m1.nameBn)m.fatherBn=m1.nameBn;
        else if(sp&&/পুরুষ/.test(sp.gender||'')&&sp.nameBn)m.fatherBn=sp.nameBn;
      }
      if(!m.motherBn){
        if(!m1Male&&m1.nameBn)m.motherBn=m1.nameBn;
        else if(sp&&/নারী/.test(sp.gender||'')&&sp.nameBn)m.motherBn=sp.nameBn;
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
  const cards=[...document.querySelectorAll('.family-card-form-card')].filter(e=>e.getClientRects().length>0);
  if(cards.length){
    const tab=cards[cards.length-1].getAttribute('data-family-card-tab');
    const f=STEPS.find(s=>s.tab===tab);
    if(f)return f.id;
  }
  return state.step||1;
}

function goToPortalStep(n){
  const all=[...document.querySelectorAll('.family-card-form-step')];
  if(all[n-1]){all[n-1].click();return true;}
  return false;
}

function getPortalPanel(stepNum){
  const s=STEPS[stepNum-1];if(!s)return null;
  const byTab=document.querySelector(`.family-card-form-card[data-family-card-tab="${s.tab}"]`);
  if(byTab)return byTab;
  const vis=[...document.querySelectorAll('.family-card-form-card')].filter(e=>e.getClientRects().length>0);
  return vis[vis.length-1]||document.querySelector('form')||document.body;
}

function getLabelOf(el){
  const block=el.closest('.v-input,.keyboard-datepicker,.col,.row,.v-input--selection-controls')||el.parentElement;
  return (block?.querySelector('label')?.innerText||block?.parentElement?.querySelector('label')?.innerText||'').trim();
}
function findInputByLabel(container,regexList){
  if(!container)return null;
  const regs=regexList.map(r=>r instanceof RegExp?r:new RegExp(r,'i'));
  const inputs=[...container.querySelectorAll('input[type="text"],input[type="number"],input[type="email"],input[type="date"],textarea')]
    .filter(el=>!el.closest('.v-select')&&el.type!=='hidden');
  for(const el of inputs){
    const lbl=getLabelOf(el);
    if(!lbl)continue;
    const n=norm(lbl);
    if(regs.some(r=>r.test(n)||r.test(lbl)))return el;
  }
  return null;
}
function findVSelectByLabel(container,regexList){
  if(!container)return null;
  const regs=regexList.map(r=>r instanceof RegExp?r:new RegExp(r,'i'));
  const selects=[...container.querySelectorAll('.v-select')];
  for(const vs of selects){
    const lbl=getLabelOf(vs);
    if(!lbl)continue;
    const n=norm(lbl);
    if(regs.some(r=>r.test(n)||r.test(lbl)))return vs;
  }
  return null;
}

function setNativeInput(el,val){
  if(!el||val===undefined||val===null||val==='')return false;
  const v=String(val).trim();
  try{
    const wasDis=el.disabled,wasRo=el.readOnly;
    if(wasDis)el.disabled=false;
    if(wasRo)el.readOnly=false;
    const proto=el.tagName==='TEXTAREA'?HTMLTextAreaElement.prototype:HTMLInputElement.prototype;
    const setter=Object.getOwnPropertyDescriptor(proto,'value')?.set;
    if(setter)setter.call(el,v);else el.value=v;
    el.dispatchEvent(new Event('input',{bubbles:true,composed:true}));
    el.dispatchEvent(new Event('change',{bubbles:true,composed:true}));
    el.dispatchEvent(new Event('blur',{bubbles:true,composed:true}));
    const tf=el.closest('.v-input');
    if(tf&&tf.__vue__){
      try{tf.__vue__.internalValue=v;tf.__vue__.lazyValue=v;tf.__vue__.$emit('input',v);tf.__vue__.$emit('change',v);}catch{}
    }
    if(wasDis)el.disabled=true;
    if(wasRo)el.readOnly=true;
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

async function setVuetifySelect(vSel,target){
  if(!vSel||target===undefined||target===null||target==='')return false;
  const tn=norm(target);
  if(!tn)return false;
  const vm=vSel.__vue__;
  if(vm){
    const wasDis=vm.disabled;
    if(wasDis)try{vm.disabled=false;}catch{}
    const items=vm.items||(vm.$props&&vm.$props.items)||vm.listData||vm.filteredItems||[];
    if(Array.isArray(items)&&items.length){
      let match=items.find(it=>norm(itemText(it))===tn);
      if(!match)match=items.find(it=>{const t=norm(itemText(it));return t&&(t.includes(tn)||tn.includes(t));});
      if(match){
        const val=itemValue(match);
        try{
          if(typeof vm.setValue==='function')vm.setValue(val);
          if(typeof vm.selectItem==='function')try{vm.selectItem(match);}catch{}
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
    await sleep(300);
    const opts=[...document.querySelectorAll('.v-menu__content .v-list-item')].filter(o=>getComputedStyle(o).display!=='none');
    const opt=opts.find(o=>norm(o.innerText)===tn)||opts.find(o=>norm(o.innerText).includes(tn));
    if(opt){opt.click();await sleep(150);return true;}
  }catch{}
  return false;
}

function setRadioInBlock(container,blockLabelRegex,optionText){
  if(!container)return false;
  const regs=Array.isArray(blockLabelRegex)?blockLabelRegex:[blockLabelRegex];
  const blocks=[...container.querySelectorAll('.v-input--radio-group')];
  for(const b of blocks){
    const txt=norm(b.innerText||'');
    if(regs.some(r=>r.test(txt))){
      const radios=[...b.querySelectorAll('input[type="radio"]')];
      const target=radios.find(r=>norm(r.closest('label')?.innerText||r.parentElement?.innerText||'').includes(norm(optionText)));
      if(target){target.click();return true;}
    }
  }
  return false;
}

function clickCheckboxByLabel(container,labelRegex){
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
  const p=getPortalPanel(1);if(!p)return 0;
  let n=0;const m1=state.members[1]||{};
  if(await setVuetifySelect(findVSelectByLabel(p,[/ভাতাকার্যক্রম/]),'ফ্যামিলি কার্ড'))n++;
  if(setRadioInBlock(p,[/যাচাইকরণেরধরন/],m1.idType==='2'?'জন্মনিবন্ধন':'এনআইডি'))n++;
  await sleep(200);
  const bn=findInputByLabel(p,[/সম্পূর্ণনামবাংলা/]);
  const en=findInputByLabel(p,[/সম্পূর্ণনামইংরেজি/]);
  const nid=findInputByLabel(p,[/জাতীয়পরিচিতিনম্বর/]);
  const dob=findInputByLabel(p,[/জন্মতারিখ/]);
  if(bn&&m1.nameBn){setNativeInput(bn,m1.nameBn);n++;}
  if(en&&m1.nameEn){setNativeInput(en,m1.nameEn);n++;}
  if(nid&&m1.nid){setNativeInput(nid,m1.nid);n++;}
  await sleep(600);
  if(dob&&m1.dob){setNativeInput(dob,m1.dob);n++;}
  if(m1.gender&&await setVuetifySelect(findVSelectByLabel(p,[/^লিঙ্গ/]),m1.gender))n++;
  return n;
}

async function fillPortalStep2(){
  const p=getPortalPanel(2);if(!p)return 0;
  let n=0;const m1=state.members[1]||{};
  const faBn=findInputByLabel(p,[/পিতারনামবাংলা/]);
  const faEn=findInputByLabel(p,[/পিতারনামইংরেজি/]);
  const moBn=findInputByLabel(p,[/মাতারনামবাংলা/]);
  const moEn=findInputByLabel(p,[/মাতারনামইংরেজি/]);
  if(faBn&&m1.fatherBn){setNativeInput(faBn,m1.fatherBn);n++;}
  if(faEn&&m1.fatherEn){setNativeInput(faEn,m1.fatherEn);n++;}
  if(moBn&&m1.motherBn){setNativeInput(moBn,m1.motherBn);n++;}
  if(moEn&&m1.motherEn){setNativeInput(moEn,m1.motherEn);n++;}
  if(m1.marital&&await setVuetifySelect(findVSelectByLabel(p,[/বৈবাহিকঅবস্থা/]),m1.marital))n++;
  if(await setVuetifySelect(findVSelectByLabel(p,[/^ধর্ম$/]),m1.religion||'ইসলাম'))n++;
  return n;
}

async function fillPortalStep4(){
  const p=getPortalPanel(4);if(!p)return 0;
  let n=0;const a=state.area;
  const pairs=[
    [/বিভাগ/,a.div],[/^জেলা/,a.dist],[/এলাকারধরন/,a.areaType],
    [/^উপজেলা/,a.upazila],[/সাবলোকেশন/,a.subLoc],[/^পৌরসভা/,a.pourashava],
    [/ওয়ার্ড|ওয়ার্ড/,a.ward]
  ];
  for(const [re,val] of pairs){
    const vs=findVSelectByLabel(p,[re]);
    if(vs&&val){if(await setVuetifySelect(vs,val))n++;await sleep(200);}
  }
  const post=findInputByLabel(p,[/পোস্টকোড/]);
  if(post&&a.post){setNativeInput(post,a.post);n++;}
  const addr=findInputByLabel(p,[/গ্রাম|বাড়ি|রোড|ব্লক|সেকশন/]);
  if(addr&&a.addr){setNativeInput(addr,a.addr);n++;}
  if(a.sameAddress&&clickCheckboxByLabel(p,/তথ্যসংগ্রহেরঠিকানাএকই/))n++;
  return n;
}

async function fillPortalStep5(){
  const p=getPortalPanel(5);if(!p)return 0;
  let n=0;
  const countM=Object.values(state.members).filter(m=>m&&m.nameBn&&/পুরুষ/.test(m.gender||'')).length;
  const countF=Object.values(state.members).filter(m=>m&&m.nameBn&&/নারী/.test(m.gender||'')).length;
  const vals=[
    [/পুরুষসদস্যসংখ্যা/,en2bn(countM)||'০'],
    [/নারীসদস্যসংখ্যা/,en2bn(countF)||'০'],
    [/হিজড়াসদস্যসংখ্যা|হিজড়াসদস্যসংখ্যা/,'০'],
    [/সমাজসেবা/,state.step5.social||'না'],
    [/মোবাইলব্যাংকিং/,state.step5.mfs||'কোন হিসাব খোলা নাই'],
    [/বিদেশে.*পুরুষ/,state.step5.abroadMale||'০'],
    [/বিদেশে.*মহিলা|বিদেশে.*নারী/,state.step5.abroadFemale||'০'],
    [/বিদেশে.*হিজড়া|বিদেশে.*হিজড়া/,state.step5.abroadThird||'০']
  ];
  for(const [re,val] of vals){
    const vs=findVSelectByLabel(p,[re]);
    if(vs&&val){if(await setVuetifySelect(vs,val))n++;await sleep(180);}
  }
  return n;
}

async function fillPortalStep6(){
  const p=getPortalPanel(6);if(!p)return 0;
  let n=0;
  if(setRadioInBlock(p,[/অ্যাকাউন্টধরন/],'ব্যাংক'))n++;
  await sleep(250);
  const vals=[
    [/অ্যাকাউন্টেরমালিকানা/,'নিজ'],
    [/ব্যাংকেরনাম/,state.area.bank||'সোনালী ব্যাংক'],
    [/ব্যাংকশাখারনাম/,state.area.branch||'গৌরীপুর শাখা']
  ];
  for(const [re,val] of vals){
    const vs=findVSelectByLabel(p,[re]);
    if(vs&&val){if(await setVuetifySelect(vs,val))n++;await sleep(200);}
  }
  return n;
}

async function fillPortalStep7(){
  const p=getPortalPanel(7);if(!p)return 0;
  let n=0;const s7=state.step7;
  const totalM=Object.values(state.members).filter(m=>m&&m.nameBn).length;
  const childM=Object.values(state.members).filter(m=>m&&m.nameBn&&m.dob&&(()=>{
    const m1=bn2en(m.dob).match(/(\d{1,2})\/(\d{1,2})\/(\d{4})/);if(!m1)return false;
    return new Date().getFullYear()-(+m1[3])<18;
  })()).length;
  const vlist=[
    [/ক্ষুদ্রনৃগোষ্ঠী/,s7.ethnicity],
    [/কোথায়অবস্থিত|কোথায়অবস্থিত/,s7.residence],
    [/মালিকানাধরণ/,s7.landOwnership],
    [/খানারসদস্যসংখ্যা/,en2bn(totalM)||'১'],
    [/খানারশিশুসংখ্যা/,en2bn(childM)||'০'],
    [/খানারপ্রধানেরবয়স/,state.members[1]?.age?en2bn(state.members[1].age)+' বছর':'৪১-৫৯ বছর'],
    [/খানাপ্রধানেরশিক্ষা/,state.members[1]?.education||'নিরক্ষর'],
    [/স্বামীরশিক্ষা/,s7.spouseEdu],
    [/পৃথকরান্নাঘর/,s7.separateKitchen],
    [/পৃথকখাবারঘর|পৃথককক্ষ/,s7.separateRoom],
    [/প্রধানঘরেরছাদ/,s7.roof],
    [/প্রধানঘরেরদেয়াল/,s7.wall],
    [/খাবারপানিরউৎস/,s7.water],
    [/রান্নারজ্বালানি/,s7.fuel],
    [/এলপিজি/,s7.lpg],
    [/পায়খানা|টয়লেট/,s7.toilet],
    [/বিদ্যুৎলাইনেরউৎস/,s7.electricity],
    [/মোটজমিরপরিমাণ/,s7.landSize],
    [/বিদেশে.*অর্থ/,s7.foreignRemittance],
    [/কৃষিঅথবাঅকৃষিশ্রমিক/,s7.workType],
    [/ডিজেল/,s7.diesel],
    [/মোটরুম|মোটকক্ষ/,s7.roomCount]
  ];
  for(const [re,val] of vlist){
    const vs=findVSelectByLabel(p,[re]);
    if(vs&&val){if(await setVuetifySelect(vs,val))n++;await sleep(160);}
  }
  if(clickCheckboxByLabel(p,/^মাটি$/))n++;
  for(const a of (s7.assets||[])){if(clickCheckboxByLabel(p,new RegExp(a)))n++;}
  return n;
}

function getMemberBlocks(panel){
  if(!panel)return [];
  const allInputs=[...panel.querySelectorAll('input[type="text"],input[type="number"],textarea')].filter(el=>!el.closest('.v-select'));
  const starts=allInputs.filter(el=>/সম্পূর্ণনামবাংলায়|সম্পুর্ণনামবাংলায়/.test(norm(getLabelOf(el))));
  return starts.map((startEl,i)=>{
    const endEl=starts[i+1]||null;
    const blockInputs=[];
    let cur=startEl.closest('.v-input,.row,.col,.fm-member-card,.v-card')||panel;
    for(const el of allInputs){
      const afterStart=startEl.compareDocumentPosition(el)&Node.DOCUMENT_POSITION_FOLLOWING||el===startEl;
      const beforeEnd=!endEl||el.compareDocumentPosition(endEl)&Node.DOCUMENT_POSITION_FOLLOWING;
      if(afterStart&&beforeEnd)blockInputs.push(el);
    }
    const rootBlock=startEl.closest('.fm-member-card,.v-card,.v-expansion-panel-content')||panel;
    return {index:i+1,root:rootBlock,inputs:blockInputs,startEl,endEl};
  });
}

async function fillPortalStep8Member(memberIndex){
  const p=getPortalPanel(8);if(!p)return 0;
  const blocks=getMemberBlocks(p);
  const blk=blocks.find(b=>b.index===memberIndex);
  if(!blk)return 0;
  const m=state.members[memberIndex]||{};
  let n=0;
  const bn=blk.startEl;
  const en=findInputByLabel(blk.root,[/সম্পূর্ণনামইংরেজিতে|সম্পুর্ণনামইংরেজিতে/])||blk.inputs[1];
  const fa=findInputByLabel(blk.root,[/পিতারনাম/]);
  const mo=findInputByLabel(blk.root,[/মাতারনাম/]);
  const dob=findInputByLabel(blk.root,[/জন্মতারিখ/]);
  const nid=findInputByLabel(blk.root,[/এনআইডি|জন্মনিবন্ধননম্বর/]);
  const income=findInputByLabel(blk.root,[/বাৎসরিকআয়|বার্ষিকআয়|আয়/]);
  if(bn&&m.nameBn){setNativeInput(bn,m.nameBn);n++;}
  if(en&&m.nameEn){setNativeInput(en,m.nameEn);n++;}
  if(fa&&m.fatherBn){setNativeInput(fa,m.fatherBn);n++;}
  if(mo&&m.motherBn){setNativeInput(mo,m.motherBn);n++;}
  if(dob&&m.dob){setNativeInput(dob,m.dob);n++;}
  if(nid&&m.nid){setNativeInput(nid,m.nid);n++;}
  if(income&&m.income){setNativeInput(income,m.income);n++;}
  const vsMap=[
    [/খানাপ্রধানেরসাথেসম্পর্ক|সম্পর্ক/,m.relation],
    [/^লিঙ্গ/,m.gender],
    [/বৈবাহিকঅবস্থা/,m.marital||'অবিবাহিত'],
    [/^ধর্ম/,m.religion||'ইসলাম'],
    [/পড়তেলিখতেপারেন/,m.literacy||'পড়তে ও লিখতে পারেন'],
    [/শিক্ষাগতযোগ্যতা/,m.education||'এসএসসি'],
    [/জীবিকা|পেশা/,m.occupation||'বেকার'],
    [/স্বাস্থ্যঅবস্থা/,m.health||'কর্মক্ষম']
  ];
  for(const [re,val] of vsMap){
    if(!val)continue;
    const vs=findVSelectByLabel(blk.root,[re]);
    if(vs){if(await setVuetifySelect(vs,val))n++;await sleep(150);}
  }
  if(m.idType)setRadioInBlock(blk.root,[/পরিচয়পত্রেরধরন|পরিচয়/],m.idType==='2'?'জন্মনিবন্ধন':'জাতীয় পরিচিতি');
  return n;
}

async function fillPortalStep9(){
  const p=getPortalPanel(9);if(!p)return 0;
  const nums=[...p.querySelectorAll('input[type="number"]')];
  const s9=state.step9;
  const vals=[s9.food,s9.medical,s9.education,s9.housing,s9.clothing,s9.income,s9.savings,s9.debt,s9.other];
  let n=0;
  for(let i=0;i<Math.min(nums.length,vals.length);i++){
    if(setNativeInput(nums[i],vals[i]))n++;
  }
  return n;
}

const THEMES={
  sage:{bg:'linear-gradient(155deg,rgba(220,247,232,.58),rgba(16,122,86,.42) 55%,rgba(11,36,28,.82))',accent:'linear-gradient(135deg,#0f8a57,#19b374)',ink:'#f4fff9',card:'rgba(255,255,255,.16)',border:'rgba(255,255,255,.34)'},
  sunset:{bg:'linear-gradient(155deg,rgba(255,112,82,.45),rgba(124,58,237,.38) 55%,rgba(20,24,42,.82))',accent:'linear-gradient(135deg,#ff7a59,#7c5cff)',ink:'#fff',card:'rgba(255,255,255,.14)',border:'rgba(255,255,255,.30)'},
  slate:{bg:'linear-gradient(155deg,rgba(186,230,253,.40),rgba(59,130,246,.35) 55%,rgba(15,23,42,.84))',accent:'linear-gradient(135deg,#0284c7,#4f46e5)',ink:'#f8fafc',card:'rgba(255,255,255,.14)',border:'rgba(255,255,255,.28)'}
};

const host=document.createElement('div');
host.id=HOST_ID;
host.style.cssText='position:fixed;inset:0;pointer-events:none;z-index:2147483647;';
const root=host.attachShadow({mode:'open'});

function renderUI(){
  const th=THEMES[state.theme]||THEMES.sage;
  root.innerHTML=`
  <style>
    :host{all:initial;font-family:"Hind Siliguri","Noto Sans Bengali",system-ui,sans-serif}
    .wrap{position:fixed;right:12px;bottom:12px;width:min(430px,95vw);max-height:90vh;display:flex;flex-direction:column;pointer-events:auto;transform:scale(${state.scale/100});transform-origin:bottom right;color:${th.ink};background:${th.bg};backdrop-filter:blur(22px) saturate(170%);border:1px solid ${th.border};border-radius:22px;box-shadow:0 24px 64px rgba(0,0,0,.42);overflow:hidden}
    .hdr{display:flex;justify-content:space-between;align-items:center;gap:6px;padding:9px 11px;background:rgba(255,255,255,.12);border-bottom:1px solid ${th.border};cursor:grab;touch-action:none;user-select:none}
    .title{font-weight:800;font-size:13px;white-space:nowrap}
    .tools{display:flex;gap:4px;align-items:center}
    .ibtn{border:1px solid ${th.border};background:rgba(255,255,255,.18);color:${th.ink};border-radius:999px;padding:3px 8px;font-size:11px;cursor:pointer}
    .ibtn.on{background:#fff;color:#0f291e;font-weight:700}
    .pill{display:flex;align-items:center;gap:6px;padding:4px 9px;margin:6px 10px 0;border-radius:999px;background:${th.accent};color:#fff;font-weight:800;font-size:11px;align-self:flex-start}
    .pill b{font-size:16px;background:rgba(255,255,255,.25);padding:1px 7px;border-radius:999px}
    .strip{display:grid;grid-template-columns:repeat(4,1fr);gap:4px;padding:6px 8px;background:rgba(0,0,0,.18);border-bottom:1px solid ${th.border}}
    .sbtn{padding:5px 3px;border-radius:8px;border:1px solid ${th.border};background:rgba(255,255,255,.10);color:${th.ink};font-weight:700;font-size:10px;cursor:pointer;text-align:center;line-height:1.2}
    .sbtn.no-autofill{border:2px solid #dc2626;background:rgba(220,38,38,.22)}
    .sbtn.active{background:${th.accent};color:#fff}
    .sbtn.active.no-autofill{background:#dc2626;color:#fff}
    .body{padding:9px;overflow-y:auto;display:flex;flex-direction:column;gap:8px}
    .card{background:${th.card};border:1px solid ${th.border};border-radius:14px;padding:9px;display:flex;flex-direction:column;gap:6px}
    .row{display:flex;gap:5px;flex-wrap:wrap;align-items:center}
    .between{justify-content:space-between}
    .lbl{font-size:11px;font-weight:700}
    .banner{padding:6px 9px;border-radius:9px;background:rgba(220,38,38,.22);border:1px solid #dc2626;color:#fff;font-weight:700;font-size:11px}
    .mbar{display:flex;gap:7px;margin-bottom:6px;flex-wrap:wrap}
    .mbtn{width:36px;height:36px;border-radius:50%;border:2px solid transparent;background:#dc2626;color:#fff;font-weight:800;font-size:14px;cursor:pointer}
    .mbtn.complete{background:#059669}
    .mbtn.active{border-color:#fff;transform:scale(1.08)}
    table{width:100%;border-collapse:collapse;font-size:11px;background:rgba(255,255,255,.94);color:#0f172a;border-radius:8px;overflow:hidden}
    th{text-align:left;padding:4px 6px;color:#fff;font-size:11px}
    td{padding:3px 6px;border-bottom:1px solid rgba(15,23,42,.1)}
    td input{width:100%;border:1px solid rgba(15,23,42,.2);border-radius:5px;padding:3px 5px;font-size:11px;background:#fff;color:#0f172a}
    textarea{width:100%;box-sizing:border-box;min-height:56px;border-radius:10px;border:1px solid ${th.border};background:rgba(0,0,0,.28);color:#fff;padding:6px;font-size:11px}
    .bigbtn{width:100%;border:0;border-radius:999px;padding:11px;background:#09090b;color:#fff;font-weight:800;font-size:14px;cursor:pointer}
    .bigbtn.state-success{background:#059669}
    .bigbtn.state-error{background:#dc2626}
    .chip{border:1px solid ${th.border};background:rgba(255,255,255,.12);color:${th.ink};border-radius:999px;padding:5px 9px;font-size:11px;cursor:pointer}
    .ftr{display:flex;justify-content:space-between;align-items:center;padding:6px 11px;font-size:11px;background:rgba(0,0,0,.28);border-top:1px solid ${th.border}}
    .hide{display:none!important}
  </style>
  <div class="wrap" id="wrap">
    <div class="hdr" id="drag">
      <span class="title" id="hdrTitle">AL MUHID PRO · ধাপ ১</span>
      <div class="tools">
        <span class="ibtn" id="tm">00:00</span>
        <button class="ibtn ${state.autoSync?'on':''}" id="syncBtn">Sync</button>
        <button class="ibtn" id="auditBtn">🔍</button>
        <button class="ibtn" id="minBtn">—</button>
        <button class="ibtn" id="closeBtn">✕</button>
      </div>
    </div>
    <div class="pill"><span id="stepName">যাচাইকরণ</span><b id="stepNum">১</b></div>
    <div class="strip" id="strip"></div>
    <div class="body" id="body"></div>
    <div class="ftr"><span id="st">প্রস্তুত</span><span>AL MUHID v4.0</span></div>
  </div>`;
}

function renderStrip(){
  const s=root.getElementById('strip');if(!s)return;
  s.innerHTML=STEPS.map(x=>`<button class="sbtn ${x.noAutofill?'no-autofill':''} ${state.step===x.id?'active':''}" data-step="${x.id}">${en2bn(x.id)}. ${x.name}</button>`).join('');
  s.querySelectorAll('.sbtn').forEach(b=>b.onclick=()=>{state.step=Number(b.dataset.step);save();renderBody();renderStrip();if(!STEPS[state.step-1].noAutofill)goToPortalStep(state.step);});
}

function renderMemberBar(){
  const bar=root.getElementById('mbar');if(!bar)return;
  bar.innerHTML='';
  for(let i=1;i<=5;i++){
    const b=document.createElement('button');
    b.className='mbtn'+(state.applied[i]?' complete':'')+(state.activeMember===i?' active':'');
    b.textContent=en2bn(i);
    b.onclick=()=>{state.activeMember=i;save();renderBody();};
    bar.appendChild(b);
  }
}

function renderBody(){
  const b=root.getElementById('body');if(!b)return;
  const s=STEPS[state.step-1];
  root.getElementById('hdrTitle').textContent=`AL MUHID PRO · ধাপ ${en2bn(state.step)} · ${s.name}`;
  root.getElementById('stepName').textContent=s.name;
  root.getElementById('stepNum').textContent=en2bn(state.step);
  b.classList.toggle('hide',state.minimized);
  if(state.minimized)return;

  if(s.noAutofill){
    b.innerHTML=`<div class="banner">সতর্কতা: "${s.name}" ধাপে অটোফিল নিষিদ্ধ (লাল মার্ক)।</div>
    <button class="bigbtn state-error" id="bigBtn">ব্লক! এই ধাপে অটোফিল হবে না</button>`;
    return;
  }

  const c=MEMBER_COLORS[state.activeMember];
  const m=state.members[state.activeMember]||{};
  b.innerHTML=`
    <div class="card">
      <div class="between row"><span class="lbl">সদস্য ${en2bn(state.activeMember)} — ডাটা টেবিল</span><span class="lbl">লাল=বাকি | সবুজ=সম্পন্ন</span></div>
      <div class="mbar" id="mbar"></div>
      <table>
        <thead><tr style="background:${c.main}"><th>তথ্য</th><th>মান</th></tr></thead>
        <tbody>${FIELDS.map(f=>`<tr style="background:${c.tint}"><td><b>${f.label}</b></td><td><input data-k="${f.key}" value="${(m[f.key]||'').replace(/"/g,'&quot;')}"/></td></tr>`).join('')}</tbody>
      </table>
      <div class="row"><button class="chip" id="applyMember">Apply ও সদস্য সম্পন্ন</button></div>
    </div>
    <div class="card">
      <div class="lbl">OCR JSON / [MEMBER-1] টেক্সট পেস্ট</div>
      <textarea id="ocrBox">${state.ocrRaw||''}</textarea>
      <div class="row"><button class="chip" id="parseBtn">পেস্ট Apply</button><button class="chip" id="promptBtn">AI Prompt কপি</button></div>
    </div>
    <div class="card">
      <button class="bigbtn" id="bigBtn">এই ফ্রম অটোফিল করুন</button>
      <button class="chip" id="fillAllBtn" style="text-align:center;">১→৯ সব ধাপ অটোফিল</button>
    </div>`;
  renderMemberBar();
  b.querySelectorAll('input[data-k]').forEach(inp=>inp.oninput=()=>{
    if(!state.members[state.activeMember])state.members[state.activeMember]={};
    state.members[state.activeMember][inp.dataset.k]=inp.value;
    state.applied[state.activeMember]=false;
    save();renderMemberBar();
  });
  b.querySelector('#applyMember').onclick=()=>{
    const mm=state.members[state.activeMember]||{};
    const ok=(mm.nameBn||mm.nameEn)&&mm.nid&&mm.dob;
    state.applied[state.activeMember]=!!ok;save();renderMemberBar();
    root.getElementById('st').textContent=ok?`সদস্য ${en2bn(state.activeMember)} সবুজ।`:'নাম, NID, DOB দিন';
  };
  b.querySelector('#parseBtn').onclick=()=>{
    state.ocrRaw=b.querySelector('#ocrBox').value;
    const list=parseOcrText(state.ocrRaw);
    list.forEach((o,i)=>{
      const idx=Math.max(1,Math.min(5,o.memberIndex||i+1));
      state.members[idx]=Object.assign({},state.members[idx],o);
      state.applied[idx]=true;
    });
    applyChildParentFallback();save();renderBody();
    root.getElementById('st').textContent=`${list.length} জন সদস্য Apply হয়েছে`;
  };
  b.querySelector('#promptBtn').onclick=()=>copyText('নিচের NID/জন্মনিবন্ধন থেকে [MEMBER-1]...[/MEMBER-1] ফরম্যাটে বাংলা/ইংরেজি নাম, পিতা-মাতা, লিঙ্গ, জন্মতারিখ, NID/জন্মনিবন্ধন নম্বর দিন।');
  b.querySelector('#bigBtn').onclick=runCurrentAutofill;
  b.querySelector('#fillAllBtn').onclick=fillAllSequential;
}

async function runCurrentAutofill(){
  const s=STEPS[state.step-1];
  const btn=root.querySelector('#bigBtn');
  if(s.noAutofill){btn.className='bigbtn state-error';btn.textContent='ব্লক! এই ধাপে অটোফিল নিষিদ্ধ';return;}
  btn.className='bigbtn';btn.textContent='⏳ ফিল হচ্ছে...';
  try{
    applyChildParentFallback();
    let n=0;
    if(state.step===1)n=await fillPortalStep1();
    else if(state.step===2)n=await fillPortalStep2();
    else if(state.step===4)n=await fillPortalStep4();
    else if(state.step===5)n=await fillPortalStep5();
    else if(state.step===6)n=await fillPortalStep6();
    else if(state.step===7)n=await fillPortalStep7();
    else if(state.step===8){
      if(state.activeMember>1)n=await fillPortalStep8Member(state.activeMember);
      else for(let i=2;i<=5;i++){if(state.members[i]?.nameBn)n+=await fillPortalStep8Member(i);}
      state.applied[state.activeMember]=true;renderMemberBar();
    }else if(state.step===9)n=await fillPortalStep9();
    btn.className='bigbtn state-success';
    btn.textContent=`সফল! ${s.name} — ${n}টি ফিল্ড`;
    root.getElementById('st').textContent=`ধাপ ${en2bn(state.step)} সম্পন্ন`;
    save();
  }catch(e){
    btn.className='bigbtn state-error';
    btn.textContent='ত্রুটি: '+e.message;
  }
}

async function fillAllSequential(){
  for(let s=1;s<=9;s++){
    if(s===3)continue;
    goToPortalStep(s);
    await sleep(350);
    state.step=s;save();renderAll();
    await runCurrentAutofill();
    await sleep(300);
  }
}

function renderAll(){
  renderStrip();renderBody();
  const syncBtn=root.getElementById('syncBtn');
  if(syncBtn)syncBtn.classList.toggle('on',!!state.autoSync);
}

function bindChrome(){
  const wrap=root.getElementById('wrap'),drag=root.getElementById('drag');
  if(state.pos.x!==null&&state.pos.y!==null){
    wrap.style.left=state.pos.x+'px';wrap.style.top=state.pos.y+'px';
    wrap.style.right='auto';wrap.style.bottom='auto';
  }
  let d=null;
  drag.onpointerdown=e=>{if(e.target.closest('button'))return;const r=wrap.getBoundingClientRect();d={x:e.clientX-r.left,y:e.clientY-r.top};drag.setPointerCapture(e.pointerId);};
  drag.onpointermove=e=>{if(!d)return;const x=Math.max(4,Math.min(window.innerWidth-wrap.offsetWidth-4,e.clientX-d.x));const y=Math.max(4,Math.min(window.innerHeight-wrap.offsetHeight-4,e.clientY-d.y));wrap.style.left=x+'px';wrap.style.top=y+'px';wrap.style.right='auto';wrap.style.bottom='auto';state.pos={x,y};};
  drag.onpointerup=()=>{if(d){d=null;save();}};
  root.getElementById('syncBtn').onclick=()=>{state.autoSync=!state.autoSync;save();renderAll();if(state.autoSync)syncStep();};
  root.getElementById('minBtn').onclick=()=>{state.minimized=!state.minimized;save();renderAll();};
  root.getElementById('closeBtn').onclick=()=>{host.remove();};
  root.getElementById('auditBtn').onclick=()=>{
    const inputs=[...document.querySelectorAll('input,select,textarea')].filter(e=>e.getClientRects().length>0);
    root.getElementById('st').textContent=`DOM ফিল্ড: ${inputs.length} | step: ${getPortalStep()}`;
  };
}

let lastStep=0;
function syncStep(){
  const cur=getPortalStep();
  if(cur!==lastStep){
    lastStep=cur;state.step=cur;save();renderAll();
  }
}

document.body.appendChild(host);
renderUI();bindChrome();renderAll();
syncStep();
setInterval(()=>{
  state.elapsed=(state.elapsed||0)+1;save();
  const tm=root.getElementById('tm');
  if(tm)tm.textContent=`${String(Math.floor(state.elapsed/60)).padStart(2,'0')}:${String(state.elapsed%60).padStart(2,'0')}`;
  if(state.autoSync)syncStep();
},1000);
})();
