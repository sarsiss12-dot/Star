'use strict';
/* UZAY-ALTYAPI.0 C (madde 9–11) — Yıldız Kapısı ve Hiper Röle gerçek davranışı.
   Kapı: findPath / hasUsableGate / gateSupplyNodes / isSupplyNode / supplyDistance / fleetSupply / reinforcementRoutes, izin
   (kendi / müttefik / geçiş izni / savaş / sahipsiz sistem), galaksi ayarı kapalı, inşa ve el değiştirmede önbelleksiz anında güncelleme.
   Röle: hız ×1,4 → yolculuk süresi 1/1,4 (≈ %28,6 kısa), birden çok röle üst üste binmez, açıklama gerçeği söyler.
   AI: ayar kapalıyken kapı seçmez. STARS_ROOT=<K0> negatif kontrol (yalnız açıklama vakaları K0'da düşer).
   ÇIKARIM-TERRAFORM.0 C16: el değiştiren sistemde kapı / röle kaydı yeni sahibe devredilir (C9-1, C10 beklentisi bilinçli güncellendi;
   #116 kökünde bu iki vaka eski "kurucuda kalır" bulgusu nedeniyle düşer). */
const assert=require('node:assert/strict'),path=require('node:path');
const {fresh}=require('./helpers/dispatch-fixture');
const H=require('./helpers/95e-fixture').harness(),end=H.end;
const test=(n,f)=>H.test(n,()=>{const r=f();if(r!==undefined)console.log('  ↳ '+n.split(' ')[0]+' '+JSON.stringify(r));});
const root=process.env.STARS_ROOT?path.resolve(process.env.STARS_ROOT):path.resolve(__dirname,'..');
const J=(h,x)=>JSON.parse(h.run('JSON.stringify('+x+')'));
const mk=()=>{const h=fresh(0,root);h.run(`for(let i=5;i<9;i++)link(i,i+1);G.sys[0].built.kapi=E.id;G.sys[9].built.kapi=E.id;G._structAt=-1;`);return h;};

test('C9-1 · iki kendi kapısı arası 0,1 maliyetli atlama; ayar kapalı / savaş / sahipsiz sistem kapalı; müttefik ve geçiş izni açık',()=>{
 const h=mk();
 const n=J(h,`(()=>{const n={};n.own=findPath(0,9,E);n.plain=findPath(0,9,null);
  G.cfg.gates=false;n.off=findPath(0,9,E);n.offUsable=hasUsableGate(E,G.sys[9]);G.cfg.gates=true;
  territoryOwnerSet(G.sys[9],O.id);n.transferred=G.sys[9].built.kapi;n.newOwnerUses=hasUsableGate(O,G.sys[9]);
  n.stranger=findPath(0,9,E).length;E.war[O.id]=O.war[E.id]=true;n.war=hasUsableGate(E,G.sys[9]);delete E.war[O.id];delete O.war[E.id];
  E.ally[O.id]=O.ally[E.id]=true;n.ally=hasUsableGate(E,G.sys[9]);delete E.ally[O.id];delete O.ally[E.id];
  O.passage[E.id]=true;n.passage=hasUsableGate(E,G.sys[9]);delete O.passage[E.id];
  territoryOwnerSet(G.sys[9],E.id);G.sys[9].owner=E.id;
  G.sys[9].owner=-1;n.unowned=hasUsableGate(E,G.sys[9]);n.unownedPath=findPath(0,9,E).length;G.sys[9].owner=E.id;
  return n;})()`);
 assert.deepEqual(n.own,[9]);assert.equal(n.plain.length,9);assert.equal(n.off.length,9);assert.equal(n.offUsable,false);
 assert.equal(n.transferred,1,'ÇIKARIM-TERRAFORM.0 C16: kapı kaydı yeni sistem sahibine devredilir (eskiden kurucuda kalıyordu)');assert.equal(n.newOwnerUses,true,'kullanım sistem sahibine göre');assert.equal(n.stranger,9,'izinsiz yabancı kapı kapalı');
 assert.equal(n.war,false);assert.equal(n.ally,true);assert.equal(n.passage,true);
 assert.equal(n.unowned,false,'sahipsiz sistemdeki kapı çalışmaz (açıklamada yazılı olmalı)');assert.equal(n.unownedPath,9);
 return n;
});

