'use strict';

const assert=require('node:assert/strict');
const fs=require('node:fs');
const {runtime}=require('../../tests/helpers/runtime');
const [root,input,openOut,war,queueOut]=process.argv.slice(2);
const h=runtime({root});
function load(file){
  h.sb.input=fs.readFileSync(file,'utf8');
  assert(h.run('deserialize(input)'));
}
load(input);
assert(h.run('!marketOpen()'), 'Yapay açık kolun aslı kapalı olmalı');
h.run(`
  if(!councilExists())foundCouncilByConvention();
  G.council.laws.borsaKur=true;
  marketInit();
`);
assert(h.run('marketOpen()'));
fs.writeFileSync(openOut,h.run('serialize()'));
load(war);
const state=JSON.parse(h.run(`
  var active=(G.warLedger?.fronts||[]).filter(f=>f.ended==null);
  if(!active.length)throw Error('Gerçek savaş girdisi gerekli');
  if(!councilExists())foundCouncilByConvention();
  var members=G.council.members.filter(id=>G.emps[id]?.ai&&!G.emps[id].dead&&!G.emps[id].wild&&
    !G.emps[id].crisisSide&&!isVassal(G.emps[id]));
  if(members.length<2)throw Error('Yoğun Konsey girdisi için iki uygun üye gerekli');
  var proposals=['arastirma','madenTekel','serbest','gocSerbest','sinirGuv','bilim','silahsiz','muhafiz','casusSeffaf','krizHazir'];
  var valid=proposals.filter(k=>openResolutions().includes(k)).slice(0,6);
  if(valid.length!==6)throw Error('Altı geçerli yasa gerekli');
  G.council.campaign=null;G.council.vote=null;G.council.firstLaw=null;G.council.voteIn=1;
  G.council.agenda=valid.map((key,i)=>({key,by:members[i%members.length],age:20-i,
    backers:[members[i%members.length],members[(i+1)%members.length]],target:null}));
  JSON.stringify({day:G.day,activeWars:active.length,queue:valid});
`));
fs.writeFileSync(queueOut,h.run('serialize()'));
console.log(JSON.stringify({artificialOpen:openOut,queue:state}));
