'use strict';/* HABITAT-KÜLTÜR-HAZIRLIK.0 D9 sabit test kaydı üretici (yalnız K0 kökünde; adayda yeni habitat kapalı).
   Gerçek yeni oyun (tohum 11, ORTA, 5 AI; olgun kayıtlarda oyuncunun kendi sistemlerinde habitat yeri kalmamıştı) başında oyuncu
   devletine t_habitat / m_aether / f_aether teknolojisi verilir (yalnız kayıt üretimi için; ekonomi defterine dokunulmaz), K0'ın
   gerçek buildHabitat'ı ile başkente en yakın kendi / sahipsiz sistemlerde iki habitat kurulur (biri Aether yataklı gezegende; Aether Ayırıcısı K0'ın gerçek
   queueBuilding'iyle; kaynak birikmesi için önce 24 ay), 12 ay ilerletilir, Save8 gzip olarak yazılır.  node habitat-k0-kayit.cjs <K0 kökü> <çıktı.sav.gz> */
const fs=require('fs'),path=require('path'),zlib=require('zlib');
const {runtime}=require(path.resolve(__dirname,'../../tests/helpers/runtime'));
const [k0,out]=process.argv.slice(2);
const h=runtime({root:path.resolve(k0)});h.run(`resetSetupNaming();setupGame({...CFG,seed:11,size:'orta',aiCount:5,strategic:true});G.autoSave=false;G.speed=0;`);
const r=h.run(`JSON.stringify((()=>{const E=G.emps[0];const adv=n=>{for(let m=0;m<n;m++){const k=Math.floor(G.day/30);let g=0;while(Math.floor(G.day/30)<=k&&g++<400){G.day+=.5;dailyTick(.5);structTick(.5);colonyBuildTick(.5);if(Math.floor(G.day/30)>k)monthTick();}}};adv(24);E.techs.t_koloni=1;E.techs.t_habitat=1;E.techs.m_aether=1;E.techs.f_aether=1;
 const ok=k=>!['hab','ast'].includes(PLANETS[k].k);const picks=[];
 const home=G.sys[E.home];for(const s of G.sys.slice().sort((a,b)=>dist(a,home)-dist(b,home)||a.id-b.id)){if(!(s.owner===0||s.owner<0&&claimOf(s)<=0))continue;const p=s.planets.find(p=>!p.col&&p.owner<0&&ok(p.t)&&!p.strategic&&canHabitat(E,s,p));if(p)picks.push([s,p]);if(picks.length===2)break;}
 if(picks.length<2)throw Error('uygun gezegen yok');const [a]=picks;a[1].strategic='aet';a[0].surv=[...new Set([...(a[0].surv||[]),0])];
 const b1=buildHabitat(E,a[0],a[1]);const qWhy=strategicBuildingIssue(E,a[1],'aether_ayirici'),qCost=buildingOrderCost(E,a[1],'aether_ayirici'),qRes={min:E.res.min|0,ala:E.res.ala|0};const q=queueBuilding(E,a[0],a[1],'aether_ayirici');let b2=false;for(let w=0;w<24&&!b2;w++){adv(1);b2=buildHabitat(E,picks[1][0],picks[1][1]);}if(!b1||!b2)throw Error('habitat');
 G.autoSave=false;G.speed=0;for(let m=0;m<12;m++){const k=Math.floor(G.day/30);let g=0;while(Math.floor(G.day/30)<=k&&g++<400){G.day+=.5;dailyTick(.5);structTick(.5);colonyBuildTick(.5);if(Math.floor(G.day/30)>k)monthTick();}}
 return {qWhy,qCost,qRes,day:G.day,sites:picks.map(([s,p])=>[s.id,p.i]),q,aet:E.res.aet||0,hab:G.sys.flatMap(s=>s.planets).filter(p=>p.hab&&p.col).map(p=>({o:p.owner,pop:p.col.pop,b:Object.keys(p.col.b)}))};})())`);
console.log(r);const save=h.run('serialize()');
const h2=runtime({root:path.resolve(k0)});h2.sb.S=save;if(h2.run('deserialize(S)')!==true)throw Error('K0 yeniden yükleme: '+h2.run('JSON.stringify(saveLoadReject())'));
fs.writeFileSync(out,zlib.gzipSync(save,{level:9}));
