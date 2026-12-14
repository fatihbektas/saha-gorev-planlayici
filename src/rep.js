/* ====================== Raporlar ====================== */
let rt='ozet',rsk='saha',rsd=-1,rf='',rto='',rfut=true;
const RT=[['ozet','Genel özet'],['personel','Personel'],['yer','Yerleşim yeri'],['arac','Araç ve takım'],['denetim','Dönem ve denetim']];
const TYC={saha:'var(--field)',merkez:'var(--center)',izin:'var(--leave)',ofis:'#94a3b8'},TYN={saha:'Saha',merkez:'Merkez',izin:'İzin',ofis:'İş yerinde'};
const lastOf=(y,m)=>addDays(`${m===12?y+1:y}-${pad(m===12?1:m+1)}-01`,-1);
function rRange(){const y=+TODAY.slice(0,4),m=+TODAY.slice(5,7),mon=mondayOf(TODAY);
  if(per==='week')return[mon,addDays(mon,4),'Bu hafta'];
  if(per==='prev'){const pm=m===1?12:m-1,py=m===1?y-1:y;return[`${py}-${pad(pm)}-01`,lastOf(py,pm),MONTHS[pm-1]+' '+py]}
  if(per==='28')return[addDays(TODAY,-27),TODAY,'Son 28 gün'];
  if(per==='all'){const ds=Object.keys(S.asg).filter(d=>Object.values(S.asg[d]).some(c=>c&&c.s&&c.s.length)).sort();return[ds[0]||TODAY,ds[ds.length-1]||TODAY,'Tüm kayıtlar']}
  if(per.startsWith('p:')){const p=S.periods.find(x=>x.id===per.slice(2));if(p)return[p.s,p.e,p.c+'. dönem']}
  if(per==='custom'){const a=rf||`${y}-${pad(m)}-01`,b=rto||lastOf(y,m);return a<=b?[a,b,'Özel aralık']:[b,a,'Özel aralık']}
  return[`${y}-${pad(m)}-01`,lastOf(y,m),MONTHS[m-1]+' '+y]}
function rstats(f,t){
  if(!rfut&&t>TODAY)t=TODAY;
  const days=[];for(let d=f;d<=t;d=addDays(d,1))if(dow(d)<5&&!HOL[d])days.push(d);
  const act=S.staff.filter(p=>p.active),pp={};act.forEach(p=>pp[p.id]={p,saha:0,merkez:0,izin:0,ofis:0,reg:{},veh:{},team:{},day:{},max:0,cur:0,last:'',trip:0,mate:{}});
  const rg={};REG.filter(r=>r.g!=='izin').forEach(r=>rg[r.id]={r,days:0,pd:0,ppl:new Set(),veh:new Set(),trip:0,last:'',wk:{},day:{}});
  const vh={};S.vehicles.forEach(v=>vh[v.id]={v,days:new Set(),cells:0,pd:0,reg:{},team:{},shared:0,day:{}});
  const tm={};S.teams.forEach(x=>tm[x.id]={x,days:new Set(),cells:0,pd:0,reg:{},veh:{}});
  const daily=[],plan=[],wk={},q={cells:0,noVeh:0,noTeam:0,single:0};
  for(const d of days){const day=S.asg[d]||{},am=assignedMap(d),vc={};let any=false,sp=0,mp=0,ip=0,fc=0;
    for(const[r,c]of Object.entries(day)){const R=REG.find(x=>x.id===r);if(!R||!c||!c.s||!c.s.length)continue;any=true;
      if(r==='izin'){ip+=c.s.length;continue}
      const g=rg[r];g.days++;g.pd+=c.s.length;c.s.forEach(id=>g.ppl.add(id));if(c.v)g.veh.add(c.v);if(c.g)g.trip++;if(d>g.last)g.last=d;
      const w=mondayOf(d);g.wk[w]=(g.wk[w]||0)+c.s.length;g.day[d]=c.s.length;
      if(R.g==='saha'){sp+=c.s.length;fc++;q.cells++;if(!c.v)q.noVeh++;if(!c.t)q.noTeam++;if(c.s.length===1)q.single++}else mp+=c.s.length;
      if(c.v&&vh[c.v]){const V=vh[c.v];V.days.add(d);V.cells++;V.pd+=c.s.length;V.reg[r]=(V.reg[r]||0)+1;if(c.t)V.team[c.t]=(V.team[c.t]||0)+1;vc[c.v]=(vc[c.v]||0)+1;V.day[d]=(V.day[d]||0)+1}
      if(c.t&&tm[c.t]){const T=tm[c.t];T.days.add(d);T.cells++;T.pd+=c.s.length;T.reg[r]=(T.reg[r]||0)+1;if(c.v)T.veh[c.v]=(T.veh[c.v]||0)+1}
      c.s.forEach(id=>{const X=pp[id];if(!X)return;X.reg[r]=(X.reg[r]||0)+1;if(c.v)X.veh[c.v]=(X.veh[c.v]||0)+1;if(c.t)X.team[c.t]=(X.team[c.t]||0)+1;if(c.g)X.trip++;
        if(R.g==='saha')c.s.forEach(o=>{if(o!==id)X.mate[o]=(X.mate[o]||0)+1})})}
    for(const[v,n]of Object.entries(vc))if(n>1&&vh[v])vh[v].shared++;
    plan.push(any);
    for(const p of act){const rs=am[p.id]||[],gs=rs.map(r=>REG.find(x=>x.id===r)?.g),g=gs.includes('izin')?'izin':gs.includes('saha')?'saha':gs.includes('merkez')?'merkez':(any?'ofis':''),X=pp[p.id];
      if(g){X[g]++;X.day[d]=g}if(g==='saha'){X.cur++;X.max=Math.max(X.max,X.cur);X.last=d}else X.cur=0}
    daily.push({d,saha:any?sp:null,merkez:any?mp:null,izin:ip,fc,any});
    const w=mondayOf(d),W=wk[w]=wk[w]||{w,saha:0,merkez:0,fc:0};W.saha+=sp;W.merkez+=mp;W.fc+=fc}
  const pdays=days.filter((d,i)=>plan[i]),sum=k=>daily.reduce((s,x)=>s+(x[k]||0),0);
  const arr=Object.values(pp),sa=arr.map(x=>x.saha),mean=sa.length?sa.reduce((a,b)=>a+b,0)/sa.length:0,sd=sa.length?Math.sqrt(sa.reduce((a,b)=>a+(b-mean)*(b-mean),0)/sa.length):0;
  const bal=mean>0?Math.max(0,Math.round(100*(1-sd/mean))):null;
  return{f,t,days,pdays,pp,rg,vh,tm,daily,wk:Object.values(wk).sort((a,b)=>a.w.localeCompare(b.w)),q,fc:sum('fc'),sp:sum('saha'),mp:sum('merkez'),ip:sum('izin'),ofis:arr.reduce((s,x)=>s+x.ofis,0),mean,sd,bal,min:sa.length?Math.min(...sa):0,max:sa.length?Math.max(...sa):0}}
