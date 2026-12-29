'use strict';
/* KÜLTÜR-V3-KALİTE.2A — çarpanın doğal hızı: node carpan.cjs <boy> <ai> <tohum> <ay> <çarpan>. Puan, kaynak ya da düğüm verilmez; devlet 0 da AI. */
const {runtime}=require('../../tests/helpers/runtime'),{STEP}=require('../../tests/helpers/kultur-v3-fixture');
const [,,boy='orta',ai='8',tohum='22',ay='120',mul='1']=process.argv,h=runtime();
h.run(STEP+`setupConfigError=()=>'';setupGame({...CFG,size:'${boy}',aiCount:${+ai},seed:${+tohum},culture:true${+mul===1?'':',cultureMul:'+(+mul)}});G.p.ai=true;G.autoSave=false;`);
const seri=[];for(let m=1;m<=+ay;m++){h.run('step(1)');if(m%30===0)seri.push(JSON.parse(h.run("(()=>{const l=G.emps.filter(e=>!e.dead&&!e.wild&&!e.crisisSide).map(e=>cultureView(e)),med=x=>x.sort((a,b)=>a-b)[x.length>>1];return JSON.stringify([med(l.map(c=>c.in)),med(l.map(c=>c.done.length)),Math.max(...l.map(c=>c.done.length)),med(l.map(c=>c.k))])})()")));}
const issue=h.run('cultureEnvelopeIssue(JSON.parse(serialize()))');
console.log(JSON.stringify({boy,ai:+ai,tohum:+tohum,mul:+mul,'30 ayda bir [kazanılan, düğüm ortanca, düğüm en çok, eldeki]':seri,kayit:issue||'geçerli'}));
