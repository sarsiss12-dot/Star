'use strict';
/* KÜLTÜR-V3-AĞAÇLAR-3 — habitat büyümesi, diplomasi, ticaret, askerî ve bilim düğümleri. Her düğümde: gerçek etki, bedel bir kez, ret iz bırakmaz. */
const {assert,J,cult,roundTrip,suite,runtime}=require('./helpers/kultur-v3-fixture');
const S=suite(),test=S.test;

/* ---- P1 habitat ---- */
const HAB=t=>`E.techs.t_habitat=1;var HS=G.sys[2],HP=HS.planets[0];HP.t='${t}';HP.col=null;HP.owner=-1;delete HP.hab;placeHabitat(E,HS,HP);delete HP.col.shock;delete HP.col.shockTot;
 function ay(){HP.col.stab=60;economyTick();return HP.col.pop;}
 function grow(n){const r=[];for(let m=0;m<n;m++){Object.assign(E.res,{yiy:50000,ene:50000,min:50000,tuk:50000});r.push(ay());}return r;}`;
test('H1 · habitat her yaşanmaz gezegende (gaz devi dahil) aynı hızla büyür; ek enerji gideri yok; 5 sınırında durur',()=>{
 const out={},barren=J(runtime(),"Object.keys(PLANETS).filter(k=>!['hab','ast'].includes(PLANETS[k].k)&&k!=='enkaz')");assert.ok(barren.includes('gaz'),'gaz devi listede: '+barren);
 for(const t of barren){const h=cult();h.run(HAB(t));const r=J(h,'({pop:grow(60),cap:HP.col.cap,hab:habOf(E,HP)})');assert.equal(r.hab,0);assert.equal(r.pop.at(-1),5,t);assert.equal(r.cap,5);assert.ok(r.pop.every((v,i)=>!i||v>=r.pop[i-1]));out[t]=r.pop.indexOf(5)+1;}
 assert.equal(new Set(Object.values(out)).size,1,'gezegen türü hızı değiştirmez');return out;
});
test('H2 · mevcut büyüme kuralları geçerli: kriz durdurur, düşük istikrar ve gıda darlığı yavaşlatır; daire 10 yapar; kapalı dünyada eski kural',()=>{
 const run=(pre,n=24)=>{const h=cult();h.run(HAB('gaz')+pre);return J(h,`(()=>{const g=()=>HP.col.pop+HP.col.grow,a=g();for(let m=0;m<${n};m++){if(typeof each==='function')each();ay();}return [g()-a,HP.col.pop];})()`);};
 const tok=run('function each(){E.res.yiy=50000;}',4)[0],ac=run('function each(){E.res.yiy=E.foodNeed*2;}',4)[0];
 const kriz=J((()=>{const h=cult();h.run(HAB('gaz'));return h;})(),"(()=>{const c=HP.col,b=E.crisis;E.crisis='enerji';E.res.ene=-500;const a=c.pop;for(let m=0;m<6;m++){E.res.ene=-5000;economyTick();}return [E.crisis,c.pop-a,c.pop];})()");
 const dusuk=(()=>{const h=cult();h.run(HAB('gaz'));return J(h,'(()=>{const c=HP.col,f=s=>{c.grow=0;c.pop=2;c.stab=s;E.res.yiy=50000;economyTick();return c.grow;};return [f(60),f(20)];})()');})();
 assert.ok(tok>ac&&ac>0,tok+' '+ac);assert.ok(kriz[1]<=0);assert.ok(dusuk[1]<dusuk[0]);
 const d=cult('IY3');d.run(HAB('gaz')+"put(2,'daire');");assert.equal(J(d,'grow(90)').at(-1),10);
 const k=cult();k.run('delete E.culture;delete G.cfg.culture;'+HAB('gaz'));assert.deepEqual(J(k,'[grow(60).at(-1),HP.col.cap]'),[2,7]);
 return {tok,ac,istikrar:dusuk};
});

/* ---- P2 diplomasi ---- */
const DIP=`function meet(...l){for(const a of l)for(const b of l)if(a!==b){G.emps[a].contact[b]=true;G.emps[a].rel[b]=70;}}
 function war(a,b){const x=G.emps[a],y=G.emps[b];x.war[b]=y.war[a]=true;x.warSince={...x.warSince,[b]:G.day};y.warSince={...y.warSince,[a]:G.day};x.warDefense={...x.warDefense,[b]:{since:G.day,defensive:false}};y.warDefense={...y.warDefense,[a]:{since:G.day,defensive:true}};warLedgerOpen(a,b,null);}
 while(G.emps.length<4){const src=G.emps[1],o=JSON.parse(JSON.stringify(src));o.id=G.emps.length;o.name='Devlet '+o.id;o.colonies=[];G.emps.push(o);}
 for(const o of G.emps){o.dead=false;o.wild=false;o.war={};o.ally={};o.pact={};o.nap={};o.contact={};o.rel={};o.embargo={};o.res.etk=500;for(const x of G.emps)if(x!==o)o.rel[x.id]=0;}
 var B=G.emps[2],C=G.emps[3];meet(0,1,2,3);
 function human(...l){for(const id of l)G.emps[id].ai=false;}
 function ask(id){return cultureAsks(G.emps[id]);}
 function yes(id,v=1){const q=ask(id)[0];return cultureCommand(G.emps[id],'yanit',[q.by,q.u,v]);}
 function et(){return G.emps.slice(0,4).reduce((n,o)=>n+o.res.etk,0);}`;
