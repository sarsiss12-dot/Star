'use strict';
// SAVE8-GENEL-ONARIM.0 — yükle → kaydet: değer farkı ile yalnız anahtar SIRASI farkını ayırır (bayt eşitliği ayrı ölçüt).
// node sira-fark.cjs <kök> <kayıt.gz|setup:tohum:boyut:ai:gün>
const fs=require('fs'),path=require('path'),zlib=require('zlib');const {runtime}=require(path.resolve(__dirname,'../../tests/helpers/runtime'));
const [root,src]=process.argv.slice(2);let raw;
if(src.startsWith('setup:')){const [,seed,size,ai,days]=src.split(':');const h=runtime({root:path.resolve(root)});h.run(`resetSetupNaming();setupGame({...CFG,seed:${+seed},size:'${size}',aiCount:${+ai}});G.autoSave=false;`);
  for(let i=0;i<(+days)*2;i++)h.run(`(function(){const m=Math.floor(G.day/30);G.day+=.5;dailyTick(.5);structTick(.5);colonyBuildTick(.5);autoExploreTick();if(Math.floor(G.day/30)>m)monthTick();})()`);raw=h.run('serialize()');}
else{const b=fs.readFileSync(src);raw=(src.endsWith('.gz')?zlib.gunzipSync(b):b).toString('utf8');}
const r=runtime({root:path.resolve(root)});r.sb.S=raw;if(!r.run('deserialize(S)'))throw Error('yükleme');const out=r.run('serialize()');
const A=JSON.parse(raw),B=JSON.parse(out);const order={},value={};
const walk=(x,y,p)=>{if(x===y)return;if(!x||!y||typeof x!=='object'||typeof y!=='object'){const k=p.replace(/\.\d+(?=\.|$)/g,'.#');value[k]=(value[k]||0)+1;return;}
  const kx=Object.keys(x),ky=Object.keys(y);const sx=[...kx].sort().join(),sy=[...ky].sort().join();
  if(sx===sy&&kx.join()!==ky.join()){const k=p.replace(/\.\d+(?=\.|$)/g,'.#');order[k]=order[k]||{n:0,before:kx.join(','),after:ky.join(',')};order[k].n++;}
  for(const k of new Set([...kx,...ky]))walk(x[k],y[k],p+'.'+k);};
walk(A,B,'$');
const canon=v=>v&&typeof v==='object'?Array.isArray(v)?'['+v.map(canon).join(',')+']':'{'+Object.keys(v).sort().map(k=>JSON.stringify(k)+':'+canon(v[k])).join(',')+'}':JSON.stringify(v);
console.log(JSON.stringify({src:path.basename(src),bytes:raw===out,semantic:canon(A)===canon(B),valueDiff:value,orderDiff:order},null,1));
