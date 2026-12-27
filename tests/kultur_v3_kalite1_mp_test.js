'use strict';
/* KÜLTÜR-V3-KALİTE.1 — MP (Node, gerçek mp-core + mirror + misafir dünyası).
   K1 misafir B imtiyaz önerir, yalnız liman sahibi onaylar; K2 üç insanlı aracılık, yetkisiz / bayat / sahte emir iz bırakmaz; K3 gizlilik ve ayna; K4 paket: yoldaki alım ve depo yeni host'ta aynı biter. */
const assert=require('assert/strict'),fs=require('fs'),path=require('path'),crypto=require('crypto');const {runtime}=require('./helpers/runtime');
const ROOT=path.resolve(__dirname,'..');let pass=0,fail=0;
function test(n,fn){try{fn();pass++;console.log('✓ '+n);}catch(e){fail++;console.log('✗ '+n+' — '+String(e&&e.stack||e).slice(0,900));}}
const J=(h,x)=>JSON.parse(h.run('JSON.stringify('+x+')')),read=f=>fs.readFileSync(path.join(ROOT,'research',f),'utf8');
const h=runtime({root:ROOT});let n=0;h.sb.out=[];h.sb.rand=k=>crypto.createHash('sha256').update(String(n++)).digest('hex').slice(0,k*2);
for(const f of ['mp0/mp-core.js','mp6/mirror.js'])h.run(read(f));
h.run(`var MP=StarsMP.createHost({roomId:'kv6',random:rand,send:(c,t)=>out.push([c,t]),kick(){},lobby:{generate(s){const {culture:_c,...d}=CFG;setupGame({...d,...s});G.autoSave=false;return {ok:true}}}});MP.installGuards();MP.setCapacity(4);
  var CFGR=MP.configure({size:'orta',aiCount:5,seed:22,culture:true});for(const [c,e]of [['B',1],['C',3]]){MP.onMessage(c,JSON.stringify({v:1,type:'hello',name:c}));MP.onMessage(c,JSON.stringify({v:1,type:'claim',empire:e}));MP.onMessage(c,JSON.stringify({v:1,type:'ready',value:true}));}
  if(!CFGR.ok||!MP.start().ok)throw Error('start');var seq={},H=G.emps[0],B=G.emps[1],C=G.emps[3];
  for(const id of ['E0','E1','ET0','ET1','ET2']){const s=cultureState(B),x=CULTURE_BY_ID.get(id);s.done.push(id);s.in+=x.k;s.out+=x.k;}
  /* fikstür: üç başkent komşu ve limanlı, ticaret anlaşması yok; host ile C birbirini tanımaz */
  for(const e of [H,B,C]){const s=G.sys[e.home];s.planets.find(p=>p.owner===e.id&&p.col).col.b.liman=6;Object.assign(e.res,{min:5000,ene:5000,yiy:5000,ala:5000,tuk:5000,etk:500});e.pact={};
   for(const o of [H,B,C])if(o!==e){if(e===B||o===B){e.contact[o.id]=true;if(!G.sys[o.home].seen.includes(e.id))G.sys[o.home].seen.push(e.id);const t=G.sys[o.home];if(!s.lanes.includes(t.id))s.lanes=[...s.lanes,t.id];t.x=s.x+60*(o.id-e.id);t.y=s.y;}else delete e.contact[o.id];}}
  Commerce.memoReset();var F0=newFleet(B,H.home,[{c:'tem',h:1}],'T0').id,F3=newFleet(B,C.home,[{c:'tem',h:1}],'T3').id;updateVision();
  function days(n){for(let i=0;i<n;i++){G.day++;Commerce.tick(1);cultureTick(1);}}
  function sure(a,b){const l=(r,x,y)=>({t:'freight',r,v:5,source:x.home,target:y.home,every:30,months:3});return pure(()=>{const q=dealQuote({from:a.id,to:b.id,give:[l('min',a,b)],want:[l('yiy',b,a)]});return q.ok?null:q.reasons[0]||'red';});}
  function pure(f){return aiWithPreservedPowerCache(f);}
  var mir=i=>StarsMirror.build(i,{cosmeticSeed:1,log:[],news:[]});`);
