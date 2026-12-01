'use strict';
/* STRATEJİK-TALEP.1 — perf / eşdeğerlik girdisi Save8 üretici.
   node research/stratejik-talep1/kayit-uret.cjs <kök> <tohum> <boyut> <ai> <ay,ay,...> <çıkış dizini> [kapali]
   "kapali": cfg.strategic=false (eski p53/p57 dünyası gibi stratejik kaynaksız). Çıkış: <boyut>-<tohum>-m<ay>[-kapali].save */
const fs=require('fs'),path=require('path'),crypto=require('crypto'),{runtime}=require('../../tests/helpers/runtime');
const [root,seed,size,ai,months,out,off]=process.argv.slice(2);const want=months.split(',').map(Number);fs.mkdirSync(out,{recursive:true});
const h=runtime({root:path.resolve(root)});
h.run(`resetSetupNaming();Object.assign(CFG,{seed:${+seed},size:'${size}',aiCount:${+ai}});setupGame({...CFG${off==='kapali'?',strategic:false':''}});G.autoSave=false;
var __step=()=>{const m0=Math.floor(G.day/30);let g=0;while(Math.floor(G.day/30)<m0+1&&g++<20000){const pm=Math.floor(G.day/30);G.day+=.5;dailyTick(.5);structTick(.5);colonyBuildTick(.5);if(Math.floor(G.day/30)>pm)monthTick();}};`);
for(let m=1;m<=Math.max(...want)&&!h.run('G.over');m++){h.run('__step()');if(want.includes(m)){const s=h.run('serialize()'),f=path.join(out,`${size}-${seed}-m${m}${off==='kapali'?'-kapali':''}.save`);
 fs.writeFileSync(f,s);console.log(f,crypto.createHash('sha256').update(s).digest('hex'),h.run('JSON.stringify({strategic:!!G.cfg.strategic,nul:G.emps.reduce((n,e)=>n+(e.res.nul||0),0),aet:G.emps.reduce((n,e)=>n+(e.res.aet||0),0)})'));}}
if(h.run('G.over'))console.log('OYUN BİTTİ',h.run('G.over.txt'));
