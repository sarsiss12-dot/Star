'use strict';/* ÇIKARIM-TERRAFORM.0 C16 doğal kısa savaş karşılaştırması (salt ölçüm; dünyaya ölçüm dışında dokunmaz).
   Kontrol (C16 öncesi) ve aday aynı başlangıçtan (tohum:boyut:ai ya da olgun kayıt .sav / .sav.gz) M ay ilerler; her ay Save8 SHA-256 + RND_STATE.
   Her ay: "yabancı sistemde eski kurucu yapısı" (sys.owner≥0, built[k]≠owner; savunma / tersane hariç) sayısı ve bu yapıların eski kurucuya
   akıttığı aylık gelir (min / ara / ene, Dyson ×45) ve röle; sahiplik devri sayısı (yeni ay sahibi farklı sistemler).
   Sonda devlet başına koloni, sistem, stok (min / ene / ara / ala), savaş çifti, ölü devlet.
   node fetih-yapi.cjs <kontrol> <aday> <tohum:boyut:ai | kayıt> <ay> [çıktı.json] */
const fs=require('fs'),path=require('path'),zlib=require('zlib'),crypto=require('crypto'),{runtime}=require(path.resolve(__dirname,'../../tests/helpers/runtime'));
const [kc,cand,src,months='12',out]=process.argv.slice(2);const M=+months;const sha=s=>crypto.createHash('sha256').update(s).digest('hex').slice(0,20);
const STEP=`var __m=()=>{G.autoSave=false;G.speed=0;const m=Math.floor(G.day/30);let g=0;while(Math.floor(G.day/30)<=m&&g++<400){G.day+=.5;dailyTick(.5);structTick(.5);colonyBuildTick(.5);if(Math.floor(G.day/30)>m)monthTick();}};
var __follow=k=>{const S=STRUCTS[k];return !!S&&(S.deposit||S.material||!(S.sp==='def'||S.sp==='yard'||k==='platform'||k==='kale_u'));};
var __stale=()=>{let n=0,min=0,ara=0,ene=0,role=0,sup=0;const rows=[];for(const s of G.sys){if(!s.built||s.owner<0)continue;for(const k in s.built){const b=s.built[k];if(b===undefined||b===s.owner||!__follow(k))continue;
  const S=STRUCTS[k];n++;rows.push(s.id+':'+k+':'+b+'>'+s.owner);if(S.deposit||S.material)continue;if(S.g){min+=S.g.min||0;ara+=S.g.ara||0;ene+=S.g.ene||0;}if(S.sp==='dyson')ene+=45;if(S.sp==='role')role++;}}
  return {n,min,ara,ene,role,rows:rows.slice(0,12)};};
var __own=()=>G.sys.map(s=>s.owner);
var __end=()=>G.emps.filter(e=>!e.wild&&!e.crisisSide).map(e=>({id:e.id,dead:!!e.dead,col:e.colonies.length,sys:G.sys.filter(s=>s.owner===e.id).length,
  res:{min:Math.round(e.res.min||0),ene:Math.round(e.res.ene||0),ara:Math.round(e.res.ara||0),ala:Math.round(e.res.ala||0)},wars:Object.keys(e.war||{}).filter(k=>e.war[k]).length,role:(e.structs||{}).role||0,
  sens:G.sys.filter(s=>s.built&&s.built.sensor===e.id).length,sensOwn:G.sys.filter(s=>s.built&&s.built.sensor===e.id&&s.owner===e.id).length,structs:G.sys.reduce((n,s)=>n+Object.values(s.built||{}).filter(b=>b===e.id).length,0)}));`;
function load(f){const b=fs.readFileSync(f);return f.endsWith('.gz')?zlib.gunzipSync(b).toString('utf8'):b.toString('utf8');}
const raw=src.includes(':')&&!fs.existsSync(src)?undefined:load(src);
function start(root){const h=runtime({root:path.resolve(root)});h.run(STEP);
 if(raw!==undefined){h.sb.S=raw;if(!h.run('deserialize(S)'))throw Error('yükleme');}
 else{const [seed,size,ai]=src.split(':');h.run(`resetSetupNaming();setupGame({...CFG,seed:${+seed},size:'${size}',aiCount:${+ai},strategic:true});`);}
 h.run('G.autoSave=false;G.speed=0;');return h;}
const J=(h,x)=>JSON.parse(h.run('JSON.stringify('+x+')'));
function trace(root){const h=start(root);const t=[],st=[];let flips=0;const st0=J(h,'__stale()');let own=J(h,'__own()');const day0=J(h,'G.day');
 for(let m=0;m<M;m++){h.run('__m()');t.push(sha(h.run('serialize()'))+':'+h.run('RND_STATE'));const o=J(h,'__own()');flips+=o.filter((x,i)=>x!==own[i]&&x>=0).length;own=o;
  const s=J(h,'__stale()');st.push({n:s.n,min:s.min,ara:s.ara,ene:s.ene,role:s.role});}
 return {day0,t,st,st0,flips,stEnd:J(h,'__stale()'),end:J(h,'__end()')};}
const K=trace(kc),C=trace(cand);
const first=(a,b)=>{const i=a.findIndex((x,k)=>x!==b[k]);return i<0?null:i+1;};
const sum=(st,f)=>st.reduce((a,x)=>a+x[f],0);
const res={src:path.basename(src),months:M,startMonth:Math.floor(K.day0/30),firstDiff:first(C.t,K.t),
 K:{flips:K.flips,stale0:K.st0.n,staleEnd:K.stEnd,staleMonths:K.st.filter(x=>x.n>0).length,leakMin:sum(K.st,'min'),leakAra:sum(K.st,'ara'),leakEne:sum(K.st,'ene'),leakRoleMonths:K.st.filter(x=>x.role>0).length},
 C:{flips:C.flips,stale0:C.st0.n,staleEnd:C.stEnd,staleMonths:C.st.filter(x=>x.n>0).length},
 end:{K:K.end,C:C.end},last:{K:K.t[M-1],C:C.t[M-1]}};
const tot=(a,f)=>a.reduce((n,x)=>n+(typeof f==='function'?f(x):x[f]),0);res.sum={K:{sens:tot(K.end,'sens'),sensOwn:tot(K.end,'sensOwn'),structs:tot(K.end,'structs'),col:tot(K.end,'col'),dead:K.end.filter(x=>x.dead).length,min:tot(K.end,x=>x.res.min),ala:tot(K.end,x=>x.res.ala)},C:{sens:tot(C.end,'sens'),sensOwn:tot(C.end,'sensOwn'),structs:tot(C.end,'structs'),col:tot(C.end,'col'),dead:C.end.filter(x=>x.dead).length,min:tot(C.end,x=>x.res.min),ala:tot(C.end,x=>x.res.ala)}};
console.log(JSON.stringify({sum:res.sum,src:res.src,start:res.startMonth,firstDiff:res.firstDiff,K:res.K,C:{flips:C.flips,stale0:res.C.stale0,staleEnd:res.C.staleEnd.n,staleMonths:res.C.staleMonths}}));
if(out)fs.writeFileSync(out,JSON.stringify(res,null,1));
