'use strict';
/* SON-DÜZELTME-TİCARET5A B — gözlem çıktılarını özetler (salt dosya okuma). Gözlemci açık/kapalı izlerini karşılaştırır,
   A envanterinden devlet ölçeğine göre ihtiyaç dağılımını çıkarır.
   Kullanım: node ozet.cjs <b dizini> <a/kayit-envanter.json> <çıkış.md> <çıkış.json> */
const fs=require('node:fs'),path=require('node:path');
const [dir,envF,outMd,outJson]=process.argv.slice(2);
const q=(a,p)=>{if(!a.length)return null;const s=[...a].sort((x,y)=>x-y);return s[Math.min(s.length-1,Math.floor(p*(s.length-1)+.5))];};
const r1=x=>x==null?'—':Math.round(x*10)/10;
const dist=a=>({n:a.length,p50:q(a,.5),p95:q(a,.95),max:a.length?Math.max(...a):null,ge16:a.filter(x=>x>=16).length,ge20:a.filter(x=>x>=20).length,ge50:a.filter(x=>x>=50).length,ge100:a.filter(x=>x>=100).length});
const ds=d=>`${r1(d.p50)} / ${r1(d.p95)} / ${r1(d.max)}`;
const RES=['ene','min','yiy','ala','tuk'];
const files=fs.readdirSync(dir).filter(f=>/-obs1\.json$/.test(f)).sort();
const S={},L=[];
L.push('# SON-DÜZELTME-TİCARET5A · B — doğal devam ölçümü (gözlemci salt okur)','',
 'Üretici: `research/son-duzeltme-ticaret5a/gozlem.cjs` + `kos.sh`, özet `ozet.cjs`. Kayıtlar #119 doğal kampanya son kayıtları (100: ay 240, 500: ay 300); K0 kökünde kısa doğal devam. Kontrollü fikstür değil, ama yalnız 12–24 ay.','');
