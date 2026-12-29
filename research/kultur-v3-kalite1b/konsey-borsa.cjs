'use strict';
/* KÜLTÜR-V3-KALİTE.1B — Konsey / Borsa zamanı: node konsey-borsa.cjs <boy> <ai> <tohum> <ay>
   dogal.cjs'teki dünya; fark: koltuk 0 üyeyse açık oylamada hemen oy verir (yoksa Konsey insan üyenin oyunu 24 ay bekler ve oturumlar uzar).
   Oyu: ortak standarda evet, Borsa'ya yalnız kendi ihtiyacı (borsaKurNeed) varsa evet, ötekilere hayır. Kaynak / puan verilmez. */
const path=require('path'),root=process.env.STARS_ROOT||path.resolve(__dirname,'../..'),{runtime}=require(path.join(root,'tests/helpers/runtime')),{STEP}=require(path.join(root,'tests/helpers/kultur-v3-fixture'));
const [,,boy='ulu',ai='11',tohum='22',ay='120']=process.argv,h=runtime({root});
h.run(STEP+`setupConfigError=()=>'';setupGame({...CFG,size:'${boy}',aiCount:${+ai},seed:${+tohum},culture:true,strategic:false});G.p.ai=true;G.autoSave=false;var K=null,B=null,O=[],ls='';
 function gz(m){const c=G.council;if(!c)return;if(!K)K=m+' '+(c.byConvention?'kongre':'hak '+councilRight(G.emps[c.founder]))+' üye '+c.members.length;
  const v=c.vote;if(v&&!v.done&&c.members.includes(0)&&!v.yes.includes(0)&&!v.no.includes(0)){const e=G.p;e.ai=false;const need=v.key==='borsaKur'?(e.ai=true,borsaKurNeed(e).d):0;castCouncilVote(e,v.key==='ticaretStd'||need>0,councilVoteToken(v));e.ai=true;}
  const l=G.council.lastVote;if(l){const k=l.key+':'+l.ended;if(k!==ls){ls=k;O.push(Math.round(l.ended/30)+' '+l.key+' '+(l.passed?'KABUL':'ret')+' '+l.yes.length+'-'+l.no.length);}}if(!B&&marketOpen())B=m;}`);
for(let m=1;m<=+ay;m++)h.run(`step(1);gz(${m})`);
console.log([boy,ai,tohum,ay,'| Konsey',h.run('K'),'| Borsa',h.run('B'),'|',h.run("O.join(' · ')")].join(' '));
