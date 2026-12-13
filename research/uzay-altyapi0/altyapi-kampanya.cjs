'use strict';
/* UZAY-ALTYAPI.0 B / C / D — doğal kampanya gözlemcisi (salt okunur: dünyaya yazmaz, RNG çekmez; NOCLONE=1 ile Save8/RNG izi).
   node altyapi-kampanya.cjs <kök> <seed> <boyut> <ai> <ay> [çıktı.json]
   Kaydeder (AI devletleri, ay sonunda): yapı türü başına kurulu sayı (sys.built) ve süren iş (sys.work), uzaktan inşaat geçmişi
   (tamamlanan / başarısız / kayıp, bedel), Yıldız Kapısı kullanımı (filo yollarındaki kapı–kapı atlamaları), Hiper Röle sahipleri ve
   gereksiz ikinci röle, Sensör Dizisi sayısı, özel materyal yörünge / koloni tesisi sayısı, devlet özeti (koloni, gemi, kaynak). */
const fs=require('fs'),path=require('path'),crypto=require('crypto'),{runtime}=require(path.resolve(__dirname,'../../tests/helpers/runtime'));
const [root,seed,size,ai,months,out]=process.argv.slice(2);const M=+months;
const h=runtime({root:path.resolve(root)});
h.run(`resetSetupNaming();setupGame({...CFG,seed:${+seed},size:'${size}',aiCount:${+ai},strategic:true});G.autoSave=false;G.speed=0;
var __m=()=>{const m=Math.floor(G.day/30);let g=0;while(Math.floor(G.day/30)<=m&&g++<400){G.day+=.5;dailyTick(.5);structTick(.5);colonyBuildTick(.5);if(Math.floor(G.day/30)>m)monthTick();}};
var __gateHops=0,__gateFleets=new Set(),__gateMoves=0;
/* salt okunur kapı izi: her ay sonunda yolu kapı–kapı atlaması içeren filolar (aynı filo + yol bir kez sayılır) */
var __seenPath=new Map();
function __obs(){const ai=G.emps.filter(e=>e.ai&&!e.dead&&!e.wild);const rows={};
 for(const s of G.sys){if(s.built)for(const k in s.built){const o=s.built[k];if(o===undefined)continue;const e=G.emps[o];if(!e?.ai)continue;rows[k]=(rows[k]||0)+1;}
  for(const w of s.work||[]){const e=G.emps[w.e];if(e?.ai)rows['work:'+w.key]=(rows['work:'+w.key]||0)+1;}}
 for(const f of G.fleets){const e=G.emps[f.e];if(!e?.ai||!f.path?.length)continue;const p=[f.mv?f.mv.from:f.sys,...f.path].filter(x=>x>=0);
  let hops=0;for(let i=1;i<p.length;i++){const a=G.sys[p[i-1]],b=G.sys[p[i]];if(!a.lanes.includes(b.id)&&hasUsableGate(e,a)&&hasUsableGate(e,b))hops++;}
  if(hops){const key=f.id+':'+p.join(',');if(!__seenPath.has(key)){__seenPath.set(key,1);__gateHops+=hops;__gateMoves++;__gateFleets.add(f.id);}}}
 const relayOwners={};for(const s of G.sys)if(s.built?.role!==undefined){const o=s.built.role;relayOwners[o]=(relayOwners[o]||0)+1;}
 const gates={},gateDead=[];for(const s of G.sys)if(s.built?.kapi!==undefined){const o=s.built.kapi;gates[o]=(gates[o]||0)+1;if(!hasUsableGate(G.emps[o],s))gateDead.push({sys:s.id,o,owner:s.owner});}
 const foreign={};for(const s of G.sys)if(s.built&&s.owner>=0)for(const k in s.built){const o=s.built[k];if(o===undefined||o===s.owner||STRUCTS[k]?.deposit||STRUCTS[k]?.material)continue;foreign[k]=(foreign[k]||0)+1;}
 const hist=(G.construction?.history||[]).filter(t=>G.emps[t.empire]?.ai);const st={};for(const t of hist){const k=t.key+':'+t.state;st[k]=(st[k]||0)+1;}
 const sum=ai.reduce((a,e)=>{a.col+=e.colonies.length;a.ships+=G.fleets.filter(f=>f.e===e.id).reduce((n,f)=>n+f.ships.length,0);for(const r of ['min','ala','ene','ara'])a[r]+=Math.round(e.res[r]||0);return a;},{col:0,ships:0,min:0,ala:0,ene:0,ara:0,alive:ai.length});
 return {day:G.day,built:rows,relayOwners,extraRelays:Object.values(relayOwners).reduce((n,v)=>n+Math.max(0,v-1),0),gates,gateDead,lonelyGates:Object.values(gates).filter(v=>v===1).length,foreign,gateHops:__gateHops,gateMoves:__gateMoves,gateFleets:__gateFleets.size,hist:st,sum};}`);
const sha=s=>crypto.createHash('sha256').update(s).digest('hex').slice(0,16);const trace=[],snaps={};
for(let m=1;m<=M;m++){h.run('__m()');const o=JSON.parse(h.run('JSON.stringify(__obs())'));
 if(process.env.NOCLONE==='1')trace.push(sha(h.run('serialize()'))+':'+h.run('RND_STATE'));
 if(m===1||m%12===0||m===M)snaps[m]=o;}
const res={root:path.basename(path.resolve(root)),seed:+seed,size,ai:+ai,months:M,snaps,trace:trace.length?trace:undefined};
console.log(JSON.stringify({seed,size,M,last:snaps[M]}));if(out)fs.writeFileSync(out,JSON.stringify(res,null,1));
