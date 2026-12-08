'use strict';
/* LİMAN-HARİTA-SEÇİM.0 — haritadan seçilen açık liman çifti gerçek fiziksel kargo / hediye / konvoy işlemine bağlanır (Node, gerçek runtime + mp-core).
   E1  açık çift (s1 → s4) normalize maddede, rota planında, sözleşme imzasında ve konvoyda aynı; liman verilmeyen teklif eski otomatik seçimle (s1 → s3)
   E2  kötü girdiler: tek kimlik, NaN, eksi, metin, bilinmeyen sistem, aynı sistem, başkasının limanı, alıcının bilinmeyen limanı → red + dünya baytları aynı
   E3  aynı yönde farklı / karışık çiftler reddedilir; aynı çiftte iki kaynak tek bacak çiftine iner; aynı kaynak + aynı çift toplanır
   E4  kapasite ve çatışma: seçilen hattın sefer kapasitesi aşılırsa / liman ablukadaysa gerekçeyle red, sessiz başka çifte geçiş yok
   E5  hediye: açık çift konvoya iner; eksik çift reddedilir (kaynak düşmez); aynı teklif ikinci kez yürütülmez
   E6  encodeOffer (gelen kutusu / karşı teklif taslağı) liman çiftini korur; dealLabel çifti gösterir; Save8 → yükleme aynı sözleşme
   M1  MP: misafirin açık çiftli teklifi host'ta bekleyen teklife aynen girer, kabulde sözleşme / konvoy aynı çiftle; üçüncü tarafın aynası sözleşmeyi görmez
   M2  MP kötü niyetli komut: fazla anahtar, tek kimlik, metin, eksi, aynı sistem, bilinmeyen liman → red, bekleyen teklif yok, dünya aynı
   M3  MP hediye komutu source/port: açık çift konvoya; eksik çift `bad`; aynı cid tekrarı tek sözleşme
   M4  MP paket doğrulaması (pkgItem) cargo liman çiftini kabul eder, yarım çifti reddeder
   K0 için: STARS_ROOT=<K0 kökü> — E1/E3/E5/M1/M3/M4 FAIL beklenir (liman alanı düşer / reddedilir). */
const assert=require('assert/strict'),fs=require('fs'),path=require('path'),crypto=require('crypto');
const ROOT=process.env.STARS_ROOT?path.resolve(process.env.STARS_ROOT):path.resolve(__dirname,'..');process.env.STARS_ROOT=ROOT;
const {cargoWorld}=require('./helpers/96a-fixture');const {runtime}=require('./helpers/runtime');
let pass=0,fail=0;
function test(n,fn){try{fn();pass++;console.log('✓ '+n);}catch(e){fail++;console.log('✗ '+n+' — '+String(e&&e.message||e).split('\n')[0]);}}
const J=(h,x)=>JSON.parse(h.run('JSON.stringify('+x+')'));
/* 96a fikstürü: oyuncu s0, s1; ortak s3, s4 (s0–s1–s2–s3–s4 zinciri); her liman nüfusu 120 */
function world(){const h=cargoWorld();h.run(`port(G.p,1);port(G.emps[1],4);for(let i=3;i<6;i++){G.sys[i].lanes.push(i+1);G.sys[i+1].lanes.push(i);}for(const id of [0,1,3,4])G.sys[id].planets[0].col.pop=120;G.p.res.min=G.p.res.ene=500;`);return h;}
const off=(give,want=[])=>`({from:0,to:1,give:${JSON.stringify(give)},want:${JSON.stringify(want)}})`;
const cg=(r,v,s,t)=>s===undefined?{t:'cargo',r,v}:{t:'cargo',r,v,source:s,target:t};

