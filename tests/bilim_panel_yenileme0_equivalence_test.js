'use strict';
/* BİLİM-PANEL-YENİLEME.0 — tek oyunculu eşdeğerlik (kontrol = PR #101 3312cec; STARS_CONTROL_ROOT = git archive 3312cecb sabit kopya; yoksa NOT RUN).
   Bu faz motoru DEĞİŞTİRMEZ (yalnız ui.js bilim paneli yaşam döngüsü + index.html tek CSS bloğu): tetik yok, her ay iki kol birebir olmalı.
   (1) Aynı tohumdan yeni oyun, iki kolda bilim paneli AÇIK (MÜHENDİSLİK, zoom, odak, kuyruk / rota / sekme görünüm eylemleri), aynı gerçek gün
       adımları + her ay UI.tick() (refreshScience); her ay Save8 SHA-256 + RNG birebir (3 tohum × 36 ay).
   (2) Kontrolde 36 ay oynanmış Save8 adayda açılır; yükle → kaydet bayt bayt aynı (kontrolün kendi yükle → kaydet'iyle). */
const assert=require('assert/strict'),crypto=require('crypto'),path=require('path'),fs=require('fs'),{runtime}=require('./helpers/runtime');
const CTL=process.env.STARS_CONTROL_ROOT;let pass=0,fail=0;const ROOT=path.resolve(__dirname,'..');
const sha=s=>crypto.createHash('sha256').update(s).digest('hex');
const STEP=`var __step=()=>{const m0=Math.floor(G.day/30);let g=0;while(Math.floor(G.day/30)<m0+1&&g++<20000){const pm=Math.floor(G.day/30);G.day+=.5;dailyTick(.5);structTick(.5);colonyBuildTick(.5);if(Math.floor(G.day/30)>pm)monthTick();}};`;
const VIEW=`UI.openGlobal('bilim');UI.act('scienceTab','muh');UI.act('scienceZoom','0.15');UI.act('scienceFocus',Object.keys(TECHS).find(id=>TECHS[id].b==='muh'&&TECHS[id].t>=2));
  UI.act('scienceRoute');UI.act('scienceQueue');UI.act('scienceQueue');UI.act('scienceTab','history');UI.act('scienceFilter','muh');UI.act('scienceTab','muh');`;
function run(root,seed,size,ais,months){const h=runtime({root});
  h.run(`resetSetupNaming();Object.assign(CFG,{seed:${seed},size:'${size}',aiCount:${ais}});setupGame({...CFG});G.autoSave=false;`+STEP+VIEW);
  const out=[];for(let m=0;m<months;m++){h.run('__step();UI.tick();');out.push(sha(h.run('serialize()'))+':'+h.run('RND_STATE'));}
  return {out,h};}
if(!CTL||!fs.existsSync(path.join(CTL,'ui.js'))){console.log('NOT RUN: STARS_CONTROL_ROOT (PR #101 sabit kopya kökü, git archive 3312cecb) verilmedi');console.log('GEÇEN: 0 KALAN: 0');}
else{
 const EQM=Number(process.env.STARS_EQ_MONTHS)||36;let keep=null;
 for(const [seed,size,ais] of [[11,'orta',6],[22,'orta',5],[404,'ulu',9]])try{const a=run(CTL,seed,size,ais,EQM),b=run(ROOT,seed,size,ais,EQM);
   const diff=b.out.findIndex((x,k)=>x!==a.out[k]);assert.equal(diff,-1,'seed '+seed+': ilk ayrışma '+(diff+1)+'. ay');
   if(seed===22)keep=a.h.run('serialize()');
   pass++;console.log('PASS seed '+seed+' '+size+'/'+ais+' '+EQM+' ay · bilim paneli açık · Save8 + RNG her ay birebir');}
  catch(e){fail++;console.log('FAIL seed '+seed+'\n'+(e&&e.stack||e).slice(0,1500));}
 try{assert.ok(keep,'kontrol kaydı yok');const b=runtime({root:ROOT});b.sb.S=keep;assert.equal(b.run('deserialize(S)'),true,'kontrol kaydı adayda açıldı');
   const c=runtime({root:CTL});c.sb.S=keep;c.run('deserialize(S)');
   b.run(VIEW);c.run(VIEW);assert.equal(b.run('serialize()'),c.run('serialize()'),'yükle → (bilim paneli) → kaydet: aday = kontrol bayt bayt');
   pass++;console.log('PASS kontrol Save8 ('+EQM+' ay) adayda açılır, bilim paneli açıkken yeniden kayıt bayt bayt aynı');}
  catch(e){fail++;console.log('FAIL eski kayıt uyumu\n'+(e&&e.stack||e).slice(0,1500));}
 console.log(`GEÇEN: ${pass} KALAN: ${fail}`);}
process.exitCode=fail?1:0;
