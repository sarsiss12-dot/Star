'use strict';/* HABITAT-KÜLTÜR-HAZIRLIK.0 A2 doğal kısa savaş karşılaştırması (salt ölçüm).
   Kontrol ve aday aynı başlangıçtan (olgun kayıt .sav/.sav.gz ya da tohum:boyut:ai) M ay; her ay Save8 SHA-256 + RND_STATE.
   Her ay: kimlik çarpanının K0'da yarattığı FAZLA yörünge savunması (sahip kimliği >1 olan savunma / tersane yapılarında
   (S.def||40)*(kimlik−1), yalnız sistem sahibi = yapı sahibi), yabancı sistemde eski kurucuda kalan savunma / tersane sayısı,
   sahiplik değişimi; sonda devlet başına koloni / sistem / stok / savaş / ölü.
   node savunma-dogal.cjs <kontrol> <aday> <kaynak> <ay> [çıktı.json] */
const fs=require('fs'),path=require('path'),zlib=require('zlib'),crypto=require('crypto'),{runtime}=require(path.resolve(__dirname,'../../tests/helpers/runtime'));
const [kc,cand,src,months='12',out]=process.argv.slice(2);const M=+months;const sha=s=>crypto.createHash('sha256').update(s).digest('hex').slice(0,20);
const STEP=`var __m=()=>{G.autoSave=false;G.speed=0;const m=Math.floor(G.day/30);let g=0;while(Math.floor(G.day/30)<=m&&g++<400){G.day+=.5;dailyTick(.5);structTick(.5);colonyBuildTick(.5);if(Math.floor(G.day/30)>m)monthTick();}};
var __dy=k=>{const S=STRUCTS[k];return !!S&&(S.sp==='def'||S.sp==='yard'||k==='platform'||k==='kale_u');};
var __def=()=>{let excess=0,structs=0,stale=0,hi=0;for(const s of G.sys){if(!s.built)continue;for(const k in s.built){const b=s.built[k];if(b===undefined||!__dy(k))continue;structs++;
  if(s.owner>=0&&b!==s.owner){stale++;continue;}if(s.owner===b&&b>1){excess+=(STRUCTS[k].def||40)*(b-1);hi++;}}}return {structs,stale,excess,hi};};
var __own=()=>G.sys.map(s=>s.owner);
var __end=()=>G.emps.filter(e=>!e.wild&&!e.crisisSide).map(e=>({id:e.id,dead:!!e.dead,col:e.colonies.length,sys:G.sys.filter(s=>s.owner===e.id).length,
  res:{min:Math.round(e.res.min||0),ene:Math.round(e.res.ene||0),ara:Math.round(e.res.ara||0),ala:Math.round(e.res.ala||0)},wars:Object.keys(e.war||{}).filter(k=>e.war[k]).length,
  ships:G.fleets.filter(f=>f.e===e.id).reduce((n,f)=>n+f.ships.length,0)}));`;
function load(f){const b=fs.readFileSync(f);return f.endsWith('.gz')?zlib.gunzipSync(b).toString('utf8'):b.toString('utf8');}
const raw=src.includes(':')&&!fs.existsSync(src)?undefined:load(src);
function start(root){const h=runtime({root:path.resolve(root)});h.run(STEP);
 if(raw!==undefined){h.sb.S=raw;if(!h.run('deserialize(S)'))throw Error('yükleme');}
 else{const [seed,size,ai]=src.split(':');h.run(`resetSetupNaming();setupGame({...CFG,seed:${+seed},size:'${size}',aiCount:${+ai},strategic:true});`);}
 h.run('G.autoSave=false;G.speed=0;');return h;}
const J=(h,x)=>JSON.parse(h.run('JSON.stringify('+x+')'));
function trace(root){const h=start(root);const t=[],d=[];let flips=0;let own=J(h,'__own()');const day0=J(h,'G.day'),d0=J(h,'__def()');
 for(let m=0;m<M;m++){h.run('__m()');t.push(sha(h.run('serialize()'))+':'+h.run('RND_STATE'));const o=J(h,'__own()');flips+=o.filter((x,i)=>x!==own[i]&&x>=0).length;own=o;d.push(J(h,'__def()'));}
 return {day0,d0,t,d,flips,end:J(h,'__end()')};}
const K=trace(kc),C=trace(cand);
const first=(a,b)=>{const i=a.findIndex((x,k)=>x!==b[k]);return i<0?null:i+1;};
const tot=(a,f)=>a.reduce((n,x)=>n+(typeof f==='function'?f(x):x[f]),0);
const sumE=e=>({col:tot(e,'col'),sys:tot(e,'sys'),dead:e.filter(x=>x.dead).length,ships:tot(e,'ships'),wars:tot(e,'wars')/2,min:tot(e,x=>x.res.min),ala:tot(e,x=>x.res.ala),ene:tot(e,x=>x.res.ene)});
const res={src:path.basename(src),months:M,startMonth:Math.floor(K.day0/30),firstDiff:first(C.t,K.t),start:K.d0,
 K:{flips:K.flips,excessMonths:K.d.filter(x=>x.excess>0).length,excessMax:Math.max(0,...K.d.map(x=>x.excess)),staleEnd:K.d[M-1].stale,end:sumE(K.end)},
 C:{flips:C.flips,excessMonths:C.d.filter(x=>x.excess>0).length,staleEnd:C.d[M-1].stale,end:sumE(C.end)},perEmp:{K:K.end,C:C.end}};
console.log(JSON.stringify({src:res.src,start:res.startMonth,firstDiff:res.firstDiff,defStart:res.start,K:res.K,C:res.C}));
if(out)fs.writeFileSync(out,JSON.stringify(res,null,1));
