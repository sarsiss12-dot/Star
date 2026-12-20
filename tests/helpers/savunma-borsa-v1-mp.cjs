'use strict';
const assert=require('node:assert/strict');

module.exports=async({pg,test,settle,advance,wait,tap,cmd,shot})=>{
  let sid,fid,guest,observer;
  const hostState=()=>pg.H.evaluate(id=>{
    const s=G.sys[id],e=G.emps[s.owner],job=s.work?.find(w=>w.repair!==undefined);
    return {on:!!s.orbitalShieldOn,count:s.neutron?.units.length||0,damage:s.neutron?.units[0]?.damage||0,
      min:e.res.min,job:job?.repair??null,plan:s.defensePlan?.mode||'off',rng:RND_STATE};
  },sid);
  await test('SB1 gerçek yerel relay: sahip misafirin panelinde 105 platform ve kalkan, tarafsızda ayrıntı yok',async()=>{
    guest=await pg.B.evaluate(()=>MP1Join.empireId);
    observer=await pg.C.evaluate(()=>MP1Join.empireId);
    ({sid,fid}=await pg.H.evaluate(([b,c])=>{
      const e=G.emps[b],s=G.sys[e.home];
      e.contact[c]=G.emps[c].contact[b]=true;
      e.techs.m_zirh2=e.techs.f_kalkan1=true;
      e.res.neu=1000;e.res.min=100000;e.res.ala=100000;
      const builder=newFleet(e,s.id,[{c:'ins'}]),F=newFleet(e,s.id,[{c:'kor'}]);
      for(let i=0;i<105;i++){
        if(!startStruct(e,s,'notron_kale',builder))throw Error('Platform kuyruğu '+i);
        structTick(s.work.at(-1).left);
      }
      if(!startStruct(e,s,'yorunge_kalkani',builder))throw Error('Kalkan kuyruğu');
      structTick(s.work.at(-1).left);structTick(.25);orbitalStructDamage(s,e.id,100);
      return {sid:s.id,fid:F.id};
    },[guest,observer]));
    await settle('SB1 kurulu savunma');
    await wait(pg.B,id=>G.sys[id]?.neutron?.units.length===105,sid,15000);
    await pg.B.evaluate(id=>{View.selSys=G.sys[id];View.sel=null;UI.tab('sistem');UI.refresh();},sid);
    const count=await pg.B.locator('[data-orbital-defense="neutron"]').count();
    assert.equal(count,1);
    assert.match(await pg.B.locator('[data-orbital-defense="neutron"]').innerText(),/105/);
    assert.equal(await pg.C.evaluate(id=>!!G.sys[id].neutron||!!G.sys[id].orbitalShieldOn,sid),false);
    await shot(pg.B,'savunma-105');
    console.log(JSON.stringify({ownRows:count,...await hostState()}));
  });
  await test('SB2 kalkan gerçek dokunmayla açılır, başka misafir değiştiremez',async()=>{
    const before=await hostState();
    await tap(pg.B,'[data-a="orbitalShield"]');
    await wait(pg.H,id=>G.sys[id].orbitalShieldOn===true,sid,10000);
    const denied=await cmd('C',{kind:'orbitalShield',sys:sid,on:false});
    assert.notEqual(denied.status,'ok');
    await settle('SB2 kalkan');
    assert.equal(await pg.B.evaluate(id=>!!G.sys[id].orbitalShieldOn,sid),true);
    assert.equal(await pg.C.evaluate(id=>!!G.sys[id].orbitalShieldOn,sid),false);
    const after=await hostState();
    assert.equal(after.min,before.min);assert.equal(after.rng,before.rng);
    console.log(JSON.stringify({denied:denied.code,ownerOn:after.on,rngSame:true}));
  });
  await test('SB3 onarım gerçek dokunmayla tek ücret, başka misafir ve mükerrer onarım reddi',async()=>{
    const before=await hostState();
    await tap(pg.B,'[data-a="defenseRepair"]');
    await wait(pg.H,id=>G.sys[id].work?.some(w=>w.repair===1),sid,10000);
    const after=await hostState();
    assert(after.min<before.min);
    const command={kind:'defenseRepair',sys:sid,key:'notron_kale',id:1};
    for(const who of ['B','C'])assert.notEqual((await cmd(who,command)).status,'ok');
    assert.equal((await hostState()).min,after.min);
    await advance(35);
    assert.equal((await hostState()).damage,0);
    console.log(JSON.stringify({mineral:before.min-after.min,damageBefore:before.damage,damageAfter:0}));
  });
  await test('SB4 filo görevi yalnız kendi filoya ve yetkili sisteme yazılır',async()=>{
    const command={kind:'fleetDefense',fleet:fid,targets:[sid],action:'start'};
    assert.notEqual((await cmd('C',command)).status,'ok');
    assert.equal((await cmd('B',command)).status,'ok');
    await settle('SB4 görev');
    assert.equal(await pg.B.evaluate(id=>G.fleets.find(f=>f.id===id)?.defenseOrder.active,fid),true);
    assert.equal(await pg.C.evaluate(id=>Boolean(G.fleets.find(f=>f.id===id)?.defenseOrder),fid),false);
  });
};
