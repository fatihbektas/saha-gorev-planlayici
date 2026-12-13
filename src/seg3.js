function autoPlan(w){push();let n=0;
  for(let i=0;i<5;i++){const d=addDays(w,i);if(HOL[d])continue;if(FIELD.some(r=>{const c=cell(d,r.id);return c&&c.s.length}))continue;
    const hasDef=hasDefDay(d),used=new Set(Object.values(S.asg[d]||{}).flatMap(c=>c.s)),vu=new Set(Object.values(S.asg[d]||{}).map(c=>c.v).filter(Boolean));
    const last=r=>{for(let k=1;k<60;k++){const c=cell(addDays(d,-k),r);if(c&&c.s.length)return k}return 99};
    const regs=[...FIELD].sort((a,b)=>last(b.id)-last(a.id)).slice(0,2);let k=Object.values(S.asg[d]||{}).filter(c=>c.t).length;
    for(const R of regs){
      const ok=p=>p.active&&!used.has(p.id)&&streak(p.id,addDays(d,-1))<3,byLoad=(a,b)=>load(a.id,d)-load(b.id,d)||a.name.localeCompare(b.name,'tr');
      const ctrl=S.staff.filter(p=>ok(p)&&isCtrl(p)).sort(byLoad)[0];
      const ank=S.staff.filter(p=>ok(p)&&!isCtrl(p)&&(!hasDef||defNumsDay(d,p.id,R.id).length)).sort(byLoad);
      const pick=[];if(ctrl)pick.push(ctrl);for(const p of ank){if(pick.length>=3)break;pick.push(p)}
      if(!pick.length)continue;
      const vs=S.vehicles.filter(v=>!v.maint&&v.cap>=pick.length),v=vs.find(v=>!vu.has(v.id))||vs[0];
      const c=cell(d,R.id,1);c.s=pick.map(p=>p.id);c.v=v?v.id:null;c.t=S.teams.length?S.teams[k%S.teams.length].id:null;k++;
      pick.forEach(p=>used.add(p.id));if(v)vu.add(v.id);n++}}
  save();render();toast(n?`${n} saha görevi planlandı (kontrolör, takım ve araç dahil). Beğenmezsen Geri al.`:'Bu hafta zaten planlı, boş gün bulunamadı.')}
function copyWeek(){push();let n=0;
  for(let i=0;i<5;i++){const src=addDays(cur,i-7),dst=addDays(cur,i);if(HOL[dst]||!S.asg[src]||Object.values(S.asg[dst]||{}).some(c=>c.s.length))continue;
    for(const[r,c]of Object.entries(S.asg[src])){if(r==='izin'||!c.s.length)continue;const x=cell(dst,r,1);x.s=[...c.s];x.v=c.v;x.t=c.t;n++}}
  save();render();toast(n?`Geçen haftadan ${n} görev kopyalandı. İzinler ve notlar kopyalanmaz.`:'Kopyalanacak boş gün bulunamadı.')}

