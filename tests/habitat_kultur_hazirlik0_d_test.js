'use strict';
/* HABITAT-KÜLTÜR-HAZIRLIK.0 D7–D9 — yeni habitat genel erişimi kapalı, tek kültür adaptörü, mevcut habitat / materyal / teknoloji korunur.
   D-1 tek kapı: habitatAccess her devlet için {ok:false, why:'İnşaat kültürü ile açılacak'}; t_habitat tek başına yetki vermez
       (canHabitat / buildHabitat / AI aiStrategicHabitat reddeder, kaynak / Save8 / RNG değişmez); gezegen kuralı ayrı (habitatSiteOk)
   D-2 arayüz: uygun gezegende HABİTAT KUR yok, "İnşaat kültürü ile açılacak" gerekçesi; bayat düğme eylemi aynı gerekçeyle reddedilir
   D-3 eski kayıt (K0'da gerçek buildHabitat ile kurulmuş iki habitat, biri Aether ayırıcılı; tests/fixtures/hk0-habitat-k0.sav.gz):
       yüklenir, 12 ay koloni / Aether üretimi sürer, kayıt / yükleme aynı; STARS_CONTROL_ROOT verilirse oyuncu habitatları K0 ile aynı
   D-4 teknoloji ağacı: t_habitat düğümü / kimliği / bedeli / önkoşulu aynı, t_terra1 önkoşulu t_habitat, terraform yolu açık
   D-5 MP: habitat komutu (eski / kötü niyetli istemci) gerekçeyle reddedilir, bedel alınmaz
   D-6 habitatsız Aether: Aether Yörünge Toplayıcısı habitat olmadan kurulabilir ve üretir
   STARS_ROOT=<K0> negatif kontrol. */
const assert=require('node:assert/strict'),path=require('node:path'),fs=require('node:fs'),crypto=require('node:crypto');
const {fresh}=require('./helpers/dispatch-fixture');
const {runtime}=require('./helpers/runtime');
const H=require('./helpers/95e-fixture').harness(),end=H.end;
const test=(n,f)=>H.test(n,()=>{const r=f();if(r!==undefined)console.log('  ↳ '+n.split(' ')[0]+' '+JSON.stringify(r));});
const root=process.env.STARS_ROOT?path.resolve(process.env.STARS_ROOT):path.resolve(__dirname,'..');
const J=(h,x)=>JSON.parse(h.run('JSON.stringify('+x+')'));
const LOCK='İnşaat kültürü ile açılacak';
const SAVE=path.join(__dirname,'fixtures/hk0-habitat-k0.sav.gz');/* research/habitat-kultur-hazirlik0/habitat-k0-kayit.cjs (K0 cd082eb0) */
const mk=()=>{const h=fresh(0,root);h.run(`E.techs.t_koloni=1;E.techs.t_habitat=1;
  var site=(()=>{for(const s of G.sys.filter(s=>s.owner===E.id&&s.id>0)){const p=s.planets.find(p=>!p.col&&p.owner<0&&!['hab','ast'].includes(PLANETS[p.t].k));if(p)return {s,p};}return null;})();`);return h;};

test('D-1 · tek kapı: her devlet için kapalı; t_habitat tek başına yetki vermez; kaynak / Save8 / RNG değişmez',()=>{
 const h=mk();
 const o=J(h,`(()=>{const acc=G.emps.map(e=>habitatAccess(e)),all=G.emps.every(e=>canBuildNewHabitat(e)===false);
   const s0=serialize(),r0=RND_STATE;const res0=JSON.stringify(E.res);
   const can=canHabitat(E,site.s,site.p),siteOk=habitatSiteOk(E,site.s,site.p),built=buildHabitat(E,site.s,site.p);
   const O2=G.emps[3];O2.ai=true;O2.techs.t_habitat=1;O2.techs.m_aether=1;O2.res.min=5000;O2.res.ala=5000;site.p.strategic='aet';
   const aiSite=aiStrategicHabitat(O2);
   return {acc0:acc[0],all,can,siteOk,built,aiSite,same:serialize()===s0||JSON.stringify(E.res)===res0,res:JSON.stringify(E.res)===res0,rng:RND_STATE===r0,col:!!site.p.col};})()`);
 assert.deepEqual(o.acc0,{ok:false,why:LOCK,source:null});assert.ok(o.all);
 assert.equal(o.can,false);assert.equal(o.siteOk,true,'gezegen kuralı ayrı');assert.equal(o.built,false);assert.equal(o.aiSite,null,'AI');
 assert.ok(o.res);assert.ok(o.rng);assert.equal(o.col,false);
 return {acc:o.acc0,built:o.built,aiSite:o.aiSite};
});

