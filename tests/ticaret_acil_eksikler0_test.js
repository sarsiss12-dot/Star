'use strict';
/* TİCARET-ACİL-EKSİKLER.0 — pakt transiti, Ticaret İstasyonu uç limanı, stok / net görünürlüğü, özel materyal, kapasite / hediye, MP host.
   A1  karşılıklı ticaret paktı iki yönde Commerce.portRight açar; tek taraflı pakt / paktsız / üçüncü devlet açmaz
   A2  paktlı aktarma: üçüncü ülkeye giden rota pakt ortağının limanından izin (36 ◈) istemeden geçer; ayrı izin kaydı yazılmaz, Etki düşmez
   A3  savaş / ambargo / pakt feshi hakkı kapatır; yoldaki konvoy pakt kaynaklı hat bitince aynı limandan geçemez
   A4  bağımsız (süresiz / 5 yıllık) izin pakt feshinde silinmez; revokePortTransit yalnız bağımsız kaydı kaldırır, pakt hakkı kalır
   A5  AI yenileme: pakt sürerken pakt ortağından 36 ◈ yenileme istenmez
   B1  istasyon (built.tic_ist) gerçek uç liman: Commerce.port / terminals / PortPick.cands; kolonili limanla aynı sistemde tek kez
   B2  tek seferlik kargo istasyondan: sözleşme bacağı + konvoy aynı kimlik; yükleme devlet stoğundan bir kez, teslim alıcıya bir kez
   B3  düzenli iki yönlü sözleşme istasyon ucuyla: iki konvoy, istasyona gelen yük devlet stoğuna
   B4  istasyon kapasitesi (stationVolume) yalnız kolonili limanı olmayan uçta; aşan miktar gerekçeli (miktar > kapasite) red
   B5  geçersiz istasyon: yabancı sistemde / yıkılmış / başkasının → liman değil, açık seçimde gerekçeli red, sessiz başka limana geçiş yok
   B6  yalnız istasyonu olan devletin otomatik tek seferlik kargosu istasyondan çıkar
   B7  gerçek inşaat gemisi (startStruct → structTick) istasyonu kurar; kurulan istasyon uç liman, kargo teslim
   C1  econView: kendi tam; paktsız '?' (level null); pakt → standart stok + net, stratejikte yalnız var / yok; istihbarat ≥3 → miktar; pakt bitince null
   D1  özel materyal: düzenli freight reddedilir; tek seferlik 1–12 tam birim; stratejik kapalıyken reddedilir
   E1  kapasite gerekçesi: yön, miktar ve gerçek kapasite sayısı; aylık dolu hat zaten taşınan hacmi söyler
   E2  hediye liman önizlemesi seçilen mal + miktarla (eski sabit 200 değil)
   M1  MP aynası: pakt ortağı mpEcon alır, paktsız / üçüncü taraf almaz, yabancı kabuk res sıfır kalır; pakt bitince kayıt düşer
   M2  MP host: misafirin istasyon uçlu hediyesi konvoya; başkasının / yıkılmış istasyonu, sahte kimlik → red, dünya aynı
   K0 için: STARS_ROOT=<K0 kökü> — A1/A2/A4/A5 kısmen, B*, C1, E1, E2, M1, M2 FAIL beklenir. */
const assert=require('assert/strict'),fs=require('fs'),path=require('path'),crypto=require('crypto');
const ROOT=process.env.STARS_ROOT?path.resolve(process.env.STARS_ROOT):path.resolve(__dirname,'..');process.env.STARS_ROOT=ROOT;
const {setup}=require('./helpers/96a-fixture');const {fresh}=require('./helpers/dispatch-fixture');
const cargoWorld=()=>{const h=fresh(0,ROOT);h.run(setup);return h;};const {runtime}=require('./helpers/runtime');
let pass=0,fail=0;
function test(n,fn){try{fn();pass++;console.log('✓ '+n);}catch(e){fail++;console.log('✗ '+n+' — '+String(e&&e.message||e).split('\n')[0]);}}
const J=(h,x)=>JSON.parse(h.run('JSON.stringify('+x+')'));
/* zincir s0–s7: oyuncu (0) limanı s0, ortak 1 limanı s3, üçüncü devlet 2 limanı s6. s0→s6 = 6 sıçrama: aktarma s3'te şart.
   Paktlar: yalnız 0–2 (ticaret ortağı). 0–1 paktı testte kurulur. İstihbarat 2 (pakt hakkını istihbarattan ayırmak için). */
