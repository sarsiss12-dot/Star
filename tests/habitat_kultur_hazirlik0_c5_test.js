'use strict';
/* HABITAT-KÜLTÜR-HAZIRLIK.0 C5 — Hiper Röle yalnız iki ucu da röleli doğrudan hiperhat bacağında +0,40 eklemeli hız.
   Zincir (fixture): 0–1–2–3–4–5 E'nin, x=i*1000 (C5-5'te elmas için 100). Ek: 5–6–7 O'nun (yabancı uç), elmas 0–8–9 / 0–1 karşılaştırması.
   C5-1 rölesiz ve tek röle: bonus yok (K0'da tek röle bütün filolara küresel +0,40 verir → negatif kontrol)
   C5-2 iki uç röle: yalnız o bacakta +0,40 (A—B—C, C rölesiz → yalnız AB); yığılmaz; gerçek hareket süresi 1/1,4
   C5-3 kopuk hat (röleler doğrudan bağlı değil), kapı kenarı, inşadaki / çatışmalı / yabancı sistemde eski kayıt: bonus yok
   C5-4 izin: yabancı röle izinsiz / savaşta / vahşi / ölü sahipte yok; ittifak ve verilmiş geçişte var; ticari transit hakkı vermez
   (canEnter'deki 'openborder' bayrağını hiçbir doktrin taşımıyor; kural aynı tutuldu, sınanamaz)
   C5-5 rota: findPath / findPathAllowed / explorationRoute / aiKnownRoute aynı bacak süresiyle röleli uzun yolu seçer; rölesizde eski yol
   C5-6 yolda yıkım: kazanılmış ilerleme korunur, hız düşer; Save8 ortasında kayıt / yükleme aynı varış; konvoylar etkilenmez
   STARS_ROOT=<K0> negatif kontrol. */
const assert=require('node:assert/strict'),path=require('node:path'),fs=require('node:fs');
const {fresh}=require('./helpers/dispatch-fixture');
const H=require('./helpers/95e-fixture').harness(),end=H.end;
const test=(n,f)=>H.test(n,()=>{const r=f();if(r!==undefined)console.log('  ↳ '+n.split(' ')[0]+' '+JSON.stringify(r));});
const root=process.env.STARS_ROOT?path.resolve(process.env.STARS_ROOT):path.resolve(__dirname,'..');
const J=(h,x)=>JSON.parse(h.run('JSON.stringify('+x+')'));
const mk=()=>{const h=fresh(0,root);h.run(`
  G.fleets=[];E.mods.spdMul=0;for(let i=0;i<6;i++)G.sys[i].x=i*1000;for(const s of G.sys){delete s.nebulaS;delete s.radiation;s.cr=0;}
  var F=newFleet(E,1,[{c:'kor'}],'F');F.path=[];
  var base=()=>{G._structAt=-1;E.structs=structBonus(E);return fleetSpeed({...F,sys:1,mv:null});};
  var leg=(a,b,g)=>{G._structAt=-1;E.structs=structBonus(E);return fleetSpeed({...F,sys:a,mv:null},{from:a,to:b,gate:!!g});};
  var cur=(a,b,g)=>{G._structAt=-1;E.structs=structBonus(E);return fleetSpeed({...F,sys:-1,mv:{from:a,to:b,t:.5,gate:!!g}});};
  var days=(from,to)=>{const f=newFleet(E,from,[{c:'kor'}],'D');f.path=[];orderMove(f,to);let d=0;while(f.sys!==to&&d<4000){stepFleets(.25);d+=.25;}G.fleets.splice(G.fleets.indexOf(f),1);return d;};`);return h;};

test('C5-1 · rölesiz ve tek röle: hız değişmez (K0: tek röle küresel +0,40)',()=>{
 const h=mk();
 const o=J(h,`(()=>{const b=base();const b01=leg(0,1),b12=leg(1,2);G.sys[1].built.role=E.id;const s01=leg(0,1),s12=leg(1,2),moving=cur(1,2),idle=fleetSpeed({...F,sys:3,mv:null});return {b,b01,b12,s01,s12,moving,idle};})()`);
 assert.equal(o.b01,o.b);assert.equal(o.b12,o.b);
 assert.equal(o.s01,o.b,'tek röle 0–1 bacağı');assert.equal(o.s12,o.b,'tek röle 1–2 bacağı');assert.equal(o.moving,o.b);assert.equal(o.idle,o.b,'durağan filo');
 return o;
});

