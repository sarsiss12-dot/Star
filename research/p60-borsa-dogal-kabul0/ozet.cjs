'use strict';
/* P60 kampanya özeti: node ozet.cjs <dizin...> → her koşu için Konsey oyları, kampanyalar, borsa açılış günü, en yüksek borsaKur isteği,
   ilan / teklif / kabul / teslim sayıları, ücret (yer + toplam), gerçek AI–AI teslim (borsa sözleşmesi), ETA / sıçrama. */
const fs=require('fs'),path=require('path');
const rows=[];
for(const dir of process.argv.slice(2))for(const f of fs.readdirSync(dir).filter(f=>f.endsWith('.json')).sort()){
  let j;try{j=JSON.parse(fs.readFileSync(path.join(dir,f)));}catch{continue;}
  const P=j.p60||j.p59||{};const v=P.votes||[];const bk=v.filter(x=>x[1]==='borsaKur');
  const open=P.openDay??P.borsaOpen??(bk.find(x=>x[5])||[])[0]??null;
  const trips=P.trips||[];const del=trips.filter(t=>t[7]==='delivered');
  const aiai=del.filter(t=>t[2]!==0&&t[3]!==0);
  const eta=del.map(t=>t[9]-t[8]).filter(Number.isFinite);
  rows.push({run:path.basename(dir)+'/'+f.replace('.json',''),months:j.months,votes:v.map(x=>x[1]+(x[5]?'+':'-')).join(' '),
    camp:(P.campaigns||[]).map(x=>x[1]).join(' '),borsaKurVotes:bk.length,open,
    maxDes:(P.desire||[]).length?Math.max(...P.desire.map(d=>d[1])).toFixed(2):'-',
    posts:P.posts??P.post??null,bids:P.bids??null,acc:P.accepts??P.acc??null,fee:P.fee??P.fees??null,
    del:del.length,aiai:aiai.length,etaMed:eta.length?eta.sort((a,b)=>a-b)[eta.length>>1]:null});
}
if(process.env.JSON)console.log(JSON.stringify(rows,null,1));else console.table(rows);
