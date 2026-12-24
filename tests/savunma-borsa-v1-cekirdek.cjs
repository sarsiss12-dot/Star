'use strict';

const assert=require('node:assert/strict');
const {readFileSync}=require('node:fs');
const {runtime}=require('./helpers/runtime');
const h=runtime();
const measure=source=>JSON.parse(h.run('JSON.stringify(('+source+'))'));
const close=(a,b)=>assert(Math.abs(a-b)<1e-7, a+' ≠ '+b);

h.run(`setupGame({...CFG,size:'ulu',aiCount:9,seed:11,strategic:true,pirates:false,randomEvents:false});
  var E=G.emps[0], F=G.emps[1], S=G.sys[E.home], T=G.sys[F.home];
  E.techs.m_zirh2=F.techs.m_zirh2=true; E.techs.f_kalkan1=F.techs.f_kalkan1=true;
  E.res.neu=10000; E.res.min=100000; E.res.ala=100000;
  var builder=newFleet(E,S.id,[{c:'ins'}]), builder2=newFleet(E,S.id,[{c:'ins'}]);
  function build(kind,f=builder){
    if(!startStruct(E,S,kind,f))throw Error('İnşa başlamadı: '+kind);
    structTick(S.work.at(-1).left);
  }
  function restore(){
    if(!deserialize(serialize()))throw Error('Save8: '+JSON.stringify(saveLoadReject()));
    E=G.emps[0];F=G.emps[1];S=G.sys[E.home];T=G.sys[F.home];
  }`);

const queue=measure(`(()=>{
  const initial=neutronDefensePower(S),cost=structCost(E,'notron_kale'), before=E.res.neu;
  const a=startStruct(E,S,'notron_kale',builder),duplicate=startStruct(E,S,'notron_kale',builder);
  const b=startStruct(E,S,'notron_kale',builder2);
  const n=S.work.length;
  structTick(S.work[0].left);
  const counts=[S.neutron.units.length];
  for(let i=2;i<130;i++){build('notron_kale');if(i===9||i===99||i===129)counts.push(S.neutron.units.length);}
  return {a,b,duplicate,n,initial,spent:before-E.res.neu,cost:cost.neu,counts,power:neutronDefensePower(S),
    unique:new Set(S.neutron.units.map(u=>u.id)).size,busy:builder.building??null,busy2:builder2.building??null};
})()`);
assert.deepEqual(queue,{a:true,b:true,duplicate:false,n:2,initial:0,spent:130*queue.cost,cost:queue.cost,counts:[2,10,100,130],power:468000,unique:130,busy:null,busy2:null});
console.log('PASS kuyruk, ayrı iki gemi, 0/2/10/100/130 platform ve birer ödeme',JSON.stringify(queue));

const shield=measure(`(()=>{
  const original=E.res.ene;
  build('yorunge_kalkani');structTick(.25);
  const start=S.neutron.units[0].damage, off=orbitalStructDamage(S,E.id,100);
  const foreign=setOrbitalShield(F,S,true), applied=setOrbitalShield(E,S,true);
  E.res.ene=300;const on=orbitalStructDamage(S,E.id,100),budget=E.res.ene;
  E.res.ene=20;const partly=orbitalStructDamage(S,E.id,100);
  const empty=orbitalStructDamage(S,E.id,100);
  const ids=S.neutron.units.slice(0,2).map(u=>u.id);
  const hull=maxHull('kor',E),fleet=newFleet(E,S.id,[{c:'kor'}]);
  E.res.ene=40;const hit=applyDamage(E,[fleet],100,F,S);
  const ally=newFleet(F,S.id,[{c:'kor'}]),allyHit=applyDamage(F,[ally],100,E,S);
  return {original,start,off:off.damage,foreign,applied,on:on.damage,budget,partly:partly.damage,empty:empty.damage,
    pct:1-fleet.ships[0].h,hull,ship:hit.damage,shipAbsorption:hit.absorbed,ally:allyHit.absorbed||0,ids};
})()`);
assert.deepEqual([shield.start,shield.foreign,shield.applied,shield.ids.join(',')],[0,false,true,'1,2']);
assert.deepEqual([shield.off,shield.on,shield.budget,shield.partly,shield.empty],[100,70,270,80,100]);
close(shield.pct*shield.hull,70);close(shield.ship,70);close(shield.shipAbsorption,30);
assert.equal(shield.ally,0);
console.log('PASS kalkan kapalı/tam/kısmi/enerjisiz, kendi gemisi ve yabancı gemi',JSON.stringify(shield));

