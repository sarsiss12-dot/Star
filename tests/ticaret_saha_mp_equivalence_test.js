'use strict';
/* TİCARET-SAHA-MP-TAMAMLAMA.0 — Save8 / RNG eşdeğerliği (kontrol = PR #105 HEAD, STARS_CONTROL_ROOT = git archive d3517957; yoksa NOT RUN).
   Bu fazın çalışma zamanı değişikliği: commerce.js boardSpecIssue (boardOnceCap null ise kesin rota reddi yok), ui.js boardFormHtml (yalnız
   metin / data-state), mp-core mktView (izleyicinin kendi cap sayısı; AI_VIEW_CACHE geri konur), guest-stars sarmalayıcısı (misafir).
   Tek oyunculu ve host'ta boardOnceCap her zaman sayı döndürür → dünya davranışı DEĞİŞMEMELİ. Kanıt:
   (1) tek oyunculu: 3 tohum × 36 ay, borsa (Konsey borsaKur) iki kolda ilk gün aynı biçimde açık; her ay Save8 SHA-256 + RNG birebir
   (2) MP host yayın yolu: gerçek mp-core + mirror.js, host + 2 uzak insan, borsa açık, 3 günde bir MP.publish(); 36 ay her ay Save8 + RNG birebir
       (adayda yayın başına boardOnceCap çağrılır; kontrolde çağrılmaz — yayın salt okunur olmalı)
   (3) kontrolde 60 ay oynanmış Save8 adayda açılır, yeniden kayıt bayt bayt aynı */
const assert=require('assert/strict'),crypto=require('crypto'),path=require('path'),fs=require('fs'),{runtime}=require('./helpers/runtime');
const CTL=process.env.STARS_CONTROL_ROOT;let pass=0,fail=0;const ROOT=path.resolve(__dirname,'..');const EQM=Number(process.env.STARS_EQ_MONTHS)||36;
const sha=s=>crypto.createHash('sha256').update(s).digest('hex');
const STEP=`var __step=(pub)=>{const m0=Math.floor(G.day/30);let g=0,k=0;while(Math.floor(G.day/30)<m0+1&&g++<20000){const pm=Math.floor(G.day/30);G.day+=.5;dailyTick(.5);structTick(.5);colonyBuildTick(.5);if(Math.floor(G.day/30)>pm)monthTick();if(pub&&++k%6===0)pub();}};`;
const BORSA=`if(G.council&&!G.council.dead){G.council.laws=G.council.laws||{};G.council.laws.borsaKur=true;}
  else G.council={name:'Test Konseyi',founder:0,members:G.emps.filter(e=>!e.dead&&!e.wild).map(e=>e.id),laws:{borsaKur:true},targeted:{},treasury:0,president:0,termStart:G.day,terms:{0:1},voteIn:12,vote:null,dead:false};
  if(typeof marketInit==='function')marketInit();`;
function sp(root,seed,size,ais,months){const h=runtime({root});
  h.run(`resetSetupNaming();Object.assign(CFG,{seed:${seed},size:'${size}',aiCount:${ais}});setupGame({...CFG});G.autoSave=false;`+BORSA+STEP);
  const out=[];for(let m=0;m<months;m++){h.run('__step()');out.push(sha(h.run('serialize()'))+':'+h.run('RND_STATE'));}
  return {out,board:JSON.parse(h.run('JSON.stringify({open:marketOpen(),l:(G.market&&G.market.board&&G.market.board.list||[]).length})'))};}
