'use strict';
// node ay-cpu-tekrar.cjs <K0> <aday> <Save8.gz> <çıktı.json>
// Aynı VM'leri ısıtıp aynı kayıttan tekrar başlatır. SOGUK=1 her örnek için yeni VM açar.
// İşlem/ana iş parçacığı CPU'su ve aiTurn ayrıdır.
const fs=require('node:fs');
const zlib=require('node:zlib');
const {createHash}=require('node:crypto');
const {runtime}=require('../../tests/helpers/runtime');
const [k0,aday,file,out]=process.argv.slice(2);
const input=zlib.gunzipSync(fs.readFileSync(file)).toString('utf8');
const N=Number(process.env.N??10);
const cold=process.env.SOGUK==='1';
const cpu=()=>{const t=process.threadCpuUsage();return t.user+t.system;};
const sha=x=>createHash('sha256').update(x).digest('hex');

function trial(root){
  const h=runtime({root});
  h.sb.raw=input;
  h.sb.cpu=cpu;
  h.run(`var aiCalls=0,aiCpu=0;
    const originalAiTurn=aiTurn;
    aiTurn=function(e){const start=cpu();try{return originalAiTurn(e);}finally{aiCalls++;aiCpu+=cpu()-start;}};
    function measureMonth(){
      const month=Math.floor(G.day/30);
      while(Math.floor(G.day/30)===month){
        G.day+=.5;dailyTick(.5);structTick(.5);colonyBuildTick(.5);autoExploreTick();
      }
      monthTick();
    }`);
  return ()=>{
    if(h.run('deserialize(raw)')!==true)throw Error('Yükleme reddedildi');
    h.run('G.autoSave=false;aiCalls=0;aiCpu=0;');
    const wall=performance.now(),start=process.cpuUsage(),thread=cpu();
    h.run('measureMonth()');
    const threadMs=(cpu()-thread)/1000;
    const {user,system}=process.cpuUsage(start);
    const wallMs=performance.now()-wall;
    return {wallMs,threadMs,processMs:(user+system)/1000,aiCalls:h.run('aiCalls'),aiMs:h.run('aiCpu')/1000,
      sha:sha(h.run('serialize()')),rng:h.run('RND_STATE')};
  };
}

function arm(root){
  return cold?()=>trial(root)():trial(root);
}

const q=(rows,k,p)=>rows.map(x=>x[k]).sort((a,b)=>a-b)[Math.round(p*(rows.length-1))];
function compare(A,B){
  A();B();
  const left=[],right=[];
  for(let i=0;i<N;i++){
    if(i%2===0){left.push(A());right.push(B());}
    else{right.push(B());left.push(A());}
  }
  const measures=Object.fromEntries(['wallMs','threadMs','processMs','aiMs'].map(k=>[k,[.5,.95].map(p=>{
    const a=q(left,k,p),b=q(right,k,p);
    return {p,a,b,deltaPercent:(b/a-1)*100};
  })]));
  return {same:left.every((x,i)=>x.sha===right[i].sha&&x.rng===right[i].rng&&x.aiCalls===right[i].aiCalls),
    measures,left,right};
}
const result={inputSha:sha(input),N,cold,aa:compare(arm(k0),arm(k0)),ab:compare(arm(k0),arm(aday))};
fs.writeFileSync(out,JSON.stringify(result,null,2)+'\n');
