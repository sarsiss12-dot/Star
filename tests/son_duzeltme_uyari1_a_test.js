'use strict';
/* SON-DÜZELTME-UYARI1 A — kalıcı borsa uyarı penceresi G.market.board.told ([sahip, ilan, metin, gün]; ≤256; 30 gün).
   Kontrollü fikstür = fed_harita_ticaret_ux0_notice_test / research/son-duzeltme-uyari0/repro.cjs (orta / 5 AI / tohum 23; host 0, B 1,
   C 3 ilan sahibi, D 4 uzak insanlar). Gerçek boardBid / boardReject; doğal kampanya değil.
   STARS_ROOT=<kök> (varsayılan bu depo); K0 = fcc24208 kökünde A1, A2(yükleme), A4, A6, A8 FAIL beklenir. STARS_K0_ROOT=<fcc24208 kökü> A7 için. */
const assert=require('assert/strict'),fs=require('fs'),path=require('path'),crypto=require('crypto');
const {runtime}=require('./helpers/runtime');
const ROOT=process.env.STARS_ROOT?path.resolve(process.env.STARS_ROOT):path.resolve(__dirname,'..');
const K0ROOT=process.env.STARS_K0_ROOT?path.resolve(process.env.STARS_K0_ROOT):null;
let pass=0,fail=0;const test=(n,f)=>{try{const r=f();pass++;console.log('PASS '+n+(r?' · '+JSON.stringify(r):''));}catch(e){fail++;console.log('FAIL '+n+' — '+String(e&&e.message||e).split('\n')[0]);}};
const J=(h,s)=>JSON.parse(h.run('JSON.stringify('+s+')'));
const src=f=>fs.readFileSync(path.join(ROOT,f),'utf8');
const REJ='teklifin reddedildi';
function world(){const h=runtime({root:ROOT});let n=0;h.sb.out=[];h.sb.rand=k=>crypto.createHash('sha256').update(String(n++)).digest('hex').slice(0,k*2);
 h.run(src('research/mp0/mp-core.js'));h.run(src('research/mp6/mirror.js'));
 h.run(`var MP=StarsMP.createHost({roomId:'uy1',random:rand,send:(c,t)=>out.push([c,t]),kick(){},lobby:{generate(s){setupGame({...CFG,...s});G.autoSave=false;return {ok:true}}}});MP.installGuards();MP.setCapacity(4);MP.configure({size:'orta',aiCount:5,seed:23});
  for(const [c,e]of [['B',1],['C',3],['D',4]]){MP.onMessage(c,JSON.stringify({v:1,type:'hello',name:c}));MP.onMessage(c,JSON.stringify({v:1,type:'claim',empire:e}));MP.onMessage(c,JSON.stringify({v:1,type:'ready',value:true}));}
  if(!MP.start().ok)throw Error('start');G.feds=[];for(const e of G.emps){e.res.etk=10000;e.overlord=null;e.civics=[];for(const o of G.emps)if(e!==o&&!o.wild){e.ally[o.id]=true;e.war[o.id]=false;e.contact[o.id]=true;e.rel[o.id]=80;}}`);return h;}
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
const bidRej=(h,by,id)=>J(h,`(()=>{const L=Commerce.boardGet(${id}),b=Commerce.boardBid(G.emps[${by}],${id},{r:'etk',v:5},L.rev);if(!b.ok)return {ok:false,why:b.why};
 const r=Commerce.boardReject(G.emps[3],${id},b.id,Commerce.boardGet(${id}).rev);return {ok:r.ok,st:Commerce.boardBidOf(Commerce.boardGet(${id}),b.id).st};})()`);
const synRej=(h,by,id)=>J(h,`(()=>{const st=Commerce.boardState(),L=Commerce.boardGet(${id}),B={id:st.nextBid++,by:${by},r:'etk',v:5,born:G.day,st:'pending',rounds:0};L.bids.push(B);L.rev++;
 return Commerce.boardReject(G.emps[3],${id},B.id,L.rev).ok;})()`);