const dip=(...ids)=>{const h=cult(...ids);h.run(DIP);return h;};
test('D1 · Ortak Gündem: iki ayrı insan yanıtı, üç çift birlikte imzalanır; biri reddederse hiç antlaşma doğmaz; elçi masada sayılır',()=>{
 const h=dip('D1');
 const o=J(h,`(()=>{const out={};human(1,2);out.kendi=same(()=>op('gundem','nap',0,1));out.tek=same(()=>op('gundem','nap',1));out.bedel=spent(()=>op('gundem','nap',1,2));out.cift=same(()=>op('gundem','nap',1,2));out.elci=envoysUsed(E);
  out.gorur=[ask(1).length,ask(2).length,ask(3).length];out.baska=same(()=>cultureCommand(C,'yanit',[0,ask(1)[0].u,1]));out.bir=yes(1).ok;out.erken=!!E.nap[1];out.tekrar=same(()=>cultureCommand(A,'yanit',[0,ask(2)[0].u,1]));round();out.iki=yes(2).ok;
  out.nap=[E.nap[1]>G.day,E.nap[2]>G.day,A.nap[2]>G.day,B.nap[1]>G.day];out.bos=[!E.culture.ops,envoysUsed(E)];out.haber=G.news.records.filter(r=>r.title==='Ortak Gündem imzalandı').length;out.surer=same(()=>op('gundem','nap',1,2));
  op('gundem','pact',1,3);yes(1,0);quiet(1);out.ret=[!!E.pact[1],!!A.pact[3],!E.culture.ops];return out;})()`);
 assert.deepEqual(o.bedel,{etk:12});assert.ok(o.kendi&&o.tek);assert.match(o.cift,/bekliyor/);assert.equal(o.elci,1);assert.deepEqual(o.gorur,[1,1,0]);assert.match(o.baska,/açık değil/);assert.equal(o.bir,true);assert.equal(o.erken,false);assert.ok(o.tekrar);
 assert.deepEqual(o.nap,[true,true,true,true]);assert.deepEqual(o.bos,[true,0]);assert.equal(o.haber,1);assert.match(o.surer,/zaten yürürlükte/);assert.deepEqual(o.ret,[false,false,true]);
});
test('D1b · AI imzacı mevcut teklif değerlendirmesiyle yanıtlar: istekliyse 10 günde imzalar, isteksizse süre dolunca kapanır; RNG aynı',()=>{
 const h=dip('DH0');
 const o=J(h,`(()=>{const out={},r=RND_STATE;A.ai=B.ai=true;out.ister=cultureWould(E,A,[{t:'nap'}]);must('gundem','nap',1,2);quiet(20);out.imza=!!(E.nap[1]>G.day&&A.nap[2]>G.day);
  A.rel[0]=-100;remember(A,0,'ihanet');out.istemez=!cultureWould(E,A,[{t:'portTransit'}],[{t:'intel'}]);must('ortaklik',1,'transit','istihbarat');quiet(59);out.acik=cultureOps(E).length;quiet(2);out.kapandi=!E.culture.ops&&!(E.portTransit?.[1]>G.day);out.rng=RND_STATE===r;return out;})()`);
 assert.deepEqual(o,{ister:true,imza:true,istemez:true,acik:1,kapandi:true,rng:true});
});
test('DA0 / DA2 · arabulucu savaşın tarafı olamaz; iki rıza barışı mevcut deftere yazar; konferansta bütün çiftler birlikte biter',()=>{
 const h=dip('DA2');
 const o=J(h,`(()=>{const out={};human(1,2,3);out.savasYok=same(()=>op('masa',1,2,'baris'));war(1,2);E.intel=E.intel||{};for(const i of [1,2,3]){E.intelP={...E.intelP,[i]:100};E.intel[i]=4;}out.biliniyor=knownWarPairs(E).length;
  war(0,3);out.taraf=same(()=>op('masa',0,3,'baris'));makePeace(E,C);out.statuko=op('masa',1,2,'statuko').ok;out.bedel=spent(()=>op('masa',1,2,'baris'));const e0=et();yes(1);yes(2);
  out.sira=cultureWar(1,2);out.kalan=cultureOps(E).map(w=>w.t);const q=ask(1);if(q.length){yes(1);yes(2);}out.bitti=!cultureWar(1,2);out.harc=e0-et();quiet(1);out.kapandi=!E.culture.ops;
  war(1,2);war(1,3);out.salon=same(()=>op('taviz',1,2,3));put(1,'konf_salonu');out.kon=spent(()=>op('taviz',1,2,3));yes(1);yes(2);out.erken=[cultureWar(1,2),cultureWar(1,3)];round();yes(3);out.son=[cultureWar(1,2),cultureWar(1,3)];return out;})()`);
 assert.ok(o.savasYok&&o.taraf&&o.salon);assert.equal(o.biliniyor,1);assert.deepEqual(o.bedel,{etk:30});assert.equal(o.bitti,true);assert.equal(o.kapandi,true);assert.deepEqual(o.kon,{etk:50});assert.deepEqual(o.erken,[true,true]);assert.deepEqual(o.son,[false,false]);return o;
});
test('DA1 · güvence: iki taraf 30 Etki yatırır; saldıranın teminatı ötekine geçer, süre dolunca ve taraf elenince geri döner; toplam Etki korunur',()=>{
 const h=dip('DA1');
 const o=J(h,`(()=>{const out={};human(1,2);const t0=et();must('guvence_oner',1,2);yes(1);out.erken=t0-et();yes(2);out.yatan=t0-et();out.savas=cultureOps(E,'guvence').length;round();war(1,2);quiet(1);out.sonra=[A.res.etk,B.res.etk,t0-et()];out.cekilen=[cultureWar(0,1),cultureWar(0,2)];makePeace(A,B);
  A.res.etk=B.res.etk=E.res.etk=500;const t1=et();must('guvence_oner',0,1);yes(1);out.ben=[E.res.etk,A.res.etk];quiet(181);out.iade=[E.res.etk,A.res.etk,!E.culture.ops];
  must('guvence_oner',1,2);yes(1);yes(2);E.dead=true;quiet(1);out.elendi=[A.res.etk,B.res.etk,!E.culture.ops];E.dead=false;A.res.etk=10;must('guvence_oner',1,2);yes(1);const r=yes(2);out.fakir=[cultureOps(E,'guvence').length,B.res.etk];return out;})()`);
 assert.equal(o.erken,0);assert.equal(o.yatan,60);assert.deepEqual(o.sonra,[470,530,0]);assert.deepEqual(o.cekilen,[false,false]);assert.deepEqual(o.ben,[470,470]);assert.deepEqual(o.iade,[500,500,true]);assert.deepEqual(o.elendi,[500,500,true]);assert.deepEqual(o.fakir,[0,500]);
});
test('DA3 / DH0 / DH1 / DH2 · transit ve ambargo ayrı madde; şartlı teklif mevcut kapıdan; yaptırımda her müttefik bağımsız; ültimatom yalnız istenen sözleşmeyi değiştirir',()=>{
 const a=dip('DA3'),h=dip('DH1','DH2');
 const x=J(a,`(()=>{const out={};human(1,2);out.yok=same(()=>op('gecis',1,2,'ambargo'));setEmbargo(A,B,true);out.kapali=same(()=>op('gecis',1,2,'transit'));out.bedel=spent(()=>op('gecis',1,2,'ambargo'));yes(1);yes(2);out.kalkti=!A.embargo[2];must('gecis',1,2,'transit');yes(1);yes(2);out.izin=[A.portTransit[2]-G.day,B.portTransit[1]-G.day];out.acik=culturePublic(E).filter(p=>p.t==='portTransit').length;return out;})()`);
 assert.match(x.yok,/ambargo yok/);assert.ok(x.kapali);assert.deepEqual(x.bedel,{etk:18});assert.equal(x.kalkti,true);assert.deepEqual(x.izin,[360,360]);assert.equal(x.acik,2);
 const o=J(h,`(()=>{const out={};human(1,2,3);out.bedel=spent(()=>op('ortaklik',1,'transit','nap'));out.cift=same(()=>op('ortaklik',1,'pakt','nap'));yes(1);out.imza=[E.portTransit[1]>G.day,E.nap[1]>G.day];
  out.muttefik=same(()=>op('yaptirim',3,1,2));for(const i of [1,2]){E.ally[i]=G.emps[i].ally[0]=true;}out.yb=spent(()=>op('yaptirim',3,1,2));out.once=[!!E.embargo[3],!!A.embargo?.[3]];yes(1);yes(2,0);out.sonra=[!!A.embargo[3],!!B.embargo?.[3],cultureOps(E,'yaptirim').length];E.ally={};A.ally={};B.ally={};
  A.pact[2]=B.pact[1]=true;out.gecersiz=same(()=>op('ultimatom',1,'izin',2));const r=A.rel[0];out.ub=spent(()=>op('ultimatom',1,'pakt',2));round();yes(1);out.bozuldu=[!A.pact[2],!B.pact[1],r-A.rel[0],cultureWar(0,1)];
  B.pact[3]=C.pact[2]=true;const r2=B.rel[0];must('ultimatom',2,'pakt',3);yes(2,0);quiet(1);out.ret=[!!B.pact[3],r2-B.rel[0],cultureWar(0,2),!!E.embargo[2],!E.culture.ops];return out;})()`);
 assert.deepEqual(o.bedel,{etk:25});assert.match(o.cift,/açık/);assert.deepEqual(o.imza,[true,true]);assert.ok(o.muttefik);assert.deepEqual(o.yb,{etk:40});assert.deepEqual(o.once,[true,false]);assert.deepEqual(o.sonra,[true,false,0]);
 assert.ok(o.gecersiz);assert.deepEqual(o.ub,{etk:55});assert.deepEqual(o.bozuldu,[true,true,18,false]);assert.deepEqual(o.ret,[true,12,false,false,true]);
});
test('DK · bekleyen masa kaydı: gidiş-dönüş aynı, bozuk imzacı / yanıt / madde reddedilir',()=>{
 const h=dip('DH1');h.run("human(1,2);must('ortaklik',1,'transit','nap');for(const i of [1,2])E.ally[i]=G.emps[i].ally[0]=true;must('yaptirim',3,1,2);cultureCommand(A,'yanit',[0,ask(1)[1].u,0])");
 const f=k=>{const g=d=>k(d.emps[0].culture.ops);g.toString=()=>String(k);return g;};
 roundTrip(h,[f(l=>{l[0].p=[0];}),f(l=>{l[0].q=[3];}),f(l=>{l[0].k='yok';}),f(l=>{l[1].e=1;}),f(l=>{l[1].left=91;}),f(l=>{l[0].p=[999];})]);
});

