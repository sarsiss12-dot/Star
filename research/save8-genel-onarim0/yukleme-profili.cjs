'use strict';
// E8: ölçülen yüklemenin hangi bölümünde işlem süresi geçtiğini gösterir.
// node yukleme-profili.cjs <K0 kökü> <aday kökü> <kayıt.gz> [başka kayıt.gz...]
const fs=require('node:fs');
const zlib=require('node:zlib');
const path=require('node:path');
const {runtime}=require('../../tests/helpers/runtime');
const [k0,aday,...files]=process.argv.slice(2);
const names=['applySaveData','loadKeepCapture','loadKeepModsMatch','loadKeepRestore',
  'rebuildDerivedStateAfterLoad','economyTick','finishSaveLoad','loadKeepValid'];
function profile(root,raw){
  const vm=runtime({root:path.resolve(root)});
  const columns={};
  vm.sb.input=raw;
  vm.sb.wrap=(name,fn)=>function(...args){
    const before=process.cpuUsage();
    try{return fn.apply(this,args);}finally{
      const {user,system}=process.cpuUsage(before);
      const stats=(columns[name]??={calls:0,ms:0});
      stats.calls++;
      stats.ms+=(user+system)/1000;
    }
  };
  for(const name of names)vm.run(`if(typeof ${name}==='function')${name}=wrap('${name}',${name})`);
  if(!vm.run('deserialize(input)'))throw Error('Yükleme reddedildi');
  return columns;
}
for(const file of files){
  const bytes=fs.readFileSync(file);
  const raw=(file.endsWith('.gz')?zlib.gunzipSync(bytes):bytes).toString('utf8');
  const results={K0:[],aday:[]};
  for(const [tag,root] of [['K0',k0],['aday',aday],['aday',aday],['K0',k0]])results[tag].push(profile(root,raw));
  console.log(JSON.stringify({file,results}));
}