const told=(h,who,id,re=REJ)=>J(h,`window.__told.filter(t=>t.ids.includes(${who})&&t.id===${id}&&t.text.includes(${JSON.stringify(re)})).map(t=>t.d)`);
const day=(h,d)=>h.run(`G.day=${d};`);
const sha=s=>crypto.createHash('sha256').update(s).digest('hex').slice(0,16);
const spLoad=(save,root=ROOT)=>{const g=runtime({root});g.sb.__s=save;if(!g.run('deserialize(__s)'))throw Error('deserialize');g.run(SPY);return g;};
const roomLoad=pkg=>{const g=runtime({root:ROOT});let n=1e4;g.sb.out=[];g.sb.rand=k=>crypto.createHash('sha256').update(String(n++)).digest('hex').slice(0,k*2);g.sb.__text=JSON.stringify(pkg);
 g.run(src('research/mp0/mp-core.js'));g.run(src('research/mp6/mirror.js'));
 const r=JSON.parse(g.run(`var V=StarsMP.validatePackage(__text);var LW=V.ok?StarsMP.loadWorld(V.pkg):null;
  var MP=V.ok&&LW.ok?StarsMP.createHost({roomId:'uy1b',random:rand,send:(c,t)=>out.push([c,t]),kick(){},lobby:{generate(){return {ok:false};}},resume:V.pkg}):null;
  if(MP)MP.installGuards();JSON.stringify({ok:!!MP&&MP.resumeStart().ok})`));if(!r.ok)throw Error('yeni oda');g.run(SPY);return g;};
const toldField=h=>J(h,'Commerce.boardState()&&Commerce.boardState().told||null');
const removers={
 openThenOther:(h,uid)=>h.run(`UI.openNote(${uid});UI.notify({kind:'borsa',data:0,key:'diger',ico:'💱',cls:'sci',title:'diğer',sub:'diğer'});UI.openNote(G.inbox.find(n=>n.key==='diger').uid);UI._openNote=null;`),
 overflow:h=>h.run(`for(let i=0;i<7;i++)UI.notify({kind:'borsa',data:0,key:'dolgu:'+i,ico:'💱',cls:'sci',title:'dolgu '+i,sub:'dolgu '+i});`),
 open:(h,uid)=>h.run(`UI.openNote(${uid});`),
 swipe:(h,uid)=>h.run(`UI.noteSwipe(${uid})`),
 none:()=>{}};
const card=(h,id)=>J(h,`(G.inbox||[]).filter(n=>n.kind==='borsa'&&n.data===${id}&&String(n.sub).includes(${JSON.stringify(REJ)})).map(n=>n.uid)`);

test('A1 K0 üç tekrar yolu kapalı + dört kontrol aynı: kartı kaldıran her UI yolundan sonra kayıt → yükleme, 10. gün aynı uyarı yok; ret yine uygulanır',()=>{
 const res={};
 for(const [name,rm] of Object.entries(removers)){const h=fixture(),[a]=ids(h),d0=J(h,'G.day');bidRej(h,0,a);rm(h,card(h,a)[0]);day(h,d0+5);
  const g=spLoad(h.run('serialize()'));day(g,d0+10);const r=bidRej(g,0,a);assert.equal(r.st,'rejected',name+' ret');res[name]=told(g,0,a).length;}
 for(const extra of [0,12]){const h=fixture(),[a]=ids(h),d0=J(h,'G.day');synRej(h,4,a);
  for(let i=0;i<extra;i++)h.run(`globalThis.__mpCur.note(4,'başka bildirim '+${i},'sci')`);day(h,d0+5);
  const g=roomLoad(J(h,'MP.snapshot().pkg'));day(g,d0+10);synRej(g,4,a);res['remote'+extra]=told(g,4,a).length;}
 for(const [k,v] of Object.entries(res))assert.equal(v,0,k+' tekrar');return res;});
test('A2 sınırlar: aynı oturumda ve 5. gün kayıt → yüklemede 29 / 29,5 kısılır, 30 ve 60 görünür (bastırılan olay süreyi uzatmaz)',()=>{
 const live=fixture(),[a]=ids(live),d0=J(live,'G.day');bidRej(live,0,a);day(live,d0+5);const g=spLoad(live.run('serialize()'));
 for(const h of [live,g])for(const d of [29,29.5,30,59.5,60]){day(h,d0+d);bidRej(h,0,a);}
 const L=told(live,0,a).map(x=>x-d0),R=told(g,0,a).map(x=>x-d0);assert.deepEqual(L,[0,30,60]);assert.deepEqual(R,[30,60]);return {live:L,loaded:R};});