function world(){const h=cargoWorld();h.run(`for(let i=3;i<7;i++){G.sys[i].lanes.push(i+1);G.sys[i+1].lanes.push(i);}
  for(const e of G.emps){e.pact={};for(const o of G.emps)e.intel[o.id]=2;}
  port(G.emps[2],6);for(const id of [0,3,6])G.sys[id].planets[0].col.pop=120;
  G.p.pact[2]=G.emps[2].pact[0]=true;for(const e of G.emps)for(const r of ['min','ene','ala','etk'])e.res[r]=5000;`);return h;}
const fr=(a,b,s,t,v=10,w=8)=>`({from:${a},to:${b},give:[{t:'freight',r:'min',v:${v},source:${s},target:${t},every:30,months:6}],want:[{t:'freight',r:'ene',v:${w},source:${t},target:${s},every:30,months:6}]})`;
const once=(a,b,it,want=[])=>`({from:${a},to:${b},give:${JSON.stringify(it)},want:${JSON.stringify(want)}})`;

test('A1 karşılıklı pakt iki yönde ticari transit açar; tek taraflı / paktsız / üçüncü devlet açmaz',()=>{
  const h=world();const R=(o,c)=>h.run(`Commerce.portRight(G.emps[${o}],G.emps[${c}])`);
  assert.equal(R(1,0),false,'paktsız kapalı');assert.equal(R(0,1),false);
  h.run('G.emps[1].pact[0]=true;');assert.equal(R(1,0),false,'tek taraflı pakt açmaz');
  h.run('makePact(G.p,G.emps[1]);');assert.equal(R(1,0),true,'pakt: 1 limanları 0 taşıyıcısına açık');assert.equal(R(0,1),true,'iki yön');
  assert.equal(R(1,2),false,'0–1 paktı üçüncü devlet 2\'ye 1 limanını açmaz');assert.equal(R(2,1),false);
  assert.equal(J(h,'G.emps[1].portTransit?.[0]??null'),null,'izin kaydı yazılmadı');assert.equal(J(h,'G.p.portTransit?.[1]??null'),null);});

test('A2 paktlı aktarma: üçüncü ülke rotası pakt ortağının limanından izinsiz ve ücretsiz geçer',()=>{
  const h=world();
  const p0=J(h,'Commerce.preview(G.p,G.emps[2],0,6,10,8,30)');assert.equal(p0.code,'permitNeeded','paktsız: 1 limanı için izin gerekli');
  assert.ok(p0.missingPermitOwners.some(l=>l.o===1),'eksik izin sahibi 1');
  const etk=h.run('G.p.res.etk');h.run('makePact(G.p,G.emps[1]);');
  const ph=J(h,'Commerce.preview(G.p,G.emps[2],0,6,10,8,30)');assert.deepEqual(ph.missingPermitOwners.map(l=>[l.o,l.c]),[[1,2]],'0–1 paktı yalnız 0 taşıyıcısını açar; dönüş taşıyıcısı 2 için izin hâlâ gerekli');
  h.run('makePact(G.emps[1],G.emps[2]);');
  const p1=J(h,'Commerce.preview(G.p,G.emps[2],0,6,10,8,30)');assert.equal(p1.code,'open',JSON.stringify(p1));assert.deepEqual(p1.missingPermitOwners,[]);
  assert.ok(p1.stops.some(s=>s.id===3),'aktarma s3');assert.equal(h.run('G.p.res.etk'),etk,'Etki kesilmedi');
  assert.equal(h.run(`executeDeal(${fr(0,2,0,6)})`),true,'sözleşme imzalandı');
  h.run('for(let i=0;i<8;i++)advanceCargo(10);');
  const v=J(h,'G.commerce.convoys.map(v=>({e:v.e,s:v.source,t:v.target,st:v.status,r:v.route}))');
  assert.ok(v.some(x=>x.e===0&&x.s===0&&x.t===6&&x.r.includes(3)),'konvoy s3 üzerinden');
  assert.ok(v.some(x=>x.e===0&&x.st==='delivered'),'teslim: '+JSON.stringify(v.map(x=>x.st)));
  assert.equal(J(h,'G.emps[1].portTransit?.[0]??null'),null,'izin kaydı yok');assert.equal(J(h,'G.emps[1].portTransit?.[2]??null'),null);});

