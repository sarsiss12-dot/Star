'use strict';
// SAVE8-GENEL-ONARIM.0 Kapı I — yükleme / kayıt / ilk adım / ilk ay CPU, K0 ↔ aday (ya da A/A), aynı Node süreci, ABBA.
// node yukleme-abba.cjs <kökA> <kökB> <kayıt...>   (N=tur [6], OUT=çıkış.json, SADE_ILK=1 ay adımlarını atlar)
// Örnek başına (her kök kendi vm'inde, gerçek saat): deserialize (= applySaveData + rebuild + economyTick(true) [+ adayda loadKeep]),
// serialize, ilk yarım gün (dailyTick/struct/colonyBuild), ay sonuna kadar kalan yarım günler + monthTick (ilk ay). Sıra ABBA.
// Her turda iki kolun ilk ay sonu Save8 SHA-256 + RNG'si kaydedilir (kesintisiz motor iki kolda aynı olmalı: yükleme farkı dışında).
const fs=require('fs'),path=require('path'),zlib=require('zlib'),crypto=require('crypto');const {runtime}=require(path.resolve(__dirname,'../../tests/helpers/runtime'));
const [ra,rb,...saves]=process.argv.slice(2);const N=+(process.env.N||6);
const phases=['load','save','tick'];
if(process.env.SADE_ILK!=='1')phases.push('month');
const now=()=>Number(process.hrtime.bigint())/1e6;
const sha=s=>crypto.createHash('sha256').update(s).digest('hex');
function measure(fn){
  const start=now(),cpu=process.cpuUsage();
  const value=fn();
  const {user,system}=process.cpuUsage(cpu);
  return {value,wall:now()-start,cpu:(user+system)/1000};
}
const HALF=`(function(){const m=Math.floor(G.day/30);G.day+=.5;dailyTick(.5);structTick(.5);colonyBuildTick(.5);autoExploreTick();if(Math.floor(G.day/30)>m)monthTick();})()`;
function one(root,raw){const h=runtime({root:path.resolve(root)});h.sb.S=raw;
  const load=measure(()=>h.run('deserialize(S)'));
  if(!load.value)throw Error('yükleme');
  h.run('G.autoSave=false');
  const save=measure(()=>h.run('serialize()'));
  const day=h.run('G.day');
  const tick=measure(()=>h.run(HALF));
  const measures={load,save,tick};
  if(phases.includes('month')){
    const rest=measure(()=>h.run(`(function(){const m=${Math.floor(day/30)};while(Math.floor(G.day/30)===m)${HALF};})()`));
    measures.month={wall:tick.wall+rest.wall,cpu:tick.cpu+rest.cpu};
  }
  const timings=unit=>Object.fromEntries(phases.map(name=>[name,measures[name][unit]]));
  return {wall:timings('wall'),cpu:timings('cpu'),bytes:save.value===raw,end:sha(h.run('serialize()'))+':'+h.run('RND_STATE')};}
const q=(a,p)=>{const s=[...a].sort((x,y)=>x-y);return s[Math.min(s.length-1,Math.floor(p*(s.length-1)+.5))];};
const res={};
for(const f of saves){const b=fs.readFileSync(f);const raw=(f.endsWith('.gz')?zlib.gunzipSync(b):b).toString('utf8');const A=[],B=[];
  one(ra,raw);one(rb,raw); // ısınma
  for(let i=0;i<N;i++){if(i%2===0){A.push(one(ra,raw));B.push(one(rb,raw));}else{B.push(one(rb,raw));A.push(one(ra,raw));}}
  const row={samples:{A,B},inputSha256:sha(raw)};
  for(const unit of ['wall','cpu']){
    row[unit]={};
    for(const k of phases){
      const a=A.map(x=>x[unit][k]),b=B.map(x=>x[unit][k]);
      row[unit][k]={A:{p50:q(a,.5),p95:q(a,.95)},B:{p50:q(b,.5),p95:q(b,.95)},d50:(q(b,.5)/q(a,.5)-1)*100,d95:(q(b,.95)/q(a,.95)-1)*100};
    }
  }
  row.bytes={A:A[0].bytes,B:B[0].bytes};row.endSame=A.every((x,i)=>x.end===B[i].end);row.endA=A[0].end;row.endB=B[0].end;
  row.endPhase=phases.at(-1);
  res[path.basename(f)]=row;
  console.log(path.basename(f),Object.entries(row.cpu).map(([k,v])=>`${k} CPU A${v.A.p50.toFixed(1)}/${v.A.p95.toFixed(1)} B${v.B.p50.toFixed(1)}/${v.B.p95.toFixed(1)} Δ50 ${v.d50.toFixed(1)}% Δ95 ${v.d95.toFixed(1)}%`).join(' | '),'bayt',JSON.stringify(row.bytes),'son örnek aynı',row.endSame);}
if(process.env.OUT)fs.writeFileSync(process.env.OUT,JSON.stringify(res,null,1)+'\n');
