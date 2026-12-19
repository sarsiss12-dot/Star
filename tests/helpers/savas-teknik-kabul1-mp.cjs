'use strict';
const assert=require('node:assert/strict');

module.exports=async({pg,test,settle,advance,wait})=>{
  let sid;
  const snapshot=p=>p.evaluate(()=>({save:serialize(),rng:RND_STATE}));
  const tapSystem=async p=>{
    const point=await p.evaluate(id=>{
      const s=G.sys[id];View.cam.x=s.x;View.cam.y=s.y;
      const box=$('map').getBoundingClientRect(),q=View.w2s(s.x,s.y);
      return {x:box.left+q.x,y:box.top+q.y};
    },sid);
    await p.touchscreen.tap(point.x,point.y);
    await p.touchscreen.tap(point.x,point.y);
    await wait(p,id=>View.selSys?.id===id,sid,8000);
  };

  await test('ZP1 koalisyon kuşatması gerçek gün adımında host ve taraf misafire ayrı rapor',async()=>{
    const b=await pg.B.evaluate(()=>MP1Join.empireId),c=await pg.C.evaluate(()=>MP1Join.empireId);
    sid=await pg.H.evaluate(([b,c])=>{
      const a=G.p,friend=G.emps[b],observer=G.emps[c],foe=G.emps.find(e=>e.ai&&!e.wild&&!e.dead);
      const s=G.sys.find(s=>s.owner<0&&!s.pulsar&&!s.ruin&&!s.nest);
      for(const e of [a,friend,observer,foe]){
        for(const o of [a,friend,observer,foe])if(e!==o)e.contact[o.id]=true;
        if(!s.seen.includes(e.id))s.seen.push(e.id);
      }
      territoryOwnerSet(s,foe.id);s.built={platform:foe.id};
      a.ally[b]=friend.ally[a.id]=true;
      a.war[foe.id]=foe.war[a.id]=friend.war[foe.id]=foe.war[b]=true;
      warLedgerOpen(a.id,foe.id);warLedgerOpen(b,foe.id,{sponsor:a.id,enemy:foe.id,kind:'promise'});
      newFleet(a,s.id,[{c:'kor'},{c:'kor'}]);
      newFleet(friend,s.id,[{c:'kor'},{c:'kor'}]);
      updateVision();
      return s.id;
    },[b,c]);
    await advance(3);
    await settle('ZP muharebe');
    const see=p=>p.evaluate(id=>{
      const r=battleReportForPlayer(G.sys[id]);
      return r&&{active:r.active,hit:r.orbitHit,mine:r.mine.id};
    },sid);
    const host=await see(pg.H),guest=await see(pg.B),observer=await see(pg.C);
    assert(host?.active&&host.hit>0&&host.mine===0);
    assert(guest?.active&&guest.hit>0&&guest.mine===0);
    assert.equal(observer,null);
    console.log(JSON.stringify({host,guest,observer}));
  });

  await test('ZP2 taraf paneli dokunmayla gerçek hasarı gösterir, tarafsız ayna ve Save8/RNG korunur',async()=>{
    const before=await snapshot(pg.H);
    for(const key of ['H','B','C'])await tapSystem(pg[key]);
    for(const key of ['H','B']){
      const damage=pg[key].getByText('Son tur yörünge yapısı hasarı',{exact:true});
      await damage.scrollIntoViewIfNeeded();
      assert(await damage.isVisible());
    }
    assert.equal(await pg.C.getByText('Son tur yörünge yapısı hasarı',{exact:true}).count(),0);
    assert.deepEqual(await snapshot(pg.H),before);
  });
};
