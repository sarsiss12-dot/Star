'use strict';
const assert=require('node:assert/strict');
const {runtime}=require('./helpers/runtime');
const root=process.env.STARS_ROOT;
const control=process.env.STARS_CONTROL_ROOT;
let pass=0,fail=0;
function test(name,fn){
  try{fn();console.log('PASS',name);pass++;}
  catch(e){console.error('FAIL',name,e.stack);fail++;}
}
function start(root,size,seed){
  const h=runtime({root});
  h.run(`resetSetupNaming();setupGame({...CFG,seed:${seed},size:${JSON.stringify(size)},aiCount:6});G.autoSave=false;`);
  return h;
}
function fixture(h,split){
  h.run(`
    var parent=G.emps[1], fallen=G.emps[2], crisis=G.emps[3], wild=G.emps.find(o=>o.wild);
    fallen.dead=true;crisis.crisisSide=true;
    var remote=G.sys.find(s=>s.owner<0&&!s.nest&&s.planets.some(p=>p.owner<0&&!p.col&&habOf(parent,p)>=40));
    doColonize(parent,remote,remote.planets.find(p=>p.owner<0&&!p.col&&habOf(parent,p)>=40));
    var junior=${split==='balkanize'?'balkanize(parent)':'(secede(parent,remote,remote.planets.find(p=>p.owner===parent.id)), G.emps.at(-1))'};
    var hands=[wild.id,crisis.id];
    var policy=()=>JSON.stringify(hands.map(id=>[
      junior.contact[id]??null,G.emps[id].contact[junior.id]??null,!!junior.war[id],!!G.emps[id].war[junior.id],
      junior.pact?.[id]??null,junior.embargo?.[id]??null,
      junior.overlord??null,junior.fed??null,G.p.rel[junior.id]??null
    ]));
    var seenBefore=policy();
  `);
}
for(const [size,seed,split] of [['orta',42,'balkanize'],['buyuk',123,'secede']]){
  test(`${size}/${seed} ${split}: iki eksik ilişki nötr tabandan sürüklenir, yetki eklenmez`,()=>{
    const h=start(root,size,seed);fixture(h,split);
    assert.equal(h.run('hands.every(id=>!Object.hasOwn(junior.rel,id))'),true);
    assert.equal(h.run('Object.hasOwn(junior.rel,fallen.id)'),false);
    assert.equal(h.run('junior.rel[parent.id]'),-75+(split==='secede'?5:0));
    h.run('aiTurn(junior)');
    assert.equal(h.run('hands.every(id=>junior.rel[id]===(RACES[junior.race].dip>.5?1.2:.3))'),true);
    assert.equal(h.run('policy()===seenBefore'),true);
    assert.equal(h.run('Object.hasOwn(junior.rel,fallen.id)'),false);
  });
}
test('K0 nötr girdiyle kıyas: gerçek AI turunun diğer Save8 alanları ve RNG eşit',()=>{
  const a=start(root,'orta',42);fixture(a,'balkanize');
  const b=start(control||root,'orta',42);fixture(b,'balkanize');
  b.run('for(const id of hands)junior.rel[id]=0;');
  for(const h of [a,b])h.run('aiTurn(junior)');
  assert.equal(a.run('RND_STATE'),b.run('RND_STATE'));
  assert.equal(a.run('serialize()'),b.run('serialize()'));
});
test('eski v8 null, eksik anahtar ve sayı olmayan slot: yalnız gerçek turda nötr sürüklenme',()=>{
  const h=start(root,'orta',42);fixture(h,'balkanize');
  const raw=h.run('serialize()');
  const state=JSON.parse(raw),last=state.emps.at(-1),[wild,crisis]=JSON.parse(h.run('JSON.stringify(hands)'));
  const oldId=last.id;
  for(const [value,array] of [[null,false],['NaN',false],['95',false],['TAŞMA',false],[undefined,false],[undefined,true]]){
    const old=JSON.parse(raw);
    if(array)old.emps[oldId].rel=[];
    old.emps[oldId].rel[wild]=value;
    delete old.emps[oldId].rel[crisis];
    const r=runtime({root});r.sb.old=JSON.stringify(old).replace('"TAŞMA"','1e309');
    assert.equal(r.run('deserialize(old)'),true);
    assert.equal(r.run('RND_STATE'),state.rs);
    assert.equal(r.run('JSON.stringify(G.p.res)'),JSON.stringify(state.emps[0].res));
    r.run(`var e=G.emps[${oldId}];aiTurn(e)`);
    assert.equal(r.run(`[${wild},${crisis}].every(id=>e.rel[id]===(RACES[e.race].dip>.5?1.2:.3))`),true);
    assert.equal(r.run(`[${wild},${crisis}].every(id=>!e.contact[id]&&!e.war[id]&&!e.pact?.[id])`),true);
  }
});
console.log(`GEÇEN: ${pass} KALAN: ${fail}`);
if(fail)process.exitCode=1;
