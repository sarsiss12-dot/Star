'use strict';
/* SAVUNMA-BORSA-V1 · borsa AI kuralları. node tests/savunma-borsa-v1-borsa.cjs [kayıt.gz ...]
   1–5 küçük fikstür; 6 verilen gerçek kayıtlarda erişim süzgecinin gerek koşul olduğu (route() bulan çift asla elenmez). */
const assert=require('node:assert/strict');
const fs=require('node:fs');
const {gunzipSync}=require('node:zlib');
const {fresh}=require('./helpers/dispatch-fixture');
const {setup}=require('./helpers/96a-fixture');
const {harness}=require('./helpers/95e-fixture');
const {runtime}=require('./helpers/runtime');
const {test,end}=harness();
const root=process.env.STARS_ROOT;
const J=(h,s)=>JSON.parse(h.run('JSON.stringify('+s+')'));
function world(){
 const h=fresh(0,root);h.run(setup);
 h.run(`G.cfg.strategic=true;G.autoSave=false;
 G.council={name:'Sınama',founder:0,members:G.emps.map(e=>e.id),laws:{borsaKur:true},targeted:{},treasury:0,president:0,termStart:G.day,terms:{0:1},voteIn:12,vote:null,dead:false};
 for(const e of G.emps){Object.assign(e.res,{ene:5000,min:5000,ala:5000,yiy:5000,tuk:5000,etk:500});Object.assign(e.inc,{ene:25,min:25,ala:25,yiy:25,tuk:25});}
 for(const id of [0,3]){G.sys[id].planets[0].col.pop=180;G.sys[id].planets[0].col.b.liman=5;}
 EconomyLedger.start();`);
 return h;
}
test('1 · talep ekonominin ölçeğiyle büyür; yüksek stokta ve gelen kargoda büyümez',()=>{
 const h=world(),r=J(h,`(()=>{const D=(stock,net,need,inc)=>Commerce.boardAiDemand({stock,net,need},inc);
  return {small:D(20,30,17,0),big:D(200,400,0,0),incoming:D(200,400,0,150),rich:D(5000,400,0,0),covered:D(0,-20,40,60)};})()`);
 assert.deepEqual(r,{small:17,big:200,incoming:50,rich:0,covered:0});
});
test('2 · AI başına 30 günlük rota payı üç eşit tura bölünür; ilan taslağı en çok yarısını harcar',()=>{
 const h=world(),r=J(h,`(()=>{const f=Commerce.boardAiFeasible,seen=[];Commerce.boardAiFeasible=function(a,s,b){seen.push(b.routes);return f.apply(this,arguments);};
  const a=G.emps[1];a.res.ala=0;a.inc.ala=-30;const b={routes:16};Commerce.boardAiTick(a,b);return {seen,left:b.routes,K:Commerce.boardAiCfg.routes};})()`);
 assert.equal(r.K,48);assert.ok(r.seen.length>=1);assert.ok(r.seen.every(n=>n<=8),JSON.stringify(r));assert.ok(r.left>=8,'teklif aşamasına en az yarısı kalır');
});
test('3 · aylık alım üretim ölçeğinde açılır, karşılık aylık ihracat payını aşmaz; açılışta stok değişmez',()=>{
 const h=world(),r=J(h,`(()=>{const a=G.emps[1];Object.assign(a.res,{ene:9000,ala:20,min:500,yiy:500,tuk:500});Object.assign(a.inc,{ene:300,ala:160,min:0,yiy:0,tuk:0});
  const A=Commerce.aiBalance(a),before=JSON.stringify(G.emps.map(e=>e.res)),rng=RND_STATE;Commerce.boardAiTick(a,{routes:48});
  const L=G.market.board.list.find(L=>L.by===a.id);return {L:L&&{side:L.side,r:L.r,v:L.v,mode:L.mode,months:L.months,price:L.price},exp:A.ene.export,need:A.ala.need,same:before===JSON.stringify(G.emps.map(e=>e.res)),rng:rng===RND_STATE};})()`);
 console.log(JSON.stringify(r));
 assert.equal(r.L.mode,'monthly');assert.equal(r.L.side,'buy');assert.equal(r.L.r,'ala');assert.ok(r.L.v>r.need*2,'eski sabit açık (≤20/ay) yerine üretim ölçeği');
 assert.ok(!r.L.price||r.L.price.v<=r.exp);assert.equal(r.same,true);assert.equal(r.rng,true);
});
test('4 · önemsiz tek seferlik satış ilanı yok; aylık uygunsa aylık seçilir',()=>{
 const h=world(),r=J(h,`(()=>{const run=()=>{G.market&&(G.market.board.list=[]);const a=G.emps[1];a.aiTalk={};Commerce.boardAiTick(a,{routes:48});return (G.market?.board?.list||[]).filter(L=>L.by===a.id).map(L=>[L.mode,L.r,L.v]);};
  const a=G.emps[1],flat=()=>{for(const r of ['ene','min','ala','yiy','tuk'])a.inc[r]=0;};
  a.inc.ene=100;const monthly=run();flat();Object.assign(a.res,{ene:120,min:100,ala:120,yiy:80,tuk:80});const tiny=run();Object.assign(a.res,{ene:3000,min:500,ala:500,yiy:500,tuk:500});const once=run();return {monthly,tiny,once};})()`);
 console.log(JSON.stringify(r));
 assert.equal(r.monthly[0][0],'monthly');assert.deepEqual(r.tiny.filter(x=>x[0]==='once'&&x[2]<40),[]);assert.ok(r.once.some(x=>x[0]==='once'&&x[2]>=40));
});
test('5 · borsa kapalıyken tur hiç iş yapmaz; tur belleği dünyaya / kayda sızmaz',()=>{
 const h=world(),r=J(h,`(()=>{let ticks=0,routes=0;const t=Commerce.boardAiTick,p=Commerce.boardRouteInfo;Commerce.boardAiTick=function(){ticks++;return t.apply(this,arguments);};Commerce.boardRouteInfo=function(){routes++;return p.apply(this,arguments);};
  G.council.laws.borsaKur=false;const s=serialize();G.day=30;for(const d of [30,40,50]){G.day=d;Commerce.boardAiSchedule();}const closed=[ticks,routes];
  G.council.laws.borsaKur=true;G.day=60;Commerce.boardAiSchedule();return {closed,open:ticks,memo:Commerce._boardReach??null,leak:serialize().includes('_boardReach')};})()`);
 assert.deepEqual(r.closed,[0,0]);assert.ok(r.open>0);assert.equal(r.memo,null);assert.equal(r.leak,false);
});
for(const file of process.argv.slice(2))test('6 · erişim süzgeci gerek koşul: '+file.split('/').pop(),()=>{
 const raw=fs.readFileSync(file),h=runtime({root,processGlobal:true});globalThis.__save=(file.endsWith('.gz')?gunzipSync(raw):raw).toString('utf8');
 assert(h.run('deserialize(__save)'));
 const r=J(h,`(()=>{const out={pairs:0,kept:0,routed:0,missed:0},E=G.emps.filter(e=>!e.dead&&!e.wild&&!e.crisisSide&&Commerce.autoTerminals(e).length);Commerce._boardReach=new Map();
  for(const a of E)for(const b of E){if(a.id>=b.id)continue;const keep=new Set(Commerce.boardReachPairs(a,b).map(x=>x.source+':'+x.target));
   const all=Commerce.autoTerminals(a).flatMap(s=>Commerce.autoTerminals(b).map(t=>({s,t,d:dist(G.sys[s],G.sys[t])}))).sort((x,y)=>x.d-y.d).slice(0,6);
   for(const x of all){out.pairs++;const k=keep.has(x.s+':'+x.t);if(k)out.kept++;if(Commerce.route(a,b,x.s,x.t,{volume:1})&&Commerce.route(b,a,x.t,x.s,{volume:1})){out.routed++;if(!k)out.missed++;}}}
  Commerce._boardReach=null;return out;})()`);
 process.stdout.write(JSON.stringify(r)+'\n');
 assert.equal(r.missed,0);assert.ok(r.routed>0);
});
end();
