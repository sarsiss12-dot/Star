'use strict';
/* KÜLTÜR-V3-BOYUTSAL.2 (BB4) — kalıcı portal: gerçek benimseme ve üretim, hazırlık, tek tüketim, elle geçiş, kayıt eşitliği, rota ve kapalı dünya ayrımı. */
const {assert,J,suite,runtime}=require('./helpers/kultur-v3-fixture'),{portal}=require('./helpers/kultur-v3-boyutsal2-fixture');
const S=suite(),test=S.test;
/* kesintisiz (N) ile kaydet-yükle (R) ve yeniden yükle (R2) kolları aynı gün sayısında bayt eşit */
const nr=(h,after)=>{h.sb.K=h.run('round()');const arm=n=>{const g=runtime();let s=h.sb.K;for(let i=0;i<n;i++){g.sb.K=s;assert.equal(g.run('deserialize(K)'),true,JSON.stringify(g.run('saveLoadReject()')));s=g.run('serialize()');}
  g.run('G.autoSave=false;var E=G.emps[0];'+after);return g.run('serialize()+RND_STATE');};
 const r=arm(1),r2=arm(2);h.run(after);assert.equal(r===r2,true,'R = R2');const a=h.run('serialize()+RND_STATE');if(a!==r){let i=0;while(a[i]===r[i])i++;throw Error('N ≠ R: '+a.slice(i-80,i+60)+' → '+r.slice(i-20,i+60));}};
const DAYS=`for(let i=0;i<N*2;i++){G.day+=.5;cultureTick(.5);stepFleets(.5);}`,run=n=>DAYS.replace('N',n);

