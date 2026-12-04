'use strict';
/* P60 perf: yoğun ilan kaydı. node research/p60-borsa-dogal-kabul0/yogun64.cjs <kök> <girdi.save> <çıkış.save> [hedef=64]
   Borsalı bir Save8'e, kök çalışma zamanının boardPost'u ile (yalnız bu araçta ilan kotaları boardCfg.perAi/perEmpire/recent geçici
   yükseltilerek) limanlı her devletten sırayla gerçek ilan açar; açık ilan sayısı hedefe (üst kota 64) ulaşınca kaydeder. Ücret ödenir
   (p59 kökü: ilan anında). Ürün kuralı değişmez; kayıt her iki kökte yüklenebilir. */
const fs=require('fs'),path=require('path');const {runtime}=require(path.resolve(__dirname,'../../tests/helpers/runtime'));
const [root,inp,out,goal]=process.argv.slice(2);const h=runtime({root:path.resolve(root)});h.sb.S=fs.readFileSync(inp,'utf8');
const r=JSON.parse(h.run(`(()=>{if(!deserialize(S))throw Error('yükleme');const C=Commerce.boardCfg,keep={...C};C.perAi=8;C.perEmpire=8;C.recent=999;
 const want=${+(goal||64)},R=['ene','min','yiy','ala','tuk'];let i=0,ok=0,fail={};
 const live=()=>(G.market?.board?.list||[]).filter(L=>Commerce.boardLive(L)).length;
 for(let round=0;round<8&&live()<want;round++)for(const e of G.emps){if(live()>=want)break;if(!Commerce.boardActor(e)||!tradeHubs(e).length)continue;e.res.etk=Math.max(e.res.etk||0,200);
  const r=R[(i++)%5],side=i%2?'sell':'buy';e.res[r]=Math.max(e.res[r]||0,400);
  const x=Commerce.boardPost(e,{side,r,v:20+(i%4)*10,mode:i%3?'once':'monthly',every:30,months:6,price:null,days:180});if(x.ok)ok++;else fail[x.why]=(fail[x.why]||0)+1;}
 Object.assign(C,keep);return JSON.stringify({live:live(),ok,fail});})()`));
fs.writeFileSync(out,h.run('serialize()'));console.log(path.basename(out),JSON.stringify(r));
