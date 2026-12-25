'use strict';
/* P59-BORSA-İLAN.0 — anlık normal kaynak aktarımının kapanması (R1) ve Galaktik Borsa ilan defteri (R2 / R3).
   Fikstür: 96a cargoWorld (devlet 0 insan liman 0, AI 1 liman 3, AI 2 liman 2, AI 3 liman 1; 0-1-2-3 hattı, 120 nüfus kapasitesi).
   Galaktik Konsey borsaKur yasası fikstürde açıkça açılır (AI kararı değil). Genel ticaret anlaşması (pact) YOK: aylık ilan sözleşmesi
   borsa ticaret hakkıyla (borsa yasası yürürlükteyken) çalışır.
   A1  marketTrade borsa açıkken bile kaynak yaratmaz (tek kanonik kapı; eski anlık takas).
   A2  diplomatik anlık normal kaynak (res) ve ticari aylık ödeme (tribute) reddedilir; dünya değişmez.
   A3  siyasi istisna: savaş tazminatı (barış + res) ve Etki (◈) ödemesi geçer; Etki + fiziksel kargo karışığında mal konvoyla gider.
   A4  hediye tek yönlü fiziksel kargo: alıcıya yalnız varışta yazılır; ilişki kazancı varışta.
   A5  AI'nın ticari teklif terimleri (aiProposeTerms) normal kaynak istemez; siyasi barış tazminatı aynen.
   A6  masa: boş masada zorunlu kargo kalıcı kilit değil (MP SG/U'da bulunan kusur): siyasi madde eklenince anlık ödeme seçilebilir.
   B1  sabit fiyatlı aylık ilan (20 Enerji / 30 gün ⇄ 15 Mineral / 30 gün, 12 ay): teklif, son onay, iki yönlü borsa sözleşmesi, imzada
       stok değişmez, her sefer gerçek konvoyla; ikinci kabul / ikinci teklif reddi.
   B2  serbest fiyat ('?'): 60 Yiyecek satılık; üç AI kendi turunda farklı karşılık önerir; AI turu insanın ilanını KABUL ETMEZ;
       insan birini seçer, diğerleri deterministik kapanır; tek sözleşme, konvoyla teslim.
   B3  AI–AI karşı teklif: düşük teklif → ilan sahibi AI karşı teklif → teklif veren AI kabul → ilan sahibi AI son onay → teslim.
   B4  reddedilecek durumlar: borsa kurulmadan, kendi ilanına teklif, eski rev, yetkisiz iptal / geri çekme, savaş, ambargo, limansız,
       sabit fiyattan sapma, kota; son onayda stok yetmezse teklif geçersiz, ilan açık, hiçbir şey tüketilmez.
   B5  süre dolumu, borsanın kapanması ve ilan sahibinin ölümü ilanı ve açık teklifleri kapatır; yolda kaybolan konvoy mal yaratmaz.
   B6  Save8: defter kayıt → yükleme aynı; bozuk ilan / teklif temizlenir (yükleme reddedilmez); kullanılmayan defter kayda yazılmaz.
   B7  gizlilik: üçüncü taraf başkasının teklifini görmez; teklif anında ilan sahibinin stoğu gerekçeye sızmaz.
   B8  piyasaReg ilan ücretini 8 → 3 Etki düşürür (komisyon açık ve tek; P60: ilan anında değil eşleşmede alınır).
   STARS_ROOT=<p58 kökü> negatif kontrol: A1, A2, A4 ve B* FAIL beklenir (eski anlık yol vardı, ilan defteri yoktu). */