test('C9-2 · ikmal: kapılı kendi sistemi zaten ikmal noktası (kapı ek menzil vermez); ek ikmal yalnız vasal–derebeyi kapısında; ayar kapalı / yıkım',()=>{
 const h=mk();
 const n=J(h,`(()=>{for(const s of G.sys)if(s.id>0)s.owner=-1;G.sys[9].owner=E.id;
  const far=newFleet(E,9,[{c:'kor'}],'Uzak'),near=newFleet(E,8,[{c:'kor'}],'Yakın'),mid=newFleet(E,6,[{c:'kor'}],'Orta');
  const n={nodes:gateSupplyNodes(E),far:supplyDistance(E,far),near:supplyDistance(E,near),mid:supplyDistance(E,mid),node9:isSupplyNode(E,G.sys[9])};
  delete G.sys[9].built.kapi;G._structAt=-1;n.noGate={far:supplyDistance(E,far),near:supplyDistance(E,near),mid:supplyDistance(E,mid)};G.sys[9].built.kapi=E.id;
  /* vasal–derebeyi: O'nun kapılı sistemi E için ikmal noktası değil, kapı ikmal verir */
  territoryOwnerSet(G.sys[9],O.id);G.sys[9].built.kapi=O.id;O.overlord=E.id;const vf=newFleet(E,9,[{c:'kor'}],'Vasal');
  n.vassal={node:isSupplyNode(E,G.sys[9]),gate:hasUsableGate(E,G.sys[9]),d:supplyDistance(E,vf)};
  G.cfg.gates=false;n.vassalOff=supplyDistance(E,vf);G.cfg.gates=true;return n;})()`);
 assert.deepEqual(n.nodes,[0,9]);assert.equal(n.node9,true);
 for(const k of ['far','near','mid'])assert.equal(Math.min(n[k],3)<=2,Math.min(n.noGate[k],3)<=2,k+': kendi sisteminde kapı ikmal (ücretsiz 2 sıçrama) sonucunu değiştirmez');
 assert.deepEqual(n.vassal,{node:false,gate:true,d:0});assert.ok(n.vassalOff>2,'ayar kapalıyken vasal kapısı ikmal vermez');
 return n;
});

test('C9-3 · takviye rotası kapıdan geçer; inşa tamamlanınca aynı gün yeni yol (önbellek yok), kapı kaldırılınca eski yol',()=>{
 const h=mk();
 const n=J(h,`(()=>{const ships=[{c:'kor'}];const r1=reinforcementRoutes(E,ships,9);
  delete G.sys[9].built.kapi;G.sys[9].work=[{key:'kapi',e:E.id,left:.001}];G._structAt=-1;const r0=reinforcementRoutes(E,ships,9);
  const before=findPath(0,9,E).length;structTick(1);const after=findPath(0,9,E);const r2=reinforcementRoutes(E,ships,9);
  return {gate:r1.eta[0],noGate:r0.eta[0],next:r1.next[0],before,after,built:G.sys[9].built.kapi,again:r2.eta[0]};})()`);
 assert.equal(n.next,9,'kapıdan doğrudan');assert.ok(n.gate<n.noGate/5,'kapılı ETA çok daha kısa');
 assert.equal(n.before,9);assert.equal(n.built,0);assert.deepEqual(n.after,[9]);assert.equal(n.again,n.gate);
 return {gateEta:+n.gate.toFixed(2),walkEta:+n.noGate.toFixed(2)};
});

