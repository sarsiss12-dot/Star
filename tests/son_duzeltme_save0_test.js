'use strict';
/* SON-DÜZELTME-SAVE0 P1 — canlı görüş (G.vis / G._sensorVision) Save8 yükleme eşdeğerliği. Kontrollü fikstür (doğal kampanya değil):
   tests/fixtures/96h9/seed11-month66-siege.save. STARS_ROOT=<kök> (K0 c10b7b6f'de V1/V2/V3 FAIL beklenir: görüş aylık anlık görüntü). */
const assert=require('node:assert/strict'),fs=require('node:fs'),path=require('node:path'),crypto=require('node:crypto');
const {runtime}=require('./helpers/runtime');
const ROOT=process.env.STARS_ROOT?path.resolve(process.env.STARS_ROOT):path.resolve(__dirname,'..');
const SAVE=fs.readFileSync(path.join(__dirname,'fixtures/96h9/seed11-month66-siege.save'),'utf8');
const HALF='(function(){const m=Math.floor(G.day/30);G.day+=.5;dailyTick(.5);structTick(.5);colonyBuildTick(.5);autoExploreTick();if(Math.floor(G.day/30)>m)monthTick();})()';
let pass=0,fail=0;
function test(n,fn){try{const r=fn();pass++;console.log('✓ '+n+(r?' · '+JSON.stringify(r):''));}catch(e){fail++;console.log('✗ '+n+' — '+String(e&&e.message||e).split('\n')[0]);}}
const sha=s=>crypto.createHash('sha256').update(s).digest('hex').slice(0,16);
const open=raw=>{const h=runtime({root:ROOT});h.sb.raw=raw;assert.equal(h.run('deserialize(raw)'),true);h.run('G.autoSave=false;G.speed=0;');return h;};
const live=(h,x,ai)=>JSON.parse(h.run(`JSON.stringify({vis:[...G.vis].sort((a,b)=>a-b),share:[...(G._sensorVision||new Map()).keys()].sort(),x:pVis(G.sys[${x}]),port:Commerce.identifiedPort(G.p,G.sys[${x}],G.emps[${ai}])})`));
const disc=h=>sha(h.run('JSON.stringify({s:G.sys.map(s=>[s.seen,s.nativeChart||null,s.surv]),h:G.p.mapHabitats||null})'));
/* Ay ortası filo varışı: filo 1, 6 → 39; X=24 yalnız varıştan sonra görüşte. X daha önce haritalanmış (kontrollü). */
function arrive(){const N=open(SAVE);N.run('if(!G.sys[24].seen.includes(0))G.sys[24].seen.push(0);orderMove(G.fleets.find(f=>f.id===1),39);');
 let i=0;while(i<40&&!N.run('(()=>{const f=G.fleets.find(f=>f.id===1);return f.sys===39&&!f.mv;})()')){N.run(HALF);i++;}
 assert.equal(N.run('G.day%30!==0'),true,'ay ortası');return N;}
