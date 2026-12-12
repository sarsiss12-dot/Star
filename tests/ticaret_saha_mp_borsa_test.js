'use strict';
/* TİCARET-SAHA-MP-TAMAMLAMA.0 Kapı B — Borsa tek seferlik ilan sınırı host'ta (Node, gerçek mp-core + runtime; Chromium değil: MP8_SCEN=BR).
   Kök neden: misafir aynası görünmeyen yabancı limanı (istihbaratla tanınan; mirror.js yalnız görünür koloniye b.liman koyar) taşımıyordu;
   misafirin yerel Commerce.boardOnceCap'i 0 → form "Uygun rota yok" diyordu, host aynı ilanı kabul ediyordu (yanlış negatif).
   Düzeltme: host mevcut 'mkt' görünümüne yalnız izleyicinin kendi sınırını (tek sayı, host'un kanonik hesabı) koyar; misafir bunu kullanır,
   yoksa null = "denetleniyor" (kesin ret yalnız host'tan); host İLAN VER'de yeniden denetler.
   B1 host görünümü cap = Commerce.boardOnceCap(izleyici); yalnız sayı, ek alan yok; C'nin görünümünde C'nin kendi sınırı (B'ninki değil)
   B2 borsa kapalıyken cap yok (eski görünüm aynen)
   B3 boardSpecIssue: null sınır kesin rota reddi üretmez; sayı sınırında eski metinler aynen (Uygun rota yok / en fazla N)
   B4 host yeniden denetler: rota yokken boardPost reddedilir; sınır altı ilan kabul edilir
   B5 yayın görünümü (pure(viewFor), publishTo ile aynı) salt okunur: Save8 baytları, RNG ve izleyicinin AI görüş önbelleği girdisi değişmez
   B6 aynı gün içinde host'un yerel değişikliği (limanın kapanması) bir sonraki görünümde: sınır 0 (hafıza yok)
   B7 gizlilik: görünümde yabancı liman / sistem kimliği / sahip listesi yok (yalnız cap sayısı eklenir)
   B8 host yayınının tembel sınır hesabı (görüş yalnız gerekince) Commerce.boardOnceCap ile her bakışta aynı (fikstür varyantları + doğal ulu/9 36 ay) */
const assert=require('assert/strict'),fs=require('fs'),path=require('path'),crypto=require('crypto');const {runtime}=require('./helpers/runtime');
const ROOT=process.env.STARS_ROOT?path.resolve(process.env.STARS_ROOT):path.resolve(__dirname,'..');let pass=0,fail=0;
function test(n,fn){try{fn();pass++;console.log('✓ '+n);}catch(e){fail++;console.log('✗ '+n+' — '+String(e&&e.message||e).split('\n')[0]);}}
const J=(h,x)=>JSON.parse(h.run('JSON.stringify('+x+')'));
/* host A = 0, misafir B = 1, misafir C = 3; B'nin limanı ile AI Z limanı aynı zincirde (B Z limanını İSTİHBARATLA tanır, görmez) */
function mpWorld({borsa=true}={}){const h=runtime({root:ROOT});let n=0;h.sb.out=[];h.sb.rand=k=>crypto.createHash('sha256').update(String(n++)).digest('hex').slice(0,k*2);
  h.run(fs.readFileSync(path.join(ROOT,'research/mp0/mp-core.js'),'utf8'));h.run(fs.readFileSync(path.join(ROOT,'research/mp6/mirror.js'),'utf8'));
  h.run(`var MP=StarsMP.createHost({roomId:'tsmb',random:rand,send:(c,t)=>out.push([c,t]),kick(){},lobby:{generate(s){setupGame({...CFG,...s});G.autoSave=false;return {ok:true}}}});MP.installGuards();MP.setCapacity(4);MP.configure({size:'orta',aiCount:5,seed:22});
    for(const [c,e]of [['B',1],['C',3]]){MP.onMessage(c,JSON.stringify({v:1,type:'hello',name:c}));MP.onMessage(c,JSON.stringify({v:1,type:'claim',empire:e}));MP.onMessage(c,JSON.stringify({v:1,type:'ready',value:true}));}
    if(!MP.start().ok)throw Error('start');var seq={};
    var A=G.emps[0],B=G.emps[1],C=G.emps[3],Z=G.emps.filter(o=>o.ai&&!o.dead&&!o.wild&&![0,1,3].includes(o.id))[0];
    for(const a of G.emps)for(const b of G.emps)if(a!==b){a.contact[b.id]=true;a.war[b.id]=false;a.ally[b.id]=false;a.rel[b.id]=60;(a.intel||={})[b.id]=0;if(a.embargo)delete a.embargo[b.id];if(a.pact)delete a.pact[b.id];}
    B.intel[Z.id]=2;
    for(const e of G.emps)for(const k of ['min','ene','ala','etk','yiy','tuk'])e.res[k]=Math.max(e.res[k]||0,2000);
    for(const s of G.sys)for(const p of s.planets)if(p.col&&p.col.b)p.col.b.liman=0;
    const tpl=JSON.parse(JSON.stringify(G.sys.flatMap(s=>s.planets).find(p=>p.col).col));
    const free=G.sys.filter(s=>s.planets.length&&!s.planets.some(p=>p.col)&&s.owner<0).slice(0,4);if(free.length<4)throw Error('fikstür');
    const ids=new Set(free.map(s=>s.id));for(const s of G.sys)s.lanes=s.lanes.filter(x=>!ids.has(x));
    free.forEach((s,i)=>{s.lanes=[];s.x=-40000+i*90;s.y=-40000;s.cr=0;s.seen=[B.id,C.id,Z.id];s.surv=[];});for(let i=0;i<3;i++){free[i].lanes.push(free[i+1].id);free[i+1].lanes.push(free[i].id);}
    function port(e,s,pop){const p=s.planets[0];p.owner=e.id;p.col=JSON.parse(JSON.stringify(tpl));p.col.e=e.id;p.col.b={liman:1};p.col.pop=pop;p.col.q=[];e.colonies.push({s:s.id,p:0});s.owner=e.id;}
    port(B,free[0],1500);port(Z,free[3],1500);var FX={bp:free[0].id,zp:free[3].id,z:Z.id};
    if(${borsa})G.council={name:'Test Konseyi',founder:0,members:G.emps.filter(e=>!e.dead).map(e=>e.id),laws:{borsaKur:true},targeted:{},treasury:0,president:0,termStart:G.day,terms:{0:1},voteIn:12,vote:null,dead:false};
    if(typeof updateVision==='function')updateVision();Commerce.state();`);return h;}
