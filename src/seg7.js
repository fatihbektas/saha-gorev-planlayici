function tidy(d,r){const c=cell(d,r);if(c&&!c.s.length&&!c.v&&!c.n&&!c.t)delete S.asg[d][r]}
function act(a,t,e){
  const d=t.dataset.d,r=t.dataset.r,id=t.dataset.id;
  switch(a){
  case'backup':{(async()=>{const name='planlayici-yedek-'+TODAY+'.json',txt=JSON.stringify(S,null,1);
    try{
      if(window.claude&&typeof claude.use==='function'){const dl=await claude.use('downloads');
        if(!dl)return toast('Bu görünümde dosya indirme kapalı. index.html dosyasını bilgisayarında açarak yedek alabilirsin');
        await dl.save({filename:name,data:txt});toast('Yedek kaydedildi')}
      else{const b=new Blob([txt],{type:'application/json'}),u=URL.createObjectURL(b),a=document.createElement('a');a.href=u;a.download=name;document.body.appendChild(a);a.click();a.remove();setTimeout(()=>URL.revokeObjectURL(u),2000);toast('Yedek dosyası indirildi')}
    }catch(x){if(x&&x.code==='declined')return;toast('Yedek indirilemedi')}})();break}
  case'tab':tab=t.dataset.k;render();break;
  case'prev':cur=addDays(cur,-7);render();break;case'next':cur=addDays(cur,7);render();break;case'today':cur=mondayOf(TODAY);render();break;
  case'cell':openCell(d,r);break;
  case'rm':e.stopPropagation();push();{const c=cell(d,r);if(c)c.s=c.s.filter(x=>x!==t.dataset.sid);tidy(d,r)}save();render();break;
  case'daynote':openDay(d);break;
  case'qnote':e.preventDefault();openQNote();break;
  case'autoplan':autoPlan(cur);break;
  case'copyweek':copyWeek();break;
  case'defcopy':{const m=t.dataset.m,pm=addMonth(m,-1);if(!DEFCODES.some(c=>hasDefKey(dkey(pm,c))))return toast(fmtMonth(pm)+' için kopyalanacak defter yok');push();DEFCODES.forEach(c=>{const f=dkey(pm,c);S.dd[dkey(m,c)]=hasDefKey(f)?JSON.parse(JSON.stringify(S.dd[f])):{}});save();{const y=scrollY;render();scrollTo(0,y)}toast(fmtMonth(pm)+' atamaları '+fmtMonth(m)+' ayına kopyalandı');break}
  case'defcopy2':{const m=t.dataset.m,f=dkey(m,'21');if(!hasDefKey(f))return toast('21. dönemde kopyalanacak defter yok');push();S.dd[dkey(m,'22')]=JSON.parse(JSON.stringify(S.dd[f]));save();{const y=scrollY;render();scrollTo(0,y)}toast(fmtMonth(m)+' 21. dönem 22. döneme kopyalandı');break}
  case'dprev':dy=String(+dy-1);ddX=null;render();break;case'dnext':dy=String(+dy+1);ddX=null;render();break;case'dtoday':dy=TODAY.slice(0,4);ddX=null;render();break;
  case'fix':{const all=[0,1,2,3,4].flatMap(n=>analyze(addDays(cur,n)).out),x=all[+t.dataset.k];if(x&&x.fix)applyFix(x.fix,x.d);break}
  case'undo':undo();break;case'theme':toggleTheme();break;case'palette':pal={q:'',i:0};renderModal();break;
  case'mprev':{const x=parse(mcur);x.setUTCMonth(x.getUTCMonth()-1);mcur=iso(x);render();break}
  case'mnext':{const x=parse(mcur);x.setUTCMonth(x.getUTCMonth()+1);mcur=iso(x);render();break}
  case'mtoday':mcur=TODAY.slice(0,8)+'01';render();break;
  case'goweek':tab='plan';cur=mondayOf(d);render();break;
  case'sadd':{const v=$('#newStaff').value.trim();if(!v)return toast('Önce bir ad yaz');push();S.staff.push({id:'p'+Date.now().toString(36),name:v,role:$('#newRole').value,active:true});save();render();break}
  case'sact':push();P(id).active=!P(id).active;save();render();break;
  case'sdel':if(t.dataset.sure!=='1'){t.dataset.sure='1';t.textContent='Emin misin?';setTimeout(()=>{t.dataset.sure='';t.textContent='Sil'},2500);break}
    push();S.staff=S.staff.filter(p=>p.id!==id);Object.values(S.asg).forEach(day=>Object.values(day).forEach(c=>c.s=c.s.filter(x=>x!==id)));save();render();break;
  case'vadd':{const v=$('#vName').value.trim();if(!v)return toast('Önce araç adını yaz');push();S.vehicles.push({id:'v'+Date.now().toString(36),name:v,plate:$('#vPlate').value.trim(),cap:5,maint:false,drvName:$('#vDrv').value.trim(),drvTel:$('#vTel').value.trim()});save();render();break}
  case'vmaint':push();V(id).maint=!V(id).maint;save();render();break;
  case'vdel':if(t.dataset.sure!=='1'){t.dataset.sure='1';t.textContent='Emin misin?';setTimeout(()=>{t.dataset.sure='';t.textContent='Sil'},2500);break}
    push();S.vehicles=S.vehicles.filter(v=>v.id!==id);Object.values(S.asg).forEach(day=>Object.values(day).forEach(c=>{if(c.v===id)c.v=null}));save();render();break;
  case'tadd':{const v=$('#tName').value.trim();if(!v)return toast('Önce takım adını yaz');push();S.teams.push({id:'t'+Date.now().toString(36),name:v});save();render();break}
  case'tdel':if(t.dataset.sure!=='1'){t.dataset.sure='1';t.textContent='Emin misin?';setTimeout(()=>{t.dataset.sure='';t.textContent='Sil'},2500);break}
    push();S.teams=S.teams.filter(x=>x.id!==id);Object.values(S.asg).forEach(day=>Object.values(day).forEach(c=>{if(c.t===id)c.t=null}));save();render();break;
  case'padd':{const c=t.dataset.c,s=$('#pS-'+c).value,en=$('#pE-'+c).value;if(!c||!s||!en)return toast('Başlangıç ve bitiş tarihini seç');if(en<s)return toast('Bitiş tarihi başlangıçtan önce olamaz');push();S.periods.push({id:'p'+Date.now().toString(36),c,s,e:en});save();render();break}
  case'pdel':push();S.periods=S.periods.filter(x=>x.id!==id);save();render();break;
  case'pcolor':push();S.pcol[t.dataset.c]=t.dataset.k;save();render();break;
  case'newnote':openDay($('#nDate').value||TODAY);break;
  case'ntag':noteTag=t.dataset.t;render();break;
  case'per':per=t.dataset.k;render();break;
  case'rptp':tab='rapor';rptPerson=id;render();if(id){const x=$('#pdetail');if(x)x.scrollIntoView({behavior:'smooth',block:'start'})}break;
  case'copysum':copy($('#sumText').textContent);break;
  case'copycsv':{const[f,tt]=period(per),st=stats(f,tt);copy(['Personel;Rol;Saha;Merkez;Izin;Is yeri;En uzun saha serisi',...Object.values(st.pp).filter(x=>x.p.active).map(x=>[x.p.name,roleOf(x.p),x.saha,x.merkez,x.izin,x.ofis,x.max].join(';'))].join('\n'));break}
  case'mtog':{dlg.draft.n=($('#cNote')||{value:dlg.draft.n}).value;const s=dlg.draft.s,i=s.indexOf(id);if(i>=0)s.splice(i,1);else s.push(id);renderModal();break}
  case'mclose':closeM();break;
  case'tripadd':{(async()=>{const{d,r,draft}=dlg,d2=($('#tripD')||{}).value,r2=($('#tripR')||{}).value;
    if(!draft.s.length)return toast('Önce göreve personel ekle');if(!d2||!r2||(d2===d&&r2===r))return toast('Bağlanacak farklı bir gün ve yerleşim seç');
    const t2=cell(d2,r2);if(t2&&t2.s.length&&!await askC(rn(r2)+' · '+fmtL(d2)+' hücresindeki atama bu görevle değiştirilecek. Devam edilsin mi?','Değiştir'))return;
    push();const n=($('#cNote')||{value:draft.n}).value.trim(),c=cell(d,r,1);c.s=[...draft.s];c.v=draft.v||null;c.t=draft.t||null;c.n=n;
    const x=cell(d2,r2,1);x.s=[...draft.s];x.v=c.v;x.t=c.t;const g=c.g||x.g||('t'+Date.now().toString(36));c.g=g;x.g=g;delete S.trips[g];
    save();closeM();render();toast(rn(r)+' ve '+rn(r2)+' konaklamalı görev olarak bağlandı')})();break}
  case'tripun':{const c=cell(dlg.d,dlg.r);push();if(c)delete c.g;save();closeM();render();toast('Konaklamalı bağlantı kaldırıldı');break}
  case'mclear':dlg.draft={s:[],v:null,t:null,n:''};renderModal();break;
  case'msave':{push();const{d,r,draft}=dlg,n=($('#cNote')||{value:draft.n}).value.trim();
    if(draft.s.length||draft.v||draft.t||n){const c=cell(d,r,1);c.s=draft.s;c.v=draft.v||null;c.t=draft.t||null;c.n=n}else if(cell(d,r)){delete S.asg[d][r]}
    save();closeM();render();break}
  case'qsave':{const{d,r}=dlg.draft,text=$('#qText').value.trim();push();
    if(r==='gun'){if(text)S.notes[d]={text,tags:(S.notes[d]||{}).tags||[]};else delete S.notes[d]}
    else{const c=cell(d,r,1);c.n=text;tidy(d,r)}
    save();closeM();render();toast('Not kaydedildi');break}
  case'ntog':{syncDay();const x=dlg.draft.tags,i=x.indexOf(t.dataset.t);i>=0?x.splice(i,1):x.push(t.dataset.t);renderModal();break}
  case'ctog':{syncDay();const x=dlg.draft.codes,c=t.dataset.c,i=x.indexOf(c);i>=0?x.splice(i,1):x.push(c);x.sort();dlg.draft.manual=true;renderModal();break}
  case'cauto':{syncDay();dlg.draft.codes=uniq(S.periods.filter(p=>dlg.d>=p.s&&dlg.d<=p.e).map(p=>p.c)).sort();dlg.draft.manual=false;renderModal();break}
  case'nsave':{syncDay();push();const text=dlg.draft.text.trim(),dd=dlg.d;
    if(text)S.notes[dd]={text,tags:dlg.draft.tags};else delete S.notes[dd];
    if(dlg.draft.manual)S.dayPer[dd]=[...dlg.draft.codes];else delete S.dayPer[dd];
    save();closeM();render();break}
  case'ndel':push();delete S.notes[dlg.d];save();closeM();render();break;
  }}
