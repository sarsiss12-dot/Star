'use strict';
// SAVE8-GENEL-ONARIM.0 — kesintisiz kampanyadan ay kontrol noktası Save8 kesitleri (gzip).
// node kesit-uret.cjs <kök> <tohum> <boyut> <ai> <ay,ay,...> <çıkış dizini>
const fs=require('fs'),path=require('path'),zlib=require('zlib'),{createHash}=require('crypto');
const {runtime}=require(path.resolve(__dirname,'../../tests/helpers/runtime'));
const [root,seed,size,ai,monthsT,out]=process.argv.slice(2);const months=monthsT.split(',').map(Number);const last=Math.max(...months);
fs.mkdirSync(out,{recursive:true});const h=runtime({root:path.resolve(root)});
h.run(`resetSetupNaming();setupGame({...CFG,seed:${+seed},size:${JSON.stringify(size)},aiCount:${+ai}});G.autoSave=false;`);
const t0=Date.now();const rows=[];
for(let m=1;m<=last&&!h.run('G.over');m++){
  h.run(`{const m=Math.floor(G.day/30);do{G.day+=.5;dailyTick(.5);structTick(.5);colonyBuildTick(.5);autoExploreTick();}while(Math.floor(G.day/30)===m);monthTick();}`);
  if(months.includes(m)){const raw=h.run('serialize()');const f=path.join(out,`${size}-${ai}-s${seed}-m${m}.save.gz`);
    fs.writeFileSync(f,zlib.gzipSync(raw));const r={m,day:h.run('G.day'),sha:createHash('sha256').update(raw).digest('hex'),rng:h.run('RND_STATE'),s:Math.round((Date.now()-t0)/1000)};rows.push(r);console.log(JSON.stringify(r));}
}
fs.writeFileSync(path.join(out,`${size}-${ai}-s${seed}.json`),JSON.stringify({root:path.resolve(root),seed:+seed,size,ai:+ai,rows},null,1)+'\n');