const NEWS=`(()=>{GalacticNews.emit({category:'territory',empires:[1],system:24,title:'SAVE0',key:'save0:x'});const st=GalacticNews.state();return JSON.stringify({k:st.records.some(r=>r.key==='save0:x'),h:st.hidden.some(r=>r.key==='save0:x')});})()`;
test('V1 · ay ortası filo varışı: N / R / R2 canlı görüş, paylaşım görüşü, liman tanıma ve aynı tikte haber kaydı eşit',()=>{
 const N=arrive(),raw=N.run('serialize()'),R=open(raw),R2=open(R.run('serialize()'));
 const n=live(N,24,1);assert.equal(n.x,true,'X varıştan sonra canlı görüşte');
 assert.deepEqual(live(R,24,1),n);assert.deepEqual(live(R2,24,1),n);
 const a=N.run(NEWS),b=R.run(NEWS),c=R2.run(NEWS);assert.equal(a,b);assert.equal(a,c);assert.equal(JSON.parse(a).k,true);
 return {day:N.run('G.day'),vis:n.vis.length,news:JSON.parse(a)};
});
test('V2 · kayıttan sonra ay sonu + 1 ay: her yarım gün N / R Save8 ve RNG birebir',()=>{
 const N=arrive(),R=open(N.run('serialize()'));N.run(NEWS);R.run(NEWS);const m=N.run('Math.floor(G.day/30)');let k=0;
 while(N.run('Math.floor(G.day/30)')<m+2){N.run(HALF);R.run(HALF);k++;assert.equal(sha(N.run('serialize()')),sha(R.run('serialize()')),'yarım gün '+k);assert.equal(N.run('RND_STATE'),R.run('RND_STATE'));}
 return {half:k,day:N.run('G.day')};
});
test('V3 · ay ortası Sensör Dizisi (dört sıçrama) ve paylaşım iptali canlı görüşe adımda yansır, R ile eşit',()=>{
 const N=open(SAVE);
 // kontrollü: oyuncunun bir sisteminde kurulu dizi; mevcut motor kuralı (sensorRangeVision) referans
 const s=+N.run('G.sys.find(s=>s.owner===0&&!s.nebulaS).id');N.run(`G.sys[${s}].built={...(G.sys[${s}].built||{}),sensor:0};`);N.run(HALF);
 const want=N.run(`JSON.stringify([...G.vis].sort((a,b)=>a-b))`),ref=N.run(`(()=>{const v=new Set(G.vis);const t=new Set(sensorRangeVision([[${s},1+(G.p.mods.sensor|0)+SENSOR_ARRAY_BONUS]]));return [...t].every(id=>v.has(id));})()`);
 assert.equal(ref,true,'dizi kapsamı (1+3+sensor) canlı görüşte');assert.deepEqual(live(open(N.run('serialize()')),24,1).vis,JSON.parse(want));
 const ai=+N.run('G.emps.find(e=>e.ai&&!e.dead&&!e.wild&&!G.p.war[e.id]&&!e.war[0]).id');
 N.run(`G.p.visionFrom=G.p.visionFrom||{};G.p.visionFrom[${ai}]=true;`);N.run(HALF);
 assert.equal(N.run(`G._sensorVision.has(${ai})`),true,'paylaşım adımda');assert.deepEqual(live(open(N.run('serialize()')),24,1).share,live(N,24,1).share);
 N.run(`delete G.p.visionFrom[${ai}];`);N.run(HALF);assert.equal(N.run(`G._sensorVision.has(${ai})`),false,'iptal adımda');
 assert.deepEqual(live(open(N.run('serialize()')),24,1),live(N,24,1));
 return {sensorSys:s,ai,day:N.run('G.day')};
});
test('V4 · tazeleme yalnız görünüm: keşif alanları (seen / nativeChart / surv / mapHabitats), Save8 ve RNG değişmez; MP sarmalayıcısı çağrılmaz',()=>{
 const N=arrive();const d0=disc(N),s0=sha(N.run('serialize()')),r0=N.run('RND_STATE');
 N.run('VISION_KEY=null;visionSync();');assert.equal(disc(N),d0);assert.equal(sha(N.run('serialize()')),s0);assert.equal(N.run('RND_STATE'),r0);
 // MP host sarmalayıcısının yerine sayaç: ay ortası adım tazelemesi küresel updateVision'ı çağırmaz
 N.run('globalThis.__uv=0;{const u0=updateVision;updateVision=function(){globalThis.__uv++;return u0.apply(this,arguments);};}');
 N.run('orderMove(G.fleets.find(f=>f.id===1),6);');let k=0;const m=N.run('Math.floor(G.day/30)');
 while(k<6&&N.run('Math.floor(G.day/30)')===m){N.run(HALF);k++;}
 const moved=N.run('G.fleets.find(f=>f.id===1).sys!==39||!!G.fleets.find(f=>f.id===1).mv');
 assert.equal(N.run('globalThis.__uv'),0,'küresel updateVision ay ortasında çağrılmadı');
 return {half:k,moved,uv:N.run('globalThis.__uv')};
});
test('V5 · değişmeyen girdide BFS yok (anahtar eşit → visionSync false)',()=>{
 const N=open(SAVE);N.run(HALF);assert.equal(N.run('visionSync()'),false);const v=N.run('G.vis');N.run('visionSync()');assert.equal(N.run('G.vis')===v,true);
});
console.log('GEÇEN: '+pass+' KALAN: '+fail);process.exitCode=fail?1:0;
