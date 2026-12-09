'use strict';
/* TİCARET-MENZİL-3TEN5E.0 — ticari ikmal etabı 3 → 5 hiperyol sıçraması (gezegen Ticaret Limanı + inşaat gemisi Ticaret İstasyonu).
   Sentetik zincir dünyaları (dispatch-fixture + 96a-fixture). 3/4/5/6 = KENAR (sıçrama) sayısı, sistem sayısı değil.
   Beklenen değerler kökün kendi sınırından türetilir: L = Commerce.hopLimit (PR #96 / K0'da tanımsız → 3).
   STARS_ROOT=<K0 kökü> ile koşunca K0 beklentileri (4/5 FAIL, 6 FAIL) sınanır; varsayılan kök K1 (4/5 PASS, 6 FAIL).
   STARS_CONTROL_ROOT=<K0 kökü> verilirse eski ≤3 sıçramalı Save8 konvoyunun K1'de birebir sürdüğü de sınanır (yoksa NOT RUN).
   MENZIL5_OUT=<json> matris kaydını yazar.
   M1  iki gezegen limanı arası doğrudan etap (sıradan rota; legGate; önizleme; iki yön)
   M2  extended (stratejik lojistik) sınıfı doğrudan etap, istasyon kaynak sisteminde
   M3  6+ toplam: arada izinli üçüncü taraf gezegen limanı (etap başına ≤L)
   M4  6+ toplam: arada izinli Ticaret İstasyonu — yalnız extended sınıfta aktarma; ordinary'de yeni aktarma yetkisi YOK
   M5  ara düğüm izinsiz / bilinmeyen → yol yok
   M6  istasyon yaşam döngüsü: yok / kuyrukta / tamamlandı / yıkıldı / sahibi değişti (savaş) — yalnız tamamlanmış ve izinli olan aktarır
   T1  transit: iki yönlü izin; tek yön izin → "iki yönlü açık" yok; 360 gün bitişi; süresiz iznin iptali; ret; mükerrer oy; Etki bedeli aynı
   B1  ambargo / savaş / abluka / askerî passage ayrımı (ticari izin askerî geçiş açmaz, askerî geçiş ticari aktarma açmaz)
   C1  kapasite / stok; 5 sıçramalık gerçek konvoy tek makbuz; kayıp konvoy mal yaratmaz; sayaç hiçbir an L'yi aşmaz
   S1  4. ve 5. sıçramada kaydet/yükle → kesintisiz koşuyla aynı ticaret durumu + RNG; v.hops=5 geçerli, 6 / negatif red
   S2  (STARS_CONTROL_ROOT) K0 Save8'indeki 3 sıçramalı konvoy K1'de aynı baytlarla yüklenir ve aynı sürer
   K1  durum anahtarı çakışması yok (hopStride); eşit maliyetli iki yolda deterministik seçim
   N1  ticaret ağı tradeLinks / pactValue 3/4/5/6; istasyon ticaret merkezi değildir
   P1  borsa: boardRouteInfo önizlemesi = kabul sonrası gerçek konvoy yolu (sıçrama, ETA) */
