'use strict';
/* BORSA-İLAN-SÜRESİ-SÜRESİZ.0 — ilan panosunda kalma süresi ve oyuncunun açık seçimiyle SÜRESİZ ilan.
   Temsil: spec.days===0 (yalnız insan) → mevcut sayısal L.until = Commerce.boardOpenEnd (9e15; sonlu, tam sayı, JSON'da aynı sayı).
   Save8 v8 / MP paket 4 / protokol 1 biçimi aynı; yeni alan yok. Fikstür P59 B* ile aynı (96a cargoWorld + borsaKur).
   L1  sonlu 30/90/180/360: until = born + gün; until−1 günü açık / görünür / teklif alır; G.day===until sınırında teklif ve son onay
       "süresi doldu", görünümden düşer; boardTick → expired, açık teklif closed, ücret alınmaz.
   L2  süresiz: until = 9e15, 360+ ve 1.800+ gün (gerçek Commerce.tick) sonra açık, görünür, teklif alır; sahibi iptal eder → cancelled,
       teklifler closed, ücret 0.
   L3  süresiz eşleşme: tek seferlik — son onay → matched, ücret bir kez, ikinci kabul ret, stok imzada değil yüklemede, her yönde tek teslim;
       aylık — sözleşme ay / sefer sıklığı sonlu ve ilandan bağımsız (c.until = imza + ay×30).
   L4  kota: 4 süresiz insan ilanı → 5. "Açık ilan sınırın dolu (4)"; 30 günde 6 yeni ilan; defter 64; AI süresiz ilan VEREMEZ; AI turu
       120 günlük sonlu ilan ve aiTalk = gün + 210 (değişmedi).
   L5  kapanış kapıları: borsa yasası kalkınca süresiz de cancelled; sahip ölünce invalid; temas kopunca yabancının görünümünden düşer,
       sahibin iptal yetkisi sürer.
   L6  Save8: süresiz + sonlu ilan iki tur kayıt / yükleme bayt eşit, until metinde 9000000000000000; eski sonlu ilan yüklemeden sonra
       aynı gün dolar; bozuk until (null / Infinity / NaN / metin / 1e300 / born+5000 / 9e15+2) ilanı atar, yüklemeyi reddetmez;
       sözleşme until'i (c.until) ve transit süresi süresiz değerine dokunmaz.
   L7  ilan doğrulama: days 0 dışında 30–360 kuralı ve ileti aynı (29, 361, −1, 1.5, '0x', null).
   L8  süresiz ilanda pazarlık: eski rev ret, karşı teklif → kabul → son onay 1.500 gün sonra (tek ücret), teklif geri çekme; boardTrim açık süresizi atmaz.
   STARS_ROOT=<K0 = PR #99 05cb6d66> negatif kontrol: L2–L4'ün süresiz kısımları ve L6'nın bozuk dev until ataması FAIL beklenir
   (K0 days 0'ı "İlan süresi 30–360 gün" ile reddeder ve 1e300 until'i kabul eder); L1 / L7 K0'da da geçer. */
const assert=require('node:assert/strict'),path=require('node:path');
const {fresh}=require('./helpers/dispatch-fixture');
const {setup}=require('./helpers/96a-fixture');
const {harness}=require('./helpers/95e-fixture');
const {test,end}=harness();
const ROOT=process.env.STARS_ROOT?path.resolve(process.env.STARS_ROOT):path.resolve(__dirname,'..');
const J=(h,x)=>JSON.parse(h.run(`JSON.stringify(${x})`));
const FOREVER=9e15;
function world(open=true){
  const h=fresh(0,ROOT);h.run(setup);
  h.run(`G.p.pact[1]=G.emps[1].pact[0]=false;
    for(const e of G.emps){e.res.yiy=500;e.res.ene=500;e.res.min=500;e.res.ala=500;e.res.tuk=500;e.res.etk=400;e.inc={ene:20,min:20,ala:5,yiy:5,tuk:2};}
    port(G.emps[2],2);port(G.emps[3],1);for(const id of [0,1,2,3])G.sys[id].planets[0].col.pop=120;
    var COUNCIL={name:'Test Konseyi',founder:0,members:G.emps.map(e=>e.id),laws:{borsaKur:true},targeted:{},treasury:0,president:0,termStart:G.day,terms:{0:1},voteIn:12,vote:null,dead:false};
    ${open?'G.council=COUNCIL;':''}
    function sail(n){for(let i=0;i<n;i++)advanceCargo(1);}
    function seen(e,id){return Commerce.boardView(e).some(L=>L.id===id);}`);
  return h;
}