test('E1 açık çift normalize / rota / imza / konvoy boyunca korunur; çiftsiz teklif eski otomatik seçimi kullanır',()=>{
  const h=world();
  const auto=J(h,`Commerce.freightPlan(normalizeDeal(${off([cg('min',40)])})).legs.map(l=>[l.source,l.target])`);
  assert.deepEqual(auto,[[1,3]],'çiftsiz: otomatik en yakın çift');
  const n=J(h,`normalizeDeal(${off([cg('min',40,1,4)])}).give`);assert.deepEqual(n,[{t:'cargo',source:1,target:4,r:'min',v:40}],'normalize madde çifti taşır');
  const pl=J(h,`Commerce.freightPlan(normalizeDeal(${off([cg('min',40,1,4)])}),{proposal:true}).legs.map(l=>[l.source,l.target])`);assert.deepEqual(pl,[[1,4]],'rota planı seçilen çift');
  assert.equal(J(h,`dealQuote(${off([cg('min',40,1,4)])}).ok`),true);
  const min0=h.run('G.p.res.min');assert.equal(h.run(`executeDeal(${off([cg('min',40,1,4)])})`),true);
  const c=J(h,'G.commerce.contracts.map(c=>({sig:c.signature,legs:c.legs.map(l=>[l.source,l.target])}))');
  assert.equal(c.length,1);assert.deepEqual(c[0].legs,[[1,4]]);assert.ok(c[0].sig.includes('"source":1,"target":4'),'imza çifti içerir');
  h.run('advanceCargo(3)');const v=J(h,'G.commerce.convoys.map(v=>({s:v.source,t:v.target,r:v.route}))');
  assert.equal(v.length,1);assert.equal(v[0].s,1);assert.equal(v[0].t,4);assert.equal(v[0].r[0],1);assert.equal(v[0].r[v[0].r.length-1],4,'konvoy seçilen limandan seçilen limana');
  assert.ok(h.run('G.p.res.min')<=min0,'yük verenden düşer (anlık alıcıya yazılmaz)');});

test('E2 kötü liman girdileri reddedilir, dünya baytları aynı (tek kimlik, NaN, eksi, metin, bilinmeyen, aynı, yabancı, gizli)',()=>{
  const h=world();h.run('G.sys[4].seen=[1];G.sys[4].surv=[1];');   /* s4 oyuncunun bilmediği ortak limanı */
  const bad=[{t:'cargo',r:'min',v:40,source:1},{t:'cargo',r:'min',v:40,target:4},cg('min',40,NaN,4),cg('min',40,-1,4),cg('min',40,'1',4),cg('min',40,1,9999),cg('min',40,1,1),
    cg('min',40,3,4) /* çıkış ortağın limanı */,cg('min',40,1,0) /* varış oyuncunun limanı */,cg('min',40,1,4) /* gizli liman */,cg('min',40,2,3) /* s2 liman değil */];
  for(const it of bad){const s0=h.run('serialize()');const q=J(h,`dealQuote(${off([it])})`);const ok=h.run(`executeDeal(${off([it])})`);
    assert.equal(q.ok,false,'red: '+JSON.stringify(it));assert.ok(q.reasons.length&&q.reasons.every(x=>typeof x==='string'&&x.length),'görünür gerekçe');
    assert.equal(ok,false);assert.equal(h.run('serialize()')===s0,true,'dünya aynı: '+JSON.stringify(it));}
  assert.equal(J(h,'G.commerce.contracts.length'),0);});

test('E3 aynı yönde karışık / farklı çiftler red; aynı çiftte iki kaynak tek çift; aynı kaynak + çift toplanır',()=>{
  const h=world();h.run('G.p.res.ene=500;');
  assert.match(J(h,`dealQuote(${off([cg('min',10,1,4),cg('ene',10,0,3)])}).reasons`).join(' '),/tek liman çifti/);
  assert.match(J(h,`dealQuote(${off([cg('min',10,1,4),cg('ene',10)])}).reasons`).join(' '),/tek liman çifti/,'çiftli + çiftsiz karışık');
  const two=J(h,`normalizeDeal(${off([cg('min',10,1,4),cg('ene',10,1,4)])}).give`);assert.equal(two.length,2);
  const legs=J(h,`Commerce.freightPlan(normalizeDeal(${off([cg('min',10,1,4),cg('ene',10,1,4)])}),{proposal:true}).legs.map(l=>[l.r,l.source,l.target])`);
  assert.deepEqual(legs.map(l=>l.slice(1)),[[1,4],[1,4]]);
  const sum=J(h,`normalizeDeal(${off([cg('min',10,1,4),cg('min',15,1,4)])}).give`);assert.deepEqual(sum,[{t:'cargo',source:1,target:4,r:'min',v:25}],'aynı anahtar toplanır');
  /* iki yön bağımsız: oyuncu → ortak (1→4), ortak → oyuncu (3→0) */
  h.run('G.emps[1].res.ene=500;');const bi=J(h,`Commerce.freightPlan(normalizeDeal(${off([cg('min',10,1,4)],[cg('ene',10,3,0)])}),{proposal:true}).legs.map(l=>[l.source,l.target])`);
  assert.deepEqual(bi,[[1,4],[3,0]],'iki yön kendi çifti');});

