'use strict';
/* KÜLTÜR-V3-KALİTE.3 — MP (Node, gerçek mp-core + mirror + misafir dünyası). B (1) yatırımcı misafir, C (3) ev sahibi misafir, D (2) üçüncü misafir bakışı, H (0) host.
   M1 başvuru / imza / inşaat yalnız var olan komutlarla; M2 yetki, yinelenen ve uydurma emir; M3 gizlilik ve ayna farkı; M4 misafir dünyası ekranı; M5 paket yeni host'ta; M6 fetih ve kapanış aynası. */
const assert=require('assert/strict'),fs=require('fs'),path=require('path'),crypto=require('crypto');const {runtime}=require('./helpers/runtime');
const ROOT=path.resolve(__dirname,'..');let pass=0,fail=0;
function test(n,fn){try{const r=fn();pass++;console.log('✓ '+n+(r?' '+JSON.stringify(r):''));}catch(e){fail++;console.log('✗ '+n+' — '+String(e&&e.stack||e).slice(0,900));}}
const J=(h,x)=>JSON.parse(h.run('JSON.stringify('+x+')')),read=f=>fs.readFileSync(path.join(ROOT,'research',f),'utf8');
const h=runtime({root:ROOT});let n=0;h.sb.out=[];h.sb.rand=k=>crypto.createHash('sha256').update(String(n++)).digest('hex').slice(0,k*2);
for(const f of ['mp0/mp-core.js','mp6/mirror.js'])h.run(read(f));
h.run(`var MP=StarsMP.createHost({roomId:'k3',random:rand,send:(c,t)=>out.push([c,t]),kick(){},lobby:{generate(s){const {culture:_c,cultureMul:_m,...d}=CFG;setupGame({...d,...s});G.autoSave=false;return {ok:true}}}});MP.installGuards();MP.setCapacity(4);
  var CFGR=MP.configure({size:'orta',aiCount:5,seed:22,culture:true});for(const [c,e]of [['B',1],['C',3]]){MP.onMessage(c,JSON.stringify({v:1,type:'hello',name:c}));MP.onMessage(c,JSON.stringify({v:1,type:'claim',empire:e}));MP.onMessage(c,JSON.stringify({v:1,type:'ready',value:true}));}
  if(!CFGR.ok||!MP.start().ok)throw Error('start');var seq={},H=G.emps[0],B=G.emps[1],C=G.emps[3],D=G.emps[2];
  var go=(e,id)=>{for(const r of CULTURE_BY_ID.get(id).req)go(e,r);const s=cultureState(e),x=CULTURE_BY_ID.get(id);if(!s.done.includes(id)){s.done.push(id);s.in+=x.k;s.out+=x.k;}};go(B,'ET2');
  for(const e of [H,B,C,D]){Object.assign(e.res,{etk:500,min:5000,ala:5000,ene:5000});e.pact={};e.nap={};e.war={};e.embargo={};for(const o of [H,B,C,D])if(o!==e){e.contact[o.id]=true;e.rel[o.id]=60;}}
  var S3=G.sys[C.home],X;{const b=JSON.parse(JSON.stringify(S3.planets[0]));delete b.col;delete b.owner;for(const n of ['Dev','Dev İki'])S3.planets.push({...b,t:Object.keys(PLANETS).find(t=>PLANETS[t].k==='gaz'),name:n,i:S3.planets.length});X=S3.planets.length-2;for(const e of [B,C,D])for(const k of ['seen','surv'])if(!S3[k].includes(e.id))S3[k].push(e.id);}
  G.fleets=G.fleets.filter(f=>f.e!==1);newFleet(B,S3.id,[{c:'ins',h:1}],'Usta');newFleet(D,S3.id,[{c:'bil',h:1}],'Göz');
  var mir=i=>{updateVision();return StarsMirror.build(i,{cosmeticSeed:1,log:[],news:[]});},firma=()=>cultureFirms(B,true)[0],basvuru=()=>cultureOps(B,'sirket_izin').at(-1)?.u,gun=n=>{for(let i=0;i<n;i++){G.day+=1;RemoteConstruction.tick();stepFleets(1);cultureTick(1);structTick(1);}};
  var stok=()=>[B,C].map(e=>e.res.etk);`);