test('A3 savaş / ambargo / pakt feshi pakt kaynaklı hakkı kapatır; rota s3\'ten geçemez',()=>{
  for(const end of ['war','embargo','break']){
    const h=world();h.run('makePact(G.p,G.emps[1]);');assert.equal(h.run('Commerce.portRight(G.emps[1],G.p)'),true);
    if(end==='war')h.run('G.p.war[1]=G.emps[1].war[0]={start:G.day};');
    else if(end==='embargo')h.run('setEmbargo(G.emps[1],G.p,true);');else h.run('breakPact(G.p,G.emps[1]);');
    assert.equal(h.run('Commerce.portRight(G.emps[1],G.p)'),false,end);
    assert.equal(J(h,'Commerce.route(G.p,G.emps[2],0,6)'),null,end+': rota yok');}});

test('A4 bağımsız izin pakt feshinde kalır; revoke yalnız bağımsız kaydı kaldırır',()=>{
  const h=world();h.run('makePact(G.p,G.emps[1]);G.emps[1].portTransit={0:PORT_TRANSIT_PERMANENT};');
  h.run('breakPact(G.p,G.emps[1]);');assert.equal(h.run('Commerce.portRight(G.emps[1],G.p)'),true,'süresiz izin sürer');
  assert.equal(h.run('G.emps[1].portTransit[0]===PORT_TRANSIT_PERMANENT'),true,'kayıt silinmedi');
  h.run('makePact(G.p,G.emps[1]);revokePortTransit(G.emps[1],G.p);');
  assert.equal(J(h,'G.emps[1].portTransit[0]??null'),null,'bağımsız kayıt kalktı');assert.equal(h.run('Commerce.portRight(G.emps[1],G.p)'),true,'pakt hakkı sürer');
  const t=J(h,'Commerce.transitInfo(G.emps[1],G.p)');assert.equal(t.pact,true);assert.equal(t.permit,null);});

test('A5 AI pakt ortağından liman izni yenilemesi istemez',()=>{
  const h=world();h.run(`makePact(G.emps[1],G.emps[2]);G.emps[1].portTransit={2:G.day+30};Commerce.permitUsers=()=>[1];G.emps[2].aiTalk={};Commerce.aiPermitRenew(G.emps[2]);`);
  assert.equal(J(h,'G.emps[2].aiTalk["portRenew:1"]??null'),null,'pakt varken yenileme talebi yok');
  h.run('breakPact(G.emps[1],G.emps[2]);Commerce.aiPermitRenew(G.emps[2]);');
  assert.ok(J(h,'G.emps[2].aiTalk["portRenew:1"]??null'),'pakt yokken eski yenileme yolu aynen');});

test('B1 Ticaret İstasyonu gerçek uç liman: port / terminals / PortPick; kolonili limanla aynı sistemde tek kez',()=>{
  const h=world();h.run('G.sys[1].built.tic_ist=0;');
  assert.equal(h.run('Commerce.port(G.p,1)'),true,'istasyon liman');assert.deepEqual(J(h,'Commerce.terminals(G.p)'),[0,1]);
  assert.deepEqual(J(h,'PortPick.cands(G.p)'),[0,1],'haritadan seçim adayı');assert.deepEqual(J(h,'tradeHubs(G.p)'),[0],'ekonomi tradeHubs değişmedi');
  h.run('G.sys[0].built.tic_ist=0;');assert.deepEqual(J(h,'Commerce.terminals(G.p)'),[0,1],'aynı sistem bir kez');
  assert.equal(h.run('Commerce.volume(G.p,0,3)'),h.run('routeVolume(G.p,0,3)'),'kolonili limanda ek kapasite yok');
  assert.equal(h.run('Commerce.volume(G.p,1,3)'),h.run('routeVolume(G.p,1,3)+Commerce.stationVolume'));});