test('PT1 · gerçek yol: BB4 puanla 18 ayda benimsenir, gemi tersanede 300 günde bir kez ödenir, portal ek bedelsiz açılır',()=>{
 const h=portal(['BB1','BB2']),o=J(h,`(()=>{const out={};E.culture.ops=undefined;delete E.culture.ops;E.techs.f_sensor=1;E.res.ara=2000;must('tek_warp',0);for(let i=0;i<2;i++)cultureWarpResearch(E);out.warp=cultureWarpHas(E,'warp');
  give(300);out.puan=E.culture.k;const a=cultureAdopt(E,'BB4');if(!a.ok)throw Error(a.why);out.puanSonra=E.culture.k;let ay=0;while(!cultureHas(E,'BB4')&&ay<20){quiet(30);ay++;}out.ay=ay;
  const Y=G.sys[0];Y.planets.find(p=>p.col).col.b.tersane=1;Y.queue=[];out.bedel=spent(()=>({ok:queueShip(E,Y,'por'),why:'kuyruk'}));out.gun=Y.queue[0].tot;E.res.ene=1e6;
  let g=0;while(!G.fleets.some(f=>f.ships.some(s=>s.c==='por'))&&g++<340)days(1);out.uretim=g;const f=G.fleets.find(f=>f.ships.some(s=>s.c==='por'));out.yer=f.sys;
  out.ac=spent(()=>op('portal_ac',f.id,40));quiet(44);out.erken=gates();quiet(1);out.sonra=[gates(),G.fleets.includes(f),jobs().length];round();return out;})()`);
 assert.equal(o.warp,true);assert.deepEqual([o.puan-o.puanSonra,o.ay],[300,18]);assert.deepEqual(o.bedel,{min:3600,ala:2400,ene:6000});assert.equal(o.gun,300);assert.ok(o.uretim>=300&&o.uretim<=301);assert.equal(o.yer,0);
 assert.deepEqual([o.ac,o.erken,o.sonra],[{},[],[[[1,0,40]],false,0]]);return o;
});
test('PT2 · kilitler ve iki bedel: BB1 + BB2 ister, BB3 istemez; Warp Drive ve Navigasyon Merkezi olmadan üretilmez; özel materyal açıkken Nulllit ve Aether zorunlu',()=>{
 for(const [ids,ok] of [[['BB1'],false],[['BB2'],false],[['BB1','BB2'],true]])assert.equal(J(portal(ids),"(give(300),cultureQuote(E,'BB4').ok)"),ok,ids.join());
 const why=(b,s=false)=>J(portal(['BB4'],s),`(()=>{${b};G._structAt=-1;const a=serialize(),r=shipBuildAccess(E,'por');return [r.ok,r.why||'',queueShip(E,G.sys[0],'por'),serialize()===a];})()`),yard="G.sys[0].planets.find(p=>p.col).col.b.tersane=1;G.sys[0].queue=[]";
 assert.match(J(portal(['BB2']),"shipBuildAccess(E,'por').why"),/Boyutsal Portal Gemisi/);
 let r=why(yard+";E.culture.ops=E.culture.ops.filter(w=>w.t!=='warp_tek')");assert.match(r[1],/Warp Drive/);assert.deepEqual(r.slice(2),[false,true]);
 r=why(yard+';delete G.sys[0].built.nav_merkez');assert.match(r[1],/Navigasyon/);assert.deepEqual(r.slice(2),[false,true]);
 r=why(yard,true);assert.deepEqual([r[0],r[2],r[3]],[true,false,true],'Nulllit / Aether yok');
 const c=J(portal(['BB4'],true),`(()=>{${yard};E.res.nul=E.res.aet=25;const b=spent(()=>({ok:queueShip(E,G.sys[0],'por')}));return [b,E.res.nul,E.res.aet];})()`);assert.deepEqual(c,[{min:2400,ala:1500,ene:3000,nul:20,aet:20},5,5]);
 assert.equal(J(portal(['BB4']),"(G.cfg.culture=false,shipBuildAccess(E,'por').ok)"),false);
 assert.match(J(portal(['BB2']),"(()=>{const f=ship();return same(()=>op('portal_ac',f.id,40));})()"),/Gereken kültür/);
});
test('PT3 · açılış: iki uç aynı adımda, gemi bir kez harcanır, yanındaki filo gemileri kalır; aynı ve ters çift yeniden açılmaz; hat, D ve rota değişmez',()=>{
 const h=portal(),o=J(h,`(()=>{const out={},g=()=>JSON.stringify([G.sys.map(s=>s.lanes),cultureWarpUnit(E),findPath(0,40,E),findPath(0,5,E)]),a=g();
  const f=newFleet(E,0,[{c:'por',h:1},{c:'ins',h:1},{c:'por',h:1}],'Karma');must('portal_ac',f.id,40);out.ikinci=same(()=>op('portal_ac',f.id,20));quiet(45);out.bir=[gates(),f.ships.map(s=>s.c)];
  out.ayni=same(()=>op('portal_ac',f.id,40));const t=ship(40);out.ters=same(()=>op('portal_ac',t.id,0));out.kendi=same(()=>op('portal_ac',f.id,0));out.bilinmez=(G.sys[41].seen=[],same(()=>op('portal_ac',f.id,41)));
  out.yok=[same(()=>op('portal_ac',f.id,99999)),same(()=>op('portal_ac',f.id,-1)),same(()=>op('portal_ac',12345,20)),same(()=>op('portal_ac',f.id))];
  must('portal_ac',f.id,20);quiet(45);out.iki=[gates(),f.ships.map(s=>s.c),culturePortalAt(0).length];out.degismez=a===g();round();return out;})()`);
 assert.match(o.ikinci,/hazırlığında/);assert.deepEqual(o.bir,[[[1,0,40]],['ins','por']]);assert.match(o.ayni,/zaten portal/);assert.match(o.ters,/zaten portal/);assert.match(o.kendi,/başka bir sistem/);assert.match(o.bilinmez,/bildiğin/);assert.ok(o.yok.every(Boolean));
 assert.deepEqual(o.iki,[[[1,0,40],[2,0,20]],['ins'],2]);assert.equal(o.degismez,true);
});
test('PT4 · iki devlet aynı bağlantıyı ters yönlerden hazırlar: ilk biten açar, ötekinin gemisi durur ve başka hedefe gidebilir',()=>{
 const o=J(portal(),`(()=>{chain('BB4',B);cultureOpAdd(B,{t:'warp_tek',k:'warp'});const a=ship(20),b=ship(40,B);must('portal_ac',a.id,40);quiet(1);const r=cultureCommand(B,'portal_ac',[b.id,20]);if(!r.ok)throw Error(r.why);round();quiet(45);
  const out={g:gates(),a:G.fleets.includes(a),b:G.fleets.includes(b)&&b.ships.length,is:[jobs().length,jobs(B).length]};const n=cultureCommand(B,'portal_ac',[b.id,30]);quiet(45);out.sonra=[n.ok,gates().length,G.fleets.includes(b)];return out;})()`);
 assert.deepEqual(o,{g:[[1,20,40]],a:false,b:1,is:[0,0],sonra:[true,2,false]});
});
test('PT5 · iptal, ayrılma, bölme, birleştirme, gemi kaybı ve iznin bitmesi hazırlığı durdurur; gemi (varsa) kalır, portal açılmaz; çatışma sayacı bekletir',()=>{
 const one=(b,s=0,to=40)=>J(portal(),`(()=>{G.notes=[];const f=ship(${s}),w=(must('portal_ac',f.id,${to}),jobs()[0]);quiet(10);${b};quiet(60);round();return [gates().length,jobs().length,G.fleets.filter(f=>f.ships.some(s=>s.c==='por')).length];})()`);
 assert.deepEqual(one("must('portal_iptal',f.id)"),[0,0,1]);assert.match(J(portal(),"(()=>{const f=ship();return same(()=>op('portal_iptal',f.id));})()"),/Süren/);
 assert.deepEqual(one("orderMove(f,1)"),[0,0,1]);assert.deepEqual(one("G.fleets=G.fleets.filter(x=>x!==f)"),[0,0,0]);
 assert.deepEqual(one("f.ships.push({c:'ins',h:1});splitType(E,f,'por',1)"),[0,0,1]);
 assert.deepEqual(one("const m=ship(0,E,'tem');const r=mergeFleetInto(E,m,[f]);if(!r.ok)throw Error(r.why)"),[0,0,1]);
 const izin="G.sys[40].owner=2;";assert.match(J(portal(),`(${"G.sys[40].owner=2"},(()=>{const f=ship();return same(()=>op('portal_ac',f.id,40));})())`),/geçiş iznin yok/);
 assert.deepEqual(one(izin),[0,0,1],'çıkış kapandı');
 assert.deepEqual(J(portal(),`(()=>{G.sys[40].owner=2;B.passage[0]=true;const f=ship();must('portal_ac',f.id,40);quiet(10);delete B.passage[0];quiet(1);const a=jobs().length;B.war[0]=E.war[2]=true;must('portal_ac',f.id,40);quiet(45);return [a,gates()];})()`),[0,[[1,0,40]]],'savaşta düşman ucu yasal');
 assert.deepEqual(J(portal(),"(()=>{const f=ship();must('portal_ac',f.id,40);quiet(10);f.combat=2;quiet(30);const l=jobs()[0].left;f.combat=0;quiet(34);const e=gates().length;quiet(1);return [l,e,gates().length];})()"),[35,0,1]);
});
test('PT6 · kalıcılık: kurucu elenir, kültürü silinir; portal durur, kapatma komutu yoktur, başka devlet geçer; aynı sistemden dokuz portal çıkar',()=>{
 const o=J(portal(),`(()=>{for(let i=0;i<9;i++)open(0,20+i);const n=culturePortalAt(0).length;E.dead=true;E.colonies=[];G.fleets=G.fleets.filter(f=>f.e!==0);quiet(30);G.sys[0].owner=-1;const f=ship(0,B,'kru'),r=go(B,f,3);fly();
  round();return {n,r:r.ok,sys:f.sys,kalan:gates().length,komut:Object.keys(CULTURE_OPS).filter(k=>k.startsWith('portal'))};})()`);
 assert.deepEqual(o,{n:9,r:true,sys:22,kalan:9,komut:['portal_ac','portal_iptal','portal_gec','portal_tercih']});
});
test('PT7 · elle geçiş: kültürsüz, dost, tarafsız ve düşman filo olağan kuralla 1 günde iki yönde geçer; bedel yok, kendiliğinden giriş ve geri sekme yok',()=>{
 const o=J(portal(),`(()=>{const out={};open(20,40);const k=ship(20,B,'kru'),s0=serialize().length;fly(5);out.kendiliginden=k.sys;const r0={...B.res};out.git=go(B,k,1).ok;out.yolda=[k.mv.portal,k.path.length];fly(1);out.var=[k.sys,k.mv,k.path.length];fly(5);out.sekme=k.sys;out.bedel=JSON.stringify(r0)===JSON.stringify(B.res);
  out.don=go(B,k,1).ok;fly(1);out.geri=k.sys;
  /* izin: silahlı filo sahip izni ister; sivil serbest; savaşta düşman girer */
  G.sys[40].owner=3;out.izinsiz=same(()=>go(B,k,1));const m=ship(20,B,'ins');out.sivil=go(B,m,1).ok;fly(1);out.sivilYer=m.sys;C.passage[2]=true;out.izinli=go(B,k,1).ok;G.day+=.5;stepFleets(.5);delete C.passage[2];fly(1);out.izinYolda=k.sys;
  const d=ship(20,E,'kru');E.war[3]=C.war[0]=true;out.dusman=go(E,d,1).ok;fly(1);out.dusmanYer=d.sys;round();return out;})()`);
 assert.deepEqual(o,{kendiliginden:20,git:true,yolda:[1,1],var:[40,null,0],sekme:40,bedel:true,don:true,geri:20,izinsiz:'Çıkış sisteminin sahibinden geçiş iznin yok',sivil:true,sivilYer:40,izinli:true,izinYolda:40,dusman:true,dusmanYer:40});
});
test('PT8 · geçersiz geçiş iz bırakmaz: uzak filo, sahte portal, başkasının filosu, yolda, çatışmada, hazırlıkta, işi olan; yolda bölünmez, emir çıkıştan sürer',()=>{
 const o=J(portal(),`(()=>{const out=[];open(20,40);const f=ship(20,B,'kru'),u=ship(30,B,'kru'),t=(k,g=f,e=B)=>out.push(same(()=>cultureCommand(e,'portal_gec',k)));
  t([u.id,1]);t([f.id,2]);t([f.id,0]);t([f.id,-1]);t([f.id,'x']);t([f.id]);t([999999,1]);t([f.id,1],f,E);f.combat=2;t([f.id,1]);f.combat=0;G.sys[20].cr=3;t([f.id,1]);G.sys[20].cr=0;f.surv=4;t([f.id,1]);f.surv=0;f.ord={t:'kol',s:1,p:0};t([f.id,1]);f.ord=null;
  f.path=[21];t([f.id,1]);f.path=[];const p=ship(20);must('portal_ac',p.id,30);t([p.id,1],p,E);if(!go(B,f,1).ok)throw Error('geçiş');t([f.id,1]);f.ships.push({c:'muh',h:1});const n=G.fleets.length;splitType(B,f,'muh',1);f.ships.pop();
  link(40,41);orderMove(f,41);fly(1);const a=f.sys;return {out,bol:G.fleets.length===n,ilk:a,devam:f.path.concat(f.mv?.to??[])};})()`);
 assert.equal(o.out.length,15);assert.ok(o.out.every(w=>typeof w==='string'&&w.length>5),JSON.stringify(o.out));assert.equal(o.bol,true);assert.ok(o.ilk===40||o.ilk===-1);assert.ok(o.devam.includes(41));return o.out;
});
test('PT9 · çıkışta düşman filosu: olağan varış ve gerçek muharebe başlar; filo geri dönmez',()=>{
 const o=J(portal(),`(()=>{open(20,40);B.war[3]=C.war[2]=true;const b=newFleet(B,20,Array.from({length:4},()=>({c:'kru',h:1})),'Saldıran'),c=newFleet(C,40,Array.from({length:4},()=>({c:'kru',h:1})),'Savunan');if(!go(B,b,1).ok)throw Error('geçiş');
  let cr=0;for(let i=0;i<8;i++){G.day+=.5;dailyTick(.5);cr=Math.max(cr,G.sys[40].cr||0);}return [cr>0||b.combat>0||c.combat>0||b.ships.length<4||c.ships.length<4||b.ships.some(s=>s.h<1),G.sys[20].cr||0];})()`);assert.deepEqual(o,[true,0]);
});
test('PT10 · kayıt: hazırlık, iptal, açılış, geçiş ve varış anında N = R = R2; tek tüketim ve tek varış; portal olmayan kayıtta alan yazılmaz',()=>{
 const at=(b,after)=>{const h=portal();h.sb.K=h.run('serialize()');assert.equal(h.run('deserialize(K)'),true);h.run('G.autoSave=false;E=G.emps[0];A=G.emps[1];B=G.emps[2];C=G.emps[3];');h.run(b);nr(h,after);return h;};
 let h=at("var f=ship();must('portal_ac',f.id,40);quiet(20)",run(30));assert.deepEqual(J(h,'[gates(),G.fleets.some(f=>f.ships.some(s=>s.c==="por"))]'),[[[1,0,40]],false]);
 at("var f=ship();must('portal_ac',f.id,40);quiet(44)",run(1)+run(5));at("var f=ship();must('portal_ac',f.id,40);quiet(20);must('portal_iptal',f.id)",run(50));at("open(20,40)",run(3));
 h=at("open(20,40);var f=ship(20,B,'kru');go(B,f,1)",run(3));assert.equal(h.run("f.sys"),40);
 h=at("open(20,40);var f=ship(20,B,'kru');go(B,f,1);G.day+=.5;stepFleets(.5)",run(3));assert.equal(h.run("f.sys"),40);at("open(20,40);var f=ship(20,B,'kru');go(B,f,1);fly(1)",run(3));
 assert.equal(J(portal(),"serialize().includes('portals')"),false);assert.equal(J(portal(),"(must('portal_ac',ship().id,40),serialize().includes('\"portals\"'))"),false);
});
test('PT11 · bozuk kayıt reddi: kapalı kültür, boş / fazla alanlı liste, sahte uç, ters sıra, çift bağlantı, ileri tarih, sahte geçiş ve hazırlık',()=>{
 const h=portal();h.run("open(20,40);open(0,30);var f=ship(20,B,'kru');go(B,f,1);G.day+=.5;stepFleets(.5);must('portal_ac',ship(5).id,33);var FID=f.id");const s=h.run('round()'),fid=h.run('FID'),g=runtime();g.sb.S=s;assert.equal(g.run('deserialize(S)'),true);
 const fl=d=>d.fl.find(f=>f.id===fid),job=d=>d.emps[0].culture.ops.find(w=>w.t==='portal');
 for(const f of [d=>{d.cfg.culture=false;},d=>{d.portals=[];},d=>{d.portals={};},d=>{d.portals[0].by=0;},d=>{delete d.portals[0].d;},d=>{d.portals[0].b=1e6;},d=>{d.portals[0].a=-1;},d=>{const p=d.portals[0];[p.a,p.b]=[p.b,p.a];},d=>{d.portals[0].b=d.portals[0].a;},
  d=>{d.portals[1]={...d.portals[0],id:2};},d=>{d.portals[1].id=7;},d=>{d.portals[0].d=d.day+5;},d=>{delete d.portals;},d=>{fl(d).mv.portal=9;},d=>{fl(d).mv.portal=2;},d=>{fl(d).mv.portal='1';},d=>{fl(d).mv.to=41;},d=>{fl(d).mv.t=1;},d=>{fl(d).mv.t=-1;},d=>{fl(d).mv.warp=3;},d=>{fl(d).sys=40;},d=>{fl(d).sys=20;},
  d=>{job(d).left=46;},d=>{job(d).left=0;},d=>{job(d).y=job(d).s;},d=>{job(d).y=1e6;},d=>{job(d).f='1';},d=>{d.emps[0].culture.done=d.emps[0].culture.done.filter(x=>x!=='BB4');}]){const d=JSON.parse(s);f(d);g.sb.S=JSON.stringify(d);assert.equal(g.run('deserialize(S)'),false,String(f));}
 assert.deepEqual(J(g,'G.portals.length'),2,'reddedilen kayıt çalışan dünyayı bozmaz');
});
test('PT12 · 100 ve 500 sistemde mesafe sınırı yok; portal otomatik rotaya, ikmale, ticaret hattına ve AI hedefine girmez',()=>{
 const out={};for(const [size,ai] of [['ulu',5],['s500',11]]){const g=runtime();out[size]=J(g,`(()=>{setupGame({...CFG,size:'${size}',aiCount:${ai},seed:22,culture:true,pirates:false});G.autoSave=false;const E=G.p,s=cultureState(E);const go=id=>{const n=CULTURE_BY_ID.get(id);for(const r of n.req)go(r);if(!s.done.includes(id)){s.done.push(id);s.in+=n.k;s.out+=n.k;}};go('BB4');
  const h=G.sys[E.home],far=G.sys.filter(x=>x.owner<0&&claimOf(x)<0).sort((a,b)=>dist(h,b)-dist(h,a))[0];far.seen.push(E.id);const f=newFleet(E,h.id,[{c:'por',h:1}],'P'),A=G.emps[1],probe=()=>JSON.stringify([findPath(h.id,far.id,E),findPath(h.id,far.id,A),supplyDistance(E,{sys:far.id,ships:[{c:'kru',h:1}],e:E.id}),cultureWarpUnit(E),G.emps.filter(e=>e.ai).map(e=>G.sys.map(x=>(findPath(e.home,x.id,e)||[]).length).join())]),a=probe();
  const r=cultureCommand(E,'portal_ac',[f.id,far.id]);if(!r.ok)throw Error(r.why);for(let i=0;i<45;i++){G.day++;cultureTick(1);}Commerce.memoReset();const D=dist(h,far)/cultureWarpUnit(E);return {sistem:G.sys.length,D:Math.round(D*10)/10,portal:G.portals.length,ayni:probe()===a,kayit:cultureEnvelopeIssue(JSON.parse(serialize()))};})()`);
  assert.equal(out[size].portal,1);assert.equal(out[size].ayni,true);assert.equal(out[size].kayit,null);assert.ok(out[size].D>5);}return out;
});
S.end();
