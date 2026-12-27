'use strict';
/* KÜLTÜR-V3-KALİTE.1 — ticaret dünyası: E (0) kiracı, A (1) ev sahibi, C (2) üçüncü devlet. Hat 0-1-2-3-4-5; limanlar 0 (E), 3 (A), 5 (C).
   Genel ticaret anlaşması YOK; stoklar ve limanlar açık durum fikstürüdür. */
const {cargoWorld}=require('./96a-fixture'),{STEP}=require('./kultur-v3-fixture');
const trade=(ids=['ET0'],{pact=false}={})=>{const h=cargoWorld();h.run(STEP+`
 port(G.emps[2],5);for(let i=3;i<5;i++){G.sys[i].lanes.push(i+1);G.sys[i+1].lanes.push(i);}
 var E=G.p,A=G.emps[1],C=G.emps[2];G.cfg.culture=true;G.autoSave=false;E.home=0;
 for(const o of [E,A,C]){o.ai=false;o.pact={};o.portTransit={};Object.assign(o.res,{min:5000,ene:5000,ala:5000,yiy:5000,tuk:5000,etk:500});for(const x of [E,A,C])if(x!==o)o.rel[x.id]=20;}
 for(const s of [0,3,5])G.sys[s].planets[0].col.b.liman=3;
 ${pact?'E.pact[1]=A.pact[0]=E.pact[2]=C.pact[0]=true;':''}
 function same(f){const a=serialize(),r=RND_STATE,x=f();if(serialize()!==a||RND_STATE!==r)throw Error('ret durumu değiştirdi');if(x.ok)throw Error('kabul edildi');return x.why;}
 function op(k,...a){return cultureCommand(E,k,a);}function must(k,...a){const r=op(k,...a);if(!r.ok)throw Error(k+': '+r.why);return r;}
 function chain(id){const c=CULTURE_BY_ID.get(id);for(const r of c.req)chain(r);const s=cultureState(E);if(s.done.includes(id))return;s.in+=c.k;s.out+=c.k;s.done.push(id);}
 function spent(f){const a={...E.res},r=f();if(!r.ok)throw Error(r.why);const o={};for(const k in a)if(a[k]!==E.res[k])o[k]=a[k]-E.res[k];return o;}
 function yes(o=A,v=1){const q=cultureAsks(o)[0];return cultureCommand(o,'yanit',[q.by,q.u,v]);}
 function tick(n){for(let i=0;i<n;i++){advanceCargo(1);cultureTick(1);}}
 function round(){const s=serialize(),i=cultureEnvelopeIssue(JSON.parse(s));if(i)throw Error(i);return s;}
 function deal(o,r,v,j,m,own=0,far=o.home,months=3){const f=(r,v,source,target)=>({t:'freight',r,v,source,target,every:30,months});return cultureOffer(E,o,[f(r,v,own,far)],[f(j,m,far,own)]);}
 var SHIP=newFleet(E,3,[{c:'tem',h:1}],'Temsilci'),SHIP2=newFleet(E,5,[{c:'tem',h:1}],'Temsilci 2');
 function lease(ship=SHIP,o=A,p=10){must('temsil',ship.id,0,p);const r=yes(o);if(!r.ok)throw Error(r.why);return cultureOps(E,'kira').find(w=>w.e===o.id);}
 function goods(r){return total(r)+cultureOps(E,'araci').reduce((n,w)=>n+(w.r===r?w.d:0),0);}
 for(const id of ${JSON.stringify(ids)})chain(id);`);return h;};
module.exports={trade};