const assert=require('node:assert/strict'),path=require('node:path'),fs=require('node:fs');
const {fresh}=require('./helpers/dispatch-fixture');
const {setup}=require('./helpers/96a-fixture');
const ROOT=process.env.STARS_ROOT?path.resolve(process.env.STARS_ROOT):path.resolve(__dirname,'..');
const CONTROL=process.env.STARS_CONTROL_ROOT?path.resolve(process.env.STARS_CONTROL_ROOT):null;
let pass=0,fail=0,notRun=0;const matrix={root:ROOT,rows:[]};
function test(n,fn){try{const r=fn();if(r==='NOT RUN'){notRun++;console.log('– '+n+' — NOT RUN');return;}pass++;console.log('✓ '+n);}catch(e){fail++;console.log('✗ '+n+' — '+String(e&&e.message||e).split('\n')[0]);}}
const J=(h,x)=>JSON.parse(h.run('JSON.stringify('+x+')'));
const rec=(row)=>{matrix.rows.push(row);return row;};
/* Zincir dünya: A = devlet 0 (insan) limanı 0, B = devlet 1 limanı N, hat 0-1-…-N; X = devlet 2 (ara düğüm sahibi). */
function world(N,O={},root=ROOT){
 const h=fresh(0,root);h.run(setup);h.sb.OPT=JSON.stringify({N,...O});
 h.run(`(function(){const O=JSON.parse(OPT);
  for(const s of G.sys){s.lanes=[];s.owner=-1;s.built={};s.work=[];s.cr=0;for(const p of s.planets){p.col=null;p.owner=-1;}}
  for(const e of G.emps){e.colonies=[];e.pact={};e.portTransit={};e.passage={};e.embargo={};e.war={};e.ally={};e.techs=e.techs||{};
   for(const r of ['ene','min','yiy','ala','tuk'])e.res[r]=5000;e.res.etk=1000;e.inc={ene:50,min:50,yiy:50,ala:50,tuk:50};}
  for(let i=0;i<O.N;i++)link(i,i+1);
  for(const [i,id] of (O.extra||[]))link(i,id);
  var A=G.emps[0],B=G.emps[1],X=G.emps[2];
  port(A,0);port(B,O.bAt??O.N);
  if(O.mid!==undefined){if(O.station)G.sys[O.mid].built.tic_ist=O.stationOwner??X.id;else port(G.emps[O.midOwner??X.id],O.mid);}
  if(O.ownPorts)for(const id of O.ownPorts)port(A,id);
  A.pact[B.id]=B.pact[A.id]=true;
  if(O.strategic){G.cfg.strategic=true;A.techs.t_lojistik=B.techs.t_lojistik=1;}
  if(O.xHuman)X.ai=false;
  Commerce.state();
 })()`);
 h.run(`var A=G.emps[0],B=G.emps[1],X=G.emps[2];
  function R(a,b,s,t,o){const p=Commerce.route(a,b,s,t,o||{volume:12});return p?p.slice():null;}
  function sail(n){for(let i=0;i<n;i++){G.day+=1;Commerce.tick(1);}}
  function goods(r){return G.emps.reduce((n,e)=>n+(e.res[r]||0),0)+Commerce.state().convoys.reduce((n,c)=>n+(c.r===r?c.amount:0),0);}
  function freight(N,v){return {from:0,to:1,give:[{t:'freight',r:'min',v:v||12,source:0,target:N,every:30,months:12}],want:[{t:'freight',r:'ene',v:v||8,source:N,target:0,every:30,months:12}]};}`);
 return h;
}
const LIM=(h)=>h.run('Commerce.hopLimit||3');
const hops=p=>p?p.length-1:null;

/* ───── M1: doğrudan gezegen limanı etabı ───── */
for(const N of [3,4,5,6])test(`M1 gezegen limanı ↔ gezegen limanı, ara ikmal yok, ${N} sıçrama`,()=>{
 const h=world(N),L=LIM(h),ok=N<=L;
 const r=J(h,`{ab:R(A,B,0,${N}),ba:R(B,A,${N},0),gate:Commerce.legGate(A,B,{r:'min',v:12,source:0,target:${N},every:30,months:12},{live:true}),
  pv:(({open,code})=>({open,code}))(Commerce.preview(A,B,0,${N},12,8)),seen:A.contact[B.id]&&Commerce.identifiedPort(A,G.sys[${N}],B)}`);
 rec({case:'M1',N,L,ab:r.ab,ba:r.ba,gate:r.gate,preview:r.pv});
 assert.ok(r.seen,'önkoşul: liman bilinir, temas var');
 assert.equal(!!r.ab,ok,'A→B '+JSON.stringify(r));assert.equal(!!r.ba,ok,'B→A');
 if(ok){assert.equal(hops(r.ab),N);assert.equal(r.gate,null);assert.equal(r.pv.code,'open');}
 else{assert.match(r.gate,/sıçrama içinde açık ve izinli bağlantı bulunamadı/);assert.notEqual(r.pv.code,'open');}
});

/* ───── M2: extended (stratejik lojistik) sınıfı doğrudan etap ───── */
for(const N of [3,4,5,6])test(`M2 extended/stratejik sınıf, istasyon çıkış sisteminde, ${N} sıçrama`,()=>{
 const h=world(N,{strategic:true}),L=LIM(h),ok=N<=L;
 const r=J(h,`(()=>{G.sys[0].built.tic_ist=A.id;return {ext:R(A,B,0,${N},{volume:12,extended:true}),noTech:(()=>{const t=B.techs.t_lojistik;B.techs.t_lojistik=0;const p=R(A,B,0,${N},{volume:12,extended:true});B.techs.t_lojistik=t;return p;})(),
  cap:Commerce.capacity(A,0,${N},true),ord:routeVolume(A,0,${N}),fuel:Commerce.fuel([...Array(${N}+1).keys()])};})()`);
 rec({case:'M2',N,L,ext:r.ext,cap:r.cap,fuel:r.fuel});
 assert.equal(!!r.ext,ok,JSON.stringify(r));assert.equal(r.noTech,null,'t_lojistik yoksa extended yok');
 assert.equal(r.cap,r.ord+8,'istasyon kapasitesi mevcut kural (+8)');assert.equal(r.fuel,12+2*N,'yakıt formülü aynı');
});

