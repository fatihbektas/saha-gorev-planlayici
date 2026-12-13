s=open('/home/claude/gorev-planlayici/index.v1.bak',encoding='utf-8').read()
rd=lambda n:open('/home/claude/parts/'+n,encoding='utf-8').read()
def cut(a,b,new):
    global s
    assert s.count(a)==1,('start',a,s.count(a))
    i=s.index(a); j=s.index(b,i)
    s=s[:i]+new+s[j:]
def rep(a,b,cnt=1):
    global s
    assert s.count(a)==cnt,(a,s.count(a))
    s=s.replace(a,b)
cut('function seed(){','function cell(d,r,create)',rd('seg1.js'))
cut('function analyze(d){','function suggest(d,exclude=[])',rd('seg2.js'))
cut('function autoPlan(w){push();','/* ---------- İstatistik',rd('seg3.js'))
cut('const TABS=[','function viewMonth(){',rd('seg4.js'))
cut('function viewStaff(){','function viewNotes(){',rd('seg5.js'))
rep('const VIEWS={plan:viewPlan,ay:viewMonth,personel:viewStaff,arac:viewVeh,notlar:viewNotes,rapor:viewReport};','const VIEWS={plan:viewPlan,ay:viewMonth,donem:viewPeriods,defter:viewDef,personel:viewStaff,arac:viewVeh,notlar:viewNotes,rapor:viewReport};')
cut('function renderModal(){','function openCell(',rd('seg6.js'))
cut('function openCell(','const closeM=',rd('seg6b.js'))
cut('function act(a,t,e){','async function copy(',rd('seg7.js'))
cut("document.addEventListener('change'","document.addEventListener('input'",rd('seg8.js'))
rep('S=loadS();if(!S)seed();\nrender();',"""try{S=loadS();if(!S||!S.v||S.v<2)seed();else{sanitize();migrate()}render()}
catch(err){try{localStorage.removeItem(KEY)}catch(e){}
  try{seed();render();toast('Kayıtlı veri okunamadı, örnek veri yüklendi')}
  catch(e2){$('#app').innerHTML='<div class="card"><b>Sayfa yüklenemedi.</b><pre style="white-space:pre-wrap">'+esc(String((e2&&e2.stack)||e2))+'</pre></div>'}}""")
rep("${d===TODAY?'today':''}\" data-act=\"goweek\"","${d===TODAY?'today':''} ${dow(d)<5&&rowTint(d)?'kt':''}\" data-act=\"goweek\"")
rep('style="${out?`background','style="${dow(d)<5&&rowTint(d)?cvars(rowTint(d))+\';\':\'\'}${out?`background')
rep("${HOL[d]?`<span class=\"hol\">${HOL[d]}</span>`:''}${tags.slice(0,3)","${HOL[d]?`<span class=\"hol\">${HOL[d]}</span>`:''}${dow(d)<5?`<span class=\"cps\">${codePills(d)}</span>`:''}${tags.slice(0,3)")
rep('<thead><tr><th>Personel</th><th>Dağılım</th>','<thead><tr><th>Personel</th><th>Rol</th><th>Dağılım</th>')
rep('<tr><td>${chip(x.p)}</td><td><div class="bars"','<tr><td>${chip(x.p)}</td><td>${roleOf(x.p)}</td><td><div class="bars"')
rep('<div class="card" style="margin-top:14px"><div class="row"><h3>Kim hangi gün nerede</h3>','${periodReport(st)}<div class="card" style="margin-top:14px"><div class="row"><h3>Kim hangi gün nerede</h3>')
rep("go('personel','Personel listesi'),","go('donem','Dönemler'),go('defter','Defter yetkileri'),go('personel','Personel listesi'),")
rep('--chip-bg-l:90%;--chip-fg-l:24%;','--chip-bg-l:90%;--chip-fg-l:24%;--pt-l:96%;--pt2-l:90%;--ps-l:40%;')
rep('--chip-bg-l:27%;--chip-fg-l:90%;','--chip-bg-l:27%;--chip-fg-l:90%;--pt-l:16%;--pt2-l:25%;--ps-l:68%;',2)
i=s.index('<script>'); s=s[:i]+rd('style2.css')+'\n'+s[i:]
rep("function render(){renderTabs();$('#app').innerHTML=VIEWS[tab]();renderModal()}","function render(){renderTabs();const a=$('#app');a.className='v-'+tab;a.innerHTML=VIEWS[tab]();const w=$('.ddwrap');if(w){if(ddX===null){const n=w.querySelector('.dd-month.now');ddX=n?Math.max(0,n.offsetLeft-250):0}w.scrollLeft=ddX}renderModal()}")
rep('Not eklemek için haftalık plandaki gün başlığına tıkla ya da aşağıdan tarih seç','Gün notları ve hücre notları birlikte listelenir. Yeni gün notu için tarih seç')
rep('Haftalık ve aylık saha görev çizelgesi uygulaması. Personel ve araç listeleri, görev günü notları, çakışma denetimi, otomatik adil planlama, sürükle bırak atama ve ayrıntılı personel ve görev raporları içerir.','Anketör ve kontrolör saha görev planlayıcısı. Haftalık ve aylık çizelge, plaka ve takım bilgisi, renkli dönem aralıkları, ilçe defter yetkileri, günlük notlar, çakışma denetimi, otomatik adil planlama ve personel raporları içerir.')
open('/home/claude/gorev-planlayici/index.html','w',encoding='utf-8').write(s)
import re
for w in ['drv','showNotes','cnote','\\.k\\b']:
    print(w,[m.start() for m in re.finditer(w,s)][:5])
print('ok',len(s))
