'use strict';
// node kapsam.cjs <K0 ölçüm dizini> <aday ölçüm dizini> # same directory is supported with k0/aday filenames
const fs=require('node:fs');
const path=require('node:path');
const zlib=require('node:zlib');
const {createHash}=require('node:crypto');
const [base,candidate=base]=process.argv.slice(2);
const read=(root,name)=>fs.readFileSync(path.join(root,name));
const json=(root,name)=>JSON.parse(read(root,name));
const raw=(root,name)=>zlib.gunzipSync(read(root,name));
const digest=x=>createHash('sha256').update(x).digest('hex');
function changes(a,b){
  const result={count:0,groups:{},examples:[]};
  function walk(x,y,key){
    if(x===y)return;
    if(x&&y&&typeof x==='object'&&typeof y==='object'&&Array.isArray(x)===Array.isArray(y)){
      for(const k of new Set([...Object.keys(x),...Object.keys(y)]))walk(x[k],y[k],key+'.'+k);
      return;
    }
    result.count++;
    const group=key.replace(/\.\d+(?=\.|$)/g,'.#');
    result.groups[group]=(result.groups[group]||0)+1;
    if(result.examples.length<20)result.examples.push({key,k0:x??null,aday:y??null});
  }
  walk(a,b,'$');return result;
}
const k0=json(base,'k0-iz.json'),bare=json(base,'k0-yalin.json'),aday=json(candidate,'aday-iz.json');
const before=[raw(base,'k0-6689.5.save.gz'),raw(candidate,'aday-6689.5.save.gz')];
const save=[raw(base,'k0-7215.5.save.gz'),raw(candidate,'aday-7215.5.save.gz')];
console.log(JSON.stringify({
  observer:{timeline:JSON.stringify(k0.timeline)===JSON.stringify(bare.timeline),
    measurements:JSON.stringify(k0.checkpoints)===JSON.stringify(bare.checkpoints)},
  preBirthSha256:before.map(digest),
  saveSha256:save.map(digest),
  beforeBirth:changes(...before.map(x=>JSON.parse(x))),
  atSave:changes(...save.map(x=>JSON.parse(x))),
  monthlyDifferences:aday.timeline.flatMap((x,i)=>JSON.stringify(x)===JSON.stringify(k0.timeline[i])?[]:[{k0:k0.timeline[i],aday:x}])
},null,2));
