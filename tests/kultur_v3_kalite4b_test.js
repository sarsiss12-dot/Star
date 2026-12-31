'use strict';
/* KÜLTÜR-V3-KALİTE.4B — yükleme izni, rezerv, gerçek konvoy, otomatik sevkiyat, donmuş depo ve kayıt. Eski sürüm kolları STARS_CONTROL_ROOT=<9d2488f4>. */
const fs=require('node:fs'),path=require('node:path');
const {assert,J,suite,runtime}=require('./helpers/kultur-v3-fixture'),{sevk}=require('./helpers/kultur-v3-kalite4b-fixture');
const S=suite(),test=S.test,CTL=process.env.STARS_CONTROL_ROOT&&path.resolve(process.env.STARS_CONTROL_ROOT);

test('Y1 · izin: ücret imzada bir kez, ret ve şart değişikliği; yalnız bu şirkete ve bu limana; liman / transit / askerî hak doğmaz',()=>{
 const o=J(sevk(),`(()=>{const hak=()=>JSON.stringify([Commerce.portRight(A,E),A.portTransit,E.portTransit,A.pact,E.pact,A.passage,E.passage,Commerce.portRight(C,E)]),h0=hak(),e0=E.res.etk,a0=A.res.etk,out={};
  must('sirket_yukleme',U,0,10,14,2);out.ayri=e0-E.res.etk;let q=cultureOps(E,'sirket_yukleme')[0];out.iki=op('sirket_yukleme',U,0,5,7,2).why;
  cultureCommand(A,'yanit',[0,q.u,0]);out.ret=[E.res.etk===e0,A.res.etk===a0,sv()?.z===undefined];
  must('sirket_yukleme',U,0,10,14,2);q=cultureOps(E,'sirket_yukleme')[0];must('revize',q.u,0,U,0,5,21,5);out.eski=cultureCommand(A,'yanit',[0,q.u,1,0]).ok;out.yabanci=cultureCommand(C,'yanit',[0,q.u,1,1]).ok;
  out.kabul=cultureCommand(A,'yanit',[0,q.u,1,1]).ok;out.tekrar=cultureCommand(A,'yanit',[0,q.u,1,1]).ok;out.ucret=[e0-E.res.etk,A.res.etk-a0];out.z=sv().z;out.hak=hak()===h0;out.baska=op('sirket_sevkiyat',U,0,1).why||'';
  out.limanlar=[op('sirket_yukleme',U,0,5,21,5).why,op('sirket_yukleme',U,3,5,21,5).why,op('sirket_yukleme',99999,0,5,21,5).why,op('sirket_yukleme',U,0,6,21,5).why,op('sirket_yukleme',U,0,5,1000,5).why];
  out.oteki=cultureCommand(C,'sirket_gonder',[U]).ok;return out;})()`);
 assert.equal(o.ayri,10);assert.match(o.iki,/açık/);assert.deepEqual(o.ret,[true,true,true]);assert.equal(o.eski,false);assert.equal(o.yabanci,false);assert.equal(o.kabul,true);assert.equal(o.tekrar,false);
 assert.deepEqual(o.ucret,[5,5]);assert.deepEqual([o.z.rev,o.z.e,o.z.t,o.z.a,o.z.m,o.z.end-o.z.d],[1,1,0,21,5,1800]);assert.equal(o.hak,true);assert.equal(o.oteki,false);for(const x of o.limanlar)assert.ok(x);
});
test('Y2 · üç ayrı işlem: rezerv ana stoğa dokunmaz, yükleme depodan bir kez düşer, varış ana stoğu bir kez artırır; defter gerçek stok farkına eşit',()=>{
 const o=J(sevk(),`(()=>{yuk();el();ay();const w=fir(U),out={},v0=w.prod.stock,m0=E.res.min,mark=EconomyLedger.state().next;must('sirket_gonder',U);out.rez=[w.prod.stock,sv().r.v,E.res.min-m0,yol().length];kor();gec(1);out.yuk=[w.prod.stock,sv().r?1:0,sv().air,E.res.min-m0,yol().length,yol()[0].status];kor();const at=[];let n=0;while(yol().length&&n++<100){gec(.5);if(yol()[0])at.push(yol()[0].at);}
  out.v0=v0;out.son=[E.res.min-m0,sv().del,sv().air??0,sv().son.v];out.yol=[...new Set(at)];out.gun=n/2;kor();gec(5);out.bir=E.res.min-m0;const x=EconomyLedger.view(E).events.filter(t=>t.id>=mark&&t.changes?.min);out.defter=[x.length,x.reduce((n,t)=>n+t.changes.min,0),x[0]?.label];out.sirket=EconomyLedger.view(E).events.filter(t=>t.id>=mark&&t.kind==='company').map(t=>[t.label,Object.keys(t.changes).length]);return out;})()`);
 assert.deepEqual(o.rez,[0,o.v0,0,0]);assert.deepEqual(o.yuk,[0,0,o.v0,0,1,'preparing']);const n=o.v0/6000;assert.ok(Math.abs(o.son[0]-n)<1e-9);assert.deepEqual(o.son.slice(1),[o.v0,0,o.v0]);assert.equal(o.bir,o.son[0]);
 assert.deepEqual(o.yol,[3,2,1]);assert.ok(o.gun>=14);assert.equal(o.defter[0],1);assert.ok(Math.abs(o.defter[1]-n)<1e-9);assert.match(o.defter[2],/konvoy teslimat/i);assert.deepEqual(o.sirket,[['Şirket deposundan konvoya yükleme',0],['Şirket yükü ana stoğa girdi',0]]);return {gun:o.gun,mineral:n};
});
test('Y3 · çift basış tek rezerv; yüklemeden önce iptal bir kez geri koyar; yola çıkan mal geri çağrılamaz; başkasının rezervi iptal edilemez',()=>{
 const o=J(sevk(),`(()=>{yuk();el();const w=fir(U),a=w.prod.stock;must('sirket_gonder',U);const r=op('sirket_gonder',U),out={iki:r.why,no:sv().no,cal:cultureCommand(A,'sirket_sevk_iptal',[U]).ok||cultureCommand(C,'sirket_sevk_iptal',[U]).ok};must('sirket_sevk_iptal',U);out.don=w.prod.stock===a;out.iptal2=op('sirket_sevk_iptal',U).why;kor();
  must('sirket_gonder',U);out.no2=sv().no;gec(1);out.yolda=op('sirket_sevk_iptal',U).why;out.konvoy=yol().length;kor();return out;})()`);
 assert.match(o.iki,/hazırlanıyor/);assert.equal(o.no,1);assert.equal(o.cal,false);assert.equal(o.don,true);assert.match(o.iptal2,/yok/);assert.equal(o.no2,2);assert.match(o.yolda,/geri çağrılamaz/);assert.equal(o.konvoy,1);
});
test('Y4 · kısmi yük ve kesir: 7 / 30 günlük miktar ve dar hat; sığmayan kesir depoda kalır, 1/6.000 tam sayı korunur',()=>{
 const o=J(sevk(),`(()=>{const w=fir(U);w.prod.stock+=1;w.prod.total+=1;yuk(U,5,7);el();const a=w.prod.stock,out={};must('sirket_gonder',U);out.kota=[a,sv().r.v,w.prod.stock];gec(1);kor();gec(20);out.tes=[sv().del,E.res.min];out.kota2=op('sirket_gonder',U).why;kor();
  const vol=Commerce.volume;Commerce.volume=()=>3.5;gec(30);must('sirket_gonder',U);out.dar=[sv().r.v,op('sirket_sevk_iptal',U).ok];Commerce.volume=vol;out.son=kor();return out;})()`);
 assert.deepEqual(o.kota,[100801,42000,58801]);assert.equal(o.tes[0],42000);assert.match(o.kota2,/30 günlük miktarı/);assert.deepEqual(o.dar,[21000,true]);assert.equal(o.son.reduce((a,b)=>a+b)%1,0);
});
test('Y5 · otomatik sevkiyat ayarla ve unut: parti dolunca kendi gider, üretim sürer; beklerken rota aranmaz; kapatınca yeni sefer yok, yoldaki sürer',()=>{
 const o=J(sevk({ham:true}),`(()=>{yuk();let n=0;const r0=Commerce.route;Commerce.route=function(){n++;return r0.apply(this,arguments);};const out={ay:[]};for(let i=0;i<24;i++){ay();out.ay.push(sv().del||0);kor();}out.no=sv().no;out.rota=n;out.kart=(G.inbox||[]).filter(x=>/evkiyat/.test(x.title)).length;
  must('sirket_sevkiyat',U,0,0);const no=sv().no;let g=0;ay(6);out.dur=[sv().no-no,fir(U).prod.stock];kor();must('sirket_sevkiyat',U,0,1);gec(1);out.ac=sv().no-no;gec(3);const y=yol().length;must('sirket_sevkiyat',U,0,0);gec(30);out.surer=[y,yol().length,sv().no-no];kor();return out;})()`);
 assert.ok(o.no>=6);assert.ok(o.ay.at(-1)>=6*16.8*6000);assert.ok(o.rota<=o.no*6,'rota araması '+o.rota);assert.equal(o.kart,0);assert.deepEqual(o.dur,[0,126000]);assert.equal(o.ac,1);assert.deepEqual(o.surer,[1,0,1]);return {sefer:o.no,rotaArama:o.rota};
});
test('Y6 · ortak kapasite: aynı hattın 30 günlük hacmi ve 256 konvoy sınırı normal ticaretle paylaşılır, iki yönde',()=>{
 const o=J(sevk(),`(()=>{yuk();el();const out={},V=Commerce.volume(E,3,0),v=Commerce.convoy({e:0,to:1,source:3,target:0,r:'min',route:[3,2,1,0]},V-5,1,0,0);v.started=G.day;Commerce.state().convoys.push(v);out.kalan=(must('sirket_gonder',U),sv().r.v/6000);must('sirket_sevk_iptal',U);v.loaded=V;out.dolu=op('sirket_gonder',U).why;Commerce.state().convoys.pop();
  const m=Commerce.maxConvoys;Commerce.maxConvoys=Commerce.liveCount();out.sinir=op('sirket_gonder',U).why;Commerce.maxConvoys=m;must('sirket_gonder',U);gec(1);out.ters=Commerce.lineUsed(E,3,0);return out;})()`);
 assert.equal(o.kalan,5);assert.match(o.dolu,/hacmi dolu/);assert.match(o.sinir,/sınırı dolu/);assert.ok(Math.abs(o.ters-16.8)<1e-9);
});
test('Y7 · yükleme anında kapı: izin sonu, savaş, ambargo, çatışma, kapalı liman, baskın, kopuk hat → rezerv bir kez döner, neden yazılır, konvoy doğmaz; engel kalkınca kendi sürer',()=>{
 const hal={izin:'sv().z.d-=100;sv().z.end=G.day-1',savas:'E.war[1]=A.war[0]=true',ambargo:'(A.embargo=A.embargo||{})[0]=1',saha:'S3.cr=1',liman:'G.sys[0].planets[0].col.b.liman=0',baskin:'(G.raids=G.raids||{})[Commerce.key(3,0)]=G.day+5',rota:'G.sys[2].cr=1;E.war[1]=false;G.sys[2].owner=2;G.sys[1].owner=2'};
 const want={izin:'bitti',savas:'savas',ambargo:'ambargo',saha:'saha',liman:'liman',baskin:'baskin',rota:'rota'},out={};
 for(const [k,js] of Object.entries(hal)){const o=J(sevk(),`(()=>{yuk();el();must('sirket_gonder',U);const a=fir(U).prod.stock+sv().r.v,m=E.res.min;G.day+=1;${js};cultureTick(1);const w=fir(U);return {don:w.prod.stock===a,r:!!sv().r,why:sv().why,n:yol().length,m:E.res.min===m,red:op('sirket_gonder',U).why,kor:kor().length};})()`);
  out[k]=o.why;assert.deepEqual([o.don,o.r,o.why,o.n,o.m,o.kor],[true,false,want[k],0,true,5],k);assert.ok(o.red,k);}
 const o=J(sevk(),`(()=>{yuk();E.war[1]=A.war[0]=true;gec(30);const a=[sv().why,sv().no??0];makePeace(E,A,{force:true,quiet:true});gec(45);return [a,sv().no,sv().del>0||sv().air>0,sv().why??null];})()`);assert.deepEqual(o,[['savas',0],1,true,null]);return out;
});
test('Y8 · yolda: yağma tam sayı kayıp, hat kesilince bekleme ve 180 günde yok oluş, sınır savaşı sahibin değişmesi; kayıp toplamı bir kez, mal geri dönmez',()=>{
 const o=J(sevk(),`(()=>{yuk();el();const mark=EconomyLedger.state().next;must('sirket_gonder',U);gec(4);const out={},v=yol()[0],a=sv().air;const l=cultureFirmLoot(v);v.amount-=l;v.lost+=l;v.plundered+=l;out.yagma=[a,cultureFirmUnits(l),sv().air,fir(U).prod.lost];kor();
  G.sys[0].planets[0].col.b.liman=0;for(const s of [0,1,2])G.sys[s].planets.forEach(p=>{if(p.col)p.col.b.liman=0;});gec(60);out.bekle=[yol().length,yol()[0]?.status];kor();gec(200);out.yok=[yol().length,sv().air??0,fir(U).prod.lost-out.yagma[3],sv().del??0,EconomyLedger.view(E).events.filter(t=>t.id>=mark&&t.kind==='cargoDelivery').length];kor();out.kart=(G.inbox||[]).filter(x=>/Şirket yükü kayboldu/.test(x.title)).length;return out;})()`);
 assert.equal(o.yagma[1],Math.floor(o.yagma[0]*.4));assert.equal(o.yagma[2],o.yagma[0]-o.yagma[1]);assert.equal(o.yagma[3],o.yagma[1]);assert.deepEqual(o.bekle,[1,'blocked']);assert.deepEqual(o.yok,[0,0,o.yagma[2],0,0]);assert.equal(o.kart,1);
 const s=J(sevk(),`(()=>{yuk();el();must('sirket_gonder',U);gec(3);const a=sv().air;E.war[1]=A.war[0]=true;gec(1);G.sys[3].owner=2;const k=kor();gec(40);return [a,k.length,sv().del??0,sv().air??0,fir(U).prod.lost??0];})()`);assert.equal(s[2]+s[3]+s[4],s[0]);return {yagma:o.yagma,elDegisim:s};
});
test('Y9 · rota değişimi ve portal tercihi: hat açılınca bekleyen konvoy sürer; portal yalnız gerçek geçişte kullanılır',()=>{
 const o=J(sevk(),`(()=>{yuk();el();must('sirket_gonder',U);gec(3);const v=yol()[0],out={};const L=G.sys[1].lanes.slice(),K=G.sys[2].lanes.slice();G.sys[2].lanes=K.filter(x=>x!==1);G.sys[1].lanes=L.filter(x=>x!==2);gec(20);out.bekle=v.status;G.sys[2].lanes=K;G.sys[1].lanes=L;gec(30);out.son=[v.status,sv().del>0];kor();out.portal=[op('sirket_portal',U,1).why,sv().por??null];return out;})()`);
 assert.equal(o.bekle,'blocked');assert.deepEqual(o.son,['delivered',true]);assert.match(o.portal[0],/portal yok/);assert.equal(o.portal[1],null);
});
test('Y10 · yenileme ve fetih: dolmuş 30 günlük pay yenilemede sıfırlanmaz; yeni sahip eski izinle bağlı değil, yeni rıza ister; kendi toprağında izin gerekmez',()=>{
 const o=J(sevk(),`(()=>{yuk(U,5,21,2);el();must('sirket_gonder',U);gec(1);const out={},n=sv().z.n;sv().z.end=G.day+100;yuk(U,5,21,2);out.pay=[n,sv().z.n,cultureFirmQuota(sv().z)];ay(3);
  G.sys[3].owner=2;out.el=[op('sirket_gonder',U).why,cultureFirmShipState(E,fir(U)).why];E.contact[2]=C.contact[0]=true;E.embargo={};out.yeni=op('sirket_yukleme',U,0,5,21,2).ok;const q=cultureOps(E,'sirket_yukleme')[0];out.eskiSahip=cultureCommand(A,'yanit',[0,q.u,1]).ok;out.imza=cultureCommand(C,'yanit',[0,q.u,1]).ok;out.git=op('sirket_gonder',U).ok;gec(20);kor();
  G.sys[3].owner=0;out.kendi=cultureFirmRight(E,fir(U)).k;out.gerek=op('sirket_yukleme',U,0,5,21,2).why;G.sys[3].owner=-1;out.bos=cultureFirmRight(E,fir(U)).k;kor();return out;})()`);
 assert.deepEqual(o.pay,[o.pay[0],o.pay[0],126000-o.pay[0]]);assert.ok(o.pay[0]>0);assert.match(o.el[0],/yeni sahibinden/);assert.equal(o.el[1],'el');assert.deepEqual([o.yeni,o.eskiSahip,o.imza,o.git],[true,false,true,true]);assert.equal(o.kendi,'own');assert.match(o.gerek,/gerekmez/);assert.equal(o.bos,'bos');
});
test('Y11 · donmuş depo: üretim ve sözleşme açılmaz; yalnız o günkü sahibin izniyle boşalır; son mal ve yol bitmeden kayıt budanmaz; yeni şirket eski malı almaz',()=>{
 const o=J(sevk(),`(()=>{const w=fir(U),out={};must('sirket_kapat',U);const a=w.prod.stock;out.st=[w.st,a];out.izin=op('sirket_gonder',U).why;(E.pact||(E.pact={}))[1]=A.pact[0]=G.day+9999;S3.planets[0].col&&(S3.planets[0].col.b.liman=3);out.hak=cultureFirmRight(E,w).why??cultureFirmRight(E,w).k;
  ay(14);out.kaldi=[!!fir(U),fir(U).prod.stock===a];const u2=kurulu();out.ayri=fir(u2).prod?.stock??0;out.eski=fir(U).prod.stock===a;const t=E.res.min;yuk(U,5,7,2);gec(90);out.bitti=kor();out.uret=fir(U).prod.total===w.prod.total;ay(13);const p=fir(U);out.budandi=p?p.st:null;return out;})()`);
 assert.deepEqual(o.st,[3,100800]);assert.match(o.izin,/izni yok/);assert.equal(o.hak,'izin');assert.deepEqual(o.kaldi,[true,true]);assert.equal(o.ayri,0);assert.equal(o.eski,true);assert.deepEqual(o.bitti,[0,0,0,100800,0]);assert.equal(o.uret,true);
});
test('Y12 · yok oluş ve elenme: depo + rezerv bir kez kayıp; yoldaki mal ayrı; toplam korunur',()=>{
 const o=J(sevk(),`(()=>{yuk(U,5,7);el();must('sirket_gonder',U);gec(1);const out={};gec(30);must('sirket_gonder',U);const w=fir(U),a=w.prod.stock+sv().r.v,d=(sv().del||0)+(sv().air||0);S3.planets[X].shattered=true;cultureTick(.5);cultureTick(.5);out.saha=[w.st,w.prod.stock,sv().r?1:0,w.prod.lost===a,(sv().del||0)+(sv().air||0)===d];kor();gec(30);out.sonra=w.prod.lost===a;return out;})()`);
 assert.deepEqual(o.saha,[3,0,0,true,true]);assert.equal(o.sonra,true);
 const e=J(sevk(),`(()=>{yuk(U,5,7);el();must('sirket_gonder',U);gec(3);must('sirket_kapat',U);const w=fir(U);E.dead=true;for(let i=0;i<20;i++){G.day+=1;cultureTick(1);Commerce.tick(1);}const ok=cultureEnvelopeIssue(JSON.parse(serialize()));return [w.prod.stock,sv()?.air??0,w.prod.lost===w.prod.total-(w.sv.del||0),ok,cultureFirmCargoIssue(G.commerce)];})()`);assert.deepEqual(e,[0,0,true,null,false]);
});
test('Y13 · uzun oyun: konvoy geçmişi budansa da toplam, son makbuz ve korunum kalır; 48 ay',()=>{
 const o=J(sevk({ham:true}),`(()=>{yuk(U,5,21,10);const L=Commerce.historyLimit;Commerce.historyLimit=3;const n0=E.res.min;for(let i=0;i<48;i++){ay();kor();}Commerce.historyLimit=L;return {k:kor(),konvoy:G.commerce.convoys.length,no:sv().no,son:sv().son.n,p:fir(U).prod.total};})()`);
 assert.ok(o.no>=14);assert.ok(o.konvoy<=5);assert.ok(o.son>=o.no-1);assert.ok(o.p>=47*33600&&o.p<=48*33600);assert.equal(o.k.reduce((a,b)=>a+b),o.p);return o;
});
test('Y14 · kayıt: rezervde, yolda, kısmi ve donmuş durumda yükle → sürdür kesintisiz oyunla aynı; bozuk kayıt reddedilir',()=>{
 const o=J(sevk(),`(()=>{const out={},dene=(k,n)=>{const a=serialize(),r=RND_STATE;gec(n);const b=[kor(),E.res.min,RND_STATE];yukle(a);if(serialize()!==a)throw Error(k+' bayt');gec(n);out[k]=JSON.stringify(b)===JSON.stringify([kor(),E.res.min,RND_STATE]);yukle(a);};
  yukle(serialize());yuk(U,5,14);el();must('sirket_gonder',U);dene('rezerv',25);gec(6);dene('yolda',25);const v=yol()[0],l=cultureFirmLoot(v);v.amount-=l;v.lost+=l;v.plundered+=l;dene('kismi',25);must('sirket_kapat',U);dene('donmus',60);
  const s=serialize(),w=d=>d.emps[0].culture.ops.find(w=>w.u===U),c=d=>d.commerce.convoys.find(v=>v.firma);out.bozuk=[d=>{w(d).sv.air++;},d=>{delete w(d).sv.air;},d=>{w(d).prod.total++;},d=>{w(d).sv.no=0;},d=>{w(d).sv.z.e=99;},d=>{w(d).sv.z.n=9e9;},d=>{w(d).sv.x=1;},d=>{w(d).k='maden4a';},d=>{c(d).firma=[U,7];},d=>{c(d).firma=[U];},d=>{c(d).to=1;},d=>{c(d).source=2;},d=>{d.commerce.convoys=[];},d=>{const x=JSON.parse(JSON.stringify(c(d)));x.id=d.commerce.nextConvoy++;d.commerce.convoys.push(x);},d=>{c(d).contract=5;},d=>{c(d).loaded+=.00001;},d=>{delete d.commerce;}].map(f=>{const d=JSON.parse(s);f(d);const r=deserialize(JSON.stringify(d));if(r)yukle(s);return !r;});out.saglam=deserialize(s);return out;})()`);
 assert.deepEqual([o.rezerv,o.yolda,o.kismi,o.donmus],[true,true,true,true]);assert.deepEqual(o.bozuk,Array(17).fill(true));assert.equal(o.saglam,true);
});
test('Y15 · sürüm: #153 kaydı (stoklu ve kayıplı şirket) yüklenir ve sevkiyata başlar; sevkiyat kaydını #153 sessizce değil açıkça reddeder; kullanılmamış kayıt aynı kalır',()=>{
 if(!CTL)return 'NOT RUN (STARS_CONTROL_ROOT yok)';
 const R=require(path.join(CTL,'tests/helpers/runtime.js')).runtime,F=require(path.join(CTL,'tests/helpers/kultur-v3-kalite3-fixture.js')).firma,old=F();
 old.run(`A.ai=C.ai=false;var U=kurulu(),U2=kurulu(X2);for(let i=0;i<180;i++){const m=Math.floor(G.day/30);G.day+=.5;cultureTick(.5);if(Math.floor(G.day/30)>m)cultureMonth();}S3.planets[X2].shattered=true;cultureTick(.5);`);const T=old.run('serialize()');
 const g=runtime();g.sb.S=T;assert.equal(g.run('deserialize(S)'),true,JSON.stringify(g.run('saveLoadReject()')));const k=R({root:CTL});k.sb.S=T;assert.equal(k.run('deserialize(S)'),true);assert.equal(g.run('serialize()'),k.run('serialize()'));
 const o=J(g,`(()=>{const E=G.p,A=G.emps[1],w=cultureOps(E,'sirket').find(w=>w.st===2),x=cultureOps(E,'sirket').find(w=>w.st===3);E.res.etk=100;const r=cultureCommand(E,'sirket_yukleme',[w.u,0,5,21,5]),q=cultureOps(E,'sirket_yukleme')[0],y=cultureCommand(A,'yanit',[0,q.u,1]);const s=cultureCommand(E,'sirket_gonder',[w.u]);G.day+=1;cultureTick(1);return {stok:[w.prod.stock,x.prod.lost],k:[w.k,x.k],ok:[r.ok,y.ok,s.ok],air:w.sv.air};})()`);
 assert.deepEqual(o.ok,[true,true,true]);assert.ok(o.air>0);assert.ok(o.stok[1]>0);assert.deepEqual(o.k,['maden4b','maden4a']);
 k.sb.S=g.run('serialize()');assert.equal(k.run('deserialize(S)'),false);return {eskiSurum:J(k,'saveLoadReject()')};
});
test('Y16 · AI ev sahibi: düşük değer reddedilir, taşınabilir hat değeri artırır; savaş / kötü ilişki kapalı; önizleme dünyaya ve RNG’ye dokunmaz; insan yerine yanıt vermez',()=>{
 const o=J(sevk(),`(()=>{const w=fir(U),q=(m,a,y,rel)=>{A.rel[0]=rel;return cultureFirmLoadWorth(E,A,{s:3,c:U,h:0,m,a,y});},out={},s=serialize(),r=RND_STATE;A.trust=A.trust||{};out.acik=[5,10,20].map(m=>q(m,21,5,30));out.kotu=q(20,21,5,-40);A.rel[0]=30;w.st=3;w.w='iptal';w.d=G.day;out.donmus=[5,10,20].map(m=>q(m,21,2,30));w.st=2;delete w.w;delete w.d;const p=G.sys[0].planets[0].col.b,l=p.liman;p.liman=0;out.limansiz=[5,10,20].map(m=>q(m,21,5,30));p.liman=l;
  A.rel[0]=30;must('sirket_yukleme',U,0,5,21,5);gec(10);out.insan=cultureOps(E,'sirket_yukleme').length;A.ai=true;const e=E.res.etk;gec(12);out.ai=[cultureOps(E,'sirket_yukleme').length,!!sv()?.z,E.res.etk-e];return out;})()`);
 assert.deepEqual(o.donmus,[false,true,true]);assert.equal(o.kotu,false);assert.equal(o.insan,1);assert.equal(o.ai[0],0);assert.equal(o.acik.at(-1),true);assert.ok(o.acik.filter(Boolean).length>=o.limansiz.filter(Boolean).length);return o;
});
test('Y17 · defter özeti: şirket yükü ana stok gideri ya da sözleşme sevki sayılmaz; 12 ayda olay toplamı = gerçek stok farkı',()=>{
 const o=J(sevk({ham:true}),`(()=>{yuk();const mark=EconomyLedger.state().next;let m=0,n=0;const f=G.commerce.contracts.length;const a=E.res.min;ay(5);const ev=EconomyLedger.view(E).events.filter(t=>t.id>=mark&&t.changes?.min);const z=resourceSummary(E,'min');return {fark:E.res.min-a,olay:ev.reduce((n,t)=>n+t.changes.min,0),son:ev.at(-1).label,ozet:{l:z.loaded,c:z.consumed,d:z.delivered},f};})()`.replace('resourceSummary(E','EconomyLedger.resourceSummary(E'));
 assert.ok(Math.abs(o.fark-o.olay)<1e-6);assert.ok(!(o.ozet.l>0));return o;
});
test('Y18 · çok tesis: her biri ayrı sayaç ve kimlik; toplu aç / kapat; ekran metni 4B öncesi ifadeleri taşımaz, dünyaya yazmaz',()=>{
 const o=J(sevk(),`(()=>{const u2=kurulu(X2);yuk(U);yuk(u2);ay(8);const out={k:[kor(U),kor(u2)],id:new Set(G.commerce.convoys.filter(v=>v.firma).map(v=>v.firma.join(':'))).size===G.commerce.convoys.filter(v=>v.firma).length};must('sirket_hepsi',0);out.kapali=[sv(U).oto,sv(u2).oto];out.bos=op('sirket_hepsi',0).ok;must('sirket_hepsi',1);out.acik=[sv(U).oto,sv(u2).oto];const s=serialize(),r=RND_STATE,h=UI.firmHtml();CommerceUI.modal=x=>{out.konvoy=x;throw 1;};try{CommerceUI.open('convoys');}catch(x){if(x!==1)throw x;}out.temiz=serialize()===s&&RND_STATE===r;out.metin=h;out.et2=JSON.stringify(CULTURE_BY_ID.get('ET2'));return out;})()`);
 assert.equal(o.id,true);assert.deepEqual([o.kapali,o.bos,o.acik,o.temiz],[[0,0],false,[1,1],true]);assert.doesNotMatch(o.metin,/4B|teslim edilen: 0/);assert.match(o.konvoy,/Şirket yükü · sevk/);assert.match(o.metin,/Otomatik sevkiyat: açık/);assert.match(o.metin,/Tahmini net/);assert.match(o.metin,/2 \/ 2 tesiste otomatik/);assert.doesNotMatch(o.et2,/4B/);
});
test('Y19 · imza kapsamı (tx own): yükleme izni, rezervi bırakan yenileme ve donmuş depo izni yalnız taraflara, günlüğe ve ekonomi geçmişine yazar; RNG aynı',()=>{
 const o=J(sevk(),`(()=>{const L=[],strip=()=>{const d=JSON.parse(serialize());delete d.log;delete d.economyHistory;for(const id of [0,1])d.emps[id]=0;return JSON.stringify(d);},T=CULTURE_TABLES.sirket_yukleme,sign=T.sign;
  T.sign=(e,w)=>{const a=strip(),r=RND_STATE,why=sign(e,w);L.push(!why&&strip()===a&&RND_STATE===r);return why;};
  yuk();el();must('sirket_gonder',U);fir(U).sv.z.end=G.day+100;const r=!!sv().r;yuk();const b=!sv().r;must('sirket_kapat',U);fir(U).sv.z.end=G.day;yuk();kor();return {L,r,b,st:fir(U).st};})()`);
 assert.deepEqual(o,{L:[true,true,true],r:true,b:true,st:3});
});
test('Y20 · günlük baskın taraması: baskın koşulu yoksa defter hiç ölçüm yapmaz, koşul doğunca yük bir kez yağmalanır ve bir kez yazılır',()=>{
 const o=J(sevk(),`(()=>{yuk();el();must('sirket_gonder',U);gec(1);const v=yol()[0],f=newFleet(C,v.at,[{c:'kor'}],'Baskın'),L=[],ob=EconomyLedger.observe;f.x=v.x;f.y=v.y;
  EconomyLedger.observe=function(l){L.push(l);return ob.apply(this,arguments);};const tara=()=>{L.length=0;v.riskAt=-1;Commerce.raidTick();return [L.filter(l=>/Yağmacı/.test(l)).length,v.attackers.length];};
  const out={filo:isArmed(f),baris:tara()};C.war[0]=true;E.war[C.id]=true;f.x+=161;out.uzak=tara();f.x-=161;out.savas=tara();out.kayip=v.lost>0;out.iki=tara();EconomyLedger.observe=ob;return out;})()`);
 assert.deepEqual([o.filo,o.baris,o.uzak,o.savas,o.kayip,o.iki],[true,[0,0],[0,0],[1,1],true,[0,1]]);
});
S.end();