function cmd(h,c,x){const n=h.sb.out.length,s=h.run(`seq['${c}']=(seq['${c}']||0)+1`);h.sb.message=JSON.stringify({v:1,type:'cmd',seq:s,cid:'tsmb'+c+String(s).padStart(6,'0'),cmd:x});h.run(`MP.onMessage('${c}',message)`);
  return h.sb.out.slice(n).map(([to,t])=>({to,...JSON.parse(t)})).find(m=>m.to===c&&m.type==='result');}

test('B1 host görünümü: cap = Commerce.boardOnceCap(izleyici), tek sayı; C görünümü kendi sınırı (B\'ninki değil); B Z limanını görmüyor ama tanıyor',()=>{
  const h=mpWorld();const r=J(h,`(()=>{const vb=MP.viewFor(B).mkt,vc=MP.viewFor(C).mkt;return {vb,vc,capB:Commerce.boardOnceCap(B),capC:Commerce.boardOnceCap(C),
    vis:aiView(B).ctx.visible.has(FX.zp),ident:Commerce.identifiedPort(B,G.sys[FX.zp],Z)};})()`);
  assert.equal(r.vis,false,'Z limanı B\'nin görüşünde değil');assert.equal(r.ident,true,'B Z limanını istihbaratla tanır');
  assert(r.capB>=900,'host sınırı '+r.capB);assert.equal(r.vb.cap,r.capB,'B görünümü host sınırı');assert.equal(r.vc.cap,r.capC,'C görünümü kendi sınırı');assert.notEqual(r.vc.cap,r.vb.cap);
  assert.equal(typeof r.vb.cap,'number');});

test('B2 borsa kapalıyken mkt görünümünde cap yok (eski biçim aynen)',()=>{
  const h=mpWorld({borsa:false});const v=J(h,`MP.viewFor(B).mkt`);assert.equal('cap' in v,false,JSON.stringify(v));assert.deepEqual(Object.keys(v).sort(),['fee','mul','open'].filter(k=>k in v).sort());});

test('B3 boardSpecIssue: null sınır kesin rota reddi vermez; sayı sınırında eski metinler aynen',()=>{
  const h=mpWorld();const r=J(h,`(()=>{const sp=v=>Commerce.boardNorm({side:'sell',r:'ene',v,mode:'once',price:{r:'etk',v:5}});
    const real=Commerce.boardOnceCap;const ok=Commerce.boardSpecIssue(B,sp(900)),over=Commerce.boardSpecIssue(B,sp(1000));
    Commerce.boardOnceCap=()=>null;const unk=Commerce.boardSpecIssue(B,sp(900));Commerce.boardOnceCap=()=>0;const none=Commerce.boardSpecIssue(B,sp(900));
    Commerce.boardOnceCap=()=>100;const cap100=Commerce.boardSpecIssue(B,sp(900));Commerce.boardOnceCap=real;return {ok,over,unk,none,cap100,cap:real.call(Commerce,B)};})()`);
  assert.equal(r.ok,null,'sınır altı uygun');assert.equal(r.unk,null,'null sınır: kesin ret yok');
  assert.match(String(r.none),/Uygun rota yok/,'0: eski metin');assert.match(String(r.cap100),/en fazla 100/,'sayı: eski metin');
  if(r.cap<1000)assert.match(String(r.over),/en fazla/);});

