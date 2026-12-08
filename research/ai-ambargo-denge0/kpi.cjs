'use strict';
/* AI-AMBARGO-DENGE.0 — K0 ↔ aday kampanya göstergeleri (salt okuma).
   node research/ai-ambargo-denge0/kpi.cjs <kampanya dizini> <analiz.json> <çıkış.json> > tablo.md
   Girdi: kampanya.cjs obs çıktıları (<kol>-<boyut>-<ai>-<tohum>-obs.json) + aynı dizinin analiz.cjs çıktısı.
   Payda: uygun çift-ay (analiz.cjs scan.elig: temaslı, bağsız, ambargosuz yönlü AI çiftleri, ay sonu). Kriz ayı = sahnede kriz tarafı
   olan ay ve bir sonraki ay (PR #98 tanımı). Oranlar ‰ (binde) uygun çift-ay başına. */
const fs=require('node:fs'),path=require('node:path');
const [dir,anaF,outF]=process.argv.slice(2);
const A=JSON.parse(fs.readFileSync(anaF,'utf8'));
const q=(a,p)=>{if(!a.length)return null;const s=a.slice().sort((x,y)=>x-y);return s[Math.min(s.length-1,Math.floor(p*(s.length-1)+.5))];};
const sum=a=>a.reduce((x,y)=>x+y,0);
const rows=[];
for(const r of A.runs){
 const d=JSON.parse(fs.readFileSync(path.join(dir,r.file),'utf8')),o=d.obs;
 const ev=o.ev,ini=ev.filter(e=>e.cls==='AI_INITIAL'),ret=ev.filter(e=>e.cls==='RETALIATION');
 const crisisM=new Set(o.council.filter(x=>x[5]).map(x=>x[0]));const inCrisis=m=>crisisM.has(m)||crisisM.has(m-1);
 const elig=sum(o.scan.map(x=>x.elig)),eligC=sum(o.scan.filter(x=>inCrisis(x.m)).map(x=>x.elig));
 const iniC=ini.filter(e=>inCrisis(e.m)).length;
 /* kriz kaldırması → aynı yönde yeniden ilk ambargo */
 const cl=ev.filter(e=>e.cls==='CRISIS_LIFT');let re30=0,re180=0;const gaps=[];
 for(const c of cl){const n=ev.find(e=>e.i>c.i&&e.a===c.a&&e.b===c.b&&/^(AI_INITIAL|RETALIATION|ON_)/.test(e.cls));if(!n)continue;const g=n.d-c.d;gaps.push(g);if(g<=30)re30++;if(g<=180)re180++;}
 /* misilleme: hedefin kendi eşiği / kaldırma eşiği üstünde mi; süre */
 const retAbove=ret.filter(e=>e.pre&&e.pre.ta>e.pre.tha).length,retAboveLift=ret.filter(e=>e.pre&&e.pre.ta>e.pre.tha+18).length;
 const retDur=o.ep.filter(p=>p.cls==='RETALIATION'&&p.end!=null).map(p=>p.end-p.start);
 const retOpen=o.ep.filter(p=>p.cls==='RETALIATION'&&p.end==null).length+(o.openAtEnd||[]).filter(p=>p.cls==='RETALIATION').length;
 /* aday karar tanıları */
 const dec={};for(const x of o.dec||[]){const k=x[3]+(x[3]==='embargo-skip'||x[3]==='embargo-no-retaliation'?':'+String(x[4]).split(':')[0]:x[3]==='embargo-on'?':'+String(x[4]).split(':')[0]:'');dec[k]=(dec[k]||0)+1;}
 /* ticaret toparlanması: ilk karardan sonra iki yön temizlendiği (clearFlagsMonth) olaylarda pakt / ilk teslim */
 const inc=r.incidents||[];const cleared=inc.filter(x=>x.back&&x.back.clearFlagsMonth!=null);
 const pactAfter=cleared.filter(x=>x.back.pactDay!=null&&x.back.pactDay>=x.back.clearFlagsMonth*30-30);
 const delAfter=cleared.filter(x=>x.back.firstDelivery!=null);
 const notes={};for(const n of o.notes)notes[n[3]]=(notes[n[3]]||0)+1;
 /* son ay ekonomi / askerî / savaş (yaşayan AI) */
 const last=Math.max(...o.emp.map(x=>x[0]));const E=o.emp.filter(x=>x[0]===last&&!x[2]&&x[3]);
 const allM=o.emp.filter(x=>!x[2]&&x[3]);
 const lowEne=allM.filter(x=>x[4]<50).length/allM.length;
 const warPairMonths=sum(o.wars.map(w=>w[1].length));
 rows.push({file:r.file,arm:r.arm,size:r.size,seed:r.seed,months:r.months,cut:r.cut,elig,eligC,eligN:elig-eligC,ini:ini.length,iniC,iniN:ini.length-iniC,
  ret:ret.length,retAbove,retAboveLift,retZero:retDur.filter(x=>x===0).length,ret30:retDur.filter(x=>x<=30).length,retClosed:retDur.length,retOpen,retMed:q(retDur,.5),
  crisisLift:cl.length,re30,re180,reGapMed:q(gaps,.5),
  epAll:o.ep.length,ev:ev.length,embNews:ev.filter(e=>/^(AI_INITIAL|RETALIATION|ON_|AI_LIFT|CRISIS_LIFT)/.test(e.cls)).length,
  cleared:cleared.length,pactAfter:pactAfter.length,delAfter:delAfter.length,pactDays:pactAfter.map(x=>x.back.pactDay-x.back.clearFlagsMonth*30),
  notes,dec,
  ene:Math.round(sum(E.map(x=>x[4]))/Math.max(1,E.length)),incEne:+(sum(E.map(x=>x[5]))/Math.max(1,E.length)).toFixed(1),lowEne:+lowEne.toFixed(3),
  armed:Math.round(sum(E.map(x=>x[15]))/Math.max(1,E.length)),cols:+(sum(E.map(x=>x[13]))/Math.max(1,E.length)).toFixed(1),aiAlive:E.length,
  warPairMonths,warsEnd:(o.wars.at(-1)||[0,[]])[1].length,deliveries:r.deliveries,pacts:r.pacts,cpuS:Math.round((d.cpuMs||0)/1000)});
}
fs.writeFileSync(outF,JSON.stringify({rows,div:A.div},null,1));
/* Markdown tabloları */
const L=[],p=s=>L.push(s),per=(a,b)=>b?(1000*a/b).toFixed(2):'—',pc=(a,b)=>b?(100*a/b).toFixed(0)+'%':'—';
const G=(size,arm)=>rows.filter(x=>x.size===size&&x.arm===arm);
const S=(rs,k)=>sum(rs.map(x=>x[k]||0));
p('## K1 — İlk ambargo, misilleme, kriz döngüsü (K0 ↔ aday, tohum toplamı)\n');
p('| Boyut | Kol | Koşu | Uygun çift-ay (kriz dışı / kriz) | İlk karar (kriz dışı / kriz) | ‰ kriz dışı | ‰ kriz | Misilleme | Misilleme / ilk | Hedef kendi eşiği üstünde | Kaldırma eşiği üstünde | 0 gün süren | ≤30 gün süren | Kriz kaldırması | → ≤30 gün yeniden | → ≤180 gün yeniden |');
p('|---|---|---|---|---|---|---|---|---|---|---|---|---|---|---|---|');
for(const size of ['ulu','s500'])for(const arm of ['K0','aday']){const g=G(size,arm);if(!g.length)continue;
 p(`| ${size==='ulu'?'100/9':'500/16'} | ${arm} | ${g.length} | ${S(g,'eligN')} / ${S(g,'eligC')} | ${S(g,'iniN')} / ${S(g,'iniC')} | ${per(S(g,'iniN'),S(g,'eligN'))} | ${per(S(g,'iniC'),S(g,'eligC'))} | ${S(g,'ret')} | ${pc(S(g,'ret'),S(g,'ini'))} | ${S(g,'retAbove')} | ${S(g,'retAboveLift')} | ${S(g,'retZero')} | ${S(g,'ret30')} | ${S(g,'crisisLift')} | ${S(g,'re30')} | ${S(g,'re180')} |`);}
