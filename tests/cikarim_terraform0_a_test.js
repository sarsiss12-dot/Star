'use strict';
/* ÇIKARIM-TERRAFORM.0 A1–A4 — bir gerçek yatak, iki alternatif çıkarım yöntemi, tek kurulu / inşadaki çıkarma tesisi.
   A1: gezegen sınıfı / yaşanabilirlik yörünge çıkarımında koşul değil (Nulllit %20 ve %80, yedi materyal kolonileştirilebilir
       sınıfta), güvenlik kapıları aynen (yabancı, abluka, kapalı, gizli, parçalanmış, araştırmasız), eski pilot galakside gerçek
       Nulllit / Aether yatağına yörünge yolu açık, V2 yapı eski galakside kapalı.
   A2: iki seçenek tek yardımcıdan (strategicExtractionOptions) gerçek verim / işgücü / bakım / bedel / süre / gerekçeyle.
   A3: çift yönlü kilit (kurulu, pasif, inşadaki, gemi görevi, kuyrukta), yabancı tesis kilidi, başka yatak serbest, belirsiz yatak
       fail-closed, koloni kurmak serbest.
   A4: aynı gün iki gemi / iki devlet, uzak görev ↔ koloni kuyruğu sırası, varışta atomik denetim (ödemesiz ret), koloni kuyruğu
       tamamlanırken çakışma (tek iade), Save8 turunda kilit korunur.
   STARS_ROOT=<K0> negatif kontrol. */
const assert=require('node:assert/strict'),path=require('node:path');
const {fresh}=require('./helpers/dispatch-fixture');
const H=require('./helpers/95e-fixture').harness(),end=H.end;
const test=(n,f)=>H.test(n,()=>{const r=f();if(r!==undefined)console.log('  ↳ '+n.split(' ')[0]+' '+JSON.stringify(r));});
const root=process.env.STARS_ROOT?path.resolve(process.env.STARS_ROOT):path.resolve(__dirname,'..');
const J=(h,x)=>JSON.parse(h.run('JSON.stringify('+x+')'));
const mk=()=>{const h=fresh(0,root);h.run(`G.cfg.strategic=true;STRATEGIC_V2_WORLDS.set(G.sys,true);
  function site(id,key,t){const s=G.sys[id],p=s.planets[0];s.owner=-1;s.surv=[E.id];s.seen=[E.id];s.cr=0;s.built={};s.work=[];
   for(const q of s.planets){delete q.strategic;}p.strategic=key;p.t=t;p.owner=-1;p.col=null;delete p.hab;delete p.shattered;delete p.terra;return {s,p};}
  function colony(s,p,e=E){territoryOwnerSet(p,e.id);p.col=JSON.parse(JSON.stringify(template));p.col.b={};p.col.pop=30;p.col.q=[];p.col.e=e.id;
   if(s.owner<0)territoryOwnerSet(s,e.id);e.colonies.push({s:s.id,p:p.i});}
  function ship(id,e=E){return newFleet(e,id,[{c:'ins'}]);}
  function month(e=E){G._structAt=-1;strategicExtraction(e);}
  function habTo(pl,v){E.mods.habFlat=(E.mods.habFlat||0)+v-habOf(E,pl);return habOf(E,pl);}
  for(const r of ['min','ala','ene','yiy'])E.res[r]=O.res[r]=50000;`);return h;};
const HAB={nul:'col',aet:'col',qcr:'alp',neu:'col',nan:'mak',exp:'col',bio:'oky'};
const KEYS=['nul','aet','qcr','neu','nan','exp','bio'];

