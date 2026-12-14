function openCell(d,r){const c=cell(d,r)||{s:[],v:null,t:null,n:''};dlg={type:'cell',d,r,draft:{s:[...c.s],v:c.v||null,t:c.t||null,n:c.n||''}};renderModal()}
function openDay(d){const n=S.notes[d]||{text:'',tags:[]};dlg={type:'day',d,draft:{text:n.text||'',tags:[...(n.tags||[])],codes:[...codesOf(d)],manual:!!S.dayPer[d]}};renderModal();const t=$('#nText');if(t)t.focus()}
function openQNote(){const d=cur<=TODAY&&TODAY<=addDays(cur,4)?TODAY:cur;dlg={type:'qnote',draft:{d,r:'gun',text:noteText(d,'gun')}};renderModal()}
const openNote=openDay;
const syncDay=()=>{if(dlg&&dlg.type==='day'){const t=$('#nText');if(t)dlg.draft.text=t.value}};

function tripSec(d,r){const c=cell(d,r),g=c&&c.g,L=g?tripCells()[g]:null,live=L&&L.length>1;
  const days=[];for(let i=1;days.length<7&&i<20;i++){const x=addDays(d,i);if(dow(x)<=4)days.push(x)}
  const FR=REG.filter(x=>x.id!=='izin'),ix=FR.findIndex(x=>x.id===r),defR=(FR[ix+1]||FR[0]).id;
  return`<div class="grp">Konaklamalı görev</div>${live?`<div class="tripbox"><b>Bağlı görevler:</b> ${L.map(x=>`${fmtL(x.d)} · ${rn(x.r)}`).join(' → ')}<div class="muted small" style="margin-top:4px">Personel, araç ve takım bağlı hücrelerde aynı tutulur. Birinde yapılan değişiklik diğerlerine de uygulanır.</div><div class="row" style="margin-top:8px"><button class="btn sm" data-act="tripun">Bu hücreyi bağlantıdan çıkar</button></div></div>`:'<div class="muted small">Aynı personel ve araç gece konaklayıp başka bir gün başka bir yerleşimdeki göreve de gidiyorsa o hücreyi buradan bağla.</div>'}
  <div class="row" style="margin-top:8px;gap:8px"><label class="small" for="tripD">Gün</label><select id="tripD">${days.map((x,i)=>`<option value="${x}" ${i===0?'selected':''}>${fmtL(x)}</option>`).join('')}</select><label class="small" for="tripR">Yerleşim</label><select id="tripR">${FR.map(x=>`<option value="${x.id}" ${x.id===defR?'selected':''}>${x.n}</option>`).join('')}</select><button class="btn" data-act="tripadd">${live?'Bu görevi bir hücreye daha bağla':'Hücreye bağla'}</button></div>`}
