let showDef=false,dm=TODAY.slice(0,7),dc='21',dy=TODAY.slice(0,4),ddX=null;
const fold={notes:true,den:true};
const DEFREG=REG.filter(r=>r.g!=='izin');
const roleOf=p=>p.role||'Anketör';
const isCtrl=p=>roleOf(p)==='Kontrolör';
const uniq=a=>[...new Set(a)];
const teamName=id=>{const t=S.teams.find(x=>x.id===id);return t?t.name:''};
function vehLabel(c){const v=c.v&&V(c.v),t=c.t&&teamName(c.t);if(!v&&!t)return'';return(v?esc(v.plate||v.name):'')+(v&&t?' ':'')+(t?`(${esc(t)})`:'')}
function vehTip(c){const v=c.v&&V(c.v);if(!v)return'Plaka (Takım)';return[v.name,v.drvName?'Şoför: '+v.drvName:'',v.drvTel?'Tel: '+v.drvTel:''].filter(Boolean).join(' · ')}

/* ---------- Dönem renkleri ---------- */
const PAL=[{k:'mor',n:'Mor',h:268,s:75},{k:'mavi',n:'Mavi',h:217,s:80},{k:'turkuaz',n:'Turkuaz',h:174,s:70},{k:'yesil',n:'Yeşil',h:142,s:60},{k:'sari',n:'Sarı',h:46,s:90},{k:'turuncu',n:'Turuncu',h:24,s:90},{k:'kirmizi',n:'Kırmızı',h:0,s:75},{k:'pembe',n:'Pembe',h:327,s:75},{k:'lacivert',n:'Lacivert',h:232,s:55},{k:'gri',n:'Gri',h:215,s:0}];
const palOf=code=>PAL.find(x=>x.k===(S.pcol&&S.pcol[code]))||PAL[9];
const cvars=code=>{const p=palOf(code);return`--ph:${p.h};--psat:${p.s}%`};
const defPcol=()=>({'21':'mor','22':'turkuaz','41':'mavi','42':'yesil','43':'turuncu','44':'pembe'});
/* Dönem: günlere başlangıç-bitiş aralığından otomatik yerleşir, S.dayPer[gün] varsa elle düzenlenmiştir */
function codesOf(d){if(S.dayPer&&S.dayPer[d])return S.dayPer[d];return uniq(S.periods.filter(p=>d>=p.s&&d<=p.e).map(p=>p.c)).sort()}
const rowTint=d=>codesOf(d).find(c=>S.ptint&&S.ptint[c])||null;
/* Sayfa içi onay kutusu (artifact önizlemesi tarayıcı confirm() penceresini engelliyor) */
function askC(msg,ok){return new Promise(res=>{let d=document.getElementById('askDlg');if(!d){d=document.createElement('dialog');d.id='askDlg';d.style.cssText='border:1px solid var(--line);border-radius:14px;background:var(--panel);color:var(--ink);padding:20px;max-width:440px;width:90vw';document.body.appendChild(d)}
  d.innerHTML=`<p style="margin:0 0 14px;line-height:1.45">${esc(msg)}</p><div class="row" style="justify-content:flex-end;gap:8px"><button class="btn" data-v="0">Vazgeç</button><button class="btn primary" data-v="1">${esc(ok||'Devam et')}</button></div>`;
  const fin=v=>{d.onclose=null;if(d.open)d.close();res(v)};d.onclick=e=>{const b=e.target.closest('[data-v]');if(b)fin(b.dataset.v==='1')};d.onclose=()=>fin(false);d.showModal()})}
/* Konaklamalı görev: birden fazla gün/yerleşim hücresi c.g ile bağlanır, personel-araç-takım bağlı hücrelerde eşitlenir */
function tripCells(){const m={};for(const[d,day]of Object.entries(S.asg||{}).sort())for(const[r,c]of Object.entries(day))if(c&&c.g)(m[c.g]=m[c.g]||[]).push({d,r,c});return m}
const sigOf=c=>JSON.stringify([[...(c.s||[])].sort(),c.v||null,c.t||null]);
function syncTrips(){S.trips=S.trips||{};const m=tripCells();
  for(const g of Object.keys(S.trips))if(!m[g])delete S.trips[g];
  for(const[g,L]of Object.entries(m)){
    if(L.length<2){delete L[0].c.g;delete S.trips[g];continue}
    const old=S.trips[g]&&S.trips[g].sig,src=old?L.find(x=>sigOf(x.c)!==old):L[0];
    if(src)for(const x of L)if(x!==src){x.c.s=[...src.c.s];x.c.v=src.c.v||null;x.c.t=src.c.t||null}
    S.trips[g]={sig:sigOf((src||L[0]).c)}}}
