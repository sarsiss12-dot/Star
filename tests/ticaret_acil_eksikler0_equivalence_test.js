'use strict';
/* TİCARET-ACİL-EKSİKLER.0 — tetiklenmeyen aylarda tek oyunculu eşdeğerlik (kontrol = PR #104 f42cf8d3; STARS_CONTROL_ROOT = git archive f42cf8d3
   sabit kopya; yoksa NOT RUN).
   Yeni davranış yalnız şu anlarda devreye girer: (a) karşılıklı ticaret paktı bir liman hakkına karar verir (Commerce.pactRight true:
   portRight'ta izin / federasyon öncesi ya da aiPermitRenew atlaması), (b) Ticaret İstasyonu uç liman sayılır (Commerce.station true) ya da
   istasyon ucu hacim ekler (Commerce.stationOnly true). Aday kolda bu üç işlev yalnız sayım için sarılır (dünyaya yazmaz, RNG çekmez).
   (1) Aynı tohumdan yeni oyun, iki kol aynı gerçek gün adımları; ilk tetik ayına kadar her ay Save8 SHA-256 + RNG birebir
       (3 tohum × 36 ay; STARS_EQ_MONTHS). Tetik ayı ve sonrası yalnız raporlanır (beklenen ayrışma).
   (2) Kontrolde oynanmış Save8 adayda açılır; yükle → kaydet bayt bayt aynı (yeni alan / şema yok).
   (3) STARS_TAE_SAVES=<dizin> verilirse oradaki K0 kayıtları (*.sav.json) için de (2). */
const assert=require('assert/strict'),crypto=require('crypto'),path=require('path'),fs=require('fs'),{runtime}=require('./helpers/runtime');
const CTL=process.env.STARS_CONTROL_ROOT;let pass=0,fail=0;const ROOT=path.resolve(__dirname,'..');
const sha=s=>crypto.createHash('sha256').update(s).digest('hex');
const STEP=`var __step=()=>{const m0=Math.floor(G.day/30);let g=0;while(Math.floor(G.day/30)<m0+1&&g++<20000){const pm=Math.floor(G.day/30);G.day+=.5;dailyTick(.5);structTick(.5);colonyBuildTick(.5);if(Math.floor(G.day/30)>pm)monthTick();}};
  var __hits=[];if(typeof Commerce.pactRight==='function')for(const k of ['pactRight','station','stationOnly']){const f=Commerce[k];Commerce[k]=function(...a){const r=f.apply(this,a);if(r&&__hits.length<8)__hits.push(k);return r;};}
  var __trig=()=>{const r=__hits;__hits=[];return r;};`;
function run(root,seed,size,ais,months){const h=runtime({root});
  h.run(`resetSetupNaming();Object.assign(CFG,{seed:${seed},size:'${size}',aiCount:${ais}});setupGame({...CFG});G.autoSave=false;`+STEP);
  const out=[],trig=[];for(let m=0;m<months;m++){h.run('__step();');trig.push(JSON.parse(h.run('JSON.stringify(__trig())')));out.push(sha(h.run('serialize()'))+':'+h.run('RND_STATE'));}
  return {out,trig,h};}
if(!CTL||!fs.existsSync(path.join(CTL,'commerce.js'))){console.log('NOT RUN: STARS_CONTROL_ROOT (PR #104 sabit kopya kökü, git archive f42cf8d3) verilmedi');console.log('GEÇEN: 0 KALAN: 0');}
else{
 const EQM=Number(process.env.STARS_EQ_MONTHS)||36;let keep=null,untrig=0;
 for(const [seed,size,ais] of [[11,'orta',6],[22,'orta',5],[404,'ulu',9]])try{const a=run(CTL,seed,size,ais,EQM),b=run(ROOT,seed,size,ais,EQM);
   const first=b.trig.findIndex(x=>x.length),limit=first<0?EQM:first;
   const diff=b.out.findIndex((x,k)=>x!==a.out[k]);
   assert.ok(diff<0||diff>=limit,'seed '+seed+': tetikten ÖNCE ayrışma '+(diff+1)+'. ay (ilk tetik '+(first+1)+'. ay)');
   untrig+=limit;if(seed===22)keep=a.h.run('serialize()');
   const kinds=[...new Set(b.trig.flat())];
   pass++;console.log('PASS seed '+seed+' '+size+'/'+ais+' '+EQM+' ay · tetiksiz ilk '+limit+' ay Save8 + RNG birebir'+
     (first<0?' (pencerede tetik yok; tüm aylar birebir)':' · ilk tetik '+(first+1)+'. ay '+JSON.stringify(b.trig[first].slice(0,4))+' · tetik türleri '+JSON.stringify(kinds)+' · ilk ayrışma '+(diff<0?'yok':(diff+1)+'. ay')));}
  catch(e){fail++;console.log('FAIL seed '+seed+'\n'+(e&&e.stack||e).slice(0,1500));}
 try{assert.ok(untrig>=12,'karşılaştırılan tetiksiz ay sayısı çok az: '+untrig);pass++;console.log('PASS toplam tetiksiz birebir ay: '+untrig);}
  catch(e){fail++;console.log('FAIL '+e.message);}
 const reload=(name,S)=>{const b=runtime({root:ROOT});b.sb.S=S;assert.equal(b.run('deserialize(S)'),true,name+' adayda açıldı');
   const c=runtime({root:CTL});c.sb.S=S;c.run('deserialize(S)');assert.equal(b.run('serialize()'),c.run('serialize()'),name+' yükle → kaydet: aday = kontrol bayt bayt');};
 try{assert.ok(keep,'kontrol kaydı yok');reload('kontrol Save8',keep);pass++;console.log('PASS kontrol Save8 ('+EQM+' ay) adayda açılır, yeniden kayıt bayt bayt aynı');}
  catch(e){fail++;console.log('FAIL eski kayıt uyumu\n'+(e&&e.stack||e).slice(0,1500));}
 const dir=process.env.STARS_TAE_SAVES;
 if(dir&&fs.existsSync(dir))for(const f of fs.readdirSync(dir).filter(f=>f.endsWith('.sav.json')).sort())
  try{reload(f,fs.readFileSync(path.join(dir,f),'utf8'));pass++;console.log('PASS '+f+' adayda açılır, yeniden kayıt bayt bayt aynı');}
  catch(e){fail++;console.log('FAIL '+f+'\n'+(e&&e.stack||e).slice(0,1500));}
 else console.log('NOT RUN: STARS_TAE_SAVES (K0 kayıt dizini) verilmedi');
 console.log(`GEÇEN: ${pass} KALAN: ${fail}`);}
process.exitCode=fail?1:0;