for(const f of files){
 const R=JSON.parse(fs.readFileSync(path.join(dir,f))),O=R.O,k=f.replace('-obs1.json','');
 const T=O.terms,need=t=>Math.max(t.needV,t.needW/(t.ratio||1));
 const over=key=>{const x=T.filter(t=>t[key]>16&&t[key]>1.25*need(t)+1e-9);return {n:x.length,excess:Math.round(x.reduce((s,t)=>s+t[key]-Math.max(16,1.25*need(t)),0))};};
 const bind={};for(const t of T)for(const b of [t.bindA,t.bindB])bind[b]=(bind[b]||0)+1;
 const mons=O.months,fresh={},closed={expired:0,cancelled:0};for(const m of mons){for(const [x,n] of Object.entries(m.fresh))fresh[x]=(fresh[x]||0)+n;closed.expired+=m.closed.expired;closed.cancelled+=m.closed.cancelled;}
 const a0=mons[0],aN=mons.at(-1);const sentD={},lostD={},loadD={};
 for(const r of RES){const A=(a0.tot[r]||{}),B=(aN.tot[r]||{});sentD[r]=Math.round((B.sent||0)-(A.sent||0));lostD[r]=Math.round((B.lost||0)-(A.lost||0));loadD[r]=Math.round((B.loaded||0)-(A.loaded||0));}
 const consMax=Math.max(...mons.flatMap(m=>RES.map(r=>Math.abs(m.cons[r]))));
 const opp=O.opp,starvedM=opp.filter(o=>o.starved>0).length;
 const needy={};for(const r of RES)needy[r]=r1(mons.reduce((s,m)=>s+m.needy[r],0)/mons.length);
 const notes=Object.entries(O.notesU).sort((a,b)=>b[1]-a[1]);
 const s=S[k]={months:R.trace.length,sec:R.sec,aiN:aN.aiN,termCalls:O.termCalls,termNull:O.termNull,termErr:O.termErr||0,terms:T.length,
  v:dist(T.map(t=>t.v)),w:dist(T.map(t=>t.w)),at16:T.filter(t=>t.v>=15.95).length,bind,
  needAbove16:T.filter(t=>need(t)>16).length,need:dist(T.map(need)),
  cf:Object.fromEntries(['T32','T64','C','Dleg','D','Nolim'].map(x=>[x,{...dist(T.map(t=>t[x])),over:over(x)}])),
  k0Over:over('v'),
  opp:{months:opp.length,elig:opp.reduce((s,o)=>s+o.elig,0),done:opp.reduce((s,o)=>s+o.done,0),starvedMonths:starvedM,starvedAi:opp.reduce((s,o)=>s+o.starved,0),freshPerMonth:dist(opp.map(o=>o.fresh))},
  fresh,closed,disp:O.disp,sentD,lostD,loadD,consMax,
  open:dist(mons.map(m=>m.open)),convoys:dist(mons.map(m=>m.convoys)),legsOpenMonthly:dist(mons.map(m=>m.legsOpenMonthly)),
  eneInc:{first:a0.eneInc,last:aN.eneInc},eneNegMax:Math.max(...mons.map(m=>m.eneNeg)),needy,notes:Object.fromEntries(notes.slice(0,14)),
  byRes:Object.fromEntries(RES.map(r=>[r,T.filter(t=>t.r===r).length]))};
 /* A/A */
 const f0=path.join(dir,k+'-obs0.json');
 if(fs.existsSync(f0)){const R0=JSON.parse(fs.readFileSync(f0));const n=Math.min(R0.trace.length,R.trace.length);let firstDiff=-1;for(let i=0;i<n;i++)if(R0.trace[i]!==R.trace[i]){firstDiff=i+1;break;}
  s.aa={months:n,equal:firstDiff<0,firstDiff,last0:R0.trace[n-1],last1:R.trace[n-1]};}
}
/* devlet ölçeği (A envanteri) */
const env=JSON.parse(fs.readFileSync(envF));const scale=[];
for(const [k,s] of Object.entries(env.saves))for(const b of s.bal){const bin=b.col<=5?'≤5':b.col<=15?'6–15':'>15';for(const r of RES)scale.push({k,bin,r,need:b.rows[r].need,inc:b.rows[r].inc,sr:b.rows[r].stock-b.rows[r].reserve});}
const scaleT={};for(const bin of ['≤5','6–15','>15']){const x=scale.filter(y=>y.bin===bin);scaleT[bin]={rows:x.length,ai:x.length/5,needy:x.filter(y=>y.need>0).length,needP95:q(x.filter(y=>y.need>0).map(y=>y.need),.95),needMax:x.length?Math.max(...x.map(y=>y.need)):null,
 byRes:Object.fromEntries(RES.map(r=>[r,{needy:x.filter(y=>y.r===r&&y.need>0).length,incP50:q(x.filter(y=>y.r===r).map(y=>y.inc),.5)}]))};}
fs.writeFileSync(outJson,JSON.stringify({S,scale:scaleT},null,1));
/* markdown */
L.push('## 1. Gözlemci açık / kapalı (A/A)','','| Kayıt | Ay | Eşit | İlk fark | Son iz |','|---|---|---|---|---|');
for(const [k,s] of Object.entries(S))if(s.aa)L.push(`| ${k} | ${s.aa.months} | ${s.aa.equal?'PASS':'FAIL'} | ${s.aa.firstDiff<0?'—':s.aa.firstDiff} | \`${s.aa.last1}\` |`);
L.push('','## 2. aiTerms terimleri ve bağlayıcı sınır','','| Kayıt | Ay | AI | aiTerms çağrı / terim | v p50/p95/max | v=16 | Bağlayıcı bileşen (iki taraf) | İhtiyaç·dönem p50/p95/max | İhtiyaç >16 olan terim |','|---|---|---|---|---|---|---|---|---|');
for(const [k,s] of Object.entries(S))L.push(`| ${k} | ${s.months} | ${s.aiN} | ${s.termCalls} / ${s.terms} | ${ds(s.v)} | ${s.at16} | ${Object.entries(s.bind).map(([a,b])=>a+' '+b).join(', ')} | ${ds(s.need)} | ${s.needAbove16} |`);
L.push('','Bileşenler: `t16` sabit tavan, `cap` hat kapasitesi, `exp` ihraç payı·dönem, `sr` stok−rezerv. İhtiyaç = max(alıcının ihtiyacı·dönem, ödeme alıcısının ihtiyacı·dönem / oran).');
L.push('','## 3. Karşı-olgusal sefer miktarı (salt aritmetik; dünya değişmedi)','','`over` = miktar >16 ve > 1,25 × ihtiyaç olan terim sayısı / ihtiyaç üstü toplam fazla birim.','',
 '| Kayıt | K0 v | T32 | T64 | C (16/ay) | Dleg | D (önerilen) | Tavansız |','|---|---|---|---|---|---|---|---|');
