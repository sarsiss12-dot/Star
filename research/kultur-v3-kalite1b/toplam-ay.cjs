'use strict';
/* KÜLTÜR-V3-KALİTE.1B toplam ay süresi: node toplam-ay.cjs <kontrol> <aday> <kayıt.save> <ay> — aynı kayıttan iki kol, ay ay sıra değiştirerek (ABBA); gerçek saat.
   Açık kültürde dünyalar ayrışır; fark yalnız kabaca karşılaştırılır. */
const fs=require('fs'),path=require('path'),{runtime}=require('../../tests/helpers/runtime');
const [,,A,B,SRC,M]=process.argv,now=()=>Number(process.hrtime.bigint())/1e6;
const mk=r=>{const h=runtime({root:path.resolve(r),processGlobal:false});h.sb.S0=fs.readFileSync(SRC,'utf8');if(h.run('deserialize(S0)')!==true)throw Error('kayıt');
 h.run(`G.autoSave=false;G.speed=0;function ay(){const m=Math.floor(G.day/30);do{G.day+=.5;dailyTick(.5);structTick(.5);colonyBuildTick(.5);autoExploreTick();if(Math.floor(G.day/30)>m)monthTick();}while(Math.floor(G.day/30)===m);}`);return h;};
const w=[mk(A),mk(B)],t=[[],[]];
for(let i=0;i<+M;i++)for(const k of i%2?[1,0]:[0,1]){const s=now();w[k].run('ay()');t[k].push(Math.round(now()-s));}
const med=a=>[...a].sort((x,y)=>x-y)[a.length>>1],top=a=>a.reduce((x,y)=>x+y,0);
console.log(JSON.stringify({kayit:path.basename(SRC),kontrol:{med:med(t[0]),toplam:top(t[0]),ay:t[0]},aday:{med:med(t[1]),toplam:top(t[1]),ay:t[1]},fark:((top(t[1])/top(t[0])-1)*100).toFixed(1)+'%'}));
