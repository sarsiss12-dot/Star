'use strict';
/* KÜLTÜR-V3-KALİTE.4B — MP (Node, gerçek mp-core + mirror + misafir dünyası). B (1) yatırımcı misafir, C (3) ev sahibi misafir, D (2) üçüncü bakış, H (0) host.
   N1 yükleme izni ve sevk yalnız var olan cultureOp komutuyla; N2 yetki, sahte miktar / şirket / rota, bayat ve yinelenen emir; N3 gizlilik ve ayna farkı;
   N4 misafir ekranı simülasyon yürütmez; N5 yük yoldayken paket yeni host'ta sürer, tek teslim; N6 donmuş depo tasfiyesi. */
const assert=require('assert/strict'),fs=require('fs'),path=require('path'),crypto=require('crypto');const {runtime}=require('./helpers/runtime');
const ROOT=path.resolve(__dirname,'..');let pass=0,fail=0;
function test(n,fn){try{const r=fn();pass++;console.log('✓ '+n+(r?' '+JSON.stringify(r):''));}catch(e){fail++;console.log('✗ '+n+' — '+String(e&&e.stack||e).slice(0,900));}}
const J=(h,x)=>JSON.parse(h.run('JSON.stringify('+x+')')),read=f=>fs.readFileSync(path.join(ROOT,'research',f),'utf8');
const h=runtime({root:ROOT});let n=0;h.sb.out=[];h.sb.rand=k=>crypto.createHash('sha256').update(String(n++)).digest('hex').slice(0,k*2);
for(const f of ['mp0/mp-core.js','mp6/mirror.js'])h.run(read(f));
h.run(`var MP=StarsMP.createHost({roomId:'k4b',random:rand,send:(c,t)=>out.push([c,t]),kick(){},lobby:{generate(s){const {culture:_c,cultureMul:_m,...d}=CFG;setupGame({...d,...s});G.autoSave=false;return {ok:true}}}});MP.installGuards();MP.setCapacity(4);
  var CFGR=MP.configure({size:'orta',aiCount:5,seed:22,culture:true});for(const [c,e]of [['B',1],['C',3]]){MP.onMessage(c,JSON.stringify({v:1,type:'hello',name:c}));MP.onMessage(c,JSON.stringify({v:1,type:'claim',empire:e}));MP.onMessage(c,JSON.stringify({v:1,type:'ready',value:true}));}
  if(!CFGR.ok||!MP.start().ok)throw Error('start');var seq={},H=G.emps[0],B=G.emps[1],C=G.emps[3],D=G.emps[2];for(const e of G.emps)e.ai=false;
  var go=(e,id)=>{for(const r of CULTURE_BY_ID.get(id).req)go(e,r);const s=cultureState(e),x=CULTURE_BY_ID.get(id);if(!s.done.includes(id)){s.done.push(id);s.in+=x.k;s.out+=x.k;}};go(B,'ET2');
  for(const e of [H,B,C,D]){Object.assign(e.res,{etk:500,min:5000,ala:5000,ene:5000});e.pact={};e.nap={};e.war={};e.embargo={};for(const o of [H,B,C,D])if(o!==e){e.contact[o.id]=true;e.rel[o.id]=60;}}
  var S3=G.sys[C.home],S1=G.sys[B.home],X=S3.planets.length;{const b=JSON.parse(JSON.stringify(S3.planets[0]));delete b.col;delete b.owner;S3.planets.push({...b,t:Object.keys(PLANETS).find(t=>PLANETS[t].k==='gaz'),name:'Dev',i:X});for(const e of [B,C,D])for(const k of ['seen','surv'])if(!S3[k].includes(e.id))S3[k].push(e.id);if(!S1.seen.includes(3))S1.seen.push(3);}
  if(!S3.lanes.includes(S1.id)){S3.lanes=[...S3.lanes,S1.id];S1.lanes=[...S1.lanes,S3.id];}S1.planets.find(p=>p.col).col.b.liman=2;
  G.fleets=G.fleets.filter(f=>f.e!==1);newFleet(B,S3.id,[{c:'ins',h:1}],'Usta');newFleet(D,S3.id,[{c:'bil',h:1}],'Göz');
  var mir=i=>{updateVision();return StarsMirror.build(i,{cosmeticSeed:1,log:[],news:[]});},firma=()=>cultureFirms(B,true)[0],gun=n=>{for(let i=0;i<n;i++){G.day+=1;RemoteConstruction.tick();stepFleets(1);cultureTick(1);structTick(1);Commerce.tick(1);if(G.day%30<1)cultureMonth();}};
  {const u=cultureCommand(B,'sirket_izin',[S3.id,X,40,20,10]);if(!u.ok||!cultureCommand(C,'yanit',[1,cultureOps(B,'sirket_izin')[0].u,1]).ok)throw Error('izin '+u.why);cultureCommand(B,'sirket_kur',[firma().u]);gun(260);if(firma().st!==2)throw Error('kurulum');gun(95);}`);
