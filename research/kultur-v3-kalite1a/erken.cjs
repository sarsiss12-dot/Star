'use strict';
/* KALİTE.1A: en erken Konsey / Borsa. node erken.cjs <kök> <tohum> <yol: D0|etik> <ay>
   BOL=1: her ay 2000 Etki (en kötü durum). Oyuncu yalnız Konsey için oynar: puan yeter yetmez D0'ı öder (ya da oyuna Pasifist 2 ile başlar), Etki harcamaz, kapı açılınca kurar, her ay borsaKur önerir ve EVET der. Eski kökte D0 yolu yoktur. */
const path=require('path'),{runtime}=require('../../tests/helpers/runtime');const [,,R,SEED,YOL,M]=process.argv,h=runtime({root:path.resolve(R),processGlobal:false});
h.run(`Object.assign(CFG,{seed:${+SEED},size:'orta',aiCount:5,culture:true});setupGame({...CFG});G.autoSave=false;G.speed=0;var K={},P=G.p;P.ethics.mil=${YOL==='etik'?-2:0};
 function ay(){const m=Math.floor(G.day/30);do{G.day+=.5;dailyTick(.5);structTick(.5);colonyBuildTick(.5);if(typeof cultureTick==='function'&&!dailyTick.toString().includes('cultureTick'))0;autoExploreTick();if(Math.floor(G.day/30)>m)monthTick();}while(Math.floor(G.day/30)===m);const t=Math.floor(G.day/30);
  if('${YOL}'==='D0'&&!K.d0Ode){const q=cultureQuote(P,'D0');if(q.ok&&cultureAdopt(P,'D0',cultureView(P).rev)?.ok!==false&&cultureView(P).jobs.concat(cultureView(P).done).length)K.d0Ode=t;}
  if(!K.d0Bit&&cultureHas(P,'D0'))K.d0Bit=t;
  if(${process.env.BOL==='1'})P.res.etk=Math.max(P.res.etk,2000);if(!G.council){const c=canFoundCouncil(P),ok=c===true||c.ok;if(c.have>=0&&!K.etk350&&P.res.etk>=350)K.etk350=t;if(ok){foundCouncil(P);if(G.council){K.konsey=t;K.uye=G.council.members.length;}}}
  if(G.council){if(!K.baska&&!K.konsey)K.baska=t;const q=canProposeBill(P,'borsaKur');if(!q.ok){const w=q.why.replace(/[0-9]+/g,'#').slice(0,60);(K.red||={})[w]=(K.red[w]||0)+1;}const oy=G.council.lastVote&&(G.council.lastVote.key+(G.council.lastVote.pass??G.council.lastVote.passed??'?'));if(oy&&(K.oylar||=[]).at(-1)?.[1]!==oy)K.oylar.push([t,oy]);if(q===true||q.ok){const r=proposeBill(P,'borsaKur',null);if(r.ok&&!K.oner)K.oner=t;}
   const v=G.council.vote;if(v&&!v.done&&!v.yes.includes(0)&&!v.no.includes(0))castCouncilVote(P,true,councilVoteToken(v));if(G.council.laws.borsaKur&&!K.borsa)K.borsa=t;if(G.council.laws.ticaretStd&&!K.std)K.std=t;}}
 for(let i=0;i<${+M}&&!K.borsa;i++)ay();`);
console.log(JSON.stringify({kok:path.basename(path.resolve(R)),tohum:+SEED,yol:YOL,bolEtki:process.env.BOL==='1',...JSON.parse(h.run('JSON.stringify(K)'))}));
