/* Salt okunur ölçüm. Asıl kararlar çağrı sırası ve argümanlarıyla çalışır. */
(() => {
  const goal = setWarGoal, declare = declareWar, open = warLedgerOpen, punish = councilPunish;
  const active = [];
  let punishment = null;
  function stocks(e) {
    return {id:e.id,energy:e.res.ene,net:e.inc?.ene,fleetCost:e.fleetUp,etk:e.res.etk,
      colonies:e.colonies.map(c=>[c.s,c.p]),ships:G.fleets.filter(f=>f.e===e.id).reduce((n,f)=>n+f.ships.length,0)};
  }
  setWarGoal = function(actor,target,key){
    if(G.day<5400) return goal.apply(this,arguments);
    const before=actor?.res.etk;
    const applied=goal.apply(this,arguments);
    if(applied) trace.events.push({type:'goal',day:G.day,actor:actor.id,target:target.id,key,
      before,after:actor.res.etk,paid:before-actor.res.etk,energy:actor.res.ene,net:actor.inc?.ene});
    return applied;
  };
  declareWar = function(a,b,support){
    if(G.day<5400 || !a || !b) return declare.apply(this,arguments);
    const event={type:'declare',day:G.day,from:a.id,to:b.id,rng:RND_STATE,support:support?{...support}:null,
      cause:a._lastCB?{...a._lastCB}:null,authorization:G._warWhy?{...G._warWhy}:null,
      forbidden:G.council?.targeted?.savasYasak,member:G.council?.members?.includes(a.id)??false,
      punishment,parentCall:active.at(-1)?.index??null,before:[stocks(a),stocks(b)],index:trace.events.length};
    trace.events.push(event);active.push(event);
    try { event.ok=declare.apply(this,arguments);return event.ok; }
    finally { active.pop();event.after=[stocks(a),stocks(b)];event.rngAfter=RND_STATE; }
  };
  warLedgerOpen = function(a,b){
    const next=G.warLedger?.next;
    const result=open.apply(this,arguments);
    if(G.day>=5400&&result&&result.id===next)
      trace.events.push({type:'front',day:G.day,id:result.id,from:a,to:b,parent:result.parent,
        campaign:result.campaign,kind:result.entryKind,sponsor:result.sponsor,call:active.at(-1)?.index??null});
    return result;
  };
  councilPunish = function(breaker){
    if(G.day<5400) return punish.apply(this,arguments);
    const prior=punishment;
    punishment=breaker.id;
    trace.events.push({type:'punishment',day:G.day,breaker:breaker.id,
      call:active.at(-1)?.index??null,rng:RND_STATE});
    try { return punish.apply(this,arguments); } finally { punishment=prior; }
  };
})();
