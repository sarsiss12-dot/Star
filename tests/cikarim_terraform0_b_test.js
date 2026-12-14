'use strict';
/* ÇIKARIM-TERRAFORM.0 B9–B15 — normal (koloni) ve Gaia (ölü dünya) terraformu.
   B9  ayrı adlar: canColonyTerraform / startColonyTerraform ve canGaiaTerraform / startGaiaTerraform ortak {ok,why}; eski 3 argümanlı
       canTerraform / startTerraform = Gaia (AI ve eski istemci aynı). Koloni kartındaki TERRAFORM düğmesi (UI.act 'terra') gerçekten iş açar
       (K0'da Gaia işlevine gidip hiçbir şey yapmadan "Terraform başladı" diyordu).
   B10 tek ödeme, çift dokunuş ikinci iş / ödeme yok, başarı bildirimi bir kez motordan.
   B11 ilerleme: başlangıçta %0, gerçek ay adımında ilerler, %0–100, kalan süre ve hedef; kayıt → yükleme sonrası aynı.
   B12 tamamlanma bildirimi tam bir kez (yüklemede tekrar yok); UI RNG çekmez.
   B13 kanonik ret gerekçeleri (eksik miktar / teknoloji adı), başarısızlıkta durum değişmez.
   B15 MP: mevcut 'terraform' komutu (aynı anahtarlar) ölü dünyada Gaia, kendi kolonisinde koloni terraformu; uzak insanın bildirimi
       kendi listesinde (host günlüğünde değil); aynı cid ikinci iş açmaz; yetkisiz ret; ayna: kademe / iş sahibine, Gaia uyuyan riski yok.
   STARS_ROOT=<K0> negatif kontrol. */
const assert=require('node:assert/strict'),fs=require('node:fs'),path=require('node:path'),crypto=require('node:crypto');
const {fresh}=require('./helpers/dispatch-fixture');const {runtime}=require('./helpers/runtime');
const H=require('./helpers/95e-fixture').harness(),end=H.end;
const test=(n,f)=>H.test(n,()=>{const r=f();if(r!==undefined)console.log('  ↳ '+n.split(' ')[0]+' '+JSON.stringify(r));});
const root=process.env.STARS_ROOT?path.resolve(process.env.STARS_ROOT):path.resolve(__dirname,'..');
const J=(h,x)=>JSON.parse(h.run('JSON.stringify('+x+')'));
const mk=()=>{const h=fresh(0,root);h.run(`
  var C0=E.colonies[0],S0=G.sys[C0.s],P0=S0.planets[C0.p];P0.t='col';delete P0.terra;P0.terraJob=null;delete P0.hab;territoryOwnerSet(P0,E.id);for(const c of O.colonies){const q=G.sys[c.s].planets[c.p];if(q.owner<0)territoryOwnerSet(q,O.id);}
  E.techs.t_terra1=true;Object.assign(E.res,{min:5000,ene:5000,ala:5000});
  function card(){View.selSys=S0;const html=String(UI.p_sistem()||'');return html;}
  function month(){const m=Math.floor(G.day/30);let g=0;while(Math.floor(G.day/30)<=m&&g++<400){G.day+=.5;dailyTick(.5);structTick(.5);colonyBuildTick(.5);if(Math.floor(G.day/30)>m)monthTick();}}
  function logCount(re){return G.log.filter(x=>re.test(x.m)).length;}
  function dead(){const s=G.sys.find(s=>s.owner<0&&s.planets.length&&!s.planets.some(p=>p.col));const p=s.planets[0];p.shattered=true;p.devoured=G.memAge||0;p.owner=-1;p.col=null;
   E.techs.m_gaia=true;for(const r in TERRAFORM_COST)E.res[r]=TERRAFORM_COST[r]+100;if(G.crisis){G.crisis.over=true;G.crisis.stage=0;}return {s,p};}`);return h;};

