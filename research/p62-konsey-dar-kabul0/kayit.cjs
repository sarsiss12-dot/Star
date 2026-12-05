'use strict';

const assert=require('node:assert/strict');
const fs=require('node:fs');
const path=require('node:path');
const {createHash}=require('node:crypto');
const {runtime}=require('../../tests/helpers/runtime');
const [base,candidate,wide,observer,out,...inputs]=process.argv.slice(2);
const hash=text=>createHash('sha256').update(text).digest('hex');
function differences(a,b,at='',out=[]){
  if(Object.is(a,b))return out;
  if(!a||!b||typeof a!=='object'||typeof b!=='object'||Array.isArray(a)!==Array.isArray(b)){
    out.push({path:at,first:a,second:b});return out;
  }
  for(const key of new Set([...Object.keys(a),...Object.keys(b)]))differences(a[key],b[key],at+'/'+key,out);
  return out;
}
const samples=inputs.map(spec=>{
  const [key,file]=spec.split('=',2);
  return {key,raw:fs.readFileSync(file,'utf8')};
});
const check={};
for(const [arm,root] of [['k0',base],['k1',candidate],['k2',wide]]){
  const h=runtime({root:path.resolve(root)});
  const rows=[];
  for(const {key,raw} of samples){
    h.sb.input=raw;
    assert(h.run('deserialize(input)'),key+' Save8 açılmalı');
    const normalized=h.run('serialize()'), rng=h.run('RND_STATE');
    h.sb.normalized=normalized;
    assert(h.run('deserialize(normalized)'),key+' ikinci açılış');
    const twice=h.run('serialize()'), day=h.run('G.day');
    assert.equal(h.run('RND_STATE'),rng,key+' RNG');
    const first=JSON.parse(normalized), second=JSON.parse(twice);
    const diff=differences(first,second);
    rows.push({key,day,version:second.v,input:hash(raw),norm:hash(normalized),twice:hash(twice),
      byteIdentical:normalized===raw,rewriteDiff:diff,rng});
  }
  h.run('var T={};const ai=e=>e.ai&&!e.wild&&!e.crisisSide&&!e.dead;function advance(){};');
  h.run(fs.readFileSync(observer,'utf8'));
  const before=h.run('serialize()'), rng=h.run('RND_STATE');
  h.run('advance()');
  assert.equal(hash(h.run('serialize()')),hash(before),'gözlemci Save8');
  assert.equal(h.run('RND_STATE'),rng,'gözlemci RNG');
  assert(h.run('T.p62.economy.length===1'),'gözlemci örneklenen ay girişine ihtiyaç duyar');
  check[arm]={rows,observer:{save:hash(before),rng,readOnly:true}};
}
assert.deepEqual(check.k1,check.k0,'dar aday eski kayıt yüklemesinde P60 ile aynı');
fs.writeFileSync(out,JSON.stringify(check,null,2)+'\n');
