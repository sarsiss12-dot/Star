'use strict';
/* KÜLTÜR-V3-AĞAÇLAR — düğüm etkileri, komut kapısı, kilit nedenleri, olay ödülleri, kayıt. Her düğümde: bedel bir kez, etki motorda, ret iz bırakmaz. */
const assert=require('node:assert/strict'),path=require('node:path');
const {runtime}=require('./helpers/runtime'),{world,harness}=require('./helpers/95e-fixture');
const H=harness(),J=(h,x)=>JSON.parse(h.run('JSON.stringify('+x+')'));
const only=process.env.KV3_ONLY&&new RegExp(process.env.KV3_ONLY);
const test=(n,f)=>{if(!only||only.test(n))H.test(n,()=>{const r=f();if(r!==undefined)console.log('  ↳ '+JSON.stringify(r));});};
const STEP=`function step(n){for(let m=0;m<n;m++){const k=Math.floor(G.day/30);let g=0;while(Math.floor(G.day/30)<=k&&g++<400){G.day+=.5;dailyTick(.5);structTick(.5);colonyBuildTick(.5);if(Math.floor(G.day/30)>k)monthTick();}}}
function days(n){for(let i=0;i<n*2;i++){G.day+=.5;dailyTick(.5);structTick(.5);}}`;
/* kontrollü dünya: devlet 0 insan ve bütün zinciri verilen kültürle; A = devlet 1 */
const cult=(...ids)=>{const h=world();h.run(STEP+`
 G.cfg.culture=true;G.autoSave=false;E.ai=false;E.home=0;builder.path=[];var A=G.emps[1];Object.assign(E.res,{min:50000,ene:50000,ala:50000,yiy:50000,tuk:50000,etk:5000,ara:0});
 function give(k){const s=cultureState(E);s.k+=k;s.in+=k;}
 function chain(id){const c=CULTURE_BY_ID.get(id);for(const r of c.req)chain(r);const s=cultureState(E);if(s.done.includes(id))return;give(c.k);s.k-=c.k;s.out+=c.k;s.done.push(id);}
 function put(sid,key){(G.sys[sid].built||(G.sys[sid].built={}))[key]=0;G._structAt=-1;}
 function same(f){const a=serialize(),r=RND_STATE,x=f();if(serialize()!==a||RND_STATE!==r)throw Error('ret durumu değiştirdi');return x.why;}
 function op(k,...a){return cultureCommand(E,k,a);}
 function spent(f){const a={...E.res},r=f();if(!r.ok)throw Error(r.why);const o={};for(const k in a)if(Math.abs(a[k]-E.res[k])>1e-9)o[k]=Math.round((a[k]-E.res[k])*1e6)/1e6;return o;}
 function round(){const s=serialize();const issue=cultureEnvelopeIssue(JSON.parse(s));if(issue)throw Error(issue);return s;}
 for(const id of ${JSON.stringify(ids)})chain(id);`);return h;};
/* kayıt gidiş-dönüşü ve bozuk kaydın reddi */
const roundTrip=(h,bads=[])=>{h.sb.S=h.run('round()');const g=runtime();g.sb.S=h.sb.S;assert.equal(g.run('deserialize(S)'),true,JSON.stringify(g.run('saveLoadReject()')));
 assert.equal(g.run('JSON.stringify(G.emps[0].culture)'),h.run('JSON.stringify(E.culture)'));
 for(const f of bads){const d=JSON.parse(h.sb.S);f(d);g.sb.S=JSON.stringify(d);assert.equal(g.run('deserialize(S)'),false,String(f));}
 return g;};

test('P0-1 · her düğüm ya açık ya da nedeni yazılı kilitli; kilitlinin bağımlısı da kilitli; ret iz bırakmaz',()=>{
 const h=cult();
 const o=J(h,`(()=>{const bad=[],lock={},live=[];G.cfg.strategic=true;for(const x of CULTURE_BY_ID.values()){const L=Object.hasOwn(CULTURE_LIVE,x.id),K=!!CULTURE_LOCKED[x.id];if(L===K)bad.push(x.id);if(L)live.push(x.id);else lock[x.id]=cultureLockText(x.id);
   if(L&&x.req.some(r=>!Object.hasOwn(CULTURE_LIVE,r)))bad.push('zincir:'+x.id);}
  for(const O of Object.values(CULTURE_OPS))if(!live.includes(O.node))bad.push('komut:'+O.n);for(const j of Object.values(CULTURE_JOBS))if(!live.includes(j.node))bad.push('iş:'+j.n);
  give(9000);const red=same(()=>cultureAdopt(E,'D1'));delete G.cfg.strategic;return {bad,live:live.length,lock:Object.keys(lock).length,red,ozel:[cultureLockText('BE1'),cultureAvailable('BE0')],komut:[same(()=>op('yok')),same(()=>cultureCommand(A,'yok',[]))]};})()`);
 assert.deepEqual(o.bad,[]);assert.equal(o.live+o.lock,92);assert.match(o.red,/Kamusal diplomasi/);assert.match(o.komut[0],/geçersiz/);
 return {acik:o.live,kilitli:o.lock};
});
test('P0-2 · salt okunur girişler (E0, A0, B0, D0, S0) gerçek veriyi gösterir, dünyaya ve RNG\'ye dokunmaz',()=>{
 const h=cult('E0','A0','B0','D0','S0');
 const o=J(h,`(()=>{E.contact[1]=A.contact[0]=true;E.war[1]=A.war[0]=true;const f=newFleet(E,0,[{c:'kor'}],'Birinci');const s=serialize(),r=RND_STATE,out={};for(const id of ['E0','A0','B0','D0','S0'])out[id]=cultureReport(E,id);if(serialize()!==s||RND_STATE!==r)throw Error('görünüm yazdı');return out;})()`);
 assert.ok(o.E0.some(x=>x[0]==='Tedarik Taslağı · Mineral'));assert.ok(o.A0.some(x=>x[0].startsWith('Cephe · ')));assert.ok(o.A0.some(x=>/ikmal %100/.test(x[1])));
 assert.ok(o.D0.some(x=>/barış için iki tarafın imzası/.test(x[1])));assert.ok(o.S0.some(x=>x[0]==='Canlı görüş'));assert.ok(o.B0.some(x=>/1550 bilim/.test(x[1])));
 return {D0:o.D0[0],A0:o.A0.at(-1)};
});
test('P0-3 · olay ödülleri: yalnız gerçek araştırma, olgun kolonide biten bina ve ilk uzay yapısı; anahtar bir kez, ay tavanı 8',()=>{
 const h=cult();
 const o=J(h,`(()=>{const out={},st=cultureState(E),pay=()=>{const n=cultureAwardPay(E,st);return n;},t=Object.keys(TECHS).filter(k=>TECHS[k].t===2&&!TECHS[k].requirements&&!TECHS[k].strategic&&!E.techs[k]);
  cultureAwardTech(E,t[0],'espionage');out.calinti=pay();cultureAwardTech(E,t[0],'research');cultureAwardTech(E,t[0],'research');out.tek=pay();cultureAwardTech(E,t.find(k=>TECHS[k].b===TECHS[t[0]].b&&k!==t[0]),'research');out.tekrar=pay();
  const pl=G.sys[0].planets[0];pl.col.pop=8;pl.col.stab=60;if(!E.colonies.some(c=>c.s===0&&c.p===0))E.colonies.unshift({s:0,p:0});cultureAwardBuilding(E,G.sys[0],pl,'maden');pl.col.stab=10;cultureAwardBuilding(E,G.sys[0],pl,'lab');out.bina=[pay(),st.ev.used.slice()];
  cultureStructDone(E,G.sys[0],'role');cultureStructDone(E,G.sys[0],'platform');cultureStructDone(E,G.sys[0],'montaj_iskelesi');cultureAward(E,'tek:fiz:4');out.tavan=pay();out.sonra=pay();cultureStructDone(E,G.sys[0],'platform');out.yok=pay();round();return out;})()`);
 assert.equal(o.calinti,0);assert.equal(o.tek,4);assert.equal(o.tekrar,0);assert.equal(o.bina[0],3);assert.ok(!o.bina[1].includes('bina:lab'));assert.equal(o.tavan,6,'6 + 6 + 4 > 8: yalnız ilk');assert.equal(o.sonra,0);assert.equal(o.yok,0);
 roundTrip(h,[d=>{d.emps[0].culture.ev.used.push('bina:yok');},d=>{d.emps[0].culture.ev.pend=['tek:top:2'];d.emps[0].culture.ev.used=[];}]);
});