test('B9-1 · ayrı adlar ve ortak {ok,why}; eski 3 argümanlı ad Gaia',()=>{
 const h=mk();
 const o=J(h,`(()=>{const d=dead();return {names:['canColonyTerraform','startColonyTerraform','canGaiaTerraform','startGaiaTerraform'].map(n=>typeof globalThis[n]),
  col:canColonyTerraform(E,S0,P0),gaia:canGaiaTerraform(E,d.s,d.p),old:canTerraform(E,d.s,d.p),oldOnColony:canTerraform(E,S0,P0)};})()`);
 assert.deepEqual(o.names,['function','function','function','function']);
 assert.deepEqual(o.col,{ok:true,why:''});assert.deepEqual(o.gaia,{ok:true});assert.deepEqual(o.old,{ok:true});
 assert.equal(o.oldOnColony.ok,false);
 return o.oldOnColony.why;
});

test('B9-2 · koloni kartı TERRAFORM düğmesi (UI.act terra) gerçek iş açar; tek ödeme, tek bildirim; çift dokunuş ikinci iş / ödeme yok',()=>{
 const h=mk();
 const o=J(h,`(()=>{const html=card(),btn=/data-a="terra" data-x="(\\d+:\\d+)"/.exec(html);const r0={min:E.res.min,ene:E.res.ene};const rng=RND_STATE;
  UI.act('terra',btn[1]);const job=P0.terraJob&&{...P0.terraJob};const r1={min:E.res.min,ene:E.res.ene};
  UI.act('terra',btn[1]);const r2={min:E.res.min,ene:E.res.ene};
  return {btn:btn[1],job,paid:{min:r0.min-r1.min,ene:r0.ene-r1.ene},second:{min:r1.min-r2.min,ene:r1.ene-r2.ene},start:logCount(/Terraform başladı/),
   busy:G.log.at(-1).m,rng:RND_STATE===rng,after:/data-terra="job"/.test(card())};})()`);
 assert.deepEqual(o.job,{left:420,tot:420});assert.deepEqual(o.paid,{min:420,ene:260});assert.deepEqual(o.second,{min:0,ene:0});
 assert.equal(o.start,1);assert.match(o.busy,/Terraform zaten sürüyor — 14 ay kaldı/);assert.equal(o.rng,true);assert.equal(o.after,true);
 return o;
});

test('B11 · ilerleme %0 → gerçek aylık adım; kalan süre ve hedef; %0–100; kayıt → yükleme aynı',()=>{
 const h=mk();
 const o=J(h,`(()=>{const hab0=habOf(E,P0);startColonyTerraform(E,S0,P0);const pct=()=>{const m=/TERRAFORM SÜRÜYOR — kademe (\\d) · %(\\d+) · (\\d+) ay kaldı · hedef yaşanabilirlik %(\\d+)/.exec(card());return m&&m.slice(1).map(Number);};
  const a=pct();G.speed=0;const b=pct();month();month();const c=pct();const s=serialize();deserialize(s);C0=E.colonies[0];S0=G.sys[C0.s];P0=S0.planets[C0.p];const d=pct();
  P0.terraJob.left=-15;const clampHi=pct();P0.terraJob.left=9999;const clampLo=pct();return {hab0,a,b,c,d,clampHi,clampLo};})()`);
 assert.deepEqual(o.a,[1,0,14,o.hab0+12]);assert.deepEqual(o.b,o.a);
 assert.deepEqual(o.c,[1,14,12,o.hab0+12]);assert.deepEqual(o.d,o.c);
 assert.equal(o.clampHi[1],100);assert.equal(o.clampHi[2],0);assert.equal(o.clampLo[1],0);
 return o;
});

