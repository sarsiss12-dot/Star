'use strict';
/* ÖZEL-MATERYAL-EKONOMİSİ.0 C: AI × bilinen yatak hunisi (salt okunur). Her canlı AI ve taranmış (s.surv) yatak çifti için
   sırayla: erişim (koloni yolu: kendi kolonisi; yörünge yolu: kendi / sahipsiz, yabancı iddia yok), çıkarma araştırması,
   uygulama araştırması, ekonomik hazırlık, ihtiyaç (stok < parti), proje yeri, üretim. Okuma sonrası Save8 baytı ve RNG aynı olmalı.
   Kullanım: node huni.cjs <kök> <kayıt.sav.gz|.sav> */
const fs=require('node:fs'),zlib=require('node:zlib'),path=require('node:path');
const {runtime}=require(path.resolve(__dirname,'../../tests/helpers/runtime'));
const [root,save]=process.argv.slice(2);
let raw=fs.readFileSync(save);if(save.endsWith('.gz'))raw=zlib.gunzipSync(raw);
const h=runtime({root:path.resolve(root)});h.sb.raw=raw.toString('utf8');
if(!h.run('deserialize(raw)'))throw Error('yüklenemedi');
const out=JSON.parse(h.run(`(()=>{const before=serialize(),rng=RND_STATE;
 const st={pairs:0,access:0,extract:0,apply:0,ready:0,need:0,project:0,producing:0},byKey={},byPath={colony:{},orbit:{}};
 const extractTechs={},stocks={},reasons={};
 const inc=(o,k)=>o[k]=(o[k]||0)+1;
 for(const e of G.emps){if(!e.ai||e.dead||e.wild||e.crisisSide||e.id===0)continue;
  for(const k of STRATEGIC_IDS){if((e.res[k]||0)>0)stocks[k]=(stocks[k]||0)+Math.round(e.res[k]*100)/100;}
  for(const s of G.sys)for(const p of s.planets){if(!p.strategic||p.shattered||!s.surv?.includes(e.id))continue;
   const key=p.strategic,M=STRATEGIC[key],way=typeof strategicDepositPath==='function'?strategicDepositPath(p):{kind:M.orbit&&(PLANETS[p.t].k!=='hab'||!M.mine)?'orbit':'colony',key:M.orbit&&(PLANETS[p.t].k!=='hab'||!M.mine)?M.orbit:M.mine};
   if(!way)continue;const row=byKey[key]||={pairs:0,access:0,extract:0,apply:0,ready:0,need:0,project:0,producing:0};
   const steps=[];st.pairs++;row.pairs++;inc(byPath[way.kind],'pairs');
   const access=way.kind==='colony'?p.owner===e.id&&!!p.col:(s.owner<0||s.owner===e.id)&&(claimOf(s)<0||claimOf(s)===e.id);
   const prod=way.kind==='colony'?!!p.col?.b?.[M.mine]&&p.owner===e.id:s.built?.[way.key]===e.id;
   const tech=way.kind==='colony'?M.extract:STRUCTS[way.key].tech;
   const chain=[['access',access],['extract',!!e.techs[tech]],['apply',!!e.techs[M.apply]],['ready',aiStrategicEconomyReady(e)],['need',aiStrategicNeed(e,key)>0||prod],['project',prod||!!aiMaterialProject(e,key)],['producing',prod]];
   let ok=true;for(const [n,v] of chain){if(ok&&v){st[n]++;row[n]++;inc(byPath[way.kind],n);}else if(ok){ok=false;inc(reasons,key+':'+way.kind+':'+n);}}
  }
  for(const k of STRATEGIC_IDS){const t=STRATEGIC[k].extract;if(e.techs[t])inc(extractTechs,t);const o=STRATEGIC[k].orbit&&STRUCTS[STRATEGIC[k].orbit]?.tech;if(o&&o!==t&&e.techs[o])inc(extractTechs,o+'(yörünge)');}
 }
 const contracts=(G.commerce?.contracts||[]).filter(c=>c.legs.some(l=>isStrategicResource(l.r)));
 const convoys=(G.commerce?.convoys||[]).filter(v=>isStrategicResource(v.r));
 const projects={};for(const k of STRATEGIC_IDS){const pr=STRATEGIC[k].project;if(!pr)continue;let n=0;for(const s of G.sys){if(s.built?.[pr]!==undefined)n++;for(const q of s.planets)if(q.col?.b?.[pr])n++;}projects[k]=n;}
 const r={day:G.day,total:st,byKey,byPath,reasons,extractTechs,stocks,projects,
  trade:{contracts:contracts.length,aiAi:contracts.filter(c=>c.legs.every(l=>G.emps[l.e]?.ai&&G.emps[l.to]?.ai)).length,delivered:convoys.filter(v=>v.delivered>0).length,units:convoys.reduce((n,v)=>n+(v.delivered||0),0)},
  pure:serialize()===before&&RND_STATE===rng};
 return JSON.stringify(r);})()`));
console.log(JSON.stringify(out,null,1));
