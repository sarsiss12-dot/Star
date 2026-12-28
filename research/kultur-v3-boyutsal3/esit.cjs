'use strict';
/* BOYUTSAL.3 eşitlik: node esit.cjs <kontrol #143> <aday> <kayıt.save | yeni:boy:ai:tohum> <ay> [bb4yok]
   İki kökte aynı kayıt, yarım günlük motor adımı; her ay Save8 SHA-256 ve RNG. bb4yok: AI'ların BB4 düğümü iki kolda da kaldırılır (C aşamasının bilinçli AI kararını dışarıda bırakır). */
const fs=require('fs'),path=require('path'),cr=require('crypto'),{runtime}=require('../../tests/helpers/runtime');
const [,,CTL,CAND,SRC,M,OPT]=process.argv,sha=s=>cr.createHash('sha256').update(s).digest('hex').slice(0,16);
const mk=root=>{const h=runtime({root:path.resolve(root),processGlobal:false});
 if(SRC.startsWith('yeni:')){const [,boy,ai,tohum]=SRC.split(':');h.run(`Object.assign(CFG,{seed:${+tohum},size:'${boy}',aiCount:${+ai},culture:true});setupGame({...CFG});`);}
 else{h.sb.S0=fs.readFileSync(SRC,'utf8');if(h.run('deserialize(S0)')!==true)throw Error('kayıt açılmadı');}
 h.run(`G.autoSave=false;G.speed=0;${OPT==='bb4yok'?"for(const e of G.emps)if(e.culture?.done?.includes('BB4')){const n=CULTURE_BY_ID.get('BB4');e.culture.done=e.culture.done.filter(x=>x!=='BB4');e.culture.out-=n.k;e.culture.in-=n.k;}":''}
 function ay(){const m=Math.floor(G.day/30);do{G.day+=.5;dailyTick(.5);structTick(.5);colonyBuildTick(.5);autoExploreTick();if(Math.floor(G.day/30)>m)monthTick();}while(Math.floor(G.day/30)===m);}`);return h;};
const a=mk(CTL),b=mk(CAND);const info=JSON.parse(b.run("JSON.stringify([G.sys.length,G.emps.filter(e=>e.ai&&!e.dead&&!e.wild).length,G.day,!!G.cfg.culture,(G.portals||[]).length,G.emps.filter(e=>e.culture?.done?.includes('BB4')).map(e=>e.id)])"));
let ilk=null,n=0,son='';for(let i=0;i<=+M;i++){if(i){a.run('ay()');b.run('ay()');}const x=a.run('serialize()'),y=b.run('serialize()'),r=a.run('RND_STATE')===b.run('RND_STATE');if(x===y&&r)n++;else if(ilk===null)ilk=i;son=sha(y);}
console.log(JSON.stringify({kayit:path.basename(SRC),opt:OPT||'',sistem:info[0],ai:info[1],gun0:info[2],kultur:info[3],portal:info[4],bb4:info[5],esitNokta:n+'/'+(+M+1),ilkFark:ilk,son}));
