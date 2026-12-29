'use strict';
/* KÜLTÜR-V3-KALİTE.3 — AI ev sahibi kabulü (salt okuma, kontrollü soru): node ai-kabul.cjs <kayıt.save> [worth,...]
   Her tanışılmış (yatırımcı, ev sahibi AI) çifti ve 12 şart için cultureFirmWorth sorulur; dünya değişmez. Doğal AI başvurusu DEĞİLDİR: AI şirket kurmaz. */
const fs=require('fs'),path=require('path'),{runtime}=require('../../tests/helpers/runtime');
const [,,SRC,W='7,14,28,42,84']=process.argv,h=runtime({root:path.resolve(__dirname,'../..'),processGlobal:false});h.sb.S0=fs.readFileSync(SRC,'utf8');if(h.run('deserialize(S0)')!==true)throw Error('kayıt açılmadı');
const o=JSON.parse(h.run(`JSON.stringify((()=>{const a=serialize(),r=RND_STATE,out={kayit:'',cift:0,uygun:0,kol:{}};
 const alive=G.emps.filter(e=>!e.dead&&!e.wild&&!e.crisisSide);
 for(const W of [${W}]){CULTURE_FIRM.worth=W;const k=out.kol[W]={};for(const y of CULTURE_FIRM.years)for(const m of CULTURE_FIRM.fees)k[m+' Etki '+y+' yıl']=0;
  out.cift=out.uygun=0;for(const o of alive)if(o.ai&&o!==G.p)for(const e of alive)if(e!==o&&e.contact[o.id]&&!Commerce.pairGate(e,o,true)){out.cift++;if((o.rel[e.id]||0)>=0&&trustOf(o,e.id)>embargoThreshold(o))out.uygun++;
   for(const y of CULTURE_FIRM.years)for(const m of CULTURE_FIRM.fees)if(cultureFirmWorth(e,o,{m,r:20,y}))k[m+' Etki '+y+' yıl']++;}}
 out.salt=a===serialize()&&r===RND_STATE;return out;})())`));o.kayit=path.basename(SRC);console.log(JSON.stringify(o,null,1));