test('L1 · sonlu 30/90/180/360: until−1 açık, until sınırında süresi doldu, boardTick expired + teklifler closed, ücret yok',()=>{
  const out=[];
  for(const d of [30,90,180,360]){const h=world();
    out.push(J(h,`(()=>{const d0=G.day,etk0=G.p.res.etk,p=Commerce.boardPost(G.p,{side:'sell',r:'yiy',v:40,mode:'once',price:null,days:${d}});const L=Commerce.boardGet(p.id);
      const span=L.until-L.born;G.day=L.until-1;Commerce.boardTick();const pre={st:L.st,seen:seen(G.emps[1],L.id)};const b=Commerce.boardBid(G.emps[1],L.id,{r:'ene',v:30});
      G.day=L.until;const edge={bid:Commerce.boardBidIssue(G.emps[2],L,{r:'min',v:20}),acc:Commerce.boardAccept(G.p,L.id,b.id).why||'',seen:seen(G.emps[1],L.id)};
      Commerce.boardTick();return {ok:p.ok,span,born:L.born===d0,pre,b:b.ok,edge,st:L.st,bid:L.bids[0].st,etk:etk0-G.p.res.etk,paid:L.paid??null,forever:Commerce.boardForever?Commerce.boardForever(L):null};})()`));}
  for(const [i,d] of [30,90,180,360].entries()){const r=out[i];
    assert.equal(r.ok,true);assert.equal(r.span,d,'until = born + gün');assert.equal(r.born,true);
    assert.deepEqual(r.pre,{st:'open',seen:true},'until−1: açık ve görünür');assert.equal(r.b,true,'until−1: teklif alır');
    assert.match(r.edge.bid,/süresi doldu/);assert.match(r.edge.acc,/süresi doldu/);assert.equal(r.edge.seen,false,'sınırda görünümden düşer');
    assert.equal(r.st,'expired');assert.equal(r.bid,'closed');assert.equal(r.etk,0,'eşleşmeyen ilandan ücret yok');assert.equal(r.paid,null);
    assert.notEqual(r.forever,true);}
  console.log('L1 '+JSON.stringify(out.map(r=>r.span)));});

test('L2 · süresiz: until 9e15; 360+ ve 1.800+ gün sonra açık / görünür / teklif alır; sahibin iptali → cancelled, ücret 0',()=>{
  const h=world();
  const r=J(h,`(()=>{const etk0=G.p.res.etk,p=Commerce.boardPost(G.p,{side:'sell',r:'yiy',v:40,mode:'once',price:null,days:0});if(!p.ok)return {p};const L=Commerce.boardGet(p.id);
    const until=L.until,f=Commerce.boardForever(L);sail(400);const d400={st:L.st,seen:seen(G.emps[1],L.id)};
    const b1=Commerce.boardBid(G.emps[1],L.id,{r:'ene',v:30});G.day+=1500;sail(5);const d1900={st:L.st,seen:seen(G.emps[1],L.id),age:Math.round(G.day-L.born)};
    const b2=Commerce.boardBid(G.emps[2],L.id,{r:'min',v:20});const view=Commerce.boardView(G.emps[1]).find(x=>x.id===L.id);
    const c=Commerce.boardCancel(G.p,L.id);return {p,until,f,d400,b1:b1.ok,d1900,b2:b2.ok,vu:view&&view.until,c,st:L.st,bids:L.bids.map(B=>B.st),etk:etk0-G.p.res.etk,paid:L.paid??null,due:L.due};})()`);
  assert.equal(r.p.ok,true,JSON.stringify(r.p));assert.equal(r.until,FOREVER);assert.equal(r.f,true);
  assert.deepEqual(r.d400,{st:'open',seen:true},'400 gün (gerçek tick) sonra açık');assert.equal(r.b1,true);
  assert.equal(r.d1900.st,'open');assert.equal(r.d1900.seen,true);assert.ok(r.d1900.age>=1800,'1.800+ gün '+r.d1900.age);assert.equal(r.b2,true,'yıllar sonra teklif');
  assert.equal(r.vu,FOREVER,'görünüm aynı sayıyı taşır');
  assert.equal(r.c.ok??true,true,JSON.stringify(r.c));assert.equal(r.st,'cancelled');assert.deepEqual(r.bids,['closed','closed']);assert.equal(r.etk,0,'iptalde ücret yok');assert.equal(r.paid,null);});

