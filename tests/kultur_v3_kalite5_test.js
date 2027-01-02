'use strict';
const path=require('node:path');
const {assert,J,suite,runtime}=require('./helpers/kultur-v3-fixture');
const {banka}=require('./helpers/kultur-v3-kalite5-fixture');
const S=suite();

S.test('B1 · ET3 tamamlanmadan banka yok; mevcut inşaat, tek tesis, ayrı sermaye, açık ve tanınan dizin',()=>{
 const h=banka(false);
 const r=J(h,`(()=>{
  const s=G.sys[0],no=structPlacementIssue(E,s,BANK_KEY);adoptBank(E,'ET2');const pending=structPlacementIssue(E,s,BANK_KEY);
  const before=[E.res.min,E.res.ala],b=bankaIns(),cost=[before[0]-E.res.min,before[1]-E.res.ala];
  const x=E.res.min;docs();use(E,'banka_kasa',1,'min',40);
  const known=GalacticBank.directory(A).length;C.contact[0]=false;const hidden=GalacticBank.directory(C).length;
  const closed=(s.owner=C.id,GalacticBank.directory(A).length);
  return {no,pending,cost,known,hidden,closed,n:x-E.res.min,b:b.cash.min,receipt:b.log.length};
 })()`);
 assert.match(r.no,/Ticaret Tahkimi/);assert.match(r.pending,/Ticaret Tahkimi/);
 assert.ok(r.cost.every(n=>n>0));assert.deepEqual([r.known,r.hidden,r.closed,r.n,r.b,r.receipt],[1,0,0,160,160,2]);
 return r;
});

S.test('B2 · imzadan sonra rezerv, yüklemeden önce alacak yok, gerçek varış, aynı mal erken ödeme ve kapanış',()=>{
 const h=banka();
 const r=J(h,`(()=>{
  const a=A.res.min;const w=iste();imza(w);const l=loan(),reserve=[bankState(E).cash.min,l.status,A.res.min-a,l.initial??0];
  freight(1);const v=cargo(l),onRoad=[!!v,v.loaded,A.res.min-a,l.initial??0];travel();
  const active=[l.status,A.res.min-a,l.p,l.due-l.start,l.start>l.delivered];
  use(A,'banka_ode',0,l.id,l.rev,5);const held=[l.p,A.res.min-a];travel();
  const part=[l.p,bankState(E).cash.min,l.flows.pay.received];
  use(A,'banka_ode',0,l.id,l.rev,15);travel();
  return {reserve,onRoad,active,held,part,end:[l.status,bankState(E).cash.min,A.res.min-a,l.paidPrincipal],issue:cultureEnvelopeIssue(JSON.parse(serialize()))};
 })()`);
 assert.deepEqual(r.reserve,[180,'reserve',0,0]);assert.deepEqual(r.onRoad,[true,20,0,0]);
 assert.deepEqual(r.active,['active',20,20,180,true]);assert.deepEqual(r.held,[20,15]);
 assert.deepEqual(r.part,[15,185,5]);assert.deepEqual(r.end,['paid',200,0,20]);assert.equal(r.issue,null);
 return r;
});

S.test('B3 · farklı malda sabit kur, vade uzatımı rızası, basit faiz ve erken indirim',()=>{
 const h=banka();
 const r=J(h,`(()=>{
  let w=iste(20,'ene');imza(w);travel();const l=loan(),nominal=l.initial;
  use(A,'banka_duzenle',0,0,l.id,l.rev,3,0);
  w=cultureOps(A,'banka_duzenle').at(-1);use(E,'yanit',A.id,w.u,1);
  G.day=l.start+90;const half=GalacticBank.due(l),revised=l.due-l.start;
  use(E,'banka_af',l.id,l.rev,8);const down=GalacticBank.due(l);
  G.day=l.due+30;const late=GalacticBank.due(l);G.day+=360;const later=GalacticBank.due(l);
  return {nominal,half,down,revised,late,later,war:E.war[1]||false};
 })()`);
 assert.equal(r.nominal,28);assert.equal(r.revised,270);assert.equal(r.half.total,29);assert.equal(r.down.total,21);
 assert.deepEqual(r.later,r.late);assert.equal(r.war,false);return r;
});