test('A1-1 · Nulllit kolonileştirilebilir sınıfta %20 (koloni kurulamaz) ve %80: yörünge platformu sınıf yüzünden reddedilmez; gerçek emir, tek ödeme, aylık verim',()=>{
 const h=mk();
 const n=J(h,`(()=>{const out={};E.techs.m_nullit=true;
  for(const v of [20,80]){const a=site(6+v/20,'nul','col');const hb=habTo(a.p,v);
   const r0={...E.res},cost=structCost(E,'nul_platformu'),f=ship(a.s.id);
   const o={hab:hb,colonize:canColonize(E,a.s,a.p),issue:strategicStructureIssue(E,a.s,'nul_platformu'),start:startStruct(E,a.s,'nul_platformu',f)};
   o.paid=Object.keys(cost).every(k=>Math.abs(r0[k]-E.res[k]-cost[k])<1e-9);o.again=startStruct(E,a.s,'nul_platformu',ship(a.s.id));structTick(400);
   o.built=a.s.built.nul_platformu;E.res.nul=0;const e0=E.res.ene;month();o.nul=E.res.nul;o.ene=e0-E.res.ene;out[v]=o;delete a.s.built.nul_platformu;}
  E.mods.habFlat=0;return out;})()`);
 for(const v of [20,80]){const o=n[v];
  assert.equal(o.hab,v);assert.equal(o.colonize,v>=35,'kolonileştirme kanonik %35 eşiği değişmez');
  assert.equal(o.issue,null,'%'+v+': yörünge sınıf yüzünden reddedildi → '+o.issue);
  assert.equal(o.start,true);assert.equal(o.paid,true);assert.equal(o.again,false);assert.equal(o.built,0);assert.equal(o.nul,1);assert.equal(o.ene,6);}
 return n;
});

test('A1-2 · yedi materyal kolonileştirilebilir sınıfta: kolonisiz yörünge açık; kolonili ve çıkarıcısız yatakta iki yöntem de açık (koloni kurulu yatağa yörünge serbest)',()=>{
 const h=mk();
 const n=J(h,`(()=>{const out={};for(const k of ${JSON.stringify(KEYS)}){const M=STRATEGIC[k];E.techs[M.extract]=true;
   const a=site(6,k,${JSON.stringify(HAB)}[k]);const o={free:strategicStructureIssue(E,a.s,M.orbit)};colony(a.s,a.p);
   o.colOrbit=strategicStructureIssue(E,a.s,M.orbit);o.mineCost=!!buildingOrderCost(E,a.p,M.mine);
   o.opts=strategicExtractionOptions(E,a.s,a.p).map(x=>x.method+':'+x.ok);out[k]=o;
   E.colonies=E.colonies.filter(c=>c.s!==a.s.id);a.p.owner=-1;a.p.col=null;a.s.owner=-1;}return out;})()`);
 for(const k of KEYS){const o=n[k];
  assert.equal(o.free,null,k+' kolonisiz yörünge');assert.equal(o.colOrbit,null,k+' kolonili yörünge');assert.equal(o.mineCost,true,k+' koloni tesisi');
  assert.deepEqual(o.opts,['colony:true','orbit:true'],k);}
 return n;
});

test('A1-3 · güvenlik kapıları gevşemedi: yabancı sistem, abluka, kapalı ayar, gizli yatak, parçalanmış yatak, araştırmasız (kolonileştirilebilir sınıfta)',()=>{
 const h=mk();
 const n=J(h,`(()=>{const a=site(6,'nul','col'),o={};o.noTech=strategicStructureIssue(E,a.s,'nul_platformu');E.techs.m_nullit=true;
  a.s.owner=O.id;o.foreign=strategicStructureIssue(E,a.s,'nul_platformu');a.s.owner=-1;
  a.s.cr=3;o.siege=strategicStructureIssue(E,a.s,'nul_platformu');a.s.cr=0;
  G.cfg.strategic=false;o.off=strategicStructureIssue(E,a.s,'nul_platformu');G.cfg.strategic=true;
  a.s.surv=[];o.hidden=strategicStructureIssue(E,a.s,'nul_platformu');a.s.surv=[E.id];
  a.p.shattered=true;o.shattered=strategicStructureIssue(E,a.s,'nul_platformu');delete a.p.shattered;
  o.ok=strategicStructureIssue(E,a.s,'nul_platformu');return o;})()`);
 assert.match(n.noTech,/Gereken araştırma/);assert.match(n.foreign,/kendi veya sahipsiz/);assert.match(n.siege,/abluka/);
 assert.match(n.off,/kapalı/);assert.match(n.hidden,/taranmış uygun yatak yok/);assert.match(n.shattered,/taranmış uygun yatak yok/);assert.equal(n.ok,null);
 return n;
});