test('L3 · süresiz eşleşme: tek ücret, ikinci kabul ret, stok yüklemede, tek teslim; aylıkta sözleşme ay / sefer sonlu ve ayrı',()=>{
  const h=world();
  const r=J(h,`(()=>{const p=Commerce.boardPost(G.p,{side:'sell',r:'yiy',v:40,mode:'once',price:{r:'ene',v:30},days:0});if(!p.ok)return {p};const L=Commerce.boardGet(p.id);
    G.day+=700;const b=Commerce.boardBid(G.emps[1],L.id,null),etk0=G.p.res.etk,yiy0=G.p.res.yiy;
    const acc=Commerce.boardAccept(G.p,L.id,b.id),etk1=G.p.res.etk,yiy1=G.p.res.yiy,twice=Commerce.boardAccept(G.p,L.id,b.id);
    const c=Commerce.state().contracts.find(c=>c.id===L.contract);sail(160);const conv=Commerce.state().convoys.filter(v=>v.contract===c.id);
    const A2=G.emps[2];A2.res.min=10;A2.inc.min=-6;A2.res.ene=3000;A2.inc.ene=60;   /* P60 fikstürü: AI'nın gerçek mineral açığı (kendi son kararı aynen) */
    const m=Commerce.boardPost(G.emps[0],{side:'buy',r:'ene',v:20,mode:'monthly',every:60,months:6,price:{r:'min',v:15},days:0}),M=Commerce.boardGet(m.id);
    const mb=Commerce.boardBid(G.emps[2],M.id,null),ma=Commerce.boardAccept(G.p,M.id,mb.id),mc=Commerce.state().contracts.find(c=>c.id===M.contract);
    return {p,acc:acc.ok,fee:etk0-etk1,yiyAtSign:yiy0-yiy1,twice:twice.ok,st:L.st,paid:L.paid,conv:conv.map(v=>v.status+':'+v.loaded),
      m:m.ok,mUntil:M.until,ma:ma.ok,maWhy:ma.why||'',mb:mb.why||mb.ok,legs:mc&&mc.legs.map(l=>l.r+':'+l.v+':'+l.every+':'+l.months),cSpan:mc&&Math.round(mc.until-mc.born),cFinite:mc&&mc.until<1e9};})()`);
  console.log('L3 '+JSON.stringify(r));
  assert.equal(r.p.ok,true,JSON.stringify(r.p));assert.equal(r.acc,true);assert.equal(r.fee,8,'ücret eşleşmede bir kez');assert.equal(r.yiyAtSign,0,'imzada mal yazılmaz');
  assert.equal(r.twice,false,'ikinci son onay yok');assert.equal(r.st,'matched');assert.equal(r.paid,8);
  assert.deepEqual(r.conv.slice().sort(),['delivered:30','delivered:40'],'her yön (40 Yiyecek / 30 Enerji) tek konvoy, tek teslim '+JSON.stringify(r.conv));
  assert.equal(r.m,true);assert.equal(r.mUntil,FOREVER);assert.equal(r.ma,true);
  assert.deepEqual(r.legs.slice().sort(),['ene:20:60:6','min:15:60:6'],'aylık sözleşme koşulları ilandan aynen');assert.equal(r.cSpan,180,'sözleşme 6 ay × 30 gün, süresiz DEĞİL');assert.equal(r.cFinite,true);});

