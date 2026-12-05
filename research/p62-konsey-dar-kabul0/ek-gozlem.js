/* Mevcut muhasebe ve savaş defterini okur. Simülasyon işlevlerine giriş yapmaz. */
(() => {
  const advanceMonth = advance;
  T.p62 = {economy:[],warFronts:[]};
  advance = function(){
    advanceMonth.apply(this,arguments);
    const day = G.day, m = Math.floor(day/30);
    if (![60,120,168,180,240,300].includes(m) && !G.over) return;
    const power = new Map();
    for (const f of G.fleets){
      if (G.emps[f.e]?.ai && !G.emps[f.e].dead) power.set(f.e,(power.get(f.e)||0)+fleetPower(f));
    }
    T.p62.economy.push({day, states:G.emps.filter(ai).map(e=>({
      id:e.id, net:e.inc.ene, stock:e.res.ene, alloy:e.inc.ala, fleetCost:e.fleetUp,
      tradeNetwork:(e._incomeDetail?.rows||[]).filter(x=>x.name==='Ticaret ağı üretim katkısı'&&x.r==='ene').reduce((s,x)=>s+x.n,0),
      power:power.get(e.id)||0, colonies:e.colonies.length, shortage:!!e.shortage, crisis:e.crisis||null
    }))});
    T.p62.warFronts = (G.warLedger?.fronts||[]).map(f=>({
      sides:f.sides.slice(),opened:f.opened,ended:f.ended,reason:f.endReason,kind:f.entryKind,campaign:f.campaign
    }));
  };
})();
