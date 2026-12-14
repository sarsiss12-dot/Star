'use strict';
/* TEKNİK-KABUL.0 Kapı C (madde 5–10) doğal kampanya izi. Gerçek gün adımı (dailyTick/structTick/colonyBuildTick/autoExploreTick
   + monthTick), oyuncu pasif (otomasyon varsayılanı). Gözlemci yalnız okur: işlev sarmalayıcıları asıl işlevi aynı argümanlarla
   çağırıp sonucunu döndürür, sayaçlar G dışında (__T). OBS=0 → sarmalayıcı yok (gözlemci açık/kapalı eşitliği için).
   Her ay Save8 SHA + RND_STATE; her 60 ayda (ve sonda) özet + isteğe bağlı .sav.gz ara kayıt.
   Kullanım: node kampanya.cjs <kök> <tohum:boyut:ai | kayıt.sav[.gz]> <ay> <çıkış.json> [ara kayıt dizini] */
const fs=require('node:fs'),zlib=require('node:zlib'),path=require('node:path'),crypto=require('node:crypto');
const {runtime}=require(path.resolve(__dirname,'../../tests/helpers/runtime'));
const [root,src,months,out,ckDir]=process.argv.slice(2);const M=+months;const OBS=process.env.OBS!=='0';
const sha=s=>crypto.createHash('sha256').update(s).digest('hex').slice(0,16);
const h=runtime({root:path.resolve(root)});
if(fs.existsSync(src)){const b=fs.readFileSync(src);h.sb.S=src.endsWith('.gz')?zlib.gunzipSync(b).toString('utf8'):b.toString('utf8');if(!h.run('deserialize(S)'))throw Error('yükleme');}
else{const [seed,size,ai]=src.split(':');h.run(`resetSetupNaming&&resetSetupNaming();setupGame({...CFG,seed:${+seed},size:'${size}',aiCount:${+ai},strategic:true});`);}
h.run('G.autoSave=false;G.speed=0;');
h.run(`var __T={notes:{},noteDup30:0,noteSeen:{},say:0,sayDup30:0,saySeen:{},battles:0,battlesDef:0,defSys:{},terra:{},relay:{},gate:{},sensorStart:0,
 cargoMax:0,cargoBins:{ge20:0,ge50:0,ge100:0,ge150:0},convoysSeen:{},ctrSeen:{},ctrN:0,ctrMax:0,ctrBins:{ge20:0,ge50:0,ge100:0,ge150:0},ctrStrat:0,ctrAiAi:0,ctrBorsa:0,stratDeliv:0,stratLoaded:0};
function __adv(){const m=Math.floor(G.day/30);let g=0;while(Math.floor(G.day/30)===m&&g++<400){G.day+=.5;dailyTick(.5);structTick(.5);colonyBuildTick(.5);autoExploreTick();__conv();}monthTick();__conv();}
function __ctr(){const st=G.commerce;if(!st)return;for(const c of st.contracts){if(__T.ctrSeen[c.id])continue;__T.ctrSeen[c.id]=1;
  for(const l of c.legs){if(isStrategicResource(l.r)){__T.ctrStrat++;continue;}const v=+l.v||0;__T.ctrN++;if(v>__T.ctrMax)__T.ctrMax=v;if(v>=20)__T.ctrBins.ge20++;if(v>=50)__T.ctrBins.ge50++;if(v>=100)__T.ctrBins.ge100++;if(v>=150)__T.ctrBins.ge150++;
   const ai=!!(G.emps[l.e]&&G.emps[l.e].ai)&&!!(G.emps[l.to]&&G.emps[l.to].ai);if(ai)__T.ctrAiAi++;if(c.borsa)__T.ctrBorsa++;}}}
function __conv(){__ctr();const st=G.commerce;if(!st)return;for(const v of st.convoys){if(__T.convoysSeen[v.id])continue;if(!(v.loaded>0))continue;__T.convoysSeen[v.id]=1;
  if(isStrategicResource(v.r)){__T.stratLoaded+=v.loaded;continue;}const n=v.loaded;if(n>__T.cargoMax)__T.cargoMax=n;if(n>=20)__T.cargoBins.ge20++;if(n>=50)__T.cargoBins.ge50++;if(n>=100)__T.cargoBins.ge100++;if(n>=150)__T.cargoBins.ge150++;}}
function __wrap(){
 const n0=UI.notify;UI.notify=function(it){const k=(it&&it.kind)||'?';__T.notes[k]=(__T.notes[k]||0)+1;const sig=k+'|'+(it&&it.title||'');const last=__T.noteSeen[sig];if(last!==undefined&&G.day-last<30)__T.noteDup30++;__T.noteSeen[sig]=G.day;return n0.apply(this,arguments);};
 const s0=say;say=function(m,c){__T.say++;const sig=String(m).replace(/[0-9]+([.,][0-9]+)?/g,'#');const last=__T.saySeen[sig];if(last!==undefined&&G.day-last<30)__T.sayDup30++;__T.saySeen[sig]=G.day;return s0.apply(this,arguments);};
 const b0=battleRound;battleRound=function(sys,A,fa,B,fb,def){__T.battles++;if(def>0){__T.battlesDef++;const k=sys&&sys.id;__T.defSys[k]=(__T.defSys[k]||0)+1;}return b0.apply(this,arguments);};
 const t0=aiColonyTerraformTick;aiColonyTerraformTick=function(e){const r=t0.apply(this,arguments);const k=r&&r.ok?'BAŞLADI':(r&&r.why)||'?';__T.terra[k]=(__T.terra[k]||0)+1;return r;};
 const r0=aiRelayPlan;aiRelayPlan=function(e,s){const r=r0.apply(this,arguments);const k=r?(r.key||r.k||'evet'):'yok';__T.relay[k]=(__T.relay[k]||0)+1;return r;};
 const g0=aiGatePlan;aiGatePlan=function(e,s,p){const r=g0.apply(this,arguments);const k=r?(r.key||r.k||'evet'):'yok';__T.gate[k]=(__T.gate[k]||0)+1;return r;};
}
function __snap(){const live=G.emps.filter(e=>!e.dead&&!e.wild&&!e.crisisSide);const ai=live.filter(e=>e.ai);
 const P=G.sys.flatMap(s=>s.planets);let wars=0;for(const a of live)for(const b of live)if(a.id<b.id&&a.war&&a.war[b.id])wars++;
 const sum=k=>Math.round(ai.reduce((a,e)=>a+(e.res[k]||0),0));const inc=k=>Math.round(ai.reduce((a,e)=>a+((e.inc&&e.inc[k])||0),0)*10)/10;
 const built=k=>G.sys.filter(s=>s.built&&s.built[k]!==undefined).length;
 const mats={};for(const k of (typeof STRATEGIC_IDS!=='undefined'?STRATEGIC_IDS:[])){let orb=0,col=0,dep=0;const Mt=STRATEGIC[k];
  for(const s of G.sys)for(const p of s.planets){if(p.strategic!==k)continue;dep++;if(Mt.orbit&&s.built&&s.built[Mt.orbit]!==undefined)orb++;if(Mt.mine&&p.col&&p.col.b&&p.col.b[Mt.mine])col++;}
  mats[k]={dep,orb,col,stock:Math.round(ai.reduce((a,e)=>a+(e.res[k]||0),0)*10)/10,owners:ai.filter(e=>(e.res[k]||0)>0).length};}
 const techs=['t_koloni','t_habitat','t_terra1','t_terra2','m_gaia','m_robot','m_aether','m_dokum','f_reaktor','m_zirh2'].reduce((o,t)=>(o[t]=ai.filter(e=>e.techs&&e.techs[t]).length,o),{});
 const st=G.commerce||{contracts:[],convoys:[]};const open=st.contracts.filter(c=>!Commerce.closed(c));
 return {month:Math.floor(G.day/30),alive:live.length,aiAlive:ai.length,dead:G.emps.filter(e=>e.dead).length,player:!G.p.dead,over:!!G.over,
  colonies:P.filter(p=>p.col).length,fleets:G.fleets.length,ships:G.fleets.reduce((a,f)=>a+f.ships.length,0),wars,
  res:{min:sum('min'),ene:sum('ene'),ala:sum('ala'),yiy:sum('yiy')},inc:{min:inc('min'),ene:inc('ene'),ala:inc('ala')},negEne:ai.filter(e=>(e.inc&&e.inc.ene||0)<0).length,crisis:ai.filter(e=>e.crisis||e.shortage).length,
  built:{role:built('role'),kapi:built('kapi'),sensor:built('sensor'),dyson:built('dyson'),platform:built('platform')},
  terra:{lvl:P.filter(p=>p.col&&(p.terra||0)>0).length,jobs:P.filter(p=>p.terraJob).length,gaia:P.filter(p=>p.terraform).length},
  contracts:{open:open.length,strat:open.filter(c=>c.legs.some(l=>isStrategicResource(l.r))).length,borsa:open.filter(c=>c.borsa).length},
  convoys:st.convoys.filter(v=>!Commerce.terminal(v)).length,mats,techs};}`);
