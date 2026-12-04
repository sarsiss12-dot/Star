'use strict';
// P59-BORSA-İLAN.0 performans kontrol noktaları: node research/p59-borsa-ilan0/perf-kayit.cjs <kök> <tohum> <boyut> <ai> <çıkış dizini> <ay,ay,...> [borsa ayı]
// Yeni oyun, gerçek gün adımları (perf-abba ile aynı ay tanımı); istenen aylarda Save8 yazar (<boyut>-<tohum>-m<ay>.save, borsalıysa -borsa eki).
// [borsa ayı] verilirse o ayın sonunda Konsey yoksa fikstürle kurulur ve borsaKur açılır (gözlemcinin P59_FORCE_BORSA ile aynı kural;
// KONTROLLÜ kol, AI kararı değil). Sonda ilan defteri özeti basılır.
const fs=require('fs'),path=require('path');const {runtime}=require(path.resolve(__dirname,'../../tests/helpers/runtime'));
const [root,seed,size,ai,out,list,force]=process.argv.slice(2);const months=String(list).split(',').map(Number).sort((a,b)=>a-b);fs.mkdirSync(out,{recursive:true});
const h=runtime({root:path.resolve(root)});
h.run(`resetSetupNaming();Object.assign(CFG,{seed:${+seed},size:'${size}',aiCount:${+ai}});setupGame({...CFG});G.autoSave=false;
 var __month=()=>{G.speed=0;const m=Math.floor(G.day/30);let g=0;while(Math.floor(G.day/30)<=m&&g++<200){G.day+=.5;dailyTick(.5);structTick(.5);colonyBuildTick(.5);if(Math.floor(G.day/30)>m)monthTick();}};
 var __force=()=>{if(marketOpen())return;if(!councilExists())G.council={name:typeof councilName==='function'?councilName():'Konsey',founder:G.emps.find(e=>!e.dead&&!e.wild).id,members:G.emps.filter(e=>!e.dead&&!e.wild&&!e.crisisSide).map(e=>e.id),laws:{},targeted:{},treasury:0,president:G.emps.find(e=>!e.dead&&!e.wild).id,termStart:G.day,terms:{},voteIn:12,vote:null,dead:false};
  G.council.laws.borsaKur=true;marketInit();};`);
const t0=Date.now();
for(let m=1;m<=months.at(-1);m++){h.run('__month()');if(force&&m===+force)h.run('__force()');
 if(months.includes(m)){const f=path.join(out,`${size}-${seed}-m${m}${force?'-borsa':''}.save`);fs.writeFileSync(f,h.run('serialize()'));
  const b=JSON.parse(h.run(`JSON.stringify((()=>{const b=G.market&&G.market.board;return {open:typeof marketOpen==='function'&&marketOpen(),list:b?b.list.length:0,live:b?b.list.filter(L=>L.st==='open').length:0,
   contracts:(G.commerce?.contracts||[]).filter(c=>c.borsa).length,day:G.day};})())`));
  console.log(path.basename(f),JSON.stringify(b),Math.round((Date.now()-t0)/1000)+' sn');}}