/* ---- görsel yardımcılar ---- */
const dlt=(a,b,inv)=>{if(!b&&!a)return'<em class="dl">—</em>';if(!b)return'<em class="dl">önceki dönemde veri yok</em>';const p=Math.round((a-b)/b*100);if(!p)return'<em class="dl">= önceki dönem</em>';const good=inv?p<0:p>0;return`<em class="dl ${good?'ok':'no'}">${p>0?'▲':'▼'} %${Math.abs(p)} önceki döneme göre</em>`};
const kpi=(l,v,h,sub,ic)=>`<div class="tile kpi" style="--kh:${h}"><span>${l}</span><b class="num">${v}</b>${sub?`<small>${sub}</small>`:''}</div>`;
function hbars(items,col,unit){const mx=Math.max(1,...items.map(x=>x.v));return items.length?items.map(x=>`<div class="hbar"><span title="${esc(x.n)}">${esc(x.n)}</span><span class="tr"><i style="width:${x.v/mx*100}%;background:${x.c||col}"></i></span><span class="num">${x.v}${unit||''}</span></div>`).join(''):'<p class="muted small">Bu aralıkta veri yok.</p>'}
function donut(parts,center,sub){const tot=parts.reduce((s,x)=>s+x.v,0),R=52,C=2*Math.PI*R;let off=0;
  const arcs=parts.filter(x=>x.v>0).map(x=>{const len=x.v/(tot||1)*C,a=`<circle r="${R}" cx="70" cy="70" fill="none" stroke="${x.c}" stroke-width="20" stroke-dasharray="${len} ${C-len}" stroke-dashoffset="${-off}" transform="rotate(-90 70 70)"><title>${esc(x.n)}: ${x.v}</title></circle>`;off+=len;return a}).join('');
  return`<div class="donut"><svg viewBox="0 0 140 140" role="img" aria-label="${esc(sub||'Dağılım')}"><circle r="${R}" cx="70" cy="70" fill="none" stroke="var(--soft)" stroke-width="20"/>${arcs}<text x="70" y="70" text-anchor="middle" class="dc">${center}</text><text x="70" y="88" text-anchor="middle" class="ds">${esc(sub||'')}</text></svg>
  <ul class="lg">${parts.map(x=>`<li><i style="background:${x.c}"></i><span>${esc(x.n)}</span><b>${x.v}</b><em>${tot?Math.round(x.v/tot*100):0}%</em></li>`).join('')}</ul></div>`}
function lineChart(daily){const W=760,H=230,L=34,B=28,T=12,Rr=10,n=daily.length;if(!n)return'<p class="muted small">Bu aralıkta iş günü yok.</p>';
  const mx=Math.max(4,...daily.map(x=>Math.max(x.saha||0,x.merkez||0))),top=Math.ceil(mx/4)*4,X=i=>L+(n===1?(W-L-Rr)/2:i*(W-L-Rr)/(n-1)),Y=v=>T+(H-T-B)*(1-v/top);
  const seg=k=>{const parts=[];let cur=[];daily.forEach((x,i)=>{if(x[k]==null){if(cur.length)parts.push(cur);cur=[]}else cur.push([X(i),Y(x[k])])});if(cur.length)parts.push(cur);return parts};
  const grid=[0,1,2,3,4].map(i=>{const v=top/4*i,y=Y(v);return`<line x1="${L}" x2="${W-Rr}" y1="${y}" y2="${y}" class="gl"/><text x="${L-6}" y="${y+4}" text-anchor="end" class="ax">${v}</text>`}).join('');
  const step=Math.max(1,Math.ceil(n/16)),xl=daily.map((x,i)=>i%step===0?`<text x="${X(i)}" y="${H-8}" text-anchor="middle" class="ax">${parse(x.d).getUTCDate()}${i===0||parse(x.d).getUTCDate()===1?' '+MONTHS[+x.d.slice(5,7)-1].slice(0,3):''}</text>`:'').join('');
  const area=seg('saha').map(p=>`<path d="M${p[0][0]},${Y(0)} ${p.map(q=>`L${q[0]},${q[1]}`).join(' ')} L${p[p.length-1][0]},${Y(0)} Z" fill="url(#ga)"/>`).join('');
  const ln=(k,c)=>seg(k).map(p=>`<polyline points="${p.map(q=>q.join(',')).join(' ')}" fill="none" stroke="${c}" stroke-width="2.6" stroke-linejoin="round" stroke-linecap="round"/>`).join('');
  const dots=daily.map((x,i)=>x.saha==null?'':`<circle cx="${X(i)}" cy="${Y(x.saha)}" r="3.4" fill="var(--field)"><title>${fmtL(x.d)} · saha ${x.saha} · merkez ${x.merkez}</title></circle><circle cx="${X(i)}" cy="${Y(x.merkez)}" r="3" fill="var(--center)"><title>${fmtL(x.d)} · merkez ${x.merkez}</title></circle>`).join('');
  return`<svg class="lc" viewBox="0 0 ${W} ${H}" role="img" aria-label="Günlük personel sayısı"><defs><linearGradient id="ga" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="var(--field)" stop-opacity=".35"/><stop offset="1" stop-color="var(--field)" stop-opacity="0"/></linearGradient></defs>${grid}${area}${ln('saha','var(--field)')}${ln('merkez','var(--center)')}${dots}${xl}</svg>`}
