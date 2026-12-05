'use strict';
const assert = require('node:assert/strict');

function seedBoard(viewers) {
  const sellers = G.emps.filter(e=>e.ai&&!e.dead&&!e.wild&&!e.crisisSide).slice(0,5);
  if(sellers.length!==5)throw Error('Beş sentetik ilan sahibi gerekli');
  G.council = {name:'Sentetik Konsey', founder:0, president:0, members:G.emps.filter(e=>!e.wild).map(e=>e.id),
    laws:{borsaKur:true}, targeted:{}, treasury:0, terms:{}, voteIn:12, vote:null, dead:false};
  marketInit();
  for(const [i,s] of sellers.entries()){
    const c=s.colonies[0];
    G.sys[c.s].planets[c.p].col.b.liman=1;
    Object.assign(s.res,{min:500,ene:500,etk:400});
    for(const id of viewers){
      const viewer=G.emps[id];
      viewer.contact[s.id]=s.contact[id]=i<4;
      viewer.war[s.id]=s.war[id]=false;
    }
    const posted=Commerce.boardPost(s,{side:i%2?'buy':'sell',r:'min',v:20,
      mode:i<2?'once':'monthly',every:30,months:12,days:180,price:{r:'ene',v:15}});
    if(!posted.ok)throw Error(posted.why);
  }
  Commerce.boardTick();
  return {raw:G.market.board.list.map(L=>L.id), viewer:viewers.map(id=>Commerce.boardView(G.emps[id]).map(L=>L.id))};
}
function boardLayers() {
  return {filter:UI.boardUi().filter,tab:UI.boardUi().tab,rows:UI.boardRows().map(L=>L.id),
    cards:[...document.querySelectorAll('#diploPane .mktRow')].map(el=>+el.dataset.id),
    text:document.querySelector('#diploPane .dpBody')?.textContent.slice(-550)};
}

async function boardFilters(page,tap,baseline) {
  await page.evaluate(()=>{
    UI.closeModal();
    UI.boardUi().tab='list';
    UI.boardUi().filter='eski-kategori';
    UI.openMarket();
  });
  const stale=await page.evaluate(boardLayers);
  assert.equal(stale.rows.length,4);
  assert.equal(stale.cards.length,baseline?0:4);
  const filters={};
  for(const key of ['all','sell','buy','once','monthly']){
    await tap(page,`#diploPane [data-a="mktSel"][data-x="filter:${key}"]`);
    filters[key]=await page.evaluate(boardLayers);
    assert.equal(filters[key].cards.length,key==='all'?4:2);
  }
  return {stale,filters};
}

function boardTransition({index,viewer,action}) {
  const L=G.market.board.list[index],seller=G.emps[L.by];
  if(action==='contact')seller.contact[viewer]=false;
  if(action==='expire')L.until=G.day;
  if(action==='dead')seller.dead=true;
  if(action==='close')G.council.laws.borsaKur=false;
  if(action==='restore'){
    const save=serialize();
    if(!deserialize(save))throw Error('Sentetik borsa Save8 yüklenemedi');
    return {same:JSON.parse(serialize()).rs===JSON.parse(save).rs,ids:Commerce.boardView(G.p).map(L=>L.id)};
  }
  if(typeof MP1Host!=='undefined'&&MP1Host.started)MP1Host.host.publish();
  UI.openMarket();
  return Commerce.boardView(G.emps[viewer]).map(L=>L.id);
}

async function multiplayer({test,pg,metrics,wait,tap,lanes}) {
  await test('TI1 sentetik dört AI ilanı host ve iki ayrı misafir',async()=>{
    const {H,B,C}=pg;
    const ids=[0,await B.evaluate(()=>MP1Join.empireId),await C.evaluate(()=>MP1Join.empireId)];
    const fixture=await H.evaluate(seedBoard,ids);
    assert.equal(fixture.raw.length,5);
    assert.deepEqual(fixture.viewer,[fixture.raw.slice(0,4),fixture.raw.slice(0,4),fixture.raw.slice(0,4)]);
    await H.evaluate(()=>MP1Host.host.publish());
    for(const page of [B,C])await wait(page,()=>UI.boardRows().length===4);
    const baseline=process.env.TIG_BASELINE==='1';
    metrics.tig={fixture,host:await boardFilters(H,tap,baseline),guestB:await boardFilters(B,tap,baseline),guestC:await boardFilters(C,tap,baseline)};
    if(baseline)return;
    for(const page of [H,B,C])await tap(page,'#diploPane [data-a="mktSel"][data-x="filter:all"]');
    await lanes.B.down();
    try{
      await wait(B,()=>/MP senkronu bekleniyor/.test(document.getElementById('diploPane').textContent));
      assert.equal((await B.evaluate(boardLayers)).cards.length,0);
      assert.equal((await C.evaluate(boardLayers)).cards.length,4);
      await H.evaluate(boardTransition,{index:0,viewer:ids[1],action:'contact'});
    }finally{await lanes.B.up();}
    await wait(B,()=>MP1Join.hostOnline&&document.querySelectorAll('#diploPane .mktRow').length===3);
    const trace=[{action:'rejoin-contact',counts:[4,3,4],rawB:await B.evaluate(()=>MP1Join.game.view.mkt.board.map(L=>L.id))}];
    assert.ok(!trace[0].rawB.includes(fixture.raw[0])&&!trace[0].rawB.includes(fixture.raw[4]));
    for(const [index,action,counts] of [[1,'expire',[3,2,3]],[2,'dead',[2,1,2]],[3,'close',[0,0,0]]]){
      await H.evaluate(boardTransition,{index,viewer:ids[1],action});
      for(const [i,page] of [H,B,C].entries())await wait(page,n=>document.querySelectorAll('#diploPane .mktRow').length===n,counts[i]);
      const rawB=await B.evaluate(()=>MP1Join.game.view.mkt.board?.map(L=>L.id)||[]);
      const rawC=await C.evaluate(()=>MP1Join.game.view.mkt.board?.map(L=>L.id)||[]);
      assert.equal(rawB.length,counts[1]);assert.equal(rawC.length,counts[2]);
      assert.ok(!rawB.includes(fixture.raw[0]),'Teması kopan satır host paketinde yok');
      assert.ok(!rawB.includes(fixture.raw[4])&&!rawC.includes(fixture.raw[4]),'Temassız satır yok');
      trace.push({action,counts,rawB,rawC});
    }
    metrics.tig.transitions=trace;
  });
}
module.exports={seedBoard,boardFilters,boardTransition,multiplayer};