/* HABITAT-KÜLTÜR-HAZIRLIK.0 C5: Hiper Röle artık devlet genelinde ×1,4 VERMEZ; yalnız iki ucunda kullanılabilir röle bulunan doğrudan hiperhat
   bacağında +0,40 (eklemeli). Bu vaka #117'nin küresel kuralını yeni bacak kuralıyla değiştirir; ayrıntılı A/B habitat_kultur_hazirlik0_c5_test.js. */
test('C10 · Hiper Röle (C5 bacak kuralı): tek röle küresel hız vermez; iki uçlu doğrudan bacakta ×1,4, kapı bacağında yok, eklemeli; sistem el değiştirince eski kurucuya hız yok; açıklama doğru',()=>{
 const h=mk();
 const n=J(h,`(()=>{E.mods.spdMul=0;const f=newFleet(E,3,[{c:'kor'}],'R');const leg={from:4,to:5},gl={from:4,to:5,gate:true};
  const base=fleetSpeed(f),baseLeg=fleetSpeed(f,leg);G.sys[5].built.role=E.id;G._structAt=-1;E.structs=structBonus(E);
  const one=fleetSpeed(f),oneLeg=fleetSpeed(f,leg);
  G.sys[4].built.role=E.id;G._structAt=-1;E.structs=structBonus(E);const two=fleetSpeed(f),twoLeg=fleetSpeed(f,leg),gate=fleetSpeed(f,gl);
  E.mods.spdMul=.15;const add=fleetSpeed(f,leg)/(fleetSpeed(f)/(1.15)*1.55);E.mods.spdMul=0;
  territoryOwnerSet(G.sys[4],O.id);territoryOwnerSet(G.sys[5],O.id);G._structAt=-1;E.structs=structBonus(E);const lost=fleetSpeed(f,leg);
  return {one:one/base,oneLeg:oneLeg/baseLeg,two:two/base,ratio:twoLeg/baseLeg,gate:gate/baseLeg,lost:lost/baseLeg,add,d:STRUCTS.role.d};})()`);
 assert.equal(n.one,1,'tek röle küresel hız vermez');assert.equal(n.oneLeg,1,'tek uçlu bacak bonus vermez');assert.equal(n.two,1,'bacaksız (duran) filo bonus almaz');
 assert.ok(Math.abs(n.ratio-1.4)<1e-9,'iki uçlu bacak ×1,4 '+n.ratio);assert.equal(n.gate,1,'kapı bacağı bonus vermez');assert.ok(Math.abs(n.add-1)<1e-9,'eklemeli');
 assert.ok(Math.abs(n.lost-1)<1e-9,'ÇIKARIM-TERRAFORM.0 C16: sistem el değiştirince röle eski kurucuya hız vermez');
 assert.match(n.d,/iki ucunda/);assert.match(n.d,/eklenir/);assert.match(n.d,/%29/);assert.match(n.d,/toplanmaz/);assert.doesNotMatch(n.d,/bütün filo/);
 return {ratio:n.ratio,d:n.d.slice(0,60)};
});

test('C11 · ayar kapalıyken kapı kurulamaz / AI seçmez; açıklama sahipsiz sistem kuralını söyler',()=>{
 const h=mk();
 const n=J(h,`(()=>{delete G.sys[9].built.kapi;const A=O;A.ai=true;A.megaWill=true;A.techs={};for(let i=0;i<14;i++)A.techs['t'+i]=true;
  Object.assign(A.res,{min:99999,ala:99999});G.sys[12].owner=A.id;
  G.cfg.gates=false;const off={allowed:structAllowed(E,G.sys[9],'kapi'),ai:aiPickStruct(A,G.sys[12])};G.cfg.gates=true;
  return {off,on:structAllowed(E,G.sys[9],'kapi'),d:STRUCTS.kapi.d};})()`);
 assert.equal(n.off.allowed,false);assert.notEqual(n.off.ai,'kapi');assert.equal(n.on,true);
 assert.match(n.d,/sahiplenilmiş/);
 return n;
});
end();
