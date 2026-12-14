'use strict';
/* TEKNİK-KABUL.0 C9 kapı hunisi (salt okunur): her AI ve her kendi sistemi için aiGatePlan koşullarından hangisinin elediği.
   node kapi-huni.cjs <kök> <kayıt.sav[.gz]...> */
const fs=require('fs'),zlib=require('zlib'),path=require('path');const {runtime}=require(path.resolve(__dirname,'../../tests/helpers/runtime'));
const [root,...files]=process.argv.slice(2);
for(const f of files){const h=runtime({root:path.resolve(root)});const b=fs.readFileSync(f);h.sb.S=f.endsWith('.gz')?zlib.gunzipSync(b).toString('utf8'):b.toString('utf8');h.run('deserialize(S)');
 const s0=h.run('serialize()+RND_STATE');
 const r=JSON.parse(h.run(`JSON.stringify((()=>{const out={cfgGates:G.cfg&&G.cfg.gates,megas:G.cfg&&G.cfg.megas,emps:[]};
  for(const e of G.emps){if(!e.ai||e.dead||e.wild||e.crisisSide)continue;const own=G.sys.filter(s=>s.owner===e.id);
   const c=structCost(e,'kapi');const rich=Object.keys(c).every(r=>(e.res[r]||0)>=c[r]*2.04);
   const hubs=own.filter(s=>s.id===e.home||hasYard(s)||s.planets.some(p=>p.col&&p.col.e===e.id));
   let maxHop=0,farCol=0,farAllowed=0,whyNot={};
   for(const hs of hubs){const hops=aiHopsFrom(hs.id);for(const s of own){const d=hops.get(s.id)??0;if(d>maxHop)maxHop=d;
     if(d>=AI_GATE_MIN_HOPS&&s.planets.some(p=>p.col&&p.col.e===e.id)){farCol++;if(structAllowed(e,s,'kapi'))farAllowed++;else{const w=(typeof RemoteConstruction!=='undefined'&&RemoteConstruction.gate)?String((RemoteConstruction.gate(e,s,'kapi')||{}).why||'?'):'izin yok';whyNot[w]=(whyNot[w]||0)+1;}}}}
   const allowHome=structAllowed(e,G.sys[e.home],'kapi');
   /* sahiplik p.owner ile (oyunun gerçek alanı): uzak kolonili uç sayısı ve kökün kendi aiGatePlan'ının döndürdüğü plan sayısı */
   const hubsOwn=own.filter(s=>s.id===e.home||hasYard(s)||s.planets.some(p=>p.col&&p.owner===e.id));let farColOwner=0;
   for(const hs of hubsOwn){const hops=aiHopsFrom(hs.id);for(const s of own)if((hops.get(s.id)??0)>=AI_GATE_MIN_HOPS&&s.planets.some(p=>p.col&&p.owner===e.id))farColOwner++;}
   let planNow=0;G._structAt=-1;for(const s of own)if(aiGatePlan(e,s,null))planNow++;
   out.emps.push({id:e.id,own:own.length,hubs:hubs.length,rich,res:{min:Math.round(e.res.min||0),ala:Math.round(e.res.ala||0)},need:{min:Math.round(c.min*2.04),ala:Math.round(c.ala*2.04)},maxHop,farCol,farAllowed,allowHome,whyNot,hubsOwn:hubsOwn.length,farColOwner,planNow,colP:own.filter(s=>s.planets.some(p=>p.col&&p.col.e===e.id)).length});}
  return out;})())`));
 console.log(JSON.stringify({file:path.basename(f),pure:h.run('serialize()+RND_STATE')===s0,...r}));}
