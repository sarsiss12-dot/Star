'use strict';

const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const { runtime } = require('./helpers/runtime');

const root = process.env.STARS_ROOT || path.resolve(__dirname, '..');
const mode = process.env.STARS_SAHA_MODE || 'candidate';
const base = mode === 'baseline';
const tests = process.argv.slice(2);
let pass = 0, fail = 0;
function test(name, check) {
  try {
    check();
    pass++;
    console.log('PASS', name);
  } catch (err) {
    fail++;
    console.log('FAIL', name, err.stack);
  }
}
const json = (h, expr) => JSON.parse(h.run('JSON.stringify(' + expr + ')'));
function world() {
  const h = runtime({root});
  h.run(`setupGame({...CFG,seed:22,size:'orta',aiCount:5,pirates:false,randomEvents:false});
    var A=G.p,B=G.emps[1],C=G.emps[2],D=G.emps[3],E=G.emps[4];
    G.fleets=[];G.inbox=[];G.day=29.5;
    for(const e of [A,B,C,D,E]){e.civics=[];recalcMods(e);for(const o of [A,B,C,D,E])if(e!==o)e.contact[o.id]=true;}
    function dayStep(dt){const m=Math.floor(G.day/30);G.day+=dt;dailyTick(dt);structTick(dt);colonyBuildTick(dt);autoExploreTick();if(Math.floor(G.day/30)>m)monthTick();}
    function open(a,b,sponsor=null){a.war[b.id]=b.war[a.id]=true;return warLedgerOpen(a.id,b.id,sponsor&&{sponsor:sponsor.id,enemy:b.id,kind:'promise'});}
    function state(a,b){return {war:!!a.war[b.id],exh:[a.exh?.[b.id]||0,b.exh?.[a.id]||0],fronts:G.warLedger.fronts.map(f=>[f.id,f.ended,f.endReason])};}
  `);
  return h;
}
if (!tests.length || tests.includes('politika')) {
  test('tek taraf %100 ve oyuncu cephesi, karşılıklı baskıda tek kapanış',()=>{
    const h=world();
    h.run('declareWar(A,B);A.exh={1:0};B.exh={0:99.9};G.day=30;warExhTick();');
    const unilateral=json(h,'state(A,B)');
    assert.equal(unilateral.war,!base);
    if(!base)assert.equal(unilateral.exh[1],100);
    h.run('if(A.war[1]){A.exh[1]=85;G.day=60;warExhTick();G.day=90;warExhTick();}');
    const mutual=json(h,'state(A,B)');
    assert.equal(mutual.war,false);
    assert.equal(mutual.fronts.length,1);
    assert.equal(mutual.fronts[0][2],'exhaustion|actor:1');
    console.log(JSON.stringify({unilateral,mutual}));
  });
  test('AI–AI yorgunluğu ve bilinçli oyuncu barışı sonuç kaydına bir kez işlenir',()=>{
    const h=world();
    h.run('open(B,C);C.exh={1:100};G.day=30;warExhTick();declareWar(A,D);makePeace(A,D,"agreement",A.id);');
    assert.equal(h.run('!!B.war[2]||!!A.war[3]'),false);
    assert.deepEqual(json(h,'G.warLedger.fronts.map(x=>x.endReason)'),['exhaustion|actor:2','agreement|actor:0']);
  });
  test('açılış, sonradan katılan, ayrı barış, bağımsız cephe ve temas gizliliği',()=>{
    const h=world();
    h.run(`var f=open(A,B);open(C,B,A);open(D,A,B);G.day+=12;open(E,B,A);
      var all=warNewsReport(A,f.id);makePeace(A,D,"agreement",A.id);delete A.contact[E.id];
      open(C,D);var before=serialize(),rng=RND_STATE,done=warNewsReport(A,f.id);`);
    assert.equal(h.run('before===serialize()&&rng===RND_STATE'),true);
    if(!base){
      const all=json(h,'all'), done=json(h,'done');
      const ids=rows=>rows.map(x=>x.id).sort((a,b)=>a-b);
      assert.deepEqual(ids(all.openingParticipants),[0,1,2,3]);
      assert.deepEqual(ids(all.activeParticipants),[0,1,2,3,4]);
      assert.deepEqual(ids(done.activeParticipants),[0,1,2]);
      assert.deepEqual(ids(done.participants),[0,1,2,3]);
      assert(!done.fronts.some(x=>x.sides.includes(4)||x.sides.includes(3)));
    }
  });
}
if (tests.includes('saha')) {
  const saves=process.env.STARS_REAL_SAVES?.split(path.delimiter)||[];
  assert.equal(saves.length,2,'İki özel saha kaydının yerel yolunu verin');
  for(const [i,p] of saves.entries()) for(const foe of [1,3]) test('saha '+(i===0?'2240.08':'2263.02')+' hedef '+foe,()=>{
    const h=world();
    h.sb.raw=fs.readFileSync(p,'utf8'); h.sb.foe=foe;
    assert(h.run('deserialize(raw)'));
    const before=json(h,`({day:G.day,exh:[G.p.exh?.[foe]||0,G.emps[foe].exh?.[0]||0],
      gate:warDeclarationPreview(G.p,G.emps[foe],"fetih").blockers, rng:RND_STATE})`);
    const after=json(h,`(()=>{const start=G.day,O=G.emps[foe],ok=warDeclarationPreview(G.p,O,"fetih").ok&&declareWar(G.p,O);
      if(!ok)return {ok};const f=warLedgerFind(0,foe);
      for(let step=0;step<120&&G.p.war[foe];step++)dayStep(.5);
      return {ok,days:G.day-start,rounds:f.metrics[0].rounds,ships:f.metrics.map(m=>m.shipsLost),ended:f.endReason,exh:[G.p.exh?.[foe]||0,O.exh?.[0]||0],rng:RND_STATE};
    })()`);
    console.log(JSON.stringify({record:i,foe,before,after}));
    if(i===1)assert(after.ok,'2263.02 ilanı');
  });
}
console.log('GEÇEN:',pass,'KALAN:',fail);
process.exitCode=fail?1:0;
