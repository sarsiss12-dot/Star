'use strict';
/* ÖZEL-MATERYAL-EKONOMİSİ.0 madde 7: üretim yolu başına kurulum bedeli, süre, aylık verim, enerji bakımı ve
   1 / 12 / 60. ayda birikimli üretim ↔ birikimli bedel (sipariş ayından itibaren). Gerçek motor sabitleri; salt okunur.
   Kullanım: node research/ozel-materyal-ekonomisi0/denge.cjs [kök] > çıkış.json */
const path=require('node:path');
const {fresh}=require(path.resolve(__dirname,'../../tests/helpers/dispatch-fixture'));
const root=path.resolve(process.argv[2]||path.resolve(__dirname,'../..'));
const h=fresh(0,root);
const out=JSON.parse(h.run(`(()=>{const rows=[];E.mods.buildMul=0;
 const pl={col:{pop:30,b:{},q:[]}};const staffCol=colonyStaffing(JSON.parse(JSON.stringify(template)));
 const habCol={pop:2,stab:55,grow:0,b:{santral:1},cap:5,f:'sanayi',fcd:0};const staffHab=colonyStaffing(habCol);
 const add=(m,way,cost,days,rate,ene,extra)=>{const r={material:m,way,cost,days,rate:Math.round(rate*1e4)/1e4,eneMonth:Math.round(ene*100)/100,...extra};
   for(const M of [1,12,60]){const live=Math.max(0,M-Math.ceil(days/30));r['m'+M]={units:Math.round(live*rate*100)/100,ene:Math.round(live*ene*100)/100,
     costPerUnit:live*rate>0?Math.round((cost.min+cost.ala*2+live*ene)/(live*rate)):null};}rows.push(r);};
 for(const k of STRATEGIC_IDS){const S=STRATEGIC[k];
  if(S.orbit&&STRUCTS[S.orbit])add(k,'yörünge:'+S.orbit,{...STRUCTS[S.orbit].c},Math.round(STRUCTS[S.orbit].ay*30),S.rate,S.energy,{tech:STRUCTS[S.orbit].tech});
  if(S.mine&&BUILDINGS[S.mine]){const B=BUILDINGS[S.mine];const d=buildDays(E,S.mine);
   add(k,'koloni:'+S.mine,{...B.c},d,(S.rate||1)*staffCol,(B.up||0)*1.6,{tech:B.tech,staff:staffCol,note:k==='bio'?'+2 yiyecek/birim işgücü':undefined});
   if(k==='aet'){const H=BUILDINGS.habitat.c;add(k,'habitat+'+S.mine,{min:(H.min||0)+(B.c.min||0),ala:(H.ala||0)+(B.c.ala||0)},d,(S.rate||1)*staffHab,((B.up||0)+(BUILDINGS.santral.up||0))*1.6,{tech:B.tech,staff:staffHab,habitat:H});}}}
 return JSON.stringify({build:typeof BUILD_ID!=='undefined'?BUILD_ID:null,ref109:{kuantum_madeni:[190,40,5],notron_platformu:[270,65,8],plazma_toplayici:[210,45,7]},rows});})()`));
process.stdout.write(JSON.stringify(out,null,1)+'\n');