test('SM2 · yalnız gerçek sahte bayrak izi yayılır; üçüncü devletlerin ilişkisi 8 düşer, iz çürürse geri gelir; mağdurun dosyasında çelişki; haber faili açıklamaz',()=>{
 const h=dip('SM2');
 const o=J(h,`(()=>{const out={};out.yok=same(()=>op('hipotez',1,2,0));A.hitLog=[{t:0,k:'sabotaj',by:2,framed:3,caught:false,known:true}];out.baskasinin=same(()=>op('hipotez',1,2,0));A.hitLog[0].framed=0;const r=[C.rel[2],A.rel[2],E.rel[2]],s=falseFlagCost().etk;
  out.bedel=spent(()=>op('hipotez',1,2,0));out.fark=[r[0]-C.rel[2],r[1]-A.rel[2],r[2]-E.rel[2]];out.iz=A.hitLog[0].celiski;out.cift=same(()=>op('hipotez',1,2,0));round();out.sahte=falseFlagCost().etk===s;
  out.haber=G.news.records.filter(x=>/^Fail hipotezi/.test(x.title)).map(x=>x.empires.map(y=>y.id).join());delete A.hitLog[0].framed;quiet(1);out.geri=[C.rel[2]===r[0],!E.culture.ops];return out;})()`);
 assert.ok(o.yok&&o.baskasinin&&o.cift);assert.deepEqual(o.bedel,{etk:65});assert.deepEqual(o.fark,[8,0,0]);assert.equal(o.iz,true);assert.equal(o.sahte,true);assert.deepEqual(o.haber,['1,2']);assert.deepEqual(o.geri,[true,true]);
});
test('S1b · inceleme yalnız adı verilen devlete açılır; tarihli; tekrar ve sahibine paylaşım reddedilir',()=>{
 const h=dip('S1');
 const o=J(h,`(()=>{const out={};human(1,2);G.sys[5].owner=3;E.culture.ops=[{t:'kayit',s:5,d:Math.floor(G.day),x:[]}];out.sahip=same(()=>op('paylas',5,3));out.ok=op('paylas',5,1).ok;out.gor=[1,2,3].map(i=>cultureShared(G.emps[i]).length);out.cift=same(()=>op('paylas',5,1));round();return out;})()`);
 assert.ok(o.sahip&&o.cift);assert.equal(o.ok,true);assert.deepEqual(o.gor,[1,0,0]);
});
/* ---- P3 ticaret temsilciliği: kira, heyet, fuar, teminat ---- */
const {cargoWorld}=require('./helpers/96a-fixture'),{STEP}=require('./helpers/kultur-v3-fixture');
const trade=(...ids)=>{const h=cargoWorld();h.run(STEP+`var E=G.p,A=G.emps[1];G.cfg.culture=true;G.autoSave=false;E.home=0;E.ai=false;A.ai=false;for(const o of [E,A])Object.assign(o.res,{min:5000,ene:5000,ala:5000,yiy:5000,tuk:5000,etk:500});
 function same(f){const a=serialize(),r=RND_STATE,x=f();if(serialize()!==a||RND_STATE!==r)throw Error('ret durumu değiştirdi');if(x.ok)throw Error('kabul edildi');return x.why;}
 function op(k,...a){return cultureCommand(E,k,a);}function must(k,...a){const r=op(k,...a);if(!r.ok)throw Error(k+': '+r.why);return r;}
 function chain(id){const c=CULTURE_BY_ID.get(id);for(const r of c.req)chain(r);const s=cultureState(E);if(s.done.includes(id))return;s.in+=c.k;s.out+=c.k;s.done.push(id);}
 function spent(f){const a={...E.res},r=f();if(!r.ok)throw Error(r.why);const o={};for(const k in a)if(a[k]!==E.res[k])o[k]=a[k]-E.res[k];return o;}
 function yes(v=1){const q=cultureAsks(A)[0];return cultureCommand(A,'yanit',[q.by,q.u,v]);}
 function tick(n){for(let i=0;i<n;i++){advanceCargo(1);cultureTick(1);}}
 function round(){const s=serialize(),i=cultureEnvelopeIssue(JSON.parse(s));if(i)throw Error(i);return s;}
 /* KÜLTÜR-V3-KALİTE.1: önceki sürümde gönderilmiş, liman ucu ve ücreti olmayan öneri; eski kira kuralı bununla sınanır */
 function eskiTemsil(){return cultureOpAdd(E,{t:'temsil',u:Math.round(G.day*2)*128+cultureOps(E).length,p:[1],q:[0],f:SHIP.id,s:SHIP.sys,left:60});}
 var SHIP=newFleet(E,3,[{c:'tem',h:1}],'Temsilci');for(const id of ${JSON.stringify(ids)})chain(id);`);return h;};
test('ET0 · kira: gemi limanda beklerken ev sahibi onaylar; 360 gün; 13. sözleşme yalnız o limandan; gemi giderse ya da ev sahibi kapatırsa biter; savaşta donar',()=>{
 const h=trade('ET0');
 const o=J(h,`(()=>{const out={};out.gemi=[SHIPS.tem.cost,SHIPS.tem.days,SHIPS.tem.up];SHIP.sys=0;out.yer=same(()=>op('temsil',SHIP.id,0,10));SHIP.sys=3;out.bedel=spent(()=>op('temsil',SHIP.id,0,10));out.cift=same(()=>op('temsil',SHIP.id,0,10));delete E.culture.ops;eskiTemsil();round();yes();out.kira=cultureOps(E,'kira').map(w=>[w.e,w.s,w.left]);round();
  const base=()=>{if(!sign())throw Error('sözleşme');const c=G.commerce.contracts[0];for(let i=1;i<12;i++)G.commerce.contracts.push({...JSON.parse(JSON.stringify(c)),id:G.commerce.nextContract++,legs:c.legs.map(l=>({...l,v:.01}))});};
  base();const w=E.culture.ops[0],t={...terms()};t.give=[{...t.give[0],v:.1}];t.want=[{...t.want[0],v:.1}];out.kirali=dealQuote(t).ok;delete E.culture.ops;out.kirasiz=dealQuote(t).reasons[0];E.culture.ops=[w];out.imza=executeDeal(t);out.ondort=dealQuote(t).ok;
  E.war[1]=A.war[0]=true;const l=w.left;tick(10);out.don=[w.left===l,cultureLeaseSlots(E,terms().give.map(g=>({...g,e:0,to:1})))];E.war={};A.war={};tick(10);out.akar=l-w.left;
  out.evsahibi=cultureHosted(A).length;out.kapat=cultureCommand(A,'kira_red',[0,w.u]).ok;out.bitti=!E.culture.ops;must('temsil',SHIP.id,0,10);yes();SHIP.sys=2;tick(1);out.gitti=!E.culture.ops;out.sozlesme=G.commerce.contracts.length;return out;})()`);
 assert.deepEqual(o.gemi,[{min:120,ala:75},90,3]);assert.match(o.yer,/yabancı/);assert.deepEqual(o.bedel,{etk:25});assert.ok(o.cift);assert.deepEqual(o.kira,[[1,3,360]]);
 assert.equal(o.kirali,true);assert.match(o.kirasiz,/sınırı dolu/);assert.equal(o.imza,true);assert.equal(o.ondort,false);assert.deepEqual(o.don,[true,0]);assert.equal(o.akar,10);assert.equal(o.evsahibi,1);assert.deepEqual([o.kapat,o.bitti,o.gitti],[true,true,true]);assert.equal(o.sozlesme,13);
});
test('ET1 · heyet: 200 Mineral, onaysız kapanırsa geri gelir; gemi serbest, ayda 8 Enerji, en çok iki; enerji yoksa ofis kapanır',()=>{
 const h=trade('ET1');
 const o=J(h,`(()=>{const out={};eskiTemsil();yes();const u=E.culture.ops[0].u;out.bedel=spent(()=>op('heyet',u));const m=E.res.min;yes(0);tick(1);out.iade=E.res.min-m;must('heyet',u);tick(1);yes();out.sure=E.culture.ops[0].left;SHIP.sys=2;tick(5);out.surer=cultureOps(E,'kira').length;out.ikinci=same(()=>op('heyet',u));
  const e=E.res.ene;cultureOpsMonth(E,E.culture);out.gider=e-E.res.ene;round();E.res.ene=3;cultureOpsMonth(E,E.culture);tick(1);out.kapandi=[E.res.ene,!E.culture.ops];return out;})()`);
 assert.deepEqual(o,{bedel:{min:200},iade:200,sure:360,surer:1,ikinci:'Bu limanda heyetin var',gider:8,kapandi:[3,true]});
});
test('ET2 · eski bekleyen fuar kaydı: ödenmiş bedel korunur, iki gerçek sefer biter; yeni fuar açılmaz',()=>{
 const h=trade('ET2');
 const o=J(h,`(()=>{const out={};eskiTemsil();yes();const u=E.culture.ops[0].u;out.ayni=same(()=>op('fuar_ac',u,'yiy','min'));G.sys[0].planets[0].col.b.liman=G.sys[3].planets[0].col.b.liman=3;const T=r=>total(r),m0=T('min'),y0=T('yiy');
  out.bedel={ene:60,tuk:30,etk:20};culturePay(E,out.bedel,'Fuar Aç');cultureOpAdd(E,{t:'fuar_ac',u:u+1,p:[1],q:[0],c:u,k:'yiy',j:'min',left:60});
  const s=round();if(!deserialize(s))throw Error(JSON.stringify(saveLoadReject()));const e=G.p,b=G.emps[1],a=[e.res.min,e.res.yiy],q=cultureAsks(b)[0];
  cultureCommand(b,'yanit',[q.by,q.u,1]);
  tick(3);out.yolda=[a[0]-e.res.min,e.res.yiy-a[1]];tick(26);out.ilk=e.res.yiy-a[1];round();tick(40);out.sefer=G.commerce.contracts.filter(c=>c.once).length;out.son=[a[0]-e.res.min,e.res.yiy-a[1]];out.toplam=[T('min')-m0,T('yiy')-y0];out.bitti=!cultureOps(e,'fuar').length;return out;})()`);
 assert.ok(o.ayni);assert.deepEqual(o.bedel,{ene:60,tuk:30,etk:20});assert.deepEqual(o.yolda,[24,0]);assert.equal(o.ilk,24);assert.equal(o.sefer,2);assert.deepEqual(o.son,[48,48]);assert.deepEqual(o.toplam,[0,0]);assert.equal(o.bitti,true);
});
function supplyWorld(){
 const h=trade('ET2');
 h.run(`eskiTemsil();yes();var leaseId=E.culture.ops[0].u;
 G.sys[0].planets[0].col.b.liman=G.sys[3].planets[0].col.b.liman=3;
 Object.assign(E.inc,{yiy:-50,min:120});Object.assign(A.inc,{yiy:100,min:-22});
 var order=[leaseId,...cultureSupplyRows(E,[leaseId])[0][1]];`);
 return h;
}
test('ET2 · aylık tedarik: Konsey ve borsa kapalıyken ikili rıza, gerçek yükleme ve üç teslimat',()=>{
 const h=supplyWorld();
 const o=J(h,`(()=>{const out={args:order.slice(1)},t=[total('min'),total('yiy')],stocks=[{...E.res},{...A.res}],rng=RND_STATE;
  out.bedel=spent(()=>op('tedarik_agi',...order));
  out.erken=[G.commerce.contracts.length,E.res.min===stocks[0].min,A.res.yiy===stocks[1].yiy];
  out.baska=same(()=>cultureCommand(G.emps[2],'yanit',[E.id,cultureAsks(A)[0].u,1]));
  out.cift=same(()=>op('tedarik_agi',...order));
  const q=cultureAsks(A)[0];yes();out.tekrar=same(()=>cultureCommand(A,'yanit',[q.by,q.u,1]));
  tick(4);out.yolda=[stocks[0].min-E.res.min,E.res.yiy-stocks[0].yiy];tick(86);
  out.mal=[E.res.min-stocks[0].min,E.res.yiy-stocks[0].yiy];
  out.son=[G.commerce.contracts.length,G.commerce.convoys.filter(v=>v.status==='delivered').length,total('min')-t[0],total('yiy')-t[1],RND_STATE===rng];return out;})()`);
 assert.deepEqual(o.args,[0,'yiy','min',50,40]);assert.deepEqual(o.bedel,{});assert.deepEqual(o.erken,[0,true,true]);
 assert.ok(o.baska&&o.cift&&o.tekrar);assert.deepEqual(o.yolda,[40,0]);
 assert.deepEqual(o.mal,[-120,150]);assert.deepEqual(o.son,[1,6,0,0,true]);return o;
});
test('ET2 · kapasite, pakt ve onay sırasında savaş kapıları',()=>{
 const h=supplyWorld();
 const o=J(h,`(()=>{const out={};out.fazla=same(()=>op('tedarik_agi',...order.slice(0,-1),1000));
  delete A.pact[E.id];out.pakt=same(()=>op('tedarik_agi',...order));A.pact[E.id]=true;
  must('tedarik_agi',...order);E.war[A.id]=A.war[E.id]=true;out.savas=same(()=>yes());tick(1);
  out.son=[G.commerce.contracts.length,cultureAsks(A).length];return out;})()`);
 assert.ok(o.fazla);assert.match(o.pakt,/ticaret anlaşması/);assert.match(o.savas,/Savaş/);assert.deepEqual(o.son,[0,0]);
});
test('ET2 · önceki sözleşme hat kapasitesini azaltır; gemi kaybından sonra pending imza uygulanamaz',()=>{
 const h=supplyWorld();
 const o=J(h,`(()=>{const t=terms();t.give[0].v=30;t.want[0].v=32;
  if(!executeDeal(t))throw Error('Kontrol hattı imzalanmadı');
  const next=cultureSupplyRows(E,[leaseId])[0][1];
  must('tedarik_agi',leaseId,...next);
  G.fleets=G.fleets.filter(f=>f!==SHIP);
  const ret=same(()=>yes());quiet(1);
  return {next,ret,act:G.commerce.contracts.length,ask:cultureAsks(A).length};})()`);
 assert.deepEqual(o.next,[0,'yiy','min',28,22]);
 assert.match(o.ret,/Temsilcisi limandan ayrıldı/);assert.deepEqual([o.act,o.ask],[1,0]);return o;
});
test('ET2 · bekleyen imza ve yoldaki yeni sözleşme yüklenir; N/R/R2 yük/id/stok ve RNG eşit',()=>{
 const h=supplyWorld();
 h.run("must('tedarik_agi',...order);");
 const original=h.run('round()');let expected;
 for(const mode of ['N','R','R2']){
  if(mode!=='N'){h.sb.saveEt=original;assert.equal(h.run('deserialize(saveEt)'),true);}
  h.run("var qEt=cultureAsks(G.emps[1])[0];cultureCommand(G.emps[1],'yanit',[qEt.by,qEt.u,1]);tick(4);");
  if(mode==='R2'){h.sb.saveEt=h.run('round()');assert.equal(h.run('deserialize(saveEt)'),true);}
  const result=J(h,"(()=>{tick(86);return [G.emps.slice(0,2).map(e=>e.res),G.commerce.contracts,G.commerce.convoys,RND_STATE];})()");
  if(mode==='N')expected=result;else assert.deepEqual(result,expected,mode);
 }
});
test('ET3 · teminat: iki taraf 30 Etki; gerçek konvoy kaybında gönderenden alıcıya 10; süre ya da sözleşme bitince kalan döner; toplam Etki sabit',()=>{
 const h=trade('ET3');
 const o=J(h,`(()=>{const out={};if(!sign())throw Error();const c=G.commerce.contracts[0],e=()=>[E.res.etk,A.res.etk],sum=()=>E.res.etk+A.res.etk+cultureOps(E,'teminat').reduce((n,w)=>n+w.h[0]+w.h[1],0),t0=sum();must('teminat_oner',c.id);yes();out.yatan=e();
  tick(4);const v=G.commerce.convoys.find(v=>v.e===0);Commerce.finish(v,'destroyed','test');tick(1);out.kayip=e();tick(3);out.birKez=e();out.sabit=sum()===t0;round();Commerce.cancel(c.id,E);tick(1);out.iade=e();out.sonuc=[sum()===t0,!E.culture.ops];return out;})()`);
 assert.deepEqual(o,{yatan:[470,470],kayip:[470,480],birKez:[470,480],sabit:true,iade:[490,510],sonuc:[true,true]});
});

