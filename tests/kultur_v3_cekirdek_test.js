'use strict';
/* KÜLTÜR-V3-ÇEKİRDEK — katalog, puan muhasebesi, satın alma, İnşaat dilimi (I0 → I1 → IY0 → IY1), kayıt ve eşdeğerlik.
   STARS_CONTROL_ROOT=<PR #134 kökü> verilirse kültür KAPALI dünya kontrolle Save8 / RNG olarak ay ay karşılaştırılır (yoksa NOT RUN). */
const assert=require('node:assert/strict'),path=require('node:path'),fs=require('node:fs');
const {runtime}=require('./helpers/runtime'),{world,harness}=require('./helpers/95e-fixture');
const H=harness(),J=(h,x)=>JSON.parse(h.run('JSON.stringify('+x+')'));
const root=path.resolve(__dirname,'..');
const test=(n,f)=>H.test(n,()=>{const r=f();if(r!==undefined)console.log('  ↳ '+JSON.stringify(r));});
const STEP=`function step(n){for(let m=0;m<n;m++){const k=Math.floor(G.day/30);let g=0;while(Math.floor(G.day/30)<=k&&g++<400){G.day+=.5;dailyTick(.5);structTick(.5);colonyBuildTick(.5);if(Math.floor(G.day/30)>k)monthTick();}}}
function days(n){for(let i=0;i<n*2;i++){G.day+=.5;dailyTick(.5);structTick(.5);}}`;
/* kontrollü dünya: devlet 0 insan, İnşaat Gemisi sistem 0'da */
const cult=()=>{const h=world();h.run(STEP+`
 G.cfg.culture=true;E.ai=false;E.techs.t_habitat=1;E.home=0;builder.path=[];
 function give(k){const s=cultureState(E);s.k+=k;s.in+=k;}
 function adopt(id){const c=CULTURE_BY_ID.get(id);give(c.k);const r=cultureAdopt(E,id);if(!r.ok)throw Error(id+': '+r.why);G.day+=30*c.ay;cultureTick(.5);if(!cultureHas(E,id))throw Error(id+' benimsenmedi');}
 var HS=G.sys[2],HP=HS.planets.find(p=>!['hab','ast'].includes(PLANETS[p.t].k))||(HS.planets[0].t=Object.keys(PLANETS).find(t=>!['hab','ast'].includes(PLANETS[t].k)),HS.planets[0]);
 HP.owner=-1;HP.col=null;`);return h;};

