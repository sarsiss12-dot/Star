'use strict';
// E4: Reddedilen eski veya bozuk zarf çalışan dünyaya dokunmamalı.
const assert=require('node:assert/strict');
const {runtime}=require('../../tests/helpers/runtime');
const root=process.argv[2];
const h=runtime({root});
h.run("setupGame({...CFG,seed:42,size:'orta',aiCount:6,strategic:true});G.autoSave=false;");
const before=h.run('serialize()'),rng=h.run('RND_STATE');
const cases=[
  ['geçersiz sistem sahibi','system',d=>{d.sys[1].o=999;}],
  ['normal stok null','empire',d=>{d.emps[0].res.ene=null;}],
  ['stratejik stok negatif','empire',d=>{d.emps[0].res.nul=-1;}],
  ['stratejik stok sayı sınırı','empire',d=>{d.emps[0].res.nul=Number.MAX_SAFE_INTEGER+1;}],
  ['stratejik stok metin','empire',d=>{d.emps[0].res.nul='4';}],
  ['sahte stratejik yatak','strategicDeposit',d=>{d.sys.find(s=>s.p.length).p[0].strategic='uydurma';}]
];
for(const [label,code,edit] of cases){
  const d=JSON.parse(before);
  edit(d);
  h.sb.input=JSON.stringify(d);
  assert.equal(h.run('deserialize(input)'),false,label);
  assert.equal(h.run('saveLoadReject().code'),code,label);
  assert.equal(h.run('serialize()'),before,label);
  assert.equal(h.run('RND_STATE'),rng,label);
  console.log('PASS',label,code,'Save8 ve RNG aynı');
}
console.log(`GEÇEN: ${cases.length} KALAN: 0`);
