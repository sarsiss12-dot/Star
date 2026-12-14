'use strict';/* ÇIKARIM-TERRAFORM.0 B14 doğal gözlem (salt okuma): olgun kayıtta AI Gaia işi (pl.terraform), parçalanmış dünya, m_gaia araştırmış AI,
   normal kademe (pl.terra) dağılımı, terraJob. node terraform-dogal.cjs <kök> <kayıt...> */
const fs=require('fs'),path=require('path'),zlib=require('zlib'),{runtime}=require(path.resolve(__dirname,'../../tests/helpers/runtime'));
const [root,...files]=process.argv.slice(2);
for(const f of files){const h=runtime({root:path.resolve(root)});const b=fs.readFileSync(f);h.sb.S=f.endsWith('.gz')?zlib.gunzipSync(b).toString('utf8'):b.toString('utf8');
 if(!h.run('deserialize(S)'))throw Error('yükleme');
 console.log(JSON.stringify({file:path.basename(f),...JSON.parse(h.run(`JSON.stringify((()=>{const P=G.sys.flatMap(s=>s.planets);
  return {month:Math.floor(G.day/30),shattered:P.filter(p=>p.shattered).length,gaiaJobs:P.filter(p=>p.terraform).map(p=>({by:p.terraform.by,ai:!!G.emps[p.terraform.by]?.ai,left:p.terraform.left})),
   aiGaiaTech:G.emps.filter(e=>e.ai&&!e.dead&&e.techs.m_gaia).length,aiTerra1:G.emps.filter(e=>e.ai&&!e.dead&&e.techs.t_terra1).length,
   terraLevels:P.filter(p=>p.terra>0).length,terraJobs:P.filter(p=>p.terraJob).length};})())`))}));}
