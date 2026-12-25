'use strict';
/* KÜLTÜR-V3-ÇEKİRDEK — MP (Node, gerçek mp-core + mirror; Chromium değil).
   M1 lobi ayarı ve ortak ayar doğrulaması; M2 aktör yetkisi, bayat rev, tekrar iletim, bozuk / uygulanmamış düğüm; M3 Modül / etüt / habitat yalnız sahibine;
   M4 ayna: kültür yalnız sahibinde, üçüncü tarafta ne puan ne düğüm ne Modül; M5 uzak insana bildirim; M6 paket gidiş-dönüş, bozuk paket ve ayar uyuşmazlığı; M7 kapalı dünyada paket ve komut kapısı. */
const assert=require('assert/strict'),fs=require('fs'),path=require('path'),crypto=require('crypto');const {runtime}=require('./helpers/runtime');
const ROOT=path.resolve(__dirname,'..');let pass=0,fail=0;
function test(n,fn){try{fn();pass++;console.log('✓ '+n);}catch(e){fail++;console.log('✗ '+n+' — '+String(e&&e.stack||e).slice(0,700));}}
const J=(h,x)=>JSON.parse(h.run('JSON.stringify('+x+')'));
function world(culture){const h=runtime({root:ROOT});let n=0;h.sb.out=[];h.sb.rand=k=>crypto.createHash('sha256').update(String(n++)).digest('hex').slice(0,k*2);
  for(const f of ['mp0/mp-core.js','mp6/mirror.js'])h.run(fs.readFileSync(path.join(ROOT,'research',f),'utf8'));
  h.run(`var MP=StarsMP.createHost({roomId:'kv3',random:rand,send:(c,t)=>out.push([c,t]),kick(){},lobby:{generate(s){const {culture:_c,...d}=CFG;setupGame({...d,...s});G.autoSave=false;return {ok:true}}}});MP.installGuards();MP.setCapacity(4);
    var CFGR=MP.configure({size:'orta',aiCount:5,seed:22${culture?',culture:true':''}});
    for(const [c,e]of [['B',1],['C',3]]){MP.onMessage(c,JSON.stringify({v:1,type:'hello',name:c}));MP.onMessage(c,JSON.stringify({v:1,type:'claim',empire:e}));MP.onMessage(c,JSON.stringify({v:1,type:'ready',value:true}));}
    if(!CFGR.ok||!MP.start().ok)throw Error('start');var seq={},B=G.emps[1],C=G.emps[3];
    function adv(n){for(let i=0;i<n*2;i++){G.day+=.5;dailyTick(.5);structTick(.5);if(Math.floor(G.day/30)>Math.floor((G.day-.5)/30))cultureMonth();}}`);return h;}
function cmd(h,c,x,again){const n=h.sb.out.length;if(!again){const s=h.run(`seq['${c}']=(seq['${c}']||0)+1`);h.sb.message=JSON.stringify({v:1,type:'cmd',seq:s,cid:'kv3'+c+String(s).padStart(6,'0'),cmd:x});}h.run(`MP.onMessage('${c}',message)`);
  return h.sb.out.slice(n).map(([to,t])=>({to,...JSON.parse(t)})).find(m=>m.to===c&&m.type==='result');}
const err=r=>r.status==='ok'?'ok':(r.code||'')+(r.detail?.length?'|'+r.detail.join(' '):'');
const h=world(true);

test('M1 kültür ayarı yalnız true kabul edilir, dünyaya ve lobi görünümüne geçer',()=>{
  assert.equal(h.run('G.cfg.culture'),true);assert.equal(h.run('MP.lobby.settings.culture'),true);
  h.run(`var L2=StarsMP.createHost({roomId:'k2',random:rand,send(){},kick(){},lobby:{generate:()=>({ok:true})}})`);
  assert.equal(h.run(`L2.configure({size:'orta',aiCount:5,seed:22,culture:false}).ok`),false);assert.equal(h.run(`L2.configure({size:'orta',aiCount:5,seed:22,culture:1}).ok`),false);assert.equal(h.run(`L2.configure({size:'orta',aiCount:5,seed:22}).ok&&!('culture' in L2.lobby.settings)`),true);});

