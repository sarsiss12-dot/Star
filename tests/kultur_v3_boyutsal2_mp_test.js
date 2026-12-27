'use strict';
/* KÜLTÜR-V3-BOYUTSAL.2 — MP (Node, gerçek mp-core + mirror + misafir dünyası).
   PM1 misafir B hazırlığı başlatır, süreyi ve sonucu host belirler; PM2 sahte / yetkisiz emir iz bırakmaz; PM3 gizlilik: C yalnız iki ucu ve kalan günü bilir; PM4 kültürsüz C yasal geçer; PM5 paket yeni host'ta aynı biter. */
const assert=require('assert/strict'),fs=require('fs'),path=require('path'),crypto=require('crypto');const {runtime}=require('./helpers/runtime');
const ROOT=path.resolve(__dirname,'..');let pass=0,fail=0;
function test(n,fn){try{fn();pass++;console.log('✓ '+n);}catch(e){fail++;console.log('✗ '+n+' — '+String(e&&e.stack||e).slice(0,900));}}
const J=(h,x)=>JSON.parse(h.run('JSON.stringify('+x+')')),read=f=>fs.readFileSync(path.join(ROOT,'research',f),'utf8');
const h=runtime({root:ROOT});let n=0;h.sb.out=[];h.sb.rand=k=>crypto.createHash('sha256').update(String(n++)).digest('hex').slice(0,k*2);
for(const f of ['mp0/mp-core.js','mp6/mirror.js'])h.run(read(f));
h.run(`var MP=StarsMP.createHost({roomId:'kv8',random:rand,send:(c,t)=>out.push([c,t]),kick(){},lobby:{generate(s){const {culture:_c,...d}=CFG;setupGame({...d,...s});G.autoSave=false;return {ok:true}}}});MP.installGuards();MP.setCapacity(4);
  var CFGR=MP.configure({size:'orta',aiCount:5,seed:22,culture:true});for(const [c,e]of [['B',1],['C',3]]){MP.onMessage(c,JSON.stringify({v:1,type:'hello',name:c}));MP.onMessage(c,JSON.stringify({v:1,type:'claim',empire:e}));MP.onMessage(c,JSON.stringify({v:1,type:'ready',value:true}));}
  if(!CFGR.ok||!MP.start().ok)throw Error('start');var seq={},B=G.emps[1],C=G.emps[3];
  {const s=cultureState(B),go=id=>{const x=CULTURE_BY_ID.get(id);for(const r of x.req)go(r);if(!s.done.includes(id)){s.done.push(id);s.in+=x.k;s.out+=x.k;}};go('BB4');}
  G.fleets=G.fleets.filter(f=>!G.emps[f.e].wild);
  /* X: B'nin bildiği, C'nin hiç görmediği sahipsiz uzak uç; C'nin filosu B başkentinde */
  var X=G.sys.filter(s=>s.owner<0&&claimOf(s)<0&&!s.seen.includes(3)&&!s.nest&&!s.ruin).sort((a,b)=>dist(G.sys[C.home],b)-dist(G.sys[C.home],a))[0].id;if(!G.sys[X].seen.includes(1))G.sys[X].seen.push(1);
  var P=newFleet(B,B.home,[{c:'por',h:1}],'Portal Gemisi'),P2=newFleet(B,B.home,[{c:'por',h:1}],'Yedek'),K=newFleet(C,B.home,[{c:'ins',h:1}],'C Usta'),W=newFleet(C,B.home,[{c:'kru',h:1}],'C Kruvazör');updateVision();
  function days(n){for(let i=0;i<n*2;i++){G.day+=.5;cultureTick(.5);stepFleets(.5);}}
  var mir=i=>StarsMirror.build(i,{cosmeticSeed:1,log:[],news:[]});`);
function cmd(c,x){const k=h.sb.out.length,s=h.run(`seq['${c}']=(seq['${c}']||0)+1`);h.sb.message=JSON.stringify({v:1,type:'cmd',seq:s,cid:'kv8'+c+String(s).padStart(6,'0'),cmd:x});h.run(`MP.onMessage('${c}',message)`);
  return h.sb.out.slice(k).map(([to,t])=>({to,...JSON.parse(t)})).find(m=>m.to===c&&m.type==='result');}
