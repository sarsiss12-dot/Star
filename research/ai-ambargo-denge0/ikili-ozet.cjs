'use strict';
/* AI-AMBARGO-DENGE.0 — ikili.cjs K0 ↔ aday özet tablosu (salt okuma). node ikili-ozet.cjs <K0.json> <aday.json> > tablo.md */
const [fa,fb]=process.argv.slice(2);const A=require(require('path').resolve(fa)),B=require(require('path').resolve(fb));
const L=[],p=s=>L.push(s);
const tick=s=>s&&s.tick?`a→b ${s.tick.state.ea} · b→a ${s.tick.state.eb} · pakt ${s.tick.state.pactA&s.tick.state.pactB} · rel b ${s.before.state.rb}→${s.tick.state.rb}`:'—';
const back=s=>{if(!s||!s.months)return '—';const ms=s.months,pk=ms.findIndex(m=>m.state.pactA&&m.state.pactB),ac=ms.findIndex(m=>(m.state.con||[]).some(c=>c.st==='active'));
  const d0=s.day0||ms[0].day;return `pakt ${pk<0?'yok':'+'+(ms[pk].day-d0)+' g'} · sözleşme aktif ${ac<0?'yok':'+'+(ms[ac].day-d0)+' g'} · ${ms.length} ay`;};
p('| Tohum | Senaryo | K0 tick | aday tick | K0 geri dönüş | aday geri dönüş |');p('|---|---|---|---|---|---|');
for(const ca of A.cases){const cb=B.cases.find(x=>x.seed===ca.seed);if(!ca.scen||!cb||!cb.scen){p(`| ${ca.seed} | (çift bulunamadı: K0 ${ca.scen?ca.month+". ay":"yok"} · aday ${cb&&cb.scen?cb.month+". ay":"yok"}) | | | | |`);continue;}
 for(const k of Object.keys(ca.scen)){const sa=ca.scen[k],sb=cb.scen[k];p(`| ${ca.seed} | ${k} | ${tick(sa)} | ${tick(sb)} | ${back(sa)} | ${back(sb)} |`);}}
console.log(L.join('\n'));
