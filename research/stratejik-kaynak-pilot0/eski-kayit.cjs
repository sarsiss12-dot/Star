'use strict';

const assert=require('node:assert/strict');
const fs=require('node:fs');
const path=require('node:path');
const {createHash}=require('node:crypto');
const {fresh}=require('../../tests/helpers/dispatch-fixture');
const {setup}=require('../../tests/helpers/96a-fixture');
const {strategicCorridor}=require('../../tests/helpers/stratejik-kaynak-pilot.cjs');

const sha=s=>createHash('sha256').update(s).digest('hex');
const [candidate,...baselines]=process.argv.slice(2).map(p=>path.resolve(p));
const J=(h,code)=>JSON.parse(h.run(`JSON.stringify(${code})`));

const outputs=[];
for(const root of baselines){
  const old=fresh(0,root);
  old.run(setup);
  assert(old.run('sign()'));
  old.run('advanceCargo(2)');
  old.sb.RAND=n=>Buffer.alloc(n,1).toString('hex');
  old.run(fs.readFileSync(path.join(root,'research/mp0/mp-core.js'),'utf8'));
  const raw=J(old,`StarsMP.createHost({roomId:'legacy',random:RAND,send(){},kick(){}}).snapshot()`);
  assert(raw.ok);

  const h=fresh(0,candidate);
  h.sb.PKG=raw.pkg;
  h.run(fs.readFileSync(path.join(candidate,'research/mp0/mp-core.js'),'utf8'));
  assert(h.run('StarsMP.validatePackage(PKG).ok'),h.run('JSON.stringify(StarsMP.validatePackage(PKG))'));
  assert(h.run('deserialize(PKG.save8)'));
  assert.equal(h.run('JSON.stringify(G.commerce)'),old.run('JSON.stringify(G.commerce)'));
  assert.equal(h.run('RND_STATE'),old.run('RND_STATE'));
  assert(h.run(`!G.cfg.strategic&&G.emps.every(e=>!Object.hasOwn(e.res,'nul')&&!Object.hasOwn(e.res,'aet'))`));
  assert(h.run('StarsMP.loadWorld(PKG).ok'));
  const end=`for(let i=0;i<100;i++){G.day+=.5;Commerce.tick(.5);}`;
  h.run(end);old.run(end);
  assert.equal(h.run('JSON.stringify(G.commerce)'),old.run('JSON.stringify(G.commerce)'));
  assert.equal(h.run('RND_STATE'),old.run('RND_STATE'));
  outputs.push({build:raw.pkg.build,saveSha256:sha(raw.pkg.save8),packSha256:sha(JSON.stringify(raw.pkg)),
    rng:h.run('RND_STATE'),receipts:J(h,'G.commerce.convoys.map(v=>({resource:v.r,amount:v.delivered,receipt:v.receipt}))')});
}
const pilot=fresh(0,candidate);
pilot.run(strategicCorridor);
pilot.run(`seller.techs.m_nullit=true;
  for(let i=0;i<4;i++)strategicExtraction(seller);
  if(!executeDeal({from:seller.id,to:buyer.id,give:[{t:'cargo',r:'nul',v:4}],want:[]}))throw Error('Stratejik sefer kurulamadı');
  sailHalf(6);`);
assert(pilot.run('G.commerce.convoys[0].loaded===4&&G.commerce.convoys[0].receipt===null'));
const old=fresh(0,baselines.at(-1));
old.sb.pilotSave=pilot.run('serialize()');
const before=old.run('serialize()');
const resumed=old.run('deserialize(pilotSave)');
assert.equal(resumed,false);
const downgrade={build:outputs.at(-1).build,resumed,reason:J(old,'saveLoadReject()'),worldSame:old.run('serialize()')===before};
assert(downgrade.worldSame);
console.log(JSON.stringify({upgrade:outputs,downgrade},null,2));
