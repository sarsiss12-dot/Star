'use strict';
const fs=require('node:fs'),path=require('node:path');
const root=process.argv[2];
const percentile=(values,p)=>{
 const sorted=values.slice().sort((a,b)=>a-b);
 return sorted.length?sorted[Math.ceil(p*sorted.length)-1]:null;
};
const distribution=values=>({n:values.length,p50:percentile(values,.5),p90:percentile(values,.9),max:percentile(values,1)});
const sums=(rows,key)=>rows.reduce((a,r)=>a+r[key],0);
const group=(rows,fn)=>{
 const buckets=Object.create(null);
 for(const row of rows){const key=fn(row);(buckets[key]||=[]).push(row);}
 return buckets;
};
const result={};
for(const file of fs.readdirSync(root).sort()){
 if(!file.endsWith('-k0.json'))continue;
 const prefix=file.slice(0,-8),candidate=path.join(root,prefix+'-aday.json');
 if(!fs.existsSync(candidate))continue;
 const read=filename=>JSON.parse(fs.readFileSync(filename,'utf8'));
 const a=read(path.join(root,file)),b=read(candidate);
 const first=a.rows.findIndex((r,i)=>r.sha!==b.rows[i]?.sha);
 const scan=x=>{
  const end=x.rows.at(-1);
  const resources=Object.fromEntries(x.keys.map((k,i)=>{
   const live=end.empires.filter(e=>!e.dead);
   return [k,{stock:sums(live.map(e=>({v:e.stock[i]})),'v'),net:sums(live.map(e=>({v:e.net[i]})),'v'),
    zeroMonths:x.rows.slice(1).reduce((n,r)=>n+r.empires.filter(e=>!e.dead&&e.stock[i]<=.05&&e.net[i]<0).length,0)}];
  }));
  return {start:x.rows[0].day,end:end.day,open:x.rows.filter(r=>r.open).map(r=>r.day),
   quick:x.quick.length,quickFee:sums(x.quick,'fee'),quickEnergy:sums(x.quick.filter(r=>r.al==='ene'),'got'),
   posted:Object.fromEntries(Object.entries(group(x.posted,r=>r.mode)).map(([k,r])=>[k,distribution(r.map(v=>v.v))])),
   matched:Object.fromEntries(Object.entries(group(x.accepted.filter(r=>r.ok),r=>r.mode)).map(([k,r])=>[k,distribution(r.map(v=>v.v))])),
   lost:Object.fromEntries(Object.entries(group(x.delivery.filter(r=>r.state!=='delivered'),r=>r.state)).map(([k,r])=>[k,r.length])),
   delivered:x.delivery.filter(r=>r.state==='delivered').length,deliveryUnits:Object.fromEntries(Object.entries(group(x.delivery.filter(r=>r.state==='delivered'),r=>r.r)).map(([k,r])=>[k,sums(r,'delivered')])),
   fail:Object.fromEntries(Object.entries(group(x.bid.concat(x.accepted).filter(r=>!r.ok),r=>r.why||'bilinmiyor')).map(([k,r])=>[k,r.length])),
   resources,war:end.war,endRng:end.rng};
 };
 result[prefix]={world:a.world,start:a.rows[0].day,end:a.rows.at(-1).day,equalMonths:first<0?a.rows.length-1:first-1,firstDifference:first<0?null:a.rows[first].day,
  equalRng:a.rows.filter((r,i)=>r.rng===b.rows[i]?.rng).length,k0:scan(a),aday:scan(b)};
}
console.log(JSON.stringify(result,null,2));
