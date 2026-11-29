'use strict';

const fs=require('node:fs');
const path=require('node:path');
const assert=require('node:assert/strict');
const {createHash}=require('node:crypto');
const {runtime}=require('../../tests/helpers/runtime');

const [save,...roots]=process.argv.slice(2);
const raw=fs.readFileSync(save,'utf8');
function audit(root){
  const h=runtime({root:path.resolve(root)});
  h.sb.raw=raw;
  h.sb.pair=process.env.STARS_AUDIT_PAIR?.split(':').map(Number);
  assert(h.run('deserialize(raw)'));
  return JSON.parse(h.run(`JSON.stringify((()=>{
    const notes=[],original=AIDiagnostics.note;
    AIDiagnostics.note=function(code,e,b,detail){
      if(code.startsWith('trade-')&&e&&b)notes.push({code,a:e.id,b:b.id,detail});
      return original.apply(this,arguments);
    };
    G.commerce.aiAt={};
    Commerce.aiTick();
    const halted=notes.filter(x=>x.code==='trade-route-budget');
    if(!deserialize(raw))throw Error('Kaydı yeniden aç');
    const ports=new Map(),reads=[];
    for(const row of halted){
      const a=G.emps[row.a],b=G.emps[row.b];
      if(!a?.ai||!b?.ai)continue;
      const key=a.id+':'+b.id;
      if(ports.has(key))continue;
      const budget={routes:96};
      const port=Commerce.aiPorts(a,b,budget);
      ports.set(key,port);
      if(!port){reads.push({...row,outcome:'güvenli rota yok',scan:budget.lastScan});continue;}
      const quote=Commerce.aiTerms(a,b,Commerce.aiBalance(a),Commerce.aiBalance(b),port);
      if(!quote){reads.push({...row,outcome:'karşılıklı teklif yok'});continue;}
      const gate=dealQuote(quote);
      reads.push({...row,outcome:gate.ok?'iki yönlü teklif':'teklif kapısı',reason:gate.reasons[0],port,
        supply:quote.want[0],payment:quote.give[0]});
    }
    const counts=Object.fromEntries([...new Set(notes.map(x=>x.code))].sort().map(k=>[k,notes.filter(x=>x.code===k).length]));
    let focus=null;
    if(pair){
      const [a,b]=pair.map(id=>G.emps[id]),budget={routes:96};
      const gate=Commerce.pairGate(a,b),aBalance=Commerce.aiBalance(a),bBalance=Commerce.aiBalance(b);
      const port=gate?null:Commerce.aiPorts(a,b,budget);
      const terms=port&&Commerce.aiTerms(a,b,aBalance,bBalance,port);
      const ports=[tradeHubs(a),tradeHubs(b)],routes=[];
      if(!gate)for(const source of ports[0])for(const target of ports[1]){
        const forward=Commerce.route(a,b,source,target,{avoidObserved:true});
        const reverse=Commerce.route(b,a,target,source,{avoidObserved:true});
        if(forward||reverse)routes.push({source,target,forward,reverse});
      }
      const identified=[ports[1].filter(id=>Commerce.identifiedPort(a,G.sys[id],b)),
        ports[0].filter(id=>Commerce.identifiedPort(b,G.sys[id],a))];
      focus={pair,gate,ports,identified,aBalance,bBalance,
        port,scan:budget.lastScan,terms,quoteOk:terms?dealQuote(terms).ok:null,routes,permit:[]};
      if(!gate)for(const [first,second] of [pair,[pair[1],pair[0]]]){
        if(!deserialize(raw))throw Error('Transit denemesi girdisi');
        const maker=G.emps[first],other=G.emps[second],grantBudget={routes:96};
        const opened=Commerce.aiTransitRequest(maker,other,Commerce.aiBalance(maker),Commerce.aiBalance(other),grantBudget);
        focus.permit.push({first,second,opened,routesTested:96-grantBudget.routes});
      }
    }
    return {day:G.day,systems:G.sys.length,counts,reads,focus};
  })())`));
}
const rows=roots.map(root=>({root,...audit(root)}));
console.log(JSON.stringify({sha256:createHash('sha256').update(raw).digest('hex'),rows},null,2));