S.test('B4 · bir hazine iki imzayı taşımaz; ret, bayat revizyon ve iptal ikinci kredi yaratmaz',()=>{
 const h=banka();
 const r=J(h,`(()=>{
  use(E,'banka_kasa',1,'min',170);
  const a=iste(20),c=iste(20,'min',6,'min',E,C,5);
  use(A,'revize',a.u,0,0,0,'min',19,'min',10,6,3);
  const stale=same(()=>cultureCommand(E,'yanit',[A.id,a.u,1,0]));
  imza(a);const second=cultureCommand(E,'yanit',[C.id,c.u,1,0]);
  use(E,'banka_yuk_iptal',0,1,0);
  const again=same(()=>cultureCommand(E,'banka_yuk_iptal',[0,1,0]));
  return {stale,second:second.note??second.why,again,bank:bankState(E).cash.min,loans:bankState(E).loans.map(l=>l.status)};
 })()`);
 assert.match(r.stale,/değişti/);assert.match(r.second,/bütçe/);assert.match(r.again,/bulunamadı/);
 assert.equal(r.bank,30);assert.deepEqual(r.loans,['cancelled']);
});

S.test('B5 · kısmi fiziksel teslim harcanamaz, yeniden imza gerçek miktarla borç açar; yoldaki ödeme affedilemez',()=>{
 const h=banka();
 const r=J(h,`(()=>{
  const x=A.res.min,w=iste();imza(w);freight(1);const l=loan(),v=cargo(l);v.amount=12;v.lost=8;v.plundered=8;travel();
  const partial=[l.status,l.held,A.res.min-x,l.p??0];
  const f=()=>{use(A,'banka_duzenle',0,0,l.id,l.rev,l.held,1);return cultureOps(A,'banka_duzenle').at(-1);};
  const q=f();use(E,'yanit',A.id,q.u,1);const activated=[l.status,l.held,A.res.min-x,l.p];
  use(A,'banka_ode',0,l.id,l.rev,5);const af=same(()=>cultureCommand(E,'banka_af',[l.id,l.rev,1]));
  freight(1);const p=cargo(l);Commerce.finish(p,'destroyed','Test: gerçek kargo kaybı');const lost=[l.p,l.flows.pay.lost,l.flows.pay.received];
  return {partial,activated,lost,af};
 })()`);
 assert.deepEqual(r.partial,['partial',12,0,0]);assert.deepEqual(r.activated,['active',0,12,12]);
 assert.deepEqual(r.lost,[12,5,0]);assert.match(r.af,/yolda/);return r;
});

S.test('B6 · Save8 rezerv ve yolda çift makbuz üretmez; bozuk muhasebe ve eski okuyucu reddeder',()=>{
 const h=banka();
 h.run('const raw=iste();imza(raw);resave();freight(1);resave();');
 const before=h.run('serialize()');
 const after=J(h,`(()=>{travel();return [loan().p,loan().receipts.length,A.res.min];})()`);
 h.sb.before=before;h.run('resave(before)');
 assert.deepEqual(J(h,`(()=>{travel();return [loan().p,loan().receipts.length,A.res.min];})()`),after);
 const bad=JSON.parse(before);bad.commerce.convoys.find(v=>v.kredi).kredi[2]++;
 h.sb.bad=JSON.stringify(bad);assert.equal(h.run('deserialize(bad)'),false);
 if(process.env.STARS_CONTROL_ROOT){const old=runtime({root:path.resolve(process.env.STARS_CONTROL_ROOT)});
  old.sb.newSave=before;assert.equal(old.run('deserialize(newSave)'),false);}
 return after;
});

