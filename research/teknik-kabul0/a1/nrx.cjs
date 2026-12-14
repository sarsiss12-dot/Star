// N'de reload yerine verilen ifadeyi @R yarım günde çalıştır; sonuç R'ye mi benziyor?
const fs=require('fs'),path=require('path'),zlib=require('zlib');const [root,f,R,H,expr,...keys]=process.argv.slice(2);const {runtime}=require(path.resolve(root,'tests/helpers/runtime'));
const raw=(b=>f.endsWith('.gz')?zlib.gunzipSync(b).toString():b.toString())(fs.readFileSync(f));
const HALF=`(function(){const m=Math.floor(G.day/30);G.day+=.5;dailyTick(.5);structTick(.5);colonyBuildTick(.5);autoExploreTick();if(Math.floor(G.day/30)>m)monthTick();})()`;
const h=runtime({root:path.resolve(root)});h.sb.S=raw;h.run('deserialize(S)');h.run('G.autoSave=false;G.speed=0');
for(let i=1;i<=+H;i++){h.run(HALF);if(i===+R)h.run(expr);}const N=JSON.parse(h.run('serialize()'));const get=(o,p)=>p.split('.').reduce((a,k)=>a?.[k],o);
for(const k of keys)console.log(k,JSON.stringify(get(N,k))?.slice(0,200));