const op=(c,o,...args)=>cmd(c,{kind:'cultureOp',op:o,args}),err=r=>r.status==='ok'?'ok':(r.code||'')+(r.detail?.length?'|'+r.detail.join(' '):'');
const ret=(f,re)=>{const a=h.run('serialize()+RND_STATE'),r=f();assert.match(err(r),re);assert.notEqual(r.status,'ok');assert.equal(h.run('serialize()+RND_STATE')===a,true,'ret iz bıraktı: '+err(r));};
function guest(i){const g=runtime({root:ROOT});g.sb.S=h.run(`JSON.stringify(mir(${i}))`);g.run('var MP6Stars={S:{on:false,building:true}}');assert.equal(g.run('deserialize(S)'),true,JSON.stringify(g.run('saveLoadReject()')));g.run('MP6Stars.S={on:true}');return g;}
const I=J(h,'({p:P.id,p2:P2.id,k:K.id,w:W.id,x:X,bh:B.home,ch:C.home})');
test('PM1 · misafir hazırlığı: önizleme host kurallarıyla aynı, 45 günü host sayar, aynı emir ikinci iş açmaz, tek tüketim ve tek portal',()=>{
  const g=guest(1);assert.equal(g.run(`cultureOpQuote(G.p,'portal_ac',[${I.p},${I.x}]).ok`),true);assert.match(g.run(`UI.portalFleetHtml(G.fleets.find(f=>f.id===${I.p}))`),/Portal Aç/);
  assert.equal(err(op('B','portal_ac',I.p,I.x)),'ok');ret(()=>op('B','portal_ac',I.p,I.x),/hazırlığında/);assert.deepEqual(J(h,"cultureOps(B,'portal')"),[{t:'portal',f:I.p,s:I.bh,y:I.x,left:45}].map(w=>({...J(h,"cultureOps(B,'portal')")[0],...w})));
  h.run('days(20)');const m=guest(1);assert.match(m.run(`UI.portalFleetHtml(G.fleets.find(f=>f.id===${I.p}))`),/25 gün kaldı[\s\S]*Hazırlığı İptal Et/);
});
test('PM2 · sahte ya da yetkisiz emir iz bırakmaz: başkasının gemisi, kültürsüz açma, bilinmeyen çıkış, bozuk argüman, açılmamış portal, başkasının hazırlığını iptal',()=>{
  ret(()=>op('C','portal_ac',I.p2,I.x),/Gereken kültür|Kendi filonu/);ret(()=>op('C','portal_iptal',I.p),/Süren/);ret(()=>op('B','portal_gec',I.p2,1),/ucunda değil/);ret(()=>op('B','portal_gec',I.p,1),/hazırlığında/);
  for(const a of [[I.p2],[I.p2,-1],[I.p2,1e9],[I.p2,1.5],[I.p2,I.bh],[I.p2,'x']])ret(()=>op('B','portal_ac',...a),/.+/);
  ret(()=>cmd('B',{kind:'cultureOp',op:'portal_ac',args:[I.p2,I.x],left:1}),/bad/);
  const gizli=h.run(`G.sys.find(s=>!s.seen.includes(1)).id`);ret(()=>op('B','portal_ac',I.p2,gizli),/bildiğin/);
});
test('PM3 · gizlilik: C yalnız iki ucu ve kalan günü bilir; açan devlet, gemi, sistemin gezegeni ve keşfi gelmez; açılınca iki uç ve portal kimliği gelir',()=>{
  let m=J(h,'mir(3)');assert.equal(m.portals,undefined);const uc=J(h,'[B.home,X]');assert.deepEqual(m.emps[0].mpPortalPrep,[[...uc,25]]);const metin=()=>JSON.stringify(m);assert.equal(/"BB4"|"t":"portal"/.test(metin()),false);
  const kesif=a=>JSON.stringify([a.sys?.[I.x]??a.S?.[I.x]]);const once=J(h,`G.sys[X].seen`);h.run('days(26)');m=J(h,'mir(3)');assert.deepEqual(m.portals.map(p=>[p.id,p.a,p.b,Object.keys(p).length]),[[1,Math.min(I.bh,I.x),Math.max(I.bh,I.x),4]]);assert.equal(m.emps[0].mpPortalPrep,undefined);
  assert.deepEqual(J(h,'G.sys[X].seen'),once,'portal açılışı keşif saymaz');assert.equal(h.run(`G.fleets.some(f=>f.id===${I.p})`),false);assert.equal(/"BB4"/.test(metin()),false);
  const g=guest(3);assert.equal(g.run('G.portals.length'),1);const yer=`G.sys[${I.x}]`;assert.equal(g.run(`pSeen(${yer})`),false);assert.match(g.run(`UI.portalSystemHtml(G.sys[${I.bh}])`),/Bilinmeyen sistem/);
});
test('PM4 · kültürsüz C: sivil filo geçer (1 gün, tek varış); silahlı filo sahip izni olmadan giremez, izinle ya da sahipsiz uca geçer; B dönüşte aynı portalı kullanır',()=>{
  ret(()=>op('C','portal_gec',I.k,2),/ucunda değil/);ret(()=>op('B','portal_gec',I.k,1),/Kendi filonu/);assert.equal(err(op('C','portal_gec',I.k,1)),'ok');ret(()=>op('C','portal_gec',I.k,1),/yolda/);
  const m=J(h,'mir(3)'),f=(m.fl||m.fleets).find(f=>f.id===I.k);assert.equal(f.mv.portal,1);guest(3);guest(1);h.run('days(1)');assert.equal(h.run('K.sys'),I.x);h.run('days(4)');assert.equal(h.run('K.sys'),I.x,'geri sekme yok');
  assert.equal(err(op('C','portal_gec',I.w,1)),'ok');h.run('days(1)');assert.equal(h.run('W.sys'),I.x);h.run('for(const [x,i] of [[B,3],[C,1]])for(const k of ["passage","pact","ally","war"])if(x[k])delete x[k][i]');
  assert.match(guest(3).run(`cultureOpQuote(G.p,'portal_gec',[${I.w},1]).why||''`),/^$|geçiş iznin yok/);ret(()=>op('C','portal_gec',I.w,1),/geçiş iznin yok/);assert.equal(err(op('C','portal_gec',I.k,1)),'ok');h.run('days(1)');assert.equal(h.run('K.sys'),I.bh);
});
test('PM5 · paket: süren hazırlık, açık portal ve yoldaki geçiş yeni host\'ta aynı biter; sahte portal taşıyan paket reddedilir',()=>{
  h.run(`var Y=G.sys.find(s=>s.owner<0&&claimOf(s)<0&&s.id!==X&&!s.nest&&!s.ruin&&s.id!==B.home).id;if(!G.sys[Y].seen.includes(1))G.sys[Y].seen.push(1)`);assert.equal(err(op('B','portal_ac',I.p2,h.run('Y'))),'ok');h.run('days(10)');assert.equal(err(op('C','portal_gec',I.k,1)),'ok');h.run('G.day+=.5;cultureTick(.5);stepFleets(.5)');
  const snap=J(h,'MP.snapshot()');assert.equal(snap.ok,true,JSON.stringify(snap).slice(0,300));const g=runtime({root:ROOT});g.run(read('mp0/mp-core.js'));g.sb.pk=JSON.stringify(snap.pkg);const R=J(g,"(()=>{const p=JSON.parse(pk),v=StarsMP.validatePackage(p);if(!v.ok)return v;return StarsMP.loadWorld(p)||{ok:true};})()");assert.equal(R.ok,true,JSON.stringify(R));
  const D='function days(n){for(let i=0;i<n*2;i++){G.day+=.5;cultureTick(.5);stepFleets(.5);}}days(40)';g.run('G.autoSave=false;'+D);h.run('days(40)');const pick='[G.portals,G.fleets.map(f=>[f.id,f.e,f.sys,f.ships.map(s=>s.c)]),G.emps[1].culture,G.emps.map(e=>e.res),RND_STATE]';assert.deepEqual(J(g,pick),J(h,pick));
  assert.equal(h.run('G.portals.length'),2);assert.equal(h.run(`G.fleets.filter(f=>f.id===${I.k}).length`),1);assert.equal(h.run('K.sys'),I.x);assert.equal(h.run(`G.fleets.some(f=>f.id===${I.p2})`),false);
  const b=runtime({root:ROOT}),d=typeof snap.pkg.save8==='string'?JSON.parse(snap.pkg.save8):snap.pkg.save8;d.portals.push({id:2,a:0,b:1e5,d:0});b.sb.S=JSON.stringify(d);assert.equal(b.run('deserialize(S)'),false);
});
console.log('GEÇEN: '+pass+' KALAN: '+fail);process.exitCode=fail?1:0;