/* ---- P4 askerî ve perde ---- */
const MIL=`E.contact[1]=A.contact[0]=true;E.war[1]=A.war[0]=true;for(const e of [E,A]){e.dead=false;e.wild=false;}warLedgerOpen(0,1,null);G.fleets=[];
 function foeSys(s,b={}){G.sys[s].owner=1;G.sys[s].nest=null;G.sys[s].ruin=null;G.sys[s].built=b;const T=G.sys[s].planets[0];T.owner=1;T.col=JSON.parse(JSON.stringify(G.sys[0].planets[0].col));Object.assign(T.col,{e:1,pop:8,stab:60,shield:0,garrison:400});A.colonies=[{s,p:0}];A.home=s;return T;}
`;
const mil=(...ids)=>{const h=cult(...ids);h.run(MIL);return h;};
test('AT1 · yük gerçek muharebede tek yapıya, donanmanın yörüngeye ulaşan ateşi kadar ek hasar verir; bir kez; gemi ya da hedef yoksa yük geri gelir',()=>{
 const h=mil('AT1');
 const o=J(h,`(()=>{const out={};const T=foeSys(6,{platform:1,yorunge_kalkani:1});out.gemi=[SHIPS.ksg.cost,SHIPS.ksg.days,SHIPS.ksg.up,SHIPS.ksg.upA];const k=newFleet(E,6,[{c:'ksg'}],'Kuşatma');out.yalniz=same(()=>op('ksg_yuk',k.id,'platform'));const f=newFleet(E,6,Array.from({length:6},()=>({c:'kor'})),'Donanma');
  out.olmayan=same(()=>op('ksg_yuk',k.id,'notron_kale'));out.bedel=spent(()=>op('ksg_yuk',k.id,'yorunge_kalkani'));out.cift=same(()=>op('ksg_yuk',k.id,'platform'));const w=E.culture.ops;round();
  const D=()=>Object.entries(G.sys[6].orbitDamage||{}).reduce((n,x)=>n+x[1],0),hits=[];const seed=RND_STATE;const fire=()=>{RND_STATE=seed;G.sys[6].orbitDamage=undefined;delete G.sys[6].orbitDamage;for(const x of G.fleets)for(const s of x.ships)s.h=1;battleRound(G.sys[6],0,G.fleets.filter(x=>x.e===0),1,[],0,1);return {...G.sys[6].orbitDamage};};
  for(const x of G.fleets)x.combat=2;out.yuklu=fire();out.harcandi=!E.culture.ops;for(const x of G.fleets)x.combat=2;out.yuksuz=fire();out.D=D();
  must('ksg_yuk',k.id,'platform');const r=[E.res.ene,E.res.ala];delete G.sys[6].built.platform;quiet(1);out.iade=[E.res.ene-r[0],E.res.ala-r[1],!E.culture.ops];
  G.sys[6].built={};for(const x of G.fleets)x.combat=0;T.col.shield=20;T.col.b.kale=2;const g=()=>{T.col.shield=20;invasionTick();return 20-T.col.shield;};out.duz=g();must('ksg_yuk',k.id,'gezegen',T.i);out.ekli=g();out.bitti=!E.culture.ops;return out;})()`);
 assert.deepEqual(o.gemi,[{ala:170,min:170},150,28,4]);assert.ok(o.yalniz&&o.olmayan&&o.cift);assert.deepEqual(o.bedel,{ene:40,ala:12});assert.equal(o.harcandi,true);
 const t=x=>Object.values(x).reduce((a,b)=>a+b,0);assert.ok(o.yuklu.yorunge_kalkani>(o.yuksuz.yorunge_kalkani||0));assert.ok(t(o.yuklu)<=2*t(o.yuksuz)+1e-6&&t(o.yuklu)>t(o.yuksuz),JSON.stringify([o.yuklu,o.yuksuz]));assert.deepEqual(o.iade,[40,12,true]);
 const net=o.ekli-o.duz;assert.ok(net>0,JSON.stringify(o));assert.equal(o.bitti,true);return {yorunge:[t(o.yuksuz),t(o.yuklu)],kalkan:[o.duz,o.ekli]};
});
test('AT3 · Geçici Depo: yalnız fetihten önceki gerçek kuşatmada ikmal; ayda 10 Enerji; 90 gün; A1 stokuyla toplanmaz ve onu harcamaz; kuşatma kalkınca düşer',()=>{
 const h=mil('AT3','A1');
 const o=J(h,`(()=>{const out={};foeSys(6);const f=newFleet(E,6,[{c:'kor'},{c:'kor'}],'Cephe'),N=()=>isSupplyNode(E,G.sys[6]);out.once=N();out.bos=same(()=>op('depo',5));cultureOpAdd(E,{t:'ikmal',s:6,n:50});out.a1=same(()=>op('depo',6));delete E.culture.ops;
  out.bedel=spent(()=>op('depo',6));out.ikmal=N();out.cift=same(()=>op('depo',6));round();const e=E.res.ene;cultureOpAdd(E,{t:'ikmal',s:6,n:50});cultureOpsMonth(E,E.culture);out.ay=[e-E.res.ene,cultureOps(E,'ikmal')[0].n];cultureOpEnd(E,cultureOps(E,'ikmal')[0]);
  quiet(89);out.surer=N();quiet(2);out.doldu=N();must('depo',6);f.sys=5;quiet(1);out.dustu=N();f.sys=6;must('depo',6);G.sys[6].owner=0;quiet(1);out.fetih=!E.culture.ops;return out;})()`);
 assert.deepEqual([o.once,o.ikmal,o.surer,o.doldu,o.dustu,o.fetih],[false,true,true,false,false,true]);assert.ok(o.bos&&o.cift);assert.match(o.a1,/A1/);assert.deepEqual(o.bedel,{min:100,ene:40});assert.deepEqual(o.ay,[10,50]);
});
test('AK1 · canlı görüş, gerçek savaş ve destekleyecek savunma şart; 15 gün; ham hasar bir turluk savunma ateşinin üçte birini aşmaz; görüş / barış / hareket atışı durdurur; bedel yalnız atışta',()=>{
 const h=mil('AK1');
 const o=J(h,`(()=>{const out={},S=G.sys[0],n=S.lanes[0];for(const s of [0,n]){G.sys[s].nest=null;G.sys[s].ruin=null;}G.sys[n].owner=0;const f=newFleet(A,n,Array.from({length:4},()=>({c:'kru'})),'Akın');updateVision();out.yok=same(()=>op('top',0,f.id));put(0,'yildiz_topu');out.savunmasiz=same(()=>op('top',0,f.id));const d=newFleet(E,n,Array.from({length:6},()=>({c:'kru'})),'Savunma');updateVision();
  const far=G.sys.find(s=>s.id!==0&&s.id!==n&&!S.lanes.includes(s.id));f.sys=far.id;newFleet(E,far.id,[{c:'kor'}],'Uzak');updateVision();out.uzak=same(()=>op('top',0,f.id));f.sys=n;updateVision();
  const r0={...E.res};must('top',0,f.id);out.hazirlik=Object.keys(r0).every(k=>r0[k]===E.res[k]);out.tek=same(()=>op('top',0,f.id));round();quiet(14);out.erken=E.res.ene===r0.ene;const hull=()=>f.ships.reduce((n,s)=>n+maxHull(s.c,A)*s.h,0),h0=hull(),power=sideStats(E,[d],A,1).dmg+orbitDefenseAlive(G.sys[n],0)*.08,m=warLedgerFind(0,1).metrics.map(x=>x.damageDealt+x.damageTaken),rr=warLedgerFind(0,1).metrics[0].rounds;quiet(1);
  out.bedel=[r0.ene-E.res.ene,r0.ala-E.res.ala];out.hasar=h0-hull();out.tavan=power/3;out.defter=warLedgerFind(0,1).metrics.map((x,i)=>x.damageDealt+x.damageTaken-m[i]);out.tur=warLedgerFind(0,1).metrics[0].rounds-rr;out.sahip=G.sys[n].owner;out.bitti=!E.culture.ops;
  const e=E.res.ene;must('top',0,f.id);f.sys=far.id;quiet(1);out.gitti=[!E.culture.ops,E.res.ene===e];f.sys=n;updateVision();must('top',0,f.id);makePeace(E,A,undefined,{force:true,quiet:true});quiet(1);out.baris=[!E.culture.ops,E.res.ene===e];return out;})()`);
 assert.match(o.yok,/Yıldız Topu/);assert.match(o.savunmasiz,/savunman yok/);assert.match(o.uzak,/menzil/);assert.equal(o.hazirlik,true);assert.ok(o.tek);assert.equal(o.erken,true);assert.deepEqual(o.bedel,[65,16]);
 assert.ok(o.hasar>0&&o.hasar<=o.tavan+1e-6,JSON.stringify([o.hasar,o.tavan]));assert.ok(o.defter.every(x=>Math.abs(x-o.hasar)<1e-6));assert.equal(o.tur,0);assert.equal(o.sahip,0);assert.equal(o.bitti,true);assert.deepEqual(o.gitti,[true,true]);assert.deepEqual(o.baris,[true,true]);return {hasar:o.hasar,tavan:o.tavan};
});
test('AK2 · ikinci sıçrama yalnız aradaki çalışan kendi rölesiyle; yıldız kapısı sayılmaz; 95 Enerji ve 22 Alaşım; hedef başına en çok iki top',()=>{
 const h=mil('AK1','AK2');
 const o=J(h,`(()=>{const out={};let a,m,t;for(const s of G.sys){const x=G.sys[s.lanes.find(i=>G.sys[i].lanes.length>1)],y=x&&x.lanes.find(i=>i!==s.id&&!s.lanes.includes(i));if(y!==undefined){a=s.id;m=x.id;t=y;break;}}for(const s of G.sys){s.nest=null;s.ruin=null;s.owner=-1;}
  for(const s of [a,m,t])G.sys[s].owner=0;put(a,'yildiz_topu');const f=newFleet(A,t,[{c:'kru'},{c:'kru'}],'Akın');newFleet(E,t,Array.from({length:4},()=>({c:'kru'})),'Savunma');G.sys[a].built.kapi=0;G.sys[t].built={kapi:0};updateVision();out.kapi=same(()=>op('top',a,f.id));put(m,'ates_role');out.hop=cultureGunHop(E,a,t);
  const r=[E.res.ene,E.res.ala];must('top',a,f.id);quiet(15);out.bedel=[r[0]-E.res.ene,r[1]-E.res.ala];const near=G.sys[t].lanes.slice(0,3);out.komsu=near.length;const guns=[t,m];for(const s of guns)put(s,'yildiz_topu');must('top',a,f.id);must('top',m,f.id);out.uc=same(()=>op('top',t,f.id));round();G.sys[m].built.ates_role=undefined;delete G.sys[m].built.ates_role;quiet(1);out.kalan=cultureOps(E,'top').map(w=>w.s===m);return out;})()`);
 assert.match(o.kapi,/menzil/);assert.equal(o.hop,2);assert.deepEqual(o.bedel,[95,22]);assert.match(o.uc,/en çok iki/);assert.deepEqual(o.kalan,[true]);
});
test('BE3 · perde yalnız kendi sisteminde, yalnız etkin günlerde Alan Yayıcısını siler; özel materyal kapalıysa kilitli',()=>{
 const h=mil('BE3');
 const o=J(h,`(()=>{const out={kapali:cultureLockText('BE3')};G.cfg.strategic=true;out.acik=cultureLockText('BE3');chain('BE2',A);G.day=600;const c=G.sys[0].planets[0].col;c.b.kale=3;E.res.ene=9000;const gain=()=>{c.shield=0;groundTick();return c.shield;};out.normal=gain();cultureOpAdd(A,{t:'yayici',s:0,f:1,a:600,b:620});out.yok=same(()=>op('perde',0));put(0,'perde_tesisi');
  G.day=630;out.alan=gain();G.day=610;out.bedel=spent(()=>op('perde',0));out.cift=same(()=>op('perde',0));round();G.day=630;out.yari=gain();cultureOps(E,'perde')[0].s=1;out.baska=gain();return out;})()`);
 assert.match(o.kapali,/Özel materyaller/);assert.equal(o.acik,'');assert.deepEqual(o.bedel,{ene:45});assert.ok(o.yok&&o.cift);assert.equal(o.normal,4);assert.ok(Math.abs(o.alan-4/3)<1e-9);assert.ok(Math.abs(o.yari-8/3)<1e-9);assert.equal(o.baska,o.alan);
});
/* ---- P5 warp ---- */
const WARP=`E.techs.f_sensor=1;for(const s of G.sys){s.nest=null;s.ruin=null;if(s.id){for(const p of s.planets){p.col=null;p.owner=-1;}s.owner=-1;s.built={};}}Object.assign(G.sys[10],{x:0,y:75});Object.assign(G.sys[11],{x:0,y:115});G.fleets=[];const D=cultureWarpUnit(E),S0=G.sys[0];
 function fly(n){const out=[];for(let i=0;i<n*2;i++){G.day+=.5;stepFleets(.5);cultureTick(.5);}}
 const far=(a,b)=>G.sys.filter(s=>s.id!==0&&!S0.lanes.includes(s.id)&&dist(S0,s)/D>a&&dist(S0,s)/D<=b).sort((x,y)=>dist(S0,x)-dist(S0,y));
 function eye(s){return newFleet(E,s,[{c:'bil'}],'Göz');}`;