test('B12 · tamamlanma tam bir kez; kademe +1, yaşanabilirlik +12; kayıt → yükleme ve sonraki aylar tekrar etmez',()=>{
 const h=mk();
 const o=J(h,`(()=>{const hab0=habOf(E,P0);startColonyTerraform(E,S0,P0);for(let i=0;i<14;i++)month();const done=logCount(/terraform edildi/);
  const st={terra:P0.terra,job:P0.terraJob,hab:habOf(E,P0)-(()=>{const t=P0.terra;P0.terra=0;const v=habOf(E,P0);P0.terra=t;return v;})()};const s=serialize();deserialize(s);C0=E.colonies[0];S0=G.sys[C0.s];P0=S0.planets[C0.p];
  month();month();return {hab0,done,st,after:logCount(/terraform edildi/),card:/Terraform kademesi 1 — /.test(card())||/data-terra="max"/.test(card())};})()`);
 assert.equal(o.done,1);assert.equal(o.st.terra,1);assert.equal(o.st.job,null);assert.equal(o.st.hab,12);assert.equal(o.after,1);assert.equal(o.card,true);
 return o;
});

test('B13 · kanonik ret gerekçeleri; başarısızlıkta kaynak / iş değişmez',()=>{
 const h=mk();
 const o=J(h,`(()=>{const w=f=>{const before=JSON.stringify([E.res,P0.terraJob||null,P0.terra||0]);const r=f();return {r,same:JSON.stringify([E.res,P0.terraJob||null,P0.terra||0])===before};};
  const out={};E.res.min=100;E.res.ene=100;out.res=w(()=>startColonyTerraform(E,S0,P0));Object.assign(E.res,{min:5000,ene:5000});
  delete E.techs.t_terra1;out.tech=w(()=>startColonyTerraform(E,S0,P0));E.techs.t_terra1=true;
  P0.terra=1;out.tech2=w(()=>startColonyTerraform(E,S0,P0));E.techs.t_terra2=true;P0.terra=3;out.top=w(()=>startColonyTerraform(E,S0,P0));P0.terra=0;
  const os=G.sys.find(q=>q!==S0&&q.planets.length&&!q.planets.some(x=>x.col)),op=os.planets[0];op.col=JSON.parse(JSON.stringify(P0.col));op.t='col';territoryOwnerSet(op,O.id);out.foreign=w(()=>startColonyTerraform(E,os,op));
  const d=dead();out.shattered=w(()=>startColonyTerraform(E,d.s,d.p));
  E.res.ala=0;E.res.min=10;out.gaiaRes=canGaiaTerraform(E,d.s,d.p);Object.assign(E.res,{ala:5000,min:5000});
  delete E.techs.m_gaia;out.gaiaTech=canGaiaTerraform(E,d.s,d.p);E.techs.m_gaia=true;
  d.s.owner=O.id;out.gaiaOwner=canGaiaTerraform(E,d.s,d.p);d.s.owner=-1;return out;})()`);
 assert.equal(o.res.r.why,'Yetersiz kaynak: 320 Mineral, 160 Enerji eksik');assert.equal(o.res.same,true);
 assert.equal(o.tech.r.why,'İklim Mühendisliği araştırması gerekir');assert.equal(o.tech.same,true);
 assert.equal(o.tech2.r.why,'Gezegen Şekillendirme araştırması gerekir');assert.equal(o.top.r.why,'Terraform en üst kademede');
 assert.equal(o.foreign.r.why,'Yalnız kendi kolonin terraform edilebilir');assert.equal(o.foreign.same,true);
 assert.equal(o.shattered.r.why,'Ölü dünya: Gaia terraformu gerekir');
 assert.match(o.gaiaRes.why,/^Yetersiz kaynak: 2200 Alaşım, 3590 Mineral eksik$/);
 assert.equal(o.gaiaTech.why,'Gaia Mühendisliği araştırması gerekir');assert.equal(o.gaiaOwner.why,'Sistem başka bir devletin elinde');
 return {res:o.res.r.why,gaia:o.gaiaRes.why};
});

