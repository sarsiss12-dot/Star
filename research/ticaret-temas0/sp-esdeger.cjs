'use strict';

const assert=require('node:assert/strict');
const {fork}=require('node:child_process');
const path=require('node:path');

const [before,after,...files]=process.argv.slice(2);
const runner=path.join(__dirname,'performans.cjs');

async function read(worker,file){
  return new Promise((resolve,reject)=>{
    const failed=error=>{worker.off('message',received);reject(error);};
    const received=row=>{
      worker.off('error',failed);
      if(row.error)reject(Error(row.error));
      else resolve({save:row.save,rng:row.rng});
    };
    worker.once('message',received);
    worker.once('error',failed);
    worker.send({file});
  });
}

(async()=>{
  const arms=[before,after].map(root=>fork(runner,['worker',root],{stdio:['ignore','ignore','inherit','ipc']}));
  try{
    const result=[];
    for(const file of files){
      const a=await read(arms[0],file),b=await read(arms[1],file);
      assert.deepEqual(a,b,file);
      result.push({input:path.basename(file),before:a,after:b});
    }
    console.log(JSON.stringify(result,null,2));
  }finally{for(const arm of arms)arm.kill();}
})().catch(error=>{console.error(error.stack);process.exitCode=1;});