if(OBS)h.run('__wrap()');
const J=x=>JSON.parse(h.run('JSON.stringify('+x+')'));
const R={root,src,obs:OBS,start:J('__snap()'),trace:[],cps:[],t0:Date.now()};
let last=Date.now();
for(let m=1;m<=M;m++){
 if(h.run('!!G.over')){R.endedEarly={month:m-1,why:'G.over',over:J('(typeof G.over==="object"?G.over:{v:G.over})'),player:J('({dead:!!G.p.dead,colonies:G.p.colonies?G.p.colonies.length:0})')};
  const snap=J('__snap()');snap.sec=Math.round((Date.now()-last)/1000);snap.T=J('(({noteSeen,saySeen,convoysSeen,ctrSeen,...r})=>r)(__T)');snap.early=true;R.cps.push(snap);break;}
 h.run('__adv()');
 R.trace.push(sha(h.run('serialize()'))+':'+h.run('RND_STATE'));
 if(m%60===0||m===M){const snap=J('__snap()');snap.sec=Math.round((Date.now()-last)/1000);last=Date.now();snap.T=J('(({noteSeen,saySeen,convoysSeen,ctrSeen,...r})=>r)(__T)');R.cps.push(snap);
  if(ckDir){fs.mkdirSync(ckDir,{recursive:true});fs.writeFileSync(path.join(ckDir,'ay'+snap.month+'.sav.gz'),zlib.gzipSync(h.run('serialize()')));}
  fs.writeFileSync(out,JSON.stringify(R));}
}
R.sec=Math.round((Date.now()-R.t0)/1000);fs.writeFileSync(out,JSON.stringify(R));
console.log(JSON.stringify({src,months:R.trace.length,sec:R.sec,last:R.trace.at(-1),end:R.cps.at(-1)&&{alive:R.cps.at(-1).alive,wars:R.cps.at(-1).wars,colonies:R.cps.at(-1).colonies}}));