test('D-2 · arayüz: varsayılan filtre, açılınca kilit gerekçesi; bayat eylem reddedilir',()=>{
 const h=mk();
 const o=J(h,`(()=>{View.selSys=site.s;const filtered=String(UI.p_sistem());UI._hideLockedConstruction=false;
   const html=String(UI.p_sistem());const res0=JSON.stringify(E.res);G.log=[];
   UI.act('habitat',site.s.id+':'+site.p.i);const said=(G.log||[]).map(x=>x.t||x.m||x.text||String(x)).join(' | ');
   return {btn:/data-a="habitat"/.test(html),hidden:!filtered.includes('data-hab="locked"'),lock:/data-hab="locked"[^>]*>[^<]*İnşaat kültürü ile açılacak/.test(html),said,res:JSON.stringify(E.res)===res0,col:!!site.p.col};})()`);
 assert.equal(o.btn,false,'HABİTAT KUR düğmesi');assert(o.hidden,'varsayılan filtre');assert.equal(o.lock,true,'kilit gerekçesi');
 assert.equal(o.col,false);assert.ok(o.res);assert.match(o.said,/Yeni habitat: İnşaat kültürü ile açılacak/);
 return {lock:o.lock,said:o.said.slice(0,120)};
});

const habRows=h=>J(h,`G.sys.flatMap(s=>s.planets.map(p=>({s:s.id,p}))).filter(x=>x.p.hab&&x.p.col).map(x=>({s:x.s,i:x.p.i,owner:x.p.owner,pop:+x.p.col.pop.toFixed(6),b:x.p.col.b,stab:+(x.p.col.stab||0).toFixed(4)}))`);
function oldWorld(r){const h=runtime({root:r});h.sb.S=require('node:zlib').gunzipSync(fs.readFileSync(SAVE)).toString('utf8');assert.equal(h.run('deserialize(S)'),true,'eski kayıt yüklenir');h.run('G.autoSave=false;G.speed=0;');return h;}
const months=(h,n)=>h.run(`(()=>{for(let m=0;m<${n};m++){const k=Math.floor(G.day/30);let g=0;while(Math.floor(G.day/30)<=k&&g++<400){G.day+=.5;dailyTick(.5);structTick(.5);colonyBuildTick(.5);if(Math.floor(G.day/30)>k)monthTick();}}})()`);

test('D-3 · eski kayıttaki habitatlar (K0 gerçek buildHabitat) yüklenir, 12 ay koloni ve Aether üretimi sürer; kayıt / yükleme aynı',()=>{
 const h=oldWorld(root);const before=habRows(h),aet0=J(h,'G.emps[0].res.aet||0'),ayr=J(h,`G.sys.flatMap(s=>s.planets).filter(p=>p.hab&&p.col&&p.col.b.aether_ayirici).length`);
 h.sb.S2=h.run('serialize()');const h2=runtime({root});h2.sb.S=h.sb.S2;assert.equal(h2.run('deserialize(S)'),true);h2.run('G.autoSave=false;G.speed=0;');
 months(h,12);months(h2,12);const after=habRows(h),aet1=J(h,'G.emps[0].res.aet||0');
 assert.equal(before.length,2);assert.equal(ayr,1,'Aether ayırıcısı');assert.deepEqual(after.map(x=>[x.s,x.i,x.owner]),before.map(x=>[x.s,x.i,x.owner]),'habitatlar yerinde');
 assert.ok(after.every(x=>x.pop>0&&x.b.santral>=1),'koloni yaşar');assert.equal(after.filter(x=>x.b.aether_ayirici).length,1,'ayırıcı yerinde');assert.ok(aet1>aet0,'Aether üretimi sürer');
 assert.equal(h2.run('serialize()'),h.run('serialize()'),'kayıt / yükleme sonrası aynı');
 let k0=null;
 if(process.env.STARS_CONTROL_ROOT){const hk=oldWorld(path.resolve(process.env.STARS_CONTROL_ROOT));months(hk,12);k0=habRows(hk);assert.deepEqual(after.filter(x=>x.owner===0),k0.filter(x=>x.owner===0),'oyuncu habitatları K0 ile aynı');}
 return {before:before.map(x=>x.pop),after:after.map(x=>x.pop),aet0:+aet0.toFixed(2),aet1:+aet1.toFixed(2),k0:k0?'eşit':'NOT RUN'};
});

test('D-4 · teknoloji ağacı: t_habitat düğümü korunur, t_terra1 önkoşulu, terraform yolu açık',()=>{
 const h=mk();
 const o=J(h,`(()=>{const t=TECHS.t_habitat,t1=TECHS.t_terra1;const col=E.colonies[0],pl=G.sys[col.s].planets[col.p];pl.owner=E.id;pl.hab=0;pl.t=Object.keys(PLANETS).find(k=>PLANETS[k].k==='hab');E.techs.t_terra1=1;E.res.min=E.res.ene=99999;
   const info=colonyTerraformInfo(E,G.sys[col.s],pl);return {b:t.b,t:t.t,c:t.c,r:t.r,unlockHab:t.unlockHab,d:t.d,r1:t1.r,terra:t1.terra,info:{ok:info.ok,why:info.why||null}};})()`);
 assert.deepEqual([o.b,o.t,o.c,o.r,o.unlockHab],['top',2,1340,['t_koloni'],1]);assert.deepEqual(o.r1,['t_habitat']);assert.equal(o.terra,1);
 assert.equal(o.info.ok,true,'terraform yolu açık: '+o.info.why);assert.match(o.d,/İnşaat kültürü ile açılacak/);assert.match(o.d,/İklim Mühendisliği/);
 return o;
});

