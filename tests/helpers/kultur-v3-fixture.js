'use strict';
/* KÜLTÜR-V3 paketlerinin ortak kontrollü dünyası: devlet 0 (E) insan, A = devlet 1; ids ve önkoşulları ödenmiş sayılır. */
const assert=require('node:assert/strict');
const {runtime}=require('./runtime'),{world,harness}=require('./95e-fixture');
const J=(h,x)=>JSON.parse(h.run('JSON.stringify('+x+')'));
const STEP=`function step(n){for(let m=0;m<n;m++){const k=Math.floor(G.day/30);let g=0;while(Math.floor(G.day/30)<=k&&g++<400){G.day+=.5;dailyTick(.5);structTick(.5);colonyBuildTick(.5);if(Math.floor(G.day/30)>k)monthTick();}}}
function days(n){for(let i=0;i<n*2;i++){G.day+=.5;dailyTick(.5);structTick(.5);}}
function quiet(n){for(let i=0;i<n*2;i++){G.day+=.5;cultureTick(.5);}}`;
const LIB=`G.cfg.culture=true;G.autoSave=false;E.ai=false;E.home=0;builder.path=[];var A=G.emps[1];Object.assign(E.res,{min:50000,ene:50000,ala:50000,yiy:50000,tuk:50000,etk:5000,ara:0});
 function give(k,e=E){const s=cultureState(e);s.k+=k;s.in+=k;}
 function chain(id,e=E){const c=CULTURE_BY_ID.get(id);for(const r of c.req)chain(r,e);const s=cultureState(e);if(s.done.includes(id))return;give(c.k,e);s.k-=c.k;s.out+=c.k;s.done.push(id);}
 function put(sid,key,e=E){(G.sys[sid].built||(G.sys[sid].built={}))[key]=e.id;G._structAt=-1;}
 function same(f){const a=serialize(),r=RND_STATE,x=f(),b=serialize();if(b!==a||RND_STATE!==r){let i=0;while(a[i]===b[i])i++;throw Error('ret durumu değiştirdi: '+a.slice(i-60,i+40)+' → '+b.slice(i-20,i+60));}if(x.ok)throw Error('kabul edildi');return x.why;}
 function op(k,...a){return cultureCommand(E,k,a);}
 function must(k,...a){const r=op(k,...a);if(!r.ok)throw Error(k+': '+r.why);return r;}
 function spent(f){const a={...E.res},r=f();if(!r.ok)throw Error(r.why);const o={};for(const k in a)if(Math.abs(a[k]-E.res[k])>1e-9)o[k]=Math.round((a[k]-E.res[k])*1e6)/1e6;return o;}
 function round(){const s=serialize();const issue=cultureEnvelopeIssue(JSON.parse(s));if(issue)throw Error(issue);return s;}`;
const cult=(...ids)=>{const h=world();h.run(STEP+LIB+`for(const id of ${JSON.stringify(ids)})chain(id);`);return h;};
/* kayıt gidiş-dönüşü ve bozuk kaydın reddi */
const roundTrip=(h,bads=[])=>{h.sb.S=h.run('round()');const g=runtime();g.sb.S=h.sb.S;assert.equal(g.run('deserialize(S)'),true,JSON.stringify(g.run('saveLoadReject()')));
 assert.equal(g.run('JSON.stringify(G.emps[0].culture)'),h.run('JSON.stringify(E.culture)'));
 for(const f of bads){const d=JSON.parse(h.sb.S);f(d);g.sb.S=JSON.stringify(d);assert.equal(g.run('deserialize(S)'),false,String(f));}
 return g;};
const suite=()=>{const H=harness(),only=process.env.KV3_ONLY&&new RegExp(process.env.KV3_ONLY);
 return {end:()=>H.end(),test:(n,f)=>{if(!only||only.test(n))H.test(n,()=>{const r=f();if(r!==undefined)console.log('  ↳ '+JSON.stringify(r));});}};};
module.exports={assert,J,cult,roundTrip,suite,STEP,runtime,world};
