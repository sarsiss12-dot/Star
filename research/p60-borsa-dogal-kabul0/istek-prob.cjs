/* P60: Konsey üyesi AI'ların borsaKur için meşru göstergeleri (salt okunur). Kullanım: node istek-prob.cjs <kök> <kayıt...> */
'use strict';
const {runtime}=require('../../tests/helpers/runtime');const fs=require('fs'),path=require('path');
const [root,...saves]=process.argv.slice(2);
for(const f of saves){
 const h=runtime({root:path.resolve(root)});h.sb.save=fs.readFileSync(f,'utf8');
 const out=h.run(`if(!deserialize(save))throw Error('kayıt');
  const c=G.council,rows=[];
  for(const e of G.emps){if(!e.ai||e.dead||e.wild||e.crisisSide)continue;
   const A=Commerce.aiBalance(e),def=Commerce.resources.filter(r=>A[r].need>0),sur=Commerce.resources.filter(r=>A[r].export>=2&&A[r].stock-A[r].reserve>=40);
   const partners=aiWithPreservedPowerCache(()=>G.emps.filter(o=>o!==e&&!o.dead&&!o.wild&&!o.crisisSide&&!Commerce.pairGate(e,o,true)&&tradeHubs(o).some(t=>Commerce.identifiedPort(e,G.sys[t],o))).length);
   const P=personaOf(e);
   const open=c?openResolutions():[];let best=null,bd=-9;for(const k of open){const d=agendaDesire(e,k);if(d>bd){bd=d;best=k;}}
   rows.push({id:e.id,mem:!!c&&c.members.includes(e.id),mz:P&&P.n,ports:tradeHubs(e).length,def:def.join(','),eneNeed:+A.ene.need.toFixed(1),sur:sur.join(','),partners,
     borsa:c?+agendaDesire(e,'borsaKur').toFixed(2):null,best,bd:+bd.toFixed(2),fed:!!findFed(e)?.laws?.ticaret});}
  JSON.stringify({day:G.day,council:!!c,laws:c?Object.keys(c.laws):[],rows});`);
 const d=JSON.parse(out);console.log(path.basename(f),'gün',d.day,'konsey',d.council,'yasalar',d.laws.join(','));
 for(const r of d.rows)console.log(JSON.stringify(r));
}
