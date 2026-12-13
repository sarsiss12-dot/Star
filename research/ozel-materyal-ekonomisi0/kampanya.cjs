'use strict';
/* ÖZEL-MATERYAL-EKONOMİSİ.0 D (madde 13, 40): doğal kampanya izi. Gerçek gün adımı (dailyTick/structTick/colonyBuildTick/monthTick);
   gözlemci yalnız okur. Özel materyal: ilk üretim, tesis, proje, sözleşme (imza → yükleme → yol → teslim → alıcının sonraki kullanımı).
   Normal ticaret (madde 40): her ay aktif normal sözleşme, aktif konvoy, aylık yüklenen birim; p50/p90/en büyük.
   Kullanım: node kampanya.cjs <kök> <ulu|s500> <tohum> <ay> [son kayıt .gz] [başlangıç kayıt .gz] */
const fs=require('node:fs'),zlib=require('node:zlib'),path=require('node:path'),crypto=require('node:crypto');
const {runtime}=require(path.resolve(__dirname,'../../tests/helpers/runtime'));
const [root,size,seed,months,save,start]=process.argv.slice(2);
const ai=size==='ulu'?9:16;
const h=runtime({root:path.resolve(root)});
if(start){h.sb.raw=zlib.gunzipSync(fs.readFileSync(start)).toString();if(!h.run('deserialize(raw)'))throw Error('başlangıç kaydı açılmadı');}
else{h.sb.config={size,aiCount:ai,seed:Number(seed),strategic:true};h.run('setupGame({...CFG,...config});');}
h.run(`G.autoSave=false;var T={first:{},sites:{},projects:{},deals:{},monthly:[]};
 function advance(){const m=Math.floor(G.day/30);while(Math.floor(G.day/30)===m){G.day+=.5;dailyTick(.5);structTick(.5);colonyBuildTick(.5);autoExploreTick();}monthTick();}
 function projOf(e,k){const pr=STRATEGIC[k].project;if(!pr)return 0;let n=0;for(const s of G.sys){if(s.built?.[pr]===e.id)n++;for(const p of s.planets)if(p.owner===e.id&&p.col?.b?.[pr])n+=p.col.b[pr];}
  if(k==='nul')n+=G.fleets.filter(f=>f.e===e.id).reduce((a,f)=>a+f.ships.filter(s=>s.c==='hzir').length,0);return n;}
 function observe(){const live=G.emps.filter(e=>e.ai&&!e.dead&&!e.wild&&!e.crisisSide);
  for(const e of live)for(const k of STRATEGIC_IDS){if((e.res[k]||0)>0&&!T.first[k])T.first[k]={day:G.day,e:e.id};}
  for(const s of G.sys)for(const p of s.planets){const k=p.strategic;if(!k)continue;const M=STRATEGIC[k];
   const orb=M.orbit&&s.built?.[M.orbit]!==undefined?s.built[M.orbit]:null,col=M.mine&&p.col?.b?.[M.mine]?p.owner:null,who=orb??col;
   if(who!==null&&who!==undefined&&!T.sites[s.id+':'+k])T.sites[s.id+':'+k]={day:G.day,e:who,way:orb!==null?'yörünge':'koloni'};}
  for(const e of live)for(const k of STRATEGIC_IDS){const n=projOf(e,k);const key=e.id+':'+k;if(n>(T.projects[key]?.n||0))T.projects[key]={n,day:T.projects[key]?.day??G.day,last:G.day};}
  const st=G.commerce;if(!st)return;
  for(const c of st.contracts){if(!c.legs.some(l=>isStrategicResource(l.r)))continue;const d=T.deals[c.id]||(T.deals[c.id]={born:c.born,once:!!c.once,gift:!!c.gift,borsa:c.borsa||null,legs:c.legs.map(l=>({e:l.e,to:l.to,r:l.r,v:l.v,ai:[!!G.emps[l.e]?.ai,!!G.emps[l.to]?.ai]})),status:[]});
   if(d.status[d.status.length-1]!==c.status)d.status.push(c.status);}
  for(const v of st.convoys){if(!isStrategicResource(v.r))continue;const d=T.deals[v.contract];if(!d)continue;const cv=d.convoys||(d.convoys={});
   const x=cv[v.id]||(cv[v.id]={loadDay:v.started,loaded:v.loaded,hops:v.route.length-1});x.status=v.status;if(v.finished!==undefined&&v.finished!==null)x.finished=v.finished;x.delivered=v.delivered;
   if(v.delivered>0&&x.useBase===undefined){const b=G.emps[v.to];x.useBase=projOf(b,v.r);x.stockAt=Math.round((b.res[v.r]||0)*100)/100;}
   if(x.useBase!==undefined){const b=G.emps[v.to];const n=projOf(b,v.r);if(n>x.useBase&&x.used===undefined)x.used=G.day;}}
  const normal=st.contracts.filter(c=>!Commerce.closed(c)&&c.legs.every(l=>!isStrategicResource(l.r)));
  const moving=st.convoys.filter(v=>!Commerce.terminal(v)&&!isStrategicResource(v.r));
  const month=Math.floor(G.day/30),loaded=st.convoys.filter(v=>!isStrategicResource(v.r)&&v.started>G.day-30).reduce((a,v)=>a+v.loaded,0);
  T.monthly.push([month,normal.length,normal.filter(c=>c.legs.every(l=>G.emps[l.e]?.ai&&G.emps[l.to]?.ai)).length,moving.length,Math.round(loaded)]);}`);
