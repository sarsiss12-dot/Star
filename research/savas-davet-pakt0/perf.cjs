'use strict';
/* SAVAŞ-DAVET-PAKT.0 — aday listesi, toplu gönderim ve aylık tick maliyeti (kontrol = #142 kökü, aday = çalışma ağacı).
   node perf.cjs <kontrolKök> <adayKök> <kayıt.save> [N=40] [ay=6]
   Aynı kayıt, aynı süreç, sıra her turda değişir (ABBA). NAP'sız normal akış iki kökte de aynı girdiyle ölçülür;
   NAP'lı ek iş yalnız adayda (kontrolde bu adaylar kilitlidir) ayrı yazılır. Salt okumalarda Save8 baytı değişmemeli. */
const path=require('path'),fs=require('fs'),{runtime}=require('../../tests/helpers/runtime');
const [,,CTL,CAND,SAVE,N0=40,M0=6]=process.argv,N=+N0,M=+M0,save=fs.readFileSync(SAVE,'utf8');
const mk=root=>{const h=runtime({root:path.resolve(root)});h.sb.S0=save;if(h.run('deserialize(S0)')!==true)throw Error('kayıt açılmadı: '+h.run('JSON.stringify(saveLoadReject())'));h.sb.__now=()=>Number(process.hrtime.bigint())/1e6;h.run(`G.autoSave=false;G.speed=0;
 var A=G.p,L=G.emps.filter(e=>!e.dead&&!e.wild&&!e.crisisSide&&e!==A);for(const e of L){for(const o of G.emps)if(!o.wild&&!o.dead&&o!==e){e.contact[o.id]=o.contact[e.id]=true;}}
 for(const s of G.sys)if(!s.seen.includes(0))s.seen.push(0);
 var T=L.find(e=>!A.war[e.id]&&!A.ally[e.id]&&warDeclarationAccess(A,e).ok&&warFetihDefault(A,e).length);if(!T)throw Error('hedef yok');
 for(const e of L){if(e!==T){delete e.nap?.[T.id];delete T.nap?.[e.id];}}var CMD={kind:'warCoalition',target:T.id,goal:'fetih',targets:warFetihDefault(A,T).slice(0,1)};
 var BASE=serialize();var one=f=>{const t=__now();f();return __now()-t;};
 var nap=on=>{for(const e of L)if(e!==T&&e.id%2===0){if(on){(e.nap||={})[T.id]=(T.nap||={})[e.id]=G.day+3000;}else{delete e.nap?.[T.id];delete T.nap?.[e.id];}}};`);return h;};
const st=a=>{const s=a.slice().sort((x,y)=>x-y);return {n:s.length,med:+s[s.length>>1].toFixed(3),p95:+s[Math.min(s.length-1,Math.floor(s.length*.95))].toFixed(3)};};
const K=[['kontrol',mk(CTL)],['aday',mk(CAND)]],R={kontrol:{},aday:{}};const add=(k,m,v)=>(R[k][m]||(R[k][m]=[])).push(v);
const LIST=`one(()=>warCoalitionCommand(A,CMD))`,CEN=`one(()=>warCenterIndex(A))`;
const SEND=`(()=>{const c=warCoalitionCommand(A,CMD).extra.candidates.filter(c=>c.invitable).slice(0,8),r=rndSeedKeep();const t=one(()=>{OUT=warCoalitionCommand(A,{...CMD,kind:'warInvite',list:c.map(x=>({member:x.id,...(x.breakNap?{breakNap:true}:{})}))});});const n=OUT.ok?OUT.extra.results.length:0;G.warLedger.preparations=(G.warLedger.preparations||[]).filter(p=>p.owner!==0);for(const e of L)if(e.aiTalk)for(const k in e.aiTalk)if(/war/i.test(k))delete e.aiTalk[k];return {t,n};})()`;
for(const [,h] of K)h.run('var OUT=null;var rndSeedKeep=()=>0;');
for(let i=0;i<N;i++)for(const [k,h] of i%2?K.slice().reverse():K){h.run('nap(false)');add(k,'aday_listesi',h.run(LIST));add(k,'savas_merkezi',h.run(CEN));if(i<Math.min(N,+(process.env.GON||24))){const r=JSON.parse(h.run('JSON.stringify('+SEND+')'));add(k,'toplu_gonderim',r.t);R[k].adet=r.n;}
  h.run('nap(true)');add(k,'aday_listesi_nap',h.run(LIST));if(i<Math.min(N,+(process.env.GON||24))){const r=JSON.parse(h.run('JSON.stringify('+SEND+')'));add(k,'toplu_gonderim_nap',r.t);R[k].adetNap=r.n;}h.run('nap(false)');}
/* salt okuma */
const ro={};for(const [k,h] of K){h.run('nap(true)');const a=h.run('serialize()+RND_STATE');h.run(LIST);h.run(LIST);ro[k]=h.run('serialize()+RND_STATE')===a;}
/* aylık tick: taze kayıt, ay başına süre; Save8 iki kökte aynı mı */
const cr=require('crypto'),sha=s=>cr.createHash('sha256').update(s).digest('hex');const T=[['kontrol',CTL],['aday',CAND]].map(([k,r])=>{const h=runtime({root:path.resolve(r)});h.sb.S0=save;h.run('deserialize(S0)');h.sb.__now=()=>Number(process.hrtime.bigint())/1e6;h.run(`G.autoSave=false;var one=f=>{const t=__now();f();return __now()-t;};var __step=()=>{const m0=Math.floor(G.day/30);let g=0;while(Math.floor(G.day/30)<m0+1&&g++<20000){const pm=Math.floor(G.day/30);G.day+=.5;dailyTick(.5);structTick(.5);colonyBuildTick(.5);if(Math.floor(G.day/30)>pm)monthTick();}};`);return [k,h];});
let same=0;for(let m=0;m<M;m++){const s={};for(const [k,h] of m%2?T.slice().reverse():T){add(k,'ay',h.run('one(__step)'));s[k]=sha(h.run('serialize()'))+h.run('RND_STATE');}if(s.kontrol===s.aday)same++;}
const o={kayit:path.basename(SAVE),saltOkuma:ro,ayEsit:same+'/'+M};for(const k of ['kontrol','aday']){o[k]={adet:R[k].adet,adetNap:R[k].adetNap};for(const m in R[k])if(Array.isArray(R[k][m]))o[k][m]=st(R[k][m]);}
o.fark={};for(const m of ['aday_listesi','savas_merkezi','toplu_gonderim','aday_listesi_nap','toplu_gonderim_nap','ay'])if(o.kontrol[m]&&o.aday[m])o.fark[m]={med:((o.aday[m].med/o.kontrol[m].med-1)*100).toFixed(1)+'%',p95:((o.aday[m].p95/o.kontrol[m].p95-1)*100).toFixed(1)+'%'};
console.log(JSON.stringify(o,null,1));