test('B4 host yeniden denetler: rota yokken boardPost reddedilir; sınır altı ilan kabul edilir (misafir komut yolu)',()=>{
  const h=mpWorld();const ok=cmd(h,'B',{kind:'board',op:'post',spec:{side:'sell',r:'ene',v:900,mode:'once',days:60,price:{r:'etk',v:5}}});
  assert.equal(ok.status,'ok',JSON.stringify(ok));
  h.run(`G.sys[FX.zp].planets[0].col.b.liman=0;Commerce.memoReset&&Commerce.memoReset();`);
  const no=cmd(h,'B',{kind:'board',op:'post',spec:{side:'sell',r:'ene',v:900,mode:'once',days:60,price:{r:'etk',v:5}}});assert.notEqual(no.status,'ok');
  assert.match(JSON.stringify(no),/Uygun rota yok/);});

test('B5 yayın görünümü (pure(viewFor), publishTo ile aynı) salt okunur: Save8 baytları, RNG ve AI görüş önbelleği (B girdisi) değişmez',()=>{
  const h=mpWorld();const r=J(h,`(()=>{const s0=serialize(),r0=String(RND_STATE),had=AI_VIEW_CACHE.has(B),o=AI_VIEW_CACHE.get(B);
    /* mp-core publishTo ile aynı: pure(() => viewFor(e)) — "_" önekli motor önbellekleri geri konur (pure dışa açık değil; aynı kopya) */
    const pure=fn=>{const objs=[G,...G.emps,...G.fleets,...G.sys],saved=objs.map(o=>{const d={};for(const k of Object.keys(o))if(k[0]==='_')d[k]=Object.getOwnPropertyDescriptor(o,k);return d;});
      try{return fn();}finally{objs.forEach((o,i)=>{const d=saved[i];for(const k of Object.keys(o))if(k[0]==='_'&&!(k in d))delete o[k];for(const k in d)Object.defineProperty(o,k,d[k]);});}};
    let sent=0;for(let i=0;i<3;i++){pure(()=>MP.viewFor(B));pure(()=>MP.viewFor(C));sent++;}const s1=serialize();const noCache=!had&&!AI_VIEW_CACHE.has(B);
    aiView(B);const o2=AI_VIEW_CACHE.get(B);pure(()=>MP.viewFor(B));const kept=AI_VIEW_CACHE.get(B)===o2;
    return {same:s0===s1,rng:r0===String(RND_STATE),had,kept,sent,noCache};})()`);
  assert(r.same,'Save8 aynı');assert(r.rng,'RNG aynı');assert(r.kept,'var olan önbellek girdisi aynen geri konur');if(!r.had)assert(r.noCache,'önbellekte olmayan girdi yayından sonra da yok');});

test('B6 aynı gün içinde host\'un yerel değişikliği bir sonraki görünümde (hafıza yok): Z limanı kapanınca sınır 0',()=>{
  const h=mpWorld();const a=J(h,`MP.viewFor(B).mkt.cap`);h.run(`G.sys[FX.zp].planets[0].col.b.liman=0;`);const b=J(h,`MP.viewFor(B).mkt.cap`);
  assert(a>0);assert.equal(b,0);});

test('B7 gizlilik: yalnız ortak kur ve oyuncunun hacim kotası; mkt görünümünde yabancı liman yok',()=>{
  const h=mpWorld();const v=J(h,`MP.viewFor(B).mkt`);const keys=Object.keys(v).filter(k=>!['open','fee','mul','board','cap','instantSeq','instantLeft'].includes(k));
  assert.deepEqual(keys,[]);assert.equal(v.instantSeq,0);assert.equal(v.instantLeft,1800);const raw=JSON.stringify({...v,board:undefined});const zp=J(h,'FX.zp');
  assert(!new RegExp('[^0-9]'+zp+'[^0-9]').test(raw.replace(/"(?:cap|instantSeq|instantLeft)":\d+/g,'')),'Z limanı kimliği görünümde yok: '+raw.slice(0,200));});

