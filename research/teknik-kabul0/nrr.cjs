'use strict';
// TEKNİK-KABUL.0 A1: aynı kökte N / R / R2 eşdeğerliği (salt ölçüm; observer RNG çekmez, state değiştirmez).
// N = kesintisiz; R = her RELOAD yarım-günde serialize → yeni VM deserialize → devam; R2 = aynı noktada çift yükleme (load→save→load).
// Her CHECK yarım-günde Save8 SHA + RND_STATE; ilk farklı nokta ve o noktada farklı alan yolları (ilk 20).
// node nrr.cjs <kök> <çıkış.jsonl> <yarımGün=60> <reloadAralığı=30> <dosya...>
const fs=require('fs'),path=require('path'),zlib=require('zlib'),crypto=require('crypto');
const [root,out,halfs='60',every='30',...files]=process.argv.slice(2);const H=+halfs,EV=+every,CHK=Math.min(10,EV);
const {runtime}=require(path.resolve(root,'tests/helpers/runtime'));
const sha=s=>crypto.createHash('sha256').update(s).digest('hex').slice(0,16);
const HALF=`(function(){const m=Math.floor(G.day/30);G.day+=.5;dailyTick(.5);structTick(.5);colonyBuildTick(.5);autoExploreTick();if(Math.floor(G.day/30)>m)monthTick();})()`;
const read=f=>{const b=fs.readFileSync(f);return (f.endsWith('.gz')?zlib.gunzipSync(b):b).toString('utf8');};
const open=raw=>{const h=runtime({root:path.resolve(root)});h.sb.S=raw;if(h.run('deserialize(S)')!==true)throw Error('yükleme');h.run('G.autoSave=false;G.speed=0;');return h;};
const diff=(a,b,p,o)=>{if(o.length>=20)return;if(typeof a!==typeof b||a===null||b===null||typeof a!=='object'){if(JSON.stringify(a)!==JSON.stringify(b))o.push(p);return;}
  for(const k of new Set([...Object.keys(a),...Object.keys(b)]))diff(a[k],b[k],p+'.'+k,o);};
function run(raw,mode){let h=open(raw);const t=[],snaps={};
  for(let i=1;i<=H;i++){h.run(HALF);
    if(mode&&i%EV===0&&i<H){let s=h.run('serialize()');if(mode===2)s=open(s).run('serialize()');h=open(s);}
    if(i%CHK===0||i===H){const s=h.run('serialize()');t.push({i,day:h.run('G.day'),k:sha(s)+':'+h.run('RND_STATE')});snaps[i]=s;}}
  return {t,snaps};}
for(const f of files){const row={file:path.relative(process.cwd(),f)};const t0=Date.now();
  try{const raw=read(f);const N=run(raw,0),R=run(raw,1),R2=run(raw,2);
    for(const [tag,X] of [['R',R],['R2',R2]]){const j=X.t.findIndex((x,k)=>x.k!==N.t[k].k);
      if(j<0){row[tag]=null;continue;}const i=N.t[j].i;const o=[];diff(JSON.parse(N.snaps[i]),JSON.parse(X.snaps[i]),'',o);
      row[tag]={half:i,day:N.t[j].day,rng:N.t[j].k.split(':')[1]===X.t[j].k.split(':')[1],fields:o,endSame:N.t.at(-1).k===X.t.at(-1).k};}
    row.endN=N.t.at(-1).k;row.day=N.t.at(-1).day;}
  catch(e){row.error=String(e&&e.message||e).slice(0,200);}
  row.sec=Math.round((Date.now()-t0)/1000);console.log(JSON.stringify(row));fs.appendFileSync(out,JSON.stringify(row)+'\n');}
