'use strict';
/* TEKNİK-KABUL.0 B12 doğal ölçüm (salt okunur; dünya yazılmaz): kayıt yüklenir, her devlet için Sensör Dizisi sayısı,
   nativeSensorVision görünür sistem oranı, oyuncu G.vis, ve sensörü olmayan kendi sistemlerinde aiSensorGain (en iyi aday).
   Kullanım: node sensor-dogal.cjs <kök> <kayıt...> */
const fs=require('fs'),zlib=require('zlib');const [root,...files]=process.argv.slice(2);
const {runtime}=require(root+'/tests/helpers/runtime');
for(const f of files){const h=runtime({root});let raw=fs.readFileSync(f);if(f.endsWith('.gz'))raw=zlib.gunzipSync(raw);h.sb.S=raw.toString('utf8');h.run('deserialize(S)');
 const before=h.run('serialize()+"|"+RND_STATE');
 const r=JSON.parse(h.run(`JSON.stringify((()=>{const n=G.sys.length,out={sys:n,day:Math.floor(G.day),pvis:G.vis.size,emps:[]};
  for(const e of G.emps){if(e.dead)continue;const own=G.sys.filter(s=>s.owner===e.id);const sens=G.sys.filter(s=>s.built&&s.built.sensor===e.id).length;
   const nv=nativeSensorVision(e);let best=0,cand=0;if(e.ai&&typeof aiSensorGain==='function')for(const s of own){if(s.built&&s.built.sensor!==undefined)continue;cand++;const g=aiSensorGain(e,s);if(g>best)best=g;}
   out.emps.push({id:e.id,ai:!!e.ai,own:own.length,sens,vis:nv.size,visPct:+(100*nv.size/n).toFixed(1),bestGain:best,cand});}
  return out;})())`));
 const after=h.run('serialize()+"|"+RND_STATE');
 const tot=r.emps.reduce((a,e)=>a+e.sens,0);
 console.log(JSON.stringify({file:f.split('/').pop(),root:root.split('/').pop(),pure:before===after,...r,sensTotal:tot}));}
