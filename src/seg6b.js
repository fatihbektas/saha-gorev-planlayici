function openCell(d,r){const c=cell(d,r)||{s:[],v:null,t:null,n:''};dlg={type:'cell',d,r,draft:{s:[...c.s],v:c.v||null,t:c.t||null,n:c.n||''}};renderModal()}
function openDay(d){const n=S.notes[d]||{text:'',tags:[]};dlg={type:'day',d,draft:{text:n.text||'',tags:[...(n.tags||[])],codes:[...codesOf(d)],manual:!!S.dayPer[d]}};renderModal();const t=$('#nText');if(t)t.focus()}
function openQNote(){const d=cur<=TODAY&&TODAY<=addDays(cur,4)?TODAY:cur;dlg={type:'qnote',draft:{d,r:'gun',text:noteText(d,'gun')}};renderModal()}
const openNote=openDay;
const syncDay=()=>{if(dlg&&dlg.type==='day'){const t=$('#nText');if(t)dlg.draft.text=t.value}};