function columns(items,col){const mx=Math.max(1,...items.map(x=>x.v));return items.length?`<div class="colch">${items.map(x=>`<div class="cc" title="${esc(x.t||x.n)}"><div class="cb"><b>${x.v}</b><i style="height:${Math.max(3,x.v/mx*82)}%;background:${x.c||col}"></i></div><span>${esc(x.n)}</span></div>`).join('')}</div>`:'<p class="muted small">Veri yok.</p>'}
function heat(rows,cols,fn,w0){return`<div class="hm" style="grid-template-columns:${w0||110}px repeat(${cols.length},minmax(15px,1fr))"><span></span>${cols.map(d=>`<span class="hd" title="${fmtL(d)}">${parse(d).getUTCDate()}</span>`).join('')}${rows.map(r=>`<span class="hn" title="${esc(r.n)}">${esc(r.n)}</span>${cols.map(d=>fn(r,d)).join('')}`).join('')}</div>`}
const legend=a=>`<div class="legend">${a.map(([c,n])=>`<span><i style="background:${c}"></i>${n}</span>`).join('')}</div>`;
const card=(t,body,o={})=>`<section class="card rc ${o.w==='2'?'w2':o.w==='3'?'w3':''}"><div class="rch"><h3>${t}</h3>${o.sub?`<span class="muted small">${o.sub}</span>`:''}<span class="sp"></span>${o.act||''}</div>${body}</section>`;
const stackBar=(a)=>{const tot=a.reduce((s,x)=>s+x.v,0);return`<div class="stk">${a.filter(x=>x.v>0).map(x=>`<i style="flex:${x.v};background:${x.c}" title="${x.n}: ${x.v}"></i>`).join('')||''}</div>`};
const sth=(k,l,al)=>`<th class="${al===undefined?'num':al}"><button class="sbtn ${rsk===k?'on':''}" data-act="rsort" data-k="${k}">${l}${rsk===k?(rsd<0?' ↓':' ↑'):''}</button></th>`;
const sorter=rows=>rows.sort((a,b)=>{const x=a[rsk],y=b[rsk];return(typeof x==='string'?x.localeCompare(y,'tr'):(x||0)-(y||0))*rsd||a.n.localeCompare(b.n,'tr')});
const ago=d=>{if(!d)return'—';const n=daysBetween(d,TODAY);return n<=0?(n===0?'bugün':fmt(d)+' (planlı)'):`${fmt(d)} · ${n} gün önce`};
function lastVisit(rid){let l='';for(const[d,day]of Object.entries(S.asg)){const c=day[rid];if(c&&c.s&&c.s.length&&d<=TODAY&&d>l)l=d}return l}
/* ---- sekmeler ---- */
function tabOzet(st,pv){
  const act=Object.values(st.pp),tot=st.sp+st.mp+st.ip+st.ofis,regs=Object.values(st.rg).filter(x=>x.days).sort((a,b)=>b.days-a.days),
    vs=Object.values(st.vh).sort((a,b)=>b.days.size-a.days.size),top=[...act].sort((a,b)=>b.saha-a.saha),vuse=vs.filter(x=>x.days.size).length;
  const noVisit=FIELD.map(r=>({r,l:lastVisit(r.id)})).sort((a,b)=>(a.l||'0').localeCompare(b.l||'0'));
  const hl=[];
  if(top[0]&&top[0].saha)hl.push(`En çok sahada <b>${esc(top[0].p.name)}</b> (${top[0].saha} gün), en az <b>${esc(top[top.length-1].p.name)}</b> (${top[top.length-1].saha} gün).`);
  if(regs[0])hl.push(`En sık gidilen yer <b>${regs[0].r.n}</b> (${regs[0].days} görev günü).`);
  const nv=noVisit.find(x=>!st.rg[x.r.id]||!st.rg[x.r.id].days);if(nv)hl.push(`<b>${nv.r.n}</b> bu aralıkta hiç ziyaret edilmedi${nv.l?` (son ziyaret ${ago(nv.l)})`:''}.`);
  const sh=vs.filter(x=>x.shared);if(sh.length)hl.push(`${sh.map(x=>esc(x.v.name)).join(', ')} aynı gün birden fazla görevde ortak kullanıldı.`);
  if(st.q.noVeh)hl.push(`${st.q.noVeh} saha görevinde araç, ${st.q.noTeam} görevde takım yazılmamış.`);
  const k=[kpi('Saha görevi',st.fc,217,dlt(st.fc,pv.fc)),kpi('Saha personel-gün',st.sp,200,dlt(st.sp,pv.sp)),kpi('Merkez personel-gün',st.mp,173,dlt(st.mp,pv.mp)),kpi('İzin personel-gün',st.ip,36,dlt(st.ip,pv.ip,1)),
    kpi('Planlı iş günü',st.pdays.length+'<small class="of"> / '+st.days.length+'</small>',260,'Görev yazılı günler'),kpi('Araç kullanımı',vuse+'<small class="of"> / '+Object.keys(st.vh).length+'</small>',280,'Aralıkta kullanılan araç'),
    kpi('Yük dengesi',st.bal==null?'—':'%'+st.bal,st.bal==null?210:st.bal>=70?142:st.bal>=45?36:0,'Saha gününün kişilere eşit dağılımı'),kpi('Eksik bilgi',st.q.noVeh+st.q.noTeam,st.q.noVeh+st.q.noTeam?36:142,'Araçsız ya da takımsız saha görevi')].join('');
  return`<div class="tiles kpis k4">${k}</div><div class="rgrid">
  ${card('Günlük personel sayısı',lineChart(st.daily)+legend([['var(--field)','Saha'],['var(--center)','Merkez']]),{w:'2',sub:'Görev yazılı iş günleri'})}
  ${card('Personel-gün dağılımı',donut([{n:'Saha',v:st.sp,c:TYC.saha},{n:'Merkez',v:st.mp,c:TYC.merkez},{n:'İzin',v:st.ip,c:TYC.izin},{n:'İş yerinde',v:st.ofis,c:TYC.ofis}],tot,'personel-gün'))}
  ${card('Yerleşim yerlerine göre saha görevi',hbars(regs.filter(x=>x.r.g==='saha').map(x=>({n:x.r.n,v:x.days,c:GCOL.saha})),'var(--field)'),{sub:'görev günü'})}
  ${card('En çok sahada olanlar',hbars(top.slice(0,6).filter(x=>x.saha).map(x=>({n:x.p.name,v:x.saha})),'var(--field)',' g'),{sub:'saha günü'})}
  ${card('Araç kullanımı',hbars(vs.map(x=>({n:x.v.name,v:x.days.size})),'#7c3aed',' g'),{sub:'kullanılan gün'})}
  ${card('Haftalık saha personel-gün',columns(st.wk.map(w=>({n:fmt(w.w),v:w.saha,t:fmt(w.w)+' haftası: '+w.saha+' personel-gün, '+w.fc+' görev'})),'var(--field)'),{w:'2'})}
  ${card('Öne çıkanlar',hl.length?`<ul class="hl">${hl.map(x=>`<li>${x}</li>`).join('')}</ul>`:'<p class="muted">Bu aralıkta henüz görev yazılmamış.</p>',{act:`<button class="btn sm noprint" data-act="copysum">Metni kopyala</button>`})}
  </div><p class="summary" id="sumText" hidden>${esc(summaryText(st))}</p>`}
