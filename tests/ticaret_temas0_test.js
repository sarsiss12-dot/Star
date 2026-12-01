'use strict';

const assert=require('node:assert/strict');
const {sensorWorld}=require('./helpers/95e3-fixture');
const {world,cmd,J}=require('./helpers/beta-fed-found0-mp-world.cjs');
const {harness}=require('./helpers/95e-fixture');
const {test,end}=harness();
const {sharedTradeWorld,sharedTradeMonth}=require('./helpers/ticaret-temas0-trade-fixture.cjs');

test('Tek yönlü ve karşılıklı sensör kayıtları canlı ve kalıcı bilgiyi zincirlemez',()=>{
  const h=sensorWorld();
  h.run(`G.sys[10].owner=2;G.sys[11].seen=[2];rememberNativeChart(G.sys[11],2);
    G.emps[1].visionFrom[2]=true;
    G.p.visionFrom[1]=true;
    for(let i=0;i<2;i++)visionTick();`);
  assert(h.run('G.sys[10].seen.includes(1)&&G.sys[11].seen.includes(1)'));
  assert.equal(h.run('pVis(G.sys[10])||pSeen(G.sys[10])||pSeen(G.sys[11])'),false);
  h.run('G.p.visionFrom={};G.p.shareVis[1]=G.emps[1].shareVis[0]=true;visionTick();');
  assert.equal(h.run('pSeen(G.sys[10])||pSeen(G.sys[11])'),false);
  assert(h.run('pSeen(G.sys[8])&&pVis(G.sys[6])'));
  h.run(`var saved=serialize(),rng=RND_STATE;deserialize(saved);visionTick();`);
  assert.equal(h.run('pSeen(G.sys[11])'),false);
  assert(h.run('pSeen(G.sys[8])&&RND_STATE===rng'));
  h.run('endShareVision(G.p,G.emps[1]);');
  assert(h.run('pSeen(G.sys[8])&&!pVis(G.sys[6])'));
});

test('Eski kaydın kaynağı belirsiz haritası sahibinde kalır, sonraki alıcıya geçmez',()=>{
  const h=sensorWorld();
  h.run(`G.sys[16].seen=[1];G.p.visionFrom[1]=true;
   var raw=JSON.parse(serialize());
   for(const s of raw.sys)delete s.nc;
   deserialize(JSON.stringify(raw));visionTick();`);
  assert(h.run('G.sys[16].seen.includes(1)'));
  assert.equal(h.run('pSeen(G.sys[16])'),false);
  h.run('rememberNativeChart(G.sys[16],1);visionTick();');
  assert(h.run('pSeen(G.sys[16])'));
});

test('Paylaşılan harita tek başına limanı açmaz; meşru istihbarat kapısı çalışır',()=>{
  const h=sensorWorld();
  h.run(`var a=G.emps[1],b=G.emps[2],c=G.emps[3],port=G.sys[10];
    port.owner=c.id;port.planets[0].owner=c.id;
    port.planets[0].col=JSON.parse(JSON.stringify(template));port.planets[0].col.b.liman=1;
    hidden.sys=port.id;a.visionFrom[b.id]=true;
    a.contact[c.id]=c.contact[a.id]=false;
    visionTick();`);
  assert(h.run('port.seen.includes(a.id)'));
  assert.equal(h.run('Commerce.identifiedPort(a,port,c)'),false);
  h.run('a.contact[c.id]=c.contact[a.id]=true;');
  assert.equal(h.run('Commerce.identifiedPort(a,port,c)'),false);
  h.run('a.intel[c.id]=2;');
  assert(h.run('Commerce.identifiedPort(a,port,c)'));
  h.run('delete a.visionFrom[b.id];a.intel[c.id]=0;');
  assert(h.run('port.seen.includes(a.id)'));
  assert.equal(h.run('Commerce.identifiedPort(a,port,c)'),false);
});

