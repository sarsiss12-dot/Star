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
if (tests.includes('diplomasi')) {
  test('yasal ittifak sonlandırma taahhüdü Save8 sonrası yalnız son ilanda bir kez uygulanır',()=>{
    const h=world();
    h.run(`A.intel={[B.id]:3,[C.id]:3};C.ai=false;
      C.ally[B.id]=B.ally[C.id]=true;
      A.res.ala=10000;A.res.etk=10000;
      var p=warPrepareCreate(A,B.id,'boyun',{vtype:'akademik',war:'none'});
      var answer=warCoalitionInvite(A,p.id,[{member:C.id,breakAlly:true,give:[{t:'res',r:'ala',v:100}]}],{human(m,o){globalThis.inv=o;return {ok:true}}});`);
    assert.equal(h.run('p.ok'),true,h.run('JSON.stringify(p)'));
    assert.equal(h.run('answer.results[0].result'),'pending',h.run('JSON.stringify(answer)'));
    h.run('var res=A.res.ala,cr=C.res.ala,yes=executeDeal(inv);');
    assert.equal(h.run('yes&&C.ally[1]&&A.res.ala===res&&!C.war[1]'),true);
    h.run(`var v8=serialize();if(!deserialize(v8))throw Error('Save8');A=G.p;B=G.emps[1];C=G.emps[2];
      var q=warCoalitionQuote(A,p.id),retry=warPrepareLaunch(A,p.id,q.stamp,'partial');`);
    assert.equal(h.run('retry.ok'),true,h.run('JSON.stringify([q,retry])'));
    assert.deepEqual(json(h,'[!!C.ally[B.id],!!C.war[B.id],A.res.ala-res,C.res.ala-cr]'),[false,true,-100,100]);
    assert.equal(h.run("warPrepareLaunch(A,p.id,q.stamp,'partial').ok"),false);
  });
  test('koruma ve saldırmazlık fesih teklifiyle aşılamaz',()=>{
    const h=world();
    h.run(`A.intel={[B.id]:3,[C.id]:3};C.ally[B.id]=B.ally[C.id]=true;
      var probe={draft:true,target:B.id,breakAlly:true};C.nap={[B.id]:G.day+30};
      var nap=warSupportGate(C,A,probe);delete C.nap[B.id];C.overlord=B.id;
      var sovereign=warSupportGate(C,A,probe);`);
    assert.equal(h.run('nap.ok||sovereign.ok'),false);
    assert.match(h.run('nap.why'),/saldırmazlık/);
  });
  test('bilinen askerî sınır, ters yönde izin, açılan izin ve görünmeyen engel',()=>{
    const h=world();
    h.run(`for(const s of G.sys){s.lanes=[];s.owner=-1;delete s.built;}
      var X=G.sys[0],Y=G.sys[1],Z=G.sys[2],U=G.sys[3];
      X.lanes=[1];Y.lanes=[0,2];Z.lanes=[1];U.lanes=[];
      X.owner=Z.owner=A.id;Y.owner=B.id;
      for(const s of [X,Y,Z])s.seen=[A.id];
      var f=newFleet(A,X.id,[{c:'kor'}]);
      A.passage={[B.id]:true};B.passage={};var block=shipmentRouteBlocker(A,f,Z.id,false);
      var before=findPathAllowed(A,f,X.id,Z.id);
      B.passage[A.id]=true;var legal=findPathAllowed(A,f,X.id,Z.id);delete B.passage[A.id];
      X.lanes.push(U.id);U.lanes=[X.id,Z.id];Z.lanes.push(U.id);U.seen=[A.id];
      var alternate=findPathAllowed(A,f,X.id,Z.id);X.lanes=[1];Y.seen=[];
      var hidden=shipmentRouteBlocker(A,f,Z.id,false);`);
    assert.equal(h.run('before===null&&block.includes(Y.name)'),true);
    assert.deepEqual(json(h,'legal'),[1,2]);
    assert.deepEqual(json(h,'alternate'),[3,2]);
    assert.equal(h.run('!hidden.includes(Y.name)'),true);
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
