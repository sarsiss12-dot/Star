'use strict';
// node envanter.cjs <kök> <ulu|s500> <tohum> [ai]  — salt okunur: doğal başlangıç galaksisinde yedi tür yatak envanteri
const path=require('node:path');
const {runtime}=require('../../tests/helpers/runtime');
const [root,size,seed,aiArg]=process.argv.slice(2);
const h=runtime({root:path.resolve(root)});
h.sb.config={size,aiCount:Number(aiArg)||(size==='ulu'?9:16),seed:Number(seed),strategic:true};
const out=h.run(`setupGame({...CFG,...config});G.autoSave=false;
 (()=>{const rows={},det=[];
  const cls=p=>PLANETS[p.t].k;
  const colonyPath=k=>{const m=STRATEGIC[k];return m.mine||null;},orbitPath=k=>STRATEGIC[k].orbit||null;
  for(const s of G.sys)for(const p of s.planets){const k=p.strategic;if(!k)continue;
   const r=rows[k]||(rows[k]={n:0,types:{},hab:0,nonhab:0,orbitOnHab:0,mineOnNonhab:0,noPathNoHabitat:0,owned:0});
   r.n++;r.types[p.t]=(r.types[p.t]||0)+1;const hab=cls(p)==='hab';hab?r.hab++:r.nonhab++;
   if(hab&&orbitPath(k)&&!colonyPath(k))r.orbitOnHab++;
   if(!hab&&colonyPath(k)&&!orbitPath(k)){r.mineOnNonhab++;r.noPathNoHabitat++;}
   if(p.owner>=0||s.owner>=0)r.owned++;
   if(det.length<400)det.push({k,sys:s.id,pl:p.i,t:p.t,cls:cls(p),sysOwner:s.owner});
  }
  return JSON.stringify({rows,det,v2:strategicWorldV2(),sys:G.sys.length,rng:RND_STATE});})()`);
const o=JSON.parse(out);
console.log(JSON.stringify({root:path.basename(path.resolve(root)),size,seed:Number(seed),...o},null,1));