/* ---- P1 Ekonomi ---- */
const {cargoWorld}=require('./helpers/96a-fixture');
const trade=(...ids)=>{const h=cargoWorld();h.run(STEP+`var E=G.p;G.cfg.culture=true;G.autoSave=false;port(E,1);E.home=0;E.ai=false;Object.assign(E.res,{min:5000,ene:5000,etk:500});Object.assign(G.emps[1].res,{ene:5000});
 function same(f){const a=serialize(),r=RND_STATE,x=f();if(serialize()!==a||RND_STATE!==r)throw Error('ret durumu değiştirdi');return x.why;}
 function op(k,...a){return cultureCommand(E,k,a);}
 function chain(id){const c=CULTURE_BY_ID.get(id);for(const r of c.req)chain(r);const s=cultureState(E);if(s.done.includes(id))return;s.in+=c.k;s.out+=c.k;s.done.push(id);}
 for(const id of ${JSON.stringify(ids)})chain(id);if(!sign())throw Error('sözleşme');var K=G.commerce.contracts[0];function due(){for(const v of G.commerce.convoys)v.status='delivered';K.next=G.day;for(const v of G.commerce.convoys)v.started=-1e3;}`);return h;};
test('E1 · yedek uç: asıl liman düşünce yalnız kendi ucu değişir; tek ödeme; geçersiz uç reddedilir; sefer yedekten teslim edilir',()=>{
 const h=trade('E1');
 const o=J(h,`(()=>{const out={};out.asil=same(()=>op('yedek_uc',K.id,0,0));out.yabanci=same(()=>op('yedek_uc',K.id,0,3));const r={...E.res};op('yedek_uc',K.id,0,1);out.bedel=[r.ene-E.res.ene,r.etk-E.res.etk];out.cift=same(()=>op('yedek_uc',K.id,0,1));
  out.grup=CULTURE_OPS.yedek_uc.groups(E).length;G.sys[0].planets[0].col.b.liman=0;G.day++;out.kapali=Commerce.dispatch(K);
  op('yedek_uc',K.id,1,1);G.day++;out.giden=Commerce.dispatch(K);out.uc=G.commerce.convoys.map(v=>[v.source,v.target]);out.asilLeg=[K.legs[0].source,K.legs[1].target];
  const m0=G.emps[1].res.min;advanceCargo(3);for(let i=0;i<80;i++)advanceCargo(1);out.teslim=G.emps[1].res.min-m0;K.status='cancelled';cultureTick(.5);out.kapandi=!E.culture.ops;return out;})()`);
 assert.ok(o.asil&&o.yabanci);assert.deepEqual(o.bedel,[20,10]);assert.match(o.cift,/belirlendi/);assert.equal(o.kapali,false,'dönüş bacağı hâlâ kapalı limana');assert.equal(o.giden,true);
 assert.deepEqual(o.uc,[[1,3],[3,1]]);assert.deepEqual(o.asilLeg,[0,0],'sözleşme maddesi değişmez');assert.ok(o.teslim>=12);assert.equal(o.kapandi,true);
});
test('EF0 · Üretim Taahhüdü yalnız gerçek aylık net üretimi ayırır; sefer çıkınca biter, kapanınca mal döner; toplam korunur',()=>{
 const h=trade('EF0');
 const o=J(h,`(()=>{const out={};out.yapisiz=same(()=>op('taahhut',K.id,0));G.sys[0].built.takas=0;out.alici=same(()=>op('taahhut',K.id,1));E.inc.min=5;const r={...E.res};op('taahhut',K.id,0);out.bedel=r.etk-E.res.etk;out.ikinci=same(()=>op('taahhut',K.id,0));
  const w=E.culture.ops[0],m=E.res.min;cultureOpsMonth(E,E.culture);cultureOpsMonth(E,E.culture);out.iki=[w.held,m-E.res.min];cultureOpsMonth(E,E.culture);cultureOpsMonth(E,E.culture);out.tam=[w.held,m-E.res.min];
  E.res.min=0;due();out.sefer=Commerce.dispatch(K);out.yuk=G.commerce.convoys.filter(v=>v.r==='min').at(-1).loaded;out.sonra=[E.res.min,!E.culture.ops];
  E.res.min=100;op('taahhut',K.id,0);cultureOpsMonth(E,E.culture);out.ayri=E.res.min;K.legs[0].v=1000;due();out.yetmez=Commerce.dispatch(K);out.ayriKaldi=[E.res.min,E.culture.ops[0].held];K.legs[0].v=12;K.status='cancelled';cultureTick(.5);out.iade=[E.res.min,!E.culture.ops];return out;})()`);
 assert.match(o.yapisiz,/Takas Merkezi/);assert.ok(o.alici);assert.equal(o.bedel,12);assert.match(o.ikinci,/Aynı anda bir/);assert.deepEqual(o.iki,[10,10]);assert.deepEqual(o.tam,[12,12]);
 assert.equal(o.sefer,true);assert.equal(o.yuk,12);assert.deepEqual(o.sonra,[0,true]);assert.equal(o.ayri,95);assert.equal(o.yetmez,false);assert.deepEqual(o.ayriKaldi,[95,5]);assert.deepEqual(o.iade,[100,true]);
});
test('EF1 · vardiya: yalnız enerji krizinde seçili koloninin laboratuvarı durur ve enerji harcamaz; sanayi ve net tablo aynı kuralı okur',()=>{
 const h=cult('EF1');
 const o=J(h,`(()=>{const c=E.colonies[0],s=G.sys[c.s],p=s.planets[c.p],out={};p.col.b={maden:3,lab:3,santral:3};p.col.pop=30;const f=()=>{const g=colonyOutput(E,s,p).o,i=empireIncome(E,true);return {min:g.min,ara:g.ara,ene:i.inc?i.inc.ene:i.ene};};
  const a=f();const r=E.res.ene;const k=op('vardiya',c.s,c.p);if(!k.ok)throw Error(k.why);out.bedel=r-E.res.ene;out.krizsiz=JSON.stringify(f())===JSON.stringify(a);E.crisis='enerji';const w=E.culture.ops;delete E.culture.ops;const n=f();E.culture.ops=w;const v=f();out.nv=[n,v];
  out.sanayi=v.min===n.min;out.lab=[v.ara<n.ara,v.ara];out.tasarruf=v.ene-n.ene;out.ikinci=same(()=>op('vardiya',c.s,c.p));days(91);out.bitti=!E.culture.ops;return out;})()`);
  assert.equal(o.bedel,40);assert.equal(o.krizsiz,true);assert.equal(o.sanayi,true);assert.equal(o.lab[0],true);assert.ok(o.tasarruf>0);assert.match(o.ikinci,/Aynı anda/);assert.equal(o.bitti,true);return {enerji:o.tasarruf};
});
test('EF2 · döküm: girdi bir kez, 90 gün sonra tek teslim; çatışmada bekler; tesis düşerse parti yitirilir',()=>{
 const h=cult('EF2');
 const o=J(h,`(()=>{const out={};out.yapi=structPlacementIssue(E,G.sys[1],'modul_dokum');out.yok=same(()=>op('parti',1,'ala'));put(1,'modul_dokum');out.urun=same(()=>op('parti',1,'ene'));out.bedel=spent(()=>op('parti',1,'ala'));out.cift=same(()=>op('parti',1,'tuk'));
  const a=E.res.ala;G.sys[1].cr=1;cultureTick(50);out.bekle=E.culture.ops[0].left;G.sys[1].cr=0;cultureTick(89.5);out.erken=E.res.ala-a;cultureTick(.5);out.tam=E.res.ala-a;cultureTick(90);out.tek=E.res.ala-a;
  op('parti',1,'tuk');round();const t=E.res.tuk;G.sys[1].built.modul_dokum=1;cultureTick(100);out.kayip=[E.res.tuk-t,!E.culture.ops];return out;})()`);
 assert.equal(o.yapi,null);assert.ok(o.yok&&o.urun);assert.deepEqual(o.bedel,{min:90,ene:40});assert.match(o.cift,/parti sürüyor/);assert.equal(o.bekle,90);assert.deepEqual([o.erken,o.tam,o.tek],[0,22,22]);assert.deepEqual(o.kayip,[0,true]);
});
test('EF3 · rezerv: ayda en çok 120, bir kez geri açılır, harcanabilir stokta görünmez; saha düşerse kaybolur; kayıt bozulursa reddedilir',()=>{
 const h=cult('EF3');
 const o=J(h,`(()=>{const out={};put(1,'aku');E.res.ene=500;out.bedel=spent(()=>op('rezerv',1,60));out.kalan=E.res.ene;out.tavan=same(()=>op('rezerv',1,120));op('rezerv',1,60);out.dolu=same(()=>op('rezerv',1,30));op('rezerv_coz',1);out.geri=E.res.ene;out.tekrar=same(()=>op('rezerv_coz',1));out.ayniAy=same(()=>op('rezerv',1,30));
  G.day+=30;op('rezerv',1,120);return out;})()`);
 assert.deepEqual(o.bedel,{ene:60});assert.equal(o.kalan,440);assert.match(o.tavan,/en çok 60/);assert.match(o.dolu,/en çok 0/);assert.equal(o.geri,500);assert.ok(o.tekrar);assert.match(o.ayniAy,/en çok 0/);
 const g=roundTrip(h,[d=>{d.emps[0].culture.ops[0].mv=500;},d=>{d.emps[0].culture.ops[0].t='yok';},d=>{d.emps[0].culture.ops=[];},d=>{d.emps[0].culture.ops[0].v=-5;}]);
 g.run('G.sys[1].built.aku=1;cultureTick(.5)');assert.equal(g.run('G.emps[0].res.ene+":"+!G.emps[0].culture.ops'),'380:true');
});

