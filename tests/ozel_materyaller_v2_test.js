'use strict';
const assert=require('node:assert/strict'),path=require('node:path');
const {runtime}=require('./helpers/runtime'),{fresh}=require('./helpers/dispatch-fixture');
const controlRoot=process.env.STARS_MAT_CONTROL&&path.resolve(process.env.STARS_MAT_CONTROL);
const {strategicCorridor}=require('./helpers/stratejik-kaynak-pilot.cjs');
const {test,end}=require('./helpers/95e-fixture').harness();
const J=(h,x)=>JSON.parse(h.run('JSON.stringify('+x+')'));
const keys=['qcr','neu','nan','exp','bio'];

test('V1 · 100/500 sistem: klasik galaksi, RNG, pilot yatakları, stratejik kapalı ve yeni alanların erişim mesafesi',()=>{
 const A=controlRoot?runtime({root:controlRoot}):null,B=runtime(),rows=[];
 if(!A)console.log('NOT RUN K0 kaynak karşılaştırması · STARS_MAT_CONTROL gerekli');
 const init=(h,size,seed,on)=>h.run(`setupGame({...CFG,size:'${size}',seed:${seed},strategic:${on},aiCount:${size==='ulu'?9:16},pirates:false});`);
 const base=h=>J(h,`({rng:RND_STATE,homes:G.emps.map(e=>e.home),map:G.sys.map(s=>[s.id,s.x,s.y,s.owner,s.lanes,s.planets.map(p=>[p.t,p.lux,['nul','aet'].includes(p.strategic)?p.strategic:null])])})`);
 for(const size of ['ulu','s500'])for(const seed of [11,99,404]){
  for(const on of [false,true]){
   init(B,size,seed,on);if(A){init(A,size,seed,on);assert.deepEqual(base(B),base(A));}
   if(!on){assert.equal(B.run('G.sys.some(s=>s.planets.some(p=>p.strategic))'),false);if(A)assert.equal(B.run('serialize()'),A.run('serialize()'));continue;}
   const data=J(B,`(()=>{const map=Object.fromEntries(V2_STRATEGIC_IDS.map(k=>[k,[]]));
      const dist=G.emps.filter(e=>!e.dead&&!e.wild&&!e.crisisSide).map(e=>{const d={[e.home]:0},q=[e.home];for(const id of q)for(const n of G.sys[id].lanes)if(d[n]===undefined){d[n]=d[id]+1;q.push(n);}return d;});
      for(const s of G.sys)for(const p of s.planets)if(map[p.strategic])map[p.strategic].push([s.id,p.t,s.owner,Math.min(...dist.map(d=>d[s.id]))]);
      return map;})()`);
   const occupied=new Set();
   for(const key of keys){
    assert.ok(data[key].length>=2,JSON.stringify({key,size,seed,data}));
    for(const [id,_,owner,distance] of data[key]){assert.equal(owner,-1);assert.ok(Number.isInteger(distance)&&distance>0);assert.ok(!occupied.has(id));occupied.add(id);}
   }
   const first=B.run('serialize()');init(B,size,seed,on);assert.equal(B.run('serialize()'),first);
   B.sb.S=first;assert(B.run('deserialize(S)'));assert.equal(B.run('serialize()'),first);
   rows.push({size,seed,resources:Object.fromEntries(keys.map(k=>[k,{count:data[k].length,nearest:Math.min(...data[k].map(r=>r[3])),farthest:Math.max(...data[k].map(r=>r[3])),types:[...new Set(data[k].map(r=>r[1]))]}]))});
  }
 }
 console.log('V1 '+JSON.stringify(rows));
});

if(controlRoot)test('V2 · K0 stratejik Save8 adayda tam eşit ve yeni yatak enjekte edilmiyor',()=>{
 const A=runtime({root:controlRoot}),B=runtime();
 A.run("setupGame({...CFG,size:'ulu',seed:404,strategic:true,aiCount:9});");
 B.sb.S=A.run('serialize()');
 assert(B.run('deserialize(S)'));
 assert.equal(B.run('serialize()'),B.sb.S);
 assert(B.run('!strategicWorldV2()'));
});