test('L4 · kota: 4 süresiz → 5. ret; 30 günde 6; defter 64; AI süresiz veremez; AI turu 120 gün + aiTalk 30',()=>{
  const h=world();
  const r=J(h,`(()=>{const ok=[];for(let i=0;i<4;i++)ok.push(Commerce.boardPost(G.p,{side:'sell',r:'yiy',v:10+i,mode:'once',price:null,days:0}).ok);
    const fifth=Commerce.boardPost(G.p,{side:'sell',r:'yiy',v:20,mode:'once',price:null,days:0}).why,fifthFinite=Commerce.boardPost(G.p,{side:'sell',r:'yiy',v:20,mode:'once',price:null,days:90}).why;
    for(const L of G.market.board.list.filter(L=>L.by===0).slice(0,2))Commerce.boardCancel(G.p,L.id);
    const more=[Commerce.boardPost(G.p,{side:'sell',r:'min',v:10,mode:'once',price:null,days:0}).ok,Commerce.boardPost(G.p,{side:'sell',r:'min',v:11,mode:'once',price:null,days:0}).why||'ok'];
    for(const L of G.market.board.list.filter(L=>L.by===0&&L.st==='open').slice(0,1))Commerce.boardCancel(G.p,L.id);
    const recent=Commerce.boardPost(G.p,{side:'sell',r:'min',v:12,mode:'once',price:null,days:0}).why;
    const ai=Commerce.boardPost(G.emps[1],{side:'sell',r:'ene',v:40,mode:'once',price:null,days:0}).why;
    const st=G.market.board,keep=st.list.slice();st.list=[];for(let i=0;i<64;i++)st.list.push({id:1000+i,by:5+(i%3),side:'sell',r:'ene',v:5,mode:'once',price:null,born:G.day,until:9e15,st:'open',rev:1,bids:[]});
    G.day+=40;const full=Commerce.boardPost(G.p,{side:'sell',r:'min',v:12,mode:'once',price:null,days:0}).why;st.list=keep;
    const a=G.emps[1];a.res.ene=3000;a.inc.ene=60;a.res.ala=0;a.inc.ala=-8;a.res.etk=400;a.aiTalk={};const n0=st.list.length;Commerce.boardAiTick(a,{routes:96});
    const ai2=st.list.slice(n0).filter(L=>L.by===a.id).map(L=>({span:L.until-L.born,f:Commerce.boardForever(L)})),talk=Object.entries(a.aiTalk).filter(([k])=>k.startsWith('borsa:')).map(([k,v])=>Math.round(v.until-G.day));
    return {ok,fifth,fifthFinite,more,recent,ai,full,ai2,talk};})()`);
  console.log('L4 '+JSON.stringify(r));
  assert.deepEqual(r.ok,[true,true,true,true]);assert.match(r.fifth,/Açık ilan sınırın dolu \(4\)/);assert.match(r.fifthFinite,/Açık ilan sınırın dolu \(4\)/,'süresiz ilanlar kotayı sonlu ilan gibi tutar');
  assert.equal(r.more[0],true);assert.equal(r.more[1],'ok');assert.match(r.recent,/30 günde en çok 6/);
  assert.match(r.ai,/yalnız oyuncunun açık seçimiyle/,'AI süresiz ilan veremez');assert.match(r.full,/defteri dolu \(64\)/);
  assert.ok(r.ai2.length>=1,'AI turu ilan açtı');assert.ok(r.ai2.every(x=>x.span===120&&!x.f),'AI ilanı 120 gün, sonlu');assert.ok(r.talk.includes(30),'aiTalk = gün + 30 (SAVUNMA-BORSA-V1 kadansı; eskiden 120 + 90). Açık ilan varken aynı mal zaten ilan edilmez');});

test('L5 · kapanış kapıları: borsa kapanınca cancelled, sahip ölünce invalid, temas kopunca yabancıdan gizli, iptal yetkisi sürer',()=>{
  const h=world();
  const r=J(h,`(()=>{const a=Commerce.boardPost(G.p,{side:'sell',r:'yiy',v:40,mode:'once',price:null,days:0}),b=Commerce.boardPost(G.emps[2],{side:'sell',r:'min',v:20,mode:'once',price:null,days:120});
    if(!a.ok)return {a};
    const ca=G.p.contact[1],cb=G.emps[1].contact[0];G.p.contact[1]=false;const hid={ai1:seen(G.emps[1],a.id),own:seen(G.p,a.id)};const bid=Commerce.boardBidIssue(G.emps[1],Commerce.boardGet(a.id),{r:'ene',v:30});G.p.contact[1]=ca;
    const c=Commerce.boardPost(G.p,{side:'sell',r:'ala',v:20,mode:'once',price:null,days:0});
    G.p.contact[1]=false;const cancel=Commerce.boardCancel(G.p,c.id);G.p.contact[1]=ca;
    G.emps[2].dead=true;Commerce.boardTick();const dead=Commerce.boardGet(b.id).st;G.emps[2].dead=false;
    G.council.laws.borsaKur=false;Commerce.boardTick();const shut=Commerce.boardGet(a.id).st;
    return {a:a.ok,hid,bid,cancel:Commerce.boardGet(c.id).st,dead,shut};})()`);
  assert.equal(r.a,true,JSON.stringify(r));assert.deepEqual(r.hid,{ai1:false,own:true});assert.match(r.bid,/temas yok/);
  assert.equal(r.cancel,'cancelled','temas yokken de sahibi iptal eder');assert.equal(r.dead,'invalid');assert.equal(r.shut,'cancelled','süresiz de borsa kapanınca kapanır');});