const SID=h.run('S3.id'),HOME=h.run('S1.id'),U=h.run('firma().u');
function cmd(c,x,cid){const k=h.sb.out.length,s=h.run(`seq['${c}']=(seq['${c}']||0)+1`);cid=cid||'k4b'+c+String(s).padStart(6,'0');h.sb.message=JSON.stringify({v:1,type:'cmd',seq:s,cid,cmd:x});h.run(`MP.onMessage('${c}',message)`);
  return h.sb.out.slice(k).map(([to,t])=>({to,...JSON.parse(t)})).find(m=>m.to===c&&m.type==='result');}
const err=r=>r.status==='ok'?'ok':(r.code||'')+(r.detail?.length?'|'+r.detail.join(' '):'');
const op=(c,name,...args)=>err(cmd(c,{kind:'cultureOp',op:name,args}));
const ret=(f,re)=>{const a=h.run('serialize()+RND_STATE'),r=f();assert.match(r,re);assert.equal(h.run('serialize()+RND_STATE')===a,true,'ret iz bıraktı: '+r);return r;};
function guest(i){const g=runtime({root:ROOT});g.sb.S=h.run(`JSON.stringify(mir(${i}))`);assert.equal(g.run('deserialize(S)'),true,JSON.stringify(g.run('saveLoadReject()')));g.run('var MP6Stars={S:{on:true}}');return g;}
const fark=(i,once)=>{h.sb.once=once;return J(h,`(()=>{const y=JSON.parse(JSON.stringify(mir(${i}))),d=StarsMirror.diff(once,y);return {y,ayni:JSON.stringify(StarsMirror.apply(JSON.parse(JSON.stringify(once)),d))===JSON.stringify(y),boy:JSON.stringify(d).length};})()`);};
const kor=`(()=>{const p=firma().prod,s=firma().sv||{};return p.total===p.stock+(s.r?.v||0)+(s.air||0)+(s.del||0)+(p.lost||0)&&!cultureFirmCargoIssue(G.commerce)&&!cultureEnvelopeIssue(JSON.parse(serialize()));})()`;

