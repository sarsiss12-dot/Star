'use strict';
/* KÜLTÜR-V3-KALİTE.2A — ortak sözleşme çekirdeği (numara, revizyon, çok taraflı imza, rezerv, makbuz, yeniden doğrulama, atomik uygulama) ve kültür puanı çarpanı.
   'deneme' yalnız testin kaydettiği ödemeli türdür: gelecekteki şirket / banka maddesinin çekirdekteki yolunu sınar, oyunda yoktur.
   STARS_CONTROL_ROOT=<#147 kökü> verilirse numara yinelemesinin eski kusuru ve eski sürümün yeni kaydı açması da sınanır. */
const {assert,J,cult,roundTrip,suite,runtime}=require('./helpers/kultur-v3-fixture');
const S=suite(),test=S.test,CTL=process.env.STARS_CONTROL_ROOT;
const DIP=`while(G.emps.length<4){const o=JSON.parse(JSON.stringify(G.emps[1]));o.id=G.emps.length;o.name='Devlet '+o.id;o.colonies=[];G.emps.push(o);}
 for(const o of G.emps){o.dead=false;o.wild=false;o.war={};o.ally={};o.pact={};o.nap={};o.contact={};o.rel={};o.embargo={};o.res.etk=500;o.ai=false;for(const x of G.emps)if(x!==o){o.rel[x.id]=70;o.contact[x.id]=true;}}
 var B=G.emps[2],C=G.emps[3];
 function ask(id){return cultureAsks(G.emps[id]);}
 function yan(id,u,v=1,...r){return cultureCommand(G.emps[id],'yanit',[0,u,v,...r]);}
 function yes(id,v=1){const q=ask(id)[0];return yan(id,q.u,v,...(q.rev?[q.rev]:[]));}
 function et(){return G.emps.reduce((n,o)=>n+o.res.etk+cultureOps(o).reduce((n,w)=>n+(w.esc||[]).reduce((n,x)=>n+(x?.etk||0),0),0),0);}
 var son=()=>cultureSlips(E).at(-1)?.s,w0=()=>cultureOps(E).find(w=>w.q);
 /* serileştirilmiş dünya, kültür kaydı ve bildirim / haber dışında */
 function dunya(){const d=JSON.parse(serialize());for(const k of ['log','news','inbox','inboxUid','diplomaticInbox','events'])delete d[k];for(const e of d.emps)delete e.culture;return JSON.stringify(d);}`;
const DEN=`cultureTable('deneme',{n:'Deneme',node:'D1',days:60,cost:{etk:5},quiet:true,emp:i=>i<2,terms:['v'],max:24,
  parties:(e,a)=>a.slice(0,-1),rec:(e,a)=>({v:a.at(-1)}),v:w=>w.v>0,say:(e,w)=>w.v+' Etki',ask:(e,w)=>w.v+' Etki ödersin.',why:(e,a)=>a.at(-1)>0?null:'Tutar geçersiz',
  pays:(e,w)=>w.p.map(id=>({from:id,to:e.id,r:'etk',v:w.v})).concat({from:e.id,to:w.p[0],r:'etk',v:w.v*2}),
  agree:()=>globalThis.AIEVET!==false,sign:(e,w)=>{globalThis.IMZA=(globalThis.IMZA||0)+1;return globalThis.BOZ?globalThis.BOZ(e,w):null;}});`;
const dip=(...ids)=>{const h=cult(...ids);h.run(DIP+DEN);return h;};

