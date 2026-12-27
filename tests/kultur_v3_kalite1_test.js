'use strict';
/* KÜLTÜR-V3-KALİTE.1 — ET0 Ticari Liman İmtiyazı ve ET1 Ticaret Merkezi. Gerçek teslim, tek ücret, ayrı rıza, kapanma yolları, kayıt eşitliği. */
const {assert,J,suite}=require('./helpers/kultur-v3-fixture'),{trade}=require('./helpers/kultur-v3-kalite1-fixture');
const S=suite(),test=S.test;
test('İM1 · anlaşmasız çiftte sürekli sözleşme yalnız imtiyaz hattında açılır; iki ayrı rıza; başka hak doğmaz; sahte ve tekrar öneri reddedilir',()=>{
 const h=trade();
 const o=J(h,`(()=>{const out={},f=deal(A,'min',20,'ene',15);out.once=dealQuote(f).reasons;
  out.sahte=[same(()=>op('temsil',SHIP.id)),same(()=>op('temsil',SHIP.id,0,7)),same(()=>op('temsil',SHIP.id,3,10)),same(()=>op('temsil',SHIP.id,9999,10)),same(()=>op('temsil',SHIP2.id+99,0,10))];
  out.bedel=spent(()=>op('temsil',SHIP.id,0,10));out.cift=same(()=>op('temsil',SHIP.id,0,5));out.metin=cultureAsks(A)[0].x;out.ucuncu=[cultureAsks(C).length,same(()=>cultureCommand(C,'yanit',[0,cultureAsks(A)[0].u,1]))];
  out.onaysiz=dealQuote(f).ok;yes();round();const w=cultureOps(E,'kira')[0];out.kayit=[w.e,w.s,w.b,w.pay,w.ucret,w.left];
  out.acik=dealQuote(f).ok;out.hak=[!!E.pact[1],!!A.pact[0],Commerce.portRight(A,E),!!E.passage?.[1],cultureLeaseSlots(E,f.give)];
  out.ucuncuHat=dealQuote(deal(C,'min',5,'ene',5)).reasons;out.tersUc=dealQuote(cultureOffer(E,A,f.give.map(i=>({...i,source:3,target:0})),f.want.map(i=>({...i,source:0,target:3})))).ok;
  out.imza=executeDeal(f);const c=G.commerce.contracts[0];out.imt=c.imt[0]===0&&c.imt[1]===w.u;const z=[E.res.ene,A.res.ene,E.res.min];tick(2);
  out.yukleme=[E.res.ene-z[0],A.res.ene-z[1],E.res.min-z[2]];tick(88);out.teslim=c.delivered;out.toplam=[goods('min'),goods('ene')];return out;})()`);
 assert.match(o.once[0],/ticaret anlaşması/);assert.match(o.sahte[0],/ücret/);assert.match(o.sahte[1],/ücret/);assert.match(o.sahte[2],/liman/);assert.match(o.sahte[3],/liman/);assert.match(o.sahte[4],/Temsilci/);
 assert.deepEqual(o.bedel,{etk:25});assert.ok(o.cift);assert.match(o.metin,/360 gün.*en çok \d+ birim.*10 Enerji/);assert.equal(o.ucuncu[0],0);assert.ok(o.ucuncu[1]);assert.equal(o.onaysiz,false);
 assert.deepEqual(o.kayit,[1,3,0,60,10,360]);assert.equal(o.acik,true);assert.deepEqual(o.hak,[false,false,false,false,0]);assert.match(o.ucuncuHat[0],/ticaret anlaşması/);assert.equal(o.tersUc,false);
 assert.equal(o.imza,true);assert.equal(o.imt,true);assert.deepEqual(o.yukleme,[-3.5,-11.5,-20],'yük + 35 birimin %10 ücreti kiracıdan ev sahibine');assert.deepEqual(o.teslim,{min:60,ene:45});return o;
});
test('İM2 · pay ve hat gerçek sınır: payı aşan sözleşme reddedilir, boş imtiyaz ücret doğurmaz, enerji yetmezse yük çıkmaz ve ücret alınmaz',()=>{
 const h=trade();
 const o=J(h,`(()=>{const out={};out.bosluk=[E.res.ene,A.res.ene];const w=lease();tick(60);out.bos=[E.res.ene-out.bosluk[0],A.res.ene-out.bosluk[1]];delete out.bosluk;
  out.pay=dealQuote(deal(A,'min',61,'ene',5)).reasons[0];if(!executeDeal(deal(A,'min',40,'ene',10)))throw Error('ilk');out.asim=dealQuote(deal(A,'ala',21,'tuk',5)).reasons[0];out.sigar=dealQuote(deal(A,'ala',20,'tuk',5)).ok;
  E.res.ene=4;const m=E.res.min,a=A.res.ene;tick(3);out.dur=[G.commerce.contracts[0].reason,E.res.ene,E.res.min-m,A.res.ene-a,G.commerce.convoys.length];E.res.ene=100;tick(1);out.cik=[E.res.ene,G.commerce.convoys.length];tick(5);out.tek=E.res.ene;return out;})()`);
 assert.deepEqual(o.bos,[0,0]);assert.match(o.pay,/pay|kapasite/i);assert.match(o.asim,/İmtiyaz payı/);assert.equal(o.sigar,true);
 assert.match(o.dur[0],/Liman ücreti/);assert.deepEqual(o.dur.slice(1),[4,0,0,0]);assert.deepEqual(o.cik,[95,2]);assert.equal(o.tek,95);return o;
});
test('İM3 · ev sahibi kapatınca yoldaki yük teslim edilir, yeni yük çıkmaz; savaş ve ambargo dondurur; liman el değiştirirse biter',()=>{
 const run=body=>{const h=trade();return J(h,`(()=>{const out={},w=lease();if(!executeDeal(deal(A,'min',20,'ene',10,0,3,6)))throw Error('imza');const c=G.commerce.contracts[0];tick(3);${body}return out;})()`);};
 const kapat=run(`out.kapat=cultureCommand(A,'kira_red',[0,w.u]).ok;tick(100);out.d=c.delivered;out.neden=[c.status,c.reason,c.cycle];out.canli=G.commerce.convoys.filter(v=>!Commerce.terminal(v)).length;round();`);
 assert.equal(kapat.kapat,true);assert.deepEqual(kapat.d,{min:20,ene:10});assert.deepEqual(kapat.neden.slice(0,1),['blocked']);assert.equal(kapat.neden[2],1);assert.equal(kapat.canli,0);
 const savas=run(`E.war[1]=A.war[0]=true;const l=w.left,e=E.res.ene;tick(20);out.a=[w.left===l,{...c.delivered},E.res.ene===e];E.war={};A.war={};tick(60);out.b=[c.cycle>=2,c.delivered.min];`);
 assert.deepEqual(savas.a,[true,{},true]);assert.equal(savas.b[0],true);
 const ambargo=run(`tick(28);A.embargo[0]=true;const n=c.cycle;tick(60);out.dur=[c.cycle===n,/ambargo|yaptırım/i.test(c.reason)];delete A.embargo[0];tick(20);out.ac=c.cycle>n;`);
 assert.deepEqual(ambargo.dur,[true,true]);assert.equal(ambargo.ac,true);
 const fetih=run(`tick(28);const n=c.cycle,p=G.sys[3].planets[0];p.owner=2;p.col.e=2;G.sys[3].owner=2;A.colonies=[];C.colonies.push({s:3,p:0});Commerce.memoReset();tick(40);out.x=[!cultureOps(E,'kira').length,c.cycle===n];round();`);
 assert.deepEqual(fetih.x,[true,true]);return {kapat,ambargo};
});
test('İM4 · normal ticarete etkisi yok: anlaşmalı çiftte imtiyaz ücret almaz, sözleşme işaretlenmez; anlaşma sonradan gelirse ücret kalkar',()=>{
 const run=lease=>{const h=trade(['ET0'],{pact:true});return J(h,`(()=>{${lease?'lease();const d=0;':''}if(!executeDeal(deal(A,'min',20,'ene',10)))throw Error('imza');tick(90);const c=G.commerce.contracts[0];return [E.res,A.res,c.imt||0,c.delivered].map(x=>x.etk!==undefined?{...x,etk:0}:x);})()`);};
 assert.deepEqual(run(true),run(false));
 const h=trade(),o=J(h,`(()=>{lease();if(!executeDeal(deal(A,'min',20,'ene',10,0,3,6)))throw Error();tick(3);const e=E.res.ene;E.pact[1]=A.pact[0]=true;tick(60);const c=G.commerce.contracts[0];return [c.cycle,E.res.ene-e,c.delivered.ene];})()`);
 assert.ok(o[0]>=2);assert.equal(o[1],o[2],'anlaşma varken yalnız gelen enerji değişir');return o;
});
test('İM5 · AI ev sahibi mevcut teklif değerlendirmesiyle karar verir: düşük ilişkide ret, düşük ücret ve küçük payda ret; savaş / güvensizlik ayrı kapı',()=>{
 const h=trade();
 const o=J(h,`(()=>{A.ai=true;const g={};for(const r of [-40,0,20,90]){A.rel[0]=r;g[r]=[[44,5],[44,10],[84,5],[84,10]].map(([q,p])=>cultureLeaseWorth(E,A,{pay:q,ucret:p}));}
  const s=serialize(),R=RND_STATE;cultureLeaseWorth(E,A,{pay:44,ucret:10});const saf=serialize()===s&&RND_STATE===R;A.rel[0]=-40;must('temsil',SHIP.id,0,10);tick(60);const ret=!cultureOps(E,'kira').length;A.rel[0]=20;must('temsil',SHIP.id,0,10);tick(10);return {g,saf,ret,kabul:cultureOps(E,'kira').length,rng:RND_STATE===R};})()`);
 assert.deepEqual(o.g['-40'],[false,false,false,false]);assert.deepEqual(o.g['20'],[false,true,true,true]);assert.equal(o.saf,true);assert.equal(o.ret,true);assert.equal(o.kabul,1);return o;
});
test('İM6 · eski kira: süresince ek hak ve sözleşmeler korunur, anlaşmasız hak vermez; bedelsiz ve yeni onayla imtiyaza döner; numara ve kalan süre aynı; yenileme 25 Etki',()=>{
 const h=trade();
 const o=J(h,`(()=>{const out={};cultureOpAdd(E,{t:'kira',e:1,s:3,f:SHIP.id,u:77,left:200});out.eskiKayit=!!round();const f=deal(A,'min',20,'ene',10,0,3,24);out.eski=[cultureLeaseSlots(E,f.give.map(g=>({...g,e:0,to:1}))),dealQuote(f).ok];
  out.bedel=spent(()=>op('kira_yenile',77,0,10));out.ucuncu=cultureAsks(C).length;yes();const w=cultureLease(E,77);out.yeni=[w.pay,w.b,w.ucret,w.left,cultureLeaseSlots(E,f.give.map(g=>({...g,e:0,to:1})))];
  if(!executeDeal(f))throw Error();out.erken=same(()=>op('kira_yenile',77,0,10));tick(150);out.uzat=spent(()=>op('kira_yenile',77,0,5));yes();out.sonra=[w.left,w.ucret,w.u];const c=G.commerce.contracts[0],n=c.cycle;tick(200);out.surer=[c.cycle>n+4,c.status];round();return out;})()`);
 assert.deepEqual(o.eski,[1,false]);assert.deepEqual(o.bedel,{});assert.equal(o.ucuncu,0);assert.deepEqual(o.yeni,[60,0,10,200,0]);assert.match(o.erken,/60/);assert.deepEqual(o.uzat,{etk:25});assert.deepEqual(o.sonra,[360,5,77]);assert.equal(o.surer[0],true);return o;
});
test('İM7 · kayıt: yoldaki imtiyaz yükü N=R=R2; bozuk imtiyaz ve sözleşme bağı reddedilir',()=>{
 const run=(m,cut)=>{const h=trade();h.run(`lease();if(!executeDeal(deal(A,'min',20,'ene',10,0,3,6)))throw Error();tick(4);`);const load=()=>{h.sb.kayit=h.run('round()');assert.equal(h.run('deserialize(kayit)'),true);h.run('E=G.p;A=G.emps[1];C=G.emps[2];');};
  if(m!=='N')load();h.run('tick(40);');if(m==='R2')load();h.run('tick(40);');return J(h,'[G.emps.slice(0,3).map(e=>e.res),G.commerce,E.culture,RND_STATE]');};
 const n=run('N');assert.deepEqual(run('R'),n);assert.deepEqual(run('R2'),n);
 const h=trade();const bad=J(h,`(()=>{const w=lease();if(!executeDeal(deal(A,'min',20,'ene',10)))throw Error();tick(3);const s=round(),t=f=>{const d=JSON.parse(s);f(d);return deserialize(JSON.stringify(d));},k=d=>d.emps[0].culture.ops[0];
  return [t(d=>{k(d).pay=0;}),t(d=>{delete k(d).b;}),t(d=>{k(d).ucret=7;}),t(d=>{delete k(d).pay;}),t(d=>{d.commerce.contracts[0].imt=[2,1];}),t(d=>{d.commerce.contracts[0].imt=1;}),t(d=>{d.commerce.convoys[0].imt=2;}),t(()=>{})];})()`);
 assert.deepEqual(bad,[false,false,false,false,false,false,false,true]);
});
test('İM8 · ET2 aylık tedarik anlaşmasız çiftte imtiyaz payını kullanır; eski kira anlaşma ister; pay dolunca satır çıkmaz',()=>{
 const h=trade(['ET2']);
 const o=J(h,`(()=>{const out={};Object.assign(E.inc,{yiy:-50,min:120});Object.assign(A.inc,{yiy:100,min:-22});const w=lease(),rows=cultureSupplyRows(E,[w.u]);out.satir=rows[0][1];must('tedarik_agi',w.u,...rows[0][1]);yes();const c=G.commerce.contracts[0];out.imt=!!c.imt;tick(90);out.d=c.delivered;
  const q=cultureSupplyRows(E,[w.u]);out.kalan=q.length?q[0][1]:null;delete w.pay;delete w.b;delete w.ucret;out.eski=same(()=>op('tedarik_agi',w.u,...rows[0][1]));return out;})()`);
 assert.equal(o.imt,true);assert.equal(o.d.yiy,o.satir[3]*3);assert.match(o.eski,/ticaret anlaşması/);return o;
});
S.end();
