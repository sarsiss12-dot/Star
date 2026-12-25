'use strict';
/* SAHA-MATERYAL-KABUL2 · madde 1: yedi özel materyalin kataloğu, tek muhasebe (çıkarım, harcama, ayırma, hediye, aylık ikili, karma anlaşma,
   konvoy kaybı), karşılıklı dışlama, panel ve host ↔ misafir eşitliği. STARS_ROOT=<e635cfd6> negatif kontrol: M3 (karma anlaşma) FAIL. */
const assert=require('node:assert/strict'),path=require('node:path');
const {fresh}=require('./helpers/dispatch-fixture');
const {strategicCorridor}=require('./helpers/stratejik-kaynak-pilot.cjs');
const {test,end}=require('./helpers/95e-fixture').harness();
const root=process.env.STARS_ROOT?path.resolve(process.env.STARS_ROOT):path.resolve(__dirname,'..');
const J=(h,x)=>JSON.parse(h.run('JSON.stringify('+x+')'));
const K=['nul','aet','qcr','neu','nan','exp','bio'];
const corridor=()=>{const h=fresh(0,root);h.run(strategicCorridor+`
  STRATEGIC_V2_WORLDS.set(G.sys,true);buyer.contact[relayOwner.id]=relayOwner.contact[buyer.id]=true;relayOwner.portTransit[buyer.id]=10000;   /* dönüş yükü de aynı koridordan */
  for(const e of [seller,buyer])for(const k of STRATEGIC_IDS)e.res[k]=0;EconomyLedger.start();G.economyHistory.started=G.day-60;
  seller.res.etk=buyer.res.etk=900;seller.res.ene=buyer.res.ene=9000;EconomyLedger.start();G.economyHistory.started=G.day-60;
  function put(e,k,n){strategicExtractionTest(e,k,n);}
  function strategicExtractionTest(e,k,n){e.res[k]=(e.res[k]||0)+n;EconomyLedger.sync('Stratejik hammadde çıkarma','production');}
  function sum(e,k){return EconomyLedger.resourceSummary(e,k);}`);return h;};

test('M1 · katalog: yedi tür, her birinde koloni ve yörünge çıkarımı, araştırma, kullanım; hepsi kargo ve borsada seçilebilir, anlık takasta kapalı',()=>{
 const h=corridor(),r=J(h,`(()=>({ids:STRATEGIC_IDS,rows:STRATEGIC_IDS.map(k=>{const m=STRATEGIC[k];return {k,mine:!!BUILDINGS[m.mine],orbit:!!STRUCTS[m.orbit]&&STRUCTS[m.orbit].deposit===k,extract:!!TECHS[m.extract],apply:!!TECHS[m.apply],
   use:m.project?(BUILDINGS[m.project]||STRUCTS[m.project])?.n:Object.values(SHIPS).filter(s=>s.cost?.[k]).map(s=>s.n).concat(Object.entries(BUILDINGS).filter(([,b])=>b.c?.[k]).map(([,b])=>b.n))[0]||null,
   cargo:Commerce.cargoResource(k),list:['once','monthly'].map(mode=>(G.council={...(G.council||{}),laws:{borsaKur:true}},Commerce.boardSpecIssue(seller,Commerce.boardNorm({side:'sell',r:k,v:3,mode,every:30,months:3,days:60})))),fast:marketTrade(seller,k,'ene',3).ok};})}))()`);
 assert.deepEqual([...r.ids].sort(),[...K].sort());
 for(const x of r.rows){assert.ok(x.mine&&x.orbit&&x.extract&&x.apply&&x.cargo&&x.use,JSON.stringify(x));assert.equal(x.fast,false,x.k);for(const w of x.list)assert.match(String(w),/^Depoda yeterli .* yok/,x.k);   /* tür / miktar kabul; tek engel boş depo */}
 console.log('M1 '+JSON.stringify(r.rows.map(x=>[x.k,x.use,x.list])));
});

