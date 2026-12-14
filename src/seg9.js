/* ---------- Ortak dosya modu: paylaşım klasörü, tek düzenleyici, çoklu izleyici ---------- */
const SH={mode:'local',dir:null,lastMod:0,id:Math.random().toString(36).slice(2,10),user:'',hb:0,poll:0,wt:0,busy:false,pi:6000,msg:'',saved:0,holder:null,bk:''};
const SHF='plan.json',SHL='plan.kilit.json',SH_STALE=90000;
try{SH.user=localStorage.getItem('gp-user')||''}catch(e){}
const RO_OK=new Set(['tab','prev','next','today','mprev','mnext','mtoday','goweek','dprev','dnext','dtoday','theme','palette','per','rptp','copysum','copycsv','mclose','ntag','backup','shopen','rtab','rsort','rdl','rfut','rdate','rpsel','rper']);
const shSup=()=>typeof window.showDirectoryPicker==='function';
const sleep=ms=>new Promise(r=>setTimeout(r,ms));
const hhmm=ms=>new Date(ms).toLocaleTimeString('tr',{hour:'2-digit',minute:'2-digit'});
function idb(){return new Promise((res,rej)=>{const r=indexedDB.open('gp-sh',1);r.onupgradeneeded=()=>r.result.createObjectStore('h');r.onsuccess=()=>res(r.result);r.onerror=()=>rej(r.error)})}
async function idbGet(k){const d=await idb();return new Promise((res,rej)=>{const q=d.transaction('h').objectStore('h').get(k);q.onsuccess=()=>res(q.result);q.onerror=()=>rej(q.error)})}
async function idbSet(k,v){const d=await idb();return new Promise((res,rej)=>{const o=d.transaction('h','readwrite'),s=o.objectStore('h');v===undefined?s.delete(k):s.put(v,k);o.oncomplete=()=>res();o.onerror=()=>rej(o.error)})}
async function rdJson(name){let f;try{f=await(await SH.dir.getFileHandle(name)).getFile()}catch(e){if(e&&e.name==='NotFoundError')return null;throw e}
  let j=null;try{j=JSON.parse(await f.text())}catch(e){j=undefined}return{j,m:f.lastModified}}
async function wrJson(name,obj){const fh=await SH.dir.getFileHandle(name,{create:true}),w=await fh.createWritable();await w.write(JSON.stringify(obj,null,1));await w.close();return(await fh.getFile()).lastModified}
const lockRead=async()=>{try{const r=await rdJson(SHL);return r&&r.j||null}catch(e){return null}};
const lockFree=l=>!l||!l.t||l.id===SH.id||Date.now()-l.t>SH_STALE;
async function lockTake(force){const l=await lockRead();if(!force&&!lockFree(l))return false;await wrJson(SHL,{id:SH.id,name:SH.user,t:Date.now()});await sleep(450);const l2=await lockRead();return!!(l2&&l2.id===SH.id)}
async function lockDrop(){try{const l=await lockRead();if(l&&l.id===SH.id)await SH.dir.removeEntry(SHL)}catch(e){}}
const planOK=j=>j&&typeof j==='object'&&Array.isArray(j.staff)&&j.asg&&typeof j.asg==='object';

async function shLoad(){const r=await rdJson(SHF);if(!r)return false;if(!planOK(r.j))throw new Error('plan.json okunamadı ya da bozuk');
  S=r.j;sanitize();migrate();hist.length=0;redo.length=0;SH.lastMod=r.m;render();return true}
function shTimers(){clearInterval(SH.hb);clearInterval(SH.poll);
  SH.poll=setInterval(shPoll,SH.pi);
  if(SH.mode==='edit')SH.hb=setInterval(async()=>{try{const l=await lockRead();if(l&&l.id!==SH.id&&!lockFree(l)){await shToView('Düzenleme yetkisi '+(l.name||'başka bir kullanıcıya')+' geçti. Son değişiklik kaydedilmemiş olabilir')}else await wrJson(SHL,{id:SH.id,name:SH.user,t:Date.now()})}catch(e){shErr(e)}},20000)}
function shErr(e){SH.msg='Paylaşım klasörüne erişilemedi: '+(e&&e.message||e);shUI()}
async function shPoll(){if(!SH.dir||SH.mode==='local'||SH.mode==='pending'||SH.busy)return;
  try{const l=await lockRead();SH.holder=l&&!lockFree(l)&&l.id!==SH.id?l:null;
    if(SH.mode==='view'){const f=await(await SH.dir.getFileHandle(SHF)).getFile();if(f.lastModified!==SH.lastMod){await shLoad()}}
    SH.msg='';shUI()}catch(e){shErr(e)}}
