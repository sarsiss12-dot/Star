'use strict';

const assert = require('node:assert/strict');
const fs = require('node:fs');
const {createHash} = require('node:crypto');
const {gunzipSync} = require('node:zlib');
const {runtime} = require('../../tests/helpers/runtime');

const [input,output,...roots] = process.argv.slice(2);
const bytes = fs.readFileSync(input);
const raw = (input.endsWith('.gz')?gunzipSync(bytes):bytes).toString('utf8');
const original = JSON.parse(raw);
const hash = data => createHash('sha256').update(data).digest('hex');

function changed(a, b, at='', out=[]){
  if(Object.is(a,b)) return out;
  if(a && b && typeof a==='object' && typeof b==='object' && Array.isArray(a)===Array.isArray(b)){
    for(const key of new Set([...Object.keys(a),...Object.keys(b)])) changed(a[key],b[key],at+'/'+key,out);
  } else {
    out.push({path:at,before:a,after:b});
  }
  return out;
}

const results=[];
for(const root of roots){
  const h=runtime({root});
  h.sb.data=raw;
  h.run(`
    const loadStages=[];
    G._loadFailInject = stage => {
      loadStages.push(JSON.parse(JSON.stringify({stage,day:G.day,rs:RND_STATE,
        emps:G.emps.map(e=>({id:e.id,res:e.res,inc:e.inc,mods:e.mods,
          tradeDay:e._trAt,tradeCount:e._trCache?.n ?? e._trCache?.links?.length,
          tradeMul:e.trade?.mul,supplyDay:e._supAt,gateDay:e._gateAt,powerDay:e._powAt,
          federation:G.feds?.find(f=>f.members.includes(e.id))?.id, lord:e.overlord,
          cgNeed:e.cgNeed,foodNeed:e.foodNeed,fleetUp:e.fleetUp})),
        convoys:G.commerce?.convoys?.length,stockLedger:G.economyHistory?.next})));
    };
  `);
  assert(h.run('deserialize(data)'));
  const first=h.run('serialize()');
  const stages=JSON.parse(h.run('JSON.stringify(loadStages)'));
  h.run('delete G._loadFailInject;');
  assert(h.run('deserialize(data)'));
  assert.equal(h.run('serialize()'),first,'Yükleme gözlemcisi Save8');
  const firstObject=JSON.parse(first);
  assert.equal(firstObject.rs,original.rs,'Yükleme gözlemcisi RNG');
  h.sb.data=first;
  assert(h.run('deserialize(data)'));
  const second=h.run('serialize()');
  const after=JSON.parse(second);
  const normalization=changed(original,firstObject);
  const rewrite=changed(firstObject,after);
  results.push({root, first:hash(first),second:hash(second),
    firstCount:normalization.length, firstDurable:normalization.filter(x=>!/^\/emps\/\d+\/(?:_trCache|trade)(?:\/|$)/.test(x.path)),
    tradeSubfields:normalization.length-normalization.filter(x=>!/^\/emps\/\d+\/(?:_trCache|trade)(?:\/|$)/.test(x.path)).length,
    rewrite,stages});
}
fs.writeFileSync(output,JSON.stringify({input:hash(raw),day:original.day,rng:original.rs,results},null,2)+'\n');