const SID=h.run('S3.id'),X=h.run('X');
function cmd(c,x,cid){const k=h.sb.out.length,s=h.run(`seq['${c}']=(seq['${c}']||0)+1`);cid=cid||'k3'+c+String(s).padStart(6,'0');h.sb.message=JSON.stringify({v:1,type:'cmd',seq:s,cid,cmd:x});h.run(`MP.onMessage('${c}',message)`);
  return h.sb.out.slice(k).map(([to,t])=>({to,...JSON.parse(t)})).find(m=>m.to===c&&m.type==='result');}
const err=r=>r.status==='ok'?'ok':(r.code||'')+(r.detail?.length?'|'+r.detail.join(' '):'');
const op=(c,name,...args)=>err(cmd(c,{kind:'cultureOp',op:name,args}));
const ret=(f,re)=>{const a=h.run('serialize()+RND_STATE'),r=f();assert.match(r,re);assert.equal(h.run('serialize()+RND_STATE')===a,true,'ret iz bıraktı: '+r);return r;};
function guest(i){const g=runtime({root:ROOT});g.sb.S=h.run(`JSON.stringify(mir(${i}))`);assert.equal(g.run('deserialize(S)'),true,JSON.stringify(g.run('saveLoadReject()')));g.run('var MP6Stars={S:{on:true}}');return g;}
const fark=(i,once)=>{h.sb.once=once;return J(h,`(()=>{const y=JSON.parse(JSON.stringify(mir(${i}))),d=StarsMirror.diff(once,y);return {y,d,ayni:JSON.stringify(StarsMirror.apply(JSON.parse(JSON.stringify(once)),d))===JSON.stringify(y),boy:JSON.stringify(d).length};})()`);};

