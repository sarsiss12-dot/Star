'use strict';
/* STRATEJİK-TALEP.1 — kampanya kalite kıyası (P0 + plasebo bandı ↔ aday).
   node research/stratejik-talep1/kalite.cjs <ay> <aday.json> <kontrol.json> [plasebo.json ...]
   Ortak ayda AI toplamları: koloni, gemi, teknoloji, kriz / kıtlıktaki devlet, yaşayan AI, savaş çifti, klasik teslim
   (stratejik dışı makbuz), klasik sözleşme, en büyük federasyon üye sayısı; bant = kontrol + plasebolar [en az, en çok]. */
const [month,cand,...ctl]=process.argv.slice(2);const M=+month;
function at(f){const d=require(require('path').resolve(f));const m=d.months[Math.min(M,d.months.length)-1];const day=m.day;
 const S=m.states,rare=x=>['nul','aet'].includes(x.r);
 return {file:f.split('/').slice(-2).join('/'),month:Math.round(day/30),
  colonies:S.reduce((n,s)=>n+s.colonies,0),ships:S.reduce((n,s)=>n+s.ships,0),techs:S.reduce((n,s)=>n+s.techs,0),
  crisis:S.filter(s=>s.crisis||s.shortage).length,alive:S.length,wars:S.reduce((n,s)=>n+(s.wars||0),0)/2,
  classicDel:d.receipts.filter(x=>x.day<=day&&!rare(x)&&x.delivered>0).length,classicDeals:d.deals.filter(x=>x.day<=day&&![...(x.give||[]),...(x.want||[])].some(i=>i.t==='cargo'&&rare(i))).length,
  fedMax:Math.max(0,...(m.feds||[]).map(f=>f[1])),
  strat:{deals:d.deals.filter(x=>x.day<=day&&[...(x.give||[]),...(x.want||[])].some(i=>i.t==='cargo'&&rare(i))).length,del:d.receipts.filter(x=>x.day<=day&&rare(x)&&x.delivered>0).length,
   hzir:S.reduce((n,s)=>n+(s.strategic?.find(k=>k.key==='nul')?.made||0),0),reactor:S.reduce((n,s)=>n+(s.strategic?.find(k=>k.key==='aet')?.made||0),0)}};}
const c=at(cand),band=ctl.map(at),keys=['colonies','ships','techs','crisis','alive','wars','classicDel','classicDeals','fedMax'];
const out={month:M,candidate:c,band:{}};
for(const k of keys){const v=band.map(b=>b[k]);out.band[k]={min:Math.min(...v),max:Math.max(...v),cand:c[k],inside:c[k]>=Math.min(...v)&&c[k]<=Math.max(...v)};}
out.controls=band.map(b=>({file:b.file,month:b.month,strat:b.strat}));
console.log(JSON.stringify(out));
