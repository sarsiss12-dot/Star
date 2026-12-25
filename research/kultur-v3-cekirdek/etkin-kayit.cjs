'use strict';
// KÜLTÜR-V3-ÇEKİRDEK — etkin kültürlü SENTETİK kayıt üretir (N = R = R2 ve CPU ölçümü için; doğal oyun kanıtı değildir).
// node etkin-kayit.cjs <kaynak kayıt | setup:<tohum>:<boyut>:<ai>> <çıkış.save> [önAy]
// Bütün devletlerde kültür açılır; oyuncu I0, I1, IY0 ve etüt işini, ilk iki AI ise süren benimsemeyi taşır.
const fs=require('fs'),path=require('path'),zlib=require('zlib');const {runtime}=require(path.resolve(__dirname,'../../tests/helpers/runtime'));
const [src,dst,months='0']=process.argv.slice(2),h=runtime({root:path.resolve(__dirname,'../..')});
if(src.startsWith('setup:')){const [,seed,size,ai]=src.split(':');h.run(`resetSetupNaming();setupGame({...CFG,seed:${+seed},size:${JSON.stringify(size)},aiCount:${+ai},culture:true});`);}
else{const b=fs.readFileSync(src);h.sb.S=(src.endsWith('.gz')?zlib.gunzipSync(b):b).toString('utf8');if(!h.run('deserialize(S)'))throw Error('yükleme');h.run('G.cfg.culture=true');}
h.run(`G.autoSave=false;const step=n=>{for(let i=0;i<n*2;i++){const m=Math.floor(G.day/30);G.day+=.5;dailyTick(.5);structTick(.5);colonyBuildTick(.5);if(Math.floor(G.day/30)>m)monthTick();}};step(${+months*30});
 const P=G.p,buy=(e,id)=>{const s=cultureState(e);s.k+=200;s.in+=200;const r=cultureAdopt(e,id);if(!r.ok)throw Error(id+' '+r.why);};
 for(const id of ['I0','I1','IY0']){buy(P,id);for(const j of P.culture.jobs)j.due=0;cultureTick(0);}
 const live=G.emps.filter(e=>e.ai&&!e.dead&&!e.wild).slice(0,2);for(const e of live)buy(e,'I0');
 const S=G.sys.find(s=>s.owner===P.id&&s.planets.some(p=>habitatSiteOk(P,s,p)))||G.sys[P.home];let q=S.planets.find(p=>habitatSiteOk(P,S,p));
 if(!q){q=S.planets.find(p=>!p.col);q.t=Object.keys(PLANETS).find(t=>!['hab','ast'].includes(PLANETS[t].k));delete q.strategic;}
 if(!S.surv.includes(P.id))S.surv.push(P.id);P.res.ene+=100;newFleet(P,S.id,[{c:'ins',mod:1}],'KV');const w=cultureSurvey(P,S,q);if(!w.ok)throw Error(w.why);`);
fs.writeFileSync(dst,h.run('serialize()'));console.log(path.basename(dst),h.run('JSON.stringify({gun:G.day,sys:G.sys.length,emps:G.emps.length,k:G.emps.map(e=>e.culture?.k??null)})'));