test('E4 seçilen hat kapasitesi / abluka → gerekçeli red, başka çifte sessiz geçiş yok',()=>{
  const h=world();const cap=h.run('routeVolume(G.p,1,4)');assert.ok(cap>0);h.run('G.p.res.min=100000;');
  const q=J(h,`dealQuote(${off([cg('min',Math.floor(cap)+1,1,4)])})`);assert.equal(q.ok,false);assert.match(q.reasons.join(' '),/kapasitesi/);
  h.run('G.sys[4].cr=2;');const q2=J(h,`dealQuote(${off([cg('min',10,1,4)])})`);assert.equal(q2.ok,false);assert.match(q2.reasons.join(' '),/çatışma|abluka/);
  assert.equal(J(h,`dealQuote(${off([cg('min',10,0,3)])}).ok`),true,'başka açık çift geçerli (sistem 4 ablukada)');
  assert.equal(J(h,'G.commerce.contracts.length'),0);});

test('E5 hediye: açık çift konvoya iner; eksik çift red (kaynak düşmez); aynı hediye ikinci kez imzalanmaz',()=>{
  const h=world();const ene0=h.run('G.p.res.ene');
  assert.deepEqual(J(h,`Commerce.sendGift(G.p,G.emps[1],'ene',30,{source:0})`),{ok:false,why:'Hediye için çıkış ve varış limanı birlikte seçilmeli'});
  assert.equal(J(h,`Commerce.sendGift(G.p,G.emps[1],'ene',30,'0-3')`).ok,false,'nesne olmayan çift');
  assert.equal(h.run('G.p.res.ene'),ene0);assert.equal(J(h,'G.commerce.contracts.length'),0);
  assert.deepEqual(J(h,`Commerce.sendGift(G.p,G.emps[1],'ene',30,{source:0,target:4})`),{ok:true});
  const c=J(h,'G.commerce.contracts.map(c=>c.legs.map(l=>[l.source,l.target]))');assert.deepEqual(c,[[[0,4]]]);
  const again=J(h,`Commerce.sendGift(G.p,G.emps[1],'ene',30,{source:0,target:4})`);assert.equal(again.ok,false,'aynı hediye zaten imzalandı');
  assert.equal(J(h,'G.commerce.contracts.length'),1);
  assert.equal(J(h,`Commerce.sendGift(G.p,G.emps[1],'min',30)`).ok,true,'çiftsiz hediye eski otomatik yol');});

test('E6 encodeOffer çifti korur, dealLabel gösterir; Save8 kaydı yükleme sonrası aynı sözleşme / konvoy',()=>{
  const h=world();const enc=J(h,`encodeOffer(${off([cg('min',40,1,4)])}).give`);assert.equal(enc[0].source,1);assert.equal(enc[0].target,4);
  const lab=h.run(`dealLabel(${JSON.stringify(cg('min',40,1,4))})`);assert.ok(lab.includes('⚓')&&lab.includes(h.run('G.sys[1].name'))&&lab.includes(h.run('G.sys[4].name')),lab);
  const plain=h.run(`dealLabel(${JSON.stringify(cg('min',40))})`);assert.ok(!plain.includes('⚓'),'çiftsiz etiket değişmedi');
  h.run(`executeDeal(${off([cg('min',40,1,4)])});advanceCargo(3);var sv=serialize();`);
  const g=world();g.sb.sv=h.run('sv');assert.equal(g.run('deserialize(sv)'),true);
  assert.equal(g.run('JSON.stringify(G.commerce)'),h.run('JSON.stringify(G.commerce)'),'sözleşme / konvoy kayıttan aynen');
  assert.equal(J(g,'G.commerce.contracts[0].legs[0].target'),4);});

