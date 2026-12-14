// SON-DÜZELTME-SAVE0 P1 — küçük görüş maliyeti: aynı kayıttan K0 / aday, 10 gün (20 yarım gün), ABBA × 2; aday ayrıca visionSync
// sayısı / tazeleme sayısı / anahtar süresi. Gerçek saat (process.hrtime). node maliyet.cjs <K0 kök> <aday kök> <kayıt.sav.gz>
'use strict';
const fs=require('fs'),zlib=require('zlib'),path=require('path');const {runtime}=require(path.resolve(__dirname,'../../tests/helpers/runtime'));
const [A,B,file]=process.argv.slice(2);const raw=zlib.gunzipSync(fs.readFileSync(file)).toString();
const HALF='(function(){const m=Math.floor(G.day/30);G.day+=.5;dailyTick(.5);structTick(.5);colonyBuildTick(.5);autoExploreTick();if(Math.floor(G.day/30)>m)monthTick();})()';
const hs={};for(const [k,r] of [['A',A],['B',B]]){const h=runtime({root:path.resolve(r)});h.sb.__now=()=>Number(process.hrtime.bigint())/1e6;h.sb.raw=raw;if(h.run('deserialize(raw)')!==true)throw Error('y');h.run('G.autoSave=false;G.speed=0;');hs[k]=h;}
// aday: sayaç sarmalayıcıları (yalnız ölçüm; sonuç değişmez)
hs.B.run(`globalThis.__vs={calls:0,refresh:0,keyMs:0};{const s0=visionSync,k0=visionInputKey;visionInputKey=function(){const t=__now();const r=k0();__vs.keyMs+=__now()-t;return r;};visionSync=function(){__vs.calls++;const r=s0();if(r)__vs.refresh++;return r;};}`);
const save0=hs.A.run('serialize()');const t={A:[],B:[]};const snap={};
for(const k of ['A','B'])snap[k]=hs[k].run('serialize()');
const runBlock=k=>{const h=hs[k];h.sb.raw=snap[k];h.run('deserialize(raw)');h.run('G.autoSave=false;G.speed=0;');const t0=Number(process.hrtime.bigint())/1e6;for(let i=0;i<20;i++)h.run(HALF);return Number(process.hrtime.bigint())/1e6-t0;};
for(const k of ['A','B','B','A','A','B','B','A'])t[k].push(runBlock(k));
const med=a=>a.slice().sort((x,y)=>x-y)[a.length>>1];
console.log(JSON.stringify({file:path.basename(file),sys:hs.A.run('G.sys.length'),fleets:hs.A.run('G.fleets.length'),msK0:t.A.map(x=>+x.toFixed(1)),msAday:t.B.map(x=>+x.toFixed(1)),
 medOran:+(med(t.B)/med(t.A)).toFixed(3),aday4Blok:JSON.parse(hs.B.run('JSON.stringify(__vs)'))}));