test('B2 istasyondan tek seferlik kargo: aynı kimlik sözleşme / konvoy; stok bir kez düşer, alıcıya bir kez yazılır',()=>{
  const h=world();h.run('makePact(G.p,G.emps[1]);G.sys[1].built.tic_ist=0;');
  const n=once(0,1,[{t:'cargo',r:'ala',v:10,source:1,target:3}]);
  assert.equal(J(h,`dealQuote(${n}).ok`),true,J(h,`dealQuote(${n}).reasons`).join());
  const a0=h.run('G.p.res.ala'),b0=h.run('G.emps[1].res.ala');assert.equal(h.run(`executeDeal(${n})`),true);
  assert.deepEqual(J(h,'G.commerce.contracts.map(c=>c.legs.map(l=>[l.source,l.target]))'),[[[1,3]]]);
  h.run('for(let i=0;i<6;i++)advanceCargo(10);');
  const v=J(h,'G.commerce.convoys.map(v=>({s:v.source,t:v.target,st:v.status,r:v.route}))');
  assert.equal(v.length,1);assert.equal(v[0].s,1);assert.equal(v[0].t,3);assert.equal(v[0].r[0],1);assert.equal(v[0].st,'delivered');
  assert.equal(h.run('G.p.res.ala'),a0-10,'stok bir kez');assert.equal(h.run('G.emps[1].res.ala'),b0+10,'teslim bir kez');
  h.run('for(let i=0;i<4;i++)advanceCargo(10);');assert.equal(h.run('G.emps[1].res.ala'),b0+10,'ikinci teslim yok');});

test('B3 düzenli iki yönlü sözleşme istasyon ucuyla: iki konvoy, gelen yük devlet stoğuna',()=>{
  const h=world();h.run('makePact(G.p,G.emps[1]);G.sys[1].built.tic_ist=0;');
  const ene0=h.run('G.p.res.ene');assert.equal(h.run(`executeDeal(${fr(0,1,1,3)})`),true,J(h,`dealQuote(${fr(0,1,1,3)}).reasons`).join());
  assert.deepEqual(J(h,'G.commerce.contracts.map(c=>c.legs.map(l=>[l.e,l.source,l.target]))'),[[[0,1,3],[1,3,1]]]);
  h.run('for(let i=0;i<6;i++)advanceCargo(10);');
  const v=J(h,'G.commerce.convoys.map(v=>[v.e,v.source,v.target,v.status])');
  assert.ok(v.some(x=>x[0]===0&&x[1]===1&&x[2]===3),'istasyondan çıkan');assert.ok(v.some(x=>x[0]===1&&x[1]===3&&x[2]===1&&x[3]==='delivered'),'istasyona varan teslim');
  assert.ok(h.run('G.p.res.ene')>ene0-1e-9,'gelen enerji devlet stoğunda');});

test('B4 istasyon kapasitesi yalnız istasyon ucunda; aşan miktar sayılarla red',()=>{
  const h=world();h.run('makePact(G.p,G.emps[1]);G.sys[1].built.tic_ist=0;');const cap=h.run('Math.floor(Commerce.volume(G.p,1,3))');
  const q=J(h,`dealQuote(${once(0,1,[{t:'cargo',r:'min',v:cap+1,source:1,target:3}])})`);assert.equal(q.ok,false);
  const why=q.reasons.join(' ');assert.match(why,new RegExp((cap+1)+' birim > '+cap+' birim'),why);assert.match(why,/→/);
  assert.equal(J(h,`dealQuote(${once(0,1,[{t:'cargo',r:'min',v:cap,source:1,target:3}])}).ok`),true,'tam kapasite sığar');});