for(const [k,s] of Object.entries(S)){const c=x=>`${ds(s.cf[x])} · ≥50 ${s.cf[x].ge50} · ≥100 ${s.cf[x].ge100} · over ${s.cf[x].over.n}/${s.cf[x].over.excess}`;
 L.push(`| ${k} | ${ds(s.v)} · over ${s.k0Over.n}/${s.k0Over.excess} | ${c('T32')} | ${c('T64')} | ${c('C')} | ${c('Dleg')} | ${c('D')} | ${c('Nolim')} |`);}
L.push('','## 4. Sözleşme sayısı, kesinti, sevk, teslim','','| Kayıt | Uygun AI-ay / işlenen | created≥4 kesintili ay (aç kalan AI) | Yeni sözleşme/ay p50/max | Yeni (tür) | Kapanış süre / iptal | Açık sözleşme p50/max | Yolda konvoy p50/max | Açık normal bacak aylık hız p50/max | Sevk sonucu |','|---|---|---|---|---|---|---|---|---|---|');
for(const [k,s] of Object.entries(S))L.push(`| ${k} | ${s.opp.elig} / ${s.opp.done} | ${s.opp.starvedMonths}/${s.opp.months} (${s.opp.starvedAi}) | ${s.opp.freshPerMonth.p50} / ${s.opp.freshPerMonth.max} | ${Object.entries(s.fresh).map(([a,b])=>a+' '+b).join(', ')||'—'} | ${s.closed.expired} / ${s.closed.cancelled} | ${s.open.p50} / ${s.open.max} | ${s.convoys.p50} / ${s.convoys.max} | ${r1(s.legsOpenMonthly.p50)} / ${r1(s.legsOpenMonthly.max)} | ${Object.entries(s.disp).map(([a,b])=>a+' '+b).join('; ')} |`);
L.push('','## 5. Kaynak başına teslim, kayıp, korunum, enerji','','| Kayıt | Yüklenen (ene/min/yiy/ala/tuk) | Teslim | Kayıp | Korunum farkı en çok | AI enerji geliri ilk → son | Negatif enerjili AI en çok | İhtiyacı>0 AI ort. (ene/min/yiy/ala/tuk) | Terim kaynağı (ene/min/yiy/ala/tuk) |','|---|---|---|---|---|---|---|---|---|');
for(const [k,s] of Object.entries(S))L.push(`| ${k} | ${RES.map(r=>s.loadD[r]).join(' / ')} | ${RES.map(r=>s.sentD[r]).join(' / ')} | ${RES.map(r=>s.lostD[r]).join(' / ')} | ${s.consMax} | ${s.eneInc.first} → ${s.eneInc.last} | ${s.eneNegMax} | ${RES.map(r=>s.needy[r]).join(' / ')} | ${RES.map(r=>s.byRes[r]).join(' / ')} |`);
L.push('','## 6. Tanı kodları (ay içi tekil a,b,kod)','');
for(const [k,s] of Object.entries(S))L.push(`- ${k}: ${Object.entries(s.notes).map(([a,b])=>'`'+a+'` '+b).join(', ')}`);
L.push('','## 7. Devlet ölçeğine göre ihtiyaç (A envanteri, 5 olgun kayıt)','','| Koloni | AI | Kaynak satırı | İhtiyacı>0 satır | İhtiyaç p95 (>0) | en çok | İhtiyacı>0 (ene/min/yiy/ala/tuk) | Gelir p50 (ene/min/yiy/ala/tuk) |','|---|---|---|---|---|---|---|---|');
for(const [b,x] of Object.entries(scaleT))L.push(`| ${b} | ${x.ai} | ${x.rows} | ${x.needy} | ${r1(x.needP95)} | ${r1(x.needMax)} | ${RES.map(r=>x.byRes[r].needy).join(' / ')} | ${RES.map(r=>r1(x.byRes[r].incP50)).join(' / ')} |`);
fs.writeFileSync(outMd,L.join('\n')+'\n');console.log(L.join('\n'));
