'use strict';
/* LİMAN-HARİTA-SEÇİM.0 — liman seçilmediğinde tek oyunculu eşdeğerlik (kontrol = PR #102 a27ddfa5; STARS_CONTROL_ROOT = git archive a27ddfa5 sabit kopya; yoksa NOT RUN).
   İki kolda aynı biçimde oyuncu başkentine Ticaret Limanı verilir (oyuncu ticaret yolu gerçekten koşsun). Yeni davranış yalnız maddede source/target (cargo) ya da hediyede açık çift varken tetiklenir; AI hiçbir zaman çift vermez.
   (1) Aynı tohumdan yeni oyun, iki kol aynı gerçek gün adımları; her 3 ayda oyuncu ilk temaslı AI'ya ÇİFTSİZ fiziksel kargo teklifi (dealQuote + executeDeal)
       ve çiftsiz hediye dener; her ay ticaret formu + anlaşma penceresi + hediye menüsü açılır / kapanır (UI kancaları dünyaya yazmamalı).
       Her ay Save8 SHA-256 + RNG birebir (3 tohum × 36 ay; STARS_EQ_MONTHS).
   (2) Kontrolde oynanmış Save8 adayda açılır; yükle → kaydet bayt bayt aynı. */
const assert=require('assert/strict'),crypto=require('crypto'),path=require('path'),fs=require('fs'),{runtime}=require('./helpers/runtime');
const CTL=process.env.STARS_CONTROL_ROOT;let pass=0,fail=0;const ROOT=path.resolve(__dirname,'..');
const sha=s=>crypto.createHash('sha256').update(s).digest('hex');
const STEP=`var __step=()=>{const m0=Math.floor(G.day/30);let g=0;while(Math.floor(G.day/30)<m0+1&&g++<20000){const pm=Math.floor(G.day/30);G.day+=.5;dailyTick(.5);structTick(.5);colonyBuildTick(.5);if(Math.floor(G.day/30)>pm)monthTick();}};
  var __o=()=>G.emps.find(o=>o!==G.p&&!o.dead&&!o.wild&&o.ai&&G.p.contact[o.id]);
  var __trade=()=>{const os=G.emps.filter(o=>o!==G.p&&!o.dead&&!o.wild&&o.ai&&G.p.contact[o.id]);if(!os.length)return 'yok';let r='-';
    for(const o of os){const n={from:0,to:o.id,give:[{t:'cargo',r:'min',v:20}],want:[{t:'res',r:'etk',v:1}]};const q=dealQuote(n);if(!q.ok)continue;const ok=executeDeal(n);
      let g=null;try{g=Commerce.sendGift(G.p,o,'ene',10);}catch(e){g='hata';}r='q'+o.id+(ok?'x':'-')+(g&&g.ok?'g':'-');break;}return r;};
  var __ui=()=>{const o=__o();try{if(o){UI.openDeal&&UI.openDeal(o.id);UI.closeModal&&UI.closeModal();UI.giftMenu&&UI.giftMenu(o.id);UI.closeModal&&UI.closeModal();}
    if(typeof CommerceUI!=='undefined'&&CommerceUI.form&&o){CommerceUI.form(o.id);UI.closeModal&&UI.closeModal();}}catch(e){}};`;
function run(root,seed,size,ais,months){const h=runtime({root});
  h.run(`resetSetupNaming();Object.assign(CFG,{seed:${seed},size:'${size}',aiCount:${ais}});setupGame({...CFG});G.autoSave=false;{const c=G.p.colonies[0],p=G.sys[c.s].planets[c.p];p.col.b.liman=Math.max(1,p.col.b.liman||0);}`+STEP);
  const out=[],tr=[];for(let m=0;m<months;m++){h.run('__step();__ui();');if(m%3===2)tr.push(h.run('__trade()'));out.push(sha(h.run('serialize()'))+':'+h.run('RND_STATE'));}
  return {out,tr,h};}
