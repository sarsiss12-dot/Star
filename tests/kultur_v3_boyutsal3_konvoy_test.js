'use strict';
/* KÜLTÜR-V3-BOYUTSAL.3 D — ticaret konvoyu portal kullanır: tek sefer, düzenli sözleşme, hediye; tercih, AI politikası, engel, kayıt, eski sürüm.
   Hat 0-1-2-3 (15 + 10 + 15 = 40 gün). Portal listesi doğrudan durum fikstürüdür (gerçek kuruluş P2 PT1 ve C A1'de). */
const {assert,J,suite,runtime}=require('./helpers/kultur-v3-fixture'),{hd}=require('./helpers/kultur-v3-boyutsal1-fixture');
const S=suite(),test=S.test;
const PRE=`E.ai=A.ai=false;const P=(...l)=>{G.portals=l.map(([a,b],i)=>({id:i+1,a:Math.min(a,b),b:Math.max(a,b),d:0}));Commerce.memoReset();};
 const yuk=(r='min',v=40,x={})=>({from:0,to:1,give:[{t:'cargo',r,v,source:0,target:3,...x}],want:[]}),POR={por:true};
 const pakt=()=>{E.pact[1]=A.pact[0]=G.day+9000;E.inc=A.inc={ene:50,min:50,yiy:50,ala:50,tuk:50};},ay=(x={})=>({from:0,to:1,give:[{t:'freight',r:'min',v:20,source:0,target:3,every:30,months:6,...x}],want:[{t:'freight',r:'ala',v:20,source:3,target:0,every:30,months:6,...x}]});
 const adim=n=>{G.day+=n;Commerce.tick(n);},son=()=>G.commerce.convoys.at(-1);
 function sefer(o,n=90){const a=[E.res.min,A.res.min],r=go(o);if(!r.ok)throw Error(r.why);let izi=[];for(let d=.5;d<=n;d+=.5){adim(.5);const v=son();if(v?.gate)izi.push([v.at,v.gate,v.x===G.sys[v.at].x&&v.y===G.sys[v.at].y]);if(v&&Commerce.terminal(v))return {gun:d,durum:v.status,yol:v.route,iz:izi.length?[izi[0],izi.length]:null,gonderen:E.res.min-a[0],alan:A.res.min-a[1]};}return {gun:n,durum:son()?.status||'yok',neden:son()?.reason};}`;
