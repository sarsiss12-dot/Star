'use strict';
// SAVE8-GENEL-ONARIM.0 Kapı B kontrollü yeniden üretim: ay ortasında bir AI kolonisinin odağı motorun kendi setFocus'uyla Garnizon'a
// alınır (setFocus refreshReach çağırmaz). Aday seçimi salt okunur: borderReach odak geçici değiştirilerek hesaplanır, sahipsiz bir
// sistemin claimOf sonucu bayat / taze yarıçapla farklıysa aday. Sonra N (kesintisiz) ve R (o anda kaydet → yükle) aynı adımlarla
// ilerler; claimOf / canEnter / isSupplyNode ve Save8 / RNG karşılaştırılır. Dünyaya ölçüm dışında yalnız setFocus yazar (iki kolda aynı).
// node reach-kontrollu.cjs <kök> <kayıt.gz> <önGün> <sonrakiGün> [çıkış.json]   YON=cik: Garnizon'dan Sanayi'ye (yarıçap küçülür)
const fs=require('fs'),path=require('path'),zlib=require('zlib'),{createHash}=require('crypto');
const {runtime}=require(path.resolve(__dirname,'../../tests/helpers/runtime'));
const [root,src,preT,postT,outF]=process.argv.slice(2);const sha=s=>createHash('sha256').update(s).digest('hex').slice(0,16);
const mk=raw=>{const h=runtime({root:path.resolve(root)});h.sb.S=raw;if(!h.run('deserialize(S)'))throw Error('yükleme');h.run('G.autoSave=false;delete globalThis.S');return h;};
const b=fs.readFileSync(src);const N=mk((src.endsWith('.gz')?zlib.gunzipSync(b):b).toString('utf8'));
const STEP=`(function(){const m=Math.floor(G.day/30);G.day+=.5;dailyTick(.5);structTick(.5);colonyBuildTick(.5);autoExploreTick();if(Math.floor(G.day/30)>m)monthTick();})()`;
for(let i=0;i<Number(preT)*2;i++)N.run(STEP);
const OUT=process.env.YON==='cik';N.sb.__OUT=OUT;
const pick=JSON.parse(N.run(String.raw`JSON.stringify((()=>{const FROM=__OUT?'garnizon':null,TO=__OUT?'sanayi':'garnizon';
  const keep=G.emps.map(x=>[x,['_powAt','_powC','_pressAt','_press'].map(k=>Object.getOwnPropertyDescriptor(x,k))]);
  const restore=()=>{for(const [x,ds] of keep)['_powAt','_powC','_pressAt','_press'].forEach((k,i)=>{if(ds[i])Object.defineProperty(x,k,ds[i]);else delete x[k];});};
  const stale=G.sys.map(s=>s._reach);let found=null;
  for(const e of G.emps){if(e.dead||!e.ai||e.wild||e.crisisSide||found)continue;
    for(const c of e.colonies){const sys=G.sys[c.s],pl=sys.planets[c.p];if(!pl.col||(FROM?pl.col.f!==FROM:pl.col.f===TO)||(pl.col.fcd||0)>0||hasCivic(e,'oneparty')&&pl.col.fSet)continue;
      const f0=pl.col.f;pl.col.f=TO;const r1=borderReach(sys);pl.col.f=f0;if(r1===stale[sys.id])continue;
      for(const u of G.sys){if(u.owner>=0)continue;const d=Math.hypot(u.x-sys.x,u.y-sys.y);if(!(d>Math.min(stale[sys.id],r1)&&d<=Math.max(stale[sys.id],r1)))continue;
        const before=claimOf(u);sys._reach=r1;const after=claimOf(u);sys._reach=stale[sys.id];
        if(before!==after){found={emp:e.id,sys:sys.id,planet:c.p,target:u.id,stale:stale[sys.id],fresh:r1,dist:d,before,after};break;}}
      if(found)break;}}
  restore();return found;})())`));
const out={src:path.basename(src),pre:+preT,post:+postT,pick};
if(!pick){console.log(JSON.stringify({...out,sonuc:'aday yok'}));if(outF)fs.writeFileSync(outF,JSON.stringify(out,null,1)+'\n');process.exit(0);}
const ok=N.run(`setFocus(G.emps[${pick.emp}],G.sys[${pick.sys}],G.sys[${pick.sys}].planets[${pick.planet}],${JSON.stringify(OUT?'sanayi':'garnizon')})`);out.to=OUT?'sanayi':'garnizon';
out.setFocus=ok;
const raw=N.run('serialize()');const R=mk(raw);
const probe=h=>JSON.parse(h.run(`JSON.stringify((()=>{const keep=G.emps.map(x=>[x,['_powAt','_powC','_pressAt','_press'].map(k=>Object.getOwnPropertyDescriptor(x,k))]);
  const u=G.sys[${pick.target}],r={reach:G.sys[${pick.sys}]._reach,claim:claimOf(u),enter:{},supply:{}};
  for(const e of G.emps)if(!e.dead&&!e.wild&&!e.crisisSide){r.enter[e.id]=canEnter(e,u);r.supply[e.id]=isSupplyNode(e,u);}
  for(const [x,ds] of keep)['_powAt','_powC','_pressAt','_press'].forEach((k,i)=>{if(ds[i])Object.defineProperty(x,k,ds[i]);else delete x[k];});return r;})())`));
const pn=probe(N),pr=probe(R);
out.atLoad={N:pn,R:pr,saveSame:sha(raw)===sha(R.run('serialize()')),enterDiff:Object.keys(pn.enter).filter(k=>pn.enter[k]!==pr.enter[k]).map(Number),
  supplyDiff:Object.keys(pn.supply).filter(k=>pn.supply[k]!==pr.supply[k]).map(Number)};
const rows=[];let firstSave=null,firstRng=null;
for(let i=0;i<Number(postT)*2;i++){N.run(STEP);R.run(STEP);const d=N.run('G.day');const a=N.run('serialize()'),c=R.run('serialize()');
  const sameS=a===c,sameR=N.run('RND_STATE')===R.run('RND_STATE');if(!sameS&&firstSave===null)firstSave=d;if(!sameR&&firstRng===null)firstRng=d;
  if(d%30===0)rows.push({day:d,save:sameS,rng:sameR,claimN:probe(N).claim,claimR:probe(R).claim});}
out.first={save:firstSave,rng:firstRng};out.months=rows;
console.log(JSON.stringify({src:out.src,pick,atLoad:{saveSame:out.atLoad.saveSame,claimN:pn.claim,claimR:pr.claim,enterDiff:out.atLoad.enterDiff,supplyDiff:out.atLoad.supplyDiff},first:out.first}));
if(outF){fs.mkdirSync(path.dirname(outF),{recursive:true});fs.writeFileSync(outF,JSON.stringify(out,null,1)+'\n');}