/* ───── M3: arada izinli üçüncü taraf gezegen limanı ───── */
for(const [N,k] of [[6,3],[7,3],[8,4],[9,4],[10,5],[11,5],[12,6]])test(`M3 toplam ${N}, ${k}. sistemde izinli Ticaret Limanı (etaplar ${k}+${N-k})`,()=>{
 const h=world(N,{mid:k}),L=LIM(h),ok=k<=L&&N-k<=L;
 const r=J(h,`(()=>{X.portTransit={[A.id]:G.day+360,[B.id]:G.day+360};const ab=R(A,B,0,${N}),ba=R(B,A,${N},0);
  return {ab,ba,stops:ab?Commerce.stops(A,ab):null,noPermit:(()=>{X.portTransit={};Commerce.memoReset?.();return R(A,B,0,${N});})()};})()`);
 rec({case:'M3',N,k,L,ab:r.ab,stops:r.stops,noPermit:r.noPermit});
 assert.equal(!!r.ab,ok,JSON.stringify(r));assert.equal(!!r.ba,ok);
 if(ok)assert.deepEqual(r.stops,[0,k,N],'gerçek ikmal noktası ara liman');
 assert.equal(r.noPermit,N<=L?r.noPermit:null,'izinsiz ara liman aktarma sayılmaz');
 if(N>L)assert.equal(r.noPermit,null);
});

/* ───── M4: arada Ticaret İstasyonu (inşaat gemisi yapısı) ───── */
for(const [N,k] of [[6,3],[8,4],[10,5],[11,5]])test(`M4 toplam ${N}, ${k}. sistemde izinli Ticaret İstasyonu: extended aktarır, ordinary aktarmaz`,()=>{
 const h=world(N,{mid:k,station:true,strategic:true}),L=LIM(h),okExt=k<=L&&N-k<=L;
 const r=J(h,`(()=>{X.portTransit={[A.id]:G.day+360,[B.id]:G.day+360};
  return {ext:R(A,B,0,${N},{volume:12,extended:true}),extBA:R(B,A,${N},0,{volume:12,extended:true}),ord:R(A,B,0,${N}),
   isPort:Commerce.port(X,${k}),hub:tradeHubs(X).includes(${k}),relayOrd:Commerce.relay(A,G.sys[${k}],null,false),relayExt:Commerce.relay(A,G.sys[${k}],null,true)};})()`);
 rec({case:'M4',N,k,L,ext:r.ext,ord:r.ord,relayOrd:r.relayOrd,relayExt:r.relayExt});
 assert.equal(!!r.ext,okExt,'extended '+JSON.stringify(r));assert.equal(!!r.extBA,okExt,'extended dönüş');
 assert.equal(r.ord,null,'ordinary taşımada istasyon yeni aktarma değildir (toplam > L)');
 assert.equal(r.isPort,true,'TİCARET-ACİL-EKSİKLER.0 (bilinçli güncelleme): istasyon sahibinin uç limanıdır; aktarma hakkı değişmedi');assert.equal(r.hub,false,'istasyon ticaret merkezi değildir');
 assert.equal(r.relayOrd,false);assert.equal(r.relayExt,true);
});

/* ───── M5: izinsiz / bilinmeyen ara düğüm ───── */
test('M5 izinsiz ara liman, izinsiz istasyon, bilinmeyen ara sistem → yol yok (8 sıçrama, ara 4)',()=>{
 const p=J(world(8,{mid:4}),'R(A,B,0,8)'),s=J(world(8,{mid:4,station:true,strategic:true}),'R(A,B,0,8,{volume:12,extended:true})');
 const u=J(world(8,{mid:4}),`(()=>{X.portTransit={[A.id]:G.day+360,[B.id]:G.day+360};G.sys[6].seen=G.sys[6].seen.filter(x=>x!==A.id);G.sys[6].surv=[];return R(A,B,0,8);})()`);
 const u5=J(world(5),`(()=>{G.sys[2].seen=G.sys[2].seen.filter(x=>x!==A.id);G.sys[2].surv=[];return R(A,B,0,5);})()`);
 rec({case:'M5',permitlessPort:p,permitlessStation:s,unknownSystem:u,unknown5:u5});
 assert.equal(p,null);assert.equal(s,null);assert.equal(u,null);assert.equal(u5,null);
});