/* ---- P2 İnşaat ---- */
const HAB=`E.techs.t_habitat=1;var HS=G.sys[2],HP=HS.planets.find(p=>PLANETS[p.t].k!=='ast'&&!p.col)||HS.planets[0];HP.col=null;HP.owner=-1;placeHabitat(E,HS,HP);HP.col.pop=6;HP.col.stab=60;`;
test('IY2 · acil stok: türün tükettiği kaynak ayrı depoda; tek açılış; abluka ve düğüm kaybı',()=>{
 const h=cult('IY2');h.run(HAB);
 const o=J(h,`(()=>{const out={};out.yer=structPlacementIssue(E,G.sys[3],'tedarik');out.yer2=structPlacementIssue(E,HS,'tedarik');put(2,'tedarik');out.tur=[];const race=E.race,ph=E.physio;E.race='insan';for(const p of ['lithoid','humanoid']){E.physio=p;out.tur.push(cultureFood(E));}E.race=Object.keys(RACES).find(k=>RACES[k].bio==='makine');out.tur.push(cultureFood(E));E.race=race;E.physio=ph;
  out.r=cultureFood(E);out.bedel=spent(()=>op('acil',2));out.cift=same(()=>op('acil',2));const a=E.res[out.r];op('acil_ac',2);out.geri=E.res[out.r]-a;out.tekrar=same(()=>op('acil_ac',2));op('acil',2);round();delete G.sys[2].built.tedarik;cultureTick(.5);out.kayip=!E.culture.ops;return out;})()`);
 assert.match(o.yer,/habitatın gerekli/);assert.equal(o.yer2,null);assert.deepEqual(o.tur,['min','yiy','ene']);assert.deepEqual(o.bedel,o.r==='ene'?{ene:100}:{ene:60,[o.r]:40});assert.ok(o.cift&&o.tekrar);assert.equal(o.geri,40);assert.equal(o.kayip,true);
});
test('IY3 · Yaşam Dairesi: habitat sınırı 5 → 10 ve bir yuva; yalnız bir habitat; daire düşerse geri döner',()=>{
 const h=cult('IY3');h.run(HAB);
 const o=J(h,`(()=>{const cap=()=>{HP.col.pop=6;HP.col.stab=60;economyTick();return [HP.col.cap,colonySlots(HP.col,E,HP)];},out={};out.once=cap();put(2,'daire');out.sonra=cap();out.normal=cultureRing(E,G.sys[0].planets[0]);const s=round();delete G.sys[2].built.daire;out.kayip=cap();return out;})()`);
 assert.deepEqual(o.sonra,[10,o.once[1]+1]);assert.equal(o.once[0],5);assert.deepEqual(o.kayip,o.once);assert.equal(o.normal,false);
});
test('IM0 · zincir etüdü iki ayrı hedefi doğrular; haddehane, kolektör ve havuz yalnız etütlü hedefe; hedef bitince tüketilir',()=>{
 const h=cult('IM3','IM1','IM2');
 const o=J(h,`(()=>{const out={};const A1=G.sys[1];A1.planets[0].t=Object.keys(PLANETS).find(k=>PLANETS[k].k==='ast');A1.planets[0].col=null;for(const s of [G.sys[1],G.sys[3]])s.star={...s.star,ozel:undefined};
  out.once=structPlacementIssue(E,A1,'hadde');out.ayni=same(()=>op('zincir','hadde',1,'hadde',1));out.tersane=same(()=>op('zincir','hadde',1,'havuz',5));G.sys[4].owner=1;out.yabanci=same(()=>op('zincir','hadde',1,'kolek',4));out.liste=CULTURE_OPS.zincir.opts(E).map(x=>x[1].join(':'));
  out.bedel=spent(()=>op('zincir','hadde',1,'kolek',3));out.sonra=structPlacementIssue(E,A1,'hadde');round();put(1,'hadde');cultureStructDone(E,A1,'hadde');out.kalan=E.culture.ops.map(w=>w.k);op('zincir','kolek',1,'kolek',3);out.yeni=E.culture.ops.length;return out;})()`);
 assert.match(o.once,/Zincir Proje/);assert.match(o.ayni,/İki ayrı/);assert.match(o.tersane,/tersanen/);assert.match(o.yabanci,/başka bir devlet/);assert.ok(o.liste.includes('hadde:1')&&o.liste.includes('kolek:3'));assert.deepEqual(o.bedel,{ene:80});assert.equal(o.sonra,null);assert.deepEqual(o.kalan,['kolek']);assert.equal(o.yeni,2);
});
test('IM1 · proje parçası: gemideki parça sonraki yapıyı, gövde parçası sonraki siparişi 12 Alaşım ucuzlatır ve bir kez tüketilir',()=>{
 const h=cult('IM1');
 const o=J(h,`(()=>{const out={};const Y=G.sys[0];const pl=Y.planets.find(p=>p.col);pl.col.b.tersane=1;E.techs.a_govde1=1;put(0,'hadde');for(const k in TECHS)E.techs[k]=1;out.bedel=spent(()=>op('parca',0,'ham'));out.mod=builder.ships[0].mod;out.cift=same(()=>op('parca',0,'ham'));
  const tam=structCost(E,'platform');const r=spent(()=>({ok:startStruct(E,Y,'platform',builder)}));out.proje=[tam.ala-(r.ala||0),tam.min-(r.min||0),builder.ships[0].mod===undefined];
  op('parca',0,'govde');out.cift2=same(()=>op('parca',0,'govde'));round();const c=shipCost(E,'muh').ala,a=E.res.ala;queueShip(E,Y,'muh');out.gemi=c-(a-E.res.ala);const b=E.res.ala;queueShip(E,Y,'muh');out.sonraki=c-(b-E.res.ala);out.makbuz=Y.queue.at(-2).paid.ala===c-12;return out;})()`);
 assert.deepEqual(o.bedel,{min:40,ene:20});assert.equal(o.mod,2);assert.ok(o.cift&&o.cift2);assert.deepEqual(o.proje,[12,0,true]);assert.equal(o.gemi,12);assert.equal(o.sonraki,0);assert.equal(o.makbuz,true);
});
test('IM2 · güç tahsisi enerji yaratmaz: ay başında ayrılır, yerel komutta harcanır, artanı döner',()=>{
 const h=cult('IM2','IM1');
 const o=J(h,`(()=>{const out={};put(0,'kolek');put(0,'hadde');op('tahsis',0,20);const e=E.res.ene;cultureOpsMonth(E,E.culture);out.ayir=e-E.res.ene;out.teklif=cultureOpQuote(E,'parca',[0,'ham']).cost;op('parca',0,'ham');out.genel=e-20-E.res.ene;out.have=E.culture.ops[0].have;round();cultureOpsMonth(E,E.culture);out.ay2=e-40-E.res.ene;
  op('tahsis',0,10);out.indir=e-30-E.res.ene;op('tahsis',0,0);out.kaldir=e-20-E.res.ene;rebuildStructIndex();return out;})()`);
 assert.equal(o.ayir,20);assert.deepEqual(o.teklif,{min:40});assert.equal(o.genel,0);assert.equal(o.have,0);assert.deepEqual([o.ay2,o.indir,o.kaldir],[0,0,0],'yalnız parçanın 20 enerjisi harcandı');
});
test('IM3 · gemi havuzu: ağır sipariş ek yuvada; tersane yuvası boşalır; ablukada durur, tesis düşerse olağan sıraya döner',()=>{
 const h=cult('IM3');
 const o=J(h,`(()=>{const out={},Y=G.sys[0];for(const p of Y.planets)if(p.col)p.col.b.tersane=0;Y.planets.find(p=>p.col).col.b.tersane=1;for(const k in TECHS)E.techs[k]=1;Y.queue=[];queueShip(E,Y,'zir');queueShip(E,Y,'zir');out.q=Y.queue.length;queueShip(E,Y,'kor');out.once=activeShipQueue(Y);put(0,'havuz');out.kucuk=same(()=>op('havuz_al',0,2,'kor'));out.bayat=same(()=>op('havuz_al',0,1,'kor'));
  op('havuz_al',0,1,'zir');out.havuz=activeShipQueue(Y);out.dolu=same(()=>op('havuz_al',0,0,'zir'));Y.cr=1;out.abluka=activeShipQueue(Y);Y.cr=0;round();const w=Y.queue[1].left;days(5);out.ilerle=w-Y.queue[1].left;delete Y.built.havuz;out.kayip=activeShipQueue(Y);return out;})()`);
 assert.equal(o.q,2);assert.deepEqual(o.once,[0]);assert.ok(o.kucuk&&o.bayat&&o.dolu);assert.deepEqual(o.havuz,[0,1]);assert.deepEqual(o.abluka,[0]);assert.equal(o.ilerle,5);assert.deepEqual(o.kayip,[0]);
 roundTrip(h,[d=>{d.sys[0].q[1].havuz=5;}]);
});

