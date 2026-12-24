'use strict';
// SAVE8-GENEL-ONARIM.0 Kapı B tanısı (salt gözlem): kesintisiz oyunda bir anda uygulanmış sys._reach ile o anın girdilerinden
// hesaplanan (yüklemenin kuracağı) yarıçap farkı; nedeni ve karar etkisi. Dünyaya yazmaz: bayat ve taze yarıçap ayrı dizilerde,
// claimOf / canEnter / isSupplyNode her iki durumda G.sys._reach geçici takasla okunur ve geri konur; borderPressure günü aynı.
// node reach-tani.cjs <kök> <kayıt.gz|setup:tohum:boyut:ai> <adımGün> <toplamGün> [çıkış.json]
const fs=require('fs'),path=require('path'),zlib=require('zlib');
const {runtime}=require(path.resolve(__dirname,'../../tests/helpers/runtime'));
const [root,src,stepT,totalT,outF]=process.argv.slice(2);const h=runtime({root:path.resolve(root)});
if(src.startsWith('setup:')){const [,seed,size,ai]=src.split(':');h.run(`resetSetupNaming();setupGame({...CFG,seed:${+seed},size:${JSON.stringify(size)},aiCount:${+ai}});`);}
else{const b=fs.readFileSync(src);h.sb.S=(src.endsWith('.gz')?zlib.gunzipSync(b):b).toString('utf8');if(!h.run('deserialize(S)'))throw Error('yükleme');}
h.run('G.autoSave=false;');
h.run(String.raw`
globalThis.__reachProbe=function(){
  const stale=G.sys.map(s=>s._reach),fresh=G.sys.map(s=>borderReach(s));
  const diff=[];for(let i=0;i<stale.length;i++)if(stale[i]!==fresh[i])diff.push(i);
  if(!diff.length)return {day:G.day,n:0};
  const keep=G.emps.map(x=>[x,['_powAt','_powC','_pressAt','_press'].map(k=>Object.getOwnPropertyDescriptor(x,k))]);
  const setR=a=>{for(let i=0;i<a.length;i++)G.sys[i]._reach=a[i];};
  const live=G.emps.filter(e=>!e.dead&&!e.wild&&!e.crisisSide);
  const look=a=>{setR(a);const claim=G.sys.map(s=>s.owner>=0?s.owner:claimOf(s));
    const enter={},supply={};for(const e of live){enter[e.id]=G.sys.map(s=>canEnter(e,s)?1:0).join('');supply[e.id]=G.sys.map(s=>isSupplyNode(e,s)?1:0).join('');}
    return {claim,enter,supply};};
  const A=look(stale),B=look(fresh);setR(stale);
  for(const [x,ds] of keep)['_powAt','_powC','_pressAt','_press'].forEach((k,i)=>{if(ds[i])Object.defineProperty(x,k,ds[i]);else delete x[k];});
  const flips=[];for(let i=0;i<G.sys.length;i++)if(A.claim[i]!==B.claim[i])flips.push([i,A.claim[i],B.claim[i]]);
  let enterN=0,supplyN=0;for(const e of live){for(let i=0;i<G.sys.length;i++){if(A.enter[e.id][i]!==B.enter[e.id][i])enterN++;if(A.supply[e.id][i]!==B.supply[e.id][i])supplyN++;}}
  // neden sınıfı: odak (garnizon), kale/liman, nüfus, sahiplik/başkent, sensör/civic — bayat değer kaynakları ayrıca bilinmez; taze girdi özeti
  const why=diff.slice(0,12).map(i=>{const s=G.sys[i];return {sys:i,owner:s.owner,stale:stale[i]===undefined?null:+stale[i].toFixed(3),fresh:+fresh[i].toFixed(3),
    cols:s.planets.filter(p=>p.col).map(p=>({pop:p.col.pop,kale:p.col.b.kale||0,liman:p.col.b.liman||0,f:p.col.f||null,fcd:p.col.fcd||0}))};});
  return {day:G.day,n:diff.length,claimFlips:flips.length,flips:flips.slice(0,10),enterN,supplyN,why};
};`);
const step=Number(stepT),total=Number(totalT),rows=[];
const STEP=`(function(){const m=Math.floor(G.day/30);G.day+=.5;dailyTick(.5);structTick(.5);colonyBuildTick(.5);autoExploreTick();if(Math.floor(G.day/30)>m)monthTick();})()`;
const rng0=h.run('RND_STATE'),save0=h.run('serialize()').length;
for(let d=0;d<total;d+=step){for(let i=0;i<step*2;i++)h.run(STEP);const save=h.run('serialize()'),rng=h.run('RND_STATE');
  const r=JSON.parse(h.run('JSON.stringify(__reachProbe())'));
  if(h.run('serialize()')!==save||h.run('RND_STATE')!==rng)throw Error('gözlem dünyayı değiştirdi');rows.push(r);}
const sum={src:path.basename(src),days:total,step,samples:rows.length,staleSamples:rows.filter(r=>r.n).length,maxStale:Math.max(0,...rows.map(r=>r.n)),
  flipSamples:rows.filter(r=>r.claimFlips).length,enterSamples:rows.filter(r=>r.enterN).length,supplySamples:rows.filter(r=>r.supplyN).length};
console.log(JSON.stringify(sum));
if(outF){fs.mkdirSync(path.dirname(outF),{recursive:true});fs.writeFileSync(outF,JSON.stringify({sum,rows},null,1)+'\n');}
