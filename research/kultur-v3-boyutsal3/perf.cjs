'use strict';
/* BOYUTSAL.3 maliyet: node perf.cjs <kontrol #143> <aday> <kayıt.save> [N=300] [ayTur=6]
   A ve A2 aynı #143 kökü (gürültü), B aday; aynı süreç, sıra her turda döner. Portallar sentetik yük fikstürüdür (0 / 1 / 10 / 50 çift).
   filo: findPath + (aday, portal açık) portallı tercih; konvoy: Commerce.route (hat) ve portal:true; ay: 30 günlük gerçek motor adımı. */
const path=require('path'),fs=require('fs'),{runtime}=require('../../tests/helpers/runtime');
const [,,CTL,CAND,SAVE,N0=300,R0=6]=process.argv,N=+N0,R=+R0,save=fs.readFileSync(SAVE,'utf8');
const mk=root=>{const h=runtime({root:path.resolve(root)});h.sb.S0=save;h.sb.__now=()=>Number(process.hrtime.bigint())/1e6;h.run(`
 function fix(n){delete G.portals;if(n){G.portals=[];const S=G.sys.length,seen=new Set();for(let i=0;G.portals.length<n;i++){let a=i<3?0:(i*7)%S,b=(i*13+S/2|0)%S;if(a===b)continue;if(a>b)[a,b]=[b,a];const k=a+':'+b;if(seen.has(k))continue;seen.add(k);G.portals.push({id:G.portals.length+1,a,b,d:0});}}Commerce.memoReset();}
 function yukle(n){if(deserialize(S0)!==true)throw Error('kayıt');G.autoSave=false;G.speed=0;if(!G.cfg.culture&&n)G.cfg.culture=true;fix(n);for(const s of G.sys)if(!s.seen.includes(0))s.seen.push(0);}
 function ay(){const m=Math.floor(G.day/30);do{G.day+=.5;dailyTick(.5);structTick(.5);colonyBuildTick(.5);autoExploreTick();if(Math.floor(G.day/30)>m)monthTick();}while(Math.floor(G.day/30)===m);}
 var LIM=()=>{const x=[];for(const e of G.emps)if(!e.dead&&!e.wild)for(const s of G.sys)if(Commerce.port(e,s.id))x.push([e,s.id]);return x;};
 function filo(n,por){const S=G.sys.length,o=[];for(let i=0;i<n;i++){const a=(i*17)%S,b=(i*31+S/3|0)%S;const q=__now();ROTA(a,b,por);o.push(__now()-q);}return o;}
 function ROTA(a,b,por){return por?findPath(a,b,G.p,undefined,{e:0,usePortals:true,ships:[{c:'kor',h:1}],path:[]}):findPath(a,b,G.p);}
 function konvoy(n,por){const L=LIM(),o=[];for(let i=0;i<n;i++){const [a,s]=L[i%L.length],[b,t]=L[(i*7+3)%L.length];if(a===b)continue;const q=__now();Commerce.route(a,b,s,t,{inFlight:true,...(por?{portal:true}:{})});o.push(__now()-q);}return o;}`);return h;};
const st=a=>{const s=a.slice().sort((x,y)=>x-y);return {n:s.length,med:+s[s.length>>1].toFixed(4),p95:+s[Math.min(s.length-1,Math.floor(s.length*.95))].toFixed(4)};};
const H={A:mk(CTL),A2:mk(CTL),B:mk(CAND)},J=(h,x)=>JSON.parse(h.run('JSON.stringify('+x+')')),out={kayit:path.basename(SAVE)};
const ARMS=[['A',0,0],['A2',0,0],['B',0,0],['A',50,0],['B',50,0],['B',1,1],['B',10,1],['B',50,1]].filter(a=>!process.env.KOL||process.env.KOL.split(',').includes(a[0]+a[1])),K={},ad=a=>a[0]+'/'+a[1]+(a[2]?'+tercih':'');
for(let r=0;r<(+process.env.TUR||4);r++)for(const a of r%2?[...ARMS].reverse():ARMS){const h=H[a[0]];h.run('yukle('+a[1]+')');h.run('filo(40,'+!!a[2]+');konvoy(40,'+!!a[2]+')');for(const k of ['filo','konvoy'])((K[k]||={})[ad(a)]||=[]).push(...J(h,k+'('+N+','+!!a[2]+')'));}
for(const k in K)out[k+'Ms']=Object.fromEntries(Object.entries(K[k]).map(([x,v])=>[x,st(v)]));
if(R){const AY=[['A',0],['A2',0],['B',0],['B',1],['B',10],['B',50],['A',50]],T={};for(let r=0;r<R;r++)for(let i=0;i<AY.length;i++){const a=AY[(i*(r%2?-1:1)+r+AY.length*9)%AY.length],h=H[a[0]];h.run('yukle('+a[1]+')');h.run('ay()');(T[a.join('/')]||=[]).push(J(h,'(()=>{const q=__now();ay();return __now()-q;})()'));}
 out.ayMs=Object.fromEntries(Object.entries(T).map(([x,v])=>[x,{...st(v),l:v.map(Math.round)}]));}
console.log(JSON.stringify(out,null,1));