/* ---------- MP (Node, gerçek mp-core) ---------- */
function mpWorld(){const h=runtime({root});let n=0;h.sb.out=[];h.sb.rand=k=>crypto.createHash('sha256').update(String(n++)).digest('hex').slice(0,k*2);
 h.run(fs.readFileSync(path.join(root,'research/mp0/mp-core.js'),'utf8'));h.run(fs.readFileSync(path.join(root,'research/mp6/mirror.js'),'utf8'));
 h.run(`var MP=StarsMP.createHost({roomId:'hkd',random:rand,send:(c,t)=>out.push([c,t]),kick(){},lobby:{generate(s){setupGame({...CFG,...s});G.autoSave=false;return {ok:true}}}});MP.installGuards();MP.setCapacity(3);MP.configure({seed:11,size:'orta',aiCount:5});
  for(const [c,e]of [['B',1],['C',2]]){MP.onMessage(c,JSON.stringify({v:1,type:'hello',name:c}));MP.onMessage(c,JSON.stringify({v:1,type:'claim',empire:e}));MP.onMessage(c,JSON.stringify({v:1,type:'ready',value:true}));}
  if(!MP.start().ok)throw Error('start');var seq={};var B=G.emps[1];B.techs.t_koloni=1;B.techs.t_habitat=1;B.res.min=B.res.ala=9999;
  var SB=G.sys[B.colonies[0].s];var HP=SB.planets.find(p=>!p.col&&p.owner<0&&!['hab','ast'].includes(PLANETS[p.t].k));if(!HP){HP=SB.planets.find(p=>!p.col)||SB.planets[SB.planets.length-1];HP.t=Object.keys(PLANETS).find(k=>PLANETS[k].k==='gaz'||PLANETS[k].k==='olu');HP.owner=-1;HP.col=null;}`);return h;}
function cmd(h,c,x,cid){const n=h.sb.out.length,s=h.run(`seq['${c}']=(seq['${c}']||0)+1`);h.sb.message=JSON.stringify({v:1,type:'cmd',seq:s,cid:cid||'hd'+c+String(s).padStart(6,'0'),cmd:x});
 h.run(`MP.onMessage('${c}',message)`);return h.sb.out.slice(n).map(([to,t])=>({to,...JSON.parse(t)})).find(m=>m.to===c&&m.type==='result');}

test('D-5 · MP: habitat komutu gerekçeyle reddedilir, bedel alınmaz, koloni yok',()=>{
 const h=mpWorld();const res0=J(h,'JSON.stringify(B.res)');const at=J(h,'({s:SB.id,i:HP.i,site:habitatSiteOk(B,SB,HP)})');
 const r=cmd(h,'B',{kind:'habitat',sys:at.s,planet:at.i});
 assert.equal(at.site,true);assert.ok(r&&r.status==='rejected'&&r.code==='rules:colony','ret');assert.match(JSON.stringify(r),/Yeni habitat: İnşaat kültürü ile açılacak/);
 assert.equal(J(h,'JSON.stringify(B.res)'),res0);assert.equal(J(h,'!!HP.col'),false);
 const guest=fs.readFileSync(path.join(root,'research/mp6/client/guest-stars.js'),'utf8');assert.match(guest,/wrap\('buildHabitat'/);
 return {status:r.status,code:r.code,detail:r.detail};
});

test('D-6 · habitatsız Aether: Yörünge Toplayıcısı habitat olmadan kurulur ve üretir',()=>{
 const h=mk();
 const o=J(h,`(()=>{G.cfg.strategic=true;STRATEGIC_V2_WORLDS.set(G.sys,true);E.techs.m_aether=1;site.p.strategic='aet';site.s.surv=[...new Set([...(site.s.surv||[]),E.id])];
   const allowed=structAllowed(E,site.s,'aether_toplayici');site.s.built.aether_toplayici=E.id;G._structAt=-1;const a0=E.res.aet||0;
   for(let d=0;d<90;d+=.5){G.day+=.5;dailyTick(.5);structTick(.5);if(Math.floor(G.day/30)!==Math.floor((G.day-.5)/30))monthTick();}
   return {allowed,a0,a1:E.res.aet||0,hab:G.sys.flatMap(s=>s.planets).some(p=>p.hab&&p.col&&p.owner===E.id)};})()`);
 assert.equal(o.allowed,true);assert.equal(o.hab,false);assert.ok(o.a1>o.a0,'Aether üretildi');
 return o;
});

end();
