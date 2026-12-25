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
 const h=dip('DH1');h.run("human(1,2);must('ortaklik',1,'transit','nap');for(const i of [1,2])E.ally[i]=G.emps[i].ally[0]=true;must('yaptirim',3,1,2);yes(1,0)");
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
 var SHIP=newFleet(E,3,[{c:'tem',h:1}],'Temsilci');for(const id of ${JSON.stringify(ids)})chain(id);`);return h;};
test('ET0 · kira: gemi limanda beklerken ev sahibi onaylar; 360 gün; 13. sözleşme yalnız o limandan; gemi giderse ya da ev sahibi kapatırsa biter; savaşta donar',()=>{
 const h=trade('ET0');
 const o=J(h,`(()=>{const out={};out.gemi=[SHIPS.tem.cost,SHIPS.tem.days,SHIPS.tem.up];SHIP.sys=0;out.yer=same(()=>op('temsil',SHIP.id));SHIP.sys=3;out.bedel=spent(()=>op('temsil',SHIP.id));out.cift=same(()=>op('temsil',SHIP.id));yes();out.kira=cultureOps(E,'kira').map(w=>[w.e,w.s,w.left]);round();
  const base=()=>{if(!sign())throw Error('sözleşme');const c=G.commerce.contracts[0];for(let i=1;i<12;i++)G.commerce.contracts.push({...JSON.parse(JSON.stringify(c)),id:G.commerce.nextContract++,legs:c.legs.map(l=>({...l,v:.01}))});};
  base();const w=E.culture.ops[0],t={...terms()};t.give=[{...t.give[0],v:.1}];t.want=[{...t.want[0],v:.1}];out.kirali=dealQuote(t).ok;delete E.culture.ops;out.kirasiz=dealQuote(t).reasons[0];E.culture.ops=[w];out.imza=executeDeal(t);out.ondort=dealQuote(t).ok;
  E.war[1]=A.war[0]=true;const l=w.left;tick(10);out.don=[w.left===l,cultureLeaseSlots(E,terms().give.map(g=>({...g,e:0,to:1})))];E.war={};A.war={};tick(10);out.akar=l-w.left;
  out.evsahibi=cultureHosted(A).length;out.kapat=cultureCommand(A,'kira_red',[0,w.u]).ok;out.bitti=!E.culture.ops;must('temsil',SHIP.id);yes();SHIP.sys=2;tick(1);out.gitti=!E.culture.ops;out.sozlesme=G.commerce.contracts.length;return out;})()`);
 assert.deepEqual(o.gemi,[{min:120,ala:75},90,3]);assert.match(o.yer,/yabancı/);assert.deepEqual(o.bedel,{etk:25});assert.ok(o.cift);assert.deepEqual(o.kira,[[1,3,360]]);
 assert.equal(o.kirali,true);assert.match(o.kirasiz,/sınırı dolu/);assert.equal(o.imza,true);assert.equal(o.ondort,false);assert.deepEqual(o.don,[true,0]);assert.equal(o.akar,10);assert.equal(o.evsahibi,1);assert.deepEqual([o.kapat,o.bitti,o.gitti],[true,true,true]);assert.equal(o.sozlesme,13);
});
test('ET1 · heyet: 200 Mineral, onaysız kapanırsa geri gelir; gemi serbest, ayda 8 Enerji, en çok iki; enerji yoksa ofis kapanır',()=>{
 const h=trade('ET1');
 const o=J(h,`(()=>{const out={};must('temsil',SHIP.id);yes();const u=E.culture.ops[0].u;out.bedel=spent(()=>op('heyet',u));const m=E.res.min;yes(0);tick(1);out.iade=E.res.min-m;must('heyet',u);tick(1);yes();out.sure=E.culture.ops[0].left;SHIP.sys=2;tick(5);out.surer=cultureOps(E,'kira').length;out.ikinci=same(()=>op('heyet',u));
  const e=E.res.ene;cultureOpsMonth(E,E.culture);out.gider=e-E.res.ene;round();E.res.ene=3;cultureOpsMonth(E,E.culture);tick(1);out.kapandi=[E.res.ene,!E.culture.ops];return out;})()`);
 assert.deepEqual(o,{bedel:{min:200},iade:200,sure:360,surer:1,ikinci:'Bu limanda heyetin var',gider:8,kapandi:[3,true]});
});
test('ET2 · fuar: bedel bir kez, mal yalnız konvoyla iki yönde; 60 günde iki sefer; toplam mal korunur',()=>{
 const h=trade('ET2');
 const o=J(h,`(()=>{const out={};must('temsil',SHIP.id);yes();const u=E.culture.ops[0].u;out.ayni=same(()=>op('fuar_ac',u,'min','min'));G.sys[0].planets[0].col.b.liman=G.sys[3].planets[0].col.b.liman=3;const T=r=>total(r),m0=T('min'),y0=T('yiy');out.bedel=spent(()=>op('fuar_ac',u,'yiy','min'));const a=[E.res.min,E.res.yiy];yes();
  tick(3);out.yolda=[a[0]-E.res.min,E.res.yiy-a[1]];tick(26);out.ilk=E.res.yiy-a[1];round();tick(40);out.sefer=G.commerce.contracts.filter(c=>c.once).length;out.son=[a[0]-E.res.min,E.res.yiy-a[1]];out.toplam=[T('min')-m0,T('yiy')-y0];out.bitti=!cultureOps(E,'fuar').length;return out;})()`);
 assert.ok(o.ayni);assert.deepEqual(o.bedel,{ene:60,tuk:30,etk:20});assert.deepEqual(o.yolda,[24,0]);assert.equal(o.ilk,24);assert.equal(o.sefer,2);assert.deepEqual(o.son,[48,48]);assert.deepEqual(o.toplam,[0,0]);assert.equal(o.bitti,true);
});
test('ET3 · teminat: iki taraf 30 Etki; gerçek konvoy kaybında gönderenden alıcıya 10; süre ya da sözleşme bitince kalan döner; toplam Etki sabit',()=>{
 const h=trade('ET3');
 const o=J(h,`(()=>{const out={};if(!sign())throw Error();const c=G.commerce.contracts[0],e=()=>[E.res.etk,A.res.etk],sum=()=>E.res.etk+A.res.etk+cultureOps(E,'teminat').reduce((n,w)=>n+w.h[0]+w.h[1],0),t0=sum();must('teminat_oner',c.id);yes();out.yatan=e();
  tick(4);const v=G.commerce.convoys.find(v=>v.e===0);Commerce.finish(v,'destroyed','test');tick(1);out.kayip=e();tick(3);out.birKez=e();out.sabit=sum()===t0;round();Commerce.cancel(c.id,E);tick(1);out.iade=e();out.sonuc=[sum()===t0,!E.culture.ops];return out;})()`);
 assert.deepEqual(o,{yatan:[470,470],kayip:[470,480],birKez:[470,480],sabit:true,iade:[490,510],sonuc:[true,true]});
});
S.end();