/* ───── M6: istasyon yaşam döngüsü ───── */
test('M6 istasyon yok / inşa kuyruğunda / tamamlandı / yıkıldı / sahibi savaşta — yalnız tamamlanmış ve izinli olan aktarır (8 sıçrama, ara 4)',()=>{
 const h=world(8,{strategic:true}),L=LIM(h);
 const r=J(h,`(()=>{const s=G.sys[4],out={};X.portTransit={[A.id]:G.day+360,[B.id]:G.day+360};const ext=()=>!!R(A,B,0,8,{volume:12,extended:true});
  out.none=ext();s.work=[{key:'tic_ist',e:X.id,left:30,tot:270}];out.queued=ext();s.work=[];s.built.tic_ist=X.id;out.built=ext();
  out.ownStation=(s.built.tic_ist=A.id,ext());s.built.tic_ist=X.id;
  A.war[X.id]=X.war[A.id]=true;out.ownerAtWar=ext();A.war[X.id]=X.war[A.id]=false;
  delete s.built.tic_ist;out.destroyed=ext();return out;})()`);
 rec({case:'M6',L,...r});
 assert.deepEqual(r,{none:false,queued:false,built:L>=4,ownStation:L>=4,ownerAtWar:false,destroyed:false});
});

/* ───── T1: transit ───── */
test('T1 üç ülke iki yönlü transit: 5 yıllık / süresiz izinle 8 sıçrama (4+4) açık; tek yön izin iki yönlü açık sayılmaz; bitiş / iptal / ret / mükerrer oy kapatır',()=>{
 const h=world(8,{mid:4,xHuman:true}),L=LIM(h),ok=L>=4;
 const r=J(h,`(()=>{const out={};
  out.plan0=Commerce.transitPlan(A,B,0,8);
  X.portTransit={[A.id]:G.day+1800,[B.id]:Number.MAX_SAFE_INTEGER};out.both=Commerce.preview(A,B,0,8,12,8).code;
  delete X.portTransit[B.id];Commerce.memoReset?.();const pv=Commerce.preview(A,B,0,8,12,8);out.oneWay={code:pv.code,missing:pv.missingPermitOwners.map(l=>[l.o,l.c])};
  out.abOneWay=!!R(A,B,0,8);out.baOneWay=!!R(B,A,8,0);
  X.portTransit={[A.id]:G.day+10,[B.id]:Number.MAX_SAFE_INTEGER};out.before=!!R(A,B,0,8);G.day+=11;out.afterExpiry=!!R(A,B,0,8);
  X.portTransit={[A.id]:Number.MAX_SAFE_INTEGER,[B.id]:Number.MAX_SAFE_INTEGER};out.perm=!!R(A,B,0,8);delete X.portTransit[A.id];out.revoked=!!R(A,B,0,8);
  X.portTransit={};A.res.etk=1000;B.res.etk=1000;
  const ask=Commerce.transitAsk(A,B,0,8);out.ask={ok:ask.ok,st:ask.st,why:ask.why||null};
  const t=ask.id?Commerce.transitGet(ask.id):null;out.legs=t?t.legs.map(l=>[l.o,l.c,l.pay]):null;
  if(t){const e0=A.res.etk;const no=Commerce.transitVote(X,t.id,false);out.reject={st:no.st,t:t.st,etk:A.res.etk-e0,permit:!!X.portTransit[A.id]};
   const again=Commerce.transitVote(X,t.id,true);out.dup={ok:again.ok,why:again.why};}
  return out;})()`);
 rec({case:'T1',L,...r});
 assert.equal(!!r.plan0,ok,'izin planı '+JSON.stringify(r.plan0));
 if(ok){assert.deepEqual(r.plan0.legs.map(l=>[l.o,l.c]).sort(),[[2,0],[2,1]]);assert.equal(r.both,'open');
  assert.equal(r.oneWay.code,'permitNeeded','tek yön izin: iki yönlü açık sonucu yok');assert.deepEqual(r.oneWay.missing,[[2,1]]);
  assert.equal(r.abOneWay,true);assert.equal(r.baOneWay,false);assert.equal(r.before,true);assert.equal(r.afterExpiry,false,'360 gün / vade bitince kapanır');
  assert.equal(r.perm,true);assert.equal(r.revoked,false,'süresiz izin iptal edilince kapanır');
  assert.equal(r.ask.st,'pending');assert.deepEqual(r.legs.map(l=>l[2]),[36,36],'transit bedeli aynı (36 Etki)');
  assert.deepEqual(r.reject,{st:'rejected',t:'rejected',etk:0,permit:false},'ret: hak ve ödeme yok');assert.equal(r.dup.ok,false,'mükerrer / sonuçlanmış oy reddi');}
 else{assert.notEqual(r.both,'open');assert.equal(r.abOneWay,false);assert.equal(r.ask.ok,false);}
});

