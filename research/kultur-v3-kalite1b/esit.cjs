'use strict';
/* KÜLTÜR-V3-KALİTE.1B eşitlik: node esit.cjs <kontrol #146> <aday> <kayıt.save | yeni:boy:ai:tohum[:ozel]> <ay> — kültür KAPALI dünya; her ay Save8 ve RNG bayt eşit olmalı.
   HEPAI=1: devlet 0 da AI. */
const fs=require('fs'),path=require('path'),cr=require('crypto'),{runtime}=require('../../tests/helpers/runtime');
const [,,CTL,CAND,SRC,M]=process.argv,sha=s=>cr.createHash('sha256').update(s).digest('hex').slice(0,16);
const mk=root=>{const h=runtime({root:path.resolve(root),processGlobal:false});
 if(SRC.startsWith('yeni:')){const [,boy,ai,tohum,oz]=SRC.split(':');h.run(`Object.assign(CFG,{seed:${+tohum},size:'${boy}',aiCount:${+ai},strategic:${oz==='ozel'}});delete CFG.culture;setupGame({...CFG});${process.env.HEPAI?'G.p.ai=true;':''}`);}
 else{h.sb.S0=fs.readFileSync(SRC,'utf8');if(h.run('deserialize(S0)')!==true)throw Error('kayıt açılmadı');}
 h.run(`G.autoSave=false;G.speed=0;
 function ay(){const m=Math.floor(G.day/30);do{G.day+=.5;dailyTick(.5);structTick(.5);colonyBuildTick(.5);autoExploreTick();if(Math.floor(G.day/30)>m)monthTick();}while(Math.floor(G.day/30)===m);}`);return h;};
const a=mk(CTL),b=mk(CAND);const info=JSON.parse(b.run("JSON.stringify([G.sys.length,G.emps.filter(e=>e.ai&&!e.dead&&!e.wild).length,G.day,!!G.cfg.culture,(G.portals||[]).length,G.emps.filter(e=>e.culture?.done?.includes('BB4')).map(e=>e.id)])"));
let ilk=null,n=0,son='';for(let i=0;i<=+M;i++){if(i){a.run('ay()');b.run('ay()');}const x=a.run('serialize()'),y=b.run('serialize()'),r=a.run('RND_STATE')===b.run('RND_STATE');if(x===y&&r)n++;else if(ilk===null)ilk=i;son=sha(y);}
console.log(JSON.stringify({kayit:path.basename(SRC),sistem:info[0],ai:info[1],gun0:info[2],kultur:info[3],konsey:!!b.run('councilExists()'),esitNokta:n+'/'+(+M+1),ilkFark:ilk,son}));
