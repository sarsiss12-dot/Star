'use strict';
/* KÜLTÜR-V3-KALİTE.2B — sözleşme, bildirim, muhasebe ve yetki güvenliği (tek oyunculu motor).
   'deneme' yalnız testin kaydettiği ödemeli türdür (gelecekteki şirket / banka maddesinin yolu); oyunda yoktur.
   STARS_CONTROL_ROOT=<#148 kökü> verilirse eski sürümün aynı durumdaki kusurları ve yeni kaydı açması da sınanır. */
const {assert,J,cult,roundTrip,suite,runtime}=require('./helpers/kultur-v3-fixture');
const S=suite(),test=S.test,CTL=process.env.STARS_CONTROL_ROOT,path=require('path');
const DIP=`while(G.emps.length<4){const o=JSON.parse(JSON.stringify(G.emps[1]));o.id=G.emps.length;o.name='Devlet '+o.id;o.colonies=[];G.emps.push(o);}
 for(const o of G.emps){o.dead=false;o.wild=false;o.war={};o.ally={};o.pact={};o.nap={};o.contact={};o.rel={};o.embargo={};o.res.etk=500;o.ai=false;for(const x of G.emps)if(x!==o){o.rel[x.id]=70;o.contact[x.id]=true;}}
 var B=G.emps[2],C=G.emps[3];E.res.etk=5000;
 for(const o of [A,B])for(const id of ['D0','D1','DA0','DA1'])chain(id,o);
 function yan(id,by,u,v=1,...r){return cultureCommand(G.emps[id],'yanit',[by,u,v,...r]);}
 function cmd(o,k,...a){const r=cultureCommand(o,k,a);if(!r.ok)throw Error(k+': '+r.why);return r;}
 function et(){return G.emps.reduce((n,o)=>n+o.res.etk+cultureOps(o).reduce((n,w)=>n+(w.esc||[]).reduce((n,x)=>n+(x?.etk||0),0),0),0);}
 var son=(o=E)=>cultureSlips(o).at(-1)?.s,w0=(o=E)=>cultureOps(o).findLast(w=>w.q);
 var soz=()=>DiplomaticInbox.state().records.filter(r=>r.kind==='sozlesme'),kart=()=>(G.inbox||[]).filter(n=>/^soz:/.test(n.key||''));
 function soztek(){for(const l of [soz().map(r=>r.key),kart().map(n=>n.key.split(':').slice(0,3).join())])if(new Set(l).size!==l.length)throw Error('yinelenen kayıt '+l);}`;
const DEN=`cultureTable('deneme',{n:'Deneme',node:'D1',days:60,cost:{etk:5},quiet:true,emp:i=>i<2,terms:['v'],max:24,
  parties:(e,a)=>a.slice(0,-1),rec:(e,a)=>({v:a.at(-1)}),v:w=>w.v>0,say:(e,w)=>w.v+' Etki',ask:(e,w)=>w.v+' Etki ödersin.',why:(e,a)=>a.at(-1)>0?null:'Tutar geçersiz',
  pays:(e,w)=>globalThis.PAYS?globalThis.PAYS(e,w):w.p.map(id=>({from:id,to:e.id,r:'etk',v:w.v})).concat({from:e.id,to:w.p[0],r:'etk',v:w.v*2}),
  agree:()=>true,sign:(e,w)=>{globalThis.IMZA=(globalThis.IMZA||0)+1;return globalThis.BOZ?globalThis.BOZ(e,w):null;}});`;
const dip=(...ids)=>{const h=cult('D1',...ids);h.run(DIP+DEN);return h;};
const old=()=>{const h=require(path.join(CTL,'tests/helpers/kultur-v3-fixture.js')).cult('D1');h.run(DIP.replace(/ var soz=[^]*$/,'')+DEN);return h;};