/* ───── B1: ambargo / savaş / abluka / askerî geçiş ───── */
test('B1 4–5 sıçramalık yolda ambargo, savaş, abluka, bilinmeyen sistem ve askerî passage ticareti eskisi gibi kapatır; ticari izin askerî geçiş açmaz',()=>{
 const out={};
 out.base5=J(world(5),'!!R(A,B,0,5)');
 out.embargoAB=J(world(5),`(()=>{A.embargo[B.id]=true;return {r:Commerce.legGate(A,B,{r:'min',v:12,source:0,target:5,every:30,months:12},{live:true}),pv:Commerce.preview(A,B,0,5,12,8).code};})()`);
 out.warTransit=J(world(5),`(()=>{G.sys[2].owner=X.id;const before=!!R(A,B,0,5);A.war[X.id]=X.war[A.id]=true;return [before,!!R(A,B,0,5)];})()`);
 out.blockade=J(world(4),`(()=>{G.sys[2].cr=1;return !!R(A,B,0,4);})()`);
 out.embargoMid=J(world(8,{mid:4}),`(()=>{X.portTransit={[A.id]:G.day+360,[B.id]:G.day+360};const b=!!R(A,B,0,8);X.embargo[A.id]=true;return [b,!!R(A,B,0,8)];})()`);
 out.passageOnly=J(world(8,{mid:4}),`(()=>{X.passage={[A.id]:true};return {route:!!R(A,B,0,8),enter:canEnter(A,G.sys[4])};})()`);
 out.permitOnly=J(world(8,{mid:4}),`(()=>{X.portTransit={[A.id]:G.day+360,[B.id]:G.day+360};return {route:!!R(A,B,0,8),enter:canEnter(A,G.sys[4])};})()`);
 const L=LIM(world(3));rec({case:'B1',L,...out});
 assert.equal(out.base5,L>=5);assert.match(out.embargoAB.r,/Ambargo/);assert.equal(out.embargoAB.pv,'embargo');
 assert.deepEqual(out.warTransit,[L>=5,false]);assert.equal(out.blockade,false);assert.deepEqual(out.embargoMid,[L>=4,false]);
 assert.deepEqual(out.passageOnly,{route:false,enter:true},'askerî geçiş ticari aktarma değildir');
 assert.deepEqual(out.permitOnly,{route:L>=4,enter:false},'ticari izin askerî filoya geçiş açmaz');
});

/* ───── C1: kapasite, stok, gerçek konvoy, kayıp ───── */
test('C1 5 sıçrama: kapasite fazlası ve stok eksiği reddedilir; gerçek konvoy tek makbuzla teslim; sayaç ≤ L; kayıp konvoy mal yaratmaz',()=>{
 const h=world(5),L=LIM(h);
 const r=J(h,`(()=>{const out={};const it={r:'min',v:12,source:0,target:5,every:30,months:12};
  out.cap=Commerce.legGate(A,B,{...it,v:routeVolume(A,0,5)+1},{live:true});const m=A.res.min;A.res.min=0;out.stock=Commerce.legGate(A,B,it,{live:true,stock:true});A.res.min=m;
  const g0=goods('min'),e0=goods('ene'),b0=B.res.min;out.signed=!!executeDeal(freight(5));let maxH=0,seen=[];
  for(let d=0;d<45;d++){sail(1);for(const v of Commerce.state().convoys){maxH=Math.max(maxH,v.hops??0);seen.push(v.hops??0);}}
  const vs=Commerce.state().convoys;out.n=vs.length;out.del=vs.filter(v=>v.status==='delivered').map(v=>({id:v.id,receipt:v.receipt,route:v.route.length-1,r:v.r,delivered:v.delivered}));
  out.maxH=maxH;out.conserve=[goods('min')-g0,goods('ene')-e0];out.bGot=B.res.min-b0;
  const c=Commerce.state().contracts[0];if(c)Commerce.cancel(c.id,A);
  return out;})()`);
 rec({case:'C1',L,...r});
 assert.match(r.cap,/kapasite/i);assert.match(r.stock,L>=5?/depoda yeterli/:/sıçrama içinde/,'stok kapısı (K0: önce rota kapısı)');
 assert.equal(r.signed,L>=5,'sözleşme');
 if(L>=5){assert.equal(r.del.length,2,'iki yön birer teslim '+JSON.stringify(r.del));assert.ok(r.del.every(v=>v.receipt===v.id&&v.route===5),'tek makbuz, 5 sıçramalık yol');
  assert.ok(r.maxH<=L,'sayaç sınırı aşmadı '+r.maxH);assert.equal(r.maxH,5);assert.equal(r.bGot,12,'B tam 12 mineral aldı (bir kez)');}
 const h2=world(5);const lost=J(h2,`(()=>{const g0=goods('min'),b0=B.res.min;executeDeal(freight(5));sail(6);const v=Commerce.state().convoys.find(v=>v.r==='min');
  if(!v)return {skip:true};Commerce.finish(v,'destroyed','test kaybı');sail(30);return {d:goods('min')-g0,b:B.res.min-b0,st:v.status,lost:v.lost};})()`);
 rec({case:'C1-lost',L,...lost});
 if(L>=5){assert.equal(lost.st,'destroyed');assert.equal(lost.b,0,'kayıp kargo teslim edilmedi');assert.ok(lost.d<=1e-9,'mal yaratılmadı '+lost.d);}
});