/* ---- P3 Askerî ---- */
const WAR=`E.contact[1]=A.contact[0]=true;E.war[1]=A.war[0]=true;function hood(f,s){f.sys=s;f.mv=null;f.path=[];}`;
test('A1 · yedek kargo fiziksel yol alır; ulaşmadan ikmal yok; ulaşınca ikmal düğümü, filo bakımıyla tükenir; pusuda kaybolur',()=>{
 const h=cult('A1');h.run(WAR+`for(let i=7;i<14;i++){link(i-1,i);G.sys[i].x=i*50;G.sys[i].y=0;}G.sys[13].owner=1;put(0,'ikmal_depo');var F=newFleet(E,13,[{c:'kor'},{c:'kor'}],'Ön');G._structAt=-1;`);
 const o=J(h,`(()=>{const out={};const d=()=>{E._supAt=-1;return supplyDistance(E,F);};out.d0=d();out.kendi=same(()=>op('kargo',0,3));out.opt=CULTURE_OPS.kargo.opts(E,[0]).map(x=>x[1][0]);out.bedel=spent(()=>op('kargo',0,13));out.cift=same(()=>op('kargo',0,13));const w=E.culture.ops[0],top=w.left+w.p.slice(1).reduce((n,id,i)=>n+cultureHop(w.p[i],id),0);round();
  let g=0;while(E.culture.ops?.some(w=>w.t==='kargo')&&g++<400)cultureTick(.5);out.gun=[g/2,Math.round(top)];out.dugum=[isSupplyNode(E,G.sys[13]),d(),fleetSupply(E,F)];round();cultureOpsMonth(E,E.culture);out.ay=E.culture.ops[0].n;for(let i=0;i<20&&E.culture.ops;i++)cultureOpsMonth(E,E.culture);out.bitti=[!E.culture.ops,isSupplyNode(E,G.sys[13])];
  op('kargo',0,13);newFleet(A,9,[{c:'muh'}],'Pusu');for(let i=0;i<200;i++)cultureTick(.5);out.pusu=[!E.culture.ops,isSupplyNode(E,G.sys[13])];return out;})()`);
 assert.ok(o.d0>2);assert.ok(o.kendi&&o.cift);assert.deepEqual(o.opt,[13]);assert.deepEqual(o.bedel,{min:50,ene:30});assert.ok(Math.abs(o.gun[0]-o.gun[1])<=8);assert.equal(o.dugum[0],true);assert.equal(o.dugum[2],1);assert.ok(o.ay<80&&o.ay>0);assert.deepEqual(o.bitti,[true,false]);assert.deepEqual(o.pusu,[true,false]);
 return {gun:o.gun[0],kalan:o.ay};
});
test('AT0 · öncü grubu: ordu yokken son direniş korunur, 18 ay sınırı işlemez; öncüsüz aynı kuşatmada koloni bombardımanla düşer',()=>{
 const run=v=>{const h=cult('AT0');h.run(WAR+`G.sys[6].owner=1;var T=G.sys[6].planets[0];T.t=G.sys[0].planets[0].t;T.owner=1;T.col=JSON.parse(JSON.stringify(G.sys[0].planets[0].col));Object.assign(T.col,{shield:0,garrison:5,garrisonBase:40,pop:8,b:{}});A.colonies.push({s:6,p:0});var F=newFleet(E,6,Array.from({length:12},()=>({c:'kru'})),'Kuşatma');rndSeed(5);`);
  return J(h,`(()=>{const out={};${v?`out.bedel=spent(()=>op('oncu',F.id));out.cift=same(()=>op('oncu',F.id));round();`:''}let m=0;for(;m<30&&T.owner===1&&T.col;m++){E.res.ene=9e4;cultureTick(.5);invasionTick();}out.ay=m;out.sahip=T.owner;out.gar=T.col?.garrison;out.on=E.culture.ops?.[0].on;hood(F,3);cultureTick(.5);out.son=!E.culture.ops;return out;})()`);};
 const a=run(true),b=run(false);
 assert.deepEqual(a.bedel,{ene:30,ala:10});assert.ok(a.cift);assert.equal(a.sahip,1);assert.equal(a.ay,30);assert.ok(a.gar>0);assert.equal(a.on,true);assert.equal(a.son,true);assert.ok(b.sahip!==1&&b.ay<18,JSON.stringify(b));
 return {oncusuz_ay:b.ay,oncu_garnizon:a.gar};
});
test('AT2 · zamanlanmış harekât: farklı uzaklıktaki iki filo aynı günlerde varır; yetkisiz filo ve 90 gün üstü yol reddedilir',()=>{
 const h=cult('AT2');
 const o=J(h,`(()=>{const out={};const a=newFleet(E,0,[{c:'kor'}],'Uzak'),b=newFleet(E,4,[{c:'kor'}],'Yakın'),x=newFleet(A,5,[{c:'kor'}],'Yad');out.yapi=same(()=>op('harekat',6,a.id,b.id));put(1,'komuta_isk');out.yabanci=same(()=>op('harekat',6,x.id));out.ikiz=same(()=>op('harekat',6,a.id,a.id));
  out.bedel=spent(()=>op('harekat',6,a.id,b.id));out.tekrar=same(()=>op('harekat',5,b.id));round();const t0=G.day,w=E.culture.ops[0].day,arr={};for(let i=0;i<300;i++){G.day+=.5;stepFleets(.5);dailyTick(.5);for(const f of [a,b])if(arr[f.name]===undefined&&f.sys===6&&!f.mv)arr[f.name]=G.day;}
  out.plan=w-t0;out.fark=Math.abs(arr.Uzak-arr['Yakın']);out.arr=arr;out.bitti=!E.culture.ops;G.sys[0].x=-9000;a.sys=0;a.mv=null;a.path=[];out.uzak=same(()=>op('harekat',6,a.id));return out;})()`);
 assert.match(o.yapi,/Komuta İskelesi/);assert.ok(o.yabanci&&o.ikiz&&o.tekrar);assert.deepEqual(o.bedel,{etk:40});assert.ok(o.fark<=2,JSON.stringify(o));assert.equal(o.bitti,true);assert.match(o.uzak,/90 günü/);
 return {plan:o.plan,fark:o.fark};
});
test('AK0 + AK3 · bölgesel savunma: istasyondaki boş filo kendiliğinden bağlanır; istasyon düşünce emir durur; yedek komutan 45 gün sürdürür',()=>{
 const h=cult('AK3');
 const o=J(h,`(()=>{const out={};put(2,'bolge_ist');const f=newFleet(E,2,[{c:'muh'}],'Nöbet');out.yabanci=same(()=>op('cevre',2,40));out.dort=same(()=>op('cevre',2,1,2,3,4));out.bedel=spent(()=>op('cevre',2,1,3));cultureTick(.5);out.emir=f.defenseOrder.targets;out.aktif=f.defenseOrder.active;round();
  out.erken=same(()=>op('devral',2));G.sys[2].built={};cultureTick(.5);out.durdu=f.defenseOrder.active;out.gemisiz=same(()=>op('devral',2));const c=shipCost(E,'ykg');out.gemi=[c.min,c.ala,shipProductionDays(E,'ykg'),shipBuildAccess(E,'ykg').ok,shipBuildAccess(A,'ykg').ok];const y=newFleet(E,0,[{c:'ykg'}],'Yedek');
  out.bedel2=spent(()=>op('devral',2));out.surer=f.defenseOrder.active;round();G.day+=44;cultureTick(.5);out.g44=!!f.defenseOrder?.active;G.day+=1;cultureTick(.5);out.g45=[!!f.defenseOrder,!E.culture.ops];
  put(2,'bolge_ist');op('cevre',2,1);cultureTick(.5);G.sys[2].built={};cultureTick(.5);G.day+=30;cultureTick(.5);out.sure=[!!f.defenseOrder,!E.culture.ops];return out;})()`);
 assert.ok(o.yabanci&&o.dort&&o.erken);assert.deepEqual(o.bedel,{etk:25});assert.deepEqual(o.emir,[1,3]);assert.equal(o.aktif,true);assert.equal(o.durdu,false);assert.match(o.gemisiz,/Yedek Komuta Gemisi/);assert.deepEqual(o.gemi,[240,110,120,true,false]);assert.deepEqual(o.bedel2,{etk:30});assert.equal(o.surer,true);assert.equal(o.g44,true);assert.deepEqual(o.g45,[false,true]);assert.deepEqual(o.sure,[false,true]);
});

