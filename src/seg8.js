document.addEventListener('scroll',e=>{const t=e.target;if(t&&t.classList&&t.classList.contains('ddwrap'))ddX=t.scrollLeft},true);
document.addEventListener('toggle',e=>{const k=e.target.dataset&&e.target.dataset.fold;if(k)fold[k]=e.target.open},true);
document.addEventListener('change',e=>{const t=e.target,a=t.dataset.act,id=t.dataset.id;
  if(t.id==='mveh'){dlg.draft.v=t.value||null;return}
  if(t.id==='mteam'){dlg.draft.t=t.value||null;return}
  if(t.id==='cNote'){dlg.draft.n=t.value;return}
  if(t.id==='qDay'||t.id==='qReg'){const d=t.id==='qDay'?t.value:dlg.draft.d,r=t.id==='qReg'?t.value:dlg.draft.r;dlg.draft={d,r,text:noteText(d,r)};renderModal();return}
  if(a==='restore'){const f=t.files&&t.files[0];t.value='';if(!f)return;const rd=new FileReader();rd.onload=async()=>{try{const j=JSON.parse(rd.result);if(!j||!Array.isArray(j.staff)||!j.asg||typeof j.asg!=='object')throw 0;if(!await askC('Mevcut tüm veri yedekteki veriyle değiştirilecek. Devam edilsin mi?','Geri yükle'))return;S=j;sanitize();migrate();save();render();toast('Yedek geri yüklendi')}catch(x){toast('Bu dosya geçerli bir yedek değil')}};rd.readAsText(f);return}
  switch(a){
  case'srole':push();P(id).role=t.value;save();render();break;
  case'vplate':V(id).plate=t.value;save();break;
  case'vdn':V(id).drvName=t.value;save();break;
  case'vdt':V(id).drvTel=t.value;save();break;
  case'tren':{const x=S.teams.find(q=>q.id===id);if(x&&t.value.trim()){x.name=t.value.trim();save();render()}break}
  case'pcode':{const x=S.periods.find(q=>q.id===id);if(x&&t.value.trim()){x.c=t.value.trim();save();render()}break}
  case'ps':{const x=S.periods.find(q=>q.id===id);if(x&&t.value){x.s=t.value;if(x.e<x.s)x.e=x.s;save();render()}break}
  case'pe':{const x=S.periods.find(q=>q.id===id);if(x&&t.value){x.e=t.value;if(x.e<x.s)x.s=x.e;save();render()}break}
  case'ptint':S.ptint[t.dataset.c]=t.checked;save();render();break;
  case'dda':{const k=t.dataset.key,ref=t.dataset.ref;S.dd[k]=S.dd[k]||{};const e=S.dd[k][ref]=S.dd[k][ref]||{a:'',k:''};e[a==='dda'?'a':'k']=t.value;save();const y=scrollY;render();scrollTo(0,y);break}
  case'pool':{const R=t.dataset.r,k=t.dataset.k;S.pool[R]=S.pool[R]||{p:'',t:''};S.pool[R][k]=k==='p'?t.value.trim().toUpperCase():t.value.trim();save();render();break}
  case'rfut':rfut=t.checked;render();break;
  case'rdate':if(t.value){if(t.dataset.k==='f')rf=t.value;else rto=t.value;render()}break;
  case'rpsel':per=t.value||'month';render();break;
  case'tdef':showDef=t.checked;render();break;
  case'rulectrl':S.rules.needCtrl=t.checked;save();render();break;
  }});

document.addEventListener('mouseover',e=>{const t=e.target.closest&&e.target.closest('td[data-g]');document.querySelectorAll('td.tripon').forEach(x=>{if(x!==t&&(!t||x.dataset.g!==t.dataset.g))x.classList.remove('tripon')});if(t)document.querySelectorAll('td[data-g="'+t.dataset.g+'"]').forEach(x=>x.classList.add('tripon'))});
