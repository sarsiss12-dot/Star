'use strict';
const fs=require('node:fs'),zlib=require('node:zlib'),{createHash}=require('node:crypto');
const {runtime}=require('../../tests/helpers/runtime');

const [control,candidate,file,output]=process.argv.slice(2);
const raw=zlib.gunzipSync(fs.readFileSync(file)).toString('utf8');
const cpuUs=()=>{const {user,system}=process.threadCpuUsage();return user+system;};
const hash=s=>createHash('sha256').update(s).digest('hex');
const observe=root=>{
  const h=runtime({root});
  h.sb.raw=raw;
  h.sb.cpuUs=cpuUs;
  const result=h.run(`JSON.stringify((()=>{
    if(!deserialize(raw))throw Error('Save8 yüklenmedi');
    G.autoSave=false;
    const table={};
    for(const name of ['warSupportRouteState','warSupportReach','warSupportGate','fedExternalWarRows',
      'fedAutoAttackSupport','aiWarAidPassage','aiWarHelpAsk','directiveTick']){
      const original=globalThis[name];
      if(typeof original!=='function')continue;
      const row=table[name]={calls:0,microseconds:0};
      globalThis[name]=function(...args){
        const start=cpuUs();
        try{return original.apply(this,args);}
        finally{row.calls++;row.microseconds+=cpuUs()-start;}
      };
    }
    const prev=Math.floor(G.day/30);
    const start=cpuUs();
    while(Math.floor(G.day/30)===prev){
      G.day+=.5;dailyTick(.5);structTick(.5);colonyBuildTick(.5);autoExploreTick();
    }
    monthTick();
    return {monthlyUs:cpuUs()-start,table,rng:RND_STATE,save:serialize()};
  })())`);
  const row=JSON.parse(result);
  const {save,...rest}=row;
  return {...rest,sha:hash(save)};
};
const a=observe(control),b=observe(candidate);
fs.writeFileSync(output,JSON.stringify({input:hash(raw),a,b,paired:a.sha===b.sha&&a.rng===b.rng},null,2)+'\n');
