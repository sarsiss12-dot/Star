'use strict';
/* TEKNİK-KABUL.0 madde 10 — savunma hesabının doğal savaş etkisi (salt okunur gözlemci).
   Doğal kampanya ara kaydını (aynı kökün kendi kampanyası) yükler, gerçek gün adımıyla <ay> ilerletir; battleRound'a giren her
   savunmalı turda (def>0): sistem, sahip kimliği, toplam def (sysDefense), yapı savunması (structDefense), yörünge canlılığı
   (orbitDefenseAlive), #118 öncesi kimlik çarpanlı formülün vereceği yapı puanı (eski: (S.def||40)×built[k]) ve tur başı/sonu
   iki tarafın gemi sayısı. Savaş raporu kapanınca kazanan. Sistem sahipliği pencere başı/sonu (fetih).
   OBS=0 → sarmalayıcı yok (gözlemci açık/kapalı Save8+RNG eşitliği için).
   Kullanım: node savunma.cjs <kök> <kayıt.sav[.gz]> <ay> <çıkış.json> */
const fs=require('node:fs'),zlib=require('node:zlib'),path=require('node:path'),crypto=require('node:crypto');
const {runtime}=require(path.resolve(__dirname,'../../tests/helpers/runtime'));
const [root,src,months,out]=process.argv.slice(2);const M=+months;const OBS=process.env.OBS!=='0';
const sha=s=>crypto.createHash('sha256').update(s).digest('hex').slice(0,16);
const h=runtime({root:path.resolve(root)});
const b=fs.readFileSync(src);h.sb.S=src.endsWith('.gz')?zlib.gunzipSync(b).toString('utf8'):b.toString('utf8');if(!h.run('deserialize(S)'))throw Error('yükleme');
h.run('G.autoSave=false;G.speed=0;');
h.run(`var __D={rounds:0,sys:{},reports:[],own0:G.sys.map(s=>s.owner)};
function __adv(){const m=Math.floor(G.day/30);let g=0;while(Math.floor(G.day/30)===m&&g++<400){G.day+=.5;dailyTick(.5);structTick(.5);colonyBuildTick(.5);autoExploreTick();}monthTick();}
function __oldStruct(sys){let d=0;if(sys.built)for(const k in sys.built){if(sys.built[k]===undefined)continue;const S=STRUCTS[k];if(!S)continue;
  if(S.material&&!(G.cfg.strategic&&G.emps[sys.built[k]]?.techs[S.tech]))continue;if(S.def)d+=(S.def||40)*(sys.built[k]||1);}return d;}
function __ships(fs){let n=0;for(const f of fs)n+=f.ships.length;return n;}`);
if(OBS)h.run(`(()=>{const b0=battleRound;battleRound=function(sys,A,fa,B,fb,def,band,ex){
  if(!(def>0))return b0.apply(this,arguments);
  const own=sys.owner,defender=own===A?'A':own===B?'B':'-';const k=sys.id;
  const r=__D.sys[k]||(__D.sys[k]={owner0:__D.own0[k],owners:{},rounds:0,defMin:1e9,defMax:0,struct:0,oldStruct:0,orbit:0,shipsA0:0,shipsA1:0,shipsB0:0,shipsB1:0,defSide:{}});
  const sA=__ships(fa),sB=__ships(fb);const ret=b0.apply(this,arguments);
  __D.rounds++;r.rounds++;r.owners[own]=(r.owners[own]||0)+1;r.defSide[defender]=(r.defSide[defender]||0)+1;
  r.defMin=Math.min(r.defMin,def);r.defMax=Math.max(r.defMax,def);r.struct=structDefense(sys);r.oldStruct=__oldStruct(sys);r.orbit=orbitDefenseAlive(sys,own);
  r.shipsA0+=sA;r.shipsB0+=sB;r.shipsA1+=__ships(fa);r.shipsB1+=__ships(fb);
  return ret;};})()`);
const trace=[];const t0=Date.now();
for(let m=1;m<=M;m++){h.run('__adv()');trace.push(sha(h.run('serialize()'))+':'+h.run('RND_STATE'));}
const res=JSON.parse(h.run(`JSON.stringify((()=>{const sys={};for(const k in __D.sys){const r=__D.sys[k];const s=G.sys[k];
  r.owner1=s.owner;r.conquered=r.owner0!==r.owner1;r.built=Object.keys(s.built||{}).filter(x=>s.built[x]!==undefined&&STRUCTS[x]&&STRUCTS[x].def);sys[k]=r;}
  return {rounds:__D.rounds,sys,month:Math.floor(G.day/30)};})())`));
fs.writeFileSync(out,JSON.stringify({root,src,months:M,obs:OBS,trace,sec:Math.round((Date.now()-t0)/1000),...res}));
console.log('tamam',out,res.rounds,'tur',Object.keys(res.sys).length,'sistem');