test('A1-4 · eski pilot galaksi: gerçek Nulllit (kolonileştirilebilir) ve Aether yatağına yörünge yolu açık; V2 yapı eski galakside kapalı; yatak eklenmez',()=>{
 const h=mk();
 const n=J(h,`(()=>{STRATEGIC_V2_WORLDS.set(G.sys,false);E.techs.m_nullit=E.techs.m_aether=E.techs.m_robot=true;
  const a=site(6,'nul','col'),b=site(7,'aet','gaz'),c=site(8,'qcr','buz'),sites=G.sys.reduce((n,s)=>n+s.planets.filter(p=>p.strategic).length,0);
  const o={nul:strategicStructureIssue(E,a.s,'nul_platformu'),aet:strategicStructureIssue(E,b.s,'aether_toplayici'),v2:strategicStructureIssue(E,c.s,'kuantum_madeni')};
  colony(a.s,a.p);o.mine=strategicBuildingIssue(E,a.p,'nullit_ocagi');o.start=startStruct(E,b.s,'aether_toplayici',ship(7));
  o.sites=G.sys.reduce((n,s)=>n+s.planets.filter(p=>p.strategic).length,0)-sites;return o;})()`);
 assert.equal(n.nul,null);assert.equal(n.aet,null);assert.match(n.v2,/eski galakside/);assert.equal(n.mine,null);assert.equal(n.start,true);assert.equal(n.sites,0);
 return n;
});

test('A2 · iki seçenek gerçek değerlerle: işgücüyle koloni verimi, Biyomadde yiyeceği, bedel, süre, araştırma; kurulu tesiste diğeri gerekçeli kapalı',()=>{
 const h=mk();
 const n=J(h,`(()=>{const o={};E.techs.t_tarim=true;const a=site(6,'bio','oky');colony(a.s,a.p);a.p.col.b={santral:1,maden:1};a.p.col.pop=1;
  const op=strategicExtractionOptions(E,a.s,a.p);o.colony=op[0];o.orbit=op[1];o.staff=colonyStaffing(a.p.col);
  o.bc=buildingCost(E,'biyomadde_tesisi');o.sc=structCost(E,'biyomadde_istasyonu');
  a.s.built.biyomadde_istasyonu=E.id;o.after=strategicExtractionOptions(E,a.s,a.p).map(x=>[x.method,x.ok,x.why]);
  delete E.techs.t_tarim;o.noTech=strategicExtractionOptions(E,a.s,a.p).map(x=>x.techOk);return o;})()`);
 assert.equal(n.colony.method,'colony');assert.equal(n.colony.key,'biyomadde_tesisi');assert.equal(n.colony.ok,true);
 assert.ok(Math.abs(n.colony.rate-1.5*n.staff)<1e-2&&n.staff<1,'koloni verimi işgücüyle');assert.ok(Math.abs(n.colony.food-2*n.staff)<1e-2);
 assert.deepEqual(n.colony.cost,n.bc);assert.equal(n.orbit.method,'orbit');assert.equal(n.orbit.ok,true);assert.equal(n.orbit.rate,1.5);assert.equal(n.orbit.food,2);
 assert.equal(n.orbit.energy,4);assert.deepEqual(n.orbit.cost,n.sc);assert.equal(n.orbit.ship,true);
 assert.deepEqual(n.after[0],['colony',false,'Bu yatakta Biyomadde Toplama İstasyonu zaten kurulu — tek yatak, tek çıkarma tesisi']);
 assert.equal(n.after[1][1],false);assert.match(n.after[1][2],/Tesis zaten kurulu/);assert.deepEqual(n.noTech,[false,false]);
 return n;
});

