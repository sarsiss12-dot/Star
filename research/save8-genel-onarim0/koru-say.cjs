'use strict';
// SAVE8-GENEL-ONARIM.0 — yüklemede korunan / eski yola düşen devlet sayısı (LOAD_KEEP_LAST), kayıt + ay içi duraklar.
// node koru-say.cjs <kök> <gün,gün..> <kayıt...>  (reddedilen devlette hangi denetimin düştüğü de yazılır)
const fs=require('fs'),path=require('path'),zlib=require('zlib');const {runtime}=require(path.resolve(__dirname,'../../tests/helpers/runtime'));
const [root,days,...files]=process.argv.slice(2);let K=0,Rj=0;
const HALF=`(function(){const m=Math.floor(G.day/30);G.day+=.5;dailyTick(.5);structTick(.5);colonyBuildTick(.5);autoExploreTick();if(Math.floor(G.day/30)>m)monthTick();})()`;
for(const f of files){const b=fs.readFileSync(f);const raw=(f.endsWith('.gz')?zlib.gunzipSync(b):b).toString();const N=runtime({root:path.resolve(root)});N.sb.S=raw;N.run('deserialize(S);G.autoSave=false');let done=0;const row=[];
 for(const d of days.split(',').map(Number)){while(done<d){N.run(HALF);done+=.5;}const s=N.run('serialize()');const R=runtime({root:path.resolve(root)});R.sb.S=s;R.run('deserialize(S)');
  const L=JSON.parse(R.run('JSON.stringify(LOAD_KEEP_LAST)'));K+=L.kept;Rj+=L.rejected;
  let why='';if(L.rejected){why=R.run(`(()=>{const d=JSON.parse(S);return d.emps.filter(e=>!e.dead).map(e=>{const x=G.emps[e.id];return e.id+':'+[loadKeepValid(e,d.emps.length,d.day)?'':'yapı'].join('')}).filter(x=>!x.endsWith(':')).join(' ')})()`);}
  row.push(d+':'+L.kept+'/'+L.rejected+(why?'('+why+')':''));}
 console.log(path.basename(f),row.join(' '));}
console.log('TOPLAM korunan',K,'reddedilen',Rj);