test('T1 · numara hiç yinelenmez: aynı gün kapanan önerinin numarası yeni öneriye geçmez; eski onay yeni öneriyi imzalayamaz, sonucu söylenir',()=>{
 const o=J(dip('D1'),`(()=>{const out={},u=[];E.res.etk=5000;must('gundem','nap',1,2);u.push(w0().u);yes(1,0);out.kapandi=[!E.culture.ops,son()];must('gundem','pact',1,2);u.push(w0().u);out.eski=same(()=>yan(1,u[0]));out.pact=!!E.pact[1];
  for(let i=0;i<40;i++){must('geri_cek',w0().u);must('gundem','nap',1,2);u.push(w0().u);}out.artan=u.every((x,i)=>!i||x>u[i-1]);out.makbuz=E.culture.rc.length;out.enBuyuk=Math.max(...E.culture.rc.map(r=>r.u))===u.at(-2);round();return out;})()`);
 assert.deepEqual(o.kapandi,[true,'ret']);assert.match(o.eski,/açık değil: reddedildi/);assert.deepEqual([o.pact,o.artan,o.makbuz,o.enBuyuk],[false,true,16,true]);
 if(CTL){const fs=require('fs'),vm=require('path').join(CTL,'tests/helpers/kultur-v3-fixture.js');const h=require(vm).cult('D1');h.run(DIP.replace(/cultureSlips\(E\)\.at\(-1\)\?\.s/,'0'));
  const k=J(h,"(()=>{must('gundem','nap',1,2);const u=w0().u;yes(1,0);quiet(.5);G.day-=.5;must('gundem','pact',1,2);return [u,w0().u];})()");assert.equal(k[0],k[1],'#147 aynı numarayı verir');return {eskiKusur:k};}
});
test('T2 · şart değişince bütün onaylar düşer: aynı numara, artan revizyon, uzamayan son gün, yeniden alınmayan bedel; eski revizyonlu yanıt iz bırakmaz; 12 sınırı',()=>{
 const o=J(dip('D1','DA1'),`(()=>{const out={};must('gundem','nap',1,2);const u=w0().u;yes(1);quiet(3);const left=w0().left,e0=E.res.etk;out.q=w0().q.slice();
  out.ayni=same(()=>op('revize',u,0,'nap',1,2));out.taraf=same(()=>op('revize',u,0,'pact',1,3));out.bozuk=same(()=>op('revize',u,0,'yok',1,2));out.baskasi=same(()=>cultureCommand(A,'revize',[u,0,'pact',0,2]));
  must('revize',u,0,'pact',1,2);const w=w0();out.sonra=[w.u===u,w.rev,w.q.join(),w.left===left,E.res.etk===e0,ask(1)[0].rev];out.bayatOnay=same(()=>yan(1,u,1));out.bayatRet=same(()=>yan(2,u,0));out.bayatRevize=same(()=>op('revize',u,0,'nap',1,2));round();
  yes(1);yes(2);out.imza=[!!E.pact[1]&&!!A.pact[2],!!E.nap[1],son(),E.culture.rc[0].rev];
  delete E.pact[1];delete A.pact[0];must('gundem','nap',1,2);const v=w0().u;for(let i=0;i<12;i++)must('revize',v,i,i%2?'nap':'pact',1,2);out.sinir=same(()=>op('revize',v,12,'pact',1,2));
  must('guvence_oner',1,2);const g=cultureOps(E,'guvence_oner')[0].u;out.sabit=same(()=>op('revize',g,0,1,3));return out;})()`);
 assert.deepEqual(o.q,[1,0]);assert.match(o.ayni,/aynı/);assert.match(o.taraf,/başka taraf/);assert.ok(o.bozuk);assert.match(o.baskasi,/açık değil/);assert.deepEqual(o.sonra,[true,1,'0,0',true,true,1]);
 for(const k of ['bayatOnay','bayatRet','bayatRevize'])assert.match(o[k],/Şartlar değişti/);assert.deepEqual(o.imza,[true,false,'imza',1]);assert.match(o.sinir,/en çok 12/);assert.match(o.sabit,/değiştirilemez/);
});
test('T3 · rezerv: imza anında ayrılır, imzada alıcıya bir kez geçer; ret, geri çekme, süre, elenme ve şart değişiminde sahibine bir kez döner; toplam Etki korunur',()=>{
 const o=J(dip('D1'),`(()=>{const out={},m=()=>[E,A,B].map(o=>o.res.etk),t0=et(),ok=n=>{if(Math.abs(et()+n-t0)>1e-9)throw Error('toplam '+et()+' '+t0+' '+n);round();};let n=0;const ac=()=>{must('deneme',1,2,30);n+=5;ok(n);};
  const b=m();ac();out.teklif=m().map((x,i)=>x-b[i]);yes(1);ok(n);out.bir=m().map((x,i)=>x-b[i]);out.iki=same(()=>yan(1,w0().u));yes(2);ok(n);out.imza=m().map((x,i)=>x-b[i]);out.sayi=IMZA;out.esc=E.culture.ops===undefined;
  const c=m(),geri=k=>{const x=m().map((v,i)=>v-c[i]);out[k]=[x.join(),son()];c.splice(0,3,...m());ok(n);};
  ac();yes(1);yes(2,0);geri('ret');ac();yes(1);must('geri_cek',w0().u);geri('iptal');ac();yes(1);quiet(61);geri('sure');
  ac();yes(1);must('revize',w0().u,0,1,2,50);out.rev=w0().esc.map(x=>x?.etk||0);ok(n);yes(1);B.dead=true;quiet(1);B.dead=false;geri('elenme');
  A.res.etk=20;must('deneme',1,2,30);out.yetersiz=same(()=>yes(1));A.res.etk=500;must('geri_cek',w0().u);E.res.etk=64;out.kendi=same(()=>op('deneme',1,2,30));out.kendi2=(E.res.etk=65,op('deneme',1,2,30).ok);must('revize',w0().u,0,1,2,20);out.kucuk=E.res.etk;out.buyuk=same(()=>op('revize',w0().u,1,1,2,31));return out;})()`);
 assert.deepEqual(o.teklif,[-65,0,0]);assert.deepEqual(o.bir,[-65,-30,0]);assert.ok(o.iki);assert.deepEqual(o.imza,[-5,30,-30]);assert.equal(o.sayi,1);assert.equal(o.esc,true);
 assert.deepEqual([o.ret,o.iptal,o.sure,o.elenme],[['-5,0,0','ret'],['-5,0,0','iptal'],['-5,0,0','sure'],['-5,0,0','bozuk']]);assert.deepEqual(o.rev,[100,0,0]);assert.match(o.yetersiz,/Etki yetersiz/);assert.match(o.kendi,/Etki yetersiz/);assert.equal(o.kendi2,true);assert.equal(o.kucuk,20);assert.match(o.buyuk,/yetersiz/);
});
test('T4 · tümü ya da hiçbiri: imzanın her yerinde hata çıkarsa dünya, stoklar ve RNG öneri öncesi hâline döner, rezerv sahibine iner; mevcut türler dâhil',()=>{
 const h=dip('D1','DA0','DA1','DA3','DH2');
 const o=J(h,`(()=>{const out={};function savas(a,b){const x=G.emps[a],y=G.emps[b];x.war[b]=y.war[a]=true;x.warSince={[b]:G.day};y.warSince={[a]:G.day};x.warDefense={[b]:{since:G.day,defensive:false}};y.warDefense={[a]:{since:G.day,defensive:true}};warLedgerOpen(a,b,null);x.exh={[b]:90};y.exh={[a]:90};}
  const dene=(ad,kur,ids)=>{const T=CULTURE_TABLES[ad],sign=T.sign;kur();const son1=ids.pop();for(const i of ids)yes(i);const a=dunya(),r=RND_STATE;
   T.sign=(e,w)=>{const why=sign(e,w);if(why)throw Error(ad+': '+why);if(dunya()===a&&!T.yaz)throw Error(ad+' imza dünyaya yazmadı');RND_STATE++;throw Error('kırık');};
   const q=ask(son1)[0],res=yan(son1,q.u,1);T.sign=sign;const b=dunya();out[ad+(kur.k||'')]=[res.ok&&/İmzalanamadı/.test(res.text),b===a,RND_STATE===r,son(),!E.culture.ops];if(b!==a){let i=0;while(a[i]===b[i])i++;out.fark=ad+': '+a.slice(i-80,i+60)+' → '+b.slice(i-20,i+60);}};
  const k=(f,n)=>Object.assign(f,{k:n});CULTURE_TABLES.guvence_oner.yaz=0;
  dene('guvence_oner',()=>must('guvence_oner',1,2),[1,2]);
  A.embargo[2]=true;dene('gecis',k(()=>must('gecis',1,2,'ambargo'),'-ambargo'),[1,2]);
  A.pact[2]=B.pact[1]=true;dene('ultimatom',()=>must('ultimatom',1,'pakt',2),[1]);
  savas(1,2);E.intelP={1:100,2:100};E.intel={1:4,2:4};G.day+=720;dene('masa',k(()=>must('masa',1,2,'statuko'),'-statuko'),[1,2]);
  const a=dunya(),t=et();globalThis.BOZ=()=>{A.res.etk+=1000;G.sys[1].owner=2;return 'olmadı';};must('deneme',1,3,30);yes(1);const y=yes(3);out.gerekce=[y.text,et()===t-5,!E.culture.ops,son()];
  globalThis.BOZ=()=>{E.res.etk+=7;w0().v=31;return null;};must('deneme',1,3,30);yes(1);const m=[E,A,C].map(o=>o.res.etk),z=yes(3);globalThis.BOZ=null;
  /* imza kendi kaydının şartını değiştirir ve stoğa para koyarsa: hepsi geri alınır, herkes kendi payını alır */
  out.sart=[z.text,et()===t-10,!E.culture.ops,son(),[E,A,C].map((o,i)=>o.res.etk-m[i])];return out;})()`);
 assert.equal(o.fark,undefined,o.fark);for(const k of ['guvence_oner','gecis-ambargo','ultimatom','masa-statuko'])assert.deepEqual(o[k],[true,true,true,'bozuk',true],k);
 assert.deepEqual(o.gerekce,['İmzalanamadı: olmadı',true,true,'bozuk']);
 assert.deepEqual(o.sart,['İmzalanamadı: Şartlar imza sırasında değişti',true,true,'bozuk',[60,30,0]]);   /* KALİTE.2B: 2A'da sonuç hesaplanıyor, doğrulanmıyordu */
});
test('T4b · taraf kapsamlı işlem (tx own) yalnız taraflara, günlüğe ve ekonomi geçmişine yazar: kapsam dışında bayt farkı yok',()=>{
 const {trade}=require('./helpers/kultur-v3-kalite1-fixture'),h=trade(['ET1','ET3']);
 const o=J(h,`(()=>{const L={},strip=(e,w)=>{const d=JSON.parse(serialize());delete d.log;delete d.economyHistory;for(const id of cultureWho(e,w))d.emps[id]=0;return JSON.stringify(d);};
  for(const [k,T] of Object.entries(CULTURE_TABLES))if(T.tx==='own'){const sign=T.sign;T.sign=(e,w)=>{const a=strip(e,w),r=RND_STATE,why=sign(e,w);L[k]=!why&&strip(e,w)===a&&RND_STATE===r;return why;};}
  const a=lease(SHIP,A,5),b=lease(SHIP2,C,5);must('heyet',a.u);yes(A);b.left=50;must('kira_yenile',b.u,0,10);yes(C);
  let row;for(const r of ['yiy','min','ala','ene','tuk'])row=row||(x=>x&&[r,...x[1]])(cultureBrokerRows(E,[a.u,b.u,r])[0]);must('araci_oner',a.u,b.u,...row);yes(A);yes(C);
  if(!executeDeal(deal(A,'min',5,'ene',5,0,3,3)))throw Error('sözleşme');must('teminat_oner',G.commerce.contracts[0].id);yes(A);return [L,Object.entries(CULTURE_TABLES).filter(([,T])=>T.tx==='own').map(([k])=>k).sort()];})()`);
 for(const k of ['araci_oner','heyet','kira_yenile','teminat_oner','temsil'])assert.equal(o[0][k],true,k+' '+JSON.stringify(o[0]));assert.deepEqual(o[1],['araci_oner','banka_duzenle','banka_kredi','guvence_oner','heyet','kira_yenile','sirket_izin','sirket_yukleme','teminat_oner','temsil']);   /* sirket_izin: kapsamı kultur_v3_kalite3_test.js Ş15 · sirket_yukleme: kultur_v3_kalite4b_test.js Y19 · banka_kredi / banka_duzenle: kultur_v3_kalite5_test.js B8 */
});
test('T5 · imza anında yeniden doğrulama: koşulu bozulan öneri imzalanmaz; son imzada vazgeçen AI\'nın onayı düşer, payı döner, öneri açık kalır',()=>{
 const o=J(dip('D1','DA1'),`(()=>{const out={};must('guvence_oner',1,2);yes(1);A.war[2]=B.war[1]=true;out.savas=same(()=>yes(2));A.war={};B.war={};A.res.etk=10;const r=yes(2);out.teminat=[r.text,B.res.etk,A.res.etk,son()];A.res.etk=500;
  A.ai=true;globalThis.AIEVET=true;must('deneme',1,2,30);quiet(10);out.ai=w0().q.slice();const a=A.res.etk;globalThis.AIEVET=false;yes(2);out.vaz=[w0().q.join(),A.res.etk-a,w0().esc[1],IMZAYOK()];globalThis.AIEVET=true;quiet(10);out.son=[son(),!E.culture.ops,IMZA];
  out.odeme=(()=>{const T=CULTURE_TABLES.deneme,p=T.pays;must('deneme',2,3,10);yes(2);T.pays=(e,w)=>p(e,w).map(x=>({...x,v:x.v+1}));const b=[E,B,C].map(o=>o.res.etk),y=yes(3);T.pays=p;return [y.text,[E,B,C].map((o,i)=>o.res.etk-b[i]).join()];})();
  out.mal=(()=>{const T=CULTURE_TABLES.deneme,p=T.pays;T.pays=(e,w)=>p(e,w).map(x=>({...x,r:'min'}));const y=same(()=>op('deneme',2,3,10));T.pays=p;return y;})();return out;})()`.replace('IMZAYOK()',"globalThis.IMZA||0"));
 assert.match(o.savas,/savaşta/);assert.match(o.teminat[0],/İmzalanamadı/);assert.deepEqual(o.teminat.slice(1),[500,10,'bozuk']);assert.deepEqual(o.ai,[1,0]);assert.deepEqual(o.vaz,['0,1',30,0,0]);assert.deepEqual(o.son,['imza',true,1]);
 assert.match(o.odeme[0],/Ödeme şartı değişti/);assert.equal(o.odeme[1],'20,10,0');assert.match(o.mal,/Ödeme şartı geçersiz/);
});
test('T6 · mükerrer: aynı kabul, ret ve geri çekme ikinci kez iş yapmaz; yabancı sonuç öğrenemez; defter kaydı ve imza haberi bir kez',()=>{
 const o=J(dip('D1'),`(()=>{const out={},say=()=>G.news?.records.filter(r=>/Gündem imzalandı/.test(r.title)).length||0,odeme=()=>JSON.stringify(G.economyHistory||{}).split('Deneme ödemesi').length;must('gundem','nap',1,2);const u=w0().u;yes(1);yes(2);out.haber=say();
  out.imza=same(()=>yan(2,u));out.ret=same(()=>yan(2,u,0));out.cek=same(()=>op('geri_cek',u));out.yabanci=same(()=>yan(3,u));out.uydurma=same(()=>yan(3,999999));out.haber2=say();must('deneme',1,2,30);const v=w0().u;yes(1);yes(2);const n=odeme(),e=et();same(()=>yan(2,v));same(()=>yan(1,v));out.defter=[odeme()===n,et()===e,IMZA];return out;})()`);
 assert.deepEqual([o.haber,o.haber2],[1,1]);for(const k of ['imza','ret','cek'])assert.match(o[k],/açık değil: imzalandı/);assert.equal(o.yabanci,'Öneri artık açık değil');assert.equal(o.uydurma,o.yabanci);assert.deepEqual(o.defter,[true,true,1]);
});
test('T7 · kayıt: revizyon, rezerv ve makbuz gidiş-dönüşte aynı; bozuk alan ve tanınmayan tür açık gerekçeyle reddedilir, sessiz silinmez',()=>{
 const h=dip('D1','DH0');h.run("must('gundem','nap',1,2);must('revize',w0().u,0,'pact',1,2);yes(1);must('ortaklik',3,'transit','nap');yes(3,0);round()");
 const f=k=>{const g=d=>k(d.emps[0].culture);g.toString=()=>String(k);return g;};
 roundTrip(h,[f(c=>{c.ops[0].rev=0;}),f(c=>{c.ops[0].rev=13;}),f(c=>{c.ops[0].esc=[0,{etk:5},0];}),f(c=>{c.rc=[];}),f(c=>{c.rc[0].s='x';}),f(c=>{c.rc[0].p=[0];}),f(c=>{c.rc[0].t='yok';}),f(c=>{c.rc.push(c.rc[0]);}),f(c=>{c.rc[0].rev=99;})]);
 const g=runtime(),d=JSON.parse(h.run('serialize()'));d.emps[0].culture.ops[0].t='banka_kredi';g.sb.S=JSON.stringify(d);assert.equal(g.run('deserialize(S)'),false);assert.match(JSON.stringify(J(g,'saveLoadReject()')),/culture\.ops\.t/);
 h.run("must('deneme',1,2,30);yes(1)");const x=runtime();x.run(DEN);const k=JSON.parse(h.run('serialize()')),yuk=fn=>{const c=JSON.parse(JSON.stringify(k));fn(c.emps[0].culture.ops.find(w=>w.t==='deneme'));x.sb.S=JSON.stringify(c);return x.run('deserialize(S)');};
 assert.equal(yuk(()=>{}),true);assert.equal(x.run("G.emps[0].culture.ops.find(w=>w.t==='deneme').esc[1].etk"),30);for(const fn of [w=>{w.esc[2]={etk:30};},w=>{w.esc[1]={etk:-1};},w=>{w.esc[1]={min:5};},w=>{w.esc.pop();},w=>{w.esc[1]={etk:1e12};}])assert.equal(yuk(fn),false,String(fn));
 if(CTL){const e=runtime({root:CTL});e.sb.S=h.sb.S;assert.equal(e.run('deserialize(S)'),true,'#147 yeni kaydı açar');return {eskiSurum:'açtı'};}
});
test('T8 · çarpan: aylık gelir, büyüme ve olay ödülü birlikte çarpılır; kesir kaybolmaz; oyuncu ve AI eşit; bedel ve süre aynı',()=>{
 const run=m=>{const h=cult();h.run(`${m===1?'':`G.cfg.cultureMul=${m};`}A.ai=true;for(const e of [E,A]){delete e.culture;}`);
  return J(h,`(()=>{const L=[];for(let i=0;i<13;i++){G.day+=30;if(i===3)for(const e of [E,A]){cultureAward(e,'tek:'+Object.keys(BRANCH)[0]+':2');cultureAward(e,'uzay:ag');}const a=[E,A].map(e=>cultureView(e).in),t=[E,A].map(e=>cultureIncome(e).total);cultureMonth();L.push([E,A].map((e,j)=>[e.culture.in-a[j],t[j]]));}
   const k=E.culture.k,issue=cultureEnvelopeIssue(JSON.parse(serialize()));give(400);const q=cultureQuote(E,'E0');cultureAdopt(E,'E0');return {L,k,issue,bedel:[q.k,q.ay,E.culture.jobs[0].due-E.culture.jobs[0].start,E.culture.out],a:A.culture.in,html:UI.cultureHtml().match(/cuPts"><b>([^<]*)/)[1]};})()`);};
 const bir=run(1);assert.ok(bir.L.some(r=>r[0][0]>r[0][1]),'tek seferlik ödül yok');assert.ok(bir.L.at(-1)[1][0]>=0);
 for(const m of [.25,.5,1.5,2,3,5]){const o=run(m);assert.equal(o.issue,null);assert.deepEqual(o.L,bir.L.map(r=>r.map(c=>c.map(v=>v*m))),m+'×');assert.equal(o.k,bir.k*m);assert.equal(o.a,bir.a*m);assert.deepEqual(o.bedel,bir.bedel);}
 const c=run(.25);assert.ok(!Number.isInteger(c.k),'çeyrek kaldı');return {bir:bir.k,ceyrek:c.k,ekran:c.html,bes:run(5).k};
});
test('T9 · çarpan ayarı: 1× yazılmaz ve kayıt aynı; kültürsüz, listede olmayan ya da çeyrek dışı puan reddedilir; eski kayıt 1× sayılır',()=>{
 const h=cult('D0');assert.equal(h.run("'cultureMul' in G.cfg"),false);assert.equal(h.run('cultureMulOf(G.cfg)'),1);const d0=JSON.parse(h.run('serialize()')),yuk=f=>{const g=runtime(),d=JSON.parse(JSON.stringify(d0));f(d);g.sb.S=JSON.stringify(d);return [g.run('deserialize(S)'),g.run('G.cfg&&cultureMulOf(G.cfg)')];};
 const puan=(d,v)=>{const c=d.emps[0].culture;c.k+=v;c.in+=v;};
 assert.deepEqual(yuk(()=>{}),[true,1]);assert.deepEqual(yuk(d=>{d.cfg.cultureMul=.25;puan(d,.75);}),[true,.25]);
 for(const f of [d=>puan(d,.25),d=>{d.cfg.cultureMul=.25;puan(d,.1);},d=>{d.cfg.cultureMul=4;},d=>{d.cfg.cultureMul='2';},d=>{delete d.cfg.culture;for(const e of d.emps)delete e.culture;d.cfg.cultureMul=2;}])assert.equal(yuk(f)[0],false,String(f));
 const g=runtime();assert.deepEqual(J(g,"[{culture:true,cultureMul:2},{cultureMul:2},{culture:true,cultureMul:7},{culture:true}].map(c=>/çarpan/.test(setupConfigError({...CFG,...c})||''))"),[false,true,true,false]);
});
S.end();
