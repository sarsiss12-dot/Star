'use strict';
/* ÖZEL-MATERYAL-EKONOMİSİ.0 — tek oyunculu eşdeğerlik (kontrol = K0 PR #114 593aae53 sabit kopyası, STARS_CONTROL_ROOT; yoksa NOT RUN).
   (1) Özel materyaller KAPALI: yeni kod hiç çalışmaz → 3 tohum × 48 ay Save8 SHA-256 + RNG birebir.
   (2) Eski kayıt: kontrolde 60 ay oynanmış açık (V2) Save8 adayda açılır; aday ve kontrol yükle → kaydet bayt bayt aynı.
   (3) Açık V2 dünyası BİLEREK değişir (A–C kapıları): ilk ayrışma ayı BİLGİ olarak yazılır, PASS/FAIL sayılmaz. */
const assert=require('assert/strict'),crypto=require('crypto'),path=require('path'),fs=require('fs'),{runtime}=require('./helpers/runtime');
const CTL=process.env.STARS_CONTROL_ROOT;let pass=0,fail=0;const ROOT=path.resolve(__dirname,'..');
const sha=s=>crypto.createHash('sha256').update(s).digest('hex');
const STEP=`var __step=()=>{const m0=Math.floor(G.day/30);let g=0;while(Math.floor(G.day/30)<m0+1&&g++<20000){const pm=Math.floor(G.day/30);G.day+=.5;dailyTick(.5);structTick(.5);colonyBuildTick(.5);if(Math.floor(G.day/30)>pm)monthTick();}};`;
function run(root,seed,size,ais,months,strategic){const h=runtime({root});
 h.run(`resetSetupNaming();Object.assign(CFG,{seed:${seed},size:'${size}',aiCount:${ais}});setupGame({...CFG${strategic?'':',strategic:false'}});G.autoSave=false;`+STEP);
 const out=[];for(let m=0;m<months;m++){h.run('__step()');out.push(sha(h.run('serialize()'))+':'+h.run('RND_STATE'));}
 return {out,cfg:h.run('!!G.cfg.strategic')};}
if(!CTL||!fs.existsSync(path.join(CTL,'ai.js'))){console.log('NOT RUN: STARS_CONTROL_ROOT (K0 sabit kopya kökü, git archive 593aae53) verilmedi');console.log('GEÇEN: 0 KALAN: 0');}
else{
 for(const [seed,size,ais] of [[11,'orta',6],[22,'orta',6],[404,'ulu',9]])try{const a=run(CTL,seed,size,ais,48,false),b=run(ROOT,seed,size,ais,48,false);
   assert.equal(b.cfg,false);const diff=b.out.findIndex((x,k)=>x!==a.out[k]);
   assert.equal(diff,-1,'özel materyal kapalı dünyada '+(diff+1)+'. ay ayrıştı');
   pass++;console.log('PASS kapalı seed '+seed+' '+size+'/'+ais+' 48 ay Save8 + RNG birebir');}
  catch(e){fail++;console.log('FAIL kapalı seed '+seed+'\n'+(e&&e.stack||e).slice(0,1500));}
 try{const a=runtime({root:CTL});a.run(`resetSetupNaming();Object.assign(CFG,{seed:11,size:'ulu',aiCount:9});setupGame({...CFG});G.autoSave=false;`+STEP);
   for(let m=0;m<60;m++)a.run('__step()');const save=a.run('serialize()');
   const b=runtime({root:ROOT});b.sb.S=save;assert.equal(b.run('deserialize(S)'),true,'kontrol kaydı açıldı');
   const c=runtime({root:CTL});c.sb.S=save;c.run('deserialize(S)');assert.equal(b.run('serialize()'),c.run('serialize()'),'yükle → kaydet: aday = kontrol bayt bayt');
   assert.equal(b.run('RND_STATE'),c.run('RND_STATE'));
   pass++;console.log('PASS K0 Save8 (60 ay, özel materyal açık) adayda açılır; yeniden kayıt kontrolle bayt bayt aynı');}
  catch(e){fail++;console.log('FAIL eski kayıt uyumu\n'+(e&&e.stack||e).slice(0,1500));}
 for(const [seed,size,ais] of [[11,'orta',6]]){const a=run(CTL,seed,size,ais,48,true),b=run(ROOT,seed,size,ais,48,true);
   const diff=b.out.findIndex((x,k)=>x!==a.out[k]);console.log('BİLGİ açık V2 seed '+seed+': '+(diff<0?'48 ay birebir':'ilk ayrışma '+(diff+1)+'. ay (A–C bilinçli davranış değişikliği)'));}
 console.log(`GEÇEN: ${pass} KALAN: ${fail}`);if(fail)process.exitCode=1;}
