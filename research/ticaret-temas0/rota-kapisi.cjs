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
    let focus=null;
    if(pair){
      const [a,b]=pair.map(id=>G.emps[id]),budget={routes:96};
      const gate=Commerce.pairGate(a,b),aBalance=Commerce.aiBalance(a),bBalance=Commerce.aiBalance(b);
      const port=gate?null:Commerce.aiPorts(a,b,budget);
      const terms=port&&Commerce.aiTerms(a,b,aBalance,bBalance,port);
      focus={pair,gate,ports:[tradeHubs(a),tradeHubs(b)],aBalance,bBalance,
        port,scan:budget.lastScan,terms,quoteOk:terms?dealQuote(terms).ok:null};
    }
    return {day:G.day,systems:G.sys.length,counts:Object.fromEntries([...new Set(notes.map(x=>x.code))].sort().map(k=>[k,notes.filter(x=>x.code===k).length])),reads,focus};
  })())`));
}
const rows=roots.map(root=>({root,...audit(root)}));
console.log(JSON.stringify({sha256:createHash('sha256').update(raw).digest('hex'),rows},null,2));
