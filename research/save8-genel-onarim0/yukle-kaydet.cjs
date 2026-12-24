'use strict';
// SAVE8-GENEL-ONARIM.0 — yükle → kaydet bayt / alan farkı (yol deseni gruplu). Kayıt N'de üretilmiş olmalı (MP host / SP kesintisiz).
// node yukle-kaydet.cjs <kök> <çıkış.json> <kayıt(.gz|.json|.save)...>
const fs=require('fs'),path=require('path'),zlib=require('zlib');const {runtime}=require(path.resolve(__dirname,'../../tests/helpers/runtime'));
const [root,out,...files]=process.argv.slice(2);const res={};
for(const f of files){const b=fs.readFileSync(f);let raw=(f.endsWith('.gz')?zlib.gunzipSync(b):b).toString('utf8');
  try{const j=JSON.parse(raw);if(j&&j.save&&typeof j.save==='string')raw=j.save;else if(j&&j.save8)raw=typeof j.save8==='string'?j.save8:JSON.stringify(j.save8);}catch(e){}
  const r=runtime({root:path.resolve(root)});r.sb.S=raw;if(!r.run('deserialize(S)'))throw Error('yükleme '+f);const o=r.run('serialize()');
  const A=JSON.parse(raw),B=JSON.parse(o),groups={};let count=0;
  const walk=(x,y,p)=>{if(JSON.stringify(x)===JSON.stringify(y))return;if(!x||!y||typeof x!=='object'||typeof y!=='object'){const k=p.replace(/\.\d+(?=\.|$)/g,'.#');groups[k]=(groups[k]||0)+1;count++;return;}
    for(const k of new Set([...Object.keys(x),...Object.keys(y)]))walk(x[k],y[k],p+'.'+k);};
  walk(A,B,'$');res[path.basename(f)]={same:raw===o,count,day:A.day===B.day,groups};
  console.log(path.basename(f),raw===o,count);}
fs.writeFileSync(out,JSON.stringify(res,null,1)+'\n');