test('A3 farklı neden / ilan / sahip kısılmaz; sci / win uyarıları ve kararlar etkilenmez',()=>{
 const h=fixture(),[a,b]=ids(h),d0=J(h,'G.day');bidRej(h,0,a);day(h,d0+5);const g=spLoad(h.run('serialize()'));day(g,d0+6);
 bidRej(g,0,b);assert.deepEqual(told(g,0,b),[d0+6],'başka ilan');bidRej(g,1,a);assert.deepEqual(told(g,1,a),[d0+6],'başka sahip');
 const f=J(g,`(()=>{const L=Commerce.boardGet(${a}),x=Commerce.boardBid(G.emps[0],${a},{r:'etk',v:5},L.rev);return Commerce.boardBidFail(Commerce.boardGet(${a}),Commerce.boardBidOf(Commerce.boardGet(${a}),x.id),'Rota kapandı');})()`);
 assert.equal(f.ok,false);assert.deepEqual(told(g,0,a,'teklif geçersiz — Rota kapandı'),[d0+6],'başka neden');
 assert.ok(J(g,`window.__told.filter(t=>t.cls==='sci').length`)>=3,'sci teklif bildirimleri');});
test('A4 SP N / R / R2: told N = R = R2 (süresi dolmuş satır dahil), tam Save8 R = R2; yükleme / kayıt budamaz, ilk gerçek uyarı budar; RNG eşit; AI satırı yok',()=>{
 const h=fixture(),[a,b]=ids(h),d0=J(h,'G.day');bidRej(h,0,a);bidRej(h,1,a);day(h,d0+40);
 const N=h.run('serialize()'),g=spLoad(N),R=g.run('serialize()'),g2=spLoad(R),R2=g2.run('serialize()');
 /* MP fikstürünün taze dünyasında türetilmiş gelir (emps.4.inc) K0'da da N ≠ R: tam bayt ölçütü R = R2, told ayrıca N ile */
 const TF=x=>JSON.stringify(JSON.parse(x).campaign.market.board.told);assert.equal(TF(R),TF(N),'told N = R');assert.equal(TF(R2),TF(N),'told R = R2');assert.equal(sha(R2),sha(R),'Save8 R = R2');assert.equal(g.run('RND_STATE'),h.run('RND_STATE'),'RNG');
 assert.equal(toldField(g).length,2,'süresi dolmuş satırlar yüklemede kalır');
 bidRej(g,0,b);const t=toldField(g);assert.equal(t.length,1,'gerçek uyarı süresi dolanları budar');assert.deepEqual(t[0].slice(0,2),[0,b]);
 assert.ok(t.every(r=>J(g,`G.emps[${r[0]}].ai`)===false),'yalnız insan');return {save8:sha(N)};});
test('A5 kapasite / sıra: 256 sınırı en eskiyi atar, canlı = kayıt; aynı anahtar sırayı değiştirmez',()=>{
 const h=fixture(),d0=J(h,'G.day');
 h.run(`(()=>{const st=Commerce.boardState(true);st.told=[];for(let i=0;i<256;i++)st.told.push([0,1000+i,'💱 İlan #'+(1000+i)+': teklifin reddedildi',G.day]);})()`);
 const [a]=ids(h);bidRej(h,0,a);const t=toldField(h);assert.equal(t.length,256);assert.equal(t[0][1],1001,'en eski atıldı');assert.equal(t[255][1],a);
 const g=spLoad(h.run('serialize()'));assert.deepEqual(toldField(g),t,'kayıt sırası');
 day(g,d0+1);bidRej(g,0,a);assert.equal(told(g,0,a).length,0);assert.deepEqual(toldField(g),t,'kısılan olay satırı değiştirmez');});
test('A6 boardRestore doğrulaması: bozuk / tekrar / gelecek / negatif / HTML / uzun / yok devlet atılır, geçerliler sırayla, en çok son 256',()=>{
 const h=fixture();day(h,10);const day0=J(h,'G.day');
 const rows=[[0,1,'ok',day0],[0,1,'ok',day0],[99,1,'x',day0],[0,-1,'x',day0],[0,1.5,'x',day0],[0,2,'<b>x</b>',day0],[0,3,'y'.repeat(161),day0],[0,4,'z',day0+1],[0,5,'z',-1],[0,6,'z',NaN],'bozuk',[0,7,'z'],[1,8,'B',day0-3]];
 h.run(`Commerce.boardState(true).told=${JSON.stringify(rows).replace('null','NaN')};`);const g=spLoad(h.run('serialize()'));
 assert.deepEqual(toldField(g),[[0,1,"ok",day0],[1,8,"B",day0-3]],JSON.stringify(toldField(g))+" day0="+day0);
 h.run(`(()=>{const st=Commerce.boardState(true);st.told=[];for(let i=0;i<300;i++)st.told.push([0,i,'t'+i,G.day]);})()`);
 const t=toldField(spLoad(h.run('serialize()')));assert.equal(t.length,256);assert.equal(t[0][1],44);});