const assert=require('node:assert/strict'),path=require('node:path');
const {fresh}=require('./helpers/dispatch-fixture');
const {setup}=require('./helpers/96a-fixture');
const {harness}=require('./helpers/95e-fixture');
const {test,end}=harness();
const ROOT=process.env.STARS_ROOT?path.resolve(process.env.STARS_ROOT):path.resolve(__dirname,'..');
const J=(h,x)=>JSON.parse(h.run(`JSON.stringify(${x})`));
function world(open=true){
  const h=fresh(0,ROOT);h.run(setup);
  h.run(`G.p.pact[1]=G.emps[1].pact[0]=false;
    for(const e of G.emps){e.res.yiy=500;e.res.ene=500;e.res.min=500;e.res.ala=500;e.res.tuk=500;e.res.etk=400;e.inc={ene:20,min:20,ala:5,yiy:5,tuk:2};}
    port(G.emps[2],2);port(G.emps[3],1);for(const id of [0,1,2,3])G.sys[id].planets[0].col.pop=120;
    var COUNCIL={name:'Test Konseyi',founder:0,members:G.emps.map(e=>e.id),laws:{borsaKur:true},targeted:{},treasury:0,president:0,termStart:G.day,terms:{0:1},voteIn:12,vote:null,dead:false};
    ${open?'G.council=COUNCIL;':''}
    function sail(n){for(let i=0;i<n;i++)advanceCargo(1);}
    function snap(){return G.emps.slice(0,4).map(e=>['yiy','ene','min','etk','tuk','ala'].map(r=>Math.round((e.res[r]||0)*10)/10));}
    function goods(r){return G.emps.reduce((n,e)=>n+(e.res[r]||0),0)+Commerce.state().convoys.reduce((n,c)=>n+(c.r===r?c.amount:0),0);}`);
  return h;
}

test('A1 · borsa referans kuru salt okunur; kapalı borsa ve geçersiz aktör atomik reddedilir',()=>{
  const h=world();
  const r=J(h,`(()=>{marketInit();const s0=JSON.stringify([snap(),G.market]),quote=marketQuote('min','ene',300);
    const other=marketTrade({...G.p},'min','ene',300,quote.stamp);
    G.council.laws.borsaKur=false;const closed=marketTrade(G.p,'min','ene',300,quote.stamp);
    return {quote,other,closed,same:JSON.stringify([snap(),G.market])===s0};})()`);
  assert.equal(r.quote.ok,true);assert.equal(r.other.ok,false);assert.equal(r.closed.ok,false);assert.equal(r.same,true);
});

test('A2 · anlık normal kaynak takası ve ticari aylık ödeme reddedilir; dünya değişmez',()=>{
  const h=world();
  const r=J(h,`(()=>{const s0=snap(),c0=Commerce.state().contracts.length;
    const res={from:0,to:1,give:[{t:'res',r:'min',v:50}],want:[{t:'res',r:'ene',v:30}]},pact={from:1,to:2,give:[{t:'pact'}],want:[{t:'res',r:'min',v:50}]},
      trib={from:0,to:1,give:[{t:'tribute',r:'ene',v:5}],want:[{t:'res',r:'etk',v:20}]};
    const q=[res,pact,trib].map(n=>dealQuote(n));const x=[res,pact,trib].map(n=>executeDeal(n));
    return {ok:q.map(q=>q.ok),why:q.map(q=>q.reasons[0]||''),x,same:JSON.stringify(snap())===JSON.stringify(s0),pact:!!G.emps[1].pact[2],c:Commerce.state().contracts.length-c0};})()`);
  assert.deepEqual(r.ok,[false,false,false],JSON.stringify(r.why));assert.deepEqual(r.x,[false,false,false]);
  assert.match(r.why[0],/anlık aktarılamaz/);assert.match(r.why[1],/anlık aktarılamaz/);assert.match(r.why[2],/Aylık ödeme yalnız/);
  assert.equal(r.same,true,'stok aynı');assert.equal(r.pact,false,'karma teklifin siyasi maddesi de uygulanmaz');assert.equal(r.c,0);});

