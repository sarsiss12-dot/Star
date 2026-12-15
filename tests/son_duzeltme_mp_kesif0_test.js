'use strict';
/* SON-DÜZELTME-MP-KESIF0 P3 — host kayıt yüklemesi uzak insanların kalıcı keşif belleğini (seen / nativeChart / mapHabitats / mapOwners)
   değiştirmez. Kontrollü küçük dünya (ulu/9 tohum 11, host 0 + B=1 + C=3; doğal kampanya değil). Gerçek yükleme yolları:
   aynı sayfa (önceki odanın installGuards'ı kurulu) ve yeni sayfa (mp1-host.js sırası). K0 mp-core git 35b9c578 (ya da STARS_K0_MPCORE).
   STARS_ROOT=<aday kök>. K0'da K1/K2/K5 FAIL beklenir. */
const assert=require('node:assert/strict'),fs=require('node:fs'),path=require('node:path'),crypto=require('node:crypto'),cp=require('node:child_process');
const {runtime}=require('./helpers/runtime');
const ROOT=process.env.STARS_ROOT?path.resolve(process.env.STARS_ROOT):path.resolve(__dirname,'..');
const CAND=fs.readFileSync(path.join(ROOT,'research/mp0/mp-core.js'),'utf8');
const K0=process.env.STARS_K0_MPCORE?fs.readFileSync(process.env.STARS_K0_MPCORE,'utf8'):
 cp.execFileSync('git',['show','35b9c578bc4d7d2b592cb57a3d79c5ea250c4796:research/mp0/mp-core.js'],{cwd:path.resolve(__dirname,'..'),encoding:'utf8',maxBuffer:64<<20});
const MIRROR=fs.readFileSync(path.join(ROOT,'research/mp6/mirror.js'),'utf8');
const HALF='(function(){const m=Math.floor(G.day/30);G.day+=.5;dailyTick(.5);structTick(.5);colonyBuildTick(.5);autoExploreTick();if(Math.floor(G.day/30)>m)monthTick();})()';
let pass=0,fail=0;
function test(n,fn){try{const r=fn();pass++;console.log('✓ '+n+(r?' · '+JSON.stringify(r):''));}catch(e){fail++;console.log('✗ '+n+' — '+String(e&&e.message||e).split('\n')[0]);}}
const sha=s=>crypto.createHash('sha256').update(s).digest('hex').slice(0,16);
function page(core=CAND){const h=runtime({root:ROOT});let n=0;h.sb.rand=k=>crypto.createHash('sha256').update('r'+(n++)).digest('hex').slice(0,k*2);h.run(core);h.run(MIRROR);return h;}
const OPT=`{roomId:'kesif',random:rand,send(){},kick(){},lobby:{generate(s){setupGame({...CFG,...s});G.autoSave=false;return {ok:true}}}}`;
function startRoom(h){h.run(`var MP=StarsMP.createHost(${OPT});MP.installGuards();MP.setCapacity(3);MP.configure({size:'ulu',aiCount:9,seed:11});
 for(const [c,e] of [['B',1],['C',3]]){MP.onMessage(c,JSON.stringify({v:1,type:'hello',name:c}));MP.onMessage(c,JSON.stringify({v:1,type:'claim',empire:e}));MP.onMessage(c,JSON.stringify({v:1,type:'ready',value:true}));}
 if(!MP.start().ok)throw Error('start');G.autoSave=false;G.speed=0;`);}
const resume=(h,pkg)=>{h.sb.PKG=pkg;const r=JSON.parse(h.run('JSON.stringify(StarsMP.loadWorld(PKG))'));assert.equal(r.ok,true,'loadWorld');
 h.run(`var MP=StarsMP.createHost({...${OPT},resume:PKG});MP.installGuards();MP.resumeStart();G.autoSave=false;G.speed=0;`);return h.run('serialize()');};
const loadOnly=(h,pkg)=>{h.sb.PKG=pkg;h.run('StarsMP.loadWorld(PKG)');return h.run('serialize()');};
const snap=h=>{const s=JSON.parse(h.run('JSON.stringify(MP.snapshot({name:"kesif"}))'));assert.equal(s.ok,true,'snapshot');return s.pkg;};
const mem=h=>h.run(`JSON.stringify([1,3].map(id=>[G.sys.filter(s=>s.seen.includes(id)).map(s=>s.id),G.sys.filter(s=>s.nativeChart&&s.nativeChart.includes(id)).map(s=>s.id),G.emps[id].mapHabitats||{},G.emps[id].mapOwners||{}]))`);
/* Fikstür: 60 yarım gün (aylık gözlem yazıldı) → B filosu iki sıçrama → ay ortası varış (C'de bu anda yeni görünen ama kayıtlı olmayan sistem var) */
function world(core,extra=''){const h=page(core);startRoom(h);for(let i=0;i<60;i++)h.run(HALF);if(extra)h.run(extra);
 h.run(`(()=>{for(const f of G.fleets){if(f.e!==1||f.sys<0||f.mv||!f.ships.length)continue;for(const y of G.sys[f.sys].lanes)for(const z of G.sys[y].lanes)if(z!==f.sys&&orderMove(f,z)){globalThis.__mv={f:f.id,to:z};return;}}})()`);
 for(let k=0;k<40;k++){h.run(HALF);if(h.run('(()=>{const f=G.fleets.find(f=>f.id===__mv.f);return !!f&&f.sys===__mv.to&&!f.mv;})()'))break;}
 assert.equal(h.run('G.day%30!==0'),true,'ay ortası');return h;}