/* ───── C2: 10 sıçrama, ortada izinli liman: sayaç ikmalde sıfırlanır ───── */
test('C2 10 sıçrama (5 + 5), ortada izinli Ticaret Limanı: gerçek konvoy ikmalde sayacı sıfırlar, legSource = ara liman, tek teslim',()=>{
 const h=world(10,{mid:5}),L=LIM(h);
 const r=J(h,`(()=>{X.portTransit={[A.id]:Number.MAX_SAFE_INTEGER,[B.id]:Number.MAX_SAFE_INTEGER};const out={signed:!!executeDeal(freight(10))};let maxH=0,ls=new Set();
  for(let d=0;d<80;d++){sail(1);for(const v of Commerce.state().convoys){maxH=Math.max(maxH,v.hops??0);if(v.legSource!==undefined)ls.add(v.legSource);}}
  out.maxH=maxH;out.legSource=[...ls];out.del=Commerce.state().convoys.filter(v=>v.status==='delivered').map(v=>[v.id,v.receipt,v.route.length-1]);return out;})()`);
 rec({case:'C2',L,...r});
 assert.equal(r.signed,L>=5);
 if(L>=5){assert.equal(r.del.length,2,JSON.stringify(r));assert.ok(r.del.every(d=>d[0]===d[1]&&d[2]===10));assert.deepEqual(r.legSource,[5]);assert.ok(r.maxH<=5);}
});

/* ───── S1: kaydet / yükle 4. ve 5. sıçramada ───── */
function roundtrip(N,O,pick,label){
 const h=world(N,O),L=LIM(h);if(L<5)return {L,skip:true};
 h.run(`${O.mid!==undefined?'X.portTransit={[A.id]:Number.MAX_SAFE_INTEGER,[B.id]:Number.MAX_SAFE_INTEGER};':''}executeDeal(freight(${N}));`);
 let state=null;for(let i=0;i<400&&!state;i++){h.run('G.day+=.25;Commerce.tick(.25)');state=J(h,`(()=>{const v=Commerce.state().convoys.find(v=>v.r==='min'&&!Commerce.terminal(v)&&(${pick}));return v?{id:v.id,hops:v.hops,t:v.t,step:v.step,legSource:v.legSource??null,at:v.at}:null;})()`);}
 assert.ok(state,label+': hedef konvoy durumu yakalanamadı');
 const save=h.run('serialize()');const h2=world(N,O);h2.sb.S=save;const ok=h2.run('deserialize(S)');assert.equal(ok,true,label+': kayıt yüklenemedi');
 /* Sentetik fikstürün genel Save8 alanları (inc, wildId, yuva/kalıntı) yüklemede yeniden kurulur — genel Save8 devam konusu (PR #94/#95) bu görevin dışında.
    Burada ticaret kaydı roundtrip'i sınanır: yüklenen G.commerce kaydedilenle aynı. */
 assert.equal(h2.run('JSON.stringify(G.commerce)'),h.run('JSON.stringify(G.commerce)'),label+': yükleme sonrası ticaret kaydı aynı');
 for(const x of [h,h2])x.run('sail(70)');
 const a=h.run('JSON.stringify(G.commerce)'),b=h2.run('JSON.stringify(G.commerce)');
 assert.equal(b,a,label+': kesintisiz koşuyla aynı ticaret durumu');assert.equal(h2.run('RND_STATE'),h.run('RND_STATE'),label+': RNG');
 const del=J(h2,`Commerce.state().convoys.filter(v=>v.status==='delivered').map(v=>[v.id,v.receipt])`);
 const del0=J(h,`Commerce.state().convoys.filter(v=>v.status==='delivered').map(v=>[v.id,v.receipt])`);
 assert.deepEqual(del,del0,label+': teslimler kesintisiz koşuyla aynı (aylık sözleşme yeni sefer de gönderir)');assert.ok(del.length>=2&&del.every(d=>d[0]===d[1]),'konvoy başına tek makbuz');
 assert.ok(del.some(d=>d[0]===state.id),label+': kaydedilen konvoy bir kez teslim edildi');
 return {L,state,delivered:del};
}
test('S1a 5 sıçramalık konvoy 4. sıçramayı aşarken (v.hops=4, v.t>0) kaydet → yükle → aynı devam, tek teslim',()=>{
 const r=roundtrip(5,{},'v.hops===4&&v.t>0','S1a');rec({case:'S1a',...r});if(r.skip)return 'NOT RUN';assert.equal(r.state.hops,4);});
