'use strict';
const assert=require('node:assert/strict');
const fs=require('node:fs');
const {createHash}=require('node:crypto');
const {runtime}=require('../../tests/helpers/runtime');
const [base,file,months='3']=process.argv.slice(2);
const input=fs.readFileSync(file,'utf8'),rows=[];
for(const culture of [false,true]){
 const load=root=>{
  const h=runtime({root});h.sb.sample=input;
  assert.equal(h.run('deserialize(sample)'),true);
  h.run(`G.cfg.culture=${culture};G.autoSave=false;function ay(){
    const m=Math.floor(G.day/30);
    while(Math.floor(G.day/30)===m){
      G.day+=.5;dailyTick(.5);structTick(.5);colonyBuildTick(.5);autoExploreTick();
      if(Math.floor(G.day/30)>m)monthTick();
    }
  }`);
  return h;
 };
 const a=load(base),b=load();
 for(let m=0;m<=Number(months);m++){
  if(m)for(const h of [a,b])h.run('ay()');
  const sa=a.run('serialize()'),sb=b.run('serialize()');
  const hash=s=>createHash('sha256').update(s).digest('hex');
  assert.equal(hash(sb),hash(sa),'Ay '+m+' kültür '+culture);
  assert.equal(b.run('RND_STATE'),a.run('RND_STATE'));
  rows.push({culture,month:m,systems:b.run('G.sys.length'),sha256:hash(sb),rng:b.run('RND_STATE'),bytes:Buffer.byteLength(sb)});
 }
}
console.log(JSON.stringify({file,rows},null,2));
