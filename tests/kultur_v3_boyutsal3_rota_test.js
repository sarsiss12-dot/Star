'use strict';
/* KÜLTÜR-V3-BOYUTSAL.3 B — portal rota kenarı: tercih, en iyi yol (bağımsız başvuru), çok bacaklı hareket, tercih değişimi, izin / savaş / çatışma, kayıt, otomasyon, önbellek ayrımı. */
const path=require('path');
const {assert,J,suite,runtime}=require('./helpers/kultur-v3-fixture'),{portal}=require('./helpers/kultur-v3-boyutsal2-fixture');
const S=suite(),test=S.test;
/* düz hat: 10–11–…–19 (150 birim aralık); portallar doğrudan listeye değil open() ile gerçek gemiyle açılır */
const LINE=`for(let i=10;i<20;i++){const s=G.sys[i];s.lanes.slice().forEach(j=>{G.sys[j].lanes=G.sys[j].lanes.filter(x=>x!==i);});s.lanes=[];}for(let i=10;i<20;i++){const s=G.sys[i];s.x=200*(i-10);s.y=5000;s.owner=-1;s.nebulaS=false;s.radiation=false;if(i>10)link(i-1,i);}
 for(const s of G.sys)for(const e of G.emps)if(!s.seen.includes(e.id))s.seen.push(e.id);
 var F=ship(10,E,'kru');const pref=(f,on,e=E)=>cultureCommand(e,'portal_tercih',[f.id,on]);const legs=f=>fleetRouteLegs(f).map(l=>l.k+':'+l.a+'-'+l.b);
 function until(f,n=80){let t=0;while((f.mv||f.path.length)&&t<n){G.day+=.5;stepFleets(.5);t+=.5;}return t;}`;
