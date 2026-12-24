'use strict';
// SAVE8-GENEL-ONARIM.0 Kapı D tanısı (salt gözlem): duraklatılmış dünyada yalnız sunum çağrıları (UI.refresh çeşitli paneller, UI.tick,
// View.draw seçili filo + lojistik/operasyon katmanı, çizim kurtarması runRecovery) Save8'e, RNG'ye ve kaydedilmeyen sys._reach'e yazar mı?
// node ui-yazma-tani.cjs <kök> [kayıt|setup:tohum:boyut:ai] [önGün=40]
const fs=require('fs'),path=require('path'),zlib=require('zlib');
const [root0,src='setup:11:ulu:9',days='40']=process.argv.slice(2);const root=path.resolve(root0);
const {runtime}=require(path.resolve(__dirname,'../../tests/helpers/runtime'));const h=runtime({root});
if(src.startsWith('setup:')){const [,seed,size,ai]=src.split(':');h.run(`resetSetupNaming();setupGame({...CFG,seed:${+seed},size:${JSON.stringify(size)},aiCount:${+ai}});`);}
else{const b=fs.readFileSync(src);h.sb.S=(src.endsWith('.gz')?zlib.gunzipSync(b):b).toString('utf8');if(!h.run('deserialize(S)'))throw Error('yükleme');}
h.run(`G.autoSave=false;for(let i=0;i<${+days}*2;i++){const b=Math.floor(G.day/30);G.day+=.5;dailyTick(.5);structTick(.5);colonyBuildTick(.5);autoExploreTick();if(Math.floor(G.day/30)>b)monthTick();}G.speed=0;`);
const snap=()=>JSON.parse(h.run(`JSON.stringify({s:serialize(),r:String(RND_STATE),reach:G.sys.map(s=>s._reach).join(',')})`));
function diff(a,b){const A=JSON.parse(a),B=JSON.parse(b),g={};let n=0;const walk=(x,y,p)=>{if(JSON.stringify(x)===JSON.stringify(y))return;
  if(x&&y&&typeof x==='object'&&typeof y==='object'){for(const k of new Set([...Object.keys(x),...Object.keys(y)]))walk(x[k],y[k],p+'.'+k);return;}
  n++;const k=p.replace(/\.\d+(?=\.|$)/g,'.#');g[k]=(g[k]||0)+1;};walk(A,B,'$');return {n,g};}
const steps={
  gunIlerlet_olcumDisi:`G.day+=1;Commerce.tick(1);`,
  refreshSistem:`UI.cur='sistem';View.selSys=G.sys[G.p.home];UI.refresh();`,
  refreshFilo:`UI.cur='filo';View.sel=G.fleets.find(f=>f.e===0&&f.ships.length)||null;UI.refresh();`,
  refreshDiplo:`UI.cur='diplo';UI.refresh();`,
  tick:`UI.tick();`,
  recovery0:`runRecovery('visible',0);`,
  drawLogi:`View.sel=G.fleets.find(f=>f.e===0&&f.ships.length&&f.sys>=0)||null;if(typeof LOGI_ON!=='undefined')LOGI_ON=true;View.draw(performance.now());View.draw(performance.now()+16);`,
  recovery:`G.emps[0].colonies.length&&(G.sys[G.emps[0].colonies[0].s].planets[G.emps[0].colonies[0].p].col.b.kale=(G.sys[G.emps[0].colonies[0].s].planets[G.emps[0].colonies[0].p].col.b.kale||0));runRecovery('visible',0);`
};
const out={root,src,days:+days,steps:{}};const SKIP=new Set(['gunIlerlet_olcumDisi']);
for(const [k,code] of Object.entries(steps)){if(SKIP.has(k)){h.run(code);continue;}const a=snap();let err=null;try{h.run(code);}catch(e){err=String(e.message).slice(0,120);}const b=snap();
  out.steps[k]={err,save8Same:a.s===b.s,rngSame:a.r===b.r,reachSame:a.reach===b.reach,diff:a.s===b.s?null:diff(a.s,b.s)};}
console.log(JSON.stringify(out,null,1));
