'use strict';
/* KÜLTÜR-V3-KALİTE.2A imza maliyeti: node maliyet.cjs <kök> <kayıt.save> [tekrar] — 2 / 4 / 16 / 24 imzacılı ödemeli deneme sözleşmesi.
   ac: öneri; son: son imza (yeniden doğrulama + işlem kopyası + ödeme); geri: son imzanın hatayla geri alınması. tam = bütün dünya, taraf = yalnız taraflar (tx:'own').
   Ölçülen kod yolu gerçek; tür yalnız ölçümde vardır. Toplam Etki her turda denetlenir. */
const fs=require('fs'),path=require('path'),{runtime}=require('../../tests/helpers/runtime');
const [,,ROOT,SAVE,N=7]=process.argv,h=runtime({root:path.resolve(ROOT),processGlobal:false});h.sb.now=()=>Number(process.hrtime.bigint())/1e6;h.sb.S0=fs.readFileSync(SAVE,'utf8');if(h.run('deserialize(S0)')!==true)throw Error('kayıt');
h.run(`G.autoSave=false;G.cfg.culture=true;const BOZ=[false];const T=tx=>({n:'Ölçüm',node:'D1',days:60,cost:{etk:1},quiet:true,max:24,...(tx?{tx}:{}),parties:(e,a)=>a.slice(0,-1),rec:(e,a)=>({v:a.at(-1)}),v:()=>true,say:()=>'',ask:()=>'',why:()=>null,
 pays:(e,w)=>w.p.map(id=>({from:id,to:e.id,r:'etk',v:w.v})),agree:()=>true,sign:()=>{if(BOZ[0])throw Error('x');return null;}});
 cultureTable('olc_tam',T());cultureTable('olc_taraf',T('own'));CULTURE_OPS.olc_tam.node=CULTURE_OPS.olc_taraf.node=null;while(G.emps.length<26){const o=JSON.parse(JSON.stringify(G.emps[1]));o.id=G.emps.length;o.name='Ek '+o.id;o.colonies=[];G.emps.push(o);}
 for(const o of G.emps){o.dead=false;o.wild=false;o.ai=false;o.crisisSide=false;o.res.etk=1e6;}
 var et=()=>G.emps.reduce((n,o)=>n+o.res.etk+cultureOps(o).reduce((n,w)=>n+(w.esc||[]).reduce((n,x)=>n+(x?.etk||0),0),0),0);
 function tur(k,n,boz){BOZ[0]=boz;const e=G.emps[0],p=Array.from({length:n-1},(_,i)=>i+1),a=et();let t=now();const r=cultureCommand(e,k,[...p,2]);if(!r.ok)throw Error(r.why);const ac=now()-t,u=cultureOps(e,k)[0].u;
  for(const id of p.slice(0,-1)){const y=cultureCommand(G.emps[id],'yanit',[0,u,1]);if(!y.ok)throw Error(y.why);}t=now();const y=cultureCommand(G.emps[n-1],'yanit',[0,u,1]);const son=now()-t;if(!y.ok||!!y.note!==boz||Math.abs(et()-a+1)>1e-6||cultureOps(e,k).length)throw Error('toplam / sonuç '+(et()-a));return [ac,son];}`);
const med=l=>l.sort((a,b)=>a-b)[l.length>>1],q=x=>+x.toFixed(2),out={kayit:path.basename(SAVE),sistem:h.run('G.sys.length'),bayt:h.run('serialize().length')};
for(const k of ['olc_taraf','olc_tam'])for(const n of [2,4,16,24]){const A=[],B=[],C=[];h.run(`tur('${k}',${n},false)`);for(let i=0;i<+N;i++){const x=h.run(`tur('${k}',${n},false)`),y=h.run(`tur('${k}',${n},true)`);A.push(x[0]);B.push(x[1]);C.push(y[1]);}out[k+'_'+n]={ac:q(med(A)),son:q(med(B)),geri:q(med(C))};}
console.log(JSON.stringify(out,null,1));
