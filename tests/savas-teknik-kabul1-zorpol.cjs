'use strict';

const assert = require('node:assert/strict');
const { createHash } = require('node:crypto');
const fs = require('node:fs');
const path = require('node:path');
const { runtime } = require('./helpers/runtime');

const root = process.env.STARS_ROOT || path.resolve(__dirname, '..');
const input = fs.readFileSync(process.argv[2], 'utf8');
const hash = data => createHash('sha256').update(data).digest('hex');
assert.equal(hash(input), '475b2308d6c81435de039ac4689e7f560b891a3f550c71efa459b7f661b835c6');
const days = Number(process.env.ZORPOL_DAYS || 30);
assert(Number.isInteger(days)&&days>=1&&days<=60);
const arms = process.argv.slice(3);
for (const arm of arms.length ? arms : ['.05','.25','r','r2','unarmed-orbit']){
  const dt = arm.trim() === '.05' ? .05 : .25;
  const h = runtime({root});
  h.sb.raw = input;
  assert(h.run('deserialize(raw)'));
  h.run(`var Z=84, watch=new Set([1,1271]), trace=[], now=0;
    function live(){return G.fleets.filter(f=>f.sys===Z);}
    function fleet(f){return {id:f.id,sys:f.sys,ships:f.ships.length,ready:f.ships.filter(s=>SHIPS[s.c].dmg>0).length,
      h:f.ships.reduce((sum,s)=>sum+maxHull(s.c,G.emps[f.e])*s.h,0),c:f.combat,p:f.path?.length||0,
      classes:f.ships.reduce((counts,s)=>(counts[s.c]=(counts[s.c]||0)+1,counts),{}),
      moving:!!f.mv,order:f.ord?.t??f.ord?.kind??f.ord?.k??null,supply:f.supply??null,repair:f.repairing||0};}
    function snapshot(){
      const s=G.sys[Z],r=s.battleReport,F=live();
      const front=warLedgerFind(0,3), metrics=front?.metrics?.[front.sides.indexOf(0)];
      return {day:G.day,owner:s.owner,def:sysDefense(s),orbit:orbitDefenseAlive(s,s.owner),
        platform:s.built?.platform??null,colonies:s.planets.filter(p=>p.col).length,range:s.cr,
        all:F.length,locked:F.filter(f=>f.combat>0).length,watch:G.fleets.filter(f=>watch.has(f.id)).map(fleet),
        report:r?[r.a,r.b,r.rounds,r.done,r.winner,r.last?.ready,r.last?.dealt]:null,
        mine:battleReportForPlayer(s)?.active??null,rng:RND_STATE,
        ledger:metrics?{rounds:metrics.rounds,hull:metrics.damageTaken,lost:metrics.shipsLost}:null};
    }
    var originalRound=battleRound;
    battleRound=function(s,a,fa,b,fb,def,band,x){
      if(s.id!==Z)return originalRound.apply(this,arguments);
      const pre=[fa.reduce((n,f)=>n+f.ships.length,0),fb.reduce((n,f)=>n+f.ships.length,0)];
      const combatA=fa.some(f=>watch.has(f.id)),combatB=fb.some(f=>watch.has(f.id));
      const orbit=[orbitDefenseAlive(s,a),orbitDefenseAlive(s,b)];
      originalRound.apply(this,arguments);
      const r=s.battleReport;
      trace.push({at:now,a,b,w:[combatA,combatB],pre,orbit,band,
        actual:r?.last?.dealt,ready:r?.last?.ready,
        platformOwner:s.built?.platform??null,orbitHit:r?.last?.orbitHit??null,orbitLeft:r?.last?.orbitLeft??null,owner:s.owner});
    };
    function step(dt){
      const m=Math.floor(G.day/30);G.day+=dt;dailyTick(dt);structTick(dt);
      colonyBuildTick(dt);autoExploreTick();if(Math.floor(G.day/30)>m)monthTick();
    }
  `);
  if (arm==='unarmed-orbit') h.run('delete G.sys[Z].built.platform; G.sys[Z].def=sysDefense(G.sys[Z]);');
  // İlk tur 0,25 adımının içinde sonuçlanır. Aktif saha görüntüsü,
  // ilk adımdan önce ayrıca bir ve iki kez gerçek Save8'den açılır.
  const reloadsAtStart=arm==='active-r2'?2:arm==='active-r'?1:0;
  for(let i=0;i<reloadsAtStart;i++)assert(h.run('deserialize(serialize())'));
  const snapshots = [];
  const start = performance.now();
  for (let i=0; i<=Math.round(days/dt); i++) {
    const elapsed = Number((i*dt).toFixed(4));
    if ([0, 1, 5, 10, 30, days].includes(elapsed)) {
      snapshots.push(JSON.parse(h.run('JSON.stringify(snapshot())')));
    }
    if (i === Math.round(days/dt)) break;
    h.sb.now = elapsed + dt;
    h.run(`step(${dt})`);
    if ((['r','r2'].includes(arm)&&elapsed+dt===5) || (arm==='r2'&&elapsed+dt===15)) {
      assert(h.run('deserialize(serialize())'));
    }
  }
  const rng = h.run('RND_STATE');
  const endHash = hash(h.run('serialize()'));
  console.log(JSON.stringify({arm:arm.trim(),dt,days,reloadsAtStart,ms:Math.round(performance.now()-start),
    snapshots,rounds:JSON.parse(h.run('JSON.stringify(trace)')),rng,endHash}));
}