test('A3 · çift yönlü kilit: pasif yörünge tesisi, yabancı tesis, inşaat, gemi görevi, pasif / kuyruktaki koloni tesisi; başka yatak serbest; belirsiz yatak; koloni kurmak serbest',()=>{
 const h=mk();
 const n=J(h,`(()=>{const o={};E.techs.m_nullit=O.techs.m_nullit=true;
  /* pasif (araştırmasız sahip) yörünge tesisi kilidi tutar */
  const a=site(6,'nul','col');habTo(a.p,80);a.s.built.nul_platformu=E.id;delete E.techs.m_nullit;o.colonizeWithOrbit=canColonize(E,a.s,a.p);
  colony(a.s,a.p);E.techs.m_nullit=true;G._structAt=-1;delete E.techs.m_nullit;o.inactiveSites=strategicOrbitalSites(E).length;E.techs.m_nullit=true;
  o.passive=strategicBuildingIssue(E,a.p,'nullit_ocagi');o.passiveQ=queueBuilding(E,a.s,a.p,'nullit_ocagi');
  /* yabancı (O) yörünge tesisi olan yatakta E koloni tesisi kuramaz */
  const b=site(7,'nul','col');b.s.built.nul_platformu=O.id;colony(b.s,b.p);o.foreignOrbit=strategicBuildingIssue(E,b.p,'nullit_ocagi');
  /* inşadaki yörünge tesisi */
  const c=site(8,'nul','col');o.work=startStruct(E,c.s,'nul_platformu',ship(8));colony(c.s,c.p);o.workLock=strategicBuildingIssue(E,c.p,'nullit_ocagi');
  /* başka yatak: c'deki inşaat 9'daki yatağı kilitlemez */
  const d=site(9,'nul','col');colony(d.s,d.p);o.otherDeposit=strategicBuildingIssue(E,d.p,'nullit_ocagi');
  /* koloni tesisi pasif (işgücü yok) kurulu: yörünge reddi */
  d.p.col.b.nullit_ocagi=1;d.p.col.pop=0;o.minePassive=strategicStructureIssue(E,d.s,'nul_platformu');
  /* belirsiz: aynı sistemde iki Nulllit yatağı */
  const e2=site(10,'nul','col');const p2=e2.s.planets[1];o.twoPlanets=!!p2;if(p2){p2.strategic='nul';p2.t='col';delete p2.shattered;}
  o.ambOrbit=strategicStructureIssue(E,e2.s,'nul_platformu');e2.s.built.nul_platformu=E.id;colony(e2.s,e2.s.planets[0]);o.ambMine=strategicBuildingIssue(E,e2.s.planets[0],'nullit_ocagi');
  return o;})()`);
 assert.equal(n.colonizeWithOrbit,true,'yörünge tesisli gezegene koloni kurmak serbest');assert.equal(n.inactiveSites,0);
 assert.match(n.passive,/Nulllit Çıkarma Platformu zaten kurulu — tek yatak/);assert.equal(n.passiveQ,false);
 assert.match(n.foreignOrbit,/Nulllit Çıkarma Platformu zaten kurulu/);
 assert.equal(n.work,true);assert.match(n.workLock,/Nulllit Çıkarma Platformu inşa ediliyor/);assert.equal(n.otherDeposit,null);
 assert.match(n.minePassive,/Nulllit Ocağı zaten kurulu — tek yatak/);
 assert.equal(n.twoPlanets,true);assert.match(n.ambOrbit,/birden çok yatak/);assert.match(n.ambMine,/yatak belirsiz/);
 return n;
});

test('A4-1 · sıra yarışı: aynı gün iki gemi / iki devlet tek inşaat ve tek ödeme; uzak görev yatağı ayırır, iptal serbest bırakır; kuyruktaki koloni tesisi uzak görevi reddeder',()=>{
 const h=mk();
 const n=J(h,`(()=>{const o={};E.techs.m_nullit=O.techs.m_nullit=true;
  const a=site(6,'nul','col');const e0={...E.res},o0={...O.res};o.e1=startStruct(E,a.s,'nul_platformu',ship(6));o.e2=startStruct(E,a.s,'nul_platformu',ship(6));
  o.o1=startStruct(O,a.s,'nul_platformu',ship(6,O));o.work=a.s.work.length;o.ePaid=e0.min-E.res.min;o.oPaid=o0.min-O.res.min;o.cost=structCost(E,'nul_platformu').min;
  /* uzak inşaat görevi (gemi yolda / sırada) yatağı ayırır */
  const b=site(5,'nul','col');const f=ship(0);const q=RemoteConstruction.enqueue(f,5,'nul_platformu');o.enq=q.ok;colony(b.s,b.p);
  o.taskLock=strategicBuildingIssue(E,b.p,'nullit_ocagi');o.taskQ=queueBuilding(E,b.s,b.p,'nullit_ocagi');
  RemoteConstruction.cancel(f,q.task.id);o.afterCancel=strategicBuildingIssue(E,b.p,'nullit_ocagi');
  const m0=E.res.min;o.mineQ=queueBuilding(E,b.s,b.p,'nullit_ocagi');o.minePaid=m0-E.res.min;
  o.gate=RemoteConstruction.gate(f,5,'nul_platformu').why;o.enq2=RemoteConstruction.enqueue(f,5,'nul_platformu').ok;return o;})()`);
 assert.equal(n.e1,true);assert.equal(n.e2,false);assert.equal(n.o1,false);assert.equal(n.work,1);assert.equal(n.ePaid,n.cost);assert.equal(n.oPaid,0);
 assert.equal(n.enq,true);assert.match(n.taskLock,/için inşaat gemisi görevi var/);assert.equal(n.taskQ,false);assert.equal(n.afterCancel,null);
 assert.equal(n.mineQ,true);assert.ok(n.minePaid>0);assert.match(n.gate,/Nulllit Ocağı inşa ediliyor — tek yatak/);assert.equal(n.enq2,false);
 return n;
});

