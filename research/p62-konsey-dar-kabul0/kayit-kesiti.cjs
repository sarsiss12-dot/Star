'use strict';

const assert=require('node:assert/strict');
const fs=require('node:fs');
const {createHash}=require('node:crypto');
const {runtime}=require('../../tests/helpers/runtime');
const [root,observer,out,...paths]=process.argv.slice(2);
const code=fs.readFileSync(observer,'utf8');
const h=runtime({root});
h.run('var T={}; const ai=e=>e.ai&&!e.wild&&!e.crisisSide&&!e.dead; function advance(){};');
h.run(code);
const captures=[];
for(const path of paths){
  h.sb.raw=fs.readFileSync(path,'utf8');
  assert(h.run('deserialize(raw)'));
  const before=h.run('serialize()'),rng=h.run('RND_STATE');
  h.run('T.p62.economy.length=0;advance()');
  assert(h.run('serialize()')===before&&h.run('RND_STATE')===rng,'anlık görüntü salt okunur');
  const data=JSON.parse(h.run('JSON.stringify(T.p62)'));
  captures.push({file:path.split('/').pop(),input:createHash('sha256').update(h.sb.raw).digest('hex'),day:h.run('G.day'),
    economy:data.economy[0],warFronts:data.warFronts});
}
fs.writeFileSync(out,JSON.stringify(captures,null,2)+'\n');
