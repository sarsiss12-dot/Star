'use strict';
/* KÜLTÜR-V3-KALİTE.2A — MP (Node, gerçek mp-core + mirror + misafir dünyası).
   M1 host ayarı (çarpan) lobi, dünya, ayna ve pakette; M2 misafir önerir, şart değiştirir, bayat / yetkisiz / mükerrer emir iz bırakmaz; M3 gizlilik ve π eşlemesi; M4 paket: açık öneri, revizyon ve makbuz yeni host'ta aynı biter; M5 son adımda bozulan imza yanıtlayana bildirilir. */
const assert=require('assert/strict'),fs=require('fs'),path=require('path'),crypto=require('crypto');const {runtime}=require('./helpers/runtime');
const ROOT=path.resolve(__dirname,'..');let pass=0,fail=0;
function test(n,fn){try{const r=fn();pass++;console.log('✓ '+n+(r?' '+JSON.stringify(r):''));}catch(e){fail++;console.log('✗ '+n+' — '+String(e&&e.stack||e).slice(0,900));}}
const J=(h,x)=>JSON.parse(h.run('JSON.stringify('+x+')')),read=f=>fs.readFileSync(path.join(ROOT,'research',f),'utf8');
const h=runtime({root:ROOT});let n=0;h.sb.out=[];h.sb.rand=k=>crypto.createHash('sha256').update(String(n++)).digest('hex').slice(0,k*2);
for(const f of ['mp0/mp-core.js','mp6/mirror.js'])h.run(read(f));
h.run(`var MP=StarsMP.createHost({roomId:'k2a',random:rand,send:(c,t)=>out.push([c,t]),kick(){},lobby:{generate(s){const {culture:_c,cultureMul:_m,...d}=CFG;setupGame({...d,...s});G.autoSave=false;return {ok:true}}}});MP.installGuards();MP.setCapacity(4);
  var AYAR=[{cultureMul:2},{culture:true,cultureMul:1},{culture:true,cultureMul:4},{culture:true,cultureMul:'2'}].map(x=>MP.configure({size:'orta',aiCount:5,seed:22,...x}).ok);
  var CFGR=MP.configure({size:'orta',aiCount:5,seed:22,culture:true,cultureMul:1.5});for(const [c,e]of [['B',1],['C',3]]){MP.onMessage(c,JSON.stringify({v:1,type:'hello',name:c}));MP.onMessage(c,JSON.stringify({v:1,type:'claim',empire:e}));MP.onMessage(c,JSON.stringify({v:1,type:'ready',value:true}));}
  if(!CFGR.ok||!MP.start().ok)throw Error('start');var seq={},H=G.emps[0],B=G.emps[1],C=G.emps[3],D=G.emps[2];
  for(const id of ['D0','D1','DA0','DA1']){const s=cultureState(B),x=CULTURE_BY_ID.get(id);s.done.push(id);s.in+=x.k;s.out+=x.k;}
  for(const e of [H,B,C,D]){e.res.etk=500;e.pact={};e.nap={};e.war={};e.embargo={};for(const o of [H,B,C,D])if(o!==e){e.contact[o.id]=true;e.rel[o.id]=60;}}delete H.contact[3];delete C.contact[0];H.contact[3]=C.contact[0]=true;
  var mir=i=>StarsMirror.build(i,{cosmeticSeed:1,log:[],news:[]}),u=()=>B.culture.ops.find(w=>w.q).u;`);
function cmd(c,x,cid){const k=h.sb.out.length,s=h.run(`seq['${c}']=(seq['${c}']||0)+1`);cid=cid||'k2a'+c+String(s).padStart(6,'0');h.sb.message=JSON.stringify({v:1,type:'cmd',seq:s,cid,cmd:x});h.run(`MP.onMessage('${c}',message)`);
  return h.sb.out.slice(k).map(([to,t])=>({to,...JSON.parse(t)})).find(m=>m.to===c&&m.type==='result');}