const PERCODES=['21','22','41','42','43','44'];
const allCodes=()=>uniq([...S.periods.map(p=>p.c),'21','22','41','42','43','44']).sort();
const codePills=d=>codesOf(d).map(c=>`<span class="cp" style="${cvars(c)}">${esc(c)}</span>`).join('');

/* ---------- Defter kodları: ÖNEK-NN (örn. ORD-FAT-03). Önek ilçe başına tanımlanır ---------- */
const fmtMonth=ym=>MONTHS[+ym.slice(5,7)-1]+' '+ym.slice(0,4);
const addMonth=(ym,n)=>{let y=+ym.slice(0,4),m=+ym.slice(5,7)-1+n;y+=Math.floor(m/12);m=((m%12)+12)%12;return y+'-'+pad(m+1)};
/* Defterler ay ve dönem bazında tutulur, yalnızca 21 ve 22 dönemleri için. Anahtar: "2026-12|21" */
const DEFCODES=['21','22'];
const dkey=(ym,c)=>ym+'|'+c;
const defKeysFor=d=>codesOf(d).filter(c=>DEFCODES.includes(c)).map(c=>dkey(d.slice(0,7),c));
const poolSet=R=>new Set(parseNums((S.pool[R]||{}).t,R));
const poolMax=R=>Math.max(0,...poolSet(R));
const defPad=(R,n)=>String(n).padStart(Math.max(2,String(poolMax(R)).length),'0');
const defCode=(R,n)=>`${(S.pool[R]||{p:''}).p}-${defPad(R,n)}`;
function parseNums(t,R){
  const pf=(S.pool[R]||{}).p||'';let x=String(t||'');
  if(pf)x=x.replace(new RegExp(pf.replace(/[.*+?^${}()|[\]\\]/g,'\\$&')+'\\s*-\\s*','gi'),'');
  x=x.replace(/\s*(?:[–—~]|\.\.)\s*/g,'-').replace(/\s*-\s*/g,'-');
  const set=new Set();
  x.split(/[,;\s]+/).filter(Boolean).forEach(tok=>{const m=tok.match(/^(\d+)-(\d+)$/);if(m){const a=+m[1],b=+m[2];if(b>=a&&b-a<=500)for(let i=a;i<=b;i++)set.add(i)}else if(/^\d+$/.test(tok))set.add(+tok)});
  return[...set].sort((a,b)=>a-b)}
function fmtNums(a,R){const o=[];let i=0;while(i<a.length){let j=i;while(j+1<a.length&&a[j+1]===a[j]+1)j++;o.push(j>i?`${defCode(R,a[i])}–${defPad(R,a[j])}`:defCode(R,a[i]));i=j+1}return o.join(', ')}
/* Defter modeli: S.dd["2026-12|21"]["fatsa|3"]={a:anketörId}. Her defterin dönem başına bir anketörü olur. */
const ddOf=(k,R,n)=>((S.dd||{})[k]||{})[R+'|'+n]||{};
function defNums(k,id,r){return[...poolSet(r)].filter(n=>{const e=ddOf(k,r,n);return e.a===id})}
const hasDefKey=k=>Object.values((S.dd||{})[k]||{}).some(e=>e.a);
const hasDefDay=d=>defKeysFor(d).some(hasDefKey);
function defNumsDay(d,id,r){const set=new Set();defKeysFor(d).forEach(k=>defNums(k,id,r).forEach(n=>set.add(n)));return[...set].sort((a,b)=>a-b)}
const daysBetween=(a,b)=>Math.round((parse(b)-parse(a))/864e5);
const noteText=(d,r)=>r==='gun'?((S.notes[d]||{}).text||''):((cell(d,r)||{}).n||'');

