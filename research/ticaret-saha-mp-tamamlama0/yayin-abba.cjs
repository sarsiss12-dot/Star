'use strict';
// TİCARET-SAHA-MP-TAMAMLAMA.0 Kapı E/F — MP host yayın (MP.publish) maliyeti, K0 ↔ aday (ya da A/A), aynı Node süreci, ABBA.
// node yayin-abba.cjs <kökA> <kökB> <kayıt...>   (N=blok sayısı/kol [8], GUN=blok başına gün [5], BORSA=0|1 [1], OUT=çıkış.json)
// Her kolda: gerçek mp-core + mirror.js, host + iki uzak insan (B, C koltukları) aynı Save8'den (lobby.generate = deserialize).
// BORSA=1 → Konsey borsaKur yasası her iki kolda aynı biçimde açılır (mktView'in yeni cap yolu çalışsın diye).
// Örnek = bir oyun günü ilerlet (iki yarım gün dailyTick + struct + colonyBuild, ay sınırında monthTick) → MP.publish() süresi (gerçek saat).
// Ayrıca yayın sırasında findPath / Commerce.route / routeVolume / Commerce.boardOnceCap çağrı sayısı, routeVolume ve boardOnceCap süresi (yayın başına ms).
// Her blok sonunda iki kolun Save8 SHA-256'sı + RNG karşılaştırılır (yayın salt okunur: kollar birebir kalmalı).
const fs=require('fs'),path=require('path'),crypto=require('crypto');const {runtime}=require(path.resolve(__dirname,'../../tests/helpers/runtime'));
const [ra,rb,...saves]=process.argv.slice(2);const N=+(process.env.N||8),GUN=+(process.env.GUN||5),BORSA=process.env.BORSA!=='0';
const now=()=>Number(process.hrtime.bigint())/1e6;const sha=s=>crypto.createHash('sha256').update(s).digest('hex');
function arm(root,S,meta){root=path.resolve(root);const h=runtime({root});let n=0;h.sb.out=[];h.sb.__realNow=now;h.sb.S=S;
  h.sb.rand=k=>crypto.createHash('sha256').update(String(n++)).digest('hex').slice(0,k*2);
  h.run(fs.readFileSync(path.join(root,'research/mp0/mp-core.js'),'utf8'));h.run(fs.readFileSync(path.join(root,'research/mp6/mirror.js'),'utf8'));
  h.run(`var __C={findPath:0,route:0,routeVolume:0,rvMs:0,cap:0,capMs:0},__on=false;
    var MP=StarsMP.createHost({roomId:'yayin',random:rand,send:(c,t)=>{if(out.length<4)out.push(1);},kick(){},lobby:{generate(){if(!deserialize(S))throw Error('yükleme');G.autoSave=false;G.speed=0;return {ok:true};}}});
    MP.installGuards();MP.setCapacity(4);MP.configure({size:'${meta.size}',aiCount:${meta.ai},seed:${meta.seed}});`);
  const live=JSON.parse((()=>{const t=runtime({root});t.sb.S=S;t.run('deserialize(S)');return t.run('JSON.stringify(G.emps.filter(e=>e.id>0&&!e.dead&&!e.wild).map(e=>e.id))');})());
  const seats=live.slice(0,2);
  h.run(`for(const [c,e]of ${JSON.stringify(seats.map((e,i)=>[['B','C'][i],e]))}){MP.onMessage(c,JSON.stringify({v:1,type:'hello',name:c}));MP.onMessage(c,JSON.stringify({v:1,type:'claim',empire:e}));MP.onMessage(c,JSON.stringify({v:1,type:'ready',value:true}));}
    {const r=MP.start();if(!r.ok)throw Error('start '+JSON.stringify(r));}
    if(${BORSA}){if(G.council&&!G.council.dead){G.council.laws=G.council.laws||{};G.council.laws.borsaKur=true;}
      else G.council={name:'Ölçüm Konseyi',founder:0,members:G.emps.filter(e=>!e.dead&&!e.wild).map(e=>e.id),laws:{borsaKur:true},targeted:{},treasury:0,president:0,termStart:G.day,terms:{0:1},voteIn:12,vote:null,dead:false};
      if(typeof marketInit==='function')marketInit();}
    {const f=findPath;findPath=function(){if(__on)__C.findPath++;return f.apply(this,arguments);};}
    {const f=routeVolume;routeVolume=function(){if(!__on)return f.apply(this,arguments);__C.routeVolume++;const t=__realNow();try{return f.apply(this,arguments);}finally{__C.rvMs+=__realNow()-t;}};}
    {const f=Commerce.route;Commerce.route=function(){if(__on)__C.route++;return f.apply(this,arguments);};}
    if(Commerce.boardOnceCap){const f=Commerce.boardOnceCap;Commerce.boardOnceCap=function(){if(!__on)return f.apply(this,arguments);__C.cap++;const t=__realNow();try{return f.apply(this,arguments);}finally{__C.capMs+=__realNow()-t;}};}
    MP.publish();
    var __day=()=>{for(let k=0;k<2;k++){const pm=Math.floor(G.day/30);G.day+=.5;dailyTick(.5);structTick(.5);colonyBuildTick(.5);if(Math.floor(G.day/30)>pm)monthTick();}};
    var __pub=()=>{__on=true;const t=__realNow();try{MP.publish();}finally{__on=false;}return __realNow()-t;};`);
  const before=stamp(h);
  h.run('MP.publish()');
  return {h,seats,readOnly:before===stamp(h),open:JSON.parse(h.run('JSON.stringify(typeof marketOpen==="function"&&marketOpen())'))};}
