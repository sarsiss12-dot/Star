'use strict';
const assert=require('node:assert/strict');
const {runtime}=require('./helpers/runtime');

const h=runtime();
h.run(`setupGame({...CFG,seed:11,size:'ulu',aiCount:9,pirates:false,randomEvents:false,strategic:true});
  var A=G.p,B=G.emps[1],H=G.sys[A.home],X=G.sys[B.home];
  var cells=[];
  for(const race of Object.keys(RACES)){
    const actor={...A,race,techs:{...A.techs,t_habitat:true}};
    for(const [kind,cat] of Object.entries(PLANETS)){
      const p={t:kind,owner:-1},validColony=canColonize(actor,H,p),validSite=habitatSiteOk(actor,H,p);
      cells.push({race,kind,group:cat.k,colony:validColony,site:validSite,
        newHabitat:canHabitat(actor,H,p),foreign:canColonize(actor,X,p)});
    }
  }
  var P=H.planets.find(p=>p.col&&p.owner===A.id);
  var Q=H.planets.find(p=>!p.col&&p.owner<0);
  if(!Q){Q={...P,i:H.planets.length,owner:-1};delete Q.col;H.planets.push(Q);}
  Q.t='gaz';Q.strategic='aet';
  View.selSys=H;
  UI._hideLockedConstruction=true;
  var noHab=UI.p_sistem();
  UI._hideLockedConstruction=false;
  var showHab=UI.p_sistem();
  var locked=showHab.includes('data-hab="locked"')&&!noHab.includes('data-hab="locked"');
  var label=showHab.includes('340')&&showHab.includes('90');
  A.techs.t_habitat=true;A.res.min=10000;A.res.ala=10000;
  var pre=serialize(),rng=RND_STATE;
  var hiddenGate=!buildHabitat(A,H,Q)&&serialize()===pre&&RND_STATE===rng;
  var underTech=buildingSiteIssue(A,P,'aether_reaktor');
  const current={...P.col.b};
  P.col.b={santral:1};P.col.q=[];
  var price=buildingCost(A,'santral'),before={...A.res};
  var paid=queueBuilding(A,H,P,'santral');
  var delta=Object.keys(price).every(k=>before[k]-A.res[k]===price[k]);
  colonyBuildTick(P.col.q[0].left);
  var done=P.col.b.santral===2;
  A.res.min=0;UI._hideLockedConstruction=true;
  var affordable=UI.p_sistem();
  var stock=affordable.includes('Mineral yetersiz')||affordable.includes('Maden yetersiz');
  P.col.b.santral=colonySlots(P.col,A,P);var full=buildingQueueIssue(A,P,'lab');
  var demolition=UI.p_sistem().includes('data-a="demolish"');P.col.b=current; 
  var rights={locked,label,hiddenGate,underTech:!!underTech,paid,delta,done,stock,full,demolition,
    wrongActor:!queueBuilding(B,H,P,'santral'),priceHabitat:BUILDINGS.habitat.c};
`);
const result=JSON.parse(h.run('JSON.stringify({cells,rights})'));
assert.equal(result.cells.length,h.run('Object.keys(RACES).length*Object.keys(PLANETS).length'));
assert(result.cells.every(r=>!r.newHabitat&&!r.foreign));
assert(result.cells.every(r=>r.site===(r.group!=='hab'&&r.group!=='ast')));
for(const key of ['locked','label','hiddenGate','underTech','paid','delta','done','stock','demolition','wrongActor']){
  assert.equal(result.rights[key],true,key);
}
assert.match(result.rights.full,/Boş yapı yuvası/);
assert.deepEqual(result.rights.priceHabitat,{min:340,ala:90});
console.log(JSON.stringify(result));
