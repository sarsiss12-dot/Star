'use strict';

const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const { runtime } = require('./helpers/runtime');

const root = process.env.STARS_ROOT || path.resolve(__dirname, '..');
/* SAHA-MATERYAL-KABUL2: varsayılan ürünün yürürlükteki kuralı (v2: SAVAŞ-SİSTEM-V2, b3510cad — insan taraflı cephe yorgunlukla kapanmaz).
   'candidate' d9a3fdb9'un ara kuralıdır (iki taraf ≥%85 → kapanış) ve yalnız o tarihsel kökle (STARS_ROOT) koşulur. */
const mode = process.env.STARS_SAHA_MODE || 'v2';
const base = mode === 'baseline';
const technical = mode === 'technical';
const v2 = mode === 'v2' || technical;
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
  test('tek taraf %100 ve karşılıklı baskıda cephe kuralı, açık barışta tek kapanış',()=>{
    const h=world();
    h.run('declareWar(A,B);A.exh={1:0};B.exh={0:99.9};G.day=30;warExhTick();');
    const unilateral=json(h,'state(A,B)');
    assert.equal(unilateral.war,!base);
    if(!base)assert.equal(unilateral.exh[1],100);
    if(v2){
      h.run('A.exh[1]=30;G.day=45;warExhTick();');
      assert(h.run('A.war[1]&&B.war[0]'));
    }
    h.run('if(A.war[1]){A.exh[1]=85;G.day=60;warExhTick();G.day=90;warExhTick();}');
    const mutual=json(h,'state(A,B)');
    assert.equal(mutual.war,v2);
    assert.equal(mutual.fronts.length,1);
    assert.equal(mutual.fronts[0][2],v2?null:'exhaustion|actor:1');
    if(v2){
      h.run('A.exh[1]=100;G.day=120;warExhTick();');
      assert(h.run('A.war[1]&&B.war[0]'));
      assert(h.run('makePeace(A,B,"agreement",A.id)'));
      assert.equal(h.run('G.warLedger.fronts[0].endReason'),'agreement|actor:0');
    }
    console.log(JSON.stringify({unilateral,mutual}));
  });
  if(v2)test('uzak insan aktörü, iki cephe, ilk fetih ve aynı sistemi geri alma',()=>{
    const h=world();
    h.run(`C.ai=false;var f=open(C,B);open(C,D);C.exh={1:90,3:72};B.exh={2:100};G.day=60;warExhTick();
      var S=G.sys[B.home],U=G.sys.find(s=>s.owner<0&&s.planets.length),P=U.planets[0];
      territoryOwnerSet(U,B.id);territoryOwnerSet(P,B.id);
      P.col=JSON.parse(JSON.stringify(S.planets.find(p=>p.col&&p.owner===B.id).col));B.colonies.push({s:U.id,p:P.i});
      var before=C.exh[1];captureSystem(S,C.id,'conquest');
      var gained=C.exh[1],momentum=warMomentum(C,B);
      warLedgerCapture(S,null,B.id,C.id,true);var replay=C.exh[1];
      var peak=activeWarFatigue(C);C.war[B.id]=B.war[C.id]=false;
      var remaining=activeWarFatigue(C);C.war[D.id]=D.war[C.id]=false;`);
    const row=json(h,'({before,gained,momentum,replay,peak,remaining,hidden:activeWarFatigue(C)})');
    console.log(JSON.stringify(row));
    assert(row.gained<row.before&&row.momentum>0);
    assert.equal(row.replay,row.gained);
    assert.equal(row.peak,row.gained);
    assert(row.remaining>72&&row.remaining<row.peak);
    assert.equal(row.hidden,null);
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
  if(v2)test('açık cephe daveti Save8’de aynı kadroyu korur ve aynı gün değişen taraflarla ödeme yapmaz',()=>{
    const h=world();
    h.run(`B.res.ala=5000;B.res.etk=5000;var f=open(B,D);
      var raw={from:B.id,to:A.id,give:[{t:'res',r:'ala',v:50}],want:[{t:'warJoin',front:f.id,target:D.id}],born:G.day,expires:G.day+60};
      var pending=UI.aiOffer(raw);var w=serialize();if(!deserialize(w))throw Error('Save8');
      A=G.p;B=G.emps[1];C=G.emps[2];D=G.emps[3];
      var offer=G.inbox.find(it=>it.kind==='aideal')?.data,first=offer&&dealQuote(offer);
      open(C,D,B);var now=dealQuote(offer),rng=RND_STATE,cash=[A.res.ala,B.res.ala];
      var rejected=!executeDeal(offer)&&!A.war[D.id]&&RND_STATE===rng&&A.res.ala===cash[0]&&B.res.ala===cash[1];
      var revised=sealWarSupportOffer(raw),yes=executeDeal(revised),result=[A.res.ala-cash[0],B.res.ala-cash[1],!!A.war[D.id]];`);
    const row=json(h,'({pending,allowed:first?.ok,seal:offer?.want[0].roster,rejected,why:now.reasons,yes,result})');
    console.log(JSON.stringify(row));
    assert(row.pending&&row.allowed&&row.seal&&row.rejected);
    assert(row.why.some(s=>s.includes('yeni davet')));
    assert(row.yes);assert.deepEqual(row.result,[50,-50,true]);
  });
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
  test('AI güçlü sadakat, yetersiz teklif ve uygulanabilir kaynak karşılığı',()=>{
    const h=world();
    h.run(`for(const e of [A,B,C])for(const k of ['min','ene','ala','etk','yiy','tuk'])e.res[k]=5000;
      A.intel={1:3,2:3};C.intel={0:3,1:3};C.rel[A.id]=80;A.rel[C.id]=80;
      C.ally[B.id]=B.ally[C.id]=true;C.ethics.ahl=3;
      for(const s of G.sys)s.seen=G.emps.map(e=>e.id);
      var site=G.sys[B.home].lanes.map(id=>G.sys[id]).find(s=>s.owner<0);
      newFleet(C,site.id,Array.from({length:12},()=>({c:'kru'})));
      var p=warPrepareCreate(A,B.id,'boyun',{vtype:'akademik',war:'none'});
      var it={t:'warJoin',plan:p.id,target:B.id,breakAlly:true},pay=v=>({from:A.id,to:C.id,give:v?[{t:'res',r:'ala',v}]:[],want:[it],born:G.day,expires:G.day+60});
      C.rel[B.id]=90;var loyal=aiRespond(C,pay(2500));
      C.rel[B.id]=20;C.ethics.ahl=-3;var low=aiRespond(C,pay(0)),high=aiRespond(C,pay(2500));`);
    const row=json(h,'({loyal:[loyal.v,loyal.why],low:[low.v,low.why],high:[high.v,high.why],before:[A.res.ala,C.res.ala,!!C.ally[B.id]]})');
    console.log(JSON.stringify(row));
    assert.equal(row.loyal[0],'red');
    assert.match(row.loyal[1],/bağlı/);
    assert.equal(row.low[0],'karsi');
    assert.equal(row.high[0],'kabul');
    assert.deepEqual(row.before,[5000,5000,true]);
  });
  test('ayrılıkçıya doğrudan ilan, senyör izni ve Fetihle geri alma',()=>{
    const h=world();
    h.run(`var sys=G.sys.find(s=>s.owner===-1&&s.planets.length),p=sys.planets[0];
      territoryOwnerSet(sys,A.id);territoryOwnerSet(p,A.id);
      p.col=JSON.parse(JSON.stringify(G.sys[A.home].planets.find(p=>p.col&&p.owner===A.id).col));
      A.colonies.push({s:sys.id,p:p.i});
      var rebel=secede(A,sys,p),cb=casusBelliOf(A,rebel);
      var open0=warDeclarationAccess(A,rebel);
      A.overlord=D.id;vassalInstall(D,A,'haracguzar',vassalDefaultTerms('haracguzar'));
      var consent=warDeclarationAccess(A,rebel);
      D.war[rebel.id]=rebel.war[D.id]=true;
      var coordinated=warDeclarationAccess(A,rebel);
      delete A.overlord;delete A.vassalContract;
      var war=declareWar(A,rebel),front=warLedgerFind(A.id,rebel.id);
      captureSystem(sys,A.id,'conquest');
      var peace=makePeace(A,rebel,'agreement',0);`);
    assert.equal(h.run('open0.ok&&coordinated.ok&&war&&!!front&&peace'),true);
    assert.match(h.run('consent.why'),/senyör onayı/);
    assert.match(h.run('cb.n'),/Birleşme/);
    assert.equal(h.run('p.owner'),0);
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
if (tests.includes('muharebe')) {
  function duel(dt, seed, recover=false, cls='zir') {
    const h=world();
    h.sb.spec={dt,seed,cls};
    h.run(`G.day=5;var S=G.sys.find(s=>s.owner<0&&!s.ruin&&!s.nest&&!s.pulsar);S.built={};
      rndSeed(spec.seed);open(A,B);
      function force(e,c,w){const f=newFleet(e,S.id,[{c}]);while(fleetPower(f)<w)f.ships.push({c,h:1});return f;}
      var F=force(A,spec.cls,90000),H=force(B,'zir',114000),initial=[fleetPower(F),fleetPower(H)],fid=[F.id,H.id];
      function advance(seconds,offset=0){for(let k=1;k<=Math.round(seconds/spec.dt);k++){
        G.day=5+offset+k*spec.dt;dailyTick(spec.dt);
      }}
      function measure(){let f=warLedgerFind(0,1);return {rounds:f.metrics[0].rounds,lost:f.metrics.map(m=>m.shipsLost),
        powers:fid.map(id=>G.fleets.find(f=>f.id===id)).map(f=>f?fleetPower(f):0),rng:RND_STATE};}
      advance(1);var middle=measure(),wire=serialize();advance(7,1);var final=measure(),unbroken=serialize();`);
    if(recover){
      h.run('if(!deserialize(wire))throw Error("Save8");advance(7,1);var resumed=measure();');
      assert.deepEqual(json(h,'resumed'),json(h,'final'));
      assert.equal(h.run('serialize()===unbroken'),true,'kesintisiz ve yüklenmiş Save8');
    }
    return json(h,'({initial,middle,final})');
  }
  test('90k / 114k aynı oyun süresinde sık ve seyrek sürüş',()=>{
    for(const seed of [11,99,404]){
      const dense=duel(.05,seed),sparse=duel(.25,seed);
      console.log(JSON.stringify({seed,dense,sparse}));
      if(base)assert.notEqual(dense.middle.rounds,sparse.middle.rounds);
      else {
        assert.deepEqual(dense.middle,sparse.middle);
        assert.deepEqual(dense.final,sparse.final);
      }
    }
  });
  test('komşu hiper hattan takviye, gerçek hareket emri ve cepheye varış',()=>{
    const h=world();
    h.run(`G.day=5;
      const safe=s=>s.owner<0&&!s.nest&&!s.ruin&&!s.pulsar;
      var S=G.sys.filter(s=>safe(s)&&s.lanes.some(id=>safe(G.sys[id]))).sort((l,r)=>Math.min(...l.lanes.filter(id=>safe(G.sys[id])).map(id=>dist(l,G.sys[id])))-Math.min(...r.lanes.filter(id=>safe(G.sys[id])).map(id=>dist(r,G.sys[id]))))[0];
      var U=S.lanes.map(id=>G.sys[id]).filter(safe).sort((a,b)=>dist(S,a)-dist(S,b))[0];
      U.x=S.x+160;U.y=S.y;U.nebulaS=false;S.nebulaS=false;
      open(A,B);rndSeed(11);
      var ally=newFleet(A,S.id,Array.from({length:75},()=>({c:'zir'})));
      var enemy=newFleet(B,S.id,Array.from({length:95},()=>({c:'zir'})));
      var R=newFleet(A,U.id,Array.from({length:30},()=>({c:'kor'})));
      var ok=orderMove(R,S.id,false),arrival=null,foeEnd=null,bothAtArrival=false;
      for(let i=1;i<=240;i++){
        G.day=5+i*.05;dailyTick(.05);
        if(arrival===null&&R.sys===S.id){arrival=+(G.day-5).toFixed(2);bothAtArrival=G.fleets.includes(enemy)&&G.fleets.includes(ally);}
        if(foeEnd===null&&(!G.fleets.includes(enemy)||!G.fleets.includes(ally)))foeEnd=+(G.day-5).toFixed(2);
      }
    `);
    const row=json(h,'({ok,arrival,foeEnd,bothAtArrival,rounds:warLedgerFind(0,1).metrics[0].rounds,hop:Math.round(dist(U,S))})');
    console.log(JSON.stringify(row));
    assert(row.ok&&Number.isFinite(row.arrival));
    assert.equal(row.bothAtArrival,!base);
    if(base)assert(row.foeEnd<row.arrival);
  });
  test('muharebe ortasında Save8 ve RNG devamı',()=>{
    console.log(JSON.stringify(duel(.25,99,true)));
  });
  if(technical)test('351 birim uzaktaki müttefik kendi filosunu ortak cepheye taşır',()=>{
    const h=world();
    h.run(`G.day=5;var S=G.sys.find(s=>s.owner<0&&!s.nest&&!s.ruin&&!s.pulsar&&
        s.lanes.some(id=>G.sys[id].owner<0&&!G.sys[id].nest&&!G.sys[id].ruin));
      var U=S.lanes.map(id=>G.sys[id]).find(s=>s.owner<0&&!s.nest&&!s.ruin);
      U.x=S.x+351;U.y=S.y;U.nebulaS=false;S.nebulaS=false;
      A.ally[C.id]=C.ally[A.id]=true;
      var parent=open(A,B),join=open(C,B,A);
      rndSeed(23);
      var attackers=newFleet(A,S.id,Array.from({length:75},()=>({c:'zir'})));
      var defenders=newFleet(B,S.id,Array.from({length:95},()=>({c:'zir'})));
      var aid=newFleet(C,U.id,Array.from({length:30},()=>({c:'kor'})));
      var ordered=orderMove(aid,S.id,false),arrival=null,engaged=false;
      for(let i=0;i<160;i++){
        dayStep(.05);
        if(arrival===null&&aid.sys===S.id)arrival={day:+(G.day-5).toFixed(2),
          attackers:G.fleets.includes(attackers),defenders:G.fleets.includes(defenders)};
        if(arrival&&join.metrics.some(m=>m.rounds>0)){engaged=true;break;}
      }`);
    const result=json(h,'({ordered,arrival,engaged,campaign:parent.campaign===join.campaign,hops:dist(U,S)})');
    console.log(JSON.stringify(result));
    assert(result.ordered&&result.arrival?.attackers&&result.arrival.defenders);
    assert(result.engaged&&result.campaign);
    assert.equal(result.hops,351);
  });
  if(v2)test('büyük gerçek zafer yorgunluğu azaltır, aynı seferde tekrar azalmaz',()=>{
    const h=world();
    h.run(`G.day=5;var S=G.sys.find(s=>s.owner<0&&!s.nest&&!s.ruin&&!s.pulsar);S.built={};
      rndSeed(11);var f=open(A,B);A.exh={[B.id]:60};B.exh={[A.id]:0};
      newFleet(A,S.id,Array.from({length:95},()=>({c:'zir'})));
      newFleet(B,S.id,Array.from({length:22},()=>({c:'zir'})));
      for(let i=0;i<8&&!S.battleReport?.done;i++){G.day++;dailyTick(1);}
      var row={value:A.exh[B.id],day:G.day,loss:S.battleReport.lossValue,relieved:f.relief,winner:S.battleReport.winner};
      var again=warVictoryRelief(A.id,B.id,{a:A.id,lossValue:[0,20000]});
      var rng=RND_STATE,save=serialize();if(!deserialize(save))throw Error('Save8');
      var equal=save===serialize()&&rng===RND_STATE;
    `);
    const row=json(h,'({...row,again,equal})');console.log(JSON.stringify(row));
    assert(row.value<60&&row.winner===0&&row.loss[1]>=8000&&row.relieved.includes(row.day));
    assert.equal(row.again,0);assert(row.equal);
  });
}
if (tests.includes('filo')) {
  test('301, 500 ve 1000 şablon, Save8, birleşim ve güvenli adet doğrulaması',()=>{
    const h=world();
    h.run(`var F=newFleet(A,A.home,[{c:'kor'}]),H=newFleet(A,A.home,[{c:'kor'}]),fid=F.id;
      var valid=[301,500,1000].map(n=>setFleetTemplate(A,F,{kor:n},false).ok);
      var wrong=[-1,NaN,Infinity,2.5,Number.MAX_SAFE_INTEGER+1].map(n=>setFleetTemplate(A,F,{kor:n},false).ok);
      var overflow=validFleetTemplate({kor:Number.MAX_SAFE_INTEGER,muh:1});
      setFleetTemplate(A,H,{kor:300},false);var joined=mergeFleetInto(A,F,[H]);
      var rng=RND_STATE;if(!deserialize(serialize()))throw Error('Save8');
      F=G.fleets.find(f=>f.id===fid);`);
    if(base){assert.deepEqual(json(h,'valid'),[false,false,false]);return;}
    assert.deepEqual(json(h,'valid'),[true,true,true]);
    assert.deepEqual(json(h,'wrong'),[false,false,false,false,false]);
    assert.equal(h.run('overflow||!joined.ok||RND_STATE!==rng'),false);
    assert.equal(h.run('F.composition.counts.kor'),1300);
    assert.equal(h.run('F.ships.length'),2);
  });
  test('Nötroniyum platformu, sahiplik devri, teknoloji ve yıkım',()=>{
    const h=world();
    const modern=h.run("typeof restoreLegacyNeutron==='function'");
    const neutronDefense=modern?1200:v2?360:300;
    h.run(`G.cfg.strategic=true;A.techs.m_zirh2=true;B.techs.m_zirh2=true;
      var S=G.sys.find(s=>s.owner<0&&!s.ruin&&!s.nest);territoryOwnerSet(S,A.id);
      S.built={notron_kale:A.id};if(typeof restoreLegacyNeutron==='function')restoreLegacyNeutron(S);
      var own=[structDefense(S),orbitDefenseAlive(S,A.id),orbitDefenseAlive(S,B.id)];
      territoryOwnerSet(S,B.id);var transfer=[structDefense(S),orbitDefenseAlive(S,A.id),orbitDefenseAlive(S,B.id),S.neutron?.units.length?S.owner:S.built.notron_kale];
      delete B.techs.m_zirh2;var noTech=orbitDefenseAlive(S,B.id);
      B.techs.m_zirh2=true;var rng=RND_STATE,sid=S.id;if(!deserialize(serialize()))throw Error('Save8');
      S=G.sys[sid];var saved=structDefense(S);if(S.neutron)orbitalStructDamage(S,S.owner,saved);else delete S.built.notron_kale;var removed=structDefense(S);`);
    assert.deepEqual(json(h,'own'),[neutronDefense,neutronDefense,0]);
    assert.deepEqual(json(h,'transfer'),[neutronDefense,0,neutronDefense,1]);
    assert.equal(h.run('noTech'),0);
    assert.deepEqual(json(h,'[saved,removed,RND_STATE===rng]'),[neutronDefense,0,true]);
  });
  test('Nötroniyum üssü ve normal platformun muharebede verdiği hasar',()=>{
    const modern=world().run("typeof restoreLegacyNeutron==='function'");
    const neutronDefense=modern?1200:v2?360:300;
    const values=[];
    for(const key of ['platform','notron_kale']){
      const h=world();h.sb.key=key;
      h.run(`G.cfg.strategic=true;B.techs.m_zirh2=true;
        var S=G.sys.find(s=>s.owner<0&&!s.ruin&&!s.nest&&!s.pulsar);
        territoryOwnerSet(S,B.id);S.built={[key]:B.id};G.day=5;open(A,B);rndSeed(11);
        var f=newFleet(A,S.id,Array.from({length:6},()=>({c:'zir'})));
        var def=structDefense(S),orb=orbitDefenseAlive(S,B.id);
        var hull=f.ships.reduce((n,s)=>n+maxHull(s.c,A)*s.h,0),f0=warLedgerFind(0,1);G.day++;dailyTick(1);
        var result={def,orb,remaining:structDefense(S),orbitHit:S.battleReport.last.orbitHit?.[0]||0,hit:f0.metrics[0].damageTaken,
          hullLoss:hull-f.ships.reduce((n,s)=>n+maxHull(s.c,A)*s.h,0)};`);
      values.push({key,...json(h,'result')});
    }
    console.log(JSON.stringify(values));
    assert.deepEqual(values.map(v=>v.def),[220,neutronDefense]);
    assert.deepEqual(values.map(v=>v.orb),[220,neutronDefense]);
    assert(values[1].hit>values[0].hit);
    if(technical)assert.deepEqual(values.map(v=>[v.remaining,v.orbitHit]),[[0,110],[0,neutronDefense*.5]]);
    assert(values.every(v=>Math.abs(v.hullLoss-v.hit)<1e-8));
  });
  test('Hiperkalkan eşit alaşım ve filo sayısında normal ve pulsar muharebesi',()=>{
    const rows=[];
    for(const pulsar of [false,true])for(const cls of ['zir','hzir']){
      const h=world();h.sb.spec={pulsar,cls};
      h.run(`G.day=5;var S=G.sys.find(s=>s.owner<0&&!s.ruin&&!s.nest);S.built={};S.pulsar=spec.pulsar;
        rndSeed(11);var f=open(A,B);
        newFleet(A,S.id,Array.from({length:50},()=>({c:spec.cls})));
        newFleet(B,S.id,Array.from({length:50},()=>({c:'zir'})));
        var sh=sideStats(A,[G.fleets[0]],B,3).sh;
        for(let i=0;i<3;i++){G.day++;dailyTick(1);}`);
      rows.push({cls,pulsar,...json(h,'({sh,loss:f.metrics[0].shipsLost,damage:f.metrics[0].damageTaken})')});
    }
    console.log(JSON.stringify(rows));
    assert(rows[1].damage<rows[0].damage);
    assert.equal(rows[3].damage,rows[2].damage);
  });
}
if (tests.includes('saha')) {
  const saves=process.env.STARS_REAL_SAVES?.split(path.delimiter)||[];
  assert.equal(saves.length,2,'İki özel saha kaydının yerel yolunu verin');
  const days=Number(process.env.STARS_SAHA_DAYS||60);
  assert(Number.isInteger(days)&&days>=60&&days<=360);
  for(const [i,p] of saves.entries()) for(const foe of [1,3]) test('saha '+(i===0?'2240.08':'2263.02')+' hedef '+foe,()=>{
    const h=world();
    h.sb.raw=fs.readFileSync(p,'utf8');h.sb.foe=foe;h.sb.days=days;
    assert(h.run('deserialize(raw)'));
    const before=json(h,`({day:G.day,exh:[G.p.exh?.[foe]||0,G.emps[foe].exh?.[0]||0],
      gate:warDeclarationPreview(G.p,G.emps[foe],"fetih").blockers, rng:RND_STATE})`);
    const after=json(h,`(()=>{const start=G.day,O=G.emps[foe],ok=warDeclarationPreview(G.p,O,"fetih").ok&&declareWar(G.p,O);
      if(!ok)return {ok};const f=warLedgerFind(0,foe);
      for(let step=0;step<days*2&&G.p.war[foe];step++)dayStep(.5);
      return {ok,days:G.day-start,rounds:f.metrics[0].rounds,ships:f.metrics.map(m=>m.shipsLost),ended:f.endReason,exh:[G.p.exh?.[foe]||0,O.exh?.[0]||0],rng:RND_STATE};
    })()`);
    console.log(JSON.stringify({record:i,foe,before,after}));
    if(i===1)assert(after.ok,'2263.02 ilanı');
    else assert(!after.ok,'2240.08 senyör onayı engeli');
  });
}
if (tests.includes('devam')) {
  const saves=process.env.STARS_REAL_SAVES?.split(path.delimiter)||[];
  assert.equal(saves.length,2,'İki özel saha kaydının yerel yolunu verin');
  const pathOfDiff=(a,b,trail='$')=>{
    if(Object.is(a,b))return null;
    if(!a||!b||typeof a!=='object'||typeof b!=='object')return trail;
    for(const k of new Set([...Object.keys(a),...Object.keys(b)])){
      const difference=pathOfDiff(a[k],b[k],trail+'.'+k);
      if(difference)return difference;
    }
    return null;
  };
  const days=Number(process.env.STARS_REPLAY_DAYS||30);
  assert(Number.isInteger(days)&&days>=30&&days<=360);
  for(const [i,p] of saves.entries())test('aynı kayıttan '+days+' gün, kesintisiz / bir yükleme / iki yükleme '+(i===0?'2240.08':'2263.02'),()=>{
    const results=[];
    for(const reloads of [0,1,2]){
      const h=world();h.sb.raw=fs.readFileSync(p,'utf8');h.sb.reloads=reloads;h.sb.days=days;
      assert(h.run('deserialize(raw)'));
      h.run(`for(let i=0;i<days*2;i++){
        if(reloads>0&&i===Math.floor(days*2/3)||reloads>1&&i===Math.floor(days*4/3))if(!deserialize(serialize()))throw Error('Save8');
        dayStep(.5);
      }`);
      results.push({save:h.run('serialize()'),rng:h.run('RND_STATE')});
    }
    const replay=results.slice(1).map(r=>({same:r.save===results[0].save,rng:r.rng===results[0].rng,
      first:pathOfDiff(JSON.parse(results[0].save),JSON.parse(r.save))}));
    console.log(JSON.stringify({record:i,replay,rng:results.map(r=>r.rng)}));
    assert(replay.every(r=>r.same&&r.rng));
  });
}
console.log('GEÇEN:',pass,'KALAN:',fail);
process.exitCode=fail?1:0;