test('V3 · üç yörünge tesisi: tarama, ödeme, enerji, abluka, devir ve yıkım',()=>{
 const h=fresh();
 h.run(`G.cfg.strategic=true;E.techs.m_robot=E.techs.m_dokum=E.techs.f_reaktor=true;
   var notes=[];
   for(const [key,id] of [['qcr',6],['neu',7],['exp',8]]){
    const s=G.sys[id],m=STRATEGIC[key],p=s.planets[0];s.owner=-1;s.surv=[];s.cr=0;p.strategic=key;p.owner=-1;
    /* ÖZEL-MATERYAL-EKONOMİSİ.0: kristal yatağı doğal birincil türünde (buzul); kolonileştirilebilir okyanus dünyasında artık koloni yolu */
    if(key==='qcr')p.t='buz';
    /* UZAY-ALTYAPI.0 A4: Nötroniyum / Egzotik Plazmanın da koloni tesisi var; yörünge yolu yalnız kolonileştirilemez sınıfta (doğal birincil tür) */
    if(key==='neu')p.t='ast';if(key==='exp')p.t='gaz';
    const f=newFleet(E,id,[{c:'ins'}]),off=!startStruct(E,s,m.orbit,f);
    s.surv=[E.id];const cost=structCost(E,m.orbit),stock=E.res.min;
    const ordered=startStruct(E,s,m.orbit,f),paid=stock-E.res.min;
    structTick(1000);
    notes.push({key,off,ordered,paid,cost:cost.min,owner:s.built[m.orbit],col:!!p.col});
   }
   var ene=E.res.ene;G._structAt=-1;strategicExtraction(E);var first={qcr:E.res.qcr,neu:E.res.neu,exp:E.res.exp,energy:ene-E.res.ene};
   G.sys[6].cr=10;territoryOwnerSet(G.sys[7],O.id);delete G.sys[8].built.plazma_toplayici;G._structAt=-1;
   strategicExtraction(E);var stopped={qcr:E.res.qcr,neu:E.res.neu,exp:E.res.exp};
   O.techs.m_dokum=true;G.day+=30;strategicExtraction(O);`);
 for(const note of J(h,'notes'))assert.deepEqual(note,{key:note.key,off:true,ordered:true,paid:note.cost,cost:note.cost,owner:0,col:false});
 assert.deepEqual(J(h,'first'),{qcr:.75,neu:.5,exp:1.25,energy:20});
 assert.deepEqual(J(h,'stopped'),{qcr:.75,neu:.5,exp:1.25});
 assert.equal(h.run('O.res.neu'),.5);
 console.log('V3 '+JSON.stringify(J(h,'notes')));
});

test('V4 · gezegen üretimi, malzeme kullanan beş alternatif ve normal üretim kapısı',()=>{
 const h=fresh();
 h.run(`G.cfg.strategic=true;Object.assign(E.techs,{f_sensor:true,m_dokum:true,m_robot:true,t_tarim:true,t_yonetim:true,m_zirh2:true});
   var tpl=JSON.parse(JSON.stringify(template)),res0={};
   for(const [key,id,type] of [['nan',1,'kur'],['bio',2,'oky']]){
    const s=G.sys[id],p=s.planets[0],m=STRATEGIC[key];p.t=type;p.owner=E.id;p.strategic=key;p.col=JSON.parse(JSON.stringify(tpl));p.col.b={};p.col.pop=25;p.col.q=[];E.colonies.push({s:id,p:0});
    if(!queueBuilding(E,s,p,m.mine))throw Error(m.mine);
   }
   colonyBuildTick(500);var food=E.res.yiy;strategicExtraction(E);var products=[E.res.nan,E.res.bio,food-E.res.yiy];
   for(const key of V2_STRATEGIC_IDS)E.res[key]=strategicBatch(key);
   var home=G.sys[0].planets[0];home.owner=E.id;home.col.pop=50;home.col.b={tersane:1};home.col.q=[];
   var uses=[];
   for(const key of V2_STRATEGIC_IDS){
    const m=STRATEGIC[key];
    const ok=key==='neu'?startStruct(E,G.sys[0],m.project,newFleet(E,0,[{c:'ins'}])):queueBuilding(E,G.sys[0],home,m.project);
    uses.push([key,ok,E.res[key]]);
   }
   for(let i=0;i<5;i++)colonyBuildTick(500);structTick(500);var structures={...home.col.b,armor:structDefense(G.sys[0])};
   G.cfg.strategic=false;var normal=shipBuildAccess(E,'kor').ok&&buildingOrderCost(E,home,'santral')!==null;`);
 assert.deepEqual(J(h,'products'),[1,1.5,2]);
 for(const [key,ok,remaining] of J(h,'uses'))assert.deepEqual([key,ok,remaining],[key,true,0]);
 assert.deepEqual(J(h,'structures'),{tersane:1,kuantum_lab:1,nano_dokum:1,plazma_hucresi:1,biyomadde_bahcesi:1,armor:3600});   /* Nötronyum platformu: 300 → 3600 ürün kararı (6c0da723) */
 assert(h.run('normal'));
});