test('B10/B11 Gaia · kart düğmesi tek ödeme, uyuyan zarı eski sırayla, %0 → aylık ilerleme, kalan süre ay / yıl, tamamlanma bir kez',()=>{
 const h=mk();
 const o=J(h,`(()=>{const d=dead();View.selSys=d.s;const html=String(UI.p_sistem());const btn=/data-a="terraform" data-x="(\\d+:\\d+)"/.exec(html);
  const res0=Object.fromEntries(Object.keys(TERRAFORM_COST).map(r=>[r,E.res[r]]));const rng0=RND_STATE;
  /* eski sıra: rnd()<.25 ve uyuyan ise ikinci rnd() */ rndSeed(rng0);const u=rnd()<.25;const w=u?Math.floor(60*(.25+rnd()*.55)):0;const rngExp=RND_STATE;rndSeed(rng0);
  UI.act('terraform',btn[1]);const tf={...d.p.terraform};const rngAfter=RND_STATE;const paid=Object.fromEntries(Object.keys(TERRAFORM_COST).map(r=>[r,res0[r]-E.res[r]]));
  UI.act('terraform',btn[1]);const paid2=Object.fromEntries(Object.keys(TERRAFORM_COST).map(r=>[r,res0[r]-E.res[r]]));
  View.selSys=d.s;const p0=/gBar" style="width:(\\d+)%/.exec(String(UI.p_sistem()))[1];const t0=/Gaia terraformu sürüyor · ([^<]+) kaldı/.exec(String(UI.p_sistem()))[1];
  d.p.terraform.sleeper=false;for(let i=0;i<13;i++)terraformTick();View.selSys=d.s;const html2=String(UI.p_sistem());
  const p1=/gBar" style="width:(\\d+)%/.exec(html2)[1],t1=/Gaia terraformu sürüyor · ([^<]+) kaldı/.exec(html2)[1];
  for(let i=0;i<60;i++)terraformTick();return {btn:!!btn,sleeper:tf.sleeper===u,wake:tf.wakeAt===w,rng:rngAfter===rngExp,paid,paid2,p0,t0,p1,t1,
   start:logCount(/TERRAFORM BAŞLADI/),born:logCount(/YENİDEN DOĞDU/),t:d.p.t,hab:d.p.hab,shat:!!d.p.shattered};})()`);
 assert.equal(o.btn,true);assert.equal(o.sleeper,true);assert.equal(o.wake,true);assert.equal(o.rng,true);
 assert.deepEqual(o.paid,{ala:2200,min:3600,ene:1800});assert.deepEqual(o.paid2,o.paid);
 assert.equal(o.p0,'0');assert.equal(o.t0,'5 yıl');assert.equal(o.p1,'22');assert.equal(o.t1,'3 yıl 11 ay');
 assert.equal(o.start,1);assert.equal(o.born,1);assert.equal(o.t,'gay');assert.equal(o.hab,100);assert.equal(o.shat,false);
 return {p1:o.p1,t1:o.t1};
});

test('B14 · AI Gaia terraformu aynı yoldan: aiTerraformTick ölü dünyada proje açar, tek ödeme, uyuyan zarı eski sırayla; AI normal terraform yapmaz',()=>{
 const h=mk();
 const o=J(h,`(()=>{const d=dead();delete E.techs.m_gaia;const A=O;A.ai=true;A.techs.m_gaia=true;territoryOwnerSet(d.s,A.id);for(const r of ['ala','min','ene'])A.res[r]=6000;
  for(const e of G.emps)if(e!==A&&e.ai)e.techs={...e.techs,m_gaia:false};const rng0=RND_STATE;rndSeed(rng0);const u=rnd()<.25;const w=u?Math.floor(60*(.25+rnd()*.55)):0;const rngExp=RND_STATE;rndSeed(rng0);
  const jobs0=G.sys.flatMap(s=>s.planets).filter(p=>p.terraJob).length;aiTerraformTick();const tf=d.p.terraform;
  return {by:tf&&tf.by,left:tf&&tf.left,sleeper:!!tf&&tf.sleeper===u,wake:!!tf&&tf.wakeAt===w,rng:RND_STATE===rngExp,paid:6000-A.res.ala,
   jobs:G.sys.flatMap(s=>s.planets).filter(p=>p.terraJob).length-jobs0};})()`);
 assert.equal(o.by,J(h,'O.id'));assert.equal(o.left,60);assert.equal(o.sleeper,true);assert.equal(o.wake,true);assert.equal(o.rng,true);assert.equal(o.paid,2200);assert.equal(o.jobs,0);
 return o;
});