async function shToView(msg){clearTimeout(SH.wt);SH.mode='view';shTimers();try{await shLoad()}catch(e){}SH.msg=msg||'';shUI();if(msg)toast(msg)}
async function shEnter(){SH.busy=true;try{SH.mode='view';const ok=await shLoad();if(!ok){SH.msg='Klasörde plan.json yok';}shTimers();await shPoll()}catch(e){shErr(e)}SH.busy=false;shUI()}

async function shConnect(){
  if(!shSup())return;
  if(!SH.user.trim())return toast('Önce adını yaz');
  let dir;try{dir=await window.showDirectoryPicker({mode:'readwrite'})}catch(e){return}
  SH.dir=dir;SH.busy=true;
  try{await idbSet('dir',dir);const r=await rdJson(SHF);
    if(!r){if(!await lockTake(false))throw new Error('Kilit alınamadı');SH.mode='edit';SH.lastMod=await wrJson(SHF,S);SH.saved=Date.now();shTimers();toast('Klasörde plan.json oluşturuldu')}
    else{if(!planOK(r.j))throw new Error('plan.json bozuk');
      if(!await askC('Klasörde plan.json var. Bu bilgisayardaki yerel veri yerine klasördeki plan kullanılacak. Devam edilsin mi?','Klasördeki planı kullan')){SH.dir=null;SH.busy=false;return}
      SH.mode='view';await shLoad();shTimers();await shPoll()}
  }catch(e){SH.mode='local';SH.dir=null;shErr(e)}
  SH.busy=false;shUI();const dd=$('#shDlg');if(SH.mode!=='local'&&dd.open)dd.close()}
async function shResume(){if(!SH.dir)return;try{const p=await SH.dir.requestPermission({mode:'readwrite'});if(p!=='granted')return toast('İzin verilmedi');await shEnter()}catch(e){shErr(e)}}
async function shEdit(force){
  if(!SH.user.trim())return toast('Önce adını yaz');
  SH.busy=true;try{
    if(force&&!await askC('Şu an düzenleyen kişinin kaydedilmemiş değişiklikleri kaybolabilir. Yine de devralınsın mı?','Devral')){SH.busy=false;return}
    if(!await lockTake(!!force)){SH.busy=false;await shPoll();return toast('Şu an başka biri düzenliyor')}
    await shLoad();SH.mode='edit';shTimers();toast('Düzenleme sende')}
  catch(e){shErr(e)}SH.busy=false;shUI()}
async function shRelease(){clearTimeout(SH.wt);if(SH.mode==='edit'){await shWrite()}await lockDrop();SH.mode='view';shTimers();await shPoll();shUI();toast('Düzenleme bırakıldı')}
async function shDisc(){clearTimeout(SH.wt);if(SH.mode==='edit'){await shWrite();await lockDrop()}clearInterval(SH.hb);clearInterval(SH.poll);try{await idbSet('dir',undefined)}catch(e){}SH.dir=null;SH.mode='local';SH.holder=null;SH.msg='';try{localStorage.setItem(KEY,JSON.stringify(S))}catch(e){}shUI();toast('Bağlantı kesildi. Veri bu bilgisayarda yerel olarak duruyor')}

function shSaved(){if(SH.mode!=='edit')return;clearTimeout(SH.wt);SH.wt=setTimeout(shWrite,500);shUI()}
async function shWrite(){if(SH.mode!=='edit'||!SH.dir)return;clearTimeout(SH.wt);SH.wt=0;
  while(SH.busy)await sleep(80);SH.busy=true;
  try{const f=await(await SH.dir.getFileHandle(SHF,{create:true})).getFile();
    if(SH.lastMod&&f.lastModified!==SH.lastMod){SH.busy=false;await shToView('plan.json başka biri tarafından değiştirilmiş. Son değişikliğin kaydedilmedi, güncel plan yüklendi');return}
    SH.lastMod=await wrJson(SHF,S);SH.saved=Date.now();SH.msg='';
    if(SH.bk!==TODAY){SH.bk=TODAY;const bn='plan-yedek-'+TODAY+'.json';let has=true;try{await SH.dir.getFileHandle(bn)}catch(e){has=false}
      if(!has)await wrJson(bn,S);
      const names=[];for await(const[n]of SH.dir.entries())if(/^plan-yedek-\d{4}-\d{2}-\d{2}\.json$/.test(n))names.push(n);names.sort();
      for(const n of names.slice(0,Math.max(0,names.length-14))){try{await SH.dir.removeEntry(n)}catch(e){}}}
  }catch(e){shErr(e)}SH.busy=false;shUI()}

