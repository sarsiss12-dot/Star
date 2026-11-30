'use strict';

const assert=require('node:assert/strict');
const fs=require('node:fs');
const {gunzipSync}=require('node:zlib');
const {createHash}=require('node:crypto');
const {runtime}=require('../../tests/helpers/runtime');

const [input,...roots]=process.argv.slice(2);
const bytes=fs.readFileSync(input);
const raw=(input.endsWith('.gz')?gunzipSync(bytes):bytes).toString();
assert(roots.length);

const rows=roots.map(root=>{
  const h=runtime({root});
  h.sb.raw=raw;
  return {root,...JSON.parse(h.run(`JSON.stringify((()=>{
    if(!deserialize(raw))throw Error('Save8 açılamadı');
    const results=[],counts={};
    AIDiagnostics.note=(code,a,b,detail)=>{
      if(!code.startsWith('trade-'))return;
      counts[code]=(counts[code]||0)+1;
      if(code==='trade-route-budget')results.push({code,a:a.id,b:b.id,detail});
    };
    G.commerce.aiAt={};
    Commerce.aiTick();
    if(!deserialize(raw))throw Error('Rota tekrarı için Save8 açılamadı');
    const reads=results.map(result=>{
      const a=G.emps[result.a],b=G.emps[result.b],budget={routes:96};
      const ports=Commerce.aiPorts(a,b,budget);
      const terms=ports&&Commerce.aiTerms(a,b,Commerce.aiBalance(a),Commerce.aiBalance(b),ports);
      return {...result,scan:budget.lastScan,outcome:!ports?'güvenli rota yok':
        !terms?'karşılıklı teklif yok':dealQuote(terms).ok?'geçerli teklif':'teklif geçersiz'};
    });
    return {day:G.day,systems:G.sys.length,counts,reads};
  })())`))};
});
console.log(JSON.stringify({sha256:createHash('sha256').update(raw).digest('hex'),rows},null,2));