test('A3 · siyasi istisna (barış tazminatı) ve Etki ödemesi geçer; Etki + kargo karışığında mal yalnız konvoyla gider',()=>{
  const h=world();
  const r=J(h,`(()=>{G.p.war[1]=G.emps[1].war[0]=true;const peace={from:1,to:0,give:[{t:'peace'},{t:'res',r:'min',v:40}],want:[]};
    const qp=dealQuote(peace);
    G.p.war[1]=G.emps[1].war[0]=false;const mix={from:0,to:1,give:[{t:'res',r:'etk',v:30}],want:[{t:'cargo',r:'yiy',v:40}]};
    const s0=snap(),qm=dealQuote(mix),xm=executeDeal(mix),s1=snap();sail(40);const s2=snap();
    return {qp:qp.ok,why:qp.reasons,qm:qm.ok,xm,s0,s1,s2};})()`);
  assert.equal(r.qp,true,'barış tazminatı (siyasi yükümlülük) geçerli '+JSON.stringify(r.why));
  assert.equal(r.qm,true);assert.equal(r.xm,true);
  assert.equal(r.s0[0][3]-r.s1[0][3],30,'Etki anlık');assert.equal(r.s1[1][3]-r.s0[1][3],30);
  assert.equal(r.s0[1][0]-r.s1[1][0],40,'satıcının yiyeceği yüklemede düşer');assert.equal(r.s1[0][0],r.s0[0][0],'alıcıya imzada yazılmaz');
  assert.equal(r.s2[0][0]-r.s0[0][0],40,'varışta teslim');});

test('A4 · hediye (HEDİYE düğmesi) tek yönlü fiziksel kargo: alıcıya ve ilişkiye (eski hediye kuralı) yalnız varışta yazılır',()=>{
  const h=world();
  const r=J(h,`(()=>{G.emps[1].rel[0]=10;G.emps[1].res.yiy=30;const x=Commerce.sendGift(G.p,G.emps[1],'yiy',50).ok,c=Commerce.state().contracts.at(-1),a={rel:G.emps[1].rel[0],y1:G.emps[1].res.yiy,y0:G.p.res.yiy};
    sail(40);return {x,gift:!!c?.gift,a,b:{rel:G.emps[1].rel[0],y1:G.emps[1].res.yiy}};})()`);
  assert.equal(r.x,true);assert.equal(r.gift,true);assert.equal(r.a.y1,30,'imzada alıcıya yazılmaz');assert.equal(r.a.rel,10,'ilişki imzada artmaz');
  assert.equal(r.b.y1,80,'varışta teslim');assert.ok(r.b.rel>10,'ilişki varışta artar '+JSON.stringify(r));});

test('A5 · AI ticari teklif terimleri normal kaynak istemez; siyasi tazminat yolu korunur',()=>{
  const h=world();
  const r=J(h,`(()=>{const out=[];for(const b of [0,2,3]){const t=aiProposeTerms(G.emps[1],G.emps[b],'pact');out.push(t.give.concat(t.want).filter(i=>i.t==='res'||i.t==='tribute').map(i=>i.t+':'+i.r));}
    return {out,pol:typeof dealPolitical==='function'&&dealPolitical([{t:'peace'}])};})()`);
  assert.ok(r.out.flat().every(k=>k==='res:etk'),'yalnız Etki '+JSON.stringify(r.out));assert.equal(r.pol,true);});

test('A6 · masa: boş masada zorunlu kargo kalıcı kilit değildir — siyasi madde eklenince anlık ödeme seçilebilir, çıkarılınca yine kargo',()=>{
  const h=world();
  const r=J(h,`(()=>{const o=[];const t=()=>UI.deal.give.map(i=>i.t).join(','),off=()=>['modal','diploPane','dpBody'].some(id=>(document.getElementById(id)?.innerHTML||'').includes('data-a="dealCargoMode" data-x="off"'));UI.openDeal(1);UI.drawDeal();o.push(UI.dealCargoEff(UI.deal));
    UI.deal.give.push({t:'res',r:'min',v:50});UI.drawDeal();o.push(t());
    UI.deal.want.push({t:'peace'});UI.drawDeal();o.push(t(),off());
    UI.act('dealCargoMode','on');o.push(t());UI.act('dealCargoMode','off');o.push(t());
    UI.deal.want=[];UI.drawDeal();o.push(t(),off());return o;})()`);
  assert.deepEqual(r,[true,'cargo','res',true,'cargo','res','cargo',false],'etkin teslim yöntemi '+JSON.stringify(r));});

