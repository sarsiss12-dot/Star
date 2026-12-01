'use strict';
/* STRATEJİK-TALEP.1 — tek oyunculu eşdeğerlik (kontrol = PR87 pilotu, STARS_CONTROL_ROOT = git archive 0e0a854; yoksa NOT RUN).
   Aynı tohumdan yeni oyun, kontrol ve aday aynı gerçek gün adımlarıyla; her ay Save8 SHA-256 + RNG.
   (1) Stratejik kaynaklar KAPALI (cfg.strategic=false; eski p53/p57 dünyaları gibi): yeni kod hiç çalışmaz → 48 ay birebir.
   (2) Stratejik AÇIK: bu faz BİLEREK beş AI kararını değiştirir — aiStrategicPrerequisite (önkoşul halkası), aiStrategicRefocus
       (dalı gerekçeli halkaya çevirir), Commerce.aiStrategicAnnounce (ilan yazar), mineral ufku (stok <320 iken hazır) ve stratejik
       alım önizlemesinde yakın liman çifti (freightPlan near). İlk tetikten ÖNCEKİ her ay iki kol birebir.
   (3) Eski kayıt: kontrolde 60 ay oynanmış stratejik Save8 adayda açılır, yükle → kaydet bayt bayt aynı. */
const assert=require('assert/strict'),crypto=require('crypto'),path=require('path'),fs=require('fs'),{runtime}=require('./helpers/runtime');
const CTL=process.env.STARS_CONTROL_ROOT;let pass=0,fail=0;const ROOT=path.resolve(__dirname,'..');
const sha=s=>crypto.createHash('sha256').update(s).digest('hex');
const STEP=`var __step=()=>{const m0=Math.floor(G.day/30);let g=0;while(Math.floor(G.day/30)<m0+1&&g++<20000){const pm=Math.floor(G.day/30);G.day+=.5;dailyTick(.5);structTick(.5);colonyBuildTick(.5);if(Math.floor(G.day/30)>pm)monthTick();}};`;
const TRIG=`var TRIG=null;const T=k=>{if(TRIG===null)TRIG={d:G.day,k};};
{const f=aiStrategicPrerequisite;aiStrategicPrerequisite=function(){const r=f.apply(this,arguments);if(r)T('prerequisite:'+r);return r;};}
{const f=aiStrategicRefocus;aiStrategicRefocus=function(){const r=f.apply(this,arguments);if(r)T('refocus');return r;};}
{const f=Commerce.aiStrategicAnnounce;Commerce.aiStrategicAnnounce=function(){const r=f.apply(this,arguments);if(r)T('ilan');return r;};}
{const f=aiStrategicEconomyReady;aiStrategicEconomyReady=function(e){const r=f.apply(this,arguments);if(r&&e.res.min<320)T('mineral-ufku');return r;};}
{const f=Commerce.freightPlan;Commerce.freightPlan=function(n,o){if(o&&o.near>0)T('yakin-liman');return f.apply(this,arguments);};}`;
function run(root,seed,size,ais,months,strategic,cand){const h=runtime({root});
  h.run(`resetSetupNaming();Object.assign(CFG,{seed:${seed},size:'${size}',aiCount:${ais}});setupGame({...CFG${strategic?'':',strategic:false'}});G.autoSave=false;`+STEP+(cand?TRIG:'var TRIG=null;'));
  const out=[];for(let m=0;m<months;m++){h.run('__step()');out.push(sha(h.run('serialize()'))+':'+h.run('RND_STATE'));}
  return {out,trig:JSON.parse(h.run('JSON.stringify(TRIG)')),cfg:h.run('!!G.cfg.strategic')};}
if(!CTL||!fs.existsSync(path.join(CTL,'ai.js'))){console.log('NOT RUN: STARS_CONTROL_ROOT (PR87 pilot sabit kopya kökü, git archive 0e0a854) verilmedi');console.log('GEÇEN: 0 KALAN: 0');}
else{
 for(const [seed,size,ais] of [[11,'orta',6],[404,'ulu',9]])try{const a=run(CTL,seed,size,ais,48,false,false),b=run(ROOT,seed,size,ais,48,false,true);
   assert.equal(b.cfg,false);const diff=b.out.findIndex((x,k)=>x!==a.out[k]);
   assert.equal(diff,-1,'stratejik kapalı dünyada '+(diff+1)+'. ay ayrıştı');assert.equal(b.trig,null,'kapalı dünyada yeni yol tetiklenmez');
   pass++;console.log('PASS kapalı seed '+seed+' '+size+'/'+ais+' 48 ay Save8 + RNG birebir, yeni yol tetiklenmedi');}
  catch(e){fail++;console.log('FAIL kapalı seed '+seed+'\n'+(e&&e.stack||e).slice(0,1500));}
 for(const [seed,size,ais] of [[11,'orta',6],[22,'orta',6],[404,'ulu',9]])try{const a=run(CTL,seed,size,ais,48,true,false),b=run(ROOT,seed,size,ais,48,true,true);
   assert.equal(b.cfg,true);const diff=b.out.findIndex((x,k)=>x!==a.out[k]),tm=b.trig?Math.floor(b.trig.d/30):null;
   if(diff>=0)assert.ok(tm!==null&&diff>=tm-1,'seed '+seed+': ayrışma '+(diff+1)+'. ay, tetik '+(b.trig?b.trig.k+' gün '+Math.floor(b.trig.d):'yok'));
   pass++;console.log('PASS açık seed '+seed+' '+size+'/'+ais+' 48 ay · '+(diff<0?'48 ay birebir (yeni yol '+(b.trig?'çağrıldı ama dünyayı değiştirmedi: '+b.trig.k+' gün '+Math.floor(b.trig.d):'tetiklenmedi')+')':'tetikten önce birebir; ilk ayrışma '+(diff+1)+'. ay, ilk tetik '+b.trig.k+' gün '+Math.floor(b.trig.d)));}
  catch(e){fail++;console.log('FAIL açık seed '+seed+'\n'+(e&&e.stack||e).slice(0,1500));}
 try{const a=runtime({root:CTL});a.run(`resetSetupNaming();Object.assign(CFG,{seed:11,size:'ulu',aiCount:9});setupGame({...CFG});G.autoSave=false;`+STEP);
   for(let m=0;m<60;m++)a.run('__step()');const save=a.run('serialize()');
   const b=runtime({root:ROOT});b.sb.S=save;assert.equal(b.run('deserialize(S)'),true,'kontrol kaydı açıldı');
   const c=runtime({root:CTL});c.sb.S=save;c.run('deserialize(S)');assert.equal(b.run('serialize()'),c.run('serialize()'),'yükle → kaydet: aday = kontrol bayt bayt');
   for(let m=0;m<2;m++){b.run(STEP+'__step()');c.run(STEP+'__step()');}
   const same=b.run('serialize()')===c.run('serialize()');
   pass++;console.log('PASS kontrol Save8 (60 ay, stratejik açık) adayda açılır ve yeniden kayıt bayt bayt aynı; 2 ay devam '+(same?'birebir':'ayrıştı (stratejik karar yolu; beklenen BİLGİ)'));}
  catch(e){fail++;console.log('FAIL eski kayıt uyumu\n'+(e&&e.stack||e).slice(0,1500));}
 console.log(`GEÇEN: ${pass} KALAN: ${fail}`);if(fail)process.exitCode=1;}
