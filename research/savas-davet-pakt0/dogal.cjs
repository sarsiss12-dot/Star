'use strict';
/* SAVAŞ-DAVET-PAKT.0 — müdahalesiz AI oyunu: pakt ihlali şartlı davet doğal olarak kaç kez gönderilir ve ne yanıt alır (salt gözlem).
   node dogal.cjs <tohum> <ay> [boyut=orta] [AI=9] */
const path=require('path'),{runtime}=require('../../tests/helpers/runtime'),[,,seed,months,size='orta',ai=9]=process.argv;
const h=runtime({root:path.resolve(__dirname,'../..')});h.run(`resetSetupNaming();Object.assign(CFG,{seed:${+seed},size:'${size}',aiCount:${+ai}});setupGame({...CFG});G.autoSave=false;G.p.ai=true;
 var LOG=[],ASK={normal:0,risk:0};{const f=aiCoalitionSend;aiCoalitionSend=function(e,o,g,w){const r=f.apply(this,arguments),j=(w||[]).find(i=>i.t==='warJoin');if(j){ASK[j.breakNap?'risk':'normal']++;if(j.breakNap)LOG.push({d:Math.floor(G.day),e:e.id,o:o.id,t:j.target,v:(g||[]).map(i=>i.r+':'+i.v).join(),k:r.karar,why:String(r.why||r.sebep||'').slice(0,120),savas:!!o.war[j.target]});}return r;};}
 var __step=()=>{const m0=Math.floor(G.day/30);let g=0;while(Math.floor(G.day/30)<m0+1&&g++<20000){const pm=Math.floor(G.day/30);G.day+=.5;dailyTick(.5);structTick(.5);colonyBuildTick(.5);if(Math.floor(G.day/30)>pm)monthTick();}};`);
const N=h.run(`(()=>{let n=0;return n;})()`);let nap=0;for(let m=0;m<+months;m++){h.run('__step()');nap=Math.max(nap,+h.run('G.emps.reduce((s,e)=>s+Object.values(e.nap||{}).filter(u=>u>G.day).length,0)/2'));}
console.log(JSON.stringify({seed:+seed,ay:+months,size,ai:+ai,enCokPakt:nap,davet:JSON.parse(h.run('JSON.stringify(ASK)')),cephe:+h.run('(G.warLedger?.fronts||[]).length'),riskli:JSON.parse(h.run('JSON.stringify(LOG)'))}));
