'use strict';

const assert = require('node:assert/strict');
const { createHash } = require('node:crypto');
const path = require('node:path');
const { runtime, cult, J } = require('../../tests/helpers/kultur-v3-fixture');
const { trade } = require('../../tests/helpers/kultur-v3-kalite1-fixture');
const { hd } = require('../../tests/helpers/kultur-v3-boyutsal1-fixture');
const root = path.resolve(__dirname, '../..');
const [kind = 'fixture', controlRoot, size = 'ulu', seed = '22', monthCount = '24', strategicMode = 'off'] = process.argv.slice(2);
const sha = data => createHash('sha256').update(data).digest('hex');

const runMonth = `
  for (let i = 0; i < 60; i++) {
    G.day += .5;
    dailyTick(.5);
    structTick(.5);
    colonyBuildTick(.5);
    autoExploreTick();
  }
  monthTick();
`;

function sample(h) {
  const result = J(h, `({
    month: G.memAge, day: G.day, rng: RND_STATE,
    states: G.emps.filter(e => e.ai && !e.dead && !e.wild && !e.crisisSide).map(e => ({
      id: e.id, k: e.culture?.k || 0, done: e.culture?.done || [],
      jobs: e.culture?.jobs?.length || 0, ops: e.culture?.ops?.length || 0,
    })),
    contracts: G.commerce?.contracts.filter(c => !Commerce.closed(c)).length || 0,
    convoys: G.commerce?.convoys.filter(v => !Commerce.terminal(v)).length || 0,
    portals: G.portals?.length || 0,
    saveIssue: cultureEnvelopeIssue(JSON.parse(serialize()))
  })`);
  result.save256 = sha(h.run('serialize()'));
  return result;
}

function campaign() {
  assert(controlRoot, 'Sabit #144 kontrol kökü gerekli');
  const settings = { size, aiCount: 11, seed: Number(seed), culture: false, strategic: strategicMode === 'on' };
  const original = runtime({ root: path.resolve(controlRoot) });
  original.run(`setupGame({...CFG, ...${JSON.stringify(settings)}}); G.autoSave=false; G.p.ai=true;`);
  const start = original.run('serialize()');
  function arm(source) {
    const h = runtime({ root: source });
    h.sb.AUDIT_START = start;
    assert.equal(h.run('deserialize(AUDIT_START)'), true);
    h.run('G.autoSave=false; G.p.ai=true;');
    return h;
  }
  const control = arm(path.resolve(controlRoot));
  const off = arm(root);
  const on = arm(root);
  on.run('G.cfg.culture=true;');
  const rows = [];
  for (let month = 0; month <= Number(monthCount); month++) {
    if (month) for (const h of [control, off, on]) h.run(runMonth);
    const [reference, closed, open] = [control, off, on].map(sample);
    assert.deepEqual(closed, reference, 'Kapalı aday ve sabit kontrol ay ' + month);
    assert.equal(closed.saveIssue, null);
    assert.equal(open.saveIssue, null);
    rows.push({ month, control: reference, off: closed, on: open });
  }
  return {
    settings, systems: control.run('G.sys.length'), months: Number(monthCount),
    canonicalStartSha256: sha(start), sourceBuild: off.run('BUILD_ID'), rows
  };
}

