'use strict';
/* FED-HARITA-TICARET-UX.0 (Paket 2) — C39: borsa uyarı tekrarı (kişi + ilan + neden başına 30 oyun günü).
   Gerçek borsa geçişleri (boardBid / boardReject / boardBidFail / boardCancel) ile ölçülür; ölçü noktası mevcut iki yüzeydir:
   yerel insan (SP / host) → UI.notify bildirim kartı (G.inbox), uzak insan → host'un oturum notları (MP paketi session.notes,
   misafirin GÜNLÜK listesi). Yeni Save8 alanı / protokol yok: pencere kayıt / yeni odada mevcut kalıcı kayıtlardan (G.inbox kartı,
   session.notes) yeniden kurulur.
   Oyuncular: host = 0 (yerel insan), B = 1, C = 3 (ilan sahibi), D = 4 (uzak insanlar). */
const assert=require('assert/strict'),fs=require('fs'),crypto=require('crypto');
const {world,cmd,J}=require('./helpers/beta-fed-found0-mp-world.cjs');
const {runtime}=require('./helpers/runtime');
let pass=0,fail=0;const test=(n,f)=>{try{f();pass++;console.log('PASS '+n);}catch(e){fail++;console.log('FAIL '+n+'\n'+(e&&e.stack||e));}};
const REJ='teklifin reddedildi';
/* C'nin limanlı kolonisi host (0) ve B (1) başkentlerinin komşusunda: 0, 1 ve 4 gerçek rotayla teklif verebilir. */
const SETUP=`(function(){
 G.council={name:councilName(),founder:0,members:G.emps.filter(e=>!e.dead&&!e.wild).map(e=>e.id),laws:{borsaKur:true},targeted:{},treasury:0,president:0,termStart:G.day,terms:{},voteIn:12,vote:null,dead:false,pariahs:{}};
 marketInit();Commerce.state();
 for(const id of [0,1,3,4]){const e=G.emps[id],col=G.sys[e.home].planets.find(p=>p.col&&p.owner===id).col;col.b.liman=1;col.pop=Math.max(col.pop,120);for(const k of ['min','ene','ala'])e.res[k]=3000;e.res.etk=10000;}
 for(const who of [0,1,4]){const hb=G.sys[G.emps[who].home],bcol=hb.planets.find(p=>p.col&&p.owner===who).col,n=hb.lanes.map(i=>G.sys[i]).find(s=>s.owner<0&&s.planets.length&&!s.planets.some(p=>p.col));
  if(!n)continue;const pl=n.planets[0];pl.owner=3;pl.col=JSON.parse(JSON.stringify(bcol));pl.col.e=3;pl.col.b={liman:1};pl.col.pop=120;pl.col.q=[];G.emps[3].colonies.push({s:n.id,p:0});n.owner=3;}
 for(const s of G.sys)for(const id of [0,1,3,4])if(!s.seen.includes(id))s.seen.push(id);
 updateVision();
 for(const k of [1,2]){const r=Commerce.boardPost(G.emps[3],{side:'sell',r:k===1?'min':'ene',v:40,mode:'once',price:null,days:360});if(!r.ok)throw Error(r.why);}
 /* ölçüm: boardNote'a ulaşan uyarılar (gerçek işlev çağrılır) */
 window.__told=[];const f0=boardNote;boardNote=function(ids,text,cls,id){window.__told.push({d:G.day,ids:[...ids],text,cls,id});return f0.apply(this,arguments);};
})()`;
const SPY=`(function(){window.__told=[];const f0=boardNote;boardNote=function(ids,text,cls,id){window.__told.push({d:G.day,ids:[...ids],text,cls,id});return f0.apply(this,arguments);};})()`;
const fixture=()=>{const h=world();h.run(SETUP);return h;};
const ids=h=>J(h,'Commerce.boardState().list.filter(L=>L.st==="open").map(L=>L.id)');
/* by teklif verir, C (3) reddeder → by'a 'war' uyarısı "İlan #id: teklifin reddedildi" */
const bidRej=(h,by,id)=>{const x=J(h,`(()=>{const L=Commerce.boardGet(${id}),b=Commerce.boardBid(G.emps[${by}],${id},{r:'etk',v:5},L.rev);if(!b.ok)return {b};
 const r=Commerce.boardReject(G.emps[3],${id},b.id,Commerce.boardGet(${id}).rev);return {b,r,st:Commerce.boardBidOf(Commerce.boardGet(${id}),b.id).st};})()`);if(!x.b.ok)throw Error('teklif: '+x.b.why);return x;};
/* D'nin başkenti yanında boş sistem yok (rota yok): teklif kaydı defter biçiminde eklenir, ret gerçek boardReject (yalnız uyarı ölçümü) */
const synRej=(h,by,id)=>J(h,`(()=>{const st=Commerce.boardState(),L=Commerce.boardGet(${id}),B={id:st.nextBid++,by:${by},r:'etk',v:5,born:G.day,st:'pending',rounds:0};L.bids.push(B);L.rev++;
 return Commerce.boardReject(G.emps[3],${id},B.id,L.rev);})()`);