test('B1 · sabit fiyatlı aylık ilan: teklif, son onay, iki yönlü borsa sözleşmesi, imzada stok aynı, her sefer konvoyla',()=>{
  const h=world();
  const r=J(h,`(()=>{const p=Commerce.boardPost(G.emps[2],{side:'sell',r:'ene',v:20,mode:'monthly',every:30,months:12,price:{r:'min',v:15}});
    const b=Commerce.boardBid(G.p,p.id,null),again=Commerce.boardBid(G.p,p.id,null),s0=snap();
    const acc=Commerce.boardAccept(G.emps[2],p.id,b.id),twice=Commerce.boardAccept(G.emps[2],p.id,b.id),s1=snap(),c=Commerce.state().contracts.at(-1);
    sail(75);const s2=snap(),conv=Commerce.state().convoys.filter(v=>v.contract===c.id);
    return {p,b,again,acc,twice,same:JSON.stringify(s0.map(x=>x.slice(0,3)))===JSON.stringify(s1.map(x=>x.slice(0,3))),c:{borsa:c.borsa,once:!!c.once,legs:c.legs.map(l=>l.r+':'+l.v+':'+l.every+':'+l.months)},pact:!!G.p.pact[2],
      del:conv.filter(v=>v.status==='delivered').map(v=>v.r+':'+v.delivered),s0,s2,L:Commerce.boardGet(p.id).st};})()`);
  assert.equal(r.p.ok,true,JSON.stringify(r.p));assert.equal(r.b.ok,true,JSON.stringify(r.b));assert.match(r.again.why,/açık teklifin var/);
  assert.equal(r.acc.ok,true,JSON.stringify(r.acc));assert.equal(r.twice.ok,false,'ikinci kabul yok');assert.equal(r.same,true,'imzada mal aktarılmaz');
  assert.deepEqual(r.c,{borsa:r.p.id,once:false,legs:['ene:20:30:12','min:15:30:12']});assert.equal(r.pact,false,'genel ticaret anlaşması gerekmez / kurulmaz');
  assert.ok(r.del.filter(x=>x==='ene:20').length>=2&&r.del.filter(x=>x==='min:15').length>=2,'en az iki sefer iki yönde teslim '+JSON.stringify(r.del));
  assert.equal(r.L,'matched');});

test('B2 · serbest fiyat: üç AI farklı karşılık önerir; AI turu insan ilanını kabul etmez; insan seçer; tek sözleşme, konvoyla teslim',()=>{
  const h=world();
  const r=J(h,`(()=>{for(const i of [1,2,3]){G.emps[i].res.yiy=30;G.emps[i].inc.yiy=-6;}
    const p=Commerce.boardPost(G.p,{side:'sell',r:'yiy',v:60,mode:'once',price:null});
    for(const i of [1,2,3])Commerce.boardAiTick(G.emps[i],{routes:96});
    for(const i of [1,2,3])Commerce.boardAiTick(G.emps[i],{routes:96});   /* ikinci tur: AI insanın yerine imzalamaz */
    const L=Commerce.boardGet(p.id),bids=L.bids.map(B=>({id:B.id,by:B.by,r:B.r,v:B.v,st:B.st})),st0=L.st,s0=snap();
    const pick=bids[bids.length-1],acc=Commerce.boardAccept(G.p,p.id,pick.id),s1=snap();sail(40);const s2=snap();
    return {p,bids,st0,pick,acc,after:L.bids.map(B=>B.st),c:Commerce.state().contracts.filter(c=>c.borsa===p.id).length,s0,s1,s2};})()`);
  console.log('B2 '+JSON.stringify({bids:r.bids,after:r.after}));
  assert.equal(r.p.ok,true);assert.ok(r.bids.length>=2,'birden çok AI teklifi '+JSON.stringify(r.bids));
  assert.ok(new Set(r.bids.map(b=>b.by)).size===r.bids.length,'teklif başına bir AI');
  assert.equal(r.st0,'open','AI turu insan ilanını kapatmaz');assert.ok(r.bids.every(b=>b.st==='pending'),'insan onayı olmadan teklifler bekler');
  assert.equal(r.acc.ok,true,JSON.stringify(r.acc));assert.equal(r.c,1,'tek sözleşme');
  assert.deepEqual(r.after.filter(x=>x==='accepted').length,1);assert.ok(r.after.filter(x=>x!=='accepted').every(x=>x==='closed'),'diğerleri kapanır');
  const w=r.pick.by,pr=r.pick.r;const col={yiy:0,ene:1,min:2,etk:3,tuk:4,ala:5}[pr];
  assert.equal(r.s1[w][0],r.s0[w][0],'imzada yiyecek alıcıya yazılmaz');assert.equal(r.s2[w][0]-r.s0[w][0],60,'varışta 60 yiyecek');
  if(pr==='etk')assert.equal(r.s1[0][3]-r.s0[0][3],r.pick.v,'Etki anlık');else assert.equal(r.s2[0][col]-r.s0[0][col],r.pick.v,'karşılık konvoyla varışta');});

