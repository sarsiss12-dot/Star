'use strict';
/* KÜLTÜR-V3-BOYUTSAL.2 — portal dünyası: E (0) sistem 0–6'nın sahibi; 20 ve 40 sahipsiz, hatsız uzak sistemler. Puan ve gemi açık durum fikstürüdür (gerçek benimseme ve üretim PT1'de). */
const {cult}=require('./kultur-v3-fixture');
const portal=(ids=['BB4'],strategic=false)=>{const h=cult(...ids);h.run(`
 G.cfg.strategic=${strategic};if(${strategic})for(const e of G.emps)for(const r of STRATEGIC_IDS)e.res[r]=0;var B=G.emps[2],C=G.emps[3];B.ai=C.ai=false;G.cfg.randomEvents=false;G.W=Math.max(...G.sys.map(s=>s.x));G.H=Math.max(...G.sys.map(s=>s.y));
 if(!cultureWarpHas(E,'warp')&&cultureHas(E,'BB0'))cultureOpAdd(E,{t:'warp_tek',k:'warp'});put(0,'nav_merkez');
 const ship=(sid=0,e=E,c='por')=>newFleet(e,sid,[{c,h:1}],c==='por'?'Portal Gemisi':'Filo '+c);
 const jobs=(e=E)=>cultureOps(e,'portal'),gates=()=>(G.portals||[]).map(p=>[p.id,p.a,p.b]);
 function open(a,b){const f=ship(a);must('portal_ac',f.id,b);quiet(46);return f;}
 function go(e,f,id){return cultureCommand(e,'portal_gec',[f.id,id]);}
 function fly(n=3){for(let i=0;i<n*2;i++){G.day+=.5;stepFleets(.5);}}`);return h;};
module.exports={portal};