const warp=(...ids)=>{const h=cult(...ids);h.run(WARP);return h;};
test('BB0 · araştırma kapısı, bedel ve süre tasarımdaki gibi; yol sistemsizdir; varışta 12 gün %20; düzenli hattan hızlı değil',()=>{
 const h=warp('BB0');
 const o=J(h,`(()=>{const out={D};delete E.techs.f_sensor;out.merkezsiz=same(()=>op('tek_warp',0));put(0,'nav_merkez');out.tek=same(()=>op('tek_warp',0));E.techs.f_sensor=1;must('tek_warp',0);out.cift=same(()=>op('tek_warp',0));E.res.ara=900;cultureResearch(E);out.ara=[E.res.ara,cultureOps(E,'warp_ar')[0].x];round();E.res.ara=900;cultureResearch(E);out.ara2=[E.res.ara,cultureWarpHas(E,'warp')];
  const t=far(.9,2)[0],f=newFleet(E,0,[{c:'kru'},{c:'kru'},{c:'kor'}],'Sefer');updateVision();out.kor=same(()=>op('warp',f.id,0,t.id));const g=eye(t.id);updateVision();out.uzak=same(()=>op('warp',f.id,0,far(2.01,9)[0].id));out.profil=same(()=>op('warp',f.id,1,t.id));out.ayni=same(()=>op('warp',f.id,0,0));
  const kol=newFleet(E,0,[{c:'kol'}],'Yerleşim');out.kol=same(()=>op('warp',kol.id,0,t.id));f.path=[S0.lanes[0]];out.emirli=same(()=>op('warp',f.id,0,t.id));f.path=[];f.combat=1;out.savas=same(()=>op('warp',f.id,0,t.id));f.combat=0;
  const q=dist(S0,t)/D;out.q=q;out.liste=CULTURE_OPS.warp.opts(E,[f.id,0]).some(x=>x[1][0]===t.id);out.bedel=spent(()=>op('warp',f.id,0,t.id));out.beklenen=[Math.ceil(30+6*7*q),12*q];out.mv={...f.mv};out.sys0=[];round();fly(Math.floor(12*q)-1);out.yolda=[f.sys,cultureWarpNear(f),fleetStatus(f).t];S0.owner=-1;updateVision();S0.owner=0;out.emir=same(()=>op('warp',f.id,0,t.id));
  const gor=pVis(G.sys[t.id]);G.fleets=G.fleets.filter(x=>x!==g);const sv=round();fly(4);out.var=[f.sys===t.id,f.path.length,f.mv,f.warpT-G.day>8];const tk=sideTakeMul([f]);fly(13);out.ceza=[tk/sideTakeMul([f]),f.warpT===undefined];
  out.hat=dist(S0,G.sys[S0.lanes[0]])/fleetSpeed(f)<12*dist(S0,G.sys[S0.lanes[0]])/D;return out;})()`);
 assert.match(o.merkezsiz,/Navigasyon/);assert.match(o.tek,/Derin Uzay/);assert.match(o.cift,/sürüyor/);assert.deepEqual(o.ara,[0,900]);assert.deepEqual(o.ara2,[400,true]);
 assert.match(o.kor,/canlı görüş/);assert.match(o.uzak,/menzil/);assert.match(o.profil,/kalibrasyon/);assert.match(o.ayni,/Başka/);for(const k of ['kol','emirli','savas','emir'])assert.match(o[k],/Boşta/);assert.equal(o.liste,true);
 assert.deepEqual(o.bedel,{ene:o.beklenen[0]});assert.ok(Math.abs(o.mv.warp-o.beklenen[1])<1e-9);assert.equal(o.yolda[0],-1);assert.match(o.yolda[2],/^WARP/);assert.deepEqual(o.var,[true,0,null,true]);assert.ok(Math.abs(o.ceza[0]-1.25)<1e-9);assert.equal(o.ceza[1],true);assert.equal(o.hat,true);return {q:o.q,bedel:o.bedel.ene,gun:o.mv.warp};
});
test('BB0 · sınır: izinsiz ülkeye kalkış ve iniş yok, izin yolda kalkarsa filo döner, bedel gelmez; düşmana iniş gerçek muharebe; bölme cezayı silmez; kayıt aynı günde aynı yerde sürer',()=>{
 const h=warp('BB0');h.run("put(0,'nav_merkez');cultureOpAdd(E,{t:'warp_tek',k:'warp'})");
 const o=J(h,`(()=>{const out={},t=far(.9,2)[0],f=newFleet(E,0,Array.from({length:6},()=>({c:'kru'})),'Sefer');E.contact[1]=A.contact[0]=true;for(const x of [E,A]){x.dead=false;x.wild=false;x.war={};x.ally={};}G.wildId=G.wildId;t.owner=1;const c=JSON.parse(JSON.stringify(S0.planets[0].col));t.planets[0].owner=1;t.planets[0].col=c;eye(t.id);updateVision();
  out.izinsiz=same(()=>op('warp',f.id,0,t.id));A.passage={...(A.passage||{}),0:G.day+999};out.izin=op('warp',f.id,0,t.id).ok;const e0=E.res.ene;fly(3);delete A.passage[0];const T=f.mv.warp;fly(Math.ceil(T)-2);out.don=[f.mv&&f.mv.to,f.mv&&f.mv.back,f.path.join(),f.sys];fly(Math.ceil(T)+1);out.ev=[f.sys,f.path.length,E.res.ene===e0];
  E.war[1]=A.war[0]=true;warLedgerOpen(0,1,null);const d=newFleet(A,t.id,Array.from({length:4},()=>({c:'kru'})),'Nöbet');f.combat=0;f.warpT=undefined;delete f.warpT;updateVision();must('warp',f.id,0,t.id);round();h_=serialize();fly(Math.ceil(f.mv.warp)+1);out.in=f.sys===t.id;const b=[f,d].map(x=>x.ships.reduce((n,s)=>n+s.h,0));for(let i=0;i<6;i++)combatTick(1);out.savas=[f,d].map((x,i)=>x.ships.reduce((n,s)=>n+s.h,0)<b[i]);
  const y=newFleet(E,0,[{c:'kru'},{c:'kru'}],'Böl');y.warpT=G.day+9;const z=fleetFederalCopy(y,newFleet(E,0,[{c:'kru'}],'Yarı'));out.bol=z.warpT===y.warpT;delete z.warpT;y.combat=z.combat=0;out.bir=[mergeFleetInto(E,z,[y]).ok,z.warpT>G.day];return out;})()`);
 assert.match(o.izinsiz,/geçiş iznin/);assert.equal(o.izin,true);assert.deepEqual(o.don,[0,true,'0',-1]);assert.deepEqual(o.ev,[0,0,true]);assert.equal(o.in,true);assert.deepEqual(o.savas,[true,true]);assert.equal(o.bol,true);assert.deepEqual(o.bir,[true,true]);
 const g=roundTripFly(h);assert.equal(g[0],g[1]);
});
/* yolda kaydedilen filo: yüklenen dünya ile süren dünya aynı günde aynı yerde */
function roundTripFly(h){const g=runtime();g.sb.S=h.run('h_');assert.equal(g.run('deserialize(S)'),true,JSON.stringify(g.run('saveLoadReject()')));h.sb.S=h.run('h_');h.run('deserialize(S)');const go="(()=>{for(let i=0;i<40;i++){G.day+=.5;stepFleets(.5);cultureTick(.5);}return JSON.stringify([G.day,G.fleets.map(f=>[f.id,f.sys,f.x,f.y,f.mv,f.warpT,f.path]),RND_STATE]);})()";
 const d=JSON.parse(h.run('h_')),bad=JSON.parse(JSON.stringify(d));bad.fl.find(f=>f.mv?.warp).mv.warp=0;g.sb.S=JSON.stringify(bad);assert.equal(g.run('deserialize(S)'),false);const off=JSON.parse(JSON.stringify(d));off.cfg.culture=false;for(const e of off.emps)delete e.culture;g.sb.S=JSON.stringify(off);assert.equal(g.run('deserialize(S)'),false);
 g.sb.S=h.run('h_');assert.equal(g.run('deserialize(S)'),true);return [h.run(go),g.run(go)];}
