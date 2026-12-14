'use strict';/* HABITAT-KÜLTÜR-HAZIRLIK.0 Kapı B doğal karşılaştırma (salt ölçüm; dünyaya yazmaz, RNG çekmez).
   Kontrol ve aday aynı başlangıçtan (olgun kayıt .sav/.sav.gz ya da tohum:boyut:ai) M ay; her ay Save8 SHA-256 + RND_STATE.
   B3: AI normal terraform başlatma sayısı (yeni pl.terraJob), toplam terra seviyesi, t_terra1 sahibi AI.
   B4: devlet sahipli Sensör Dizisi sayısı (yalnız kendi / sahipsiz sistemde), sonda AI görünür sistem toplamı.
   node b-dogal.cjs <kontrol> <aday> <kaynak> <ay> [çıktı.json] */
const fs=require('fs'),path=require('path'),zlib=require('zlib'),crypto=require('crypto'),{runtime}=require(path.resolve(__dirname,'../../tests/helpers/runtime'));
const [kc,cand,src,months='12',out]=process.argv.slice(2);const M=+months;const sha=s=>crypto.createHash('sha256').update(s).digest('hex').slice(0,20);
const STEP=`var __m=()=>{G.autoSave=false;G.speed=0;const m=Math.floor(G.day/30);let g=0;while(Math.floor(G.day/30)<=m&&g++<400){G.day+=.5;dailyTick(.5);structTick(.5);colonyBuildTick(.5);if(Math.floor(G.day/30)>m)monthTick();}};
var __jobs=()=>{const r=[];for(const e of G.emps){if(!e.ai||e.dead)continue;for(const c of e.colonies){const p=G.sys[c.s]?.planets?.[c.p];if(p&&p.terraJob)r.push(e.id+':'+c.s+':'+c.p);}}return r;};
var __st=()=>{let terra=0,sens=0,t1=0;for(const e of G.emps){if(!e.ai||e.dead)continue;if(e.techs.t_terra1)t1++;for(const c of e.colonies){const p=G.sys[c.s]?.planets?.[c.p];if(p)terra+=p.terra|0;}}
 for(const s of G.sys){const b=s.built?.sensor;if(b!==undefined&&G.emps[b]&&G.emps[b].ai&&(s.owner===b||s.owner<0))sens++;}return {terra,sens,t1};};
var __vis=()=>{let n=0;for(const e of G.emps){if(!e.ai||e.dead||e.wild||e.crisisSide)continue;n+=explorationContext(e).visible.size;}return n;};`;
function load(f){const b=fs.readFileSync(f);return f.endsWith('.gz')?zlib.gunzipSync(b).toString('utf8'):b.toString('utf8');}
const raw=src.includes(':')&&!fs.existsSync(src)?undefined:load(src);
function start(root){const h=runtime({root:path.resolve(root)});h.run(STEP);
 if(raw!==undefined){h.sb.S=raw;if(!h.run('deserialize(S)'))throw Error('yükleme');}
 else{const [seed,size,ai]=src.split(':');h.run(`resetSetupNaming();setupGame({...CFG,seed:${+seed},size:'${size}',aiCount:${+ai},strategic:true});`);}
 h.run('G.autoSave=false;G.speed=0;');return h;}
const J=(h,x)=>JSON.parse(h.run('JSON.stringify('+x+')'));
function trace(root){const h=start(root);const t=[],st=[];let starts=0,prev=new Set(J(h,'__jobs()'));const day0=J(h,'G.day');
 for(let m=0;m<M;m++){h.run('__m()');t.push(sha(h.run('serialize()'))+':'+h.run('RND_STATE'));const j=J(h,'__jobs()');for(const k of j)if(!prev.has(k))starts++;prev=new Set(j);st.push(J(h,'__st()'));}
 const end=st[M-1];const tail=t[M-1];const vis=J(h,'__vis()');if(sha(h.run('serialize()'))+':'+h.run('RND_STATE')!==tail)throw Error('ölçüm dünyayı değiştirdi');
 return {day0,t,starts,end,vis};}
const K=trace(kc),C=trace(cand);
const first=(a,b)=>{const i=a.findIndex((x,k)=>x!==b[k]);return i<0?null:i+1;};
const res={src:path.basename(src),months:M,startMonth:Math.floor(K.day0/30),firstDiff:first(C.t,K.t),
 K:{terraStarts:K.starts,...K.end,aiVisible:K.vis},C:{terraStarts:C.starts,...C.end,aiVisible:C.vis}};
console.log(JSON.stringify(res));if(out)fs.writeFileSync(out,JSON.stringify(res,null,1));
