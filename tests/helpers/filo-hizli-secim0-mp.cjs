'use strict';
const assert=require('node:assert/strict');
const pin='#panel [data-a="fleetQuickPin"]';
const bar=id=>`#fleetQuickbar [data-x="${id}"]`;

module.exports=async({test,pg,metrics,sleep,shot,wait,tap,settle,syncCheck,advance,lanes})=>{
  const players=['H','B','C'],emp={H:0,B:await pg.B.evaluate(()=>MP1Join.empireId),C:await pg.C.evaluate(()=>MP1Join.empireId)};
  const hostWorld=()=>pg.H.evaluate(async()=>({sha:await __sha(serialize()),rng:RND_STATE}));
  const localWorld=p=>p.evaluate(()=>({save:serialize(),rng:RND_STATE}));
  const seq=()=>Promise.all(['B','C'].map(n=>pg[n].evaluate(()=>MP1Join.seq)));
  const camera=p=>p.evaluate(()=>({x:View.cam.x,y:View.cam.y,z:View.cam.z,pan:View._pan??null,aim:View.aimFleet??null}));
  const selected=p=>p.evaluate(()=>({id:View.sel?.id??null,panel:UI.cur,owner:View.sel?.e??null}));
  const list=p=>p.locator('#fleetQuickbar button').evaluateAll(buttons=>buttons.map(b=>+b.dataset.x));
  const choose=(p,id)=>p.evaluate(id=>{View.sel=G.fleets.find(f=>f.id===id);UI.tab('filo');},id);
  const evidence=metrics.fleetQuick={emp};
  let fleet;

  await test('FQ1 bağımsız listeler ve gerçek dokunuş; Save8, RNG, kamera ve emir sayaçları sabit',async()=>{
    fleet=await pg.H.evaluate(emp=>{
      const rows={};
      for(const [n,id] of Object.entries(emp)){
        const e=G.emps[id],source=G.sys[e.home];
        const f=newFleet(e,e.home,[{c:'kor'}],n+' Sınama Muhafızı');
        const other=newFleet(e,e.home,[{c:'kor'}],n+' Sınama Yedeği');
        const target=source.lanes.map(sid=>G.sys[sid]).find(s=>findPathAllowed(e,f,source.id,s.id)?.length);
        if(!target)throw Error(n+' ulaşılabilir komşu bulunamadı');
        if(!target.seen.includes(id))target.seen.push(id);
        rows[n]={id:f.id,other:other.id,target:target.id};
      }
      return rows;
    },emp);
    evidence.fixture=fleet;
    await settle('fq1-fixture');
    for(const n of players)await wait(pg[n],id=>G.fleets.some(f=>f.id===id&&f.e===G.p.id),fleet[n].id,45000);
    const before=await hostWorld(),seq0=await seq();
    evidence.local={};
    for(const n of players){
      const p=pg[n],{id,other}=fleet[n];
      await choose(p,id);
      await p.evaluate(()=>document.body.addEventListener('click',e=>{
        if(e.target.closest('#fleetQuickbar,.fleetQuickHead'))(window.fqClicks??=[]).push(e.isTrusted);
      }));
      await tap(p,pin);
      assert.deepEqual(await list(p),[id]);
      if(n==='B')await tap(p,pin);
      if(n==='B'){assert.deepEqual(await list(p),[]);await tap(p,pin);}
      await choose(p,other);
      const cam=await camera(p),prev=await localWorld(p);
      await tap(p,bar(id));
      assert.deepEqual(await selected(p),{id,panel:'filo',owner:0});
      assert.deepEqual(await camera(p),cam);
      assert.deepEqual(await localWorld(p),prev);
      const strength=await pg.H.evaluate(id=>fleetPower(G.fleets.find(f=>f.id===id)),id);
      const expected=strength>=1000?(strength/1000).toFixed(1).replace('.',',')+'K':String(strength);
      assert.equal(await p.locator(bar(id)+' b').innerText(),expected,'host yetkili güç değeri');
      const clicks=await p.evaluate(()=>window.fqClicks);
      assert(clicks.length>=2&&clicks.every(Boolean));
      evidence.local[n]={id,cam,clicks,localSaveSame:true};
      await shot(p,'fq-'+n.toLowerCase());
    }
    const after=await hostWorld(),seq1=await seq();
    assert.deepEqual(after,before);assert.deepEqual(seq1,seq0);
    evidence.pure={before,after,seq0,seq1};
  });

  await test('FQ2 yabancı filo kimliği yerelde reddedilir ve aynaya kısayol taşınmaz',async()=>{
    for(const n of players){
      const foreign=fleet[n==='B'?'C':'B'].id,p=pg[n],prev=await selected(p);
      const result=await p.evaluate(id=>{
        const f=G.fleets.find(f=>f.id===id);
        UI.act('fleetQuickSelect',String(id));
        if(f){View.sel=f;UI.act('fleetQuickPin',String(id));}
        return {foreignPresent:!!f,selectedAfterAttempt:View.sel?.id};
      },foreign);
      assert.deepEqual(await list(p),[fleet[n].id]);
      if(!result.foreignPresent)assert.equal(result.selectedAfterAttempt,prev.id);
      await tap(p,bar(fleet[n].id));
      if(n!=='H')assert.equal(await p.evaluate(()=>JSON.stringify(MP6Stars.S.mirror).includes('fleetQuick')),false);
    }
  });

  await test('FQ3 hızlı seçimden sonra gerçek harita dokunuşu tek host filo emri üretir',async()=>{
    const p=pg.B,{id,target}=fleet.B;
    await tap(p,bar(id));
    const point=await p.evaluate(id=>{
      const s=G.sys[id];View.center(s.x,s.y);View.cam.z=.85;
      return View.w2s(s.x,s.y);
    },target);
    await tap(p,'#seltag [data-a="route"]');
    assert.equal(await p.evaluate(({x,y})=>document.elementFromPoint(x,y)?.id,point),'map');
    const seq0=await p.evaluate(()=>MP1Join.seq);
    await p.touchscreen.tap(point.x,point.y);
    await wait(pg.H,([id,to])=>{
      const f=G.fleets.find(f=>f.id===id);return f?.path.at(-1)===to||f?.mv?.to===to;
    },[id,target],30000);
    await wait(p,n=>MP1Join.results.some(r=>r.seq===n&&r.status==='ok'),seq0+1,30000);
    const seq1=await p.evaluate(()=>MP1Join.seq);
    assert.equal(seq1,seq0+1);
    const rev=await syncCheck('fq-move');
    evidence.move={id,target,point,seq0,seq1,rev};
  });

  await test('FQ4 B hattı kopar; aynı oda/oyuncu aynasıyla liste korunur ve yok edilen filo temizlenir',async()=>{
    const p=pg.B,{id}=fleet.B;
    const identity=()=>p.evaluate(()=>({room:MP1Join.code,pid:MP1Join.playerId,e:MP1Join.empireId,rev:MP6Stars.S.appliedRev}));
    const before=await identity();
    await lanes.B.down();
    try{
      await wait(p,()=>!MP1Join.ws||MP1Join.ws.readyState!==1,undefined,15000);
      await pg.H.evaluate(id=>{G.fleets.find(f=>f.id===id).name='Dönüş Muhafızı';},id);
      await advance(2);
      await sleep(500);
    }finally{await lanes.B.up();}
    await wait(p,()=>MP1Join.hostOnline&&MP1Join.ws?.readyState===1,undefined,45000);
    await syncCheck('fq-rejoin');
    await wait(p,id=>G.fleets.find(f=>f.id===id)?.name==='Dönüş Muhafızı',id,45000);
    const after=await identity();
    assert.deepEqual({...after,rev:before.rev},before);
    assert(after.rev>before.rev);
    assert.deepEqual(await list(p),[id]);
    assert.match(await p.locator(bar(id)).innerText(),/Dönüş Muhafızı/);
    await tap(p,bar(id));
    assert.deepEqual(await selected(p),{id,panel:'filo',owner:0});
    await pg.H.evaluate(id=>{const f=G.fleets.find(f=>f.id===id);fleetLost(f,'combat');G.fleets=G.fleets.filter(x=>x!==f);},id);
    await syncCheck('fq-destroyed');
    await p.locator('#fleetQuickbar').waitFor({state:'hidden',timeout:30000});
    assert.deepEqual(await list(pg.C),[fleet.C.id]);
    evidence.reconnect={before:{...before,room:undefined,pid:undefined},after:{...after,room:undefined,pid:undefined},samePlayer:true,destroyed:true};
  });
};