test('BB1 · ölçüm 15 gün canlı görüş ister, düşman savunması bozar; geçerli ölçüm 60 gün görüşsüz kalkış açar',()=>{
 const h=warp('BB1');h.run("put(0,'nav_merkez');cultureOpAdd(E,{t:'warp_tek',k:'warp'})");
 const o=J(h,`(()=>{const out={},t=far(.9,2)[0],f=newFleet(E,0,[{c:'kru'}],'Sefer');let g=eye(t.id);updateVision();out.yok=same(()=>op('hedef_olc',0,t.id));put(0,'gozlem_ist');out.bedel=spent(()=>op('hedef_olc',0,t.id));out.cift=same(()=>op('hedef_olc',0,t.id));quiet(5);G.fleets=G.fleets.filter(x=>x!==g);updateVision();out.gor=pVis(t);quiet(1);out.kesik=cultureOps(E,'hedef_bak').length;out.kalkis0=same(()=>op('warp',f.id,0,t.id));
  g=eye(t.id);updateVision();must('hedef_olc',0,t.id);quiet(5);E.war[1]=A.war[0]=true;A.dead=false;const d=newFleet(A,t.id,[{c:'kru'}],'Nöbet');quiet(1);out.savunma=cultureOps(E,'hedef_bak').length;out.savunmali=same(()=>op('hedef_olc',0,t.id));G.fleets=G.fleets.filter(x=>x!==d);
  must('hedef_olc',0,t.id);quiet(15);round();out.olcu=cultureOps(E,'olcu').map(w=>w.y===t.id);G.fleets=G.fleets.filter(x=>x!==g);updateVision();out.gor2=pVis(t);out.kalkis=op('warp',f.id,0,t.id).ok;quiet(61);out.bitti=cultureOps(E,'olcu').length;return out;})()`);
 assert.match(o.yok,/Gözlem İstasyonu/);assert.deepEqual(o.bedel,{ene:45});assert.match(o.cift,/ölçüyor/);assert.equal(o.gor,false);assert.equal(o.kesik,0);assert.match(o.kalkis0,/canlı görüş/);assert.equal(o.savunma,0);assert.match(o.savunmali,/savunması/);assert.deepEqual(o.olcu,[true]);assert.equal(o.gor2,false);assert.equal(o.kalkis,true);assert.equal(o.bitti,0);
});
test('BB3 · yalnız BB0 ister; 950 bilim; menzil 2,5 D ya da enerji katsayısı −%15, ikisi birlikte değil',()=>{
 const h=warp('BB3');h.run("put(0,'nav_merkez')");
 const o=J(h,`(()=>{const out={kilit:cultureLockText('BB2'),kilit4:cultureLockText('BB4'),dh3:cultureLockText('DH3'),bb3:cultureLockText('BB3')};out.once=same(()=>op('tek_kalib',0));cultureOpAdd(E,{t:'warp_tek',k:'warp'});must('tek_kalib',0);E.res.ara=2000;cultureResearch(E);out.ara=E.res.ara;
  const u=far(2.01,2.5)[0],t=far(.9,2)[0],f=newFleet(E,0,[{c:'zir'}],'Sefer');for(const s of [u,t])if(s)eye(s.id);updateVision();out.u=!!u;const q=[0,1,2].map(p=>cultureWarpPlan(E,f,t.id,p));out.ene=q.map(x=>x.ene);out.d=q[0].d;out.std=u&&same(()=>op('warp',f.id,0,u.id));out.dus=u&&same(()=>op('warp',f.id,2,u.id));out.dort=same(()=>op('warp',f.id,3,t.id));out.uzun=u&&op('warp',f.id,1,u.id).ok;round();return out;})()`);
 assert.equal(o.kilit,'','BB2 BOYUTSAL.1 ile açıldı');assert.equal(o.kilit4,'','BB4 BOYUTSAL.2 ile açıldı');assert.ok(o.dh3);assert.equal(o.bb3,'');assert.match(o.once,/Önce Warp/);assert.equal(o.ara,1050);assert.equal(o.u,true);assert.deepEqual(o.ene,[Math.ceil(30+24*o.d),Math.ceil(30+24*o.d),Math.ceil(30+24*.85*o.d)]);assert.match(o.std,/menzil/);assert.match(o.dus,/menzil/);assert.match(o.dort,/profil/);assert.equal(o.uzun,true);
});
/* ---- P6 drone ve karşı savunma (birlikte) ---- */
const DRONE=`var a,m,t;for(const s of G.sys){s.nest=null;s.ruin=null;if(s.owner>0){s.owner=-1;for(const p of s.planets){p.col=null;p.owner=-1;}s.built={};}}a=0;m=1;t=2;G.sys[t].owner=-1;E.techs.f_lazer1=1;delete A.techs.f_lazer1;Object.assign(A.res,{ene:5000,ala:5000});for(const s of G.sys)s.built={};
 const M=newFleet(E,a,[{c:'dro'}],'Ana'),F=newFleet(A,t,Array.from({length:4},()=>({c:'kru'})),'Akın');const eye=newFleet(E,t,[{c:'bil'}],'Göz');F.stance='agresif';updateVision();
 const hp=()=>F.ships.reduce((n,s)=>n+maxHull(s.c,A)*s.h,0);function hit(){const b=hp();quiet(20);return b-hp();}`;
