'use strict';
// SAVE8-GENEL-ONARIM.0 Kapı A — A/A gözlemci: nr.cjs'in her yarım gün yaptığı okumalar (serialize, RND_STATE, G.sys[*]._reach, ekonomi/filo özeti)
// dünyayı değiştirmez. Çıplak koşu (yalnız sonda serialize) ile gözlemli koşu aynı girdiyle: son Save8 + RNG + gün + stok + cephe birebir.
// node aa-gozlemci.cjs <kök> <kayıt|setup:tohum:boyut:ai> <gün>
const fs=require('fs'),path=require('path'),zlib=require('zlib'),crypto=require('crypto');const {runtime}=require(path.resolve(__dirname,'../../tests/helpers/runtime'));
const [root,src,days]=process.argv.slice(2);const sha=s=>crypto.createHash('sha256').update(s).digest('hex').slice(0,16);
const HALF=`(function(){const m=Math.floor(G.day/30);G.day+=.5;dailyTick(.5);structTick(.5);colonyBuildTick(.5);autoExploreTick();if(Math.floor(G.day/30)>m)monthTick();})()`;
const mk=()=>{const h=runtime({root:path.resolve(root)});if(src.startsWith('setup:')){const [,seed,size,ai]=src.split(':');h.run(`resetSetupNaming();setupGame({...CFG,seed:${+seed},size:'${size}',aiCount:${+ai}});G.autoSave=false;`);}
  else{const b=fs.readFileSync(src);h.sb.S=(src.endsWith('.gz')?zlib.gunzipSync(b):b).toString();h.run('deserialize(S);G.autoSave=false');}return h;};
const sum=h=>JSON.stringify(JSON.parse(h.run(`JSON.stringify({d:G.day,rng:RND_STATE,res:G.emps.map(e=>e.res),fronts:(G.warLedger&&G.warLedger.fronts||[]).length,fl:G.fleets.length})`)));
const A=mk(),B=mk();
for(let i=0;i<(+days)*2;i++){A.run(HALF);B.run(HALF);B.run('serialize()');B.run('RND_STATE');B.run('G.sys.map(s=>s._reach).join(",")');B.run('JSON.stringify(G.emps.map(e=>[e.inc,e.mods,e.luxury]))');}
const a=A.run('serialize()'),b=B.run('serialize()');
console.log(JSON.stringify({src:path.basename(src),days:+days,save:sha(a)===sha(b),sha:sha(a),summary:sum(A)===sum(B)}));
