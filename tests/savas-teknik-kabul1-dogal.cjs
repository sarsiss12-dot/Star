'use strict';
const assert=require('node:assert/strict');
const fs=require('node:fs');
const zlib=require('node:zlib');
const path=require('node:path');
const {createHash}=require('node:crypto');
const {runtime}=require('./helpers/runtime');

const root=process.env.STARS_ROOT||path.resolve(__dirname,'..');
const h=runtime({root});
const input=fs.readFileSync(process.argv[2]);
h.sb.data=zlib.gunzipSync(input).toString('utf8');
assert(h.run('deserialize(data)'));
h.run(`G.autoSave=false;G.speed=0;
  var T={orbital:0,defended:0,hit:0,destroyed:0,capture:0,
    neutron:0,hyperShips:0,hyperFights:0,pulsar:0,helpReviews:0,helpRequests:0,secessions:0,secessionWars:0};
  var rebels=new Set();
  var b0=battleRound;
  battleRound=function(s,a,fa,b,fb,def,band,x){
    const orbit=orbitDefenseAlive(s,a)+orbitDefenseAlive(s,b)>0;
    const material=orbitalStructPower(s,'notron_kale')>0&&[a,b].includes(s.owner);
    const hyper=fa.concat(fb).some(f=>G.emps[f.e]?.ai&&f.ships.some(sh=>sh.c==='hzir'));
    const owner=s.owner, count=Object.keys(s.built||{}).length;
    const r=b0.apply(this,arguments);
    if(def>0)T.defended++;
    if(orbit){T.orbital++;if(s.battleReport?.last?.orbitHit?.some(n=>n>0))T.hit++;
      T.destroyed+=Math.max(0,count-Object.keys(s.built||{}).length);if(s.owner!==owner)T.capture++;}
    if(material)T.neutron++;
    if(hyper){T.hyperFights++;if(s.pulsar)T.pulsar++;}
    return r;
  };
  var help=aiWarHelpAsk;
  aiWarHelpAsk=function(e){const r=help.apply(this,arguments);if(e.ai)T.helpReviews++;if(r)T.helpRequests++;return r;};
  var revolt=balkanize;
  balkanize=function(){const before=G.emps.length,r=revolt.apply(this,arguments);
    for(const e of G.emps.slice(before)){rebels.add(e.id);T.secessions++;}return r;};
  var declare=declareWar;
  declareWar=function(a,b){const r=declare.apply(this,arguments);if(r&&(rebels.has(a.id)||rebels.has(b.id)))T.secessionWars++;return r;};
  var day0=G.day;
  for(let i=0;i<360&&!G.over;i++){
    const m=Math.floor(G.day/30);G.day=day0+(i+1)*.5;dailyTick(.5);structTick(.5);
    colonyBuildTick(.5);autoExploreTick();if(Math.floor(G.day/30)>m)monthTick();
  }
  T.hyperShips=G.fleets.filter(f=>G.emps[f.e]?.ai).reduce((n,f)=>n+f.ships.filter(sh=>sh.c==='hzir').length,0);
`);
console.log(JSON.stringify({input:createHash('sha256').update(input).digest('hex'),
  size:h.run('G.sys.length'),rng:h.run('RND_STATE'),observed:JSON.parse(h.run('JSON.stringify({day0,end:G.day,...T})'))}));