test('N1 · misafir yatırımcı yükleme izni ister, misafir ev sahibi reddeder / imzalar; ücret bir kez; sevk rezerv kurar, ertesi gün host yükler',()=>{
  assert.equal(op('B','sirket_yukleme',U,HOME,10,21,5),'ok');let u=h.run("cultureOps(B,'sirket_yukleme')[0].u");const a=J(h,'[B.res.etk,C.res.etk]');assert.equal(op('C','yanit',1,u,0),'ok');assert.deepEqual(J(h,'[B.res.etk,C.res.etk]'),[a[0]+10,a[1]]);
  assert.equal(op('B','sirket_yukleme',U,HOME,10,21,5),'ok');u=h.run("cultureOps(B,'sirket_yukleme')[0].u");assert.equal(op('B','revize',u,0,U,HOME,5,21,5),'ok');ret(()=>op('C','yanit',1,u,1),/Şartlar değişti/);assert.equal(op('C','yanit',1,u,1,1),'ok');assert.deepEqual(J(h,'[B.res.etk,C.res.etk]'),[a[0]+5,a[1]+5]);
  const m=h.run('B.res.min');assert.equal(op('B','sirket_gonder',U),'ok');assert.ok(h.run('firma().sv.r.v')>0);assert.equal(h.run('B.res.min'),m);h.run('gun(1)');assert.ok(h.run('firma().sv.air')>0);assert.equal(h.run(kor),true);return J(h,'firma().sv');
});
test('N2 · başkasının sevki / izni yönetilemez; uydurma miktar, şirket, liman, aktör geçmez; bayat ve yinelenen emir ikinci kez işlemez',()=>{
  for(const k of ['sirket_gonder','sirket_sevk_iptal'])ret(()=>op('C',k,U),/./);ret(()=>op('C','sirket_sevkiyat',U,HOME,1),/./);ret(()=>op('C','sirket_yukleme',U,HOME,5,21,5),/./);
  ret(()=>op('B','sirket_gonder',U,999999),/az|mal yok|hazırlan|dolu|./);ret(()=>op('B','sirket_gonder',4242),/yok/);ret(()=>op('B','sirket_sevkiyat',U,SID,1),/liman/);ret(()=>op('B','sirket_yukleme',U,HOME,5,9999,5),/./);ret(()=>err(cmd('B',{kind:'cultureOp',op:'sirket_gonder',args:[U],empire:3})),/./);
  h.run('gun(80)');const x={kind:'cultureOp',op:'sirket_gonder',args:[U]};if(h.run('!!firma().sv.r'))op('B','sirket_sevk_iptal',U);h.run('firma().sv.oto=0;gun(35)');assert.equal(cmd('B',x,'k4b-tekrar').status,'ok');const s=h.run('serialize()');cmd('B',x,'k4b-tekrar');assert.equal(h.run('serialize()'),s);ret(()=>err(cmd('B',x)),/hazırlanıyor/);assert.equal(op('B','sirket_sevk_iptal',U),'ok');ret(()=>op('B','sirket_sevk_iptal',U),/yok|geri çağrılamaz/);assert.equal(h.run(kor),true);
});
test('N3 · gizlilik: yatırımcı kendi deposunu, konvoyunu ve kapı kararını görür; ev sahibi yalnız izin şartını; üçüncü hiçbirini; fark uygulanınca ayna aynı',()=>{
  assert.equal(op('B','sirket_gonder',U),'ok');h.run('gun(1)');const b=J(h,'mir(1)'),c=J(h,'mir(3)'),d=J(h,'mir(2)'),w=b.emps[0].culture.ops.find(w=>w.u===U);
  assert.equal(b.emps[w.sv.z.e].name,h.run('C.name'));assert.ok(w.sv.air>0);const v=b.commerce.convoys.filter(v=>v.firma);assert.ok(v.length>=1);assert.deepEqual([v[0].e,v[0].to],[0,0]);assert.ok(v.every(v=>!v.history.length&&!v.attackers.length));assert.deepEqual(b.emps[0].mpFirmShip[U].slice(0,2),['izin','']);assert.equal(b.emps[0].mpFirmPorts[SID][0].t,HOME);
  const r=c.emps[0].mpFirms[0];assert.deepEqual(r.yuk&&Object.keys(r.yuk).sort(),['a','end','m']);for(const m of [c,d]){const t=JSON.stringify(m);assert.deepEqual(t.match(/.{40}("firma"|"sv":\{|mpFirmShip|mpFirmPorts|"air").{40}/g),null);assert.equal(m.commerce.convoys.length,0);}assert.equal(d.emps[0].mpFirms[0].yuk,undefined);
  h.run('gun(1)');const f=fark(1,b);assert.equal(f.ayni,true);const g=fark(3,c);assert.equal(g.ayni,true);assert.deepEqual(g.y.emps[0].mpFirms[0].yuk,r.yuk);return {farkYatirimci:f.boy,farkEvSahibi:g.boy};
});
test('N4 · misafir ekranı: yatırımcı sevkiyatı, ev sahibi izni okur; çizim dünyaya yazmaz, rota aramaz; yerel tik yük ve stok üretmez',()=>{
  const b=guest(1),c=guest(3),d=guest(2),H=g=>g.run('(()=>{const a=serialize();let n=0;const r=Commerce.route;Commerce.route=function(){n++;return r.apply(this,arguments);};const x=UI.firmHtml();Commerce.route=r;if(serialize()!==a)throw Error("yazdı");if(n)throw Error("rota "+n);return x;})()');
  const t=H(b);assert.match(t,/Yolda · \d konvoy/);assert.match(t,/Şimdi gönder/);assert.match(t,/30 günde [\d,]+ \/ 21 yüklendi/);assert.match(H(c),/data-load="1"/);assert.doesNotMatch(H(d),/data-load|data-firm-ship/);
  assert.match(b.run(`cultureOpQuote(G.p,'sirket_sevkiyat',[${U},${HOME},0]).why||'x'`),/Ayar zaten|x/);
});
test('N5 · yük yoldayken paket: yeni host aynı kayıtla sürer, mal bir kez varır; sürüm / protokol alanları aynı',()=>{
  const s=J(h,'MP.snapshot()');assert.equal(s.ok,true,JSON.stringify(s).slice(0,300));const g=runtime({root:ROOT});g.run(read('mp0/mp-core.js'));g.sb.pk=JSON.stringify(s.pkg);
  assert.deepEqual(J(g,'(()=>{const p=JSON.parse(pk),v=StarsMP.validatePackage(p);if(!v.ok)return v;const l=StarsMP.loadWorld(p);return {ok:l.ok!==false&&!!G.emps[1],why:saveLoadReject()};})()'),{ok:true,why:null});const q='[G.emps[1].culture,G.commerce]';assert.deepEqual(J(g,q),J(h,q));
  const son=`(()=>{const B=G.emps[1],w=cultureFirms(B)[0],a=w.sv.air,d=w.sv.del||0,m=B.res.min;for(let i=0;i<90;i++){G.day+=1;cultureTick(1);Commerce.tick(1);}return [w.sv.del-d===a,Math.abs(B.res.min-m-a/6000)<1e-9,w.sv.air??0,cultureFirmCargoIssue(G.commerce)];})()`;assert.deepEqual(J(g,son),[true,true,0,false]);return {mpVersion:s.pkg.mpVersion};
});
test('N6 · kapatma ve donmuş depo: izin sahibinindir, tasfiye sürer; fetihten sonra yeni sahibin rızası gerekir; ev sahibi satırı izinle biter',()=>{
  h.run('gun(60)');assert.equal(op('B','sirket_kapat',U),'ok');const a=h.run('cultureFirmOnSite(firma())');assert.ok(a>0);assert.equal(J(h,'mir(3)').emps[0].mpFirms[0].st,3);h.run('S3.owner=2');ret(()=>op('B','sirket_gonder',U),/yeni sahibinden/);h.run('S3.owner=3');if(h.run('!firma().sv.r'))assert.equal(op('B','sirket_gonder',U),'ok');h.run('gun(40)');
  if(h.run('cultureFirmHeld(firma())')){op('B','sirket_gonder',U);h.run('gun(40)');}assert.equal(h.run('cultureFirmHeld(firma())'),0);assert.equal(h.run(kor),true);assert.equal(J(h,'mir(3)').emps[0].mpFirms,undefined);assert.match(guest(1).run('UI.firmHtml()'),/Ana stoğa teslim edilen/);return {tasfiye:a};
});
console.log('GEÇEN: '+pass+' KALAN: '+fail);process.exitCode=fail?1:0;