test('M2 · hediye ve aylık ikili sözleşme, yedi türün her biri: ayırma → yükleme → tek teslim; defter = stok hareketi',()=>{
 for(const k of K){
  const h=corridor(),r=J(h,`(()=>{const k='${k}',w=k==='bio'?'nul':'bio',o={};put(seller,k,12);put(buyer,w,6);   /* olağan mal beş sıçramayla sınırlı; 18 sıçramada karşılık da özel materyal */
   o.p=sum(seller,k);
   const g=Commerce.sendGift(seller,buyer,k,3,{source:0,target:18});o.gift=g;o.held=sum(seller,k).reserved;
   const n={from:seller.id,to:buyer.id,give:[{t:'freight',r:k,v:2,source:0,target:18,every:30,months:3}],want:[{t:'freight',r:w,v:2,source:18,target:0,every:30,months:3}]};
   o.q=dealQuote(n).ok;o.deal=executeDeal(n);o.plan=[sum(seller,k).plannedOut,sum(buyer,k).plannedIn];
   sailHalf(12);o.load=sum(seller,k);const s0=buyer.res[k];
   let d=0;while(d++<700&&!(G.commerce.convoys.filter(v=>v.r===k&&v.status==='delivered').length>=2))sailHalf(1);
   const got=sum(buyer,k);o.buyer={stock:buyer.res[k],delivered:G.commerce.convoys.filter(v=>v.to===buyer.id&&v.r===k).reduce((n,v)=>n+v.delivered,0),panel:got.delivered,consumption:got.consumption,s0};
   const live=G.commerce.convoys.filter(v=>v.r===k&&!Commerce.terminal(v)).reduce((n,v)=>n+v.amount,0),lost=G.commerce.convoys.filter(v=>v.r===k).reduce((n,v)=>n+v.lost,0);
   o.total=seller.res[k]+buyer.res[k]+live+lost;o.neg=Math.min(seller.res[k],buyer.res[k]);return o;})()`);
  assert.equal(r.p.production,12,k);assert.equal(r.p.stock,12);assert.equal(r.gift.ok,true,k+JSON.stringify(r.gift));assert.equal(r.held,3,k);
  assert.ok(r.q&&r.deal,k);assert.deepEqual(r.plan,[2,2]);
  assert.equal(r.load.loaded,5,k+' yüklenen');assert.equal(r.load.consumption,0,k+' gider');assert.equal(r.load.stock,7);
  assert.equal(r.buyer.stock,r.buyer.delivered,k);assert.ok(r.buyer.stock>=5);assert.equal(r.buyer.consumption,0);assert.equal(r.total,12,k+' korunum');assert.ok(r.neg>=0);
 }
});

test('M3 · karma anlaşma (Etki + kargo): ilk konvoy imzada yüklenir ve panelde "yüklenen" görünür, "gider" değil',()=>{
 for(const k of K){
  const h=corridor(),r=J(h,`(()=>{const k='${k}';put(seller,k,6);const n={from:seller.id,to:buyer.id,give:[{t:'cargo',r:k,v:3,source:0,target:18}],want:[{t:'res',r:'etk',v:40}]};
   const q=dealQuote(n),ok=executeDeal(n),x=sum(seller,k),ev=G.economyHistory.empires[seller.id].events.filter(e=>e.changes[k]<0).map(e=>e.kind);return {q:q.ok,why:q.reasons,ok,x,ev,conv:G.commerce.convoys.filter(v=>v.r===k).length};})()`);
  assert.ok(r.q&&r.ok,k+JSON.stringify(r.why));assert.equal(r.conv,1);assert.deepEqual(r.ev,['diplomacy']);
  assert.deepEqual([r.x.stock,r.x.loaded,r.x.consumption,r.x.production],[3,3,0,6],k+JSON.stringify(r.x));
 }
});

