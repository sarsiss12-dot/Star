'use strict';
/* KÜLTÜR-V3-KALİTE.2B — MP (Node, gerçek mp-core + mirror + misafir dünyası).
   B1 sınırsız öneri ve artımlı ayna; B2 bildirim geçiş başına bir kez; B3 gizlilik; B4 kopma / yeniden kurulum: kayıt kimliği sabit, eski emir iz bırakmaz; B5 paket yeni host'ta; B6 yoğun trafik sınırı. */
const assert=require('assert/strict'),fs=require('fs'),path=require('path'),crypto=require('crypto');const {runtime}=require('./helpers/runtime');
const ROOT=path.resolve(__dirname,'..');let pass=0,fail=0;
function test(n,fn){try{const r=fn();pass++;console.log('✓ '+n+(r?' '+JSON.stringify(r):''));}catch(e){fail++;console.log('✗ '+n+' — '+String(e&&e.stack||e).slice(0,900));}}
const J=(h,x)=>JSON.parse(h.run('JSON.stringify('+x+')')),read=f=>fs.readFileSync(path.join(ROOT,'research',f),'utf8');
const h=runtime({root:ROOT});let n=0;h.sb.out=[];h.sb.rand=k=>crypto.createHash('sha256').update(String(n++)).digest('hex').slice(0,k*2);
for(const f of ['mp0/mp-core.js','mp6/mirror.js'])h.run(read(f));
h.run(`var MP=StarsMP.createHost({roomId:'k2b',random:rand,send:(c,t)=>out.push([c,t]),kick(){},lobby:{generate(s){const {culture:_c,cultureMul:_m,...d}=CFG;setupGame({...d,...s});G.autoSave=false;return {ok:true}}}});MP.installGuards();MP.setCapacity(4);
  var CFGR=MP.configure({size:'orta',aiCount:5,seed:22,culture:true,cultureMul:1.5});for(const [c,e]of [['B',1],['C',3]]){MP.onMessage(c,JSON.stringify({v:1,type:'hello',name:c}));MP.onMessage(c,JSON.stringify({v:1,type:'claim',empire:e}));MP.onMessage(c,JSON.stringify({v:1,type:'ready',value:true}));}
  if(!CFGR.ok||!MP.start().ok)throw Error('start');var seq={},H=G.emps[0],B=G.emps[1],C=G.emps[3],D=G.emps[2];
  for(const id of ['D0','D1','DA0','DA1']){const s=cultureState(B),x=CULTURE_BY_ID.get(id);s.done.push(id);s.in+=x.k;s.out+=x.k;}
  for(const e of [H,B,C,D]){e.res.etk=500;e.pact={};e.nap={};e.war={};e.embargo={};for(const o of [H,B,C,D])if(o!==e){e.contact[o.id]=true;e.rel[o.id]=60;}}delete H.contact[3];delete C.contact[0];H.contact[3]=C.contact[0]=true;
  var mir=i=>StarsMirror.build(i,{cosmeticSeed:1,log:[],news:[]}),u=()=>B.culture.ops.find(w=>w.q).u;`);
function cmd(c,x,cid){const k=h.sb.out.length,s=h.run(`seq['${c}']=(seq['${c}']||0)+1`);cid=cid||'k2b'+c+String(s).padStart(6,'0');h.sb.message=JSON.stringify({v:1,type:'cmd',seq:s,cid,cmd:x});h.run(`MP.onMessage('${c}',message)`);
  return h.sb.out.slice(k).map(([to,t])=>({to,...JSON.parse(t)})).find(m=>m.to===c&&m.type==='result');}
const err=r=>r.status==='ok'?'ok':(r.code||'')+(r.detail?.length?'|'+r.detail.join(' '):'');
const op=(c,name,...args)=>err(cmd(c,{kind:'cultureOp',op:name,args}));
const ret=(f,re)=>{const a=h.run('serialize()+RND_STATE'),r=f();assert.match(r,re);assert.equal(h.run('serialize()+RND_STATE')===a,true,'ret iz bıraktı: '+r);};
function guest(i){const g=runtime({root:ROOT});g.run(DEN);g.sb.S=h.run(`JSON.stringify(mir(${i}))`);assert.equal(g.run('deserialize(S)'),true,JSON.stringify(g.run('saveLoadReject()')));g.run('var MP6Stars={S:{on:true}}');return g;}
const paket=f=>{const s=J(h,'MP.snapshot()');assert.equal(s.ok,true,JSON.stringify(s).slice(0,300));const g=runtime({root:ROOT});g.run(read('mp0/mp-core.js'));g.run(DEN);g.sb.pk=JSON.stringify(s.pkg);return [g,s.pkg];};


