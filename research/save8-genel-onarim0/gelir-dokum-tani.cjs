'use strict';
// SAVE8-GENEL-ONARIM.0 — kaydedilmeyen _incomeDetail (yalnız aylık economyTick yazar) AI savaş bütçesinde (aiWarBudget) ne sıklıkla karar girdisi?
// node gelir-dokum-tani.cjs <kök> <kayıt> <gün>  → N ile, aynı anda yüklenmiş R'nin aiWarBudget sonucunu aynı (e,o) çağrılarında karşılaştırır (salt okunur gölge çağrı).
const fs=require('fs'),path=require('path'),zlib=require('zlib');const {runtime}=require(path.resolve(__dirname,'../../tests/helpers/runtime'));
const [root,src,days]=process.argv.slice(2);const b=fs.readFileSync(src);const raw0=(src.endsWith('.gz')?zlib.gunzipSync(b):b).toString();
const HALF=`(function(){const m=Math.floor(G.day/30);G.day+=.5;dailyTick(.5);structTick(.5);colonyBuildTick(.5);autoExploreTick();if(Math.floor(G.day/30)>m)monthTick();})()`;
const N=runtime({root:path.resolve(root)});N.sb.S=raw0;N.run('deserialize(S);G.autoSave=false');
N.run(`var __wb={calls:0,lost:0,net:0,rows:[]};const __o=aiWarBudget;aiWarBudget=function(e,o){const r=__o(e,o);__wb.calls++;if(r.lostNetworkEstimate)__wb.net++;if(__wb.rows.length<4000)__wb.rows.push([G.day,e.id,o.id,r.lostNetworkEstimate,r.ok]);return r;};`);
for(let i=0;i<(+days)*2;i++)N.run(HALF);
const st=JSON.parse(N.run('JSON.stringify({calls:__wb.calls,net:__wb.net,examples:__wb.rows.filter(r=>r[3]).slice(0,8)})'));
console.log(path.basename(src),JSON.stringify(st));