function fixture() {
  const concession = [false, true].flatMap(pact => [false, true].map(hasLease => {
    const h = trade(hasLease ? ['ET0'] : [], { pact });
    if (!hasLease) h.run('G.cfg.culture=false;');
    return { pact, hasLease, ...J(h, `(() => {
      const e = E.res.ene;
      if (${hasLease}) lease();
      const offer = deal(A,'min',20,'ene',10,0,3,3);
      const quote = dealQuote(offer);
      if (!quote.ok) return {quote: false, reason: quote.reasons[0], stock: E.res.ene-e};
      if (!executeDeal(offer)) throw Error('Kontrat');
      tick(90);
      const c = G.commerce.contracts[0];
      return {quote: true, concession: !!c.imt, delivered: c.delivered, energy: E.res.ene-e,
        minerals: E.res.min-5000, influence: E.res.etk-500, resourceTotal: [goods('min'),goods('ene')]};
    })()`) };
  }));

  const routes = [0, 1, 1.5, 2, 2.3].map(far => {
    const h = hd({far: far || .2});
    return { far: far || .2, ...J(h, `(() => {
      const f = {sys:0,ships:[{c:'kor'}]};
      const route = Commerce.route(E,A,0,3,{inFlight:true,volume:50});
      return { D: cultureWarpUnit(E), regularDays: route ? Commerce.pathDays(E,route,false) : null,
        cargoNormal: cultureHdPlan(E,0,3,'min',50), cargoRare: cultureHdPlan(E,0,3,'aet',50),
        quote: dealQuote(cargo('min',50)).ok, warp: [0,1,2].map(p=>cultureWarpPlan(E,f,3,p)),
        gate: cultureHdIssue(E,A,0,3), portalLegDays: 1 };
    })()`) };
  });

  const council = [false, true].flatMap(flag => [-2, 0].map(mil => {
    const h = trade(flag ? ['D0'] : []);
    return { flag, mil, ...J(h, `(() => {
      G.cfg.culture=${flag}; G.cfg.council='normal'; G.council=null;
      E.ethics.mil=${mil}; A.race=C.race='insan';
      E.contact={1:true,2:true}; E.war[1]=true; A.war[0]=true;
      const before = E.res.etk;
      const gate=canFoundCouncil(E), outcome=foundCouncil(E);
      return { gate, outcome, members: G.council?.members || [],
        price: before-E.res.etk, firstLaw: G.council?.firstLaw, councilCost: COUNCIL_COST };
    })()`) };
  }));

  const habitat = [false, true].map(ring => {
    const h = cult(ring ? 'IY3' : 'IY1');
    return { ring, ...J(h, `(() => {
      const s=G.sys[2], p=s.planets[0];
      p.col=null; p.owner=-1;
      if (!placeHabitat(E,s,p)) throw Error('Habitat');
      if (${ring}) put(2,'daire');
      return {population:p.col.pop,cap:cultureHabitatCap(E,p),place:cultureRing(E,p),
        habitat:s.planets.filter(x=>x.hab).length, shipOrSurfaceCost: structCost(E,'daire')};
    })()`) };
  });
  assert.equal(concession.filter(r=>r.quote).length,3);
  assert.equal(routes[3].quote,true);
  assert.equal(routes[4].quote,false);
  assert.deepEqual(council.map(c=>c.outcome.ok),[true,false,true,false]);
  assert.deepEqual(habitat.map(c=>c.cap),[5,10]);
  return { concession, routes, council, habitat };
}

function catalog() {
  const h = runtime();
  const result = J(h, `({
    build: BUILD_ID, issues: CULTURE_ISSUES,
    defaultFlag: CFG.culture ?? false,
    trees: CULTURE_TREES, specs: CULTURE_SPECS,
    nodes: CULTURE_NODES.map(n => ({
      ...n, live: CULTURE_LIVE[n.id] ?? null, locked: CULTURE_LOCKED[n.id] ?? null,
      strategic: CULTURE_STRATEGIC.includes(n.id),
      structures: Object.entries(STRUCTS).filter(([,s])=>s.culture===n.id)
        .map(([key,s])=>({key,name:s.n,cost:s.c,months:s.ay,net:s.g||{},target:s.on})),
      ships: Object.entries(SHIPS).filter(([,s])=>s.culture===n.id)
        .map(([key,s])=>({key,name:s.n,cost:s.cost,costOff:s.costOff??null,days:s.days,energy:s.up,alloys:s.upA??0,role:s.rol})),
      commands: Object.entries(CULTURE_OPS).filter(([,s])=>s.node===n.id)
        .map(([key,s])=>({key,name:s.n,description:s.d,cost:typeof s.cost==='function'?'dynamic':s.cost??null}))
    })),
    syntheses: CULTURE_SYNTHESES.map(n=>({...n,locked:CULTURE_LOCKED[n.id]??null})),
    locks: CULTURE_LOCKED
  })`);
  result.counts = {
    trees: Object.keys(result.trees).length, specs: Object.keys(result.specs).length,
    normal: result.nodes.filter(n => n.kind !== 'nihai').length,
    liveNormal: result.nodes.filter(n => n.kind !== 'nihai' && n.live).length,
    peaks: result.nodes.filter(n => n.kind === 'nihai').length,
    livePeaks: result.nodes.filter(n => n.kind === 'nihai' && n.live).length,
    synthesis: result.syntheses.length,
    liveStrategicOff: result.nodes.filter(n => n.live && !n.strategic).length
  };
  assert.deepEqual(result.issues, []);
  assert.deepEqual(result.counts, { trees: 6, specs: 13, normal: 64, liveNormal: 62, peaks: 13, livePeaks: 1,
    synthesis: 15, liveStrategicOff: 60 });
  return result;
}