function summaryText(st){const top=Object.values(st.pp).sort((a,b)=>b.saha-a.saha)[0],rg=Object.values(st.rg).sort((a,b)=>b.days-a.days)[0];
  return`${fmt(st.f)} – ${fmt(st.t)} aralığında ${st.pdays.length} planlı iş gününde toplam ${st.fc} saha görevi yapıldı (${st.sp} personel-gün). Merkez ve yerel görevlerde ${st.mp}, izinde ${st.ip} personel-gün var.`+(top&&top.saha?` En çok saha görevi alan ${top.p.name} (${top.saha} gün).`:'')+(rg&&rg.days?` En sık gidilen yer ${rg.r.n} (${rg.days} gün).`:'')+(st.bal!=null?` Saha yükü dengesi %${st.bal}.`:'')}
function tabPersonel(st){
  const rows=Object.values(st.pp).map(x=>({n:x.p.name,x,id:x.p.id,saha:x.saha,merkez:x.merkez,izin:x.izin,ofis:x.ofis,oran:x.saha+x.merkez+x.izin+x.ofis?Math.round(x.saha/(x.saha+x.merkez+x.izin+x.ofis)*100):0,max:x.max,yer:Object.keys(x.reg).filter(r=>REG.find(z=>z.id===r).g==='saha').length,last:x.last,trip:x.trip}));
  sorter(rows);const mxS=Math.max(1,...rows.map(r=>r.saha));
  const sel=rptPerson&&st.pp[rptPerson]?st.pp[rptPerson]:null;
  const tbl=`<div class="tscroll"><table class="t rt"><thead><tr>${sth('n','Personel','')}<th>Dağılım</th>${sth('saha','Saha')}${sth('merkez','Merkez')}${sth('izin','İzin')}${sth('ofis','İş yeri')}${sth('oran','Saha %')}${sth('max','En uzun seri')}${sth('yer','Yerleşim')}${sth('trip','Konaklamalı')}${sth('last','Son saha','')}<th></th></tr></thead><tbody>${rows.map(r=>`<tr class="${rptPerson===r.id?'sel':''}"><td>${chip(r.x.p)}</td><td style="min-width:150px">${stackBar([{n:'Saha',v:r.saha,c:TYC.saha},{n:'Merkez',v:r.merkez,c:TYC.merkez},{n:'İzin',v:r.izin,c:TYC.izin},{n:'İş yerinde',v:r.ofis,c:TYC.ofis}])}</td><td class="num"><b>${r.saha}</b></td><td class="num">${r.merkez}</td><td class="num">${r.izin}</td><td class="num">${r.ofis}</td><td class="num">%${r.oran}</td><td class="num">${r.max}</td><td class="num">${r.yer}</td><td class="num">${r.trip||'·'}</td><td>${r.last?fmt(r.last):'—'}</td><td><button class="btn sm" data-act="rptp" data-id="${rptPerson===r.id?'':r.id}">${rptPerson===r.id?'Kapat':'Ayrıntı'}</button></td></tr>`).join('')}</tbody></table></div>`;
  const hm=heat(Object.values(st.pp).map(x=>({n:x.p.name,x})),st.days,(r,d)=>`<span class="hc ${r.x.day[d]||''}" title="${esc(r.n)} · ${fmtL(d)} · ${TYN[r.x.day[d]]||'Plan yok'}"></span>`);
  const k=[kpi('Aktif personel',rows.length,217),kpi('Ortalama saha günü',st.mean.toFixed(1),200,'Kişi başına'),kpi('En az / en çok',`${st.min} – ${st.max}`,260,'Saha günü'),kpi('Yük dengesi',st.bal==null?'—':'%'+st.bal,st.bal==null?210:st.bal>=70?142:st.bal>=45?36:0,'Standart sapma '+st.sd.toFixed(1))].join('');
  return`<div class="tiles kpis k4">${k}</div><div class="rgrid">
  ${card('Personel dağılımı',tbl,{w:'3',sub:'Başlığa tıklayarak sırala',act:'<button class="btn sm noprint" data-act="rdl">CSV indir</button>'})}
  ${card('Kim hangi gün nerede',hm+legend([[TYC.saha,'Saha'],[TYC.merkez,'Merkez'],[TYC.izin,'İzin'],[TYC.ofis,'İş yerinde'],['var(--soft)','Plan yok']]),{w:'3'})}
  ${sel?personDetail(st,sel):''}</div>`}