test('V5 · kısa hat Lojistik olmadan, uzun hat ancak Lojistik ve transit ile; tek sevk, hediye ve stok',()=>{
 const h=fresh();
 h.run(strategicCorridor);
 h.run(`seller.res.qcr=8;seller.res.nul=8;buyer.res.qcr=0;
   var quote=(r,v,source=0)=>dealQuote({from:1,to:0,give:[{t:'cargo',r,v,source,target:18}],want:[]});
   var target=G.sys[18],source=G.sys[0];source.lanes.push(18);target.lanes.push(0);
   delete seller.techs.t_lojistik;delete buyer.techs.t_lojistik;
   var short=quote('qcr',3).ok,over=quote('qcr',13).ok;
   source.lanes=source.lanes.filter(x=>x!==18);target.lanes=target.lanes.filter(x=>x!==0);
   var longNo=quote('qcr',3).reasons;
   seller.techs.t_lojistik=buyer.techs.t_lojistik=true;
   var longYes=quote('qcr',3).ok;
   seller.embargo[0]=true;var embargo=quote('qcr',3).ok;delete seller.embargo[0];
   buyer.contact[1]=false;var unknown=quote('qcr',3).ok;buyer.contact[1]=true;
   var sent=Commerce.sendGift(seller,buyer,'qcr',3,{source:0,target:18}),
       pending=buyer.res.qcr===0&&seller.res.qcr===8;
   var repeat=Commerce.sendGift(seller,buyer,'qcr',3,{source:0,target:18}).ok;
   sailHalf(400);
   var ship=G.commerce.convoys.find(c=>c.r==='qcr'),delivered=ship.delivered,
       replay=Commerce.finish(ship,'delivered','tekrar');`);
 assert(h.run('short&&longYes&&!over&&!embargo&&!unknown&&sent.ok&&pending&&!repeat&&!replay'));
 assert.match(J(h,'longNo').join(' '),/Lojistik/);
 assert.deepEqual(J(h,'[delivered,seller.res.qcr,buyer.res.qcr,G.commerce.stats[1].deliveries]'),[3,5,3,1]);
});

