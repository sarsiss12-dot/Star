'use strict';
/* SAVUNMA-BORSA-V1 · AI kalkan kararı (hedefli fikstür): haklı ve haksız koşul, enerji krizi, tehdit bitince kapatma; kalkanlı sistemde
   muharebe + yıkım + sahip değişimi. */
const assert=require('node:assert/strict');
const {runtime}=require('./helpers/runtime');
const h=runtime({root:process.env.STARS_ROOT}),J=s=>JSON.parse(h.run('JSON.stringify('+s+')'));
h.run(`setupGame({...CFG,size:'ulu',aiCount:9,seed:11,strategic:true,pirates:false,randomEvents:false});G.autoSave=false;
 var A=G.emps[1],B=G.p;A.contact[B.id]=B.contact[A.id]=true;
 var S=G.sys[A.home];Object.assign(A.techs,{f_kalkan1:true,m_zirh2:true});
 function rich(){Object.assign(A.res,{ene:4000,min:9000,ala:9000,yiy:900,tuk:900});A.inc.ene=60;delete A.crisis;delete A.shortage;}
 function kalkanSec(){return aiPickStruct(A,S);}
 rich();`);
const calm=J('kalkanSec()');
h.run(`if(!declareWar(B,A))throw Error('savaş');var X=newFleet(B,S.id,Array.from({length:8},()=>({c:'kru'})));updateVision();rich();`);
const threat=J('({t:aiDefenseThreat(A,S),k:kalkanSec()})');
h.run('A.res.ene=100;A.inc.ene=-5');const poor=J('kalkanSec()');
assert.notEqual(calm,'yorunge_kalkani');assert.ok(threat.t>150);assert.equal(threat.k,'yorunge_kalkani');assert.notEqual(poor,'yorunge_kalkani');
console.log('PASS AI kalkanı yalnız savaşta, gerçek tehditte ve enerjisi yeterken seçer',JSON.stringify({calm,threat,poor}));
h.run(`rich();S.cr=0;var ins=newFleet(A,S.id,[{c:'ins'}]);S.built=S.built||{};S.built.yorunge_kalkani=A.id;`);
const toggle=J(`(()=>{const out=[];const turn=()=>{aiTurn(A);return !!S.orbitalShieldOn;};
 rich();out.push(turn());A.res.ene=50;A.inc.ene=-20;out.push(turn());rich();out.push(turn());
 G.fleets=G.fleets.filter(f=>f!==X);updateVision();rich();out.push(turn());return out;})()`);
assert.deepEqual(toggle,[true,false,true,false]);
console.log('PASS AI kalkanı tehditte açar, enerji açığında ve tehdit bitince kapatır',JSON.stringify(toggle));
/* Muharebe → yıkım → fetih: kalkanlı sistemde enerji = emilen; platform tükenince ele geçirme kalkanı kapatır. */
const battle=J(`(()=>{A.res.neu=50;S.neutron=undefined;S.work=[];S.cr=0;for(const f of G.fleets.filter(f=>f.sys===S.id&&f.e!==A.id))f.ships=[];G.fleets=G.fleets.filter(f=>f.ships.length&&!(f.sys===S.id&&isArmed(f)));
 delete S.built.platform;const y=newFleet(A,S.id,[{c:'ins'}]);if(!startStruct(A,S,'notron_kale',y))throw Error('inşa '+structPlacementIssue(A,S,'notron_kale'));structTick(S.work.at(-1).left);
 G.fleets=G.fleets.filter(f=>f!==y);S.orbitalShieldOn=true;A.res.ene=1e6;const start=A.res.ene,power=neutronDefensePower(S);
 const Y=newFleet(B,S.id,Array.from({length:60},()=>({c:'zir'})));Y.stance='sal';let rounds=0,minE=start;
 while(neutronDefensePower(S)>0&&rounds++<400&&Y.ships.length){combatTick(.25);minE=Math.min(minE,A.res.ene);}
 const spent=start-A.res.ene,rep=(S.battle||S.br||{}),left=S.neutron?.units.length||0,alive=Y.ships.length;
 territoryOwnerSet(S,B.id);const eb=B.res.ene,off=!S.orbitalShieldOn;return {power,rounds,spent:Math.round(spent),minE,left,alive,off,owner:S.owner,same:B.res.ene===eb};})()`);
console.log(JSON.stringify(battle));
assert.equal(battle.power,3600);assert.ok(battle.spent>0&&battle.minE>=0);assert.equal(battle.left,0);assert.ok(battle.alive>0);assert.equal(battle.off,true);assert.equal(battle.owner,h.run('B.id'));
console.log('PASS kalkanlı platform gerçek muharebede yıkılır, enerji düşer, fetihte kalkan kapanır');
