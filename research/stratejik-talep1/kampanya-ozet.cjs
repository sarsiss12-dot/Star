// STRATEJİK-TALEP.1 Faz D kampanya özeti: tek JSON → satır nesnesi (stdout JSON)
const f=process.argv[2],cut=+(process.argv[3]||1e9);const d=require(f);
const SR=['nul','aet'];
const months=d.months.filter(m=>m.day<=cut*30+1);
const last=months.at(-1);
const out={file:f.split('/').slice(-2).join('/'),months:months.length,endDay:Math.round(last?.day||0),endReason:d.endReason||null,end:d.end||null};
const stt=d.stt.filter(r=>r.d<=cut*30+1),pairs=d.sttPairs.filter(p=>p.d<=cut*30+1);
const by={};for(const r of stt)(by[r.id]||=[]).push(r);
for(const key of SR){
 const o=out[key]={};
 o.producers=Object.entries(by).filter(([,rs])=>rs.some(r=>r.k[key].mines>0)).map(([id,rs])=>+id);
 o.extract=Object.entries(by).filter(([,rs])=>rs.some(r=>r.k[key].ex)).length;
 o.apply=Object.entries(by).filter(([,rs])=>rs.some(r=>r.k[key].ap)).map(([id,rs])=>id+'@m'+Math.round(rs.find(r=>r.k[key].ap).d/30));
 o.maxStock=Math.max(0,...stt.map(r=>r.k[key].stock));
 const kp=pairs.filter(p=>p.key===key);
 const cls={};for(const p of kp){const c=p.sup&&/^[13]/.test(p.cls)?'ilan-'+p.cls.slice(0,1):p.cls;cls[c]=(cls[c]||0)+1;}
 o.pairMonths=kp.length;o.cls=cls;
 o.uniquePairs=new Set(kp.map(p=>p.s+'>'+p.b)).size;
 o.supPairs=new Set(kp.filter(p=>p.sup).map(p=>p.s+'>'+p.b)).size;   // fırsat çifti: alıcı tedarikçiyi meşru biliyor
 o.candPairs=new Set(kp.filter(p=>p.cls==='aday'||p.sup&&p.ap&&p.ready).map(p=>p.s+'>'+p.b)).size;
 const deals=d.deals.filter(x=>x.day<=cut*30+1&&[...(x.give||[]),...(x.want||[])].some(i=>i.r===key&&(i.t==='cargo'||i.t==='freight')));
 o.contracts=deals.length;
 const loads=d.loads.filter(x=>x.day<=cut*30+1&&x.r===key);o.convoys=loads.length;o.loaded=loads.reduce((n,x)=>n+x.amount,0);
 const rc=d.receipts.filter(x=>x.day<=cut*30+1&&x.r===key);
 o.delivered=rc.filter(x=>x.delivered>0).length;o.deliveredAmt=+rc.reduce((n,x)=>n+(x.delivered||0),0).toFixed(2);o.lostAmt=+rc.reduce((n,x)=>n+(x.lost||0),0).toFixed(2);
 o.receipts=rc.map(x=>({d:Math.round(x.day),from:x.from,to:x.to,st:x.status,amt:x.delivered,hops:x.hops}));
 // özel üretim: alıcı devletin teslimden sonra özel üretim sayacının artışı (hzir gemisi / aether_reaktor)
 o.useAfterDelivery=[];
 for(const x of rc.filter(x=>x.delivered>0)){
  const rows=months.map(m=>({d:m.day,s:m.states.find(s=>s.id===x.to)?.strategic?.find(k=>k.key===key)})).filter(r=>r.s);
  const before=rows.filter(r=>r.d<=x.day).at(-1)?.s,after=rows.filter(r=>r.d>x.day);
  const up=after.find(r=>r.s.made>(before?.made||0)),drop=after.find(r=>r.s.stock<(before?.stock||0)+x.delivered-0.01);
  o.useAfterDelivery.push({to:x.to,d:Math.round(x.day),madeBefore:before?.made??null,madeUp:up?Math.round(up.d):null,madeNow:after.at(-1)?.s.made??null,stockDrop:drop?Math.round(drop.d):null,ownMine:(after.at(-1)?.s.mines||0)>0});
 }
 o.made=last?.states.filter(s=>s.strategic).map(s=>s.id+':'+s.strategic.find(k=>k.key===key).made).filter(x=>!x.endsWith(':0'))||[];
}
out.notes=Object.entries(d.notes.filter(n=>n[0]<=cut*30+1&&/strategic/.test(n[3])).reduce((o,n)=>(o[n[3]]=(o[n[3]]||0)+1,o),{}));
out.allDeals=d.deals.filter(x=>x.day<=cut*30+1).length;out.allReceipts=d.receipts.filter(x=>x.day<=cut*30+1).length;
out.wars=months.length?Math.max(...months.map(m=>m.states.reduce((n,s)=>n+(s.wars||0),0)))/2:0;
out.hash=months.filter(m=>m.hash).map(m=>[Math.round(m.day/30),m.hash]).slice(-1)[0]||null;
console.log(JSON.stringify(out));
