'use strict';

const assert=require('node:assert/strict');
const {fresh}=require('../../tests/helpers/dispatch-fixture');
const {setup}=require('../../tests/helpers/96a-fixture');
const {harness}=require('../../tests/helpers/95e-fixture');
const {test,end}=harness();
const J=(h,s)=>JSON.parse(h.run('JSON.stringify('+s+')'));

function world(){
  const h=fresh(0,process.env.STARS_ROOT||undefined);
  h.run(setup);
  h.run(`
    var buyer=G.emps[1], seller=G.emps[2];
    G.p.colonies=[];port(G.p,8);port(seller,0);
    for(const o of G.emps.slice(3))o.dead=true;
    for(const e of [buyer,seller]){
      e.race='insan';e.aiTalk={};e.visionFrom={};e.shareVis={};
      for(const r of Commerce.resources)e.res[r]=0;
    }
    buyer.res.yiy=18;buyer.res.etk=550;
    seller.res.yiy=600;seller.res.etk=40;
    var pact={from:buyer.id,to:seller.id,give:[{t:'pact'}],want:[]};
    if(!executeDeal(pact))throw Error(dealQuote(pact).reasons.join(', '));
    function restoreMarket(saved){
      if(!deserialize(saved))throw Error('Fikstür kaydı açılamadı');
      buyer=G.emps[1];seller=G.emps[2];
      // Same controlled income forecast after loading each copy of the market.
      buyer.inc={yiy:-18,etk:20};seller.inc={yiy:24,etk:1};
    }
    restoreMarket(serialize());
    function stock(){return [buyer.res.yiy,seller.res.yiy,buyer.res.etk,seller.res.etk];}
    function monthly(){G.commerce.aiAt={};Commerce.aiTick();}
    function offer(){return Commerce.aiUrgentCargo(buyer,seller,Commerce.aiBalance(buyer),Commerce.aiBalance(seller),{routes:96});}
    function step(days){for(let i=0;i<days*2;i++)advanceCargo(.5);}
  `);
  return h;
}

test('Ticaret paktı tek başına haritayı açmaz, mevcut iki sensör maddesi kendi görüşleriyle koridoru açar',()=>{
  const h=world();
  h.run(`
    buyer.intel[2]=seller.intel[1]=0;
    seller.res.etk=100;
    const states=[[2],[2],[1],[1]];
    for(let i=0;i<4;i++){G.sys[i].seen=states[i].slice();G.sys[i].surv=[];delete G.sys[i].nativeChart;}
    G.sys[15].seen=[2];G.sys[15].surv=[];delete G.sys[15].nativeChart;
    var view=()=>Commerce.route(seller,buyer,0,3);
    var without=view();
    var one=executeDeal({from:1,to:2,give:[{t:'intel'}],want:[]});
    var afterOne=view();
    var two=executeDeal({from:2,to:1,give:[{t:'intel'}],want:[]});
  `);
  assert(h.run('buyer.pact[2]&&seller.pact[1]&&one&&two'));
  assert.equal(h.run('without||afterOne'),null);
  assert.deepEqual(J(h,'view()'),[0,1,2,3]);
  assert(!h.run('G.sys[15].seen.includes(1)'),'Kaynağı belirsiz üçüncü harita paylaşılmaz');
});

test('Takas yokken AI gerçek Etkiyle zamanında gelen gıda alır, ödeme ve makbuz tektir',()=>{
  const h=world();
  assert.equal(h.run('!!Commerce.aiTerms(buyer,seller,Commerce.aiBalance(buyer),Commerce.aiBalance(seller),{source:3,target:0})'),false);
  const values=J(h,`(()=>{const pick=offer(),o=pick.offer;
    return {days:pick.days,deadline:pick.deadline,seller:Commerce.aiValue(seller,o),
      buyer:Commerce.aiValue(buyer,{from:seller.id,to:buyer.id,give:o.want,want:o.give})};})()`);
  for(const side of [values.buyer,values.seller])assert(side.net>0&&side.rawGain>side.rawCost);
  const old=J(h,'stock()'),rng=h.run('RND_STATE');
  h.run('monthly()');
  const contract=J(h,'Commerce.state().contracts[0]??null');
  assert(contract?.once,'Gerçek aylık AI döngüsü tek seferlik yük imzalar');
  const loaded=J(h,'stock()'),v=contract.legs[0];
  const paid=old[2]-loaded[2];
  assert(paid>0&&loaded[2]>=80);
  assert.deepEqual(loaded,[old[0],old[1]-v.v,old[2]-paid,old[3]+paid]);
  assert(h.run('G.commerce.convoys[0].status==="preparing"'));
  h.run('var afterLoad=serialize();step(25);var delivered=serialize();');
  const after=J(h,'stock()');
  assert.deepEqual(after,[old[0]+v.v,old[1]-v.v,old[2]-paid,old[3]+paid]);
  assert.equal(h.run('G.commerce.convoys[0].receipt'),1);
  assert(h.run('G.commerce.convoys[0].finished<150'));
  h.run('restoreMarket(afterLoad);step(25);var replay=serialize()');
  assert.deepEqual(J(h,'stock()'),after);
  assert.deepEqual(J(h,'G.commerce'),J(h,'JSON.parse(delivered).commerce'));
  h.run('restoreMarket(afterLoad);step(25)');
  assert(h.run('serialize()===replay'));
  assert.equal(h.run('RND_STATE'),rng);
  h.run('monthly();step(5);Commerce.finish(G.commerce.convoys[0],"delivered","tekrar")');
  assert.deepEqual(J(h,'stock()'),after);
  console.log('KANIT '+JSON.stringify({paid,quantity:v.v,before:old,loaded,after,eta:values.days,
    deadline:values.deadline,buyerValue:values.buyer.rawGain-values.buyer.rawCost,
    sellerValue:values.seller.rawGain-values.seller.rawCost,receipt:J(h,'G.commerce.convoys[0].receipt')}));
});

for(const [label,mutation] of [
  ['geç teslim', 'buyer.res.yiy=4'],
  ['Etki rezervi', 'buyer.res.etk=80'],
  ['güvensiz güzergâh', 'G.sys[1].cr=1'],
  ['yolda ithalat', 'G.commerce.convoys=[{to:buyer.id,r:"yiy",status:"moving"}]'],
  ['erken yerli üretim', 'G.sys[3].planets[0].col.q=[{key:"ciftlik",left:1}]'],
]){
  test('Yedek kargo zinciri '+label+' kapısında durur',()=>{
    const h=world();
    h.run(mutation);
    assert.equal(h.run('offer()'),null);
    assert.equal(h.run('G.commerce.contracts.length'),0);
  });
}

test('Atomik ret Etkiyi ve yükü iade eder, Save8/RNG aynı kalır',()=>{
  const h=world();
  h.run(`var choice=offer().offer, before=serialize(), seed=RND_STATE;
    G._dealFailInject=step=>{if(step==='after:items')throw Error('test');};
    var signed=executeDeal(choice);
    delete G._dealFailInject;`);
  assert(h.run('signed===false&&serialize()===before&&RND_STATE===seed'));
});

end();