const line=()=>{const h=portal();h.run(LINE);return h;};
test('R1 · varsayılan kapalı: açık portal rotayı değiştirmez, alan yazılmaz; açılınca rota kısalır, elle geçiş her iki durumda çalışır; hat listesi değişmez',()=>{
 const o=J(line(),`(()=>{const out={},hat=JSON.stringify(G.sys.map(s=>s.lanes));open(11,18);orderMove(F,19);out.kapali=[F.path.length,legs(F),serialize().includes('usePortals')];out.sure0=until(F);
  F.sys=10;const r=pref(F,1);out.ac=r.ok;out.tekrar=same(()=>pref(F,1));orderMove(F,19);out.acik=[F.path.slice(),legs(F)];const est=fleetRouteLegs(F).reduce((n,l)=>n+l.days,0);out.tahmin=est;out.sure=until(F);out.yer=F.sys;out.don=(orderMove(F,10),F.path.slice());until(F);out.geri=F.sys;
  F.path=[];out.manuel=(()=>{F.sys=11;const a=go(E,F,1).ok;fly(1);return [a,F.sys];})();out.sahte=[same(()=>pref(F,1,B)),same(()=>pref(F,2)),same(()=>pref({id:1e6},1))];out.hat=hat===JSON.stringify(G.sys.map(s=>s.lanes));round();return out;})()`);
 assert.deepEqual(o.kapali,[9,['hat:10-19'],false]);assert.equal(o.ac,true);assert.deepEqual(o.acik,[[11,18,19],['hat:10-11','portal:11-18','hat:18-19']]);assert.equal(o.yer,19);assert.deepEqual(o.don,[18,11,10]);assert.equal(o.geri,10);
 assert.ok(o.sure>=o.tahmin&&o.sure<=o.tahmin+2,JSON.stringify(o));assert.ok(o.sure0>o.sure*2);assert.deepEqual(o.manuel,[true,18]);assert.equal(o.hat,true);return {gun:[o.sure0,o.sure,Math.round(o.tahmin*10)/10]};
});
test('R2 · en iyi yol: 100 / 500 sistem × 1 / 10 / 50 portal; findPath bedeli bağımsız Bellman-Ford başvurusuyla eşit, döngü yok, aynı girdi aynı yol; tercihsiz filo portalsız dünyayla aynı',()=>{
 const g=runtime(),out={};for(const [size,ai] of [['buyuk',5],['s500',8]])for(const n of [1,10,50]){const r=J(g,`(()=>{if(G.cfg?.size!=='${size}'){setupGame({...CFG,size:'${size}',aiCount:${ai},seed:22,culture:true,pirates:false});G.autoSave=false;}const E=G.p,N=G.sys.length;let z=7*${n}+N;const R=k=>(z=(z*1103515245+12345)%2147483648)%k;
  delete G.portals;const off=[];const cift=[];for(let i=0;i<14;i++)cift.push([R(N),R(N)]);const f=newFleet(E,E.home,[{c:'kru',h:1}],'t');for(const [a,b] of cift)off.push(findPath(a,b,E));
  G.portals=[];const set=new Set();while(G.portals.length<${n}){const a=R(N),b=R(N);if(a===b||set.has(Math.min(a,b)+':'+Math.max(a,b)))continue;set.add(Math.min(a,b)+':'+Math.max(a,b));G.portals.push({id:G.portals.length+1,a:Math.min(a,b),b:Math.max(a,b),d:0});}
  const same0=JSON.stringify(cift.map(([a,b])=>findPath(a,b,E,undefined,f)))===JSON.stringify(off);f.usePortals=true;const pace=culturePortalPace(f);
  /* başvuru: kenar listesi + Bellman-Ford */
  const ed=[];for(const s of G.sys)for(const v of s.lanes)ed.push([s.id,v,dist(s,G.sys[v])*relayLegFactor(E,s.id,v,false),G.sys[v].radiation?4:1]);for(const p of G.portals)ed.push([p.a,p.b,pace,G.sys[p.b].radiation?4:1],[p.b,p.a,pace,G.sys[p.a].radiation?4:1]);
  let kisa=0,portalli=0;for(const [i,[a,b]] of cift.entries()){const D=new Array(N).fill(Infinity);D[a]=0;for(let c=1;c;){c=0;for(const [u,v,w,r] of ed){const d=D[u]+w*(v===b?1:r);if(d<D[v]-1e-9){D[v]=d;c=1;}}}
   const p=findPath(a,b,E,undefined,f);if(JSON.stringify(p)!==JSON.stringify(findPath(a,b,E,undefined,f)))throw Error('kararsız');if(new Set(p).size!==p.length||p.includes(a)&&a!==b)throw Error('döngü');
   let u=a,c=0;for(const v of p){const L=culturePortalLeg(f,u,v);if(!L&&!G.sys[u].lanes.includes(v))throw Error('kopuk');if(L)portalli++;c+=(L?pace:dist(G.sys[u],G.sys[v])*relayLegFactor(E,u,v,false))*(v===b?1:G.sys[v].radiation?4:1);u=v;}
   if(Math.abs(c-D[b])>1e-6*Math.max(1,D[b]))throw Error('en iyi değil '+[a,b,c,D[b]]);if(off[i]&&p.length<off[i].length)kisa++;}
  G.fleets=G.fleets.filter(x=>x!==f);return {same0,kisa,portalli};})()`);assert.equal(r.same0,true);out[size+':'+n]=[r.kisa,r.portalli];}
 assert.ok(out['s500:50'][1]>5);return out;
});
test('R3 · çok portallı rota, sıraya ekleme, yolda yeni hedef ve durdurma: her bacak gerçek 1 gün, filo tek kopya, varış olağan',()=>{
 const o=J(line(),`(()=>{const out={};open(11,14);open(15,19);open(30,19);pref(F,1);orderMove(F,30);out.yol=[F.path.slice(),legs(F)];const iz=[];let g=0;while((F.mv||F.path.length)&&g++<90){G.day+=.5;stepFleets(.5);if(F.mv?.portal&&F.mv.t<=.5)iz.push(F.mv.portal);}out.iz=iz;out.yer=F.sys;
  F.sys=10;orderMove(F,14);orderMove(F,19,true);out.ek=F.path.slice();while(!F.mv?.portal){G.day+=.5;stepFleets(.5);}out.bacak=[F.sys,F.mv.to];orderMove(F,10);out.yeni=F.path.slice();until(F);out.sonYer=F.sys;
  orderMove(F,19);while(!F.mv?.portal){G.day+=.5;stepFleets(.5);}F.path=[];until(F);out.dur=[F.sys,F.mv,G.fleets.filter(x=>x.id===F.id).length];round();return out;})()`);
 assert.deepEqual(o.yol,[[11,14,15,19,30],['hat:10-11','portal:11-14','hat:14-15','portal:15-19','portal:19-30']]);assert.deepEqual(o.iz,[1,2,3]);assert.equal(o.yer,30);assert.deepEqual(o.ek,[11,14,15,19]);assert.deepEqual(o.bacak,[-1,14]);assert.deepEqual(o.yeni,[14,11,10]);assert.equal(o.sonYer,10);assert.deepEqual(o.dur,[14,null,1]);
});
test('R4 · tercihi yolda değiştirmek filoyu çoğaltmaz / kaybetmez: bacak biter, kalan portallar hatla değişir, yol yoksa güvenli durur; açınca tek hedefli emir kısalır, elle çizilmiş yol korunur',()=>{
 const o=J(line(),`(()=>{const out={};open(11,14);open(15,18);open(19,40);pref(F,1);orderMove(F,19);while(!F.mv?.portal){G.day+=.5;stepFleets(.5);}out.kapat=pref(F,0).ok;out.yol=[F.mv.portal,F.path.slice(),'usePortals' in F];until(F);out.yer=F.sys;
  F.sys=10;orderMove(F,19);out.once=F.path.length;pref(F,1);out.ac=F.path.slice();until(F);out.yer2=F.sys;F.sys=10;pref(F,0);orderMove(F,12);orderMove(F,10,true);orderMove(F,19,true);const w=F.path.slice();pref(F,1);out.ara=JSON.stringify(w)===JSON.stringify(F.path);
  F.path=[];F.sys=18;orderMove(F,40);out.ada=F.path.slice();pref(F,0);out.kes=F.path.slice();until(F);out.durdu=F.sys;out.adet=G.fleets.filter(x=>x.id===F.id).length;
  pref(F,1);const x=F.ships.push({c:'muh',h:1});out.bol=splitType(E,F,'muh',1).usePortals;round();return out;})()`);
 assert.equal(o.kapat,true);assert.deepEqual(o.yol,[1,[14,15,16,17,18,19],false]);assert.equal(o.yer,19);assert.equal(o.once,9);assert.deepEqual(o.ac,[11,14,15,18,19]);assert.equal(o.yer2,19);assert.equal(o.ara,true);assert.deepEqual(o.ada,[19,40]);assert.deepEqual(o.kes,[19]);assert.deepEqual([o.durdu,o.adet,o.bol],[19,1,true]);
});
test('R5 · geçiş anında yeniden denetim: izin kapanırsa başka açık yol, yoksa girişte bekleme + neden; savaşta düşman ucu yasal; çatışma bölgesinden girilmez; sivil izinsiz geçer; çıkıştaki düşman filosuyla olağan muharebe',()=>{
 const o=J(line(),`(()=>{const out={};const f0=cultureNote;cultureNote=(e,k,t,s)=>{(out.not||=[]).push([e.id,t,s]);return t;};open(11,18);pref(F,1);orderMove(F,19);G.sys[18].owner=3;C.passage={};link(17,19);const t=()=>{G.day+=.5;stepFleets(.5);};while(F.sys!==11)t();t();out.alt=[F.mv?.portal??null,F.path.at(-1)];until(F);out.altYer=F.sys;
  G.sys[17].lanes=G.sys[17].lanes.filter(x=>x!==19);G.sys[19].lanes=G.sys[19].lanes.filter(x=>x!==17);G.sys[18].owner=-1;F.sys=10;orderMove(F,19);G.sys[18].owner=3;until(F);t();out.kapali=[F.sys,F.path,F.mv];
  C.war[0]=E.war[3]=true;orderMove(F,19);G.sys[11].cr=2;for(let i=0;i<8;i++)t();out.catisma=[F.sys,F.mv];G.sys[11].cr=0;until(F);out.savas=F.sys;C.war[0]=E.war[3]=false;
  const m=ship(11,E,'ins');pref(m,1);orderMove(m,19);until(m);out.sivil=m.sys;cultureNote=f0;
  const dus=(gate)=>{const D=newFleet(C,18,Array.from({length:6},()=>({c:'kru',h:1})),'Savunan'),a=newFleet(E,gate?11:17,Array.from({length:6},()=>({c:'kru',h:1})),'Geçen');E.war[3]=C.war[0]=true;if(gate)pref(a,1);orderMove(a,19);let c=0;for(let i=0;i<60&&!c;i++){G.day+=.5;dailyTick(.5);c=a.combat||a.ships.length<6||a.ships.some(s=>s.h<1)?1:0;}G.fleets=G.fleets.filter(f=>f!==D&&f!==a);return c;};out.muharebe=[dus(false),dus(true)];return out;})()`);
 assert.deepEqual(o.alt,[null,19]);assert.equal(o.altYer,19);assert.deepEqual(o.kapali,[11,[],null]);assert.ok(o.not.some(n=>n[0]===0&&/portala giremedi/.test(n[1])&&/geçiş iznin yok/.test(n[2])));assert.deepEqual(o.catisma,[11,null]);assert.equal(o.savas,19);assert.equal(o.sivil,19);assert.deepEqual(o.muharebe,[1,1],'hatla ve portalla aynı');return o.not.length;
});
test('R6 · kültürsüz devlet de tercih açar ve portallı rota izler; kayıt: girişte, yolda ve çok bacak arasında N = R = R2; bozuk tercih reddedilir',()=>{
 for(const b of ["orderMove(F,19)","orderMove(F,19);while(!F.mv?.portal){G.day+=.5;stepFleets(.5);}","orderMove(F,19);while(F.sys!==18){G.day+=.5;stepFleets(.5);}"]){const h=line();h.run("open(11,18);open(19,40);E=B;F=ship(10,B,'kru');if(!pref(F,1,B).ok)throw Error('tercih');delete B.culture;var FID=F.id;K0=serialize();deserialize(K0);G.autoSave=false;F=G.fleets.find(f=>f.id===FID);"+b);
  const s=h.run('round()'),run="for(let i=0;i<30;i++){G.day+=.5;stepFleets(.5);}",arm=n=>{const g=runtime();let k=s;for(let i=0;i<n;i++){g.sb.K=k;assert.equal(g.run('deserialize(K)'),true,JSON.stringify(g.run('saveLoadReject()')));k=g.run('serialize()');}g.run('G.autoSave=false;'+run);return g.run('serialize()+RND_STATE');};
  const r=arm(1);assert.equal(r===arm(2),true);h.run(run);assert.equal(h.run('serialize()+RND_STATE')===r,true,b);assert.equal(h.run('F.sys'),19);
  const g=runtime(),id=h.run('FID');for(const f of [d=>{d.fl.find(f=>f.id===id).usePortals=1;},d=>{d.fl.find(f=>f.id===id).usePortals=false;}]){const d=JSON.parse(s);f(d);g.sb.K=JSON.stringify(d);assert.equal(g.run('deserialize(K)'),false);}}
});
test('R7 · otomasyon: keşif, savunma görevi ve güvenli sevkiyat yalnız filonun kendi tercihiyle portal kullanır; ikmal uzak uca portaldan ulaşmaz',()=>{
 const o=J(line(),`(()=>{const out={};open(11,18);const ctx=explorationContext(E);for(let i=10;i<20;i++)ctx.known.add(i);ctx.frontier=new Set(G.sys.map(s=>s.id));ctx.blocked=new Set();const yol=()=>explorationPath(explorationGraph(E,F,ctx),19);out.g0=yol();const s0=supplyDistance(E,{sys:18,ships:F.ships,e:0});F.usePortals=true;out.g1=yol();out.ikmal=s0===supplyDistance(E,{sys:18,ships:F.ships,e:0});
  delete F.usePortals;out.s0=reinforcementRoute(E,F,10,19);F.usePortals=true;out.s1=reinforcementRoute(E,F,10,19);const a=ship(19,E,'kru');F.rallyTo=undefined;Object.assign(F,{joinFleet:a.id,shipment:{fleet:a.id,safe:true,state:'ready',attempts:0,next:0}});let t=0;const n=a.ships.length;while(a.ships.length===n&&t<60){G.day+=.5;stepFleets(.5);t+=.5;}out.sevk=[a.ships.length-n,t];return out;})()`);
 assert.equal(o.g0.length,9);assert.deepEqual(o.g1,[11,18,19]);assert.equal(o.ikmal,true);assert.equal(o.s0.length,9);assert.deepEqual(o.s1,[11,18,19]);assert.equal(o.sevk[0],1);assert.ok(o.sevk[1]<40);return {sevk:o.sevk};
});
test('R8 · önbellek: ticaret rotaları portalı hiç görmez (portal öncesi / sonrası aynı); uç listesi yeni portalda ve yüklemede yenilenir; fiziksel hat kısaysa hat kullanılır',()=>{
 const o=J(line(),`(()=>{const out={};const T=()=>JSON.stringify(G.emps.filter(e=>!e.dead&&!e.wild).map(e=>empireIncome(e)));recalcMods(E);const a=T();open(11,18);out.gelir=a===T();out.uc=[culturePortalEnds().get(11),culturePortalEnds().get(40)??null];open(11,40);out.uc2=culturePortalEnds().get(11);const k=serialize();deserialize(k);G.autoSave=false;E=G.emps[0];out.uc3=culturePortalEnds().get(11);
  const f=newFleet(E,12,[{c:'kru',h:1}],'x');f.usePortals=true;G.sys[13].x=G.sys[12].x+4;G.portals.push({id:3,a:12,b:13,d:0});out.hat=culturePortalLeg(f,12,13);orderMove(f,13);out.kisa=fleetRouteLegs(f).map(l=>l.k);return out;})()`);
 assert.equal(o.gelir,true);assert.deepEqual([o.uc,o.uc2,o.uc3],[[[18],null],[18,40],[18,40]]);assert.equal(o.hat,null);assert.deepEqual(o.kisa,['hat']);
});
if(process.env.STARS_CONTROL_ROOT)test('R9 · eski sürüm sınırı: tercihli ve portallı yoldaki kayıt #143\'te açılır; filo kaybolmaz, bilinmeyen bacakta hatla sürer ya da durur',()=>{
 const h=line();h.run("open(11,18);pref(F,1);orderMove(F,19);while(!F.mv?.portal){G.day+=.5;stepFleets(.5);}var FID=F.id;var k1=round();F.sys=10;F.mv=null;F.path=[11,18,19];");const cp=require('child_process'),fs=require('fs'),os=require('os'),out=[];
 for(const x of ['k1','round()']){const p=path.join(os.tmpdir(),'r9-'+process.pid+'.save');fs.writeFileSync(p,h.run(x));out.push(JSON.parse(cp.execFileSync(process.execPath,['-e',`const {runtime}=require(${JSON.stringify(path.join(process.env.STARS_CONTROL_ROOT,'tests/helpers/runtime.js'))});const g=runtime();g.sb.K=require('fs').readFileSync(${JSON.stringify(p)},'utf8');const ok=g.run('deserialize(K)');g.run('G.autoSave=false;for(let i=0;i<160;i++){G.day+=.5;stepFleets(.5);}');console.log(JSON.stringify([ok,g.run('G.fleets.filter(f=>f.id===${h.run('FID')}).map(f=>f.sys).join()')]))`],{encoding:'utf8',env:{...process.env,STARS_ROOT:process.env.STARS_CONTROL_ROOT}}).trim().split('\n').pop()));fs.unlinkSync(p);}
 assert.deepEqual(out,[[true,'19'],[true,'19']]);return out;
});
S.end();
