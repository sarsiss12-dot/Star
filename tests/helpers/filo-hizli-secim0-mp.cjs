'use strict';
const assert=require('node:assert/strict');
const pin='#panel [data-a="fleetQuickPin"]';
const bar=id=>`#fleetQuickbar [data-x="${id}"]`;

module.exports=async({test,pg,metrics,sleep,shot,wait,tap,settle,syncCheck,advance,lanes,cmd,origin,open,ctx,getCode,setCode,CANON,HOSTLIB,GUESTLIB,TIMERS})=>{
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
      await p.evaluate(()=>{
        const record=(selector,e)=>{if(e.target.closest(selector))(window.fqClicks??=[]).push(e.isTrusted);};
        document.body.addEventListener('click',e=>record('.fleetQuickHead',e));
        document.body.addEventListener('pointerup',e=>record('#fleetQuickbar button',e),true);
      });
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

  const hudOn=process.env.MP8_FQHUD==='1';
  const hudLogOn=process.env.MP8_HUD_LOG==='1';
  const prefs=p=>p.evaluate(()=>[localStorage.getItem('stars:eventHud'),localStorage.getItem('stars:fleetHud'),localStorage.getItem('stars:alertOpacity')]);
  const offerStatus=id=>pg.H.evaluate(id=>MP1Host.host.dip.offers.find(o=>o.id===id)?.status,id);
  const beforeHide=(n,i)=>pg[n].evaluate(i=>G.inbox.some(x=>x.key==='mp71:'+i&&!x.hidden),i);
  let offerIds;
  async function move(p,selector,dx,dy,hold){
    const r=await p.locator(selector).boundingBox();
    assert(r,selector);
    const x=r.x+r.width/2,y=r.y+r.height/2,session=await p.context().newCDPSession(p);
    try{
      await session.send('Input.dispatchTouchEvent',{type:'touchStart',touchPoints:[{x,y}]});
      if(hold)await p.waitForTimeout(390);
      for(let i=1;i<=8;i++)await session.send('Input.dispatchTouchEvent',{type:'touchMove',touchPoints:[{x:x+dx*i/8,y:y+dy*i/8}]});
      await session.send('Input.dispatchTouchEvent',{type:'touchEnd',touchPoints:[]});
    }finally{await session.detach();}
  }
  if(hudOn)await test('EH1 HUD taşıma, saydamlık ve misafire özel gizleme ağ emri üretmez',async()=>{
    offerIds=await pg.H.evaluate(({B,C})=>{
      MP1Host.host.local({kind:'speed',value:0});
      const host=G.p;
      host.res.etk=500;
      const result={};
      for(const [seat,id] of [['B',B],['C',C]]){
        const guest=G.emps[id];guest.res.etk=500;
        for(const [a,b] of [[host,guest],[guest,host]]){
          a.mizac='tuccar';a.contact[b.id]=true;a.rel[b.id]=80;
        }
        const reply=MP1Host.host.local({kind:'offer',to:id,give:[{t:'res',r:'etk',v:7}],want:[]});
        if(!reply.ok)throw new Error(JSON.stringify(reply));
        result[seat]=MP1Host.host.dip.offers.at(-1).id;
      }
      return result;
    },emp);
    await syncCheck('eh-teklif');
    for(const n of ['B','C'])await wait(pg[n],id=>G.inbox.some(x=>x.key==='mp71:'+id&&!x.hidden),offerIds[n]);
    const b=pg.B,hostBefore=await hostWorld(),state=await localWorld(b),cam=await camera(b),seq0=await seq();
    const otherBefore=await Promise.all([prefs(pg.H),prefs(pg.C)]);
    const bounds=id=>b.locator(id).boundingBox();
    const e0=await bounds('#eventHud'),f0=await bounds('#fleetHud');
    const hand=await bounds('#eventHudGrip');
    const dx=hudLogOn?b.viewportSize().width-26-(hand.x+hand.width/2):0;
    await move(b,'#eventHudGrip',dx,75,true);
    await wait(b,y=>$('eventHud').getBoundingClientRect().top>=y+45,e0.y);
    let panelPlacement;
    if(hudLogOn){
      const pane=await bounds('#sidebar'),open=await bounds('#eventHud');
      assert(open.x+open.width>pane.x+35,'Misafir olayı sağ panelin üzerinde');
      await b.locator('#sbToggle').press('Enter');
      await wait(b,()=>$('sidebar').classList.contains('off'));
      const closed=await bounds('#eventHud');
      await b.locator('#sbToggle').press('Enter');
      await wait(b,()=>!$('sidebar').classList.contains('off'));
      const reopened=await bounds('#eventHud');
      assert.deepEqual(open,closed);assert.deepEqual(open,reopened);
      await b.evaluate(()=>{for(let i=0;i<6;i++)UI.alert('B yerel log sınaması '+i);});
      panelPlacement={pane,open,closed,reopened};
    }
    await move(b,'#fleetHudGrip',0,95,true);
    await wait(b,y=>$('fleetHud').getBoundingClientRect().top>=y+70,f0.y);
    await wait(b,()=>localStorage.getItem('stars:eventHud')&&localStorage.getItem('stars:fleetHud'));
    await tap(b,'#tools [data-a="save"]');
    const opacity=b.locator('#eventHudOpacity');
    await opacity.scrollIntoViewIfNeeded();
    const slider=await opacity.boundingBox();assert(slider);
    await opacity.tap({position:{x:Math.round(slider.width/3),y:Math.round(slider.height/2)}});
    assert(Number(await opacity.inputValue())<100);
    if(hudLogOn){
      await b.locator('#alertOpacity').press('Home');
      await wait(b,()=>localStorage.getItem('stars:alertOpacity')==='25');
    }
    await tap(b,'#modal .mhd [data-a="closem"]');
    await wait(b,()=>JSON.parse(localStorage.getItem('stars:eventHud')).opacity<100);
    assert.equal(JSON.parse((await prefs(b))[1]).opacity,100);
    assert.deepEqual(await localWorld(b),state);
    assert.deepEqual(await camera(b),cam);
    const saved=await prefs(b),strip=await bounds('#eventHudStash');
    await shot(b,'eh-surukleme');
    await move(b,'#eventHudStash',-(strip.x+strip.width/2-3),0,false);
    await wait(b,id=>MP6Stars.S.swiped.has('mp71:'+id)&&!G.inbox.some(n=>n.key==='mp71:'+id&&!n.hidden),offerIds.B);
    await syncCheck('eh-gizli');
    assert.equal(await beforeHide('B',offerIds.B),false);
    assert.equal(await beforeHide('C',offerIds.C),true);
    assert.deepEqual(await Promise.all([prefs(pg.H),prefs(pg.C)]),otherBefore);
    assert.deepEqual(await hostWorld(),hostBefore);
    assert.deepEqual(await seq(),seq0);
    assert.equal(await offerStatus(offerIds.B),'pending');
    evidence.hud={prefs:saved,eventBefore:e0,fleetBefore:f0,placement:panelPlacement,pure:true,hostStable:true,seq:seq0,offerIds};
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
    if(hudOn){
      assert.deepEqual(await prefs(p),evidence.hud.prefs);
      assert.equal(await beforeHide('B',offerIds.B),false);
      assert.equal(await offerStatus(offerIds.B),'pending');
      evidence.hud.sameRoom=true;
    }
    evidence.reconnect={before:{...before,room:undefined,pid:undefined},after:{...after,room:undefined,pid:undefined},samePlayer:true,destroyed:true};
  });
  if(hudOn)await test('EH2 Save8 yeni oda ve yenileme; tercih kalır, gizli teklif bir kez uygulanır',async()=>{
    const old=getCode(),b=pg.B;
    const stocks=()=>pg.H.evaluate(id=>[G.p.res.etk,G.emps[id].res.etk],emp.B);
    const before=await stocks(),pref=await prefs(b);
    await pg.H.evaluate(async()=>{MP1Host.lastSave=null;await MP1Host.mp4.saveNow('manual');});
    await wait(pg.H,()=>MP1Host.lastSave?.ok);
    await ctx.H.close();
    const h=await open('H');
    await h.addInitScript(TIMERS);await h.goto(origin.H+'/');
    await wait(h,()=>typeof setupGame==='function'&&document.getElementById('mp1Btn'));
    await tap(h,'#mp1Btn');await wait(h,()=>MP1Host.screen==='menu');
    await tap(h,'[data-m="saves"][data-mode="resume"]');await wait(h,()=>document.querySelector('#mp1 [data-save]'));
    await tap(h,'#mp1 [data-save] [data-m="resume"]');await wait(h,()=>document.getElementById('mp1Sheet'));
    await tap(h,'#mp1Sheet [data-m="sheetOk"]');await wait(h,()=>MP1Host.lobby?.phase==='resume');
    const code=await h.evaluate(()=>MP1Host.code);assert.notEqual(code,old);setCode(code);
    await h.evaluate(CANON);await h.evaluate(HOSTLIB);
    for(const n of ['B','C']){
      const p=pg[n];
      await p.goto(origin[n]+'/mp/play?code='+code);
      await wait(p,()=>window.MP1Join&&(MP1Join.ws||document.getElementById('jName')));
      if(await p.evaluate(()=>!MP1Join.ws&&!!document.querySelector('[data-j="go"]')))await tap(p,'[data-j="go"]');
      await wait(p,e=>MP1Join.empireId===e,emp[n],40000);
    }
    await tap(h,'[data-m="resumeGo"]');await sleep(800);
    if(await h.evaluate(()=>!!document.getElementById('mp1Sheet')))await tap(h,'#mp1Sheet [data-m="sheetOk"]');
    await wait(h,()=>MP1Host.started&&MP1Host.host.lobby.phase==='ingame',undefined,40000);
    for(const n of ['B','C']){
      await wait(pg[n],()=>MP6Stars.S.started,undefined,40000);
      await pg[n].evaluate(CANON+GUESTLIB);
    }
    await syncCheck('eh-yeni-oda');
    assert.deepEqual(await prefs(b),pref);
    assert.equal(await offerStatus(offerIds.B),'pending');assert.equal(await offerStatus(offerIds.C),'pending');
    assert.equal(await beforeHide('B',offerIds.B),false);
    assert.deepEqual(await stocks(),before);
    const opened=await b.evaluate(id=>{
      const rec=DiplomaticInbox.state().records.find(r=>r.mp===id&&r.status==='pending');
      if(!rec)return false;
      ArchiveUI.open('inbox');ArchiveUI.record(rec.id);return true;
    },offerIds.B);
    assert.equal(opened,true);
    await tap(b,'#inboxYes');
    await wait(h,id=>MP1Host.host.dip.offers.find(o=>o.id===id)?.status==='accepted',offerIds.B);
    const after=await stocks();
    assert.deepEqual(after.map((v,i)=>v-before[i]),[-7,7]);
    const replay=await cmd('B',{kind:'respond',offer:offerIds.B,action:'accept'});
    assert.notEqual(replay.status,'ok');assert.notEqual(replay.status,'no-reply');
    assert.deepEqual(await stocks(),after);
    evidence.hud.newRoom={localPrefs:true,sameOffer:true,once:true,replay:replay.status,before,after};
  });
  if(hudOn&&hudLogOn)await test('HL kart sağ panel üzerinde tek host kabulü gönderir',async()=>{
    const b=pg.B,h=pg.H;
    await b.evaluate(()=>{UI.closeModal();UI.tab('intel');});
    await b.locator('#sbResize').press('Home');
    const created=await h.evaluate(id=>{
      const before=[G.p.res.etk,G.emps[id].res.etk],result=MP1Host.host.local({kind:'offer',to:id,give:[{t:'res',r:'etk',v:9}],want:[]});
      if(!result.ok)throw new Error(JSON.stringify(result));
      return {before,id:MP1Host.host.dip.offers.at(-1).id};
    },emp.B);
    await syncCheck('hl-teklif');
    await wait(b,id=>G.inbox.some(n=>n.key==='mp71:'+id&&!n.hidden),created.id);
    const uid=await b.evaluate(id=>G.inbox.find(n=>n.key==='mp71:'+id).uid,created.id);
    const accept=b.locator('#inbox [data-a="noteQuick"][data-x="'+uid+':y"]');
    await accept.waitFor();await accept.scrollIntoViewIfNeeded();
    const button=await accept.boundingBox();assert(button);
    const point={x:button.x+button.width/2,y:button.y+button.height/2};
    const layers=await b.evaluate(({x,y})=>{
      const side=$('sidebar'),r=side.getBoundingClientRect();
      const under=document.createElement('button');under.id='hudMpBelow';under.dataset.a='route';under.textContent='Alt panel rota';
      under.style.cssText='position:absolute;width:44px;height:36px;left:'+(x-r.left-22)+'px;top:'+(y-r.top-18)+'px';
      side.appendChild(under);
      window.hudBelowClicks=0;
      under.addEventListener('click',()=>hudBelowClicks++);
      return {over:document.elementFromPoint(x,y)?.closest('[data-a]')?.dataset.a,under:document.elementsFromPoint(x,y).includes(under)};
    },point);
    assert.deepEqual(layers,{over:'noteQuick',under:true});
    const before=await seq(),view=await camera(b);
    await b.touchscreen.tap(point.x,point.y);
    await wait(h,id=>MP1Host.host.dip.offers.find(o=>o.id===id)?.status==='accepted',created.id);
    const after=await seq();
    assert.deepEqual(after,[before[0]+1,before[1]]);
    const paid=await h.evaluate(id=>[G.p.res.etk,G.emps[id].res.etk],emp.B);
    assert.deepEqual(paid,created.before.map((n,i)=>n+(i===0?-9:9)));
    assert.equal(await b.evaluate(()=>hudBelowClicks),0);
    assert.deepEqual(await camera(b),view);
    const replay=await cmd('B',{kind:'respond',offer:created.id,action:'accept'});
    assert.notEqual(replay.status,'ok');assert.notEqual(replay.status,'no-reply');
    assert.deepEqual(await h.evaluate(id=>[G.p.res.etk,G.emps[id].res.etk],emp.B),paid);
    evidence.hud.panelDecision={layers,before,after,paid,lowerClicks:0,replay:replay.status};
    await syncCheck('hl-karar');
  });
};