test('S1b 10 sıçrama (5 + 5): ikinci etapta legSource=5, v.hops=4, kısmen geçilmiş kenarda kaydet → yükle → aynı devam',()=>{
 const r=roundtrip(10,{mid:5},'v.legSource===5&&v.hops===4&&v.t>0','S1b');rec({case:'S1b',...r});if(r.skip)return 'NOT RUN';assert.equal(r.state.legSource,5);});
test('S1c Save8 doğrulaması: v.hops=5 geçerli kayıt yüklenir; v.hops=6, -1, 2.5 reddedilir; eski ≤3 değer aynen',()=>{
 const h=world(3),L=LIM(h);h.run('executeDeal(freight(3));sail(4);');   /* yalnız sayaç alanı doğrulaması: her iki kökte aynı taban konvoy */
 const out={};for(const n of [3,5,6,-1,2.5]){h.sb.HN=n;const s=h.run('(()=>{const v=Commerce.state().convoys[0];const o=v.hops;v.hops=HN;const s=serialize();v.hops=o;return s;})()');const h2=world(3);h2.sb.S=s;out[n]=h2.run('deserialize(S)');}
 rec({case:'S1c',L,out});
 assert.equal(out[3],true);assert.equal(out[5],L>=5,'5 sıçrama sayacı K1 kaydında geçerli');assert.equal(out[6],false);assert.equal(out['-1'],false);assert.equal(out['2.5'],false);
});

/* ───── S2: K0 kaydındaki 3 sıçramalı konvoy K1'de birebir ───── */
test('S2 K0 (PR #96) Save8 içinde yoldaki 3 sıçramalık konvoy K1 kökünde aynı baytlarla yüklenir ve aynı sürer',()=>{
 if(!CONTROL||CONTROL===ROOT)return 'NOT RUN';
 const src=world(3,{},CONTROL);src.run('executeDeal(freight(3));sail(7);');const save=src.run('serialize()');
 const k0=world(3,{},CONTROL),k1=world(3);for(const x of [k0,k1]){x.sb.S=save;assert.equal(x.run('deserialize(S)'),true);}
 assert.equal(k1.run('serialize()'),k0.run('serialize()'),'aynı K0 kaydı iki kökte aynı Save8 baytlarıyla yüklenir');
 assert.ok(J(k1,'Commerce.state().convoys.some(v=>!Commerce.terminal(v))'),'yolda konvoy var');
 k0.run('sail(60)');k1.run('sail(60)');
 assert.equal(k1.run('serialize()'),k0.run('serialize()'),'60 gün sonra Save8 aynı');assert.equal(k1.run('RND_STATE'),k0.run('RND_STATE'));
 rec({case:'S2',control:CONTROL,same:true});
});

/* ───── K1: durum anahtarı ve deterministik seçim ───── */
test('K1 durum anahtarı: (origin, sistem, sayaç 0..L) çakışmasız; eski *4 adımı 0..5 sayaçta çakışırdı',()=>{
 const h=world(3);const L=LIM(h);if(L<5)return 'NOT RUN';
 const r=J(h,`(()=>{const n=G.sys.length,st=Commerce.hopStride,seen=new Set();let dup=0,dup4=0;const s4=new Set();
  for(let o=0;o<n;o++)for(let id=0;id<n;id++)for(let k=0;k<=Commerce.hopLimit;k++){const key=(o*n+id)*st+k;if(seen.has(key))dup++;seen.add(key);const k4=(o*n+id)*4+k;if(s4.has(k4))dup4++;s4.add(k4);}
  return {st,dup,dup4,n};})()`);
 rec({case:'K1',...r});assert.equal(r.st,6);assert.equal(r.dup,0);assert.ok(r.dup4>0,'eski adım çakışması gösterildi');
});
test('K2 eşit maliyetli iki 5 ve iki 3 sıçramalık yol: seçim deterministik ve tekrarlarda aynı',()=>{
 const mk=(N)=>{const h=world(N);h.sb.NN=N;h.run(`(()=>{const top=[];for(let i=1;i<NN;i++){top.push(40+i);}
  let prev=0;for(const id of top){link(prev,id);G.sys[id].x=G.sys[top.indexOf(id)+1].x;G.sys[id].y=0;prev=id;}link(prev,NN);for(const id of top){G.sys[id].seen=G.emps.map(e=>e.id);}})()`);return h;};
 const out={};for(const N of [3,5]){const a=J(mk(N),`[R(A,B,0,${N}),R(A,B,0,${N}),R(B,A,${N},0)]`),b=J(mk(N),`R(A,B,0,${N})`);out[N]={a,b};
  if(N<=LIM(mk(3))){assert.deepEqual(a[0],a[1]);assert.deepEqual(a[0],b);assert.equal(hops(a[0]),N);}}
 rec({case:'K2',...out});
});

