'use strict';
/* SAHA-UX-ACİL.0 — MP (Node, gerçek mp-core + mirror + misafir dünyası). B = devlet 1, C = devlet 3 uzak insanlar. */
const assert=require('assert/strict'),fs=require('fs'),path=require('path'),crypto=require('crypto');const {runtime}=require('./helpers/runtime');
const ROOT=path.resolve(__dirname,'..');let pass=0,fail=0;
function test(n,fn){try{const r=fn();pass++;console.log('✓ '+n+(r?' '+JSON.stringify(r):''));}catch(e){fail++;console.log('✗ '+n+' — '+String(e&&e.stack||e).slice(0,900));}}
const J=(h,x)=>JSON.parse(h.run('JSON.stringify('+x+')')),read=f=>fs.readFileSync(path.join(ROOT,'research',f),'utf8');
const h=runtime({root:ROOT});let n=0;h.sb.out=[];h.sb.rand=k=>crypto.createHash('sha256').update(String(n++)).digest('hex').slice(0,k*2);
for(const f of ['mp0/mp-core.js','mp6/mirror.js'])h.run(read(f));
h.run(`var MP=StarsMP.createHost({roomId:'ux0',random:rand,send:(c,t)=>out.push([c,t]),kick(){},lobby:{generate(s){const {culture:_c,cultureMul:_m,...d}=CFG;setupGame({...d,...s});G.autoSave=false;return {ok:true}}}});MP.installGuards();MP.setCapacity(4);
  var CFGR=MP.configure({size:'orta',aiCount:5,seed:22,culture:true});for(const [c,e]of [['B',1],['C',3]]){MP.onMessage(c,JSON.stringify({v:1,type:'hello',name:c}));MP.onMessage(c,JSON.stringify({v:1,type:'claim',empire:e}));MP.onMessage(c,JSON.stringify({v:1,type:'ready',value:true}));}
  if(!CFGR.ok||!MP.start().ok)throw Error('start');var seq={},B=G.emps[1],C=G.emps[3],SB=G.sys[B.home],RC=RemoteConstruction;
  for(const e of [B,C]){for(const r of ['min','ene','ala','etk','ara'])e.res[r]=50000;}G.fleets=G.fleets.filter(f=>!(f.ships.some(s=>s.c==='ins')&&[1,3].includes(f.e)));
  var K=structKeys().filter(k=>!STRUCTS[k].mega&&structAllowed(B,SB,k)),mir=i=>StarsMirror.build(i,{cosmeticSeed:1,log:[],news:[]}),adim=n=>{for(let i=0;i<n;i++){G.day+=1;RC.tick();stepFleets(1);structTick(1);}};`);
