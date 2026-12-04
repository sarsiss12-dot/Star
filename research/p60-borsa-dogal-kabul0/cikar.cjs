'use strict';
/* P60 kanıt çıkarıcı: kampanya JSON'larından gözlemci bloğunu (p60/p59) + kimlik/son durum alanlarını alır, aylık devlet satırlarını
   kanıt boyutunda tutmak için yalnız 60/120/180/240. aylarda bırakır, tek .json.gz yazar.
   node research/p60-borsa-dogal-kabul0/cikar.cjs <çıkış.json.gz> <ad=dizin>... */
const fs=require('fs'),path=require('path'),zlib=require('zlib');
const [out,...arms]=process.argv.slice(2);const res={};
for(const a of arms){const [name,dir]=a.split('=');res[name]={};
 for(const f of fs.readdirSync(dir).filter(f=>f.endsWith('.json')).sort()){let d;try{d=JSON.parse(fs.readFileSync(path.join(dir,f)));}catch{continue;}
  res[name][f.replace(/\.json$/,'')]={seed:d.seed,size:d.size,aiCount:d.aiCount,months:d.months.length,end:d.end,endReason:d.endReason||null,
   obs:d.p60||d.p59||null,keyMonths:Object.fromEntries([60,120,180,240].filter(m=>d.months[m-1]).map(m=>[m,d.months[m-1]]))};}}
fs.writeFileSync(out,zlib.gzipSync(JSON.stringify(res)));console.log(out,fs.statSync(out).size);