function personDetail(st,s){
  const regs=Object.entries(s.reg).map(([r,n])=>({n:rn(r),v:n,c:GCOL[REG.find(x=>x.id===r).g]})).sort((a,b)=>b.v-a.v),
    veh=Object.entries(s.veh).map(([v,n])=>({n:(V(v)||{name:v}).name,v:n})).sort((a,b)=>b.v-a.v),team=Object.entries(s.team).map(([t,n])=>({n:teamName(t),v:n})).sort((a,b)=>b.v-a.v),
    mates=Object.entries(s.mate).map(([id,n])=>({n:(P(id)||{name:id}).name,v:n})).sort((a,b)=>b.v-a.v).slice(0,6);
  return`<section class="card rc w3" id="pdetail"><div class="rch"><h3>${esc(s.p.name)} · ayrıntı</h3><span class="sp"></span><button class="btn sm noprint" data-act="rptp" data-id="">Kapat</button></div>
  <div class="row" style="gap:8px"><span class="pill">Saha ${s.saha} gün</span><span class="pill">Merkez ${s.merkez} gün</span><span class="pill">İzin ${s.izin} gün</span><span class="pill">En uzun seri ${s.max} gün</span>${s.trip?`<span class="pill">${s.trip} konaklamalı görev günü</span>`:''}</div>
  <div class="cols3"><div><h4>Gidilen yerler</h4>${hbars(regs,'var(--field)',' g')}</div><div><h4>Araçlar</h4>${hbars(veh,'#7c3aed',' g')}<h4 style="margin-top:14px">Takımlar</h4>${hbars(team,'#0ea5e9',' g')}</div><div><h4>En sık birlikte çalıştığı kişiler</h4>${hbars(mates,'var(--center)',' g')}<p class="muted small">Aynı saha hücresinde birlikte yazıldıkları gün sayısı.</p></div></div></section>`}