test('L6 · Save8: süresiz + sonlu iki tur bayt eşit; eski sonlu aynı gün dolar; bozuk until atılır; sözleşme / transit ayrı',()=>{
  const h=world();
  h.run(`var P0=Commerce.boardPost(G.p,{side:'sell',r:'yiy',v:40,mode:'once',price:null,days:0}),P1=Commerce.boardPost(G.p,{side:'buy',r:'min',v:30,mode:'once',price:{r:'ene',v:20},days:90}),
    P2=Commerce.boardPost(G.emps[1],{side:'sell',r:'ene',v:40,mode:'once',price:null,days:120});Commerce.boardBid(G.emps[1],P0.id,{r:'ene',v:30});`);
  const ids=J(h,'[P0.id,P1.id,P2.id,Commerce.boardGet(P1.id).until]');
  const s1=h.run('serialize()');
  assert.ok(s1.includes('"until":9000000000000000'),'süresiz değer metinde aynı sayı');
  const h2=world();h2.sb.S=s1;assert.equal(h2.run('deserialize(S)'),true);const s2=h2.run('serialize()');
  const h3=world();h3.sb.S=s2;assert.equal(h3.run('deserialize(S)'),true);assert.equal(h3.run('serialize()'),s2,'ikinci tur bayt eşit');
  assert.equal(JSON.stringify(JSON.parse(s1).campaign.market.board),JSON.stringify(JSON.parse(s2).campaign.market.board),'defter aynen');
  const after=J(h3,`(()=>{const L0=Commerce.boardGet(${ids[0]}),L1=Commerce.boardGet(${ids[1]});const f=Commerce.boardForever(L0);G.day=${ids[3]}-1;Commerce.boardTick();const pre=L1.st;G.day=${ids[3]};Commerce.boardTick();
    G.day+=3000;Commerce.boardTick();return {f,u0:L0.until,pre,st1:L1.st,st0:L0.st,bids0:L0.bids.length};})()`);
  assert.deepEqual(after,{f:true,u0:FOREVER,pre:'open',st1:'expired',st0:'open',bids0:1},'yüklemeden sonra süresiz açık, eski sonlu aynı gün dolar');
  const bads=[null,'9e15',Number.NaN,Infinity,1e300,'born+5000',FOREVER+2,-1];
  const kept=[];
  for(const u of bads){const bad=JSON.parse(s1),L=bad.campaign.market.board.list.find(L=>L.id===ids[0]);L.until=u==='born+5000'?L.born+5000:u==='9e15'?'9e15':u;
    const hb=world();hb.sb.S=JSON.stringify(bad);const ok=hb.run('deserialize(S)');kept.push({u:String(u),ok,has:J(hb,`!!Commerce.boardGet(${ids[0]})`),n:J(hb,'G.market.board.list.length')});}
  console.log('L6 bozuk '+JSON.stringify(kept));
  for(const k of kept){assert.equal(k.ok,true,'bozuk ilan yüklemeyi reddetmez '+k.u);assert.equal(k.has,false,'bozuk until atılır '+k.u);assert.equal(k.n,2,'öteki ilanlar kalır '+k.u);}
  const sep=J(h3,`(()=>{const L=Commerce.boardGet(${ids[0]});const B=L.bids[0];const acc=Commerce.boardAccept(G.p,L.id,B.id);const c=Commerce.state().contracts.find(c=>c.id===L.contract);
    return {acc:acc.ok,cu:c&&c.until,cFin:c&&c.until<1e9,anyContractForever:Commerce.state().contracts.some(c=>c.until===9e15),transit:(Commerce.state().transit||[]).some?.(t=>t.until===9e15)||false};})()`);
  assert.equal(sep.acc,true);assert.equal(sep.cFin,true,'sözleşme until sonlu');assert.equal(sep.anyContractForever,false);assert.equal(sep.transit,false);});