test('M4 · konvoy kaybı ve yağma: gönderenden bir kez düşer, alıcıya geçmez, kayıp defterde; harcama ayrı "gider"',()=>{
 for(const k of K){
  const h=corridor(),r=J(h,`(()=>{const k='${k}';put(seller,k,12);Commerce.sendGift(seller,buyer,k,5,{source:0,target:18});sailHalf(16);
   const v=G.commerce.convoys.find(v=>v.r===k),raider=G.emps[3];raider.res[k]=0;EconomyLedger.sync();seller.war[raider.id]=raider.war[seller.id]=1;
   const f=newFleet(raider,v.at,[{c:'zir'},{c:'zir'}]);f.x=v.x;f.y=v.y;const hit=Commerce.attack(v,f),again=Commerce.attack(v,f);
   const cost=STRATEGIC[k].project&&BUILDINGS[STRATEGIC[k].project]?.c?.[k]||0;
   return {hit,again,st:v.status,lost:v.lost,plundered:v.plundered,s:sum(seller,k),b:buyer.res[k],raider:raider.res[k],loss:G.economyHistory.empires[seller.id].events.filter(e=>e.kind==='cargoLoss').map(e=>e.cargo)};})()`);
  assert.equal(r.hit,true,k);assert.equal(r.again,false);assert.equal(r.st,'raided');assert.equal(r.lost,5);assert.equal(r.plundered,2);
  assert.deepEqual([r.s.stock,r.s.loaded,r.s.consumption,r.b,r.raider],[7,5,0,0,2],k+JSON.stringify(r));assert.equal(r.loss.length,1);assert.equal(r.loss[0].lost,5);
 }
});

test('M5 · panel satırı: borsa stok kutusu ve ekonomi tablosu yedi materyali gösterir, gerçek yük / teslim / ayrılmış',()=>{
 const h=corridor(),r=J(h,`(()=>{const out={};for(const k of STRATEGIC_IDS){put(buyer,k,7);}Commerce.sendGift(buyer,seller,'qcr',2,{source:18,target:0});
  out.box=UI.boardStockHtml(STRATEGIC_IDS);out.eco=EconomyUI.render();return out;})()`);
 for(const k of K){assert.ok(r.box.includes('data-board-stock="'+k+'"'),k);assert.ok(r.eco.includes('data-stock="'+k+'"'),k);}
 assert.match(r.box,/üretim 7, gider 0/);assert.match(r.box,/ayrılmış 2/);
});

if(process.env.STARS_ROOT)console.log('NOT RUN M6 · MP yardımcısı STARS_ROOT desteklemiyor');
else test('M6 · host ↔ misafir: 30 günde 60 olaylı devletin materyal özeti misafirde aynı; öteki misafir göremez; yabancı koltuk komutu reddedilir',()=>{
 const {world,cmd}=require('./helpers/beta-fed-found0-mp-world.cjs'),{runtime}=require('./helpers/runtime');
 const h=world();
 h.run(`G.cfg.strategic=true;STRATEGIC_V2_WORLDS.set(G.sys,true);EconomyLedger.start();G.economyHistory.started=G.day-90;var e=G.emps[1];
  for(const x of G.emps)for(const k of STRATEGIC_IDS)x.res[k]=x.res[k]||0;EconomyLedger.sync();
  for(let i=0;i<60;i++){e.res.bio+=1;EconomyLedger.sync('Stratejik hammadde çıkarma','production');}e.res.bio-=9;EconomyLedger.sync('Bina inşaatı peşin ödemesi','building');`);
 const host=J(h,`EconomyLedger.resourceSummary(e,'bio')`);
 const mirrorOf=id=>h.run(`JSON.stringify(StarsMirror.build(${id}))`);
 const show=id=>{const text=mirrorOf(id),g=runtime();g.sb.__m=text;assert.equal(g.run('deserialize(__m)'),true,'ayna '+id);return {s:J(g,`EconomyLedger.resourceSummary(G.p,'bio')`),others:J(g,`G.emps.filter(x=>x.id&&STRATEGIC_IDS.some(k=>x.res&&x.res[k]>0)).length`),rows:J(g,`Object.keys(G.economyHistory?.empires||{})`)};};
 const own=show(1),other=show(2);
 console.log('M6 '+JSON.stringify({host,own,other}));
 for(const k of ['stock','production','consumption','loaded','delivered','reserved'])assert.equal(own.s[k],host[k],k);
 assert.equal(own.others,0);assert.equal(other.others,0);assert.deepEqual(own.rows,['0']);assert.deepEqual(other.rows,['0']);assert.equal(other.s.stock,0);
 const c=h.run('e.colonies[0].s'),before=h.run('serialize()');
 const r=cmd(h,'C',{kind:'remoteBuild',fleet:h.run('G.fleets.find(f=>f.e===1).id'),system:c,key:'biyomadde_istasyonu'})||{};assert.notEqual(r.status,'ok',JSON.stringify(r));
 assert.equal(h.run('serialize()'),before);
});
end();
