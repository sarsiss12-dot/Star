'use strict';
/* SON-DÜZELTME-UYARI0 (Parça 4A) — K0 tekrarı: açılmış / kaydırılmış / taşan borsa uyarı kartı kayıt yüklemesinden sonra 30 gün içinde aynı
   kişi + ilan + neden için yeniden gösterilir; aynı oturumda gösterilmez. Uzak insanda oturum notlarının son 12 sınırı aşılınca yeni odada aynı.
   Kontrollü fikstür (fed_harita_ticaret_ux0_notice_test ile aynı: orta / 5 AI / tohum 23, host 0, B 1, C 3 ilan sahibi, D 4); doğal kampanya değil.
   Gerçek geçişler boardBid / boardReject. Çalıştır: node research/son-duzeltme-uyari0/repro.cjs (kök = depo kökü; STARS_ROOT ile başka kök). */
const fs=require('fs'),crypto=require('crypto'),path=require('path');
process.chdir(path.resolve(__dirname,'../..'));
const {world,J}=require('../../tests/helpers/beta-fed-found0-mp-world.cjs');
const {runtime}=require('../../tests/helpers/runtime');
const ROOT=process.env.STARS_ROOT?path.resolve(process.env.STARS_ROOT):process.cwd();
const REJ='teklifin reddedildi';
const SETUP=`(function(){
 G.council={name:councilName(),founder:0,members:G.emps.filter(e=>!e.dead&&!e.wild).map(e=>e.id),laws:{borsaKur:true},targeted:{},treasury:0,president:0,termStart:G.day,terms:{},voteIn:12,vote:null,dead:false,pariahs:{}};
 marketInit();Commerce.state();
 for(const id of [0,1,3,4]){const e=G.emps[id],col=G.sys[e.home].planets.find(p=>p.col&&p.owner===id).col;col.b.liman=1;col.pop=Math.max(col.pop,120);for(const k of ['min','ene','ala'])e.res[k]=3000;e.res.etk=10000;}
 for(const who of [0,1,4]){const hb=G.sys[G.emps[who].home],bcol=hb.planets.find(p=>p.col&&p.owner===who).col,n=hb.lanes.map(i=>G.sys[i]).find(s=>s.owner<0&&s.planets.length&&!s.planets.some(p=>p.col));
  if(!n)continue;const pl=n.planets[0];pl.owner=3;pl.col=JSON.parse(JSON.stringify(bcol));pl.col.e=3;pl.col.b={liman:1};pl.col.pop=120;pl.col.q=[];G.emps[3].colonies.push({s:n.id,p:0});n.owner=3;}
 for(const s of G.sys)for(const id of [0,1,3,4])if(!s.seen.includes(id))s.seen.push(id);
 updateVision();
 for(const k of [1,2]){const r=Commerce.boardPost(G.emps[3],{side:'sell',r:k===1?'min':'ene',v:40,mode:'once',price:null,days:360});if(!r.ok)throw Error(r.why);}
})()`;
const SPY=`(function(){window.__told=[];const f0=boardNote;boardNote=function(ids,text,cls,id){window.__told.push({d:G.day,ids:[...ids],text,cls,id});return f0.apply(this,arguments);};})()`;
const fixture=()=>{const h=world();h.run(SETUP);h.run(SPY);return h;};
const ids=h=>J(h,'Commerce.boardState().list.filter(L=>L.st==="open").map(L=>L.id)');
const bidRej=(h,by,id)=>J(h,`(()=>{const L=Commerce.boardGet(${id}),b=Commerce.boardBid(G.emps[${by}],${id},{r:'etk',v:5},L.rev);if(!b.ok)return {b};
 const r=Commerce.boardReject(G.emps[3],${id},b.id,Commerce.boardGet(${id}).rev);return {ok:r.ok,st:Commerce.boardBidOf(Commerce.boardGet(${id}),b.id).st};})()`);
const synRej=(h,by,id)=>J(h,`(()=>{const st=Commerce.boardState(),L=Commerce.boardGet(${id}),B={id:st.nextBid++,by:${by},r:'etk',v:5,born:G.day,st:'pending',rounds:0};L.bids.push(B);L.rev++;
 return Commerce.boardReject(G.emps[3],${id},B.id,L.rev).ok;})()`);