const overkill=measure(`(()=>{
  E.res.ene=500;S.neutron.units[0].damage=1790;
  const fleet=newFleet(E,S.id,[{c:'kor',h:.01}]), hull=maxHull('kor',E)*fleet.ships[0].h;
  const out=applyDamage(E,[fleet],1000,F,S);
  const hit=orbitalStructDamage(S,E.id,40), damageNext=S.neutron.units[0].damage;
  return {ship:out.damage,shipAbsorption:out.absorbed,hull,structure:hit.damage,structureAbsorption:hit.absorbed,
    damageNext,remaining:E.res.ene,first:S.neutron.units[0].id};
})()`);
close(overkill.ship,overkill.hull);close(overkill.shipAbsorption,overkill.hull*.3/.7);
close(overkill.structure,28);close(overkill.structureAbsorption,12);close(overkill.damageNext,18);
assert.equal(overkill.first,2);
console.log('PASS fazla ateş, tek enerji ve ayrı hasar alan ikinci platform',JSON.stringify(overkill));

const saved=h.run('serialize()'),rng=h.run('RND_STATE');
h.run('restore()');assert.equal(h.run('serialize()'),saved);assert.equal(h.run('RND_STATE'),rng);
h.run('restore()');assert.equal(h.run('serialize()'),saved);assert.equal(h.run('RND_STATE'),rng);
const bad=JSON.parse(saved), site=bad.emps[0].home;
bad.sys[site].nd.units[1].id=bad.sys[site].nd.units[0].id;
h.sb.bad=JSON.stringify(bad);
assert.equal(h.run('deserialize(bad)'),false);assert.equal(h.run('serialize()'),saved);
console.log('PASS hasarlı Save8 R/R2, mükerrer yapı kimliğinde atomik ret');

const capture=measure(`(()=>{
  const spent=E.res.ene, count=S.neutron.units.length, damage=S.neutron.units[0].damage;
  territoryOwnerSet(S,F.id);
  const before=F.res.ene,off=orbitalStructDamage(S,F.id,100),denied=setOrbitalShield(E,S,true);
  const after=F.res.ene,retained=S.neutron.units[0].damage-damage;
  return {count,spent,oldStock:E.res.ene,before,after,denied,off:off.damage,retained,power:neutronDefensePower(S)};
})()`);
assert.equal(capture.oldStock,capture.spent);assert.equal(capture.before,capture.after);
assert.equal(capture.denied,false);assert.equal(capture.off,100);assert.equal(capture.retained,100);
assert.equal(capture.power,capture.count*3600);
console.log('PASS sahip değişiminde kalkan kapanır ve hasar korunur',JSON.stringify(capture));

const old=JSON.parse(saved);
delete old.sys[site].nd;
old.sys[site].b.notron_kale=0;
const row=old.simulation.systems.find(s=>s.i===site)||{i:site};
if(!old.simulation.systems.includes(row))old.simulation.systems.push(row);
row.od={notron_kale:90};
h.sb.old=JSON.stringify(old);
assert.equal(h.run('deserialize(old)'),true);
const migration=measure(`(()=>{const s=G.sys[${site}];return [s.neutron.units,s.neutron.next,Object.hasOwn(s.built,'notron_kale'),neutronDefensePower(s)];})()`);
assert.deepEqual(migration,[[{id:1,damage:900}],2,false,3600]);
console.log('PASS eski %50 hasarlı platform tek kanonik örneğe göçer',JSON.stringify(migration));

h.run(readFileSync(require.resolve('../research/mp6/mirror.js'),'utf8'));
const mirror=measure(`(()=>{
  const s=G.sys[G.p.home],other=s.id===G.emps[1].home?2:1;
  const owner=StarsMirror.build(0,{cosmeticSeed:13}).sys[s.id];
  const foreign=StarsMirror.build(other,{cosmeticSeed:13}).sys[s.id];
  return {own:owner.nd?.units.length??0,foreign:'nd'in foreign,foreignShield:'es'in foreign};
})()`);
assert.deepEqual(mirror,{own:1,foreign:false,foreignShield:false});
console.log('PASS ayna sahibin hasarlı platformunu verir ve yabancı ayrıntısını saklar',JSON.stringify(mirror));