test('E7 6 sıçrama aktarmayla; aktarma limanı yoksa gerekçeli red (otomatiğe düşmez); ambargo / savaş red',()=>{
  const h=world();h.run('for(let i=6;i<8;i++){G.sys[i].lanes.push(i+1);G.sys[i+1].lanes.push(i);}port(G.emps[1],6);G.sys[6].planets[0].col.pop=120;');
  const q=J(h,`dealQuote(${off([cg('min',20,0,6)])})`);assert.equal(q.ok,true,JSON.stringify(q.reasons));
  assert.deepEqual(J(h,`Commerce.freightPlan(normalizeDeal(${off([cg('min',20,0,6)])}),{proposal:true}).legs.map(l=>[l.source,l.target])`),[[0,6]],'6 sıçrama: seçilen uçlar, aktarma içte');
  h.run('for(const id of [1,3,4])G.sys[id].planets[0].col.b.liman=0;');const s0=h.run('serialize()');
  const r=J(h,`dealQuote(${off([cg('min',20,0,6)])})`);assert.equal(r.ok,false);assert.match(r.reasons.join(' '),/beş sıçramalık etaplarla/);
  assert.equal(h.run(`executeDeal(${off([cg('min',20,0,6)])})`),false);assert.equal(h.run('serialize()')===s0,true,'red yan etkisiz');
  const e=world();e.run('G.p.embargo[1]=true;');assert.match(J(e,`dealQuote(${off([cg('min',20,1,4)])}).reasons`).join(' '),/Ambargo/);
  const w=world();w.run('G.p.war[1]=G.emps[1].war[0]=true;delete G.p.pact[1];delete G.emps[1].pact[0];');assert.match(J(w,`dealQuote(${off([cg('min',20,1,4)])}).reasons`).join(' '),/Savaş/);});

test('E8 TOCTOU: önizleme geçerliyken varış limanı kaybolursa onayda red, başka limana sessiz geçiş yok',()=>{
  const h=world();assert.equal(J(h,`dealQuote(${off([cg('min',20,1,4)])}).ok`),true);
  h.run('G.sys[4].planets[0].col.b.liman=0;');const s0=h.run('serialize()');
  assert.equal(h.run(`executeDeal(${off([cg('min',20,1,4)])})`),false);assert.match(J(h,`dealQuote(${off([cg('min',20,1,4)])}).reasons`).join(' '),/varış limanı/);
  assert.equal(h.run('serialize()')===s0,true);assert.equal(J(h,'G.commerce.contracts.length'),0,'otomatik s3 limanına düşmedi');
  /* hediye de aynı */
  assert.equal(J(h,`Commerce.sendGift(G.p,G.emps[1],'ene',20,{source:0,target:4})`).ok,false);assert.equal(J(h,'G.commerce.contracts.length'),0);});

test('E9 düzenli iki yönlü sözleşme (freight) otomatik olmayan çift: sözleşme bacakları ve iki konvoy seçilen limanlarda; stratejik kargo açık çiftle',()=>{
  const h=world();const fr=`({from:0,to:1,give:[{t:'freight',r:'min',v:12,source:1,target:4,every:30,months:6}],want:[{t:'freight',r:'ene',v:8,source:4,target:1,every:30,months:6}]})`;
  assert.equal(h.run(`executeDeal(${fr})`),true);assert.deepEqual(J(h,'G.commerce.contracts.map(c=>c.legs.map(l=>[l.source,l.target]))'),[[[1,4],[4,1]]]);
  h.run('advanceCargo(40)');const v=J(h,'G.commerce.convoys.map(v=>[v.e,v.source,v.target])');assert.deepEqual(v.sort(),[[0,1,4],[1,4,1]]);
  const g=world();g.run('G.cfg.strategic=true;G.p.res.nul=10;');assert.equal(g.run(`executeDeal(${off([cg('nul',4,1,4)])})`),true);
  assert.deepEqual(J(g,'G.commerce.contracts.map(c=>c.legs.map(l=>[l.r,l.source,l.target]))'),[[['nul',1,4]]]);});