function tabYer(st){
  const rows=Object.values(st.rg).map(g=>({n:g.r.n,g,days:g.days,pd:g.pd,ppl:g.ppl.size,avg:g.days?g.pd/g.days:0,veh:g.veh.size,trip:g.trip,last:lastVisit(g.r.id),grp:g.r.g}));
  sorter(rows);const sah=rows.filter(r=>r.grp==='saha');
  const wks=st.wk.map(w=>w.w);
  const tbl=`<div class="tscroll"><table class="t rt"><thead><tr>${sth('n','Yerleşim yeri','')}<th>Oran</th>${sth('days','Görev günü')}${sth('pd','Personel-gün')}${sth('ppl','Farklı personel')}${sth('avg','Ort. ekip')}${sth('veh','Araç')}${sth('trip','Konaklamalı')}${sth('last','Son ziyaret','')}</tr></thead><tbody>${rows.map(r=>{const gap=r.last?daysBetween(r.last,TODAY):null;return`<tr><td><b>${r.n}</b> <span class="pill ${r.grp==='saha'?'':'good'}">${r.grp==='saha'?'Saha':'Merkez'}</span></td><td style="min-width:120px"><div class="bars"><i style="width:${r.days/Math.max(1,st.pdays.length)*100}%;background:${GCOL[r.grp]}"></i></div></td><td class="num"><b>${r.days}</b></td><td class="num">${r.pd}</td><td class="num">${r.ppl}</td><td class="num">${r.avg.toFixed(1)}</td><td class="num">${r.veh}</td><td class="num">${r.trip||'·'}</td><td>${r.last?`${fmt(r.last)} <span class="muted small">${gap>0?gap+' gün önce':gap===0?'bugün':''}</span>`:'<span class="pill warn">hiç yok</span>'}</td></tr>`}).join('')}</tbody></table></div>`;
  const hm=heat(rows.map(r=>({n:r.n,g:r.g})),st.days,(r,d)=>{const n=r.g.day[d]||0;return`<span class="hc ${n?'on':''}" style="${n?`background:hsl(${r.g.r.g==='saha'?217:173} 80% ${Math.max(32,88-n*10)}%)`:''}" title="${esc(r.n)} · ${fmtL(d)} · ${n?n+' kişi':'görev yok'}"></span>`});
  const wh=heat(sah.map(r=>({n:r.n,g:r.g})),wks,(r,w)=>{const n=r.g.wk[w]||0;return`<span class="hc wide ${n?'on':''}" style="${n?`background:hsl(217 80% ${Math.max(30,90-n*5)}%);color:${n>7?'#fff':'inherit'}`:''}" title="${esc(r.n)} · ${fmt(w)} haftası · ${n} personel-gün">${n||''}</span>`});
  const gaps=FIELD.map(r=>({n:r.n,l:lastVisit(r.id)})).map(x=>({n:x.n,v:x.l?Math.max(0,daysBetween(x.l,TODAY)):0,l:x.l})).sort((a,b)=>b.v-a.v);
  return`<div class="rgrid">
  ${card('Yerleşim yeri ayrıntıları',tbl,{w:'3',act:'<button class="btn sm noprint" data-act="rdl">CSV indir</button>'})}
  ${card('Saha görev günü',hbars(sah.map(r=>({n:r.n,v:r.days,c:'var(--field)'})).sort((a,b)=>b.v-a.v),'var(--field)',' g'))}
  ${card('Ziyaret aralığı',`<p class="muted small" style="margin-top:0">Her saha yerleşiminin son ziyaretinden bugüne kadar geçen gün.</p>${hbars(gaps.map(g=>({n:g.n,v:g.v,c:g.v>14?'var(--bad)':g.v>7?'var(--leave)':'var(--good)'})),'var(--field)',' g')}`)}
  ${card('Haftalara göre personel-gün',wks.length?wh:'<p class="muted small">Veri yok.</p>',{w:'1'})}
  ${card('Gün gün yerleşim yoğunluğu',hm+legend([['hsl(217 80% 80%)','Az kişi'],['hsl(217 80% 40%)','Çok kişi'],['hsl(173 80% 60%)','Merkez']]),{w:'3',sub:'Kutu rengi o gün görevli kişi sayısı'})}</div>`}
function tabArac(st){
  const nD=Math.max(1,st.pdays.length),vr=Object.values(st.vh).map(x=>({n:x.v.name,x,plate:x.v.plate||'',days:x.days.size,pd:x.pd,use:Math.round(x.days.size/nD*100),regs:Object.keys(x.reg).length,teams:Object.keys(x.team).length,shared:x.shared,act:!x.v.maint?1:0}));
  sorter(vr);const tr=Object.values(st.tm).map(x=>({n:x.x.name,x,days:x.days.size,cells:x.cells,pd:x.pd,regs:Object.keys(x.reg).length,veh:Object.keys(x.veh).length}));sorter(tr);
  const vt=`<div class="tscroll"><table class="t rt"><thead><tr>${sth('n','Araç','')}${sth('plate','Plaka','')}<th>Kullanım</th>${sth('days','Kullanım günü')}${sth('pd','Taşınan personel-gün')}${sth('regs','Farklı yer')}${sth('teams','Farklı takım')}${sth('shared','Ortak kullanım')}<th>Durum</th></tr></thead><tbody>${vr.map(r=>`<tr><td><b>${esc(r.n)}</b></td><td>${esc(r.plate)}</td><td style="min-width:130px"><div class="bars"><i style="width:${r.use}%;background:#7c3aed"></i></div><span class="muted small">%${r.use}</span></td><td class="num"><b>${r.days}</b></td><td class="num">${r.pd}</td><td class="num">${r.regs}</td><td class="num">${r.teams}</td><td class="num">${r.shared||'·'}</td><td>${r.x.v.maint?'<span class="pill warn">Pasif</span>':'<span class="pill good">Aktif</span>'}</td></tr>`).join('')}</tbody></table></div>`;
  const tt=`<div class="tscroll"><table class="t rt"><thead><tr>${sth('n','Takım','')}${sth('days','Görev günü')}${sth('cells','Görev')}${sth('pd','Personel-gün')}${sth('regs','Farklı yer')}${sth('veh','Farklı araç')}</tr></thead><tbody>${tr.map(r=>`<tr><td><b>${esc(r.n)}</b></td><td class="num">${r.days}</td><td class="num">${r.cells}</td><td class="num">${r.pd}</td><td class="num">${r.regs}</td><td class="num">${r.veh}</td></tr>`).join('')}</tbody></table></div>`;
  const hm=heat(Object.values(st.vh).map(x=>({n:x.v.name,x})),st.days,(r,d)=>{const n=r.x.day[d]||0;return`<span class="hc ${n?'on':''}" style="${n?`background:hsl(262 70% ${n>1?38:58}%)`:''}" title="${esc(r.n)} · ${fmtL(d)} · ${n?n+' görevde':'kullanılmadı'}"></span>`});
  const regUse=Object.values(st.vh).map(x=>({n:x.v.name,v:x.days.size}));
  const idle=Object.values(st.vh).filter(x=>!x.days.size&&!x.v.maint);
  return`<div class="tiles kpis k4">${kpi('Kullanılan araç',regUse.filter(x=>x.v).length+'<small class="of"> / '+Object.keys(st.vh).length+'</small>',262)}${kpi('Toplam araç günü',Object.values(st.vh).reduce((s,x)=>s+x.days.size,0),280)}${kpi('Ortak kullanılan gün',Object.values(st.vh).reduce((s,x)=>s+x.shared,0),200,'Aynı gün birden çok görev')}${kpi('Araçsız saha görevi',st.q.noVeh,st.q.noVeh?36:142,'Takımsız: '+st.q.noTeam)}</div><div class="rgrid">
  ${card('Araç ayrıntıları',vt,{w:'3',act:'<button class="btn sm noprint" data-act="rdl">CSV indir</button>'})}
  ${card('Takımlar',tt,{w:'2'})}
  ${card('Araç kullanım günü',hbars(regUse.sort((a,b)=>b.v-a.v),'#7c3aed',' g')+(idle.length?`<p class="muted small">Hiç kullanılmayan: ${idle.map(x=>esc(x.v.name)).join(', ')}</p>`:''))}
  ${card('Gün gün araç kullanımı',hm+legend([['hsl(262 70% 58%)','1 görevde'],['hsl(262 70% 38%)','Ortak kullanım'],['var(--soft)','Kullanılmadı']]),{w:'3'})}</div>`}