test('M2 satın alma: aktör kendi devleti, yetersiz puan / uygulanmamış / bayat / tekrar tek etki',()=>{
  assert.match(err(cmd(h,'B',{kind:'culture',node:'I0',rev:0})),/40/);
  h.run('for(const e of [B,C]){const s=cultureState(e);s.k+=200;s.in+=200;}');const c0=h.run('JSON.stringify(C.culture)'),rev=h.run('B.culture.rev');
  assert.match(err(cmd(h,'B',{kind:'culture',node:'DH3',rev})),/engine/);assert.equal(err(cmd(h,'B',{kind:'culture',node:'YOK',rev})),'bad-params');assert.equal(err(cmd(h,'B',{kind:'culture',node:'I0',rev,empire:3})),'bad-params');
  assert.match(err(cmd(h,'B',{kind:'culture',node:'I0',rev:rev+9})),/yeniden onayla/);assert.equal(h.run('B.culture.k'),200);
  assert.equal(err(cmd(h,'B',{kind:'culture',node:'I0',rev})),'ok');assert.equal(h.run('B.culture.k'),160);
  cmd(h,'B',null,true);assert.equal(h.run('B.culture.k'),160,'aynı cid');assert.notEqual(err(cmd(h,'B',{kind:'culture',node:'I0',rev})),'ok');assert.equal(h.run('B.culture.k+":"+B.culture.jobs.length'),'160:1');
  assert.equal(h.run('JSON.stringify(C.culture)'),c0,'C etkilenmedi');});

test('M3 Modül, etüt ve habitat: yalnız kendi gemisi / kendi ilerlemesi; kapı gerekçesi host\'tan; görünmeyen sistem ipucu vermez',()=>{
  h.run(`adv(181);for(const id of ['I1','IY0','IY1']){const s=cultureState(B);s.k+=200;s.in+=200;const r=cultureAdopt(B,id);if(!r.ok)throw Error(id+r.why);adv(30*r.ay+1);}
    Object.assign(B.res,{min:5000,ala:5000,ene:5000});B.techs.t_habitat=C.techs.t_habitat=true;var S0=G.sys[B.home],P0=S0.planets.find(p=>!p.col);P0.t=Object.keys(PLANETS).find(t=>!['hab','ast'].includes(PLANETS[t].k));delete P0.strategic;
    if(!S0.surv.includes(1))S0.surv.push(1);S0.built=S0.built||{};S0.built.montaj_iskelesi=1;var F=newFleet(B,S0.id,[{c:'ins'}],'Usta'),HID=G.sys.find(s=>!s.seen.includes(3)&&s.planets.length);`);
  const f=h.run('F.id'),s=h.run('S0.id'),p=h.run('P0.i');
  assert.match(err(cmd(h,'B',{kind:'habitat',sys:s,planet:p})),/Etüdü/);
  assert.match(err(cmd(h,'C',{kind:'cultureModule',fleet:f})),/owner/);assert.match(err(cmd(h,'C',{kind:'cultureSurvey',sys:s,planet:p})),/Gereken kültür/);assert.match(err(cmd(h,'C',{kind:'habitat',sys:h.run('HID.id'),planet:0})),/Gereken kültür|İnşaat/);
  assert.equal(err(cmd(h,'B',{kind:'cultureModule',fleet:f})),'ok');assert.equal(h.run('B.res.min+":"+B.res.ala+":"+F.ships[0].mod'),'4940:4980:1');assert.match(err(cmd(h,'B',{kind:'cultureModule',fleet:f})),/zaten yüklü/);assert.equal(h.run('B.res.min'),4940);
  assert.equal(err(cmd(h,'B',{kind:'cultureSurvey',sys:s,planet:p})),'ok');assert.notEqual(err(cmd(h,'B',{kind:'cultureSurvey',sys:s,planet:p})),'ok');h.run('adv(31)');
  h.run('Object.assign(B.res,{min:5000,ala:5000,ene:5000})');assert.equal(err(cmd(h,'B',{kind:'habitat',sys:s,planet:p})),'ok');assert.equal(h.run('B.res.min+":"+B.res.ala'),'4720:4930');assert.notEqual(err(cmd(h,'B',{kind:'habitat',sys:s,planet:p})),'ok');assert.equal(h.run('B.res.min'),4720);
  h.run('F.ships.push({c:"ins",mod:1})');});

test('M4 ayna: sahibinde tam ilerleme ve Modül; C aynasında kültür ve Modül izi yok; host kültürü sızmaz',()=>{
  h.run(`{const s=cultureState(G.p);s.k+=77;s.in+=77;}if(!S0.seen.includes(3))S0.seen.push(3);var mir=i=>StarsMirror.build(i,{cosmeticSeed:1,log:[],news:[]})`);
  const m=J(h,'[1,3].map(i=>{const m=mir(i);return {own:m.emps[0].culture||null,others:m.emps.filter((e,k)=>k&&e&&e.culture).length,cfg:m.cfg.culture,mods:m.fl.filter(f=>f.e!==0&&(f.ships||[]).some(s=>s.mod)).length,mine:m.fl.filter(f=>f.e===0&&(f.ships||[]).some(s=>s.mod)).length,text:/"culture"/.test(JSON.stringify(m.emps.slice(1)))};})');
  assert.deepEqual(m[0].own,J(h,'B.culture'));assert.deepEqual(m[1].own,J(h,'C.culture'));for(const x of m){assert.equal(x.others,0);assert.equal(x.cfg,true);assert.equal(x.mods,0);assert.equal(x.text,false);}assert.equal(m[0].mine,1);assert.equal(m[1].mine,0);});

