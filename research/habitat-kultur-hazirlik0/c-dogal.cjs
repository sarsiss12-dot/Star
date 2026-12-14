'use strict';/* HABITAT-KÜLTÜR-HAZIRLIK.0 Kapı C doğal karşılaştırma (salt ölçüm; dünyaya yazmaz, RNG çekmez).
   Kontrol ve aday aynı başlangıçtan (olgun kayıt .sav/.sav.gz ya da tohum:boyut:ai) M ay; her ay Save8 SHA-256 + RND_STATE.
   İnşa: AI'ın kurulu röle / kapı / Dyson sayısı, yeni başlatılan röle / kapı / Dyson işi (sys.work), iki ucu röleli hat sayısı, eşsiz
   tek röle, eşsiz tek kapı. Gerçek kullanım: her yarım gün yoldaki AI filolarının iki ucu kendi / müttefik rölesi olan doğrudan hat
   bacağında (relayLeg) ve kapı bacağında (gateLeg) geçirdiği filo-gün; kullanılan farklı röle hattı / kapı çifti kimlikleri.
   Aynı ölçüt iki kolda araç içinde tanımlıdır (K0'da relayLegBonus yok). node c-dogal.cjs <kontrol> <aday> <kaynak> <ay> [çıktı.json] */
const fs=require('fs'),path=require('path'),zlib=require('zlib'),crypto=require('crypto'),{runtime}=require(path.resolve(__dirname,'../../tests/helpers/runtime'));
const [kc,cand,src,months='12',out]=process.argv.slice(2);const M=+months;const sha=s=>crypto.createHash('sha256').update(s).digest('hex').slice(0,20);
const STEP=`var __u={relayLeg:0,gateLeg:0,legs:new Set(),pairs:new Set(),starts:{role:0,kapi:0,dyson:0}};
var __end=(e,s)=>{const b=s.built&&s.built.role;return b!==undefined&&!(s.cr>0)&&(s.owner<0||s.owner===b)&&(b===e.id||!!(e.ally&&e.ally[b]));};
var __obs=()=>{for(const f of G.fleets){const e=G.emps[f.e];if(!f.mv||!e||!e.ai||e.dead||e.wild||e.crisisSide)continue;const a=G.sys[f.mv.from],b=G.sys[f.mv.to];if(!a||!b)continue;
  if(f.mv.gate){__u.gateLeg+=.5;__u.pairs.add(Math.min(a.id,b.id)+'-'+Math.max(a.id,b.id));}
  else if(a.lanes.includes(b.id)&&__end(e,a)&&__end(e,b)){__u.relayLeg+=.5;__u.legs.add(Math.min(a.id,b.id)+'-'+Math.max(a.id,b.id));}}};
var __work=()=>{const r=new Set();for(const s of G.sys)for(const w of s.work||[])if(['role','kapi','dyson'].includes(w.key)&&G.emps[w.e]?.ai)r.add(s.id+':'+w.key+':'+w.e);return r;};
var __m=()=>{G.autoSave=false;G.speed=0;const m=Math.floor(G.day/30);let g=0;let prev=__work();while(Math.floor(G.day/30)<=m&&g++<400){G.day+=.5;dailyTick(.5);structTick(.5);colonyBuildTick(.5);if(Math.floor(G.day/30)>m)monthTick();__obs();
  const now=__work();for(const k of now)if(!prev.has(k))__u.starts[k.split(':')[1]]++;prev=now;}};
var __st=()=>{let role=0,kapi=0,dyson=0,legs=0,lone=0,loneGate=0;const ai=id=>G.emps[id]&&G.emps[id].ai;
  for(const s of G.sys){const b=s.built||{};if(b.role!==undefined&&ai(b.role)){role++;const e=G.emps[b.role];let pair=false;for(const o of s.lanes){const t=G.sys[o];if(t&&__end(e,s)&&__end(e,t)){pair=true;if(s.id<o)legs++;}}if(!pair)lone++;}
   if(b.kapi!==undefined&&ai(b.kapi))kapi++;if(b.dyson!==undefined&&ai(b.dyson))dyson++;}
  const ownG={};for(const s of G.sys){const b=s.built&&s.built.kapi;if(b!==undefined&&ai(b))ownG[b]=(ownG[b]||0)+1;}for(const k in ownG)if(ownG[k]===1)loneGate++;
  return {role,kapi,dyson,legs,lone,loneGate};};`;
function load(f){const b=fs.readFileSync(f);return f.endsWith('.gz')?zlib.gunzipSync(b).toString('utf8'):b.toString('utf8');}
const raw=src.includes(':')&&!fs.existsSync(src)?undefined:load(src);
function start(root){const h=runtime({root:path.resolve(root)});h.run(STEP);
 if(raw!==undefined){h.sb.S=raw;if(!h.run('deserialize(S)'))throw Error('yükleme');}
 else{const [seed,size,ai]=src.split(':');h.run(`resetSetupNaming();setupGame({...CFG,seed:${+seed},size:'${size}',aiCount:${+ai},strategic:true});`);}
 h.run('G.autoSave=false;G.speed=0;');return h;}
const J=(h,x)=>JSON.parse(h.run('JSON.stringify('+x+')'));
function trace(root){const h=start(root);const t=[];const s0=J(h,'__st()'),day0=J(h,'G.day');
 for(let m=0;m<M;m++){h.run('__m()');t.push(sha(h.run('serialize()'))+':'+h.run('RND_STATE'));}
 const tail=t[M-1],end=J(h,'__st()'),use=J(h,'({relayLeg:__u.relayLeg,gateLeg:__u.gateLeg,legs:__u.legs.size,pairs:__u.pairs.size,starts:__u.starts})');
 if(sha(h.run('serialize()'))+':'+h.run('RND_STATE')!==tail)throw Error('ölçüm dünyayı değiştirdi');return {day0,t,s0,end,use};}
const K=trace(kc),C=trace(cand);
const first=(a,b)=>{const i=a.findIndex((x,k)=>x!==b[k]);return i<0?null:i+1;};
const res={src:path.basename(src),months:M,startMonth:Math.floor(K.day0/30),firstDiff:first(C.t,K.t),start:K.s0,K:{end:K.end,use:K.use},C:{end:C.end,use:C.use}};
console.log(JSON.stringify(res));if(out)fs.writeFileSync(out,JSON.stringify(res,null,1));
