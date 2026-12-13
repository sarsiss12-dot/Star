'use strict';
/* UZAY-ALTYAPI.0 D13 — Yıldız Kapısı / Hiper Röle'nin savaş (filo hareketi, takviye, ikmal) ve ticaret (Commerce konvoyu) üzerindeki GERÇEK etkisi.
   Kod gerçeği: filo yolu findPath (hat + kapı kenarı 0,1) ve fleetSpeed (röle +0,40); ticaret konvoyu Commerce.route (yalnız hat, sabit hız 18,
   sıçrama sınırı, Ticaret Limanı / İstasyonu aktarması). Kapı / röle ticarete bilerek uygulanmaz (yeni lojistik tasarımı = ayrı karar).
   D13-1 konvoy rotası / ETA kapı ve röleyle değişmez; kapı ticarette sıçrama sınırını aşırmaz, filo aynı iki sistem arasında kapıyla atlar
   D13-2 yolda kapı yıkımı: bir sonraki bacakta kanonik yeniden rota (hat), atlama yok; sevkiyat yolsuz kalırsa "bağlantı değişti" beklemesi
   D13-3 savaş / izin matrisi: düşman kapısı kapalı, müttefik / askerî geçiş açık, ticari transit (portTransit) askerî kapı açmaz; izin yolda iptal → atlama yok
   D13-4 kapı bacağında Save8 kaydet / yükle (R, R2): aynı konum, aynı varış, aynı RNG
   STARS_ROOT=<K0> : test yalnız ölçüm/koruma (K0 ile aynı davranış beklenir; ürün değişikliği yok). */
const assert=require('node:assert/strict'),path=require('node:path');
const {fresh}=require('./helpers/dispatch-fixture');
const {setup}=require('./helpers/96a-fixture');
const H=require('./helpers/95e-fixture').harness(),end=H.end;
const test=(n,f)=>H.test(n,()=>{const r=f();if(r!==undefined)console.log('  ↳ '+n.split(' ')[0]+' '+JSON.stringify(r));});
const root=process.env.STARS_ROOT?path.resolve(process.env.STARS_ROOT):path.resolve(__dirname,'..');
const J=(h,x)=>JSON.parse(h.run('JSON.stringify('+x+')'));

/* Zincir dünya 0–1–…–N: A (devlet 0) limanı 0 ve 0..N sahibi; B (devlet 1) limanı N. Ticaret ortaklığı (pact). */
function world(N){
 const h=fresh(0,root);h.run(setup);h.sb.OPT=JSON.stringify({N});
 h.run(`(function(){const O=JSON.parse(OPT);
  for(const s of G.sys){s.lanes=[];s.owner=-1;s.built={};s.work=[];s.cr=0;for(const p of s.planets){p.col=null;p.owner=-1;}}
  for(const e of G.emps){e.colonies=[];e.pact={};e.portTransit={};e.passage={};e.embargo={};e.war={};e.ally={};e.techs=e.techs||{};e.structs={};
   for(const r of ['ene','min','yiy','ala','tuk'])e.res[r]=5000;e.res.etk=1000;e.inc={ene:50,min:50,yiy:50,ala:50,tuk:50};}
  for(let i=0;i<O.N;i++)link(i,i+1);
  var A=G.emps[0],B=G.emps[1];port(A,0);port(B,O.N);for(let i=1;i<O.N;i++)G.sys[i].owner=A.id;
  A.pact[B.id]=B.pact[A.id]=true;Commerce.state();})()`);
 h.run(`var A=G.emps[0],B=G.emps[1];G._structAt=-1;
  function R(s,t,v){const p=Commerce.route(A,B,s,t,{volume:v||12});return p?p.slice():null;}
  function ETA(p){return p?p.slice(1).reduce((n,id,i)=>n+Math.max(1,dist(G.sys[p[i]],G.sys[id])/Commerce.speed),0):null;}`);
 return h;
}