test('M1 · misafir yatırımcı başvurur, misafir ev sahibi önce reddeder sonra imzalar; ücret bir kez el değiştirir; yapım emrinde gemiyi host seçer, bedeli host öder',()=>{
  assert.equal(op('B','sirket_izin',SID,X,40,20,5),'ok');assert.deepEqual(J(h,'stok()'),[460,500]);let u=h.run('basvuru()');assert.equal(op('C','yanit',1,u,0),'ok');assert.deepEqual(J(h,'stok()'),[500,500]);
  assert.equal(op('B','sirket_izin',SID,X,40,20,5),'ok');u=h.run('basvuru()');assert.equal(op('B','revize',u,0,SID,X,60,20,5),'ok');ret(()=>op('C','yanit',1,u,1),/Şartlar değişti/);assert.equal(op('C','yanit',1,u,1,1),'ok');assert.deepEqual(J(h,'stok()'),[440,560]);
  const r=cmd('B',{kind:'cultureOp',op:'sirket_kur',args:[u]});assert.equal(r.status,'ok',JSON.stringify(r));assert.match(r.extra.note,/gemi atandı/);const m=h.run('B.res.min');h.run('gun(5)');assert.equal(h.run('firma().st'),1);assert.equal(m-h.run('B.res.min'),h.run('firma().c.min'));return {not:r.extra.note};
});
test('M2 · yetki ve tekrar: başkasının şirketi kapatılamaz / kurulamaz, yabancı iş iptal edilemez; uydurma ücret, saha ve aktör geçmez; aynı emir numarası ikinci kez uygulanmaz',()=>{
  const u=h.run('firma().u');for(const c of ['C'])for(const k of ['sirket_kur','sirket_kapat'])ret(()=>op(c,k,u),/şirket|izni/i);
  const t=J(h,'RemoteConstruction.jobs(B)[0]');ret(()=>err(cmd('C',{kind:'remoteCancel',fleet:t.fleet,task:t.id})),/./);
  ret(()=>op('B','sirket_izin',SID,X+1,1,20,5),/ücret/);ret(()=>op('B','sirket_izin',SID,X,40,20,5),/açık iznin/);ret(()=>op('B','sirket_izin',99999,0,40,20,5),/./);ret(()=>err(cmd('B',{kind:'cultureOp',op:'sirket_izin',args:[SID,X+1,40,20,5],empire:3})),/./);ret(()=>op('C','sirket_izin',SID,X+1,40,20,5),/Galaktik Tedarik|Kendi/);
  const x={kind:'cultureOp',op:'sirket_izin',args:[SID,X+1,20,30,10]};assert.equal(cmd('B',x,'k3-tekrar-1').status,'ok');const s=h.run('serialize()');cmd('B',x,'k3-tekrar-1');assert.equal(h.run('serialize()'),s);ret(()=>err(cmd('B',x)),/başvurun açık/);assert.equal(op('B','geri_cek',h.run('basvuru()')),'ok');
});
test('M3 · gizlilik: ev sahibi şartları görür, üçüncü misafir yalnız gördüğü tesisi görür; iş, gemi, başvuru ve ücret sızmaz; gün geçişi satırı değiştirmez, askıya alınma yalnız devlet satırını gönderir',()=>{
  const c=J(h,'mir(3)'),d=J(h,'mir(2)'),b=J(h,'mir(1)');const r=c.emps[0].mpFirms;assert.equal(r.length,1);assert.equal(c.emps[r[0].by].name,h.run('B.name'));assert.deepEqual(Object.keys(r[0]).sort(),['b','by','end','k','m','r','s','st','u']);
  assert.deepEqual(d.emps[0].mpFirms.map(x=>[Object.keys(x).sort().join(),d.emps[x.by].name]),[['b,by,k,s,st',h.run('B.name')]]);assert.equal(b.emps[0].mpFirms,undefined);assert.equal(b.emps[0].culture.ops[0].t,'sirket');assert.equal(b.emps[b.emps[0].culture.ops[0].e].name,h.run('C.name'));
  for(const m of [c,d]){const s=JSON.stringify(m);assert.doesNotMatch(s,/"firm":/);assert.doesNotMatch(s,/"t":"sirket/);assert.equal(m.emps.slice(1).some(e=>e?.mpFirms||e?.culture?.ops),false);}assert.doesNotMatch(JSON.stringify(d),/Şirket İzni/);assert.match(JSON.stringify(b),/"firm":/);
  h.run('G.day+=1;for(const w of B.culture.ops){w.left-=1;}');const f=fark(3,c);assert.equal(f.ayni,true);assert.deepEqual(f.y.emps[0].mpFirms,r);
  h.run('B.embargo[3]=true;cultureTick(1)');const g=fark(3,f.y);assert.equal(g.ayni,true);assert.equal(g.y.emps[0].mpFirms[0].h,'ambargo');h.run('delete B.embargo[3];cultureTick(1)');return {farkBoyu:g.boy};
});
test('M4 · misafir ekranı: yatırımcı kendi şirketini ve işini, ev sahibi topraktaki tesisi, üçüncü yalnız tesisi okur; ekran dünyaya yazmaz; yerel komut simülasyon yürütmez',()=>{
  const b=guest(1),c=guest(3),d=guest(2);const H=g=>g.run('(()=>{const a=serialize(),x=UI.firmHtml();if(serialize()!==a)throw Error("yazdı");return x;})()');
  assert.match(H(b),/data-firm="\d+" data-st="1"/);assert.match(H(b),/İnşaat · \d+ ay kaldı/);assert.match(H(c),/data-foreign="\d+:/);assert.match(H(c),/alınan ücret/);assert.doesNotMatch(H(d),/data-foreign/);
  const p=g=>g.run(`UI.firmSystemHtml(G.p,G.sys[${SID}])`);assert.match(p(d),/data-foreign/);assert.doesNotMatch(p(d),/ücret|Kalan izin/);assert.match(p(b),/Şirketi kapat/);assert.equal(c.run(`cultureFirmFull(G.sys[${SID}])`),false);
  assert.match(b.run(`cultureOpQuote(G.p,'sirket_kur',[${h.run('firma().u')}]).why`),/İnşaat sürüyor/);
});
test('M5 · paket: süren inşaat, açık başvuru, iş ve gemi yeni host\'ta aynı; orada tamamlanır, ikinci ödeme yoktur; sürüm / protokol alanları değişmez',()=>{
  assert.equal(op('B','sirket_izin',SID,X+1,20,20,5),'ok');const s=J(h,'MP.snapshot()');assert.equal(s.ok,true,JSON.stringify(s).slice(0,300));const g=runtime({root:ROOT});g.run(read('mp0/mp-core.js'));g.sb.pk=JSON.stringify(s.pkg);
  assert.deepEqual(J(g,'(()=>{const p=JSON.parse(pk),v=StarsMP.validatePackage(p);if(!v.ok)return v;const l=StarsMP.loadWorld(p);return {ok:l.ok!==false&&!!G.emps[1],why:saveLoadReject()};})()'),{ok:true,why:null});const q='[G.emps[1].culture,G.construction,G.fleets.filter(f=>f.e===1).map(f=>f.building)]';assert.deepEqual(J(g,q),J(h,q));
  const son=`(()=>{const m=G.emps[1].res.min;for(let i=0;i<260;i++){G.day+=1;RemoteConstruction.tick();stepFleets(1);cultureTick(1);structTick(1);}const w=cultureFirms(G.emps[1])[0];return [w.st,G.emps[1].res.min===m,cultureOps(G.emps[1],'sirket_izin').length,RemoteConstruction.jobs(G.emps[1]).length];})()`;assert.deepEqual(J(g,son),[2,true,0,0]);return {mpVersion:s.pkg.mpVersion};
});
test('M6 · bildirim ve kapanış: uzak yatırımcı ve ev sahibi kurulumu birer kez duyar; kapatınca saha boşalır, ev sahibinin aynasından kalkar, yatırımcıda arşiv kalır',()=>{
  h.run(`var LOG=[];{const f=cultureNote;cultureNote=function(e,k,t,s){LOG.push([e.id,t]);return f.apply(this,arguments);};}cultureCommand(B,'geri_cek',[basvuru()]);LOG=[];gun(260)`);assert.equal(h.run('firma().st'),2);const l=J(h,'LOG').filter(x=>/kuruldu/.test(x[1])).map(x=>x[0]).sort();assert.deepEqual(l,[1,3]);
  assert.equal(op('B','sirket_kapat',h.run('firma().u')),'ok');assert.equal(J(h,'mir(3)').emps[0].mpFirms,undefined);assert.equal(J(h,'mir(1)').emps[0].culture.ops[0].st,3);assert.match(guest(1).run('UI.firmHtml()'),/ARŞİV/);ret(()=>op('B','sirket_kapat',h.run('firma().u')),/Açık şirket yok/);
});
if(process.env.STARS_CONTROL_ROOT)test('M7 · eski (#150) istemci: ev sahibi ve üçüncü oyuncunun aynası açılır, önerinin numarasıyla ret emri geçerlidir; şirketi olan yatırımcının aynasını açıkça reddeder, sessizce şirketsiz dünya kurmaz',()=>{
  const u=(h.run(`cultureCommand(B,'sirket_izin',[S3.id,X,40,20,5])`),h.run('basvuru()')),eski=i=>{const g=runtime({root:path.resolve(process.env.STARS_CONTROL_ROOT)});g.sb.S=h.run(`JSON.stringify(mir(${i}))`);const ok=g.run('deserialize(S)');return {ok,why:ok?null:J(g,'saveLoadReject()'),g};};
  const c=eski(3),d=eski(2),b=eski(1);assert.equal(c.ok,true,JSON.stringify(c.why));assert.equal(d.ok,true);assert.equal(b.ok,false);assert.match(JSON.stringify(b.why),/culture/);
  c.g.run('UI.openCulture()');assert.equal(op('C','yanit',1,u,0),'ok');assert.deepEqual(J(h,'cultureOps(B,"sirket_izin")'),[]);return b.why;
});
console.log('GEÇEN: '+pass+' KALAN: '+fail);process.exitCode=fail?1:0;
