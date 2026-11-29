/* Tohum 23'teki 1–16 imzasının gerçek karar anı. Geçici kollar ayrı VM'de yürür. */
function evaluateAudit({day,from,to}){
  const raw=serialize(),now=Commerce.identifiedPort;
  const results={};
  for(const mode of ['onceki-tanima','aday-tanima']){
    if(!deserialize(raw)||G.day!==day)throw Error('Karar girdisi değişti');
    Commerce.identifiedPort=mode==='aday-tanima'?now:function(viewer,s,owner){
      return viewer===owner||!!owner&&this.known(viewer,s)&&(intelOf(viewer,owner.id)>=2||
        (viewer===G.p?pVis(s):aiView(viewer).ctx.visible.has(s.id)));
    };
    const rng=RND_STATE,events=[],note=AIDiagnostics.note;
    AIDiagnostics.note=function(code,a,b,detail){
      if(code.startsWith('trade-')&&a&&b&&Math.min(a.id,b.id)===from&&Math.max(a.id,b.id)===to){
        events.push({code,from:a.id,to:b.id,detail});
      }
      return note.apply(this,arguments);
    };
    try{
      Commerce.aiTick();
      results[mode]={rngBefore:rng,rngAfter:RND_STATE,events,
        signed:Commerce.state().contracts.filter(c=>c.born===day&&Math.min(c.a,c.b)===from&&Math.max(c.a,c.b)===to)};
    }finally{AIDiagnostics.note=note;}
  }
  Commerce.identifiedPort=now;
  return {day,from,to,results};
}
{
  const original=Commerce.aiTick;
  Commerce.aiTick=function(){
    if(typeof probeAudit==='function'&&G.day===2940&&!T.portCausal){
      T.portSource=serialize();
      T.portCausal=JSON.parse(probeAudit(T.portSource,JSON.stringify({day:G.day,from:1,to:16})));
    }
    return original.apply(this,arguments);
  };
}
