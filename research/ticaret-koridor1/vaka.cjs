'use strict';

const assert=require('node:assert/strict');
const fs=require('node:fs');
const {gunzipSync}=require('node:zlib');
const {createHash}=require('node:crypto');
const {runtime}=require('../../tests/helpers/runtime');

const [root,input]=process.argv.slice(2);
const h=runtime({root,processGlobal:true});
const bytes=fs.readFileSync(input);
const raw=(input.endsWith('.gz')?gunzipSync(bytes):bytes).toString();
h.sb.raw=raw;
assert(h.run('deserialize(raw)'));
const day=h.run('G.day');
const readings=h.run(`JSON.stringify((()=>{
  const rows=[],policy=()=>[G.emps[12],G.emps[13]];
  function state(mark,full=false){
    const [a,b]=policy(),rights=e=>({war:e.war,portTransit:e.portTransit||{},embargo:e.embargo||{}});
    const result={mark,day:G.day,rng:RND_STATE,pact:!!a.pact?.[b.id]&&!!b.pact?.[a.id],
      gate:Commerce.pairGate(a,b),actors:policy().map(e=>({id:e.id,influence:e.res.etk,rights:rights(e),
        surveys:tradeHubs(e).map(id=>({id,known:G.sys[id].seen,origin:G.sys[id].nativeChart||[],survey:G.sys[id].surv})),
        other:tradeHubs(e===a?b:a).map(id=>({id,known:Commerce.known(e,G.sys[id]),
          identified:Commerce.identifiedPort(e,G.sys[id],e===a?b:a)}))}))};
    if(full){
      result.balance=policy().map(e=>Commerce.aiBalance(e));
      result.knownGraph=policy().map(carrier=>{
        const peer=carrier===a?b:a,targets=new Set(tradeHubs(peer));
        const starts=tradeHubs(carrier).filter(id=>Commerce.known(peer,G.sys[id]));
        function distances(origins){
          const queue=origins.slice(),seen=new Map(origins.map(id=>[id,0]));
          for(let i=0;i<queue.length;i++)for(const next of G.sys[queue[i]].lanes)
            if(!seen.has(next)&&Commerce.openEdge(carrier,peer,queue[i],next)){
              seen.set(next,seen.get(queue[i])+1);queue.push(next);
            }
          return seen;
        }
        const reach=distances(starts);
        const nearest=[...targets].reduce((n,id)=>Math.min(n,reach.get(id)??Infinity),Infinity);
        const relays=[...reach.keys()].filter(id=>Commerce.relay(carrier,G.sys[id]));
        const stops=[...new Set(relays.concat(starts))];
        const gap=new Map(starts.map(id=>[id,0])),visited=new Set();
        let narrowest=Infinity;
        while(visited.size<stops.length){
          const origin=stops.filter(id=>!visited.has(id)&&gap.has(id)).sort((x,y)=>gap.get(x)-gap.get(y))[0];
          if(origin===undefined)break;
          visited.add(origin);
          const legs=distances([origin]);
          for(const target of targets)if(legs.has(target))narrowest=Math.min(narrowest,Math.max(gap.get(origin),legs.get(target)));
          for(const stop of stops)if(legs.has(stop)){
            const maxLeg=Math.max(gap.get(origin),legs.get(stop));
            if(maxLeg<(gap.get(stop)??Infinity))gap.set(stop,maxLeg);
          }
        }
        return {carrier:carrier.id,starts,nearest,reached:reach.size,relays,narrowest};
      });
      result.paths=[];
      for(const [carrier,peer] of [[a,b],[b,a]])for(const source of tradeHubs(carrier))for(const target of tradeHubs(peer)){
        const path=Commerce.route(carrier,peer,source,target,{avoidObserved:true});
        if(!path)continue;
        const distance=path.slice(1).reduce((d,id,i)=>d+dist(G.sys[path[i]],G.sys[id]),0);
        result.paths.push({carrier:carrier.id,source,target,path,
          days:Commerce.prepareDays+path.slice(1).reduce((d,id,i)=>d+Math.max(1,dist(G.sys[path[i]],G.sys[id])/Commerce.speed),0),
          terms:Commerce.aiTerms(carrier,peer,Commerce.aiBalance(carrier),Commerce.aiBalance(peer),{source,target,distance})});
      }
    }
    rows.push(result);
  }
  if(G.day<3209){
    while(G.day<3240&&!G.over){
      const month=Math.floor(G.day/30);G.day+=.5;
      dailyTick(.5);structTick(.5);colonyBuildTick(.5);autoExploreTick();
      if(Math.floor(G.day/30)!==month)monthTick();
      if([3209,3212,3240].includes(G.day))state('canlı');
    }
  }
  state('mevcut',true);
  const [a,b]=policy();
  const missing=(giver,taker)=>taker.visionFrom?.[giver.id]?[]:[{t:'intel'}];
  const offer={from:a.id,to:b.id,give:missing(a,b),want:missing(b,a)};
  const quote=dealQuote(offer),before=RND_STATE;
  const negotiation=quote.ok&&aiNegotiate(a,b,offer.give,offer.want,true);
  state('mevcut müzakere',true);
  if(deserialize(JSON.stringify(JSON.parse(raw)))&&G.day===3600){
    const [maker,taker]=policy();
    const joint={from:maker.id,to:taker.id,give:missing(maker,taker),want:missing(taker,maker)};
    // Experimental branch assumes explicit approval by both AI actors.
    const signed=!!executeDeal(joint);
    state('iki taraf kabul ederse',true);
    return {rows,invitation:{quote:quote.ok,reasons:quote.reasons,negotiation,signed,rngStable:before===RND_STATE}};
  }
  return {rows,invitation:{quote:quote.ok,reasons:quote.reasons,negotiation,rngStable:before===RND_STATE}};
})())`);
process.stdout.write(JSON.stringify({day,inputSha256:createHash('sha256').update(raw).digest('hex'),...JSON.parse(readings)},null,2)+'\n');