test('B3 · AI–AI karşı teklif: düşük teklif → karşı teklif → kabul → ilan sahibinin son onayı → teslim',()=>{
  const h=world();
  const r=J(h,`(()=>{G.emps[2].res.yiy=30;G.emps[2].inc.yiy=-6;const a=G.emps[1],b=G.emps[2];
    const p=Commerce.boardPost(a,{side:'sell',r:'yiy',v:60,mode:'once',price:null});
    const fair=Commerce.boardValue(a,Commerce.boardGet(p.id),2,{r:'ene',v:60});
    const lo=Math.max(1,Math.floor(60*fair.cost/fair.gain*.8));const bid=Commerce.boardBid(b,p.id,{r:'ene',v:lo});
    Commerce.boardAiTick(a,{routes:96});const s1=Commerce.boardGet(p.id).bids[0];const c1={st:s1.st,ctr:s1.ctr};
    Commerce.boardAiTick(b,{routes:96});const s2=Commerce.boardGet(p.id).bids[0].st;
    Commerce.boardAiTick(a,{routes:96});const L=Commerce.boardGet(p.id),e0=b.res.ene;sail(40);
    return {lo,bid,c1,s2,L:{st:L.st,terms:L.terms,bid:L.bids[0].st},paid:e0-b.res.ene,got:b.res.yiy};})()`);
  console.log('B3 '+JSON.stringify(r));
  assert.equal(r.bid.ok,true,JSON.stringify(r.bid));assert.equal(r.c1.st,'countered','ilan sahibi AI karşı teklif yapar');assert.ok(r.c1.ctr.v>r.lo);
  assert.equal(r.s2,'agreed','teklif veren AI kabul eder');assert.equal(r.L.st,'matched');assert.deepEqual(r.L.terms,r.c1.ctr,'karşı teklif şartları');
  assert.equal(r.L.bid,'accepted');assert.equal(r.got,90,'varışta 60 yiyecek');});

test('B9 · AI ilan ücretini yalnız uygulanabilir ilana öder: ortak yoksa ilan / ücret yok (30 gün bekler); varsa tek seferlik miktar hat hacmine iner',()=>{
  const h=world();
  const r=J(h,`(()=>{const a=G.emps[1];a.res.ene=3000;a.inc.ene=60;a.res.etk=400;
    const hubs=G.emps.filter(e=>e!==a).map(e=>[e,tradeHubs(e).map(id=>[id,G.sys[id].planets.find(p=>p.col&&p.owner===e.id&&p.col.b.liman)])]);
    for(const [e,list] of hubs)for(const [id,p] of list)if(p)p.col.b.liman=0;
    const e0=a.res.etk,n0=(G.market?.board?.list||[]).length;Commerce.boardAiTick(a,{routes:96});
    const none={posted:(G.market?.board?.list||[]).length-n0,etk:e0-a.res.etk,cool:a.aiTalk?.['borsa:ene']?.until-G.day};
    for(const [e,list] of hubs)for(const [id,p] of list)if(p)p.col.b.liman=1;
    delete a.aiTalk['borsa:ene'];const e1=a.res.etk;Commerce.boardAiTick(a,{routes:96});
    const L=(G.market?.board?.list||[]).find(L=>L.by===a.id&&L.r==='ene');
    const vol=L?Math.max(...tradeHubs(a).flatMap(s=>G.emps.filter(e=>e!==a&&tradeHubs(e).length).flatMap(e=>tradeHubs(e).map(t=>routeVolume(a,s,t))))):0;
    return {none,L:L&&{side:L.side,v:L.v,mode:L.mode,price:L.price},fee:e1-a.res.etk,vol};})()`);
  console.log('B9 '+JSON.stringify(r));
  assert.equal(r.none.posted,0,'ortak yokken ilan yok');assert.equal(r.none.etk,0,'ücret ödenmez');assert.equal(r.none.cool,30,'aynı mal 30 gün denenmez (SAVUNMA-BORSA-V1 kadansı; eskiden 90)');
  /* P60-BORSA-DOĞAL-KABUL.0 (bilinçli): ilan ücreti ilan anında değil eşleşmede (boardAccept) alınır → ilan açılırken Etki düşmez. */
  assert.ok(r.L,'ortak varken ilan açılır');assert.equal(r.L.side,'sell');assert.equal(r.fee,0,'ilan anında ücret yok (P60: eşleşmede)');
  if(r.L.mode==='once')assert.ok(r.L.v<=Math.floor(.9*r.vol),'tek seferlik miktar hat hacmine iner: '+r.L.v+' ≤ '+r.vol);});