/* ───── N1: ticaret ağı ───── */
for(const N of [3,4,5,6])test(`N1 ticaret ağı: aynı devletin iki limanı / ticaret paktlı limanlar ${N} sıçrama`,()=>{
 const own=world(N,{ownPorts:[N],bAt:30}),L=LIM(own);
 const ownLinks=J(own,'tradeLinks(A).filter(l=>!l.dis).map(l=>[l.a,l.b,l.bl])');
 const h=world(N);
 const r=J(h,`(()=>{const foreign=tradeLinks(A).filter(l=>l.dis).map(l=>[l.a,l.b,l.bl]);const pv=pactValue(A,B);
  const ti=tradeInfo(A);return {foreign,pvLinks:pv.links,enePct:pv.enePct,n:ti.n,cap:ti.cap,ham:ti.ham,mul:ti.mul};})()`);
 rec({case:'N1',N,L,ownLinks,...r});
 assert.equal(ownLinks.length>0,N<=L,'kendi ağ bağı '+JSON.stringify(ownLinks));assert.equal(r.foreign.length>0,N<=L,'paktlı yabancı liman bağı');assert.equal(r.pvLinks>0,N<=L,'pactValue bağı');
 assert.equal(r.enePct,r.pvLinks*7,'pactValue formülü aynı (4+3 / bağ)');
});

/* ───── P1: borsa önizlemesi = gerçek yol ───── */
for(const N of [4,5,6])test(`P1 borsa tek seferlik ilan ${N} sıçrama: boardRouteInfo önizlemesi ile kabul sonrası gerçek konvoy aynı`,()=>{
 const h=world(N),L=LIM(h);
 const r=J(h,`(()=>{A.pact[B.id]=B.pact[A.id]=false;G.council={name:'Sentetik Konsey',founder:0,president:0,members:G.emps.filter(e=>!e.wild).map(e=>e.id),laws:{borsaKur:true},targeted:{},treasury:0,terms:{},voteIn:12,vote:null,dead:false};
  if(typeof marketInit==='function')marketInit();const p=Commerce.boardPost(B,{side:'sell',r:'min',v:20,mode:'once',price:{r:'ene',v:15}});if(!p.ok)return {post:p.why};
  const L=Commerce.boardGet?Commerce.boardGet(p.id):G.market.board.list.find(x=>x.id===p.id);const info=Commerce.boardRouteInfo(L,A.id,{r:'ene',v:15});
  const bid=Commerce.boardBid(A,p.id,null);const acc=bid.ok?Commerce.boardAccept(B,p.id,bid.id):{ok:false,why:bid.why};
  let routes=[];if(acc.ok){sail(2);routes=Commerce.state().convoys.map(v=>({r:v.r,hops:v.route.length-1}));sail(60);}
  return {info,bid:bid.ok||bid.why,acc:acc.ok||acc.why,routes,del:Commerce.state().convoys.filter(v=>v.status==='delivered').length};})()`);
 rec({case:'P1',N,L,...r});
 if(N<=L){assert.equal(r.info.hops,N,JSON.stringify(r));assert.ok(r.info.eta<=150);assert.equal(r.acc,true,JSON.stringify(r));
  assert.ok(r.routes.length===2&&r.routes.every(x=>x.hops===N),'gerçek yol = önizleme '+JSON.stringify(r.routes));assert.equal(r.del,2);}
 else{assert.ok(r.info.why,'önizleme reddi '+JSON.stringify(r.info));assert.notEqual(r.acc,true);}
});

if(process.env.MENZIL5_OUT)fs.writeFileSync(process.env.MENZIL5_OUT,JSON.stringify(matrix,null,1));
console.log(`GEÇEN: ${pass} KALAN: ${fail}${notRun?' NOT RUN: '+notRun:''}`);process.exitCode=fail?1:0;