test('T1 · katalog: tasarımdaki kimlik ve zincirler, onaylı ET2/BB2 adları, 6 ağaç, 13 uzmanlık, 77 düğüm ve 15 sentez',()=>{
 const h=runtime();
 const o=J(h,`({n:CULTURE_NODES.length,x:CULTURE_SYNTHESES.length,t:Object.keys(CULTURE_TREES).length,s:Object.keys(CULTURE_SPECS).length,nihai:CULTURE_NODES.filter(x=>x.kind==='nihai').length,issues:CULTURE_ISSUES,live:CULTURE_LIVE_IDS,nodes:CULTURE_NODES,syn:CULTURE_SYNTHESES})`);
 assert.deepEqual([o.t,o.s,o.n,o.x,o.nihai],[6,13,77,15,13]);assert.deepEqual(o.issues,[]);for(const id of ['I0','I1','IY0','IY1'])assert.ok(o.live.includes(id),id);
 let src=null;try{src=require('../research/kultur-v3-cekirdek/katalog-cikar.cjs');}catch(e){console.log('  tasarım commit karşılaştırması NOT RUN ('+String(e.message).split('\n')[0].slice(0,80)+')');}
 const names={ET2:['Ticaret Fuarı','Galaktik Tedarik Ağı'],BB2:['Teleportation','Boyutsal Lojistik'],BB4:['Boyutsal Sefer Ağı','Boyutsal Portal Gemisi']};
 for(const [id,[old,next]] of Object.entries(names)){
  if(src)assert.equal(src.nodes.find(x=>x.id===id).n,old);
  assert.equal(o.nodes.find(x=>x.id===id).n,next);
 }
 if(src){assert.deepEqual(o.nodes.map(x=>[x.id,x.tree,x.spec,x.kind,x.n,x.k,x.ay,x.req]),src.nodes.map(x=>[x.id,x.tree,x.spec,x.kind,names[x.id]?.[1]??x.n,x.k,x.ay,x.req]));
  assert.deepEqual(o.syn.map(x=>[x.id,x.trees,x.n,x.k,x.ay]),src.X.map(x=>[x.id,x.trees,x.n,x.k,x.ay]));}
 return {live:o.live,tasarim:!!src};
});
test('T2 · doğrulayıcı döngü, eksik önkoşul, çift kimlik, geçersiz bedel, çakışan uzmanlaşma ve çift sentezi reddeder',()=>{
 const h=runtime();
 const o=J(h,`(()=>{const c=f=>{const n=CULTURE_NODES.map(x=>({...x,req:x.req.slice()})),s=CULTURE_SYNTHESES.map(x=>({...x}));f(n,s);return cultureCatalogIssues(n,s);};const by=(n,id)=>n.find(x=>x.id===id);
  return {dongu:c(n=>by(n,'I0').req.push('IY4')),kendi:c(n=>by(n,'IY1').req.push('IY1')),eksik:c(n=>by(n,'IY1').req.push('IY9')),cift:c(n=>n.push({...by(n,'I1')})),bedel:c(n=>{by(n,'I1').k=0;}),sure:c(n=>{by(n,'I1').ay=1.5;}),kardes:c(n=>by(n,'IY1').req.push('IM0')),sentez:c((n,s)=>{s[1].trees=s[0].trees;})};})()`);
 for(const [k,re] of Object.entries({dongu:/döngü/,kendi:/döngü/,eksik:/eksik önkoşul/,cift:/çift kimlik/,bedel:/bedel/,sure:/bedel/,kardes:/ulaşılamaz/,sentez:/çift sentez/}))assert.match(o[k].join('|'),re,k);
});
test('T3 · gelir formülü tasarımın kontrol değerlerini verir; olgun koloni yoksa 0; yeni koloni 12 ay bekler',()=>{
 const h=cult();
 const o=J(h,`(()=>{const f=(n,p)=>{const old=E.colonies;E.colonies=[];const own=cultureState(E).own={};let left=p;for(let i=0;i<n;i++){const s=G.sys[20+i],pl=s.planets[0],pop=i===n-1?left:Math.floor(p/n);left-=pop;pl.col={pop,stab:60,b:{}};E.colonies.push({s:s.id,p:0});own[s.id+':0']=0;}G.day=400;const r=cultureIncome(E).total;E.colonies=old;return r;};
  const a=[f(1,8),f(4,32),f(12,120),f(0,0)];
  E.colonies=[{s:0,p:0}];cultureState(E).own={};G.sys[0].planets[0].col.pop=8;G.sys[0].planets[0].col.stab=60;const baskent=cultureIncome(E).total;
  const pl=G.sys[1].planets[0];pl.owner=0;pl.col={pop:8,stab:60,b:{}};E.colonies.push({s:1,p:0});G.day=1000;cultureState(E).own['1:0']=1000;const yeni=cultureMature(E).n;G.day=1359.5;const once=cultureMature(E).n;G.day=1360;const sonra=cultureMature(E).n;
  G.sys[0].planets[0].col.stab=39;const huzursuz=cultureMature(E).n;return {a,baskent,yeni,once,sonra,huzursuz};})()`);
 assert.deepEqual(o,{a:[6,8,12,0],baskent:6,yeni:1,once:1,sonra:2,huzursuz:1});
});
test('T4 · satın alma: yetersiz puan, eksik önkoşul, uygulanmamış düğüm, bayat ve çift emir reddedilir; ret hiçbir şeyi değiştirmez',()=>{
 const h=cult();
 const o=J(h,`(()=>{const out={},same=f=>{const a=serialize(),r=RND_STATE,x=f();if(serialize()!==a||RND_STATE!==r)throw Error('ret durumu değiştirdi');return x.code;};
  cultureState(E);out.az=same(()=>cultureAdopt(E,'I0'));give(200);out.on=same(()=>cultureAdopt(E,'I1'));out.yok=same(()=>cultureAdopt(E,'DH3'));out.bilinmez=same(()=>cultureAdopt(E,'ZZ9'));
  const q=cultureQuote(E,'I0');out.ok=cultureAdopt(E,'I0',q.rev);out.cift=same(()=>cultureAdopt(E,'I0',q.rev));out.yuva=same(()=>cultureAdopt(E,'I1'));
  G.day+=179.5;cultureTick(.5);out.erken=cultureHas(E,'I0');G.day+=.5;cultureTick(.5);out.tam=cultureHas(E,'I0');
  out.bayat=same(()=>cultureAdopt(E,'I1',q.rev));const s=E.culture;out.st=[s.k,s.in,s.out,s.rev,s.jobs.length];
  G.cfg.culture=false;out.kapali=same(()=>cultureAdopt(E,'I1'));return out;})()`);
 assert.deepEqual(o,{az:'k',on:'req',yok:'unavailable',bilinmez:'unknown',ok:{ok:true,id:'I0',k:40,ay:6},cift:'adopting',yuva:'req',erken:false,tam:true,bayat:'stale',st:[160,200,40,2,0],kapali:'off'});
});
test('T5 · kilitler (şema düzeyi, bütün düğümler test için açık): en çok iki yol, yol başına bir uzmanlaşma, nihai güç, sentez',()=>{
 const h=cult();
 const o=J(h,`(()=>{for(const x of CULTURE_BY_ID.values()){CULTURE_LIVE[x.id]='test';delete CULTURE_LOCKED[x.id];}const c=id=>{give(1000);return cultureQuote(E,id).blockers.map(b=>b.code);},out={};
  for(const id of ['I0','I1','IY0'])adopt(id);out.IM0=c('IM0');out.IY4=c('IY4');adopt('E0');out.B0=c('B0');out.X03once=c('X03');
  for(const id of ['IY1','IY2','IY4','E1','ET0','ET1','ET2'])adopt(id);out.X03yarim=c('X03');adopt('ET4');out.X03=c('X03');out.X10=c('X10');
  cultureAdopt(E,'IY3');out.yuva=c('X03');G.day+=90;cultureTick(.5);const r=cultureAdopt(E,'X03');out.al=r.ok;out.sentezVarken=c('ET3');
  out.kayit=cultureEnvelopeIssue(JSON.parse(serialize()));return out;})()`);
 assert.deepEqual(o,{IM0:['spec'],IY4:['req','req'],B0:['path'],X03once:['req','req'],X03yarim:['req'],X03:[],X10:['path','req'],yuva:['slot'],al:true,sentezVarken:['slot'],kayit:null});
});
test('T6 · I0 fizibilite yalnız benimseyene; I1 Montaj İskelesi ve Modül: bir kez ödenir, bir projede tüketilir',()=>{
 const h=cult();
 const o=J(h,`(()=>{const out={};out.once=RemoteConstruction.gate(builder,2,'karakol')&&cultureFeasibility(E,builder,G.sys[2],'bilim_ist',[1,2]);out.yapi=structPlacementIssue(E,G.sys[0],'montaj_iskelesi');
  adopt('I0');out.info=RemoteConstruction.gate(builder,2,'bilim_ist').info;adopt('I1');out.yapi2=structPlacementIssue(E,G.sys[0],'montaj_iskelesi');
  out.yok=cultureModuleLoad(E,builder).why;const r0={...E.res};if(!startStruct(E,G.sys[0],'montaj_iskelesi',builder))throw Error('iskele');out.bedel=[r0.min-E.res.min,r0.ala-E.res.ala];days(242);out.kurulu=G.sys[0].built.montaj_iskelesi;
  const r1={...E.res};out.yukle=cultureModuleLoad(E,builder).ok;out.modul=[r1.min-E.res.min,r1.ala-E.res.ala];out.ikinci=cultureModuleLoad(E,builder).why;out.ek=[r1.min-E.res.min,r1.ala-E.res.ala];
  out.kayit=cultureEnvelopeIssue(JSON.parse(serialize()));
  const r2={...E.res},tam=structCost(E,'bilim_ist');out.tam=[tam.min-60,tam.ala-20];out.teklif=Object.values(RemoteConstruction.gate(builder,0,'bilim_ist').cost);if(!startStruct(E,G.sys[0],'bilim_ist',builder))throw Error('bilim');out.proje=[r2.min-E.res.min,r2.ala-E.res.ala];out.kaldi=builder.ships[0].mod??null;
  rebuildStructIndex();out.enerji=G._structIdx[0].ene;return out;})()`);
 assert.equal(o.once,'');assert.match(o.yapi,/Gereken kültür: Modüler Yapı/);assert.match(o.info,/Fizibilite: kendi sistemin · ulaşım ~\d+ gün \(2 atlama\).*işletme enerjisi yok.*inşaat 270 gün.*toplam/);assert.equal(o.yapi2,null);
 assert.match(o.yok,/Montaj İskelen yok/);assert.deepEqual(o.bedel,[200,65]);assert.equal(o.kurulu,0);assert.equal(o.yukle,true);assert.deepEqual(o.modul,[60,20]);assert.match(o.ikinci,/zaten/);assert.deepEqual(o.ek,[60,20]);
 assert.equal(o.kayit,null);assert.deepEqual(o.teklif,o.tam);assert.deepEqual(o.proje,o.tam);assert.equal(o.kaldi,null);assert.equal(o.enerji,-5);
 return {info:o.info};
});
test('T7 · habitat zinciri: IY1 öncesi kilit; etüt, araştırma, yerinde gemi ve 12 ay gerekir; tek ödeme; gemi ayrılınca iş durur',()=>{
 const h=cult();
 const o=J(h,`(()=>{const out={};for(const id of ['I0','I1'])adopt(id);out.kilit=habitatAccess(E);out.etut0=cultureSurveyIssue(E,HS,HP);adopt('IY0');out.kilit2=canHabitat(E,HS,HP);
  builder.sys=2;builder.x=HS.x;builder.y=HS.y;const r0={...E.res};out.etut=cultureSurvey(E,HS,HP);out.enerji=r0.ene-E.res.ene;out.cift=cultureSurvey(E,HS,HP).why;days(29.5);out.bitmedi=cultureSurveyed(E,HS,HP);days(1);out.bitti=cultureSurveyed(E,HS,HP);
  adopt('IY1');out.acik=habitatAccess(E);delete E.techs.t_habitat;out.tek=cultureHabitatIssue(E,HS,HP);out.tek2=buildHabitat(E,HS,HP);E.techs.t_habitat=1;builder.sys=1;out.gemi=cultureHabitat(E,HS,HP).why;builder.sys=2;
  const r1={...E.res};out.basla=buildHabitat(E,HS,HP);out.bedel=[r1.min-E.res.min,r1.ala-E.res.ala];out.tekrar=buildHabitat(E,HS,HP);out.bedel2=[r1.min-E.res.min,r1.ala-E.res.ala];
  days(100);const l=E.culture.work[0].left;builder.sys=1;days(40);out.durdu=E.culture.work[0].left===l;builder.sys=2;const c0=E.colonies.length;days(259.5);out.once=!!HP.col;days(1);
  out.sonra=[HP.hab,HP.owner,HP.col.pop,HP.col.cap,E.colonies.length-c0];out.bos=[E.culture.work.length,E.culture.sites.length];return out;})()`);
 assert.deepEqual(o.kilit,{ok:false,why:'İnşaat kültürü ile açılacak',source:null});assert.match(o.etut0,/Yörünge Yerleşimleri/);assert.equal(o.kilit2,false);assert.deepEqual(o.etut,{ok:true});assert.equal(o.enerji,45);assert.match(o.cift,/sürüyor/);assert.equal(o.bitmedi,false);assert.equal(o.bitti,true);
 assert.deepEqual(o.acik,{ok:true,why:'',source:'IY1'});assert.match(o.tek,/Gereken araştırma/);assert.equal(o.tek2,false);assert.match(o.gemi,/İnşaat Gemisi/);assert.equal(o.basla,true);assert.deepEqual(o.bedel,[340,90]);assert.equal(o.tekrar,false);assert.deepEqual(o.bedel2,[340,90]);
 assert.equal(o.durdu,true);assert.equal(o.once,false);assert.deepEqual(o.sonra,[true,0,2,5,1]);assert.deepEqual(o.bos,[0,0]);
});
test('T8 · doldurulan gezegende iş kapanır ve koloni ezilmez; AI habitat ve iskele kuramaz, kültür satın almaz',()=>{
 const h=cult();
 const o=J(h,`(()=>{for(const id of ['I0','I1','IY0'])adopt(id);builder.sys=2;cultureSurvey(E,HS,HP);HP.owner=1;HP.col={pop:4,stab:60,b:{}};days(1);const out={is:E.culture.work.length,sahip:HP.owner};HP.owner=-1;HP.col=null;
  const A=G.emps[1];A.techs.t_habitat=1;out.ai=[canBuildNewHabitat(A),structPlacementIssue(A,G.sys[30],'montaj_iskelesi')!==null];step(3);out.aiDone=G.emps.filter(e=>e.ai&&e.culture).map(e=>e.culture.done.length+e.culture.jobs.length+e.culture.out).reduce((a,b)=>a+b,0);return out;})()`);
 assert.deepEqual(o,{is:0,sahip:1,ai:[false,true],aiDone:0});
});
test('T9 · bildirim: düğüm başına bir uygunluk kartı, ayda en çok bir; tamamlanma kartı; başka devletin olayı görünmez',()=>{
 const h=cult();
 const o=J(h,`(()=>{G.inbox=[];give(500);step(3);const list=()=>G.inbox.filter(n=>n.kind==='kultur').map(n=>n.key),a=list();cultureAdopt(E,'I0');G.day+=180;cultureTick(.5);step(1);const b=list();const A=G.emps[1];cultureState(A).done.push('I0');cultureNote(A,'culture-finished:1:I0','x','y');return {a,b,c:list().length};})()`);
 const ilk=['E0','A0','B0'].map(k=>'culture-eligible:0:'+k);assert.deepEqual(o.a,ilk);assert.deepEqual(o.b,[...ilk,'culture-finished:0:I0','culture-eligible:0:I1']);assert.equal(o.c,5);
});
test('T10 · kayıt: ortasında kaydedilen benimseme, etüt ve modül aynı sürer; bozuk kültür kaydı reddedilir, dünya değişmez',()=>{
 const h=cult();
 h.run(`for(const id of ['I0','I1','IY0'])adopt(id);give(200);cultureAdopt(E,'IY1');builder.sys=2;builder.ships[0].mod=1;cultureSurvey(E,HS,HP);days(10);`);
 h.sb.S=h.run('serialize()');const h2=runtime();h2.sb.S=h.sb.S;assert.equal(h2.run('deserialize(S)'),true,JSON.stringify(h2.run('saveLoadReject()')));h2.run(STEP+'G.autoSave=false;');h.run('G.autoSave=false;');
 assert.equal(h2.run('JSON.stringify(G.emps[0].culture)'),h.run('JSON.stringify(G.emps[0].culture)'));
 for(const x of [h,h2])x.run('days(95)');assert.equal(h2.run('JSON.stringify(G.emps[0].culture)'),h.run('JSON.stringify(G.emps[0].culture)'));assert.equal(h2.run("cultureHas(G.emps[0],'IY1')&&G.emps[0].culture.sites.length===1&&G.fleets[0].ships[0].mod===1"),true);
 const bad={k:c=>{c.k+=50;},out:c=>{c.done.push('IM0');},jobs:c=>{c.jobs[0].due-=10;},req:c=>{c.done.splice(0,1);c.out-=40;c.in-=40;},id:c=>{c.done[0]='ZZ1';},own:c=>{c.own['9999:0']=1;},work:c=>{c.work[0].left=-1;}};
 const got={};for(const [k,f] of Object.entries(bad)){const d=JSON.parse(h.sb.S);f(d.emps[0].culture);h2.sb.S=JSON.stringify(d);const s0=h2.run('serialize()');assert.equal(h2.run('deserialize(S)'),false,k);assert.equal(h2.run('serialize()'),s0,k);got[k]=h2.run('saveLoadReject().path');}
 for(const f of [d=>{d.cfg.culture='evet';},d=>{delete d.cfg.culture;}]){const d=JSON.parse(h.sb.S);f(d);h2.sb.S=JSON.stringify(d);assert.equal(h2.run('deserialize(S)'),false);}
 return got;
});
/* doğal galaksi: size, ai, seed, months */
const galaxy=(r,cfg)=>{const h=runtime({root:r});h.sb.C=cfg;h.run(`setupGame({...CFG,...C});G.autoSave=false;G.speed=0;`);h.run(STEP);return h;};
const SIZES={100:{size:'ulu',aiCount:11,seed:404},500:{size:'s500',aiCount:16,seed:23}};
const accounts=h=>J(h,`G.emps.filter(e=>e.culture).map(e=>[e.id,e.culture.k,e.culture.in,e.culture.out,e.culture.grow])`);
for(const [n,months] of [[100,14],[500,4]])test('T11-'+n+' · doğal galakside puan muhasebesi: her ay gelir toplamı = in, k = in − out; kayıt / yükleme sonrası aynı dünya',()=>{
 const h=galaxy(root,{...SIZES[n],culture:true});
 const o=J(h,`(()=>{const sum={},odul={};let bad=0;const m0=cultureMonth,p0=cultureAwardPay;cultureAwardPay=(e,st)=>odul[e.id]=p0(e,st);cultureMonth=function(){const before=G.emps.map(e=>e.culture?{k:e.culture.k,g:e.culture.grow}:{k:0,g:0});m0();G.emps.forEach((e,i)=>{if(!cultureActor(e))return;const add=cultureIncome(e).total+8*(e.culture.grow-(before[i]?.g||0))+(odul[e.id]||0);if(odul[e.id]>8)bad++;sum[e.id]=(sum[e.id]||0)+add;if(e.culture.k!==(before[i]?.k||0)+add)bad++;});};step(${months});cultureMonth=m0;cultureAwardPay=p0;return {bad,ok:G.emps.every(e=>!e.culture||e.culture.in===sum[e.id]&&e.culture.k===e.culture.in-e.culture.out),sys:G.sys.length,p:G.p.culture};})()`);
 assert.equal(o.bad,0);assert.equal(o.ok,true);assert.equal(o.sys,n);
 h.sb.S=h.run('serialize()');const h2=runtime();h2.sb.S=h.sb.S;assert.equal(h2.run('deserialize(S)'),true);h2.run(STEP+'G.autoSave=false;G.speed=0;');
 for(const x of [h,h2])x.run('step(1)');assert.deepEqual(accounts(h2),accounts(h));
 return {sistem:o.sys,k:o.p.k,in:o.p.in,grow:o.p.grow};
});
test('T12 · kültür açık ama seçim yapılmamış dünya, kültür alanları dışında kapalı dünyayla aynı (Save8 + RNG, 12 ay)',()=>{
 const a=galaxy(root,{size:'orta',aiCount:6,seed:404}),b=galaxy(root,{size:'orta',aiCount:6,seed:404,culture:true});b.run('aiCultureTurn=()=>{}');   // KÜLTÜR-V3-KALİTE.1B: AI artık seçim yapar; bu vaka yalnız seçimsiz dünyayı ölçer
 const strip=s=>{const d=JSON.parse(s);delete d.cfg.culture;for(const e of d.emps)delete e.culture;if(d.events){d.events=JSON.parse(JSON.stringify(d.events));}return d;};
 for(let m=1;m<=12;m++){a.run('step(1)');b.run('step(1);G.inbox=(G.inbox||[]).filter(n=>n.kind!=="kultur");');assert.equal(b.run('RND_STATE'),a.run('RND_STATE'),'RNG ay '+m);}
 const x=strip(a.run('serialize()')),y=strip(b.run('serialize()'));const diff=Object.keys(x).filter(k=>JSON.stringify(x[k])!==JSON.stringify(y[k]));
 assert.deepEqual(diff.filter(k=>k!=='events'),[]);return {fark:diff};
});
const CTRL=process.env.STARS_CONTROL_ROOT;
if(!CTRL)console.log('- T13 kontrol eşdeğerliği NOT RUN (STARS_CONTROL_ROOT yok)');
else for(const [n,seed,months] of [[100,404,24],[100,23,24],[500,23,6]])test('T13-'+n+'/'+seed+' · kültür kapalı dünya PR #134 ile her ay Save8 ve RNG olarak aynı ('+months+' ay)',()=>{
 const a=galaxy(path.resolve(CTRL),{...SIZES[n],seed}),b=galaxy(root,{...SIZES[n],seed});
 assert.equal(b.run('serialize()'),a.run('serialize()'),'başlangıç');
 for(let m=1;m<=months;m++){a.run('step(1)');b.run('step(1)');assert.equal(b.run('serialize()')===a.run('serialize()'),true,'ay '+m);}
});
H.end();
