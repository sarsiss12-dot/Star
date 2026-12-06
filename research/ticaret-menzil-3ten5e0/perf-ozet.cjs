'use strict';
/* TİCARET-MENZİL-3TEN5E.0 — performans.cjs çıktısının özeti: ABBA/A-A p95 değişimi, medyan/p95 CPU, duvar saati ve işlev profili.
   Kullanım: node research/ticaret-menzil-3ten5e0/perf-ozet.cjs <abba.json> */
const r=JSON.parse(require('node:fs').readFileSync(process.argv[2],'utf8'));
for(const [k,v] of Object.entries(r)){
 const f=x=>x.toFixed(1);
 const ab=v.ab,aa=v.aa;
 const med=(a)=>a.cpuMs.median, p95=a=>a.cpuMs.p95;
 const w=(a)=>a.wall?`${f(a.wall.median)}/${f(a.wall.p95)}`:'';
 console.log(k,'AB p95%',ab.p95CPUChange.toFixed(2),'med',f(med(ab.a)),'->',f(med(ab.b)),'p95',f(p95(ab.a)),'->',f(p95(ab.b)),'wall',w(ab.a),'->',w(ab.b),'| AA p95%',aa.p95CPUChange.toFixed(2),'same',ab.sameSave,aa.sameSave);
 const [pa,pb]=v.profiles;const keys=Object.keys(pa.cost);
 console.log('  prof',keys.map(n=>`${n}:${pa.cost[n].calls}/${f(pa.cost[n].wall)}->${pb.cost[n].calls}/${f(pb.cost[n].wall)}`).join(' '));
}