/* ---- P4 Bilim ---- */
test('B1 · saha deneyi: gemi istasyonda 30 gün kalmalı; ayrılırsa rapor yok; rapor tek ve tarihli',()=>{
 const h=cult('B1');
 const o=J(h,`(()=>{const out={};const f=newFleet(E,1,[{c:'bil'}],'Kaşif');out.yok=same(()=>op('saha',f.id));put(1,'deney_ist');out.yanlis=same(()=>op('saha',builder.id));out.bedel=spent(()=>op('saha',f.id));out.cift=same(()=>op('saha',f.id));cultureTick(10);f.sys=2;cultureTick(.5);out.kacti=!E.culture.ops;f.sys=1;op('saha',f.id);cultureTick(30);out.rapor=E.culture.ops.map(w=>w.t);G.day+=40;op('saha',f.id);cultureTick(30);out.tek=E.culture.ops.filter(w=>w.t==='rapor').map(w=>w.d===Math.floor(G.day));round();return out;})()`);
 assert.ok(o.yok&&o.yanlis&&o.cift);assert.deepEqual(o.bedel,{ene:30});assert.equal(o.kacti,true);assert.deepEqual(o.rapor,['rapor']);assert.deepEqual(o.tek,[true]);
});
test('BE0 · alan ölçümü gerçek bilim gelirini emer, kamusal araştırma o ay ilerlemez; 1550 bilimde biter, artan bilim dallara döner',()=>{
 const h=cult('BE0');
 const o=J(h,`(()=>{const out={};put(1,'tekil_lab');out.raporsuz=same(()=>op('alan_olc',1));cultureOpAdd(E,{t:'rapor',s:1,d:100});syncResearchPlan(E);const sum=()=>Object.values(E.rp).reduce((a,b)=>a+b,0),k0=sum(),t0=Object.keys(E.techs).length;out.ok=op('alan_olc',1).ok;out.ikinci=same(()=>op('alan_olc',1));
  E.res.ara=1000;researchTick(E);out.ay1=[E.culture.ops.find(w=>w.t==='olcum').x,sum()-k0,E.res.ara];round();E.res.ara=600;researchTick(E);out.bitti=E.culture.ops.map(w=>w.t);out.artan=Math.round((sum()-k0)*1e6)/1e6;out.tek=same(()=>op('alan_olc',1));out.g=cultureReport(E,'B0').length;return out;})()`);
 assert.match(o.raporsuz,/Saha Deneyi/);assert.equal(o.ok,true);assert.match(o.ikinci,/sürüyor/);assert.deepEqual(o.ay1,[1000,0,0]);assert.deepEqual(o.bitti,['rapor','alan']);assert.equal(o.artan,50);assert.match(o.tek,/ölçüldü/);
 roundTrip(h,[d=>{d.emps[0].culture.ops.push({t:'olcum',k:'alan',s:1,x:9999});}]);
});
test('BE1 + BE2 · alan yükü gerçek stratejik malzeme ister; yayıcı düşman kolonisinin aylık kalkan toparlanmasını etkin gün oranında keser',()=>{
 const h=cult('BE2','BE1');h.run(WAR);
 const o=J(h,`(()=>{const out={};out.kapali=cultureLockText('BE1');G.cfg.strategic=true;E.res.aet=2;E.res.nul=0;put(1,'ileri_reaktor');put(1,'tekil_lab');out.nul=same(()=>op('yuk',1,'nul'));out.bedel=spent(()=>op('yuk',1,'aet'));out.dolu=same(()=>op('yuk',1,'aet'));cultureTick(30);out.hazir=E.culture.ops[0].ok;
  out.gemisiz=shipBuildAccess(E,'den').ok;cultureOpAdd(E,{t:'alan',s:1});op('kirici',1);E.res.ara=2000;researchTick(E);out.tek=[cultureOps(E,'tek').length,shipBuildAccess(E,'den').ok,shipProductionDays(E,'den')];
  G.sys[6].owner=1;const T=G.sys[6].planets[0];T.owner=1;T.col=JSON.parse(JSON.stringify(G.sys[0].planets[0].col));Object.assign(T.col,{pop:8,stab:60});T.col.b.kale=3;A.colonies=[{s:6,p:0}];A.res.ene=9000;const f=newFleet(E,6,[{c:'den'}],'Deney');round();
  const gain=()=>{T.col.shield=0;groundTick();return T.col.shield;};G.day=600;out.normal=gain();out.bedel2=spent(()=>op('yayici',f.id));out.yuk=cultureOps(E,'yuk').length;out.ikinci=same(()=>op('yayici',f.id));out.kendi=(()=>{const c=G.sys[0].planets[0].col;c.shield=0;return 1;})();
  G.day=630;out.tam=gain();G.day=660;out.sonra=gain();cultureTick(.5);out.temiz=cultureOps(E,'yayici').length;
  E.res.aet=5;op('yuk',1,'aet');cultureTick(30);G.day=900;op('yayici',f.id);G.day=905;f.sys=5;cultureTick(.5);G.day=930;out.erken=gain();delete A.war[0];delete E.war[1];return out;})()`);
 assert.match(o.kapali,/Özel materyaller/);assert.match(o.nul,/yetersiz/);assert.deepEqual(o.bedel,{ene:50,min:15,aet:1});assert.ok(o.dolu);assert.equal(o.hazir,true);assert.equal(o.gemisiz,false);assert.deepEqual(o.tek,[1,true,120]);
 assert.equal(o.normal,4);assert.deepEqual(o.bedel2,{ene:90});assert.equal(o.yuk,0);assert.ok(o.ikinci);assert.ok(Math.abs(o.tam-4/3)<1e-9,o.tam);assert.equal(o.sonra,4);assert.equal(o.temiz,0);assert.ok(Math.abs(o.erken-4*(25/30))<1e-9,o.erken);
 return {normal:o.normal,yayicili:o.tam};
});
test('BS0 · sentetik montaj: tek ödeme, 90 gün, nüfus sınırı; sentetik birim yiyecek yerine enerji tüketir; hedef nüfus kendiliğinden başlatır',()=>{
 const h=cult('BS0');
 const o=J(h,`(()=>{const out={},c=E.colonies[0],pl=G.sys[c.s].planets[c.p],col=pl.col;E.race='insan';E.physio='humanoid';col.cap=12;col.pop=10;out.yok=same(()=>op('montaj',c.s,c.p));put(c.s,'montaj_tes');const net=()=>{const i=empireIncome(E,true);return i.inc||i;};
  out.bedel=spent(()=>op('montaj',c.s,c.p));out.cift=same(()=>op('montaj',c.s,c.p));cultureTick(89);out.erken=col.pop;cultureTick(1);out.son=[col.pop,col.syn];round();const a=net();col.syn=undefined;delete col.syn;const b=net();col.syn=1;out.fark=[a.yiy-b.yiy,a.ene-b.ene];
  op('nufus',c.s,c.p,12);cultureOpsMonth(E,E.culture);out.oto=cultureOps(E,'montaj').length;cultureTick(90);out.oto2=[col.pop,col.syn];cultureOpsMonth(E,E.culture);out.dolu=cultureOps(E,'montaj').length;out.sinir=same(()=>op('montaj',c.s,c.p));out.kapat=op('nufus',c.s,c.p,0).ok&&!E.culture.ops;return out;})()`);
 assert.match(o.yok,/Montaj Tesisi/);assert.deepEqual(o.bedel,{min:110,ala:35,ene:45});assert.ok(o.cift);assert.equal(o.erken,10);assert.deepEqual(o.son,[11,1]);assert.ok(o.fark[0]>1,JSON.stringify(o.fark));assert.ok(Math.abs(o.fark[1]+1.2)<1e-6);
 assert.equal(o.oto,1);assert.deepEqual(o.oto2,[12,2]);assert.equal(o.dolu,0);assert.match(o.sinir,/yer yok/);assert.equal(o.kapat,true);
 roundTrip(h,[d=>{const e=d.emps[0].colonies[0];d.sys[e.s].p[e.p].col.syn=-1;}]);
});
test('BS2 · nanobot bakımı: ayda en çok 100 gövde, gerçek malzeme; malzeme bitince kısmi; yalnız aynı sistem ve kendi filosu',()=>{
 const h=cult('BS2');
 const o=J(h,`(()=>{const out={};const n=newFleet(E,3,[{c:'nbt'}],'Nano'),a=newFleet(E,3,[{c:'zir',h:.5}],'A'),b=newFleet(E,4,[{c:'zir',h:.5}],'B'),x=newFleet(A,3,[{c:'zir',h:.5}],'X');E.mods.hullMul=0;for(const f of [a,b,x])f.ships[0].h=.5;out.uzak=same(()=>op('bakim',n.id,b.id));out.yabanci=same(()=>op('bakim',n.id,x.id));out.ata=op('bakim',n.id,a.id).ok;
  const r={...E.res};cultureOpsMonth(E,E.culture);out.onar=Math.round((a.ships[0].h-.5)*740);out.bedel=['ene','min','ala'].map(k=>Math.round(r[k]-E.res[k]));round();E.res.ala=4;const h1=a.ships[0].h;cultureOpsMonth(E,E.culture);out.kismi=[Math.round((a.ships[0].h-h1)*740),Math.round(E.res.ala*1e6)/1e6];E.res.ala=500;G.sys[3].cr=1;const h2=a.ships[0].h;cultureOpsMonth(E,E.culture);out.savas=a.ships[0].h===h2;out.x=x.ships[0].h;return out;})()`);
 assert.ok(o.uzak&&o.yabanci);assert.equal(o.ata,true);assert.equal(o.onar,100);assert.deepEqual(o.bedel,[80,30,20]);assert.deepEqual(o.kismi,[20,0]);assert.equal(o.savas,true);assert.equal(o.x,.5);
});