test('C5-2 · iki uç röle: yalnız o bacak +0,40; A—B—C, C rölesiz → yalnız AB; yığılmaz; gerçek süre ≈ 1/1,4',()=>{
 const h=mk();
 const o=J(h,`(()=>{const b=base();const d0=days(1,2);G.sys[1].built.role=E.id;G.sys[2].built.role=E.id;
   const ab=leg(1,2),ba=leg(2,1),bc=leg(2,3),mv=cur(1,2);E.mods.spdMul=.25;const ab25=leg(1,2),b25=leg(2,3);E.mods.spdMul=0;
   G.sys[1].built.role=E.id;const d1=days(1,2),d13=days(1,3),d23=days(2,3);return {b,ab,ba,bc,mv,ab25,b25,d0,d1,d13,d23};})()`);
 const r=(o.ab/o.b);assert.ok(Math.abs(r-1.4)<1e-9,'AB 1,4×');assert.equal(o.ba,o.ab,'iki yön');assert.equal(o.bc,o.b,'BC rölesiz uç');assert.equal(o.mv,o.ab,'yoldaki filo güncel bacak');
 assert.ok(Math.abs(o.ab25/o.b25-1.65/1.25)<1e-9,'eklemeli (1+0,25+0,40)/(1+0,25)');
 assert.ok(o.d1<o.d0&&Math.abs(o.d1/o.d0-1/1.4)<.08,'gerçek hareket süresi kısalır');
 assert.ok(Math.abs(o.d13-(o.d1+o.d23))<=.5,'1→3: röleli bacak + rölesiz bacak');
 return o;
});

test('C5-3 · kopuk hat, kapı kenarı, inşadaki, çatışmalı, yabancı sistemde eski kayıt: bonus yok',()=>{
 const h=mk();
 const o=J(h,`(()=>{const b=base();G.sys[1].built.role=E.id;G.sys[3].built.role=E.id;const gap=[leg(1,2),leg(2,3)];
   G.sys[2].built.role=E.id;const gate=leg(1,2,true);const curGate=cur(1,2,true);
   delete G.sys[2].built.role;G.sys[2].work={role:{e:E.id,left:30}};const work=leg(1,2);delete G.sys[2].work;
   G.sys[2].built.role=E.id;G.sys[2].cr=2;const cr=leg(1,2);G.sys[2].cr=0;
   G.sys[2].owner=G.emps[3].id;const stale=leg(1,2);G.sys[2].owner=E.id;const ok=leg(1,2);
   return {b,gap,gate,curGate,work,cr,stale,ok};})()`);
 assert.deepEqual(o.gap,[o.b,o.b]);assert.equal(o.gate,o.b);assert.equal(o.curGate,o.b);assert.equal(o.work,o.b);assert.equal(o.cr,o.b);assert.equal(o.stale,o.b);
 assert.ok(o.ok>o.b);return o;
});

test('C5-4 · izin: yabancı uç izinsiz / savaş / vahşi sahipte yok; ittifak / verilmiş geçiş var; ticari transit hak vermez',()=>{
 const h=mk();
 const o=J(h,`(()=>{G.sys[6].lanes=[];G.sys[7].lanes=[];G.sys[5].lanes=G.sys[5].lanes.filter(x=>x<10);
   G.sys[5].lanes.push(6);G.sys[6].lanes.push(5,7);G.sys[7].lanes.push(6);G.sys[6].x=600;G.sys[7].x=700;
   G.sys[6].owner=O.id;G.sys[7].owner=O.id;G.sys[5].built.role=E.id;G.sys[6].built.role=O.id;const b=base();
   const none=leg(5,6);G.commerce=G.commerce||{};O.portTransit=O.portTransit||{};const pt=O.portTransit;O.portTransit={[E.id]:{until:G.day+360}};const trade=leg(5,6);O.portTransit=pt;
   O.passage[E.id]=true;const pass=leg(5,6);E.war[O.id]=true;O.war[E.id]=true;const war=leg(5,6);delete E.war[O.id];delete O.war[E.id];delete O.passage[E.id];
   E.ally[O.id]=O.ally[E.id]=1;const ally=leg(5,6);delete E.ally[O.id];delete O.ally[E.id];
   O.wild=true;O.passage[E.id]=true;const wild=leg(5,6);O.wild=false;
   O.passage[E.id]=true;O.dead=true;const dead=leg(5,6);O.dead=false;delete O.passage[E.id];
   G.sys[7].built.role=O.id;O.passage[E.id]=true;const both=leg(6,7);
   return {b,none,trade,pass,war,ally,wild,dead,both};})()`);
 for(const k of ['none','trade','war','wild','dead'])assert.equal(o[k],o.b,k);
 for(const k of ['pass','ally','both'])assert.ok(Math.abs(o[k]/o.b-1.4)<1e-9,k);
 return o;
});