const DEN=`cultureTable('deneme',{n:'Deneme',node:'D1',days:60,cost:{etk:5},quiet:true,emp:i=>i<2,terms:['v'],max:64,parties:(e,a)=>a.slice(0,-1),rec:(e,a)=>({v:a.at(-1)}),v:w=>w.v>0,say:(e,w)=>w.v+' Etki',ask:(e,w)=>w.v+' Etki ödersin.',why:()=>null,
   pays:(e,w)=>w.p.map(id=>({from:id,to:e.id,r:'etk',v:w.v})),agree:()=>true,sign:()=>null});`;
h.run(`var ek=(id,o)=>{for(const r of CULTURE_BY_ID.get(id).req)ek(r,o);const s=cultureState(o),x=CULTURE_BY_ID.get(id);if(!s.done.includes(id)){s.done.push(id);s.in+=x.k;s.out+=x.k;}};
  ${DEN}B.res.etk=5000;
  var LOG=[];{const f=cultureNote;cultureNote=function(e,k,t,s){LOG.push([e.id,t]);return f.apply(this,arguments);};}`);
const fark=(i,once)=>{h.sb.once=once;return J(h,`(()=>{const y=JSON.parse(JSON.stringify(mir(${i}))),d=StarsMirror.diff(once,y);return {y,d,ayni:JSON.stringify(StarsMirror.apply(JSON.parse(JSON.stringify(once)),d))===JSON.stringify(y),boy:JSON.stringify(d).length};})()`);};

