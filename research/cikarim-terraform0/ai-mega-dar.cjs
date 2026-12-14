'use strict';/* ÇIKARIM-TERRAFORM.0 C19: AI kapı / röle / mega darboğazı (salt okuma; denge değişikliği yok).
   Olgun kayıtta her AI için: teknoloji sayısı (≥11), megaWill, zenginlik kapısı (min>2100, ala>720), süren mega, kurulu mega türleri,
   röle sayısı; kendi sistemlerinde structAllowed('kapi' / 'dyson' / 'role'); aiPickStruct'ın kendi sistemlerinde döndürdüğü anahtar dağılımı
   (RND_STATE değişmediği denetlenir). Ayrıca aiPickStruct mega sırası: dyson önce, sonra ada göre → kapı yalnız hiçbir sistemde Dyson
   uygun değilse seçilebilir. node ai-mega-dar.cjs <kök> <kayıt...> */
const fs=require('fs'),path=require('path'),zlib=require('zlib'),{runtime}=require(path.resolve(__dirname,'../../tests/helpers/runtime'));
const [root,...files]=process.argv.slice(2);const all=[];
for(const f of files){const h=runtime({root:path.resolve(root)});const b=fs.readFileSync(f);h.sb.S=f.endsWith('.gz')?zlib.gunzipSync(b).toString('utf8'):b.toString('utf8');
 if(!h.run('deserialize(S)'))throw Error('yükleme '+f);
 const r=JSON.parse(h.run(`JSON.stringify((()=>{const rng=RND_STATE,out=[];for(const e of G.emps){if(!e.ai||e.dead||e.wild||e.crisisSide)continue;
  const own=G.sys.filter(s=>s.owner===e.id),plan=aiEconomyPlan(e),picks={};for(const s of own){const k=aiPickStruct(e,s,plan)||'-';picks[k]=(picks[k]||0)+1;}
  const built={};for(const s of G.sys)for(const k in s.built||{})if(s.built[k]===e.id&&STRUCTS[k]?.mega)built[k]=(built[k]||0)+1;
  out.push({id:e.id,tech:Object.keys(e.techs||{}).length,megaWill:e.megaWill,min:Math.round(e.res.min||0),ala:Math.round(e.res.ala||0),
   rich:(e.res.min||0)>2100&&(e.res.ala||0)>720,megaBuilding:megaBuilds(e).length,megaBuilt:built,relays:G.sys.filter(s=>s.built&&s.built.role===e.id).length,
   own:own.length,allowKapi:own.filter(s=>structAllowed(e,s,'kapi')).length,allowDyson:own.filter(s=>structAllowed(e,s,'dyson')).length,allowRole:own.filter(s=>structAllowed(e,s,'role')).length,
   critical:!!plan.critical,picks});}
  return {month:Math.floor(G.day/30),gates:G.cfg.gates!==false,rngSame:RND_STATE===rng,ai:out};})())`));
 const s={file:path.basename(f),month:r.month,gates:r.gates,rngSame:r.rngSame,ai:r.ai.length,tech11:r.ai.filter(x=>x.tech>=11).length,megaWill:r.ai.filter(x=>x.megaWill).length,
  rich:r.ai.filter(x=>x.rich).length,megaBuilding:r.ai.filter(x=>x.megaBuilding).length,megaBuilt:r.ai.reduce((a,x)=>{for(const k in x.megaBuilt)a[k]=(a[k]||0)+x.megaBuilt[k];return a;},{}),
  relays:r.ai.reduce((n,x)=>n+x.relays,0),aiWithRelay:r.ai.filter(x=>x.relays).length,multiRelay:r.ai.filter(x=>x.relays>1).length,
  allowKapi:r.ai.filter(x=>x.allowKapi).length,allowDyson:r.ai.filter(x=>x.allowDyson).length,
  picks:r.ai.reduce((a,x)=>{for(const k in x.picks)a[k]=(a[k]||0)+x.picks[k];return a;},{})};
 all.push({...s,detail:r.ai});console.log(JSON.stringify(s));}
if(process.env.OUT)fs.writeFileSync(process.env.OUT,JSON.stringify(all,null,1));