test('B5 geçersiz istasyon liman değildir; açık seçim gerekçeyle reddedilir, başka limana sessiz geçiş yok',()=>{
  const h=world();h.run('makePact(G.p,G.emps[1]);G.sys[1].built.tic_ist=0;G.sys[1].owner=1;');
  assert.equal(h.run('Commerce.port(G.p,1)'),false,'yabancı sistemdeki yapı');
  const s0=h.run('serialize()');const q=J(h,`dealQuote(${once(0,1,[{t:'cargo',r:'min',v:5,source:1,target:3}])})`);
  assert.equal(q.ok,false);assert.match(q.reasons.join(' '),/çıkış limanı/);assert.equal(h.run(`executeDeal(${once(0,1,[{t:'cargo',r:'min',v:5,source:1,target:3}])})`),false);
  assert.equal(h.run('serialize()')===s0,true,'dünya aynı');
  h.run('G.sys[1].owner=-1;delete G.sys[1].built.tic_ist;');assert.equal(h.run('Commerce.port(G.p,1)'),false,'yıkılmış');
  h.run('G.sys[2].built.tic_ist=1;');assert.equal(h.run('Commerce.port(G.p,2)'),false,'başkasının istasyonu');assert.equal(h.run('Commerce.port(G.emps[1],2)'),true);
  h.run('G.emps[1].dead=true;');assert.equal(h.run('Commerce.port(G.emps[1],2)'),false,'ölü sahip');});

test('B6 yalnız istasyonu olan devletin otomatik kargosu istasyondan çıkar',()=>{
  const h=world();h.run('makePact(G.p,G.emps[1]);G.sys[1].built.tic_ist=0;G.sys[0].planets[0].col.b.liman=0;');
  assert.deepEqual(J(h,'Commerce.terminals(G.p)'),[1]);
  const pl=J(h,`Commerce.freightPlan(normalizeDeal(${once(0,1,[{t:'cargo',r:'min',v:10}])}),{proposal:true}).legs.map(l=>[l.source,l.target])`);
  assert.deepEqual(pl,[[1,3]]);});

test('B7 gerçek inşaat gemisi istasyonu kurar (startStruct → structTick) → seçilebilir uç, kargo istasyondan teslim',()=>{
  const h=world();h.run('makePact(G.p,G.emps[1]);var bf=newFleet(G.p,1,[{c:"ins"}]);');
  assert.equal(h.run('Commerce.port(G.p,1)'),false,'inşaat öncesi liman değil');
  assert.equal(h.run('startStruct(G.p,G.sys[1],"tic_ist",bf)'),true,'iş başladı');
  const ala0=h.run('G.p.res.ala');h.run('for(let i=0;i<400&&G.sys[1].built.tic_ist===undefined;i++)structTick(1);');
  assert.equal(h.run('G.sys[1].built.tic_ist'),0,'yapı tamamlandı, sahibi kuran devlet');assert.equal(h.run('G.p.res.ala'),ala0,'inşaat bedeli yalnız başlangıçta');
  assert.deepEqual(J(h,'PortPick.cands(G.p)'),[0,1]);
  const n=once(0,1,[{t:'cargo',r:'min',v:7,source:1,target:3}]);const b0=h.run('G.emps[1].res.min');
  assert.equal(h.run(`executeDeal(${n})`),true,J(h,`dealQuote(${n}).reasons`).join());h.run('for(let i=0;i<6;i++)advanceCargo(10);');
  assert.deepEqual(J(h,'G.commerce.convoys.map(v=>[v.source,v.target,v.status])'),[[1,3,'delivered']]);assert.equal(h.run('G.emps[1].res.min'),b0+7);});

