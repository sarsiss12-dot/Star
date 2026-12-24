'use strict';
// SAVE8-GENEL-ONARIM.0 — N / R / R2 kilit adım gözlemcisi.
// N: kesintisiz; R: T anında serialize → yeni çalışma zamanında deserialize; R2: R'nin yük-kaydet çıktısı yeniden yüklenir.
// Aynı süreçte üç ayrı vm çalışma zamanı, yarım gün adımlarla birlikte ilerler; her adımda Save8 SHA + RNG + kaydedilmeyen
// sys._reach karşılaştırılır. Gözlem salt okunur (serialize + _reach okuma); A/A için GOZLEM=0 ile yalnız son durum.
// node nr.cjs <kök> <kaynak> <önGün> <sonrakiGün> [çıkış.json]   GOZLEM=ay: ilk 2 gün + yalnız ay sonları (uzun ufuk)
//   kaynak: kayıt dosyası (.json/.save/.gz) ya da setup:<tohum>:<boyut>:<ai>
//   önGün: kaynaktan sonra kayıt anına kadar ilerlenecek oyun günü (0,5 katı; ay sınırını geçebilir)
const fs=require('fs'),path=require('path'),zlib=require('zlib'),{createHash}=require('crypto');
const {runtime}=require(path.resolve(__dirname,'../../tests/helpers/runtime'));
const [root,src,preT,postT,outF]=process.argv.slice(2);
const pre=Number(preT),post=Number(postT);const OBS=process.env.GOZLEM!=='0';const MONTHLY=process.env.GOZLEM==='ay';
const R2ON=process.env.R2!=='0';const DETAIL=Number(process.env.DETAY||3);
const WITNESS=process.env.TANIK==='1';
const sha=s=>createHash('sha256').update(s).digest('hex').slice(0,16);
const readSave=f=>{const b=fs.readFileSync(f);return (f.endsWith('.gz')?zlib.gunzipSync(b):b).toString('utf8');};
function mk(){const h=runtime({root:path.resolve(root)});h.run('G.autoSave=false;');return h;}
function load(h,raw){h.sb.__raw=raw;const ok=h.run('deserialize(__raw)');delete h.sb.__raw;
  if(!ok)throw Error('yükleme reddi '+h.run('JSON.stringify(SAVE_LOAD_REJECT)'));h.run('G.autoSave=false;');}
const STEP=`(function(){const m=Math.floor(G.day/30);G.day+=.5;dailyTick(.5);structTick(.5);colonyBuildTick(.5);autoExploreTick();
  if(Math.floor(G.day/30)>m)monthTick();return G.day;})()`;
const step=h=>h.run(STEP);
const reach=h=>h.run('G.sys.map(s=>s._reach===undefined?null:+s._reach.toFixed(9)).join(",")');
const state=h=>{const raw=h.run('serialize()');return {raw,sha:sha(raw),rng:h.run('RND_STATE'),reach:reach(h),day:h.run('G.day')};};
function diff(a,b,lim=40){const A=JSON.parse(a),B=JSON.parse(b);const groups={};let n=0;const ex=[];
  const walk=(x,y,p)=>{if(x===y)return;if(typeof x!=='object'||typeof y!=='object'||!x||!y){n++;const k=p.replace(/\.\d+(?=\.|$)/g,'.#');groups[k]=(groups[k]||0)+1;if(ex.length<lim)ex.push([p,x,y]);return;}
    if(JSON.stringify(x)===JSON.stringify(y))return;for(const k of new Set([...Object.keys(x),...Object.keys(y)]))walk(x[k],y[k],p+'.'+k);};
  walk(A,B,'$');return {n,groups,ex};}
function reachDiff(a,b){const A=a.split(','),B=b.split(',');const d=[];for(let i=0;i<A.length;i++)if(A[i]!==B[i])d.push([i,A[i],B[i]]);return d;}
const t0=Date.now();
const N=mk();
let srcInfo;
if(src.startsWith('setup:')){const [,seed,size,ai]=src.split(':');
  N.run(`resetSetupNaming();setupGame({...CFG,seed:${+seed},size:${JSON.stringify(size)},aiCount:${+ai}});G.autoSave=false;`);srcInfo={seed:+seed,size,ai:+ai};}
else{const raw=readSave(src);load(N,raw);srcInfo={file:path.basename(src),sha:sha(raw)};}
for(let i=0;i<pre*2;i++)step(N);
const T=state(N);
const R=mk();load(R,T.raw);let R2=null,r1=null;
if(R2ON){r1=R.run('serialize()');R2=mk();load(R2,r1);}
const out={root:path.resolve(root),src:srcInfo,pre,post,saveDay:T.day,saveSha:T.sha,saveRng:T.rng,
  load:{R:{sha:sha(r1||R.run('serialize()')),rng:R.run('RND_STATE')},R2:R2?{sha:sha(R2.run('serialize()')),rng:R2.run('RND_STATE')}:null},steps:[],first:{},months:[]};