const told=(h,who,id,re)=>J(h,`window.__told.filter(t=>t.ids.includes(${who})&&t.id===${id}&&t.text.includes(${JSON.stringify(re)})).map(t=>t.d)`);
const cards=(h,id,re)=>J(h,`(G.inbox||[]).filter(n=>n.kind==='borsa'&&n.data===${id}&&String(n.sub).includes(${JSON.stringify(re)})).map(n=>({born:n.born,hidden:!!n.hidden}))`);
const notes=(h,who,re)=>J(h,`(MP.snapshot().pkg.session.notes[${who}]||[]).filter(n=>n.m.includes(${JSON.stringify(re)})).map(n=>n.d)`);
const day=(h,d)=>h.run(`G.day=${d};`);
/* SP: host dünyasının Save8'i MP olmadan yeni vm'e (tek oyunculu yükleme) */
const spLoad=save=>{const g=runtime();g.sb.__s=save;const ok=g.run('deserialize(__s)');if(!ok)throw Error('deserialize');g.run(SPY);return g;};
/* MP: kayıt paketi → yeni vm'de yeni oda (MP.4 deseni) */
const roomLoad=pkg=>{const g=runtime();let n=1e4;g.sb.out=[];g.sb.rand=k=>crypto.createHash('sha256').update(String(n++)).digest('hex').slice(0,k*2);g.sb.__text=JSON.stringify(pkg);
 g.run(fs.readFileSync('research/mp0/mp-core.js','utf8'));g.run(fs.readFileSync('research/mp6/mirror.js','utf8'));
 const r=JSON.parse(g.run(`var V=StarsMP.validatePackage(__text);var LW=V.ok?StarsMP.loadWorld(V.pkg):null;
  var MP=V.ok&&LW.ok?StarsMP.createHost({roomId:'fhn2',random:rand,send:(c,t)=>out.push([c,t]),kick(){},lobby:{generate(){return {ok:false};}},resume:V.pkg}):null;
  if(MP)MP.installGuards();JSON.stringify({ok:!!MP&&MP.resumeStart().ok,why:V.why||(LW&&LW.why)||null})`));
 if(!r.ok)throw Error('yeni oda: '+JSON.stringify(r));g.run(SPY);return g;};