test('B10 · gerçek açığı olan AI satılabilir malı olsa da önce alış ilanı açar (§6.1 devamlı ihtiyaç); açık yoksa fazlasını satar',()=>{
  const h=world();
  const r=J(h,`(()=>{const a=G.emps[1];a.res.ene=3000;a.inc.ene=60;a.res.etk=400;
    const A0=Commerce.aiBalance(a);const need0=Commerce.resources.filter(x=>A0[x].need>=1);
    a.res.ala=0;a.inc.ala=-8;const A=Commerce.aiBalance(a);const need=Commerce.resources.filter(x=>A[x].need>=1);
    Commerce.boardAiTick(a,{routes:96});const L=(G.market?.board?.list||[]).filter(L=>L.by===a.id).map(L=>({side:L.side,r:L.r,v:L.v,mode:L.mode}));
    return {need0,need,L};})()`);
  console.log('B10 '+JSON.stringify(r));
  assert.ok(r.need.length>0,'fikstür: açık var');assert.ok(r.L.length>=1,'ilan açıldı');
  assert.equal(r.L[0].side,'buy','önce açık için alış ilanı: '+JSON.stringify(r.L));assert.ok(r.need.includes(r.L[0].r),'ilan açık olan mal için');});

test('B4 · ret durumları ve onaysız teklifin hiçbir şey tüketmemesi',()=>{
  const h=world(false);
  const r=J(h,`(()=>{const out={};out.closed=Commerce.boardPost(G.p,{side:'sell',r:'yiy',v:40,mode:'once',price:null}).why;G.council=COUNCIL;
    const p=Commerce.boardPost(G.p,{side:'sell',r:'yiy',v:40,mode:'once',price:{r:'ene',v:30}});
    out.self=Commerce.boardBid(G.p,p.id,null).why;out.dev=Commerce.boardBid(G.emps[1],p.id,{r:'min',v:30}).ok;
    out.stale=Commerce.boardBid(G.emps[1],p.id,null,99).why;
    G.emps[1].war[0]=G.p.war[1]=true;out.war=Commerce.boardBid(G.emps[1],p.id,null).why;G.emps[1].war[0]=G.p.war[1]=false;
    G.emps[1].embargo={0:true};out.emb=Commerce.boardBid(G.emps[1],p.id,null).why;G.emps[1].embargo={};
    const port1=G.sys[3].planets[0].col.b.liman;G.sys[3].planets[0].col.b.liman=0;out.noport=Commerce.boardBid(G.emps[1],p.id,null).why;G.sys[3].planets[0].col.b.liman=port1;
    const b=Commerce.boardBid(G.emps[1],p.id,null);out.cancel=Commerce.boardCancel(G.emps[1],p.id).why;out.wd=Commerce.boardWithdraw(G.emps[2],p.id,b.id).why;
    G.p.res.yiy=10;const s0=snap();const acc=Commerce.boardAccept(G.p,p.id,b.id);out.acc=acc;out.after={L:Commerce.boardGet(p.id).st,B:Commerce.boardGet(p.id).bids[0].st};
    out.same=JSON.stringify(snap())===JSON.stringify(s0)&&Commerce.state().contracts.length===0;
    G.p.res.yiy=500;for(let i=0;i<3;i++)Commerce.boardPost(G.p,{side:'sell',r:['ene','min','ala'][i],v:20,mode:'once',price:null});
    out.quota=Commerce.boardPost(G.p,{side:'sell',r:'tuk',v:20,mode:'once',price:null}).why;
    return out;})()`);
  assert.match(r.closed,/Konsey henüz/);assert.match(r.self,/Kendi ilanına/);assert.equal(r.dev,false,'sabit fiyattan sapma reddi');
  assert.match(r.stale,/stale/);assert.match(r.war,/Savaş/);assert.match(r.emb,/Ambargo/);assert.match(r.noport,/Liman/i);
  assert.match(r.cancel,/İptal edilebilecek/);assert.match(r.wd,/Geri çekilebilecek/);
  assert.equal(r.acc.ok,false);assert.match(r.acc.why,/yeterli/i);assert.deepEqual(r.after,{L:'open',B:'pending'},'ilan açık kalır; teklif geçersiz sayılmaz (ilan sahibinin stoğu teklif verene sızmaz)');
  assert.equal(r.same,true,'onaysız / başarısız eşleşme hiçbir şey tüketmez');assert.match(r.quota,/sınırın dolu/);});