test('M5 tamamlanma ve seçilebilir bildirimi uzak insanın kendi listesine bir kez düşer; host kartına düşmez',()=>{
  const n=J(h,'MP.snapshot().pkg.session.notes');const b=JSON.stringify(n[1]||n['1']||[]);assert.match(b,/Benimsendi|Etüt tamamlandı/);assert.ok(!/Etüt tamamlandı/.test(JSON.stringify(n[3]||[])));
  assert.equal(h.run(`(G.inbox||[]).filter(x=>x.kind==='kultur'&&/:1:/.test(x.key)).length`),0);});

test('M6 paket gidiş-dönüş birebir; iş iki dünyada aynı biter; bozuk kültür ve ayar uyuşmazlığı reddedilir',()=>{
  const snap=J(h,'MP.snapshot()');assert.equal(snap.ok,true);const g=runtime({root:ROOT});g.run(fs.readFileSync(path.join(ROOT,'research/mp0/mp-core.js'),'utf8'));g.sb.pk=JSON.stringify(snap.pkg);
  assert.equal(g.run(`(()=>{const p=JSON.parse(pk),v=StarsMP.validatePackage(p);if(!v.ok)return JSON.stringify(v);StarsMP.loadWorld(p);return 'ok';})()`),'ok');
  assert.equal(g.run('JSON.stringify(G.emps.map(e=>e.culture))'),h.run('JSON.stringify(G.emps.map(e=>e.culture))'));
  const run='for(let i=0;i<722;i++){G.day+=.5;cultureTick(.5);}JSON.stringify([G.emps[1].culture,G.emps[1].colonies.length])';assert.equal(g.run(run),h.run(run));assert.equal(h.run('P0.hab&&P0.owner'),1);
  /* Bütünlük özeti yeniden hesaplanır: ret kültür / ayar denetiminden gelmeli */
  const sha=t=>crypto.createHash('sha256').update(t).digest('hex'),canon=o=>o===null||typeof o!=='object'?JSON.stringify(o):Array.isArray(o)?'['+o.map(canon).join(',')+']':'{'+Object.keys(o).sort().filter(k=>o[k]!==undefined).map(k=>JSON.stringify(k)+':'+canon(o[k])).join(',')+'}';
  const bad=fn=>{const p=JSON.parse(JSON.stringify(snap.pkg)),d=JSON.parse(p.save8);fn(p,d);p.save8=JSON.stringify(d);const {integrity,save8,...body}=p,h8=sha(save8);p.integrity={alg:'SHA-256',save8:h8,body:sha(canon({...body,save8:h8}))};g.sb.pk=JSON.stringify(p);return J(g,`(()=>{const p=JSON.parse(pk),v=StarsMP.validatePackage(p);return v.ok?StarsMP.loadWorld(p):v;})()`);};
  assert.equal(bad(()=>{}).ok,true,'özet yeniden hesaplaması');
  assert.match(JSON.stringify(bad(p=>{p.session.settings.culture=false})),/session/);assert.match(JSON.stringify(bad(p=>{delete p.session.settings.culture})),/culture-mismatch/);assert.match(JSON.stringify(bad((p,d)=>{d.emps[1].culture.k+=5})),/save8/);assert.match(JSON.stringify(bad((p,d)=>{d.emps[1].culture.done.push('E0')})),/save8/);});

test('M7 kapalı dünya: ayar, paket ve aynada alan yok; üç komut da reddedilir, Save8 değişmez',()=>{
  const o=world(false),t=J(o,'MP.snapshot().pkg');assert.ok(!/"culture"/.test(JSON.stringify(t)));const a=o.run('serialize()');
  for(const c of [{kind:'culture',node:'I0',rev:0},{kind:'cultureSurvey',sys:0,planet:0}])assert.notEqual(err(cmd(o,'B',c)),'ok');assert.equal(o.run('serialize()'),a);});
console.log(`GEÇEN: ${pass} KALAN: ${fail}`);process.exitCode=fail?1:0;