// Yükleme anındaki fark (N'in T anı ile R'nin yükleme sonrası)
const L=state(R);out.atLoad={save:T.sha===L.sha,rng:T.rng===L.rng,reach:T.reach===L.reach,
  saveDiff:T.sha===L.sha?null:diff(T.raw,L.raw,DETAIL*4),reachDiff:reachDiff(T.reach,L.reach).slice(0,20),reachDiffN:reachDiff(T.reach,L.reach).length};
if(R2){const L2=state(R2);out.atLoad.r2Save=L2.sha===L.sha;out.atLoad.r2Rng=L2.rng===L.rng;out.atLoad.r2Reach=L2.reach===L.reach;
  out.atLoad.r2Diff=L2.sha===L.sha?null:diff(L.raw,L2.raw,DETAIL*4);}
const arms={R,R2};const firsts={R:{},R2:{}};
function witness(h){
  const before=state(h);
  const facts=JSON.parse(h.run(`JSON.stringify({
    day:G.day, rng:RND_STATE, council:G.council,
    fronts:G.warLedger?.fronts?.map(f=>({id:f.id,campaign:f.campaign,sides:f.sides,opened:f.opened,ended:f.ended})),
    emps:G.emps.map(e=>[e.id,e.res.ene,e.res.etk,e.inc?.ene,e.inc?.etk,e.mods?.shMul,e.fleetUp,e.fleetAlloyUp]),
    fleets:G.fleets.map(f=>[f.id,f.e,f.sys,f.ships.length,fleetPower(f)])
  })`));
  const after=state(h);
  if(before.raw!==after.raw||before.rng!==after.rng||before.reach!==after.reach)throw Error('Gözlemci oyun durumuna yazdı');
  return {...facts,sha256:createHash('sha256').update(before.raw).digest('hex')};
}
function witnesses(){return {N:witness(N),R:witness(R),R2:R2?witness(R2):null};}
if(WITNESS)out.witnesses=[witnesses()];
for(let i=0;i<post*2;i++){
  const prevMonth=Math.floor(N.run('G.day')/30);
  step(N);step(R);if(R2)step(R2);
  const day=N.run('G.day');const mEnd=Math.floor(day/30)>prevMonth;
  if(WITNESS&&(i===0||mEnd||i===post*2-1))out.witnesses.push(witnesses());
  if(!OBS&&i<post*2-1)continue;
  if(MONTHLY&&!mEnd&&i>=4&&i<post*2-1)continue;
  const n=state(N);const row={day,m:mEnd};
  for(const k of ['R','R2']){const h=arms[k];if(!h)continue;const r=state(h);
    row[k]={save:n.sha===r.sha,rng:n.rng===r.rng,reach:n.reach===r.reach};
    const f=firsts[k];
    if(!row[k].rng&&f.rng===undefined)f.rng=day;
    if(!row[k].reach&&f.reach===undefined){f.reach=day;f.reachDiff=reachDiff(n.reach,r.reach).slice(0,10);}
    if(!row[k].save&&f.save===undefined){f.save=day;f.saveDiff=diff(n.raw,r.raw,DETAIL*4);}
  }
  if(mEnd||i<60||i===post*2-1)out.steps.push(row);
  if(mEnd){const mr={day,R:row.R,R2:row.R2,rng:n.rng};if(row.R&&!row.R.save){const r=state(R);const d=diff(n.raw,r.raw,DETAIL);mr.Rn=d.n;mr.Rg=d.groups;mr.Rex=d.ex;}
    out.months.push(mr);}
}
out.first=firsts;out.ms=Date.now()-t0;
const fin={day:N.run('G.day'),N:sha(N.run('serialize()')),R:sha(R.run('serialize()')),R2:R2?sha(R2.run('serialize()')):null,rng:[N.run('RND_STATE'),R.run('RND_STATE'),R2?R2.run('RND_STATE'):null]};
out.final=fin;
const brief={src:srcInfo,saveDay:T.day,atLoad:{save:out.atLoad.save,rng:out.atLoad.rng,reach:out.atLoad.reach,reachDiffN:out.atLoad.reachDiffN,saveN:out.atLoad.saveDiff&&out.atLoad.saveDiff.n,r2Save:out.atLoad.r2Save},
  firstR:{save:firsts.R.save,rng:firsts.R.rng,reach:firsts.R.reach},firstR2:{save:firsts.R2.save,rng:firsts.R2.rng,reach:firsts.R2.reach},
  final:{day:fin.day,NR:fin.N===fin.R,NR2:fin.N===fin.R2,rng:fin.rng[0]===fin.rng[1]},ms:out.ms};
console.log(JSON.stringify(brief));
if(outF){fs.mkdirSync(path.dirname(outF),{recursive:true});fs.writeFileSync(outF,JSON.stringify(out,null,1)+'\n');}