test('AI uzak insanın sensörünü imzadan önce kullanamaz ve masraf doğmaz',()=>{
  const h=world();
  h.run(`for(const e of G.emps){e.contact={};e.ally={};e.visionFrom={};e.shareVis={};e.spynet={};e._pactCd=0;}
    var from=G.emps.find(e=>e.ai&&!e.dead&&!e.wild&&!e.crisisSide), to=G.emps[1];
    from.contact[to.id]=to.contact[from.id]=true;
    from.rel[to.id]=to.rel[from.id]=65;
    from.res.etk=1000;to.res.etk=1000;
    var before=RND_STATE;aiIntelPactTick();`);
  assert.equal(h.run('!!from.visionFrom[to.id]||!!to.visionFrom[from.id]'),false);
  assert(h.run('from.res.etk===1000&&to.res.etk===1000&&RND_STATE===before'));
  const pending=J(h,'MP.dip.offers.find(o=>o.from===from.id&&o.to===1&&o.status==="pending")');
  assert(pending);
  assert.deepEqual(pending.give,[{t:'intel'}]);
  assert.deepEqual(pending.want,[{t:'intel'}]);
  assert.equal(cmd(h,'B',{kind:'respond',offer:pending.id,action:'accept'}).status,'ok');
  assert(h.run('from.visionFrom[to.id]&&to.visionFrom[from.id]'));
  assert(h.run('from.res.etk===955&&to.res.etk===1000'));
  assert.notEqual(cmd(h,'B',{kind:'respond',offer:pending.id,action:'accept'}).status,'ok');
  assert(h.run('from.res.etk===955&&RND_STATE===before'));
});
test('Fiziksel temastan sonra AI uzak insana pakt ve kargo teklif eder',()=>{
  const h=world();
  h.sb.people={a:h.run('G.emps.find(e=>e.ai&&!e.wild&&!e.crisisSide&&!isPurifier(e)).id'),b:1,c:3};
  const {a,c}=h.sb.people;
  const state=J(h,'('+sharedTradeWorld.toString()+')(people)');
  assert.equal(state.before,'Diplomatik temas kapalı');
  assert.equal(state.planned,state.target,JSON.stringify(state));
  assert(state.contact,JSON.stringify(state));
  const orders=()=>J(h,`MP.dip.offers.filter(o=>o.status==='pending'&&o.from===${a}&&o.to===${c})`);
  const month=day=>h.run('('+sharedTradeMonth.toString()+')({a:people.a,day:'+day+'})');
  month(120);
  const pact=orders().find(o=>o.give.some(i=>i.t==='pact'));
  assert(pact,'Gerçek ticaret kararı misafire pakt açar');
  assert.equal(h.run('!!G.emps[people.a].pact?.[people.c]'),false);
  assert.equal(cmd(h,'C',{kind:'respond',offer:pact.id,action:'accept'}).status,'ok');
  h.run('AIDiagnostics.enabled=true;AIDiagnostics.reset()');
  month(330);
  const freight=orders().find(o=>o.give.some(i=>i.t==='freight'));
  assert(freight,'Gerçek ticaret kararı misafire yük açar: '+h.run('JSON.stringify(AIDiagnostics.report())'));
  const before=()=>J(h,'[G.emps[people.a].res.ene,G.emps[people.c].res.min]');
  const stock=before();
  assert.equal(h.run('Commerce.state().contracts.length'),0);
  assert.notEqual(cmd(h,'B',{kind:'respond',offer:freight.id,action:'accept'}).status,'ok');
  assert.equal(cmd(h,'C',{kind:'respond',offer:freight.id,action:'accept'}).status,'ok');
  assert.deepEqual(before(),stock);
  assert.notEqual(cmd(h,'C',{kind:'respond',offer:freight.id,action:'accept'}).status,'ok');
  h.run('for(let i=0;i<53;i++){G.day+=.5;Commerce.tick(.5);}');
  assert.equal(h.run('Commerce.state().contracts.length'),1);
  const deliveries=J(h,"Commerce.state().convoys.map(v=>[v.status,v.receipt,v.delivered])");
  assert.equal(deliveries.length,2);
  assert(deliveries.every(([status,id,amount])=>status==='delivered'&&id>0&&amount>0));
  assert.equal(new Set(deliveries.map(row=>row[1])).size,2);
});

end();