p('\n## K2 — Ticaret toparlanması, ekonomi, askerî, savaş (son ay, yaşayan AI ortalaması; tohum ortalaması)\n');
p('| Boyut | Kol | Ambargo olayı (bölüm) | Ambargo haberi (olay) | İki yön temizlenen ilk karar | → pakt döndü | → ilk teslim | trade-existing notu | Pakt (toplam) | Teslim (toplam) | Enerji stoğu | Enerji geliri | Enerji < 50 olan AI-ay | Silahlı gemi | Koloni | Savaş çift-ay | Sonda savaş |');
p('|---|---|---|---|---|---|---|---|---|---|---|---|---|---|---|---|---|');
const avg=(g,k)=>(S(g,k)/g.length).toFixed(k==='lowEne'?3:1);
for(const size of ['ulu','s500'])for(const arm of ['K0','aday']){const g=G(size,arm);if(!g.length)continue;
 p(`| ${size==='ulu'?'100/9':'500/16'} | ${arm} | ${S(g,'epAll')} | ${S(g,'embNews')} | ${S(g,'cleared')} | ${S(g,'pactAfter')} | ${S(g,'delAfter')} | ${sum(g.map(x=>x.notes['trade-existing']||0))} | ${S(g,'pacts')} | ${S(g,'deliveries')} | ${avg(g,'ene')} | ${avg(g,'incEne')} | ${avg(g,'lowEne')} | ${avg(g,'armed')} | ${avg(g,'cols')} | ${S(g,'warPairMonths')} | ${S(g,'warsEnd')} |`);}
p('\n## K3 — Koşu başına\n');
p('| Dosya | Ay | Kesim | İlk (dışı/kriz) | Misilleme (üstünde) | Kriz kaldırması → ≤30 g | Pakt (toplam) | Teslim | Enerji | Silahlı | Savaş çift-ay | CPU s |');
p('|---|---|---|---|---|---|---|---|---|---|---|---|');
for(const x of rows)p(`| ${x.file} | ${x.months} | ${x.cut?x.cut.month+' ('+x.cut.why+')':'yok'} | ${x.iniN}/${x.iniC} | ${x.ret} (${x.retAbove}) | ${x.crisisLift} → ${x.re30} | ${x.pacts} | ${x.deliveries} | ${x.ene} | ${x.armed} | ${x.warPairMonths} | ${x.cpuS} |`);
p('\n## K4 — Aday karar tanıları (AIDiagnostics, tohum toplamı)\n');
for(const size of ['ulu','s500']){const g=G(size,'aday');if(!g.length)continue;const t={};for(const x of g)for(const [k,v] of Object.entries(x.dec))t[k]=(t[k]||0)+v;
 p(`- ${size==='ulu'?'100/9':'500/16'}: `+Object.entries(t).sort((a,b)=>b[1]-a[1]).map(([k,v])=>k+' '+v).join(' · '));}
console.log(L.join('\n'));
