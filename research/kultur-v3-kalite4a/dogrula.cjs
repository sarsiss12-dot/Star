'use strict';
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const { createHash } = require('node:crypto');
const { runtime } = require('../../tests/helpers/runtime');

const [mode, control, file, count='2'] = process.argv.slice(2);
const repo = path.resolve(__dirname,'../..');
const save = fs.readFileSync(file,'utf8');
const sha = s => createHash('sha256').update(s).digest('hex');
const rounds = Number(count);
function load(root) {
  const h = runtime({root:path.resolve(root)});
  h.sb.kayit=save;
  h.sb.now=()=>0;
  assert.equal(h.run('deserialize(kayit)'),true);
  h.run(`
    G.autoSave=false;
    function cycle(){
      const days=[],m=Math.floor(G.day/30);
      do{
        const t=now();G.day+=.5;dailyTick(.5);structTick(.5);colonyBuildTick(.5);autoExploreTick();
        if(Math.floor(G.day/30)>m)monthTick();
        days.push(now()-t);
      }while(Math.floor(G.day/30)===m);
      return days;
    }
  `);
  return h;
}
const record=h=>{
  const save=h.run('serialize()');
  return {sha:sha(save),rng:h.run('RND_STATE'),bytes:Buffer.byteLength(save)};
};
function compare() {
  const rows=[];
  for(const on of [false,true]){
    const a=load(control),b=load(repo);
    for(const h of [a,b])h.run('G.cfg.culture='+on);
    for(let i=0;i<=rounds;i++){
      if(i)for(const h of [a,b])h.run('cycle()');
      const left=record(a),right=record(b);
      assert.deepEqual(right,left, 'Kültür '+on+', ay '+i);
      rows.push({on,month:i,...right});
    }
  }
  return {input:path.basename(file),sha:sha(save),rows};
}
assert.equal(mode,'compare');
console.log(JSON.stringify(compare(),null,2));