test('A7 eski kayıt (alan yok): yükleme alanı yazmaz, R = R2; ilk gerçek uyarıda inbox kartından kurulur (K0 davranışı korunur)',()=>{
 const h=fixture(),[a]=ids(h),d0=J(h,'G.day');bidRej(h,0,a);h.run('delete Commerce.boardState().told;');day(h,d0+5);
 const N=h.run('serialize()');assert.ok(!/"told"/.test(N));const g=spLoad(N),R=g.run('serialize()'),R2=spLoad(R).run('serialize()');assert.ok(!/"told"/.test(R),'yükleme alanı yazmaz');assert.equal(sha(R2),sha(R),'eski kayıt R = R2');
 day(g,d0+10);bidRej(g,0,a);assert.equal(told(g,0,a).length,0,'inbox kartından kısılır');assert.equal(toldField(g)[0][3],d0,'kart günü');});
test('A8 MP host + B + D: yeni oda told N = R, Save8 R = R2 (ikinci oda), RNG eşit; ayna / mkt / delta told içermez, B D\'nin uyarı metnini görmez',()=>{
 const h=fixture(),[a,b]=ids(h);synRej(h,4,a);bidRej(h,1,b);const pkg=J(h,'MP.snapshot().pkg'),g=roomLoad(pkg);
 const R=g.run('serialize()'),pkg2=J(g,'MP.snapshot().pkg'),g2=roomLoad(pkg2),R2=g2.run('serialize()');const TF=x=>JSON.stringify(JSON.parse(x).campaign.market.board.told);
 assert.equal(TF(R),TF(pkg.save8),'told N = R');assert.equal(sha(R2),sha(R),'yeni oda Save8 R = R2');assert.equal(g.run('RND_STATE'),h.run('RND_STATE'));
 assert.equal(toldField(g).length,2);
 for(const id of [1,4]){const m=g.run(`JSON.stringify(StarsMirror.build(${id},{cosmeticSeed:7,log:[],news:[]}))+JSON.stringify(MP.viewFor(G.emps[${id}]))`);
  assert.ok(!/"told"/.test(m),'aynada told '+id);}
 const mB=g.run(`JSON.stringify(StarsMirror.build(1,{cosmeticSeed:7,log:[],news:[]}))+JSON.stringify(MP.viewFor(G.emps[1]))`);
 assert.ok(!mB.includes('İlan #'+a+': teklifin reddedildi'),'D\'nin uyarısı B\'ye sızdı');});
test('A9 K0 yapısı yeni kaydı yükler, bilinmeyen told alanını atar (geriye dönüşte pencere kaybı; yükleme başarılı)',()=>{
 if(!K0ROOT){console.log('   NOT RUN: STARS_K0_ROOT yok');return {notRun:true};}
 const h=fixture(),[a]=ids(h);bidRej(h,0,a);const N=h.run('serialize()');assert.ok(/"told"/.test(N));
 const g=spLoad(N,K0ROOT);const R=g.run('serialize()');assert.ok(!/"told"/.test(R),'K0 alanı atar');return {k0Bytes:R.length,newBytes:N.length};});
test('A10 boyut ölçümü: 256 × 160 karakter Türkçe metin (en kötü durum) JSON UTF-8 baytı',()=>{
 const h=fixture();h.run(`(()=>{const st=Commerce.boardState(true);st.told=[];const t='💱 İlan #99999: '+'ğüşıöçĞÜŞİÖÇ'.repeat(20);for(let i=0;i<256;i++)st.told.push([10,90000+i,t.slice(0,160),G.day+0.5]);})()`);
 const t=toldField(h),bytes=Buffer.byteLength(JSON.stringify(t),'utf8');const typ=Buffer.byteLength(JSON.stringify([[0,12,'💱 İlan #12: teklifin reddedildi',1234.5]]),'utf8');
 assert.ok(bytes<120000);return {worstBytes:bytes,typicalRowBytes:typ};});
console.log('GEÇEN: '+pass+' KALAN: '+fail);process.exitCode=fail?1:0;
