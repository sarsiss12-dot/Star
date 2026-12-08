'use strict';
/* AI-AMBARGO-DENGE.0 — tetiklenmeyen aylarda tek oyunculu eşdeğerlik (kontrol = PR #103 a654a610; STARS_CONTROL_ROOT = git archive a654a610
   sabit kopya; yoksa NOT RUN).
   Yeni davranış yalnız şu anlarda devreye girer: bir AI'nın güveni ambargo eşiğine iner (embargoTick karar dalı), kriz diplomasisi bir AI
   ambargosunu kaldırır (bu da önce bir ambargo ister) ya da engelli eski sözleşmeli AI çiftinde pakt yeniden müzakeresi açılır. Aday kolda
   AIDiagnostics (geçici, Save8 dışı) bu anları 'embargo-*' / 'trade-existing-pact-*' / 'trade-pact-unavailable' notlarıyla işaretler.
   (1) Aynı tohumdan yeni oyun, iki kol aynı gerçek gün adımları; ilk tetik ayına kadar her ay Save8 SHA-256 + RNG birebir
       (3 tohum × 36 ay; STARS_EQ_MONTHS). Tetik ayı ve sonrası yalnız raporlanır (beklenen ayrışma).
   (2) Kontrolde oynanmış Save8 adayda açılır; yükle → kaydet bayt bayt aynı (yeni alan / şema yok).
   (3) STARS_AMB_SAVES=<dizin> verilirse oradaki K0 kampanya kayıtları (*.sav.json) için de (2). */
const assert=require('assert/strict'),crypto=require('crypto'),path=require('path'),fs=require('fs'),{runtime}=require('./helpers/runtime');
const CTL=process.env.STARS_CONTROL_ROOT;let pass=0,fail=0;const ROOT=path.resolve(__dirname,'..');
const sha=s=>crypto.createHash('sha256').update(s).digest('hex');
const STEP=`var __step=()=>{const m0=Math.floor(G.day/30);let g=0;while(Math.floor(G.day/30)<m0+1&&g++<20000){const pm=Math.floor(G.day/30);G.day+=.5;dailyTick(.5);structTick(.5);colonyBuildTick(.5);if(Math.floor(G.day/30)>pm)monthTick();}};
  AIDiagnostics.enabled=true;AIDiagnostics.reset();
  var __trig=()=>{const r=AIDiagnostics.report();AIDiagnostics.reset();return r.samples.filter(s=>/^embargo-|^trade-existing-pact-|^trade-pact-unavailable$/.test(s.code)).map(s=>s.code+':'+s.actor+'>'+s.partner);};`;
function run(root,seed,size,ais,months){const h=runtime({root});
  h.run(`resetSetupNaming();Object.assign(CFG,{seed:${seed},size:'${size}',aiCount:${ais}});setupGame({...CFG});G.autoSave=false;`+STEP);
  const out=[],trig=[];for(let m=0;m<months;m++){h.run('__step();');trig.push(JSON.parse(h.run('JSON.stringify(__trig())')));out.push(sha(h.run('serialize()'))+':'+h.run('RND_STATE'));}
  return {out,trig,h};}
if(!CTL||!fs.existsSync(path.join(CTL,'diplomacy.js'))){console.log('NOT RUN: STARS_CONTROL_ROOT (PR #103 sabit kopya kökü, git archive a654a610) verilmedi');console.log('GEÇEN: 0 KALAN: 0');}
else{
 const EQM=Number(process.env.STARS_EQ_MONTHS)||36;let keep=null,untrig=0;
 for(const [seed,size,ais] of [[11,'orta',6],[22,'orta',5],[404,'ulu',9]])try{const a=run(CTL,seed,size,ais,EQM),b=run(ROOT,seed,size,ais,EQM);
   /* tetik: adayda ilk not ayı; pakt notları 'trade-pact-unavailable' K0'da da üretilir (koşulsuz kapsayıcı sayılır) */
   const first=b.trig.findIndex(x=>x.length),limit=first<0?EQM:first;
   const diff=b.out.findIndex((x,k)=>x!==a.out[k]);
   assert.ok(diff<0||diff>=limit,'seed '+seed+': tetikten ÖNCE ayrışma '+(diff+1)+'. ay (ilk tetik '+(first+1)+'. ay)');
   untrig+=limit;if(seed===22)keep=a.h.run('serialize()');
   pass++;console.log('PASS seed '+seed+' '+size+'/'+ais+' '+EQM+' ay · tetiksiz ilk '+limit+' ay Save8 + RNG birebir'+
     (first<0?' (pencerede tetik yok; tüm aylar birebir)':' · ilk tetik '+(first+1)+'. ay '+JSON.stringify(b.trig[first].slice(0,4))+' · ilk ayrışma '+(diff<0?'yok':(diff+1)+'. ay')));}
  catch(e){fail++;console.log('FAIL seed '+seed+'\n'+(e&&e.stack||e).slice(0,1500));}
 try{assert.ok(untrig>=12,'karşılaştırılan tetiksiz ay sayısı çok az: '+untrig);pass++;console.log('PASS toplam tetiksiz birebir ay: '+untrig);}
  catch(e){fail++;console.log('FAIL '+e.message);}
 const reload=(name,S)=>{const b=runtime({root:ROOT});b.sb.S=S;assert.equal(b.run('deserialize(S)'),true,name+' adayda açıldı');
   const c=runtime({root:CTL});c.sb.S=S;c.run('deserialize(S)');assert.equal(b.run('serialize()'),c.run('serialize()'),name+' yükle → kaydet: aday = kontrol bayt bayt');};
 try{assert.ok(keep,'kontrol kaydı yok');reload('kontrol Save8',keep);pass++;console.log('PASS kontrol Save8 ('+EQM+' ay) adayda açılır, yeniden kayıt bayt bayt aynı');}
  catch(e){fail++;console.log('FAIL eski kayıt uyumu\n'+(e&&e.stack||e).slice(0,1500));}
 const dir=process.env.STARS_AMB_SAVES;
 if(dir&&fs.existsSync(dir))for(const f of fs.readdirSync(dir).filter(f=>f.endsWith('.sav.json')).sort())
  try{reload(f,fs.readFileSync(path.join(dir,f),'utf8'));pass++;console.log('PASS '+f+' adayda açılır, yeniden kayıt bayt bayt aynı');}
  catch(e){fail++;console.log('FAIL '+f+'\n'+(e&&e.stack||e).slice(0,1500));}
 else console.log('NOT RUN: STARS_AMB_SAVES (K0 kampanya kayıt dizini) verilmedi');
 console.log(`GEÇEN: ${pass} KALAN: ${fail}`);}
process.exitCode=fail?1:0;