test('L7 · days 0 dışındaki geçersiz süre K0 iletisiyle reddedilir (29, 361, −1, 1.5, "0x", null → varsayılan 180)',()=>{
  const h=world();
  const r=J(h,`[29,361,-1,1.5,'0x'].map(d=>Commerce.boardPost(G.p,{side:'sell',r:'yiy',v:10,mode:'once',price:null,days:d}).why).concat([(()=>{const p=Commerce.boardPost(G.p,{side:'sell',r:'yiy',v:10,mode:'once',price:null,days:null});return Commerce.boardGet(p.id).until-Commerce.boardGet(p.id).born;})()])`);
  for(const w of r.slice(0,5))assert.equal(w,'İlan süresi 30–360 gün');
  assert.equal(r[5],180,'days yoksa varsayılan 180 (AI / eski istemci)');});

test('L8 · süresiz ilanda pazarlık: eski rev ret, karşı teklif / kabul / son onay yıllar sonra; teklif geri çekme; boardTrim açık süresizi atmaz',()=>{
  const h=world();
  const r=J(h,`(()=>{const p=Commerce.boardPost(G.p,{side:'sell',r:'yiy',v:40,mode:'once',price:null,days:0}),q=Commerce.boardPost(G.p,{side:'sell',r:'yiy',v:12,mode:'once',price:null,days:0});
    if(!p.ok||!q.ok)return {p,q};const L=Commerce.boardGet(p.id),Q=Commerce.boardGet(q.id);
    G.day+=1000;const b=Commerce.boardBid(G.emps[1],L.id,{r:'ene',v:30}),w=Commerce.boardBid(G.emps[2],L.id,{r:'min',v:20});
    const stale=Commerce.boardCounter(G.p,L.id,b.id,{r:'ene',v:35},L.rev-1),ctr=Commerce.boardCounter(G.p,L.id,b.id,{r:'ene',v:35},L.rev);
    const wd=Commerce.boardWithdraw(G.emps[2],L.id,w.id);G.day+=500;sail(3);const mid=L.st;
    const rep=Commerce.boardReply(G.emps[1],L.id,b.id,'accept',L.rev),etk0=G.p.res.etk,acc=Commerce.boardAccept(G.p,L.id,b.id,L.rev),fee=etk0-G.p.res.etk,again=Commerce.boardAccept(G.p,L.id,b.id);
    const st=G.market.board;for(let i=0;i<60;i++)st.list.push({id:5000+i,by:3,side:'sell',r:'ene',v:5,mode:'once',price:null,born:G.day-100,until:G.day-1,st:'expired',rev:1,bids:[]});
    Commerce.boardTrim();const done=st.list.filter(x=>!Commerce.boardLive(x)).length;
    return {stale:stale.why||'',ctr:ctr.ok,wd:wd.ok,wSt:L.bids.find(x=>x.id===w.id).st,mid,rep:rep.ok,repWhy:rep.why||'',acc:acc.ok,accWhy:acc.why||'',fee,again:again.ok,st:L.st,
      qKept:!!Commerce.boardGet(Q.id),qSt:Q.st,qForever:Commerce.boardForever(Q),done,hist:Commerce.boardCfg.history};})()`);
  console.log('L8 '+JSON.stringify(r));
  assert.match(r.stale,/stale/,'eski revizyon reddedilir');assert.equal(r.ctr,true,'karşı teklif');assert.equal(r.wd,true);assert.equal(r.wSt,'withdrawn','geri çekilen teklif');
  assert.equal(r.mid,'open','1.500 gün sonra hâlâ açık');assert.equal(r.rep,true,r.repWhy);assert.equal(r.acc,true,r.accWhy);assert.equal(r.fee,8,'tek ücret');assert.equal(r.again,false);assert.equal(r.st,'matched');
  assert.equal(r.qKept,true,'boardTrim açık süresiz ilanı atmaz');assert.equal(r.qSt,'open');assert.equal(r.qForever,true);assert.equal(r.done,r.hist,'kapanmış geçmiş sınırda');});

end();
