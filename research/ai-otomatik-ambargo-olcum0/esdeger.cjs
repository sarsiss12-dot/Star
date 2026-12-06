'use strict';
/* AI-OTOMATİK-AMBARGO-ÖLÇÜM.0 — gözlemci etkisi ve tekrar eşitliği (salt okuma).
   node esdeger.cjs <kampanya dizini> <eşdeğerlik dizini> <çıkış.json>
   bare ↔ obs : aynı kol/boyut/tohum için her ay sonu Save8 SHA-256 (ilk 24 hex) + RND_STATE birebir mi?
   obs ↔ obs-rr: ay ay Save8/RNG + gözlemci olay günlüğü (ev, ep, pact, fin) SHA-256 birebir mi? */
const fs=require('node:fs'),path=require('node:path'),{createHash}=require('node:crypto');
const [runDir,eqDir,out]=process.argv.slice(2);
const load=f=>JSON.parse(fs.readFileSync(f,'utf8'));
const sha=x=>createHash('sha256').update(JSON.stringify(x)).digest('hex').slice(0,16);
const res={bareVsObs:[],repeat:[]};
for(const f of fs.readdirSync(eqDir).filter(f=>/\.json$/.test(f)).sort()){
 const d=load(path.join(eqDir,f)),obsF=path.join(runDir,f.replace(/-bare\.json$/,'-obs.json').replace(/-obs-rr\.json$/,'-obs.json'));
 if(!fs.existsSync(obsF)){res[/-bare/.test(f)?'bareVsObs':'repeat'].push({file:f,error:'eşi yok'});continue;}
 const o=load(obsF);
 const n=Math.max(d.rows.length,o.rows.length);let first=null;
 for(let i=0;i<n;i++){const x=d.rows[i],y=o.rows[i];if(!x||!y||x[1]!==y[1]||x[2]!==y[2]){first=i+1;break;}}
 const row={file:f,pair:path.basename(obsF),months:d.rows.length,startEq:d.start.save===o.start.save&&d.start.rng===o.start.rng,monthlyEq:first===null,firstDiff:first,
  lastSave:d.rows.at(-1)?.[1],lastRng:d.rows.at(-1)?.[2],cpuA:d.cpuMs,cpuB:o.cpuMs};
 if(/-rr\.json$/.test(f)){const A=d.obs,B=o.obs;row.logs={};for(const k of ['ev','ep','pact','pactBreak','fin','disp','notes','scan'])row.logs[k]=[sha(A[k]),sha(B[k]),A[k].length,sha(A[k])===sha(B[k])];
  row.logsEq=Object.values(row.logs).every(x=>x[3]);res.repeat.push(row);}
 else res.bareVsObs.push(row);
}
fs.writeFileSync(out,JSON.stringify(res,null,1)+'\n');
for(const k of ['bareVsObs','repeat'])for(const r of res[k])console.log(k,r.file,'ay',r.months,'başlangıç',r.startEq,'aylık',r.monthlyEq,r.firstDiff??'',r.logsEq===undefined?'':'günlük '+r.logsEq);