function tabDenetim(st){
  const cnt={},list=[];for(const d of st.days){for(const o of analyze(d).out){list.push(o);const k=o.msg.includes('izinli')?'İzin çakışması':o.msg.includes('aynı gün')&&o.msg.includes('birlikte')?'Çifte yazılmış':o.msg.includes('art arda')?'Art arda saha günü':o.msg.includes('pasif')?'Pasif araç':o.msg.includes('kişilik')?'Araç kapasitesi':o.msg.includes('defter')?'Defter yetkisi':'Diğer';cnt[k]=(cnt[k]||0)+1}}
  const pm={};for(const d of st.days)for(const c of codesOf(d)){const x=pm[c]=pm[c]||{days:0,cells:0,pd:0,reg:{}};x.days++;for(const R of FIELD){const cl=cell(d,R.id);if(cl&&cl.s.length){x.cells++;x.pd+=cl.s.length;x.reg[R.id]=(x.reg[R.id]||0)+1}}}
  const prow=Object.entries(pm).sort((a,b)=>a[0].localeCompare(b[0])),
    pt=prow.length?`<div class="tscroll"><table class="t rt"><thead><tr><th>Dönem</th><th class="num">İş günü</th><th class="num">Saha görevi</th><th class="num">Personel-gün</th><th>En sık yer</th></tr></thead><tbody>${prow.map(([c,x])=>{const tr=Object.entries(x.reg).sort((a,b)=>b[1]-a[1])[0];return`<tr><td><span class="cp big" style="${cvars(c)}">${esc(c)}</span></td><td class="num">${x.days}</td><td class="num">${x.cells}</td><td class="num">${x.pd}</td><td>${tr?rn(tr[0])+' ('+tr[1]+')':'—'}</td></tr>`}).join('')}</tbody></table></div><p class="muted small">Bir gün birden fazla dönemde sayılabilir.</p>`:'<p class="muted">Bu aralıktaki günlere dönem yazılmamış. Dönemler sayfasından tarih girebilirsin.</p>';
  const perio=S.periods.slice().sort((a,b)=>a.s.localeCompare(b.s)),
    timeline=perio.length?`<div class="tl2">${perio.map(p=>`<div class="pr2"><span class="cp big" style="${cvars(p.c)}">${esc(p.c)}</span><span>${fmt(p.s)} – ${fmt(p.e)}</span><span class="muted small">${daysBetween(p.s,p.e)+1} gün</span><button class="btn sm noprint" data-act="rper" data-id="${p.id}">Raporu göster</button></div>`).join('')}</div>`:'<p class="muted">Tanımlı dönem yok.</p>';
  const cl=Object.entries(cnt).sort((a,b)=>b[1]-a[1]),tot=list.length;
  return`<div class="tiles kpis k4">${kpi('Çakışma',list.filter(x=>x.sev==='bad').length,list.some(x=>x.sev==='bad')?0:142,'Düzeltilmesi gerekenler')}${kpi('Uyarı',list.filter(x=>x.sev!=='bad').length,list.some(x=>x.sev!=='bad')?36:142)}${kpi('Denetlenen gün',st.days.length,217)}${kpi('Eksik bilgi',st.q.noVeh+st.q.noTeam,st.q.noVeh+st.q.noTeam?36:142,'Araçsız '+st.q.noVeh+' · takımsız '+st.q.noTeam)}</div><div class="rgrid">
  ${card('Dönem bazlı özet',pt,{w:'2'})}
  ${card('Denetim sonuçları',cl.length?hbars(cl.map(([n,v])=>({n,v,c:'var(--leave)'})),'var(--leave)'):'<div class="ok" style="margin:0">Bu aralıkta çakışma ve uyarı yok.</div>')}
  ${card('Tanımlı dönemler',timeline,{w:'2'})}
  ${card('Ayrıntılı liste',tot?`<div class="issues" style="margin-top:0">${list.slice(0,40).map(i=>`<div class="issue ${i.sev}"><span class="bar"></span><p><b>${fmtL(i.d)}</b> · ${esc(i.msg)}</p></div>`).join('')}</div>${tot>40?`<p class="muted small">İlk 40 kayıt gösteriliyor, toplam ${tot}.</p>`:''}`:'<p class="muted">Kayıt yok.</p>',{w:'3',act:'<button class="btn sm noprint" data-act="rdl">CSV indir</button>'})}</div>`}