/* Salt okunur kapısı */
const roBlock=e=>{e.stopImmediatePropagation();e.preventDefault();toast('Salt okunur görünümdesin. Düzenlemek için “Düzenlemeye geç”e bas')};
document.addEventListener('click',e=>{if(SH.mode!=='view')return;const t=e.target.closest&&e.target.closest('[data-act]');if(t&&!RO_OK.has(t.dataset.act)&&!(t.tagName==='INPUT'))roBlock(e)},true);
['change','input'].forEach(ev=>document.addEventListener(ev,e=>{if(SH.mode!=='view')return;const t=e.target;
  const ok=t.id==='nq'||t.id==='shName'||(pal&&t.closest&&t.closest('#modal'))||(t.dataset&&RO_OK.has(t.dataset.act));if(ok)return;
  if(t.dataset&&t.dataset.act||t.closest&&t.closest('#modal')){roBlock(e);render()}},true));
['dragstart','drop'].forEach(ev=>document.addEventListener(ev,e=>{if(SH.mode==='view')roBlock(e)},true));
document.addEventListener('keydown',e=>{if(SH.mode==='view'&&(e.ctrlKey||e.metaKey)&&/^[zy]$/i.test(e.key)&&!/INPUT|TEXTAREA|SELECT/.test(document.activeElement.tagName))roBlock(e)},true);
const _palAll=palAll;palAll=function(){const a=_palAll();return SH.mode==='view'?a.filter(c=>!/^(Bu haftayı otomatik|Örnek veriyi)/.test(c.t)&&!/^Not ·/.test(c.s||'')):a};
addEventListener('beforeunload',e=>{if(SH.mode==='edit'&&(SH.wt||SH.busy)){e.preventDefault();e.returnValue=''}});
addEventListener('pagehide',()=>{if(SH.mode==='edit'&&SH.dir){try{SH.dir.removeEntry(SHL).catch(()=>{})}catch(e){}}});

/* Arayüz */
(function(){const st=document.createElement('style');st.textContent=`
#shBtn{font-weight:700}#shBtn.sh-view{color:#b45309}#shBtn.sh-edit{color:#15803d}#shBtn.sh-pend{color:#b45309}
.shbar{display:flex;gap:10px;align-items:center;flex-wrap:wrap;padding:7px 18px;font-size:13px;border-bottom:1px solid var(--line)}
.shbar.v{background:hsl(40 90% 92%);color:#78350f}.shbar.e{background:hsl(140 55% 92%);color:#14532d}
.shbar[hidden]{display:none}
@media (prefers-color-scheme:dark){.shbar.v{background:hsl(40 40% 16%);color:#fcd34d}.shbar.e{background:hsl(140 30% 14%);color:#86efac}}
[data-theme=dark] .shbar.v{background:hsl(40 40% 16%);color:#fcd34d}[data-theme=dark] .shbar.e{background:hsl(140 30% 14%);color:#86efac}
dialog#shDlg{border:1px solid var(--line);border-radius:14px;background:var(--panel);color:var(--ink);padding:20px;max-width:500px;width:92vw}
dialog#shDlg::backdrop{background:rgba(0,0,0,.4)}#shDlg h3{margin:0 0 8px}#shDlg p{margin:6px 0}#shDlg .row{margin-top:12px}
@media print{#shBar,#shBtn{display:none!important}}`;document.head.appendChild(st)})();
document.addEventListener('click',e=>{const t=e.target.closest&&e.target.closest('[data-sh]');if(!t)return;const a=t.dataset.sh;
  if(a==='open')shDlg(true);else if(a==='close')$('#shDlg').close();else if(a==='connect')shConnect();else if(a==='resume')shResume();else if(a==='edit')shEdit(false);else if(a==='force')shEdit(true);
  else if(a==='release')shRelease();else if(a==='disc'){askC('Ortak dosya bağlantısı kesilsin mi?','Bağlantıyı kes').then(v=>{if(v)shDisc()})}});
