'use strict';
/* SON-DÜZELTME-MP-KESIF0 P3 — kök kanıtı. Kontrollü küçük dünya (ulu/9 tohum 11, host 0 + B=1 + C=3; doğal kampanya değil).
   B filosu ay ortasında yeni sisteme varır → MP.snapshot() paketi (otoriter Save8 = N). Sonra gerçek yükleme yolları:
   R  = AYNI sayfa (önceki odanın installGuards'ı kurulu): StarsMP.loadWorld(pkg) → createHost({resume}) → installGuards → resumeStart
   R2 = R'nin yeniden kaydı aynı sayfada tekrar yüklenir
   Rf = YENİ sayfa (guard yok, mp1-host.js sırası: loadWorld önce, sonra createHost + installGuards).
   Karşılaştırma: kanonik Save8 (yükleme anında, tik yok) ve uzak insanların seen / nativeChart / mapHabitats / mapOwners; RNG.
   node repro.cjs <kök> */
const fs=require('fs'),path=require('path'),crypto=require('crypto');
const ROOT=path.resolve(process.argv[2]||path.resolve(__dirname,'../..'));
const {runtime}=require(path.resolve(__dirname,'../../tests/helpers/runtime'));
const HALF='(function(){const m=Math.floor(G.day/30);G.day+=.5;dailyTick(.5);structTick(.5);colonyBuildTick(.5);autoExploreTick();if(Math.floor(G.day/30)>m)monthTick();})()';
const sha=s=>crypto.createHash('sha256').update(s).digest('hex').slice(0,16);
function page(){const h=runtime({root:ROOT});let n=0;h.sb.rand=k=>crypto.createHash('sha256').update('r'+(n++)).digest('hex').slice(0,k*2);
 h.run(fs.readFileSync(path.join(ROOT,'research/mp0/mp-core.js'),'utf8'));h.run(fs.readFileSync(path.join(ROOT,'research/mp6/mirror.js'),'utf8'));return h;}
const HOSTOPT=`{roomId:'kesif',random:rand,send(){},kick(){},lobby:{generate(s){setupGame({...CFG,...s});G.autoSave=false;return {ok:true}}}`;
function startRoom(h){h.run(`var MP=StarsMP.createHost(${HOSTOPT}});MP.installGuards();MP.setCapacity(3);MP.configure({size:'ulu',aiCount:9,seed:11});
 for(const [c,e] of [['B',1],['C',3]]){MP.onMessage(c,JSON.stringify({v:1,type:'hello',name:c}));MP.onMessage(c,JSON.stringify({v:1,type:'claim',empire:e}));MP.onMessage(c,JSON.stringify({v:1,type:'ready',value:true}));}
 if(!MP.start().ok)throw Error('start');G.autoSave=false;G.speed=0;`);}
function resumeRoom(h){h.run(`var MP=StarsMP.createHost({...${HOSTOPT}},resume:PKG});MP.installGuards();`);}
const KEYS=[1,3];
const mem=h=>JSON.parse(h.run(`JSON.stringify(${JSON.stringify(KEYS)}.map(id=>({id,seen:G.sys.filter(s=>s.seen.includes(id)).length,chart:G.sys.filter(s=>s.nativeChart&&s.nativeChart.includes(id)).length,
 hab:Object.keys(G.emps[id].mapHabitats||{}).length,own:Object.keys(G.emps[id].mapOwners||{}).length,ownSha:JSON.stringify(G.emps[id].mapOwners||{}).length})))`));
const diffPaths=(a,b,p='',out=[])=>{if(out.length>12)return out;if(JSON.stringify(a)===JSON.stringify(b))return out;
 if(a&&b&&typeof a==='object'&&typeof b==='object'){for(const k of new Set([...Object.keys(a),...Object.keys(b)]))diffPaths(a[k],b[k],p+'.'+k,out);return out;}out.push(p);return out;};
// 1) Oda A: oyun, ay ortası B filosu hareketi
const A=page();startRoom(A);
for(let i=0;i<60;i++)A.run(HALF);   // ay sınırı geçsin, aylık gözlem yazılsın
const mv=JSON.parse(A.run(`JSON.stringify((()=>{for(const f of G.fleets){if(f.e!==1||f.sys<0||f.mv||!f.ships.length)continue;
 for(const y of G.sys[f.sys].lanes)for(const z of G.sys[y].lanes){if(z===f.sys)continue;const ok=orderMove(f,z);if(ok)return {f:f.id,from:f.sys,to:z};}}return null;})())`));
let k=0;while(k<40){A.run(HALF);k++;const st=JSON.parse(A.run(`JSON.stringify((()=>{const f=G.fleets.find(f=>f.id===${mv&&mv.f});return {sys:f&&f.sys,mv:!!(f&&f.mv),d:G.day%30};})())`));if(mv&&st.sys===mv.to&&!st.mv)break;}
const day=A.run('G.day');
const fresh=JSON.parse(A.run(`JSON.stringify([1,3].map(id=>{const e=G.emps[id];const c=humanVisionContext(e);return [...c.known].filter(s=>!G.sys[s].seen.includes(id)).length;}))`));
const snap=JSON.parse(A.run('JSON.stringify(MP.snapshot({name:"kesif"}))'));if(!snap.ok)throw Error('snapshot '+snap.why);
const PKG=snap.pkg,N=PKG.save8,rngN=A.run('RND_STATE'),memN=(()=>{const t=page();t.sb.S=N;t.run('deserialize(S)');return mem(t);})();
// 2) R: aynı sayfa (guard kurulu, eski oda etkin) → loadWorld → yeni oda (devam) → resumeStart
A.sb.PKG=PKG;const r1=A.run('JSON.stringify(StarsMP.loadWorld(PKG))');const R=A.run('serialize()'),rngR=A.run('RND_STATE'),memR=mem(A);
resumeRoom(A);const R1b=A.run('serialize()');
// 3) R2: R kaydı tekrar
const snap2=JSON.parse(A.run('JSON.stringify((()=>{MP.resumeStart();return MP.snapshot({name:"kesif2"});})())'));A.sb.PKG2=snap2.pkg;
A.run('StarsMP.loadWorld(PKG2)');const R2=A.run('serialize()');
// 4) Rf: yeni sayfa, mp1-host sırası
const F=page();F.sb.PKG=PKG;const rf=F.run('JSON.stringify(StarsMP.loadWorld(PKG))');const Rf=F.run('serialize()'),memRf=mem(F);resumeRoom(F);const Rf1=F.run('serialize()');
const out={root:path.basename(ROOT),day,midMonth:day%30!==0,move:mv,halfSteps:k,newlyVisibleNotSeen:{B:fresh[0],C:fresh[1]},
 load:{same:JSON.parse(r1),fresh:JSON.parse(rf)},
 save8:{N:sha(N),R_samePage:sha(R),R_afterResumeHost:sha(R1b),R2:sha(R2),Rf_freshPage:sha(Rf),Rf_afterHost:sha(Rf1)},
 equal:{R:R===N,R2:R2===N,Rf:Rf===N},rng:{N:rngN,R:rngR,eq:rngN===rngR},
 memory:{N:memN,R:memR,Rf:memRf},firstDiffR:diffPaths(JSON.parse(N),JSON.parse(R)).slice(0,12)};
console.log(JSON.stringify(out,null,1));
