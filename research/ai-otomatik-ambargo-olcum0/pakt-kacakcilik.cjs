'use strict';
/* AI-OTOMATİK-AMBARGO-ÖLÇÜM.0 — paktı kıran ilk kararlarda geri dönüş yolunun sınıflaması (salt okuma).
   node pakt-kacakcilik.cjs <analiz.json> <kampanya dizini>
   - Engel (iki yön bayrak + tradeBlocked) temizlenmeden kurulan pakt: pakt ayının ay sonu çift durumunda kaçakçılık açık mı?
   - Temizlikten sonra kurulan pakt: temizlik ayı → pakt günü farkı.
   - İlk yeni gerçek teslim: teslim ayında kaçakçılık mı açıktı, yoksa iki yön bayrağı mı temizdi? */
const fs=require('fs'),path=require('path');
const A=require(path.resolve(process.argv[2])),dir=process.argv[3];
const q=(a,p)=>{if(!a.length)return null;a=[...a].sort((x,y)=>x-y);return a[Math.min(a.length-1,Math.floor(p*a.length))];};
const res={},C={};
for(const r of A.runs){
 const key=r.size+' '+r.arm;
 const R=res[key]||(res[key]={pactBroken:0,pactBeforeClear:0,pactBeforeClearSmug:0,pactBeforeClearOther:[],pactAfterClear:0,clearToPactDays:[],
  delivered:0,delSmug:0,delSmugDays:[],delClear:0,delClearDays:[],delOther:0});
 const I=r.incidents.filter(x=>x.pactBroken);if(!I.length)continue;
 const o=C[r.file]||(C[r.file]=JSON.parse(fs.readFileSync(path.join(dir,r.file))).obs);
 const at=(x,day)=>{const t=o.pairs[Math.min(x.a,x.b)+'_'+Math.max(x.a,x.b)]||[];const m=Math.floor(day/30);return (t.find(y=>y[0]===m)||t.find(y=>y[0]===m+1)||[])[1]||null;};
 for(const x of I){
  R.pactBroken++;const b=x.back;
  if(b.pactDay!==null){
   if(b.clearMonth===null||b.pactDay<b.clearMonth*30-30){R.pactBeforeClear++;const s=at(x,b.pactDay);if(s&&s.smug)R.pactBeforeClearSmug++;else R.pactBeforeClearOther.push([r.file,x.m,x.a,x.b,s?[s.ea,s.eb,s.blk]:null]);}
   else {R.pactAfterClear++;R.clearToPactDays.push(Math.round(b.pactDay-b.clearMonth*30));}
  }
  if(b.firstDelivery!==null){R.delivered++;const s=at(x,b.firstDelivery);
   if(s&&s.smug){R.delSmug++;R.delSmugDays.push(Math.round(b.firstDelivery-x.d));}
   else if(s&&!s.ea&&!s.eb){R.delClear++;R.delClearDays.push(Math.round(b.firstDelivery-x.d));}else R.delOther++;}
 }
}
for(const R of Object.values(res)){R.clearToPactMedian=q(R.clearToPactDays,.5);R.clearToPactP90=q(R.clearToPactDays,.9);}
process.stdout.write(JSON.stringify(res,null,1)+'\n');