test('A4-2 · varışta atomik denetim: görev sonrası (eski / yarış) koloni tesisi kuyruğa girmişse gemi ödemesiz başarısız; koloni kuyruğu tamamlanırken yörünge tesisi varsa tek iade',()=>{
 const h=mk();
 const n=J(h,`(()=>{const o={};E.techs.m_nullit=true;
  const b=site(5,'nul','col');const f=ship(0);o.enq=RemoteConstruction.enqueue(f,5,'nul_platformu').ok;colony(b.s,b.p);
  /* kilit atlatılarak (eski kayıt / yarış) kuyruğa konmuş koloni tesisi */
  b.p.col.q.push({key:'nullit_ocagi',left:999,tot:999,paid:{},s:5,p:b.p.i});const m0=E.res.min;
  for(let i=0;i<60&&!['failed','done'].includes(RemoteConstruction.tasks(f)[0]?.state??'failed');i++){RemoteConstruction.tick();stepFleets(10);}
  o.task=(G.construction.history.at(-1)||{}).state;o.work=b.s.work.length;o.built=b.s.built.nul_platformu;o.unpaid=m0-E.res.min;
  /* koloni kuyruğu tamamlanırken yörünge tesisi var: bina kurulmaz, peşin ödeme bir kez iade */
  const c=site(8,'nul','col');colony(c.s,c.p);c.p.col.b={santral:1};const r0=E.res.min;o.q=queueBuilding(E,c.s,c.p,'nullit_ocagi');const paid=r0-E.res.min;
  c.s.built.nul_platformu=E.id;colonyBuildTick(999);o.mine=c.p.col.b.nullit_ocagi||0;o.refund=E.res.min-(r0-paid);o.left=c.p.col.q.length;colonyBuildTick(999);o.refund2=E.res.min-(r0-paid);
  return o;})()`);
 assert.equal(n.enq,true);assert.equal(n.task,'failed');assert.equal(n.work,0);assert.equal(n.built,undefined);assert.equal(n.unpaid,0);
 assert.equal(n.q,true);assert.equal(n.mine,0);assert.ok(n.refund>0);assert.equal(n.left,0);assert.equal(n.refund2,n.refund,'tek iade');
 return n;
});

test('A4-3 · Save8 turu: uzak görev ve kuyruktaki koloni tesisi kilitleri yüklemeden sonra aynı; R2 birebir',()=>{
 const h=mk();
 const n=J(h,`(()=>{const o={};E.techs.m_nullit=true;
  const b=site(5,'nul','col');const f=ship(0);o.enq=RemoteConstruction.enqueue(f,5,'nul_platformu').ok;colony(b.s,b.p);
  const c=site(8,'nul','col');colony(c.s,c.p);c.p.col.b={santral:1};o.q=queueBuilding(E,c.s,c.p,'nullit_ocagi');
  o.before=[strategicBuildingIssue(E,b.p,'nullit_ocagi'),strategicStructureIssue(E,c.s,'nul_platformu')];
  EconomyLedger.start();const s0=serialize();o.ok=deserialize(s0);E=G.emps[0];const s1=serialize();o.ok2=deserialize(s1);E=G.emps[0];o.same=serialize()===s1;
  o.after=[strategicBuildingIssue(E,G.sys[5].planets[0],'nullit_ocagi'),strategicStructureIssue(E,G.sys[8],'nul_platformu')];return o;})()`);
 assert.equal(n.enq,true);assert.equal(n.q,true);assert.notEqual(n.ok,false);assert.notEqual(n.ok2,false);assert.equal(n.same,true);
 assert.match(n.before[0],/gemisi görevi/);assert.match(n.before[1],/inşa ediliyor/);assert.deepEqual(n.after,n.before);
 return n;
});
end();