function additionalFixtures() {
  const industry = [false, true].map(on => {
    const h = cult('EF2');
    return { on, ...J(h, `(() => {
      put(1,'modul_dokum'); G.cfg.culture=${on};
      const begin={...E.res};
      const res=op('parti',1,'ala');
      quiet(89.5); const early=E.res.ala-begin.ala;
      quiet(.5); const delivered=E.res.ala-begin.ala;
      quiet(90); const end=E.res.ala-begin.ala;
      return {res,early,delivered,end,mineral:E.res.min-begin.min,energy:E.res.ene-begin.ene,
        facility:STRUCTS.modul_dokum,alternative:{mine:BUILDINGS.maden,energy:BUILDINGS.santral,
          foundry:BUILDINGS.tersane||null}};
    })()`) };
  });

  const diplomacy = ['off', 'DA0', 'DH2'].flatMap(mode => [false,true].map(consent => {
    const h = cult(mode === 'off' ? 'DA0' : mode);
    return { mode, consent, ...J(h, `(() => {
      G.cfg.culture=${mode !== 'off'};
      const a=G.emps[1],b=G.emps[2];
      a.ai=false; b.ai=false;
      for(const src of [E,a,b])for(const dest of [E,a,b])if(src!==dest){
        src.contact[dest.id]=true; src.rel[dest.id]=50;
        src.war[dest.id]=false; src.ally[dest.id]=false;
      }
      E.intel={1:4,2:4}; E.intelP={1:100,2:100};
      a.war[2]=b.war[1]=true;
      a.warSince={2:G.day}; b.warSince={1:G.day};
      a.warDefense={2:{since:G.day,defensive:false}}; b.warDefense={1:{since:G.day,defensive:true}};
      warLedgerOpen(1,2,null);
      a.pact[2]=b.pact[1]=true; a.res.etk=b.res.etk=500;
      const before=E.res.etk;
      const result=${mode === 'DH2' ? "op('ultimatom',1,'pakt',2)" : "op('masa',1,2,'baris')"};
      const accepted = [];
      for (const actor of [a,b]) {
        const q=cultureAsks(actor)[0];
        if(q) accepted.push(cultureCommand(actor,'yanit',[q.by,q.u,${consent ? '1' : '0'}]).ok);
      }
      quiet(1);
      return {result,accepted,spent:before-E.res.etk, ended:!cultureWar(1,2),
        pact:!!a.pact[2], relation:a.rel[E.id], firstWar:!!E.war[1]};
    })()`) };
  }));
  assert.deepEqual(industry.map(i => i.delivered), [0,22]);
  assert.deepEqual(diplomacy.map(i => i.ended),[false,false,false,true,false,false]);
  return {industry,diplomacy};
}

const actions = { campaign, catalog, fixture: () => ({ ...fixture(), ...additionalFixtures() }) };
assert(Object.hasOwn(actions, kind), 'Geçerli kip: campaign, catalog, fixture');
console.log(JSON.stringify(actions[kind](), null, 2));