function cmd(c,x,cid){const k=h.sb.out.length,s=h.run(`seq['${c}']=(seq['${c}']||0)+1`);cid=cid||'ux0'+c+String(s).padStart(6,'0');h.sb.message=JSON.stringify({v:1,type:'cmd',seq:s,cid,cmd:x});h.run(`MP.onMessage('${c}',message)`);return h.sb.out.slice(k).map(([to,t])=>({to,...JSON.parse(t)})).find(m=>m.to===c&&m.type==='result');}
const K=J(h,'K'),SB=h.run('SB.id'),auto=(c,key,cid)=>cmd(c,{kind:'remoteAuto',sys:SB,key,queue:true},cid),is=()=>J(h,'RC.jobs(B).map(t=>[t.key,t.fleet<0,t.state])');
const guest=i=>{const g=runtime({root:ROOT});g.sb.S=h.run(`JSON.stringify(mir(${i}))`);assert.equal(g.run('deserialize(S)'),true,JSON.stringify(g.run('saveLoadReject()')));return g;};
test('M1 · gemi yokken misafir emri sıraya girer; aynı cid ve yeni cid ikinci iş doğurmaz; başkasının sistemine emir yok; bekleyen iş paketle yeni odaya taşınır',()=>{
  const r=auto('B',K[0],'ux0ayni0001');assert.equal(r.status,'ok',JSON.stringify(r));assert.deepEqual([r.extra.fleet,r.extra.queued,r.extra.eta],[-1,true,null]);auto('B',K[0],'ux0ayni0001');const t=auto('B',K[0]);assert.notEqual(t.status,'ok');assert.match(JSON.stringify(t.detail),/zaten/);
  assert.notEqual(auto('C',K[1]).status,'ok');assert.deepEqual(is(),[[K[0],true,'queued']]);
  const s=J(h,'MP.snapshot()');assert.equal(s.ok,true);const g=runtime({root:ROOT});g.sb.S=s.pkg.save8;assert.equal(g.run('deserialize(S)'),true);assert.equal(g.run('RemoteConstruction.pool(G.emps[1]).length'),1);
});
test('M2 · ayna: sıradaki işi yalnız sahibi görür, kendi panelinde tek katalog ve İPTAL çizer; fark (delta) uygulanınca tam ayna ile aynı',()=>{
  const c=h.run('JSON.stringify(mir(3))');assert.equal(JSON.parse(c).construction?.pool,undefined,'C görmez');const a=J(h,'mir(1)');auto('B',K[1]);h.sb.a=a;const d=J(h,`(()=>{const y=JSON.parse(JSON.stringify(mir(1)));return JSON.stringify(StarsMirror.apply(JSON.parse(JSON.stringify(a)),StarsMirror.diff(a,y)))===JSON.stringify(y);})()`);assert.equal(d,true);
  const g=guest(1),o=J(g,`(()=>{const s=G.sys[${SB}];View.selSys=s;View.sel=null;const t=UI.p_sistem();return [RemoteConstruction.pool(G.p).length,(t.match(/data-catalog/g)||[]).length,(t.match(/data-a="remoteCancel" data-x="-1:/g)||[]).length,/build2|remoteBuild|autoBuildQueue/.test(t)];})()`);assert.deepEqual(o,[2,1,2,false]);
});
test('M3 · önizleme (fleet -1) salt okunur; gemi çıkınca host sırayı işletir; bedel bir kez; misafir yalnız kendi işini iptal eder',()=>{
  const s0=h.run('serialize()+RND_STATE'),q=cmd('B',{kind:'remoteQuote',fleet:-1,sys:SB,key:K[2]});assert.equal(q.status,'ok');assert.deepEqual([q.extra.ok,q.extra.fleet],[true,-1]);assert.equal(h.run('serialize()+RND_STATE')===s0,true);
  const id=h.run('RC.pool(B)[1].id');assert.notEqual(cmd('C',{kind:'remoteCancel',fleet:-1,id}).status,'ok');assert.equal(cmd('B',{kind:'remoteCancel',fleet:-1,id}).status,'ok');assert.notEqual(cmd('B',{kind:'remoteCancel',fleet:-1,id}).status,'ok');assert.equal(is().length,1);
  const o=J(h,`(()=>{const k0=B.res.min;newFleet(B,SB.id,[{c:'ins'}]);adim(400);return [SB.built[K[0]]===1,k0-B.res.min===structCost(B,K[0]).min,RC.jobs(B).length];})()`);assert.deepEqual(o,[true,true,0]);
  const p=cmd('B',{kind:'remoteQuote',fleet:-1,sys:SB,key:K[2]}).extra;assert.ok(p.fleet>=0&&p.eta===0);
});
test('M4 · eski istemci komutları (gemi seçerek remoteBuild / struct, queue:false) aynı kapılardan çalışır; olmayan komut alanı reddedilir',()=>{
  const f=h.run("G.fleets.find(f=>f.e===1&&f.ships.some(s=>s.c==='ins')).id"),r=cmd('B',{kind:'remoteBuild',fleet:f,sys:SB,key:K[2]});assert.equal(r.status,'ok',JSON.stringify(r));const b=cmd('B',{kind:'remoteAuto',sys:SB,key:K[3],queue:false});assert.notEqual(b.status,'ok');assert.match(JSON.stringify(b.detail),/meşgul/);
  assert.equal(cmd('B',{kind:'remoteCancel',fleet:f,id:r.extra.id}).status,'ok');assert.equal(cmd('B',{kind:'struct',sys:SB,key:K[2],fleet:f}).status,'ok');assert.notEqual(cmd('B',{kind:'remoteCancel',fleet:-2,id:1}).status,'ok');
});
test('M5 · uzak insana seçilebilir kartı gitmez (1× / 5×, yeniden kurulum); aynada sayaç kurala eşit; tamamlanma bildirimi gider',()=>{
  h.sb.out.length=0;const o=J(h,`(()=>{G.cfg.cultureMul=5;const s=cultureState(B);s.k+=300;s.in+=300;const L=[],f=cultureNote;cultureNote=function(e,k){L.push([e.id,k]);return f.apply(this,arguments);};for(let i=0;i<6;i++){G.day+=30;cultureMonth();}const id=CULTURE_LIVE_IDS.find(id=>cultureQuote(B,id).ok);cultureAdopt(B,id);G.day+=400;cultureTick(1);cultureNote=f;return {L,n:CULTURE_LIVE_IDS.filter(id=>cultureQuote(B,id).ok).length,id};})()`);
  assert.deepEqual(o.L,[[1,'culture-finished:1:'+o.id]]);assert.doesNotMatch(JSON.stringify(h.sb.out),/seçilebilir:/);for(let i=0;i<2;i++)assert.equal(guest(1).run('UI.cultureReady().length'),o.n);
});
console.log(`GEÇEN: ${pass} KALAN: ${fail}`);if(fail)process.exitCode=1;