test('V6 · AI tesisi seçer, sıfır stoktan çıkarır; ortak teslim alır ve ilgili üretimde harcar',()=>{
 const h=fresh();
 h.run(strategicCorridor.replace('buyer=G.emps[0]','buyer=G.emps[3]').replace("mine.strategic='nul'","mine.strategic='nan'"));
 h.run(`var s=G.sys[0];delete mine.col.b.nullit_ocagi;mine.strategic='nan';
   for(const e of [seller,buyer]){Object.assign(e.techs,{m_robot:true,m_dokum:true,t_lojistik:true});e.res.etk=400;e.res.ene=500;e.res.min=900;e.res.ala=220;e.inc={ene:25,min:10,ala:2,yiy:5,ara:30};e.crisis=null;e.shortage=false;e.aiStrategy=null;}
   mine.col.b={liman:1,tersane:1};mine.col.pop=32;mine.col.q=[];
   aiStrategicBuild(seller);var started=mine.col.q[0]?.key;colonyBuildTick(500);
   for(let i=0;i<6;i++)strategicExtraction(seller);
   var produced=seller.res.nan;Commerce.aiStrategicAnnounce(seller);
   var sold=Commerce.aiStrategicTrade(buyer,{routes:96}),second=Commerce.aiStrategicTrade(buyer,{routes:96});
   sailHalf(400);var delivered=buyer.res.nan||0;
   aiStrategicBuild(buyer);var used=G.sys[18].planets[0].col.q[0]?.key,left=buyer.res.nan||0;`);
 const actual=J(h,'({started,produced,sold,second,delivered,used,left})');
 console.log('V6 '+JSON.stringify(actual));
 assert.deepEqual(actual,{started:'nano_isleme',produced:6,sold:true,second:false,delivered:3,used:'nano_dokum',left:0});
});
test('V7 · Save8 yoldaki özel hediye, defter ve RNG; iki bağımsız devam aynı tek teslim',()=>{
 const h=fresh();
 h.run(strategicCorridor.replace("mine.strategic='nul'","mine.strategic='nan'"));
 h.run(`seller.res.nan=5;buyer.res.nan=0;EconomyLedger.start();
    if(!Commerce.sendGift(seller,buyer,'nan',3,{source:0,target:18}).ok)throw Error('hediye');
    sailHalf(16);`);
 const saved=h.run('serialize()'),rng=h.run('RND_STATE');
 const get=x=>J(x,`({rng:RND_STATE,from:G.emps[1].res.nan,to:G.p.res.nan,conv:G.commerce.convoys,stats:G.commerce.stats,ledger:EconomyLedger.view(G.p).stock.nan})`);
 const before=get(h);assert.equal(before.from,2);assert.equal(before.to,0);assert(before.conv.some(v=>v.r==='nan'&&v.loaded===3&&v.status==='moving'));
 h.run('sailHalf(400)');const expected=get(h);
 for(let i=0;i<2;i++){
  const B=runtime();B.sb.S=saved;assert(B.run('deserialize(S)'),JSON.stringify(J(B,'saveLoadReject()')));
  assert.equal(B.run('RND_STATE'),rng);assert.deepEqual(get(B),before);
  B.run('for(let i=0;i<400;i++){G.day+=.5;Commerce.tick(.5);}');
  assert.deepEqual(get(B),expected);
 }
 assert.equal(expected.to,3);assert.equal(expected.ledger,3);assert.equal(expected.stats[1].deliveries,1);
});