test('C1 econView: kendi tam; paktsız ?; pakt standart + stratejik var/yok; istihbarat ≥3 miktar; pakt bitince ?',()=>{
  const h=world();h.run('G.cfg.strategic=true;G.emps[1].res.nul=5;G.emps[1].inc={min:3.25,ene:-2,yiy:0,ala:1,tuk:0};');
  assert.equal(J(h,'Commerce.econView(G.p,G.p).level'),'self');assert.equal(J(h,'Commerce.econView(G.p,G.emps[1]).level'),null,'paktsız');
  assert.equal(J(h,'"res" in Commerce.econView(G.p,G.emps[1])'),false,'yetkisizde sayı alanı yok (0 değil)');
  h.run('makePact(G.p,G.emps[1]);');const v=J(h,'Commerce.econView(G.p,G.emps[1])');
  assert.equal(v.level,'pact');assert.equal(v.res.min,5000);assert.equal(v.inc.min,3.3);assert.equal(v.inc.ene,-2);
  assert.equal(v.strat.nul.stock,true);assert.equal(v.strat.nul.amount,null,'pakt: miktar yok');assert.equal(v.strat.aet.stock,false);
  h.run('G.p.intel[1]=3;');assert.equal(J(h,'Commerce.econView(G.p,G.emps[1]).strat.nul.amount'),5,'istihbarat ≥3 miktar');
  h.run('G.p.intel[1]=2;breakPact(G.p,G.emps[1]);');assert.equal(J(h,'Commerce.econView(G.p,G.emps[1]).level'),null,'pakt bitti');
  h.run('G.cfg.strategic=false;makePact(G.p,G.emps[1]);');assert.equal(J(h,'Commerce.econView(G.p,G.emps[1]).strat??null'),null,'stratejik kapalı: liste yok');});

test('D1 özel materyal tek ve düzenli fiziksel sevkte 1–12 tam birim; kapalı ayarda ikisi de reddedilir',()=>{
  const h=world();h.run('makePact(G.p,G.emps[1]);G.cfg.strategic=true;G.p.res.nul=20;');
  const f=`({from:0,to:1,give:[{t:'freight',r:'nul',v:2,source:0,target:3,every:30,months:6}],want:[{t:'freight',r:'ene',v:8,source:3,target:0,every:30,months:6}]})`;
  assert.equal(J(h,`dealQuote(${f}).ok`),true,'altı aylık stratejik yük stokla karşılanır');
  h.run('G.p.res.nul=5;');assert.equal(J(h,`dealQuote(${f}).ok`),false,'ilk yük var, altı aylık stok yetmez');h.run('G.p.res.nul=20;');
  assert.equal(J(h,`dealQuote(${once(0,1,[{t:'cargo',r:'nul',v:4,source:0,target:3}])}).ok`),true);
  for(const v of [13,0,2.5])assert.equal(J(h,`dealQuote(${once(0,1,[{t:'cargo',r:'nul',v,source:0,target:3}])}).ok`),false,'miktar '+v);
  h.run('G.cfg.strategic=false;');assert.equal(J(h,`dealQuote(${f}).ok`),false,'düzenli kapalı');assert.equal(J(h,`dealQuote(${once(0,1,[{t:'cargo',r:'nul',v:4,source:0,target:3}])}).ok`),false,'tek sefer kapalı');});

test('E1 kapasite gerekçesi: yön, miktar, kapasite; aylık dolu hat zaten taşınanı söyler',()=>{
  const h=world();h.run('makePact(G.p,G.emps[1]);');const cap=h.run('Math.floor(Commerce.volume(G.p,0,3))');
  const w=J(h,`Commerce.freightPlan(normalizeDeal(${once(0,1,[{t:'cargo',r:'min',v:cap+5,source:0,target:3}])}),{proposal:true}).why`);
  assert.match(w,/Seçilen hattın sefer kapasitesi/);assert.match(w,new RegExp((cap+5)+' birim > '+cap+' birim/sefer'));assert.match(w,/en çok \d+ birim/);
  h.run(`executeDeal(${fr(0,1,0,3,cap,8)})`);const w2=J(h,`Commerce.freightPlan(${fr(0,1,0,3,5,8)},{proposal:true}).why`);
  assert.match(w2,/Aylık hat kapasitesi dolu/);assert.match(w2,new RegExp('zaten '+cap+' birim/ay'),w2);});