test('B1 · misafir C 40 önerinin hepsini görür ve 40.yı yanıtlar; ayna farkı yalnız değişen satırı taşır ve tam aynayla aynı sonucu verir',()=>{
  for(let v=1;v<=39;v++)assert.equal(op('B','deneme',0,3,v),'ok');const m0=J(h,'mir(3)');assert.equal(m0.emps[0].mpSoz.length,39);assert.equal(op('B','deneme',0,3,40),'ok');const u=h.run('B.culture.ops.at(-1).u');
  const f=fark(3,m0);assert.equal(f.ayni,true);assert.equal(f.d.soz.up.length,1);assert.equal(f.d.soz.rm.length,0);const g=guest(3);assert.equal(J(g,'cultureAsks(G.p).length'),40);assert.equal(op('C','yanit',1,u,1),'ok');ret(()=>op('C','yanit',1,u,1),/açık değil/);
  const f2=fark(3,f.y);assert.equal(f2.ayni,true);assert.deepEqual(f2.d.soz.up.map(r=>[r.u,r.ok,r.esc]),[[u,1,{etk:40}]]);h.run('G.day+=1;for(const w of B.culture.ops)w.left-=1');const f3=fark(3,f2.y);assert.equal(f3.ayni,true);assert.equal(f3.d.soz,undefined,'gün geçişi satırları yeniden göndermez');return {satirFarki:f2.boy};
});
test('B2 · uzak imzacıya her geçiş bir bildirim: öneri, şart değişimi, imza, öteki imzacının reddi, süre dolumu, geri çekme; reddeden ve yanıtlayan kendi sonucunu emir yanıtından öğrenir',()=>{
  h.run('B.culture.ops=[];LOG=[];H.res.etk=C.res.etk=500');const say=()=>{const l=J(h,'LOG.filter(x=>x[0]===3).map(x=>x[1])');h.run('LOG=[]');return l.map(x=>x.replace(/^.* (öneriyor|şartları|öneriyi)/,'$1'));};
  assert.equal(op('B','deneme',0,3,10),'ok');const u=h.run('u()');assert.deepEqual(say(),['öneriyor: Deneme']);assert.equal(op('B','revize',u,0,0,3,12),'ok');assert.deepEqual(say(),['şartları değiştirdi: Deneme']);assert.equal(op('C','yanit',1,u,1,1),'ok');assert.deepEqual(say(),[]);
  assert.equal(h.run(`cultureCommand(H,'yanit',[1,${u},1,1]).ok`),true);assert.deepEqual(say(),['Deneme imzalandı']);
  assert.equal(op('B','deneme',0,3,5),'ok');say();let v=h.run('u()');assert.equal(op('C','yanit',1,v,1),'ok');h.run(`cultureCommand(H,'yanit',[1,${v},0])`);assert.deepEqual(say(),['Deneme kapandı: '+h.run('CULTURE_SLIP.ret')]);
  assert.equal(op('B','deneme',0,3,5),'ok');say();v=h.run('u()');assert.equal(op('C','yanit',1,v,0),'ok');assert.deepEqual(say(),[]);
  assert.equal(op('B','deneme',0,3,5),'ok');say();h.run('for(let i=0;i<130;i++){G.day+=.5;cultureTick(.5);}');assert.deepEqual(say(),['Deneme kapandı: '+h.run('CULTURE_SLIP.sure')]);assert.equal(op('B','deneme',0,3,5),'ok');say();assert.equal(op('B','geri_cek',h.run('u()')),'ok');assert.deepEqual(say(),['öneriyi geri çekti: Deneme']);assert.ok((J(h,'MP.snapshot().pkg.session.notes')[3]||[]).some(n=>/öneriyi geri çekti: Deneme/.test(n.m)),'misafirin bildirim listesi');
});
test('B3 · gizlilik: imzacı satırında yalnız izinli alanlar; öteki imzacının kararı, payı ve sözleşme bağı yok; taraf olmayan hiçbir şey almaz; defter bağındaki kimlik π ile çevrilir',()=>{
  assert.equal(op('B','deneme',0,3,31),'ok');const u=h.run('u()');assert.equal(op('C','yanit',1,u,1),'ok');h.run('EconomyLedger.sync()');const izin=new Set(['by','u','n','x','end','born','ok','esc','pay','rev','solo','s','d']);
  const m=J(h,'mir(3)');for(const r of m.emps[0].mpSoz)for(const k of Object.keys(r))assert.ok(izin.has(k),k);assert.deepEqual(m.emps[0].mpSoz.find(r=>r.u===u).esc,{etk:31});assert.equal(m.emps.slice(1).some(e=>e&&(e.mpSoz||e.culture?.ops)),false);
  const ev=m.economyHistory.empires[0].events.filter(e=>e.link?.soz);assert.ok(ev.length>=2);const by=m.emps[0].mpSoz.find(r=>r.u===u).by;assert.equal(m.emps[by].name,h.run('B.name'));assert.ok(ev.every(e=>e.link.soz[0]===by));assert.deepEqual(Object.keys(m.economyHistory.empires),['0']);
  const d=J(h,'mir(2)');assert.deepEqual(d.emps[0].mpSoz,[]);assert.doesNotMatch(JSON.stringify(d),/Deneme|"soz":/);const own=J(h,'mir(1)');assert.deepEqual(own.emps[0].mpSoz.filter(r=>r.u===u),[]);assert.equal(own.emps[0].culture.ops.find(w=>w.u===u).u,u);
});
test('B4 · kopma ve yeniden kurulum: aynı sözleşme aynı kayıt kimliğini alır, yinelenmez; kopukken değişen şart, kapanan öneri ve yinelenen emir iz bırakmaz',()=>{
  const u=h.run('u()'),kay="DiplomaticInbox.state().records.filter(r=>r.kind==='sozlesme').map(r=>[r.id,r.key,r.status,r.token,r.title])",g=guest(3);g.run('DiplomaticInbox.sync()');const a=J(g,kay);g.run('DiplomaticInbox.sync();DiplomaticInbox.sync()');assert.deepEqual(J(g,kay),a);assert.equal(new Set(a.map(r=>r[1])).size,a.length);const r=a.find(r=>r[1].endsWith(':'+u));assert.equal(r[2],'waiting');
  assert.equal(op('B','revize',u,0,0,3,33),'ok');const g2=guest(3);g2.run('DiplomaticInbox.sync()');const r2=J(g2,kay).find(x=>x[1]===r[1]);assert.deepEqual([r2[0],r2[2],r2[3]],[r[0],'pending','1']);ret(()=>op('C','yanit',1,u,1,0),/Şartlar değişti/);ret(()=>op('C','yanit',1,u,1),/Şartlar değişti/);
  const x={kind:'cultureOp',op:'yanit',args:[1,u,1,1]};assert.equal(cmd('C',x,'k2b-tekrar-1').status,'ok');const s=h.run('serialize()');cmd('C',x,'k2b-tekrar-1');assert.equal(h.run('serialize()'),s);ret(()=>err(cmd('C',x)),/açık değil/);
  assert.equal(op('B','geri_cek',u),'ok');ret(()=>op('C','yanit',1,u,1,1),/açık değil/);const g3=guest(3);g3.run('DiplomaticInbox.sync()');assert.deepEqual(J(g3,kay).find(x=>x[1]===r[1]).slice(0,3),[r[0],r[1],'cancelled']);const b=guest(1);b.run('DiplomaticInbox.sync()');assert.ok(J(b,kay).some(x=>x[1]==='soz:0:'+u&&x[2]==='cancelled'&&/^Önerin: /.test(x[4])));
});
test('B5 · paket: açık öneri, kutu kaydı ve defter bağı yeni host\'ta aynı; eski yanıt orada da tek kez geçer',()=>{
  h.run('G.p.res.etk=C.res.etk=500');assert.equal(op('B','guvence_oner',0,3),'ok');const u=h.run('u()');assert.equal(op('C','yanit',1,u,1),'ok');h.run("DiplomaticInbox.sync()");
  const [g]=paket();assert.deepEqual(J(g,'(()=>{const p=JSON.parse(pk),v=StarsMP.validatePackage(p);if(!v.ok)return v;const l=StarsMP.loadWorld(p);return {ok:l.ok!==false&&!!G.emps[1],l,why:saveLoadReject()};})()'),{ok:true,l:J(g,'({ok:true})'),why:null});const q="[G.emps[1].culture,DiplomaticInbox.state().records.filter(r=>r.kind==='sozlesme'&&r.status==='pending'),G.economyHistory]";assert.deepEqual(J(g,q),J(h,q));
  const iki=`(()=>{const f=()=>cultureCommand(G.emps[0],'yanit',[1,${u},1]);const a=f(),e=G.emps.map(o=>o.res.etk),b=f();return [a.ok,b.ok,JSON.stringify(e)===JSON.stringify(G.emps.map(o=>o.res.etk)),DiplomaticInbox.contractGet(1,${u}).status];})()`;assert.deepEqual(J(g,iki),[true,false,true,'accepted']);
});
test('B6 · yoğun trafik: 900 açık öneride ayna 512 satırla sınırlı, sayısı söylenir; listede olmayan öneri de numarasıyla yanıtlanır; fark boyu küçük kalır',()=>{
  const o=J(h,`(()=>{const l=G.emps.filter(e=>e!==C&&!e.dead).slice(0,5),yed=l.map(e=>e.culture);l.forEach((e,k)=>{e.culture=JSON.parse(JSON.stringify(B.culture));e.culture.ops=Array.from({length:180},(_,i)=>({t:'deneme',u:3000+i,p:[3],q:[0],v:1,left:10+i/4+k/100}));});C.res.etk=500;
    const t=Date.now(),m=JSON.parse(JSON.stringify(mir(3))),n=[m.emps[0].mpSoz.filter(r=>!r.s).length,m.emps[0].mpSozN];const r=cultureCommand(C,'yanit',[l[4].id,3179,0]);const y=JSON.parse(JSON.stringify(mir(3))),d=StarsMirror.diff(m,y),ok=JSON.stringify(StarsMirror.apply(JSON.parse(JSON.stringify(m)),d))===JSON.stringify(y);l.forEach((e,i)=>e.culture=yed[i]);return {n,r:r.ok,ok,soz:d.soz?.up.length};})()`);
  assert.deepEqual([o.n,o.r,o.ok],[[512,388],true,true]);assert.ok((o.soz||0)<=1);return o;
});
console.log('GEÇEN: '+pass+' KALAN: '+fail);process.exitCode=fail?1:0;
