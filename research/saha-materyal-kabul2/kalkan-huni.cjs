'use strict';
/* SAHA-MATERYAL-KABUL2 · doğal AI kalkan hunisi (salt gözlem). node kalkan-huni.cjs <kök> <kayıt[.gz]> <ay>  (OBS=0: gözlemsiz, eşitlik denetimi)
   Her AI devleti için ay sonunda: teknoloji → savaş → bütçe / enerji → başkentte tehdit → aday aramasının güvenlik süzgeci → inşaat gemisi. */
const path=require('node:path'),fs=require('node:fs'),{gunzipSync}=require('node:zlib'),{createHash}=require('node:crypto');
const {runtime}=require(path.resolve(__dirname,'../../tests/helpers/runtime'));
const [root,file,months]=process.argv.slice(2),raw=fs.readFileSync(file),h=runtime({root:path.resolve(root),processGlobal:true});
globalThis.__s=(file.endsWith('.gz')?gunzipSync(raw):raw).toString('utf8');
if(!h.run('deserialize(__s)'))throw Error('yükleme');
h.run(`G.autoSave=false;var OBS=${process.env.OBS!=='0'},H={ay:0,teknoloji:0,savas:0,enerji:0,bedel:0,hepsi:0,evTehdit150:0,evTehdit:0,suzgec:0,yakin150veSuzgecsiz:0,insaatci:0,bolgeTehdit:0,hepsiBolge:0,sinir:{},hepsiSinir:{},kuruldu:0,yikildi:0,basla:[],acik:0,evKusatma:0};
 var HOP=new Map();function hops(from){if(HOP.has(from))return HOP.get(from);const d=aiHopsFrom(from);HOP.set(from,d);return d;}
 function bak(){for(const e of G.emps){if(e.dead||e.wild||e.crisisSide||!e.ai)continue;const s=G.sys[e.home];if(!s||s.owner!==e.id)continue;H.ay++;
   if(s.built?.yorunge_kalkani===e.id){H.kuruldu++;if(s.orbitalShieldOn)H.acik++;}
   const c=structCost(e,'yorunge_kalkani'),tek=!!e.techs.f_kalkan1,dus=G.emps.filter(o=>!o.dead&&!o.wild&&!o.crisisSide&&e.war[o.id]),sav=dus.length>0,
    en=!e.crisis&&!e.shortage&&(e.inc.ene||0)>8&&(e.res.ene||0)>=300,bed=Object.keys(c).every(r=>(e.res[r]||0)>=c[r]*1.25);
   const t=aiDefenseThreat(e,s),v=aiView(e).ctx.visible;let suz=0;for(const f of G.fleets){if(f.e===e.id||!f.ships.length||!isArmed(f)||!hostile(e.id,f.e))continue;const at=f.mv?f.mv.to:f.sys;if(v.has(at)&&(at===s.id||s.lanes.includes(at)))suz=1;}
   const bolge=G.sys.some(x=>x.owner===e.id&&x.planets.some(p=>p.col&&p.owner===e.id)&&aiDefenseThreat(e,x)>150);
   const d=hops(s.id);let near=99;if(sav)for(const x of aiKnownSystems(e)){const k=aiKnownSystem(e,x);if(k&&dus.some(o=>o.id===k.owner)){const n=d.get(x.id)??99;if(n<near)near=n;}}
   const ins=G.fleets.some(f=>f.e===e.id&&f.ships.some(q=>q.c==='ins'));
   H.teknoloji+=tek;H.savas+=sav;H.enerji+=en;H.bedel+=bed;H.insaatci+=ins;H.evTehdit+=sav&&t>0;H.evTehdit150+=sav&&t>150;if(sav&&t>150)H.suzgec+=suz;if(sav&&t>150&&!suz)H.yakin150veSuzgecsiz++;H.bolgeTehdit+=sav&&bolge;
   const ok=tek&&sav&&en&&bed;H.hepsi+=ok;H.hepsiBolge+=ok&&bolge;if(sav)for(const n of [2,3,4,6,8])if(near<=n){H.sinir[n]=(H.sinir[n]||0)+1;if(ok)H.hepsiSinir[n]=(H.hepsiSinir[n]||0)+1;}
 }}
 {const f=startStruct;startStruct=function(e,s,k){const r=f.apply(this,arguments);if(r&&k==='yorunge_kalkani')H.basla.push([Math.floor(G.day/30),e.id,s.id,e.ai]);return r;};}
 for(let i=0;i<${+months}*60&&!G.over;i++){const m=Math.floor(G.day/30);G.day+=.5;dailyTick(.5);structTick(.5);colonyBuildTick(.5);autoExploreTick();if(Math.floor(G.day/30)>m){monthTick();if(OBS)aiWithPreservedPowerCache(bak);}}`);
const out=JSON.parse(h.run('JSON.stringify({n:G.sys.length,H,rng:RND_STATE,day:G.day,kalkan:G.sys.filter(s=>s.built?.yorunge_kalkani!==undefined).map(s=>[s.id,s.owner]),ener:G.emps.filter(e=>e.ai&&!e.dead&&!e.wild).map(e=>Math.round(e.inc.ene||0))})'));
out.sha=createHash('sha256').update(h.run('serialize()')).digest('hex').slice(0,16);process.stdout.write(JSON.stringify({kayit:path.basename(file),ay:+months,...out})+'\n');