if(controlRoot)test('V8 · eski MP4 paketi yeni adayda açılır; aday paketi eski canlı build tarafından reddedilir',()=>{
 const fs=require('node:fs');
 const make=root=>{
  const h=runtime(root?{root}:{});
  h.run(fs.readFileSync(path.join(root||path.resolve(__dirname,'..'),'research/mp0/mp-core.js'),'utf8'));
  return h;
 };
 const A=make(controlRoot),B=make();
 const generate="setupGame({...CFG,size:'ulu',seed:11,strategic:true,aiCount:9,aiRivals:{min:0,max:0}});";
 A.run(generate);B.run(generate);
 const pack=h=>J(h,"StarsMP.packageFromSave8(serialize(),{random:n=>'a'.repeat(n*2),now:()=>1})");
 const old=pack(A),current=pack(B);
 assert(old.ok,JSON.stringify(old.why));assert(current.ok,JSON.stringify(current.why));
 assert.equal(current.pkg.mpVersion,old.pkg.mpVersion);
 B.sb.P=JSON.stringify(old.pkg);assert(B.run('StarsMP.validatePackage(P).ok'));
 assert(B.run('StarsMP.loadWorld(JSON.parse(P)).ok'));assert(!B.run('strategicWorldV2()'));
 A.sb.P=JSON.stringify(current.pkg);assert.equal(A.run('StarsMP.validatePackage(P).why'),'build');
});
test('V9 · Nulllit ve Aether hediye, liman ve tek teslim; kapalı ayar yazmaz',()=>{
 for(const key of ['nul','aet']){
  const h=fresh();h.run(strategicCorridor);
  h.sb.K=key;
  h.run(`seller.res[K]=6;buyer.res[K]=0;G.cfg.strategic=false;
    var blocked=Commerce.sendGift(seller,buyer,K,3,{source:0,target:18});
    G.cfg.strategic=true;var before=seller.res[K],accepted=Commerce.sendGift(seller,buyer,K,3,{source:0,target:18}),signed=[seller.res[K],buyer.res[K]];
    sailHalf(400);`);
  assert.equal(h.run('blocked.ok'),false);
  assert(h.run('accepted.ok'));
  assert.deepEqual(J(h,'signed'),[6,0]);
  assert.deepEqual(J(h,'[before-seller.res[K],buyer.res[K],G.commerce.stats[1].deliveries]'),[3,3,1]);
 }
});
test('V10 · onaylı harita etiketi geçer, taramayı atlayan etiket kaynak korumasında düşer',()=>{
 const {readFileSync}=require('node:fs'),{isMapInfrastructurePreserved}=require('./helpers/map-preservation');
 const map=readFileSync(path.join(__dirname,'../map.js'),'utf8');
 assert(isMapInfrastructurePreserved(map));
 const mutation=map.includes('function strategicMapDeposits(')?
   map.replace('strategicDepositKnown(e,s,p)','true'):
   map.replace('if(strategicDepositKnown(G.p,s,pl))','if(pl.strategic)');
 assert.notEqual(mutation,map,'negatif kontrol kaynağı değiştirmeli');
 assert(!isMapInfrastructurePreserved(mutation));
});
if(controlRoot)test('V11 · 500 sistem eski etkin pilot kaydında tam ay Save8 ve RNG eşitliği',()=>{
 const fs=require('node:fs'),zlib=require('node:zlib');
 const saved=zlib.gunzipSync(fs.readFileSync(path.join(__dirname,'../reports/codex/evidence/stratejik-kaynak-pilot0/perf/etkin-s500-23-m120.save.gz'))).toString();
 const A=runtime({root:controlRoot}),B=runtime();
 for(const h of [A,B]){
  h.sb.S=saved;
  assert(h.run('deserialize(S)'));
  h.run('G.autoSave=false;const prior=Math.floor(G.day/30);while(Math.floor(G.day/30)===prior){G.day+=.5;dailyTick(.5);structTick(.5);colonyBuildTick(.5);autoExploreTick();}monthTick();');
 }
 assert.equal(B.run('RND_STATE'),A.run('RND_STATE'));
 assert.equal(B.run('serialize()'),A.run('serialize()'));
});
test('V12 · gerçek ayar doğrulaması ve lobi misafire yalnız kapalı bilgisini açıklar',()=>{
 const h=runtime(),fs=require('node:fs');
 h.run(fs.readFileSync(path.join(__dirname,'../research/mp0/mp-core.js'),'utf8'));
 h.run(`var messages=[],M=StarsMP.createHost({roomId:'matv2',random:k=>'1'.repeat(k*2),send(conn,text){messages.push(JSON.parse(text));},lobby:{generate(s){setupGame({...CFG,...s});return {ok:true};}}});
    var initial=M.lobby.galaxyRev,params={size:'ulu',aiCount:9,seed:11};
    var bad=M.configure({...params,strategic:'false'}),unchanged=M.lobby.galaxyRev===initial;
    var ok=M.configure({...params,strategic:false});
    M.onMessage('guest',JSON.stringify({v:1,type:'hello',name:'Misafir'}));
    var view=messages.findLast(m=>m.type==='lobby');`);
 assert.equal(h.run('bad.ok'),false);
 assert(h.run('ok.ok&&unchanged&&view.settings.strategic===false&&!Object.hasOwn(view.settings,"seed")'));
 assert(h.run('G.cfg.strategic===false&&G.sys.every(s=>s.planets.every(p=>!p.strategic))'));
 assert(h.run('setupConfigError({...CFG,strategic:0}).includes("geçersiz")'));
});
end();