const DEFPFX={giresun:'GIR-MRK',altinordu:'ORD-ALT',unye:'ORD-UNY',fatsa:'ORD-FAT',hopa:'ART-HOP',rize:'RIZ-MRK',gumushane:'GMH-MRK',akcaabat:'TRB-AKC',ortahisar:'TRB-ORT'};
function newPool(){const p={};DEFREG.forEach(R=>p[R.id]={p:DEFPFX[R.id],t:'1-4'});return p}
function seedDef(){
  const ym=TODAY.slice(0,7),ank=S.staff.filter(p=>p.active&&!isCtrl(p));
  [addMonth(ym,-1),ym].forEach((m,mi)=>DEFCODES.forEach((c,ci)=>{const k=dkey(m,c);S.dd[k]={};
    DEFREG.forEach((R,ri)=>{
      const who=[];
      for(const[d,day]of Object.entries(S.asg)){if(d.slice(0,7)!==m||!day[R.id])continue;day[R.id].s.forEach(id=>{const p=P(id);if(p&&!isCtrl(p)&&!who.includes(id))who.push(id)})}
      const A=who.length?who:(ank.length?[ank[(ri+ci+mi)%ank.length].id]:[]);
      [...poolSet(R.id)].forEach((n,i)=>{S.dd[k][R.id+'|'+n]={a:A.length?A[(i+ci)%A.length]:''}})})}));
  const e=S.dd[dkey(ym,'21')]['fatsa|4'];if(e)e.a=''}   /* örnek: anketörü seçilmemiş defter */
/* Kayıtlı veri eksik ya da bozuksa sayfa açılmasın diye alanları tamamlar */
function sanitize(){
  S.staff=S.staff||[];S.vehicles=S.vehicles||[];S.teams=S.teams||[];S.periods=S.periods||[];S.notes=S.notes||{};S.dayPer=S.dayPer||{};S.trips=S.trips||{};
  S.rules=S.rules||{needCtrl:false};S.pcol=S.pcol||defPcol();S.ptint=S.ptint||{};S.pool=S.pool||{};S.dd=S.dd||{};S.asg=S.asg||{};
  DEFREG.forEach(R=>{if(!S.pool[R.id])S.pool[R.id]={p:DEFPFX[R.id],t:'1-4'}});
  S.staff.forEach(p=>{if(!p.role)p.role='Anketör'});
  for(const day of Object.values(S.asg))for(const[r,c]of Object.entries(day)){if(!c||typeof c!=='object'){delete day[r];continue}c.s=Array.isArray(c.s)?c.s:[]}
  for(const m of Object.values(S.dd))for(const e of Object.values(m))if(e&&typeof e==='object')delete e.k}
function migrate(){
  if(S.v<6){
    if(S.v<3){S.pcol=S.pcol||defPcol();S.ptint=S.ptint||{'21':true,'22':true};S.vehicles.forEach(v=>{if(v.drvName===undefined){v.drvName='';v.drvTel=''}})}
    S.pool=newPool();delete S.def;S.dd={};seedDef();S.v=6}
  if(S.v<7){ /* örnek dönem aralıklarını temizle: dönemler Dönemler sayfasından girilir */
    if(S.periods.length&&S.periods.every(p=>/^p\d$/.test(p.id)))S.periods=[];S.v=7;save()}}