document.addEventListener('input',e=>{if(e.target.id==='shName'){SH.user=e.target.value;try{localStorage.setItem('gp-user',SH.user)}catch(x){}}});
function shDlg(open){const d=$('#shDlg');if(!d)return;if(open&&!d.open)d.showModal();shUI()}
function shUI(){const b=$('#shBtn'),bar=$('#shBar'),d=$('#shDlg');if(!b)return;
  const m=SH.mode,hold=SH.holder;
  b.className='ghost '+(m==='view'?'sh-view':m==='edit'?'sh-edit':m==='pending'?'sh-pend':'');
  b.textContent=m==='edit'?'✎ Düzenliyorsun':m==='view'?'Salt okunur':m==='pending'?'Ortak dosya · bağlan':'Ortak dosya';
  bar.hidden=m==='local'||m==='pending';
  if(m==='view'){bar.className='shbar v noprint';bar.innerHTML=`<b>Salt okunur.</b> ${hold?esc(hold.name||'Bir kullanıcı')+' düzenliyor (son sinyal '+hhmm(hold.t)+').':'Şu an kimse düzenlemiyor.'} Değişiklikler birkaç saniyede otomatik görünür.<button class="btn" data-sh="edit" style="margin-left:auto">Düzenlemeye geç</button>${SH.msg?`<span>${esc(SH.msg)}</span>`:''}`}
  else if(m==='edit'){bar.className='shbar e noprint';bar.innerHTML=`<b>Düzenleme sende.</b> ${SH.wt||SH.busy?'Kaydediliyor…':SH.saved?'Son kayıt '+hhmm(SH.saved)+'.':''} Diğer kullanıcılar bu planı salt okunur görür.<button class="btn" data-sh="release" style="margin-left:auto">Düzenlemeyi bırak</button>${SH.msg?`<span>${esc(SH.msg)}</span>`:''}`}
  if(!d||!d.open)return;
  const nm=`<label class="small muted" for="shName"><b>Adın</b> (kilit bilgisinde başkalarına görünür)</label><input type="text" id="shName" value="${esc(SH.user)}" style="width:100%;margin-top:4px" placeholder="Ad Soyad">`;
  let h=`<h3>Ortak dosya</h3>`;
  if(!shSup())h+=`<p>Bu özellik Microsoft Edge ya da Google Chrome gerektirir. Bu tarayıcı klasör erişimini desteklemiyor.</p>`;
  else if(m==='local')h+=`<p>Planı kurum içi paylaşım klasöründe <b>plan.json</b> olarak tutar. Birkaç kişi aynı anda görüntüleyebilir, aynı anda yalnızca bir kişi düzenleyebilir. Klasörde ayrıca <b>plan.kilit.json</b> ve günlük yedek dosyaları (son 14 gün) oluşur.</p>${nm}${SH.msg?`<p style="color:#b91c1c">${esc(SH.msg)}</p>`:''}<div class="row"><button class="btn primary" data-sh="connect">Paylaşım klasörünü seç</button><button class="btn" data-sh="close">Kapat</button></div>`;
  else if(m==='pending')h+=`<p>Daha önce bağlanılan klasöre erişmek için tarayıcı izin ister.</p><div class="row"><button class="btn primary" data-sh="resume">Bağlan</button><button class="btn" data-sh="disc">Bağlantıyı kaldır</button><button class="btn" data-sh="close">Kapat</button></div>`;
  else if(m==='view')h+=`<p><b>Salt okunur.</b> ${hold?esc(hold.name||'Bir kullanıcı')+' şu an düzenliyor.':'Şu an kimse düzenlemiyor.'}</p>${nm}<div class="row"><button class="btn primary" data-sh="edit">Düzenlemeye geç</button>${hold?'<button class="btn" data-sh="force">Yine de devral</button>':''}<button class="btn" data-sh="disc">Bağlantıyı kes</button><button class="btn" data-sh="close">Kapat</button></div>${SH.msg?`<p style="color:#b91c1c">${esc(SH.msg)}</p>`:''}`;
  else h+=`<p><b>Düzenleme sende.</b> Her değişiklik yarım saniye içinde plan.json dosyasına yazılır. İşin bitince “Düzenlemeyi bırak”a bas ki diğerleri düzenleyebilsin. Sekme kapanınca kilit en geç 90 saniyede kendiliğinden düşer.</p><div class="row"><button class="btn primary" data-sh="release">Düzenlemeyi bırak</button><button class="btn" data-sh="disc">Bağlantıyı kes</button><button class="btn" data-sh="close">Kapat</button></div>${SH.msg?`<p style="color:#b91c1c">${esc(SH.msg)}</p>`:''}`;
  const keep=document.activeElement&&document.activeElement.id==='shName';if(keep&&d.querySelector('#shName')&&d.dataset.m===m)return;d.dataset.m=m;d.innerHTML=h}
async function shInit(){shUI();if(!shSup()||!window.indexedDB)return;
  try{const dir=await idbGet('dir');if(!dir)return;SH.dir=dir;
    const p=await dir.queryPermission({mode:'readwrite'});
    if(p==='granted')await shEnter();else{SH.mode='pending';shUI()}}catch(e){SH.dir=null}}
setTimeout(shInit,0);