test('D13-1 · ticaret konvoyu kapı / röle kullanmaz (rota, ETA, sıçrama sınırı aynı); filo aynı iki sistem arasında kapıyla atlar',()=>{
 const L=J(world(3),'Commerce.hopLimit||3'),N=L,far=L+2;
 const h=world(N);
 const n=J(h,`(()=>{const n={};n.plain={p:R(0,${N}),eta:ETA(R(0,${N}))};
  G.sys[0].built.kapi=A.id;G.sys[${N}].built.kapi=B.id;A.ally[B.id]=B.ally[A.id]=true;A.structs.role=1;G._structAt=-1;
  n.gate={p:R(0,${N}),eta:ETA(R(0,${N}))};n.fleet=findPath(0,${N},A);n.gateUsable=hasUsableGate(A,G.sys[${N}]);
  const pv=Commerce.preview(A,B,0,${N},12,8);n.preview={open:pv.open,code:pv.code};return n;})()`);
 assert.ok(n.plain.p,'önkoşul: '+N+' sıçrama ticari rota açık');
 assert.deepEqual(n.gate,n.plain,'kapı + röle ticari rota / ETA değiştirdi');
 assert.equal(n.gateUsable,true);assert.deepEqual(n.fleet,[N],'filo kapıdan doğrudan atlar');
 /* sıçrama sınırının ötesi: kapı ticarete sınır aşırtmaz */
 const h2=world(far);
 const m=J(h2,`(()=>{const m={plain:R(0,${far})};G.sys[0].built.kapi=A.id;G.sys[${far}].built.kapi=B.id;A.ally[B.id]=B.ally[A.id]=true;G._structAt=-1;
  m.gate=R(0,${far});m.fleet=findPath(0,${far},A);return m;})()`);
 assert.equal(m.plain,null);assert.equal(m.gate,null,'kapı ticari sıçrama sınırını aştırdı');assert.deepEqual(m.fleet,[far]);
 return {hopLimit:L,tradeHops:n.plain.p.length-1,tradeEta:+n.plain.eta.toFixed(2),fleetPath:n.fleet,far:{trade:m.gate,fleet:m.fleet}};
});

/* filo yolu için dispatch-fixture zinciri 0..9 (E sahibi), kapılar 0 ve 9 */
const mk=()=>{const h=fresh(0,root);h.run(`for(let i=5;i<9;i++)link(i,i+1);G.sys[0].built.kapi=E.id;G.sys[9].built.kapi=E.id;G._structAt=-1;
 function go(f,n){for(let i=0;i<n&&(f.path.length||f.mv);i++)stepFleets(.5);return {sys:f.sys,path:f.path.slice(),mv:f.mv?{...f.mv}:null};}`);return h;};

test('D13-2 · yolda kapı yıkımı: sonraki bacakta hat üzerinden yeniden rota, atlama yok; hat da yoksa bekler',()=>{
 const h=mk();
 const n=J(h,`(()=>{const f=newFleet(E,0,[{c:'kor'}],'Kapı');const n={};n.order=orderMove(f,9)!==false;n.path=f.path.slice();
  delete G.sys[9].built.kapi;G._structAt=-1;const s=go(f,1);n.afterFirst={sys:s.sys,mv:s.mv&&{to:s.mv.to,gate:!!s.mv.gate},path:s.path};
  const t=go(f,4000);n.end=t;return n;})()`);
 assert.deepEqual(n.path,[9],'önkoşul: kapıdan tek bacak');
 assert.ok(!n.afterFirst.mv||!n.afterFirst.mv.gate,'kapı yıkıldıktan sonra kapı bacağı başladı');
 assert.equal(n.end.sys,9,'hat üzerinden yeniden rota ile varmadı');
 /* hat da yoksa: kapı yıkılınca filo atlamaz, mevcut sistemde bekler (sevkiyatlı filoda aynı dal holdShipment 'Hiper-yol / yıldız kapısı bağlantısı değişti') */
 const m=J(h,`(()=>{G.sys[9].built.kapi=E.id;for(let i=5;i<9;i++){G.sys[i].lanes=G.sys[i].lanes.filter(x=>x!==i+1);G.sys[i+1].lanes=G.sys[i+1].lanes.filter(x=>x!==i);}
  G._structAt=-1;const f=newFleet(E,0,[{c:'kor'}],'Kopuk');orderMove(f,9);const p=f.path.slice();delete G.sys[9].built.kapi;G._structAt=-1;
  stepFleets(.5);return {ordered:p,sys:f.sys,mv:!!f.mv,path:f.path.slice()};})()`);
 assert.deepEqual(m.ordered,[9]);assert.equal(m.sys,0);assert.equal(m.mv,false,'yolsuz filo hareket etti');assert.deepEqual(m.path,[]);
 return {reroute:n.afterFirst,arrived:n.end.sys,shipment:m};
});