test('B8 yayın sınırı (tembel sıra) = Commerce.boardOnceCap: fikstür varyantları (istihbarat 2 / 0 görünmez / 0 görünür) + doğal ulu/9 36 ay, her devlet bakışı',()=>{
  const h=mpWorld();const r=J(h,`(()=>{const out=[];const cmp=(l,e)=>{const v=MP.viewFor(e).mkt.cap,d=Commerce.boardOnceCap(e);out.push({l,e:e.id,v,d});};
    cmp('intel2',B);B.intel[Z.id]=0;cmp('intel0-gizli',B);
    const f=G.fleets.find(x=>x.e===B.id&&x.ships.length);if(!f)throw Error('B filosu yok');f.sys=FX.zp;AI_VIEW_CACHE.delete(B);
    if(typeof updateVision==='function')updateVision();out.push({vis:aiView(B).ctx.visible.has(FX.zp)});AI_VIEW_CACHE.delete(B);cmp('intel0-gorunur',B);for(const e of G.emps)if(!e.dead&&!e.wild)cmp('hepsi',e);return out;})()`);
  for(const x of r)if('v' in x)assert.equal(x.v,x.d,JSON.stringify(x));
  assert(r[0].v>=900,'intel 2: Z hattı '+r[0].v);assert.equal(r[1].v,0,'intel 0 + görünmez: 0');assert.equal(r[2].vis,true,'filo Z limanında: görünür');assert.equal(r[3].v,r[0].v,'intel 0 + görünür: görüş dalıyla aynı sınır');
  const n=runtime({root:ROOT});let k=0;n.sb.out=[];n.sb.rand=q=>crypto.createHash('sha256').update(String(k++)).digest('hex').slice(0,q*2);
  n.run(fs.readFileSync(path.join(ROOT,'research/mp0/mp-core.js'),'utf8'));
  n.run(`var MP=StarsMP.createHost({roomId:'tsm8',random:rand,send(){},kick(){},lobby:{generate(s){setupGame({...CFG,...s});G.autoSave=false;return {ok:true}}}});MP.installGuards();MP.setCapacity(4);MP.configure({size:'ulu',aiCount:9,seed:11});
    for(const [c,e]of [['B',1],['C',2]]){MP.onMessage(c,JSON.stringify({v:1,type:'hello',name:c}));MP.onMessage(c,JSON.stringify({v:1,type:'claim',empire:e}));MP.onMessage(c,JSON.stringify({v:1,type:'ready',value:true}));}
    if(!MP.start().ok)throw Error('start');G.autoSave=false;G.council={name:'T',founder:0,members:G.emps.filter(e=>!e.dead&&!e.wild).map(e=>e.id),laws:{borsaKur:true},targeted:{},treasury:0,president:0,termStart:G.day,terms:{0:1},voteIn:12,vote:null,dead:false};
    var res=[];for(let m=0;m<36;m++){const m0=Math.floor(G.day/30);while(Math.floor(G.day/30)<m0+1){const pm=Math.floor(G.day/30);G.day+=.5;dailyTick(.5);structTick(.5);colonyBuildTick(.5);if(Math.floor(G.day/30)>pm)monthTick();}
      if(m%6===5)for(const e of G.emps)if(!e.dead&&!e.wild)res.push([m,e.id,MP.viewFor(e).mkt.cap,Commerce.boardOnceCap(e)]);}`);
  const rows=JSON.parse(n.run('JSON.stringify(res)'));const bad=rows.filter(x=>x[2]!==x[3]);
  assert.equal(bad.length,0,'eşitsiz: '+JSON.stringify(bad.slice(0,5)));assert(rows.length>=30&&rows.some(x=>x[2]>0),'doğal dünyada pozitif sınır da sınandı: '+JSON.stringify(rows.slice(0,8)));});

test('B9 liman seçimi yalnız izleyicinin tanıdığı limanı taşır; ambargo kullanımı durdurur',()=>{
  const h=mpWorld();
  const r=J(h,`(()=>{const get=e=>{
     const peer=MP.state.players.get(MP.state.slots.get(e.id));peer.ui='stars';peer.lastMirror=null;
     MP.publishTo(peer,MP.state.worldRevision);return peer.lastMirror.emps[0].mpTradePorts||{};
    };
    const hostVisible=aiView(B).ctx.visible.has(FX.zp);
    get(B);get(C);
    const before=serialize(),rng=RND_STATE,bm=get(B),cm=get(C),saved=before===serialize()&&rng===RND_STATE;
    (B.embargo||={})[Z.id]=G.day+60;const blocked=get(B);
    return {bm,cm,blocked,saved,hostVisible,...FX};})()`);
  console.log(JSON.stringify(r));assert.equal(r.hostVisible,false);assert.deepEqual(r.bm[r.z].ids,[r.zp]);
  assert.equal(r.cm[r.z],undefined);assert.equal(r.saved,true);
  assert.deepEqual(r.blocked[r.z].ids,[]);assert.match(r.blocked[r.z].why,/ambargo/i);
});

console.log('GEÇEN: '+pass+' KALAN: '+fail);process.exitCode=fail?1:0;
