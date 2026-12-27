'use strict';
/* KÜLTÜR-V3-BOYUTSAL.1 — MP (Node, gerçek mp-core + mirror + misafir dünyası).
   H1 misafir B host'un önizlemesiyle boyutsal teklif verir, host onaylar, tek teslim; H2 sahte durum / liman / kimlik / yük / bedel iz bırakmaz; H3 hediye, karşı teklif, gizlilik ve ayna; H4 paket: yoldaki yük yeni host'ta aynı biter. */
const assert=require('assert/strict'),fs=require('fs'),path=require('path'),crypto=require('crypto');const {runtime}=require('./helpers/runtime');
const ROOT=path.resolve(__dirname,'..');let pass=0,fail=0;
function test(n,fn){try{fn();pass++;console.log('✓ '+n);}catch(e){fail++;console.log('✗ '+n+' — '+String(e&&e.stack||e).slice(0,900));}}
const J=(h,x)=>JSON.parse(h.run('JSON.stringify('+x+')')),read=f=>fs.readFileSync(path.join(ROOT,'research',f),'utf8');
const h=runtime({root:ROOT});let n=0;h.sb.out=[];h.sb.rand=k=>crypto.createHash('sha256').update(String(n++)).digest('hex').slice(0,k*2);
for(const f of ['mp0/mp-core.js','mp6/mirror.js'])h.run(read(f));
h.run(`var MP=StarsMP.createHost({roomId:'kv7',random:rand,send:(c,t)=>out.push([c,t]),kick(){},lobby:{generate(s){const {culture:_c,...d}=CFG;setupGame({...d,...s});G.autoSave=false;return {ok:true}}}});MP.installGuards();MP.setCapacity(4);
  var CFGR=MP.configure({size:'orta',aiCount:5,seed:22,culture:true});for(const [c,e]of [['B',1],['C',3]]){MP.onMessage(c,JSON.stringify({v:1,type:'hello',name:c}));MP.onMessage(c,JSON.stringify({v:1,type:'claim',empire:e}));MP.onMessage(c,JSON.stringify({v:1,type:'ready',value:true}));}
  if(!CFGR.ok||!MP.start().ok)throw Error('start');var seq={},H=G.emps[0],B=G.emps[1],C=G.emps[3];
  for(const id of ['B0','B1','B2','BB0','BB2']){const x=CULTURE_BY_ID.get(id);if(!x)continue;const s=cultureState(B);s.done.push(id);s.in+=x.k;s.out+=x.k;}cultureOpAdd(B,{t:'warp_tek',k:'warp'});
  /* fikstür: B ile H başkentleri 1,8 D uzakta, aralarında hiperyol yok; ticaret anlaşması yok; H ile C birbirini tanımaz */
  for(const e of [H,B,C]){const s=G.sys[e.home];s.planets.find(p=>p.owner===e.id&&p.col).col.b.liman=6;Object.assign(e.res,{min:5000,ene:5000,yiy:5000,ala:5000,tuk:5000,etk:500});e.pact={};
   for(const o of [H,B,C])if(o!==e){if(e===B||o===B){e.contact[o.id]=true;(e.intel||(e.intel={}))[o.id]=2;if(!G.sys[o.home].seen.includes(e.id))G.sys[o.home].seen.push(e.id);}else delete e.contact[o.id];}}
  (G.sys[B.home].built||(G.sys[B.home].built={})).nav_merkez=B.id;G._structAt=-1;
  {const x=new Set([H.home,B.home,C.home]);for(const s of G.sys)s.lanes=x.has(s.id)?[]:s.lanes.filter(i=>!x.has(i));}_cultureD.delete(G.sys);const U=cultureWarpUnit(B);for(const [e,k] of [[H,-1],[C,1]]){const s=G.sys[e.home],b=G.sys[B.home];s.x=b.x+k*1.8*U;s.y=b.y;}
  G.fleets=G.fleets.filter(f=>f.e===0||f.e===1||f.e===3);Commerce.memoReset();updateVision();
  function days(n){for(let i=0;i<n;i++){G.day++;Commerce.tick(1);cultureTick(1);}}
  var mir=i=>StarsMirror.build(i,{cosmeticSeed:1,log:[],news:[]});`);