function seed(){
  const st=[['abdullah','Abdullah','Anketör'],['erol','Erol','Kontrolör'],['fatma','Fatma','Anketör'],['hasan','Hasan','Kontrolör'],['hatice','Hatice','Anketör'],['gokhanb','Gökhan B.','Anketör'],['gokhant','Gökhan T.','Anketör'],['kamuran','Kamuran','Kontrolör'],['muzaffer','Muzaffer','Anketör'],['oben','Oben','Anketör'],['sefa','Sefa','Anketör'],['tayfun','Tayfun','Anketör'],['zeynep','Zeynep','Anketör']].map(([id,name,role])=>({id,name,role,active:true}));
  const vehicles=[{id:'a1',name:'Doblo 1',plate:'61 XX 101',cap:5,maint:false,drvName:'Mehmet Kaya',drvTel:'0500 000 00 01'},{id:'a2',name:'Doblo 2',plate:'61 XX 102',cap:5,maint:false,drvName:'Ali Demir',drvTel:'0500 000 00 02'},{id:'a3',name:'Egea',plate:'61 XX 103',cap:4,maint:false,drvName:'Hasan Çelik',drvTel:'0500 000 00 03'},{id:'a4',name:'Minibüs',plate:'61 XX 104',cap:8,maint:true,drvName:'Veli Arslan',drvTel:'0500 000 00 04'}];
  const mon=mondayOf(TODAY),a=n=>addDays(mon,n);
  S={v:7,staff:st,vehicles,teams:[{id:'t1',name:'Takım 1'},{id:'t2',name:'Takım 2'},{id:'t3',name:'Takım 3'}],
   periods:[],   pcol:defPcol(),ptint:{'21':true,'22':true},dayPer:{},pool:newPool(),dd:{},rules:{needCtrl:false},asg:{},notes:{}};
  const start=addDays(mon,-42);
  for(let i=0;i<47;i++){
    const d=addDays(start,i);if(dow(d)>4||HOL[d])continue;
    const r=rng(hash(d)),used=new Set();
    if(r()<.3){const p=shuf(st,r)[0];cell(d,'izin',1).s.push(p.id);used.add(p.id)}
    const regs=shuf(FIELD,r).slice(0,1+Math.floor(r()*3));
    regs.forEach((R,k)=>{
      const pl=shuf(st.filter(p=>!used.has(p.id)),r),ctrl=pl.find(isCtrl),ank=pl.filter(p=>!isCtrl(p));
      const pick=[];if(ctrl)pick.push(ctrl);ank.slice(0,1+Math.floor(r()*2)).forEach(p=>pick.push(p));
      const vs=vehicles.filter(v=>!v.maint),v=vs[Math.floor(r()*vs.length)];
      const c=cell(d,R.id,1);c.s=pick.map(p=>p.id);c.v=v.id;c.t=S.teams[k%3].id;pick.forEach(p=>used.add(p.id))});
    for(const m of ['akcaabat','ortahisar'])if(r()<.5){const pl=shuf(st.filter(p=>!used.has(p.id)&&!isCtrl(p)),r).slice(0,1+Math.floor(r()*2));cell(d,m,1).s=pl.map(p=>p.id);pl.forEach(p=>used.add(p.id))}
  }
  /* Örnek çakışmalar ve notlar: denetim motoru ve not bölümü ne yapıyor görülsün */
  const w=a(2),g=cell(w,'giresun',1),z=cell(w,'rize',1);
  [g,z].forEach(c=>{if(!c.s.includes('hasan'))c.s.push('hasan');c.v=c.v||'a1'});
  const zi=cell(w,'izin',1);if(!zi.s.includes('zeynep'))zi.s.push('zeynep');
  const hz=cell(w,'hopa',1);if(!hz.s.includes('zeynep'))hz.s.push('zeynep');
  [[1,'Yağış bekleniyor, öğleden sonra dönüş'],[3,'Muhtar randevusu 10:30, önce ona git']].forEach(([n,t])=>{const day=a(n),R=FIELD.find(x=>{const c=cell(day,x.id);return c&&c.s.length});if(R)cell(day,R.id).n=t});
  S.notes[a(0)]={text:'Bu hafta 21 ve 22 dönemi tabloları teslim edilecek, cuma öğleden önce ofiste olunsun.',tags:['önemli']};
  S.notes[a(-6)]={text:'Rize dönüşünde yol çalışması vardı, dönüş yaklaşık 40 dakika gecikti.',tags:['yol']};
  S.notes[a(-13)]={text:'Hopa ziyaretinde yer kapalıydı, ertesi hafta yeniden denenecek.',tags:['tekrar']};
  S.notes[a(3)]={text:'Araç bakım randevusu 14:00. Minibüs servisten dönene kadar Doblo 2 kullanılacak.',tags:['araç','önemli']};
  seedDef();save();
}