test('S1 · 40 gelen öneri: liste kesilmez, 33. ve sonrası da yanıtlanır; ekran onar onar açar; ev sahibi 40. kirayı da kapatır',()=>{
 const kur=`E.res.etk=9000;for(let v=1;v<=40;v++)must('deneme',1,2,v);var son40=cultureOps(E).at(-1).u;`,h=dip();
 const o=J(h,`(()=>{${kur}const out={},A0=A.res.etk;out.n=cultureAsks(A).length;out.ok=yan(1,0,son40).ok;out.pay=A0-A.res.etk;out.kalan=cultureAsks(A).length;out.ikinci=same(()=>yan(1,0,son40));out.yok=same(()=>yan(3,0,son40));
  for(const w of cultureOps(E).slice())if(w.q[0]===0)yan(1,0,w.u,0);out.bos=cultureAsks(A).length;
  E.culture.ops=Array.from({length:40},(_,i)=>({t:'kira',e:1,s:i%G.sys.length,f:1,u:900+i,left:100}));out.ev=cultureHosted(A).length;out.kapat=cultureCommand(A,'kira_red',[0,939]).ok;out.ev2=cultureHosted(A).length;return out;})()`);
 assert.deepEqual([o.n,o.ok,o.pay,o.kalan,o.bos],[40,true,40,39,0]);assert.match(o.ikinci,/açık değil/);assert.match(o.yok,/açık değil/);assert.deepEqual([o.ev,o.kapat,o.ev2],[40,true,39]);
 const g=dip();g.run(`A.res.etk=9000;for(let v=1;v<=40;v++)cmd(A,'deneme',0,2,v)`);const say=()=>g.run('UI.cultureAsksHtml()').split('data-ask=').length-1;const a=say();assert.match(g.run('UI.cultureAsksHtml()'),/30 kaldı/);g.run('UI.cultureState().asks=40');assert.deepEqual([a,say()],[10,40]);assert.doesNotMatch(g.run('UI.cultureAsksHtml()'),/cultureMore/);
 if(CTL){const k=old(),r=J(k,`(()=>{${kur}const r=yan(1,0,son40);return [cultureAsks(A).length,r.ok,r.why];})()`);assert.deepEqual(r.slice(0,2),[32,false],'#148 33. öneriyi yanıtlayamaz');return {eski:r};}
});
test('S2 · ödeme listesi imzadan önce sabitlenir: pays sonradan başka tutar verse de, imza kaydı değiştirse, kapatsa ya da yeniden yanıtlasa da para ne çoğalır ne iki kez ödenir',()=>{
 const govde=`const out={},m=()=>[E,A,B].map(o=>o.res.etk);let t=et();const ac=()=>{globalThis.BOZ=globalThis.PAYS=null;IMZA=0;t=et();must('deneme',1,2,30);yan(1,0,w0().u);};
  const son2=k=>{const c=m(),r=yan(2,0,w0()?.u??0);out[k]=[r.text||r.why,et()-t,m().map((v,i)=>v-c[i]),son(),IMZA,!E.culture.ops];globalThis.BOZ=globalThis.PAYS=null;};`;
 const kol=`ac();globalThis.PAYS=(e,w)=>w.p.map(id=>({from:id,to:0,r:'etk',v:IMZA?900:30})).concat({from:0,to:1,r:'etk',v:60});son2('dis');
  ac();globalThis.BOZ=(e,w)=>{w.v=500;return null;};son2('sart');`;
 const o=J(dip(),`(()=>{${govde}${kol}
  ac();globalThis.BOZ=(e,w)=>{const r=cultureCommand(E,'geri_cek',[w.u]);if(!r.ok)throw Error('geri_cek');return null;};son2('kapat');
  ac();globalThis.BOZ=(e,w)=>{out.ic=[yan(2,0,w.u).ok,yan(1,0,w.u).ok];return null;};son2('yeniden');
  ac();globalThis.BOZ=(e,w)=>{w.esc[1]={etk:1};return null;};son2('rezerv');
  ac();globalThis.BOZ=()=>{throw Error('x');};son2('hata');
  /* ödemesiz tek anlaşma yolu (tx deal): hata yanıtlayana gerekçe olur, oyun adımını düşürmez */
  const T=CULTURE_TABLES.gundem,s=T.sign;T.sign=()=>{throw Error('x');};must('gundem','nap',1,2);yan(1,0,w0().u);out.deal=[yan(2,0,w0().u).text,!E.nap[1],son()];T.sign=s;round();return out;})()`);
 const red=['İmzalanamadı: Şartlar imza sırasında değişti',-5,[60,30,0],'bozuk',1,true];
 assert.deepEqual(o.dis,['Yanıtın iletildi',-5,[60,60,-30],'imza',1,true]);for(const k of ['sart','kapat','rezerv'])assert.deepEqual(o[k],red,k);
 assert.deepEqual(o.ic,[false,false]);assert.deepEqual(o.yeniden,o.dis);assert.deepEqual(o.hata,['İmzalanamadı: İşlem uygulanamadı',-5,[60,30,0],'bozuk',0,true].map((v,i)=>i===4?1:v));assert.deepEqual(o.deal,['İmzalanamadı: İşlem uygulanamadı',true,'bozuk']);
 if(CTL){const r=J(old(),`(()=>{${govde}${kol}return out;})()`);assert.ok(r.dis[1]>0&&r.sart[1]>0||r.dis[1]!==-5,'#148 kusuru: '+JSON.stringify(r));return {eskiToplamFark:{pays:r.dis[1]+5,sart:r.sart[1]+5}};}
});
test('S3 · eşzamanlı imza: aynı stoka iki öneri, şart değişirken gelen onay ve aynı adımda iki son imza; her pay bir kez ayrılır',()=>{
 const o=J(dip(),`(()=>{const out={},t=et();A.res.etk=40;const t0=et();must('deneme',1,2,30);const u1=w0().u;must('deneme',1,3,30);const u2=w0().u;out.bir=yan(1,0,u1).ok;out.iki=same(()=>yan(1,0,u2));must('geri_cek',u1);out.sonra=yan(1,0,u2).ok;out.top=et()-t0;
  must('revize',u2,0,1,3,20);out.eski=same(()=>yan(3,0,u2,1));out.donen=A.res.etk;out.yeni=[yan(3,0,u2,1,1).ok,yan(1,0,u2,1,1).ok];out.tekrar=[same(()=>yan(3,0,u2,1,1)),same(()=>yan(1,0,u2,1,1))];out.son=[son(),IMZA,et()-t0];round();return out;})()`);
 assert.equal(o.bir,true);assert.match(o.iki,/Etki yetersiz/);assert.equal(o.sonra,true);assert.equal(o.top,-10);assert.match(o.eski,/Şartlar değişti/);assert.equal(o.donen,40);assert.deepEqual(o.yeni,[true,true]);for(const x of o.tekrar)assert.match(x,/imzalandı/);assert.deepEqual(o.son,['imza',1,-10]);
});
test('S4 · Gelen Kutusu: gelen öneri tek kayıt ve tek karttır; revizyon aynı kaydı yeniler; onay, imza, ret, geri çekme ve süre dolumu kaydı bir kez kapatır',()=>{
 const o=J(dip(),`(()=>{const out={},D=DiplomaticInbox,gor=()=>{soztek();const r=soz().at(-1);return [soz().length,r.status,r.token,kart().length,kart()[0]?.title||'',D.pending()];};
  G.inbox=[];cmd(A,'deneme',0,2,30);const u=w0(A).u;out.gelen=gor();out.gun60=Math.round(soz()[0].expires-G.day);cmd(A,'revize',u,0,0,2,40);out.rev=gor();out.gate=D.gate(soz()[0]).ok;
  out.eskiKart=!UI.noteRecord({kind:'sozlesme',data:'1:'+u+':0'})&&!!UI.noteRecord(kart()[0]);
  const e0=E.res.etk;out.onay=[D.resolve(soz()[0].id,true).ok,e0-E.res.etk,...gor()];out.tekrar=[D.resolve(soz()[0].id,true).ok,e0-E.res.etk];quiet(2);D.sync();out.gun=gor();yan(2,1,u,1,1);out.imza=gor();out.bitti=D.gate(soz()[0]).why;
  for(const k of ['ret','iptal','sure','bozuk']){G.inbox=[];cmd(A,'deneme',0,2,10);const u=w0(A).u,r=soz().at(-1).id;if(k==='ret')D.resolve(r,false);if(k==='iptal')cmd(A,'geri_cek',u);if(k==='sure')quiet(61);if(k==='bozuk'){B.dead=true;quiet(1);B.dead=false;}D.sync();out[k]=gor();}
  round();return out;})()`);
 assert.deepEqual(o.gelen,[1,'pending','0',1,'Devlet 1 öneriyor: Deneme'.replace('Devlet 1',o.gelen[4].split(' öneriyor')[0]),1]);assert.equal(o.gun60,60);assert.deepEqual(o.rev.slice(0,4),[1,'pending','1',1]);assert.match(o.rev[4],/şartları değiştirdi/);assert.equal(o.gate,true);assert.equal(o.eskiKart,true);
 assert.deepEqual(o.onay,[true,40,1,'waiting','1',0,'',0]);assert.deepEqual(o.tekrar,[false,40]);assert.equal(o.gun[1],'waiting');assert.deepEqual([o.imza[0],o.imza[1],o.imza[3]],[1,'accepted',1]);assert.match(o.imza[4],/imzalandı/);
 assert.deepEqual([o.ret,o.iptal,o.sure,o.bozuk].map((x,i)=>[x[0],x[1],x[3]]),[[2,'rejected',0],[3,'cancelled',1],[4,'expired',1],[5,'invalid',1]]);
});
test('S5 · kendi önerin: tek kayıt "öteki imza bekleniyor", rozeti artırmaz; onay, imza, ret ve iptal aynı kayıtta; aynı gün aynı türden iki sözleşme ayrı bildirilir',()=>{
 const o=J(dip(),`(()=>{const out={},D=DiplomaticInbox;G.inbox=[];must('deneme',1,2,30);const u=w0().u;must('deneme',1,3,30);const v=w0().u;D.sync();out.ac=[soz().map(r=>r.status),D.pending(),soz()[0].title];yan(1,0,u);yan(1,0,v);out.iki=kart().length;soztek();out.alt=soz()[0].sub;yan(2,0,u);yan(3,0,v,0);
  out.son=soz().map(r=>[r.status,r.why]);out.kart=kart().map(n=>n.title);soztek();must('deneme',1,2,7);must('geri_cek',w0().u);out.iptal=soz().at(-1).status;quiet(3);D.sync();const n=soz().length;D.sync();out.sabit=n===soz().length&&n===3;round();return out;})()`);
 assert.deepEqual(o.ac,[['waiting','waiting'],0,'Önerin: Deneme']);assert.equal(o.iki,2);assert.match(o.alt,/✓/);assert.equal(o.son[0][0],'accepted');assert.equal(o.son[1][0],'rejected');assert.match(o.son[1][1],/reddetti/);assert.equal(o.kart.length,2);assert.match(o.kart[0],/imzalandı/);assert.match(o.kart[1],/kapandı/);assert.deepEqual([o.iptal,o.sabit],['cancelled',true]);
});
test('S6 · Ekonomi Defteri: bedel, rezerv, iade ve ödeme aynı sözleşme numarasını taşır; adım başına tek satır; toplam gerçek stok farkına eşit; teminat ve iadesi aynı numarada',()=>{
 const o=J(dip('DA1'),`(()=>{const out={},ev=(EconomyLedger.sync(),()=>Object.entries(G.economyHistory.empires).flatMap(([i,r])=>r.events.map(e=>({i:+i,...e})))),bas=G.economyHistory.next,s0=G.emps.map(o=>o.res.etk);
  must('deneme',1,2,30);const u=w0().u;yan(1,0,u);must('revize',u,0,1,2,20);out.rezerv=[cultureReserveOf(E),cultureReserveOf(A)];yan(1,0,u,1,1);out.rezervA=cultureReserveOf(A);yan(2,0,u,1,1);must('deneme',1,2,8);const v=w0().u;yan(1,0,v);yan(2,0,v,0);out.bos=cultureReserveOf(E);
  must('guvence_oner',1,2);const g=w0().u;yan(1,0,g);yan(2,0,g);out.gu=cultureOps(E,'guvence')[0].u===g;quiet(181);
  const l=ev().filter(e=>e.id>=bas&&e.changes.etk);out.bagsiz=l.filter(e=>!e.link?.soz).map(e=>e.label);out.satir=l.filter(e=>e.link.soz[1]===u).map(e=>e.i+' '+e.label+' '+e.changes.etk+' r'+(e.link.soz[2]||0));out.iki=l.filter(e=>e.link.soz[1]===v).map(e=>e.i+' '+e.label+' '+e.changes.etk);out.gs=l.filter(e=>e.link.soz[1]===g).map(e=>e.i+' '+e.label+' '+e.changes.etk);
  out.fark=G.emps.map((o,i)=>Math.abs(o.res.etk-s0[i]-l.filter(e=>e.i===i).reduce((n,e)=>n+e.changes.etk,0))<1e-9);round();return out;})()`);
 assert.deepEqual(o.rezerv,[{etk:40},{}]);assert.deepEqual(o.rezervA,{etk:20});assert.deepEqual(o.bos,{});assert.deepEqual(o.bagsiz,[]);
 assert.deepEqual(o.satir,['0 Deneme -5 r0','0 Deneme rezervi -60 r0','0 Deneme rezervi iadesi 60 r0','0 Deneme rezervi -40 r1','0 Deneme ödemesi 20 r1','0 Deneme ödemesi 20 r1','1 Deneme rezervi -30 r0','1 Deneme rezervi iadesi 30 r0','1 Deneme rezervi -20 r1','1 Deneme ödemesi 40 r1','2 Deneme rezervi -20 r1']);
 assert.deepEqual(o.iki,['0 Deneme -5','0 Deneme rezervi -16','0 Deneme rezervi iadesi 16','1 Deneme rezervi -8','1 Deneme rezervi iadesi 8']);assert.equal(o.gu,true);assert.deepEqual(o.gs,['1 Güvence Öner -30','1 Karşılıklı Güvence teminatı 30','2 Güvence Öner -30','2 Karşılıklı Güvence teminatı 30']);assert.ok(o.fark.every(Boolean));
});
test('S7 · kayıt: bekleyen, imzalanan ve kapanan sözleşme kaydı, kart ve defter bağı yükle → kaydet aynı; bozuk bağ reddedilir; #148 yeni kaydı açar, yeni sürüm #148 kaydını açar',()=>{
 const h=dip('DA1');h.run(`G.inbox=[];cmd(A,'guvence_oner',0,2);cmd(A,'gundem','nap',0,2);cmd(A,'revize',w0(A).u,0,'pact',0,2);yan(0,1,w0(A).u,1,1);must('guvence_oner',1,2);must('gundem','nap',1,3);yan(1,0,w0().u);yan(3,0,w0().u);cmd(B,'guvence_oner',0,3);cmd(B,'geri_cek',w0(B).u);cmd(B,'guvence_oner',1,3);{const u=w0(B).u;yan(1,2,u);yan(3,2,u);if(cultureOps(B,'guvence')[0]?.u!==u)throw Error('güvence');}DiplomaticInbox.sync()`);
 const st=J(h,'soz().map(r=>r.status).sort()');assert.deepEqual(st,['accepted','cancelled','pending','waiting','waiting']);const s=h.run('serialize()');
 const g=roundTrip(h,[d=>{Object.values(d.economyHistory.empires).flatMap(r=>r.events).find(e=>e.link?.soz).link.soz=[0,'x'];}]);g.sb.S=s;assert.equal(g.run('deserialize(S)'),true);g.sb.S=g.run('serialize()');const al=x=>(d=>[d.world,d.inbox,d.inboxUid,d.dipInbox,d.diploInbox,d.economyHistory])(JSON.parse(x));assert.deepEqual(al(g.sb.S).slice(1),al(s).slice(1),'kutu / kart / defter yüklemede değişti');const s2=g.sb.S;assert.equal(g.run('deserialize(S)'),true);assert.equal(g.run('serialize()'),s2,'yükle → kaydet farklı');g.sb.S=s;assert.equal(g.run('deserialize(S)'),true);assert.deepEqual(J(g,"DiplomaticInbox.state().records.filter(r=>r.kind==='sozlesme').map(r=>r.status).sort()"),st);
 if(!CTL)return;
 const o=require(path.join(CTL,'tests/helpers/runtime.js')).runtime({root:CTL});o.sb.S=s;assert.equal(o.run('deserialize(S)'),true,JSON.stringify(o.run('saveLoadReject()')));assert.deepEqual(J(o,'G.emps.map(e=>[e.culture?.ops,e.culture?.rc])'),J(h,'G.emps.map(e=>[e.culture?.ops,e.culture?.rc])'));
 assert.equal(J(o,`(()=>{const w=G.emps[1].culture.ops.find(w=>w.t==='guvence_oner');return cultureCommand(G.emps[0],'yanit',[1,w.u,1]).ok;})()`),true);
 g.sb.S=o.run('serialize()');assert.equal(g.run('deserialize(S)'),true,JSON.stringify(g.run('saveLoadReject()')));const r=J(g,"DiplomaticInbox.state().records.filter(r=>r.kind==='sozlesme').map(r=>r.status).sort()");assert.deepEqual(r,['waiting','waiting','waiting']);return {eskidenDonen:r};
});
test('S8 · yoğun trafik: 600 açık öneride kutu 256 sözleşme kaydıyla sınırlı kalır, öteki diplomatik teklif girer, hepsi yanıtlanabilir, sıradaki kayıt yer açılınca gelir',()=>{
 const o=J(dip(),`(()=>{const out={};const ops=n=>Array.from({length:60},(_,i)=>({t:'deneme',u:1000+i,p:[0],q:[0],v:1+i,left:50}));
  while(G.emps.length<12){const x=JSON.parse(JSON.stringify(G.emps[1]));x.id=G.emps.length;x.name='Devlet '+x.id;G.emps.push(x);}for(const x of G.emps.slice(1,11)){x.dead=false;x.culture=JSON.parse(JSON.stringify(A.culture));x.culture.ops=ops();}
  DiplomaticInbox.sync();const ac=()=>soz().filter(r=>DiplomaticInbox.contractOpen(r)).length;out.kutu=[cultureAsks(E).length,ac()];out.teklif=!!DiplomaticInbox.capture({kind:'pact',data:{from:1,tur:'nap'},born:G.day,uid:9,key:'x',title:'t',sub:''});
  out.uzak=yan(0,10,1059,0).ok;for(let i=0;i<20;i++)yan(0,1,1000+i,0);DiplomaticInbox.sync();out.sonra=[cultureAsks(E).length,ac()];soztek();return out;})()`);
 assert.deepEqual(o,{kutu:[600,256],teklif:true,uzak:true,sonra:[579,256]});
});
test('S9 · teklif eden yok olursa bekleyen imzacı sonucu öğrenir; yapay zekâ devletinin olağan önerisi oyuncu kutusuna girmez',()=>{
 const o=J(dip(),`(()=>{const out={};G.inbox=[];cmd(A,'deneme',0,2,9);yan(0,1,w0(A).u);const e=E.res.etk;A.dead=true;quiet(1);out.son=[soz().at(-1).status,E.res.etk-e,kart().length,son(A)];cmd(B,'deneme',3,4%4+1,9);return out;})()`.replace("cmd(B,'deneme',3,4%4+1,9);","A.dead=false;cmd(B,'deneme',1,3,9);DiplomaticInbox.sync();out.ucuncu=soz().length;"));
 assert.deepEqual(o,{son:['invalid',9,1,'bozuk'],ucuncu:1});
});
S.end();