function mp(root,months){const h=runtime({root});let n=0;h.sb.out=[];h.sb.rand=k=>crypto.createHash('sha256').update(String(n++)).digest('hex').slice(0,k*2);
  h.run(fs.readFileSync(path.join(root,'research/mp0/mp-core.js'),'utf8'));h.run(fs.readFileSync(path.join(root,'research/mp6/mirror.js'),'utf8'));
  h.run(`var __cap=0,__mkt={};var MP=StarsMP.createHost({roomId:'tsme',random:rand,send:(c,t)=>{const o=JSON.parse(t);const m=o.type==='snapshot'?o.view&&o.view.mkt:o.type==='delta'&&o.ops&&o.ops.set?o.ops.set.mkt:undefined;if(m!==undefined)__mkt[c]=m;},kick(){},lobby:{generate(s){setupGame({...CFG,...s});G.autoSave=false;return {ok:true}}}});MP.installGuards();MP.setCapacity(4);MP.configure({size:'orta',aiCount:5,seed:22});
    for(const [c,e]of [['B',1],['C',3]]){MP.onMessage(c,JSON.stringify({v:1,type:'hello',name:c}));MP.onMessage(c,JSON.stringify({v:1,type:'claim',empire:e}));MP.onMessage(c,JSON.stringify({v:1,type:'ready',value:true}));}
    if(!MP.start().ok)throw Error('start');G.autoSave=false;`+BORSA+`
    `+STEP);
  /* Yayın başına her misafire giden mkt.cap (snapshot / delta ops.set.mkt): aday sayı, K0 yok. Değer eşitliği (= Commerce.boardOnceCap) borsa testi B8 + cap-esitlik.cjs'te. */
  const out=[];for(let m=0;m<months;m++){h.run('__step(()=>{MP.publish();for(const c of ["B","C"])if(__mkt[c]&&__mkt[c].open&&Number.isFinite(__mkt[c].cap))__cap++;})');out.push(sha(h.run('serialize()'))+':'+h.run('RND_STATE'));}
  return {out,cap:+h.run('__cap'),capView:JSON.parse(h.run('JSON.stringify(__mkt.B&&__mkt.B.cap!==undefined?__mkt.B.cap:null)'))};}
if(!CTL||!fs.existsSync(path.join(CTL,'commerce.js'))){console.log('NOT RUN: STARS_CONTROL_ROOT (PR #105 sabit kopya kökü, git archive d3517957) verilmedi');console.log('GEÇEN: 0 KALAN: 0');}
else{
 for(const [seed,size,ais] of [[11,'orta',6],[22,'orta',6],[404,'ulu',9]])try{const a=sp(CTL,seed,size,ais,EQM),b=sp(ROOT,seed,size,ais,EQM);
   const d=b.out.findIndex((x,k)=>x!==a.out[k]);assert.equal(d,-1,'seed '+seed+': '+(d+1)+'. ay Save8/RNG ayrıştı');assert.deepEqual(b.board,a.board);assert.equal(b.board.open,true,'borsa açık');
   pass++;console.log('PASS tek oyunculu seed '+seed+' '+size+'/'+ais+' borsa açık: '+EQM+' ay her ay Save8 + RNG birebir (ilan defteri '+b.board.l+' ilan)');}
  catch(e){fail++;console.log('FAIL tek oyunculu seed '+seed+'\n'+(e&&e.stack||e).slice(0,1500));}
 try{const a=mp(CTL,EQM),b=mp(ROOT,EQM);const d=b.out.findIndex((x,k)=>x!==a.out[k]);
   assert.equal(d,-1,'MP host '+(d+1)+'. ay Save8/RNG ayrıştı');assert.equal(a.cap,0,'kontrol yayınında mkt.cap yok');assert(b.cap>0,'aday yayınında mkt.cap sayı');
   assert.equal(a.capView,null);assert.equal(typeof b.capView,'number');
   pass++;console.log('PASS MP host (orta/5 + 2 uzak insan, borsa açık, 3 günde bir MP.publish): '+EQM+' ay her ay Save8 + RNG birebir; adayda '+b.cap+' yayın gününde B / C görünümünde sayısal mkt.cap, son B cap='+b.capView);}
  catch(e){fail++;console.log('FAIL MP host yayın\n'+(e&&e.stack||e).slice(0,1500));}
 try{const a=runtime({root:CTL});a.run(`resetSetupNaming();Object.assign(CFG,{seed:11,size:'ulu',aiCount:9});setupGame({...CFG});G.autoSave=false;`+STEP);
   for(let m=0;m<60;m++)a.run('__step()');const save=a.run('serialize()');
   const b=runtime({root:ROOT});b.sb.S=save;assert.equal(b.run('deserialize(S)'),true,'kontrol kaydı açıldı');
   const c=runtime({root:CTL});c.sb.S=save;c.run('deserialize(S)');assert.equal(b.run('serialize()'),c.run('serialize()'),'yükle → kaydet aday = kontrol');
   pass++;console.log('PASS kontrol Save8 (ulu/9, 60 ay) adayda açılır, yeniden kayıt bayt bayt aynı');}
  catch(e){fail++;console.log('FAIL eski kayıt uyumu\n'+(e&&e.stack||e).slice(0,1500));}
 console.log(`GEÇEN: ${pass} KALAN: ${fail}`);if(fail)process.exitCode=1;}