/* MP: host = 0 (insan), misafir B = 1, misafir C = 3; ayrılmış 6 sistemlik zincir; B limanları z0,z1; C limanları z3,z4; Z = AI gözlemci */
function mpWorld(){const h=runtime({root:ROOT});let n=0;h.sb.out=[];h.sb.rand=k=>crypto.createHash('sha256').update(String(n++)).digest('hex').slice(0,k*2);
  h.run(fs.readFileSync(path.join(ROOT,'research/mp0/mp-core.js'),'utf8'));h.run(fs.readFileSync(path.join(ROOT,'research/mp6/mirror.js'),'utf8'));
  h.run(`var MP=StarsMP.createHost({roomId:'lhs0',random:rand,send:(c,t)=>out.push([c,t]),kick(){},lobby:{generate(s){setupGame({...CFG,...s});G.autoSave=false;return {ok:true}}}});MP.installGuards();MP.setCapacity(4);MP.configure({size:'orta',aiCount:5,seed:22});
    for(const [c,e]of [['B',1],['C',3]]){MP.onMessage(c,JSON.stringify({v:1,type:'hello',name:c}));MP.onMessage(c,JSON.stringify({v:1,type:'claim',empire:e}));MP.onMessage(c,JSON.stringify({v:1,type:'ready',value:true}));}
    if(!MP.start().ok)throw Error('start');var seq={};
    var A=G.emps[0],B=G.emps[1],C=G.emps[3],Z=G.emps.find(o=>o.ai&&!o.dead&&!o.wild&&![0,1,3].includes(o.id));
    for(const a of G.emps)for(const b of G.emps)if(a!==b){a.contact[b.id]=true;a.war[b.id]=false;a.ally[b.id]=false;a.rel[b.id]=80;(a.intel||={})[b.id]=3;(a.mem||={})[b.id]=[{v:80,d:G.day,k:'t'}];if(a.nap)delete a.nap[b.id];if(a.embargo)delete a.embargo[b.id];}
    (B.pact||={})[C.id]=(C.pact||={})[B.id]=true;for(const e of [B,C])for(const k of ['min','ene','ala','etk'])e.res[k]=2000;
    const tpl=JSON.parse(JSON.stringify(G.sys.flatMap(s=>s.planets).find(p=>p.col).col));
    const free=G.sys.filter(s=>s.planets.length&&!s.planets.some(p=>p.col)&&s.owner<0).slice(0,6);if(free.length<6)throw Error('fikstür');
    const ids=new Set(free.map(s=>s.id));for(const s of G.sys)s.lanes=s.lanes.filter(x=>!ids.has(x));
    free.forEach((s,i)=>{s.lanes=[];s.x=-40000+i*90;s.y=-40000;s.cr=0;s.seen=[B.id,C.id];s.surv=s.seen.slice();});for(let i=0;i<5;i++){free[i].lanes.push(free[i+1].id);free[i+1].lanes.push(free[i].id);}
    function port(e,s){const p=s.planets[0];p.owner=e.id;p.col=JSON.parse(JSON.stringify(tpl));p.col.e=e.id;p.col.b={liman:1};p.col.pop=200;p.col.q=[];e.colonies.push({s:s.id,p:0});s.owner=e.id;}
    port(B,free[0]);port(B,free[1]);port(C,free[3]);port(C,free[4]);var S=free.map(s=>s.id);Commerce.state();`);return h;}
function cmd(h,c,x,cid){const n=h.sb.out.length,s=h.run(`seq['${c}']=(seq['${c}']||0)+1`);h.sb.message=JSON.stringify({v:1,type:'cmd',seq:s,cid:cid||'lhs'+c+String(s).padStart(6,'0'),cmd:x});h.run(`MP.onMessage('${c}',message)`);
  return h.sb.out.slice(n).map(([to,t])=>({to,...JSON.parse(t)})).find(m=>m.to===c&&m.type==='result');}
const SID=(h,i)=>+h.run(`S[${i}]`);
const pending=h=>+h.run('MP.dip.offers.filter(o=>o.status==="pending").length');