/* ---------- MP (Node, gerçek mp-core komutları) ---------- */
function mpWorld(){const h=runtime({root});let n=0;h.sb.out=[];h.sb.rand=k=>crypto.createHash('sha256').update(String(n++)).digest('hex').slice(0,k*2);
 h.run(fs.readFileSync(path.join(root,'research/mp0/mp-core.js'),'utf8'));h.run(fs.readFileSync(path.join(root,'research/mp6/mirror.js'),'utf8'));
 h.run(`var MP=StarsMP.createHost({roomId:'ctb',random:rand,send:(c,t)=>out.push([c,t]),kick(){},lobby:{generate(s){setupGame({...CFG,...s});G.autoSave=false;return {ok:true}}}});MP.installGuards();MP.setCapacity(3);MP.configure({seed:11,size:'orta',aiCount:5});
  for(const [c,e]of [['B',1],['C',2]]){MP.onMessage(c,JSON.stringify({v:1,type:'hello',name:c}));MP.onMessage(c,JSON.stringify({v:1,type:'claim',empire:e}));MP.onMessage(c,JSON.stringify({v:1,type:'ready',value:true}));}
  if(!MP.start().ok)throw Error('start');var seq={};var B=G.emps[1],Cc=G.emps[2];
  var CB=B.colonies[0],SB=G.sys[CB.s],PB=SB.planets[CB.p];PB.t='col';delete PB.terra;PB.terraJob=null;B.techs.t_terra1=true;B.techs.m_gaia=true;
  for(const e of [B,Cc,G.p])Object.assign(e.res,{min:9000,ene:9000,ala:9000});
  var DS=G.sys.find(s=>s.owner<0&&s.planets.length&&!s.planets.some(p=>p.col)),DP=DS.planets[0];DP.shattered=true;DP.devoured=0;DP.owner=-1;DP.col=null;
  DS.surv=[1,2];DS.seen=[1,2];if(G.crisis){G.crisis.over=true;G.crisis.stage=0;}
  function month(){const m=Math.floor(G.day/30);let g=0;while(Math.floor(G.day/30)<=m&&g++<400){G.day+=.5;dailyTick(.5);structTick(.5);colonyBuildTick(.5);if(Math.floor(G.day/30)>m)monthTick();}}`);return h;}
function cmd(h,c,x,cid){const n=h.sb.out.length,s=h.run(`seq['${c}']=(seq['${c}']||0)+1`);h.sb.message=JSON.stringify({v:1,type:'cmd',seq:s,cid:cid||'ct'+c+String(s).padStart(6,'0'),cmd:x});
 h.run(`MP.onMessage('${c}',message)`);return h.sb.out.slice(n).map(([to,t])=>({to,...JSON.parse(t)})).find(m=>m.to===c&&m.type==='result');}
const view=(h,id)=>J(h,`MP.viewFor(G.emps[${id}])`);

