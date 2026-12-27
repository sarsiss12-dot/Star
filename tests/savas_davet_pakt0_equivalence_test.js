'use strict';
/* SAVAŞ-DAVET-PAKT.0 — tek oyunculu eşdeğerlik (kontrol = #142, STARS_CONTROL_ROOT = git archive b9b272d8; yoksa NOT RUN).
   Aynı tohum, 36 ay, her ay Save8 SHA-256 + RNG; kültür kapalı (3 tohum) ve açık (1). Yeni davranış yalnız pakt ihlali şartlı AI davetidir:
   adayda warJoinTerm'in ilk kez ihlal şartı yazdığı gün izlenir; ondan önceki her ay birebir olmak zorunda. */
const assert=require('assert/strict'),crypto=require('crypto'),path=require('path'),fs=require('fs'),{runtime}=require('./helpers/runtime');
const CTL=process.env.STARS_CONTROL_ROOT,ROOT=path.resolve(__dirname,'..'),sha=s=>crypto.createHash('sha256').update(s).digest('hex');let pass=0,fail=0;
const STEP=`var __step=()=>{const m0=Math.floor(G.day/30);let g=0;while(Math.floor(G.day/30)<m0+1&&g++<20000){const pm=Math.floor(G.day/30);G.day+=.5;dailyTick(.5);structTick(.5);colonyBuildTick(.5);if(Math.floor(G.day/30)>pm)monthTick();}};`;
const TRIG=`var TRIG=null;{const f=warJoinTerm;warJoinTerm=function(){const r=f.apply(this,arguments);if(r.breakNap&&TRIG===null)TRIG=G.day;return r;};}`;
function run(root,seed,cult,cand){const h=runtime({root});h.run(`resetSetupNaming();Object.assign(CFG,{seed:${seed},size:'orta',aiCount:6${cult?',culture:true':''}});setupGame({...CFG});G.autoSave=false;`+STEP+(cand?TRIG:'var TRIG=null;'));const out=[];
  for(let m=0;m<36;m++){h.run('__step()');out.push(sha(h.run('serialize()'))+':'+h.run('RND_STATE'));}return {out,trig:JSON.parse(h.run('JSON.stringify(TRIG)'))};}
if(!CTL||!fs.existsSync(path.join(CTL,'ai.js'))){console.log('NOT RUN: STARS_CONTROL_ROOT (#142 sabit kopya kökü) verilmedi');console.log('GEÇEN: 0 KALAN: 0');}
else{for(const [seed,cult] of [[11,0],[22,0],[404,0],[22,1]])try{const a=run(CTL,seed,cult,false).out,{out:b,trig}=run(ROOT,seed,cult,true),d=b.findIndex((x,k)=>x!==a[k]);
   if(d>=0)assert.ok(trig!==null&&d>=Math.floor(trig/30)-1,'seed '+seed+' ayrışma '+(d+1)+'. ay, tetik '+trig);
   pass++;console.log('PASS seed '+seed+(cult?' kültür açık':'')+' · '+(d<0?'36 ay birebir':'ilk ayrışma '+(d+1)+'. ay')+' · ilk ihlal şartı '+(trig===null?'yok':'gün '+Math.floor(trig)));}
  catch(e){fail++;console.log('FAIL seed '+seed+' '+String(e&&e.message||e).slice(0,400));}
  console.log(`GEÇEN: ${pass} KALAN: ${fail}`);}
if(fail)process.exitCode=1;