test('E2 hediye liman önizlemesi seçilen gerçek mal + miktarla',()=>{
  const h=world();h.run('makePact(G.p,G.emps[1]);UI._giftSel={to:1,r:"ala",v:1000};UI.giftPickPorts("1:source");');
  assert.deepEqual(J(h,'PortPick.s&&PortPick.s.ctx.items()'),[{t:'cargo',r:'ala',v:1000}],'seçilen 1000 alaşım');
  h.run('PortPick.cancel(null,false);G.p.res.ala=600;UI.giftPickPorts("1:source");');
  assert.deepEqual(J(h,'PortPick.s&&PortPick.s.ctx.items()'),[{t:'cargo',r:'min',v:200}],'stokta olmayan seçim kullanılmaz (eski varsayılan)');});

/* MP: host 0, misafir B = 1, C = 3, Z = AI; istihbarat 2 (liman tanınır, ekonomi için yetmez: pakt hakkı ayrı ölçülür). B–C paktlı. */
function mpWorld(){const h=runtime({root:ROOT});let n=0;h.sb.out=[];h.sb.rand=k=>crypto.createHash('sha256').update(String(n++)).digest('hex').slice(0,k*2);
  h.run(fs.readFileSync(path.join(ROOT,'research/mp0/mp-core.js'),'utf8'));h.run(fs.readFileSync(path.join(ROOT,'research/mp6/mirror.js'),'utf8'));
  h.run(`var MP=StarsMP.createHost({roomId:'tae0',random:rand,send:(c,t)=>out.push([c,t]),kick(){},lobby:{generate(s){setupGame({...CFG,...s});G.autoSave=false;return {ok:true}}}});MP.installGuards();MP.setCapacity(4);MP.configure({size:'orta',aiCount:5,seed:22});
    for(const [c,e]of [['B',1],['C',3]]){MP.onMessage(c,JSON.stringify({v:1,type:'hello',name:c}));MP.onMessage(c,JSON.stringify({v:1,type:'claim',empire:e}));MP.onMessage(c,JSON.stringify({v:1,type:'ready',value:true}));}
    if(!MP.start().ok)throw Error('start');var seq={};
    var A=G.emps[0],B=G.emps[1],C=G.emps[3],Z=G.emps.find(o=>o.ai&&!o.dead&&!o.wild&&![0,1,3].includes(o.id));
    for(const a of G.emps)for(const b of G.emps)if(a!==b){a.contact[b.id]=true;a.war[b.id]=false;a.ally[b.id]=false;a.rel[b.id]=80;(a.intel||={})[b.id]=2;if(a.nap)delete a.nap[b.id];if(a.embargo)delete a.embargo[b.id];if(a.pact)a.pact[b.id]=false;}
    (B.pact||={})[C.id]=(C.pact||={})[B.id]=true;for(const e of [B,C])for(const k of ['min','ene','ala','etk'])e.res[k]=2000;
    const tpl=JSON.parse(JSON.stringify(G.sys.flatMap(s=>s.planets).find(p=>p.col).col));
    const free=G.sys.filter(s=>s.planets.length&&!s.planets.some(p=>p.col)&&s.owner<0).slice(0,6);if(free.length<6)throw Error('fikstür');
    const ids=new Set(free.map(s=>s.id));for(const s of G.sys)s.lanes=s.lanes.filter(x=>!ids.has(x));
    free.forEach((s,i)=>{s.lanes=[];s.x=-40000+i*90;s.y=-40000;s.cr=0;s.seen=[B.id,C.id];s.surv=s.seen.slice();s.built={};});for(let i=0;i<5;i++){free[i].lanes.push(free[i+1].id);free[i+1].lanes.push(free[i].id);}
    function port(e,s){const p=s.planets[0];p.owner=e.id;p.col=JSON.parse(JSON.stringify(tpl));p.col.e=e.id;p.col.b={liman:1};p.col.pop=200;p.col.q=[];e.colonies.push({s:s.id,p:0});s.owner=e.id;}
    port(B,free[0]);port(C,free[3]);port(C,free[4]);free[2].built.tic_ist=B.id;var S=free.map(s=>s.id);Commerce.state();`);return h;}