const told=(h,who,id)=>J(h,`window.__told.filter(t=>t.ids.includes(${who})&&t.id===${id}&&t.text.includes(${JSON.stringify(REJ)})).map(t=>t.d)`);
const card=(h,id)=>J(h,`(G.inbox||[]).filter(n=>n.kind==='borsa'&&n.data===${id}&&String(n.sub).includes(${JSON.stringify(REJ)})).map(n=>n.uid)`);
const notesOf=(h,who)=>J(h,`(MP.snapshot().pkg.session.notes[${who}]||[]).filter(n=>n.m.includes(${JSON.stringify(REJ)})).map(n=>n.d)`);
const day=(h,d)=>h.run(`G.day=${d};`);
const sha=s=>crypto.createHash('sha256').update(s).digest('hex').slice(0,16);
const spLoad=save=>{const g=runtime({root:ROOT});g.sb.__s=save;if(!g.run('deserialize(__s)'))throw Error('deserialize');g.run(SPY);return g;};
const roomLoad=pkg=>{const g=runtime({root:ROOT});let n=1e4;g.sb.out=[];g.sb.rand=k=>crypto.createHash('sha256').update(String(n++)).digest('hex').slice(0,k*2);g.sb.__text=JSON.stringify(pkg);
 g.run(fs.readFileSync(path.join(ROOT,'research/mp0/mp-core.js'),'utf8'));g.run(fs.readFileSync(path.join(ROOT,'research/mp6/mirror.js'),'utf8'));
 const r=JSON.parse(g.run(`var V=StarsMP.validatePackage(__text);var LW=V.ok?StarsMP.loadWorld(V.pkg):null;
  var MP=V.ok&&LW.ok?StarsMP.createHost({roomId:'uy0',random:rand,send:(c,t)=>out.push([c,t]),kick(){},lobby:{generate(){return {ok:false};}},resume:V.pkg}):null;
  if(MP)MP.installGuards();JSON.stringify({ok:!!MP&&MP.resumeStart().ok})`));if(!r.ok)throw Error('yeni oda');g.run(SPY);return g;};
const out={root:path.basename(ROOT),cases:{}};
/* Kartı ortadan kaldıran üç gerçek UI yolu: aç (openNote), kaydır (noteSwipe), 6 kart sınırı taşması (UI.notify) */
const removers={
 open:(h,uid)=>h.run(`UI.openNote(${uid});`),
 openThenOther:(h,uid)=>h.run(`UI.openNote(${uid});UI.notify({kind:'borsa',data:0,key:'diger',ico:'💱',cls:'sci',title:'diğer',sub:'diğer'});UI.openNote(G.inbox.find(n=>n.key==='diger').uid);UI._openNote=null;`),
 swipe:(h,uid)=>h.run(`UI.noteSwipe(${uid})`),
 overflow:h=>h.run(`for(let i=0;i<7;i++)UI.notify({kind:'borsa',data:0,key:'dolgu:'+i,ico:'💱',cls:'sci',title:'dolgu '+i,sub:'dolgu '+i});`)};
for(const [name,rm] of Object.entries(removers)){
 const h=fixture(),[a]=ids(h),d0=J(h,'G.day');const r0=bidRej(h,0,a);const uid=card(h,a)[0];
 rm(h,uid);const gone=card(h,a).length===0;day(h,d0+5);
 const save=h.run('serialize()');
 /* aynı oturum (yüklemesiz): 10. gün aynı neden */
 day(h,d0+10);bidRej(h,0,a);const live=told(h,0,a).map(d=>d-d0);
 /* kayıt → tek oyunculu yükleme: 10. gün aynı neden */
 const g=spLoad(save);day(g,d0+10);const vis=card(g,a).length&&J(g,`(G.inbox||[]).filter(n=>n.kind==='borsa'&&n.data===${a}&&!n.hidden).length`);const r1=bidRej(g,0,a);const loaded=told(g,0,a).map(d=>d-d0);
 out.cases[name]={firstOk:r0.ok,cardGone:gone,visibleCardAfterLoad:vis,liveDays:live,loadedDays:loaded,repeatAfterLoad:loaded.includes(10),rejectStillApplied:r1.ok&&r1.st==='rejected'};
}
/* Kontrol: kart açılmadı → K0 kısar (mevcut C39-3) */
{const h=fixture(),[a]=ids(h),d0=J(h,'G.day');bidRej(h,0,a);day(h,d0+5);const g=spLoad(h.run('serialize()'));day(g,d0+10);bidRej(g,0,a);
 out.cases.unopenedControl={loadedDays:told(g,0,a).map(d=>d-d0),repeatAfterLoad:told(g,0,a).length>0};}
/* Uzak insan D=4: ret notu + 12 başka not → yeni oda → 10. gün aynı neden */
for(const extra of [0,12]){const h=fixture(),[a]=ids(h),d0=J(h,'G.day');synRej(h,4,a);
 for(let i=0;i<extra;i++)h.run(`MP.state&&0;root=globalThis;(globalThis.__mpCur).note(4,'başka bildirim '+${i},'sci')`);
 day(h,d0+5);const kept=notesOf(h,4).map(d=>d-d0);const pkg=J(h,'MP.snapshot().pkg');const g=roomLoad(pkg);day(g,d0+10);synRej(g,4,a);
 out.cases['remoteD_extraNotes'+extra]={noteKeptInPkg:kept,loadedDays:told(g,4,a).map(d=>d-d0),repeatAfterLoad:told(g,4,a).length>0};}
/* Save8 / RNG: yükleme ve uyarı yolu dünyaya yazmaz (K0 temel çizgisi) */
{const h=fixture(),[a]=ids(h);bidRej(h,0,a);const N=h.run('serialize()'),g=spLoad(N),R=g.run('serialize()'),g2=spLoad(R),R2=g2.run('serialize()');
 out.save8={note:'MP dünyası tek oyunculu yüklemede uzak insanları dönüştürür; eşdeğerlik R = R2 ile ölçülür',R:sha(R),R2:sha(R2),eq:R===R2,rngEq:g.run('RND_STATE')===g2.run('RND_STATE')};}
console.log(JSON.stringify(out,null,1));
