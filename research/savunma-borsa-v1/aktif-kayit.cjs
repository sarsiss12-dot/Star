'use strict';
/* SAVUNMA-BORSA-V1 — aktif özellikli Save8 üretir (hedefli fikstür; doğal kampanya değildir): farklı hasarlı 4 Nötronyum platformu, açık
   enerji kalkanı, süren onarım, savunma görevi, bakım planı, açık aylık ilan / sözleşme ve kalkanlı sistemde süren muharebe.
   node aktif-kayit.cjs <kök> <kayıt[.gz]> <gün> <çıkış> ;  borsa kapalıysa zorla açılır. */
const fs=require('fs'),path=require('path'),zlib=require('zlib'),{createHash}=require('crypto');
const [root,src,days,out]=process.argv.slice(2);
const {runtime}=require(path.resolve(__dirname,'../../tests/helpers/runtime'));
const raw=fs.readFileSync(src),h=runtime({root:path.resolve(root),processGlobal:true});
globalThis.__s=(src.endsWith('.gz')?zlib.gunzipSync(raw):raw).toString('utf8');
if(!h.run('deserialize(__s)'))throw Error('yükleme '+h.run('JSON.stringify(saveLoadReject())'));
h.run(`G.autoSave=false;G.council.laws.borsaKur=true;
 var enemy=e=>G.emps.find(o=>o.id!==e.id&&!o.dead&&e.war[o.id]&&o.war[e.id]),ok=e=>e.ai&&e.id&&!e.dead&&!e.wild&&!e.crisisSide&&G.sys[e.home]?.owner===e.id&&!(G.sys[e.home].cr>0)&&tradeHubs(e).length,E=G.emps.find(e=>ok(e)&&enemy(e))||G.emps.find(ok),S=G.sys[E.home];
 Object.assign(E.techs,{m_zirh2:true,f_kalkan1:true});E.res.neu=(E.res.neu||0)+400;E.res.min+=20000;E.res.ala+=20000;E.res.ene+=5000;
 function put(kind){const f=newFleet(E,S.id,[{c:'ins'}]);const r=startStruct(E,S,kind,f);if(!r)throw Error(kind+JSON.stringify([structCost(E,kind),E.res,G.cfg.strategic,S.built]));structTick(S.work.at(-1).left);}
 for(let i=0;i<4;i++)put('notron_kale');if(S.built?.yorunge_kalkani===undefined)put('yorunge_kalkani');
 S.neutron.units.forEach((u,i)=>{u.damage=[0,150,700,1400][i%4];});
 if(!setOrbitalShield(E,S,true))throw Error('kalkan');
 const u=S.neutron.units.at(-1);newFleet(E,S.id,[{c:'ins'}]);var rep=startDefenseRepair(E,S,'notron_kale',u.id);setDefensePlan(E,S,'rebuild');
 var foe=enemy(E)||null;
 if(!foe)for(const o of G.emps){if(o.id===E.id||o.dead||o.wild)continue;E.contact[o.id]=o.contact[E.id]=true;if(warDeclarationAccess(o,E).ok&&declareWar(o,E)){foe=o;break;}}
 var guard=newFleet(E,S.id,[{c:'kor'},{c:'kor'},{c:'kru'}]);var def=setFleetDefense(E,guard,[S.id],'start');`);
const step='(()=>{const m=Math.floor(G.day/30);G.day+=.5;dailyTick(.5);structTick(.5);colonyBuildTick(.5);autoExploreTick();if(Math.floor(G.day/30)>m)monthTick();})()';
const total=Number(days)*2;
for(let i=0;i<total;i++){if(i===total-3&&h.run('!!foe'))h.run("var raid=newFleet(foe,S.id,Array.from({length:14},()=>({c:'kru'})));raid.stance='sal'");h.run(step);}
const s=h.run('serialize()');fs.writeFileSync(out,s);
process.stdout.write(JSON.stringify({sha:createHash('sha256').update(s).digest('hex'),...JSON.parse(h.run(`JSON.stringify({sys:G.sys.length,day:G.day,emp:E.id,foe:foe?.id??null,
 platform:S.neutron.units,kalkan:S.orbitalShieldOn===true,onarim:rep,isler:S.work,savunma:G.fleets.filter(f=>f.defenseOrder).length,muharebe:S.cr,ates:G.fleets.filter(f=>f.sys===S.id&&f.combat).length,dusman:G.fleets.filter(f=>f.sys===S.id&&f.e!==E.id).length,
 enerji:Math.round(E.res.ene),ilan:(G.market?.board?.list||[]).filter(L=>Commerce.boardLive(L)).length,sozlesme:Commerce.state().contracts.filter(c=>c.borsa&&!Commerce.closed(c)).length})`))})+'\n');
