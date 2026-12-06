'use strict';
/* P60-BORSA-DOĞAL-KABUL.0 — tek oyunculu eşdeğerlik (kontrol = p59 PR #90 / görev tabanı, STARS_CONTROL_ROOT = git archive 7ad51e05
   (runtime = f634469e); yoksa NOT RUN). Aynı tohumdan yeni oyun, kontrol ve aday aynı gerçek gün adımlarıyla; her ay Save8 SHA-256 + RNG.
   (1) Bu faz BİLEREK Konsey gündemini (borsaKur isteği, kriz dışı Savunma Paktı kapısı) ve ilan defteri AI kararını değiştirir.
       Tetik = Galaktik Konsey'in ilk aylık gündem turu (agendaTick, Konsey varken), borsaKur isteği (borsaKurNeed d>0) ya da ilan defteri
       işlemi. Tetikten ÖNCEKİ her ay iki kol birebir olmalı (Konsey kurulmayan dünyada 48 ay birebir).
   (2) Eski kayıt: kontrolde 60 ay oynanmış Save8 adayda açılır, yükle → kaydet bayt bayt aynı.
   (3) p59 kaydındaki açık ilan (ücreti ilan anında ödenmiş, due alanı yok) adayda eşleşince İKİNCİ ücret alınmaz; adayda yeni ilan due ile
       eşleşmede bir kez öder.
   (4) Aday kendi içinde belirlenimci: aynı tohum iki ayrı süreçte 36 ay Save8 + RNG birebir. */
const assert=require('assert/strict'),crypto=require('crypto'),path=require('path'),fs=require('fs'),{runtime}=require('./helpers/runtime');
const M5=require('./helpers/ticaret-menzil5-trigger');/* TİCARET-MENZİL-3TEN5E.0: menzil tetiği + türetilmiş ticaret alanı adaptörü (MENZIL5_GEOMETRY=0 kapatır) */
const CTL=process.env.STARS_CONTROL_ROOT;let pass=0,fail=0;const ROOT=path.resolve(__dirname,'..');
const sha=s=>crypto.createHash('sha256').update(s).digest('hex');
const STEP=`var __step=()=>{const m0=Math.floor(G.day/30);let g=0;while(Math.floor(G.day/30)<m0+1&&g++<20000){const pm=Math.floor(G.day/30);G.day+=.5;dailyTick(.5);structTick(.5);colonyBuildTick(.5);if(Math.floor(G.day/30)>pm)monthTick();}};`;
const TRIG=`var TRIG=null;const T=k=>{if(TRIG===null)TRIG={d:G.day,k};};
{const f=agendaTick;agendaTick=function(){if(councilExists())T('agendaTick');return f.apply(this,arguments);};}
{const f=borsaKurNeed;borsaKurNeed=function(){const r=f.apply(this,arguments);if(r.d>0)T('borsaKurNeed');return r;};}
for(const k of ['boardPost','boardBid','boardAccept','boardCounter'])if(Commerce[k]){const f=Commerce[k];Commerce[k]=function(){T(k);return f.apply(this,arguments);};}`;
function run(root,seed,size,ais,months,cand){const h=runtime({root});
  h.run(`resetSetupNaming();Object.assign(CFG,{seed:${seed},size:'${size}',aiCount:${ais}});setupGame({...CFG});G.autoSave=false;`+STEP+(cand?TRIG+M5.trigSrc():'var TRIG=null;'));
  const out=[];for(let m=0;m<months;m++){h.run('__step()');out.push(sha(h.run('serialize()'))+':'+h.run('RND_STATE'));}
  return {out,trig:JSON.parse(h.run('JSON.stringify(TRIG)'))};}
