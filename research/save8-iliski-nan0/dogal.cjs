'use strict';
// node dogal.cjs <kök> <boyut> <ai> <tohum> <ay,ay,...> <kanıt.json>
// IZ=1, 100/9 tohum 11'de devlet 12'nin doğumu ve ilk sonlu olmayan ilişki yazımlarını izler.
const fs=require('node:fs');
const zlib=require('node:zlib');
const {createHash}=require('node:crypto');
const {runtime}=require('../../tests/helpers/runtime');
const [root,size,count,seed,monthText,out]=process.argv.slice(2);
const trace=process.env.IZ==='1';
const sha=s=>createHash('sha256').update(s).digest('hex');
const stable=value=>JSON.stringify(value,(_,v)=>v&&typeof v==='object'&&!Array.isArray(v)?
  Object.fromEntries(Object.keys(v).sort().map(k=>[k,v[k]])):v);
function arm(input){
  const h=runtime({root});
  h.run(`
    const timeline=[],birth=[],writes=[];
    const tag=x=>typeof x==='number'&&!Number.isFinite(x)?String(x):x===undefined?'undefined':x;
    function follow(day,collect=false){
      while(G.day<day){
        const month=Math.floor(G.day/30);
        G.day+=.5;dailyTick(.5);structTick(.5);colonyBuildTick(.5);autoExploreTick();
        if(Math.floor(G.day/30)>month){
          monthTick();
          if(collect)timeline.push([G.day,RND_STATE,G.emps.length,G.p.res.ene,G.p.res.etk,G.fleets.length,G.warLedger.fronts.length]);
        }
      }
    }
    function installTrace(){
      const make=makeEmpire;
      makeEmpire=function(...args){
        const e=make(...args);
        if(e.id===12){
          birth.push({day:G.day,id:e.id,name:e.name,array:Array.isArray(e.rel),keys:Object.keys(e.rel),stack:new Error().stack});
          e.rel=new Proxy(e.rel,{set(obj,key,value){
            if((key==='10'||key==='11')&&(writes.length<12)&&(writes.filter(x=>x.key===key).length<6)){
              const o=G.emps[key];
              writes.push({day:G.day,key,before:tag(obj[key]),after:tag(value),hadKey:Object.hasOwn(obj,key),
                source:{name:e.name,ai:e.ai,contact:!!e.contact[key],war:!!e.war[key],keys:Object.keys(obj)},
                target:{id:o.id,name:o.name,wild:!!o.wild,crisisSide:!!o.crisisSide,dead:!!o.dead,contact:!!o.contact[e.id],war:!!o.war[e.id]},
                stack:new Error().stack});
            }
            return Reflect.set(obj,key,value);
          }});
        }
        return e;
      };
    }
    function facts(){
      const e=G.emps[12];
      return {day:G.day,rng:RND_STATE,rel:e?[tag(e.rel[10]),tag(e.rel[11])]:null,
        reach:G.sys.map(x=>x._reach),vis:[...G.vis].sort((a,b)=>a-b),
        vision:[...(G._sensorVision||[])].sort(([a],[b])=>a-b).map(([id,v])=>[id,[...v].sort((a,b)=>a-b)])};
    }
  `);
  if(input===undefined){
    if(trace)h.run('installTrace()');
    h.run(`resetSetupNaming();setupGame({...CFG,seed:${Number(seed)},size:${JSON.stringify(size)},aiCount:${Number(count)}})`);
  }else{
    h.sb.S=input;
    if(!h.run('deserialize(S)'))throw Error('kayıt yüklenemedi');
    delete h.sb.S;
  }
  h.run('G.autoSave=false');
  return h;
}
function snapshot(h){
  const raw=h.run('serialize()'),data=JSON.parse(raw);
  const f=JSON.parse(h.run('JSON.stringify(facts())'));
  const keys=['res','war','pact','ally','passage','portTransit','embargo','contact','overlord'];
  return {f,hash:sha(raw),data,
    summary:Object.fromEntries(keys.map(k=>[k,sha(stable(data.emps.map(e=>e[k])))])),
    fleets:sha(stable(data.fl)),fronts:sha(stable(data.warLedger?.fronts))};
}
function diff(a,b){
  let n=0;const groups={},examples=[];
  function walk(x,y,p){
    if(x===y)return;
    if(x&&y&&typeof x==='object'&&typeof y==='object'&&Array.isArray(x)===Array.isArray(y)){
      for(const k of new Set([...Object.keys(x),...Object.keys(y)]))walk(x[k],y[k],p+'.'+k);
      return;
    }
    n++;const k=p.replace(/\.\d+(?=\.|$)/g,'.#');groups[k]=(groups[k]||0)+1;
    if(examples.length<14)examples.push([p,x===undefined?'(yok)':x,y===undefined?'(yok)':y]);
  }
  walk(a,b,'$');return {n,groups,examples};
}
function row(a,b,c){
  const classify=(x,y)=>({save:x.hash===y.hash,rng:x.f.rng===y.f.rng,
    reach:x.f.reach.reduce((m,v,i)=>m+Number(v!==y.f.reach[i]),0),
    vis:stable(x.f.vis)===stable(y.f.vis),sensor:stable(x.f.vision)===stable(y.f.vision),
    data:x.hash===y.hash?undefined:diff(x.data,y.data),
    material:Object.keys(x.summary).filter(k=>x.summary[k]!==y.summary[k]),
    fleets:x.fleets===y.fleets,fronts:x.fronts===y.fronts});
  return {day:a.f.day,sha:[a.hash,b.hash,c.hash],rng:[a.f.rng,b.f.rng,c.f.rng],
    rel:[a.f.rel,b.f.rel,c.f.rel],NR:classify(a,b),NR2:classify(a,c),RR2:classify(b,c)};
}
const N=arm();
const results={size,count:Number(count),seed:Number(seed),trace,checkpoints:[]};
for(const month of monthText.split(',').map(Number)){
  const day=month*30+15.5;
  if(process.env.KESIT && month===240){
    N.run('follow(6689.5,true)');
    fs.writeFileSync(process.env.KESIT+'-6689.5.save.gz',zlib.gzipSync(N.run('serialize()')));
  }
  N.run(`follow(${day},true)`);
  const raw=N.run('serialize()'),R=arm(raw),R2=arm(R.run('serialize()'));
  if(process.env.KESIT&&month===240)fs.writeFileSync(process.env.KESIT+'-7215.5.save.gz',zlib.gzipSync(raw));
  const samples=[];
  for(const t of [day,day+.5,month*30+30,month*30+60,day+60]){
    for(const h of [N,R,R2])h.run(`follow(${t},${h===N})`);
    samples.push(row(...[N,R,R2].map(snapshot)));
  }
  results.checkpoints.push({month,samples});
  Object.assign(results,JSON.parse(N.run('JSON.stringify({timeline,birth,writes})')));
  fs.writeFileSync(out,JSON.stringify(results,null,2)+'\n');
  console.log(JSON.stringify({month,load:samples[0].NR,first:samples.find(s=>!s.NR.save)?.day??null,end:samples.at(-1).NR.save}));
}