test('M1 MP: misafirin açık çiftli teklifi host\'ta aynen bekler; kabulde sözleşme / konvoy aynı çift; üçüncü taraf aynası görmez',()=>{
  const h=mpWorld();const s1=SID(h,1),s4=SID(h,4);
  const r=cmd(h,'B',{kind:'offer',to:3,give:[{t:'cargo',r:'min',v:40,source:s1,target:s4}],want:[]});assert.equal(r.status,'ok',JSON.stringify(r).slice(0,300));
  const of=J(h,'MP.dip.offers.filter(o=>o.status==="pending").map(o=>({id:o.id,give:o.give}))');assert.equal(of.length,1);assert.deepEqual(of[0].give,[{t:'cargo',r:'min',v:40,source:s1,target:s4}]);
  const a=cmd(h,'C',{kind:'respond',offer:of[0].id,action:'accept'});assert.equal(a.status,'ok',JSON.stringify(a).slice(0,300));
  assert.deepEqual(J(h,'G.commerce.contracts.map(c=>c.legs.map(l=>[l.e,l.source,l.target]))'),[[[1,s1,s4]]]);
  h.run('G.day+=3;Commerce.tick(3);');const v=J(h,'G.commerce.convoys.map(v=>[v.source,v.target])');assert.deepEqual(v,[[s1,s4]]);
  const mB=J(h,'StarsMirror.build(1,{cosmeticSeed:1,log:[],news:[]}).commerce.contracts.map(c=>c.legs.map(l=>[l.source,l.target]))');assert.deepEqual(mB,[[[s1,s4]]],'taraf kendi sözleşmesini görür');
  const mZ=J(h,'StarsMirror.build(Z.id,{cosmeticSeed:1,log:[],news:[]}).commerce');assert.equal(mZ.contracts.length,0,'üçüncü taraf sözleşmeyi görmez');assert.equal(mZ.convoys.length,0);});

test('M2 MP kötü niyetli kargo maddeleri reddedilir: bekleyen teklif yok, dünya aynı',()=>{
  const h=mpWorld();const s1=SID(h,1),s4=SID(h,4),s3=SID(h,3);const sv=h.run('serialize()');
  const bad=[{t:'cargo',r:'min',v:40,source:s1},{t:'cargo',r:'min',v:40,source:s1,target:s4,x:1},{t:'cargo',r:'min',v:40,source:String(s1),target:s4},{t:'cargo',r:'min',v:40,source:-1,target:s4},
    {t:'cargo',r:'min',v:40,source:s1,target:s1},{t:'cargo',r:'min',v:40,source:s1,target:1.5},{t:'cargo',r:'min',v:40,source:s3,target:s4},{t:'cargo',r:'min',v:40,source:s1,target:99999}];
  for(const it of bad){const r=cmd(h,'B',{kind:'offer',to:3,give:[it],want:[]});assert.notEqual(r.status,'ok','red: '+JSON.stringify(it));assert.equal(pending(h),0);}
  const q=cmd(h,'B',{kind:'quote',to:3,give:[{t:'cargo',r:'min',v:40,source:s3,target:s4}],want:[]});assert.equal(q.status,'ok');assert.equal(q.extra?.ok??q.extra?.quote?.ok,false,'quote salt okunur ve gerekçeli: '+JSON.stringify(q).slice(0,300));
  assert.equal(h.run('serialize()')===sv,true,'dünya baytları aynı');});

test('M3 MP hediye source/port: açık çift konvoya; eksik çift `bad`; aynı cid tekrarı tek sözleşme',()=>{
  const h=mpWorld();const s0=SID(h,0),s3=SID(h,3);const ene=h.run('B.res.ene');
  const half=cmd(h,'B',{kind:'gift',target:3,r:'ene',v:50,source:s0});assert.notEqual(half.status,'ok');assert.equal(h.run('G.commerce.contracts.length'),0);
  const same=cmd(h,'B',{kind:'gift',target:3,r:'ene',v:50,source:s0,port:s0});assert.notEqual(same.status,'ok');
  const g=cmd(h,'B',{kind:'gift',target:3,r:'ene',v:50,source:s0,port:s3},'lhsGIFT0001');assert.equal(g.status,'ok',JSON.stringify(g).slice(0,300));
  const dup=cmd(h,'B',{kind:'gift',target:3,r:'ene',v:50,source:s0,port:s3},'lhsGIFT0001');assert.equal(dup&&dup.status,g.status,'aynı cid önbellekten');
  assert.deepEqual(J(h,'G.commerce.contracts.map(c=>c.legs.map(l=>[l.source,l.target]))'),[[[s0,s3]]],'tek sözleşme, seçilen çift');
  assert.ok(h.run('B.res.ene')<=ene);});

