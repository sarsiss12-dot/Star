'use strict';

const assert=require('node:assert/strict');

module.exports=async ({test,pg,metrics,wait,tap,settle,cmd,lanes})=>{
  const H=pg.H;
  const [b,c]=await Promise.all([pg.B,pg.C].map(p=>p.evaluate(()=>MP1Join.empireId)));
  const proof=metrics.corridor={};
  await test('KT1 Çevrimdışı insanın gerçek onayı beklenir ve üçüncü el canlı görüş açılmaz',async()=>{
    const {system,a}=metrics.contactSensors.fixture;
    const {id:direct,etki}=await H.evaluate(({a,b,c,system})=>{
      MP1Host.host.local({kind:'speed',value:0});
      const provider=G.emps[b],recipient=G.emps[c];
      provider.contact[c]=recipient.contact[b]=true;
      provider.rel[c]=recipient.rel[b]=75;
      const choices=G.sys.filter(s=>s.id!==system&&s.owner<0&&
        !nativeSensorVision(recipient).has(s.id)&&!nativeSensorVision(provider).has(s.id)&&!s.lanes.includes(system));
      if(!choices.length)throw Error('Yalıtılmış gözlem bölgesi yok');
      const own=choices[0];
      newFleet(provider,own.id,[{c:'bil'}],'Doğrudan paylaşım kanıtı');
      if(!provider.visionFrom?.[a]||nativeSensorVision(provider).has(system))throw Error('Üçüncü el görüş ön koşulu');
      MP1Host.host.publish();
      return {id:own.id,etki:provider.res.etk};
    },{a,b,c,system});
    await lanes.C.down();
    try{
      const sent=await cmd('B',{kind:'offer',to:c,give:[{t:'intel'}],want:[]});
      assert.equal(sent.status,'ok');
      proof.before=await H.evaluate(({b,c})=>({
        has:!!G.emps[c].visionFrom?.[b],etki:G.emps[b].res.etk,
        pending:MP1Host.host.dip.offers.findLast(o=>o.from===b&&o.to===c&&o.status==='pending')?.id
      }),{b,c});
      assert(!proof.before.has&&proof.before.pending);
      assert.equal(proof.before.etki,etki);
    }finally{await lanes.C.up();}
    const id=proof.before.pending;
    await wait(pg.C,id=>{
      MP71Dip.tick();
      return DiplomaticInbox.state().records.some(r=>r.mp===id&&r.status==='pending');
    },id);
    await pg.C.evaluate(id=>ArchiveUI.record(DiplomaticInbox.state().records.find(r=>r.mp===id).id),id);
    await tap(pg.C,'#inboxYes');
    await wait(H,id=>MP1Host.host.dip.offers.some(o=>o.id===id&&o.status==='accepted'),id);
    assert.equal(await H.evaluate(id=>G.emps[id].res.etk,b),etki-45);
    await settle('koridor-sensor');
    await wait(pg.C,id=>pVis(G.sys[id]),direct);
    assert.equal(await pg.C.evaluate(id=>pVis(G.sys[id])||pSeen(G.sys[id]),system),false);
    proof.scope={direct,protected:system};
  });

  await test('KT2 Ücretli AI kargosu hostta fiziksel teslim edilir, iki misafire özel bedel ve kargo gitmez',async()=>{
    proof.cargo=await H.evaluate(({b,c})=>{
      const [buyer,seller]=G.emps.filter(e=>e.ai&&!e.dead&&!e.wild&&!e.crisisSide&&!isPurifier(e)).slice(-2);
      const systems=G.sys.filter(s=>s.owner<0&&!s.ruin&&!s.nest&&s.planets.length&&!s.planets.some(p=>p.col)).slice(0,4);
      if(!seller||systems.length!==4)throw Error('Pazar oluşturulamadı');
      const ids=new Set(systems.map(s=>s.id)),tpl=G.sys.flatMap(s=>s.planets).find(p=>p.col).col;
      for(const s of G.sys)s.lanes=s.lanes.filter(id=>!ids.has(id));
      for(const [i,s] of systems.entries()){
        s.lanes=[];s.cr=0;s.nebulaS=false;s.x=-20000+i*90;s.y=-20000;
        s.seen=[buyer.id,seller.id];s.surv=[buyer.id,seller.id];delete s.nativeChart;
        if(i){systems[i-1].lanes.push(s.id);s.lanes.push(systems[i-1].id);}
      }
      function port(e,s){
        const p=s.planets[0];p.owner=s.owner=e.id;p.col=JSON.parse(JSON.stringify(tpl));
        p.col.e=e.id;p.col.b={liman:1};p.col.q=[];p.col.pop=30;e.colonies=[{s:s.id,p:0}];
      }
      port(seller,systems[0]);port(buyer,systems[3]);
      for(const [e,other] of [[buyer,seller],[seller,buyer]]){
        e.race='insan';e.contact={[other.id]:true};e.war={};e.embargo={};e.pact={};e.aiTalk={};
        e.rel[other.id]=90;(e.intel||={})[other.id]=3;
        for(const r of Commerce.resources)e.res[r]=0;
      }
      buyer.res.yiy=18;buyer.res.etk=550;buyer.inc={yiy:-18,etk:20};
      seller.res.yiy=600;seller.res.etk=40;seller.inc={yiy:24,etk:1};
      if(!executeDeal({from:buyer.id,to:seller.id,give:[{t:'pact'}],want:[]}))throw Error('Pakt açılamadı');
      const month=Math.floor(G.day/30);
      for(const e of G.emps)if(e.id!==buyer.id&&e.id!==seller.id)Commerce.state().aiAt[e.id]=month;
      delete Commerce.state().aiAt[buyer.id];delete Commerce.state().aiAt[seller.id];
      const stocks=()=>[buyer.res.yiy,seller.res.yiy,buyer.res.etk,seller.res.etk];
      const before=stocks();
      Commerce.aiTick();
      const loaded=stocks();
      const contract=Commerce.state().contracts.find(k=>k.once&&k.a===buyer.id&&k.b===seller.id);
      if(!contract)throw Error('AI ücretli kargo imzalamadı');
      for(let i=0;i<46;i++){G.day+=.5;Commerce.tick(.5);}
      const receipts=Commerce.state().convoys.filter(v=>v.contract===contract.id).map(v=>[v.receipt,v.delivered,v.status]);
      const after=stocks();
      MP1Host.host.publish();
      return {id:contract.id,before,loaded,after,receipts,
        leaks:[b,c].map(id=>StarsMirror.build(id).commerce.contracts.some(k=>k.id===contract.id))};
    },{b,c});
    const {id,before,loaded,after,receipts,leaks}=proof.cargo;
    assert.deepEqual(leaks,[false,false]);
    assert.equal(receipts.length,1);
    const [receipt,amount,status]=receipts[0],payment=before[2]-loaded[2];
    assert(receipt>0&&amount>0&&payment>0&&status==='delivered');
    assert.deepEqual(loaded,[before[0],before[1]-amount,before[2]-payment,before[3]+payment]);
    assert.deepEqual(after,[before[0]+amount,before[1]-amount,before[2]-payment,before[3]+payment]);
    await settle('koridor-odeme');
    for(const page of [pg.B,pg.C])assert.equal(await page.evaluate(id=>G.commerce.contracts.some(e=>e.id===id),id),false);
  });
};