function viewReport(){
  const[f,t,label]=rRange(),st=rstats(f,t),len=daysBetween(st.f,st.t)+1,pf=addDays(f,-len),pt=addDays(f,-1),pv=rstats(pf,pt);
  const presets=[['week','Bu hafta'],['month','Bu ay'],['prev','Geçen ay'],['28','Son 28 gün'],['all','Tüm kayıtlar'],['custom','Özel']];
  const pers=S.periods.slice().sort((a,b)=>a.s.localeCompare(b.s));
  const body={ozet:tabOzet,personel:tabPersonel,yer:tabYer,arac:tabArac,denetim:tabDenetim}[rt](st,pv);
  return`<div class="rhead"><div class="wkt"><small>Raporlar</small><b>${esc(label)}</b></div><span class="wkdate">${fmt(st.f)} – ${fmt(st.t)}</span><span class="sp"></span>
   <label class="chk noprint"><input type="checkbox" data-act="rfut" ${rfut?'checked':''}> Planlanan günleri dahil et</label></div>
  <div class="rbar noprint"><div class="seg" role="group" aria-label="Rapor aralığı">${presets.map(([k,n])=>`<button class="${per===k?'on':''}" data-act="per" data-k="${k}">${n}</button>`).join('')}</div>
   ${per==='custom'?`<span class="row" style="gap:6px"><input type="date" data-act="rdate" data-k="f" value="${st.f}" aria-label="Başlangıç"><span>–</span><input type="date" data-act="rdate" data-k="t" value="${st.t}" aria-label="Bitiş"></span>`:''}
   ${pers.length?`<select data-act="rpsel" aria-label="Dönem seç"><option value="">Dönem seç…</option>${pers.map(p=>`<option value="p:${p.id}" ${per==='p:'+p.id?'selected':''}>${esc(p.c)} · ${fmt(p.s)} – ${fmt(p.e)}</option>`).join('')}</select>`:''}</div>
  <div class="rtabs noprint" role="tablist">${RT.map(([k,n])=>`<button role="tab" aria-selected="${rt===k}" class="${rt===k?'on':''}" data-act="rtab" data-k="${k}">${n}</button>`).join('')}</div>
  <p class="muted small" style="margin:6px 2px 12px">${st.days.length} iş günü, ${st.pdays.length} planlı gün. Karşılaştırma: ${fmt(pf)} – ${fmt(pt)}. “İş yerinde” yalnızca görev yazılı günlerde sayılır.</p>${body}`}
function reportCsv(){const[f,t]=rRange(),st=rstats(f,t),q=v=>String(v).replace(/;/g,',');let h,r;
  if(rt==='personel'){h='Personel;Saha;Merkez;Izin;Is yeri;En uzun seri;Yerlesim;Konaklamali;Son saha';r=Object.values(st.pp).map(x=>[x.p.name,x.saha,x.merkez,x.izin,x.ofis,x.max,Object.keys(x.reg).length,x.trip,x.last])}
  else if(rt==='yer'){h='Yerlesim;Gorev gunu;Personel-gun;Farkli personel;Ort ekip;Arac;Konaklamali;Son ziyaret';r=Object.values(st.rg).map(g=>[g.r.n,g.days,g.pd,g.ppl.size,g.days?(g.pd/g.days).toFixed(1):0,g.veh.size,g.trip,lastVisit(g.r.id)])}
  else if(rt==='arac'){h='Arac;Plaka;Kullanim gunu;Personel-gun;Farkli yer;Ortak kullanim';r=Object.values(st.vh).map(x=>[x.v.name,x.v.plate,x.days.size,x.pd,Object.keys(x.reg).length,x.shared])}
  else if(rt==='denetim'){h='Tarih;Onem;Mesaj';r=st.days.flatMap(d=>analyze(d).out.map(o=>[d,o.sev==='bad'?'Cakisma':'Uyari',o.msg]))}
  else{h='Tarih;Saha personel-gun;Merkez personel-gun;Izin;Saha gorevi';r=st.daily.map(x=>[x.d,x.saha==null?'':x.saha,x.merkez==null?'':x.merkez,x.izin,x.fc])}
  return['﻿'+h,...r.map(a=>a.map(q).join(';'))].join('\r\n')}

async function saveFile(name,text,type){try{
  if(window.claude&&typeof claude.use==='function'){const dl=await claude.use('downloads');if(!dl)return toast('Bu görünümde dosya indirme kapalı. index.html dosyasını bilgisayarında açarak indirebilirsin');await dl.save({filename:name,data:text});toast('Dosya kaydedildi');return}
  const b=new Blob([text],{type}),u=URL.createObjectURL(b),a=document.createElement('a');a.href=u;a.download=name;document.body.appendChild(a);a.click();a.remove();setTimeout(()=>URL.revokeObjectURL(u),2000);toast('Dosya indirildi')
  }catch(x){if(x&&x.code==='declined')return;toast('Dosya indirilemedi')}}