const drone=(...ids)=>{const h=mil(...ids);h.run(DRONE);return h;};
test('BS1 · iki sıçrama, canlı görüş, savaş ve ara sistem erişimi şart; 40+8 bir kez; hasar 6×22; dönüş ve hazırlık bitmeden yeni dalga yok; hedef kaçarsa hasar yok',()=>{
 const h=drone('BS1');
 const o=J(h,`(()=>{const out={gemi:[SHIPS.dro.cost,SHIPS.dro.days,SHIPS.dro.up,SHIPS.dro.upA]};F.sys=3;updateVision();out.uzak=same(()=>op('dro',M.id,F.id));F.sys=t;const g=G.fleets.indexOf(eye);G.fleets.splice(g,1);updateVision();if(pVis(G.sys[t])){G.vis.delete(t);}out.kor=same(()=>op('dro',M.id,F.id));G.fleets.push(eye);updateVision();
  E.war[1]=false;out.baris=same(()=>op('dro',M.id,F.id));E.war[1]=true;G.sys[m].owner=2;G.emps[2].dead=false;E.contact[2]=true;out.ara=same(()=>op('dro',M.id,F.id));G.sys[m].owner=0;
  out.bedel=spent(()=>op('dro',M.id,F.id));out.cift=same(()=>op('dro',M.id,F.id));round();const b=hp();quiet(19);out.erken=b-hp();quiet(1);out.hasar=b-hp();out.bekle=same(()=>op('dro',M.id,F.id));round();quiet(29);out.bekle2=same(()=>op('dro',M.id,F.id));quiet(1);out.sonra=op('dro',M.id,F.id).ok;
  const c=hp();F.sys=3;quiet(20);out.kacti=[c-hp(),M.droK===undefined];F.sys=t;quiet(31);must('dro',M.id,F.id);M.sys=m;quiet(1);out.tasindi=[cultureOps(E,'dro').length,M.droK];M.sys=a;quiet(60);out.yenile=spent(()=>op('dro',M.id,F.id));
  M.ships.push({c:'dro'});const n=newFleet(E,a,[M.ships.pop()],'Bölük');fleetFederalCopy(M,n);out.bol=[n.droK,n.droT===M.droT];return out;})()`);
 assert.deepEqual(o.gemi,[{ala:460,min:260},180,45,6]);assert.match(o.uzak,/iki sıçrama/);assert.match(o.kor,/canlı görüş/);assert.match(o.baris,/savaş/);assert.match(o.ara,/ara sistem/);assert.deepEqual(o.bedel,{ene:40,ala:8});assert.match(o.cift,/yolda/);
 assert.equal(o.erken,0);assert.ok(o.hasar>0&&o.hasar<=132+1e-6,o.hasar);assert.match(o.bekle,/dönüyor/);assert.match(o.bekle2,/dönüyor/);assert.equal(o.sonra,true);assert.deepEqual(o.kacti,[0,true]);assert.deepEqual(o.tasindi,[0,6]);assert.deepEqual(o.yenile,{ene:70,ala:32,min:36});assert.deepEqual(o.bol,[6,true]);return {hasar:o.hasar};
});
test('BS3 · muhafız ilk altı yükü önler, bedel yük başına 6+2; ikinci dalga doyurur; nokta savunması iki yük; ayrılan muhafız önlemez; önlenen yük saldırana ödetilir',()=>{
 const h=drone('BS1');h.run("chain('BS3',A);chain('BS3');");
 const o=J(h,`(()=>{const out={};const go=()=>{M.droT=0;delete M.droT;must('dro',M.id,F.id);const e=[A.res.ene,A.res.ala],d=hit();return [d,e[0]-A.res.ene,e[1]-A.res.ala,M.droK||0];};
  out.yalin=go();A.techs.f_lazer1=1;F.stance='savunma';out.nokta=go();delete A.techs.f_lazer1;F.stance='agresif';
  const g=newFleet(A,t,[{c:'sen'}],'Muhafız');const r=(k,...x)=>cultureCommand(A,k,x);out.uzakta=(g.sys=3,r('koru',g.id,F.id).why);g.sys=t;out.ver=r('koru',g.id,F.id).ok;out.cift=r('koru',g.id,F.id).why;round();out.muhafiz=go();out.ikinci=go();quiet(1);cultureOpsMonth(A,cultureState(A));out.k=cultureOps(A,'koru')[0].k;
  A.res.ene=13;out.fakir=go();A.res.ene=5000;cultureOpsMonth(A,cultureState(A));g.sys=3;out.ayri=go();g.sys=t;out.sil=r('koru_sil',g.id).ok;out.bos=cultureOps(A,'koru').length;return out;})()`);
 const near=(x,n)=>assert.ok(Math.abs(x-n)<1e-6,x+' ≠ '+n);
 near(o.yalin[0],132);assert.deepEqual(o.yalin.slice(1),[0,0,0]);near(o.nokta[0],88);assert.equal(o.nokta[3],2);assert.match(o.uzakta,/Aynı sistemde/);assert.equal(o.ver,true);assert.match(o.cift,/görevi var/);
 assert.deepEqual(o.muhafiz,[0,36,12,6]);near(o.ikinci[0],132);assert.equal(o.k,6);near(o.fakir[0],88);assert.deepEqual(o.fakir.slice(1),[12,4,2]);near(o.ayri[0],132);assert.equal(o.sil,true);assert.equal(o.bos,0);
 return {yalin:o.yalin[0],nokta:o.nokta[0],muhafiz:o.muhafiz};
});
test('BS1 / BS3 · bozuk kayıt reddi ve kayıt sonrası aynı çarpma',()=>{
 const h=drone('BS1');h.run("chain('BS3',A);const g=newFleet(A,t,[{c:'sen'}],'M');cultureCommand(A,'koru',[g.id,F.id]);must('dro',M.id,F.id);");
 const g=roundTrip(h,[d=>{d.fl.find(f=>f.droT).droT='x';},d=>{d.fl.find(f=>f.droK).droK=7;},d=>{d.emps[0].culture.ops.find(w=>w.t==='dro').left=21;}]);
 g.sb.S=h.sb.S;assert.equal(g.run('deserialize(S)'),true);h.run('deserialize(S)');const go="(()=>{for(let i=0;i<60;i++){G.day+=.5;cultureTick(.5);}return JSON.stringify([G.fleets.map(f=>[f.id,f.ships,f.droK,f.droT]),G.emps.map(e=>e.res),RND_STATE]);})()";assert.equal(g.run(go),h.run(go));
});
/* ---- P7 sessiz filo katmanı ---- */
const HUSH=`for(const s of G.sys){s.nest=null;s.ruin=null;s.nebulaS=false;s.built={};if(s.id){s.owner=-1;for(const p of s.planets){p.col=null;p.owner=-1;}}}G.sys[6].owner=1;E.contact[1]=A.contact[0]=true;A.dead=false;A.wild=false;E.mods.sensor=3;A.mods.sensor=3;G.fleets=[];
 const Z=newFleet(E,3,[{c:'szm'}],'Gölge');const sees=()=>cultureDetects(A,Z);`;