const w=(o={})=>{const h=hd({ids:['BB4'],...o});h.run(PRE);return h;};
test('K1 · tek sefer: tercih kapalıyken portal varken de hat (44 gün); açıkken 0-1 ⇢ 2-3 = 35 gün, konvoy girişte durur, 1 gün portalda; mal bir kez iner; hat graf ve hacim aynı',()=>{
 const run=x=>J(w(),`(P([1,2]),(()=>{const g=JSON.stringify(G.sys.map(s=>s.lanes)),r=sefer(yuk('min',40,${x}));r.ayni=g===JSON.stringify(G.sys.map(s=>s.lanes));r.por=son().por;round();return r;})())`);
 const yok=run('{}'),acik=run('POR');assert.deepEqual([yok.gun>=40,yok.durum,yok.iz,yok.alan,yok.por],[true,'delivered',null,40,undefined]);
 assert.equal(acik.durum,'delivered');assert.deepEqual(acik.yol,[0,1,2,3]);assert.ok(Math.abs(yok.gun-acik.gun-9)<=.5,yok.gun+' '+acik.gun);   /* seyir 40 → 31; ölçüm adımı yarım gün */
 assert.deepEqual(acik.iz[0],[1,1,true]);assert.deepEqual([acik.gonderen,acik.alan,acik.ayni,acik.por],[-40,40,true,true]);
 const uzak=J(w({lanes:false}),"(P([0,3]),[ret0(),sefer(yuk('min',40,POR))])".replace('ret0()',"same(()=>go(yuk()))"));assert.ok(uzak[0]);assert.deepEqual([uzak[1].durum,uzak[1].yol.join(),uzak[1].alan],['delivered','0,3',40]);return {hat:yok.gun,portal:acik.gun,hatsiz:uzak[1].gun};
});
test('K2 · düzenli sözleşme: iki yön ayrı yük, her sefer bir teslim; iki bacak da portaldan; toplamlar uyuşur; hediye aynı yoldan ve yalnız varışta iner',()=>{
 const run=x=>J(w(),`(()=>{P([1,2]);pakt();const a=[E.res.min,A.res.min,E.res.ala,A.res.ala],r=go(ay(${x}));if(!r.ok)throw Error(r.why);tick(200);tick(60);const V=G.commerce.convoys;round();return {n:V.length,ok:V.filter(v=>v.status==='delivered').length,gun:[...new Set(V.map(v=>Math.round(v.finished-v.started)))],yol:[...new Set(V.map(v=>v.route.join()))],d:[E.res.min-a[0],A.res.min-a[1],E.res.ala-a[2],A.res.ala-a[3]]};})()`);
 const a=run('{}'),b=run('POR');for(const o of [a,b]){assert.equal(o.n,o.ok);const n=o.n/2;assert.deepEqual(o.d,[-20*n,20*n,20*n,-20*n]);}
 assert.equal(b.yol.sort().join('|'),'0,1,2,3|3,2,1,0');assert.ok(Math.max(...b.gun)<=Math.min(...a.gun)-8,JSON.stringify([a.gun,b.gun]));assert.ok(b.n>=a.n);
 const g=J(w(),`(()=>{P([1,2]);const m=[E.res.min,A.res.min],r=Commerce.sendGift(E,A,'min',30,{source:0,target:3},true);tick(20);const ara=A.res.min-m[1];tick(20);return [r.ok,son().por,ara,A.res.min-m[1],E.res.min-m[0],son().status,G.commerce.contracts[0].gift];})()`);
 assert.deepEqual(g,[true,true,0,30,-30,'delivered',true]);return {hat:a,portal:b};
});
test('K3 · tercih değişikliği gerçek yola yansır: yalnız gönderen, tekrar yok; hazırlıkta / yolda açılır, kapatınca hatla döner; hatsız konvoy portallı yolunda kalır; portal içindeyken bacak biter',()=>{
 const o=J(w(),`(()=>{const out={};P([1,2]);go(yuk());tick(5);const v=son(),c=G.commerce.contracts[0].id;out.b=Commerce.portalIssue(c,A,true);out.c=Commerce.portalIssue(c,C,true);out.kapali=Commerce.portalIssue(c,E,false);out.ac=Commerce.setPortal(c,E,true);out.tekrar=Commerce.portalIssue(c,E,true);round();
  while(!v.gate)adim(.5);out.icinde=[v.at,v.route.join(),v.step];out.kapat=Commerce.setPortal(c,E,false);out.ara=[v.gate,v.por];tick(1);out.cikti=[v.at,v.gate];tick(20);out.son=[v.status,A.res.min];round();return out;})()`);
 assert.match(o.b,/yalnız yükü gönderen/);assert.match(o.c,/yetkin yok/);assert.match(o.kapali,/zaten/);assert.equal(o.ac.ok,true);assert.match(o.tekrar,/zaten/);assert.equal(o.icinde[0],1);assert.deepEqual(o.kapat,{ok:true,kept:0,why:''});assert.deepEqual(o.ara,[1,null]);assert.deepEqual(o.cikti,[2,null]);assert.equal(o.son[0],'delivered');
 const k=J(w(),`(()=>{P([1,2]);go(yuk('min',40,POR));tick(4);const c=G.commerce.contracts[0].id;Commerce.setPortal(c,E,false);const x=sefer2();return x;function sefer2(){let d=4;while(!Commerce.terminal(son())&&d<90){adim(.5);d+=.5;}return [d,son().status,son().por];}})()`);assert.ok(k[0]>=40);assert.equal(k[1],'delivered');
 const kal=J(w({lanes:false}),`(()=>{P([0,3]);go(yuk('min',40,POR));tick(2);const r=Commerce.setPortal(G.commerce.contracts[0].id,E,false);tick(10);return [r,son().status];})()`);assert.equal(kal[0].kept,1);assert.equal(kal[1],'delivered');
 const yok=J(w(),"(go(yuk()),tick(3),Commerce.portalIssue(G.commerce.contracts[0].id,E,true))");assert.match(yok,/Açık portal yok/);
});
test('K4 · engel: çıkışta abluka → hatla sapma ya da güvenli bekleme, 180 günde tek kayıp, açılınca tek teslim; savaşan sahip, ambargo, tanınmayan çıkış ve hat kapasitesi eski kuralla reddeder; portal içindeki yük yağmalanamaz',()=>{
 const go4=(opt,b)=>J(w(opt),`(()=>{const out={},m=A.res.min;P([0,3]);go(yuk('min',40,POR));tick(2);const v=son();${b}round();out.v=[v.status,A.res.min-m,v.amount];return out;})()`);
 const dur=go4({lanes:false},'G.sys[3].cr=5;tick(40);out.b=[v.status,v.at];G.sys[3].cr=0;tick(30);');assert.deepEqual(dur.b,['blocked',0]);assert.deepEqual(dur.v,['delivered',40,0]);
 const kay=go4({lanes:false},'G.sys[3].cr=5;tick(200);out.l=Commerce.stats(0).lost.min;tick(30);');assert.deepEqual([kay.v[0],kay.v[1],kay.l],['destroyed',0,40]);
 const sap=J(w(),`(()=>{const m=A.res.min;P([0,2]);go(yuk('min',40,POR));tick(2);const v=son();G.sys[2].cr=5;tick(5);const b=v.status;G.sys[2].cr=0;const t=G.sys[2].owner;G.sys[2].cr=0;tick(60);return [b,v.status,A.res.min-m];})()`);assert.deepEqual(sap,['blocked','delivered',40]);
 const one=(b,x="yuk('min',10,POR)")=>J(w({lanes:false}),`(()=>{P([0,3]);${b};Commerce.memoReset();return same(()=>go(${x}));})()`);
 assert.match(one('A.embargo[0]=true'),/mbargo/);assert.match(one('E.war[1]=A.war[0]=true'),/[Ss]avaş/);assert.match(one('G.sys[3].cr=5'),/abluka|çatışma/i);assert.match(one('',"yuk('min',900,POR)"),/kapasite/);assert.ok(one('G.raids[Commerce.key(0,3)]=G.day+30'));
 const orta=J(w({lanes:false}),`(()=>{P([0,20],[20,3]);const q=()=>dealQuote(yuk('min',10,POR)).ok,r=[q()];E.known=E.known||{};const s=G.sys[20],seen=s.seen;s.seen=Array.isArray(seen)?seen.filter(x=>x!==0):{...seen,0:undefined};r.push(Commerce.known(E,s),q());s.seen=seen;s.owner=2;s.planets.forEach(p=>{});r.push(q());E.war[2]=C.war[0]=true;r.push(q());return r;})()`);assert.deepEqual([orta[0],orta[2],orta[4]],[true,false,false],JSON.stringify(orta));
 const yag=J(w({lanes:false}),`(()=>{P([0,3]);E.war[2]=C.war[0]=true;go(yuk('min',40,POR));tick(2);const v=son();while(!v.gate&&!Commerce.terminal(v))adim(.25);const f=newFleet(C,0,[{c:'kor',h:300}],'Akıncı');f.x=v.x;f.y=v.y;const ic=Commerce.attack(v,f);tick(2);return [ic,v.status];})()`);assert.deepEqual(yag,[false,'delivered']);
});
test('K5 · bozuk ya da çelişen tercih reddedilir ve iz bırakmaz; kayıt: yolda / portal içinde N = R, bozuk alan yüklenmez',()=>{
 const o=J(w(),`(()=>{P([1,2]);const r=x=>same(()=>go(yuk('min',10,x)));pakt();return [r({por:false}),r({por:1}),r({por:'x'}),r({por:true,dim:true}),same(()=>go({from:0,to:1,give:[yuk('min',5,POR).give[0],yuk('ala',5).give[0]],want:[]})),same(()=>go(ay({por:1})))];})()`);o.forEach((x,i)=>assert.ok(x,'vaka '+i));assert.match(o[4],/aynı portal seçimi/);
 for(const n of [3,10,0,20]){const h=w();h.run(`P([1,2]);go(yuk('min',40,POR));if(${n})for(let i=0;i<${n*2};i++)adim(.5);else while(!son()?.gate)adim(.5);`);if(!n)assert.equal(h.run('son().gate'),1,'portal içi');h.sb.K=h.run('serialize()');assert.equal(h.run('deserialize(K)'),true);h.sb.K=h.run('serialize()');const g=runtime();g.sb.K=h.sb.K;assert.equal(g.run('deserialize(K)'),true);
  const T='G.autoSave=false;for(let i=0;i<80;i++){G.day+=.5;Commerce.tick(.5);}JSON.stringify([G.commerce,G.emps.map(e=>e.res),RND_STATE])';assert.equal(h.run(T)===g.run(T),true,'gün '+n);
  const K=JSON.parse(h.sb.K),bad=f=>{const d=JSON.parse(JSON.stringify(K));f(d.commerce.convoys[0],d.commerce.contracts[0].legs[0],d);const x=runtime();x.sb.K=JSON.stringify(d);return x.run('deserialize(K)');};
  assert.equal(bad(v=>v.por=1),false);assert.equal(bad((v,l)=>l.por='x'),false);assert.equal(bad(v=>v.gate=9),false);if(n===3)assert.equal(bad(v=>v.gate=1),false);assert.equal(bad((v,l,d)=>{d.cfg.culture=false;}),false);}
});
test('K6 · AI politikası: alan yazılmadan kısa yolu seçer, uzun portalı seçmez; insan ortağın bacağı hatta kalır; portal yokken AI ve insan rotası aynı; aylık AI teklifi portal süresiyle hesaplanır',()=>{
 const o=J(w(),`(()=>{const out={},r=(a,b,s,t,p)=>Commerce.route(a,b,s,t,{portal:p})?.join();A.ai=true;out.yok=[r(A,E,3,0),Commerce.pathDays(A,[3,2,1,0])];P([1,2]);out.ai=[r(A,E,3,0),Commerce.pathDays(A,[3,2,1,0])];out.insan=Commerce.pathDays(E,[0,1,2,3]);P([0,6],[6,3]);out.iki=r(A,E,3,0);P([0,3]);out.dog=r(A,E,3,0);out.kendi=r(E,A,0,3);A.crisisSide=true;out.kriz=Commerce.portalOn(A);A.crisisSide=false;
  P([1,2]);pakt();go(ay());tick(60);const V=G.commerce.convoys;out.sevk=[...new Set(V.map(v=>v.e+':'+Math.round((v.finished??G.day)-v.started)+':'+('por' in v)))];round();return out;})()`);
 assert.deepEqual(o.yok,['3,2,1,0',40]);assert.deepEqual(o.ai,['3,2,1,0',31]);assert.equal(o.insan,40);assert.equal(o.dog,'3,0');assert.equal(o.kendi,'0,1,2,3');assert.equal(o.kriz,false);
 const g=k=>+o.sevk.find(x=>x.startsWith(k)).split(':')[1];assert.ok(g('0:')-g('1:')>=8,JSON.stringify(o.sevk));assert.ok(o.sevk.every(x=>x.endsWith('false')));return o;
});
test('K8 · ağırlıklı referans arayıcı (basit yolların tamamı, limanda sıfırlanan 5 sıçrama): 400 rastgele grafik × tercih açık / kapalı, döngü, kısa hatlı uzak uçlar, çoklu portal; gün eşit',()=>{
 const o=J(w({lanes:false}),`(()=>{let z=77;const R=n=>{z=(z*1103515245+12345)%2147483648;return z%n;},N=9,L=Commerce.hopLimit,out={yol:0,yok:0,portalli:0,cok:0,fark:[]};for(const s of G.sys)s.lanes=[];
  for(let i=0;i<N;i++){const s=G.sys[i];s.owner=-1;s.cr=0;s.seen=[...new Set([...(s.seen||[]),0,1])];}
  const port0=(i,e)=>{const p=G.sys[i].planets[0];p.owner=e;p.col.b.liman=6;};
  for(let k=0;k<400;k++){for(let i=0;i<N;i++){const s=G.sys[i];s.lanes=[];s.x=R(900);s.y=R(900);delete s.built;s.owner=-1;}
   for(let i=0;i<N;i++)for(let j=i+1;j<N;j++)if(R(100)<28){G.sys[i].lanes.push(j);G.sys[j].lanes.push(i);}
   const l=[],n=R(5);for(let i=0;i<n;i++){const a=R(N),b=R(N);if(a!==b&&!l.some(p=>p.includes(a)&&p.includes(b)))l.push([a,b]);}P(...l);
   for(const s of [4,6])if(R(2))G.sys[s].built={tic_ist:0};G._structAt=-1;Commerce.memoReset();
   for(const on of [true,undefined]){const E2=(a,b)=>{const lane=G.sys[a].lanes.includes(b),d=lane?Math.max(1,dist(G.sys[a],G.sys[b])/Commerce.speed):Infinity;return on&&l.some(p=>p.includes(a)&&p.includes(b))?Math.min(1,d):d;};
    let best=Infinity;const dfs=(at,h,c,seen)=>{if(c>=best)return;if(at===3){best=c;return;}if(h>=L)return;for(let n=0;n<N;n++){const d=E2(at,n);if(d===Infinity||seen.has(n)||!Commerce.openEnd(E,A,n))continue;seen.add(n);dfs(n,n!==3&&Commerce.relay(E,G.sys[n])?0:h+1,c+d,seen);seen.delete(n);}};dfs(0,0,0,new Set([0]));
    const r=Commerce.route(E,A,0,3,{portal:on}),got=r?Commerce.pathDays(E,r,on):Infinity;if(Math.abs(got-best)>1e-9||(r===null)!==(best===Infinity))out.fark.push([k,!!on,got,best]);if(r)out.yol++;else out.yok++;const g=on&&r?r.slice(1).filter((x,i)=>Commerce.portalLeg(r[i],x)).length:0;if(g)out.portalli++;if(g>1)out.cok++;}}
  out.fark=out.fark.slice(0,4);return out;})()`);assert.deepEqual(o.fark,[]);assert.ok(o.yol>300&&o.yok>50&&o.portalli>60&&o.cok>10,JSON.stringify(o));return o;
});
if(process.env.STARS_CONTROL_ROOT)test('K7 · eski sürüm (#143): yoldaki portal tercihli konvoy yüklenir; girişte hatla devam edip bir kez teslim eder',()=>{
 for(const n of [5,0]){const h=w();h.run(`P([1,2]);go(yuk('min',40,POR));if(${n})for(let i=0;i<${n*2};i++)adim(.5);else while(!son()?.gate)adim(.5);`);const g=runtime({root:process.env.STARS_CONTROL_ROOT});
  assert.equal(g.run("typeof Commerce.portalLeg"),'undefined','kontrol kökü');g.sb.K=h.run('serialize()');assert.equal(g.run('deserialize(K)'),true);const r=J(g,`(()=>{const m=G.emps[1].res.min;for(let i=0;i<120;i++){G.day+=.5;Commerce.tick(.5);}return [G.commerce.convoys[0].status,G.emps[1].res.min-m];})()`);assert.deepEqual(r,['delivered',40],'gün '+n);}
});
S.end();