test('C39-1 SP / host aynı oturum: aynı kişi + ilan + neden 0 / 29 / 30 / 31. gün → uyarı 0 ve 30. günde; 30. gündeki yeni olay kartı tazeler (eski kart aynı kalmaz)',()=>{
 const h=fixture(),[a]=ids(h),d0=J(h,'G.day');
 for(const d of [0,29,30,31]){day(h,d0+d);const x=bidRej(h,0,a);assert.equal(x.r&&x.r.ok,true,'gerçek ret '+JSON.stringify(x));assert.equal(x.st,'rejected');}
 assert.deepEqual(told(h,0,a,REJ),[d0,d0+30],'uyarı günleri');
 const c=cards(h,a,REJ);assert.equal(c.length,1,'tek kart');assert.equal(c[0].born,d0+30,'30. gündeki gerçek yeni olay kartı tazelemeli (eski kart d0)');
});
test('C39-2 başka ilan / başka neden / başka oyuncu / sci-win engellenmez; kullanıcı eylemi anlık sonuç döner; gizlenen kart teklifi reddetmez, geçmiş korunur',()=>{
 const h=fixture(),[a,b]=ids(h),d0=J(h,'G.day');
 bidRej(h,0,a);bidRej(h,0,b);assert.deepEqual(told(h,0,b,REJ),[d0],'başka ilan aynı neden');
 bidRej(h,1,a);assert.deepEqual(told(h,1,a,REJ),[d0],'başka oyuncu aynı ilan aynı neden');
 /* başka neden: teklif geçersiz (boardBidFail) */
 const f=J(h,`(()=>{const L=Commerce.boardGet(${a}),x=Commerce.boardBid(G.emps[0],${a},{r:'etk',v:5},L.rev);const B=Commerce.boardBidOf(Commerce.boardGet(${a}),x.id);return Commerce.boardBidFail(Commerce.boardGet(${a}),B,'Rota kapandı');})()`);
 assert.equal(f.ok,false);assert.deepEqual(told(h,0,a,'teklif geçersiz — Rota kapandı'),[d0],'farklı neden');
 /* sci: her yeni teklif ilan sahibine (C) ayrı olaydır */
 const sci=J(h,`window.__told.filter(t=>t.cls==='sci'&&t.ids.includes(3)).length`);assert.ok(sci>=4,'teklif bildirimleri kısılmaz '+sci);
 /* aynı neden 0. günde: uyarı kısılır ama eylemin kendi sonucu (ok / rev) anında döner */
 const again=bidRej(h,0,a);assert.equal(again.r.ok,true);assert.ok(again.r.rev>0);assert.deepEqual(told(h,0,a,REJ),[d0],'kısılan aynı uyarı');
 /* gizlenen kart: bekleyen teklif reddedilmez, defter geçmişi kalır */
 const hid=J(h,`(()=>{const L=Commerce.boardGet(${b}),x=Commerce.boardBid(G.emps[1],${b},{r:'etk',v:7},L.rev);const card=G.inbox.find(n=>n.kind==='borsa'&&n.data===${b});
  if(card)UI.noteSwipe(card.uid);const B=Commerce.boardBidOf(Commerce.boardGet(${b}),x.id);return {ok:x.ok,st:B.st,hist:Commerce.boardGet(${b}).bids.length};})()`);
 assert.equal(hid.ok,true);assert.equal(hid.st,'pending','gizlenen kart teklifi reddetmedi');assert.equal(hid.hist,2,'defter geçmişi (reddedilen + bekleyen)');
});
test('C39-3 SP kayıt → yükleme: kart duruyorsa pencere yeni dünyada sürer (5. gün kayıt, 10. gün aynı neden kısılır, 30. gün görünür); yeni dünyada başka ilan / oyuncu görünür',()=>{
 const h=fixture(),[a,b]=ids(h),d0=J(h,'G.day');bidRej(h,0,a);day(h,d0+5);
 const g=spLoad(h.run('serialize()'));
 day(g,d0+10);bidRej(g,0,a);assert.deepEqual(told(g,0,a,REJ),[],'kayıttan sonra 10. gün aynı uyarı tekrar üretildi');
 bidRej(g,0,b);assert.deepEqual(told(g,0,b,REJ),[d0+10],'başka ilan');
 day(g,d0+30);bidRej(g,0,a);assert.deepEqual(told(g,0,a,REJ),[d0+30],'30. gün görünür');
 const c=cards(g,a,REJ);assert.equal(c.length,1);assert.equal(c[0].born,d0+30);
});
test('C39-4 SP yeni dünya: eski dünyanın aynı ilan kimliği / metni yeni dünyada uyarıyı yutmaz',()=>{
 const h=fixture(),[a]=ids(h);const clean=fixture();bidRej(h,0,a);
 /* aynı vm'de başka dünyaya geçiş (kart yok, aynı ilan #a ve aynı metin) */
 h.sb.__clean=clean.run('serialize()');assert.ok(h.run('deserialize(__clean)'));
 h.run('window.__told=[]');const d=J(h,'G.day');bidRej(h,0,a);assert.deepEqual(told(h,0,a,REJ),[d],'yeni dünyada uyarı kayboldu');
});
test('C39-5 MP host + B: uzak insanın uyarısı (session.notes / GÜNLÜK) 0 / 29 / 30 / 31; aynı oda yeniden bağlanma ve tam eşitleme tekrar üretmez',()=>{
 const h=fixture(),[a]=ids(h),d0=J(h,'G.day');
 for(const d of [0,29]){day(h,d0+d);bidRej(h,1,a);}
 const before=notes(h,1,REJ);
 /* aynı oda: B bağlantıyı yeniden kurar ve tam görünüm ister */
 h.sb.message=JSON.stringify({v:1,type:'resync'});h.run(`MP.onMessage('B',message)`);h.run('MP.publish()');
 assert.deepEqual(notes(h,1,REJ),before,'yeniden eşitleme yeni satır üretmedi');assert.deepEqual(before,[d0]);
 for(const d of [30,31]){day(h,d0+d);bidRej(h,1,a);}
 assert.deepEqual(notes(h,1,REJ),[d0,d0+30],'uzak insan notları');
});
test('C39-6 MP kayıt → yeni oda: B için aynı neden 10. gün kısılır, 30. gün görünür; host (yerel) ve D (başka oyuncu) engellenmez',()=>{
 const h=fixture(),[a]=ids(h),d0=J(h,'G.day');bidRej(h,1,a);bidRej(h,0,a);day(h,d0+5);
 const pkg=J(h,'MP.snapshot().pkg'),g=roomLoad(pkg);
 assert.deepEqual(notes(g,1,REJ),[d0],'notlar kayıttan geldi');
 day(g,d0+10);bidRej(g,1,a);bidRej(g,0,a);
 assert.deepEqual(notes(g,1,REJ),[d0],'yeni odada 10. gün aynı uyarı B\'ye tekrar üretildi');
 assert.deepEqual(told(g,0,a,REJ),[],'yeni odada 10. gün host\'un aynı uyarısı tekrar üretildi');
 synRej(g,4,a);assert.deepEqual(notes(g,4,REJ),[d0+10],'başka oyuncu D');
 day(g,d0+30);bidRej(g,1,a);assert.deepEqual(notes(g,1,REJ),[d0,d0+30],'30. gün görünür');
});
console.log('GEÇEN: '+pass+' KALAN: '+fail);process.exitCode=fail?1:0;
