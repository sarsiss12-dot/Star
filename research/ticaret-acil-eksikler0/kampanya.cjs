'use strict';
/* TİCARET-ACİL-EKSİKLER.0 — doğal kampanya (salt ölçüm; oyun kodu değiştirmez, oyuncu girdi vermez).
   Kullanım: node research/ticaret-acil-eksikler0/kampanya.cjs <kök> <boyut> <ai> <tohum> <ay> <çıkış.json>
   Kök = git archive sabit kopyası (K0 f42cf8d3) ya da aday çalışma ağacı. Ay sonu yalnız G okunur:
   paktlı çift sayısı, geçerli liman izni kaydı (bağımsız portTransit), imzalanan sözleşme kimlikleri (AI–AI / insan), teslim edilen
   birim, kurulu Ticaret İstasyonu ve istasyon uçlu bacak. Adayda ek olarak Commerce.pactRight / station true sayımı (sarmalayıcı yalnız sayar). */
const fs=require('node:fs'),path=require('node:path'),{createHash}=require('node:crypto');
const {runtime}=require('../../tests/helpers/runtime');
const [root,size,ai,seed,months,out]=process.argv.slice(2);
const sha=x=>createHash('sha256').update(x).digest('hex');
const h=runtime({root:path.resolve(root),processGlobal:true});
h.sb.config={seed:Number(seed),size,aiCount:Number(ai)};
h.run(`resetSetupNaming();setupGame({...CFG,...config});G.autoSave=false;
function advance(){const m=Math.floor(G.day/30);let guard=0;
 while(Math.floor(G.day/30)===m&&guard++<100){G.day+=.5;dailyTick(.5);structTick(.5);colonyBuildTick(.5);autoExploreTick();}
 monthTick();}
var __cnt={pactRight:0,station:0};if(typeof Commerce.pactRight==='function')for(const k of ['pactRight','station']){const f=Commerce[k];Commerce[k]=function(...a){const r=f.apply(this,a);if(r)__cnt[k]++;return r;};}
var __seen=new Set(),__stLegs=0,__permitIds=new Set();
function __obs(){const C=G.commerce||{contracts:[],convoys:[]};const live=G.emps.filter(e=>!e.dead);let pacts=0,permits=0;
 for(const a of live)for(const b of live)if(a.id<b.id&&a.pact?.[b.id]&&b.pact?.[a.id])pacts++;
 for(const a of live)for(const k in (a.portTransit||{}))if(a.portTransit[k]>G.day){permits++;__permitIds.add(a.id+'>'+k);}
 let newC=0,newSt=0;for(const c of C.contracts||[]){if(__seen.has(c.id))continue;__seen.add(c.id);newC++;
   for(const l of c.legs||[])for(const id of [l.source,l.target]){const s=G.sys[id];if(s&&s.built?.tic_ist!==undefined&&!s.planets.some(p=>p.col?.b?.liman>0)){newSt++;break;}}}
 __stLegs+=newSt;let st=0;for(const s of G.sys)if(s.built?.tic_ist!==undefined)st++;
 let deliv=0;for(const c of C.contracts||[])for(const r in (c.delivered||{}))deliv+=c.delivered[r]||0;
 return {pacts,permits,newC,newSt,stations:st,deliv:Math.round(deliv),convoys:(C.convoys||[]).length,cnt:{...__cnt}};}`);
const rows=[];let cut=null;const t0=Date.now();
for(let m=1;m<=Number(months);m++){
 if(h.run('!!G.over')){cut=m-1;break;}
 h.run('advance()');const o=JSON.parse(h.run('JSON.stringify(__obs())'));const ser=h.run('serialize()');
 rows.push({m,sha:sha(ser).slice(0,16),rng:h.run('RND_STATE'),...o});
 if(m%30===0)process.stderr.write(`${size}/${ai} s${seed} ay ${m}\n`);}
const sum=k=>rows.reduce((n,r)=>n+r[k],0),last=rows[rows.length-1]||{};
const data={tool:'ticaret-acil-eksikler0/kampanya.cjs',root:path.resolve(root),size,ai:+ai,seed:+seed,months:+months,cut,wallMs:Date.now()-t0,
 summary:{contracts:sum('newC'),stationLegContracts:h.run('__stLegs'),permitPairsEver:h.run('__permitIds.size'),pactsEnd:last.pacts,permitsEnd:last.permits,stationsEnd:last.stations,deliveredEnd:last.deliv,
  pactMonths:sum('pacts'),permitMonths:sum('permits'),cnt:last.cnt},rows};
fs.mkdirSync(path.dirname(path.resolve(out)),{recursive:true});fs.writeFileSync(out,JSON.stringify(data));
console.log(JSON.stringify({seed,size,ai,root:path.basename(root),...data.summary}));
