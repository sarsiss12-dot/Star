'use strict';
// P59-BORSA-İLAN.0 kampanya özeti (salt okunur): node research/p59-borsa-ilan0/ozet.cjs <dizin>... [--json çıkış.json]
// Her kayıt: tohum/boyut/ay, Konsey ve borsaKur günü, ilan / teklif / karşı teklif / kabul / borsa sözleşmesi, teslim edilen mal,
// ilan ücreti, anlık normal mal (R1 ihlali olmalı: 0) ve siyasi anlık ödeme, anlaşma sayısı, Commerce yükleme / teslim, son ay kriz / kıtlık.
const fs=require('fs'),path=require('path');
const args=process.argv.slice(2),ji=args.indexOf('--json'),outJ=ji>=0?args.splice(ji,2)[1]:null;
const NORMAL=new Set(['ene','min','yiy','ala','tuk']);
const rows=[];
for(const dir of args)for(const f of fs.readdirSync(dir).filter(f=>f.endsWith('.json')).sort()){
 let d;try{d=JSON.parse(fs.readFileSync(path.join(dir,f),'utf8'));}catch{continue;}
 const p=d.p59||{},last=(d.months||[]).at(-1)||{states:[]};
 const instGoods=(d.deals||[]).filter(x=>[...(x.give||[]),...(x.want||[])].some(i=>i.t==='res'&&NORMAL.has(i.r))).length;
 const sum=a=>Object.values(a||{}).reduce((s,v)=>s+v,0);
 rows.push({arm:path.basename(dir),file:f,seed:d.seed,size:d.size,ai:d.aiCount,months:(d.months||[]).length,end:d.endReason||null,
  council:p.council??null,borsa:p.borsa??null,forced:p.forced??null,posts:(p.posts||[]).length,aiPosts:(p.posts||[]).filter(x=>x.ai!==false).length,
  bids:p.bids||0,counters:p.counters||0,replies:p.replies||0,accepts:(p.accepts||[]).length,contracts:p.contracts||0,
  boardLoads:p.loads?.n||0,boardDelivered:p.rec?.delivered||0,boardDeliveredAmt:Math.round(sum(p.rec?.amt)),boardLost:p.rec?.lost||0,fee:p.fee||0,
  instantGoodsObs:p.instantGoods??null,instantPolitical:p.instantPolitical??null,marketOk:p.marketOk??null,
  postFail:p.postFail||{},bidFail:p.bidFail||{},acceptFail:p.acceptFail||{},
  deals:(d.deals||[]).length,dealsInstantGoods:instGoods,loads:(d.loads||[]).length,receipts:(d.receipts||[]).filter(r=>r.status==='delivered').length,
  receiptAmt:Math.round((d.receipts||[]).reduce((s,r)=>s+(r.delivered||0),0)),lost:(d.receipts||[]).filter(r=>r.status!=='delivered').length,
  crisisEnd:last.states.filter(s=>s.crisis).length,shortageEnd:last.states.filter(s=>s.shortage).length,coloniesEnd:last.states.reduce((s,x)=>s+(x.colonies||0),0)});
}
const cols=['arm','seed','size','months','council','borsa','posts','bids','counters','accepts','contracts','boardDelivered','boardDeliveredAmt','fee','instantGoodsObs','dealsInstantGoods','deals','receipts','receiptAmt','crisisEnd','shortageEnd','coloniesEnd'];
console.log(cols.join('\t'));for(const r of rows)console.log(cols.map(c=>r[c]===null?'-':r[c]).join('\t'));
if(outJ)fs.writeFileSync(outJ,JSON.stringify(rows,null,1)+'\n');
