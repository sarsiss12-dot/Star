'use strict';

const assert=require('node:assert/strict');
const {fork}=require('node:child_process');
const fs=require('node:fs');
const path=require('node:path');
const {createHash}=require('node:crypto');
const [k0,k1,k2,out,...inputs]=process.argv.slice(2);
const workerFile=path.resolve(__dirname,'../ticaret-temas0/performans.cjs');
const keys=['k0','k1','k2','aa'];
const roots=[k0,k1,k2,k0];
const workers=roots.map(root=>fork(workerFile,['worker',root],{stdio:['ignore','ignore','inherit','ipc']}));
const quantile=(values,q)=>{
  const sorted=values.slice().sort((a,b)=>a-b);
  const at=(sorted.length-1)*q, lower=Math.floor(at);
  return sorted[lower]+(sorted[Math.ceil(at)]-sorted[lower])*(at-lower);
};
function stats(rows){
  return Object.fromEntries(['cpuMs','wall'].map(key=>{
    const v=rows.map(r=>r[key]);
    return [key,{mean:v.reduce((s,n)=>s+n,0)/v.length,p50:quantile(v,.5),p95:quantile(v,.95)}];
  }));
}
function run(worker,file){
  return new Promise((resolve,reject)=>{
    function close(code){worker.off('message',receive);reject(Error('Ölçüm işçisi çıktı: '+code));}
    function receive(row){worker.off('exit',close);row.error?reject(Error(row.error)):resolve(row);}
    worker.once('exit',close);
    worker.once('message',receive);
    worker.send({file,profile:false});
  });
}
async function measure(){
  const data={};
  for(const spec of inputs){
    const divider=spec.indexOf('='), n=Number(spec.slice(0,divider)), file=spec.slice(divider+1);
    assert(n>=4&&n%2===0&&fs.existsSync(file),spec);
    for(let i=0;i<4;i++)for(const worker of workers)await run(worker,file);
    const samples=Object.fromEntries(keys.map(key=>[key,[]]));
    // Bir çiftte sıra A B C A' ve tersidir. A/B, A/C ve A/A' blokları dengelidir.
    for(let i=0;i<n;i++){
      const order=i%2?[3,2,1,0]:[0,1,2,3];
      for(const j of order) samples[keys[j]].push(await run(workers[j],file));
    }
    for(const rows of Object.values(samples)){
      assert(rows.every(r=>r.save===rows[0].save&&r.rng===rows[0].rng),'kol içi Save8/RNG');
    }
    assert.equal(samples.k0[0].save,samples.aa[0].save,'A/A Save8');
    assert.equal(samples.k0[0].rng,samples.aa[0].rng,'A/A RNG');
    const metrics=Object.fromEntries(keys.map(key=>[key,stats(samples[key])]));
    const changes=Object.fromEntries(keys.slice(1).map(key=>[key,100*(metrics[key].cpuMs.p95/metrics.k0.cpuMs.p95-1)]));
    const name=path.basename(file);
    data[name]={n,input:createHash('sha256').update(fs.readFileSync(file)).digest('hex'),metrics,changes,samples};
    fs.writeFileSync(out,JSON.stringify(data,null,2)+'\n');
    console.log(name,JSON.stringify(changes));
  }
}
measure().catch(err=>{console.error(err);process.exitCode=1;}).finally(()=>workers.forEach(worker=>worker.kill()));