if(!CTL||!fs.existsSync(path.join(CTL,'commerce.js'))){console.log('NOT RUN: STARS_CONTROL_ROOT (PR #102 sabit kopya kökü, git archive a27ddfa5) verilmedi');console.log('GEÇEN: 0 KALAN: 0');}
else{
 const EQM=Number(process.env.STARS_EQ_MONTHS)||36;let keep=null;
 for(const [seed,size,ais] of [[11,'orta',6],[22,'orta',5],[404,'ulu',9]])try{const a=run(CTL,seed,size,ais,EQM),b=run(ROOT,seed,size,ais,EQM);
   assert.deepEqual(b.tr,a.tr,'oyuncu ticaret / hediye sonuçları');
   const diff=b.out.findIndex((x,k)=>x!==a.out[k]);assert.equal(diff,-1,'seed '+seed+': ilk ayrışma '+(diff+1)+'. ay');
   if(seed===22)keep=a.h.run('serialize()');
   pass++;console.log('PASS seed '+seed+' '+size+'/'+ais+' '+EQM+' ay · çiftsiz kargo/hediye denemeleri '+a.tr.join(',')+' · Save8 + RNG her ay birebir');}
  catch(e){fail++;console.log('FAIL seed '+seed+'\n'+(e&&e.stack||e).slice(0,1500));}
 /* (3) Doğal oyunda oyuncunun ulaşabildiği AI limanı nadir: aynı sentetik ticaret dünyasında (96a fikstürü, iki kökten) ÇİFTSİZ kargo anlaşması +
    çiftsiz hediye + AI'nın kendi ticaret turu + 200 gün konvoy; dünya ve RNG iki kolda birebir */
 try{const {fresh}=require('./helpers/dispatch-fixture'),{setup}=require('./helpers/96a-fixture');
   const go=root=>{const h=fresh(0,root);h.run(setup);h.run(`port(G.p,1);port(G.emps[1],4);for(let i=3;i<6;i++){G.sys[i].lanes.push(i+1);G.sys[i+1].lanes.push(i);}for(const id of [0,1,3,4])G.sys[id].planets[0].col.pop=120;G.p.res.min=G.p.res.ene=500;`);
     const r=h.run(`JSON.stringify([executeDeal({from:0,to:1,give:[{t:'cargo',r:'min',v:40}],want:[]}),Commerce.sendGift(G.p,G.emps[1],'ene',30),executeDeal({from:1,to:0,give:[{t:'cargo',r:'min',v:10}],want:[{t:'res',r:'etk',v:1}]})])`);
     for(let d=0;d<40;d++)h.run('advanceCargo(5)');return {r,s:sha(h.run('serialize()')),rng:h.run('RND_STATE'),c:h.run('JSON.stringify(G.commerce)')};};
   const a=go(CTL),b=go(ROOT);assert.equal(b.r,a.r,'sonuçlar');assert.equal(b.c,a.c,'G.commerce');assert.equal(b.s,a.s,'Save8');assert.equal(b.rng,a.rng,'RNG');
   pass++;console.log('PASS sentetik ticaret dünyası: çiftsiz kargo + hediye '+a.r+' + 200 gün konvoy · G.commerce / Save8 / RNG birebir');}
  catch(e){fail++;console.log('FAIL sentetik ticaret\n'+(e&&e.stack||e).slice(0,1500));}
 try{assert.ok(keep,'kontrol kaydı yok');const b=runtime({root:ROOT});b.sb.S=keep;assert.equal(b.run('deserialize(S)'),true,'kontrol kaydı adayda açıldı');
   const c=runtime({root:CTL});c.sb.S=keep;c.run('deserialize(S)');
   assert.equal(b.run('serialize()'),c.run('serialize()'),'yükle → kaydet: aday = kontrol bayt bayt');
   pass++;console.log('PASS kontrol Save8 ('+EQM+' ay) adayda açılır, yeniden kayıt bayt bayt aynı');}
  catch(e){fail++;console.log('FAIL eski kayıt uyumu\n'+(e&&e.stack||e).slice(0,1500));}
 console.log(`GEÇEN: ${pass} KALAN: ${fail}`);}
process.exitCode=fail?1:0;
