'use strict';// rt.cjs + yeni oyun (seed:boyut:ai) + bayat mods teşhisi (hangi devlet, hangi mod anahtarı, threat)
const fs=require('fs'),path=require('path');const [root,src,months='12',from='1']=process.argv.slice(2);
const {runtime}=require(path.resolve(root,'tests/helpers/runtime'));
const STEP=`var __m=()=>{G.autoSave=false;G.speed=0;const m=Math.floor(G.day/30);let g=0;while(Math.floor(G.day/30)<=m&&g++<400){G.day+=.5;dailyTick(.5);structTick(.5);colonyBuildTick(.5);if(Math.floor(G.day/30)>m)monthTick();}};`;
const start=raw=>{const h=runtime({root:path.resolve(root)});h.run(STEP);if(raw===undefined){const [seed,size,ai]=src.split(':');h.run(`resetSetupNaming();setupGame({...CFG,seed:${+seed},size:'${size}',aiCount:${+ai},strategic:true});`);}else{h.sb.S=raw;if(!h.run('deserialize(S)'))throw Error('yükleme');}h.run('G.autoSave=false;G.speed=0;');return h;};
let h=start(fs.existsSync(src)?fs.readFileSync(src,'utf8'):undefined);
for(let m=1;m<=+months;m++){h.run('__m()');if(m<+from)continue;const s=h.run('serialize()');const s2=start(s).run('serialize()');
 if(s===s2){console.log('AY',m,'eşit');continue;}
 const a=JSON.parse(s),b=JSON.parse(s2);const emps=[];a.emps.forEach((e,i)=>{if(JSON.stringify(e)!==JSON.stringify(b.emps[i]))emps.push(i+':'+Object.keys(e.mods||{}).filter(k=>e.mods[k]!==b.emps[i].mods?.[k]).join(',')+' thr='+e.threat+' frz='+e.threatFrozen);});
 const other=Object.keys(a).filter(k=>k!=='emps'&&JSON.stringify(a[k])!==JSON.stringify(b[k]));
 console.log('AY',m,'day',a.day,'devlet',emps.join(' | '),'diğer',other.join(','));fs.writeFileSync(`rt2-${src.replace(/[:/]/g,'_')}-m${m}.sav`,s);}