const t0=Date.now();
for(let m=1;m<=Number(months)&&!h.run('G.over');m++)h.run('advance();observe();');
const raw=h.run('serialize()');
const verify=runtime({root:path.resolve(root)});verify.sb.raw=raw;const loaded=verify.run('deserialize(raw)')===true;
if(save)fs.writeFileSync(save,zlib.gzipSync(raw));
const T=JSON.parse(h.run('JSON.stringify(T)'));
const q=(a,p)=>{if(!a.length)return 0;const s=a.slice().sort((x,y)=>x-y);return s[Math.min(s.length-1,Math.floor(p*(s.length-1)+.5))];};
const col=i=>T.monthly.map(r=>r[i]);
const trade={months:T.monthly.length,contracts:{p50:q(col(1),.5),p90:q(col(1),.9),max:Math.max(0,...col(1))},aiAiContracts:{p50:q(col(2),.5),p90:q(col(2),.9),max:Math.max(0,...col(2))},
 convoys:{p50:q(col(3),.5),p90:q(col(3),.9),max:Math.max(0,...col(3))},loadedPerMonth:{p50:q(col(4),.5),p90:q(col(4),.9),max:Math.max(0,...col(4))},atCap20:col(1).filter(x=>x>=20).length};
const deals=Object.entries(T.deals).map(([id,d])=>({id:+id,...d}));
const chain={signed:deals.length,aiAi:deals.filter(d=>d.legs.every(l=>l.ai[0]&&l.ai[1])).length,loaded:deals.filter(d=>Object.keys(d.convoys||{}).length).length,
 delivered:deals.filter(d=>Object.values(d.convoys||{}).some(c=>c.delivered>0)).length,units:deals.reduce((a,d)=>a+Object.values(d.convoys||{}).reduce((b,c)=>b+(c.delivered||0),0),0),
 used:deals.filter(d=>Object.values(d.convoys||{}).some(c=>c.used!==undefined)).length,lost:deals.filter(d=>Object.values(d.convoys||{}).some(c=>/lost|destroy|plunder/.test(c.status))).length};
console.log(JSON.stringify({root:path.basename(path.resolve(root)),size,seed:Number(seed),months:Number(months),elapsedDays:h.run('G.day'),seconds:Math.round((Date.now()-t0)/1000),
 sha:crypto.createHash('sha256').update(raw).digest('hex'),loaded,rngAfterLoad:loaded&&verify.run('RND_STATE')===h.run('RND_STATE'),
 first:T.first,sites:T.sites,projects:T.projects,chain,deals,trade},null,1));