test('B5 · süre dolumu, borsanın kapanması, ölen ilan sahibi kapatır; kaybolan konvoy mal yaratmaz',()=>{
  const h=world();
  /* SAVUNMA-BORSA-V1: AI artık ayda üç kez bakıyor ve açık ilanı 31 günde eşleştirebiliyor; burada yalnız kapanış nedenleri sınanır. */
  const r=J(h,`(()=>{Commerce.boardAiSchedule=()=>{};const a=Commerce.boardPost(G.p,{side:'sell',r:'yiy',v:40,mode:'once',price:null,days:30});const ba=Commerce.boardBid(G.emps[1],a.id,{r:'ene',v:30});
    const b=Commerce.boardPost(G.emps[2],{side:'buy',r:'min',v:20,mode:'once',price:{r:'ene',v:20}});const c=Commerce.boardPost(G.emps[3],{side:'sell',r:'ala',v:20,mode:'once',price:null});
    sail(31);const exp=[Commerce.boardGet(a.id).st,Commerce.boardGet(a.id).bids[0].st];
    G.emps[3].dead=true;Commerce.boardTick();const dead=Commerce.boardGet(c.id).st;G.emps[3].dead=false;
    G.council.laws.borsaKur=false;Commerce.boardTick();const shut=Commerce.boardGet(b.id).st;G.council.laws.borsaKur=true;
    const d=Commerce.boardPost(G.emps[1],{side:'sell',r:'ene',v:30,mode:'once',price:{r:'min',v:30}});const bd=Commerce.boardBid(G.p,d.id,null);
    const t0=goods('ene')+goods('min');Commerce.boardAccept(G.emps[1],d.id,bd.id);sail(3);const v=Commerce.state().convoys.find(v=>v.r==='ene'&&v.contract===Commerce.boardGet(d.id).contract);
    Commerce.finish(v,'destroyed','test: yolda imha');sail(40);const t1=goods('ene')+goods('min');
    return {exp,dead,shut,lost:t0-t1,v:v.lost};})()`);
  assert.deepEqual(r.exp,['expired','closed']);assert.equal(r.dead,'invalid');assert.equal(r.shut,'cancelled');
  assert.equal(r.v,30);assert.equal(r.lost,30,'kaybolan yük toplamdan düşer, kimseye yazılmaz');});

