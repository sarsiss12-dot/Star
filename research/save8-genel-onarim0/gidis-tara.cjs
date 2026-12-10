'use strict';
// SAVE8-GENEL-ONARIM.0 — yükle → kaydet bayt taraması: kayıttan N gün ilerlet, her durakta kaydet → yükle → kaydet.
// node gidis-tara.cjs <kök> <kayıt.gz> <gün,gün,...>   → JSON satırı (durak başına bayt / anlam / değer + sıra farkı)
const fs=require('fs'),path=require('path'),zlib=require('zlib');const {runtime}=require(path.resolve(__dirname,'../../tests/helpers/runtime'));
const [root,src,days]=process.argv.slice(2);const b=fs.readFileSync(src);const raw0=(src.endsWith('.gz')?zlib.gunzipSync(b):b).toString('utf8');
const N=runtime({root:path.resolve(root)});N.sb.S=raw0;if(!N.run('deserialize(S)'))throw Error('yükleme');N.run('G.autoSave=false');
const STEP=`(function(){const m=Math.floor(G.day/30);G.day+=.5;dailyTick(.5);structTick(.5);colonyBuildTick(.5);autoExploreTick();if(Math.floor(G.day/30)>m)monthTick();})()`;
const canon=v=>v&&typeof v==='object'?Array.isArray(v)?'['+v.map(canon).join(',')+']':'{'+Object.keys(v).sort().map(k=>JSON.stringify(k)+':'+canon(v[k])).join(',')+'}':JSON.stringify(v);
let done=0;const out=[];
for(const d of days.split(',').map(Number)){while(done<d){N.run(STEP);done+=.5;}
  const raw=N.run('serialize()');const R=runtime({root:path.resolve(root)});R.sb.S=raw;R.run('deserialize(S)');const o=R.run('serialize()');
  const row={d:N.run('G.day'),bytes:raw===o};
  if(!row.bytes){const A=JSON.parse(raw),B=JSON.parse(o);row.semantic=canon(A)===canon(B);const value={},order={};
    const walk=(x,y,p)=>{if(x===y)return;if(!x||!y||typeof x!=='object'||typeof y!=='object'){const k=p.replace(/\.\d+(?=\.|$)/g,'.#');value[k]=value[k]||[0,JSON.stringify(x)?.slice(0,60),JSON.stringify(y)?.slice(0,60)];value[k][0]++;return;}
      const kx=Object.keys(x),ky=Object.keys(y);if(kx.join()!==ky.join()&&[...kx].sort().join()===[...ky].sort().join()){const k=p.replace(/\.\d+(?=\.|$)/g,'.#');order[k]=(order[k]||0)+1;}
      for(const k of new Set([...kx,...ky]))walk(x[k],y[k],p+'.'+k);};walk(A,B,'$');row.value=value;row.order=order;}
  out.push(row);}
console.log(JSON.stringify({src:path.basename(src),rows:out}));
