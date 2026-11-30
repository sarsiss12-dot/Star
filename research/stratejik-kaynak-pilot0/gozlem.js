// campaign.cjs loads this observer after generating the common pilot world.
const pilotObserve=observe;
T.deposits=G.sys.flatMap(s=>s.planets.filter(p=>p.strategic).map(p=>[s.id,p.i,p.strategic]));
observe=function(){
 const owners=pilotObserve(),byId=new Map(owners.map(row=>[row.id,row]));
 for(const e of G.emps){
  const row=byId.get(e.id);if(!row)continue;
  const sites=e.colonies.map(c=>G.sys[c.s].planets[c.p]).filter(p=>p.owner===e.id&&p.col);
  row.strategic=STRATEGIC_IDS.map(key=>{
   const d=STRATEGIC[key];
   return {key,known:T.deposits.filter(([s,p,r])=>r===key&&strategicDepositKnown(e,G.sys[s],G.sys[s].planets[p])).length,
    extract:!!e.techs[d.extract],apply:!!e.techs[d.apply],stock:e.res[key]||0,
    mines:sites.reduce((n,p)=>n+(p.col.b[d.mine]||0),0),
    made:key==='aet'?sites.reduce((n,p)=>n+(p.col.b.aether_reaktor||0),0):G.fleets.filter(f=>f.e===e.id).reduce((n,f)=>n+f.ships.filter(s=>s.c==='hzir').length,0)};
  });
  row.wars=Object.values(e.war).filter(Boolean).length;
 }
 return owners;
};