function cmd(h,c,x,cid){const n=h.sb.out.length,s=h.run(`seq['${c}']=(seq['${c}']||0)+1`);h.sb.message=JSON.stringify({v:1,type:'cmd',seq:s,cid:cid||'tae'+c+String(s).padStart(6,'0'),cmd:x});h.run(`MP.onMessage('${c}',message)`);
  return h.sb.out.slice(n).map(([to,t])=>({to,...JSON.parse(t)})).find(m=>m.to===c&&m.type==='result');}
const SID=(h,i)=>+h.run(`S[${i}]`);

test('M1 MP aynası: pakt ortağı mpEcon alır; paktsız / üçüncü taraf almaz; yabancı kabuk res sıfır; pakt bitince düşer',()=>{
  const h=mpWorld();
  const mB=J(h,'(()=>{const m=StarsMirror.build(1,{cosmeticSeed:1,log:[],news:[]});const me=m.emps[0];const cid=m.emps.findIndex(e=>e&&e.name===C.name);return {ev:me.mpEcon||null,cid,cres:m.emps[cid].res,zid:m.emps.findIndex(e=>e&&e.name===Z.name)};})()');
  assert.ok(mB.ev&&mB.ev[mB.cid],'B, C için mpEcon alır');assert.equal(mB.ev[mB.cid].level,'pact');assert.equal(mB.ev[mB.cid].res.min,2000,'gerçek değer');
  assert.equal(mB.ev[mB.zid],undefined,'paktsız Z yok');assert.equal(Object.keys(mB.ev).length,1,'yalnız yetkili ortak');
  assert.ok(Object.values(mB.cres).every(v=>v===0),'yabancı kabuk res aynen sıfır');
  const mZ=J(h,'StarsMirror.build(Z.id,{cosmeticSeed:1,log:[],news:[]}).emps[0].mpEcon||null');assert.equal(mZ,null,'üçüncü taraf hiçbir ekonomi almaz');
  h.run('breakPact(B,C);');const mB2=J(h,'StarsMirror.build(1,{cosmeticSeed:1,log:[],news:[]}).emps[0].mpEcon||null');assert.equal(mB2,null,'pakt bitince kayıt yok');});

test('M2 MP host: istasyon uçlu hediye konvoya; başkasının / yıkılmış istasyonu reddedilir, dünya aynı',()=>{
  const h=mpWorld();const z2=SID(h,2),z3=SID(h,3),z0=SID(h,0);
  const sv=h.run('serialize()');
  const forged=cmd(h,'C',{kind:'gift',target:1,r:'ene',v:20,source:z2,port:z0});assert.notEqual(forged.status,'ok','C, B\'nin istasyonunu kullanamaz');
  assert.equal(h.run('serialize()')===sv,true,'red: dünya aynı');
  h.run('G.sys[S[2]].built={};');const gone=cmd(h,'B',{kind:'gift',target:3,r:'ene',v:20,source:z2,port:z3});assert.notEqual(gone.status,'ok','yıkılmış');
  assert.equal(h.run('G.commerce.contracts.length'),0);
  h.run('G.sys[S[2]].built.tic_ist=B.id;');
  const g=cmd(h,'B',{kind:'gift',target:3,r:'ene',v:20,source:z2,port:z3});assert.equal(g.status,'ok',JSON.stringify(g).slice(0,300));
  assert.deepEqual(J(h,'G.commerce.contracts.map(c=>c.legs.map(l=>[l.source,l.target]))'),[[[z2,z3]]],'istasyondan');
  h.run('G.day+=3;Commerce.tick(3);');assert.deepEqual(J(h,'G.commerce.convoys.map(v=>[v.source,v.target])'),[[z2,z3]]);
  });

console.log(`GEÇEN: ${pass} KALAN: ${fail}`);process.exitCode=fail?1:0;