S.test('B7 · tesis kapalıyken eski kredi gerçek geri ödeme alır; kapalı kültürde emir yok',()=>{
 const r=J(banka(),`(()=>{
  imza(iste());travel();const l=loan();use(E,'banka_acik',0);delete G.sys[0].built[BANK_KEY];
  use(A,'banka_ode',0,l.id,l.rev,20);travel();const paid=l.status;
  G.cfg.culture=false;return {paid,msg:cultureCommand(E,'banka_kasa',[1,'min',1]).why};
 })()`);
 assert.equal(r.paid,'paid');assert.match(r.msg,/kapalı/);
});

S.test('B8 · 2A yazma kapsamı: iki banka imzası yalnız taraflara yazar, RNG ve üçüncü taraf aynı',()=>{
 const r=J(banka(),`(()=>{
  let w=iste(),rng=RND_STATE;
  const project=()=>JSON.stringify([G.emps.filter(e=>e!==E&&e!==A),G.sys,G.fleets,G.commerce,G.construction]);
  const check1=project();imza(w);const signed=check1===project()&&rng===RND_STATE;
  travel();const l=loan();use(A,'banka_duzenle',0,0,1,0,3,0);w=cultureOps(A,'banka_duzenle').at(-1);
  const check2=project();rng=RND_STATE;use(E,'yanit',A.id,w.u,1);
  return {signed,revised:check2===project()&&rng===RND_STATE,rev:l.rev};
 })()`);
 assert.deepEqual(r,{signed:true,revised:true,rev:1});
});
S.test('B9 · kısmi teslimde gerçek geri konvoy, bekleyen teklif kaydı ve özel materyal kapısı',()=>{
 const h=banka();
 const r=J(h,`(()=>{
  const w=iste();resave();imza(cultureOps(A,'banka_kredi').at(-1));freight(1);
  const l=loan(),v=cargo(l);v.amount=12;v.lost=v.plundered=8;travel();
  const a=A.res.min;use(A,'banka_iade',0,1,0);freight(1);const returning=l.status;travel();
  const x=cultureCommand(E,'banka_kasa',[0,'qcr',1]);
  return {returning,final:l.status,cash:bankState(E).cash.min,borrower:A.res.min-a,off:x.ok,env:cultureEnvelopeIssue(JSON.parse(serialize()))};
 })()`);
 assert.deepEqual(r,{returning:'returning',final:'returned',cash:192,borrower:0,off:false,env:null});
});
S.test('B10 · AI banka ve borçlu aynı kapıyı kullanır; küçük karşı teklif, ödeme ve yetersiz stok',()=>{
 const h=banka();
 const r=J(h,`(()=>{
  use(E,'banka_kasa',1,'min',173);E.ai=true;G.p=C;iste();freight(11);
  const counter=cultureOps(E,'banka_kredi').at(-1),first=[counter?.direction,counter?.n,cultureOps(A,'banka_kredi').length];
  E.ai=false;G.p=E;A.res.min=0;A.res.ene=200;A.rel[0]=70;A.ai=true;
  if(counter){use(E,'geri_cek',counter.u);}
  use(E,'banka_kredi',A.id,1,'min',10,'ene',10,3,3);
  freight(12);const l=loan();if(!l)return {first,error:'teklif kabul edilmedi'};
  travel(l);A.res.ene=0;G.day=l.due;freight(1);const empty=[l.status,!!l.job];
  A.res.ene=200;freight(11);travel(l);
  return {first,empty,final:l.status,paid:l.flows.pay.received};
 })()`);
 assert.deepEqual(r.first,[1,15,0]);assert.deepEqual(r.empty,['active',false]);assert.equal(r.final,'paid');assert.equal(r.paid,16);
});
S.test('B11 · misafir ayna: banka sahibi, borçlu ve üçüncü oyuncu; konvoy referansı ve kayıt açılır',()=>{
 const fs=require('node:fs'),h=banka();
 h.run(fs.readFileSync(path.resolve(__dirname,'../research/mp6/mirror.js'),'utf8'));
 h.run('imza(iste());freight(1)');
 const r=J(h,`(()=>{
  const m=i=>StarsMirror.build(i,{cosmeticSeed:1,log:[],news:[]});
  const a=m(0),b=m(1),c=m(2);
  return {a:a.emps[0].mpBank.cash.min,b:b.emps[0].mpBankDebts[0].loan.job.n,
   c:[!!c.emps[0].mpBank,!!c.emps[0].mpBankDebts,c.commerce.convoys.some(v=>v.kredi),c.emps[0].mpBanks[0].products.min.length],
   mirrors:[a,b,c]};
 })()`);
 assert.deepEqual([r.a,r.b,r.c],[180,20,[false,false,false,4]]);
 for(const m of r.mirrors){const v=runtime();v.sb.M=JSON.stringify(m);v.run('var MP6Stars={S:{on:true,building:true}}');assert.equal(v.run('deserialize(M)'),true,JSON.stringify(v.run('saveLoadReject()')));}
});