const err=r=>r.status==='ok'?'ok':(r.code||'')+(r.detail?.length?'|'+r.detail.join(' '):'');
const op=(c,name,...args)=>err(cmd(c,{kind:'cultureOp',op:name,args}));
const ret=(f,re)=>{const a=h.run('serialize()+RND_STATE'),r=f();assert.match(r,re);assert.equal(h.run('serialize()+RND_STATE')===a,true,'ret iz bıraktı: '+r);};
function guest(i){const g=runtime({root:ROOT});g.sb.S=h.run(`JSON.stringify(mir(${i}))`);assert.equal(g.run('deserialize(S)'),true,JSON.stringify(g.run('saveLoadReject()')));g.run('var MP6Stars={S:{on:true}}');return g;}
const paket=f=>{const s=J(h,'MP.snapshot()');assert.equal(s.ok,true,JSON.stringify(s).slice(0,300));const g=runtime({root:ROOT});g.run(read('mp0/mp-core.js'));g.sb.pk=JSON.stringify(s.pkg);return [g,s.pkg];};

test('M1 · çarpanı yalnız host ayarlar; dünyada, misafir aynasında ve pakette aynıdır; geçersiz ayar reddedilir; oyun içi misafir emri değiştiremez',()=>{
  assert.deepEqual(J(h,'AYAR'),[false,false,false,false]);assert.equal(h.run('G.cfg.cultureMul'),1.5);for(const i of [1,3]){const g=guest(i);assert.equal(g.run('cultureMulOf(G.cfg)'),1.5);assert.equal(g.run('cultureIncome(G.p).total'),h.run(`cultureIncome(G.emps[${i}]).total`));}
  ret(()=>err(cmd('B',{kind:'culture',node:'D1',rev:0,cultureMul:5})),/bad|param|key/);ret(()=>err(cmd('B',{kind:'configure',cultureMul:5})),/./);
  const [g,p]=paket();assert.equal(J(g,'StarsMP.validatePackage(JSON.parse(pk)).ok'),true);assert.equal(p.session.settings?.cultureMul,1.5);
  h.run('cultureMonth()');const k=h.run('B.culture.k');assert.equal(k*4,Math.round(k*4));assert.equal(guest(1).run('G.p.culture.k'),k);return {k};
});
test('M2 · misafir B önerir ve şartı değiştirir; eski onay düşer; bayat, yetkisiz, mükerrer ve bozuk emir iz bırakmaz',()=>{
  assert.equal(op('B','gundem','nap',0,3),'ok');const u=h.run('u()');assert.equal(op('C','yanit',1,u,1),'ok');ret(()=>op('C','revize',u,0,'pact',0,3),/açık değil/);ret(()=>op('C','geri_cek',u),/açık değil/);
  /* aynı cid iki kez: tek değişiklik */
  const x={kind:'cultureOp',op:'revize',args:[u,0,'pact',0,3]};assert.equal(cmd('B',x,'k2a-cift-01').status,'ok');const a=h.run('serialize()');cmd('B',x,'k2a-cift-01');assert.equal(h.run('serialize()'),a);assert.deepEqual(J(h,'[B.culture.ops[0].rev,B.culture.ops[0].q]'),[1,[0,0]]);
  ret(()=>op('B','revize',u,0,'nap',0,3),/Şartlar değişti/);ret(()=>op('C','yanit',1,u,1),/Şartlar değişti/);ret(()=>op('C','yanit',1,u,1,0),/Şartlar değişti/);ret(()=>op('C','yanit',1,u,1,'x'),/engine|bad/);ret(()=>op('B','revize',u,1,'nap',0,2),/başka taraf/);ret(()=>op('B','revize',u,1,'nap',0,3,1,1,1,1),/bad|param/);
  assert.equal(op('C','yanit',1,u,1,1),'ok');ret(()=>op('C','yanit',1,u,1,1),/açık değil/);
});
test('M3 · misafir ekranı: kendi önerisini π kimliğiyle değiştirir; imzacı revizyonu görür; üçüncü ve yabancı hiçbir alan almaz; makbuz yalnız kendi aynasında',()=>{
  const g=guest(1),w=J(g,'cultureOps(G.p)[0]');assert.deepEqual([w.p,w.rev],[[1,3],1]);assert.match(g.run('UI.openCulture("D1"),UI.cultureOpsHtml("D1")')+'',/geri_cek:/);
  g.run('UI.cultureState().edit=cultureOps(G.p)[0].u');const t=g.run('UI.cultureEditHtml(G.p,cultureOps(G.p)[0])'),m=t.match(/revize:([^"]+)"/);assert.ok(m,t.slice(0,300));const args=m[1].split(':');assert.deepEqual(args.slice(-2),['1','3']);
  /* misafirin yerel kimlikleri emir sarmalayıcısındaki emp kuralıyla çevrilir: 1 → host 0 */
  const real=[1,0,2,3],kimlik=J(g,`${JSON.stringify(args.map(v=>/^\d+$/.test(v)?+v:v))}.map((v,i,a)=>!!CULTURE_OPS.revize.emp(i,a,G.p))`);assert.deepEqual(kimlik,[false,false,false,true,true]);const ra=args.map(v=>/^\d+$/.test(v)?+v:v).map((v,i)=>kimlik[i]?real[v]:v);assert.equal(op('B','revize',...ra),'ok');assert.equal(op('B','revize',ra[0],2,'pact',0,3),'ok');
  const q=J(guest(3),'cultureAsks(G.p)');assert.equal(q[0].rev,3);assert.match(guest(3).run('UI.cultureAsksHtml()'),new RegExp('yanit:'+q[0].by+':'+q[0].u+':1:3'));
  assert.equal(op('C','yanit',1,ra[0],1,3),'ok');assert.equal(h.run(`cultureCommand(H,'yanit',[1,${ra[0]},1,3]).ok`),true);assert.equal(h.run('!!(B.pact[0]&&B.pact[3])'),true);
  const r1=J(guest(1),'G.p.culture.rc');assert.deepEqual(r1.map(r=>[r.t,r.p,r.s,r.rev]),[['gundem',[1,3],'imza',3]]);for(const i of [0,3]){const x=J(h,`mir(${i||3})`);assert.equal(JSON.stringify(x.emps.slice(1)).includes('"rc"')||!!x.emps[0].culture?.rc,false);}
  ret(()=>op('C','yanit',1,ra[0],1,3),/açık değil: imzalandı/);
});
test('M4 · paket: açık öneri, revizyon ve makbuz yeni host\'ta aynı devam eder; bozuk çarpan paketi reddedilir',()=>{
  h.run('for(const e of [H,B,C])e.pact={}');assert.equal(op('B','gundem','nap',0,3),'ok');const u=h.run('u()');assert.equal(op('B','revize',u,0,'pact',0,3),'ok');assert.equal(op('C','yanit',1,u,1,1),'ok');
  const [g,p]=paket();assert.equal(J(g,'(()=>{const p=JSON.parse(pk),v=StarsMP.validatePackage(p);if(!v.ok)return v;StarsMP.loadWorld(p);return {ok:true};})()').ok,true);const son=`(()=>{const r=cultureCommand(G.emps[0],'yanit',[1,${u},1,1]);return [r.ok,G.emps[1].culture,G.emps.slice(0,4).map(e=>[e.res,e.pact]),RND_STATE];})()`;assert.deepEqual(J(g,son),J(h,son));assert.equal(h.run('B.culture.rc.at(-1).s'),'imza');
  const x=JSON.parse(g.sb.pk);x.session.settings.cultureMul=3;g.sb.pk=JSON.stringify(x);assert.equal(J(g,'StarsMP.validatePackage(JSON.parse(pk)).ok'),false);
});
test('M5 · imza son adımda bozulursa dünya geri alınır; yanıtlayan misafir nedenini sonuçta öğrenir',()=>{
  assert.equal(op('B','guvence_oner',0,3),'ok');const u=h.run('u()');assert.equal(h.run(`cultureCommand(H,'yanit',[1,${u},1]).ok`),true);h.run('H.res.etk=3');const e=J(h,'[H,B,C].map(o=>o.res.etk)'),r=cmd('C',{kind:'cultureOp',op:'yanit',args:[1,u,1]});
  assert.equal(r.status,'ok');assert.match(r.extra?.note||'',/İmzalanamadı/);assert.deepEqual(J(h,'[H,B,C].map(o=>o.res.etk)'),e);assert.equal(h.run('B.culture.rc.at(-1).s'),'bozuk');return {not:r.extra.note};
});
console.log('GEÇEN: '+pass+' KALAN: '+fail);process.exitCode=fail?1:0;