test('B6 · Save8: defter kayıt → yükleme aynı; bozuk ilan / teklif temizlenir; kullanılmayan defter kayda yazılmaz',()=>{
  const h=world();
  const base=JSON.parse(h.run('serialize()'));
  assert.ok(!base.campaign?.market||base.campaign.market.board===undefined,'defter kullanılmadan yazılmaz');
  h.run(`const p=Commerce.boardPost(G.p,{side:'sell',r:'yiy',v:40,mode:'once',price:null});Commerce.boardBid(G.emps[1],p.id,{r:'ene',v:30});Commerce.boardBid(G.emps[2],p.id,{r:'min',v:25});
    Commerce.boardCounter(G.p,p.id,2,{r:'min',v:35});`);
  const s1=h.run('serialize()'),h2=world();h2.sb.S=s1;assert.equal(h2.run('deserialize(S)'),true);
  const s2=h2.run('serialize()'),h3=world();h3.sb.S=s2;assert.equal(h3.run('deserialize(S)'),true);assert.equal(h3.run('serialize()'),s2,'ikinci tur bayt eşit');
  assert.equal(JSON.stringify(JSON.parse(s1).campaign.market.board),JSON.stringify(JSON.parse(s2).campaign.market.board),'defter aynen');
  const bad=JSON.parse(s1),bd=bad.campaign.market.board;bd.list[0].bids.push({id:'x',by:0,r:'ene',v:5,born:1,st:'pending',rounds:0},{id:9,by:1,r:'yiy',v:5,born:1,st:'pending',rounds:0});
  bd.list.push({id:1,by:0,side:'sell',r:'yiy',v:5,mode:'once',price:null,born:1,until:2,st:'open',rev:1,bids:[]},{id:7,by:99,side:'x'});bd.next=1;
  const h4=world();h4.sb.S=JSON.stringify(bad);assert.equal(h4.run('deserialize(S)'),true,'bozuk defter yüklemeyi reddetmez');
  const b4=J(h4,'G.market.board');assert.equal(b4.list.length,1);assert.equal(b4.list[0].bids.length,2);assert.ok(b4.next>1&&b4.nextBid>2,'kimlik tekrar etmez');});

test('B7 · gizlilik: üçüncü taraf başkasının teklifini görmez; teklif gerekçesi ilan sahibinin stoğunu sızdırmaz',()=>{
  const h=world();
  const r=J(h,`(()=>{const p=Commerce.boardPost(G.emps[1],{side:'sell',r:'yiy',v:40,mode:'once',price:null});G.emps[1].res.yiy=0;
    const b=Commerce.boardBid(G.p,p.id,{r:'ene',v:30});Commerce.boardBid(G.emps[2],p.id,{r:'min',v:20});
    return {b,mine:Commerce.boardView(G.p).find(L=>L.id===p.id).bids.map(B=>B.by),third:Commerce.boardView(G.emps[3]).find(L=>L.id===p.id).bids.length,owner:Commerce.boardView(G.emps[1]).find(L=>L.id===p.id).bids.length};})()`);
  assert.equal(r.b.ok,true,'ilan sahibinin stoğu teklif anında denetlenmez / sızmaz');assert.deepEqual(r.mine,[0]);assert.equal(r.third,0);assert.equal(r.owner,2);});

test('B8 · piyasaReg ilan ücretini 8 → 3 Etki düşürür (P60: ücret eşleşmede, bir kez)',()=>{
  const h=world();
  /* P60-BORSA-DOĞAL-KABUL.0 (bilinçli): ilan anında Etki düşmez; ücret son onayda (eşleşme) o anki tarifeyle bir kez alınır. */
  const r=J(h,`(()=>{const e0=G.p.res.etk;const a=Commerce.boardPost(G.p,{side:'sell',r:'yiy',v:40,mode:'once',price:{r:'etk',v:20}});const e1=G.p.res.etk;
    const ba=Commerce.boardBid(G.emps[1],a.id,null);const x0=G.p.res.etk;const ka=Commerce.boardAccept(G.p,a.id,ba.id);const fa=x0+20-G.p.res.etk;
    G.council.laws.piyasaReg=true;const e2a=G.p.res.etk;const b=Commerce.boardPost(G.p,{side:'sell',r:'ene',v:40,mode:'once',price:{r:'etk',v:20}});const e2=G.p.res.etk;
    const bb=Commerce.boardBid(G.emps[2],b.id,null);const x1=G.p.res.etk;const kb=Commerce.boardAccept(G.p,b.id,bb.id);const fb=x1+20-G.p.res.etk;
    return {post:[e0-e1,e2a-e2],fee:[a.fee,b.fee],acc:[ka.fee,kb.fee],paid:[fa,fb]};})()`);
  assert.deepEqual(r,{post:[0,0],fee:[8,3],acc:[8,3],paid:[8,3]},JSON.stringify(r));});

end();
