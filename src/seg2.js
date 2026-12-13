function analyze(d){
  const out=[],flag=new Set(),day=S.asg[d]||{},am=assignedMap(d),hasDef=hasDefDay(d);
  for(const[id,rs]of Object.entries(am)){const p=P(id);if(!p)continue;
    if(rs.length>1){const iz=rs.includes('izin'),oth=rs.filter(r=>r!=='izin');
      out.push({sev:'bad',d,msg:iz?`${p.name} izinli görünüyor ama ${oth.map(rn).join(', ')} görevinde de yazılı.`:`${p.name} aynı gün ${oth.map(rn).join(' ve ')} için birlikte yazılı.`,fix:{t:'person',id,keep:iz?'izin':rs[0]}});
      rs.forEach(r=>flag.add(d+'|'+r))}
    if(rs.some(r=>REG.find(x=>x.id===r)?.g==='saha')&&streak(id,d)>=4)out.push({sev:'warn',d,msg:`${p.name} art arda ${streak(id,d)} gündür sahada. Dinlenme günü önerilir.`})}
  const tm={};for(const[r,c]of Object.entries(day))if(c.t&&c.s.length)(tm[c.t]=tm[c.t]||[]).push(r);
  for(const[tid,rs]of Object.entries(tm))if(rs.length>1){out.push({sev:'warn',d,msg:`${teamName(tid)} aynı gün ${rs.map(rn).join(' ve ')} için yazılı.`,fix:{t:'team',id:tid}});rs.forEach(r=>flag.add(d+'|'+r+'|w'))}
  for(const[r,c]of Object.entries(day)){
    const R=REG.find(x=>x.id===r);if(!R||R.g==='izin'||!c.s.length)continue;
    const v=c.v&&V(c.v);
    if(v){
      if(v.maint){out.push({sev:'bad',d,msg:`${v.name} bakımda görünüyor ama ${rn(r)} görevinde kullanılıyor.`,fix:{t:'veh',id:v.id}});flag.add(d+'|'+r+'|v')}
      if(c.s.length>v.cap){out.push({sev:'bad',d,msg:`${rn(r)}: ${v.name} ${v.cap} kişilik, ${c.s.length} kişi yazılı.`});flag.add(d+'|'+r+'|v')}}
    if(S.rules.needCtrl&&R.g==='saha'&&!c.s.some(id=>P(id)&&isCtrl(P(id)))){out.push({sev:'warn',d,msg:`${rn(r)} ekibinde kontrolör yok.`});flag.add(d+'|'+r+'|w')}
    if(hasDef)for(const id of c.s){const p=P(id);if(p&&!isCtrl(p)&&!defNumsDay(d,id,r).length){out.push({sev:'warn',d,msg:`${p.name} için ${rn(r)} defter yetkisi girilmemiş.`});flag.add(d+'|'+r+'|w')}}}
  return{out,flag}}
/* Defter: her defterin anketörü seçilmiş mi, seçilen kişi hâlâ aktif mi */
function defIssues(key){const out=[];if(!hasDefKey(key))return out;
  const[ym,c]=key.split('|'),pre=`${fmtMonth(ym)} ${c}. dönem · `;
  for(const R of DEFREG){const miss=[];
    for(const n of poolSet(R.id)){const e=ddOf(key,R.id,n);
      if(!e.a)miss.push(n);
      else{const p=P(e.a);if(!p||!p.active)out.push({sev:'warn',msg:`${pre}${defCode(R.id,n)} defteri pasif ya da silinmiş bir personele yazılı.`})}}
    if(miss.length)out.push({sev:'warn',msg:`${pre}${R.n}: ${fmtNums(miss,R.id)} için anketör seçilmemiş.`})}
  return out}
const planDefIssues=days=>uniq(days.flatMap(defKeysFor)).sort().flatMap(defIssues);
function applyFix(f,d){push();
  if(f.t==='person'){for(const[r,c]of Object.entries(S.asg[d]||{}))if(r!==f.keep)c.s=c.s.filter(x=>x!==f.id)}
  else if(f.t==='team'){let k=false;for(const c of Object.values(S.asg[d]||{}))if(c.t===f.id){if(!k)k=true;else c.t=null}}
  else if(f.t==='veh'){for(const c of Object.values(S.asg[d]||{}))if(c.v===f.id)c.v=null}
  save();render();toast('Çakışma düzeltildi')}
