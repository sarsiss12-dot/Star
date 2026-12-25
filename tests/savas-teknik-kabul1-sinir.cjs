'use strict';

const assert=require('node:assert/strict');
const {createHash}=require('node:crypto');
const path=require('node:path');
const {runtime}=require('./helpers/runtime');

const root=process.env.STARS_ROOT||path.resolve(__dirname,'..');
const size=process.env.STARS_SIZE||'ulu';
const aiCount=size==='s500'?16:9;
const seed=Number(process.env.STARS_SEED||11);
const strict=process.env.STARS_EXPECT_EQ==='1';
const hash=s=>createHash('sha256').update(s).digest('hex');
function firstDiff(a,b,p='') {
  if(a===b)return null;
  if(a&&b&&typeof a==='object'&&typeof b==='object'){
    for(const k of new Set([...Object.keys(a),...Object.keys(b)])){
      const d=firstDiff(a[k],b[k],p+'.'+k);
      if(d)return d;
    }
    return null;
  }
  return p;
}
const cases={
  colonize:`var S=G.sys.find(s=>s.owner<0&&s.planets.some(p=>canColonize(A,s,p)));
    if(S)doColonize(A,S,S.planets.find(p=>canColonize(A,S,p)));ok=!!S;`,
  capture:`var S=G.sys[B.home];ok=declareWar(A,B);if(ok)captureSystem(S,A.id);`,
  focusIn:`var S=G.sys[A.home],P=S.planets.find(p=>p.owner===A.id&&p.col);ok=setFocus(A,S,P,'garnizon');`,
  focusOut:`var S=G.sys[A.home],P=S.planets.find(p=>p.owner===A.id&&p.col);
    ok=setFocus(A,S,P,'garnizon');P.col.fcd=0;
    ok=ok&&setFocus(A,S,P,Object.keys(FOCUS).find(key=>!FOCUS[key].e.defFlat));`,
  research:`var pair=Object.keys(TECHS).find(k=>!A.techs[k]&&TECHS[k].e?.sensor&&researchAccess(A,k).ok);
    ok=!!pair&&grantResearchTech(A,pair);if(ok)recalcMods(A);`,
  outpost:`A.res.min=1e4;A.res.ala=1e4;
    var S=G.sys.find(s=>s.owner<0&&structAllowed(A,s,'karakol'));
    if(S){const f=newFleet(A,S.id,[{c:'ins'}]);ok=startStruct(A,S,'karakol',f);if(ok)structTick(S.work[0].left);}
    ok=ok&&S.owner===A.id;`,
  colonyBuilding:`var S=G.sys[A.home],P=S.planets.find(p=>p.col&&p.owner===A.id);
    A.res.min=1e4;A.res.ala=1e4;
    if(buildingQueueIssue(A,P,'kale'))P.col.b={santral:1};
    var old=P.col.b.kale||0;
    ok=queueBuilding(A,S,P,'kale');if(ok)colonyBuildTick(P.col.q[0].left);
    ok=ok&&P.col.b.kale===old+1;`,
  demolition:`var S=G.sys[A.home],P=S.planets.find(p=>p.col&&p.owner===A.id);
    P.col.b.kale=2;refreshReach();
    ok=queueDemolish(A,S,P,'kale');if(ok)colonyBuildTick(P.col.q[0].left);
    ok=ok&&P.col.b.kale===1;`,
  passage:`B.res.etk=1000;var r=executeDeal({from:B.id,to:A.id,give:[{t:'passage'}],want:[],born:G.day,expires:G.day+180});
    ok=r===true&&!!B.passage?.[A.id];`,
  passageEnd:`B.res.etk=1000;var r=executeDeal({from:B.id,to:A.id,give:[{t:'passage'}],want:[],born:G.day,expires:G.day+180});
    ok=r===true&&!!B.passage?.[A.id];if(ok)B.passage[A.id]=G.day+.5;`,
  embargo:`ok=setEmbargo(A,B,true,'test');ok=!!A.embargo?.[B.id]||!!ok;`,
  war:`ok=declareWar(A,B);`,
  mixed:`var S=G.sys[B.home];ok=declareWar(A,B);if(ok)captureSystem(S,A.id);
    var P=S.planets.find(p=>p.owner===A.id&&p.col);ok=ok&&!!P&&setFocus(A,S,P,'garnizon');`,
  month:`take(20);`
};

let equivalent=true;
for(const [name,action] of Object.entries(cases)){
  const h=runtime({root});
  h.run(`setupGame({...CFG,seed:${seed},size:${JSON.stringify(size)},aiCount:${aiCount},pirates:false,randomEvents:false});
    G.day=25.5;
    if(!deserialize(serialize()))throw Error('Başlangıç Save8');
    var A=G.p,B=G.emps[1],ok=true;
    A.contact[B.id]=B.contact[A.id]=true;
    function take(n){
      for(let i=0;i<n;i++){
        const m=Math.floor(G.day/30);G.day+=.25;dailyTick(.25);structTick(.25);
        colonyBuildTick(.25);autoExploreTick();if(Math.floor(G.day/30)>m)monthTick();
      }
    }
    function read(){
      return JSON.stringify({owner:G.sys.map(s=>s.owner),reach:G.sys.map(s=>s._reach||0),
        claim:G.sys.map(s=>claimOf(s)),
        enter:G.sys.map(s=>G.emps.map(e=>canEnter(e,s)?1:0).join(''))});
    }
    ${action}`);
  assert(h.run('ok'),name+' işlem geçmedi');
  // Sınır sorgusu güç önbelleğini damgalayabilir. Üç kolda da aynı sırayla ölç.
  const preProbe=h.run('serialize()'), start=h.run('read()'), raw=h.run('serialize()'), rng=h.run('RND_STATE');
  h.run('take(24)');
  const end=h.run('serialize()'), endRead=h.run('read()'), endRng=h.run('RND_STATE');
  const rows=[];
  for(const loads of [1,2]){
    h.sb.src=raw;
    assert(h.run('deserialize(src)'));
    if(loads===2)assert(h.run('deserialize(serialize())'));
    const wire=h.run('serialize()');
    const now=JSON.parse(h.run('read()')), before=JSON.parse(start);
    const count=(a,b)=>a.reduce((n,v,i)=>n+Number(v!==b[i]),0);
    const row={loads,bytes:wire===raw,first:firstDiff(JSON.parse(raw),JSON.parse(wire)),rng:h.run('RND_STATE')===rng,
      owner:count(now.owner,before.owner),reach:count(now.reach,before.reach),claim:count(now.claim,before.claim),enter:count(now.enter,before.enter)};
    h.run('take(24)');
    const endWire=h.run('serialize()');
    Object.assign(row,{endBytes:endWire===end,endFirst:firstDiff(JSON.parse(end),JSON.parse(endWire)),endRng:h.run('RND_STATE')===endRng,endView:h.run('read()')===endRead});
    equivalent&&=row.bytes&&row.rng&&!row.owner&&!row.reach&&!row.claim&&!row.enter&&row.endBytes&&row.endRng&&row.endView;
    rows.push(row);
  }
  console.log(JSON.stringify({name,size,seed,probeFirst:firstDiff(JSON.parse(preProbe),JSON.parse(raw)),start:hash(raw),end:hash(end),rows}));
}
if(strict)assert(equivalent,'Sınır ve Save8 eşdeğerliği');
