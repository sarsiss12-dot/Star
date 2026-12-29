'use strict';
/* KÜLTÜR-V3-KALİTE.2A eşitlik: node esit.cjs <kontrol #147> <aday> <kayıt.save | yeni:boy:ai:tohum[:ozel][:kultur]> <ay>
   Her ay Save8 ve RNG karşılaştırılır. ham = bayt bayt; makbuzsuz = yalnız yeni culture.rc alanı çıkarılmış. HEPAI=1: devlet 0 da AI. */
const fs=require('fs'),path=require('path'),cr=require('crypto'),{runtime}=require('../../tests/helpers/runtime');
const [,,CTL,CAND,SRC,M]=process.argv,sha=s=>cr.createHash('sha256').update(s).digest('hex').slice(0,16);
const mk=root=>{const h=runtime({root:path.resolve(root),processGlobal:false});
 if(SRC.startsWith('yeni:')){const [,boy,ai,tohum,...oz]=SRC.split(':');h.run(`Object.assign(CFG,{seed:${+tohum},size:'${boy}',aiCount:${+ai},strategic:${oz.includes('ozel')}});${oz.includes('kultur')?'CFG.culture=true;':'delete CFG.culture;'}setupGame({...CFG});${process.env.HEPAI?'G.p.ai=true;':''}`);}
 else{h.sb.S0=fs.readFileSync(SRC,'utf8');if(h.run('deserialize(S0)')!==true)throw Error('kayıt açılmadı');}
 h.run(`G.autoSave=false;G.speed=0;
 function ay(){const m=Math.floor(G.day/30);do{G.day+=.5;dailyTick(.5);structTick(.5);colonyBuildTick(.5);autoExploreTick();if(Math.floor(G.day/30)>m)monthTick();}while(Math.floor(G.day/30)===m);}`);return h;};
const a=mk(CTL),b=mk(CAND),net=s=>{if(!s.includes('"rc":'))return s;const d=JSON.parse(s);for(const e of d.emps)if(e.culture)delete e.culture.rc;return JSON.stringify(d);};
let ham=0,mak=0,ilk=null;for(let i=0;i<=+M;i++){if(i){a.run('ay()');b.run('ay()');}const x=a.run('serialize()'),y=b.run('serialize()'),r=a.run('RND_STATE')===b.run('RND_STATE');if(x===y&&r)ham++;if(net(y)===x&&r)mak++;else if(ilk===null)ilk=i;}
console.log(JSON.stringify({kayit:path.basename(SRC),kultur:b.run('G.cfg.culture===true'),gun:b.run('G.day'),ham:ham+'/'+(+M+1),makbuzsuz:mak+'/'+(+M+1),ilkFark:ilk,makbuz:JSON.parse(b.run("JSON.stringify(G.emps.flatMap(e=>(e.culture?.rc||[]).map(r=>r.t+':'+r.s)))")),dugum:b.run('G.emps.reduce((n,e)=>n+(e.culture?.done?.length||0),0)'),son:sha(b.run('serialize()'))}));