const stamp=h=>sha(h.run('serialize()'))+':'+h.run('RND_STATE');
const q=(xs,p)=>{xs=[...xs].sort((a,b)=>a-b);const i=(xs.length-1)*p,lo=Math.floor(i),hi=Math.min(lo+1,xs.length-1);return xs[lo]+(xs[hi]-xs[lo])*(i-lo);};
const stat=xs=>({n:xs.length,mean:+(xs.reduce((a,b)=>a+b,0)/xs.length).toFixed(3),p50:+q(xs,.5).toFixed(3),p95:+q(xs,.95).toFixed(3),max:+Math.max(...xs).toFixed(3)});
const out={roots:[path.resolve(ra),path.resolve(rb)],N,GUN,BORSA,saves:{}};
for(const file of saves){const S=fs.readFileSync(file,'utf8');const b=path.basename(file);
  const saved=JSON.parse(S);
  const meta=/s500/.test(b)?{size:'s500',ai:16,seed:saved.seed}:{size:'ulu',ai:9,seed:saved.seed};
  const A=[arm(ra,S,meta),arm(rb,S,meta)];const ms=[[],[]],cpuMs=[[],[]],blocks=[];
  for(const x of A)for(let w=0;w<2;w++){x.h.run('__day()');x.h.run('__pub()');}   /* ısınma: iki kol aynı gün */
  for(let i=0;i<N;i++){for(const a of (i%2?[1,0]:[0,1])){const h=A[a].h;for(let d=0;d<GUN;d++){
    h.run('__day()');
    const before=process.cpuUsage();
    ms[a].push(+h.run('__pub()'));
    const {user,system}=process.cpuUsage(before);
    cpuMs[a].push((user+system)/1000);
  }}
    blocks.push(A.map(x=>stamp(x.h)));}
  const C=A.map(x=>JSON.parse(x.h.run('JSON.stringify(__C)')));const P=ms[0].length;
  const per=c=>({findPath:+(c.findPath/P).toFixed(3),route:+(c.route/P).toFixed(3),routeVolume:+(c.routeVolume/P).toFixed(2),rvMs:+(c.rvMs/P).toFixed(4),cap:+(c.cap/P).toFixed(2),capMs:+(c.capMs/P).toFixed(4)});
  const row={meta,seats:A[0].seats,borsaOpen:A.map(x=>x.open),A:stat(ms[0]),B:stat(ms[1]),
    cpu:{A:stat(cpuMs[0]),B:stat(cpuMs[1])},samples:{wall:ms,cpu:cpuMs},inputSha256:sha(S),
    perPublishA:per(C[0]),perPublishB:per(C[1]),publishReadOnly:A.map(x=>x.readOnly),
    save8RngEqualBlocks:blocks.filter(([a,b])=>a===b).length+'/'+blocks.length,blocks};
  row.d={p50:+((row.B.p50/row.A.p50-1)*100).toFixed(2),p95:+((row.B.p95/row.A.p95-1)*100).toFixed(2),mean:+((row.B.mean/row.A.mean-1)*100).toFixed(2)};
  out.saves[b]=row;console.log(b,JSON.stringify(row));}
if(process.env.OUT)fs.writeFileSync(process.env.OUT,JSON.stringify(out,null,1)+'\n');