const hush=(...ids)=>{const h=cult(...ids);h.run(HUSH);return h;};
test('SH0 · yalnız Sızma Gemisi filosu; 25 + ayda 8; iki sıçramadan yakın sensör, filo ya da kendi sistemi yakalar; bulutsu, bölme ve ödenmeyen bakım kuralları',()=>{
 const h=hush('SH0');
 const o=J(h,`(()=>{const out={gemi:[SHIPS.szm.cost,SHIPS.szm.days,SHIPS.szm.up]};out.acik=sees();out.bedel=spent(()=>op('sessiz',Z.id));out.cift=same(()=>op('sessiz',Z.id));const w=newFleet(E,3,[{c:'szm'},{c:'kor'}],'Karma');out.karma=same(()=>op('sessiz',w.id));G.fleets.pop();round();
  out.uc=sees();Z.sys=4;out.iki=sees();A.mods.sensor=0;out.kisaSensor=sees();Z.sys=5;out.bir=sees();A.mods.sensor=3;Z.sys=4;G.sys[5].nebulaS=true;out.bulut=sees();G.sys[5].nebulaS=false;Z.sys=3;const d=newFleet(A,1,[{c:'kor'}],'Devriye');out.devriye=sees();d.sys=-1;out.yoldaki=sees();G.fleets.pop();
  Z.sys=-1;Z.mv={from:3,to:4,t:.2};out.yol=sees();Z.mv=null;Z.sys=3;const e0=E.res.ene;cultureOpsMonth(E,E.culture);out.ay=e0-E.res.ene;E.res.ene=7;cultureOpsMonth(E,E.culture);out.kapandi=[cultureOps(E,'sessiz').length,E.res.ene,sees()];E.res.ene=100;must('sessiz',Z.id);Z.ships.push({c:'kor'});quiet(1);out.katildi=cultureOps(E,'sessiz').length;Z.ships.pop();must('sessiz',Z.id);out.kapat=op('sessiz_kapat',Z.id).ok&&sees();out.mayor=typeof isArmed==='function'&&isArmed(Z);return out;})()`);
 assert.deepEqual(o.gemi,[{ala:180,min:150},105,17]);assert.equal(o.acik,true);assert.deepEqual(o.bedel,{ene:25});assert.match(o.cift,/zaten/);assert.match(o.karma,/Yalnız Sızma/);
 assert.deepEqual([o.uc,o.iki,o.kisaSensor,o.bir,o.bulut,o.devriye,o.yoldaki,o.yol],[false,true,false,true,false,true,false,true]);assert.equal(o.ay,8);assert.deepEqual(o.kapandi,[0,7,true]);assert.equal(o.katildi,0);assert.equal(o.kapat,true);assert.equal(o.mayor,false);
});
test('SH1 · röle yalnız sahipsiz / müttefik sistemde; canlı görüş vermez; geçişi tarihiyle yazar, sessiz filoyu yazmaz; devriye 10 günde söndürür',()=>{
 const h=hush('SH1');
 const o=J(h,`(()=>{const out={};Z.sys=6;out.yabanci=same(()=>op('role',Z.id));Z.sys=3;out.bedel=spent(()=>op('role',Z.id));out.cift=same(()=>op('role',Z.id));Z.sys=0;E.mods.sensor=0;updateVision();out.gor=pVis(G.sys[3]);quiet(1);const t=newFleet(A,3,[{c:'kor'},{c:'kor'}],'Kervan');quiet(2);out.kayit=cultureOps(E,'role')[0].r.map(x=>x.slice(1));t.sys=6;quiet(12);t.sys=3;quiet(1);out.iki=cultureOps(E,'role')[0].r.length;
  chain('SH0',A);const z=newFleet(A,3,[{c:'szm'}],'Gizli');cultureOpAdd(A,{t:'sessiz',f:z.id});quiet(1);out.gizli=cultureOps(E,'role')[0].r.length;round();E.war[1]=A.war[0]=true;quiet(9);out.once=cultureOps(E,'role').length;quiet(2);out.sonra=cultureOps(E,'role').length;
  t.sys=6;Z.sys=3;must('role',Z.id);const e0=E.res.ene;cultureOpsMonth(E,E.culture);out.ay=e0-E.res.ene;G.sys[3].owner=2;quiet(1);out.sahip=cultureOps(E,'role').length;G.sys[3].owner=-1;must('role',Z.id);quiet(45);out.sure=cultureOps(E,'role').length;return out;})()`);
 assert.match(o.yabanci,/sahipsiz/);assert.deepEqual(o.bedel,{min:110,ala:40});assert.match(o.cift,/rölen var/);assert.equal(o.gor,false);assert.deepEqual(o.kayit,[[1,2]]);assert.equal(o.iki,2);assert.equal(o.gizli,2);assert.deepEqual([o.once,o.sonra],[1,0]);assert.equal(o.ay,6);assert.equal(o.sahip,0);assert.equal(o.sure,0);
});
test('SH2 · darbe yakalama eşiğini üçe çıkarır, bastırma bire indirir; ikisi aynı anda sürmez; bedel, süre ve savaş şartı; SH3 kilitli',()=>{
 const h=hush('SH2');h.run("chain('SH2',A);must('sessiz',Z.id);");
 const o=J(h,`(()=>{const out={kilit:cultureLockText('SH3')};const r=(k,...x)=>cultureCommand(A,k,x);out.yok=r('darbe',6,6).why;put(6,'izleme_dizi',A);const e0=A.res.ene=1000;out.once=sees();out.ver=r('darbe',6,6).ok;out.bedel=e0-A.res.ene;out.uc=sees();A.mods.sensor=1;out.menzil=sees();A.mods.sensor=3;out.cift=r('darbe',6,6).why;round();quiet(20);out.bitti=sees();
  put(0,'izleme_dizi');Z.sys=4;out.iki=sees();out.baris=same(()=>op('bastir',0,1,4));E.war[1]=A.war[0]=true;out.gemisiz=same(()=>op('bastir',0,1,2));out.bastirBedel=spent(()=>op('bastir',0,1,4));out.bastir=sees();out.birlikte=same(()=>op('darbe',0,0));round();r('darbe',6,6);out.karsi=sees();E.war[1]=A.war[0]=false;quiet(1);out.savasBitti=cultureOps(E,'bastir').length;return out;})()`);
 assert.ok(o.kilit);assert.match(o.yok,/İzleme Dizisi/);assert.equal(o.once,false);assert.equal(o.ver,true);assert.equal(o.bedel,65);assert.equal(o.uc,true);assert.equal(o.menzil,false);assert.match(o.cift,/sürüyor/);assert.equal(o.bitti,false);assert.equal(o.iki,true);assert.match(o.baris,/Savaştığın/);assert.match(o.gemisiz,/Sızma/);assert.deepEqual(o.bastirBedel,{ene:75});assert.equal(o.bastir,false);assert.match(o.birlikte,/sürüyor/);assert.equal(o.karsi,true);assert.equal(o.savasBitti,0);
});
S.end();
