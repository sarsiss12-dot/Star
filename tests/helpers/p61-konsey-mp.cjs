'use strict';

const assert = require('node:assert/strict');

module.exports = async ({test,pg,metrics,wait,tap,settle,cmd,shot,lanes}) => {
  const {H,B,C} = pg;
  const ids = await Promise.all([B,C].map(p => p.evaluate(() => MP1Join.empireId)));
  await test('CB1 geçersiz kampanya yerine üç ay hazırlık alan borsa oyu üç insanı bekler',async () => {
    metrics.p61 = await H.evaluate(([b,c]) => {
      MP1Host.host.local({kind:'speed',value:0});
      const humans = [0,b,c];
      const supporters = G.emps.filter(e => e.ai && !e.dead && !e.wild && !e.crisisSide).slice(0,2);
      const members = [...humans,...supporters.map(e => e.id)];
      for(const id of members){
        const e = G.emps[id], s = G.sys[e.home], pl = s.planets.find(p => p.col&&p.owner===id);
        if (!pl) throw Error('Başkent limanı fikstürü yok');
        pl.col.b.liman = 1;
        for(const mid of members){
          G.emps[mid].contact[id] = true;
          (G.emps[mid].intel ||= {})[id] = 3;
          if(!s.seen.includes(mid))s.seen.push(mid);
          if(!s.surv.includes(mid))s.surv.push(mid);
        }
      }
      for(const e of supporters){e.res.ala = 0;e.inc.ala = -30;}
      /* KÜLTÜR-V3-KALİTE.1A: insan kurucu üyelik için kongre çağrısını kabul etmeli */
      councilCallOpen(-1,humans,3600);
      for(const id of humans)if(!councilInviteReply(G.emps[id],-1,true).ok)throw Error('Davet kabul edilmedi');
      if (!foundCouncilByConvention()) throw Error('Konsey kurulmadı');
      const senate = G.council;
      senate.members = members;
      senate.firstLaw = null;senate.laws.ticaretStd = true;
      senate.agenda = [{key:'borsaKur',by:supporters[0].id,backers:supporters.map(e=>e.id),age:22,target:null}];
      const target = supporters[0];
      target.threat=100;
      prepareCouncilVote();
      if(senate.campaign?.key !== 'parya')throw Error('Beklenen parya kampanyası açılmadı');
      target.threat=0;
      for(let m=0;m<3;m++){G.day+=30;councilTick();}
      if(senate.vote)throw Error('Geçersizleşen parya yerine borsa erken oylanıyor');
      if(senate.campaign?.key !== 'borsaKur')throw Error('Beklenen kampanya açılmadı');
      const before = {key:senate.campaign.key,left:senate.campaign.left,open:marketOpen()};
      for(let m=0;m<3;m++){G.day+=30;councilTick();}
      MP1Host.host.publish();
      return {before,token:councilVoteToken(senate.vote),humans,
        vote:{key:senate.vote.key,yes:senate.vote.yes,no:senate.vote.no}};
    },ids);
    const {before,vote,humans} = metrics.p61;
    assert.deepEqual(before,{key:'borsaKur',left:3,open:false});
    assert.equal(vote.key,'borsaKur');
    for(const id of humans)assert(!vote.yes.includes(id)&&!vote.no.includes(id));
    await settle('p61-oy-acildi');
    for(const p of [B,C])await wait(p,() => G.council.vote?.key==='borsaKur'&&!marketOpen());
    assert.notEqual((await cmd('C',{kind:'councilVote',token:'bayat:oy',yes:true})).status,'ok');
  });
  await test('CB2 gerçek dokunmalar farklı oy verir; son host kararı tek borsa yasasını uygular',async () => {
    assert(metrics.p61, 'CB1 kampanyası kurulmalı');
    async function clickVote(page,yes){
      await page.evaluate(() => {UI.closeModal();UI.openCouncil();});
      const selector = '#diploPane [data-a="cnc'+(yes?'Yes':'No')+'"]';
      await wait(page,selector => document.querySelector(selector),selector);
      await tap(page,selector);
    }
    await clickVote(B,true);
    await wait(H,b => G.council.vote?.yes.includes(b),ids[0]);
    await lanes.B.down();
    try{
      await wait(B,() => MP1Join.ws?.readyState !== WebSocket.OPEN);
      const retained = await H.evaluate(b => G.council.vote?.yes.filter(id=>id===b).length,ids[0]);
      assert.equal(retained,1,'bağlantı kesilince host tek oyu korur');
    }finally{
      await lanes.B.up();
    }
    await wait(B,b => MP1Join.ws?.readyState===WebSocket.OPEN&&MP1Join.empireId===b&&
      G.council.vote?.key==='borsaKur',ids[0]);
    await settle('p62-misafir-geri-dondu');
    await clickVote(C,false);
    await wait(H,c => G.council.vote?.no.includes(c),ids[1]);
    assert(await H.evaluate(() => !!G.council.vote&&!marketOpen()));
    await clickVote(H,true);
    await wait(H,() => G.council.lastVote?.key==='borsaKur'&&marketOpen());
    const verdict = await H.evaluate(() => G.council.lastVote);
    assert(verdict.yes.includes(0)&&verdict.yes.includes(ids[0])&&verdict.no.includes(ids[1]));
    assert.equal(verdict.passed,true);
    await settle('p61-borsa-acik');
    for(const [name,p] of [['B',B],['C',C]]){
      await wait(p,key => G.council.lastVote?.eventKey===key&&marketOpen(),verdict.eventKey);
      assert.deepEqual(await p.evaluate(() => G.council.lastVote.weight),verdict.weight);
      await shot(p,'p61-borsa-'+name);
    }
    assert.notEqual((await cmd('B',{kind:'councilVote',token:metrics.p61.token,yes:true})).status,'ok');
    metrics.p61.result = verdict;
  });
};