test('C5-5 · rota: findPath / findPathAllowed / explorationRoute / aiKnownRoute röleli uzun yolu aynı bacak süresiyle seçer',()=>{
 const h=mk();
 const o=J(h,`(()=>{/* 0→5 kısa yol 0–1–2–3–4–5 (500); uzun yol 0–8–9–5 (600; röleli ≈ 600/1,4). */
   for(const i of [8,9]){G.sys[i].owner=E.id;G.sys[i].lanes=G.sys[i].lanes.filter(x=>x<10||x===8||x===9);}
   G.sys[8].x=0;G.sys[8].y=50;G.sys[9].x=500;G.sys[9].y=50;
   const L=(a,b)=>{if(!G.sys[a].lanes.includes(b)){G.sys[a].lanes.push(b);G.sys[b].lanes.push(a);}};L(0,8);L(8,9);L(9,5);
   const routes=()=>{const fp=findPath(0,5,E),fa=findPathAllowed(E,F,0,5);const ctx=explorationContext(E);const ex=explorationPath(explorationGraph(E,{...F,sys:0,mv:null},ctx),5);
     const ak=aiKnownRoute(E,{...F,sys:0,mv:null},0,5);return {fp,fa,ex,ak:ak&&ak.path};};
   const plain=routes();for(const i of [0,8,9,5])G.sys[i].built.role=E.id;G._structAt=-1;const relay=routes();
   const plainNo=findPath(0,5,null);return {plain,relay,plainNo};})()`);
 const shortP=[1,2,3,4,5],longP=[8,9,5];
 for(const k of ['fp','fa','ex','ak'])assert.deepEqual(o.plain[k],shortP,'rölesiz '+k);
 for(const k of ['fp','fa','ex','ak'])assert.deepEqual(o.relay[k],longP,'röleli '+k);
 assert.deepEqual(o.plainNo,shortP,'yolcusuz findPath (ticaret) röleden etkilenmez');
 return o.relay;
});

test('C5-6 · yolda yıkım ilerlemeyi korur; Save8 ortasında aynı varış; ticaret konvoyu hızı sabit',()=>{
 const h=mk();
 const o=J(h,`(()=>{G.sys[1].built.role=E.id;G.sys[2].built.role=E.id;
   const f=newFleet(E,1,[{c:'kor'}],'M');f.path=[];orderMove(f,3);let d=0;while(!(f.mv&&f.mv.t>.4)&&d<500){stepFleets(.25);d+=.25;}
   const t0=f.mv.t,s0=fleetSpeed(f);const snap=serialize();
   delete G.sys[2].built.role;G._structAt=-1;stepFleets(.25);const t1=f.mv.t,s1=fleetSpeed(f);
   G.sys[2].built.role=E.id;
   return {t0,t1,s0,s1,snap};})()`);
 assert.ok(o.t1>=o.t0,'ilerleme geri gitmez');assert.ok(o.s1<o.s0,'yıkımdan sonra rölesiz hız');
 const arrive=(h2)=>J(h2,`(()=>{const f=G.fleets.find(x=>x.name==='M');let d=0;while(f.sys!==3&&d<4000){stepFleets(.25);d+=.25;}return {d,day:G.day,sys:f.sys,x:f.x};})()`);
 const hN=mk();hN.sb.S=o.snap;assert.ok(hN.run('deserialize(S)'));const N=arrive(hN);
 const hR=mk();hR.sb.S=o.snap;assert.ok(hR.run('deserialize(S)'));hR.sb.S2=hR.run('serialize()');assert.ok(hR.run('deserialize(S2)'));const R=arrive(hR);
 assert.deepEqual(R,N,'kayıt / yükleme sonrası aynı varış');
 const com=fs.readFileSync(path.join(root,'commerce.js'),'utf8');
 assert.ok(!/fleetSpeed|relayLeg|built\.role/.test(com),'ticaret konvoyları röle / filo hızı okumaz');
 assert.equal(J(h,'Commerce.speed'),18);
 return {t0:+o.t0.toFixed(3),t1:+o.t1.toFixed(3),s0:+o.s0.toFixed(2),s1:+o.s1.toFixed(2),N};
});

end();