/* ---- P5 İstihbarat ---- */
const SPY=`E.contact[1]=A.contact[0]=true;E.res.etk=9000;G.sys[6].owner=1;var T=G.sys[6].planets[0];T.t=G.sys[0].planets[0].t;T.owner=1;T.col=JSON.parse(JSON.stringify(G.sys[0].planets[0].col));T.col.b={liman:1,tersane:2,maden:2};T.col.pop=20;A.colonies=[{s:6,p:0}];G.sys[6].built={};`;
test('S1 · inceleme boş ajan, büro ve canlı görüş ister; ajan 60 gün bağlanır; tarihli tesis kaydı bırakır',()=>{
 const h=cult('S1');h.run(SPY);
 const o=J(h,`(()=>{const out={};out.buro=same(()=>op('incele',6));put(1,'egitim_buro');out.kendi=same(()=>op('incele',0));E.spy={2:1};const cap=spyCap(E);out.ajan=cap===1?same(()=>op('incele',6)):'boş ajan yok';E.spy={};G.vis.delete(6);const sees=pVis(G.sys[6]);if(!sees)out.gorus=same(()=>op('incele',6));G.vis.add(6);out.bedel=spent(()=>op('incele',6));out.kullan=spiesUsed(E);cultureTick(60);out.kayit=E.culture.ops[0];out.bos=spiesUsed(E);out.rapor=cultureReport(E,'S0').some(r=>/Ticaret Limanı/.test(r[1]));round();return out;})()`);
 assert.match(o.buro,/Eğitim Bürosu/);assert.ok(o.kendi);assert.match(o.ajan,/boş ajan/i);assert.deepEqual(o.bedel,{etk:15});assert.equal(o.kullan,1);assert.equal(o.bos,0);assert.deepEqual([...o.kayit.x].sort(),['liman','tersane']);assert.equal(o.rapor,true);
 return {gorus:o.gorus??'NOT RUN'};
});
test('SM0 + SM1 · ağ ve tesis aksatma: liman 45 gün gerçek liman sayılmaz, tersane durur; yakalanma, ilişki ve mağdur kaydı runOp zinciriyle aynı',()=>{
 const h=cult('SM1');h.run(SPY);
 const o=J(h,`(()=>{const out={};out.ajansiz=same(()=>op('ag_plan',1));E.spy={1:1};E.intel[1]=1;out.duzey=intelOf(E,1);out.bedel=spent(()=>op('ag_plan',1));out.erken=same(()=>op('aksat',6,'liman'));cultureTick(60);out.ag=E.culture.ops.map(w=>w.t);out.uyduruk=same(()=>op('aksat',6,'maden'));
  out.liste=CULTURE_OPS.aksat.opts(E).map(x=>x[1][1]).sort();out.bedel2=spent(()=>op('aksat',6,'liman'));out.cift=same(()=>op('aksat',6,'tersane'));round();out.once=Commerce.port(A,6);const c0=E.civics;E.civics=['shadow'];let n=0;OPS.sabotaj.risk=0;cultureTick(90);
  out.sonra=Commerce.port(A,6);out.iz=A.hitLog.at(-1);out.op=E.opLog.at(-1).k;round();out.kayit=JSON.parse(serialize()).sys[6].co;G.day+=44;out.g44=Commerce.port(A,6);G.day+=1;out.g45=Commerce.port(A,6);cultureOffSweep();out.temiz=G.sys[6].cOff===undefined;
  OPS.sabotaj.risk=1;E.civics=[];const r=A.rel[0];A.queue=0;G.sys[6].queue=[{cls:'kor',e:1,left:9,tot:9,paid:{}}];out.kuyruk=activeShipQueue(G.sys[6]).length;op('aksat',6,'tersane');cultureTick(90);out.kuyruk2=activeShipQueue(G.sys[6]).length;out.ifsa=[A.hitLog.at(-1).known,A.rel[0]-r,!E.culture.ops];OPS.sabotaj.risk=.4;return out;})()`);
 assert.ok(o.ajansiz);assert.equal(o.duzey>=1,true);assert.deepEqual(o.bedel,{etk:35});assert.ok(o.erken&&o.uyduruk&&o.cift);assert.deepEqual(o.ag,['ag']);assert.deepEqual(o.liste,['liman','tersane']);assert.deepEqual(o.bedel2,{ene:40,etk:55});
 assert.equal(o.once,true);assert.equal(o.sonra,false);assert.equal(o.iz.known,false);assert.equal(o.op,'sabotaj');assert.ok(o.kayit.liman>0);assert.equal(o.g44,false);assert.equal(o.g45,true);assert.equal(o.temiz,true);assert.equal(o.kuyruk,1);assert.equal(o.kuyruk2,0);assert.equal(o.ifsa[0],true);assert.ok(o.ifsa[1]<=-30);assert.equal(o.ifsa[2],true);
 roundTrip(h,[d=>{d.sys[6].co={maden:5};},d=>{d.sys[6].co.liman='x';}]);
});
test('SM3 · soruşturma en eski çözülmemiş izi açar ve sahte kanıtı işaretler; yerleştireni söylemez',()=>{
 const h=cult('SM3');h.run(SPY);
 const o=J(h,`(()=>{const out={};out.yok=same(()=>op('sorus'));E.hitLog=[{t:0,k:'sabotaj',by:1,caught:false,known:false},{t:0,k:'calTech',by:2,known:true,framed:3}];const r=E.rel[1];out.bedel=spent(()=>op('sorus'));out.cift=same(()=>op('sorus'));cultureTick(30);out.log=E.hitLog;out.rel=E.rel[1]-r;out.rapor=cultureReport(E,'SM3');out.ad=G.emps[3].name;return out;})()`);
 assert.ok(o.yok&&o.cift);assert.deepEqual(o.bedel,{etk:30});assert.equal(o.log[0].known,true);assert.equal(o.log[1].celiski,true);assert.equal(o.rel<0,true);assert.ok(o.rapor.some(r=>/çelişkili/.test(r[1])));assert.ok(!JSON.stringify(o.rapor).includes(o.ad));
});
H.end();