test('D13-3 · savaş / izin matrisi: düşman kapısı kapalı, müttefik ve askerî geçiş açık, ticari transit askerî kapı açmaz; izin yolda iptal → atlama yok',()=>{
 const h=mk();
 const n=J(h,`(()=>{territoryOwnerSet(G.sys[9],O.id);G.sys[9].built.kapi=O.id;G._structAt=-1;const n={};
  const p=()=>{const r=findPath(0,9,E);return r?r.length:null;};
  n.none=p();n.noneGate=hasUsableGate(E,G.sys[9]);
  O.portTransit=O.portTransit||{};O.portTransit[E.id]=G.day+360;n.trade=hasUsableGate(E,G.sys[9]);n.tradePath=p();delete O.portTransit[E.id];
  O.passage[E.id]=true;n.passage=hasUsableGate(E,G.sys[9]);n.passagePath=p();
  E.war[O.id]=O.war[E.id]=true;n.warWithPassage=hasUsableGate(E,G.sys[9]);n.warPath=p();delete E.war[O.id];delete O.war[E.id];
  E.ally[O.id]=O.ally[E.id]=true;n.ally=hasUsableGate(E,G.sys[9]);delete E.ally[O.id];delete O.ally[E.id];
  /* izin yolda iptal: geçişli kapı rotası verilir, ilk adımdan önce izin kapanır */
  const f=newFleet(E,0,[{c:'kor'}],'İzin');const ok=orderMove(f,9);n.ordered=f.path.slice();delete O.passage[E.id];
  stepFleets(.5);n.afterRevoke={sys:f.sys,gateLeg:!!(f.mv&&f.mv.gate),to:f.mv?f.mv.to:null,path:f.path.slice()};return n;})()`);
 assert.equal(n.noneGate,false);assert.equal(n.none,9,'izinsiz yabancı kapı');
 assert.equal(n.trade,false,'ticari transit askerî kapı açtı');assert.equal(n.tradePath,9);
 assert.equal(n.passage,true);assert.equal(n.passagePath,1);
 assert.equal(n.warWithPassage,false,'savaşta düşman kapısı açık');assert.equal(n.warPath,9);
 assert.equal(n.ally,true);
 assert.deepEqual(n.ordered,[9]);assert.equal(n.afterRevoke.gateLeg,false,'izin iptalinden sonra kapı bacağı');assert.notEqual(n.afterRevoke.to,9);
 return n;
});

test('D13-4 · kapı bacağının ortasında Save8 kaydet / yükle: aynı konum, aynı varış günü, aynı RNG (R ve R2)',()=>{
 const run=reload=>{const h=mk();return J(h,`(()=>{E.structs.role=0;const f=newFleet(E,0,[{c:'kor'}],'Kayıt');orderMove(f,9);
  let i=0;while(!(f.mv&&f.mv.gate&&f.mv.t>0)&&i<50){stepFleets(.0005);i++;}const mid={t:f.mv&&f.mv.t,gate:!!(f.mv&&f.mv.gate)};const id=f.id;
  for(let k=0;k<${reload};k++){const s=serialize();if(!deserialize(s))throw new Error('yükleme reddi');}
  const g=G.fleets.find(x=>x.id===id);let d=0;while(g.mv&&d<100){stepFleets(.0005);d++;}
  return {mid,steps:d,sys:g.sys,x:g.x,y:g.y,rng:typeof rnd==='function'?rnd():null,save:serialize().length};})()`);};
 const N=run(0),R=run(1),R2=run(2);
 assert.equal(N.mid.gate,true,'önkoşul: kapı bacağında');assert.equal(N.sys,9);
 /* fikstür eski biçimle başlar: ilk yükleme kaydı kanonikleştirir (uzunluk); hareket alanları N ile, tam kayıt R ile R2 arasında eşit */
 const mv=x=>({mid:x.mid,steps:x.steps,sys:x.sys,x:x.x,y:x.y,rng:x.rng});
 assert.deepEqual(mv(R),mv(N),'R hareketi ayrıştı');assert.deepEqual(mv(R2),mv(N),'R2 hareketi ayrıştı');assert.equal(R2.save,R.save,'R2 kayıt baytı');
 return {mid:N.mid,steps:N.steps};
});

end();