test('B15-1 MP · B kendi kolonisinde mevcut terraform komutu: koloni terraformu, tek ödeme; aynı cid ikinci iş açmaz; bildirim B listesinde, host günlüğünde değil',()=>{
 const h=mpWorld();
 const at={kind:'terraform',sys:J(h,'SB.id'),planet:J(h,'PB.i')};const r0=J(h,'{min:B.res.min,ene:B.res.ene}');const hostLog0=J(h,'G.log.length');
 const a=cmd(h,'B',at,'ctB-terra-1');const job=J(h,'PB.terraJob');const r1=J(h,'{min:B.res.min,ene:B.res.ene}');
 const b=cmd(h,'B',at,'ctB-terra-1');const r2=J(h,'{min:B.res.min,ene:B.res.ene}');
 const c=cmd(h,'B',at);const hostTerra=J(h,`G.log.slice(${hostLog0}).filter(x=>/Terraform/.test(x.m)).length`);
 const notes=view(h,1).log.filter(x=>/Terraform başladı/.test(x.m)).length;
 assert.equal(a.status,'ok');assert.deepEqual(job,{left:420,tot:420});assert.deepEqual({min:r0.min-r1.min,ene:r0.ene-r1.ene},{min:420,ene:260});
 assert.equal(b.status,'ok');assert.deepEqual(r2,r1);assert.equal(c.status!=='ok',true);assert.match(JSON.stringify(c),/Terraform zaten sürüyor/);
 assert.equal(hostTerra,0);assert.equal(notes,1);
 return {a:a.status,b:b.status,c:c.code};
});

test('B15-2 MP · tamamlanma bildirimi yalnız B listesinde ve bir kez; ayna: B kademe / iş görür, C B işini görmez',()=>{
 const h=mpWorld();cmd(h,'B',{kind:'terraform',sys:J(h,'SB.id'),planet:J(h,'PB.i')});
 const mid=J(h,`(()=>{month();const mb=StarsMirror.build(1,{}),mc=StarsMirror.build(2,{});const pb=mb.world||mb;return {b:JSON.stringify(mb).includes('"terraJob":{"left":390,"tot":420}'),c:JSON.stringify(mc).includes('terraJob')};})()`);
 const hostLog0=J(h,'G.log.length');J(h,'(()=>{for(let i=0;i<14;i++)month();return 1;})()');
 const v=view(h,1).log.filter(x=>/terraform edildi/.test(x.m)).length,vc=view(h,2).log.filter(x=>/terraform edildi/.test(x.m)).length;
 const host=J(h,`G.log.slice(${hostLog0}).filter(x=>/terraform edildi/.test(x.m)).length`);const terra=J(h,'PB.terra');
 const mir=J(h,`JSON.stringify(StarsMirror.build(1,{})).includes('"terra":1')`);
 assert.equal(mid.b,true);assert.equal(mid.c,false);assert.equal(v,1);assert.equal(vc,0);assert.equal(host,0);assert.equal(terra,1);assert.equal(mir,true);
 return {v,host};
});

test('B15-3 MP · ölü dünyada aynı komut Gaia; C yetkisiz (teknoloji yok) ret, durum aynı; ayna ölü dünya + Gaia ilerlemesi, uyuyan riski yok',()=>{
 const h=mpWorld();
 const at={kind:'terraform',sys:J(h,'DS.id'),planet:J(h,'DP.i')};
 const c=cmd(h,'C',at);const stC=J(h,'DP.terraform||null');
 const b=cmd(h,'B',at);const tf=J(h,'DP.terraform');const paid=J(h,'9000-B.res.ala');
 const m=J(h,`(()=>{const s=JSON.stringify(StarsMirror.build(1,{}));const sc=JSON.stringify(StarsMirror.build(2,{}));return {shat:s.includes('"shattered":true'),tf:/"terraform":\\{"by":0,"left":60,"total":60\\}/.test(s),
  leak:/sleeper|wakeAt|sleeperFleet|sabotajAy/.test(s)||/sleeper|wakeAt|sleeperFleet|sabotajAy/.test(sc)};})()`);
 const notes=view(h,1).log.filter(x=>/TERRAFORM BAŞLADI/.test(x.m)).length;
 assert.notEqual(c.status,'ok');assert.match(JSON.stringify(c),/Gaia Mühendisliği araştırması gerekir/);assert.equal(stC,null);
 assert.equal(b.status,'ok');assert.equal(tf.by,1);assert.equal(tf.left,60);assert.equal(paid,2200);assert.equal(notes,1);
 assert.equal(m.shat,true);assert.equal(m.tf,true);assert.equal(m.leak,false);
 return {c:c.code,b:b.status};
});

end();