const rows=[];
if(!CTL||!fs.existsSync(path.join(CTL,'commerce.js'))){console.log('NOT RUN: STARS_CONTROL_ROOT (p59 görev tabanı sabit kopya kökü, git archive 7ad51e05) verilmedi');console.log('GEÇEN: 0 KALAN: 0');}
else{
 const EQM=Number(process.env.STARS_EQ_MONTHS)||48;
 for(const [seed,size,ais] of [[11,'orta',6],[22,'orta',6],[404,'ulu',9]])try{const a=run(CTL,seed,size,ais,EQM,false),b=run(ROOT,seed,size,ais,EQM,true);
   const diff=b.out.findIndex((x,k)=>x!==a.out[k]),tm=b.trig?Math.floor(b.trig.d/30):null;rows.push({seed,size,ais,firstDiffMonth:diff<0?null:diff+1,trigger:b.trig});
   if(diff>=0)assert.ok(tm!==null&&diff>=tm-1,'seed '+seed+': ayrışma '+(diff+1)+'. ay, tetik '+(b.trig?b.trig.k+' gün '+Math.floor(b.trig.d):'yok'));
   pass++;console.log('PASS seed '+seed+' '+size+'/'+ais+' '+EQM+' ay · '+(diff<0?EQM+' ay birebir':'tetikten önce birebir; ilk ayrışma '+(diff+1)+'. ay')+' · tetik '+(b.trig?b.trig.k+' gün '+Math.floor(b.trig.d):'yok'));}
  catch(e){fail++;console.log('FAIL seed '+seed+'\n'+(e&&e.stack||e).slice(0,1500));}
 try{const a=runtime({root:CTL});a.run(`resetSetupNaming();Object.assign(CFG,{seed:11,size:'ulu',aiCount:9});setupGame({...CFG});G.autoSave=false;`+STEP);
   for(let m=0;m<60;m++)a.run('__step()');const save=a.run('serialize()');
   const b=runtime({root:ROOT});b.sb.S=save;assert.equal(b.run('deserialize(S)'),true,'kontrol kaydı açıldı');
   const c=runtime({root:CTL});c.sb.S=save;c.run('deserialize(S)');
   const far=M5.farLinks(b),D=x=>far?M5.stripDerivedTrade(x):x;if(far)rows.push({menzil5DerivedTradeStripped:true});
   assert.equal(D(b.run('serialize()')),D(c.run('serialize()')),'yükle → kaydet: aday = kontrol bayt bayt'+(far?' (4–5 sıçramalık ağ bağı: türetilmiş e.inc/_trCache/trade dışında)':''));
   pass++;console.log('PASS kontrol Save8 (60 ay) adayda açılır, yeniden kayıt bayt bayt aynı');}
  catch(e){fail++;console.log('FAIL eski kayıt uyumu\n'+(e&&e.stack||e).slice(0,1500));}
 try{/* 96a kargo fikstürü (limanlar 0-1-2-3 hattı) kontrol kökünde: p59 ilanı ilan anında 8 ◈ öder; kayıt adayda açılır ve eşleşir */
   const {fresh}=require('./helpers/dispatch-fixture'),{setup}=require('./helpers/96a-fixture');
   const W=`G.p.pact[1]=G.emps[1].pact[0]=false;for(const e of G.emps){e.res.yiy=500;e.res.ene=500;e.res.min=500;e.res.ala=500;e.res.tuk=500;e.res.etk=400;}
     port(G.emps[2],2);port(G.emps[3],1);for(const id of [0,1,2,3])G.sys[id].planets[0].col.pop=120;
     G.council={name:'T',founder:0,members:G.emps.map(e=>e.id),laws:{borsaKur:true},targeted:{},treasury:0,president:0,termStart:G.day,terms:{0:1},voteIn:12,vote:null,dead:false};`;
   const a=fresh(0,CTL);a.run(setup);a.run(W);const post=JSON.parse(a.run(`JSON.stringify(Commerce.boardPost(G.p,{side:'sell',r:'yiy',v:40,mode:'once',price:{r:'etk',v:10}}))`));
   assert.equal(post.ok,true,'p59 ilanı açıldı '+JSON.stringify(post));const e59=JSON.parse(a.run('G.p.res.etk'));const save=a.run('serialize()');
   const b=fresh(0,ROOT);b.run(setup);b.sb.S=save;assert.equal(b.run('deserialize(S)'),true);
   const r=JSON.parse(b.run(`(()=>{const L=Commerce.boardGet(${post.id});const bd=Commerce.boardBid(G.emps[1],L.id,null);const e0=G.p.res.etk;
     const k=bd.ok?Commerce.boardAccept(G.p,L.id,bd.id):{ok:false,why:bd.why};
     const n=Commerce.boardPost(G.p,{side:'sell',r:'min',v:40,mode:'once',price:{r:'etk',v:10}}),nb=Commerce.boardBid(G.emps[2],n.id,null),e1=G.p.res.etk,nk=Commerce.boardAccept(G.p,n.id,nb.id);
     return JSON.stringify({due:L.due??null,bid:bd.ok,k:[k.ok,k.fee??null,k.why??null],old:e0+10-e1,nfee:[n.ok&&nb.ok&&nk.ok,e1+10-G.p.res.etk]});})()`));
   rows.push({p59Listing:{p59PostFee:400-e59,...r}});
   assert.equal(400-e59,8,'p59 ilan anında 8 ◈ ödedi');assert.equal(r.due,null,'p59 ilanında due yok');assert.deepEqual(r.k.slice(0,2),[true,0],'eşleşti, ikinci ücret yok '+JSON.stringify(r));
   assert.equal(r.old,0,'eski ilan eşleşmesinde Etki yalnız karşılık kadar');assert.deepEqual(r.nfee,[true,8],'adayda yeni ilan eşleşmede bir kez 8 ◈');
   pass++;console.log('PASS p59 kaydındaki ilan (ilan anında 8 ◈ ödenmiş) adayda eşleşti, ikinci ücret yok; yeni ilan eşleşmede 8 ◈ '+JSON.stringify(r));}
  catch(e){fail++;console.log('FAIL eski ilan ücreti\n'+(e&&e.stack||e).slice(0,1500));}
 try{const x=run(ROOT,23,'orta',6,36,false),y=run(ROOT,23,'orta',6,36,false);const d=x.out.findIndex((v,k)=>v!==y.out[k]);
   assert.equal(d,-1,'aday kendi içinde '+(d+1)+'. ay ayrıştı');pass++;console.log('PASS aday belirlenimci: seed 23 orta/6 36 ay iki koşu Save8 + RNG birebir');}
  catch(e){fail++;console.log('FAIL belirlenimcilik\n'+(e&&e.stack||e).slice(0,1500));}
 if(process.env.STARS_EQ_OUT)fs.writeFileSync(process.env.STARS_EQ_OUT,JSON.stringify(rows,null,1)+'\n');
 console.log(`GEÇEN: ${pass} KALAN: ${fail}`);if(fail)process.exitCode=1;}
