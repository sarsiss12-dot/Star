// N ve R'yi (reload @R) H yarım-güne kadar yürüt, verilen anahtar yollarını karşılaştır
const fs=require('fs'),path=require('path'),zlib=require('zlib');const [root,f,R='30',H='40',...keys]=process.argv.slice(2);const {runtime}=require(path.resolve(root,'tests/helpers/runtime'));
const raw=(b=>f.endsWith('.gz')?zlib.gunzipSync(b).toString():b.toString())(fs.readFileSync(f));
const HALF=`(function(){const m=Math.floor(G.day/30);G.day+=.5;dailyTick(.5);structTick(.5);colonyBuildTick(.5);autoExploreTick();if(Math.floor(G.day/30)>m)monthTick();})()`;
const open=s=>{const h=runtime({root:path.resolve(root)});h.sb.S=s;h.run('deserialize(S)');h.run('G.autoSave=false;G.speed=0');return h;};
const go=(rl)=>{let h=open(raw);for(let i=1;i<=+H;i++){h.run(HALF);if(rl&&i===+R)h=open(h.run('serialize()'));}return JSON.parse(h.run('serialize()'));};
const N=go(false),X=go(true);const get=(o,p)=>p.split('.').reduce((a,k)=>a?.[k],o);
for(const k of keys){const a=JSON.stringify(get(N,k)),b=JSON.stringify(get(X,k));console.log(k,a===b?'EŞİT':'\n N: '+a?.slice(0,700)+'\n R: '+b?.slice(0,700));}