function cmd(c,x){const k=h.sb.out.length,s=h.run(`seq['${c}']=(seq['${c}']||0)+1`);h.sb.message=JSON.stringify({v:1,type:'cmd',seq:s,cid:'kv6'+c+String(s).padStart(6,'0'),cmd:x});h.run(`MP.onMessage('${c}',message)`);
  return h.sb.out.slice(k).map(([to,t])=>({to,...JSON.parse(t)})).find(m=>m.to===c&&m.type==='result');}
const err=r=>r.status==='ok'?'ok':(r.code||'')+(r.detail?.length?'|'+r.detail.join(' '):'');
const op=(c,name,...args)=>err(cmd(c,{kind:'cultureOp',op:name,args}));
const ret=(f,re)=>{const a=h.run('serialize()+RND_STATE'),r=f();assert.match(r,re);assert.equal(h.run('serialize()+RND_STATE')===a,true,'ret iz bıraktı: '+r);};
function guest(i){const g=runtime({root:ROOT});g.sb.S=h.run(`JSON.stringify(mir(${i}))`);assert.equal(g.run('deserialize(S)'),true,JSON.stringify(g.run('saveLoadReject()')));g.run('var MP6Stars={S:{on:true}}');return g;}
const home=J(h,'[H.home,B.home,C.home]');let LA,LC;
test('K1 · misafir ticaret anlaşması olmadan imtiyaz önerir; yalnız liman sahibi onaylar; yetkisiz ve bozuk emir iz bırakmaz',()=>{
  const [F0,F3]=J(h,'[F0,F3]');assert.equal(h.run('Commerce.pairBlock(B,H)[0]'),'pactMissing');
  for(const a of [[F0,home[1],7],[F0,home[2],5],[F0,home[1]],[999999,home[1],5]])ret(()=>op('B','temsil',...a),/engine|bad-params/);ret(()=>op('C','temsil',F0,home[1],5),/engine/);
  const g=guest(1),row=J(g,`CULTURE_OPS.temsil.opts(G.p,CULTURE_OPS.temsil.groups?.(G.p)?.[0]?.[1]||[])`);assert.ok(row.length>0);
  assert.equal(op('B','temsil',F0,home[1],5),'ok');assert.equal(op('B','temsil',F3,home[1],5),'ok');
  const u=J(h,"B.culture.ops.filter(w=>w.t==='temsil').map(w=>w.u)");ret(()=>op('C','yanit',1,u[0],1),/açık değil/);
  const c=guest(3);assert.match(c.run('UI.cultureAsksHtml()'),/liman ücreti/);
  assert.equal(op('C','yanit',1,u[1],1),'ok');assert.equal(h.run(`cultureCommand(H,'yanit',[1,${u[0]},1]).ok`),true);
  [LA,LC]=J(h,"[0,3].map(e=>cultureOps(B,'kira').find(w=>w.e===e).u)");assert.equal(h.run('sure(H,B)'),null);
  assert.equal(h.run('!!(H.pact?.[1]||H.pact?.[3]||B.pact?.[0])'),false);assert.equal(h.run('sure(H,C)!==null'),true);
});
test('K2 · aracılık: misafir B önerir, host satıcı ve misafir C alıcı ayrı onaylar; ekran satırı host\'ta geçerlidir; üçüncü tarafa ve C\'ye satıcının fiyatı gitmez',()=>{
  assert.equal(op('B','heyet',LA),'ok');const hu=h.run("cultureAsks(H)[0].u");assert.equal(h.run(`cultureCommand(H,'yanit',[1,${hu},1]).ok`),true);
  const g=guest(1),grp=J(g,'CULTURE_OPS.araci_oner.groups(G.p)').find(x=>x[1][0]===LA&&x[1][2]==='yiy');assert.ok(grp);const row=J(g,`CULTURE_OPS.araci_oner.opts(G.p,${JSON.stringify(grp[1])})`)[0];assert.ok(row);
  const args=[...grp[1],...row[1]];ret(()=>op('C','araci_oner',...args),/engine/);ret(()=>op('B','araci_oner',...args.slice(0,5),args[5]+9000),/engine|bad-params/);
  assert.equal(op('B','araci_oner',...args),'ok');const u=h.run("B.culture.ops.find(w=>w.t==='araci_oner').u");
  const cg=guest(3),t=cg.run('UI.cultureAsksHtml()');assert.match(t,/tanımadığın bir devlet/);assert.equal(t.includes(h.run('H.name')),false);assert.equal(t.includes(args[4]+' Enerji'),false);
  assert.equal(op('C','yanit',1,u,1),'ok');assert.equal(h.run("cultureOps(B,'araci').length"),0);ret(()=>op('C','yanit',1,u,1),/açık değil/);assert.equal(h.run(`cultureCommand(H,'yanit',[1,${u},1]).ok`),true);assert.equal(h.run("cultureOps(B,'araci').length"),1);
  h.sb.ARGS=args;return args;
});
test('K3 · gerçek teslim: mal toplamı sabit, tek teslim; ayna yalnız taraflara; tanınmayan satıcı C\'ye açılmaz',()=>{
  const sum=()=>J(h,"[H,B,C].reduce((s,e)=>s+e.res.yiy,0)+cultureOps(B,'araci').reduce((s,w)=>s+w.d,0)+G.commerce.convoys.filter(v=>!Commerce.terminal(v)&&v.r==='yiy').reduce((s,v)=>s+v.loaded,0)"),a=sum(),c0=h.run('C.res.yiy');
  h.run("for(let i=0;i<80&&!G.commerce.convoys.some(v=>v.status==='delivered'&&v.to===3);i++)days(1)");assert.ok(Math.abs(sum()-a)<1e-6);assert.equal(h.run('C.res.yiy')-c0,h.sb.ARGS[3]);
  const im=J(h,'mir(3)').commerce.contracts.find(c=>c.imt);assert.equal(im.imt[0],1);const m0=J(h,'mir(1)').commerce.contracts.filter(c=>c.imt);assert.ok(m0.length>=2&&m0.every(c=>c.imt[0]===0));
  const cg=guest(3),hosted=J(cg,'cultureHosted(G.p)');assert.equal(hosted.length,2);assert.equal(JSON.stringify(J(h,'mir(3)').emps.slice(1)).includes('araci'),false);assert.match(cg.run('UI.cultureAsksHtml()'),/Çekil/);
  const raw=JSON.stringify(J(h,'mir(3)'));assert.equal(raw.includes(h.run('H.name')),false,'tanınmayan satıcının adı aynada yok');
});
test('K4 · paket: depo ve yoldaki yükle yeni host aynı sonucu verir; C çekilince depo B stoğuna bir kez döner',()=>{
  h.run("for(let i=0;i<60&&!(cultureOps(B,'araci')[0].d>0&&cultureOps(B,'araci')[0].x!==undefined);i++)days(1)");assert.ok(h.run("cultureOps(B,'araci')[0].d")>0);
  const snap=J(h,'MP.snapshot()');assert.equal(snap.ok,true,JSON.stringify(snap).slice(0,300));const g=runtime({root:ROOT});g.run(read('mp0/mp-core.js'));g.sb.pk=JSON.stringify(snap.pkg);assert.equal(J(g,'(()=>{const p=JSON.parse(pk),v=StarsMP.validatePackage(p);if(!v.ok)return v;StarsMP.loadWorld(p);return {ok:true};})()').ok,true);
  g.run('G.autoSave=false;function days(n){for(let i=0;i<n;i++){G.day++;Commerce.tick(1);cultureTick(1);}}days(70)');h.run('days(70)');
  const pick='[[0,1,3].map(i=>G.emps[i].res),G.commerce,G.emps[1].culture,RND_STATE]';assert.deepEqual(J(g,pick),J(h,pick));
  h.run("for(let i=0;i<60&&!cultureOps(B,'araci')[0].d;i++)days(1)");const [d,y,u]=J(h,"[cultureOps(B,'araci')[0].d,B.res.yiy,cultureOps(B,'araci')[0].u]");assert.ok(d>0);
  assert.equal(op('C','kira_red',1,u),'ok');assert.equal(h.run('B.res.yiy')-y,d);assert.equal(h.run("cultureOps(B,'araci').length"),0);ret(()=>op('C','kira_red',1,u),/yok|engine/);assert.equal(h.run("cultureOps(B,'kira').length"),2);
});
console.log('GEÇEN: '+pass+' KALAN: '+fail);process.exitCode=fail?1:0;
