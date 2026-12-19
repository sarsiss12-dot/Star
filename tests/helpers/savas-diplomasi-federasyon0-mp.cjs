'use strict';
const assert=require('node:assert/strict');
module.exports=async({test,pg,metrics,wait,tap,shot,settle,syncCheck,cmd,sleep,origin,open,ctx,getCode,setCode,CANON,HOSTLIB,GUESTLIB,TIMERS})=>{
  const [b,c]=await Promise.all([pg.B,pg.C].map(p=>p.evaluate(()=>MP1Join.empireId)));
  const rows=metrics.warFed={};
  let fx;
  const modalVote=p=>p.locator('#modal [data-a="inboxYes"],#modal [data-a="fedYes"]').first();
  async function resumeBallot(fid,voteId){
    const checkpoint=()=>pg.H.evaluate(id=>{
      const f=fedOf(id),v=f?.vote;
      if(!v)return null;
      return {token:fedVoteToken(v),eligible:v.eligible,yes:v.yes,no:v.no,ref:v.externalWar,day:G.day,rng:RND_STATE};
    },fid);
    const before=await checkpoint(),oldCode=getCode();
    assert.equal(before?.token,String(voteId));assert.deepEqual(before.yes,[b]);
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
    const code=await h.evaluate(()=>MP1Host.code);assert.notEqual(code,oldCode);setCode(code);
    await h.evaluate(CANON);await h.evaluate(HOSTLIB);
    for(const [n,id] of [['B',b],['C',c]]){
      const p=pg[n];await p.goto(origin[n]+'/mp/play?code='+code);
      await wait(p,()=>window.MP1Join&&(MP1Join.ws||document.getElementById('jName')));
      if(await p.evaluate(()=>!MP1Join.ws&&!!document.querySelector('[data-j="go"]')))await tap(p,'[data-j="go"]');
      await wait(p,e=>MP1Join.empireId===e,id,40000);
    }
    await tap(h,'[data-m="resumeGo"]');await sleep(800);
    if(await h.evaluate(()=>!!document.getElementById('mp1Sheet')))await tap(h,'#mp1Sheet [data-m="sheetOk"]');
    await wait(h,()=>MP1Host.started&&MP1Host.host.lobby.phase==='ingame',undefined,40000);
    for(const n of ['B','C']){
      await wait(pg[n],id=>MP6Stars.S.started&&fedOf(id)?.vote?.externalWar,fid,40000);
      await pg[n].evaluate(CANON+GUESTLIB);
    }
    await h.evaluate(()=>MP1Host.host.local({kind:'speed',value:0}));await syncCheck('wf-kayit-yeni-oda');
    const after=await checkpoint();assert.deepEqual(after,before);
    rows.resume={before,after,newRoom:true};
    await h.evaluate(f=>UI.warDeclarationPreview(f.target,'fetih',{targets:[f.site]}),fx);
  }
  await test('WF1 dış federasyon daveti gerçek düğmeden ve iki ayrı insan oyu; yeniden oynatma reddi',async()=>{
    fx=await pg.H.evaluate(([b,c])=>{
      const enemy=G.emps.find(e=>e.ai&&!e.dead&&!e.wild&&!e.crisisSide);enemy.mizac='izolasyonist';
      const a=G.p,site=G.sys[enemy.home];a.res.etk=5000;
      for(const id of [a.id,b,c,enemy.id])for(const other of [a.id,b,c,enemy.id])if(id!==other){
        const e=G.emps[id];e.contact[other]=true;e.rel[other]=40;(e.intel||={})[other]=3;
        delete e.nap?.[other];e.ally[other]=false;
      }
      const f={id:++G.fedUid,name:'Sınama Federasyonu',type:'bilimsel',charter:fedDefaultCharter('bilimsel'),leader:b,founder:b,
        members:[b,c],laws:{},treasury:0,nextVote:G.day+90,vote:null,founded:G.day,typeSince:G.day,dutyConsent:{},decisions:{},cohesion:100};
      G.feds.push(f);fedNormalize(f);fedRefreshRepresentation(f,true);
      const fleet={};
      for(const id of [b,c]){
        const e=G.emps[id],home=G.sys[e.home];if(!home.lanes.includes(site.id))home.lanes.push(site.id);if(!site.lanes.includes(home.id))site.lanes.push(home.id);
        newFleet(e,home.id,Array.from({length:12},()=>({c:'kor'})),'Sınama destek filosu');
        if(!site.seen.includes(id))site.seen.push(id);
        fleet[id]=G.fleets.at(-1).id;
      }
      if(!site.seen.includes(a.id))site.seen.push(a.id);
      return {fid:f.id,target:enemy.id,site:site.id,fleet};
    },[b,c]);
    rows.fixture=fx;
    await settle('wf-fixture');
    await pg.H.evaluate(f=>UI.warDeclarationPreview(f.target,'fetih',{targets:[f.site]}),fx);
    await pg.H.getByText('Dış federasyondan destek iste',{exact:true}).tap();
    await tap(pg.H,'[data-a="coalFedInvite"]');
    const vote=await (await wait(pg.H,id=>{const v=fedOf(id)?.vote;return v?.externalWar?{id:v.id,yes:v.yes,no:v.no,eligible:v.eligible}:null;},fx.fid,35000)).jsonValue();
    assert.deepEqual(vote.yes,[]);assert.deepEqual(vote.no,[]);assert.deepEqual(vote.eligible,[b,c]);
    await wait(pg.C,id=>fedOf(id)?.vote?.id,fx.fid);
    const unauthorized=await cmd('B',{kind:'warInviteFederation',fid:fx.fid,front:1});
    assert.notEqual(unauthorized.status,'ok');
    for(const n of ['B','C']){
      await wait(pg[n],id=>fedOf(id)?.vote?.externalWar,fx.fid);
      await pg[n].evaluate(id=>UI.fedVoteOpen(id),fx.fid);
      await modalVote(pg[n]).tap();
      const id=n==='B'?b:c;
      await wait(pg.H,([fid,id])=>{const f=fedOf(fid);return f.vote?.yes.includes(id)||f.lastVote?.yesMembers?.includes(id);},[fx.fid,id],45000);
      if(n==='B'&&process.env.MP8_WF_RESUME==='1')await resumeBallot(fx.fid,vote.id);
    }
    await wait(pg.H,id=>fedOf(id)?.lastVote?.passed,fx.fid);
    const duplicate=await cmd('C',{kind:'fedVote',fed:fx.fid,token:String(vote.id),yes:true});
    assert.notEqual(duplicate.status,'ok');
    rows.vote={eligible:vote.eligible,initialYes:vote.yes,duplicate:duplicate.status,unauthorized:unauthorized.status};
    await shot(pg.H,'wf-davet');
  });

  await test('WF2 kaynak savaş başlar, başkan mevcut panelden uygular; kaynak kampanyasında iki üye',async()=>{
    const target=fx.target;
    assert.equal(await pg.H.evaluate(([id,t])=>executeFedDecision(G.p,id,String(fedOf(id)?.lastVote?.id)).ok,[fx.fid,target]),false);
    await tap(pg.H,'#warFinalConfirm');
    await wait(pg.H,t=>!!G.p.war[t],target,35000);
    await syncCheck('wf-ilan');
    assert.deepEqual(await pg.H.evaluate(([b,c,t])=>[G.emps[b].war[t]||false,G.emps[c].war[t]||false],[b,c,target]),[false,false]);
    await pg.B.evaluate(()=>UI.openFed());
    await tap(pg.B,'#diploPane .fedPending [data-a="fedExecute"]');
    await wait(pg.H,([b,c,t])=>!!G.emps[b].war[t]&&!!G.emps[c].war[t],[b,c,target],45000);
    await syncCheck('wf-katilim');
    const campaigns=await pg.H.evaluate(([b,c,t])=>[0,b,c].map(id=>warLedgerFind(id,t)?.campaign),[b,c,target]);
    assert(campaigns[0]&&campaigns.every(x=>x===campaigns[0]));rows.campaigns=campaigns;
    await shot(pg.B,'wf-katilim');
  });

  await test('WF3 otomasyon uyarısı yalnız kendi oyuncusuna ve materyal görünümü tarayan misafire',async()=>{
    await settle('wf-ux-baslangic');
    const place=await pg.H.evaluate(([b,c])=>{
      const e=G.emps[b],own=e.colonies[0],col=G.sys[own.s].planets[own.p].col;
      Object.assign(col,{auto:true,autoAfter:0,cap:100,q:[]});e.res.min=600;e.res.ala=299;
      const site=G.sys.find(s=>s.owner<0&&s.planets.length&&(!G.sys[G.emps[c].home].lanes.includes(s.id)));
      G.cfg.strategic=true;site.planets=site.planets.map((p,i)=>i? p:{...p,strategic:'nul'});site.surv=[b];site.seen=[b];
      directiveTick();return site.id;
    },[b,c]);
    await syncCheck('wf-ux');
    await wait(pg.B,id=>G.sys[id].planets.some(p=>p.strategic==='nul')&&G.p.directiveWarnings?.ala?.count===1,place,45000);
    assert.equal(await pg.C.evaluate(id=>G.sys[id].planets.some(p=>p.strategic==='nul'),place),false);
    assert.equal(await pg.C.evaluate(()=>!!G.p.directiveWarnings?.ala),false);
    assert.equal(await pg.B.locator('#alerts').innerText().then(x=>x.includes('1 gezegenin otomasyonu bekliyor')),true);
    rows.ux={site:place,bWarning:true,cWarning:false,bChart:true,cChart:false};
  });
  await test('WF4 host ve iki misafir aynı kontrolü uzun basarak açıklar, kısa dokunuş sekmeyi değiştirir',async()=>{
    await pg.H.evaluate(()=>{
      const a=G.p,id=G.emps.find(e=>e.ai&&!e.dead&&!e.wild&&!e.crisisSide&&!findFed(e)).id;
      const f={id:++G.fedUid,name:'Sınama Host Federasyonu',type:'askeri',charter:fedDefaultCharter('askeri'),
        leader:a.id,founder:a.id,members:[a.id,id],laws:{},treasury:0,nextVote:G.day+90,vote:null,
        founded:G.day,typeSince:G.day,cohesion:100};
      G.feds.push(f);fedNormalize(f);fedRefreshRepresentation(f,true);
    });
    rows.help={};
    for(const n of ['H','B','C']){
      const p=pg[n];
      await p.evaluate(()=>{UI.fedTab='overview';UI.openFed();});
      const tab=p.locator('#diploPane [data-a="fedTab"][data-x="members"]');
      const b=await tab.boundingBox();assert(b);
      const session=await p.context().newCDPSession(p);
      try{
        await session.send('Input.dispatchTouchEvent',{type:'touchStart',touchPoints:[{x:b.x+b.width/2,y:b.y+b.height/2}]});
        const tooltip=p.getByRole('tooltip');await tooltip.waitFor({state:'visible'});
        assert.equal(await tooltip.innerText(),'Üyeler bölümü: temsil ağırlıkları, üye ihracı ve başkan seçimi önerileri.');
        const rect=await tooltip.boundingBox(),v=p.viewportSize();
        assert(rect.x>=0&&rect.y>=0&&rect.x+rect.width<=v.width+1&&rect.y+rect.height<=v.height+1);
        await session.send('Input.dispatchTouchEvent',{type:'touchEnd',touchPoints:[]});
        assert.notEqual(await p.evaluate(()=>UI.fedTab),'members');
        await tab.tap();assert.equal(await p.evaluate(()=>UI.fedTab),'members');
        rows.help[n]={tooltip:true,shortTap:true};
      }finally{await session.detach();}
    }
  });
  if(process.env.MP8_WF_V2==='1')await test('WF-V2 iki misafirin ayrı yorgunluğu ve sahipsiz halkada yalnız sahibi üretir',async()=>{
    const fixture=await pg.H.evaluate(([b,c,target])=>{
      const h=G.p,B=G.emps[b],C=G.emps[c];
      const foe=G.emps[target]||G.emps.find(e=>e.ai&&!e.dead&&!e.wild&&!e.crisisSide),t=foe.id;
      for(const [e,value] of [[h,24],[B,53],[C,90]]){
        e.contact[t]=foe.contact[e.id]=true;e.war[t]=foe.war[e.id]=true;(e.exh||={})[t]=value;
      }
      warLedgerSync();
      const s=G.sys.find(s=>s.owner<0&&!s.ruin&&!s.nest&&s.planets.length);
      s.seen=[...new Set(s.seen.concat(b,c))];s.surv=[...new Set(s.surv.concat(b,c))];
      s.built={...s.built,tersane_h:b};B.res.ala=Math.max(B.res.ala,1000);
      return {sid:s.id,owner:b,stock:B.res.ala,cost:shipCost(B,'kor').ala};
    },[b,c,fx?.target??null]);
    await syncCheck('wf-v2-fixture');
    for(const [n,value] of [['H',24],['B',53],['C',90]]){
      const p=pg[n];await p.evaluate(()=>UI.drawWarFatigue());
      await p.getByText('Savaş yorgunluğu %'+value,{exact:true}).waitFor({state:'visible'});
    }
    const priorSeq=await pg.B.evaluate(()=>MP1Join.seq);
    await pg.B.evaluate(()=>{UI.closeModal();UI.saveMenu();});
    await pg.B.locator('#warFatigueToggle').tap();
    assert(await pg.B.locator('#warFatigueHud').isHidden());
    assert(await pg.C.locator('#warFatigueHud').isVisible());
    assert.equal(await pg.B.evaluate(()=>MP1Join.seq),priorSeq);
    await pg.B.evaluate(sid=>{UI.closeModal();View.selSys=G.sys[sid];UI.act('tab','sistem');},fixture.sid);
    const button=pg.B.locator(`#panel [data-a="ship"][data-x="${fixture.sid}:kor"]`);
    await button.tap();
    await wait(pg.H,({sid,owner})=>G.sys[sid].queue.some(q=>q.e===owner&&q.cls==='kor'),fixture,35000);
    const unauthorized=await cmd('C',{kind:'ship',sys:fixture.sid,key:'kor'});
    assert.notEqual(unauthorized.status,'ok');
    await syncCheck('wf-v2-emir');
    const remote=await pg.C.evaluate(id=>G.sys[id].queue.length,fixture.sid);
    const host=await pg.H.evaluate(({sid,owner})=>({stock:G.emps[owner].res.ala,count:G.sys[sid].queue.length,region:G.sys[sid].owner}),fixture);
    assert.equal(remote,0);assert.equal(host.count,1);assert.equal(host.region,-1);assert.equal(host.stock,fixture.stock-fixture.cost);
    rows.v2={fatigue:[24,53,90],preferenceLocal:true,host,foreignQueue:remote,unauthorized:unauthorized.status};
  });
  if(process.env.MP8_WF_V2==='1')await test('WF-V2-D açık cephe kadrosu değişince eski ödeme ve katılım engellenir',async()=>{
    const f=await pg.H.evaluate(([b,c])=>{
      const owner=G.p,enemy=G.emps.find(e=>e.ai&&!e.dead&&!e.wild&&!e.crisisSide&&!owner.war[e.id]);
      owner.res.ala=1000;owner.res.etk=1000;
      for(const id of [0,b,c]){const p=G.emps[id];p.contact[enemy.id]=enemy.contact[id]=true;
        if(p!==owner)p.contact[0]=owner.contact[id]=true;p.rel[enemy.id]=-70;}
      owner.war[enemy.id]=enemy.war[owner.id]=true;
      const front=warLedgerOpen(owner.id,enemy.id),offer={kind:'offer',to:b,give:[{t:'res',r:'ala',v:50}],want:[{t:'warJoin',front:front.id,target:enemy.id}]};
      const out=MP1Host.host.local(offer);
      if(!out.ok)throw Error(JSON.stringify(out));
      const rng=RND_STATE,saved=MP1Host.host.snapshot(),validated=saved.ok?StarsMP.validatePackage(JSON.stringify(saved.pkg)):saved;
      const pending=validated.pkg?.diplomacy.offers.find(r=>r.id===out.extra.offer);
      const packaged=validated.ok&&validated.pkg.mpVersion===StarsMP.PKG_VERSION&&!!pending?.want[0].roster&&RND_STATE===rng;
      return {id:out.extra.offer,b,c,target:enemy.id,offer,packaged,cash:[owner.res.ala,G.emps[b].res.ala]};
    },[b,c]);
    assert(f.packaged,'Oturum paketi bekleyen damgayı ve RNG’yi korur');
    await syncCheck('wf-v2-davet');
    await pg.H.evaluate(({c,target})=>{
      G.emps[c].war[target]=G.emps[target].war[c]=true;
      warLedgerOpen(c,target,{sponsor:0,enemy:target,kind:'promise'});
    },f);
    assert.notEqual((await cmd('B',{kind:'respond',offer:f.id,action:'accept'})).status,'ok');
    const snapshot=()=>pg.H.evaluate(({b,target})=>({stocks:[G.p.res.ala,G.emps[b].res.ala],joined:!!G.emps[b].war[target]}),f);
    assert.deepEqual(await snapshot(),{stocks:f.cash,joined:false});
    const next=await pg.H.evaluate(offer=>MP1Host.host.local(offer),f.offer);
    assert(next.ok,JSON.stringify(next));
    const accept={kind:'respond',offer:next.extra.offer,action:'accept'};
    assert.notEqual((await cmd('C',accept)).status,'ok');
    assert.equal((await cmd('B',accept)).status,'ok');
    assert.notEqual((await cmd('B',accept)).status,'ok');
    const state=await snapshot();
    assert.deepEqual(state,{stocks:[f.cash[0]-50,f.cash[1]+50],joined:true});
    await syncCheck('wf-v2-davet-kabul');
    rows.v2Roster={staleRejected:true,once:true,unauthorizedRejected:true,confirmed:state.joined,package:f.packaged};
  });
  if(process.env.MP8_WF_KABUL==='1')await test('WF-KF misafirin toplu seçimi, güncel damga, tek ödeme ve paket',async()=>{
    const fixture=await pg.H.evaluate(b=>{
      const B=G.emps[b],enemy=G.emps.find(e=>e.ai&&!e.dead&&!e.wild&&!e.crisisSide&&!B.war[e.id]);
      B.contact[enemy.id]=enemy.contact[b]=true;
      B.res.etk=2e6;B.overlord=null;B.ally[enemy.id]=enemy.ally[b]=false;
      for(const f of G.feds||[])if(f.members.includes(b))f.members=f.members.filter(id=>id!==b);
      G.council=null;
      const visible=humanVisionContext(B).visible;
      const unowned=G.sys.filter(s=>s.owner<0);
      const cap=Math.min(G.sys.length-30,270);
      const originalVisible=visible.has(unowned.slice(0,cap).at(-1)?.id);
      const hidden=unowned.findLast(s=>!visible.has(s.id));
      if(!hidden)throw Error('Görünür sensör alanının dışında sahipsiz sistem gerekli');
      const free=unowned.filter(s=>s!==hidden).slice(0,cap);
      B.mapOwners||={};
      for(const s of free.concat(G.sys[enemy.home])){
        territoryOwnerSet(s,enemy.id);
        if(!s.seen.includes(b))s.seen.push(b);
        B.mapOwners[s.id]=enemy.id;
      }
      territoryOwnerSet(hidden,enemy.id);hidden.seen=hidden.seen.filter(id=>id!==b);delete B.mapOwners[hidden.id];
      if(humanVisionContext(B).visible.has(hidden.id))throw Error('Fikstür sistemi misafirin canlı sensörüne girdi');
      return {target:enemy.id,stock:B.res.etk,hidden:hidden.id,originalVisible};
    },b);
    await syncCheck('wf-kf-harita');
    const page=pg.B;
    assert.equal(await page.evaluate(id=>G.sys[id].owner,fixture.hidden),-1,'Gizli sistemin gerçek sahibi aynada yok');
    await page.evaluate(id=>{UI.closeModal();UI.warGoalPick(id,'fetih');},fixture.target);
    await page.locator('#modal [data-a="wgAll"]').tap();
    const targets=await page.evaluate(()=>UI._wgSel.targets.slice());
    assert(targets.length>0);if(process.env.MP8_WF500==='1')assert(targets.length>256);
    assert(!targets.includes(fixture.hidden));
    await page.locator('#modal [data-a="wgGo"]').tap();
    await wait(page,()=>WarCoal.view?.preview?.ok===true);
    const quote=await page.evaluate(()=>({cost:WarCoal.view.preview.cost,stamp:WarCoal.view.preview.stamp,n:WarCoal.view.preview.goal.targets.length}));
    assert.equal(quote.n,targets.length);
    const request={kind:'war',goal:'fetih',target:fixture.target,targets,stamp:quote.stamp};
    for(const forged of [{...request,targets:[...targets,fixture.hidden]},{...request,targets:[targets[0],targets[0]]}]){
      assert.notEqual((await cmd('B',forged)).status,'ok');
    }
    const past=await pg.H.evaluate(({b,t})=>{
      const foe=G.emps[t],past=foe.sundered;foe.sundered=b;return past??null;
    },{b,t:fixture.target});
    assert.notEqual((await cmd('B',request)).status,'ok','Aynı gün değişen Etki şartı yeniden onay ister');
    await pg.H.evaluate(({t,past})=>{if(past===null)delete G.emps[t].sundered;else G.emps[t].sundered=past;},{t:fixture.target,past});
    const cleared=await pg.H.evaluate(({b,fixture})=>[!!G.emps[b].war[fixture.target],G.emps[b].res.etk],{b,fixture});
    assert.deepEqual(cleared,[false,fixture.stock]);
    await page.locator('#warFinalConfirm').tap();
    await wait(pg.H,({b,t})=>G.emps[b].war[t]&&G.emps[b].wg[t]?.targets?.length,{b,t:fixture.target},35000);
    await syncCheck('wf-kf-ilan');
    const end=await pg.H.evaluate(({b,t})=>{
      const r=MP1Host.host.snapshot(),v=r.ok?StarsMP.validatePackage(JSON.stringify(r.pkg)):r;
      const packed=v.ok&&JSON.parse(v.pkg.save8).emps[b].wg[t]?.targets;
      return {stock:G.emps[b].res.etk,targets:G.emps[b].wg[t].targets,packed};
    },{b,t:fixture.target});
    assert.deepEqual(end.targets,targets);assert.deepEqual(end.packed,targets);
    assert.equal(fixture.stock-end.stock,quote.cost);
    assert.notEqual((await cmd('B',request)).status,'ok');
    rows.bulk={count:targets.length,cost:quote.cost,forgedRejected:true,staleRejected:true,once:true,package:true,originalVisible:fixture.originalVisible};
  });

};