S.test('B12 · açık özel materyal ve tam birim: gerçek stratejik anapara ve geri ödeme',()=>{
 const h=banka();
 const r=J(h,`(()=>{
  G.cfg.strategic=true;E.res.qcr=30;A.res.qcr=0;
  docs(E,'qcr',12,20);
  const a=cultureCommand(A,'banka_kredi',[0,0,'qcr',13,'qcr',10,6,3]);
  imza(iste(4,'qcr',6,'qcr'));travel();const l=loan();
  const delivery=[A.res.qcr,l.p,bankState(E).cash.qcr];
  use(A,'banka_ode',0,1,l.rev,4);travel();
  return {tooBig:a.ok,delivery,end:[l.status,A.res.qcr,bankState(E).cash.qcr]};
 })()`);
 assert.deepEqual(r,{tooBig:false,delivery:[4,4,16],end:['paid',0,20]});
 return r;
});
S.test('B13 · gerçek #154 4B sevkiyatlı kayıt aynı ayna ve RNG ile ilerler',()=>{
 if(!process.env.STARS_CONTROL_ROOT)return;
 const root=path.resolve(process.env.STARS_CONTROL_ROOT);
 const {sevk}=require(path.join(root,'tests/helpers/kultur-v3-kalite4b-fixture'));
 const prior=sevk();
 prior.run("yuk();el();must('sirket_gonder',U);gec(1)");
 assert.ok(prior.run('yol().length>0'));
 const save=prior.run('serialize()');
 const pair=[runtime({root}),runtime()];
 for(const h of pair){h.sb.M=save;assert.equal(h.run('deserialize(M)'),true,JSON.stringify(h.run('saveLoadReject()')));}
 for(let i=0;i<12;i++){
  for(const h of pair)h.run('G.day++;Commerce.tick(1);cultureTick(1)');
  const [a,b]=pair.map(h=>h.run('serialize()'));
  if(a!==b)assert.equal(require('node:crypto').createHash('sha256').update(b).digest('hex'),require('node:crypto').createHash('sha256').update(a).digest('hex'));
  assert.equal(pair[0].run('RND_STATE'),pair[1].run('RND_STATE'));
 }
 return {days:12};
});
S.test('B14 · ortak aktif konvoy sınırı, bekleme ve yüklemeden önce güvenli iade',()=>{
 const r=J(banka(),`(()=>{
  imza(iste());const b=bankState(E),l=loan();
  const probe=Commerce.liveCount;Commerce.liveCount=()=>Commerce.maxConvoys;
  freight(1);const waiting=[l.job.why,l.status,b.cash.min,!!l.job.ship];
  Commerce.liveCount=probe;E.war[A.id]=true;A.war[E.id]=true;
  freight(35);const end=[l.status,b.cash.min,l.flows.principal.back,l.p??0];
  return {waiting,end};
 })()`);
 assert.match(r.waiting[0],/256/);assert.deepEqual(r.waiting.slice(1),['reserve',180,false]);
 assert.deepEqual(r.end,['cancelled',200,20,0]);
});
S.end();
