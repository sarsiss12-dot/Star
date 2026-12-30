'use strict';
const { J } = require('../../tests/helpers/kultur-v3-fixture');
const { firma } = require('../../tests/helpers/kultur-v3-kalite3-fixture');

const h=firma();
const ai=J(h,`(()=>{
 const out=[];
 for(const alternative of [true,false]){
  S3.planets[X2].shattered=!alternative;
  for(const relation of [20,65]){
   A.rel[0]=relation;
   const before=serialize(),rng=RND_STATE;
   for(const y of CULTURE_FIRM.years)for(const r of CULTURE_FIRM.cuts)for(const m of CULTURE_FIRM.fees)
    out.push({alternative,relation,y,r,m,accept:cultureFirmWorth(E,A,{s:S3.id,b:X,y,r,m})});
   if(serialize()!==before||RND_STATE!==rng)throw Error('Yapay zekâ önizlemesi dünyayı değiştirdi');
  }
 }
 return out;
})()`);
function economy(cut,risk){
 const h=firma();
 return J(h,`(()=>{
  const first={min:E.res.min,ala:E.res.ala,etk:E.res.etk,ene:E.res.ene};
  const u=basvur(X,40,${cut},10);
  if(!cultureCommand(A,'yanit',[0,u,1]).ok)throw Error('imza');
  ins(3);must('sirket_kur',u);gun(260);
  const w=fir(u);if(w.st!==2)throw Error('kurulum');
  const capex={min:first.min-E.res.min,ala:first.ala-E.res.ala,etk:first.etk-E.res.etk};
  while(G.day%30){G.day+=.5;cultureTick(.5);}
  w.prod.work=0;
  const host=A.res.min,points=[];
  const cols=G.emps.length;
  for(let m=1;m<=60;m++){
   S3.cr=(${risk}&&m<=12)?1:0;
   for(let d=0;d<60;d++){G.day+=.5;cultureTick(.5);}
   cultureMonth();
   if([12,24,60].includes(m))points.push({m,gross:(A.res.min-host)+(w.prod.stock/CULTURE_FIRM_WORK.scale),
     host:A.res.min-host,local:w.prod.stock/CULTURE_FIRM_WORK.scale,
     investorReceived:E.res.min-(first.min-capex.min),maintenance:first.ene-E.res.ene,
     ordinaryGross:STRUCTS.maden_ist.g.min*m});
  }
  return {cut:${cut},risk:${risk},capex,points,prices:MARKET_BASE,empires:cols};
 })()`);
}
console.log(JSON.stringify({ai,economy:[20,30].flatMap(cut=>[false,true].map(risk=>economy(cut,risk)))},null,2));
