'use strict';
/* KÜLTÜR-V3-BOYUTSAL.1 (BB2) — hat dışı tek seferlik sivil yük: gerçek yükleme, tek bedel, tek teslim, uç denetimi, kayıp, kayıt eşitliği. */
const {assert,J,suite,runtime}=require('./helpers/kultur-v3-fixture'),{hd}=require('./helpers/kultur-v3-boyutsal1-fixture');
const S=suite(),test=S.test;
/* f, dünya kaydını ve RNG'yi değiştirmeden reddedilmeli; gerekçe döner */
const RET=`function ret(o){return same(()=>go(o));}
 function sefer(o,n=120){const a=[E.res.ene,E.res[o.give[0].r],A.res[o.give[0].r]],r=go(o);if(!r.ok)throw Error(r.why);for(let d=1;d<=n;d++){tick(1);const v=G.commerce.convoys.at(-1);if(v&&Commerce.terminal(v))return {gun:d,durum:v.status,enerji:E.res.ene-a[0],gonderen:E.res[o.give[0].r]-a[1],alan:A.res[o.give[0].r]-a[2]};}return {gun:n,durum:G.commerce.convoys.at(-1)?.status||'yok'};}`;
const w=o=>{const h=hd(o);h.run(RET);return h;};
test('BL1 · açık BB2: 2 D uzağa 80 maden 24 gün seyirle bir kez iner; 8 D normal hat 40 gün; bedel 50 Enerji bir kez; hiperyol grafiği aynı',()=>{
 const h=w(),o=J(h,`(()=>{const g=()=>JSON.stringify(G.sys.map(s=>s.lanes)),l=g(),q=cultureHdView(E,A,0,3,'min',80);const hd=sefer(cargo('min',80));round();return {q,hd,ayni:g()===l,toplam:goods('min')};})()`);
 const n=J(w(),`sefer({from:0,to:1,give:[{t:'cargo',r:'min',v:80,source:0,target:3}],want:[]})`);
 assert.deepEqual([o.q.ok,o.q.d,o.q.days,o.q.eta,o.q.ene,o.q.normal],[true,2,24,28,50,44]);assert.equal(o.hd.durum,'delivered');assert.deepEqual([o.hd.enerji,o.hd.gonderen,o.hd.alan],[-50,-80,80]);
 assert.ok(o.hd.gun<=29);assert.deepEqual([n.durum,n.enerji,n.alan],['delivered',0,80]);assert.ok(n.gun-o.hd.gun>=15);assert.equal(o.ayni,true);return {boyutsal:o.hd,normal:n};
});
test('BL2 · kilit, Warp Drive, Navigasyon Merkezi, menzil, liman, tanımadığın hat ve bozuk madde reddedilir; hiçbiri iz bırakmaz',()=>{
 const o=J(w({ids:['BB0']}),`[ret(cargo('min',10)),cultureHdView(E,A,0,3,'min',10).ok]`);assert.match(o[0],/Boyutsal Lojistik/);assert.equal(o[1],false);
 const one=(b,x="cargo('min',10)")=>J(w(),`(()=>{${b};Commerce.memoReset();return ret(${x});})()`);
 assert.match(one("E.culture.ops=E.culture.ops.filter(w=>w.t!=='warp_tek')"),/Warp Drive/);assert.match(one('delete G.sys[0].built.nav_merkez;G._structAt=-1'),/Navigasyon/);
 assert.match(J(w({far:2.01}),"ret(cargo('min',10))"),/menzil dışında: 2,01 D, en çok 2 D/);
 assert.match(J(w({ids:['BB2','BB3'],far:2.4}),"(cultureOpAdd(E,{t:'warp_tek',k:'kalib'}),ret(cargo('min',10)))"),/menzil/,'BB3 profili yüke uygulanmaz');
 assert.match(one('G.sys[3].planets[0].col.b.liman=0'),/liman/i);assert.match(one('E.war[1]=A.war[0]=true'),/[Ss]avaş/);assert.match(one('A.embargo[0]=true'),/mbargo/);
 assert.match(one('G.sys[3].cr=5'),/abluka|muharebe|çatışma/i);assert.match(one('G.raids[Commerce.key(0,3)]=G.day+30'),/yağma/);
 assert.match(one('',"cargo('min',10,{source:3,target:0})"),/liman/i);assert.match(one('',"cargo('min',10,{source:1})"),/liman/i);
 for(const x of ['{dim:false}','{dim:1}',"{dim:'x'}",'{source:undefined,target:undefined}'])assert.ok(one('',`cargo('min',10,${x})`),x);
 assert.match(one('',"{...cargo('min',10),give:[cargo('min',10).give[0],cargo('ala',10).give[0]]}"),/tek yük/);
 assert.match(one('',"{from:0,to:1,give:[],want:[{t:'cargo',r:'min',v:5,source:3,target:0,dim:true}]}"),/Boyutsal Lojistik/,'karşı tarafın kültürü gerekir');
 assert.ok(one('G.cfg.culture=false'));
 assert.ok(J(w(),"ret({from:0,to:1,give:[{t:'freight',r:'min',v:5,source:0,target:3,every:30,months:3,dim:true}],want:[]})"));
});
test('BL3 · normal hat olmasa da yasal uçlarla gider; yakın normal hat daha hızlı ve enerjisiz görünür',()=>{
 const h=w({lanes:false}),o=J(h,`(()=>{const q=cultureHdView(E,A,0,3,'min',80),n=ret({from:0,to:1,give:[{t:'cargo',r:'min',v:80,source:0,target:3}],want:[]});return {n,q:q.normal,hd:sefer(cargo('min',80))};})()`);
 assert.ok(o.n);assert.equal(o.q,null);assert.equal(o.hd.durum,'delivered');
 const y=J(w({lanes:false}),`(join2(0,3),Commerce.memoReset(),cultureHdView(E,A,0,3,'min',80))`);assert.ok(y.normal<y.eta);return {hatsiz:o.hd,yakin:[y.normal,y.eta]};
});
test('BL4 · enerji ve kapasite gerçek stoktan: yetmezse imza yok; imzadan sonra biterse yük çıkmaz, ödeme alınmaz; hat payı ikinci yükle aşılamaz; enerji yükü bedelle toplanır',()=>{
 assert.match(J(w(),"(E.res.ene=49,ret(cargo('min',80)))"),/enerji yetersiz: 50/);assert.match(J(w(),"ret(cargo('min',85))"),/kapasite/);assert.match(J(w(),"(E.res.min=79,ret(cargo('min',80)))"),/stok|yok|yetersiz/i);
 assert.match(J(w(),"(E.res.ene=129,ret(cargo('ene',80)))"),/enerji|stok|yetersiz/i);assert.equal(J(w(),"(E.res.ene=130,sefer(cargo('ene',80)))").enerji,-130);
 const o=J(w(),`(()=>{const out={};go(cargo('min',80));E.res.ene=10;const m=E.res.min;tick(3);out.bekle=[G.commerce.contracts[0].reason,E.res.ene,E.res.min-m,G.commerce.convoys.length];E.res.ene=60;tick(1);out.cik=[E.res.ene,E.res.min-m,G.commerce.convoys.length];tick(5);out.tek=E.res.ene;
  E.res.ene=500;out.tekrar=same(()=>go(cargo('min',80)));out.imza=go({from:0,to:1,give:[{t:'cargo',r:'ala',v:20,source:0,target:3}],want:[]}).ok;tick(20);const c=G.commerce.contracts[1];out.pay=[c.reason,c.cycle];tick(10);out.sonra=c.cycle;round();return out;})()`);
 assert.match(o.bekle[0],/enerji/);assert.deepEqual(o.bekle.slice(1),[10,0,0]);assert.deepEqual(o.cik,[10,-80,1]);assert.equal(o.tek,10);assert.ok(o.tekrar);assert.match(o.pay[0],/30 günlük/,'hat dışı yük aynı liman çiftinin kapasitesini kullanır');assert.deepEqual([o.imza,o.pay[1],o.sonra],[true,0,1]);return o;
});
test('BL5 · mallar: beş normal mal ve açık özel materyalde Nulllit / Aetherium gider; özel materyal kapalıyken gitmez',()=>{
 const out={};for(const r of ['min','ene','yiy','ala','tuk']){const x=J(w(),`sefer(cargo('${r}',40))`);assert.equal(x.durum,'delivered');assert.equal(x.alan,40);out[r]=x.enerji+(r==='ene'?40:0);}
 assert.equal(new Set(Object.values(out)).size,1);for(const r of ['nul','aet']){const x=J(w({strategic:true}),`sefer(cargo('${r}',4))`);assert.deepEqual([x.durum,x.alan,x.gonderen],['delivered',4,-4]);out[r]=x.enerji;}
 assert.equal(out.nul,out.min,'4 özel birim 40 normal birim ağırlığında');assert.ok(J(w(),"ret(cargo('nul',4))"));return out;
});
test('BL6 · yolda kayıp gerçektir: yakın düşman saldırısı yükün yüzde 40 kadarını alır, kalanı yok eder; varış ablukası bekletir, 180 günde kaybettirir; açılırsa tek teslim',()=>{
 const run=(b,x='')=>J(w(),`(()=>{const out={},m=A.res.min;go(cargo('min',80));tick(10);const v=G.commerce.convoys[0];${b}round();out.v=[v.status,v.reason,v.amount,A.res.min-m,E.res.ene];return out;})()`);
 const ab=run('G.sys[3].cr=5;tick(40);out.bekle=[v.status,v.t<1,A.res.min-m];G.sys[3].cr=0;tick(30);tick(30);');assert.equal(ab.bekle[0],'blocked');assert.equal(ab.bekle[2],0);assert.deepEqual([ab.v[0],ab.v[3]],['delivered',80]);
 const kay=run('G.sys[3].cr=5;tick(200);');assert.deepEqual([kay.v[0],kay.v[3]],['destroyed',0]);
 const sav=run('E.war[1]=A.war[0]=true;tick(20);out.bekle=[v.status,v.reason];tick(170);');assert.equal(sav.bekle[0],'blocked');assert.deepEqual([sav.v[0],sav.v[3]],['destroyed',0]);
 const yag=run("const f=newFleet(C,3,[{c:'kor',h:300}],'Akıncı'),l0=C.res.min;f.x=G.sys[3].x;f.y=0;E.war[2]=C.war[0]=true;tick(60);out.ganimet=C.res.min-l0;");assert.deepEqual([yag.v[0],yag.v[3],yag.ganimet],['raided',0,32]);return {ab,kay:kay.v,sav:sav.v,yag:yag.v};
});
test('BL7 · liman kaybı ve el değiştirme: kalkmadan önce bekler; yolda liman yok olursa alıcının başka limanına normal hatla devam eder, yoksa kaybolur; izinsiz üçüncü sahibe inmez',()=>{
 const run=(g,b)=>J(w(),`(()=>{const out={},m=A.res.min;go(cargo('min',80));tick(${g});const v=G.commerce.convoys[0];${b}out.v=[v.status,v.reason,v.target,A.res.min-m,v.dim];round();return out;})()`);
 const once=run(2,"delete G.sys[0].built.nav_merkez;G._structAt=-1;tick(10);out.dur=[v.status,v.step,v.t,v.reason];G.sys[0].built.nav_merkez=0;G._structAt=-1;tick(40);");
 assert.deepEqual(once.dur.slice(0,3),['blocked',0,0]);assert.match(once.dur[3],/Navigasyon/);assert.deepEqual([once.v[0],once.v[3]],['delivered',80]);
 const baska=run(10,"port(A,4);A.home=3;G.sys[4].planets[0].col.b.liman=6;xy(4,300,0);join2(3,4);G.sys[3].planets[0].col.b.liman=0;Commerce.memoReset();tick(80);");assert.deepEqual([baska.v[0],baska.v[2],baska.v[3],baska.v[4]],['delivered',4,80,0]);
 const yok=run(10,"G.sys[3].planets[0].col.b.liman=0;Commerce.memoReset();tick(200);");assert.deepEqual([yok.v[0],yok.v[3]],['destroyed',0]);
 const fetih=run(10,"const p=G.sys[3].planets[0];p.owner=2;p.col.e=2;G.sys[3].owner=2;A.colonies=[];C.colonies.push({s:3,p:0});A.war[2]=C.war[1]=true;Commerce.memoReset();tick(30);out.c=C.res.min;tick(170);");assert.deepEqual([fetih.v[0],fetih.v[3]],['destroyed',0]);
 const iptal=J(w(),"(()=>{const m=E.res.min,e=E.res.ene;go(cargo('min',80));const r=Commerce.cancel(1,E).ok;tick(20);round();return [!!r,G.commerce.convoys.length,E.res.min-m,E.res.ene-e];})()");assert.deepEqual(iptal.slice(1),[0,0,0]);return {once:once.v,baska:baska.v,yok:yok.v,iptal};
});
test('BL8 · hediye: aynı kargo yolu, ilişki yalnız varışta; takasta karşı mal normal hattan gider',()=>{
 const o=J(w(),`(()=>{const out={},r0=A.rel[0];out.s=Commerce.sendGift(E,A,'min',80,{source:0,target:3,dim:true}).ok;tick(20);out.yol=[A.rel[0]-r0,canli()[0].dim];tick(10);out.var=[A.rel[0]>r0,G.commerce.convoys[0].status];
  const x={...cargo('ala',40),want:[{t:'cargo',r:'tuk',v:20,source:3,target:0}]},a=[E.res.tuk,A.res.ala];go(x);tick(60);out.takas=[E.res.tuk-a[0],A.res.ala-a[1],G.commerce.convoys.slice(1).map(v=>v.dim===undefined)];round();return out;})()`);
 assert.deepEqual([o.s,o.yol,o.var],[true,[0,24],[true,'delivered']]);assert.deepEqual(o.takas,[20,40,[false,true]]);return o;
});
test('BL9 · kayıt: hazırlık, seyir, varış ve bitişte N=R=R2; bozuk ya da sahte kayıt reddedilir',()=>{
 for(const [ad,g] of [['imza',1],['hazırlık',3],['seyir',15],['varış',28],['bitiş',31]]){
  const run=m=>{const h=w();const load=()=>{h.sb.kayit=h.run('round()');assert.equal(h.run('deserialize(kayit)'),true,ad+JSON.stringify(h.run('saveLoadReject()')));h.run('E=G.p;A=G.emps[1];C=G.emps[2];');};
   h.run(`go(cargo('min',80));tick(${g});`);if(m!=='N')load();h.run('tick(1);');if(m==='R2')load();h.run('tick(40);');return J(h,'[G.emps.slice(0,3).map(e=>e.res),G.commerce,E.culture,RND_STATE]');};
  const n=run('N');assert.equal(n[1].convoys[0].status,'delivered');assert.deepEqual(run('R'),n,ad);assert.deepEqual(run('R2'),n,ad);}
 const h=w();h.run("go(cargo('min',80));tick(15);");const s=h.run('round()'),g=runtime();const yukle=f=>{const d=JSON.parse(s),c=d.commerce||d.world?.commerce;assert.ok(c,'ticaret kaydı bulunamadı');f(c.contracts[0].legs[0],c.convoys[0],c.contracts[0],d);g.sb.S=JSON.stringify(d);return g.run('deserialize(S)');};
 assert.equal(yukle(()=>{}),true);
 const bad=[l=>{l.dim=false;},l=>{l.dim=1;},l=>{l.fuel=30;},l=>{l.fuel=49;},l=>{delete l.fuel;},l=>{l.extended=true;},l=>{delete l.dim;},(l,v)=>{v.dim=1;},(l,v)=>{v.dim=-1;},(l,v)=>{v.dim='24';},(l,v)=>{delete v.dim;},(l,v)=>{v.dim=0;},(l,v)=>{v.fuel=0;},(l,v)=>{v.route=[0,1,2,3];},(l,v)=>{v.loaded=99;v.amount=99;},(l,v,c)=>{delete c.once;},(l,v,c,d)=>{delete (d.cfg||d.world.cfg).culture;}];
 bad.forEach((f,i)=>assert.equal(yukle(f),false,'bozuk '+i+': '+f));
});
test('BL10 · normal ticarete etkisi yok: BB2 benimsemek olağan konvoyun yolunu, süresini, bedelini ve RNG sırasını değiştirmez',()=>{
 const run=ids=>J(w({ids}),`(()=>{E.pact[1]=A.pact[0]=true;const f=(r,v,s,t)=>({t:'freight',r,v,source:s,target:t,every:30,months:3});if(!executeDeal({from:0,to:1,give:[f('min',20,0,3)],want:[f('ene',10,3,0)]}))throw Error('imza');go({from:0,to:1,give:[{t:'cargo',r:'ala',v:20,source:0,target:3}],want:[]});tick(100);return [E.res,A.res,G.commerce,RND_STATE];})()`);
 assert.deepEqual(run(['BB2']),run(['BB0']));
});
S.end();