function cmd(c,x){const k=h.sb.out.length,s=h.run(`seq['${c}']=(seq['${c}']||0)+1`);h.sb.message=JSON.stringify({v:1,type:'cmd',seq:s,cid:'kv7'+c+String(s).padStart(6,'0'),cmd:x});h.run(`MP.onMessage('${c}',message)`);
  return h.sb.out.slice(k).map(([to,t])=>({to,...JSON.parse(t)})).find(m=>m.to===c&&m.type==='result');}
const err=r=>r.status==='ok'?'ok':(r.code||'')+(r.detail?.length?'|'+r.detail.join(' '):'');
const ret=(f,re)=>{const a=h.run('serialize()+RND_STATE+JSON.stringify(MP.snapshot().pkg?.diplomacy||0)'),r=f();assert.match(typeof r==='string'?r:err(r),re);assert.equal(h.run('serialize()+RND_STATE+JSON.stringify(MP.snapshot().pkg?.diplomacy||0)')===a,true,'ret iz bıraktı: '+err(r));};
function guest(i){const g=runtime({root:ROOT});g.sb.S=h.run(`JSON.stringify(mir(${i}))`);g.run('var MP6Stars={S:{on:false,building:true}}');assert.equal(g.run('deserialize(S)'),true,JSON.stringify(g.run('saveLoadReject()')));g.run('MP6Stars.S={on:true}');return g;}   /* gerçek misafirin ilk kurulumu */
const [hh,bh,ch]=J(h,'[H.home,B.home,C.home]'),yuk=(x={})=>({t:'cargo',r:'min',v:50,source:bh,target:hh,dim:true,...x});let OF;
test('H1 · misafir: host önizlemesi mesafe, süre, bedel, kapasite verir; teklif → host onayı → tek yükleme, tek teslim',()=>{
  const a=h.run('serialize()+RND_STATE'),q=cmd('B',{kind:'hdQuote',target:0,source:bh,port:hh,r:'min',v:50});assert.equal(q.status,'ok');assert.equal(h.run('serialize()+RND_STATE')===a,true,'önizleme yazmaz');
  assert.equal(q.extra.why,null);assert.deepEqual([q.extra.ok,Math.round(q.extra.d*100),q.extra.days,q.extra.eta,q.extra.ene,q.extra.normal],[true,180,22,26,41,null]);
  const o=cmd('B',{kind:'offer',to:0,give:[yuk()],want:[]});assert.equal(err(o),'ok');OF=o.extra.offer;const z=J(h,'[B.res.min,B.res.ene,H.res.min]');
  assert.equal(h.run(`(()=>{const r=MP.snapshot().pkg.diplomacy.offers.find(x=>x.id===${OF});return executeDeal({from:r.from,to:r.to,give:r.give,want:r.want,born:r.born,expires:r.expires})})()`),true);
  h.run('days(12)');const v=J(h,'G.commerce.convoys.at(-1)');assert.ok(v.dim>20&&v.t>0&&v.step===0);h.run('days(30)');assert.deepEqual(J(h,'[B.res.min,B.res.ene,H.res.min]').map((x,i)=>x-z[i]),[-50,-41,50]);
  assert.equal(h.run("G.commerce.convoys.filter(v=>v.status==='delivered').length"),1);
});
test('H2 · sahte ya da yetkisiz emir iz bırakmaz: BB2 olmayan C, yabancı çıkış, bilinmeyen liman, bozuk dim, eklenmiş bedel / süre, aşırı yük, karşı taraf adına istek',()=>{
  const of=(c,g,w=[],to=0)=>()=>cmd(c,{kind:'offer',to,give:g,want:w});
  ret(of('C',[yuk({source:ch,target:bh})],[],1),/Boyutsal Lojistik/);ret(of('B',[yuk({source:hh,target:bh})]),/liman/i);ret(of('B',[yuk({source:ch})]),/liman/i);ret(of('B',[yuk({target:ch})]),/liman/i);
  for(const x of [{dim:false},{dim:1},{dim:'true'},{fuel:0},{days:1},{source:undefined,target:undefined},{v:-5},{v:1e9}])ret(of('B',[yuk(x)]),/bad|items|amount|quote|rules|params/i);
  ret(of('B',[],[yuk({source:hh,target:bh})]),/yalnız yükü gönderen/);ret(of('B',[yuk({v:900})]),/kapasite/);ret(of('B',[yuk({v:5}),yuk({r:'ala',v:5})]),/tek yük/);
  ret(()=>cmd('C',{kind:'hdQuote',target:1,source:ch,port:bh,r:'min',v:5}),/no-target/);ret(()=>cmd('B',{kind:'hdQuote',target:0,source:bh,port:ch,r:'min',v:5}),/no-target/);ret(()=>cmd('B',{kind:'hdQuote',target:0,source:bh,port:hh,r:'min',v:5,ene:1}),/bad/);
  ret(()=>cmd('B',{kind:'gift',target:0,r:'min',v:20,dim:true}),/bad/);ret(()=>cmd('B',{kind:'gift',target:0,r:'min',v:20,source:hh,port:bh,dim:true}),/liman/i);
});
test('H3 · hediye ve ayna: misafir hediyesi hat dışı gider; ekran kutusu host yanıtını bekler; üçüncü taraf ne konvoyu ne bedeli görür; C\'nin ekranında seçenek yok',()=>{
  assert.equal(err(cmd('B',{kind:'gift',target:0,r:'ala',v:20,source:bh,port:hh,dim:true})),'ok');h.run('days(10)');
  const m=J(h,'mir(1)').commerce,v=m.convoys.at(-1);assert.equal(v.dim>0,true);assert.equal(m.contracts.at(-1).legs[0].dim,true);
  const c=J(h,'mir(3)');assert.equal(JSON.stringify(c.commerce||{}).includes('dim'),false);assert.equal(JSON.stringify(c).includes('"BB2"'),false);
  const g=guest(1);assert.match(g.run('CommerceUI.hdRoute(G.commerce.convoys.at(-1))'),/hat dışı/);
  const kutu=x=>g.run(`UI.hdHtml(G.emps.find(e=>e.home===${hh}&&e.id),${x},[{t:'cargo',r:'min',v:20}],'deal')`);assert.match(kutu('null'),/EN YAKIN/);assert.match(kutu(`{source:${bh},target:${hh}}`),/Host/);
  assert.equal(guest(3).run(`UI.hdHtml(G.emps[1],null,[{t:'cargo',r:'min',v:20}],'deal')`),'');h.run('days(25)');
  const o=cmd('B',{kind:'offer',to:0,give:[yuk({v:10})],want:[]});assert.equal(err(o),'ok');assert.equal(J(h,'MP.snapshot().pkg.diplomacy.offers').find(r=>r.id===o.extra.offer).give[0].dim,true);
});
test('H4 · paket: yoldaki boyutsal yük yeni host\'ta aynı günde, aynı stokla biter; bozuk konvoy paketi reddedilir',()=>{
  assert.equal(err(cmd('B',{kind:'gift',target:0,r:'tuk',v:20,source:bh,port:hh,dim:true})),'ok');h.run('days(12)');assert.ok(h.run('G.commerce.convoys.at(-1).dim')>0);
  const snap=J(h,'MP.snapshot()');assert.equal(snap.ok,true,JSON.stringify(snap).slice(0,300));const open=p=>{const g=runtime({root:ROOT});g.run(read('mp0/mp-core.js'));g.sb.pk=JSON.stringify(p);g.R=J(g,"(()=>{const p=JSON.parse(pk),v=StarsMP.validatePackage(p);if(!v.ok)return v;return StarsMP.loadWorld(p)||{ok:true};})()");return g;};
  const g=open(snap.pkg);assert.equal(g.R.ok,true);g.run('G.autoSave=false;function days(n){for(let i=0;i<n;i++){G.day++;Commerce.tick(1);cultureTick(1);}}days(40)');h.run('days(40)');
  const pick='[[0,1,3].map(i=>G.emps[i].res),G.commerce,G.emps[1].culture,RND_STATE]';assert.deepEqual(J(g,pick),J(h,pick));assert.equal(h.run('G.commerce.convoys.at(-1).status'),'delivered');
  h.sb.kayit=JSON.stringify(snap.pkg.save8);const b=runtime({root:ROOT}),d=typeof snap.pkg.save8==='string'?JSON.parse(snap.pkg.save8):snap.pkg.save8;d.commerce.convoys.at(-1).dim=1;b.sb.S=JSON.stringify(d);assert.equal(b.run('deserialize(S)'),false);
});
console.log('GEÇEN: '+pass+' KALAN: '+fail);process.exitCode=fail?1:0;