test('M4 MP paket (Save8 → yeni oda): bekleyen açık çiftli teklif yeni host\'ta aynen, kabul tek sözleşme; pkgItem yarım çifti / fazla anahtarı reddeder',()=>{
  const h=mpWorld();const s1=SID(h,1),s4=SID(h,4);
  assert.equal(cmd(h,'B',{kind:'offer',to:3,give:[{t:'cargo',r:'min',v:40,source:s1,target:s4}],want:[]}).status,'ok');
  const pk=h.run('JSON.stringify(MP.snapshot({}).pkg)');
  const g=runtime({root:ROOT});let n=0;g.sb.out=[];g.sb.rand=k=>crypto.createHash('sha256').update('g'+String(n++)).digest('hex').slice(0,k*2);g.sb.T=pk;
  g.run(fs.readFileSync(path.join(ROOT,'research/mp0/mp-core.js'),'utf8'));g.run(fs.readFileSync(path.join(ROOT,'research/mp6/mirror.js'),'utf8'));
  /* paket öğesi kuralı: bütünlük özeti yeniden hesaplanmış kurcalanmış paketler */
  const tamper=it=>J(g,`(()=>{const p=JSON.parse(T);p.diplomacy.offers[0].give=[${JSON.stringify(it)}];const b={};for(const k of Object.keys(p))if(k!=='integrity')b[k]=p[k];b.save8=p.integrity.save8;
    p.integrity.body=StarsMP.sha256(StarsMP.canon(b));const v=StarsMP.validatePackage(p);return {ok:v.ok,why:v.why};})()`);
  assert.equal(tamper({t:'cargo',r:'min',v:40,source:s1,target:s4}).ok,true,'yeniden özetlenen geçerli paket');
  assert.equal(tamper({t:'cargo',r:'min',v:40,source:s1}).ok,false,'yarım çift');assert.equal(tamper({t:'cargo',r:'min',v:40,source:s1,target:s1}).ok,false,'aynı sistem');
  /* pilot olmayan kargoda fazla anahtar K0'da da paketten geçer (normalizeDeal yalnız bilinen alanları kopyalar); bu fazda değiştirilmedi */assert.equal(tamper({t:'cargo',r:'nul',v:4,source:s1,target:s4,x:1}).ok,false,'pilot kargoda fazla anahtar');
  const L=J(g,`(()=>{var V=StarsMP.validatePackage(T);if(!V.ok)return V;var LW=StarsMP.loadWorld(V.pkg);if(!LW.ok)return LW;globalThis.MP=StarsMP.createHost({roomId:'lhs1',random:rand,send:(c,t)=>out.push([c,t]),kick(){},lobby:{generate(){return {ok:false};}},resume:V.pkg});MP.installGuards();globalThis.seq={};return {ok:true};})()`);
  assert.equal(L.ok,true,JSON.stringify(L));
  const of=J(g,'MP.dip.offers.filter(o=>o.status==="pending").map(o=>({id:o.id,give:o.give}))');assert.deepEqual(of.map(o=>o.give),[[{t:'cargo',r:'min',v:40,source:s1,target:s4}]],'yeni odada aynı çift');
  /* yeni odada misafirlerin dönüşü testin kapsamı dışında; kabulü host yerel komutu değil, motorun kendi yürütmesiyle doğrula */
  assert.equal(g.run(`executeDeal({from:1,to:3,give:MP.dip.offers[0].give,want:[]})`),true);
  assert.deepEqual(J(g,'G.commerce.contracts.map(c=>c.legs.map(l=>[l.source,l.target]))'),[[[s1,s4]]]);
  assert.equal(g.run(`executeDeal({from:1,to:3,give:MP.dip.offers[0].give,want:[]})`),false,'ikinci yürütme yok');});

console.log(`GEÇEN: ${pass} KALAN: ${fail}`);process.exitCode=fail?1:0;