const fresh=h=>JSON.parse(h.run(`JSON.stringify([1,3].map(id=>[...humanVisionContext(G.emps[id]).known].filter(s=>!G.sys[s].seen.includes(id)).length))`));
test('K1 · aynı sayfada gerçek yükleme (loadWorld → devam odası → resumeStart) ve tekrar yükleme: Save8 N = R = R2, RNG eşit',()=>{
 const A=world();const nf=fresh(A),pkg=snap(A),N=pkg.save8,rng=A.run('RND_STATE');
 const R=resume(A,pkg);assert.equal(sha(R),sha(N),'R');assert.equal(A.run('RND_STATE'),rng);
 const pkg2=snap(A),R2=loadOnly(A,pkg2);assert.equal(sha(R2),sha(N),'R2');return {day:A.run('G.day'),newlyVisible:nf,save8:sha(N)};});
test('K2 · koruma kuruluyken doğrudan updateVision(false): uzak insan belleği değişmez; updateVision() / (true) gerçek gözlem olarak yazar',()=>{
 const A=world();const m0=mem(A),s0=sha(A.run('serialize()'));A.run('updateVision(false)');assert.equal(mem(A),m0,'false yazdı');assert.equal(sha(A.run('serialize()')),s0);
 A.run('updateVision()');const m1=mem(A);assert.notEqual(m1,m0,'argümansız gözlem yazmadı');
 return {grew:JSON.parse(m1).map((x,i)=>x[0].length-JSON.parse(m0)[i][0].length)};});
test('K3 · yeni sayfa (mp1-host sırası) ile aynı sayfa yüklemesi sonrası 70 yarım gün (aylık gözlem dahil) her adım Save8 + RNG eşit',()=>{
 const A=world(),pkg=snap(A),F=page();resume(A,pkg);resume(F,pkg);let k=0;
 for(;k<70;k++){A.run(HALF);F.run(HALF);assert.equal(sha(A.run('serialize()')),sha(F.run('serialize()')),'yarım gün '+(k+1));assert.equal(A.run('RND_STATE'),F.run('RND_STATE'));}
 return {half:k,day:A.run('G.day')};});
test('K4 · iki uzak insanın (B, C) yetkili ayna / görünümü yükleme yolundan bağımsız (aynı sayfa = yeni sayfa) ve B ≠ C',()=>{
 const A=world(),pkg=snap(A),F=page();resume(A,pkg);resume(F,pkg);
 const v=(h,id)=>sha(h.run(`JSON.stringify(StarsMirror.build(${id},{cosmeticSeed:7,log:[],news:[]}))`))+':'+sha(h.run(`JSON.stringify(MP.viewFor(G.emps[${id}]))`));
 assert.equal(v(A,1),v(F,1));assert.equal(v(A,3),v(F,3));assert.notEqual(v(A,1),v(A,3));
 const before=sha(A.run('serialize()')),r=A.run('RND_STATE');A.run('MP.publish();MP.publishTo(MP.state.players.get([...MP.state.players.keys()].find(k=>k!=="host")),MP.state.worldRevision);');
 assert.equal(sha(A.run('serialize()')),before,'yayın / resync Save8');assert.equal(A.run('RND_STATE'),r);});
test('K5 · Sensör Dizisi (+3) ve görüş paylaşımı (3 ← 1) açıkken aynı sayfa yüklemesi N = R; paylaşım iptali yükleme yolunda bellek açmaz',()=>{
 const extra=`{const s=G.sys.find(s=>s.owner===1&&!s.nebulaS);s.built={...(s.built||{}),sensor:1};G.emps[3].visionFrom=G.emps[3].visionFrom||{};G.emps[3].visionFrom[1]=true;G.emps[3].war[1]=false;G.emps[1].war[3]=false;}`;
 const A=world(CAND,extra),pkg=snap(A),N=pkg.save8;assert.equal(sha(resume(A,pkg)),sha(N),'paylaşım açık');
 A.run('delete G.emps[3].visionFrom[1];');for(let i=0;i<3;i++)A.run(HALF);const pkg2=snap(A);const B=world(CAND,extra);assert.equal(sha(resume(B,pkg2)),sha(pkg2.save8),'iptal sonrası');
 return {sensorShare:true};});
test('K6 · gerçek aylık gözlem K0 ile aynı: aynı fikstürde K0 mp-core ↔ aday 70 yarım gün (ay sınırı dahil) her adım Save8 + RNG eşit',()=>{
 const a=world(K0),b=world(CAND);let k=0;for(;k<70;k++){a.run(HALF);b.run(HALF);assert.equal(sha(a.run('serialize()')),sha(b.run('serialize()')),'yarım gün '+(k+1));assert.equal(a.run('RND_STATE'),b.run('RND_STATE'));}
 return {half:k};});
test('K7 · tek oyunculu / host: MP koruması olmadan kayıt → yükleme kalıcı keşfi değiştirmez (motor davranışı aynen)',()=>{
 const h=runtime({root:ROOT});h.run('setupGame({...CFG,size:"ulu",aiCount:9,seed:11});G.autoSave=false;G.speed=0;');for(let i=0;i<75;i++)h.run(HALF);
 const s=h.run('serialize()');const r=runtime({root:ROOT});r.sb.S=s;assert.equal(r.run('deserialize(S)'),true);assert.equal(sha(r.run('serialize()')),sha(s));});
console.log('GEÇEN: '+pass+' KALAN: '+fail);process.exitCode=fail?1:0;
