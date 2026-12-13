'use strict';/* UZAY-ALTYAPI.0 A1 eşitlik: kontrol (K0 #115) ve aday aynı başlangıçtan M ay; her ay Save8 SHA-256 + RND_STATE.
   N = kesintisiz aday; R = aday her 4 ayda bir serialize → yeni VM'de deserialize → devam; R2 = R'nin kaydı iki kez yüklenip kaydedilir.
   node esitlik.cjs <K0> <aday> <kayıt.sav | seed:boyut:ai> <ay> [çıktı.json] */
const fs=require('fs'),path=require('path'),crypto=require('crypto'),{runtime}=require(path.resolve(__dirname,'../../tests/helpers/runtime'));
const [k0,cand,src,months='12',out]=process.argv.slice(2);const M=+months;const sha=s=>crypto.createHash('sha256').update(s).digest('hex').slice(0,20);
const STEP=`var __m=()=>{G.autoSave=false;G.speed=0;const m=Math.floor(G.day/30);let g=0;while(Math.floor(G.day/30)<=m&&g++<400){G.day+=.5;dailyTick(.5);structTick(.5);colonyBuildTick(.5);if(Math.floor(G.day/30)>m)monthTick();}};`;
function start(root,raw){const h=runtime({root:path.resolve(root)});h.run(STEP);
 if(raw!==undefined){h.sb.S=raw;if(!h.run('deserialize(S)'))throw Error('yükleme');}
 else{const [seed,size,ai,st]=src.split(':');h.run(`resetSetupNaming();setupGame({...CFG,seed:${+seed},size:'${size}',aiCount:${+ai}${st==='s'?',strategic:true':''}});`);}
 h.run('G.autoSave=false;G.speed=0;');return h;}
const raw=src.includes(':')&&!fs.existsSync(src)?undefined:fs.readFileSync(src,'utf8');
const trace=(root,reload)=>{let h=start(root,raw);const t=[];for(let m=0;m<M;m++){h.run('__m()');let s=h.run('serialize()');
  if(reload&&m%4===3){const r=reload===2?(()=>{const x=start(root,s);return x.run('serialize()');})():s;h=start(root,r);s=h.run('serialize()');}
  t.push(sha(s)+':'+h.run('RND_STATE'));}return t;};
const K=trace(k0,0),N=trace(cand,0),R=trace(cand,1),R2=trace(cand,2),KR=trace(k0,1);
const first=(a,b)=>{const i=a.findIndex((x,k)=>x!==b[k]);return i<0?null:i+1;};
const res={src:path.basename(src),months:M,N:first(N,K),R_vs_KR:first(R,KR),R2_vs_KR:first(R2,KR),last:{K:K[M-1],N:N[M-1]}};
console.log(JSON.stringify(res));if(out)fs.writeFileSync(out,JSON.stringify(res));
