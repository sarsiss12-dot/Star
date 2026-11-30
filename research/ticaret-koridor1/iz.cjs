'use strict';

const fs=require('node:fs');
const path=require('node:path');
const {gunzipSync}=require('node:zlib');
const {createHash}=require('node:crypto');
const {runtime}=require('../../tests/helpers/runtime');

const [input,months,...roots]=process.argv.slice(2);
const bytes=fs.readFileSync(input);
const raw=(input.endsWith('.gz')?gunzipSync(bytes):bytes).toString();
const hash=text=>createHash('sha256').update(text).digest('hex');
const traces=roots.map(root=>{
  const h=runtime({root:path.resolve(root)});
  h.sb.save=raw;
  h.run(`
    if(!deserialize(save))throw Error('Save8 açılamadı');
    G.autoSave=false;
    function advance(){
      const m=Math.floor(G.day/30);
      do{G.day+=.5;dailyTick(.5);structTick(.5);colonyBuildTick(.5);autoExploreTick();}while(Math.floor(G.day/30)===m);
      monthTick();
    }`);
  return {root,entries:Array.from({length:Number(months)},()=>{
    h.run('advance()');
    return {day:h.run('G.day'),rng:h.run('RND_STATE'),save:hash(h.run('serialize()'))};
  })};
});
console.log(JSON.stringify({input:hash(raw),traces},null,2));
