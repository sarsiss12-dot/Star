/* ═══════════════════════════════════════════════════════════════════
   YILDIZ HANEDANI · ai.js — YAPAY ZEKÂ
   Karar ağacı ve HAFIZA mekanizması (kin/güven kayıtları).
   ═══════════════════════════════════════════════════════════════════ */

/* =====================================================================
   YAPAY ZEKÂ
   ===================================================================== */
/* 96C diagnostics are opt-in, bounded, non-persistent and never read by AI.
   One reason per actor/partner/month; no hidden information is exposed in UI. */
const AIDiagnostics=(()=>{let world=null,month=-1,seen=new Set(),counts={},samples=[];return {
 enabled:false,
 reset(){world=null;month=-1;seen.clear();counts={};samples=[];},
 note(code,e,other,detail){if(!this.enabled)return;if(world!==G.sys){this.reset();world=G.sys;}
  const now=Math.floor(G.day/30);if(now!==month){month=now;seen.clear();}
  const key=[e?.id,other?.id,code].join(':');if(seen.has(key)||seen.size>=1024)return;seen.add(key);
  if(Object.hasOwn(counts,code)||Object.keys(counts).length<128)counts[code]=(counts[code]||0)+1;
  if(samples.length<128)samples.push({day:G.day,actor:e?.id,partner:other?.id,code,detail:String(detail||'').slice(0,240)});
 },
 report(){return JSON.parse(JSON.stringify({counts,samples}));}
};})();

/* 95A — actor knowledge. Persistent observations contain only sensor-visible facts;
   derived graph/cache state stays outside Save v8 and never consumes gameplay RNG. */
const AI_VIEW_CACHE = new WeakMap();
function aiView(e){
  const old=AI_VIEW_CACHE.get(e);
  if(old&&old.day===G.day&&old.intel===e.aiIntel&&old.fleets===G.fleets&&old.count===G.fleets.length)return old;
  const ctx=explorationContext(e),records={};
  for(const [id,r] of Object.entries(e.aiIntel&&e.aiIntel.systems||{}))
    if(G.sys[id]&&r&&Number.isFinite(r.day)&&Number.isInteger(r.owner)&&r.owner>=-1&&G.day-r.day<=3600)
      records[id]={...r};
  for(const id of ctx.visible){const s=G.sys[id];
    records[id]={owner:s.owner,defense:sysDefense(s),colonies:s.planets.filter(p=>p.col).length,
      capital:s.owner>=0&&G.emps[s.owner]&&G.emps[s.owner].home===id,day:G.day};
  }
  const view={day:G.day,intel:e.aiIntel,ctx,systems:records,fleets:G.fleets,count:G.fleets.length};AI_VIEW_CACHE.set(e,view);return view;
}
/* UZAY-ALTYAPI.0 A1: aiView bugünkü görünümü önbellekten döndürecekse (aynı koşul) çağrı hiçbir şey yazmaz. */
function aiViewCached(e){const old=AI_VIEW_CACHE.get(e);return !!old&&old.day===G.day&&old.intel===e.aiIntel&&old.fleets===G.fleets&&old.count===G.fleets.length;}
function aiObserve(e){
  if(!e||e.wild||e.crisisSide)return;
  AI_VIEW_CACHE.delete(e);const v=aiView(e);
  const powers={...(e.aiIntel&&e.aiIntel.powers||{})};
  for(const o of G.emps)if(o!==e&&e.contact[o.id]){
    const observed=G.fleets.filter(f=>f.e===o.id&&v.ctx.visible.has(f.mv?f.mv.to:f.sys)).reduce((n,f)=>n+fleetPower(f),0);
    if(observed>0)powers[o.id]={value:observed,day:G.day};
  }
  e.aiIntel={v:1,systems:v.systems,powers};v.intel=e.aiIntel;
}
function aiKnownSystem(e,s){return s&&aiView(e).systems[s.id]||null;}
function aiKnownSystems(e,owner){
  const v=aiView(e);return G.sys.filter(s=>v.systems[s.id]&&(owner===undefined||v.systems[s.id].owner===owner));
}
function aiKnownPower(e,o){return o===e?totalPower(e):shownPower(e,o).v;}
function aiKnownTechs(e,o,offered=[]){
  if(o===e||intelOf(e,o.id)>=2)return o.techs||{};
  return Object.fromEntries(offered.filter(t=>t.t==='tech'&&TECHS[t.id]).map(t=>[t.id,true]));
}
function aiKnownResources(e,o,offered=[]){
  if(o===e||intelOf(e,o.id)>=3)return o.res||{};
  const known={};for(const t of offered)if(t.t==='res')known[t.r]=(known[t.r]||0)+t.v;
  return known;
}
function aiKnownWar(e,a,b){
  if(!a||!b)return false;
  if(a===e)return !!a.war[b.id];if(b===e)return !!e.war[a.id];
  return !!(e.contact[a.id]&&e.contact[b.id]&&(intelOf(e,a.id)>=3||intelOf(e,b.id)>=3)&&a.war[b.id]);
}
function aiObservedThreat(e,id,near=true){
  const v=aiView(e),s=G.sys[id];if(!s)return 0;
  let total=0;
  for(const f of G.fleets){
    if(f.e===e.id||!f.ships.length||!isArmed(f)||!hostile(e.id,f.e))continue;
    const at=f.mv?f.mv.to:f.sys;
    if(!v.ctx.visible.has(at))continue;
    if(at===id)total+=fleetPower(f);else if(near&&s.lanes.includes(at))total+=fleetPower(f)*.5;
  }
  return total;
}
function aiEstimatedDefense(e,s){
  const r=aiKnownSystem(e,s);if(!r)return Infinity;
  const age=Math.max(0,G.day-r.day),uncertainty=1+Math.min(.5,age/720);
  return r.defense*uncertainty+aiObservedThreat(e,s.id,false);
}
/* Route geometry is restricted to the observer's learned graph. The existing
   engine still validates legal access and performs all movement/costs. */
function aiKnownRoute(e,f,from,to,observer=e,warTarget=null,nodeAllowed=null){
  const view=aiView(observer),known=view.ctx.known,all=to===null;   /* to null: tek kaynaktan bütün bilinen sistemlere gün (aiPortalPlan) */
  if(!G.sys[from]||!known.has(from)||!all&&(!G.sys[to]||!known.has(to)))return null;
  const ends=culturePortalUser(f)?culturePortalEnds():null;
  const n=G.sys.length,cost=Array(n).fill(Infinity),prev=Array(n).fill(-1),done=new Set();
  const gates=[...known].filter(id=>(observer===e&&G.sys[id].owner===e.id||view.ctx.visible.has(id))&&hasUsableGate(e,G.sys[id]));cost[from]=0;
  for(let k=0;k<known.size;k++){
    let u=-1,best=Infinity;for(const id of known)if(!done.has(id)&&cost[id]<best){u=id;best=cost[id];}
    if(u<0)break;if(u===to)break;done.add(u);
    const edges=gates.includes(u)?[...new Set(G.sys[u].lanes.concat(gates))]:G.sys[u].lanes;
    for(const id of edges){
      if(!known.has(id)||done.has(id)||view.ctx.pirates.has(id)&&id!==to||nodeAllowed&&!nodeAllowed(id,u))continue;
      if(!pathAllowed(e,f,[id],u)&&!(warTarget!==null&&view.systems[id]?.owner===warTarget))continue;
      const jump=gates.includes(u)&&gates.includes(id),speed=Math.max(.001,fleetSpeed({...f,e:observer!==e&&intelOf(observer,e.id)<3?observer.id:f.e,sys:u,mv:null},{from:u,to:id,gate:jump}));
      const value=best+(jump?.1:dist(G.sys[u],G.sys[id]))/speed;
      if(value<cost[id]){cost[id]=value;prev[id]=u;}
    }
    if(ends)for(const id of ends.get(u)||[]){   /* açık portal: uçları herkese açık, ama yalnız bilinen ve girilebilen çıkış */
      if(!known.has(id)||done.has(id)||best+1>=cost[id]||view.ctx.pirates.has(id)&&id!==to||nodeAllowed&&!nodeAllowed(id,u))continue;
      if(!pathAllowed(e,f,[id],u)&&!(warTarget!==null&&view.systems[id]?.owner===warTarget))continue;
      cost[id]=best+1;prev[id]=u;
    }
  }
  if(all)return cost;
  if(!Number.isFinite(cost[to]))return null;
  const path=[];let at=to;while(at!==from&&path.length<n){path.unshift(at);at=prev[at];if(at<0)return null;}
  return at===from?{path,eta:cost[to]}:null;
}
/* 96C.2: voluntary-war lower-bound expedition budget. Own stocks, paid queues
   and known partner links only; no receipts, RNG or persistent planning fields. */
function aiWithPreservedPowerCache(preview){
 const keys=['_powAt','_powC','_pressAt','_press'],saved=G.emps.map(x=>[x,keys.map(k=>Object.getOwnPropertyDescriptor(x,k))]);
 try{return preview();}
 finally{for(const [x,values]of saved)keys.forEach((k,i)=>{if(values[i])Object.defineProperty(x,k,values[i]);else delete x[k];});}
}
/* ═══ KÜLTÜR-V3-BOYUTSAL.3 C — AI portal kurar ═══
   Yalnız BB4'ü ve gemi üretim koşulları olan AI. Karar bilinen haritadan okunur, RNG kullanmaz; gemi olağan kuyruktan, olağan bedelle ve süreyle gelir, portal olağan 45 günlük komutla açılır.
   Fayda = varış noktalarına kazanılan gün × önem; risk = güçlü rakibin aynı kapıdan kazandığı gün. Eşikler geçicidir (denge). */
const AI_PORTAL={gain:45,open:15,net:120,cap:360,exits:6,every:3,keep:{min:800,ala:600,ene:1200}};
function aiPortalTargets(e){   /* sistem → önem: kendi kolonileri / tersaneleri, savaş ya da hazırlık hedefi, ticaret ortağının limanı */
 const w=new Map(),add=(id,n)=>{if(G.sys[id])w.set(id,(w.get(id)||0)+n);},plan=e.aiStrategy?.plan,foe=plan?.enemy!=null&&G.emps[plan.enemy];
 for(const s of G.sys)if(s.owner===e.id&&(hasYard(s)||s.planets.some(p=>p.col&&p.owner===e.id)))add(s.id,hasYard(s)?2:1);
 if(foe&&!foe.dead&&plan.target!=null&&['arm','ready','campaign'].includes(plan.stage))add(plan.target,e.war[foe.id]?4:2);
 for(const c of G.commerce?.contracts||[])if(!c.once&&!Commerce.closed(c)&&(c.a===e.id||c.b===e.id))for(const l of c.legs)add(l.e===e.id?l.target:l.source,1);
 return w;
}
function aiPortalPlan(e,from,min){
 const view=aiView(e),known=view.ctx.known,probe={id:-1,e:e.id,ships:[{c:'kru',h:1}],path:[],mv:null,sys:from},C=aiKnownRoute(e,probe,from,null);if(!C)return null;
 const T=[...aiPortalTargets(e)].filter(([id])=>known.has(id)&&id!==from),day=(D,id)=>Math.min(AI_PORTAL.cap,D[id]);
 /* yakında açılacak portal rotaları değiştirir: bilinen iki ucundan biri yakınsa beklenir */
 if(culturePortalPreps().some(([a,b])=>known.has(a)&&known.has(b)&&Math.min(C[a],C[b])<=AI_PORTAL.gain))return null;
 const exits=new Map();for(const [id,w] of T)for(const x of [id,...G.sys[id].lanes])if(x!==from&&known.has(x)&&!view.ctx.pirates.has(x)&&day(C,x)-1>=min&&!culturePortalPair(from,x)&&canEnter(e,G.sys[x])&&(x===id||G.sys[x].owner===e.id||G.sys[x].owner<0)&&aiObservedThreat(e,x,false)<=0)exits.set(x,Math.max(exits.get(x)||0,w*day(C,id)-(x===id?0:1)));
 const mine=Math.max(1,totalPower(e)),foes=G.emps.filter(o=>o!==e&&!o.dead&&!o.wild&&e.contact[o.id]&&!e.ally[o.id]&&(e.war[o.id]||(e.rel[o.id]||0)<-30)).map(o=>[aiKnownPower(e,o)/mine,aiKnownSystems(e,o.id).map(s=>s.id)]).filter(r=>r[0]>.9&&r[1].length);
 let best=null;
 for(const [x] of [...exits].sort((a,b)=>b[1]-a[1]||a[0]-b[0]).slice(0,AI_PORTAL.exits)){
  const X=aiKnownRoute(e,probe,x,null);if(!X)continue;let gain=0,top=0,risk=0;
  for(const [id,w] of T){const g=Math.max(0,day(C,id)-1-day(X,id));gain+=g*w;top=Math.max(top,g);}
  for(const [r,ids] of foes){const near=D=>Math.min(...ids.map(id=>day(D,id)));risk+=Math.max(0,near(C)-1-near(X))*r*2;}
  if(top>=min&&(!best||gain-risk>best.net))best={from,to:x,gain,risk,top,net:gain-risk};
 }
 return best;
}
function aiPortalTurn(e){
 if(!cultureOn()||!cultureHas(e,'BB4')||cultureOps(e,'portal').length)return;
 const f=G.fleets.find(f=>f.e===e.id&&culturePortalShip(f));
 if(f){   /* eldeki gemi: bedeli ödenmiş; daha düşük eşikle en iyi çıkışı arar */
  if(culturePortalIdle(e,f)||aiObservedThreat(e,f.sys,false)>0)return;
  const own=G.sys[f.sys].owner===e.id,p=own?aiPortalPlan(e,f.sys,AI_PORTAL.open):null;
  if(p&&p.net>=AI_PORTAL.open){if(cultureCommand(e,'portal_ac',[f.id,p.to]).ok)aiPlanEvent(e,'portal-open',{from:p.from,to:p.to,gain:Math.round(p.gain),risk:Math.round(p.risk)});}
  else if(!own&&G.sys[e.home]?.owner===e.id)aiMove(e,f,e.home);
  return;
 }
 if((G.year*12+G.month+e.id)%AI_PORTAL.every||G.sys.some(s=>s.queue?.some(q=>q.e===e.id&&q.cls===CULTURE_PORTAL.ship))||!shipBuildAccess(e,CULTURE_PORTAL.ship).ok)return;
 const plan=aiEconomyPlan(e),cost=shipCost(e,CULTURE_PORTAL.ship);
 if(plan.critical||missingStock(e,cost)||Object.entries(AI_PORTAL.keep).some(([r,n])=>(e.res[r]||0)-(cost[r]||0)-(plan.committed?.[r]||0)<n)||!aiShipPurchaseSustainable(e,CULTURE_PORTAL.ship,plan,plan.committed||{}))return;
 const yards=G.sys.filter(s=>s.owner===e.id&&hasYard(s)&&!(s.yardLock>(G.memAge||0))&&!(s.cr>0)&&aiDefenseThreat(e,s)<=0).sort((a,b)=>(b.id===e.home)-(a.id===e.home)||yardCount(b)-yardCount(a)||a.id-b.id).slice(0,2);
 let best=null;for(const y of yards){const p=aiPortalPlan(e,y.id,AI_PORTAL.gain);if(p&&p.net>=AI_PORTAL.net&&(!best||p.net>best.net))best=p;}
 if(best&&queueShip(e,G.sys[best.from],CULTURE_PORTAL.ship))aiPlanEvent(e,'portal-order',{from:best.from,to:best.to,gain:Math.round(best.gain),risk:Math.round(best.risk)});
}
/* ═══ KÜLTÜR-V3-KALİTE.1B — AI kültür seçimi ve stratejik ilerleme ═══
   AI'nın kültürü oyuncununkiyle aynı kapıdan geçer: puan cultureMonth'tan gelir, satın alma cultureAdopt, komut cultureCommand, yapı olağan inşaattır.
   Karar kimlik, ekonomi, kendi toprağı, kendi bilgisindeki komşular ve uzun vadeli hedeften okunur; başka devletin kültürüne bakmaz.
   Zar çekmez (küçük kişisel fark identityHash'ten), kayda yeni alan yazmaz: hangi yolda olduğu ödenmiş düğümlerden bulunur. Katsayılar geçicidir (denge). */
const AI_CULTURE={noise:.22,acts:2,navy:.15,keep:{min:200,ala:50,ene:260,etk:60},
 /* terimlerin ölçeği farklıdır; taban, dal ortalamalarını (106 devlet ölçümü) aynı düzeye çeker, sıralamayı devletin kendi durumu belirler */
 base:{ET:-.02,EF:-.14,AT:.02,AK:.1,BB:-.05,IM:-.05,DH:.04,SH:.12,SM:.18},
 goal:{security:{AK:.4,BS:.1,SM:.1},regional:{AT:.4,AK:.1,BB:.1,SM:.1},contain:{AT:.2,AK:.2,DH:.25,SM:.25,SH:.2},science:{BB:.2,BE:.2,BS:.2},economy:{EF:.3,IM:.3,ET:.1},
  trade:{ET:.4,EF:.1,DA:.1},federation:{DA:.3,DH:.2,ET:.1},influence:{DH:.3,DA:.25},recovery:{EF:.3,IM:.2,AK:.15}},
 struct:{nav_merkez:32,modul_dokum:30,montaj_tes:32,ikmal_depo:22,hadde:36,kolek:8,havuz:34}};
function aiCultureFacts(e){
 const own=G.sys.filter(s=>s.owner===e.id),home=G.sys[e.home],rows=aiEconomyPlan(e).rows,unit=cultureWarpUnit(e)||1,hot=k=>(rows[k]?.urgency||0)>0?1:0;
 const known=G.emps.filter(o=>o!==e&&!o.dead&&!o.wild&&!o.crisisSide&&e.contact[o.id]),wars=known.filter(o=>e.war[o.id]);
 return {p:aiProfile(e),et:e.ethics||{},goal:e.aiStrategy?.objective?.kind,known,wars:wars.length,cold:known.filter(o=>!e.war[o.id]&&(e.rel[o.id]||0)<-30).length,
  losing:wars.some(o=>aiKnownPower(e,o)>totalPower(e)*1.25),threat:own.some(s=>aiObservedThreat(e,s.id,false)>0),ports:own.filter(s=>s.planets.some(p=>p.col?.b?.liman>0&&p.owner===e.id)).length,
  pacts:known.filter(o=>e.pact?.[o.id]||e.ally?.[o.id]).length,theirWars:knownWarPairs(e).filter(w=>w.a!==e.id&&w.b!==e.id).length,far:home?Math.max(0,...e.colonies.map(c=>dist(G.sys[c.s],home)))/unit:0,
  room:colonizeTargets(e).length,habitat:own.reduce((n,s)=>n+s.planets.filter(p=>habitatSiteOk(e,s,p)).length,0),rocks:own.filter(s=>s.planets.some(p=>PLANETS[p.t].k==='ast')).length,yards:own.filter(s=>hasYard(s)).length,
  short:hot('ala')+hot('tuk'),power:hot('ene'),material:['nul','aet'].some(k=>(e.res[k]||0)>0||own.some(s=>s.planets.some(p=>p.strategic===k)))};
}
function aiCultureScores(e){
 const f=aiCultureFacts(e),p=f.p,x=f.et,mil=x.mil||0,aut=x.aut||0,mat=x.mat||0,ahl=x.ahl||0,war=Math.min(2,f.wars),shut=isPurifier(e)||RACES[e.race].dip<=.02;
 const s={
  ET:p.eco*.55+p.dip*.3+Math.min(.2,f.ports*.04+f.pacts*.05)-(f.known.length<2?.5:0)-war*.1,
  EF:p.eco*.7+f.short*.2+f.power*.1,
  AT:p.war*.75+p.exp*.1+mil*.05+war*.15-(f.losing?.25:0),
  AK:p.turtle*.8+(f.threat?.3:0)+(f.losing?.35:0)+f.cold*.05+aut*.03,
  BB:p.sci*.45+p.exp*.3+Math.min(.35,f.far*.12)+(e.techs.f_sensor?.05:0),
  BE:p.sci*.55+p.war*.3+(f.material?.25:0),
  BS:p.sci*.45+p.eco*.2+mat*.06+(f.room?0:.2)+(RACES[e.race].bio==='makine'?.15:0),
  IY:p.exp*.55+p.eco*.1+(f.room?0:.3)+Math.min(.15,f.habitat*.03)+(e.techs.t_habitat?.1:0),
  IM:p.eco*.5+p.turtle*.2+f.power*.3+Math.min(.2,f.rocks*.05)+Math.min(.1,f.yards*.05)+mat*.03,
  DA:p.dip*.75+ahl*.05-mil*.05+Math.min(.2,f.theirWars*.07)-war*.1,
  DH:p.dip*.55+p.war*.15+aut*.05+Math.min(.25,f.pacts*.08)+f.cold*.04,
  SH:p.spy*.7+p.war*.2+p.exp*.1,
  SM:p.spy*.85-ahl*.04+Math.min(.3,(f.wars+f.cold)*.1)};
 for(const k in s){
  const need=CULTURE_NODES.filter(n=>n.spec===k&&(n.kind==='uzmanlik'||n.kind==='zorunlu'));   /* işlevi kapalı düğümü olan dal o oranda değersizdir (özel materyal kapalı → BE) */
  s[k]+=(AI_CULTURE.base[k]||0)+(AI_CULTURE.goal[f.goal]?.[k]||0)+(identityHash('kv3:'+G.seed+':'+e.id+':'+k)%1000)/1000*AI_CULTURE.noise-need.filter(n=>!cultureAvailable(n.id)).length/need.length*1.5;
  if(shut&&['ET','DA','DH'].includes(k))s[k]=-9;
 }
 return s;
}
/* tree verilirse o yolun uzmanlaşması, verilmezse skip dışındaki yolların en iyisi */
function aiCultureBest(e,scores,tree,skip=[]){
 return Object.keys(scores).map(k=>({k,t:CULTURE_NODES.find(n=>n.spec===k).tree,v:scores[k]})).filter(r=>r.v>-1&&(tree?r.t===tree:!skip.includes(r.t))).sort((a,b)=>b.v-a.v||(a.k<b.k?-1:1))[0]||null;
}
/* Sıradaki düğüm: önce ilk yolun zorunlu zinciri (BB'de portal işe yarıyorsa zirvesi), sonra ikinci yol, en son isteğe bağlılar.
   Sırası gelmiş düğüm için puan biriktirilir; beklemek zorunda olan düğümün bedeli ayrılır, yalnız artan puan sonraki yola gider. */
function aiCulturePick(e){
 const st=cultureView(e);if(st.k<40||st.jobs.length>1)return null;
 const {trees,specs}=culturePaths(e),paid=new Set(culturePaid(st).map(x=>x.id));let scores=null,best=null,hold=0;
 const rate=()=>scores||(scores=aiCultureScores(e)),busy=t=>st.jobs.some(j=>CULTURE_BY_ID.get(j.id).tree===t);
 const left=(t,kinds)=>CULTURE_NODES.filter(n=>n.tree===t&&!paid.has(n.id)&&kinds.includes(n.kind)&&cultureAvailable(n.id)&&(!n.spec||n.spec===specs[t]));
 /* undefined = bu düğüm bekliyor, sıradakine bak; null = bu düğüm için biriktir */
 const take=n=>{if(busy(n.tree)||n.req.some(r=>!st.done.includes(r))){hold+=n.k;return undefined;}return st.k-hold>=n.k?n.id:null;};
 const chain=t=>{
  let n=left(t,['giris','ortak','uzmanlik','zorunlu'])[0];
  if(!n&&!specs[t]||n&&n.kind==='zorunlu'&&!specs[t]){best=aiCultureBest(e,rate(),t);n=best&&CULTURE_NODES.find(x=>x.spec===best.k&&x.kind==='uzmanlik');if(!n||!cultureAvailable(n.id))return undefined;}
  if(n)return take(n);
  n=left(t,['nihai'])[0];if(!n)return undefined;
  if(busy(t)||n.req.some(r=>!st.done.includes(r)))return undefined;
  if((G.memAge+e.id)%3)return null;   /* portal hesabı pahalı: üç ayda bir */
  return aiCulturePortalWorth(e)?take(n):undefined;
 };
 for(const t of trees){const id=chain(t);if(id!==undefined)return id;}
 if(trees.length<2){
  best=aiCultureBest(e,rate(),null,trees);
  if(best){const n=CULTURE_NODES.find(x=>x.tree===best.t&&x.kind==='giris');return take(n)||null;}
 }
 for(const t of trees){const n=left(t,['istege'])[0];if(n){const id=take(n);if(id!==undefined)return id;}}
 return null;
}
function aiCulturePortalWorth(e){ const p=G.sys[e.home]?.owner===e.id&&!aiEconomyPlan(e).critical?aiPortalPlan(e,e.home,AI_PORTAL.gain):null;return !!p&&p.net>=AI_PORTAL.net; }

/* ---- eldeki yetenekler: yalnız kendi kaynağıyla, rezervi koruyarak, ayda en çok iki komut ---- */
function aiCultureCount(e,key){ let n=aiPendingSystems(e,key).size;for(const s of G.sys)if(s.built?.[key]===e.id)n++;return n; }
/* İnşaat aramasının istediği kültür yapıları. Kapalı dünyada boş; arama penceresinde bir kez hesaplanır. */
function aiCultureWants(e,plan){
 if(!cultureOn()||!cultureView(e).done.length)return CULTURE_NONE;
 const w=aiC6Window(e);if(w?.cult)return w.cult;
 const out=[],one=(node,key,ok,max=1)=>{if(cultureHas(e,node)&&ok()&&aiCultureCount(e,key)<max)out.push(key);},goals=k=>cultureOps(e,'hedef').some(h=>h.k===k);
 one('IM2','kolek',()=>goals('kolek'),4);one('IM1','hadde',()=>goals('hadde'));one('IM3','havuz',()=>goals('havuz'));
 one('BB0','nav_merkez',()=>culturePaid(cultureView(e)).some(x=>x.id==='BB4'));
 one('EF2','modul_dokum',()=>true,e.colonies.length>7?2:1);
 one('BS0','montaj_tes',()=>(e.inc.ene||0)>25&&aiCultureAssembly(e).length>0);
 one('A1','ikmal_depo',()=>Object.keys(e.war).some(k=>e.war[k]&&!G.emps[k]?.dead&&!G.emps[k]?.wild));
 if(w)w.cult=out;return out;
}
/* Barışta, belirgin düşman yokken ve asgari donanma ayaktayken sıradaki kültür tesisinin alaşımı gemi ve öteki uzay inşaatından ayrılır;
   yoksa stok her ay başka işe gider ve tesis hiç kurulmaz. Tesis kurulunca ayrım kendiliğinden kalkar. */
function aiCultureAlloy(e,plan,inv){
 if(!cultureOn()||plan.critical||plan.rows.ene.net<0||inv.combatUsage<e.cap*AI_CULTURE.navy)return 0;
 const k=aiCultureWants(e,plan)[0],h=k?null:aiCultureHabitatPlace(e);
 if(!k&&!h||!G.fleets.some(f=>f.e===e.id&&fleetHasRole(f,'insaat'))||G.emps.some(o=>o!==e&&!o.dead&&!o.wild&&e.contact[o.id]&&(e.war[o.id]||!e.ally[o.id]&&(e.rel[o.id]||0)<-40)))return 0;
 if(h){const c=cultureHabitatCost(e,h.s);return e.res.min>=c.min?c.ala+AI_CULTURE.keep.ala+10:0;}
 const c=structCost(e,k);return e.res.min+(e.inc.min||0)*6>=c.min*1.25?c.ala*1.25:0;   /* madeni yetişmeyecek tesis için alaşım bekletilmez */
}
function aiCultureAssembly(e){ return e.colonies.map(c=>[c,G.sys[c.s].planets[c.p]]).filter(([,p])=>p.col&&p.owner===e.id&&p.col.pop+3<=p.col.cap).map(([c])=>c.s); }
function aiCultureSiteFor(e,sys,key){ return sys.owner===e.id&&(key==='montaj_tes'?aiCultureAssembly(e).includes(sys.id):CULTURE_CHAIN[key]||key==='nav_merkez'&&sys.id===e.home||key!=='nav_merkez'&&sys.planets.some(p=>p.col&&p.owner===e.id)); }
function aiCultureCommand(e,op,args){
 const q=cultureOpQuote(e,op,args),keep=AI_CULTURE.keep,plan=q.ok&&aiEconomyPlan(e);
 if(!q.ok||q.cost.etk&&aiCouncilSaving(e)||Object.entries(q.cost).some(([r,n])=>(e.res[r]||0)-n-(plan.committed?.[r]||0)<(keep[r]||0)))return false;
 if(!cultureCommand(e,op,args).ok)return false;
 aiPlanEvent(e,'culture-'+op);return true;
}
const AI_CULTURE_ACTS=[
 /* her satır: düğüm, uygun argümanları sırayla veren işlev (boş = bu ay iş yok) */
 ['EF1','vardiya',e=>e.crisis==='enerji'?CULTURE_OPS.vardiya.opts(e).map(o=>o[1]):[]],
 ['EF2','parti',e=>{const r=aiEconomyPlan(e).rows,k=(r.tuk?.urgency||0)>(r.ala?.urgency||0)?'tuk':'ala';return cultureSites(e,'modul_dokum').map(s=>[s.id,k]);}],
 ['IM0','zincir',aiCultureChain],
 ['IM1','parca',e=>(e.inc.ala||0)<25?cultureSites(e,'hadde').map(s=>[s.id,'govde']):[]],
 ['IM3','havuz_al',e=>CULTURE_OPS.havuz_al.opts(e).map(o=>o[1])],
 ['BS0','montaj',e=>aiEconomyPlan(e).critical?[]:cultureAssemblyOpts(e).map(o=>o[1])],
 ['A1','kargo',e=>cultureSites(e,'ikmal_depo').flatMap(s=>CULTURE_OPS.kargo.opts(e,[s.id]).map(o=>[s.id,o[1][0]])).filter(a=>G.fleets.some(f=>f.e===e.id&&f.sys===a[1]&&isArmed(f)&&fleetSupply(e,f)<.85))],
 ['SM1','aksat',e=>CULTURE_OPS.aksat.opts(e).map(o=>o[1]).filter(([s])=>e.war[G.sys[s].owner]&&opRiskOf(e,G.emps[G.sys[s].owner],OPS.sabotaj)<.5)],
 ['SM0','ag_plan',e=>CULTURE_OPS.ag_plan.opts(e).map(o=>o[1]).filter(([o])=>e.war[o])],
 ['SM3','sorus',e=>e.hitLog?.some(h=>!h.known)?[[]]:[]],
 ['D1','gundem',aiCultureAgenda,360],
 ['DA0','masa',e=>cultureKnownWars(e).filter(w=>(e.rel[w.a]||0)>=0&&(e.rel[w.b]||0)>=0&&G.emps[w.a].ai&&G.emps[w.b].ai).map(w=>[w.a,w.b,'baris']),180],
 ['BB0','tek_warp',e=>culturePaid(cultureView(e)).some(x=>x.id==='BB4')&&(e.inc.ara||0)>=30?cultureSites(e,'nav_merkez').map(s=>[s.id]):[]]
];
/* İki hedef birlikte doğrulanır: önce eksik tekil tesisler, sonra ek kolektör. Eski hedef kurulmadan yenisi istenmez. */
function aiCultureChain(e){
 if(cultureOps(e,'hedef').length||aiEconomyPlan(e).critical)return [];
 const want={kolek:cultureHas(e,'IM2')?4:0,hadde:cultureHas(e,'IM1')?1:0,havuz:cultureHas(e,'IM3')?1:0},pick=[];
 for(const k in want)want[k]-=want[k]?aiCultureCount(e,k):0;
 if(!Object.values(want).some(n=>n>0))return [];
 const own=CULTURE_OPS.zincir.opts(e).map(o=>o[1]).filter(([k,s])=>G.sys[s].owner===e.id&&want[k]>0);
 for(const k of ['kolek','hadde','havuz','kolek']){const t=own.find(o=>o[0]===k&&!pick.includes(o));if(t&&pick.length<2)pick.push(t);}
 return pick.length===2?[pick.flat()]:[];
}
/* Ortak Gündem: ilişkisi en iyi iki AI komşu; insan oyuncuya öneri sonraki faza bırakıldı */
function aiCultureAgenda(e){
 const l=cultureContacts(e).filter(o=>o.ai&&!e.war[o.id]&&(e.rel[o.id]||0)>=10).sort((a,b)=>(e.rel[b.id]||0)-(e.rel[a.id]||0)||a.id-b.id).slice(0,4),out=[];
 for(let i=0;i<l.length;i++)for(let j=i+1;j<l.length;j++)for(const k of ['pact','nap'])out.push([k,l[i].id,l[j].id]);
 return out;
}
function aiCultureResearch(e,id){
 const seen=new Set(),first=t=>{if(seen.has(t)||e.techs[t]||!researchAccess(e,t).ok)return null;seen.add(t);if(researchReady(e,t))return t;for(const r of TECHS[t].r||[]){const x=first(r);if(x)return x;}return null;},t=first(id);
 if(t)setResearchCurrent(e,TECHS[t].b,t);
}
function aiCultureTurn(e){
 if(!cultureActor(e)||!e.ai)return;
 const id=aiCulturePick(e);
 if(id&&cultureAdopt(e,id,cultureView(e).rev).ok)aiPlanEvent(e,'culture-adopt',{node:id});
 const st=cultureView(e);if(!st.done.length)return;
 /* kültürün istediği olağan araştırma, hazırsa (ya da hazır olan ilk ön koşulu) dalında öne alınır; süren araştırmanın emeği bankada kalır */
 for(const [node,tech] of [['BB1','f_sensor'],['IY0','t_habitat']])if(st.done.includes(node)&&!e.techs[tech])aiCultureResearch(e,tech);
 let left=AI_CULTURE.acts;
 for(const [node,op,list,wait] of AI_CULTURE_ACTS){
  if(!left)return;if(!st.done.includes(node)||wait&&e.aiTalk?.['kultur:'+op]?.until>G.day)continue;
  if(list(e).slice(0,8).some(a=>aiCultureCommand(e,op,a))){left--;if(wait)(e.aiTalk||(e.aiTalk={}))['kultur:'+op]={until:G.day+wait};}
 }
}
/* Habitat: boş İnşaat Gemisi kendi sistemindeki en iyi yere gider, etüt eder, habitatı kurar. Etütten önce habitat bedeli de ayrılabilir olmalı. */
function aiCultureHabitatPlace(e){
 if(!cultureHas(e,'IY1')||!e.techs.t_habitat||cultureView(e).work.length||aiEconomyPlan(e).critical||(e.inc.ene||0)<20)return null;
 const own=G.sys.filter(s=>s.owner===e.id&&s.surv.includes(e.id)&&!s.cr&&s.planets.some(p=>p.col&&p.owner===e.id)&&aiObservedThreat(e,s.id,false)<=0),n=own.reduce((n,s)=>n+s.planets.filter(p=>p.hab&&p.owner===e.id).length,0);
 if(n>=1+Math.floor(e.colonies.length/4))return null;
 const list=own.flatMap(s=>s.planets.filter(p=>habitatSiteOk(e,s,p)).map(p=>({s,p,v:cultureSurveyed(e,s,p)?2:s.id===e.home?1:0}))).sort((a,b)=>b.v-a.v||a.s.id-b.s.id||a.p.i-b.p.i);
 return list[0]||null;
}
function aiCultureHabitatSite(e){
 const x=aiCultureHabitatPlace(e);return x&&Object.entries(cultureHabitatCost(e,x.s)).every(([r,v])=>(e.res[r]||0)-v>=(AI_CULTURE.keep[r]||0))?x:null;
}
function aiCultureBuilder(e,f,job){   /* true: gemi kültür işinde, olağan inşaat görevi verilmez */
 if(cultureWorkAt(e,f.sys))return true;
 if(!job.done){job.done=true;job.at=aiCultureHabitatSite(e);}
 const x=job.at;if(!x)return false;
 if(f.sys!==x.s.id){if(!aiMove(e,f,x.s.id))return false;job.at=null;return true;}
 job.at=null;const r=cultureSurveyed(e,x.s,x.p)?cultureHabitat(e,x.s,x.p):cultureSurvey(e,x.s,x.p);
 if(r.ok)aiPlanEvent(e,'culture-habitat');return r.ok;
}
/* END KÜLTÜR-V3-KALİTE.1B */

function aiWarBudget(e,o){
 return aiWithPreservedPowerCache(()=>{
  const plan=aiEconomyPlan(e),known=aiView(e),hops=new Map(),queue=[];
  for(const s of G.sys)if(s.owner===e.id){hops.set(s.id,0);queue.push(s.id);}
  for(let i=0;i<queue.length&&i<512;i++){const id=queue[i],depth=hops.get(id);if(depth>=6)continue;for(const n of G.sys[id].lanes)if(known.ctx.known.has(n)&&!hops.has(n)){hops.set(n,depth+1);queue.push(n);}}
  const targets=Object.entries(known.systems).filter(([,s])=>s.owner===o.id).map(([id])=>+id);
  const distance=Math.min(8,...targets.map(id=>hops.get(id)??8));
  const supply=clamp(1-Math.max(0,distance-SUPPLY_FREE)*SUPPLY_STEP,SUPPLY_FLOOR,1),up=Math.max(.1,1+(e.mods.upMul||0));
  const peaceful=!Object.values(e.war||{}).some(Boolean),mobilize=hasCivic(e,'mobilize')&&peaceful?2:1;
  let extraEnergy=0,extraAlloy=0;
  for(const f of G.fleets){if(f.e!==e.id||!isArmed(f)||f.federal||jointReserved(f)||f.guardLocked||guardLocked({...f})||hasShipment(f))continue;
   const current=fleetSupply(e,f),base=f.ships.reduce((n,s)=>n+(SHIPS[s.c]?.up||0),0)*up,alloy=f.ships.reduce((n,s)=>n+(SHIPS[s.c]?.upA||0),0)*up;
   extraEnergy+=Math.max(0,base*(1+(1-supply)*2.2)-base*(fleetInHome(e,f)?.5:1)*mobilize*(1+(1-current)*2.2));
   extraAlloy+=Math.max(0,alloy*(1+(1-supply)*1.4)-alloy*(1+(1-current)*1.4));
  }
  const partner=new Set(targets),links=(e.trade?.links||[]).filter(l=>!l.bl),lost=links.filter(l=>partner.has(l.a)||partner.has(l.b)).length;
  const network=(e._incomeDetail?.rows||[]).filter(r=>r.r==='ene'&&r.name==='Ticaret ağı üretim katkısı').reduce((n,r)=>n+r.n,0)*lost/Math.max(1,links.length);
  const released={};for(const c of G.commerce?.contracts||[])if(!c.once&&!Commerce.closed(c)&&[c.a,c.b].includes(e.id)&&[c.a,c.b].includes(o.id))for(const l of c.legs)if(l.e===e.id)released[l.r]=(released[l.r]||0)+l.v*30/l.every;
  const energyNet=plan.rows.ene.net+(released.ene||0)-extraEnergy-network,alloyNet=plan.rows.ala.net+(released.ala||0)-extraAlloy;
  const energyMonths=energyNet<0?plan.rows.ene.stock/-energyNet:null,alloyMonths=alloyNet<0?plan.rows.ala.stock/-alloyNet:null;
  const reason=energyMonths!==null&&energyMonths<1?'expedition-energy':alloyMonths!==null&&alloyMonths<1?'expedition-alloy':'sustainable';
  return {ok:reason==='sustainable',reason,energyNet,alloyNet,energyMonths,alloyMonths,extraEnergy,extraAlloy,lostNetworkEstimate:network,supplyEstimate:supply};
 });
}
function aiWarAccess(e,o){
  const forces=G.fleets.filter(f=>f.e===e.id&&isArmed(f)&&!f.retreating&&!f.combat&&fleetSupply(e,f)>.55);
  const targets=aiKnownSystems(e,o.id).sort((a,b)=>a.id-b.id).slice(0,6);
  const shown=shownPower(e,o),need=Math.max(80,shown.v*(1+shown.band)*1.15);
  for(const target of targets){
    let power=0;
    for(const f of forces){const route=aiKnownRoute(e,f,f.mv?f.mv.to:f.sys,target.id,e,o.id);
      if(route&&route.eta<=180)power+=fleetPower(f);}
    if(power>=need)return {ok:true,target:target.id,power,need};
  }
  return {ok:false,why:targets.length?'Ulaşabilir kuvvet ve bilgi yetersiz':'Bilinen askerî hedef yok',need};
}
function aiMove(e,f,to){
  const route=aiKnownRoute(e,f,f.mv?f.mv.to:f.sys,to);
  // An already valid armed-fleet order is not another action. Preserve its
  // active leg and avoid flooding the bounded history with no-op orders.
  if(route&&isArmed(f)&&!hasShipment(f)){
   const desired=(f.mv?[f.mv.to]:[]).concat(route.path);
   if(f.path.length===desired.length&&f.path.every((id,i)=>id===desired[i]))return true;
  }
  const accepted=!!(route&&orderMove(f,to,false,true,route.path));
  if(accepted&&route.path.length)aiPlanEvent(e,'fleet-order',{fleet:f.id,to});return accepted;
}
function aiProtection(e,lord){
  if(!e||!lord||e.dead||lord.dead||isVassal(e)||(e.freeUntil||0)>(G.memAge||0)||vassalsOf(e).length||e===lord||!e.contact[lord.id]||e.war[lord.id]||isVassal(lord)||isPurifier(lord)||isPurifier(e))return {ok:false,why:'Siyasi koşullar uygun değil'};
  if((e.rel[lord.id]||0)<-10)return {ok:false,why:'Koruma için güven yetersiz'};
  const to=G.sys[e.home];if(!to)return {ok:false,why:'Korunacak merkez yok'};
  let best=null;
  const probe={e:lord.id,ships:[{c:'kor',h:1}],retreating:false};
  for(const s of aiKnownSystems(e,lord.id)){
    const route=aiKnownRoute(lord,probe,s.id,to.id,e);
    if(route&&(!best||route.eta<best.eta))best=route;
  }
  if(!best)return {ok:false,why:'Bilinen açık askerî yardım rotası yok'};
  if(best.eta>180)return {ok:false,why:'Askerî yardım çok geç ulaşır',eta:best.eta};
  const ratio=aiKnownPower(e,lord)/Math.max(1,totalPower(e));
  return ratio>=1.3?{ok:true,eta:best.eta,ratio,why:'Açık yardım rotası ve yeterli tahmini güç'}:{ok:false,eta:best.eta,why:'Tahmini koruma gücü yetersiz'};
}
/* 96C: six-month planning uses actual stocks/rates and already paid queues.
   Pending gains are estimates, never written to inc/res or promised as delivery. */
function aiConstructionCommitment(e){
 const out={};if(typeof RemoteConstruction==='undefined'||!G.construction)return out;
 for(const tasks of Object.values(G.construction.queues))for(const t of tasks)
  if(t.empire===e.id&&t.state!=='building')for(const [r,v]of Object.entries(RemoteConstruction.cost(e,t.key,t.firm)))out[r]=(out[r]||0)+v;
 return out;
}
/* PERF.2 A: okuma-yalnız AI değerlendirme penceresi. Aşağıdaki işlevlerin en dış çağrısı süresince
   dünya değişmez (yalnız eşzamanlı geri yüklenen gölge koloniler). Bu sürede devletin değişmemiş
   gölge geliri ve liman sayısı değişmeyen gölgenin taze ticaret sonucu devlet başına bir kez
   hesaplanır. Pencere bitince atılır; Save8'e girmez, RNG kullanmaz, pencere dışında davranış aynen. */
const AI_INCOME_WINDOW={depth:0,old:new Map(),trade:new Map()};
function aiIncomeWindow(fn){
 const W=AI_INCOME_WINDOW;
 return function(){if(W.depth++===0){W.old.clear();W.trade.clear();}try{return fn.apply(this,arguments);}finally{if(--W.depth===0){W.old.clear();W.trade.clear();}}};
}
function aiShadowIncome(e){
 const W=AI_INCOME_WINDOW;if(!W.depth)return empireIncome({...e},false);
 let v=W.old.get(e);if(!v){v=empireIncome({...e},false);W.old.set(e,v);}return {...v};
}
/* END PERF.2 A WINDOW */
function aiBuildingDelta(e,sys,pl,key,queued=false,direction=1){
 const b={...pl.col.b};if(queued)for(const q of pl.col.q||[])if(BUILDINGS[q.key])b[q.key]=Math.max(0,(b[q.key]||0)+(q.dem?-1:1));
 if(key)b[key]=Math.max(0,(b[key]||0)+direction);
 // Ports change the whole trade multiplier; federation laws can depend on
 // the sign of total income. Use the real calculator for these nonlinear
 // cases, on a shadow empire and a synchronously restored colony only.
 if((b.liman||0)!==(pl.col.b.liman||0)||findFed(e)){
  const original=pl.col,old=aiShadowIncome(e);let next;
  const W=AI_INCOME_WINDOW,same=W.depth>0&&(b.liman||0)===(pl.col.b.liman||0),tr=same?W.trade.get(e):null;
  try{pl.col={...original,b};const sh=tr?{...e,_trAt:tr.at,_trCache:tr.cache,_trSig:tr.sig}:{...e,_trAt:-1,_trCache:null};next=empireIncome(sh,false);if(same&&!tr)W.trade.set(e,{at:sh._trAt,cache:sh._trCache,sig:sh._trSig});}
  finally{pl.col=original;}
  return Object.fromEntries(Object.keys(old).map(r=>[r,next[r]-old[r]]));
 }
 const old=colonyOutput(e,sys,pl),next=colonyOutput(e,sys,{...pl,col:{...pl.col,b}}),delta={};
 const oldUp=Object.entries(pl.col.b).reduce((n,[k,v])=>n+(BUILDINGS[k]?.up||0)*v,0),newUp=Object.entries(b).reduce((n,[k,v])=>n+(BUILDINGS[k]?.up||0)*v,0);
 const radical=(typeof throneMul==='function'?throneMul(e,sys.id):1)*(typeof hungerMul==='function'?hungerMul(e):1);
 for(const r of ['ene','min','yiy','ala','tuk','ara','etk']){
  const mod=r==='etk'?0:r==='tuk'?(e.mods.minMul||0)*.5:e.mods[r+'Mul']||0;
  delta[r]=(((next.o[r]||0)-(old.o[r]||0))*radical-(next.use[r]||0)+(old.use[r]||0))*(1+mod);
 }
 if(!identityEatsFood(e))delta.yiy=0;
 delta.ene=delta.ene*(1+(e.trade?.mul||0)+(e.mods.tradeMul||0))-(newUp-oldUp)*1.6;
 return delta;
}
/* 96G-D1: these payments are outside empireIncome, but remain real monthly
   liabilities. Derive them once in the budget; never spend or waive them. */
function aiFedBudget(e,income,f=findFed(e)){
 const net={...income},dues={ene:0,ala:0};
 if(f){
  const rate=f.laws?.ortakDon?.09:f.laws?.sivilFon?.03:fedType(f).tithe;
  for(const r of ['ene','ala']){dues[r]=Math.max(0,net[r]||0)*rate;net[r]=(net[r]||0)-dues[r];}
  if(f.laws?.filo){dues.ala+=4;net.ala=(net.ala||0)-4;}
 }
 return {net,dues};
}
/* 96H.3 A1: recurring vassal liabilities use the same positive production
   basis as vassalTick / edictTick. Current cash already includes past payments;
   never subtract dues from stock, and never pre-credit uncertain lord receipts. */
function aiVassalBudget(e,income){
 const dues={ene:0,min:0,ala:0,yiy:0,tuk:0,ara:0};
 const c=vassalContractOf(e);
 if(!c||e.dead||e.wild||c.expires!==null&&G.day>=c.expires)return dues;
 for(const r of VASSAL_RESOURCES){
  const rate=c.terms.tax[r]*(e.edicts?.ekVergi?1.5:1);
  dues[r]=Math.max(0,income[r]||0)*rate;
 }
 dues.ara=Math.max(0,income.ara||0)*c.terms.science;
 if(!e.crisisSide&&e.edicts?.bilimPayi)dues.ara+=Math.max(0,income.ara||0)*.18;
 return dues;
}
function aiEconomyPlan(e){
 // A vote resolves after this month's production. Recompute a pure forecast
 // until the next production month, without crediting income. This also
 // keeps a mid-month Save8 reload from changing the budget's income basis.
 const income=Math.floor(e.aiFedReview?.day/30)===Math.floor(G.day/30)?aiShadowIncome(e):e.inc;
 const projected={...income},committed=aiConstructionCommitment(e),queued={};
 for(const c of e.colonies){const sys=G.sys[c.s],pl=sys?.planets[c.p];if(!pl?.col||pl.owner!==e.id||!pl.col.q?.length)continue;
  const d=aiBuildingDelta(e,sys,pl,null,true);for(const r in d)projected[r]=(projected[r]||0)+d[r];
 }
 const upkeep=Math.max(.1,1+(e.mods.upMul||0)),peace=!Object.values(e.war||{}).some(Boolean);
 for(const sys of G.sys)for(const q of sys.queue||[])if(q.e===e.id&&SHIPS[q.cls]){
  projected.ene=(projected.ene||0)-SHIPS[q.cls].up*upkeep*(hasCivic(e,'mobilize')&&peace?2:1);
  projected.ala=(projected.ala||0)-(SHIPS[q.cls].upA||0)*upkeep;queued[q.cls]=(queued[q.cls]||0)+1;
 }
 // Tithe applies to production before freight outflows; paid queues above
 // change future production/upkeep, and each liability is counted once.
 const budget=aiFedBudget(e,projected),vassal=aiVassalBudget(e,income);Object.assign(projected,budget.net);
 for(const r in vassal)projected[r]=(projected[r]||0)-vassal[r];
 if(typeof Commerce!=='undefined'&&G.commerce)for(const c of G.commerce.contracts)if(!c.once&&!Commerce.closed(c))for(const l of c.legs)if(l.e===e.id)projected[l.r]=(projected[l.r]||0)-l.v*30/l.every;
 const eatsFood=identityEatsFood(e);
 const target={ene:12,min:16,yiy:eatsFood?4:0,ala:8,tuk:4,ara:0,etk:0},floor={ene:120,min:120,yiy:eatsFood?60:0,ala:100,tuk:60,ara:0,etk:0},rows={};
 for(const r of Object.keys(target)){
  const stock=Math.max(0,(e.res[r]||0)-(committed[r]||0)),net=Number.isFinite(projected[r])?projected[r]:0,months=net<0?stock/-net:null;
  const urgency=(net<0?30+Math.min(30,-net*6/Math.max(30,stock)*20):target[r]>0?Math.max(0,1-net/target[r])*12:0)+(stock<floor[r]?8*(1-stock/Math.max(1,floor[r])):0);
  rows[r]={stock,net,months,urgency,reserve:floor[r]+Math.max(0,-net)*6};
 }
 const atWar=Object.keys(e.war||{}).some(id=>e.war[id]&&G.emps[id]&&!G.emps[id].dead&&!G.emps[id].wild);
 const critical=['ene','min','yiy','tuk','ala'].some(r=>rows[r].net<0&&rows[r].months<6);
 return {horizon:6,rows,committed,queued,federation:budget.dues,vassal,policy:critical?'recover':atWar?'war':e.aiCampaign?.phase==='build'?'rebuild':'growth',critical};
}
/* A stock-zero input deficit cannot fund even the cheapest producer. Recover
   through the player's existing paid demolition/refund path, never a grant. */
function aiRecoverEconomy(e){
 if(!e.ai||e.id===0||e.dead||e.aiTalk?.['economy-recovery']?.until>G.day)return false;
 const recoveryCooldown=120;
 const min=e.res.min||0,stuck=min<BUILDINGS.maden.c.min&&((e.inc.min||0)<0||e.crisis==='enerji'&&(e.res.ene||0)<=0);
 if(!stuck)return false;
 const candidates=[];
 for(const c of e.colonies){const sys=G.sys[c.s],pl=sys?.planets[c.p];if(!pl?.col||pl.owner!==e.id||colonyJobs(pl.col)>0)continue;
  for(const [key,n]of Object.entries(pl.col.b)){
   if(!n||['santral','maden','ciftlik','liman','tersane'].includes(key))continue;
   const d=aiBuildingDelta(e,sys,pl,key,false,-1);
   // Budget two years of upkeep plus the delay before another recovery order.
   const alloyAfter=(e.inc.ala||0)+d.ala;
   if(d.ala<0&&alloyAfter<0&&(e.res.ala||0)<-alloyAfter*(24+recoveryCooldown/30))continue;
   const benefit=((e.inc.min||0)<0?Math.max(0,d.min)*3:0)+(e.crisis==='enerji'?Math.max(0,d.ene)*3:0);
   if(benefit<=0||d.yiy<0&&(e.inc.yiy||0)<0||d.tuk<0&&(e.inc.tuk||0)<0)continue;
   candidates.push({sys,pl,key,score:benefit-Math.max(0,-d.ala)*.4-Math.max(0,-d.ara)*.15});
  }
 }
 candidates.sort((a,b)=>b.score-a.score||a.sys.id-b.sys.id||a.key.localeCompare(b.key));
 const pick=candidates[0];if(!pick||pick.score<=0||!queueDemolish(e,pick.sys,pick.pl,pick.key))return false;
 (e.aiTalk||(e.aiTalk={}))['economy-recovery']={until:G.day+recoveryCooldown,reason:'Paid demolition: '+pick.key};
 AIDiagnostics.note('recovery:demolish',e,null,pick.key+'; inputs/upkeep stop only on completion; actual refund only');return true;
}
function aiBuildingSustainable(e,sys,pl,key,plan=aiEconomyPlan(e)){
 const B=BUILDINGS[key];if(!B)return false;
 const cost=buildingCost(e,key);
 const delta=aiBuildingDelta(e,sys,pl,key);
 for(const r of ['ene','min','yiy','tuk','ala']){
  // Price can destroy a deficit's runway even when this building has no
  // recurring input in that currency. Producers improving that deficit keep
  // the existing recovery exception; a grant is never used to bridge it.
  if(delta[r]>0||delta[r]===0&&!(cost[r]||0))continue;
  const row=plan.rows[r],net=row.net+delta[r],cash=row.stock-(cost[r]||0);
  if(net<0&&cash<-net*6)return false;
 }
 return Object.entries(cost).every(([r,v])=>(e.res[r]||0)-(plan.committed[r]||0)>=v);
}
/* 96F.3: affordability is not solvency after payment. This derived gate
   includes paid queues and reserved recovery/building funds; it never spends.
   Immediate observed defence may use three months, ordinary orders six.
   Resource producers retain their existing improvement exception above. */
function aiShipPurchaseSustainable(e,cls,plan=aiEconomyPlan(e),reserved={},defense=false){
 const cost=shipCost(e,cls),d=SHIPS[cls];if(!d)return false;
 const up=Math.max(.1,1+(e.mods.upMul||0)),energyUp=up*(hasCivic(e,'mobilize')&&!Object.values(e.war||{}).some(Boolean)?2:1);
 const horizon=defense&&d.rol==='sav'?3:6;
 for(const r of ['ene','min','yiy','ala','tuk']){
  const row=plan.rows[r],baseline=Math.min(e.inc[r]||0,row.net);
  const maintenance=r==='ene'?d.up*energyUp:r==='ala'?(d.upA||0)*up:0,net=baseline-maintenance;
  const price=cost[r]||0,cash=row.stock-price-(reserved[r]||0);
  if(net<0&&(price>0||maintenance>0)&&cash<-net*horizon){AIDiagnostics.note('navy:post-purchase-'+r,e,null,horizon+' month runway after actual price');return false;}
 }
 return true;
}
/* 96H.8: an attack order changes real upkeep before any battle. fleetUpkeep
   halves energy upkeep only in own/claimed space and both upkeeps grow with
   the supply gap. A deficit-funded deployment must outlast the 180-day
   campaign hold without entering aiDisbandTick's six-month wartime crisis
   band, i.e. 6+6 months of the projected deficit. Read-only; no RNG. */
function aiDeploymentUpkeep(e,fleets,target){
 const up=1+(e.mods.upMul||0),mob=hasCivic(e,'mobilize')&&!Object.keys(e.war||{}).some(k=>e.war[k])?2:1,at={sys:target.id,mv:null};
 let ene=0,ala=0;
 for(const f of fleets){
  const now=fleetSupply(e,f),then=fleetSupply(e,{sys:target.id,mv:null,ships:f.ships,e:e.id}),home=fleetInHome(e,f)?.5:1,away=fleetInHome(e,at)?.5:1;
  for(const sh of f.ships){ene+=SHIPS[sh.c].up*mob*(away*(1+(1-then)*2.2)-home*(1+(1-now)*2.2));ala+=(SHIPS[sh.c].upA||0)*(now-then)*1.4;}
 }
 return {ene:ene*up,ala:ala*up};
}
function aiDeploymentSustainable(e,fleets,target,plan){
 const d=aiDeploymentUpkeep(e,fleets,target);
 for(const r of ['ene','ala']){const row=plan.rows[r],net=Math.min(e.inc[r]||0,row.net)-d[r];if(net<0&&row.stock<-net*12)return false;}
 return true;
}
/* aiTurn merges idle co-located warships before the campaign decides, so the
   rally stack is indivisible. When it cannot be funded, detach the ships with
   the lowest upkeep per combat power that still meet the need, using the same
   hull-preserving split as the player's fleet split. The leader stays with the
   parent, so detached power is counted without it; the detachment's own size is
   its template cap, so aiFleetTemplate never grows it toward the full-fleet cap. */
function aiCampaignDetachment(e,ready,target,need,plan){
 const rows=[];
 for(const f of ready)f.ships.forEach((sh,i)=>{const p=fleetPower({e:f.e,ships:[sh]});rows.push({f,sh,i,p,cost:(SHIPS[sh.c].up+(SHIPS[sh.c].upA||0))/Math.max(1,p)});});
 rows.sort((a,b)=>a.cost-b.cost||b.p-a.p||a.f.id-b.f.id||a.i-b.i);
 const groups=new Map();let power=0;
 for(const r of rows){if(power>=need)break;if(!groups.has(r.f))groups.set(r.f,[]);groups.get(r.f).push(r.sh);power+=r.p;}
 if(power<need)return null;
 const probes=[...groups].map(([f,ships])=>({e:f.e,sys:f.sys,mv:f.mv,ships}));
 if(!aiDeploymentSustainable(e,probes,target,plan))return null;
 return [...groups].map(([f,ships])=>{
  if(ships.length===f.ships.length)return f;
  f.ships=f.ships.filter(sh=>!ships.includes(sh));
  const nf=newFleet(e,f.sys,ships);nf.ships=ships;nf.stance=f.stance;nf.capTarget=ships.length;return nf;
 });
}
/* A deployment stays outside the campaign force once its supply drops, so it
   is never recalled and aiDisbandTick later deletes the ships. Recall fleets
   in foreign space while the trip home still ends before that tick's own
   wartime crisis test (stock below six months of the current deficit): six
   months plus the longest known return plus one monthly AI interval. */
function aiRecallUnfundedDeployment(e,free,my){
 const net=(e.inc&&e.inc.ene)||0,stock=e.res.ene||0;if(net>=0)return;
 const nodes=my.filter(s=>isSupplyNode(e,s)&&!aiObservedThreat(e,s.id,false)),away=[];
 for(const f of free){
  if(f.combat||fleetInHome(e,f)||f.retreating)continue;
  const from=f.mv?f.mv.to:f.sys;let best=null;
  for(const s of nodes){const r=aiKnownRoute(e,f,from,s.id);if(r&&(!best||r.eta<best.r.eta||r.eta===best.r.eta&&s.id<best.s.id))best={s,r};}
  if(best)away.push({f,best});
 }
 if(!away.length)return;
 const trip=Math.max(...away.map(x=>Math.ceil(x.best.r.eta/30)));
 if(stock>=-net*(6+trip+1))return;
 for(const {f,best}of away)aiMove(e,f,best.s.id);
 aiPlanEvent(e,'campaign-recalled',{fleets:away.map(x=>x.f.id),months:+(stock/-net).toFixed(1)});
}
/* 96F.4: settlement is a new economy, not just a paid hull. Evaluate the
   actual starter colony and administration/physiology on restored shadow
   state. No future buildings, trade receipts or shock recovery are credited.
   Already assigned settlers are included once; hull prices only at purchase. */
function aiColonyForecast(e,sys,pl,{purchase=false,excludeFleet=null,observer=e,plan=aiEconomyPlan(e)}={}){
 const targets=new Map();
 for(const f of G.fleets)if(f.e===e.id&&f!==excludeFleet&&f.ships.some(sh=>sh.c==='kol')&&f.ord?.t==='kol'){
  const s=G.sys[f.ord.s],p=s?.planets[f.ord.p];
  if(p&&p.owner<0&&s.surv.includes(e.id))targets.set(s.id+':'+p.i,{s,p});
 }
 if(!pl||!sys?.surv.includes(e.id)||pl.owner>=0)return {ok:false,reason:'unknown-or-occupied',rows:{}};
 targets.set(sys.id+':'+pl.i,{s:sys,p:pl});
 const shadow={...e,colonies:e.colonies.slice(),_trCache:null,_trAt:-1},old=aiFedBudget(e,aiShadowIncome(e)).net,restore=[];
 let next;
 try{
  for(const {s,p}of targets.values()){
   restore.push({s,index:p.i,planet:s.planets[p.i]});s.planets[p.i]={...p,col:initialColony(e,p),owner:e.id};shadow.colonies.push({s:s.id,p:p.i});
  }
  recalcMods(shadow);next=aiFedBudget(e,empireIncome(shadow,false)).net;
 }finally{for(const {s,index,planet}of restore)s.planets[index]=planet;}
 const strategic=e.aiStrategy?.plan?.target===sys.id&&aiObservedThreat(observer,sys.id)>0;
 const horizon=strategic?3:6+Math.ceil(buildDays(e,'santral')/30),cost=purchase?shipCost(e,'kol'):{},rows={};let reason=null;
 for(const r of ['ene','min','yiy','tuk','ala']){
  const row=plan.rows[r],delta=next[r]-old[r],net=Math.min(e.inc[r]||0,row.net)+delta;
  // Fund the ordinary six-month runway plus the real power plant build
  // delay. Existing commitments were already removed by aiEconomyPlan.
  const cash=row.stock-(cost[r]||0),reserve=net<0?-net*horizon:0;
  rows[r]={delta,net,cash,reserve};
  if(net<0&&cash<reserve&&!reason)reason=r;
 }
 return {ok:!reason,reason:reason||'sustainable',rows,horizon,strategic,colonies:targets.size};
}
function aiColonyReady(e,sys,pl,options){
 const forecast=aiColonyForecast(e,sys,pl,options);
 if(!forecast.ok)AIDiagnostics.note('colony:wait-'+forecast.reason,e,null,JSON.stringify(forecast.rows[forecast.reason]||{}));
 else if(forecast.strategic)AIDiagnostics.note('colony:strategic-risk',e,null,'Observed strategic target; three-month funded bridge');
 return forecast.ok;
}
/* Preparation is derived again from today's cash and queues. It creates
   only an ordinary paid producer order and expires naturally as net improves. */
function aiColonyPreparation(e,sys,pl,observer=e,plan){
 const target=colonizeTargets(e)[0];if(!target)return null;
 const forecast=aiColonyForecast(e,G.sys[target.s],G.sys[target.s].planets[target.p],{purchase:true,observer,plan});
 if(forecast.ok||forecast.reason!=='ene'||!forecast.rows.ene||forecast.rows.ene.net>=0)return null;
 return ['santral','liman','kuyu'].find(key=>BUILDINGS[key]&&(pl.col.b[key]||0)+colonyQueuedOf(pl.col,key)<BUILDINGS[key].max&&aiBuildingDelta(e,sys,pl,key).ene>0&&aiBuildingSustainable(e,sys,pl,key,plan))||null;
}

/* A critical producer must not be perpetually undercut by cheaper growth
   purchases. This is a derived reservation, not money or a persistent plan.
   Only current positive income may fund a short (at most three month) wait. */
function aiRecoveryInvestment(e,plan){
 const keys={ene:'santral',min:'maden',yiy:'ciftlik',ala:'dokum',tuk:'fabrika'};
 const resource=Object.keys(keys).filter(r=>plan.rows[r].net<0&&plan.rows[r].months<6).sort((a,b)=>plan.rows[b].urgency-plan.rows[a].urgency||a.localeCompare(b))[0];
 if(!resource)return null;const key=keys[resource],B=BUILDINGS[key];let months=0;
 for(const [r,cost]of Object.entries(B.c)){
  const short=cost-plan.rows[r].stock;if(short<=0)continue;
  const rate=Math.min(e.inc[r]||0,plan.rows[r].net);if(rate<=0)return null;
  months=Math.max(months,short/rate);
 }
 if(!(months>0&&months<=3))return null;
 const viable=e.colonies.some(c=>{const sys=G.sys[c.s],pl=sys?.planets[c.p];if(!pl?.col||pl.owner!==e.id||(pl.col.b[key]||0)+colonyQueuedOf(pl.col,key)>=B.max)return false;
  const delta=aiBuildingDelta(e,sys,pl,key);
  return ['ene','min','yiy','tuk','ala'].every(r=>{if(delta[r]>=0)return true;const row=plan.rows[r],net=row.net+delta[r],cash=row.stock+Math.max(0,Math.min(e.inc[r]||0,row.net))*months-(B.c[r]||0);return net>=0||cash>=-net*6;});
 });
 return viable?{key,resource,months,cost:{...B.c}}:null;
}
function aiEconomicOrder(e,sys,pl,legacy,observer=e,plan=aiEconomyPlan(e),firstOnly=false){
 const resourceBuilding={ene:'santral',min:'maden',yiy:'ciftlik',ala:'dokum',tuk:'fabrika'};
 const ranked=Object.keys(resourceBuilding).filter(r=>{const row=plan.rows[r];return row.net<0&&row.months<12||row.stock<Math.max(120,row.reserve)&&row.urgency>12;}).sort((a,b)=>plan.rows[b].urgency-plan.rows[a].urgency||a.localeCompare(b));
 const urgent=ranked.map(r=>resourceBuilding[r]);
 const preparation=!plan.critical&&aiColonyPreparation(e,sys,pl,observer,plan);if(preparation)urgent.push(preparation);
 const saving=aiRecoveryInvestment(e,plan);
 if(saving){
  AIDiagnostics.note('recovery:save-for-producer',e,null,saving.key+'; '+saving.months.toFixed(2)+' months from own income');
  return firstOnly?(buildingOrderCost(e,pl,saving.key)?saving.key:undefined):[saving.key];
 }
 // A first port supplies energy/Etki and enables paid freight without extra upkeep.
 if(!(pl.col.b.liman||0)&&!colonyQueuedOf(pl.col,'liman')&&plan.rows.ene.urgency<30)urgent.splice(Math.min(1,urgent.length),0,'liman');
 const candidates=[...new Set(urgent.concat(legacy))];
 const sustainable=k=>BUILDINGS[k]&&(k!=='ciftlik'||aiBuildingDelta(e,sys,pl,k).yiy>0)&&aiBuildingSustainable(e,sys,pl,k,plan);
 if(firstOnly)return candidates.find(key=>buildingOrderCost(e,pl,key)&&sustainable(key));
 return candidates.filter(sustainable);
}
/* A replacement uses the same marginal income as construction planning.
   Queued losses/gains are included, refunds are not counted before completion.
   Try the next real need if the first has no safe replacement. */
function aiDemolitionChoice(e,sys,pl,needs,plan=aiEconomyPlan(e)){
 const queued=aiBuildingDelta(e,sys,pl,null,true),pending={...pl.col.b};
 for(const q of pl.col.q||[])if(BUILDINGS[q.key])pending[q.key]=Math.max(0,(pending[q.key]||0)+(q.dem?-1:1));
 for(const wanted of [...new Set(needs)]){
  if(!BUILDINGS[wanted]||(pending[wanted]||0)>=BUILDINGS[wanted].max)continue;
  let best=null;
  for(const key of Object.keys(pl.col.b)){
   const removing=(pl.col.q||[]).filter(q=>q.dem&&q.key===key).length,available=pl.col.b[key]-removing;
   if(key===wanted||available<=0||['santral','tersane','liman','kale'].includes(key)&&available<=1)continue;
   const whole=aiBuildingDelta(e,sys,pl,key,true,-1),delta=Object.fromEntries(Object.keys(whole).map(r=>[r,whole[r]-queued[r]]));
   // Keep the legacy protection of a last useful producer/capability. A last
   // ineffective farm may still go: it loses no production and saves upkeep.
   if(available<=1&&Object.values(delta).some(v=>v<-.0000001))continue;
   const safe=['ene','min','yiy','tuk','ala'].every(r=>{
    if(delta[r]>=-.0000001)return true;
    // A cash buffer cannot justify removing a producer while its resource
    // already runs a deficit. Recovery demolition remains a separate path.
    return plan.rows[r].net+delta[r]>=-.0000001;
   });
   if(!safe)continue;
   let score=0;
   for(const r of ['ene','min','yiy','tuk','ala','ara','etk']){
    const weight=r==='ara'?1:r==='etk'?2:2+(plan.rows[r]?.urgency||0)/12;
    score+=delta[r]*weight;
   }
   if(!best||score>best.score||score===best.score&&key<best.key)best={key,wanted,score,delta};
  }
  if(best)return best;
 }
 return null;
}
/* PERF.2 A: pencere işlevleri (en dış çağrı pencereyi açar/kapatır). */
aiEconomyPlan=aiIncomeWindow(aiEconomyPlan);aiEconomicOrder=aiIncomeWindow(aiEconomicOrder);aiDemolitionChoice=aiIncomeWindow(aiDemolitionChoice);
aiStrategicBuildingNeeds=aiIncomeWindow(aiStrategicBuildingNeeds);aiColonyForecast=aiIncomeWindow(aiColonyForecast);aiRecoveryInvestment=aiIncomeWindow(aiRecoveryInvestment);
/* END PERF.2 A WRAP */
/* 96F extends the existing aiStrategy record; goal remains the tactical
   compatibility field. The objective and its preparation never grant resources. */
const AI_OBJECTIVES={regional:'Bölgesel üstünlük',economy:'Ekonomik güç',science:'Teknolojik gelişim',security:'Güvenli sınırlar',federation:'Federasyon güvenliği',trade:'Ticaret ağı',contain:'Rakibi sınırlama',recovery:'Yenilgiden toparlanma',influence:'Diplomatik nüfuz'};
function aiPlanEvent(e,kind,detail={}){
 const s=e?.aiStrategy;if(!e?.ai||!s?.objective)return;
 s.history=Array.isArray(s.history)?s.history:[];
 s.history.push({day:G.day,kind,objective:s.objective.kind,stage:s.plan?.stage||null,...detail});
 if(s.history.length>32)s.history.splice(0,s.history.length-32);
 s.stats=s.stats||{switches:0,completed:0,failed:0,actions:{}};
 s.stats.actions=s.stats.actions||{};s.stats.actions[kind]=Math.min(1000000,(s.stats.actions[kind]||0)+1);
}
function aiStrategicFacts(e){
 const economy=aiEconomyPlan(e),profile=aiProfile(e),view=aiView(e);
 const own=G.sys.filter(s=>s.owner===e.id),forces=G.fleets.filter(f=>f.e===e.id&&isArmed(f)),power=forces.reduce((n,f)=>n+fleetPower(f),0);
 const wars=G.emps.filter(o=>!o.dead&&!o.wild&&!o.crisisSide&&o!==e&&e.war[o.id]);
 const enemies=G.emps.filter(o=>o!==e&&!o.dead&&!o.wild&&!o.crisisSide&&e.contact[o.id]&&!e.ally[o.id]&&!(findFed(e)&&findFed(e)===findFed(o))&&o.overlord!==e.id&&e.overlord!==o.id&&
   !(e.overlord!==null&&e.overlord!==undefined&&e.overlord===o.overlord)&&aiKnownSystems(e,o.id).length&&(e.war[o.id]||(e.rel[o.id]||0)<-15||grudgeOf(e,o.id)>15||profile.war>.7));
 enemies.sort((a,b)=>Number(!!e.war[b.id])-Number(!!e.war[a.id])+((grudgeOf(e,b.id)-grudgeOf(e,a.id))/200)||a.id-b.id);
 let homeThreat=0,nearThreat=0;
 for(const f of G.fleets){const at=f.mv?f.mv.to:f.sys;if(f.e===e.id||!isArmed(f)||!view.ctx.visible.has(at)||!hostile(e.id,f.e))continue;
  if(at===e.home||G.sys[e.home]?.lanes.includes(at))homeThreat+=fleetPower(f);
  if(own.some(s=>s.id===at||s.lanes.includes(at)))nearThreat+=fleetPower(f);
 }
 const buildings={};for(const c of e.colonies){const p=G.sys[c.s]?.planets[c.p];if(p?.col&&p.owner===e.id)for(const [k,n]of Object.entries(p.col.b))buildings[k]=(buildings[k]||0)+n;}
 const fort=own.reduce((n,s)=>n+Number(Object.hasOwn(s.built||{},'platform'))+Number(Object.hasOwn(s.built||{},'kale_u')),0)+(buildings.kale||0);
 const measure={systems:own.length,colonies:e.colonies.length,techs:Object.keys(e.techs||{}).length,power,ports:buildings.liman||0,fort,
  production:['ene','min','ala','ara','tuk'].reduce((n,k)=>n+Math.max(0,e.inc[k]||0),0),deliveries:G.commerce?.stats?.[e.id]?.deliveries||0,
  pacts:Object.keys(e.pact||{}).filter(id=>e.pact?.[id]).length,allies:Object.keys(e.ally||{}).filter(id=>e.ally[id]).length,federated:!!findFed(e)};
 const severe=['ene','min','tuk','ala'].filter(k=>findFed(e)?economy.rows[k].net<0&&economy.rows[k].stock/-economy.rows[k].net<3:(e.inc[k]||0)<0&&(e.res[k]||0)/-(e.inc[k]||0)<3);
 // Only this empire's own recorded war outcome is consulted. A declaration
 // or an unfinished front cannot manufacture a defeat or expose foreign data.
 const lastDefeat=(G.warLedger?.fronts||[]).reduce((latest,front)=>{
  const i=front.sides.indexOf(e.id),m=i>=0&&front.metrics?.[i];
  return Number.isFinite(front.ended)&&m&&m.shipsLost>=3&&m.shipsLost>Math.max(1,m.shipsDestroyed||0)*1.5?Math.max(latest,front.ended):latest;
 },-1);
 return {economy,profile,view,own,forces,wars,enemies,measure,homeThreat,nearThreat,severe,buildings,lastDefeat};
}
function aiStrategicPartner(e,kind,enemy){
 if(isPurifier(e))return null;
 const home=G.sys[e.home];if(!home)return null;
 const candidates=G.emps.filter(o=>o!==e&&!o.dead&&!o.wild&&!o.crisisSide&&o.id!==enemy&&e.contact[o.id]&&!e.war[o.id]&&!diploBlocked(e,o)&&trustOf(e,o.id)>-45&&
  (e.rel[o.id]||0)>-35).map(o=>({o,score:(e.rel[o.id]||0)/200+trustOf(e,o.id)/300+(e.pact?.[o.id]?.12:0)+(kind==='federation'&&findFed(o)?.35:0)+
   (e.ally[o.id]?.1:0)})).sort((a,b)=>b.score-a.score||a.o.id-b.o.id).slice(0,4);
 const probe={e:e.id,sys:e.home,ships:[{c:'bil',h:1}]};
 for(const {o}of candidates){const targets=aiKnownSystems(e,o.id).sort((a,b)=>dist(home,a)-dist(home,b)||a.id-b.id).slice(0,2);
  if(targets.some(s=>{const q=aiKnownRoute(e,probe,e.home,s.id);return q&&q.eta<=360;}))return o;
 }return null;
}
function aiObjectiveProgress(o,f){
 const b=o.baseline||{},m=f.measure;
 if(o.kind==='science')return (m.techs-(b.techs||0))/3;
 if(o.kind==='regional'||o.kind==='contain')return (m.systems-(b.systems||0))/2;
 if(o.kind==='trade')return Math.min((m.deliveries-(b.deliveries||0))/3,(m.pacts>0?1:0));
 if(o.kind==='federation')return !b.federated&&m.federated?1:(m.allies-(b.allies||0))/2;
 if(o.kind==='security')return (m.fort-(b.fort||0))/2;
 if(o.kind==='influence')return (m.pacts+m.allies-(b.pacts||0)-(b.allies||0))/2;
 if(o.kind==='recovery')return !f.economy.critical&&f.severe.length===0?1:0;
 return (m.production-(b.production||0))/Math.max(40,(b.production||0)*.20);
}
function aiUpdateLongPlan(e){
 const s=e.aiStrategy;if(!s||!e.ai||e.wild||e.crisisSide)return;
 const f=aiStrategicFacts(e),old=s.objective,now=G.day;
 const betrayal=Object.values(e.mem||{}).flat().some(m=>m.k==='ihanet'&&m.t>(old?.lastMemoryMonth??G.memAge)&&m.v<0);
 const defeat=old&&(old.lastPower>150&&f.measure.power<old.lastPower*.6||f.measure.colonies<old.lastColonies||f.lastDefeat>(old.lastWarEnd??f.lastDefeat));
 const crisis=typeof crisisActive==='function'&&crisisActive()&&f.homeThreat>f.measure.power;
 const collapse=f.severe.length>0&&!old?.lastCritical;
 const danger=f.homeThreat>Math.max(100,f.measure.power*1.25)&&!old?.lastDanger;
 const rawEmergency=defeat?'Büyük askerî kayıp':betrayal?'Gerçekleşen ittifak ihaneti':collapse?'Kritik stok ve üretim açığı':crisis?'Gözlenen kriz tehdidi':danger?'Merkez güvenliğine ağır tehdit':null;
 const emergency=rawEmergency&&(!old||now>=(old.reconsiderAfter||0)||betrayal||f.measure.colonies<old.lastColonies)?rawEmergency:null;
 if(old&&old.nextReview>now&&!emergency)return;
 s.stats=s.stats||{switches:0,completed:0,failed:0,actions:{}};
 let stalled=false;
 if(old){const progress=clamp(aiObjectiveProgress(old,f),0,1);if(progress>(old.progress||0)+.01){old.lastProgress=now;old.progress=progress;}
  if(progress>=1&&now-old.since>=180&&!old.completedAt){s.stats.completed++;old.completedAt=now;aiPlanEvent(e,'milestone-complete',{progress:1,measured:{...f.measure}});old.progress=1;old.lastProgress=now;}
  stalled=!old.completedAt&&now-(old.lastProgress??old.since)>=900;
  if(stalled){s.stats.failed++;aiPlanEvent(e,'plan-reassessed',{reason:'30 ay ölçülebilir ilerleme yok'});}
 }
 const p=f.profile,randomKey=k=>(identityHash('96f:'+G.seed+':'+e.id+':'+k)%1000)/1000*.32;
 const score={security:.35+p.turtle*.9+(f.nearThreat>0?.55:0),regional:.25+p.war*.8+(f.enemies.length?.35:-1),science:.2+p.sci*.95,
  economy:.35+p.eco*.9,trade:.2+p.eco*.55+p.dip*.35+(e.mods.tradeMul||0)*.2,federation:.1+p.dip*.65+p.turtle*.25-(findFed(e)?1:0),
  contain:.15+p.war*.4+(f.enemies.some(o=>aiKnownPower(e,o)>f.measure.power*1.5)?.65:-.8),recovery:f.severe.length?3:-1,influence:.15+p.dip*.65+Math.max(0,e.mods.etkFlat||0)*.05};
 if(isPurifier(e)){score.trade=-10;score.federation=-10;score.influence=-10;}
 if(isVassal(e)){score.regional=-10;score.contain=-10;}
 if(defeat)score.recovery=5;if(betrayal||danger||crisis)score.security=5;
 for(const k of Object.keys(score))score[k]+=randomKey(k)-(stalled&&old.kind===k?1.5:0);
 const preferred=Object.keys(score).sort((a,b)=>score[b]-score[a]||a.localeCompare(b))[0];
 const switching=!old||emergency||stalled||now>=old.holdUntil&&score[preferred]>(score[old.kind]??-10)+.18;
 const kind=switching?preferred:old.kind;
 if(!old||kind!==old.kind){if(old)s.stats.switches++;
  s.objective={kind,since:now,holdUntil:now+720,reconsiderAfter:emergency?now+180:now,nextReview:now+90,priority:score[kind],progress:0,lastProgress:now,baseline:{...f.measure},reason:emergency||'Kimlik, bilinen çevre ve kendi ekonomik kapasitesi'};
  aiPlanEvent(e,'objective-selected',{reason:s.objective.reason,previous:old?.kind||null});
 }else if(stalled){old.lastProgress=now;old.holdUntil=now+360;}
 const o=s.objective;o.nextReview=now+90;o.priority=score[o.kind];o.lastPower=f.measure.power;o.lastColonies=f.measure.colonies;o.lastCritical=f.severe.length>0;o.lastDanger=f.homeThreat>Math.max(100,f.measure.power*1.25);o.lastMemoryMonth=G.memAge||0;o.lastWarEnd=f.lastDefeat;
 const previous=s.plan,enemy=['regional','contain'].includes(o.kind)?f.enemies.find(x=>x.id===previous?.enemy)||f.enemies[0]:null;
 const targets=enemy?aiKnownSystems(e,enemy.id).sort((a,b)=>(aiKnownSystem(e,b).colonies||0)*400+(aiKnownSystem(e,b).capital?600:0)-(aiKnownSystem(e,a).colonies||0)*400-(aiKnownSystem(e,a).capital?600:0)||a.id-b.id):[];
 const target=targets.find(x=>x.id===previous?.target)||targets[0],partner=aiStrategicPartner(e,o.kind,enemy?.id);
 const forceNeed=target?Math.max(80,aiEstimatedDefense(e,target)*1.25):0;
 let stage='invest',build=['santral','maden'],diplomacy=null,focus='economy';
 if(o.kind==='science'){stage=(e.inc.ene||0)<2||(e.inc.tuk||0)<0?'economy':'research';build=stage==='economy'?['santral','fabrika']:['lab'];focus='science';}
 if(o.kind==='trade'){stage=!f.measure.ports?'infrastructure':partner&&!e.pact?.[partner.id]?'diplomacy':'trade';build=['liman','santral'];diplomacy='pact';focus='trade';}
 if(o.kind==='federation'){stage=findFed(e)?'consolidate':'diplomacy';build=['liman'];diplomacy=partner&&findFed(partner)?'federation':'ally';focus='diplomacy';}
 if(o.kind==='influence'){stage='diplomacy';build=['liman'];diplomacy='pact';focus='diplomacy';}
 if(o.kind==='security'){stage=f.homeThreat>0?'defend':'fortify';build=['kale','tersane'];diplomacy='nap';focus='military';}
 if(o.kind==='recovery'){stage=f.economy.critical?'stabilize':'rearm';build=['santral','dokum','fabrika'];diplomacy='nap';focus='economy';}
 if(['regional','contain'].includes(o.kind)){focus='military';build=['dokum','santral','tersane'];diplomacy='nap';
  stage=!enemy?'recon':f.economy.critical||(e.inc.ala||0)<4?'economy':partner&&!e.ally[partner.id]&&!(e.nap?.[partner.id]>now)?'diplomacy':f.measure.power<forceNeed?'arm':e.war[enemy.id]?'campaign':'ready';
 }
 if(f.economy.critical){stage='stabilize';build=['santral','maden','fabrika'];}
 s.plan={...(previous?.guard?.until>now?{guard:previous.guard}:{}),stage,focus,build,diplomacy,partner:partner?.id??null,enemy:enemy?.id??null,target:target?.id??null,forceNeed,reason:stage==='stabilize'?'Gerçek stok/gelir açığı önce giderilmeli':stage==='arm'?'Bilinen savunma için ücretli kuvvet hazırlanmalı':stage==='diplomacy'?'Diğer sınırda diplomatik güvence aranıyor':AI_OBJECTIVES[o.kind]+' için '+stage};
 if(previous&&previous.stage!==stage)aiPlanEvent(e,'preparation-stage',{from:previous.stage,to:stage,reason:s.plan.reason});
}
function aiUpdateStrategy(e){
 const budget=findFed(e)?aiEconomyPlan(e):null;
 const needs=['ene','min','yiy','tuk','ala'].filter(k=>(budget?budget.rows[k].net:e.inc[k]||0)<(k==='yiy'&&RACES[e.race].bio!=='organik'?-999:0));
 const danger=G.sys.some(s=>s.owner===e.id&&aiObservedThreat(e,s.id,false)>0);
 const war=Object.keys(e.war||{}).some(id=>e.war[id]&&G.emps[id]&&!G.emps[id].dead&&!G.emps[id].wild);
 const goal=needs.length?'recover':danger?'defend':war?'war':aiProfile(e).sci>.75?'science':'economy';
 const old=e.aiStrategy,urgent=goal==='recover'||goal==='defend',changing=!old||G.day>=old.until||urgent&&old.goal!==goal;
 e.aiStrategy={...old,goal:changing?goal:old.goal,since:changing?G.day:old.since,until:changing?G.day+180:old.until,needs,
  reason:needs.length?'Kaynak darboğazı: '+needs.join(','):danger?'Görülen askerî tehdit':war?'Mevcut savaşa hazırlık':'Doktrin ve iç ihtiyaçlar'};
 aiUpdateLongPlan(e);
}
function aiStrategicBuildingNeeds(e,sys,pl,observer=e,plan){
 const p=e.aiStrategy?.plan;if(!p||p.stage==='stabilize')return [];
 const eco=plan||aiEconomyPlan(e),net=k=>eco.rows[k]?.net||0;
 for(const key of p.build||[]){
  if((pl.col.b[key]||0)+colonyQueuedOf(pl.col,key)>=(key==='lab'?3:1)&&['lab','liman','kale','tersane'].includes(key))continue;
  if(key==='santral'&&net('ene')>=12||key==='maden'&&net('min')>=16||key==='fabrika'&&net('tuk')>=4||key==='dokum'&&net('ala')>=(p.stage==='arm'?16:8))continue;
  if(key==='lab'&&['ene','min','tuk','ala'].some(k=>net(k)<({ene:8,min:10,tuk:3,ala:4}[k])))continue;
  if(key==='tersane'&&G.sys.some(s=>shipyardOwner(s)===e.id&&hasYard(s)))continue;
  if(key==='kale'&&sys.id!==e.home&&!sys.lanes.some(id=>{const x=aiKnownSystem(observer,G.sys[id]);return x&&x.owner>=0&&x.owner!==e.id&&(e.war[x.owner]||(e.rel[x.owner]||0)<-25);}))continue;
  if(aiBuildingSustainable(e,sys,pl,key,eco))return [key];
 }return [];
}
/* One short action inside the existing plan: protect an actually lost own
   freight route with a spare real fleet. It does not replace Commerce routing. */
function aiStrategicTradeProtection(e){
 const p=e.aiStrategy?.plan;if(!p||p.stage==='stabilize'||e.aiStrategy.objective?.kind==='recovery'||aiObservedThreat(e,e.home,false)>0)return null;
 const old=p.guard,fleet=old&&G.fleets.find(f=>f.id===old.fleet&&f.e===e.id&&f.ships.length);
 if(fleet&&old.until>G.day&&!jointReserved(fleet)&&!guardLocked(fleet)&&(fleet.path.at(-1)===old.target||!fleet.mv&&fleet.sys===old.target))return fleet.id;
 delete p.guard;
 const losses=(G.commerce?.convoys||[]).filter(v=>(v.e===e.id||v.to===e.id)&&['raided','destroyed'].includes(v.status)&&v.lost>0&&Number.isFinite(v.finished)&&G.day-v.finished<=180&&aiKnownSystem(e,G.sys[v.at])).slice(-6);
 if(!losses.length)return null;
 if((e.aiTalk?.tradeProtection?.until||0)>G.day)return null;
 const free=jointAvailable(e).fleets.filter(f=>!f.mv&&!f.path.length&&!f.combat&&!f.ships.some(sh=>sh.throne));
 for(const loss of losses.reverse()){
  const target=G.sys[loss.at];if(!target||target.owner>=0&&target.owner!==e.id&&!canEnter(e,target))continue;
  const options=free.map(f=>({f,q:aiKnownRoute(e,f,f.sys,target.id)})).filter(x=>x.q&&x.q.eta<=90).sort((a,b)=>a.q.eta-b.q.eta||a.f.id-b.f.id);
  const selected=options[0];if(!selected||selected.f.sys===target.id)continue;
  if(aiMove(e,selected.f,target.id)){p.guard={fleet:selected.f.id,target:target.id,until:G.day+90};(e.aiTalk||(e.aiTalk={})).tradeProtection={until:G.day+180};aiPlanEvent(e,'trade-route-protection',{fleet:selected.f.id,target:target.id,loss:loss.id});return selected.f.id;}
 }return null;
}
function aiStrategicDiplomacy(e){
 const p=e.aiStrategy?.plan;if(!p||!p.diplomacy||p.partner===null||isPurifier(e)||(e.res.etk||0)<120)return false;
 const o=G.emps[p.partner];if(!o||!e.contact[o.id]||e.war[o.id]||diploBlocked(e,o))return false;
 if((e.aiTalk?.strategy?.until||0)>G.day)return false;
 let kind=p.diplomacy;if(kind==='federation'&&findFed(e))return false;
 if(kind==='pact'&&e.pact?.[o.id]||kind==='ally'&&e.ally[o.id]||kind==='nap'&&(e.ally[o.id]||e.nap?.[o.id]>G.day))return false;
 (e.aiTalk||(e.aiTalk={})).strategy={until:G.day+180,reason:p.reason};
 let applied=false,pending=false;
 if(kind==='federation'){const fo=findFed(o);if(fo&&!aiFedWilling(e,o,fo.type,fo).ok)return false;const q=requestFederation(e,o);applied=!!q.ok;}   /* FED-AI-SİYASET.0: katılım kapısı */
 else {const terms=aiProposeTerms(e,o,kind);if(!terms)return false;
  if(o.id===0)pending=!!UI.aiOffer({from:e.id,to:o.id,...terms});
  else applied=!!aiNegotiate(e,o,terms.give,terms.want,true).uygulandi;
 }
 aiPlanEvent(e,'diplomatic-proposal',{other:o.id,treaty:kind,applied,pending});return applied||pending;
}
function aiStrategicDiplomacyBias(e,o,n){
 const kind=e.aiStrategy?.objective?.kind,p=e.aiStrategy?.plan;if(!kind||!p)return 0;
 const items=(n.give||[]).concat(n.want||[]),has=(...ks)=>items.some(x=>ks.includes(x.t));
 if(['recovery','security'].includes(kind)&&has('peace','nap','ally'))return .06;
 if(['trade','economy','science'].includes(kind)&&has('pact','freight','intel'))return .05;
 if(kind==='federation'&&has('ally','nap'))return .06;
 if(['regional','contain'].includes(kind)&&p.partner===o.id&&has('nap','ally'))return .06;
 return 0;
}
function aiStrategicWarReady(e,o){
 const s=e.aiStrategy;if(!s?.objective)return true;if(warPreparationState(warPreparation(s.coalition?.plan)||{state:'none'})==='pending'&&warPreparation(s.coalition.plan)?.target===o.id)return false;
 if(s.plan?.stage==='stabilize'||s.objective.kind==='recovery')return false;
 const wars=Object.keys(e.war||{}).filter(id=>e.war[id]&&G.emps[id]&&!G.emps[id].wild&&!G.emps[id].dead);if(wars.length)return false;
 if(['regional','contain'].includes(s.objective.kind))return s.plan?.enemy===o.id&&s.plan.stage==='ready';
 return grudgeOf(e,o.id)>=60&&aiWarBudget(e,o).ok;
}
function aiStrategicIntel(observer,other){
 if(!observer||!other||!observer.contact[other.id])return null;
 if(intelOf(observer,other.id)>=3&&other.aiStrategy?.objective){const s=other.aiStrategy;return {level:'assessment',text:'Stratejik değerlendirme: '+AI_OBJECTIVES[s.objective.kind]+(s.plan?.stage==='stabilize'?' · ekonomik toparlanma':''),confidence:'Yüksek istihbarat; niyet, sonuç garantisi değildir'};}
 const ctx=observer===G.p?{visible:new Set(G.sys.filter(pVis).map(s=>s.id))}:aiView(observer).ctx;
 const visible=G.fleets.filter(f=>f.e===other.id&&isArmed(f)&&ctx.visible.has(f.mv?f.mv.to:f.sys));
 if(visible.some(f=>f.mv||f.path.length))return {level:'observed',text:'Gözlenen faaliyet: savaş filosu hareketi',confidence:'Yalnız sensörlerde görülen faaliyet; stratejik niyet bilinmiyor'};
 return null;
}
function restoreAIStrategicPlans(){
 for(const e of G.emps){const s=e.aiStrategy;if(!s?.objective)continue;
  const o=s.objective;if(!Object.hasOwn(AI_OBJECTIVES,o.kind)||['since','holdUntil','nextReview','lastProgress'].some(k=>!Number.isFinite(o[k])||o[k]<0)){delete s.objective;delete s.plan;delete s.history;delete s.stats;continue;}
  if(Array.isArray(s.history))s.history=s.history.filter(x=>x&&Number.isFinite(x.day)&&typeof x.kind==='string').slice(-32);
 }
}
/* One empire's bounded campaign: defend first, stage reachable forces, commit
   together. No federation commands, free hulls or per-frame planning. */
/* Only sensor-visible normal enemy forces threaten the adjacent colonial border.
   Pirate exploration/economy behaviour retains the canonical local-only rule. */
function aiDefenseThreat(e,s){
 const local=aiObservedThreat(e,s.id,false);
 if(!(s.id===e.home||s.planets.some(p=>p.col&&p.owner===e.id))||!G.emps.some(o=>!o.dead&&!o.wild&&!o.crisisSide&&e.war[o.id]))return local;
 const view=aiView(e);let adjacent=0;
 for(const f of G.fleets){const o=G.emps[f.e],at=f.mv?f.mv.to:f.sys;if(o&&!o.dead&&!o.wild&&!o.crisisSide&&e.war[o.id]&&isArmed(f)&&view.ctx.visible.has(at)&&s.lanes.includes(at))adjacent+=fleetPower(f)*.5;}
 return local+adjacent;
}
function aiMilitaryCampaign(e,armed,my,wars){
  const free=armed.filter(f=>!jointReserved(f)&&!f.guardLocked&&!guardLocked(f)&&!f.retreating&&G.sys[f.mv?f.mv.to:f.sys]),used=new Set();
  const threatened=my.map(s=>({s,t:aiDefenseThreat(e,s)})).filter(x=>x.t>0)
    .sort((a,b)=>(b.t+(b.s.id===e.home?600:0))-(a.t+(a.s.id===e.home?600:0))||a.s.id-b.s.id);
  for(const {s,t}of threatened){
    let power=G.fleets.filter(f=>f.e===e.id&&f.sys===s.id&&!f.mv&&isArmed(f)).reduce((n,f)=>n+fleetPower(f),0);
    for(const f of free.filter(f=>f.sys===s.id&&!f.mv))used.add(f.id);
    const candidates=free.filter(f=>!used.has(f.id)&&!f.mv&&!f.path.length).map(f=>({f,r:aiKnownRoute(e,f,f.sys,s.id)})).filter(x=>x.r&&x.r.eta<=180).sort((a,b)=>a.r.eta-b.r.eta||a.f.id-b.f.id);
    for(const {f}of candidates){if(power>=t*1.15)break;if(aiMove(e,f,s.id)){used.add(f.id);power+=fleetPower(f);}}
  }
  const normalHomeThreat=G.fleets.some(f=>{const at=f.mv?f.mv.to:f.sys,o=G.emps[f.e];return o&&!o.wild&&!o.crisisSide&&e.war[o.id]&&isArmed(f)&&aiView(e).ctx.visible.has(at)&&(at===e.home||G.sys[e.home]?.lanes.includes(at));});
  if(normalHomeThreat&&threatened.some(x=>x.s.id===e.home&&x.t>free.filter(f=>f.sys===e.home&&!f.mv).reduce((n,f)=>n+fleetPower(f),0)*1.15)){
   for(const f of free)if(!f.combat&&f.sys!==e.home)aiMove(e,f,e.home);
   e.aiCampaign={...e.aiCampaign,phase:'defend',reason:'Merkez savunması taarruzdan öncelikli',until:G.day+90};return;
  }
  if((G.jointOps?.plans||[]).some(p=>jointActive(p)&&p.members.includes(e.id)))return;
  aiRecallUnfundedDeployment(e,free.filter(f=>!used.has(f.id)),my);
  const force=free.filter(f=>!used.has(f.id)&&!f.combat&&fleetSupply(e,f)>.55);
  if(!force.length){if(used.size&&threatened.some(({s,t})=>t>aiObservedThreat(e,s.id,false)))e.aiCampaign={phase:"defend",reason:"Görülen tehdide yerel savunma ayrıldı",until:G.day+30};return;}
  const known=aiKnownSystems(e).filter(s=>wars.some(o=>aiKnownSystem(e,s).owner===o.id));
  if(!known.length){e.aiCampaign={phase:'recon',reason:'Keşfedilmiş düşman konumu yok',until:G.day+30};return;}
  const old=e.aiCampaign;
  const long=e.aiStrategy?.plan;
  // 96G-D2: recovery is an objective, not a one-turn attack-phase toggle.
  // A defeated gather/supply campaign and already travelling reinforcements
  // must obey it too. Local defence above and joint authority remain intact.
  if(long?.stage==='stabilize'||e.aiStrategy?.objective?.kind==='recovery'){
   for(const f of force){
    const from=f.mv?f.mv.to:f.sys;
    const nodes=my.filter(s=>isSupplyNode(e,s)&&!aiObservedThreat(e,s.id,false)).sort((a,b)=>dist(G.sys[from],a)-dist(G.sys[from],b)||a.id-b.id);
    for(const node of nodes){
     if(node.id===from&&!f.path.slice(f.mv?1:0).length)break;
     if(aiMove(e,f,node.id))break;
    }
   }
   e.aiCampaign={...old,phase:'recover',reason:'Ekonomi veya savaş kaybı nedeniyle yeniden hazırlık',until:G.day+90};return;
  }
  const failed={...(old?.failedTargets||{})};
  // 96H.8: a failed-target cooldown is fixed when recorded. Re-stamping it on
  // every deferred turn moved the deadline forward forever; an expired record
  // retries the target with a new progress window.
  const retry=old?.target!==undefined&&Object.hasOwn(failed,old.target)&&failed[old.target]<=G.day;
  if(old?.target!==undefined&&!Object.hasOwn(failed,old.target)&&G.day-(old.lastProgress??old.since??G.day)>540){failed[old.target]=G.day+360;aiPlanEvent(e,'campaign-reassessed',{target:old.target,reason:'18 ay sefer ilerlemesi yok'});}
  for(const id of Object.keys(failed))if(failed[id]<=G.day)delete failed[id];
  while(Object.keys(failed).length>6)delete failed[Object.keys(failed)[0]];
  let target=old&&old.until>G.day&&known.find(s=>s.id===old.target);
  if(target&&failed[target.id]>G.day)target=null;
  if(!target&&long?.target!==null)target=known.find(s=>s.id===long?.target&&!failed[s.id]);
  if(!target){
    const origin=G.sys[force[0].mv?force[0].mv.to:force[0].sys];
    const ranked=known.filter(s=>!failed[s.id]&&(long?.enemy===null||long?.enemy===undefined||!e.war[long.enemy]||aiKnownSystem(e,s).owner===long.enemy)).map(s=>({s,v:(aiKnownSystem(e,s).colonies||0)*400+(aiKnownSystem(e,s).capital?600:0)-dist(origin,s)})).sort((a,b)=>b.v-a.v||a.s.id-b.s.id).slice(0,6);
    target=ranked.find(({s})=>force.some(f=>{const p=aiKnownRoute(e,f,f.mv?f.mv.to:f.sys,s.id);return p&&p.eta<360&&fleetSupply(e,{sys:s.id,ships:f.ships,e:e.id})>.4;}))?.s;
  }
  if(!target){e.aiCampaign={...old,failedTargets:failed,phase:'supply',reason:'Bilinen hedefe ikmalli askerî rota yok veya başarısız hedef beklemede',until:G.day+30};return;}
  const rally=my.filter(s=>isSupplyNode(e,s)).sort((a,b)=>dist(a,target)-dist(b,target)||a.id-b.id)[0]||my[0];
  if(!rally)return;
  const need=Math.max(80,aiEstimatedDefense(e,target)*1.25);
  const ready=force.filter(f=>!f.mv&&!f.path.length&&f.sys===rally.id);
  let reachable=0;for(const f of force){const p=aiKnownRoute(e,f,f.mv?f.mv.to:f.sys,rally.id);if(p&&p.eta+(f.mv?(1-f.mv.t)*dist(G.sys[f.mv.from],G.sys[f.mv.to])/Math.max(.001,fleetSpeed(f)):0)<=180)reachable+=fleetPower(f);}
  const gathered=ready.reduce((n,f)=>n+fleetPower(f),0);
  const approach=Math.min(...force.map(f=>dist(G.sys[f.mv?f.mv.to:f.sys],target)));
  const continuing=old?.target===target.id&&!retry;
  const advanced=!continuing||reachable>(old.bestPower||0)*1.05||approach<(old.bestDistance??Infinity)-5;
  // 96H.8: an unfunded full dispatch sends only a funded detachment that, with
  // forces already bound for the target, meets the same need; otherwise wait.
  let send=[],reason='Kuvvet birlikte taarruz ediyor';
  if(gathered>=need){
   const plan=aiEconomyPlan(e);
   if(aiDeploymentSustainable(e,ready,target,plan))send=ready;
   else{
    const committed=G.fleets.filter(f=>f.e===e.id&&isArmed(f)&&!ready.includes(f)&&((f.mv?f.mv.to:f.sys)===target.id||f.path.at(-1)===target.id)).reduce((n,f)=>n+fleetPower(f),0);
    if(committed>=need)reason='Hedefe yeterli kuvvet sevk edildi';
    else{send=aiCampaignDetachment(e,ready,target,need-committed,plan)||[];reason=send.length?'Bakımı karşılanan müfreze taarruz ediyor':null;}
   }
  }
  const fund=gathered>=need&&!reason;
  e.aiCampaign={failedTargets:failed,lastProgress:advanced?G.day:old.lastProgress??old.since,bestPower:Math.max(reachable,continuing?old.bestPower||0:0),bestDistance:Math.min(approach,continuing?old.bestDistance??Infinity:Infinity),target:target.id,rally:rally.id,phase:reachable<need?'build':gathered<need?'gather':fund?'fund':'attack',
    since:continuing?old.since:G.day,until:continuing&&old.until>G.day?old.until:G.day+180,
    need,power:reachable,reason:reachable<need?'Tahmini savunma için kuvvet yetersiz':gathered<need?'Ulaşabilir filolar toplanıyor':fund?'Sefer bakımı mevcut enerji/alaşım stokuyla karşılanamıyor':reason};
  for(const f of send)aiMove(e,f,target.id);
  // 96H.9: a force that reached the campaign target holds the siege. Pulling
  // every idle fleet back to the rally each AI turn broke bombardment within a
  // month and left arriving armies without an escort.
  for(const f of force){
    if(f.mv||f.path.length||f.sys===rally.id||f.sys===target.id||ready.includes(f))continue;
    aiMove(e,f,rally.id);
  }
}

/* 95C — joint plans reserve existing fleets; all travel remains orderMove /
   stepFleets. Political authority is an ACTIVE ledger front, never membership
   alone. Each owner evaluates its own knowledge and voluntarily shares orders. */
/* Coalition exchanges reuse battleRound per actual owner. Each force has one
   total fire budget, split across legal opponents; no phantom combined empire,
   extra defender volleys or duplicate ledger writes. The ordinary duel path is
   unchanged. Pair-wise reports remain the existing report format. */
function jointBattlePairs(A,B,list){
  const front=warLedgerFind(A,B);if(!front)return null;
  const at=[...new Set(list.filter(f=>f.ships.length).map(f=>f.e))];
  const role=front.roles[front.sides.indexOf(A)];
  const side=(leader,r)=>at.filter(id=>id===leader||jointBinding(G.emps[leader],G.emps[id])&&
    (G.warLedger?.fronts||[]).some(f=>f.campaign===front.campaign&&f.ended===null&&warLedgerPair(...f.sides)&&f.sides.includes(id)&&f.roles[f.sides.indexOf(id)]===r));
  const aa=side(A,role),bb=side(B,1-role);
  if(!aa.includes(A))aa.unshift(A);if(!bb.includes(B))bb.unshift(B);
  if(aa.length===1&&bb.length===1)return null;
  // Partial co-belligerence is not a license to fire on a neutral third party.
  const pairs=[];
  const power=id=>Math.max(1,list.filter(f=>f.e===id).reduce((n,f)=>n+sideStats(G.emps[id],[f],null,1).hull,0)+(G.sys[list[0]?.sys]?.owner===id?sysDefense(G.sys[list[0].sys]):0));
  const weights=Object.fromEntries([...aa,...bb].map(id=>[id,power(id)]));
  for(const a of aa)for(const b of bb)if(hostile(a,b)){
    const targetA=aa.filter(id=>hostile(id,b)).reduce((n,id)=>n+weights[id],0),targetB=bb.filter(id=>hostile(a,id)).reduce((n,id)=>n+weights[id],0);
    pairs.push({a,b,fireA:weights[b]/targetB,fireB:weights[a]/targetA});
  }
  return pairs.length>1?pairs:null;
}

function jointEmpty(){return {v:1,next:1,nextCheck:0,nextAuto:0,plans:[],cooldowns:{}};}
function jointActive(p){return p&&!['done','cancelled'].includes(p.state);}
function jointBinding(a,b){
  if(!a||!b||a.dead||b.dead||a.war[b.id]||b.war[a.id])return null;
  if(a===b)return {kind:'self'};
  const f=findFed(a);
  if(f&&f===findFed(b))return {kind:'fed',id:f.id};
  if(a.ally[b.id]&&b.ally[a.id])return {kind:'ally'};
  if(a.overlord===b.id||b.overlord===a.id||a.overlord!==null&&a.overlord!==undefined&&a.overlord===b.overlord)return {kind:'vassal'};
  for(const [giver,taker]of [[a,b],[b,a]])for(const [enemy,sponsor]of Object.entries(giver.proxyWar||{})){
    if(sponsor!==taker.id||!warLedgerPair(giver.id,+enemy)||!warLedgerPair(taker.id,+enemy))continue;
    const f=warLedgerFind(giver.id,+enemy),root=warLedgerFind(taker.id,+enemy);
    if(f&&root&&f.campaign===root.campaign)return {kind:'promise',enemy:+enemy,campaign:f.campaign};
  }
  return null;
}
function jointBound(p,id){
  const a=G.emps[p.sponsor],b=G.emps[id],old=p.bindings[id],now=jointBinding(a,b);
  return !!(old&&now&&old.kind===now.kind&&(old.kind!=='fed'||old.id===now.id)&&(old.kind!=='promise'||old.enemy===now.enemy&&old.campaign===now.campaign));
}
function jointFront(campaign,role,id,enemy){
  return (G.warLedger?.fronts||[]).find(f=>f.campaign===campaign&&f.ended===null&&warLedgerPair(...f.sides)&&
    f.sides.includes(id)&&f.sides.includes(enemy)&&f.roles[f.sides.indexOf(id)]===role);
}
function jointContext(campaign,role,sponsor,enemy){
  const e=G.emps[sponsor];
  if(!e||e.dead||!jointFront(campaign,role,sponsor,enemy))return null;
  const members=[...new Set((G.warLedger?.fronts||[]).filter(f=>f.campaign===campaign&&f.ended===null&&warLedgerPair(...f.sides))
    .flatMap(f=>f.sides.filter((id,i)=>f.roles[i]===role)))].filter(id=>jointFront(campaign,role,id,enemy)&&jointBinding(e,G.emps[id])).sort((a,b)=>a-b);
  return members.length>1?{campaign,role,sponsor,enemy,members}:null;
}
function jointReserved(f){return !!f&&Number.isSafeInteger(f.jointPlan);}
function jointAt(f){return f.mv?f.mv.to:f.sys;}
function jointRemainder(f){return f.mv?(1-f.mv.t)*(f.mv.gate?.1:dist(G.sys[f.mv.from],G.sys[f.mv.to]))/Math.max(.001,fleetSpeed(f)):0;}
function jointRoute(e,f,to,cache){
  const from=jointAt(f),key=f.id+':'+from+':'+to;
  if(cache.has(key))return cache.get(key);
  const r=aiKnownRoute(e,f,from,to,e,null,id=>id===to||!hostile(e.id,aiKnownSystem(e,G.sys[id])?.owner));
  const value=r?{path:r.path,eta:r.eta+jointRemainder(f)}:null;cache.set(key,value);return value;
}
function jointStop(f){
  f.path=f.mv?[f.mv.to]:[];delete f.jointHoldUntil;delete f.jointPlan;
}
function jointRelease(p,id){
  for(const f of G.fleets)if(f.jointPlan===p.id&&(id===undefined||f.e===id))jointStop(f);
  if(id!==undefined)p.fleets=p.fleets.filter(x=>x.owner!==id);
}
function jointClose(p,state,reason){
  if(!jointActive(p))return;
  if(reason==='Görev süresi doldu')diplomaticUnmetSupport(p);
  jointRelease(p);p.state=state;p.reason=reason;p.ended=G.day;
  const key=p.campaign+':'+p.role;G.jointOps.cooldowns[key]=G.day+(state==='done'?30:180);
}
function jointCancel(e,id){
  const p=G.jointOps?.plans.find(x=>x.id===id);
  if(!p||e!==G.p||p.requester!==e.id||!jointActive(p))return {ok:false,why:'İptal edilebilir kendi destek talebin yok'};
  jointClose(p,'cancelled','Oyuncu destek talebini iptal etti');return {ok:true};
}
/* Local defence and existing critical orders take priority. No enemy remote
   fleet enumeration: threats use 95A visible observations only. */
function jointAvailable(e,replacing=null){
  const mine=G.fleets.filter(f=>f.e===e.id&&f.ships.length&&isArmed(f));
  const protectedIds=new Set();
  const own=G.sys.filter(s=>s.owner===e.id);
  for(const s of own){
    const critical=s.id===e.home||s.planets.some(p=>p.col&&p.owner===e.id);
    const threat=aiObservedThreat(e,s.id,critical),local=mine.filter(f=>!f.mv&&(f.sys===s.id||threat>0)).sort((a,b)=>dist(G.sys[jointAt(a)],s)-dist(G.sys[jointAt(b)],s)||a.id-b.id);
    let keep=0;const reserve=threat>0?threat*1.25:(s.id===e.home?Math.min(80,local.reduce((n,f)=>n+fleetPower(f),0)*.25):0);
    for(const f of local){if(keep>=reserve)break;if(protectedIds.has(f.id))continue;protectedIds.add(f.id);keep+=fleetPower(f);}
  }
  const usable=mine.filter(f=>!protectedIds.has(f.id)&&(!jointReserved(f)||!!replacing&&f.jointPlan===replacing.id)&&!f.combat&&!f.retreating&&!hasShipment(f)&&
    !f.guardLocked&&!guardLocked(f)&&!f.building&&!f.ord&&(!f.mv&&!f.path.length||!!replacing&&f.jointPlan===replacing.id));
  const supplied=usable.filter(f=>fleetSupply(e,f)>.55);
  return {fleets:supplied.slice(0,12),reason:!mine.length?'Yeterli savaş filosu yok':!usable.length?'Kendi stratejik savunması veya kritik filo görevi öncelikli':!supplied.length?'İkmal yetersiz':'Ulaşılabilir uygun kuvvet yok'};
}
function jointTargetOK(e,kind,target,enemy){
  const s=G.sys[target],r=s&&aiKnownSystem(e,s);if(!r)return false;
  return kind==='capture'?r.owner===enemy:kind==='follow'&&r.owner===enemy||r.owner>=0&&(r.owner===e.id||!!jointBinding(e,G.emps[r.owner]));
}
function jointAnchorPower(anchor,target){
  const f=G.fleets.find(f=>f.id===anchor&&f.e===0&&f.ships.length&&isArmed(f)&&!f.retreating);
  if(!f||jointAt(f)!==target&&f.path.at(-1)!==target||fleetSupply(G.p,f)<=.55)return 0;
  const r=aiKnownRoute(G.p,f,jointAt(f),target);
  return r&&r.eta+jointRemainder(f)<=180?fleetPower(f):0;
}
function jointSelect(ctx,kind,target,anchor,cache,replacing=null){
  const responses={},pool=[];
  for(const id of ctx.members){
    const e=G.emps[id];
    if(!e.ai){responses[id]='Oyuncu filoları kendi komutasında';continue;}
    if(!jointTargetOK(e,kind,target,ctx.enemy)){responses[id]='Hedef veya bilinen askerî rota uygun değil';continue;}
    const av=jointAvailable(e,replacing);responses[id]=av.reason;
    for(const f of av.fleets)pool.push(f);
  }
  pool.sort((a,b)=>a.e-b.e||a.id-b.id);
  const force=[];
  for(let slot=0;slot<12&&force.length<24;slot++)for(const id of ctx.members){const f=pool.filter(f=>f.e===id)[slot];if(f&&force.length<24)force.push(f);}
  if(!force.length)return {ok:false,why:Object.values(responses).find(r=>r!=='Oyuncu filoları kendi komutasında')||'Uygun destek kuvveti yok',responses};
  const targetSys=G.sys[target],rallies=new Map();
  if(kind!=='capture')rallies.set(target,targetSys);
  for(const id of ctx.members){const e=G.emps[id];
    const near=aiKnownSystems(e).filter(s=>{const r=aiKnownSystem(e,s);return r.owner>=0&&ctx.members.includes(r.owner)&&isSupplyNode(e,s)&&canEnter(e,s)&&!aiObservedThreat(e,s.id);})
      .sort((a,b)=>dist(a,targetSys)-dist(b,targetSys)||a.id-b.id).slice(0,3);
    for(const s of near)rallies.set(s.id,s);
  }
  const candidates=[...rallies.values()].sort((a,b)=>(a.id===target?-1:b.id===target?1:dist(a,targetSys)-dist(b,targetSys))||a.id-b.id).slice(0,6);
  let best=null;
  for(const rally of candidates){
    const rows=[];let score=0;
    for(const f of force){const e=G.emps[f.e],known=aiKnownSystem(e,rally);
      if(!known||known.owner<0||!ctx.members.includes(known.owner)||!isSupplyNode(e,rally)||!canEnter(e,rally)||aiObservedThreat(e,rally.id)>0)continue;
      const gather=jointRoute(e,f,rally.id,cache),probe={...f,sys:rally.id,mv:null},march=jointRoute(e,probe,target,cache);
      if(!gather||!march||gather.eta>180||march.eta>180||fleetSupply(e,{...probe,sys:target})<=.4)continue;
      rows.push({id:f.id,owner:f.e,gatherEta:gather.eta,eta:march.eta});
      const type=findFed(e)?.type,will=type==='askeri'?1.15:type==='ticaret'?.9:1;
      score+=fleetPower(f)*will/(1+(gather.eta+march.eta)/60);
    }
    const owners=new Set(rows.map(r=>r.owner));
    if(ctx.members.includes(0)&&anchor)owners.add(0);
    score*=1+owners.size*.15;
    if(rows.length&&(!best||score>best.score))best={rally:rally.id,rows,score};
  }
  if(!best)return {ok:false,why:'Ulaşılabilir ikmalli toplanma noktası veya açık askerî rota yok',responses};
  for(const id of ctx.members)if(G.emps[id].ai)responses[id]=best.rows.some(x=>x.owner===id)?'Kabul: gerçek filo ayrıldı':responses[id]==='Ulaşılabilir uygun kuvvet yok'?'Bilinen açık askerî rota veya ikmal yok':responses[id];
  let need=0;
  for(const id of ctx.members){const e=G.emps[id];if(!aiKnownSystem(e,targetSys))continue;need=Math.max(need,kind==='capture'||kind==='follow'&&aiKnownSystem(e,targetSys)?.owner===ctx.enemy?Math.max(80,aiEstimatedDefense(e,targetSys)*1.25):aiObservedThreat(e,target)*1.15);}
  const power=best.rows.reduce((n,r)=>n+fleetPower(G.fleets.find(f=>f.id===r.id)),0)+jointAnchorPower(anchor,target);
  if(power<need)return {ok:false,why:'Tahmini savunma için ulaşılabilir ortak kuvvet yetersiz',responses};
  return {ok:true,...best,need,power,responses};
}
function jointCreate(ctx,kind,target,options={}){
  if(!G.jointOps)G.jointOps=jointEmpty();const l=G.jointOps,key=ctx.campaign+':'+ctx.role;
  if(l.plans.filter(jointActive).length>=8)return {ok:false,why:'Ortak sefer kapasitesi dolu'};
  const previous=l.plans.find(p=>jointActive(p)&&p.campaign===ctx.campaign&&p.role===ctx.role);
  if(previous&&!(options.requester===0&&previous.requester===null))return {ok:false,why:'Bu savaşta zaten etkin ortak sefer var; kendi talebini önce iptal edebilirsin'};
  if(options.requester===undefined&&l.cooldowns[key]>G.day)return {ok:false,why:'Önceki sefer sonrası yeniden değerlendirme bekleniyor'};
  const q=jointSelect(ctx,kind,target,options.anchor,new Map(),previous);if(!q.ok)return q;
  if(previous)jointClose(previous,'cancelled','Oyuncunun yeni destek hedefi kabul edildi');
  const p={id:l.next++,...ctx,kind,target,rally:q.rally,requester:options.requester??null,recipient:options.recipient??null,anchor:options.anchor??null,
    bindings:Object.fromEntries(ctx.members.map(id=>[id,jointBinding(G.emps[ctx.sponsor],G.emps[id])])),
    fleets:q.rows.map(r=>({...r,arrived:false})),responses:q.responses,state:'gather',reason:'Ulaşılabilir filolar toplanıyor',
    created:G.day,deadline:G.day+Math.min(180,Math.max(...q.rows.map(r=>r.gatherEta))+30),expires:G.day+720,replans:0,need:q.need,power:q.power};
  l.plans=l.plans.filter(jointActive).concat(l.plans.filter(p=>!jointActive(p)).slice(-24));
  l.plans.push(p);
  for(const row of p.fleets){const f=G.fleets.find(f=>f.id===row.id);f.jointPlan=p.id;}
  jointAdvance(p,new Map());return {ok:true,plan:p,why:'Talep kabul edildi; mevcut filolar ortak göreve ayrıldı'};
}
function jointRequest(e,recipient,kind,target){
  const no=why=>({ok:false,why});const other=G.emps[recipient];
  if(e!==G.p||!other||!other.ai||!['follow','capture','defend'].includes(kind)||!jointBinding(e,other))return no('Siyasi askerî destek yetkisi yok');
  let anchor=null,sys=target;
  if(kind==='follow'){const f=G.fleets.find(f=>f.id===target&&f.e===e.id&&f.ships.length&&isArmed(f));if(!f)return no('Desteklenecek kendi savaş filonu seç');anchor=f.id;sys=jointAt(f);}
  if(!Number.isInteger(sys)||!G.sys[sys]?.seen.includes(e.id))return no('Bilinen bir hedef seç');
  const fronts=(G.warLedger?.fronts||[]).filter(f=>f.ended===null&&f.sides.includes(e.id)&&warLedgerPair(...f.sides));
  for(const front of fronts){const enemy=front.sides.find(id=>id!==e.id),role=front.roles[front.sides.indexOf(e.id)];
    const ctx=jointContext(front.campaign,role,e.id,enemy);
    if(!ctx?.members.includes(recipient)||!jointTargetOK(e,kind==='follow'?'defend':kind,sys,enemy)&&kind!=='follow')continue;
    // An explicit follow request shares an anchor ID, not its owner's command.
    if(kind==='follow'&&!jointTargetOK(other,'capture',sys,enemy)&&!jointTargetOK(other,'defend',sys,enemy))return no('Müttefik hedefi veya rotayı henüz bilmiyor');
    const selected={...ctx,members:[e.id,recipient].sort((a,b)=>a-b)};
    return jointCreate(selected,kind==='follow'?'follow':kind,sys,{requester:e.id,recipient,anchor});
  }
  return no('Aynı geçerli savaş seferinde kabul edilmiş ortak yükümlülük yok');
}
function jointNeed(p){
  let need=0;for(const id of p.members){const e=G.emps[id];if(!aiKnownSystem(e,G.sys[p.target]))continue;
    need=Math.max(need,p.kind==='capture'||p.kind==='follow'&&aiKnownSystem(e,G.sys[p.target])?.owner===p.enemy?Math.max(80,aiEstimatedDefense(e,G.sys[p.target])*1.25):aiObservedThreat(e,p.target)*1.15);
  }return need;
}
function jointValid(p){
  if(!jointContext(p.campaign,p.role,p.sponsor,p.enemy))return 'Savaş sona erdi veya ortak katılım kapandı';
  for(const id of p.members.slice())if(!jointFront(p.campaign,p.role,id,p.enemy)||!jointBound(p,id)){
    if(id===p.sponsor||id===p.recipient)return 'Siyasi yetki veya savaş taahhüdü sona erdi';
    jointRelease(p,id);p.members=p.members.filter(x=>x!==id);delete p.responses[id];
  }
  if(p.members.length<2)return 'Ortak savaş katılımcısı kalmadı';
  if(p.kind==='follow'){
    const f=G.fleets.find(f=>f.id===p.anchor&&f.e===p.requester&&f.ships.length);
    if(!f)return 'Desteklenecek filo artık yok';
  }
  if(G.day>=p.expires)return 'Görev süresi doldu';
  if(p.kind==='capture'&&G.sys[p.target]?.owner!==p.enemy&&!G.sys[p.target]?.planets.some(pl=>pl.col&&pl.owner===p.enemy)){
    const owner=G.sys[p.target]?.owner;return p.members.includes(owner)?'complete':'Hedef artık geçerli değil';
  }
  if(p.kind==='defend'&&!p.members.includes(G.sys[p.target]?.owner))return 'Savunma hedefi artık dost değil';
  return null;
}
function jointWithdraw(p,reason){
  p.state='retreat';p.reason=reason;
  for(const row of p.fleets){const f=G.fleets.find(f=>f.id===row.id&&f.jointPlan===p.id);if(!f||f.combat)continue;
    const e=G.emps[f.e];f.path=f.mv?[f.mv.to]:[];delete f.jointHoldUntil;
    const nodes=aiKnownSystems(e).filter(s=>s.owner===e.id&&isSupplyNode(e,s)).sort((a,b)=>dist(G.sys[jointAt(f)],a)-dist(G.sys[jointAt(f)],b)||a.id-b.id).slice(0,4);
    for(const s of nodes)if(aiMove(e,f,s.id))break;
  }
  // Release order ownership while retaining the legal retreat route.
  for(const row of p.fleets){const f=G.fleets.find(f=>f.id===row.id&&f.jointPlan===p.id);if(f)delete f.jointPlan;}
  p.state='cancelled';p.ended=G.day;G.jointOps.cooldowns[p.campaign+':'+p.role]=G.day+180;
}
function jointAdvance(p,cache){
  const bad=jointValid(p);if(bad){jointClose(p,bad==='complete'?'done':'cancelled',bad==='complete'?'Görev tamamlandı':bad);return;}
  let rows=p.fleets.map(row=>({row,f:G.fleets.find(f=>f.id===row.id&&f.e===row.owner&&f.ships.length&&f.jointPlan===p.id)})).filter(x=>x.f);
  p.fleets=rows.map(x=>x.row);
  if(!rows.length){jointClose(p,'cancelled','Destek kuvveti kalmadı');return;}
  if(p.kind==='follow'){
    const anchor=G.fleets.find(f=>f.id===p.anchor),to=anchor.path.at(-1)??jointAt(anchor);
    if(to!==p.target){
      p.target=to;p.state='gather';p.deadline=G.day+60;
      for(const {f}of rows){f.path=f.mv?[f.mv.to]:[];delete f.jointHoldUntil;}
    }
  }
  // Defenders can be recalled without waiting for the next monthly AI turn.
  for(const {row,f}of rows){const e=G.emps[f.e];
    if(aiObservedThreat(e,e.home)>0&&p.target!==e.home){
      p.responses[e.id]='Gecikme: kendi stratejik savunması öncelikli';
      const recalled=rows.filter(x=>x.f.e===e.id).map(x=>x.f);jointRelease(p,e.id);for(const own of recalled)if(!own.combat)aiMove(e,own,e.home);
    }
  }
  rows=rows.filter(({f})=>f.jointPlan===p.id);
  if(!rows.length){jointClose(p,'cancelled','Kendi stratejik savunması öncelikli');return;}
  if(rows.some(({f})=>f.retreating||fleetSupply(G.emps[f.e],f)<=.55)){
    jointWithdraw(p,'İkmal gerekiyor; gerçek filolar güvenli bölgeye dönüyor');return;
  }
  if(p.kind==='capture'&&(!p.members.includes(G.sys[p.rally]?.owner)||rows.some(({f})=>!canEnter(G.emps[f.e],G.sys[p.rally])))){
    if(p.replans>=2){jointWithdraw(p,'Toplanma noktası kaybedildi; yeniden planlama sınırı');return;}
    const ctx={campaign:p.campaign,role:p.role,sponsor:p.sponsor,enemy:p.enemy,members:p.members};
    // Release first so the same actual fleets can be reconsidered when idle.
    jointRelease(p);const q=jointSelect(ctx,p.kind,p.target,p.anchor,cache);p.replans++;
    if(!q.ok){jointClose(p,'cancelled','Toplanma noktası kaybedildi: '+q.why);return;}
    p.rally=q.rally;p.fleets=q.rows;p.state='gather';p.deadline=G.day+90;
    for(const row of p.fleets){const f=G.fleets.find(f=>f.id===row.id);f.jointPlan=p.id;}
    return;
  }
  p.need=jointNeed(p);if(p.need>0&&p.kind==='defend')p.hadThreat=true;p.power=rows.reduce((n,{f})=>n+fleetPower(f),0)+jointAnchorPower(p.anchor,p.target);
  if(p.power<p.need){jointWithdraw(p,'Tahmini savunma için ortak kuvvet yetersiz; taarruz durduruldu');return;}
  if(p.kind==='capture'&&rows.some(({f})=>!f.mv&&f.sys===p.target&&isArmed(f))){
    const s=G.sys[p.target];
    if(s.owner===p.enemy&&!s.planets.some(pl=>pl.col)&&sysDefense(s)<=0&&
      !G.fleets.some(f=>f.sys===s.id&&f.ships.length&&isArmed(f)&&hostile(p.sponsor,f.e))){
      const actual=rows.filter(({f})=>!f.mv&&f.sys===s.id&&isArmed(f)).sort((a,b)=>fleetPower(b.f)-fleetPower(a.f)||a.f.e-b.f.e)[0].f;
      captureSystem(s,actual.e);diplomaticSupportEvidence(p,G.emps[actual.e],G.emps[p.sponsor]);jointClose(p,'done','Görev tamamlandı');return;
    }
  }
  if(p.state==='march'||p.state==='defend'){
    let arrived=0;
    for(const {row,f}of rows){
      if(!f.mv&&f.sys===p.target){row.arrived=true;row.arrival= row.arrival??G.day;arrived++;
       if(p.kind==='defend'&&p.hadThreat)diplomaticSupportEvidence(p,G.emps[f.e],G.emps[G.sys[p.target].owner]);continue;}
      if(f.combat)continue;
      const remaining=f.path.length?f.path.slice(f.mv?1:0):[];
      const from=jointAt(f),e=G.emps[f.e];
      if(remaining.length&&!pathAllowed(e,f,remaining,from)){jointWithdraw(p,'Rota kapandı; görev geri çekiliyor');return;}
      if(!f.mv&&!f.path.length){
        const r=jointRoute(e,f,p.target,cache);
        if(!r||!orderMove(f,p.target,false,true,r.path)){jointWithdraw(p,'Rota kapandı; hedefe ulaşım yok');return;}
      }
    }
    if(arrived===rows.length&&p.kind!=='capture'){p.state='defend';p.reason=p.kind==='follow'?'Seçilen filoyu destekliyor':'Bölgeyi savunuyor';
      if(p.requester===null&&p.kind==='defend'&&G.day-p.created>=30&&p.members.every(id=>!aiObservedThreat(G.emps[id],p.target))){jointClose(p,'done','Savunma tamamlandı; yeni hedef değerlendirilecek');return;}}
    else p.reason=rows.some(({f})=>(f.jointHoldUntil||0)>G.day)?'Eşzamanlı varış için müttefik bekleniyor':'Yola çıktı';
    return;
  }
  const destination=p.rally;
  let ready=[];
  for(const {row,f}of rows){
    if(f.combat)continue;
    if(!f.mv&&!f.path.length&&f.sys===destination){ready.push({row,f});continue;}
    if(f.path.at(-1)===destination)continue;
    const r=jointRoute(G.emps[f.e],f,destination,cache);
    if(!r||!orderMove(f,destination,false,true,r.path)){
      row.blocked=true;p.responses[f.e]='Gecikme: askerî rota kapandı';
    }else {row.blocked=false;row.gatherEta=r.eta;}
  }
  const complete=ready.length===rows.length;
  if(!complete&&G.day<p.deadline){p.reason=rows.some(({row})=>row.blocked)?'Rota kapandı; sınırlı süre bekleniyor':'Toplanıyor; müttefik bekleniyor';return;}
  const power=ready.reduce((n,{f})=>n+fleetPower(f),0)+jointAnchorPower(p.anchor,p.target);
  if(power<p.need){jointWithdraw(p,'Müttefik bekleme süresi doldu; hazır kuvvet yetersiz');return;}
  // Late or destroyed fleets never hold the coalition forever.
  for(const {f}of rows)if(!ready.some(x=>x.f===f))jointStop(f);
  p.fleets=ready.map(x=>x.row);
  const march=ready.map(({row,f})=>({row,f,r:jointRoute(G.emps[f.e],f,p.target,cache)}));
  if(march.some(x=>!x.r)){jointWithdraw(p,'Rota kapandı; ortak taarruz uygulanamadı');return;}
  if(march.every(x=>x.f.sys===p.target&&!x.f.mv)){p.state='defend';p.reason=p.kind==='follow'?'Seçilen filoyu destekliyor':'Bölgeyi savunuyor';return;}
  const eta=Math.max(...march.map(x=>x.r.eta));
  for(const {row,f,r}of march){
    if(!orderMove(f,p.target,false,true,r.path)){jointWithdraw(p,'Güncel askerî geçiş izni yok');return;}
    row.eta=r.eta;row.depart=G.day+eta-r.eta;f.jointHoldUntil=row.depart;
  }
  p.state='march';p.launched=G.day;p.reason='Saldırıya hazırlanıyor; varışlar eşgüdümlü';
}
function jointAuto(){
  const l=G.jointOps,seen=new Set();let created=0;
  for(const front of G.warLedger?.fronts||[]){
    if(front.ended!==null||!warLedgerPair(...front.sides))continue;
    for(let i=0;i<2;i++){
      const sponsor=front.sides[i],role=front.roles[i],enemy=front.sides[1-i],key=front.campaign+':'+role;
      if(seen.has(key)||!G.emps[sponsor].ai)continue;
      const ctx=jointContext(front.campaign,role,sponsor,enemy);if(!ctx)continue;seen.add(key);
      if(l.cooldowns[key]>G.day||l.plans.some(p=>jointActive(p)&&p.campaign===front.campaign&&p.role===role))continue;
      const e=G.emps[sponsor];
      const defensive=aiKnownSystems(e).filter(s=>ctx.members.includes(aiKnownSystem(e,s).owner)&&aiObservedThreat(e,s.id,s.id===e.home||s.planets.some(p=>p.col&&p.owner===e.id))>0)
        .sort((a,b)=>(b.id===e.home?1:0)-(a.id===e.home?1:0)||aiObservedThreat(e,b.id)-aiObservedThreat(e,a.id)||a.id-b.id);
      const target=defensive[0]||aiKnownSystems(e,enemy).sort((a,b)=>
        ((e.wg?.[enemy]?.targets||[]).includes(b.id)?1:0)-((e.wg?.[enemy]?.targets||[]).includes(a.id)?1:0)||
        dist(G.sys[e.home]||a,a)-dist(G.sys[e.home]||b,b)||a.id-b.id)[0];
      if(!target){l.cooldowns[key]=G.day+90;continue;}
      const r=jointCreate(ctx,defensive.length?'defend':'capture',target.id);
      if(!r.ok)l.cooldowns[key]=G.day+90;
      else if(++created>=4)return;
    }
  }
}
/* Validity is cheap and runs before movement. Route/galaxy work is bounded to
   five-day checks, new automatic plans to once per month; no frame planner. */
function jointTick(){
  const l=G.jointOps;if(!l)return;
  for(const p of l.plans)if(jointActive(p)){const bad=jointValid(p);if(bad)jointClose(p,bad==='complete'?'done':'cancelled',bad==='complete'?'Görev tamamlandı':bad);}
  if(G.day<l.nextCheck)return;l.nextCheck=G.day+5;
  const cache=new Map();for(const p of l.plans)if(jointActive(p))jointAdvance(p,cache);
  if(G.day>=l.nextAuto){l.nextAuto=G.day+30;jointAuto();}
  const closed=l.plans.filter(p=>!jointActive(p)).slice(-24);l.plans=l.plans.filter(jointActive).concat(closed);
  for(const key of Object.keys(l.cooldowns))if(l.cooldowns[key]<G.day-360)delete l.cooldowns[key];
}
function restoreJoint(raw){
  if(raw===undefined||raw===null){G.jointOps=jointEmpty();for(const f of G.fleets){delete f.jointPlan;delete f.jointHoldUntil;}return;}
  const fail=()=>{throw Error('Geçersiz ortak sefer kaydı');};
  if(raw.v!==1||!Number.isSafeInteger(raw.next)||raw.next<1||!Number.isFinite(raw.nextCheck)||!Number.isFinite(raw.nextAuto)||
    !Array.isArray(raw.plans)||raw.plans.length>32||!raw.cooldowns||typeof raw.cooldowns!=='object'||Array.isArray(raw.cooldowns))fail();
  const ids=new Set(),assigned=new Set();
  for(const v of Object.values(raw.cooldowns))if(!Number.isFinite(v)||v<0)fail();
  for(const p of raw.plans){
    if(!Number.isSafeInteger(p.id)||p.id<1||p.id>=raw.next||ids.has(p.id)||!['capture','defend','follow'].includes(p.kind)||
      !['gather','march','defend','done','cancelled'].includes(p.state)||!Number.isSafeInteger(p.campaign)||![0,1].includes(p.role)||
      !G.emps[p.sponsor]||!G.emps[p.enemy]||!G.sys[p.target]||!G.sys[p.rally]||!Array.isArray(p.members)||p.members.length<(jointActive(p)?2:1)||
      new Set(p.members).size!==p.members.length||p.members.some(id=>!Number.isInteger(id)||!G.emps[id])||!p.members.includes(p.sponsor)||
      !p.bindings||!p.responses||!Array.isArray(p.fleets)||p.fleets.length>24||!Number.isInteger(p.replans)||p.replans<0||p.replans>3||
      ![p.created,p.deadline,p.expires,p.need,p.power].every(v=>Number.isFinite(v)&&v>=0)||
      p.requester!==null&&p.requester!==0||p.kind==='follow'&&!Number.isSafeInteger(p.anchor))fail();
    ids.add(p.id);
    for(const id of p.members){const b=p.bindings[id];if(!b||!['self','fed','ally','vassal','promise'].includes(b.kind)||b.kind==='fed'&&!Number.isSafeInteger(b.id)||b.kind==='promise'&&(!Number.isSafeInteger(b.enemy)||!Number.isSafeInteger(b.campaign)))fail();}
    for(const r of p.fleets){
      if(!Number.isSafeInteger(r.id)||!p.members.includes(r.owner)||!G.emps[r.owner].ai||
        ![r.gatherEta,r.eta].every(v=>Number.isFinite(v)&&v>=0)||r.depart!==undefined&&!Number.isFinite(r.depart)||
        r.arrival!==undefined&&!Number.isFinite(r.arrival))fail();
      if(jointActive(p)){if(assigned.has(r.id))fail();assigned.add(r.id);}
    }
  }
  G.jointOps=JSON.parse(JSON.stringify(raw));
  for(const f of G.fleets)if(f.jointPlan!==undefined){
    const p=G.jointOps.plans.find(p=>p.id===f.jointPlan&&jointActive(p)&&p.fleets.some(r=>r.id===f.id&&r.owner===f.e));
    if(!p){jointStop(f);continue;}
    if(f.jointHoldUntil!==undefined&&!Number.isFinite(f.jointHoldUntil))fail();
  }
  for(const p of G.jointOps.plans)if(jointActive(p)){
    for(const r of p.fleets){const f=G.fleets.find(f=>f.id===r.id&&f.e===r.owner);if(f&&f.jointPlan!==p.id)fail();}
    const bad=jointValid(p);if(bad)jointClose(p,bad==='complete'?'done':'cancelled',bad==='complete'?'Görev tamamlandı':bad);
  }
}
/* Read-only, observer-filtered projection. Hidden fleets contribute neither
   exact locations, power, names nor ETA to the player panel. */
function jointView(e){
  const ctx=aiView(e).ctx;
  return (G.jointOps?.plans||[]).filter(p=>p.members.includes(e.id)).slice(-8).map(p=>({
    id:p.id,kind:p.kind,state:p.state,reason:p.reason,requester:p.requester,
    target:G.sys[p.target]?.seen.includes(e.id)?p.target:null,rally:G.sys[p.rally]?.seen.includes(e.id)?p.rally:null,
    members:p.members.filter(id=>id===e.id||e.contact[id]),
    responses:Object.fromEntries(Object.entries(p.responses).filter(([id])=>+id===e.id||e.contact[id])),
    fleets:p.fleets.flatMap(row=>{const f=G.fleets.find(f=>f.id===row.id&&f.e===row.owner&&f.ships.length);
      if(!f||f.e!==e.id&&!ctx.visible.has(jointAt(f)))return [];
      return [{id:f.id,owner:f.e,name:f.name||'Filo',at:jointAt(f),waiting:(f.jointHoldUntil||0)>G.day||p.state==='gather'&&!f.mv&&!f.path.length,
        eta:f.e===e.id?Math.max(0,(row.depart||G.day)-G.day)+(row.eta||0):null}];})
  }));
}

/* ---------------------------------------------------------------
   Kişilik profili: ırk + etik + civic'ten türetilir.
   AI artık kendi ideolojisine göre farklı oynar.
   --------------------------------------------------------------- */
function aiProfile(e){
  if (e._prof) return e._prof;
  const r = RACES[e.race], et = e.ethics || {};
  /* Gizli mizaç profili doğrudan büker: kalıtım + ideoloji */
  const P = (typeof personaOf === 'function') ? personaOf(e) : null;
  const pw = P ? P.warBias : 0;
  const p = {
    war:  clamp(r.agr + pw + (et.mil||0)*.10 + (hasCivic(e,'blood')?.25:0) + (hasCivic(e,'warFury')?.15:0), 0, 1.4),
    exp:  clamp(r.exp + (et.aut||0)*.04, .2, 1.3),
    sci:  clamp((r.win==='bilim'?.9:.5) + (et.mat||0)*.08 + (hasCivic(e,'streak2')?.2:0), .2, 1.2),
    eco:  clamp((r.win==='ekonomi'?.9:.5) + (hasCivic(e,'trade')?.25:0), .2, 1.2),
    dip:  clamp(r.dip - pw*.5 - (et.mil||0)*.08 + (hasCivic(e,'allyCheap')?.25:0) - (false?1:0), 0, 1.2),
    turtle: clamp((hasCivic(e,'fortress')?.6:.2) - (et.mil||0)*.05, 0, 1)
  };
  // 96E: use existing planner weights; no free ongoing production bonuses.
  const bias={kalinti:{sci:.18},kapali:{turtle:.25,dip:-.18,exp:-.10},
   kusatilmis:{turtle:.22,war:.10},son_umut:{eco:.25,war:-.15,turtle:.12},
   altin_cag:{sci:.10,turtle:.12,eco:.10},golgeden:{dip:-.08,sci:.10},
   gocebe:{exp:.25,eco:.15,sci:.08}}[e.origin];
  if(bias)for(const [key,value]of Object.entries(bias))p[key]=clamp(p[key]+value,0,key==='turtle'?1:1.4);
  // Identity changes planner preferences, never the paid production multipliers.
  const mods=e.mods||{},ph=physioOf(e);
  p.war=clamp(p.war+(mods.dmgMul||0)*.18+(mods.rofMul||0)*.15-(mods.warTuk||0)*.25,0,1.4);
  p.sci=clamp(p.sci+(mods.araMul||0)*.35,0,1.4);
  p.eco=clamp(p.eco+((mods.minMul||0)+(mods.eneMul||0))*.20+(hasCivic(e,'logistics')?.08:0),0,1.4);
  p.dip=clamp(p.dip+(mods.dipMul||0)*.18+(et.ahl||0)*.025,0,1.4);
  p.turtle=clamp(p.turtle+(mods.hullMul||0)*.18+(ph.groundArmor||0)*.3+(mods.warTuk||0)*.2,0,1);
  p.spy=clamp(.25+(hasCivic(e,'shadow')?.5:0)+Math.max(0,-(et.ahl||0))*.12-Math.max(0,mods.opCost||0)*.3,0,1.4);
  e._prof = p;
  return p;
}
/* Bir sistemin AI için tehdit skoru: yakındaki düşman filo gücü */
function threatAt(e,sysId){return aiObservedThreat(e,sysId);}
/* Filonun menzil dengesi — AI dengeli filo kursun diye */
function fleetRangeMix(e){
  const mix = {1:0, 2:0, 3:0};
  for (const f of G.fleets){
    if (f.e !== e.id) continue;
    for (const sh of f.ships){
      const rg = SHIPS[sh.c].rng;
      if (rg) mix[rg] = (mix[rg]||0) + 1;
    }
  }
  return mix;
}

/* ---------------------------------------------------------------
   VAHŞİ TARAF — korsan yuvaları ve uzay canavarları
   --------------------------------------------------------------- */
function wildTurn(e){
  // yuvalar düzenli olarak akıncı üretir
  for (const nid of (G.cfg.pirates===false?[]:(G.nests || []))){
    const sy = G.sys[nid];
    if (!sy || !sy.nest) continue;
    sy.nest.timer -= 30;
    if (sy.nest.timer > 0) continue;
    sy.nest.timer = 130 + Math.floor(rnd()*140);
    const here = G.fleets.filter(f => f.e === e.id && f.sys === nid);
    if (here.length > 3) continue;
    const tier = 1 + Math.floor(G.year - 2210) / 12;
    const ships = [{c:'kor'},{c:'kor'}];
    if (tier > 1.6) ships.push({c:'muh'});
    if (tier > 2.6) ships.push({c:'muh'}, {c:'kru'});
    newFleet(e, nid, ships, 'Korsan Akıncısı');
  }

  // seyrek olarak bir uzay canavarı doğar
  G.monsterAt = G.monsterAt || 0;
  if (G.year > 2215 && G.day - G.monsterAt > 1800 && rnd() < .05){
    const wildSys = G.sys.filter(sy => sy.owner < 0);
    if (wildSys.length){
      const sy = wildSys[Math.floor(rnd()*wildSys.length)];
      const f = newFleet(e, sy.id, [{c:'zir'},{c:'kru'},{c:'kru'}], 'Yırtıcı');
      f.monster = true;
      G.monsterAt = G.day;
      if (sy.seen.includes(0)) say('Uzayda devasa bir yırtıcı belirdi — ' + sy.name, 'war');
    }
  }

  // akıncılar en yakın zayıf koloniye saldırır, canavarlar rastgele dolaşır
  for (const f of G.fleets){
    if (f.e !== e.id || f.combat || f.path.length || f.mv || f.sys < 0) continue;
    if (G.cfg.pirates===false&&!f.monster) continue;
    if (f.name === 'Korsan Muhafızı') continue;          // yuvayı bekler
    const from = f.sys;
    if (f.monster){
      const opts = G.sys[from].lanes;
      if (opts.length) orderMove(f, opts[Math.floor(rnd()*opts.length)]);
      continue;
    }
    const targets = G.sys.filter(sy => sy.owner >= 0 && !G.emps[sy.owner].wild);
    if (!targets.length) continue;
    const myPow = fleetPower(f);
    targets.sort((a,b)=>{
      const da = dist(G.sys[from], a) + sysDefense(a)*1.4;
      const db = dist(G.sys[from], b) + sysDefense(b)*1.4;
      return da - db;
    });
    const tgt = targets.find(sy => sysDefense(sy) < myPow * .9) || targets[0];
    if (tgt) orderMove(f, tgt.id);
  }
}

/* Kriz filoları: en yakın kolonili sisteme acımasızca yürür */
/* ═══════════════════════════════════════════════════════════════════
   FAZ 68 — SÜRÜ HEDEF ÖNCELİKLENDİRMESİ
   Hiçlik Sürüsü eskiden yalnız EN YAKIN kolonili sisteme
   gidiyordu — kör bir dalga gibi. Artık stratejik: galaktik
   geçitler lojistik ağın düğüm noktası olduğu için önce onları
   koparıyor. Geçit düşünce galaksinin yarısı tedariksiz kalıyor.

   Puanlama: mesafe cezası + hedef değeri. Değer sıralaması
     geçit (900) > tersane (260) > nüfus (pop×8) > koloni (60)
   Mesafe hâlâ ağır basıyor ki sürü galaksinin öbür ucuna
   ışınlanmasın; ama eşit mesafede geçit her zaman kazanır.
   ═══════════════════════════════════════════════════════════════════ */
/* ÖLÇÜM: ilk denemede ceza `d * 1.15` idi ve galaksi mesafeleri
   1000–2000 BİRİM olduğu için 900 puanlık geçit önceliği tamamen
   eziliyordu (geçitli sistem hâlâ 3. sıradaydı). Mesafe artık
   GALAKSİ GENİŞLİĞİNE NORMALİZE ediliyor: bir uçtan öbürüne
   gitmek ~SWARM_DIST_PEN ceza. Böylece iki terim aynı ölçekte. */
const SWARM_GATE_PRIO = 900;   // geçit önceliği
const SWARM_DIST_PEN  = 780;   // galaksiyi baştan sona geçme cezası

function swarmTargetScore(f, sy){
  let deger = 60;                                    // kolonili sistem tabanı
  /* Geçit: lojistik düğümü — sürünün baş hedefi */
  if (sy.built && sy.built.kapi !== undefined) deger += SWARM_GATE_PRIO;
  /* Tersane: yeni filo üretimini kaynağında kes */
  if (typeof yardCount === 'function') deger += yardCount(sy) * 260;
  /* Nüfus: yemek */
  for (const pl of sy.planets)
    if (pl.col) deger += (pl.col.pop || 0) * 8;
  /* Kalkanlı gezegen daha zor lokma */
  for (const pl of sy.planets)
    if (pl.col && pl.shield > 0) deger -= pl.shield * 1.5;
  const d = dist(G.sys[f.sys], sy);
  const olcek = Math.max(1, Math.hypot(G.W || 4000, G.H || 4000));
  return deger - (d / olcek) * SWARM_DIST_PEN;
}

function crisisFleetTurn(e){
  for (const f of G.fleets){
    if (f.e !== e.id || f.combat || f.path.length || f.mv || f.sys < 0) continue;
    const targets = G.sys.filter(sy => sy.owner >= 0 && !G.emps[sy.owner].wild &&
                                       sy.planets.some(p => p.col));
    if (!targets.length) continue;
    /* Puanla, en iyi üçten birini seç — öngörülemezlik korunur */
    const puanli = targets.map(sy => ({sy, p: swarmTargetScore(f, sy)}))
                          .sort((a, b) => b.p - a.p);
    const pick2 = puanli[Math.floor(rnd() * Math.min(3, puanli.length))].sy;
    orderMove(f, pick2.id);
  }
}

/* 86D: görev seçimi deterministik; mevcut elçiyi her ay yeniden atayıp
   kıdemini silmez. Yerleştirme olasılığı ve hedef sıralaması korunur. */
function aiEnvoyTask(e,o){
  if (G.emps.some(x=>e.war[x.id]&&aiKnownWar(e,o,x))) return 'guvenlik';
  if ((e.rel[o.id]||0)<20) return 'yakinlasma';
  const ours=ownLuxury(e), theirs=intelOf(e,o.id)>=2?ownLuxury(o):{};
  if ((e.pact&&e.pact[o.id]) || LUX_KEYS.some(k=>theirs[k]&&!ours[k])) return 'ticaret';
  return e.ally[o.id] ? 'guvenlik' : 'yakinlasma';
}
function aiEnvoyTurn(e,prof){
  if (envoysUsed(e)>=envoyCap(e)) return;
  const cands=G.emps.filter(o=>envoyGate(e,o.id).ok&&!envoyRecord(e,o.id));
  if (!cands.length) return;
  const ours=ownLuxury(e);
  cands.sort((a,b)=>{
    const la=LUX_KEYS.filter(k=>(intelOf(e,a.id)>=2?ownLuxury(a):{})[k]&&!ours[k]).length;
    const lb=LUX_KEYS.filter(k=>(intelOf(e,b.id)>=2?ownLuxury(b):{})[k]&&!ours[k]).length;
    return (lb*20+(e.rel[b.id]||0))-(la*20+(e.rel[a.id]||0));
  });
  if (rnd()<.4+prof.dip*.4) setEnvoyTask(e,cands[0].id,aiEnvoyTask(e,cands[0]));
}
/* 93D.1: ücretli askerî siparişleri mevcut 93C sınıf şablonlarına bağlar. */
function aiFleetTemplate(e,f){
  const design=['kor','muh','kru','zir','esk'].filter(c=>shipBuildAccess(e,c).ok).join(':')+':'+(aiProfile(e).war>.8);
  if(f.composition&&(!f.composition.aiDesign||f.composition.aiDesign===design))return;
  const target=Math.min(FLEET_SOFT_CAP,Math.max(f.ships.length,f.capTarget||FLEET_SOFT_CAP));
  const counts={};for(const sh of f.ships)counts[sh.c]=(counts[sh.c]||0)+1;
  const mix=(aiProfile(e).war>.8?['kor','muh','kru','zir','muh','zir','esk']:['kor','muh','kor','kru','muh','zir','esk']).filter(c=>shipBuildAccess(e,c).ok);
  for(let n=f.ships.length;n<target;n++){const c=mix[n%mix.length];counts[c]=(counts[c]||0)+1;}
  setFleetTemplate(e,f,counts,true);
  if(f.composition)f.composition.aiDesign=design;
}
function aiQueueMilitaryShip(e,yard,cls,policy){
  if(!policy&&!aiShipPurchaseSustainable(e,cls))return false;
  const candidates=G.fleets.filter(f=>f.e===e.id && f.ships.length &&
    f.ships.every(sh=>SHIPS[sh.c] && SHIPS[sh.c].rol==='sav' && !SHIPS[sh.c].crisisOnly) &&
    !f.federal && !f.guardLocked && !f.retreating && !hasShipment(f));
  candidates.sort((a,b)=>a.id-b.id);
  for(const f of candidates){
    aiFleetTemplate(e,f);
    if(!f.composition || !f.composition.auto)continue;
    const status=fleetCompositionStatus(e,f);
    if(!status.ok || (policy&&!status.rows.some(r=>r.cls===cls&&r.missing>0)))continue;
    // One order inside the existing monthly military budget; no second AI spending loop.
    const result=reinforceFleet(e,f,{limit:1,reserve:policy?policy.reserve:(e.megaReserve||0)+(e.colossusReserve||0),...(policy?{cls,maxWait:policy.maxWait}:{})});
    if(result.ok)return true;
  }
  // Legacy calls wait for template completion; the bounded AI policy may expand independently when delivery is blocked.
  if(!policy && candidates.some(f=>f.composition && fleetCompositionStatus(e,f).missing>0))return false;
  return queueShip(e,yard,cls);
}

/* 96H.9: the army must be bought while the campaign still prepares. Once the
   fleet is deployed its upkeep consumes the wartime energy runway that every
   hull purchase needs, so a siege never receives an army. Invasion intent is
   the campaign's own known colonised enemy target, or an actual siege seen
   through the empire's own fleet with aiArmyTick's tests (shield at most 55,
   power at least 80% of the system defence). Read-only. */
function aiInvasionTarget(e){
 const c=e.aiCampaign,t=c&&c.until>G.day&&['build','gather','fund','attack'].includes(c.phase)?G.sys[c.target]:null,r=aiKnownSystem(e,t);
 if(r&&r.colonies>0&&e.war[r.owner])return t;
 for(const sys of G.sys){
  let war=0;for(const f of G.fleets)if(f.e===e.id&&f.sys===sys.id&&!f.mv&&f.ships.length&&isArmed(f))war+=fleetPower(f);
  if(!war||war<(sys.def||0)*.8)continue;
  if(sys.planets.some(pl=>pl.col&&pl.owner>=0&&pl.owner!==e.id&&e.war[pl.owner]&&(pl.col.shield||0)<=55))return sys;
 }
 return null;
}
/* 93D.1: physical hulls, paid pending jobs, upkeep and bounded monthly budget. */
function aiShipInventory(e){
 const counts={},pending={},yards=[];
 let queuedUse=0,queuedEnergy=0,queuedAlloy=0,combatUsage=0;
 for(const f of G.fleets)if(f.e===e.id&&!f.federal)for(const sh of f.ships){counts[sh.c]=(counts[sh.c]||0)+1;if(SHIPS[sh.c]?.rol==='sav')combatUsage+=SHIPS[sh.c].sz;}
 for(const s of G.sys)if(shipyardOwner(s)===e.id){
  if(hasYard(s))yards.push(s);
  for(const q of s.queue)if(q.e===e.id&&SHIPS[q.cls]){
   pending[q.cls]=(pending[q.cls]||0)+1;if(SHIPS[q.cls].rol==='sav')combatUsage+=SHIPS[q.cls].sz;queuedUse+=SHIPS[q.cls].sz;queuedEnergy+=SHIPS[q.cls].up;queuedAlloy+=SHIPS[q.cls].upA||0;
  }
 }
 return {counts,pending,yards,combatUsage,usage:fleetUsage(e)+queuedUse,queuedEnergy,queuedAlloy};
}
function aiShipProduction(e,my,prof){
 const month=G.year*12+G.month;
 if(e.aiShipPlan&&e.aiShipPlan.month===month)return;
 const old=e.aiShipPlan||{},state=e.aiShipPlan={month,nextScience:Number.isFinite(old.nextScience)?clamp(old.nextScience,0,G.day+360):0,scienceLossStreak:clamp(Math.floor(old.scienceLossStreak||0),0,2),scienceIssued:old.scienceIssued===true,reasons:[]};
 const note=k=>{if(!state.reasons.includes(k))state.reasons.push(k);};
 let inv=aiShipInventory(e);
 const yards=inv.yards.filter(s=>!(s.yardLock>(G.memAge||0)));
 if(!yards.length){note('no-usable-yard');return;}
 const visibleDanger=my.some(s=>aiObservedThreat(e,s.id,false)>0);
 const war=visibleDanger||Object.keys(e.war||{}).some(id=>e.war[id]&&G.emps[id]&&!G.emps[id].dead&&!G.emps[id].wild);
 const plan=aiEconomyPlan(e),commitment={...plan.committed},recovery=aiRecoveryInvestment(e,plan);
 if(recovery)for(const [r,v]of Object.entries(recovery.cost))commitment[r]=(commitment[r]||0)+v;
 const threat=G.emps.some(o=>o!==e&&!o.dead&&!o.wild&&e.contact[o.id]&&!e.ally[o.id]&&(e.rel[o.id]||0)<-40);
 const underDefended=inv.combatUsage<e.cap*.35&&!plan.critical;
 const reserve=(e.megaReserve||0)+(e.colossusReserve||0)+(commitment.ala||0)+aiCultureAlloy(e,plan,inv)+Math.max(war?12:24,Math.min(120,Math.max(0,e.inc.ala||0)*(war?1:underDefended?.75:2)));
 let budget=Math.max(0,Math.min((e.res.ala||0)-reserve,Math.max(0,e.inc.ala||0)*(war?5:3)+(e.res.ala||0)*(war?.25:.15)));
 // 96C.1: low income must not permanently strand one affordable basic hull.
 // Payment, reserve, projected upkeep, research and capacity still gate buy().
 if(underDefended&&!plan.critical&&inv.combatUsage===0&&(e.inc.ala||0)<=0&&old.reasons?.includes('alloy-budget-reserve'))budget=Math.max(budget,Math.min(Math.max(0,(e.res.ala||0)-reserve),shipCost(e,'kor').ala||0));
 const limit=Math.min(war?10:6,Math.max(1,yards.reduce((n,s)=>n+yardCount(s),0)*(war?3:2)));
 let orders=0,armyHold=0;
 const preparing=e.aiStrategy?.plan?.stage==='arm'&&!plan.critical;
 const target=Math.max(0,e.cap*(preparing?.8:war?.90:threat?.80:clamp(.50+prof.war*.18,.5,.76)));
 const upkeep=Math.max(.1,1+(e.mods.upMul||0));
 const energyUpkeep=upkeep*(hasCivic(e,'mobilize')&&!Object.values(e.war||{}).some(Boolean)?2:1);
 function can(cls){
  if(!shipBuildAccess(e,cls).ok)return false;
  const d=SHIPS[cls],c=shipCost(e,cls);
  if(inv.usage+d.sz>e.cap*(war?1:.92)){note('projected-capacity');return false;}
  // Every accepted hull is already paid and queued. Re-read that common
  // forecast so new hull upkeep cannot be combined with a stale building plan.
  const current=aiEconomyPlan(e);
  const net=Math.min((e.inc.ene||0)-(inv.queuedEnergy+d.up)*energyUpkeep,current.rows.ene.net-d.up*energyUpkeep);
  if((!war&&d.up>0&&net<2)||e.crisis||(net<0&&(e.res.ene||0)<Math.max(100,-net*(war?12:24)))){note('energy-runway');return false;}
  const alloyNet=Math.min((e.inc.ala||0)-(inv.queuedAlloy+(d.upA||0))*upkeep,current.rows.ala.net-(d.upA||0)*upkeep);
  if(alloyNet<0&&(e.res.ala||0)-(c.ala||0)<-alloyNet*18){note('alloy-upkeep');return false;}
  if((c.ala||0)>budget||(e.res.ala||0)-(c.ala||0)<reserve+(cls==='ord'?0:armyHold)){note('alloy-budget-reserve');return false;}
  if(!war&&current.rows.tuk.net<0&&current.rows.tuk.months<6){note('consumer-runway');return false;}
  if(!Object.entries(c).every(([r,v])=>e.res[r]-(r==='ala'?0:commitment[r]||0)>=v)){note('resource-cost');return false;}
  if(!aiShipPurchaseSustainable(e,cls,current,recovery?.cost||{},visibleDanger)){note('post-purchase-runway');return false;}
  return true;
 }
 function buy(cls,military=false){
  if(orders>=limit||!can(cls))return false;
  const yard=yards.map(s=>({s,wait:Math.min(...yardCompletionSlots(e,s))})).filter(x=>x.wait<=45).sort((a,b)=>a.wait-b.wait||a.s.id-b.s.id)[0];
  if(!yard){note('yard-backlog');return false;}
  const before=e.res.ala;
  const ok=military?aiQueueMilitaryShip(e,yard.s,cls,{reserve:Math.max(reserve,e.res.ala-budget),maxWait:45}):queueShip(e,yard.s,cls);
  if(!ok){note('delivery-or-template');return false;}
  budget-=Math.max(0,before-e.res.ala);orders++;inv=aiShipInventory(e);return true;
 }
 // A 70-alloy army never fits after cheaper warships drain each war month's
 // alloy. With invasion intent and no army, try it first; if only its alloy
 // price is missing, that price is a derived reservation (as in
 // aiRecoveryInvestment), never a grant. Other failing gates change nothing.
 if(war&&!(inv.counts.ord||0)&&!(inv.pending.ord||0)&&shipBuildAccess(e,'ord').ok&&aiInvasionTarget(e)){
  const seen=state.reasons;state.reasons=[];const bought=buy('ord'),why=state.reasons;
  state.reasons=seen.concat(why.filter(k=>!seen.includes(k)));
  if(!bought&&why.length===1&&why[0]==='alloy-budget-reserve')armyHold=shipCost(e,'ord').ala||0;
 }
 const classes=['zir','kru','muh','kor','esk'].filter(c=>shipBuildAccess(e,c).ok);
 for(let i=0;i<limit;i++){
  if(inv.combatUsage>=target){note('deterrence-target');break;}
  const weights={esk:2,kor:prof.war>.8?3:4,muh:3,kru:2,zir:prof.war>.8?2:1};
  const needed=new Set();
  for(const f of G.fleets)if(f.e===e.id&&f.composition&&f.composition.auto&&!hasShipment(f)){const status=fleetCompositionStatus(e,f);for(const r of status.rows||[])if(r.missing&&r.buildable)needed.add(r.cls);}
  const ranked=classes.slice().sort((a,b)=>Number(needed.has(b))-Number(needed.has(a))||((inv.counts[a]||0)+(inv.pending[a]||0))/weights[a]-((inv.counts[b]||0)+(inv.pending[b]||0))/weights[b]||SHIPS[b].sz-SHIPS[a].sz);
  if(!ranked.some(c=>buy(c,true)))break;
  if(orders>=Math.max(1,limit-1))break;
 }
 const count=c=>(inv.counts[c]||0)+(inv.pending[c]||0);
 const targets=colonizeTargets(e),wantCol=Math.min(e.colonies.length<6?3:2,targets.length);
 if(count('kol')<wantCol&&targets.slice(0,5).some(t=>aiColonyReady(e,G.sys[t.s],G.sys[t.s].planets[t.p],{purchase:true})))buy('kol');
 const unexplored=G.sys.some(s=>!s.surv.includes(e.id));
 if(count('bil')<2&&unexplored){
  if(G.day>=state.nextScience){const lostAll=count('bil')===0&&state.scienceIssued;if(buy('bil')){state.scienceLossStreak=lostAll?Math.min(2,state.scienceLossStreak+1):state.scienceLossStreak;state.scienceIssued=true;state.nextScience=G.day+120*(1+state.scienceLossStreak);}}
  else note('science-renewal-cooldown');
 }else {if(count('bil')>=2)state.scienceLossStreak=0;note('science-covered');}
 const wantArmy=war?Math.min(5,2+Math.round(prof.war*2)):Math.min(2,1+Math.floor(e.colonies.length/4));
 if(count('ord')<wantArmy)buy('ord');
 if(orders===0&&typeof aiColossusProduction==='function'){
  const yard=yards.find(s=>s.queue.length<Math.max(2,yardCount(s)));
  if(yard&&inv.usage+SHIPS.col_s.sz<=e.cap&&(e.inc.ene||0)>SHIPS.col_s.up*energyUpkeep+inv.queuedEnergy*energyUpkeep)aiColossusProduction(e,yard,prof);
 }
 if(!orders&&!state.reasons.length)note('no-unmet-need');
 for(const reason of state.reasons)AIDiagnostics.note('navy:'+reason,e,null,plan.policy);
}

function aiColossusProduction(e,yard,prof){
 if(!SHIPS.col_s || !shipBuildAccess(e,'col_s').ok)return;
 const canAfford=cls=>canBuildShip(e,cls);
      const varOlan = G.fleets.filter(f => f.e === e.id && f.ships.length &&
        typeof isColossus === 'function' && isColossus(f)).length;
      const kuyrukta = G.sys.reduce((n,s)=>n+s.queue.filter(q=>q.e===e.id&&q.cls==='col_s').length,0);
      /* ═══ ÖZEL COLOSSUS BÜTÜNÇESİ ═══
         Şartları sağlayan AI, alaşım 1000'i geçince Colossus
         tamamlanana kadar biriktirmeye başlar: normal gemi üretimi
         o payı harcayamaz. */
      const P0 = (typeof personaOf === 'function') ? personaOf(e) : null;
      const agresif0 = (P0 && P0.n === 'Militarist') || prof.war > .72;
      if (!varOlan && agresif0 && (e.res.ala || 0) > 1000){
        e.colossusReserve = SHIPS.col_s.cost.ala;
      } else if (varOlan){
        e.colossusReserve = 0;
      }
      /* FAZ 32: yasak varsa AI hiç denemez */
      const yasakVar = (typeof councilExists === 'function' && councilExists() &&
        G.council.laws.colYasak && typeof inCouncil === 'function' && inCouncil(e));
      if (!yasakVar && !varOlan && !kuyrukta && canAfford('col_s') &&
          /* FAZ 26: eşikler gevşetildi — 3000/4500 hiç tetiklenmiyordu
             (6 tohumda 0 üretim). Geç oyunda ulaşılabilir seviye. */
          (e.res.ala || 0) > 2000 && (e.res.min || 0) > 2500 &&
          (e.inc.ala || 0) > 80){
        const P = (typeof personaOf === 'function') ? personaOf(e) : null;
        const agresif = (P && P.n === 'Militarist') || prof.war > .72;
        /* ═══ FAZ 28: BAŞ DÜŞMAN SEÇİMİ ═══
           ÖLÇÜM: 60 yıl sonunda Vorrak Klan Birliği yedi koşulun
           altısını sağlıyordu (tekno ✓ alaşım 65197 ✓ mineral 144239 ✓
           gelir 133 ✓ savaşta ✓ militarist ✓) ve tek engel kin ≥45'ti.
           Sorun: grudgeOf yalnız SOMUT ZARAR anılarını (ihanet,
           sabotaj, sistem kaybı) sayıyor; uzun süren bir savaş tek
           başına kin üretmiyor ve savaştaki AI'ların kini 0 kalıyor.
           Çözüm: düşmanlık ölçütü kin YERİNE savaş ağırlığı +
           tehdit + kin bileşimi. */
        /* ÖLÇÜM (Faz 28): 60. yılda AI'lar arasında savaş kalmıyor;
           e.war bayrağı yalnız KORSANLARLA dolu. "Savaşta ol" koşulu
           bu yüzden hiç sağlanmıyordu. Artık düşman aranırken savaş
           şartı yerine SOĞUK DÜŞMANLIK da sayılıyor: kin, kötü
           ilişki, galaktik tehdit. Colossus caydırıcı bir silahtır;
           savaş çıkmadan da inşa edilebilir. */
        let basDusman = null, enSkor = 0;
        for (const o of G.emps){
          if (o.dead || o.wild || o.id === e.id) continue;
          if (!e.contact[o.id]) continue;
          if (e.ally && e.ally[o.id]) continue;
          const savasVar = !!e.war[o.id];
          const dusmanlik = savasVar || (e.rel[o.id] || 0) < -25 ||
                            (typeof grudgeOf === 'function' && grudgeOf(e, o.id) > 20);
          if (!dusmanlik) continue;
          const kin = (typeof grudgeOf === 'function') ? grudgeOf(e, o.id) : 0;
          /* Savaş ne kadar uzun sürdüyse o kadar köklü düşmanlık */
          const yorgun = (typeof exhOf === 'function') ? exhOf(e, o.id) : 0;
          /* Güçlü düşman daha çok hak eder */
          const guc = clamp(aiKnownPower(e,o) / (totalPower(e) + 1), 0, 2.5);
          /* Kötü ilişki de düşmanlık ölçüsüdür; savaş varsa ağırlaşır */
          const soguk = Math.max(0, -(e.rel[o.id] || 0)) * .45;
          const skor = (kin + yorgun * .8 + guc * 25 +
                        (o.threat ? o.threat * .3 : 0) + soguk) * (savasVar ? 1.4 : 1);
          if (skor > enSkor){ enSkor = skor; basDusman = o; }
        }
        if (agresif && basDusman && enSkor >= 45 && rnd() < .10){
          if(aiShipPurchaseSustainable(e,'col_s')&&queueShip(e, yard, 'col_s'))e.colossusTarget = basDusman.id;
        }
      }
    
}

function aiCivicActions(e){
 if(!e||!e.ai||e.dead||e.wild||e.crisisSide)return false;
 if(hasCivic(e,'throneship')){
  const throne=throneShipOf(e);
  if(!throne){const yard=G.sys.find(s=>canRebuildThrone(e,s).ok);if(yard){const q=rebuildThrone(e,yard);if(q.ok){e.aiCivicAction={kind:'throne-rebuild',day:G.day,system:yard.id};return true;}}}
 }
 if(!hasCivic(e,'devourer')||(e.hunger||0)<8||(e._devourAfter||0)>G.day)return false;
 e._devourAfter=G.day+180;
 const targets=[];
 for(const s of G.sys){if(s.owner!==e.id||!aiKnownSystem(e,s)||aiObservedThreat(e,s.id)>0)continue;
  for(const pl of s.planets){if(pl.col||pl.owner>=0||pl.devoured!==undefined||pl.shattered||pl.t==='enkaz'||pl.lux)continue;
   // Keep future colonies and assigned colony targets; consume barren worlds.
   if(PLANETS[pl.t]?.k==='hab'&&habOf(e,pl)>=35)continue;
   if(G.fleets.some(f=>f.e===e.id&&f.ord?.t==='kol'&&f.ord.s===s.id&&f.ord.p===pl.i))continue;
   targets.push({s,pl,ready:canDevour(e,s,pl).ok});
  }
 }
 targets.sort((a,b)=>Number(b.ready)-Number(a.ready)||(b.pl.sz||10)-(a.pl.sz||10)||a.s.id-b.s.id||a.pl.i-b.pl.i);
 const target=targets.find(t=>t.ready);
 if(target){const q=devourPlanet(e,target.s,target.pl);if(q.ok){e.aiCivicAction={kind:'devour',day:G.day,system:target.s.id,planet:target.pl.i,gain:q.kazanc};return true;}}
 if((e.hunger||0)>=20){const fleet=G.fleets.find(f=>f.e===e.id&&isArmed(f)&&!f.mv&&!f.combat&&!f.path.length&&!f.guardLocked&&!jointReserved(f)&&!hasShipment(f)&&!f.ships.some(s=>s.throne));
  if(fleet)for(const t of targets.slice(0,3))if(aiMove(e,fleet,t.s.id)){e.aiCivicAction={kind:'devour-route',day:G.day,system:t.s.id};return true;}
 }
 return false;
}
function aiColonyBuildingNeeds(e,sys,pl,prof,atWar,choose,observer=e,plan){
  const need = aiStrategicBuildingNeeds(e,sys,pl,observer,plan);
  if(e.aiStrategy?.goal==='war'&&(e.inc.ala||0)<30)need.push('dokum');
  const unhappy=(e.factions||[]).filter(x=>x.mood<35&&x.pow>=20).sort((a,b)=>a.mood-b.mood)[0];
  if(unhappy?.k==='bilim')need.push('lab');else if(unhappy?.k==='tuccar'&&(e.inc.ene||0)>6)need.push('liman');
  // kriz varsa her şeyin önüne geçer
  if (e.crisis === 'enerji') need.push('santral', 'santral');
  if (identityEatsFood(e) && e.crisis === 'yiyecek') need.push('ciftlik', 'ciftlik');
  if (identityEatsFood(e) && e.inc.yiy < 4) need.push('ciftlik');
  if (e.inc.ene < 6) need.push('santral');
  if (e.inc.min < 10) need.push('maden');
  // alaşım darboğazı: mineral yığılıyorsa mutlaka dökümhane kur
  /* ALAŞIM REFORMU: mineral fazlası artık dökümhaneyle alaşıma
     çevrilebiliyor. AI mineral biriktirip alaşımsız kalmamalı. */
  if (e.inc.ala < 4) need.push('dokum');
  if (e.res.min > 1500 && e.inc.ala < 25) need.unshift('dokum', 'dokum');
  if (e.res.min > 6000 && e.inc.ala < 60) need.unshift('dokum', 'dokum', 'dokum');
  if (e.res.ala < 150 && e.inc.ala < 20) need.unshift('dokum');
  /* Mineral dağı büyüyorsa sanayi odağına geç */
  if (e.res.min > 9000 && e.inc.ala < 80) need.unshift('dokum');
  if (e.inc.tuk < 1 || e.shortage) need.unshift('fabrika');
  if ((pl.col.b.liman||0) < (prof.eco > .7 ? 2 : 1)) need.push('liman');
  if(!e.crisis && e.inc.ene>8 && e.inc.min>15 && !e.shortage){
    for(const [key,b] of Object.entries(BUILDINGS))if(!b.materialV2&&b.tech&&e.techs[b.tech] && (!b.u||Object.entries(b.u).every(([res,v])=>(e.inc[res]||0)>v)) && !(pl.col.b[key]||0) && !colonyQueuedOf(pl.col,key))need.push(key);
  }
  // bilimci profiller laboratuvarı ciddiye alır, savaşçılar dökümhaneyi
  if (prof.sci > .7) need.push('lab', 'lab');
  else need.push(choose('science', () => rnd() < .35 + prof.sci*.40) ? 'lab' : 'maden');
  if (prof.war > .8 && e.inc.ala < 12) need.push('dokum');
  if (!hasYard(sys) && e.colonies.length > 1 && choose('yard', () => rnd()<.35)) need.unshift('tersane');
  if ((atWar||prof.turtle>.55) && choose('defense', () => threatAt(e, sys.id) > 0 && rnd() < .5 + prof.turtle*.4)) need.unshift('kale');
  return need;
}

function aiReplacementFirstBuilding(e,sys,pl,pick,prof,atWar,choices){
  // Apply only the slot and production change of a completed demolition.
  // Today's stocks and commitments still pay for the next order.
  const original=pl.col, b={...original.b}, inc={...e.inc};
  if(--b[pick.key]===0)delete b[pick.key];
  for(const r in pick.delta)inc[r]=(inc[r]||0)+pick.delta[r];
  const shadow={...e,inc,_trAt:-1,_trCache:null};
  const observed=AI_VIEW_CACHE.get(e);
  try{
    pl.col={...original,b};
    return aiWithPreservedPowerCache(()=>{
      const plan=aiEconomyPlan(shadow);
      const needs=aiColonyBuildingNeeds(shadow,sys,pl,prof,atWar,key=>choices[key],e,plan);
      return aiEconomicOrder(shadow,sys,pl,needs,e,plan,true);
    });
  }finally{
    pl.col=original;
    if(observed)AI_VIEW_CACHE.set(e,observed);else AI_VIEW_CACHE.delete(e);
  }
}
aiReplacementFirstBuilding=aiIncomeWindow(aiReplacementFirstBuilding);

function aiCanFinishReplacement(e,sys,pl,job){
  return aiWithPreservedPowerCache(()=>{
    const wanted=job.replacement.key, pick=aiDemolitionChoice(e,sys,pl,[wanted]);
    if(pick?.key!==job.key)return false;
    /* ÖZEL-MATERYAL-EKONOMİSİ.0 (12): özel materyal projesi ekonomik sıralamada yer almaz; elde ödeme (ayrılmış stok hariç)
       ve geçerli yer varsa tamamlanır (queueBuilding bedeli yeniden denetler). Kayıt alanı yok: binanın kendi bayrağı. */
    if(BUILDINGS[wanted]?.materialV2&&BUILDINGS[wanted].strategic)return !missingStock(e,buildingCost(e,wanted));
    const atWar=Object.values(e.war).some(Boolean);
    return aiReplacementFirstBuilding(e,sys,pl,pick,aiProfile(e),atWar,job.replacement.choices||{})===wanted;
  });
}

function aiUrgentReplacement(e,wanted,atWar,plan){
  if(atWar&&(wanted==='kale'||wanted==='tersane'||wanted==='dokum'&&e.aiStrategy?.goal==='war'))return true;
  const resource={santral:'ene',maden:'min',ciftlik:'yiy',dokum:'ala',fabrika:'tuk'}[wanted];
  if(!resource)return false;
  if(e.crisis==='enerji'&&resource==='ene'||e.crisis==='mineral'&&resource==='min'||
     e.crisis==='yiyecek'&&resource==='yiy'||e.shortage&&resource==='tuk')return true;
  const row=(plan||aiEconomyPlan(e)).rows[resource];
  return row.net<0&&row.months<6;
}

// Research and trade use the same visible extraction sites, with no partner stock read.
let STRATEGIC_AI_ENABLED=true;
function aiStrategicEconomyReady(e){
 return STRATEGIC_AI_ENABLED&&G.cfg.strategic&&e.ai&&e.id!==0&&!e.dead&&!e.wild&&!e.crisisSide&&
  !e.crisis&&!e.shortage&&e.res.ene>=160&&e.res.min+6*Math.max(0,e.inc?.min||0)>=320&&(e.inc.ene||0)>=0;   /* STRATEJİK-TALEP.1: stok + 6 aylık mineral geliri */
}
function aiStrategicNeed(e,key){
 const amount=strategicBatch(key);
 return Math.max(0,Math.ceil(amount-(e.res[key]||0)));
}
function aiStrategicSites(e,key){
 return e.colonies.map(c=>({s:G.sys[c.s],p:G.sys[c.s]?.planets[c.p]})).filter(x=>x.p?.owner===e.id&&x.p.col&&x.p.strategic===key);
}
function aiStrategicHabitat(e){
 /* HABITAT-KÜLTÜR-HAZIRLIK.0 D7: yeni habitat yalnız tek erişim kapısından (bugün kapalı); Aether'in habitatsız yolları aşağıda sürer. */
 if(!e.techs.t_habitat||!canBuildNewHabitat(e)||e.res.min<750||e.res.ala<240)return null;
 for(const id of new Set(e.colonies.map(c=>c.s))){
  const s=G.sys[id];
  if(s.owner!==e.id||s.cr>0||!s.surv.includes(e.id))continue;
  const p=s.planets.find(p=>p.strategic==='aet'&&canHabitat(e,s,p));
  if(p)return {s,p};
 }
 return null;
}
function aiStrategicSuppliers(e,key){
 const visible=aiView(e).ctx.visible,ids=new Set();
 for(const id of visible){
  const s=G.sys[id];
  if(!s.surv.includes(e.id)||s.cr>0)continue;
  for(const p of s.planets){
   const owner=G.emps[p.owner];
   if(owner?.ai&&owner!==e&&p.strategic===key&&p.col?.b?.[STRATEGIC[key].mine]&&!Commerce.pairGate(owner,e))ids.add(owner.id);
  }
  const orbit=STRATEGIC[key].orbit,owner=orbit?G.emps[s.built?.[orbit]]:null;
  if(owner?.ai&&owner!==e&&s.planets.some(p=>p.strategic===key&&!p.shattered)&&!Commerce.pairGate(owner,e))ids.add(owner.id);
 }
 // STRATEJİK-TALEP.1: satıcının geçerli ticari ilanı (Commerce.aiStrategicAnnounce); ilişki kapısı bugün yeniden denetlenir.
 for(const [k,v] of Object.entries(e.aiTalk||{})){
  if(!k.startsWith('strategic-ilan:')||!(v?.until>G.day))continue;
  const [,sid,r]=k.split(':'),o=G.emps[+sid];
  if(r===key&&o?.ai&&o!==e&&!o.dead&&!o.wild&&!o.crisisSide&&!Commerce.pairGate(o,e))ids.add(o.id);
 }
 return [...ids].sort((a,b)=>a-b).map(id=>G.emps[id]);
}
function aiStrategicResearch(e,branch){
 if(!aiStrategicEconomyReady(e)||branch==='top'&&!strategicWorldV2())return null;
 if(branch!=='top')for(const key of PILOT_STRATEGIC_IDS){
  const material=STRATEGIC[key],id=branch==='muh'?material.extract:material.apply;
  if(!researchReady(e,id))continue;
  const local=aiStrategicSites(e,key);
  /* UZAY-ALTYAPI.0 A5: kolonileştirilemeyen dünyadaki Nulllit yatağı yeni yörünge platformuyla işlenir (doğal dağılımda yok). */
  if(branch==='muh'?local.length||key==='aet'&&(aiStrategicHabitat(e)||strategicWorldV2()&&aiStrategicOrbitSite(e,'aet'))||key==='nul'&&strategicWorldV2()&&aiStrategicOrbitSite(e,'nul'):local.some(x=>x.p.col.b[material.mine])||!aiStrategicNeed(e,key)||tradeHubs(e).length&&aiStrategicSuppliers(e,key).length)return id;
 }
 const v2=aiStrategicV2Research(e,branch);if(v2)return v2;
 return branch==='top'?null:aiStrategicPrerequisite(e,branch);
}
/* ÖZEL-MATERYAL-EKONOMİSİ.0 (9–11): AI yalnız kendi bildiği (taranmış) yataklarla karar verir. Yatak konumları galakside
   sabittir → aday listesi G.sys başına bir kez (Save8 dışı WeakMap); sahiplik / iddia / abluka / parçalanma her çağrıda
   bugünkü dünyadan denetlenir. Yeni kayıt alanı, RNG ve gizli bilgi yok. */
const AI_DEPOSIT_INDEX=new WeakMap();
function aiDepositIndex(){
 let list=AI_DEPOSIT_INDEX.get(G.sys);
 if(!list){list=[];for(const s of G.sys)for(const p of s.planets)if(p.strategic&&STRATEGIC[p.strategic])list.push({s,p,key:p.strategic});AI_DEPOSIT_INDEX.set(G.sys,list);}
 return list;
}
/* ÇIKARIM-TERRAFORM.0 A7: AI kendi kolonisindeki yatakta koloni tesisini yeğler, yeter ki gerçekten kurulabilsin (habOnly yüzey
   kolonisi, yatak kilidi yok, boş yuva, işgücü ≥ %65 — aiStrategicBuild'in kendi eşiği); öyleyse aynı yatağa yörünge adayı olmaz.
   Gezegen sınıfı / yaşanabilirlik yörünge adaylığında koşul değildir. Salt okunur. */
function aiPrefersColonyMine(e,p,key){
 const mine=STRATEGIC[key]?.mine;
 return !!(mine&&p.col&&p.owner===e.id&&!strategicBuildingIssue(e,p,mine)&&colonyUsed(p.col)+colonyQueued(p.col)<colonySlots(p.col,e,p)&&colonyStaffing(p.col)>=.65);
}
/* Erişilebilir yörünge yatağı: kendi ya da sahipsiz sistem, başka devletin iddiası yok, abluka yok, tesis / kilit yok. */
function aiStrategicOrbitSite(e,key){
 const orbit=STRATEGIC[key]?.orbit;if(!orbit||!strategicWorldV2())return null;
 for(const x of aiDepositIndex()){
  const {s,p}=x;if(x.key!==key||p.shattered||!s.surv?.includes(e.id)||s.cr>0||s.owner>=0&&s.owner!==e.id)continue;
  const claim=claimOf(s);if(claim>=0&&claim!==e.id)continue;
  if(s.built?.[orbit]!==undefined||s.work?.some(w=>w.key===orbit)||strategicDepositSites(s,key).length>1||strategicDepositHolder(s,p,key,'orbit')||aiPrefersColonyMine(e,p,key))continue;
  return {s,p};
 }
 return null;
}
/* Planlı kullanım: uygulama araştırması tamam ya da şimdi araştırılabilir (sıradaki halka). Üretim kararını kullanıma bağlar;
   yalnız stok yığmak için tesis kurulmaz. */
function aiStrategicPlanned(e,key){const id=STRATEGIC[key]?.apply;return !!id&&(!!e.techs[id]||researchReady(e,id));}
/* Kendi kolonisinde koloni yolu yatağı ya da erişilebilir yörünge yatağı → çıkarma araştırması; elde stok / kendi üretimi →
   uygulama araştırması. Yalnız V2 galaksisinde (kapalı ayar ve eski kayıt aynı yol). */
function aiStrategicV2Research(e,branch){
 if(!strategicWorldV2())return null;
 for(const key of V2_STRATEGIC_IDS){
  const M=STRATEGIC[key],orbitTech=M.orbit?STRUCTS[M.orbit]?.tech:null;
  /* ÇIKARIM-TERRAFORM.0 A7: sınıf yolu yerine koloni tesisinin gerçekten kurulabildiği kendi kolonisi (habOnly + yatak kilidi) */
  const colony=aiStrategicSites(e,key).some(x=>!strategicBuildingIssue(e,x.p,M.mine));
  for(const id of [M.extract,orbitTech]){
   if(!id||e.techs[id]||TECHS[id]?.b!==branch||!researchReady(e,id))continue;
   if(id===M.extract&&colony||id===orbitTech&&aiStrategicOrbitSite(e,key))return id;
  }
  const a=M.apply;
  if(a&&!e.techs[a]&&TECHS[a]?.b===branch&&researchReady(e,a)&&((e.res[key]||0)>0||aiStrategicProducing(e,key)))return a;
 }
 return null;
}
function aiStrategicProducing(e,key){
 const M=STRATEGIC[key];
 return aiStrategicSites(e,key).some(x=>x.p.col.b[M.mine])||!!M.orbit&&strategicOrbitalSites(e).includes(key);
}
/* STRATEJİK-TALEP.1: uygulama teknolojisi henüz researchReady değilken önkoşul zinciri. Yalnız somut ve meşru bir kullanım
   fırsatı varsa (kendi çalışan tesisi, elde tam sipariş stoğu ya da canlı görülen limanlı üretici), savaş / savunma odağında
   değilken ve eksik zincirin toplam bedeli mevcut aylık araştırma gelirinin STRATEGIC_PLAN_MONTHS katını aşmıyorsa: rotanın
   (researchRoute) bu daldaki ilk hazır halkası. Yalnız Nulllit var diye pahalı Zırhlı ağacı zorlanmaz; RNG ve yeni kayıt alanı yok. */
const STRATEGIC_PLAN_MONTHS=36;
function aiStrategicUse(e,key){
 const material=STRATEGIC[key];
 if(aiStrategicSites(e,key).some(x=>x.p.col.b[material.mine]))return 'own-mine';
 if(!aiStrategicNeed(e,key))return 'stock';
 if(tradeHubs(e).length&&aiStrategicSuppliers(e,key).length)return 'supplier';
 return null;
}
function aiStrategicPrerequisite(e,branch){
 if(['war','defend'].includes(e.aiStrategy?.goal))return null;
 return aiWithPreservedPowerCache(()=>aiStrategicPrerequisitePure(e,branch));   /* aiView güç önbelleğini (Save8 _powC/_press) değiştirmez */
}
function aiStrategicPrerequisitePure(e,branch){
 const ara=Math.max(0,e.inc?.ara||0);
 for(const key of PILOT_STRATEGIC_IDS){
  const apply=STRATEGIC[key].apply;
  if(e.techs[apply]||researchReady(e,apply))continue;
  const route=researchRoute(e,apply);if(!route.ok)continue;
  const missing=route.order.filter(k=>!e.techs[k]);
  if(missing.reduce((n,k)=>n+techCost(e,k),0)>STRATEGIC_PLAN_MONTHS*ara)continue;
  const next=missing.find(k=>TECHS[k].b===branch&&researchReady(e,k));
  if(next&&aiStrategicUse(e,key))return next;   /* pahalı bilgi denetimi (aiView) en son */
 }
 return null;
}
/* STRATEJİK-TALEP.1: dalı uzun bir klasik araştırma tutarken gerekçeli stratejik seçim beklemez. setResearchCurrent eski
   ilerlemeyi bankaya yazar (kayıp yok); seçilen stratejik halka zaten sürüyorsa dokunulmaz. syncResearchPlan'dan çağrılır. */
function aiStrategicRefocus(e,branch){
 if(!e.ai||!G.cfg.strategic||branch==='top')return false;
 const pick=aiStrategicResearch(e,branch);
 return !!pick&&pick!==e.rq[branch]&&setResearchCurrent(e,branch,pick);
}
/* ÖZEL-MATERYAL-EKONOMİSİ.0 (12): loose=true (ya da elde iki parti fazla stok) ekonomik aciliyet kapısını (enerji / yiyecek /
   mineral / araştırma geliri) atlar; yuva, işgücü, kuyruk ve bütçe kapıları aynen. Fazla kendi stoğu ikinci koloniye kullanılır;
   ilanlı tedarikçiden alım (aiStrategicTrade) değer / pazarlık denetimiyle karar verir. */
function aiMaterialProject(e,key,loose=false,replace=false){
 const material=STRATEGIC[key];
 if(!loose&&strategicWorldV2()&&(e.res[key]||0)>=2*strategicBatch(key))loose=true;
 let swap=null;
 /* loose===2 (yalnız ithalat değerlendirmesi): bugünkü mineral / alaşım nakit eşiği atlanır — materyal kademeli yatırımda
    elde bekler; bina kararı (aiStrategicBuild) aynı 440 / 150 eşiği ve gerçek ödemeyle verilir. */
 if(!e.techs[material.apply]||loose!==2&&(e.res.min<440||e.res.ala<150))return null;
 if(key==='bio'&&['makine','litoit'].includes(RACES[e.race].bio))return null;
 const B=BUILDINGS[material.project];
 for(const c of e.colonies){
  const s=G.sys[c.s],p=s?.planets[c.p];
  if(!p?.col||p.owner!==e.id||s.cr>0||p.col.q?.length)continue;
  if(!B){if(!strategicStructureIssue(e,s,material.project))return {s,p};continue;}
  if((p.col.b[material.project]||0)>=B.max||colonyStaffing(p.col)<.7)continue;
  if(!loose&&(key==='exp'&&(e.inc.ene||0)>40||key==='bio'&&(e.inc.yiy||0)>18||
     key==='nan'&&(e.inc.min||0)<5||key==='qcr'&&(e.inc.ara||0)>140))continue;
  if(colonyUsed(p.col)>=colonySlots(p.col,e,p)){
   /* ÖZEL-MATERYAL-EKONOMİSİ.0 (12): dolu kolonide yalnız güvenli yık-yerine-koy (aiDemolitionChoice) ile, ilk aday */
   if(replace&&!swap){const pick=aiDemolitionChoice(e,s,p,[material.project]);if(pick)swap={s,p,replace:pick};}
   continue;
  }
  return {s,p};
 }
 return swap;
}
/* UZAY-ALTYAPI.0 A1 (saf performans): Commerce.aiStrategicTrade aynı alıcı için her özel materyalde aiMaterialProject(…,replace)
   → aiDemolitionChoice ile aynı dolu kolonide aynı aiEconomyPlan ve bina silme farklarını yeniden hesaplıyordu (100 sistem ~55 ms/ay).
   Not defteri yalnız AI_MATERIAL_MEMO açıkken (aiMaterialMemo kapsamı) çalışır: dünyayı değiştirebilecek her adımdan (satıcı
   denemesi, G.commerce kurulumu, bina emri) önce aiMaterialMemoEnd kapatır; sonraki anahtar aiMaterialMemoFresh ile boş defterle başlar. Sonuçlar aynı
   girdilerin aynı nesneleridir (çağıranlar değiştirmez); kayıt alanı, RNG, karar sırası yok. */
let AI_MATERIAL_MEMO=null;
function aiMaterialMemo(run){const prev=AI_MATERIAL_MEMO;AI_MATERIAL_MEMO={plan:new Map(),delta:new Map()};try{return run();}finally{AI_MATERIAL_MEMO=prev;}}
function aiMaterialMemoEnd(){AI_MATERIAL_MEMO=null;}
function aiMaterialMemoFresh(){if(!AI_MATERIAL_MEMO)AI_MATERIAL_MEMO={plan:new Map(),delta:new Map()};}   /* kapsam içinde, olası yazmadan SONRA yeni boş defter */
{const base=aiBuildingDelta;aiBuildingDelta=function(e,sys,pl,key,queued=false,direction=1){
  const M=AI_MATERIAL_MEMO;if(!M)return base(e,sys,pl,key,queued,direction);
  let row=M.delta.get(pl);if(!row)M.delta.set(pl,row=new Map());
  const k=e.id+'|'+sys.id+'|'+key+'|'+(queued?1:0)+'|'+direction;
  if(!row.has(k))row.set(k,base(e,sys,pl,key,queued,direction));return row.get(k);};}
{const base=aiEconomyPlan;aiEconomyPlan=function(e){
  const M=AI_MATERIAL_MEMO;if(!M||arguments.length!==1)return base.apply(this,arguments);
  if(!M.plan.has(e))M.plan.set(e,base(e));return M.plan.get(e);};}
/* END UZAY-ALTYAPI.0 A1 */
function aiMaterialOrbitInUse(e,key){
 return !!STRATEGIC[key].orbit&&(strategicOrbitalSites(e).includes(key)||
    Object.values(G.construction?.queues||{}).some(q=>q.some(t=>t.empire===e.id&&t.key===STRATEGIC[key].orbit)));
}
function aiStrategicBuild(e){
 if(!aiStrategicEconomyReady(e))return;
 for(const key of STRATEGIC_IDS){
  const material=STRATEGIC[key];
  if(!material.mine||!e.techs[material.extract]||(e.res[key]||0)>=(material.sites?strategicBatch(key)*2:12))continue;
  /* UZAY-ALTYAPI.0 A5: sınıf kapılı koloni tesisi (habOnly) yalnız kolonileştirilebilir dünyadaki kendi yatağında kurulabilir;
     yalnız habitat kolonisi olan yatakta değerlendirme yapılmaz (sonuç zaten buildingOrderCost reddiydi). */
  /* ÇIKARIM-TERRAFORM.0 A7: sınıf yolu yerine kanonik koloni tesisi kapısı (habOnly yüzey kolonisi + yatak kilidi) */
  if(!aiStrategicSites(e,key).some(x=>!strategicBuildingIssue(e,x.p,material.mine)))continue;
  if(material.sites&&(!(aiMaterialProject(e,key)||aiStrategicPlanned(e,key)&&!(key==='bio'&&['makine','litoit'].includes(RACES[e.race].bio)))||key==='bio'&&((e.res.yiy||0)<40||(e.inc.yiy||0)<2)))continue;
  const site=aiStrategicSites(e,key).find(x=>!x.s.cr&&!x.p.col.q?.length&&colonyStaffing(x.p.col)>=.65&&buildingOrderCost(e,x.p,material.mine));
  if(site&&e.res.ala>=100&&e.res.min-buildingCost(e,material.mine).min>=250&&queueBuilding(e,site.s,site.p,material.mine))return;
 }
 if(e.techs.m_aether&&(e.res.aet||0)<6&&!aiStrategicSites(e,'aet').length){
  const site=aiStrategicHabitat(e);
  if(site&&buildHabitat(e,site.s,site.p))return;
 }
 if(e.techs.f_aether&&!aiStrategicNeed(e,'aet')&&e.res.ala>=120&&e.res.min>=520){
  for(const c of e.colonies){
   const s=G.sys[c.s],p=s.planets[c.p];
   if(p.owner===e.id&&!s.cr&&!p.col?.q?.length&&queueBuilding(e,s,p,'aether_reaktor'))return;
  }
 }
 /* UZAY-ALTYAPI.0 A1: aynı devletin anahtarları arasında dünya ancak bir emir verilirken değişir; not defteri emirden önce kapanır. */
 if(strategicWorldV2()&&aiMaterialMemo(()=>{for(const key of V2_STRATEGIC_IDS){
  const material=STRATEGIC[key];aiMaterialMemoFresh();
  if(!BUILDINGS[material.project]||aiStrategicNeed(e,key))continue;
  const site=aiMaterialProject(e,key,false,true);
  if(site)aiMaterialMemoEnd();
  if(site?.replace){if(queueDemolish(e,site.s,site.p,site.replace.key,{key:material.project}))return true;continue;}
  if(site&&queueBuilding(e,site.s,site.p,material.project))return true;
 }return false;}))return;
 if(e.techs.f_hiperkalkan&&!aiStrategicNeed(e,'nul')&&e.res.ala>=500&&e.inc.ene>=SHIPS.hzir.up&&fleetUsage(e)+SHIPS.hzir.sz<=e.cap*.9){
  const yard=e.colonies.map(c=>G.sys[c.s]).find(s=>s.owner===e.id&&!s.cr&&!s.queue.length&&hasYard(s));
  if(yard)queueShip(e,yard,'hzir',true);
 }
}

function aiTurn(e){
  if (e.dead) return;
  if (e.crisisSide){ crisisFleetTurn(e); return; }
  if (e.wild){ wildTurn(e); return; }
  aiObserve(e);aiInternalCrisis(e);aiCivicActions(e);aiUpdateStrategy(e);aiStrategicDiplomacy(e);aiWarHelpAsk(e);aiCoalitionDiplomacy(e);
  const race = RACES[e.race];
  const prof = aiProfile(e);
  const my = G.sys.filter(s => s.owner === e.id);
  /* HOTFIX 23.1: wild/crisis zaten yukarıda ayrılıyor ama bu satır
     ikinci bir ölüm kapısıydı — güvence olarak burada da korunuyor. */
  if (!my.length && !e.colonies.length){
    if (!e.wild && !e.crisisSide){
      e.dead = true;
      /* FAZ 30: Bu ölüm yolu purgeEmpire çağırmıyordu; ölen
         imparatorluğun filoları haritada öksüz kalıyordu.
         (Regresyon testi: "öksüz filo: 2") */
      if (typeof purgeEmpire === 'function') purgeEmpire(e);
    }
    return;
  }

  aiRecoverEconomy(e);
  aiStrategicBuild(e);

  /* --- 0. koloni odakları --- */
  const atWarNow = Object.keys(e.war).some(k => e.war[k]);
  if(e.ai){
    const funded=!e.crisis&&!e.shortage&&e.res.ene>=180&&e.inc.ene>5;
    for(const s of my){
      if(s.built?.yorunge_kalkani!==e.id&&!s.neutron?.units.length)continue;
      if(s.built?.yorunge_kalkani===e.id){
        const on=funded&&atWarNow&&aiDefenseThreat(e,s)>0;
        if(on!==!!s.orbitalShieldOn)setOrbitalShield(e,s,on);
      }
      if(funded&&!atWarNow&&!s.defensePlan&&s.id===e.home&&
        (s.orbitDamage||s.neutron?.units.some(unit=>unit.damage>0)))setDefensePlan(e,s,'repair');
    }
  }
  for (const c of e.colonies){
    const sys = G.sys[c.s], pl = sys.planets[c.p];
    if (!pl.col || (pl.col.fcd||0) > 0) continue;
    const border = sys.lanes.some(l => G.sys[l].owner >= 0 && G.sys[l].owner !== e.id);
    let want;
    if (e.home === sys.id) want = 'yonetim';
    else if ((atWarNow && border) || (prof.turtle > .5 && border && threatAt(e, sys.id) > 0)) want = 'garnizon';
    else if (identityEatsFood(e) && (e.crisis === 'yiyecek' || e.inc.yiy < 3)) want = 'tarim';
    else if (e.crisis === 'mineral') want = 'sanayi';
    else if (e.inc.ara < 18 + prof.sci*22) want = 'arastir';
    else want = 'sanayi';
    if (pl.col.f !== want) setFocus(e, sys, pl, want);
  }

  /* --- 1. yapılar --- */
  for (const c of e.colonies){
    const sys = G.sys[c.s], pl = sys.planets[c.p];
    if (!pl.col) continue;
    if(colonyAutoWaiting(pl.col))continue;
    /* FAZ 14: Slot doluysa eskiden koloni tamamen ATLANIYORDU ve
       aşağıdaki yıkım mantığına HİÇ ulaşılmıyordu (ölçüm: 6 tohumda
       0 yıkım emri). Artık atlanmıyor; slot doluysa yıkım
       değerlendirmesi yapılıp inşa kısmı kendiliğinden boşa düşüyor. */
    const slotsNow = colonySlots(pl.col, e, pl);
    const doluNow = colonyUsed(pl.col) +
      ((typeof colonyQueued === 'function') ? colonyQueued(pl.col) : 0) >= slotsNow;
    const choices={},plan=aiEconomyPlan(e);
    const need=aiColonyBuildingNeeds(e,sys,pl,prof,atWarNow,(key,roll)=>choices[key]=roll(),e,plan);
    /* FAZ 13: kuyruk dolu değilse sipariş ver.
       Kontrol artık KUYRUKTAKİLERİ de sayıyor — aksi hâlde AI aynı
       binayı defalarca sıraya alıp kaynağını kilitliyordu. Ayrıca
       kuyruk 2'yi geçmesin: uzun sıra ekonomiyi dondurur. */
    const economicNeeds=aiEconomicOrder(e,sys,pl,need,e,plan);need.splice(0,need.length,...economicNeeds);
    const kuyruk = (typeof colonyQueued === 'function') ? colonyQueued(pl.col) : 0;

    /* ── FAZ 14: AI YIKIM KARARI ──
       Slot dolduğunda ve gerçekten ihtiyaç duyduğu bina engellendiğinde
       AI en işe yaramaz binayı söker. Kilitlenmeyi önlemek için:
       kuyrukta yıkım varsa yenisi verilmez ve her ay en fazla bir emir. */
    const jobs = (typeof colonyJobs === 'function') ? colonyJobs(pl.col) : kuyruk;
    const slotDolu = colonyUsed(pl.col) + kuyruk >= colonySlots(pl.col, e, pl);
    const slotRetry='economy-slot:'+sys.id+':'+pl.i;
    if (slotDolu && jobs === 0 && need.length && !(e.aiTalk?.[slotRetry]?.until>G.day) && typeof queueDemolish === 'function'){
      const pick=aiDemolitionChoice(e,sys,pl,need,plan);
      if(!pick){
        (e.aiTalk||(e.aiTalk={}))[slotRetry]={until:G.day+90,reason:'No safe productive replacement'};
        AIDiagnostics.note('recovery:no-safe-slot',e,null,sys.id+':'+pl.i+'; retry in 90 days');
      }else if(rnd()<.18){
        const urgent=aiUrgentReplacement(e,pick.wanted,atWarNow,plan);
        const first=urgent?pick.wanted:aiReplacementFirstBuilding(e,sys,pl,pick,prof,atWarNow,choices);
        if(first!==pick.wanted){
          AIDiagnostics.note('replacement:deferred',e,null,JSON.stringify({
            system:sys.id,planet:pl.i,removed:pick.key,wanted:pick.wanted,first:first??null,
            reason:first===pick.key?'same-building':first?'different-priority':'unfunded-or-blocked'
          }));
        }else if(queueDemolish(e,sys,pl,pick.key,urgent?undefined:{key:pick.wanted,choices})){
          if(!urgent)AIDiagnostics.note('replacement:committed',e,null,JSON.stringify({
            system:sys.id,planet:pl.i,removed:pick.key,wanted:pick.wanted,first,reason:'funded-first-choice'
          }));
          aiPlanEvent(e,'building-replacement',{system:sys.id,planet:pl.i,removed:pick.key,wanted:pick.wanted});
        }
      }
    }

    if (kuyruk < 2){
      for (const k of need){
        const kuyruktaki = (typeof colonyQueuedOf === 'function')
          ? colonyQueuedOf(pl.col, k) : 0;
        if ((pl.col.b[k]||0) + kuyruktaki < BUILDINGS[k].max){
          if (queueBuilding(e, sys, pl, k)){AIDiagnostics.note('invest:'+k,e,null,aiEconomyPlan(e).policy);break;}
        }
      }
    }
  }

  /* 93D.1 — bounded multi-yard production */
  aiShipProduction(e,my,prof);
  aiCultureTurn(e);
  aiPortalTurn(e);

  /* 94B: oyuncuyla aynı rezervasyon ve güvenli rota kuralları. */
  autoExploreTick(e.id);

  /* --- 4. kolonizasyon --- */
  // A settlement held at arrival keeps its real hull/order. Reassess once
  // per AI month, including after Save v8 reload; no permanent idle order.
  for(const f of G.fleets.slice()){
    if(f.e===e.id&&!f.combat&&!f.mv&&!f.path.length&&f.sys>=0&&f.ord?.t==='kol'&&f.ord.s===f.sys&&fleetHasRole(f,'koloni'))arrive(f,G.sys[f.sys]);
  }
  const targets = colonizeTargets(e);
  if (targets.length){
    const taken = new Set(G.fleets.filter(f=>f.e===e.id && f.ord && f.ord.t==='kol')
                                  .map(f=>f.ord.s+':'+f.ord.p));
    for (const f of G.fleets){
      if (f.e !== e.id || f.combat || !fleetHasRole(f,'koloni')) continue;
      if (f.ord && f.ord.t === 'kol') continue;
      const from = f.sys >= 0 ? f.sys : (f.mv ? f.mv.to : e.home);
      const free = targets.filter(t => !taken.has(t.s+':'+t.p));
      if (!free.length) break;
      free.sort((a,b)=> (dist(G.sys[from],G.sys[a.s]) - a.h*22) - (dist(G.sys[from],G.sys[b.s]) - b.h*22));
      // ulaşılamayan hedefi atla, sıradakini dene
      let placed = false;
      for (const t of free.slice(0, 5)){
        if(!aiColonyReady(e,G.sys[t.s],G.sys[t.s].planets[t.p],{excludeFleet:f}))continue;
        if (aiMove(e,f,t.s)){
          taken.add(t.s+':'+t.p);
          f.ord = {t:'kol', s:t.s, p:t.p};
          placed = true;
          break;
        }
      }
      if (!placed) continue;
    }
  }

  aiRecoverShipments(e);
  /* --- 4b. aynı sistemdeki boştaki savaş filolarını birleştir --- */
  const byS = {};
  for (const f of G.fleets){
    if (f.e !== e.id || jointReserved(f) || f.combat || f.mv || f.path.length || f.sys < 0 || hasShipment(f) || f.composition || pendingFleetShips(e,f)>0) continue;
    if (!isArmed(f)) continue;
    (byS[f.sys] = byS[f.sys] || []).push(f);
  }
  for (const k in byS){
    const arr = byS[k];
    if (arr.length < 2) continue;
    const main = arr.reduce((a,b)=> a.ships.length >= b.ships.length ? a : b);
    for (const f of arr) if (f !== main && main.ships.length < 26 && fleetFedKey(f)===fleetFedKey(main)){
      mergeFleetInto(e,main,[f]);
    }
    G.fleets = G.fleets.filter(f => f.ships.length);
  }

  /* --- 5. savaş kararı --- */
  const myPow = totalPower(e);
  for (const o of G.emps){
    if (o.dead || o.id === e.id || !e.contact[o.id] || e.war[o.id] || e.ally[o.id]) continue;
    if(warPreparationState(warPreparation(e.aiStrategy?.coalition?.plan)||{state:'none'})==='pending'&&warPreparation(e.aiStrategy.coalition.plan)?.target===o.id)continue;
    if (!canDeclareWarOn(e, o)) continue;              // sürgüne dokunulmaz
    const oPow = aiKnownPower(e,o) + 1;
    const border = aiKnownSystems(e,o.id).some(s=>s.lanes.some(l=>G.sys[l].owner===e.id));
    // kovan/diplomasisiz ırklar sınır komşusuna er ya da geç saldırır
    if (prof.dip <= 0.02 && border && rnd() < .22 + prof.war*.18){ declareWar(e, o); continue; }
    if (!border) continue;
    // barıştan sonra en az 2 yıl bekle (savaş-barış döngüsünü kırar)
    const lastPeace = (e.peaceAt && e.peaceAt[o.id] !== undefined) ? e.peaceAt[o.id] : -9999;
    if (G.day - lastPeace < 720) continue;
    const ratio = myPow/oPow;
    // zayıf ve zengin komşu daha çekici
    const juicy = clamp(aiKnownSystems(e,o.id).length / (sysCount(e)+1), .4, 2.4);
    // zaten savaşta olan komşu ek fırsat: iki cepheye bölünmüş düşman
    const busy = G.emps.some(x => !x.dead && x.id !== e.id && aiKnownWar(e,o,x)) ? .35 : 0;
    const want = prof.war * (ratio - 1.02) * juicy + (e.rel[o.id] < -40 ? .35 : 0) + busy;
    if (ratio > 1.14 && rnd() < want*.50){
      // AI kişiliğine göre savaş hedefi seçer
      if (typeof setWarGoal === 'function'){
        const opts = prof.war > .9 ? ['fetih','yikim','yoketme']
                   : prof.eco > .7 ? ['harac','fetih']
                   : prof.sci > .8 ? ['bilgi','fetih'] : ['fetih','yikim'];
        const pick2 = opts.find(k => e.res.etk >= WAR_GOALS[k].etk) || 'fetih';
        aiSetWarGoal(e, o, pick2);   // BETA-WAR-GOALS.0: iki normal hedef
      }
      declareWar(e, o);
    }
  }

  /* --- 6. barış --- */
  for (const o of G.emps){
    if (o.dead || !e.war[o.id]) continue;
    if (!canPeace(e, o)) continue;                     // Kan Hukuku / Sürgün
    // savaş ilan edip hemen barış istemesin: en az 10 ay savaşsın
    const since = G.day - (e.warStart && e.warStart[o.id] || 0);
    if (since < 300) continue;
    const oPow = aiKnownPower(e,o)+1;
    const myExh = (typeof exhOf === 'function') ? exhOf(e, o.id) : 0;
    const losing = myPow/oPow < .55 || myExh > 55 || e.aiStrategy?.objective?.kind==='recovery'&&myExh>25;
    const tired  = sysCount(e) < aiKnownSystems(e,o.id).length * .6;
    if (o.ai && peaceAlwaysAccepted(e, o)){ makePeace(e, o); continue; }
    if (!(losing || tired)) continue;
    if (rnd() > .22 + prof.dip*.15) continue;
    if (o.ai){ makePeace(e, o); continue; }
    // oyuncuya teklif: en fazla 15 ayda bir
    /* ═══ FAZ 62: SPAM ENGELİ ═══
       Normalde 15 ay bekler; oyuncu REDDETTİYSE ceza 12 ay daha
       uzar (toplam 27 ay). Aynı teklifi üst üste yollayıp
       oyuncuyu bezdirmesin. */
    e.lastOffer = e.lastOffer || {};
    e.offerRefused = e.offerRefused || {};
    const lastOff = (e.lastOffer[o.id] !== undefined) ? e.lastOffer[o.id] : -9999;
    const ceza = e.offerRefused[o.id] ? 360 : 0;      // 12 ay ek
    if (G.day - lastOff < 450 + ceza) continue;
    e.lastOffer[o.id] = G.day;
    UI.peaceOffer(e);
  }

  /* ═══════════════════════════════════════════════════════════════
     FAZ 80 — ARINDIRICI DİPLOMASİ KAPISI
     Bu noktadan sonraki her şey (elçi, müzakere teklifi, ticaret
     anlaşması, ittifak arayışı, pakt, sığınma) masaya oturmayı
     gerektirir. Fanatik Arındırıcılar bunların hiçbirini yapmaz.

     Kilit TEK NOKTAYA konuldu — ileride buraya yeni bir diplomasi
     kolu eklendiğinde de kendiliğinden korunur. İstihbarat ve
     casusluk bölümleri bu bloğun DIŞINDA, dolayısıyla açık kalır. */
  if(!isPurifier(e)){
  /* --- 6-öncesi. elçi görevi — oyuncuyla aynı atama kapısı --- */
  aiEnvoyTurn(e,prof);

  /* --- 6-0. oyuncuya müzakere teklifi --- */
  if (e.contact[0] && !G.emps[0].dead && rnd() < .05){
    e.lastProp = e.lastProp || 0;
    if (G.day - e.lastProp > 540){
      const off = aiProposeTo(e, G.emps[0]);
      /* FAZ 86C.1: üretici TAM teklif üzerinden kanonik quote kullanır
         (eskiden yalnız give tarafına canDeliver bakıyordu). */
      if (off && typeof dealQuote === 'function' && dealQuote(off).ok){
        e.lastProp = G.day;
        UI.aiOffer(off);
      }
    }
  }

  /* ═══ FAZ 86C.4 — 6z. SALDIRMAZLIK PAKTI ═══
     ÖLÇÜLDÜ: 3 seed × 360 ayda hiç NAP kurulmadı; AI'ın saldırmazlık
     öneren bir yolu YOKTU (ai.js'de `t:'nap'` sıfır kez geçiyordu).
     NAP mantıken pact/ally'den ÖNCE gelir: barış varken güveni
     ucuza sabitler (kanonik maliyet 0), gerilim varken erken savaşı
     önler. Kendi bağımsız fırsat kapısı vardır; mevcut pact ve ally
     kapılarına DOKUNULMAZ. */
  if (prof.dip > .25){
    for (const o of G.emps){
      if (o.dead || o.wild || o.id === e.id) continue;
      if (!e.contact[o.id]) continue;
      /* FAZ 86C.4: doktrini anlaşmayı YASAKLAYAN hedefe teklif
         götürmek fırsat yuvasını boşa harcıyordu — ölçümde 200 ayda
         84 müzakere yalnız bu yüzden geçersiz dönüyordu. */
      if (typeof diploBlocked === 'function' && diploBlocked(e, o)) continue;
      if (e.war[o.id]) continue;                        // savaşta NAP olmaz
      if (e.nap && e.nap[o.id] > G.day) continue;       // zaten yürürlükte
      if (e.ally[o.id]) continue;                       // ittifak zaten kapsar
      /* Temkinli AI, ilişkisi ORTA olan komşuyla güvence arar:
         çok dostsa gerek yok, çok düşmansa kabul edilmez. */
      const rel = e.rel[o.id] || 0;
      if (rel < -35 || rel > 65) continue;
      const gerginlik = G.emps.some(x => !x.dead && aiKnownWar(e,x,o)) ? .10 : 0;
      if (rnd() < .06 + prof.dip * .10 + gerginlik){
        if (o.id === 0){
          e.lastNapProp = e.lastNapProp || 0;
          if (G.day - e.lastNapProp > 540){
            e.lastNapProp = G.day;
            UI.aiOffer({from:e.id, to:0, give:[{t:'nap'}], want:[]});
          }
        } else {
          /* NAP maliyetsizdir; karşılık istemek anlamsız olurdu. */
          aiNegotiate(e, o, [{t:'nap'}], [],true);
        }
        break;
      }
    }
  }

  /* --- 6a. ticaret anlaşmaları --- */
  if (e.res.etk > 120 && prof.eco > .35){
    for (const o of G.emps){
      if (o.dead || o.wild || o.id === e.id || e.war[o.id]) continue;
      if (!e.contact[o.id] || (e.pact && e.pact[o.id])) continue;
      if (typeof diploBlocked === 'function' && diploBlocked(e, o)) continue;
      if (!canPact(e, o)) continue;
      const luxWant = LUX_KEYS.filter(k => intelOf(e,o.id)>=2 && ownLuxury(o)[k] && !ownLuxury(e)[k]).length;
      if (rnd() < .10 + prof.eco*.16 + (e.rel[o.id]+40)/400 + luxWant*.09){
        if (o.id === 0){
          // oyuncuya onay için teklif gönder, tek taraflı kurma
          e.lastProp = e.lastProp || 0;
          if (G.day - e.lastProp > 420){
            e.lastProp = G.day;
            const give = [];
            const r = (e.res.min > e.res.ene) ? 'min' : 'ene';
            const amt = Math.round(Math.min(e.res[r] * .18, 400) / 50) * 50;
            if (amt >= 100) give.push(...aiSweetEtk(e,amt));   /* P59 R1: anlık mal yerine Etki */
            UI.aiOffer({from:e.id, to:0, give, want:[{t:'pact'}]});
          }
        } else {
          /* ═══ FAZ 86C: AI-AI YOLU ARTIK KANONİK MOTORDAN GEÇER ═══
             Eskiden doğrudan `e.res.etk -= 70; makePact(e,o)` yapıyordu:
             kanonik doğrulamayı atlıyor ve tabloya UYMAYAN bir maliyet
             (70, oysa pact 40) kesiyordu. Artık aynı normalize →
             validate → quote → execute hattı kullanılır; maliyet,
             geçerlilik ve goodwill kuralları oyuncununkiyle aynıdır. */
          /* ═══ FAZ 86C.3: ARTIK KARŞILIKLI ═══
             Alıcı AI teklifi değerlendirir; reddedebilir veya karşı
             teklif verebilir. Tek taraflı dayatma kaldırıldı. */
          /* FAZ 86C.4: karşılıklı teklif — alıcı da bir bedel öder. */
          const tp = aiProposeTerms(e, o, 'pact');
          aiNegotiate(e, o, tp.give, tp.want,true);
        }
        break;
      }
    }
  }

  /* --- 6b. ittifak arayışı (diplomatik AI'lar) --- */
  if (prof.dip > .55 && e.res.etk > 200){
    for (const o of G.emps){
      if (o.dead || o.wild || o.id === e.id || e.ally[o.id] || e.war[o.id]) continue;
      if (!e.contact[o.id] || !canAlly(e, o)) continue;
      if (typeof diploBlocked === 'function' && diploBlocked(e, o)) continue;
      if (RACES[o.race].dip <= .05) continue;
      // ortak düşman varsa ittifak cazip
      const commonFoe = G.emps.some(x => !x.dead && e.war[x.id] && aiKnownWar(e,o,x));
      const chance = clamp((e.rel[o.id]+30)/180 * prof.dip + (commonFoe?.25:0), 0, .7);
      if (rnd() < chance){
        if (o.id === 0){
          // ittifak da artık onayına bağlı
          e.lastAllyProp = e.lastAllyProp || 0;
          if (G.day - e.lastAllyProp > 540){
            e.lastAllyProp = G.day;
            UI.aiOffer({from:e.id, to:0, give:[{t:'intel'}], want:[{t:'ally'}]});
          }
        } else {
          /* ═══ FAZ 86C: AI-AI İTTİFAKI DA KANONİK HATTA ═══
             Eskiden ham ilişki ataması (rel=55) ve tablo dışı 150 Etki
             ile motoru atlıyordu. `ally` maddesi applyItems içinde
             savaşı da bitirir; maliyet kanonik tablodan (90) gelir. */
          /* FAZ 86C.3: ittifak da karşılıklı müzakereden geçer. */
          /* FAZ 86C.4: ittifak da karşılıklı. */
          const ta = aiProposeTerms(e, o, 'ally');
          aiNegotiate(e, o, ta.give, ta.want,true);
        }
        break;
      }
    }
  }

  } // closed doctrines skip diplomacy, not military command

  /* --- 7. askerî hareket --- */
  const tradeGuard=aiStrategicTradeProtection(e);
  const wars = G.emps.filter(o => !o.dead && e.war[o.id]);
  const armed = G.fleets.filter(f => f.e === e.id && f.id!==tradeGuard && isArmed(f) && !f.combat && !hasShipment(f) && !jointReserved(f));

  /* --- duruş seçimi: güç dengesine göre --- */
  for (const f of armed){
    const here = f.sys >= 0 ? threatAt(e, f.sys) : 0;
    const mine2 = fleetPower(f);
    /* ═══ FAZ 79: MİZAÇ DURUŞU BELİRLER ═══
       Doktrin, taktik hesabın üstüne biner. Fanatik Arındırıcılar
       geri çekilmeyi bilmez — ezilecekleri belliyken bile saldırır.
       Pasifist ve Teknokrat ise gemisini korumayı önceler. */
    const P2 = (typeof personaOf === 'function') ? personaOf(e) : null;
    const mizacAd = P2 ? P2.n : '';
    if (mizacAd === 'Fanatik Arındırıcılar'){
      f.stance = 'agresif';                              // asla ricat yok
    } else if (mizacAd === 'Pasifist' || mizacAd === 'Teknokrasi'){
      f.stance = (mine2 > here * 2.2) ? 'agresif' : 'savunma';
    } else if (mizacAd === 'Militarist'){
      f.stance = (here > mine2 * 1.9) ? 'savunma' : 'agresif';
    } else if (here > mine2 * 1.25) f.stance = 'savunma';  // ezileceksen korun
    else if (prof.war > .7 || mine2 > here * 1.6) f.stance = 'agresif';
    else f.stance = prof.turtle > .5 ? 'savunma' : 'agresif';
  }

  if (wars.length && armed.length){
    aiMilitaryCampaign(e,armed,my,wars);
  } else {
    // barışta: önce ödül avı, sonra devriye
    for (const f of armed){
      if (f.path.length || f.mv) continue;
      const pw = fleetPower(f);
      if (pw > 900 && rnd() < .35){
        const prizes = [], seenNow = aiView(e).ctx.visible;
        for (const sy of G.sys){
          /* FED-AI-SİYASET.0: yalnız filonun girdiği (seen) değil, şu an AI'ın SENSÖRÜYLE GÖRÜLEN yuva ve kalıntılar da. Keşif gemileri
             yuva/kalıntıya girmediği için geçidi tıkayan hedefler hiç "seen" olmuyor, av listesine giremiyordu (p55: 100/9 t11 120. ayda AI'ların
             keşfedilmemiş 61–81 sisteminin tamamı yalnız yuva/kalıntı üstünden erişilebilir). İstihbarat BELLEĞİNDEKİ (artık görünmeyen, uzak)
             hedefler bilerek dışarıda: o varyant 500/16'da filoları uzun seferlere çekti, filo gücü plasebo ortalamasının ~%12 altında kaldı. */
          if (!sy.seen.includes(e.id) && !seenNow.has(sy.id)) continue;
          if (sy.nest && sy.nest.hp > 0 && pw > sy.nest.hp * .35) prizes.push(sy);
          else if (sy.ruin && sy.ruin.hp > 0 && pw > sy.ruin.hp * .55) prizes.push(sy);
        }
        if (prizes.length){
          prizes.sort((a,b)=>dist(G.sys[f.sys], a) - dist(G.sys[f.sys], b));
          if (aiMove(e,f,prizes[0].id)) continue;
        }
      }
      if (rnd() > .25) continue;
      const border = my.filter(s => s.lanes.some(l => G.sys[l].owner !== e.id));
      if (border.length) aiMove(e,f,border[Math.floor(rnd()*border.length)].id);
    }
  }

  /* --- 8. ilişki sürüklenmesi --- */
  for (const o of G.emps){
    if (o.dead || o.id === e.id) continue;
    const current = e.rel[o.id];
    // Ayrılıkçı doğuş bazı çiftleri temassız ve ilişki anahtarı olmadan bırakabilir.
    const base = Number.isFinite(current) ? current : 0;
    const drift = e.war[o.id] ? -2 : (race.dip > .5 ? 1.2 : 0.3);
    e.rel[o.id] = clamp(base + drift, -100, 100);
  }
}

/* ÖZEL-MATERYAL-EKONOMİSİ.0 (9): bilinen (taranmış) koloni yolu yatağı, çıkarma araştırması elde / sıradayken ve planlı kullanım
   varken koloni sırasında +8 yaşanabilirlik puanı kadar öne alınır (≈ 176 uzaklık birimi). Kapalı ayar / V2 olmayan galaksi 0. */
function aiDepositColonyBonus(e,s,p){
 if(!e.ai||!p.strategic||!G.cfg.strategic||!strategicWorldV2()||!strategicDepositKnown(e,s,p))return 0;
 const key=p.strategic,M=STRATEGIC[key];
 /* ÇIKARIM-TERRAFORM.0 A7: koloni tesisi kurulabilecek yüzey (sınıf yalnız kolonileştirme planı girdisi) ve yatak başka
    yöntemle kilitli değil (yörünge tesisi / görevi varsa koloni sırasında yatak öne alınmaz; koloni kurmak serbest). */
 if(!strategicDepositColonizable(p)||strategicDepositHolder(s,p,key,'colony')||!(e.techs[M.extract]||researchReady(e,M.extract))||!aiStrategicPlanned(e,key))return 0;
 if(key==='bio'&&['makine','litoit'].includes(RACES[e.race].bio))return 0;
 return 8;
}
function colonizeTargets(e){
  const out = [];
  for (const s of G.sys){
    if (!s.surv.includes(e.id)) continue;
    if (s.owner >= 0 && s.owner !== e.id) continue;
    for (const p of s.planets){
      if (p.owner >= 0) continue;
      const h = habOf(e, p);
      if (h >= 40) out.push({s:s.id, p:p.i, h:h+aiDepositColonyBonus(e,s,p)});
    }
  }
  return out.sort((a,b)=>b.h-a.h);
}

/* --------------------------------------------------------------------
   AI YANITI — kabul / karşı teklif / red
   -------------------------------------------------------------------- */
/* ═══════════════════════════════════════════════════════════════════
   FAZ 86C.3 — AI ↔ AI KARŞILIKLI MÜZAKERE

   ÖLÇÜLEN ESKİ DAVRANIŞ: AI-AI pact/ally yolları fırsat kapısından
   sonra DOĞRUDAN `executeDeal` çağırıyordu. Alıcı AI teklifi hiç
   değerlendirmiyor, reddedemiyor, karşı teklif veremiyordu — yani
   antlaşma tek taraflı dayatılıyordu. (86C'de maliyet tablosu
   düzeltilmişti ama karşılıklılık yoktu.)

   ARTIK aynı kanonik yol: normalize → validate → quote → evalOffer →
   aiRespond. Tek tur karşı teklif desteklenir; teklif eden AI karşı
   teklifi kendi `evalOffer`'ıyla değerlendirir. Sonsuz döngü yoktur:
   en fazla BİR karşı tur.

   ÖNEMLİ: bu fonksiyon oyuncuyu (id 0) ASLA hedef almaz — oyuncuya
   giden teklifler mevcut `UI.aiOffer` onay yolunda kalır. */
/* ═══════════════════════════════════════════════════════════════════
   FAZ 86C.4 — KARŞILIKLI TEKLİF ŞEKLİ

   ÖLÇÜLEN SORUN: AI-AI teklifleri `give:[{t:'pact'}], want:[]`
   biçimindeydi. Alıcının maliyeti 0, kazancı +45 → net +45; kabul
   RASYONELDİ ve 3 seed × 360 ayda 159 müzakerenin 159'u kabul edildi.
   Pazarlık mekaniği çalışıyordu ama hiç DEVREYE GİRMİYORDU.

   ÇÖZÜM: teklif eden artık ölçülü bir KARŞILIK ister. Miktar
   `itemValue` ölçeğiyle (res ≈ v × 0.38 × ihtiyaç) antlaşmanın Etki
   maliyetine bağlanır, ilişkiye göre yumuşar ve alıcının stokunun
   dörtte biriyle sınırlanır. Böylece:
     · zengin ve dost alıcı  → kabul
     · fakir veya soğuk alıcı → ret ya da karşı teklif
   FIRSAT KAPILARI (rnd eşikleri, prof katsayıları, lastProp süreleri)
   DEĞİŞTİRİLMEDİ — yalnız teklifin İÇERİĞİ değişti. */
function aiProposeTerms(e, o, treaty){
  const give = [{t:treaty}];
  const want = [];
  if (!e || !o) return {give, want};
  const maliyet = (typeof dealCost === 'function')
    ? dealCost({from:e.id, to:o.id, give, want:[]}) : 0;
  if (maliyet <= 0) return {give, want};
  /* İlişki iyi → daha az iste; soğuk → daha çok. %20–%80 arası. */
  const rel = clamp(e.rel[o.id] || 0, -100, 100);
  const pay = clamp(0.55 - rel / 400, 0.20, 0.80);
  /* Etki maliyetini kaynak değerine çevir: itemValue res ≈ v×0.38 */
  const hedefDeger = maliyet * pay / 0.38;
  /* Alıcının EN BOL kaynağı — onu en az zorlayan karşılık. */
  const resources=aiKnownResources(e,o);
  let r = 'min';
  for (const k of ['min','ene','ala'])
    if ((resources[k] || 0) > (resources[r] || 0)) r = k;
  /* Stokunun dörtte birinden fazlasını ASLA isteme.
     ⚠ ÖLÇÜLEN HATA: `Math.round(x/10)*10` tavanı AŞIYORDU — stok 20
     iken tavan 5 olmasına rağmen 10 isteniyordu (round(0.5)=1).
     Aşağı yuvarlama tavanı garanti eder; 10'un altına düşen istek
     zaten anlamsız olduğu için hiç istenmez (teklif karşılıksız
     kalır ve alıcı bunu değerlendirir). */
  const tavan = intelOf(e,o.id)>=3 ? (resources[r]||0)*.25 : hedefDeger;
  const v = Math.floor(Math.min(hedefDeger, tavan) / 10) * 10;
  if (v >= 10){
    /* P59-BORSA-İLAN.0 R1: antlaşma paketinde normal mal anlık aktarılamaz → masraf payı Etki (diplomatik ödeme) olarak istenir.
       Miktar Etki maliyetinin aynı payı; alıcının bilinen Etki'sinin dörtte biriyle sınırlı, 10'un altı istenmez. */
    if(typeof dealPolitical==='function'&&!dealPolitical(give)){const etk=Math.floor(Math.min(maliyet*pay,intelOf(e,o.id)>=3?(resources.etk||0)*.25:maliyet*pay)/5)*5;if(etk>=10)want.push({t:'res',r:'etk',v:etk});}
    else want.push({t:'res', r, v});
  }
  return {give, want};
}

/* 86F: Ek taviz bütçesi. Teknoloji satıcısında itemValue(tech)=0
   (zaten biliyor) olduğundan paylaşım alıcıya kazandırdığı bilgi değeriyle
   sayılır. Bu ekonomik kesinti değil, AI'ın paylaşma isteği sınırıdır.
   Kaynak hediyesi simetrik antlaşma faydası sayılıp bütçeyi şişiremez.
   Normalize/effective plan redundant maddelerin katkısını dışarıda tutar. */
function aiCounterBudget(proposer,target,offer,extra){
  const n=normalizeDeal(offer);
  const symmetric=new Set(DEAL_SYMMETRIC);
  const seen=new Set();
  let benefit=0;
  for(const it of n.effectiveGive.concat(n.effectiveWant)){
    if(!symmetric.has(it.t)||seen.has(it.t))continue;
    seen.add(it.t);benefit+=Math.max(0,itemValue(proposer,it,target));
  }
  /* Saf kaynak/teknoloji takası: ancak kendi başlangıç fazlası varsa
     ek taviz düşünülebilir. Antlaşmaya yapay hediye eklemek katkı vermez. */
  if(!seen.size){
    const received=n.effectiveWant.reduce((sum,it)=>sum+itemValue(proposer,it,target),0);
    const paid=n.effectiveGive.reduce((sum,it)=>sum+(it.t==='tech'?itemValue(target,it,proposer):itemValue(proposer,it,target)),0);
    benefit=Math.max(0,received-paid);
  }
  const extraValue=extra.reduce((sum,it)=>sum+Math.max(0,it.t==='tech'
    ? itemValue(target,it,proposer):itemValue(proposer,it,target)),0);
  return {extraValue,benefit,cap:benefit*.60};
}

function aiNegotiate(proposer, target, give, want, automatic=false){
  if(!proposer||!target)return {tur:0,karar:null,uygulandi:false,why:'Geçersiz devlet',karsi:null};
  const talkKey=target.id+':'+(give||[]).concat(want||[]).map(x=>x.t+':'+(x.r||x.id||'')).sort().join('|');
  if(automatic){
    proposer.aiTalk=proposer.aiTalk||{};
    const old=proposer.aiTalk[talkKey];
    if(old&&old.until>G.day)return {tur:0,karar:'bekle',uygulandi:false,why:'Aynı öneri yeniden değerlendirme bekliyor',karsi:null};
    proposer.aiTalk[talkKey]={until:G.day+120};
  }
  const sonuc = {tur:0, karar:null, uygulandi:false, why:'', karsi:null};
  if (!proposer || !target) return sonuc;
  if (proposer.id === 0 || target.id === 0) return sonuc;   // oyuncu hariç
  if (proposer.dead || target.dead || proposer.wild || target.wild) return sonuc;

  const teklif = {from:proposer.id, to:target.id,
                  give:(give||[]).slice(), want:(want||[]).slice()};
  /* 1) Teklif ETMEDEN önce kendi kanonik kapısı */
  const q0 = dealQuote(teklif);
  if (!q0.ok){
    sonuc.karar = automatic?'bekle':'gecersiz';
    sonuc.why = (q0.fatal && q0.fatal[0]) || (q0.reasons && q0.reasons[0]) ||
                'teklif uygulanabilir değil';
    return sonuc;
  }
  /* 2) ALICI değerlendirir — oyuncuyla AYNI aiRespond yolu */
  sonuc.tur = 1;
  const r1 = aiRespond(target, teklif);
  sonuc.karar = r1.v;
  sonuc.why = r1.why || '';
  if (r1.v === 'kabul'){
    sonuc.uygulandi = executeDeal(teklif);
    return sonuc;
  }
  if (r1.v === 'red') return sonuc;

  /* 3) KARŞI TEKLİF — tek tur. Alıcının istediği ekler teklif edenin
        vermesi gereken maddelerdir. */
  if (r1.v === 'karsi' && Array.isArray(r1.add) && r1.add.length){
    const karsi = {from:proposer.id, to:target.id,
                   give:teklif.give.concat(r1.add), want:teklif.want.slice()};
    sonuc.karsi = r1.add.slice();
    sonuc.tur = 2;
    /* 3a) Karşı teklif kanonik olarak uygulanabilir mi? */
    const q1 = dealQuote(karsi);
    if (!q1.ok){
      sonuc.karar = 'karsi-gecersiz';
      sonuc.why = (q1.reasons && q1.reasons[0]) || 'karşı teklif uygulanabilir değil';
      return sonuc;
    }
    /* 3b) TEKLİF EDEN karşı teklifi DELTA olarak değerlendirir.
       ÖLÇÜLEN HATA: önce `tersi` teklifi kurulup `evalOffer` ile
       bakılıyordu. Bu, SİMETRİK antlaşmayı (pact/ally/nap) teklif
       eden için SAF MALİYET sayıyordu — oysa antlaşmadan o da
       yararlanıyor. Sonuç: teklif edenin kendi teklifine bakışı bile
       negatif çıkıyordu (ölçüldü: net −22.8) ve karşı teklif 3 seed
       boyunca HİÇ kabul edilmiyordu (karsi-kabul = 0).
       DOĞRUSU: teklif eden zaten orijinal teklifi yapmaya karar
       vermişti; karar YALNIZ EK karşılık hakkındadır. Ek, antlaşmanın
       teklif edene değerinin belirli bir oranını aşmadıkça kabul
       edilir. */
    const budget=aiCounterBudget(proposer,target,teklif,r1.add);
    const ekDeger=budget.extraValue, tavan=budget.cap;
    const ozelKilit = (typeof diploBlocked === 'function') &&
                      diploBlocked(proposer, target);
    if (ozelKilit || ekDeger > tavan){
      sonuc.karar = 'karsi-red';
      sonuc.why = ozelKilit
        ? 'doktrin anlaşmayı yasaklıyor'
        : ('istenen ek karşılık fazla — ' + Math.round(ekDeger) +
           ' değerinde ek, kabul tavanı ' + Math.round(tavan));
      return sonuc;
    }
    /* 3c) İKİNCİ karşı tur YOK — kabul veya ret. */
    sonuc.karar = 'karsi-kabul';
    sonuc.uygulandi = executeDeal(karsi);
    return sonuc;
  }
  sonuc.karar = 'red';
  return sonuc;
}

/* MP-DIPLO5 NF-5 — AI'nın "şu devlete savaş ilan et" isteğine askerî kapısı (RNG yok, salt okunur). Gerekçeler ayrı ayrı. */
function aiWarOnGate(ai,enemy,sender,give){
  if(!enemy||enemy.dead)return {ok:false,why:'Hedef devlet yok'};
  if(!warSupportReach(ai,enemy,sender,give))return {ok:false,why:'Hedefe askerî erişimimiz yok (bilinen hedef sistemi ya da rota yok; pakete geçiş izni eklemek erişimi açabilir)'};
  const allied=sender&&sender.war&&sender.war[enemy.id]?aiKnownPower(ai,sender):0;
  if(aiKnownPower(ai,enemy)>Math.max(1,aiKnownPower(ai,ai)+allied)*2.5)return {ok:false,why:'Bilinen güç oranı bu savaş için çok elverişsiz'};
  if(typeof aiWarBudget==='function'&&!aiWarBudget(ai,enemy).ok)return {ok:false,why:'Savaş bütçemiz bu savaşı taşımıyor'};
  return {ok:true};
}
function aiRespond(ai, offer){
  /* ═══ FAZ 86C.1: İŞE dealQuote İLE BAŞLA ═══
     ÖLÇÜLEN ZAFİYET: eski hâl yalnız `q.fatal` bakıyordu. fatal=[] ama
     q.ok=false olan teklifler (ör. gönderende yetersiz Etki) canDeliver
     TRUE döndüğü için "kabul" edilebiliyordu. Artık q.ok false ise
     fatal olsun olmasın İLK ANLAMLI GEREKÇEYLE kesin RET. evalOffer
     yalnız geçerli, normalize edilmiş teklif için çalıştırılır. */
  const q = (typeof dealQuote === 'function') ? dealQuote(offer) : null;
  if (q && !q.ok){
    const neden = (q.fatal && q.fatal[0]) || (q.reasons && q.reasons[0]) ||
                  'Teklif uygulanabilir değil';
    return {v:'red', why:neden, quote:q};
  }
  /* MP-DIPLO5 NF-5: AI'dan istenen son tarihsiz Savaş Sözü kabulde hemen ilan edilir; warJoin ile aynı askerî kapıdan (erişim, bilinen güç)
     ve AI'nın kendi savaş bütçesinden geçer. p37'de yalnız ilişkiye bakılıyordu: erişimi olmayan hedefe karşı da ödemeyle kabul ediliyordu. */
  {const won=(offer.want||[]).find(x=>x.t==='warOn'&&x.until===undefined);if(won){const g=aiWarOnGate(ai,G.emps[won.target],G.emps[offer.from],offer.give||[]);if(!g.ok)return {v:'red',why:g.why};}}
  const join=(offer.want||[]).find(x=>x.t==='warJoin');
  if(join){const g=aiWarJoinGate(ai,G.emps[join.target],G.emps[offer.from],offer.give||[]);if(!g.ok)return {v:'red',why:g.why};}
  /* SAVAŞ-DAVET-PAKT.0: paktı bozma şartı — onurlu AI ciddi neden olmadan pazarlık etmez; diğerleri ihlalin bedelini fiyata katar (itemValue) */
  const breach=join&&join.breakNap&&warNapUntil(ai,G.emps[join.target])?aiNapBreach(ai,G.emps[join.target],G.emps[offer.from]):null;
  if(breach&&breach.refuse)return {v:'red',why:G.emps[join.target].name+' ile saldırmazlık sözümüzü ciddi bir neden olmadan bozmayız'};
  const ev = evalOffer(ai, offer);
  /* ═══ FAZ 86C: SERT KİLİT PARA İLE AŞILAMAZ ═══ */
  if (ev.hardLock)
    return {v:'red', ev, why:(ev.why && ev.why[0]) || 'Doktrin anlaşmayı yasaklıyor'};
  /* Karşı tarafın istenenleri fiziksel olarak verebildiği ayrıca sınanır. */
  if (!canDeliverItems(ai, offer.want, G.emps[offer.from]))
    return {v:'red', ev, why:'İstediğin şeyleri veremeyiz.'};

  if (ev.net > 0) return {v:'kabul', ev};
  {const sub=(offer.want||[]).find(x=>x.t==='vassal');if(sub)return {v:'red',ev,why:'Teslim reddedildi: '+warVassalSubmitCost(ai,sub,G.emps[offer.from]).why.join(' · ')};}   // BETA-WAR-GOALS.0: teslime kaynakla karşı teklif yok

  /* Eksiği GERÇEKTEN kapatan bir karşı teklif kur.
     Önceki sürüm yetersiz miktar önerip sonsuz döngüye giriyordu:
     artık ya açığı tam kapatır ya da açıkça imkânsız olduğunu söyler. */
  let gap = -ev.net * 1.06;                    // küçük güvenlik payı
  const from = G.emps[offer.from];
  const extra = [];
  /* evalOffer kazancı 'trust' ile ölçekler; karşı teklif hesabı da
     aynı ölçeği kullanmalı. Aksi hâlde AI kendi istediği miktarı
     ekledikten sonra bile "yetersiz" diyordu. */
  /* FAZ 86C: ölçek KANONİK quote'tan gelir — AI ayrı formül
     kopyalamaz (eskiden rel/220 + dip formülü burada tekrarlanıyordu
     ve evalOffer'ın capped çarpanıyla uyuşmuyordu). */
  const trustT = Math.max(.35, ev.gainMul || 1);

  // teklifte hâlihazırda ne kadar kaynak var? (üst üste yığmayı engelle)
  const already = {};
  for (const it of offer.give) if (it.t === 'res') already[it.r] = (already[it.r]||0) + it.v;

  const knownResources=aiKnownResources(ai,from,offer.give);
  /* P59-BORSA-İLAN.0 R1: siyasi yükümlülük içermeyen pakette açık yalnız Etki ile kapatılır (normal mal anlık aktarılamaz). */
  const order = typeof dealPolitical==='function'&&!dealPolitical((offer.give||[]).concat(offer.want||[]))?['etk']:['ala','min','ene','tuk'];
  for (const r of order){
    if (gap <= 0) break;
    const have = Math.max(0, (knownResources[r]||0) - (already[r]||0));
    if (have < 80) continue;
    const unit = itemValue(ai, {t:'res', r, v:100}, from) / 100 * trustT;   // birim değer
    if (unit <= 0) continue;
    const needAmt = Math.ceil(gap / unit);
    const canGive = Math.floor(have * .80);
    const take = Math.min(needAmt, canGive);
    /* 86F: küçük açıkta da asgari 20 birim teklif edilebilir.
       Eski take<20 kapısı, yeterli stok varken kaynağı atlayıp
       çok daha değerli teknoloji istiyordu. Stok tavanını denetle. */
    if (canGive < 20) continue;
    // YUKARI yuvarla — aşağı yuvarlamak minik bir açık bırakıp
    // sonraki kalemlerin "çok küçük" diye atlanmasına yol açıyordu
    const rounded = Math.min(canGive, Math.max(20, Math.ceil(take / 10) * 10));
    extra.push({t:'res', r, v: rounded});
    gap -= rounded * unit;
  }

  // hâlâ açık varsa teknolojiyle kapatmayı dene
  if (gap > 0){
    const av = Object.keys(aiKnownTechs(ai,from,offer.give)).filter(t => !ai.techs[t] && TECHS[t])
      .map(id=>({id,value:itemValue(ai,{t:'tech',id},from)*trustT}))
      .filter(x=>x.value>0)
      .sort((a,b)=>a.value-b.value || (a.id<b.id?-1:a.id>b.id?1:0));
    /* 86F: Açığı kapatan EN KÜÇÜK teknolojiyi seç. Tek teknoloji
       yetmiyorsa en büyük katkıyla ilerle; eşitlik ID ile deterministik.
       Kaynak karşılıkları hâlâ önce denenir, ikinci pazarlık turu yoktur. */
    while(gap>0&&av.length){
      const enough=av.findIndex(x=>x.value>=gap);
      const pick=av.splice(enough>=0?enough:av.length-1,1)[0];
      extra.push({t:'tech',id:pick.id});gap-=pick.value;
    }
  }

  if (gap <= 2) gap = 0;                 // yuvarlama artığını yok say
  if (gap <= 0 && extra.length){
    /* FAZ 86C.1: karşı teklifin KENDİSİ de kanonik quote'tan geçer;
       AI uygulanamaz bir karşı teklif öneremez. */
    if (typeof dealQuote === 'function'){
      const kq = dealQuote({from:offer.from, to:offer.to,
        give:(offer.give || []).concat(extra), want:(offer.want || []).slice(),
        born:offer.born, expires:offer.expires});
      if (!kq.ok)
        return {v:'red', ev,
                why:(kq.reasons && kq.reasons[0]) || 'Karşı teklif uygulanabilir değil'};
    }
    const list = extra.map(dealLabel).join(', ');
    return {v:'karsi', add: extra, ev,
            why:(breach?'Saldırmazlık sözümüzü bozmanın bedeli yüksek. ':'')+'Şunları da eklersen kabul ederiz: ' + list};
  }

  // açık kapatılamıyor — ne kadar eksik olduğunu net söyle
  const short = Math.round(Math.max(gap, -ev.net));
  const askMain = offer.want.map(i => dealLabel(i)).join(', ') || 'bu anlaşma';
  if(short===0&&offer.want.some(i=>i.t==='portTransit'))
    return {v:'red',ev,why:askMain+' için karşılıklı yarar oluşmadı. Şartları değiştirin.'};
  return {v:'red', ev,
          why: askMain + ' için elindekiler yetersiz. Yaklaşık ' + short +
               ' değerinde daha fazlasını masaya koymalısın — ya da daha az şey istemelisin.'};
}

/* AI'nın oyuncuya kendiliğinden teklif kurması */
/* P59-BORSA-İLAN.0 R1: siyasi olmayan teklif paketinde AI'nın anlık mal tatlandırıcısı yerine Etki (diplomatik ödeme). Nominal mal
   miktarının dörtte biri, AI'nın Etki stoğunun dörtte biriyle sınırlı; 20'nin altı teklif edilmez. RNG yok. */
function aiSweetEtk(e,amt){const v=Math.floor(Math.min(amt*.25,(e.res.etk||0)*.25)/10)*10;return v>=20?[{t:'res',r:'etk',v}]:[];}
function aiProposeTo(ai, target){
  const give = [], want = [];
  if (ai.war[target.id]){
    const ratio = totalPower(ai) / (aiKnownPower(ai,target) + 1);
    want.push({t:'peace'});
    if (ratio < .6){
      // kaybediyor: tazminat öner
      const r = (ai.res.min > ai.res.ene) ? 'min' : 'ene';
      const amt = Math.round(Math.min(ai.res[r] * .3, 600) / 50) * 50;
      if (amt >= 100) give.push({t:'res', r, v: amt});
    } else if (ratio > 1.7){
      // kazanıyor: haraç iste
      want.push({t:'tribute', r:'ene', v: 8});
    }
  } else {
    const theirLux = intelOf(ai,target.id)>=2?ownLuxury(target):{};
    const wantLux = LUX_KEYS.filter(k => theirLux[k] && !(ai.luxOwn && ai.luxOwn[k]));
    if (wantLux.length && !(ai.pact && ai.pact[target.id])){
      want.push({t:'pact'});
      const r = 'min';
      const amt = Math.round(Math.min(ai.res[r] * .2, 400) / 50) * 50;
      if (amt >= 100) give.push(...aiSweetEtk(ai,amt));   /* P59 R1 */
    } else if (G.emps.some(x=>ai.war[x.id]&&aiKnownWar(ai,target,x)) && !ai.ally[target.id] && canAlly(ai, target)){
      want.push({t:'ally'});
      give.push({t:'intel'});
    } else {
      // müttefikimiz bizim için savaşta kaldıysa onu kurtarmayı teklif et
      // sınırını kapalı tutan komşudan geçiş izni iste
      if (!(target.passage && target.passage[ai.id]) && !ai.ally[target.id] && rnd() < .4){
        want.push({t:'passage'});
        const r = 'min';
        const amt = Math.round(Math.min(ai.res[r] * .2, 400) / 50) * 50;
        if (amt >= 100) give.push(...aiSweetEtk(ai,amt));   /* P59 R1 */
        return {from: ai.id, to: target.id, give, want};
      }
      const stuck = G.emps.find(x => !x.dead && !x.wild && x.id !== ai.id &&
        x.proxyWar && x.proxyWar[target.id] === ai.id && x.war[target.id]);
      if (stuck && ai.ally[stuck.id]){
        want.push({t:'peaceWith', target: stuck.id});
        const r = 'min';
        const amt = Math.round(Math.min(ai.res[r] * .25, 500) / 50) * 50;
        if (amt >= 100) give.push({t:'res', r, v: amt});
      }
    }
  }
  if (!want.length) return null;
  return {from: ai.id, to: target.id, give, want};
}

/* ---------- MECLİS KONUŞMALARI ---------- */
const SPEECH = {
  war:['Barış güzeldir ama sınırlarımız kanla çizildi.',
       'Zayıflık davettir. Bu meclis güçlüye saygı duymalı.',
       'Silahlarımızı bırakırsak bizi kim koruyacak?'],
  dip:['Bu masada oturmak bile bir zaferdir. Onu harcamayalım.',
       'Galaksi savaşla değil sözle birleşir.',
       'Komşumuzun derdi bizim derdimizdir.'],
  eco:['Ticaret yolları kapalıyken kimse zengin olmaz.',
       'Bu kararın maliyetini kim ödeyecek? Rakamları konuşalım.',
       'Refah paylaşıldıkça büyür.'],
  sci:['Bilgi saklandığında çürür. Paylaşılmalı.',
       'Bu sorunun cevabı laboratuvarda, mecliste değil.',
       'Geleceği anlayan onu yönetir.'],
  turtle:['Sınırlarımızı savunmak saldırganlık değildir.',
       'Kalelerimiz kimseyi tehdit etmiyor.',
       'Biz kimseye gitmeyiz; kimse de bize gelmesin.']
};
function aiSpeech(e){
  const p = aiProfile(e);
  const best = ['war','dip','eco','sci','turtle'].reduce((a,b)=> (p[b]||0) > (p[a]||0) ? b : a, 'dip');
  const lines = SPEECH[best] || SPEECH.dip;
  return lines[Math.floor(rnd()*lines.length)];
}
/* ---------- AI KONSEY KURMA ----------
   Kuruluş hakkı (Pasifist 2+ ya da ödenmiş D0), etki ve gönüllüleri olan AI konseyi
   kendi kurar; şartlar oyuncuyla aynı councilGate'ten gelir. Pasifist olmayan AI yalnız
   diplomasiye yatkınsa bu bedeli öder (AI tercihi, kural değil). Oyuncu kurmazsa galakside yine de bir meclis doğar. */
/* KÜLTÜR-V3-KALİTE.1B: kültür açık galakside sabit 60 ay beklemesi ve %18 zarı yoktur. Şartlar councilGate'tedir; zaman, kurucunun kendi
   kararıdır: diplomasi eğilimi, uzun vadeli hedef, açık savaş, başkent tehdidi, kritik ekonomi ve gönüllü sayısı. RNG çekmez, alan yazmaz.
   Kültür kapalı galaksi eski takvimi aynen sürdürür (Save8 / RNG eşitliği). */
const AI_COUNCIL={esik:.8,hedef:{influence:.3,federation:.25,trade:.2,security:-.1,regional:-.25,recovery:-.5}};
function aiCouncilWill(e,q){
 const wars=G.emps.filter(o=>!o.dead&&!o.wild&&!o.crisisSide&&e.war[o.id]).length;
 return aiProfile(e).dip*.8+(q.right==='etik'?.15:.1)+(AI_COUNCIL.hedef[e.aiStrategy?.objective?.kind]||0)+Math.min(.2,(q.have-COUNCIL_VOLUNTEERS)*.05)
  -wars*.2-(aiObservedThreat(e,e.home,false)>0?.3:0)-(aiEconomyPlan(e).critical?.4:0)+Math.min(.15,(G.cncAge||0)/400);
}
/* Konseye karar vermiş ve yalnız Etkisi eksik kalan AI, seçmeli Etki harcamalarını (gizli operasyon, istihbarat paktı, kültür komutu) erteler. */
function aiCouncilSaving(e){
 if(!cultureOn()||!e.ai||councilExists()||councilPaceYears()===0||RACES[e.race].dip<=.02||!councilRight(e))return false;
 const q=canFoundCouncil(e);return q.code==='etki'&&q.have+q.wait>=COUNCIL_VOLUNTEERS&&aiCouncilWill(e,q)>=AI_COUNCIL.esik;
}
function aiFoundCouncilByChoice(){
 let best=null;
 for(const e of G.emps){
  if(e.dead||e.wild||e.crisisSide||!e.ai||RACES[e.race].dip<=.02||!councilRight(e))continue;
  const q=canFoundCouncil(e),wait=q.code==='gonullu'&&q.have+q.wait>=COUNCIL_VOLUNTEERS&&!councilCallOf(e.id);
  if(!q.ok&&!wait)continue;
  const will=aiCouncilWill(e,q);if(will<AI_COUNCIL.esik)continue;
  if(wait){councilInvite(e);continue;}
  if(!best||will>best.will)best={e,will};
 }
 if(!best)return;
 const r=foundCouncil(best.e);
 if(r.ok&&typeof UI!=='undefined'&&UI&&UI.councilFounded)UI.councilFounded(best.e);
}
function aiTryFoundCouncil(){
  if (councilExists()) return;
  if (councilPaceYears() === 0) return;
  // erken oyunda kimse kurmaz — ay sayacı, gün/yıl senkronundan bağımsız
  G.cncAge = (G.cncAge || 0) + 1;
  if (cultureOn()) return aiFoundCouncilByChoice();
  if (G.cncAge < 60) return;                   // ~5 yıl
  const cands = G.emps.filter(e => {
    if (e.dead || e.wild || !e.ai) return false;
    const right = councilRight(e);
    if (!right || right !== 'etik' && aiProfile(e).dip < .5) return false;
    if (RACES[e.race].dip <= .02) return false;
    const q = canFoundCouncil(e);
    /* yalnız oyuncu yanıtı eksikse çağrı açılır (küçük galaksi / çok oyunculu); RNG tüketmez */
    if (q.code === 'gonullu' && q.have + q.wait >= COUNCIL_VOLUNTEERS && !councilCallOf(e.id)) councilInvite(e);
    return q.ok;
  });
  if (!cands.length) return;
  // en diplomatik ve en zengin aday öne çıkar
  cands.sort((a,b)=>{
    const pa = aiProfile(a), pb = aiProfile(b);
    return (pb.dip * 400 + b.res.etk) - (pa.dip * 400 + a.res.etk);
  });
  const asked = cands.find(e => councilCallOf(e.id) && !councilCallOf(e.id).x), founder = asked || cands[0];   // oyuncu onayı alınmış çağrı bekletilmez
  if (!asked && rnd() > .18) return;          // her ay değil, zamanla
  const r = foundCouncil(founder);
  if (r.ok && UI && UI.councilFounded) UI.councilFounded(founder);
}


/* ─────────────────────────────────────────────────────────────
   HAFIZA MEKANİZMASI
   AI geçmişi hatırlar: kim ihanet etti, kim sözünde durdu.
   Her olayın ağırlığı (w) ve unutulma hızı (fade) farklıdır —
   ihanet neredeyse hiç unutulmaz, yağmalanan kervan çabuk geçer.
   ───────────────────────────────────────────────────────────── */
const MEM_KINDS = {
  ihanet      :{n:'ittifakı bozup saldırdı', w:-95, fade:.03},
  komplo      :{n:'gizlice aramızı bozdu',    w:-42, fade:.04},
  sahteBayrak :{n:'suçunu bize yıkmaya çalıştı', w:-70, fade:.02},
  paktBozdu   :{n:'verdiği sözü çiğnedi',    w:-62, fade:.05},
  konseyIhlal :{n:'konsey kararını çiğnedi', w:-52, fade:.07},
  savasIlan   :{n:'sana savaş ilan etti',    w:-46, fade:.11},
  sistemAldi  :{n:'toprağını işgal etti',    w:-40, fade:.07},
  sabotaj     :{n:'tesisini sabote etti',    w:-42, fade:.13},
  casusYakalan:{n:'sınırına casus soktu',    w:-30, fade:.18},
  yaptirim    :{n:'sana ambargo uyguladı',   w:-26, fade:.20},
  kervanYagma :{n:'kervanını yağmaladı',     w:-18, fade:.26},
  sinirGergin :{n:'sınırında asker yığıyor', w:-14, fade:.30},

  yardimEtti  :{n:'savaşta yanında durdu',   w:+58, fade:.05},
  ittifakKurdu:{n:'seninle ittifak kurdu',   w:+42, fade:.10},
  teknolojiVer:{n:'sana teknoloji verdi',    w:+28, fade:.17},
  ticaretActi :{n:'ticaret yollarını açtı',  w:+22, fade:.21},
  konseyDestek:{n:'konseyde seni destekledi',w:+20, fade:.23},
  barisImzala :{n:'seninle barış imzaladı',  w:+18, fade:.25},
  gecisIzni   :{n:'sınırını sana açtı',      w:+16, fade:.27},
  hediye      :{n:'sana hediye gönderdi',    w:+14, fade:.31},
  ticaretGuveni:{n:'düzenli gerçek kargo teslim etti',w:4,fade:.25},
  fiiliDestek:{n:'ortak savaşta fiilî destek verdi',w:18,fade:.12},
  sozAksadi:{n:'yapabilirken kabul edilmiş desteği ulaştırmadı',w:-6,fade:.40},
  yukumluluk:{n:'mali yükümlülüğünü düzenli yerine getirdi',w:4,fade:.25}
};

/* Bir olayı hafızaya yaz. subject = HATIRLAYAN, aboutId = HAKKINDA. */
// 89A: Kaynak kimliği yalnız ücretli olay çözümünde üretilir; RNG kullanmaz.
function memoryEvent(actor){
  actor.memoryEventSeq = (Number.isSafeInteger(actor.memoryEventSeq) && actor.memoryEventSeq >= 0
    ? actor.memoryEventSeq : 0) + 1;
  return actor.id + ':' + actor.memoryEventSeq;
}
function forgetMemoryEvent(subject, aboutId, source){
  // Eski v8 anıları kaynak taşımaz: hangi suçun anısı olduklarını tahmin etme.
  if (typeof source !== 'string' || !source || !subject || !subject.mem || !subject.mem[aboutId]) return;
  subject.mem[aboutId] = subject.mem[aboutId].filter(m => m.source !== source);
  if (!subject.mem[aboutId].length) delete subject.mem[aboutId];
}
function remember(subject, aboutId, kind, source){
  if (!subject || subject.dead || subject.wild) return;
  if (aboutId === undefined || aboutId === null || aboutId === subject.id) return;
  const K = MEM_KINDS[kind];
  if (!K) return;
  /* MİZAÇ: militarist kini ağır yaşar, pasifist zor tutar.
     Yalnız olumsuz anılar ölçeklenir — iyilik herkeste aynı sayılır. */
  const P = (typeof personaOf === 'function') ? personaOf(subject) : null;
  const w0 = (K.w < 0 && P) ? K.w * P.grudge : K.w;
  subject.mem = subject.mem || {};
  const list = subject.mem[aboutId] || (subject.mem[aboutId] = []);
  const now = G.memAge || 0;
  /* Aynı türden taze kayıt varsa yenisini açma, mevcudu derinleştir:
     beş kez kervan yağmalamak beş anı değil, tek derin yara olsun. */
  let recent = null;
  for (const m of list) if (m.k === kind && m.source === source && now - m.t < 12) recent = m;
  if (recent){
    recent.v = clamp(recent.v + w0 * .35, -150, 150);
    recent.t = now;
  } else {
    // İftira kayıtları ayrı çözülür; tekrarlanan taze suçun %35 ağırlığı korunur.
    const value = source && list.some(m => m.k === kind && now - m.t < 12) ? w0 * .35 : w0;
    list.push(Object.assign({k:kind, v:value, t:now}, source ? {source} : {}));
    if (list.length > 14) list.shift();
  }
}

/* Concrete event evidence uses the existing bounded memory, not a second
   trust ledger. Small repeated actions have a per-kind/partner cooling period. */
function rememberEvidence(subject,other,kind,source,cooldown=6){
 if(!subject||!other||subject===other||subject.dead||other.dead||!subject.contact?.[other.id]||typeof source!=='string')return false;
 const list=subject.mem?.[other.id]||[],now=G.memAge||0;
 if(list.some(m=>m.k===kind&&(m.source===source||now-m.t<cooldown)))return false;
 remember(subject,other.id,kind,source);return true;
}
function diplomaticSupportEvidence(record,helper,beneficiary){
 if(!record||!helper||!beneficiary||helper===beneficiary||!jointBinding(helper,beneficiary))return false;
 const key=helper.id+':'+beneficiary.id,source='support:'+record.campaign+':'+key;
 if(record.memorySupport?.[key])return false;
 (record.memorySupport||(record.memorySupport={}))[key]=true;
 return rememberEvidence(beneficiary,helper,'fiiliDestek',source,6);
}
function diplomaticBattleEvidence(front,actor,damage){
 if(!front||front.parent===null||front.legacy||damage<=0)return;
 const root=G.warLedger?.fronts.find(f=>f.id===front.campaign),i=front.sides.indexOf(actor.id);
 const beneficiary=root&&G.emps[root.sides[root.roles.indexOf(front.roles[i])]];
 if(beneficiary&&beneficiary!==actor)diplomaticSupportEvidence(front,actor,beneficiary);
}
function diplomaticHelpAssessment(subject,helper,p){
 const no=reason=>({available:false,reason});
 if(!subject||!helper||!p||!jointBound(p,helper.id)||!jointFront(p.campaign,p.role,helper.id,p.enemy))return no('Yürürlükte ortak yükümlülük yok');
 if(intelOf(subject,helper.id)<3)return no('Yardım kapasitesi yeterince bilinmiyor');
 const view=aiView(subject);if(!view.ctx.visible.has(helper.home))return no('Kendi savunma durumu gözlenemiyor');
 if(Object.keys(helper.war||{}).some(id=>helper.war[id]&&+id!==p.enemy&&!G.emps[id]?.wild))return no('Başka savaş veya kendi savunması var');
 if(aiEconomyPlan(helper).critical||aiObservedThreat(helper,helper.home)>0)return no('Kendi savunması veya ekonomik kapasitesi yetersiz');
 const av=jointAvailable(helper,p).fleets.filter(f=>view.ctx.visible.has(jointAt(f))&&!f.mv&&!f.path.length);
 const possible=av.some(f=>{const q=aiKnownRoute(helper,f,f.sys,p.target,subject);return q&&q.eta<=180;});
 return possible?{available:true,reason:'Gözlenen hazır filo ve erişilebilir rota vardı'}:no('Ulaşılabilir hazır kuvvet yok');
}
function diplomaticUnmetSupport(p){
 if(!p||!p.requester&&p.requester!==0)return;
 const subject=G.emps[p.requester];if(!subject)return;
 for(const id of p.members){if(id===subject.id||!(p.responses[id]||'').startsWith('Kabul:')||p.fleets.some(row=>row.owner===id&&row.arrived))continue;
  const helper=G.emps[id];if(diplomaticHelpAssessment(subject,helper,p).available)rememberEvidence(subject,helper,'sozAksadi','unmet:'+p.id+':'+id,12);
 }
}

/* Aylık solma + sınır gerginliğinin kendiliğinden anı üretmesi */
function memTick(){
  G.memAge = (G.memAge || 0) + 1;
  for (const e of G.emps){
    if (e.dead || e.wild) continue;
    /* aiProfile sonsuza kadar önbellekteydi: ideoloji reformu ve darbe
       sonrası profil güncellenmiyordu. Aylık tazeliyoruz. */
    e._prof = null;

    const P = (typeof personaOf === 'function') ? personaOf(e) : null;
    const forgive = P ? P.forgive : 1;
    if (e.mem){
      for (const id in e.mem){
        const list = e.mem[id];
        for (let j = list.length - 1; j >= 0; j--){
          const K = MEM_KINDS[list[j].k];
          /* Pasifist yaraları çabuk kapatır, militarist kanatır */
          const fd = (K ? K.fade : .2) * (list[j].v < 0 ? forgive : 1);
          list[j].v *= (1 - fd * .06);
          if (Math.abs(list[j].v) < 1.2) list.splice(j, 1);
        }
        if (!list.length) delete e.mem[id];
      }
    }
    for (const o of G.emps){
      if (o.dead || o.wild || o.id === e.id) continue;
      // 94D.1: adjacency is not evidence of hostile military activity.
      /* Hafıza ilişkiyi kendine çeker */
      const t = trustOf(e, o.id);
      if (t) e.rel[o.id] = clamp(e.rel[o.id] + clamp(t * .012, -.9, .9), -100, 100);
    }
  }
}


/* ═══════════════════════════════════════════════════════════════════
   FISILTI AĞLARI — zayıfın silahı
   Doğrudan savaşamayacak kadar küçük ama diplomatik olarak becerikli
   devletler, Etki puanını kullanarak İKİ BAŞKA devletin arasını bozar.
   Amaç hayatta kalmak: iki devi birbirine düşür, sen nefes al.
   ═══════════════════════════════════════════════════════════════════ */

const WHISPER_COST = 45;          // etki bedeli
const FALSE_FLAG_EXTRA    = 35;   // sahte bayrağın ek etki bedeli
const FALSE_FLAG_RISK_MUL = 1.55; // sahte iz bırakmak ifşa riskini artırır
const WHISPER_BASE = .05;         // taban aylık deneme şansı

/* Bu devlet fısıltı yapabilir mi ve ne kadar isteklidir? */
function whisperAptitude(e){
  if (!e || e.dead || e.wild || !e.ai) return 0;
  if (e.res.etk < WHISPER_COST) return 0;
  const prof = (typeof aiProfile === 'function') ? aiProfile(e) : {dip:.5, war:.5, sci:.5};
  const P    = (typeof personaOf === 'function') ? personaOf(e) : null;

  /* Diplomatik beceri temel yetenektir */
  let apt = prof.dip * .8 + prof.sci * .2;

  /* Mizaç: entrika zayıfın ve tüccarın işidir, militarist küçümser */
  if (P){
    if (P.n === 'Tüccar')       apt *= 1.45;
    else if (P.n === 'Pasifist')apt *= 1.35;
    else if (P.n === 'Fanatik Arındırıcılar') apt *= 1.10;
    else if (P.n === 'Militarist')   apt *= .45;   // "kılıcım varken niye fısıldayayım"
  }
  /* Gölge Konseyi ve Panoptikon doktrinleri entrikayı meslek edinir */
  if (typeof hasCivic === 'function'){
    if (hasCivic(e, 'shadow')) apt *= 1.8;
    if (hasCivic(e, 'panopt')) apt *= 1.3;
  }
  /* ZAYIFLIK ÇARPANI — asıl motivasyon budur.
     Galaksinin ortalamasından zayıfsan entrikaya muhtaçsın. */
  let ortalama = 0, n = 0;
  for (const o of G.emps){
    if (o.dead || o.wild) continue;
    ortalama += aiKnownPower(e,o); n++;
  }
  ortalama = n ? ortalama / n : 1;
  const benim = totalPower(e) + 1;
  const zayiflik = clamp(ortalama / benim, .5, 3.0);
  return apt * zayiflik;
}

/* Hedef çifti seç: bana en çok tehdit olan İKİ devlet, birbirine
   ne kadar yakınsa fısıltı o kadar değerli. */
function whisperTarget(e){
  const cands = G.emps.filter(o =>
    !o.dead && !o.wild && o.id !== e.id && e.contact[o.id] && aiOpPolicy(e,o,'whisper'));
  if (cands.length < 2) return null;

  let best = null;
  for (let i = 0; i < cands.length; i++){
    for (let j = i + 1; j < cands.length; j++){
      const a = cands[i], b = cands[j];
      if (aiKnownWar(e,a,b)) continue;

      /* Tehdit algısı: ikisi de benden güçlüyse ve bana yakınsa tehlike */
      const myPow = totalPower(e) + 1;
      const tA = clamp(aiKnownPower(e,a) / myPow, 0, 4);
      const tB = clamp(aiKnownPower(e,b) / myPow, 0, 4);
      let skor = (tA + tB) * .55;

      /* Aralarındaki yakınlık büyükse bozmak daha kıymetli */
      const aralari = intelOf(e,a.id)>=3 ? trustOf(a,b.id) : 0;
      if (intelOf(e,a.id)>=3&&a.ally[b.id]) skor += 1.4;                // ittifaklarını bozmak en kârlısı
      skor += clamp(aralari / 60, -.5, 1.0);

      /* Bana düşmansa onu birine bulaştırmak ekstra değerli */
      if (a.war[e.id] || b.war[e.id]) skor += .9;
      if ((typeof grudgeOf === 'function') &&
          (grudgeOf(e, a.id) > 30 || grudgeOf(e, b.id) > 30)) skor += .5;

      /* Militarist devleti kışkırtmak daha kolay: barut zaten kuru */
      if (typeof personaOf === 'function'){
        if (personaOf(a).n === 'Militarist') skor += .45;
        if (personaOf(b).n === 'Militarist') skor += .45;
      }
      /* Sınır komşusu olmayan ikiliyi kavga ettirmek zordur */
      const komsu = aiKnownSystems(e,a.id).some(sy=>sy.lanes.some(l=>aiKnownSystem(e,G.sys[l])?.owner===b.id));
      if (!komsu) skor -= .8;

      if (!best || skor > best.skor) best = {a, b, skor};
    }
  }
  return (best && best.skor > .9) ? best : null;
}

/* Fısıltı operasyonu: iki devletin arasına kin ek */
/* ── Fısıltı olasılıkları ──
   Hem AI hem OYUNCU aynı formülleri kullanır; arayüz bu iki
   fonksiyonu çağırarak oyuncuya gerçek oranları gösterir. */
function whisperSuccessChance(e){
  const prof = (typeof aiProfile === 'function') ? aiProfile(e) : {dip:.5, sci:.5};
  /* Diplomasi ikna eder, bilim izleri temizler */
  return clamp(.45 + prof.dip * .28 + prof.sci * .12, .20, .88);
}
function whisperExposureRisk(e, a, b){
  const prof = (typeof aiProfile === 'function') ? aiProfile(e) : {dip:.5, sci:.5};
  let risk = .18;
  if (typeof hasCivic === 'function'){
    if (hasCivic(e, 'shadow')) risk = .04;                 // Gölge Konseyi
    if (hasCivic(e, 'panopt')) risk -= .03;
    if (a && hasCivic(a, 'counter')) risk += .11;
    if (b && hasCivic(b, 'counter')) risk += .11;
  }
  risk -= prof.dip * .05 + prof.sci * .04;
  /* Hedefin sensör ağı da iz bırakır */
  const sens = ((a && a.mods && a.mods.sensor) || 0) + ((b && b.mods && b.mods.sensor) || 0);
  risk += sens * .03;
  return clamp(risk, .02, .60);
}

/* blame verilirse SAHTE BAYRAK: kurbanlar suçu üçüncü tarafta bilir.
   Kazanç büyük — ama ifşa olursa üç devlet birden düşman kesilir. */
function whisperCheck(e, a, b, blame){
  for (const target of [a,b]){
    const q = spyTargetCheck(e, target);
    if (!q.ok) return q;
  }
  if (a.id === b.id) return {ok:false, why:'İki farklı hedef seç'};
  if (a.war[b.id] || b.war[a.id]) return {ok:false, why:'Zaten savaştalar — bozacak bir şey yok'};
  if (blame){
    if (G.emps[blame.id] !== blame || blame.dead || blame.wild ||
        [e.id,a.id,b.id].includes(blame.id)) return {ok:false, why:'Suçlanacak devlet geçersiz'};
    if (!a.contact[blame.id] || !b.contact[blame.id])
      return {ok:false, why:'Hedefler suçlanan tarafı tanımıyor — inandırıcı olmaz'};
  }
  const cost = WHISPER_COST + (blame ? FALSE_FLAG_EXTRA : 0);
  return e.res.etk >= cost ? {ok:true, cost} : {ok:false, why:cost + ' etki gerekir'};
}
/* whisperLog eski karşı istihbarat sözleşmesini korur. opLog yalnız actor
   ekranının özetidir; ikinci bir mağdur/soruşturma kaydı açılmaz. */
function whisperResult(e, a, b, blame, basari, ifsa, source){
  const cost = WHISPER_COST + (blame ? FALSE_FLAG_EXTRA : 0);
  const outcome = basari ? (ifsa ? 'basari-ifsa' : 'basari') : (ifsa ? 'ifsa' : 'sonucsuz');
  const msg = (basari ? a.name + ' ile ' + b.name + ' arası bozuldu' : 'Fısıltı sonuçsuz kaldı') +
    (blame && basari ? (ifsa ? ' — iftira açığa çıktı' : ' — suç ' + blame.name + ' üstüne yıkıldı') : '') +
    (ifsa ? ' · ağın ifşa oldu' : ' · anında ifşa olmadı');
  e.opLog = e.opLog || [];
  e.opLog.push({t:G.memAge || 0, k:blame?'whisperFrame':'whisper', o:a.id, other:b.id,
    caught:ifsa, outcome, cost, actorSummary:msg});
  if (e.opLog.length > 20) e.opLog.splice(0,e.opLog.length-20);
  // ok eski runWhisper sözleşmesinde etki başarısıdır; resolved ücretli denemedir.
  return {ok:basari, resolved:true, basarili:basari, ifsa, caught:ifsa, outcome, cost, msg, source};
}
function runWhisper(e, a, b, blame){
  const q = whisperCheck(e, a, b, blame);
  if (!q.ok) return Object.assign({resolved:false},q);
  e.res.etk -= WHISPER_COST + (blame ? FALSE_FLAG_EXTRA : 0);
  const source = memoryEvent(e);
  let ifsaRisk = whisperExposureRisk(e, a, b);
  if (blame) ifsaRisk *= FALSE_FLAG_RISK_MUL;      // iz gizlemek zordur
  ifsaRisk = clamp(ifsaRisk, .02, .75);
  const basari = rnd() < whisperSuccessChance(e) * (blame ? .88 : 1);
  /* SAHTE BAYRAK: kurbanlar öfkelerini masum üçüncü tarafa yöneltir */
  if (basari && blame && typeof remember === 'function' &&
      blame.id !== a.id && blame.id !== b.id && blame.id !== e.id){
    remember(a, blame.id, 'komplo', source);
    remember(b, blame.id, 'komplo', source);
    a.rel[blame.id] = clamp(a.rel[blame.id] - 18, -100, 100);
    b.rel[blame.id] = clamp(b.rel[blame.id] - 18, -100, 100);
    if (blame.id === 0)
      say('İKİ DEVLET SENİ SUÇLUYOR — yapmadığın bir komplo üstüne yıkıldı', 'war');
  }
  if (basari && typeof remember === 'function'){
    /* İki taraf da diğerini suçlar — kaynak görünmez kalır */
    remember(a, b.id, 'sinirGergin');
    remember(b, a.id, 'sinirGergin');
    a.rel[b.id] = clamp(a.rel[b.id] - 9, -100, 100);
    b.rel[a.id] = clamp(b.rel[a.id] - 9, -100, 100);
    /* İttifakları varsa çatlatmaya çalış */
    if (a.ally[b.id] && rnd() < .25){
      a.ally[b.id] = false; b.ally[a.id] = false;
      if (typeof setColdWar === 'function') setColdWar(a, b, 3);
      if (a.id === 0 || b.id === 0)
        say('İTTİFAKIN ÇATLADI — arkasında bir el olabilir', 'war');
    }
  }
  /* İfşa: kaynak ortaya çıkarsa iki taraf da fısıldayana kin tutar */
  if (rnd() < ifsaRisk){
    if (typeof remember === 'function'){
      /* Sahte bayrak ifşası çok daha ağırdır: suçu yıkılmak istenen
         taraf da olayı öğrenir ve üç devlet birden düşman kesilir. */
      const kind = blame ? 'sahteBayrak' : 'casusYakalan';
      remember(a, e.id, kind);
      remember(b, e.id, kind);
      if (blame && blame.id !== e.id){
        remember(blame, e.id, 'sahteBayrak');
        blame.rel[e.id] = clamp(blame.rel[e.id] - 35, -100, 100);
        /* yıkılmak istenen taraf temize çıkar */
        forgetMemoryEvent(a, blame.id, source);
        forgetMemoryEvent(b, blame.id, source);
        if (blame.id === 0) say('ADIN TEMİZE ÇIKTI — komployu ' + e.name + ' kurmuş', 'win');
      }
    }
    a.rel[e.id] = clamp(a.rel[e.id] - 22, -100, 100);
    b.rel[e.id] = clamp(b.rel[e.id] - 22, -100, 100);
    if (a.id === 0 || b.id === 0)
      say('FISILTI AĞI İFŞA OLDU — ' + e.name + ' arayı bozmaya çalışıyormuş', 'war');
    return whisperResult(e, a, b, blame, basari, true, source);
  }
  return whisperResult(e, a, b, blame, basari, false, source);
}

/* ── OYUNCU FISILTISI ──
   Oyuncu da aynı riske tabidir: aynı başarı formülü, aynı ifşa riski,
   aynı gecikmeli komplo ifşası ve aynı "İstihbarat Sabotajı" savaş
   nedeni. Entrika yapan bedelini öder — oyuncu dahil. */
function playerWhisper(a, b, blame){
  const e = G.p;
  const r = runWhisper(e, a, b, blame);
  if (!r.resolved) return r;
  e.whisperLog = e.whisperLog || [];
  e.whisperLog.push({a:a.id, b:b.id, ok:r.ok, ifsa:r.ifsa, source:r.source,
                     blame: blame ? blame.id : undefined,
                     t:(G.memAge || 0), found:r.ifsa});
  if (e.whisperLog.length > 40) e.whisperLog.shift();
  return Object.assign({},r,{ok:true, basari:r.ok});
}

/* ── SAHTE BAYRAK HEDEFİ ──
   Suçu kime yıkmalı? En kârlısı, kurbanların zaten şüphelendiği ve
   bizim de zayıflatmak istediğimiz güçlü bir üçüncü taraftır.
   Yalnız becerikli entrikacılar dener: Gölge Konseyi ve Tüccarlar. */
function pickBlameTarget(e, a, b){
  if (e.res.etk < WHISPER_COST + FALSE_FLAG_EXTRA) return null;
  const P = (typeof personaOf === 'function') ? personaOf(e) : null;
  let egilim = 0;
  if (typeof hasCivic === 'function' && hasCivic(e, 'shadow')) egilim += .55;
  if (P){
    if (P.n === 'Tüccar')            egilim += .42;
    else if (P.n === 'Fanatik Arındırıcılar') egilim += .26;
    else if (P.n === 'Pasifist')     egilim += .22;
    else if (P.n === 'Militarist')   egilim -= .10;   // dolambaçlı yolu sevmez
  }
  if (rnd() > clamp(egilim, 0, .70)) return null;

  const cands = G.emps.filter(o => !o.dead && !o.wild &&
    o.id !== e.id && o.id !== a.id && o.id !== b.id &&
    e.contact[o.id] && intelOf(e,a.id)>=3 && intelOf(e,b.id)>=3 && a.contact[o.id] && b.contact[o.id] && aiOpPolicy(e,o,'whisperFrame'));
  if (!cands.length) return null;

  let best = null;
  for (const o of cands){
    /* Taban inandırıcılık: her devletin gizli ajandası olduğu varsayılır */
    let skor = .40;
    /* Kurbanlar ondan zaten hoşlanmıyorsa suç kolay yapışır */
    skor += clamp((-a.rel[o.id] - b.rel[o.id]) / 160, -.25, .90);
    /* Kârlılık: güçlü bir rakibi düşman etmek işimize gelir */
    skor += clamp(aiKnownPower(e,o) / (totalPower(e) + 1), 0, 3) * .28;
    if (typeof grudgeOf === 'function') skor += grudgeOf(e, o.id) / 140;
    /* Komşuluk iftirayı inandırıcı kılar */
    const komsu = aiKnownSystems(e,o.id).some(sy=>sy.lanes.some(l=>[a.id,b.id].includes(aiKnownSystem(e,G.sys[l])?.owner)));
    if (komsu) skor += .30;
    /* Harika inşa eden devlet zaten şüphe çeker — günah keçisi olmaya hazır */
    if (typeof megaBuilds === 'function' && megaBuilds(o).some(w=>aiView(e).ctx.visible.has(w.sys.id))) skor += .35;
    if (!best || skor > best.skor) best = {o, skor};
  }
  return (best && best.skor > .70) ? best.o : null;
}

/* Aylık fısıltı turu — diploTick çağırır */
function whisperTick(){
  for (const e of G.emps){
    if (e.dead || e.wild || !e.ai) continue;
    const apt = whisperAptitude(e);
    if (apt <= 0) continue;
    if (rnd() > clamp(WHISPER_BASE * apt, .005, .22)) continue;

    const t = whisperTarget(e);
    if (!t) continue;
    const blame = pickBlameTarget(e, t.a, t.b);
    const r = runWhisper(e, t.a, t.b, blame);
    if (!r.resolved) continue;
    e.whisperLog = e.whisperLog || [];
    /* found: sonradan çözüldü mü? Faz 4'te karşı istihbarat bu kaydı
       yıllar sonra ortaya çıkarabilir. İfşa olmuş operasyon zaten
       bilindiğinden yeniden çözülmez. */
    e.whisperLog.push({a:t.a.id, b:t.b.id, ok:r.ok, ifsa:r.ifsa, source:r.source,
                       blame: blame ? blame.id : undefined,
                       t:(G.memAge||0), found:r.ifsa});
    /* Kayıt defteri ifşa penceresinden (CI_MAX_AGE = 20 yıl) kısa
       olmamalı. 24 kayıtla sınırlıyken çok aktif bir fısıltıcının eski
       operasyonları daha çözülemeden siliniyor, yani entrika cezasız
       kalıyordu. Artık önce soğumuş dosyalar (çözülmüş ya da ifşa
       penceresini geçmiş) budanır; çözülmemiş taze izler korunur. */
    const simdiW = G.memAge || 0;
    if (e.whisperLog.length > 24){
      const taze = e.whisperLog.filter(w => !w.found && w.ok &&
                                            (simdiW - w.t) <= CI_MAX_AGE);
      const soguk = e.whisperLog.filter(w => !(!w.found && w.ok &&
                                            (simdiW - w.t) <= CI_MAX_AGE));
      /* önce soğuk dosyaları at; hâlâ taşıyorsa en eski taze izi bırak */
      e.whisperLog = soguk.slice(Math.max(0, soguk.length - Math.max(0, 40 - taze.length)))
                          .concat(taze);
      if (e.whisperLog.length > 40) e.whisperLog = e.whisperLog.slice(-40);
    }
  }
}


/* ═══════════════════════════════════════════════════════════════════
   KARŞI İSTİHBARAT — GECİKMELİ İFŞA
   Bir fısıltı operasyonu anında yakalanmadıysa iz bırakır. Bilimi ve
   diplomasisi güçlü devletler bu izi aylar, hatta yıllar sonra
   tesadüfen çözebilir. Entrika unutulmaz; sadece gecikir.
   ═══════════════════════════════════════════════════════════════════ */

const CI_BASE      = .012;   // aylık taban çözme şansı
const CI_MAX_AGE   = 240;    // 20 yıldan eski izler soğur

/* Bir devletin komplo çözme gücü */
function counterIntel(e){
  if (!e || e.dead || e.wild) return 0;
  const prof = (typeof aiProfile === 'function') ? aiProfile(e) : {sci:.5, dip:.5};
  let ci = prof.sci * .65 + prof.dip * .35;
  if (typeof hasCivic === 'function'){
    if (hasCivic(e, 'counter')) ci *= 2.2;      // Karşı İstihbarat doktrini
    if (hasCivic(e, 'panopt'))  ci *= 1.4;      // Panoptikon
    if (hasCivic(e, 'shadow'))  ci *= 1.3;      // gölgeyi gölge tanır
  }
  ci *= 1 + (e.mods && e.mods.sensor ? e.mods.sensor * .18 : 0);
  return ci;
}

/* Aylık tarama: mağdurlar geçmişteki komployu çözebilir mi? */
function counterIntelTick(){
  const simdi = G.memAge || 0;
  for (const casus of G.emps){
    if (casus.dead || casus.wild || !casus.whisperLog) continue;

    for (const w of casus.whisperLog){
      if (w.found || !w.ok) continue;            // zaten bilinen ya da başarısız
      const yas = simdi - w.t;
      if (yas < 2 || yas > CI_MAX_AGE) continue; // taze iz yok, çok eski iz soğuk

      const a = G.emps[w.a], b = G.emps[w.b];
      if (!a || !b || a.dead || b.dead) continue;

      /* İki mağdurdan güçlü olanı soruşturmayı yürütür */
      const ciA = counterIntel(a), ciB = counterIntel(b);
      const ci  = Math.max(ciA, ciB);
      if (ci <= 0) continue;

      /* İz zamanla soğur, ama casus hakkında istihbaratın varsa
         bağlantıyı kurmak kolaylaşır */
      const soguma = clamp(1 - yas / CI_MAX_AGE, .15, 1);
      let sans = CI_BASE * ci * soguma;
      if (typeof intelOf === 'function'){
        const lvl = Math.max(intelOf(a, casus.id), intelOf(b, casus.id));
        sans *= 1 + lvl * .45;                   // sızmış olmak delil verir
      }
      if (typeof hasCivic === 'function' && hasCivic(casus, 'shadow')) sans *= .35;

      if (rnd() > clamp(sans, 0, .30)) continue;

      /* ─── KOMPLO ORTAYA ÇIKTI ─── */
      w.found = true;
      w.foundAt = simdi;
      if (typeof remember === 'function'){
        /* Sahte bayraksa ceza katmerlidir: suçu yıkılmak istenen
           taraf da gerçeği öğrenir ve üç devlet birden düşman olur. */
        const sahte = (w.blame !== undefined) ? G.emps[w.blame] : null;
        const kind = sahte ? 'sahteBayrak' : 'komplo';
        remember(a, casus.id, kind);
        remember(b, casus.id, kind);
        if (sahte && !sahte.dead && sahte.id !== casus.id){
          remember(sahte, casus.id, 'sahteBayrak');
          sahte.rel[casus.id] = clamp(sahte.rel[casus.id] - 35, -100, 100);
          /* iftira temizlenir */
          forgetMemoryEvent(a, sahte.id, w.source);
          forgetMemoryEvent(b, sahte.id, w.source);
          if (sahte.id === 0)
            say('ADIN TEMİZE ÇIKTI — o komployu ' + casus.name + ' kurmuş', 'win');
          else if (casus.id === 0)
            say('SAHTE BAYRAĞIN ÇÖKTÜ — ' + sahte.name + ' de gerçeği öğrendi', 'war');
        }
      }
      a.rel[casus.id] = clamp(a.rel[casus.id] - 30, -100, 100);
      b.rel[casus.id] = clamp(b.rel[casus.id] - 30, -100, 100);
      /* Mağdurlar birbirine ısınır: ortak bir düşman buldular */
      a.rel[b.id] = clamp(a.rel[b.id] + 12, -100, 100);
      b.rel[a.id] = clamp(b.rel[a.id] + 12, -100, 100);

      /* Komplo galaksinin geri kalanında da itibar aşındırır */
      for (const x of G.emps){
        if (x.dead || x.wild || x.id === casus.id || x.id === a.id || x.id === b.id) continue;
        if (rnd() < .4) x.rel[casus.id] = clamp(x.rel[casus.id] - 8, -100, 100);
      }

      const yil = Math.round(yas / 12);
      if (a.id === 0 || b.id === 0)
        say('KOMPLO ORTAYA ÇIKTI — ' + casus.name + ', ' + yil +
            ' yıl önce ' + (a.id === 0 ? b.name : a.name) + ' ile aramızı bozmuş!', 'war');
      else if (casus.id === 0)
        say('FISILTIN AÇIĞA ÇIKTI — ' + a.name + ' ve ' + b.name +
            ' ' + yil + ' yıl önceki operasyonunu çözdü', 'war');
      break;                                     // ayda bir devlet, bir komplo
    }
  }
}


/* ═══════════════════════════════════════════════════════════════════
   FAZ 6 — AI UZAY İNŞAATI VE HARİKA HIRSI
   AI daha önce hiç uzay yapısı kurmuyordu; bu yüzden Megayapı
   Kıskançlığı yalnızca oyuncu inşa ettiğinde tetikleniyordu.
   Artık yapay zekâ da altyapı kurar ve zenginleşince harikaya soyunur.
   ═══════════════════════════════════════════════════════════════════ */

/* Bu sistemde hangi yapı mantıklı? Mega yapı yalnız zengin ve
   gelişmiş imparatorlukların hırsıdır. */
/* SAHA-MATERYAL-KABUL2: başkent kalkanının savaş koşulu. Yalnız başkentteki tehdide bakmak kararı ölü kılıyordu: o tehdidi oluşturan
   görünür düşman filosu, aiConstructionCandidate'in güvenlik süzgecinde (threatAtKnown>0) başkenti zaten aday dışı bırakır (ölçüm: tehditli
   her ayda süzgeç kapalı). Kalkan artık baskından önce kurulur: süren gerçek savaşta düşmanın BİLİNEN bir sistemi başkente en çok
   AI_SHIELD_REACH hiperhat (aiWarBudget'in savaş erişimiyle aynı sınır) uzaktaysa ya da kendi kolonisinde düşman tehdidi gözleniyorsa.
   Barışta yanlış; gizli bilgi, RNG ve dünya yazımı yok. */
const AI_SHIELD_REACH=6;
function aiShieldThreat(e,home){
  const foes=new Set(G.emps.filter(o=>!o.dead&&!o.wild&&!o.crisisSide&&e.war[o.id]).map(o=>o.id));
  if(!foes.size)return false;
  const known=aiView(e).systems,hops=new Map([[home.id,0]]),queue=[home.id];
  for(let i=0;i<queue.length;i++){
    const id=queue[i],depth=hops.get(id);
    if(foes.has(known[id]?.owner))return true;
    if(depth<AI_SHIELD_REACH)for(const n of G.sys[id].lanes)if(!hops.has(n)&&known[n]){hops.set(n,depth+1);queue.push(n);}
  }
  const seen=new Set();
  for(const c of e.colonies||[]){
    if(seen.has(c.s))continue;seen.add(c.s);
    const s=G.sys[c.s];if(s&&s.owner===e.id&&aiDefenseThreat(e,s)>150)return true;
  }
  return false;
}
function aiPickStruct(e,sys,plan=aiEconomyPlan(e),hasOwnYard){
  if (typeof STRUCTS === 'undefined' || typeof structAllowed !== 'function') return null;
  // Permission is pure; test candidates lazily, once per key in this search.
  let claim;
  const claimAt=()=>claim??(claim=claimOf(sys));
  const eligibility=new Map(),allowed=k=>{if(!eligibility.has(k))eligibility.set(k,structAllowed(e,sys,k,claimAt));return eligibility.get(k);};
  if (!Object.keys(STRUCTS).some(allowed)) return null;

  const karsilar = k => {
    const c = structCost(e, k);
    const pay = STRUCTS[k].mega ? 1.02 : 1.25;   // harikada tam bütçe yeter
    return Object.keys(c).every(r => (e.res[r] || 0) >= c[r] * (isStrategicResource(r)?1:pay));
  };
  if(sys.owner===e.id&&sys.id===e.home&&!plan.critical&&(e.inc.ene||0)>8&&(e.res.ene||0)>=300&&
    allowed('yorunge_kalkani')&&karsilar('yorunge_kalkani')&&aiShieldThreat(e,sys))return 'yorunge_kalkani';
  if(sys.surv.includes(e.id)&&strategicWorldV2()&&aiStrategicEconomyReady(e)&&!plan.critical){
    if(sys.owner===e.id&&!neutronDefenseOwned(sys)&&!sys.work?.some(w=>w.key==='notron_kale')&&
       (e.res.neu||0)>=strategicBatch('neu')&&allowed('notron_kale')&&karsilar('notron_kale'))return 'notron_kale';
    for(const p of sys.planets){
      const key=p.strategic,m=STRATEGIC[key];
      /* ÇIKARIM-TERRAFORM.0 A7: sınıf kilidi yok (structAllowed kanonik); kendi kolonisinde koloni tesisi kurulabiliyorsa yeğlenir */
      if(m?.orbit&&aiStrategicNeed(e,key)&&allowed(m.orbit)&&karsilar(m.orbit)&&!aiMaterialOrbitInUse(e,key)&&!aiPrefersColonyMine(e,p,key)&&(aiMaterialProject(e,key)||aiStrategicPlanned(e,key))){
        const upkeep=strategicOrbitalSites(e).reduce((sum,k)=>sum+STRATEGIC[k].energy,0);
        /* UZAY-ALTYAPI.0 A5: Biyomadde istasyonu ayda 2 yiyecek de ister; yiyecek geliri yetmiyorsa kurulmaz. */
        if((e.inc.ene||0)>=upkeep+m.energy+5&&(!m.food||(e.inc.yiy||0)>=m.food+2))return m.orbit;
      }
    }
  }
  const P = (typeof personaOf === 'function') ? personaOf(e) : null;
  const prof = aiProfile(e);

  /* ── HARİKA HIRSI ──
     Yeterince zengin ve teknolojik AI, galaksiyi değiştirecek bir
     yapıya soyunur. Zaten bir harika inşa ediyorsa ikinciye kalkmaz. */
  const zatenMega = (typeof megaBuilds === 'function') ? megaBuilds(e).length : 0;
  /* C6: tek kalmış kendi kapısının çiftini tamamlamak zenginlik eşiğine bağlı değil (yalnız kurulabilir ve bedeli karşılanır). */
  if (!zatenMega && allowed('kapi') && karsilar('kapi')){ const gp = aiGatePlan(e, sys, plan); if (gp && gp.completes) return 'kapi'; }
  if (!zatenMega){
    const tek = Object.keys(e.techs || {}).length;
    const zengin = (e.res.min || 0) > 2100 && (e.res.ala || 0) > 720;
    if (zengin && tek >= 11){
      /* Materyalist/Bilimci ve Yayılmacılar harikaya daha isteklidir */
      let hirs = .30 + prof.sci * .35 + prof.eco * .20;
      if (P){
        if (P.n === 'Yayılmacı') hirs += .20;
        else if (P.n === 'Fanatik Arındırıcılar') hirs -= .15;
        else if (P.n === 'Militarist') hirs -= .10;
      }
      if (typeof hasCivic === 'function' && hasCivic(e, 'megaeng')) hirs += .35;
      /* Karar aiStructTick'te bir kez verilir (e.megaWill); burada
         zar atmak hedef seçimi ile inşaat anını çelişkiye düşürüyordu. */
      if (e.megaWill){
        /* HABITAT-KÜLTÜR-HAZIRLIK.0 C6: kapı yalnız iki uç planıyla (aiGatePlan); plan yoksa tek kapı israfı seçilmez. Dyson
           her zaman önce değil: kapı çifti tamamlanıyorsa ya da enerji acil değilse ve ilk uç için gerçek ikinci uç varsa kapı. */
        const megalar = Object.keys(STRUCTS).filter(k => STRUCTS[k].mega && allowed(k) && karsilar(k));
        const gp = megalar.includes('kapi') ? aiGatePlan(e, sys, plan) : null;
        if (gp && (gp.completes || !megalar.includes('dyson') || (plan.rows.ene.urgency||0) <= 1)) return 'kapi';
        const rest = megalar.filter(k => k !== 'kapi');
        if (rest.length) return rest.sort((a,b)=>Number(b==='dyson')-Number(a==='dyson')||a.localeCompare(b))[0];
      }
    }
  }

  /* KÜLTÜR-V3-KALİTE.1B: benimsenmiş kültürün istediği tekil tesis (kapalı dünyada liste boş) */
  for(const k of aiCultureWants(e,plan))if(aiCultureSiteFor(e,sys,k)&&allowed(k)&&karsilar(k))return k;
  /* Productive infrastructure precedes idle relays/defences. No hidden threat read. */
  const oncelik=[];
  if(e.techs.x_observer&&!e.crisis&&(e.inc.ene||0)>8)oncelik.push('derin_goz');
  if(plan.rows.min.urgency>2)oncelik.push('maden_ist');
  if((e.inc.ara||0)<30)oncelik.push('bilim_ist');
  const border=sys.lanes.some(id=>{const r=aiKnownSystem(e,G.sys[id]);return r&&r.owner>=0&&r.owner!==e.id&&(e.war[r.owner]||(e.rel[r.owner]||0)<-40);});
  if((prof.war>.7||prof.turtle>.55)&&border)oncelik.push('platform');
  if(e.aiStrategy?.objective?.kind==='security'&&(border||sys.id===e.home)&&!plan.critical)oncelik.unshift('platform');
  if(prof.turtle>.55&&aiObservedThreat(e,sys.id)>0&&!plan.critical)oncelik.unshift('platform','kale_u');
  if(!(hasOwnYard??G.sys.some(s=>shipyardOwner(s)===e.id&&hasYard(s))))oncelik.push('tersane_h');
  if((e.trade?.links||[]).some(l=>!l.bl&&l.path?.includes(sys.id)))oncelik.push('tic_ist');
  oncelik.push('maden_ist','bilim_ist');
  /* C6: röle yalnız gerçek trafikli hatta, iki uç planıyla (aiRelayPlan): karşı ucu röleli bacağı tamamlar ya da karşı uç da bu devletçe
     kurulabilir ve iki röle bütçesi var. Her geçilen sisteme röle yok. */
  if(allowed('role')&&karsilar('role')&&aiRelayPlan(e,sys))oncelik.push('role');
  /* HABITAT-KÜLTÜR-HAZIRLIK.0 B4: dizi artık kurulduğu sistemden +3 hiperyol (TEKNİK-KABUL.0 B12; ilk sürüm +1) yerel görüş verir. AI yalnız gerçek ek görüş (şu an
     görmediği, kendine ait olmayan sistem) varsa diker; zaten görülen kapsamada israf yok. Sahipsizde ileri ikmal de sürer. */
  oncelik.push('karakol');if(allowed('sensor')&&karsilar('sensor')&&aiSensorGain(e,sys)>0)oncelik.push('sensor');

  for (const k of oncelik)
    if (allowed(k) && !STRUCTS[k].mega && karsilar(k)) return k;
  return null;
}

/* HABITAT-KÜLTÜR-HAZIRLIK.0 C6 — röle ağı ve kapı çifti planı. Kalıcı alan / RNG yok; plan her çağrıda gerçek durumdan (kurulu yapı,
   inşadaki iş, inşaat kuyruğu, kendi filolarının gerçek rotaları) türetilir. aiConstructionCandidate tek arama süresince trafik
   haritasını AI_RELAY_TRAFFIC'te tutar (çıkışta atılır). */
let AI_RELAY_TRAFFIC=null;
/* Arama penceresi: {e, traffic, pend:{role,kapi}}; pencere dışında her çağrı yeniden hesaplar. */
function aiC6Window(e){const w=AI_RELAY_TRAFFIC;if(!w)return null;if(w.e===null){w.e=e.id;w.traffic=null;w.pend={};}return w.e===e.id?w:null;}
function aiRelayTraffic(e){
 const w=aiC6Window(e);if(w&&w.traffic)return w.traffic;
 const m=new Map();
 for(const f of G.fleets){
  if(f.e!==e.id||!f.ships.length)continue;
  const seq=[],push=id=>{if(Number.isInteger(id)&&id>=0&&seq[seq.length-1]!==id)seq.push(id);};
  if(f.mv){push(f.mv.from);push(f.mv.to);}else push(f.sys);for(const id of f.path||[])push(id);
  const seen=new Set();
  for(let i=1;i<seq.length;i++){const a=seq[i-1],b=seq[i];if(i===1&&f.mv&&f.mv.gate||!G.sys[a]||!G.sys[a].lanes.includes(b))continue;
   const k=a<b?a*65536+b:b*65536+a;if(seen.has(k))continue;seen.add(k);m.set(k,(m.get(k)||0)+1);}
 }
 if(w)w.traffic=m;
 return m;
}
/* Bu devletin sys'te inşadaki işi ya da kuyruktaki görevi olan sistemler (anahtar başına). */
function aiPendingSystems(e,key){
 const w=aiC6Window(e);if(w&&w.pend[key])return w.pend[key];
 const set=new Set();
 for(const s of G.sys)if(s.work&&s.work.some(x=>x.key===key&&x.e===e.id))set.add(s.id);
 const q=G.construction?.queues;if(q)for(const list of Object.values(q))for(const t of list)if(t.empire===e.id&&t.key===key)set.add(t.system);
 if(w)w.pend[key]=set;
 return set;
}
function aiRelayEnd(e,sys){return relayEndUsable(e,sys)||aiPendingSystems(e,'role').has(sys.id);}
/* {completes,partner,traffic}: completes = karşı uç zaten röleli / rölesi gelmekte; ilk uçta karşı uç bu devletçe kurulabilir, hatta
   en az 2 kendi filosu var ve iki röle bütçesi (1,25×) karşılanıyor. */
function aiRelayPlan(e,sys){
 if(!sys||sys.built?.role!==undefined||sys.owner>=0&&sys.owner!==e.id||aiPendingSystems(e,'role').has(sys.id))return null;
 const traffic=aiRelayTraffic(e);let best=null,two=null;
 for(const o of sys.lanes){
  const t=traffic.get(sys.id<o?sys.id*65536+o:o*65536+sys.id)||0;if(!t)continue;const os=G.sys[o];if(!os)continue;
  let row=null;
  if(aiRelayEnd(e,os))row={completes:true,partner:o,traffic:t};
  else if(t>=2&&(os.owner===e.id||os.owner<0)){
   if(two===null){const c=structCost(e,'role');two=Object.keys(c).every(r=>(e.res[r]||0)>=c[r]*2.5);}
   if(two&&structAllowed(e,os,'role'))row={completes:false,partner:o,traffic:t};
  }
  if(row&&(!best||row.completes>best.completes||row.completes===best.completes&&(row.traffic>best.traffic||row.traffic===best.traffic&&row.partner<best.partner)))best=row;
 }
 return best;
}
/* Kapı çifti: iki uç da bu devletin kendi sisteminde (sahipsizdeki kapı kullanılmaz), uçlar arası ≥ AI_GATE_MIN_HOPS hiperhat.
   completes: başka bir kendi kapısı (kurulu ya da gelmekte) tek başına; ilk uç: başkent / tersane / koloni sistemi, en uzak uygun kendi
   kolonili sistem ikinci uç ve iki kapı bütçesi (1,02×). */
const AI_GATE_MIN_HOPS=5;
function aiHopsFrom(from){const d=new Map([[from,0]]),q=[from];for(let i=0;i<q.length;i++){const u=q[i];for(const v of G.sys[u].lanes)if(G.sys[v]&&!d.has(v)){d.set(v,d.get(u)+1);q.push(v);}}return d;}
function aiGatePlan(e,sys,plan){
 if(!sys||sys.owner!==e.id||G.cfg?.gates===false||sys.built?.kapi!==undefined)return null;
 const pend=aiPendingSystems(e,'kapi');if(pend.has(sys.id))return null;
 const own=[];for(const s of G.sys)if(s.id!==sys.id&&s.owner===e.id&&(s.built?.kapi===e.id||pend.has(s.id)))own.push(s);
 if(own.length%2===1){const hops=aiHopsFrom(sys.id);const lone=own.filter(s=>(hops.get(s.id)??0)>=AI_GATE_MIN_HOPS).sort((a,b)=>hops.get(b.id)-hops.get(a.id)||a.id-b.id)[0];
  return lone?{completes:true,partner:lone.id,hops:hops.get(lone.id)}:null;}
 const hub=sys.id===e.home||hasYard(sys)||sys.planets.some(p=>p.col&&p.owner===e.id);if(!hub)return null;   /* TEKNİK-KABUL.0 C9: koloninin sahibi p.owner (col.e alanı yok → yeni çift hiç başlamıyordu) */
 const c=structCost(e,'kapi');if(!Object.keys(c).every(r=>(e.res[r]||0)>=c[r]*2.04))return null;
 const hops=aiHopsFrom(sys.id);
 const far=G.sys.filter(s=>s.id!==sys.id&&s.owner===e.id&&(hops.get(s.id)??0)>=AI_GATE_MIN_HOPS&&s.planets.some(p=>p.col&&p.owner===e.id)&&structAllowed(e,s,'kapi'))
  .sort((a,b)=>hops.get(b.id)-hops.get(a.id)||a.id-b.id)[0];
 return far?{completes:false,partner:far.id,hops:hops.get(far.id)}:null;
}

/* B4: bu sistemde Sensör Dizisi kurulursa AI'ın ŞU AN görmediği, kendisine ait olmayan kaç sistemi görür (kanonik menzil + SENSOR_ARRAY_BONUS, bulutsu
   kuralı aynı). Salt okunur; AI yalnız kendi bilgisini (aiView görünürlüğü) kullanır. */
function aiSensorGain(e,sys){
  if(!sys||sys.built?.sensor!==undefined||sys.owner>=0&&sys.owner!==e.id)return 0;
  const visible=aiView(e).ctx.visible,range=1+SENSOR_ARRAY_BONUS+(e.mods.sensor|0);let n=0;   /* TEKNİK-KABUL.0 B12: kanonik menzil + 3 */
  for(const id of sensorRangeVision([[sys.id,range]]))if(!visible.has(id)&&G.sys[id].owner!==e.id)n++;
  return n;
}
/* İnşaatçı için hedef sistem seç: kendi bölgemizde, güvenli ve
   henüz yapısı olmayan bir yer. */
/* Candidate search is bounded after inexpensive economic/safety ranking.
   RemoteConstruction still owns legal routes, payments, movement and completion. */
function aiConstructionCandidate(e,f,budget={routes:6}){
 /* C6: röle trafik haritası yalnız bu arama süresince (aiRelayTraffic); çıkışta atılır. */
 const outer=AI_RELAY_TRAFFIC===null;if(outer)AI_RELAY_TRAFFIC={e:null,map:null};
 try{return aiConstructionCandidate0(e,f,budget);}finally{if(outer)AI_RELAY_TRAFFIC=null;}
}
function aiConstructionCandidate0(e,f,budget){
 const plan=aiEconomyPlan(e),view=aiView(e),assigned=new Set(Object.values(G.construction?.queues||{}).flat().map(t=>t.system));
 // Snapshot only inside this synchronous search: no cache survives movement/war/load.
 const danger=new Map();for(const hostileFleet of G.fleets){
  if(hostileFleet.e===e.id||!hostileFleet.ships.length||!isArmed(hostileFleet)||!hostile(e.id,hostileFleet.e))continue;
  const at=hostileFleet.mv?hostileFleet.mv.to:hostileFleet.sys;if(view.ctx.visible.has(at))danger.set(at,(danger.get(at)||0)+fleetPower(hostileFleet));
 }
 const threatAtKnown=sy=>(danger.get(sy.id)||0)+sy.lanes.reduce((n,id)=>n+(danger.get(id)||0)*.5,0);
 const candidates=[],inventory=aiShipInventory(e),navalReserve=inventory.combatUsage<e.cap*.35?(shipCost(e,'kor').ala||0)*2:0,cultureHold=aiCultureAlloy(e,plan,inventory);
 for(const sy of G.sys){
  const record=aiKnownSystem(e,sy);if(!record||!view.ctx.known.has(sy.id)||record.owner>=0&&record.owner!==e.id||assigned.has(sy.id)||sy.work?.length)continue;
  if(view.ctx.visible.has(sy.id)&&(sy.nest||sy.ruin)||view.ctx.pirates.has(sy.id)||threatAtKnown(sy)>0)continue;
  const key=aiPickStruct(e,sy,plan,inventory.yards.length>0);if(!key)continue;
  if((G.construction?.history||[]).some(t=>t.empire===e.id&&t.system===sy.id&&t.key===key&&['failed','lost'].includes(t.state)&&G.day-(t.finished||0)<120))continue;
  const cost=structCost(e,key);if(Object.entries(cost).some(([r,v])=>(e.res[r]||0)-(plan.committed[r]||0)<v*1.1+(r==='ala'&&!STRUCTS[key].culture?Math.max(navalReserve,cultureHold):0)))continue;   /* kültür tesisinin alaşımı aiCultureAlloy ile önceden ayrılır */
  const S=STRUCTS[key];if((S.g?.ene||0)<0&&plan.rows.ene.net<0)continue;
  if(plan.critical&&!Object.entries(S.g||{}).some(([r,v])=>v>0&&plan.rows[r]?.net<0&&plan.rows[r]?.months<6))continue;
  let benefit=0;for(const [r,v]of Object.entries(S.g||{}))benefit+=v*(1+(plan.rows[r]?.urgency||0)/8);
  if(S.culture)benefit+=AI_CULTURE.struct[key]||0;
  if(key==='dyson')benefit+=45*(1+plan.rows.ene.urgency/8);
  if(key==='platform')benefit+=threatAtKnown(sy)*.05;
  if(key==='yorunge_kalkani')benefit+=25;   /* SAHA-MATERYAL-KABUL2: ilk tersane halkasıyla aynı öncelik (tek yapı, yalnız savaşta seçilir) */
  if(S.deposit)benefit+=STRATEGIC[S.deposit].rate*9;
  if(S.material)benefit+=S.def/30;
  if(key==='tersane_h'&&!inventory.yards.length)benefit+=25;
  if(key==='karakol')benefit+=5; // claim has a real access benefit, no fabricated income
  if(key==='role'){const rp=aiRelayPlan(e,sy);if(rp)benefit+=rp.traffic*(rp.completes?3:1.5);}
  if(key==='kapi'){const gp=aiGatePlan(e,sy,plan);if(gp)benefit+=gp.hops*(gp.completes?4:2);
   /* TEKNİK-KABUL.0 C9b: aiPickStruct tek kalmış kendi kapısının çiftini Dyson'dan önce seçer; sıralama aynı kuralı izler: tamamlayan
      uç Dyson'un kendi fayda terimini de alır. Eskiden her Dyson adayı (45) tamamlayan kapıyı (sıçrama×4) geçiyor, ilk kapı yalnız kalıyordu. */
   if(gp&&gp.completes)benefit+=45*(1+plan.rows.ene.urgency/8);}
  const distance=dist(G.sys[f.sys],sy),score=benefit*20+(record.owner===e.id?40:0)-distance*.2-(cost.min||0)*.03-(cost.ala||0)*.08;
  candidates.push({sy,key,score,cost});
 }
 candidates.sort((a,b)=>b.score-a.score||a.sy.id-b.sy.id);
 for(const c of candidates.slice(0,6)){
  if(budget.routes<=0)break;budget.routes--;
  const route=typeof RemoteConstruction!=='undefined'?RemoteConstruction.route(e,f,c.sy,f.sys):aiKnownRoute(e,f,f.sys,c.sy.id)?.path;
  if(route)return {...c,route};
 }
 return null;
}
function aiStructTarget(e,f){return aiConstructionCandidate(e,f)?.sy||null;}

/* Aylık uzay inşaatı turu */
/* ═══ FAZ 62: AI GEZEGEN OTOMASYONU ═══
   Faz 61'in yönelim sistemi (col.auto) yalnız oyuncuda açıktı.
   AI kolonileri kurulunca odak alıyor ama otomasyon bayrağı
   düşmüyordu. Yeni koloniye odak verildiğinde AI için de açılır —
   directiveTick zaten tüm devletleri geziyor, bütçe kilidi ortak. */
function aiDirectiveTick(){
  for (const e of G.emps){
    if (e.dead || e.wild || e.crisisSide || !e.ai) continue;
    for (const c of (e.colonies || [])){
      const sys = G.sys[c.s];
      const pl = sys && sys.planets[c.p];
      if (!pl || !pl.col) continue;
      if (pl.col.auto !== undefined) continue;      // karar verilmiş
      /* Odağı olan her AI kolonisi otomasyona girer */
      pl.col.auto = !!pl.col.f;
    }
  }
}

function aiStructTick(){
 if(typeof startStruct!=='function')return;
 const remote=typeof RemoteConstruction==='undefined'?null:RemoteConstruction,searchBudget={routes:32};
 const actors=G.emps.filter(e=>!e.dead&&!e.wild&&!e.crisisSide&&e.ai&&e.id!==0),offset=Math.floor(G.day/30)%Math.max(1,actors.length);
 for(const e of actors.slice(offset).concat(actors.slice(0,offset))){
  const plan=aiEconomyPlan(e),tech=Object.keys(e.techs||{}).length;
  if(tech>=11&&(e.res.min||0)>1900&&e.megaWill===undefined){const prof=aiProfile(e),P=personaOf(e);let chance=.30+prof.sci*.35+prof.eco*.20+(P?.n==='Yayılmacı'?.20:P?.n==='Fanatik Arındırıcılar'?-.15:P?.n==='Militarist'?-.10:0);e.megaWill=rnd()<clamp(chance,0,.85);}
  e.megaReserve=!megaBuilds(e).length&&e.megaWill&&!plan.critical&&plan.policy==='growth'&&(e.res.min||0)>1900&&(e.res.ala||0)>500?780:0;
  const builders=G.fleets.filter(f=>f.e===e.id&&fleetHasRole(f,'insaat')),hab={};
  for(const f of builders){
   if(remote&&remote.tasks(f).length||f.sys<0||f.path?.length||f.mv||f.combat||f.building!==undefined||f.ships.some(sh=>sh.busy!==undefined))continue;
   if(cultureOn()&&aiCultureBuilder(e,f,hab))continue;
   const candidate=aiConstructionCandidate(e,f,searchBudget);
   if(!candidate){AIDiagnostics.note('builder:no-safe-funded-target',e);continue;}
   const result=remote?remote.enqueue(f,candidate.sy.id,candidate.key):{ok:f.sys===candidate.sy.id?startStruct(e,candidate.sy,candidate.key,f):aiMove(e,f,candidate.sy.id)};
   AIDiagnostics.note(result.ok?'builder:assigned':'builder:rejected',e,null,result.ok?candidate.key:result.why);
  }
  const inv=aiShipInventory(e),count=(inv.counts.ins||0)+(inv.pending.ins||0);
  if(count>=2){AIDiagnostics.note('builder:covered',e);continue;}
  const yard=inv.yards.filter(s=>!(s.yardLock>(G.memAge||0))&&s.queue.length<Math.max(2,yardCount(s))).sort((a,b)=>a.queue.length-b.queue.length||a.id-b.id)[0];
  if(!yard||!shipBuildAccess(e,'ins').ok){AIDiagnostics.note('builder:no-usable-yard',e);continue;}
  const probe={e:e.id,id:-1,sys:yard.id,mv:null,path:[],ships:[{c:'ins'}]},candidate=aiConstructionCandidate(e,probe,searchBudget);
  if(!candidate){AIDiagnostics.note('builder:no-pending-work',e);continue;}
  const cost=shipCost(e,'ins'),commit=aiConstructionCommitment(e),up=SHIPS.ins.up*Math.max(.1,1+(e.mods.upMul||0));
  const funded=Object.entries(cost).every(([r,v])=>(e.res[r]||0)-v-(commit[r]||0)-(candidate.cost[r]||0)>=(r==='ala'?40:r==='min'?80:0));
  const net=(e.inc.ene||0)-inv.queuedEnergy-up;
  if(!funded||inv.usage+SHIPS.ins.sz>e.cap*.92||net<0&&(e.res.ene||0)<-net*12){AIDiagnostics.note('builder:budget-or-maintenance',e);continue;}
  if(aiShipPurchaseSustainable(e,'ins',aiEconomyPlan(e),candidate.cost)&&queueShip(e,yard,'ins'))AIDiagnostics.note('builder:paid-replacement',e,null,candidate.key);
 }
}

/* ═══════════════════════════════════════════════════════════════════
   FAZ 7 — LOJİSTİK FARKINDALIĞI
   AI ikmal hattının koptuğunu fark eder ve filosunu geri çeker.
   Bu, "sonsuz derin sefer" davranışını kırar; savaşlar sınır
   bölgelerinde yoğunlaşır, galaksinin öbür ucuna dalış biter.
   ═══════════════════════════════════════════════════════════════════ */

/* Filonun sığınabileceği en yakın ikmal düğümü */
function nearestSupplySystem(e, f){
  const sid = f.sys >= 0 ? f.sys : (f.mv ? f.mv.to : -1);
  if (sid < 0) return null;
  const gorulen = new Set([sid]);
  let sinir = [sid];
  for (let d = 1; d <= 10; d++){
    const sonraki = [];
    for (const id of sinir){
      for (const l of G.sys[id].lanes){
        if (gorulen.has(l)) continue;
        gorulen.add(l);
        if (typeof isSupplyNode === 'function' && isSupplyNode(e, G.sys[l])) return G.sys[l];
        sonraki.push(l);
      }
    }
    if (!sonraki.length) break;
    sinir = sonraki;
  }
  return null;
}

function aiLogisticsTick(){
  if (typeof fleetSupply !== 'function') return;
  for (const f of G.fleets){
    if (!f.ships || !f.ships.length) continue;
    const e = G.emps[f.e];
    if (!e || e.dead || e.wild || !e.ai) continue;
    if (f.combat) continue;                       // çatışmadan kaçamaz

    if (typeof guardLocked === 'function' && guardLocked(f)) continue;  // FAZ 31
    const sup = fleetSupply(e, f);
    /* Hat sağlamsa bir şey yapma */
    if (sup > .55){ f.retreating = false; continue; }

    /* Zaten geri çekiliyorsa hedefe varana kadar karışma */
    if (f.retreating && (f.path && f.path.length)) continue;

    /* Filo ne kadar yıpranmış? Yaralı filo daha çabuk döner. */
    let saglik = 0, n = 0;
    for (const sh of f.ships){ saglik += sh.h; n++; }   // sh.h zaten 0–1 oran
    saglik = n ? saglik / n : 1;

    /* Karar: ikmal ne kadar kopuksa ve filo ne kadar yıpranmışsa
       geri çekilme isteği o kadar güçlü. Savaşçı AI biraz daha inatçı. */
    const prof = aiProfile(e);
    const inat = prof.war * .25;
    const cekilmeIstegi = (1 - sup) * .8 + (1 - saglik) * .5 - inat;
    if (cekilmeIstegi < .35) continue;

    const hedef = nearestSupplySystem(e, f);
    if (!hedef || hedef.id === f.sys) continue;
    /* Koridor hakkı rota hesaplanmadan ÖNCE verilmeli */
    f.retreating = true;
    if (typeof orderMove === 'function' && orderMove(f, hedef.id, false, true)){
      f.ord = null;
    } else {
      f.retreating = false;                  // gerçekten kapana kısılmış
    }
  }
}


/* ═══════════════════════════════════════════════════════════════════
   FAZ 8.5 — FİLO TERHİSİ
   Faz 8'de bakım maliyetleri arttı ve bazı AI'lar enerji gelirini
   eksiye düşürüp hazinesini tüketiyordu. Artık batmakta olan bir
   imparatorluk savaşta değilken en ucuz gemilerini terhis edip
   ekonomisini toparlıyor.
   ═══════════════════════════════════════════════════════════════════ */

/* En ucuzdan pahalıya: önce korvetler gider */
const DISBAND_ORDER = ['kor', 'muh', 'kru', 'zir'];

function aiDisbandTick(){
  for (const e of G.emps){
    if (e.dead || e.wild || !e.ai) continue;

    const gelir = (e.inc && e.inc.ene) || 0;
    const stok  = e.res.ene || 0;
    /* Kaç ay dayanır? Gelir eksiyse stok erir. */
    const kalanAy = gelir >= 0 ? 999 : stok / Math.max(1, -gelir);

    /* Savaşta olmak terhisi zorlaştırır ama imkânsız kılmaz:
       tamamen iflas etmektense küçülmek yeğdir. */
    let savasta = false;
    for (const w in e.war) if (e.war[w]) savasta = true;

    /* ═══ FAZ 37: KAPASİTE AŞIMI DA TERHİS SEBEBİ ═══
       ÖLÇÜM (Faz 36 şüphesi doğrulandı ama farklı yönden):
       terhis yalnız ENERJİ krizine bakıyordu. Pakt feshinde
       kapasite 71→46 düşünce AI'lar aşıma giriyor, aşım cezası
       enerjiyi eritiyor ve ancak o zaman tepki veriyorlardı —
       geç ve aşırı (72→15). Artık aşımı doğrudan görüyorlar. */
    const kul = (typeof fleetUsage === 'function') ? fleetUsage(e) : 0;
    const kapasite = Math.round(e.cap || 0);
    const asim = Math.max(0, kul - kapasite);

    const kriz  = kalanAy < 6  || stok < 40;
    const sikinti = kalanAy < 18;
    if (!sikinti && !asim) { e.disbandStreak = 0; continue; }
    if (savasta && !kriz && !asim) continue;     // savaşta yalnız kriz/aşımda terhis

    /* Ne kadar küçülmeli? Açığı kapatacak kadar. */
    let hedefKesinti = gelir < 0 ? -gelir * 1.25 : 0;
    if (stok < 40) hedefKesinti = Math.max(hedefKesinti, 12);
    /* Aşım varsa öncelik onda: ceza katlanarak arttığı için
       önce kapasiteye inmek gerekir. */
    const asimHedef = asim > 0 ? asim : 0;
    if (hedefKesinti <= 0 && asimHedef <= 0) continue;

    let kesilen = 0, sayi = 0, kesilenSz = 0;
    for (const cls of DISBAND_ORDER){
      if (kesilen >= hedefKesinti && kesilenSz >= asimHedef) break;
      for (const f of G.fleets){
        if (f.e !== e.id || !f.ships.length) continue;
        if (f.combat) continue;                  // çatışmadaki filo dağıtılmaz
        for (let i = f.ships.length - 1; i >= 0; i--){
          /* İKİ HEDEF: bakım açığı VE kapasite aşımı. İkisi de
             kapandıysa dur — aşırı terhis ekonomiyi savunmasız
             bırakıyordu (ölçümde 72→15 düşüş görüldü). */
          if (kesilen >= hedefKesinti && kesilenSz >= asimHedef) break;
          if (f.ships[i].c !== cls) continue;
          /* Savaştaysa son savunma gücünü tamamen eritme */
          if (savasta && fleetPower(f) < 400) break;
          const sz = SHIPS[cls].sz || 1;
          if(f.ships.length===1)fleetLost(f,'disband');
          f.ships.splice(i, 1);
          kesilen += SHIPS[cls].up * (1 + (e.mods ? e.mods.upMul : 0));
          kesilenSz += sz;
          sayi++;
        }
      }
    }
    /* Boşalan filoları temizle */
    G.fleets = G.fleets.filter(f => f.e !== e.id || f.ships.length);

    if (sayi){
      e.disbandStreak = (e.disbandStreak || 0) + 1;
      /* Terhis edilen gemilerin bir kısmı alaşım olarak geri döner */
      e.res.ala = (e.res.ala || 0) + sayi * 6;
      if (e.id === 0)
        say(sayi + ' gemi terhis edildi — bakım yükü hafifledi', 'war');
    }
  }
}


/* ═══════════════════════════════════════════════════════════════════
   FAZ 10 — AI CASUSLUK OPERASYONLARI
   Denetimde ortaya çıktı: runOp yalnızca oyuncu tarafından
   çağrılıyordu. AI istihbarat topluyor ama hiç kullanmıyordu.
   Artık mizacına ve stratejik ihtiyacına göre operasyon seçiyor.
   ═══════════════════════════════════════════════════════════════════ */

/* 87B: Standart operasyonların uygunluğu yürütmeyle aynı saf kapıdan.
   Mevcut %40 rezerv politikası GERÇEK (doktrin/etik dahil) maliyet üzerindedir.
   Puan, kota, risk ve fırsat zarını değiştirmez; RNG tüketmez. */
/* Selection policy only. Player operation execution/quotes remain unchanged. */
function aiOperationClass(key){
  return ['filoPlan','kervan','sorusturma','ambargoKir'].includes(key)?'passive':
    ['calTech','stealTech','yalan'].includes(key)?'active':'hostile';
}
function aiOpPolicy(e,o,key){
  const kind=aiOperationClass(key),war=!!e.war[o.id],rel=e.rel[o.id]||0;
  const protectedPair=protectedDiplomaticPair(e,o),kin=grudgeOf(e,o.id);
  if(kind==='passive')return true;
  if(protectedPair||(!war&&rel>35))return false;
  if(kind==='active')return war||rel<=20;
  return war||rel<-25&&kin>=15;
}
function aiPassiveIntel(e){
  if((e._aiSpyNext||0)>G.day||spiesUsed(e)>=spyCap(e))return;
  const candidates=G.emps.filter(o=>o!==e&&!o.dead&&!o.wild&&!o.crisisSide&&e.contact[o.id]&&
    intelOf(e,o.id)<3&&!(e.spy&&e.spy[o.id])&&spyAssignQuote(e,o.id).ok);
  candidates.sort((a,b)=>(Number(!!e.war[b.id])*100+grudgeOf(e,b.id)+3-intelOf(e,b.id))-
    (Number(!!e.war[a.id])*100+grudgeOf(e,a.id)+3-intelOf(e,a.id))||a.id-b.id);
  if(candidates[0]&&assignSpy(e,candidates[0].id))e._aiSpyNext=G.day+90;
}
function aiStandardOpReady(e, o, key){
  if(!aiOpPolicy(e,o,key))return false;
  const q = opQuote(e, o, key);
  return q.ok && Object.keys(q.cost).every(r =>
    (e.res[r] || 0) >= q.cost[r] * 1.4);
}

/* Hangi operasyon şu an mantıklı? Puanlar ihtiyaca göre verilir. */
function aiPickOp(e, o){
  if (typeof OPS === 'undefined' || typeof intelOf !== 'function') return null;
  if (!spyTargetCheck(e, o).ok) return null;
  const lvl = intelOf(e, o.id);
  const prof = aiProfile(e);
  const P = (typeof personaOf === 'function') ? personaOf(e) : null;
  const mz = P ? P.n : '';
  const savasta = !!e.war[o.id];
  const kin = (typeof grudgeOf === 'function') ? grudgeOf(e, o.id) : 0;

  const puan = {};
  const ekle = (k, v) => {
    if(!aiOpPolicy(e,o,k))return;
    if (k === 'stealTech' || k === 'incite'){ puan[k] = (puan[k] || 0) + v; return; }
    if (OPS[k] && lvl >= OPS[k].lvl) puan[k] = (puan[k] || 0) + v;
  };

  /* Teknoloji açığı varsa çalmak en kârlısı */
  const benimTek = Object.keys(e.techs || {}).length;
  const onunTek  = Object.keys(aiKnownTechs(e,o)).length;
  if (onunTek > benimTek + 2) ekle('calTech', 1.2 + (onunTek - benimTek) * .05);
  ekle('calTech', prof.sci * .5+(prof.spy||0)*.20);

  /* Fakirsem hazine baskını */
  const resources=aiKnownResources(e,o);
  const zenginlik = (resources.min || 0) + (resources.ene || 0) + (resources.ala || 0) * 2;
  const benimZ = (e.res.min || 0) + (e.res.ene || 0) + (e.res.ala || 0) * 2;
  if (zenginlik > benimZ * 1.4) ekle('hazine', .9 + prof.eco * .5);

  /* Savaş öncesi/sırası hazırlık */
  if (savasta){
    ekle('filoPlan', 1.3);
    ekle('sabotaj', 1.0 + prof.war * .4);
    ekle('tersaneVir', .9);
  } else if (kin > 35){
    /* Savaşa hazırlanıyorum: önce tersanesini çökert */
    ekle('tersaneVir', .8 + kin / 120);
    ekle('filoPlan', .7);
  }

  /* Ambargo altındaysam kaçakçılık hayat kurtarır — ama yalnızca
     HENÜZ DELİNMEMİŞ bir hat varsa. Aksi hâlde AI aynı ambargoyu
     tekrar tekrar deliyor ve etkisini çöpe atıyordu (ölçümde
     operasyonların %66'sı buraydı). */
  if (typeof embargoOn === 'function'){
    /* ═══ FAZ 86A DOĞRULUK UYARLAMASI ═══
       Operasyon artık YALNIZ seçilen hedefin hattını deler (rastgele
       üçüncü devlet seçilmiyor). Bu yüzden puan da hedefe özgü
       olmalı: `o` gerçekten ambargo uygulamıyorsa operasyon zaten
       opQuote tarafından reddedilirdi. Sıklık/denge puanı DEĞİŞMEDİ —
       aynı katsayı, yalnız doğru hedef üzerinde uygulanıyor. */
    let acikHat = 0;
    for (const x of G.emps){
      if (x.dead || x.wild || x.id === e.id) continue;
      if (embargoOn(x, e.id) && !(e.smuggle && e.smuggle[x.id] > G.day)) acikHat++;
    }
    const hedefUygular = embargoOn(o, e.id) &&
      !(e.smuggle && e.smuggle[o.id] > G.day);
    if (acikHat && hedefUygular) ekle('ambargoKir', .70 + acikHat * .18);
  }

  /* ═══ FAZ 38: İSYANCI ÖNCELİĞİ ═══
     İttifak üyesi zalim Koruyucu'yu önce içeriden çökertmeye
     çalışır: her operasyon türü daha cazip hale gelir. */
  let rebelKat = 1;
  if (typeof inRebelAlliance === 'function' && inRebelAlliance(e) &&
      G.rebelAlliance && G.rebelAlliance.target === o.id){
    rebelKat = 2.2;
    ekle('sabotaj', .8); ekle('hazine', .5); ekle('filoPlan', .6);
    ekle('tersaneVir', .5); ekle('suikast', .4);
  }

  /* ═══ FAZ 42: İSYANI KIŞKIRT ═══
     Sinsi AI'lar düşmanı içeriden bölmeyi sever. Hedefin sınır
     dünyası ne kadar kırılgansa istek o kadar büyür. */
  if (typeof canIncite === 'function' && lvl >= 3 && aiOpPolicy(e,o,'incite')){
    const chk = canIncite(e, o);
    if (chk.ok && chk.hedef){
      const col = chk.hedef.pl.col;
      let ist = .30;
      /* Zaten çatlamış bir dünya en kârlı hedeftir */
      if (col.stab < 40) ist += .45;
      if (col.stab < 25) ist += .35;
      /* ═══ FAZ 43: ISRARCI AI — KOKU ALAN YIRTICI ═══
         Sayaç 10'u geçtiyse av yaralı demektir: AI diğer
         operasyonları bırakıp 24 ay boyunca aynı gezegene yüklenir. */
      const sc = col.secede || 0;
      if (sc >= 10){
        ist += 1.40;                              // ezici öncelik
        e._lockTarget = {e: o.id, sys: chk.hedef.sys.id, pi: chk.hedef.pl.i,
                         until: (G.memAge || 0) + 24};
      } else if (sc > 0) ist += .50;              // sayaç işliyorsa son darbe
      /* Kilitli hedefimizse sadakat: başka devlete yönelme */
      if (e._lockTarget && e._lockTarget.until > (G.memAge || 0)){
        if (e._lockTarget.e === o.id) ist += .80;
        else ist -= .60;
      }
      if (typeof hasCivic === 'function' && hasCivic(e, 'shadow')) ist += .40;
      if (mz === 'Fanatik Arındırıcılar') ist += .25;
      if (prof.dip > .55) ist += .20;
      /* Savaştaysak daha da cazip */
      if (e.war[o.id]) ist += .30;
      ekle('incite', ist);
    }
  }

  /* ═══ FAZ 49: SAHTEKÂR AI ENTRİKAYA YÖNELİR ═══
     Dördüncü etik ekseni artık operasyon seçimini de etkiliyor:
     sahtekâr devletler kışkırtma, şantaj ve sahte bayrağı
     önceliklendirir; dürüst devletler bu işlerden kaçınır. */
  {
    const ahl = (e.ethics && e.ethics.ahl) || 0;
    if (ahl < 0){
      const kat = Math.min(1, Math.abs(ahl) / 2);
      ekle('incite', .35 * kat);
      ekle('sabotaj', .30 * kat);
      ekle('hazine', .25 * kat);
      ekle('sahteKanit', .30 * kat);
    } else if (ahl > 0){
      /* Dürüst devlet gölgeden hoşlanmaz — tüm puanlar kırpılır */
      const ceza = Math.min(1, ahl / 2);
      for (const k2 in puan) puan[k2] *= (1 - .35 * ceza);
    }
  }

  /* FAZ 30: Teknoloji hırsızlığı — bilim açığı varsa en kârlı yol */
  if (typeof stealTech === 'function' && lvl >= 2){
    let acik = 0;
    for (const id in aiKnownTechs(e,o))
      if (!(e.techs && e.techs[id]) && typeof TECHS !== 'undefined' && TECHS[id]) acik++;
    if (acik >= 3){
      let ist = .45 + Math.min(.5, acik * .05);
      if (prof.sci > .6) ist += .25;
      if (mz === 'Fanatik Arındırıcılar') ist += .15;
      ekle('stealTech', ist);
    }
  }

  /* FAZ 16: Derin Soruşturma — üstüne iftira atılmış bir dosta
     yardım etmek ya da kendi adını temizlemek. Ucuz ve düşük riskli,
     ama yalnızca çözülecek bir iftira varsa anlamlı. */
  if (OPS.sorusturma && lvl >= 1){
    let iftira = 0;
    /* Kendi üstüme atılan iftira var mı? */
    iftira += (e.hitLog || []).filter(w => w.known && w.framed !== undefined).length * 2;
    /* Hedefe atılmış iftira (onu temize çıkarıp dost kazanırım) */
    for (const v of G.emps){
      if (v.dead || v.wild || v.id === e.id || intelOf(e,v.id)<3) continue;
      iftira += (v.hitLog || []).filter(w => w.known && w.by === o.id &&
        w.framed !== undefined).length;
    }
    if (iftira){
      let ist = .60 + Math.min(.6, iftira * .18);
      if (prof.sci > .6) ist += .20;                 // bilimci soruşturmayı sever
      if (mz === 'Pasifist') ist += .18;
      if (mz === 'Militarist') ist -= .12;
      if (e.rel[o.id] > 20) ist += .20;              // dostumu temize çıkarırım
      ekle('sorusturma', ist);
    }
  }

  /* FAZ 15: Sahte kanıt — entrikacı mizaçların silahı. Yalnızca
     galakside üstüne yıkılacak açık dosya varsa mantıklı. */
  if (OPS.sahteKanit && lvl >= 2){
    let acikDosya = 0;
    for (const v of G.emps){
      if (v.dead || v.wild || v.id === e.id || v.id === o.id || intelOf(e,v.id)<3) continue;
      if (!v.contact[o.id]) continue;
      acikDosya += (v.hitLog || []).filter(w => !w.known).length;
    }
    if (acikDosya){
      let ist = .55 + Math.min(.5, acikDosya * .08);
      if (mz === 'Tüccar') ist += .25;
      else if (mz === 'Fanatik Arındırıcılar') ist += .20;
      else if (mz === 'Militarist') ist -= .15;
      if (typeof hasCivic === 'function' && hasCivic(e, 'shadow')) ist += .40;
      /* Güçlü bir rakibi galaksiye düşman etmek en kârlısı */
      if (aiKnownPower(e,o) > totalPower(e)) ist += .25;
      ekle('sahteKanit', ist);
    }
  }

  /* Zayıfsam sahte istihbarat ve isyan; güçlüysem suikast */
  const oran = totalPower(e) / (aiKnownPower(e,o) + 1);
  if (oran < .8) ekle('yalan', 1.0);
  if (kin > 50) ekle('isyan', .7 + kin / 150);
  if (kin > 60 && oran > 1.1) ekle('suikast', .6 + kin / 180);

  /* Mizaç eğilimleri */
  if (mz === 'Tüccar'){ ekle('hazine', .45); ekle('kervan', .5); ekle('ambargoKir', .4); }
  if (mz === 'Militarist'){ ekle('sabotaj', .5); ekle('filoPlan', .4); }
  if (mz === 'Fanatik Arındırıcılar'){ ekle('yalan', .4); ekle('tersaneVir', .3); }
  if (mz === 'Pasifist'){ ekle('calTech', .35); ekle('yalan', .3); }
  if (typeof hasCivic === 'function' && hasCivic(e, 'shadow')){
    for (const k in puan) puan[k] *= 1.35;         // Gölge Konseyi her operasyonda usta
  }

  /* ── ETKİSİ SÜREN OPERASYONU TEKRARLAMA ──
     AI aynı hedefe defalarca aynı operasyonu yapıp etkiyi çöpe
     atıyordu (ölçüm: Tersane Virüsü tüm operasyonların %48'i).
     Süreli etkiler bitmeden yenisi önerilmez. */
  if (lvl>=3 && o.virusUntil && o.virusUntil > G.day) delete puan.tersaneVir;
  if (e.fleetIntel && e.fleetIntel[o.id] > G.day) delete puan.filoPlan;
  if (e.routeIntel && e.routeIntel[o.id] > G.day) delete puan.kervan;
  if (e.fakeTo && e.fakeTo[o.id] && e.fakeTo[o.id].until > G.day) delete puan.yalan;
  /* Aynı hedefe son 24 turda yapılan operasyon tekrarlanmaz */
  if (e.opLog){
    const yakin = e.opLog.filter(w => w.o === o.id && (G.memAge || 0) - w.t < 24);
    for (const w of yakin) delete puan[w.k];
  }

  /* Karşılanabilir mi? */
  /* İsyancı katsayısı tüm puanlara uygulanır */
  if (rebelKat !== 1) for (const k in puan) puan[k] *= rebelKat;

  let best = null;
  for (const k in puan){
    if (k === 'stealTech'){
      if ((e.res.etk || 0) >= 90 * 1.4 && (!best || puan[k] > best.p))
        best = {k, p: puan[k]};
      continue;
    }
    if (k === 'incite'){
      /* Etik puanı, üstte uygun koloni bulunmasa da incite ekleyebilir. */
      if (!canIncite(e, o).ok) continue;
      const bedel = (typeof INCITE_COST !== 'undefined') ? INCITE_COST : 120;
      if ((e.res.etk || 0) >= bedel * 1.4 && (!best || puan[k] > best.p))
        best = {k, p: puan[k]};
      continue;
    }
    if (!aiStandardOpReady(e, o, k)) continue;
    if (!best || puan[k] > best.p) best = {k, p: puan[k]};
  }
  return (best && best.p > .75) ? best.k : null;
}

/* Aylık operasyon turu — diploTick çağırır */
function aiOpsTick(){
  if (typeof runOp !== 'function') return;
  for (const e of G.emps){
    if (e.dead || e.wild || !e.ai) continue;
    /* FAZ 43: süresi dolan hedef kilidini bırak */
    if (e._lockTarget && e._lockTarget.until <= (G.memAge || 0)) delete e._lockTarget;
    aiPassiveIntel(e);
    if ((e.res.etk || 0) < 40) continue;
    if (aiCouncilSaving(e)) continue;   // KÜLTÜR-V3-KALİTE.1B

    /* Operasyon sıklığı: diplomatik beceri ve mizaç belirler */
    const prof = aiProfile(e);
    let sans = .06 + prof.dip * .05;
    if (typeof hasCivic === 'function' && hasCivic(e, 'shadow')) sans *= 2.2;
    if (typeof personaOf === 'function'){
      const P = personaOf(e);
      if (P.n === 'Fanatik Arındırıcılar') sans *= 1.3;
      else if (P.n === 'Militarist') sans *= .7;
    }
    /* ═══ FAZ 50: AHLAK EKSENİ OPERASYON İŞTAHINA BAĞLANDI ═══
       ÖLÇÜM (60 yıl × 3 tohum): sahtekâr AI 53.8 op/devlet,
       DÜRÜST AI 92.8 — tam ters! Sebep: opCost/opBonus yalnız
       maliyet ve başarı oranına giriyordu, AI'nın operasyon
       BAŞLATMA isteğine hiç dokunmuyordu. Dürüst devletler
       gölgede daha çok çalışıyor görünüyordu.
       Artık ahlak ekseni doğrudan iştahı belirliyor. */
    const ahl = (e.ethics && e.ethics.ahl) || 0;
    if (ahl <= -2) sans *= 2.0;          // koyu sahtekâr: entrika onun dili
    else if (ahl <= -1) sans *= 1.5;
    else if (ahl >= 2) sans *= .35;      // koyu dürüst: gölgeden kaçınır
    else if (ahl >= 1) sans *= .60;
    if (rnd() > clamp(sans * tensionMul(), .01, .34)) continue;   // BETA-WAR-GOALS.0: Galaktik Gerilim (Dengeli ×1)

    /* Gölge Konseyi ayda iki operasyon çevirir */
    const kota = (typeof hasCivic === 'function' && hasCivic(e, 'shadow')) ? 2 : 1;
    let yapilan = 0;

    /* Hedef: temas kurulmuş, müttefik olmayan devletler */
    const adaylar = G.emps.filter(o => !o.dead && !o.wild && o.id !== e.id &&
      e.contact[o.id]);
    if (!adaylar.length) continue;

    /* En yüksek istihbarata sahip olduğum ve en çok kin duyduğum hedef */
    adaylar.sort((a, b) => {
      const ka = (typeof grudgeOf === 'function') ? grudgeOf(e, a.id) : 0;
      const kb = (typeof grudgeOf === 'function') ? grudgeOf(e, b.id) : 0;
      return (intelOf(e, b.id) * 30 + kb) - (intelOf(e, a.id) * 30 + ka);
    });

    for (const o of adaylar.slice(0, 4)){
      const key = aiPickOp(e, o);
      if (!key) continue;
      e.aiLastOp={day:G.day,target:o.id,key,kind:aiOperationClass(key),reason:e.war[o.id]?'Mevcut savaş':aiOperationClass(key)==='passive'?'Bilgi açığı':'Düşmanca ilişki ve stratejik ihtiyaç'};
      const r = (key === 'stealTech' && typeof stealTech === 'function')
        ? stealTech(e, o)
        : (key === 'incite' && typeof inciteRebellion === 'function')
        ? inciteRebellion(e, o) : runOp(e, o, key);
      if (r && r.ok){
        /* 87C: standart ve özel motorlar kendi kayıtlarını bir kez yazar.
           Kota, başarıdan bağımsız olarak çözülmüş denemeyi sayar. */
        yapilan++;
      }
      /* FAZ 11: Gölge Konseyi doktrini ayda İKİ operasyon çevirebilir.
         İstihbarat baskısı artık hissedilir olmalı. */
      if (yapilan >= kota) break;
    }
  }
}


/* ═══════════════════════════════════════════════════════════════════
   FAZ 11 — SOĞUK DOSYA SORUŞTURMASI
   hitLog'daki FAİLİ BİLİNMEYEN operasyonlar zamanla çözülebilir.
   Faz 4'teki counterIntel gücünü yeniden kullanır; yeni bir
   istihbarat sistemi kurulmaz.
   ═══════════════════════════════════════════════════════════════════ */
function hitLogTick(){
  if (typeof counterIntel !== 'function') return;
  const simdi = G.memAge || 0;
  for (const e of G.emps){
    if (e.dead || e.wild || !e.hitLog || !e.hitLog.length) continue;
    const ci = counterIntel(e);
    if (ci <= 0) continue;

    for (const w of e.hitLog){
      if (w.known) continue;
      const yas = simdi - w.t;
      if (yas < 2 || yas > CI_MAX_AGE) continue;         // taze/soğumuş dosya
      /* Failin üzerimizdeki istihbaratı yüksekse izini gizlemesi kolay */
      const fail = G.emps[w.by];
      let gizlilik = 1;
      if (fail && typeof hasCivic === 'function' && hasCivic(fail, 'shadow')) gizlilik = .35;
      const sans = clamp(CI_BASE * ci * gizlilik * (1 - yas / CI_MAX_AGE), .002, .25);
      if (rnd() > sans) continue;

      w.known = true;
      w.foundAt = simdi;
      if (fail && !fail.dead){
        if (typeof remember === 'function') remember(e, fail.id, 'komplo');
        e.rel[fail.id] = clamp(e.rel[fail.id] - 20, -100, 100);
        if (e.id === 0)
          say('SOĞUK DOSYA ÇÖZÜLDÜ — o operasyonun arkasında ' + fail.name + ' varmış', 'war');
        else if (fail.id === 0)
          say(e.name + ' eski bir operasyonunun izini sürdü — kimliğin ifşa oldu', 'war');
      }
      break;                                             // ayda bir dosya
    }
  }
}


/* ═══════════════════════════════════════════════════════════════════
   FAZ 22 — AI TAARRUZ ORDUSU KOMUTASI
   İki refleks:
     SAVUNMA — barışta ya da tehdit altında ordu kendi en değerli
       gezegeninin yörüngesinde bekler ve garnizona eklenir.
     TAARRUZ — savaşta, kendi savaş filosunun ZATEN bastırdığı bir
       düşman gezegenine gönderilir. Ordu tek başına gitmez;
       kalkan inmeden çıkarma yapılamaz.
   ═══════════════════════════════════════════════════════════════════ */
/* FAZ 31: Colossus koruma filosu kilitli — şarj sürerken başka
   göreve gönderilmez. Ölçümde koruma filosu dağılınca Colossus
   savunmasız kalıyordu. */
function guardLocked(f){
  if (!f || f.guardColossus === undefined || f.guardColossus === false) return false;
  const sysId = f.guardColossus;
  for (const c of G.fleets){
    if (c.e !== f.e || !c.ships.length) continue;
    if (typeof isColossus !== 'function' || !isColossus(c)) continue;
    const cs = c.sys >= 0 ? c.sys : (c.mv ? c.mv.to : -1);
    if (cs === sysId) return true;            // Colossus hâlâ orada
  }
  f.guardColossus = false;                    // görev bitti
  return false;
}

/* FAZ 31: Colossus şarj olurken koruma filosu o sistemden ayrılamaz.
   Ölçümde şarj hiç 1'i geçmiyordu; koruma çekilince hedef kaybolup
   sayaç sıfırlanıyordu. Bu kilit tüm AI filo emirlerinden ÖNCE
   uygulanır. */
function colossusGuardLock(){
  if (typeof isColossus !== 'function') return;
  /* Hangi sistemlerde şarj olan Colossus var? */
  const kilit = {};
  for (const f of G.fleets){
    if (!f.ships || !f.ships.length || !isColossus(f)) continue;
    if (f.sys < 0 || f.mv) continue;
    if (typeof colossusTarget === 'function' && colossusTarget(f))
      kilit[f.sys] = f.e;
  }
  for (const g of G.fleets){
    if (!g.ships || !g.ships.length) continue;
    if (g.sys < 0) continue;
    if (kilit[g.sys] !== g.e) { if (g.guardLocked) delete g.guardLocked; continue; }
    if (typeof isArmed === 'function' && !isArmed(g)) continue;
    /* Bu filo koruma görevinde: emirleri iptal edilir */
    g.guardLocked = true;
    if (g.path && g.path.length) g.path.length = 0;
    g.ord = null;
  }
}

/* ═══ 96H.10: KARA ORDUSU GÜVENLİĞİ ═══
   Silahsız taarruz ordusu, görünür düşman savaş gücünün oradaki ya da
   oraya giden kendi savaş filolarını (savunma ayırmasının 1,15 payıyla)
   aştığı bir sisteme gönderilmez. Ölçüm (96H.9): ordu kayıplarının çoğu,
   düşman filosunun tuttuğu kendi kolonisine tek tek yollanıp varışta
   uzay muharebesinde ölen ordulardı. Yalnız görünür bilgi; RNG yok. */
function aiArmySafe(e,sysId){
  const tehdit=aiObservedThreat(e,sysId,false);if(tehdit<=0)return true;
  let guc=0;
  for(const f of G.fleets)if(f.e===e.id&&f.ships.length&&isArmed(f)&&((f.mv?f.mv.to:f.sys)===sysId||f.path.length&&f.path[f.path.length-1]===sysId))guc+=fleetPower(f);
  return guc>=tehdit*1.15;
}
function aiArmyTick(){
  if (typeof isTransport !== 'function') return;
  for (const e of G.emps){
    if (e.dead || e.wild || !e.ai) continue;

    const guvenliMi = new Map();
    const guvenli = id => { if (!guvenliMi.has(id)) guvenliMi.set(id, aiArmySafe(e, id)); return guvenliMi.get(id); };
    const dusmanVar = sy => sy.planets.some(pl => pl.col && pl.owner >= 0 && pl.owner !== e.id &&
      (e.war[pl.owner] || (G.emps[pl.owner] && G.emps[pl.owner].wild)));
    /* 96H.10: yoldaki ordu da yeniden değerlendirilir — ama yalnız hedefi
       artık güvenli değilse ya da yabancı hedefte savaşta olunan düşman
       kolonisi kalmadıysa (ele geçirildi, savaş bitti). Ortak sefer ve
       teslimat emirlerine dokunulmaz; geçerli emir yeniden verilmez. */
    const varisOf = f => f.path && f.path.length ? f.path[f.path.length - 1] : (f.mv ? f.mv.to : f.sys);
    const bayat = f => {
      if (!(f.mv || (f.path && f.path.length)) || jointReserved(f) || hasShipment(f)) return false;
      const sy = G.sys[varisOf(f)];
      return !!sy && (!guvenli(sy.id) || (sy.owner !== e.id && !dusmanVar(sy) &&
        !sy.planets.some(pl => pl.col && pl.owner === e.id)));
    };
    const ordular = G.fleets.filter(f => f.e === e.id && f.ships.length &&
      isTransport(f) && (!f.mv && (!f.path || !f.path.length) || bayat(f)));
    if (!ordular.length) continue;

    const savasta = Object.keys(e.war).some(k => e.war[k]);
    const prof = aiProfile(e);

    /* Kendi savaş filolarımın bulunduğu sistemler — çıkarma ancak
       oralarda mantıklı. Bir kez toplanır. */
    /* Savaş filolarımın bulunduğu VE GİTTİĞİ sistemler.
       Eskiden yalnız `f.sys` sayılıyordu: filo yoldayken ordu hedefi
       göremiyor, filo varınca bombardıman 6 ayda işi bitiriyor ve
       ordu hiç yola çıkmıyordu. Artık ordu filoyla AYNI ANDA yola
       çıkabiliyor — Hızlı İntikal de bu sayede anlam kazanıyor. */
    const bastirilan = {};
    if (savasta){
      for (const f of G.fleets){
        if (f.e !== e.id || !f.ships.length || !isArmed(f)) continue;
        const guc = fleetPower(f);
        if (f.sys >= 0) bastirilan[f.sys] = (bastirilan[f.sys] || 0) + guc;
        /* Yoldaki filonun varış noktası da hedef sayılır */
        const varis = f.mv ? f.mv.to
                    : (f.path && f.path.length ? f.path[f.path.length - 1] : -1);
        if (varis >= 0 && varis !== f.sys)
          bastirilan[varis] = (bastirilan[varis] || 0) + guc * .85;
      }
    }

    for (const ordu of ordular){
      if (guardLocked(ordu)) continue;             // FAZ 31: koruma görevi
      /* ── TAARRUZ ── */
      let hedef = null;
      if (savasta){
        let enIyi = 0;
        for (const sysId in bastirilan){
          const sy = G.sys[sysId];
          if (!sy) continue;
          /* KRİTİK: sistem sahipliği UZAY muharebesiyle anında el
             değiştiriyor (captureSystem), ama GEZEGENLER eski
             sahibinde kalıyor. Eskiden sy.owner'a bakıyordum ve
             koşul hiç sağlanmıyordu — 600 turluk tanıda 461
             fırsatın SIFIRINDA ordu sevk edilebilmişti.
             Doğru soru: bu sistemde düşman GEZEGENİ var mı? */
          let dusmanGezegen = false;
          for (const pl of sy.planets){
            if (!pl.col || pl.owner < 0 || pl.owner === e.id) continue;
            if (e.war[pl.owner] || (G.emps[pl.owner] && G.emps[pl.owner].wild)){
              dusmanGezegen = true; break;
            }
          }
          if (!dusmanGezegen) continue;
          /* Ordu YOLA ÇIKARKEN kalkanın inmiş olması gerekmez —
             yolculuk aylar sürüyor ve filo bu sırada kalkanı
             indiriyor. Eski koşul (shield<=12) orduyu geç
             gönderiyordu; ölçümde AI'nın fetihlerinin %95'i
             bombardımanla oluyor, ordular hiç yetişmiyordu. */
          let deger = 0, hazir = false;
          for (const pl of sy.planets){
            if (!pl.col || pl.owner < 0 || pl.owner === e.id) continue;
            if (!e.war[pl.owner] && !(G.emps[pl.owner] && G.emps[pl.owner].wild)) continue;
            /* Kalkan zaten iniyorsa ya da düşükse hedef geçerli */
            if ((pl.col.shield || 0) <= 55) hazir = true;
            deger += pl.col.pop * 2 + colonyUsed(pl.col) * 3;
          }
          if (!hazir || deger <= 0) continue;
          /* Filo üstünlüğü var mı? */
          const guc = bastirilan[sysId];
          if (guc < (sy.def || 0) * .8) continue;
          if (!guvenli(sy.id)) continue;            // 96H.10
          const skor = deger + guc * .02 - (ordu.sys >= 0 ? dist(G.sys[ordu.sys], sy) * .04 : 0);
          if (skor > enIyi){ enIyi = skor; hedef = sy; }
        }
      }

      /* ── FAZ 24: ÖN MEVZİLENME (CEPHE EŞLEŞMESİ) ──
         Tanı şunu gösterdi: cephe (kendi filomun düşman gezegenli
         sistemde bulunması) 1800 imparatorluk-ayın yalnız 25'inde
         açıktı ve ordular o anda ana vatanda bekliyordu. Cephe
         kapanmadan yetişmek imkânsızdı.
         Çözüm: savaşta ordular ANA VATANDA değil, DÜŞMANA KOMŞU
         kendi sınır sistemimizde bekler. Cephe açıldığı anda
         1-2 sıçrama uzaktadırlar ve Hızlı İntikal devreye girer. */
      if (!hedef && savasta){
        let enIyi = -1, sinir = null;
        for (const sy of G.sys){
          if(!aiView(e).ctx.visible.has(sy.id)&&sy.owner!==e.id)continue;
          if (sy.owner !== e.id) continue;
          /* Bu sistem düşman bölgesine komşu mu? */
          let komsuDusman = 0;
          for (const l of sy.lanes){
            const o2 = G.sys[l];
            if (!o2) continue;
            if (o2.owner >= 0 && o2.owner !== e.id && e.war[o2.owner]) komsuDusman++;
            /* Düşman gezegeni olan sistem daha değerli hedef */
            for (const pl of o2.planets)
              if (pl.col && pl.owner >= 0 && pl.owner !== e.id && e.war[pl.owner])
                komsuDusman += 2;
          }
          if (!komsuDusman) continue;
          if (!guvenli(sy.id)) continue;            // 96H.10
          let skor = komsuDusman * 30;
          /* Kendi savaş filomun yakınlığı — birlikte hareket */
          for (const f2 of G.fleets){
            if (f2.e !== e.id || !f2.ships.length || !isArmed(f2)) continue;
            const fs2 = f2.sys >= 0 ? f2.sys : (f2.mv ? f2.mv.to : -1);
            if (fs2 === sy.id) skor += 60;
            else if (fs2 >= 0 && sy.lanes.indexOf(fs2) >= 0) skor += 25;
          }
          /* Aynı sınıra iki ordu yığma */
          const zaten = G.fleets.some(f3 => f3 !== ordu && f3.e === e.id &&
            f3.sys === sy.id && isTransport(f3));
          if (zaten) skor *= .4;
          if (skor > enIyi){ enIyi = skor; sinir = sy; }
        }
        if (sinir) hedef = sinir;
      }

      /* ── SAVUNMA ──
         Hedef yoksa en değerli ya da en tehdit altındaki kolonide bekle. */
      if (!hedef){
        let enIyi = -1;
        for (const c of e.colonies){
          const sy = G.sys[c.s];
          const pl = sy && sy.planets[c.p];
          if (!pl || !pl.col) continue;
          if (!guvenli(sy.id)) continue;            // 96H.10
          let skor = pl.col.pop * 1.5 + colonyUsed(pl.col) * 2;
          if (e.home === sy.id) skor += 40;
          /* Tehdit altındaki sınır dünyaları öncelikli */
          if (typeof threatAt === 'function') skor += threatAt(e, sy.id) * .04;
          /* Aynı yere iki ordu yığma */
          const zaten = G.fleets.some(f => f !== ordu && f.e === e.id &&
            f.sys === sy.id && isTransport(f));
          if (zaten) skor *= .35;
          if (skor > enIyi){ enIyi = skor; hedef = sy; }
        }
      }

      if (hedef && hedef.id !== varisOf(ordu) && typeof orderMove === 'function'){
        aiMove(e,ordu,hedef.id);
        ordu.ord = null;
      }
    }
  }
}


/* ═══════════════════════════════════════════════════════════════════
   FAZ 25 — AI COLOSSUS SEVKİ
   Süper silah kendi başına yol bulmaz: baş düşmanın en değerli
   gezegenine, kendi filosunun koruması altında gönderilir.
   Silahsız olduğu için yalnız gitmez.
   ═══════════════════════════════════════════════════════════════════ */
function aiColossusTick(){
  if (typeof isColossus !== 'function') return;
  for (const f of G.fleets){
    if (!f.ships || !f.ships.length || !isColossus(f)) continue;
    const e = G.emps[f.e];
    if (!e || e.dead || !e.ai) continue;
    if (f.mv || (f.path && f.path.length)) continue;

    /* Zaten hedefte ve şarj oluyorsa karışma */
    if (typeof colossusTarget === 'function' && colossusTarget(f)) continue;

    /* ═══ FAZ 31: HEDEF ARAMA DÜZELTMESİ ═══
       ÖLÇÜM: 4 Colossus izlendi, hepsi 99-466 ay boyunca DURGUN
       kaldı, hiçbirinin hedefi olmadı ("düşman gezegenli sistem: 0
       · savaşta: 1"). Sebep: o tek savaş KORSANLARLAydı — korsanın
       gezegeni yok, dolayısıyla hedef de yok. Üretim koşulu soğuk
       düşmanlığı kabul ediyordu ama sevk koşulu hâlâ sıcak savaş
       arıyordu; ikisi tutarsızdı.
       Artık hedef ararken de soğuk düşmanlık geçerli. */
    let hedef = null, enIyi = -1;
    for (const sy of G.sys){
          if(!aiView(e).ctx.visible.has(sy.id)&&sy.owner!==e.id)continue;
      let deger = 0;
      for (const pl of sy.planets){
        if (!pl.col || pl.owner < 0 || pl.owner === e.id || pl.shattered) continue;
        const o2 = G.emps[pl.owner];
        if (!o2 || o2.wild) continue;                 // korsanın gezegeni yok zaten
        if (e.ally && e.ally[pl.owner]) continue;
        const dusman = e.war[pl.owner] ||
          (e.rel[pl.owner] || 0) < -40 ||
          (typeof grudgeOf === 'function' && grudgeOf(e, pl.owner) > 35);
        if (!dusman) continue;
        deger += pl.col.pop * 3 + colonyUsed(pl.col) * 2;
        if (e.war[pl.owner]) deger *= 1.5;            // sıcak savaş öncelikli
        if (e.colossusTarget !== undefined && pl.owner === e.colossusTarget) deger *= 1.8;
      }
      if (deger <= 0) continue;
      /* Koruma: filom orada olmasa da gidebilir — koruma filosu
         Colossus yola çıktıktan SONRA çağrılıyor (aşağıda).
         Sadece ezici bir savunmaya körlemesine dalmayı engelle. */
      let koruma = 0;
      for (const f2 of G.fleets){
        if (f2.e !== e.id || !f2.ships.length || !isArmed(f2)) continue;
        const fs2 = f2.sys >= 0 ? f2.sys : (f2.mv ? f2.mv.to : -1);
        if (fs2 === sy.id) koruma += fleetPower(f2);
      }
      /* Toplam filo gücüm savunmayı aşıyorsa yeter — hepsi orada
         olmak zorunda değil */
      if (koruma <= 0 && totalPower(e) < (sy.def || 0) * 1.2) continue;
      const skor = deger + koruma * .01 -
        (f.sys >= 0 ? dist(G.sys[f.sys], sy) * .05 : 0);
      if (skor > enIyi){ enIyi = skor; hedef = sy; }
    }

    if (hedef && hedef.id !== f.sys && typeof orderMove === 'function'){
      /* ═══ FAZ 31: KORUMA ÖNCE GİDER ═══
         ÖLÇÜM: Colossus hedefe vardığı anda yok oluyordu (ships:[]).
         Silahsız (dmg:0) olduğu için gezegen savunmasına tek başına
         dayanamıyor. Artık koruma filosu ÖNCE sevk ediliyor;
         Colossus ancak yeterli koruma yola çıktıktan sonra hareket
         eder. */
      /* ═══ FAZ 31 DÜZELTMESİ: KİLİTLENME ═══
         ÖLÇÜM: 1197 Colossus-ayın hepsinde hedef bulunuyordu ama
         Colossus 1-2 ay sonra duruyordu. Sebep: koruma filosu
         hedefe VARANA kadar korumaYolda sıfır kalıyor, Colossus
         "koruma yetersiz" diye sonsuza dek bekliyordu. Ama koruma
         da yolda olduğu için asla varamıyordu — çift kilit.
         Artık YOLDAKİ koruma da sayılıyor ve bir kez muhafız
         gönderildiyse Colossus onu takip eder. */
      let korumaYolda = 0;
      for (const g of G.fleets){
        if (g.e !== e.id || !g.ships.length || !isArmed(g)) continue;
        const gs = g.sys >= 0 ? g.sys : (g.mv ? g.mv.to : -1);
        if (gs === hedef.id) korumaYolda += fleetPower(g);   // varmış ya da yolda
      }
      const gerekli = (hedef.def || 0) * 1.3 + 300;
      /* ═══ FAZ 31 SON DÜZELTME ═══
         ÖLÇÜM: Colossus hedefe VARIYOR ama gemi sayısı sıfırlanıyor —
         gezegen savunması (sys.def) onu tek başına imha ediyor.
         Muhafız henüz yoldayken Colossus önden varıyordu çünkü
         sıçrama motoru onu ×3 hızlandırıyor, muhafız ise normal hızda.
         Çözüm: muhafızın VARMIŞ olması şart; yola çıkmış olması
         yetmez. Colossus asla önden gitmez. */
      let korumaVardi = 0;
      for (const g of G.fleets){
        if (g.e !== e.id || !g.ships.length || !isArmed(g)) continue;
        if (g.sys === hedef.id && !g.mv) korumaVardi += fleetPower(g);
      }

      /* SABIR SINIRI: muhafız 24 ay içinde varmazsa Colossus tek
         başına gider. Aksi hâlde tam simülasyonda muhafız başka
         cepheye çekilip Colossus sonsuza dek bekliyordu
         (ölçüm: kontrollü testte ateşliyor, 60 yıllık koşuda 0). */
      f.waitGuard = (f.waitGuard || 0) + 1;
      if (korumaVardi >= gerekli) f.waitGuard = 0;

      if (korumaVardi < gerekli && f.waitGuard < 24){
        /* Önce muhafız yolla, Colossus yerinde bekler */
        let en = null, enG = 0;
        for (const g of G.fleets){
          if (g.e !== e.id || !g.ships.length || !isArmed(g) || g.combat) continue;
          if (guardLocked(g)) continue;
          const gs = g.sys >= 0 ? g.sys : (g.mv ? g.mv.to : -1);
          if (gs === hedef.id) continue;
          const p2 = fleetPower(g);
          if (p2 > enG){ enG = p2; en = g; }
        }
        if (en){
          orderMove(en, hedef.id);
          en.ord = null;
          en.guardColossus = hedef.id;
        }
        f.jumpDrive = false;
        continue;                       // Colossus bu ay hareket etmez
      }

      aiMove(e,f,hedef.id);
      f.ord = null;
      /* SIÇRAMA MOTORU — Colossus hızı 1.1 (en yavaş gemi).
         Ateşleme emri alınca üç kat hızlanır. */
      f.jumpDrive = true;
    }
    if (!hedef) f.jumpDrive = false;
  }

  /* ═══ FAZ 29: COLOSSUS KORUMASI ═══
     Colossus silahsızdır (dmg:0) ve 6 ay şarj olurken savunmasız
     kalır. AI artık ana savaş filosunu onun yörüngesine çeker;
     aksi hâlde süper silah şarj bitmeden yok ediliyordu.
     ÖLÇÜM (Faz 28): 1 Colossus üretildi, 0 ateşleme. */
  for (const f of G.fleets){
    if (!f.ships || !f.ships.length || !isColossus(f)) continue;
    if (f.sys < 0 || f.mv) continue;                  // yolda değil, yerinde
    const e = G.emps[f.e];
    if (!e || e.dead || !e.ai) continue;
    /* Yalnızca gerçekten şarj oluyorsa koruma çağır */
    if (typeof colossusTarget !== 'function' || !colossusTarget(f)) continue;

    const hedefSys = f.sys;
    /* Orada ne kadar korumam var? */
    let mevcut = 0;
    for (const g of G.fleets){
      if (g.e !== e.id || !g.ships.length || !isArmed(g)) continue;
      const gs = g.sys >= 0 ? g.sys : (g.mv ? g.mv.to : -1);
      if (gs === hedefSys) mevcut += fleetPower(g);
    }
    const gerek = (G.sys[hedefSys].def || 0) * 1.4 + 400;
    if (mevcut >= gerek) continue;

    /* En güçlü boştaki filoyu çağır */
    let cagrilan = null, enGuc = 0;
    for (const g of G.fleets){
      if (g.e !== e.id || !g.ships.length || !isArmed(g)) continue;
      if (g.combat) continue;
      if (guardLocked(g)) continue;                   // başka Colossus'u koruyor
      const gs = g.sys >= 0 ? g.sys : (g.mv ? g.mv.to : -1);
      if (gs === hedefSys) continue;                  // zaten orada/gidiyor
      const p2 = fleetPower(g);
      if (p2 > enGuc){ enGuc = p2; cagrilan = g; }
    }
    if (cagrilan && typeof orderMove === 'function'){
      orderMove(cagrilan, hedefSys);
      cagrilan.ord = null;
      cagrilan.guardColossus = hedefSys;      // hangi sistemi koruyor
    }
  }
}


/* ═══════════════════════════════════════════════════════════════════
   FAZ 34 — AI SAHTE BAYRAK
   Koşul: elinde birbirine düşman EN AZ İKİ hedef olmalı ve
   ikisinden birine 2. seviye istihbaratı bulunmalı. Sinsi mizaçlar
   (İzolasyonist, Gölge Konseyi civic'i) daha sık dener.
   Nadir bir hamle: ayda %3 taban.
   ═══════════════════════════════════════════════════════════════════ */
function aiFalseFlagTick(){
  if (typeof falseFlagOp !== 'function' || typeof canFalseFlag !== 'function') return;
  for (const e of G.emps){
    if (e.dead || e.wild || e.crisisSide || !e.ai) continue;
    if ((e.res.etk || 0) < 260) continue;              // bütçe payı bırak
    if (e._ffCd && e._ffCd > (G.memAge || 0)) continue;

    const prof = aiProfile(e);
    const P = (typeof personaOf === 'function') ? personaOf(e) : null;
    const mz = P ? P.n : '';
    let sans = .03;
    if (mz === 'Fanatik Arındırıcılar') sans += .03;
    if (typeof hasCivic === 'function' && hasCivic(e, 'shadow')) sans += .05;
    if (prof.dip > .6) sans += .02;
    if (rnd() > sans * tensionMul() * aiFalseFlagHonestyMul(e)) continue;   // BETA-WAR-GOALS.0: gerilim + dürüstlük yalnız seçimde; başarı oranları aynı

    /* Hedef: istihbaratımız olan bir düşman */
    const hedefler = G.emps.filter(o => !o.dead && !o.wild && !o.crisisSide &&
      o.id !== e.id && e.contact[o.id] &&
      (typeof intelOf === 'function' ? intelOf(e, o.id) : 0) >= 2 &&
      aiOpPolicy(e,o,'falseFlag'));
    if (!hedefler.length) continue;

    /* Günah keçisi: hedefin ZATEN nefret ettiği üçüncü devlet.
       İkisi birbirine ne kadar düşmansa iftira o kadar tutar. */
    let enIyi = null, enSkor = 0;
    for (const t of hedefler){
      for (const p2 of G.emps){
        if (p2.dead || p2.wild || p2.crisisSide) continue;
        if (p2.id === e.id || p2.id === t.id) continue;
        if (!e.contact[p2.id]) continue;
        if (!aiOpPolicy(e,p2,'falseFlag')||intelOf(e,t.id)<3) continue;
        const husumet = -(t.rel[p2.id] || 0);
        if (husumet < 25) continue;                     // inandırıcı değil
        /* İkisi de bize düşmansa birbirine düşürmek en kârlısı */
        const bizeDusman = ((e.rel[t.id] || 0) < -20 ? 1 : 0) +
                           ((e.rel[p2.id] || 0) < -20 ? 1 : 0);
        let skor = husumet + bizeDusman * 40;
        /* FAZ 38: İsyancı için zalim Koruyucu en cazip hedef */
        if (typeof inRebelAlliance === 'function' && inRebelAlliance(e) &&
            G.rebelAlliance && G.rebelAlliance.target === t.id) skor += 120;
        if (skor > enSkor){ enSkor = skor; enIyi = {t, p2}; }
      }
    }
    if (!enIyi) continue;

    e._ffCd = (G.memAge || 0) + 48;                     // 4 yıl bekleme
    const tur = rnd() < .5 ? 'tekno' : 'sabotaj';
    const r = falseFlagOp(e, enIyi.t, enIyi.p2, tur);
    if (r && r.ok && r.caught && G.p && !G.p.dead)
      say(e.name + ' sahte bayrak operasyonunda suçüstü yakalandı — PARYA', 'war');
  }
}


/* ═══════════════════════════════════════════════════════════════════
   FAZ 36 — AI TERRAFORM
   Zengin ve teknolojik bir AI ölü dünyaları diriltir. Ayrıca
   Uyuyan Kraliçe uyanırsa projesini filoyla KORUR — aksi hâlde
   milyonlarca kaynak boşa gider.
   ═══════════════════════════════════════════════════════════════════ */
function aiTerraformTick(){
  if (typeof startTerraform !== 'function') return;

  for (const e of G.emps){
    if (e.dead || e.wild || e.crisisSide || !e.ai) continue;

    /* ── 1. PROJE KORUMASI (öncelikli) ──
       Uyanmış bir kraliçe varsa filoyu oraya yolla. */
    for (const sy of G.sys){
      for (const pl of sy.planets){
        const tf = pl.terraform;
        if (!tf || tf.by !== e.id || !tf.woke) continue;
        /* Zaten koruma var mı? */
        let koruma = false;
        for (const g of G.fleets){
          if (g.e !== e.id || !g.ships.length) continue;
          const gs = g.sys >= 0 ? g.sys : (g.mv ? g.mv.to : -1);
          if (gs === sy.id && isArmed(g)){ koruma = true; break; }
        }
        if (koruma) continue;
        /* En güçlü boştaki filoyu gönder */
        let en = null, enG = 0;
        for (const g of G.fleets){
          if (g.e !== e.id || !g.ships.length || !isArmed(g) || g.combat) continue;
          if (g.guardLocked) continue;
          const p2 = fleetPower(g);
          if (p2 > enG){ enG = p2; en = g; }
        }
        if (en && typeof orderMove === 'function'){
          orderMove(en, sy.id);
          en.ord = null;
          en.guardTerraform = sy.id;
        }
      }
    }

    /* ── 1b. NORMAL (KOLONİ) TERRAFORMU ── HABITAT-KÜLTÜR-HAZIRLIK.0 B3 */
    aiColonyTerraformTick(e);

    /* ── 2. YENİ PROJE ── */
    /* ═══ FAZ 41: TERRAFORM EŞİKLERİ GEVŞETİLDİ ═══
       ÖLÇÜM: 100 yıllık doğal koşuda 0 terraform yapıldı. Eşik
       5000/5000 idi ve kriz sonrası AI'lar bu seviyeye çıkamıyordu.
       Enkazı olan AI için eşik yarıya iniyor — yarasını sarmak
       lüks değil, öncelik. */
    if (!e.techs || !e.techs.m_gaia) continue;
    let enkazVar = 0;
    for (const sy of G.sys){
      if (sy.owner !== e.id) continue;
      for (const pl of sy.planets) if (pl.shattered && !pl.terraform) enkazVar++;
    }
    const esik = enkazVar >= 2 ? 2600 : 3800;
    if ((e.res.ala || 0) < esik || (e.res.min || 0) < esik) continue;
    /* Zaten bir proje sürüyorsa ikincisini başlatma */
    let sureyor = false;
    for (const sy of G.sys){
      for (const pl of sy.planets)
        if (pl.terraform && pl.terraform.by === e.id){ sureyor = true; break; }
      if (sureyor) break;
    }
    if (sureyor) continue;

    /* Sınırlarımdaki en değerli ölü dünyayı seç */
    let hedef = null, enIyi = -1;
    for (const sy of G.sys){
      if (sy.owner !== e.id) continue;
      for (const pl of sy.planets){
        if (!pl.shattered || pl.terraform) continue;
        /* Biyolojik enkaz önceliklidir (Sürü yarası) */
        let skor = (pl.devoured !== undefined) ? 60 : 40;
        skor += (pl.sz || 1) * 8;
        if (e.home === sy.id) skor += 30;
        if (skor > enIyi){ enIyi = skor; hedef = {sy, pl}; }
      }
    }
    if (!hedef) continue;
    const r = startTerraform(e, hedef.sy, hedef.pl);
    if (r && r.ok && G.p && !G.p.dead)
      say(e.name + ' ölü bir dünyayı diriltmeye başladı', 'sci');
  }
}


/* HABITAT-KÜLTÜR-HAZIRLIK.0 B3 — AI normal (koloni) terraformu. Gaia (ölü dünya) yolu ayrı ve aynen.
   Gerçek kural motorda: colonyTerraformInfo / startColonyTerraform (t_terra1 → 1 kademe, t_terra2 → 3; +12 yaşanabilirlik; TERRA_STEPS
   bedel / süre). AI yalnız kendi kolonileri arasında (devlet koloni listesi; galaksi taraması yok), ayda en çok bir iş, aynı anda tek
   iş, RNG yok. Erteleme: savaş, kriz / kıtlık, eksi enerji geliri, rezerv (bedelden sonra ≥ 600 mineral / 400 enerji), sürmekte iş.
   Fayda: kapasite (col.cap = round(sz·hab/100·1,5)+3) en az +1 artmalı ve nüfus kapasitenin ≥ %80'inde olmalı (düşük nüfusta bekler);
   yaşanabilirlik ≥ %88 iken marjinal fayda küçük → yok. Seçim: kapasite kazancı, sonra büyüklük, sonra düşük yaşanabilirlik. */
const AI_TERRA_RESERVE={min:600,ene:400};
function aiColonyTerraformPick(e){
  if(!e||e.dead||e.wild||e.crisisSide||!e.ai)return {why:'ai-dışı'};
  if(typeof colonyTerraformInfo!=='function'||terraLevelMax(e)<=0)return {why:'araştırma yok'};
  if(Object.keys(e.war||{}).some(k=>e.war[k]))return {why:'savaş'};
  if(e.crisis||e.shortage)return {why:'kriz'};
  if((e.inc?.ene||0)<0)return {why:'eksi enerji'};
  let best=null;
  for(const c of e.colonies){
    const sys=G.sys[c.s],pl=sys?.planets[c.p];
    if(!pl?.col||pl.owner!==e.id)continue;
    if(pl.terraJob)return {why:'iş sürüyor'};
  }
  for(const c of e.colonies){
    const sys=G.sys[c.s],pl=sys?.planets[c.p];
    if(!pl?.col||pl.owner!==e.id||pl.hab||pl.shattered)continue;
    const info=colonyTerraformInfo(e,sys,pl);
    if(!info.ok||!info.step)continue;
    if((e.res.min||0)-info.step.min<AI_TERRA_RESERVE.min||(e.res.ene||0)-info.step.ene<AI_TERRA_RESERVE.ene)continue;
    const hab=habOf(e,pl);if(hab>=88)continue;
    const capNow=Math.max(4,Math.round(pl.sz*hab/100*1.5)+3),capNext=Math.max(4,Math.round(pl.sz*Math.min(100,hab+TERRA_BONUS)/100*1.5)+3);
    const gain=capNext-capNow;if(gain<1)continue;
    if((pl.col.pop||0)<capNow*.8)continue;
    const score=gain*1000+(pl.sz||0)*10+(100-hab)/100;
    if(!best||score>best.score)best={sys,pl,score,gain,hab,lvl:info.lvl};
  }
  return best?{sys:best.sys,pl:best.pl,gain:best.gain,hab:best.hab,lvl:best.lvl,why:'kapasite +'+best.gain}:{why:'uygun koloni yok'};
}
function aiColonyTerraformTick(e){
  const pick=aiColonyTerraformPick(e);
  if(!pick.pl)return pick;
  const r=startColonyTerraform(e,pick.sys,pick.pl);
  return r&&r.ok?{ok:true,sys:pick.sys.id,planet:pick.pl.i,why:pick.why}:{why:r?.why||'başlatılamadı'};
}

/* ═══════════════════════════════════════════════════════════════════
   FAZ 45 — AI HİMAYE TEKLİFİ
   Faz 44'te yalnız oyuncu kukla devletlerini vasallaştırabiliyordu.
   Artık AI da kendi kışkırtmasıyla doğan devlete himaye teklif
   ediyor — asimetri kapandı.
   ═══════════════════════════════════════════════════════════════════ */
function aiPatronageTick(){
  if (typeof canOfferPatronage !== 'function') return;
  const bedel = (typeof PATRONAGE_COST !== 'undefined') ? PATRONAGE_COST : 150;

  for (const e of G.emps){
    if (e.dead || e.wild || e.crisisSide || !e.ai) continue;
    /* Etki bütçesi: teklif sonrası elinde pay kalmalı */
    if ((e.res.etk || 0) < bedel * 1.5) continue;
    if (e._patronCd && e._patronCd > (G.memAge || 0)) continue;

    /* Kendi doğurduğu kuklalar */
    for (const k of G.emps){
      if (k.dead || k.wild || k.crisisSide) continue;
      if (k.founder !== e.id || k.id === e.id) continue;
      if (typeof isVassal === 'function' && isVassal(k)) continue;
      const chk = canOfferPatronage(e, k);
      if (!chk.ok) continue;
      /* İlişki yeterince iyi mi? Minnet solmuşsa zorlamaz. */
      if ((k.rel[e.id] || 0) < 35) continue;
      /* Kabul şansı düşükse etki boşa gitmesin */
      const sans = (typeof patronageChance === 'function') ? patronageChance(e, k) : .5;
      if (sans < .40) continue;

      const r = offerPatronage(e, k);
      e._patronCd = (G.memAge || 0) + 24;
      if (r && r.ok && G.p && !G.p.dead && r.kabul)
        say(e.name + ' · ' + k.name.slice(0, 24) + ' devletini himayesine aldı', 'sci');
      break;                                  // ayda bir teklif yeter
    }
  }
}

/* ═══════════════════════════════════════════════════════════════════
   FAZ 45 — SAVAŞ YARDIMI (SUBSIDIES)
   Kukla devlet eski ana gövdesiyle savaşırken hami her ay kasasına
   alaşım ve enerji aktarır. Hami kendi ihtiyacından fedakârlık
   eder — bedava değil.
   ═══════════════════════════════════════════════════════════════════ */
function warSubsidyTick(){
  for (const k of G.emps){
    if (k.dead || k.wild || k.crisisSide) continue;
    if (k.founder === undefined || k.founder === null) continue;
    const hami = G.emps[k.founder];
    if (!hami || hami.dead || hami.wild) continue;
    /* Kukla, ana gövdesiyle savaşta mı? (sundered = eski gövde) */
    const anaGovde = k.sundered;
    if (anaGovde === undefined || anaGovde === null) continue;
    if (!k.war[anaGovde]) continue;
    /* Hami de savaşta olmalı ya da en azından dost kalmalı */
    if (hami.war[k.id]) continue;

    /* Yardım: haminin stoğunun küçük bir dilimi, tavanlı */
    const ala = Math.min(40, Math.floor((hami.res.ala || 0) * .04));
    const ene = Math.min(60, Math.floor((hami.res.ene || 0) * .04));
    if (ala < 5 && ene < 5) continue;

    hami.res.ala = Math.max(0, (hami.res.ala || 0) - ala);
    hami.res.ene = Math.max(0, (hami.res.ene || 0) - ene);
    k.res.ala = (k.res.ala || 0) + ala;
    k.res.ene = (k.res.ene || 0) + ene;
    k._subsidyAt = G.memAge || 0;

    /* Minnet tazelenir */
    k.rel[hami.id] = clamp((k.rel[hami.id] || 0) + .6, -100, 100);

    if (hami.id === 0 && (G.memAge || 0) % 12 === 0)
      say('📦 SAVAŞ YARDIMI — ' + k.name.slice(0, 24) + ' devletine ' +
          ala + ' alaşım, ' + ene + ' enerji gönderildi', 'sci');
  }
}


/* ═══════════════════════════════════════════════════════════════════
   FAZ 49 — AI STATÜKO BARIŞI REFLEKSİ
   Faz 48'de statüko mekaniğini kurmuştum ama AI kendiliğinden
   teklif etmiyordu. Artık uzun ve yorucu savaşlarda masaya
   geliyor — özellikle elinde işgal toprağı varsa, çünkü statüko
   o toprakları kalıcı kılar (uti possidetis).
   ═══════════════════════════════════════════════════════════════════ */
function aiStatusQuoTick(){
  if (typeof canStatusQuo !== 'function' || typeof statusQuoPeace !== 'function') return;

  for (const e of G.emps){
    if (e.dead || e.wild || e.crisisSide || !e.ai) continue;
    if (e._sqCd && e._sqCd > (G.memAge || 0)) continue;

    for (const w in e.war){
      if (!e.war[w]) continue;
      const o = G.emps[w];
      if (!o || o.dead || o.wild || o.crisisSide) continue;

      const chk = canStatusQuo(e, o);
      if (!chk.ok) continue;

      /* ── KARAR ──
         İstek: kendi yorgunluğu + işgal kazancı − kaybı. */
      const benimExh = (e.exh && e.exh[o.id]) || 0;
      let istek = clamp((benimExh - 60) / 60, 0, 1) * .7;

      /* Fiili durumda ne kazanıp ne kaybediyorum? */
      let kazanc = 0, kayip = 0;
      if (typeof occupationMap === 'function'){
        for (const z of occupationMap(e, o)){
          if (z.yeni === e.id) kazanc++;
          else if (z.yeni === o.id) kayip++;
        }
      }
      istek += kazanc * .30;              // elimdekini mühürlemek cazip
      istek -= kayip * .35;               // kaybettiğimi kabullenmek zor
      istek -= warMomentum(e,o)*.25;

      /* Kazanan taraf savaşı sürdürmek ister */
      const gucOran = totalPower(e) / Math.max(1, aiKnownPower(e,o));
      istek -= clamp((gucOran - 1) * .35, -.4, .5);

      /* Mizaç */
      const P = (typeof personaOf === 'function') ? personaOf(e) : null;
      if (P){
        if (P.n === 'Pasifist') istek += .35;
        else if (P.n === 'Tüccar') istek += .25;
        else if (P.n === 'Militarist') istek -= .30;
      }
      /* Başka cephede savaşıyorsa bir cepheyi kapatmak ister */
      let cephe = 0;
      for (const w2 in e.war) if (e.war[w2] && G.emps[w2] && !G.emps[w2].wild) cephe++;
      if (cephe >= 2) istek += .30;

      if (istek < .55) continue;

      /* Karşı taraf da kabul etmeli */
      let karsi = clamp((((o.exh && o.exh[e.id]) || 0) - 60) / 60, 0, 1) * .7;
      karsi -= clamp((aiKnownPower(e,o) / Math.max(1, totalPower(e)) - 1) * .35, -.4, .5);
      if (o.id === 0){
        /* Oyuncuya teklif edilir — karar onun */
        if (typeof UI !== 'undefined' && UI.notify){
          e._sqCd = (G.memAge || 0) + 24;
          UI.notify({kind:'sqOffer', data:e.id, ico:'🤝', cls:'sci', pause:true,
            title:'STATÜKO BARIŞI TEKLİFİ', sub:e.name + ' sınırların donmasını öneriyor',
            key:'sq:' + e.id});
        }
        continue;
      }
      if (!o.ai || karsi < .40) continue;

      const r = statusQuoPeace(e, o);
      e._sqCd = (G.memAge || 0) + 24;
      o._sqCd = (G.memAge || 0) + 24;
      if (r && r.ok && G.p && !G.p.dead)
        say('🤝 ' + e.name.slice(0,18) + ' ile ' + o.name.slice(0,18) +
            ' STATÜKO barışı imzaladı — sınırlar donduruldu', 'sci');
      break;                              // ayda bir barış yeter
    }
  }
}


/* ═══════════════════════════════════════════════════════════════════
   FAZ 56 — İLERİ ÜS REFLEKSİ
   ÖLÇÜM (bu faz): AI zaten sahipsiz sistemlerde yapı kuruyor
   (35 sistemde 85 yapı) ve tedarik açığı neredeyse yok (2/84).
   Yani genel üs kurma davranışı vardı — EKSİK OLAN REAKTİF
   OLANIYDI: lojistik yüzünden bir hedeften vazgeçtiğinde O YÖNE
   doğru hattı ilerletme refleksi yoktu.
   Artık _blocked damgası okunuyor: engellenen hedefe giden yol
   üzerindeki ilk uygun sisteme karakol/tersane dikiliyor.
   ═══════════════════════════════════════════════════════════════════ */
function aiForwardBaseTick(){
  if (typeof startStruct !== 'function' || typeof fleetSupply !== 'function') return;

  for (const e of G.emps){
    if (e.dead || e.wild || e.crisisSide || !e.ai) continue;
    if (!e._blocked) continue;
    /* Damga bayatladıysa bırak */
    if ((G.memAge || 0) - e._blocked.at > 24){ delete e._blocked; continue; }
    /* Ayda bir deneme yeter */
    if (e._fwdCd && e._fwdCd > (G.memAge || 0)) continue;

    const hedefSys = G.sys[e._blocked.sys];
    if (!hedefSys){ delete e._blocked; continue; }

    /* Bütçe: karakol + tersane payı kalmalı */
    if ((e.res.min || 0) < 700) continue;

    /* Hedefe giden yol üzerinde, tedarik hattımızın UCUNDAKİ
       ilk uygun sistemi bul: dost sınıra ≤3 atlama, sahipsiz
       ya da bizim, üzerinde henüz yapı yok. */
    let aday = null, enIyi = 1e9;
    for (const sy of G.sys){
          if(!aiView(e).ctx.visible.has(sy.id)&&sy.owner!==e.id)continue;
      if (sy.owner >= 0 && sy.owner !== e.id) continue;
      const mesafe = supplyDistance(e, {sys: sy.id, ships: [1], e: e.id});
      if (mesafe > 3) continue;                    // ulaşamayacağımız yer
      /* Zaten hattın içindeyse yeni üs bir şey kazandırmaz */
      if (mesafe === 0 && sy.owner === e.id) continue;
      const d = dist(sy, hedefSys);
      if (d < enIyi){ enIyi = d; aday = sy; }
    }
    if (!aday) continue;

    /* Ne kuralım? Sahipsizse önce hak iddiası, bizimse tersane. */
    let yapi = null;
    if (aday.owner < 0) yapi = 'karakol';
    else if (typeof hasStructYard === 'function' && !hasStructYard(aday)) yapi = 'tersane_h';
    else yapi = 'platform';

    if (typeof structAllowed === 'function' && !structAllowed(e, aday, yapi)) continue;
    if (typeof structCost === 'function'){
      const c = structCost(e, yapi);
      if (!Object.keys(c).every(r => (e.res[r] || 0) >= c[r] * 1.2)) continue;
    }

    const r = startStruct(e, aday, yapi);
    if (r !== false){
      e._fwdCd = (G.memAge || 0) + 12;
      e._fwdLast = {sys: aday.id, yapi, at: G.memAge || 0};
      if (G.p && !G.p.dead && G.p.contact && G.p.contact[e.id])
        say(e.name + ' sınırında ileri üs kuruyor: ' + aday.name, 'war');
    }
  }
}


/* ═══════════════════════════════════════════════════════════════════
   FAZ 68 — AI GALAKTİK PİYASA KULLANIMI
   Piyasa Faz 66'da eklendi ama fiyatı yalnız oyuncu kıpırdatıyordu.
   Artık AI da dengesizliğini piyasada çözüyor: bol olanı satıp
   dar olanı alıyor. Böylece savaş dönemlerinde alaşım doğal olarak
   pahalanıyor, barışta ucuzluyor — oyuncu hiç işlem yapmasa bile.
   ═══════════════════════════════════════════════════════════════════ */
/* FAZ 73: ÖLÇÜM (60 yıl) — 9 AI'da bolluk vardı ama hiçbirinde
   darlık yoktu, eşik çok yüksekti ve pazar hiç kullanılmadı.
   2000/500'e çekildi. */
function aiMarketTick(){
  if(!marketOpen())return;
  for(const e of G.emps){
    if(!e.ai||!Commerce.boardActor(e)||G.day<(e.aiTalk?.instantMarket?.until||0))continue;
    const urgent=MARKET_RES.filter(r=>(e.inc?.[r]||0)<-8&&(e.res[r]||0)<-(e.inc?.[r]||0)*.5);
    if(!urgent.length)continue;
    const rows=Commerce.aiBalance(e);
    const al=urgent.sort((a,b)=>rows[a].stock/-rows[a].net-rows[b].stock/-rows[b].net)[0],need=Math.ceil(-rows[al].net-rows[al].stock);
    const inPort=(G.commerce?.convoys||[]).some(v=>v.to===e.id&&v.r===al&&v.target===v.at&&v.status==='moving'&&v.amount>=need);
    if(need<=0||inPort)continue;
    const choices=[];
    for(const sat of MARKET_RES){
      const row=rows[sat];if(sat===al||row.net<0)continue;
      const probe=marketQuote(sat,al,100);
      if(!probe.ok||probe.alinan*MARKET_BASE[al]/(100*MARKET_BASE[sat])<.50)continue;
      const volume=Math.floor(marketVolumeLeft(e)/MARKET_BASE[sat]);
      const amount=Math.min(MARKET_INSTANT_MAX,volume,Math.ceil(need*100/probe.alinan),Math.floor((row.stock-row.reserve)*.25));
      const q=marketActorQuote(e,sat,al,amount);
      if(q.ok&&q.alinan>=Math.min(need,Math.max(4,need*.35)))choices.push({sat,amount,q});
    }
    choices.sort((a,b)=>b.q.alinan/b.q.volume-a.q.alinan/a.q.volume||b.q.alinan-a.q.alinan);
    if(!choices.length)continue;
    const {sat,amount,q}=choices[0],r=marketTrade(e,sat,al,amount,q.stamp);
    if(r.ok){(e.aiTalk||={}).instantMarket={until:G.day+90,reason:'Aylık üretim ve stok açığı'};
      AIDiagnostics.note('borsa-instant',e,null,amount+' '+sat+' → '+r.alinan+' '+al+' · %'+Math.round(r.fee*100)+' · açık '+need);}
  }
}

/* ═══════════════════════════════════════════════════════════════════
   FAZ 68 — AI KADEMELİ İSTİHBARAT TEKLİFLERİ
   Sensör anlaşması güven eşiği düşük (müttefiklik ya da +55 ilişki).
   Casusluk ağı paktı çok daha mahrem: +80 ilişki ya da ittifak
   ister, çünkü ortağın gördüğü her şeyi görürsün.
   ═══════════════════════════════════════════════════════════════════ */
function aiIntelPactTick(){
  for (const e of G.emps){
    if (e.dead || e.wild || e.crisisSide || !e.ai) continue;
    if (typeof isPurifier === 'function' && isPurifier(e)) continue;  // FAZ 73
    if (e._pactCd && e._pactCd > (G.memAge || 0)) continue;
    if ((e.res.etk || 0) < 140) continue;
    if (aiCouncilSaving(e)) continue;   // KÜLTÜR-V3-KALİTE.1B

    const P = (typeof personaOf === 'function') ? personaOf(e) : null;
    /* İzolasyonist kimseye ağını açmaz */
    if (P && P.n === 'Fanatik Arındırıcılar') continue;

    for (const o of G.emps){
      if (o.dead || o.wild || o.crisisSide || o.id === e.id) continue;
      if (!e.contact[o.id] || e.war[o.id]) continue;
      const rel = e.rel[o.id] || 0;
      const mutt = !!(e.ally && e.ally[o.id]);

      /* CASUSLUK AĞI: en mahrem pakt */
      const zatenSpy = e.spynet && e.spynet[o.id];
      if (!zatenSpy && (rel >= 80 || (mutt && rel >= 60))){
        e._pactCd = (G.memAge || 0) + 36;
        if (o.id === 0){
          /* Oyuncuya teklif — kabul/ret oyuncunun */
          if (typeof UI !== 'undefined' && UI.notify)
            UI.notify({kind:'pact', data:{from:e.id, tur:'spynet'}, ico:'🕸',
              cls:'sci', pause:false, title:'Casusluk Ağı Paktı',
              sub:e.name + ' istihbarat ağlarını seninle birleştirmek istiyor',
              key:'pact:' + e.id});
        } else if(!o.ai){
          aiNegotiate(e,o,[{t:'spynet'}],[],true);
        } else {
          /* AI–AI: doğrudan kurulur */
          e.spynet = e.spynet || {}; o.spynet = o.spynet || {};
          e.spynet[o.id] = true; o.spynet[e.id] = true;
          e.res.etk -= 120;
        }
        break;
      }

      /* SENSÖR ANLAŞMASI: daha kolay */
      const zatenSen = e.visionFrom && e.visionFrom[o.id];
      if (!zatenSen && (mutt || rel >= 55)){
        e._pactCd = (G.memAge || 0) + 24;
        if (o.id === 0){
          if (typeof UI !== 'undefined' && UI.notify)
            UI.notify({kind:'pact', data:{from:e.id, tur:'intel'}, ico:'👁',
              cls:'sci', pause:false, title:'Sensör Anlaşması',
              sub:e.name + ' harita görüşünü paylaşmak istiyor',
              key:'pact:' + e.id});
        } else if(!o.ai){
          aiNegotiate(e,o,[{t:'intel'}],[{t:'intel'}],true);
        } else {
          e.visionFrom = e.visionFrom || {}; o.visionFrom = o.visionFrom || {};
          e.visionFrom[o.id] = true; o.visionFrom[e.id] = true;
          e.res.etk -= 45;
        }
        break;
      }
    }
  }
}

/* ═══════════════════════════════════════════════════════════════════
   FAZ 71 — PROAKTİF SIĞINMA
   Zayıf ve tehdit altındaki AI, yok olmaktansa boyun eğmeyi seçer:
   güçlü ve kendisiyle savaşta OLMAYAN bir devlete "vasalınız olalım"
   der. Teslimiyet değil, hesaplı hayatta kalma — senyör onu
   savunmak zorundadır.
   ═══════════════════════════════════════════════════════════════════ */
function aiSubmitTick(){
  if (typeof subjugate !== 'function' || typeof isVassal !== 'function') return;

  for (const e of G.emps){
    if (e.dead || e.wild || e.crisisSide || !e.ai) continue;
    if (isVassal(e)||(e.res.etk||0)<VASSAL_SEEK_COST) continue;
    if(!Object.keys(e.war||{}).some(id=>e.war[id]&&!G.emps[id]?.wild)){
      if(['regional','contain'].includes(e.aiStrategy?.objective?.kind)&&Number.isInteger(e.aiStrategy?.plan?.enemy))aiCoalitionDiplomacy(e);
      if(aiPendingPoliticalCommitment(e)||warPreparationState(warPreparation(e.aiStrategy?.coalition?.plan)||{state:'none'})==='pending')continue;
    }
    if (typeof isPurifier === 'function' && isPurifier(e)) continue;  // FAZ 73
    if (e._submitCd && e._submitCd > (G.memAge || 0)) continue;
    if (typeof vassalsOf === 'function' && vassalsOf(e).length) continue;

    const gucum = totalPower(e);
    let sysN = 0;
    for (const sy of G.sys) if (sy.owner === e.id) sysN++;
    if (sysN > 6) continue;

    let tehdit = null, enGuc = 0;
    for (const o of G.emps){
      if (o.dead || o.wild || o.crisisSide || o.id === e.id) continue;
      if (!e.war[o.id]) continue;
      const g = aiKnownPower(e,o);
      if (g > gucum * 1.8 && g > enGuc){ enGuc = g; tehdit = o; }
    }
    if (!tehdit){
      for (const o of G.emps){
        if (o.dead || o.wild || o.crisisSide || o.id === e.id) continue;
        if (!e.contact[o.id]) continue;
        if ((e.rel[o.id] || 0) > -20) continue;
        const g = aiKnownPower(e,o);
        if (g > gucum * 2.6 && g > enGuc){ enGuc = g; tehdit = o; }
      }
    }
    if (!tehdit) continue;

    let hami = null, enIyi = 0;
    for (const o of G.emps){
      if (o.dead || o.wild || o.crisisSide || o.id === e.id) continue;
      if (o.id === tehdit.id || e.war[o.id]) continue;
      if (!e.contact[o.id]) continue;
      if (isVassal(o)) continue;
      const access=aiProtection(e,o);if(!access.ok)continue;
      const g = aiKnownPower(e,o);
      if (g < gucum * 1.6) continue;
      let puan = g / 1000;
      puan += (e.rel[o.id] || 0) * .04;
      if (aiKnownWar(e,o,tehdit)) puan += 12;
      puan-=access.eta/30;
      if (e.ally && e.ally[o.id]) puan += 8;
      if (puan > enIyi){ enIyi = puan; hami = o; }
    }
    if (!hami) continue;

    e._submitCd = (G.memAge || 0) + 60;
    e.aiProtectionReason=aiProtection(e,hami);

    // Keep the established willingness to open an AI refuge negotiation.
    // Passing this gate is not a signature: the actual clauses can still be
    // accepted, rejected or countered by the existing recipient below.
    if(hami.ai){
      const P=personaOf(hami);let willingness=.55;
      if(P.n==='Militarist')willingness+=.25;
      if(P.n==='Fanatik Arındırıcılar')willingness-=.30;
      if(P.n==='Pasifist')willingness-=.10;
      if(hami.war[tehdit.id])willingness+=.25; // recipient's own war knowledge
      if(rnd()>clamp(willingness,.1,.9))continue;
    }
    const terms=vassalDefaultTerms('bekci');
    if(e.aiStrategy?.objective?.kind==='recovery')terms.war='defense';
    const r=seekProtection(e,hami,'bekci',terms);
    if(r.ok&&r.kabul)e._submitted=true;
  }
}

/* ═══════════════════════════════════════════════════════════════════
   FAZ 72 — AI SENYÖR EMİRLERİ
   Faz 71'de emir mekaniği yalnız oyuncuya açıktı; 60 yıllık
   koşuda emir sayısı 0 çıkmıştı. Artık AI senyörler de vasal
   sadakatini ölçüp uygun emri dayatıyor. Yanlış hesap yaparsa
   isyanla karşılaşır — risk simetriktir.
   ═══════════════════════════════════════════════════════════════════ */
function aiEdictTick(){
  if (typeof issueEdict !== 'function' || typeof vassalLoyalty !== 'function') return;

  for (const lord of G.emps){
    if (lord.dead || lord.wild || lord.crisisSide || !lord.ai) continue;
    if (lord._aiEdictCd && lord._aiEdictCd > (G.memAge || 0)) continue;
    if ((lord.res.etk || 0) < 200) continue;

    const vasallar = (typeof vassalsOf === 'function') ? vassalsOf(lord) : [];
    if (!vasallar.length) continue;

    /* En sadık vasalı seç — riski en düşük olan */
    let hedef = null, enSadik = -1;
    for (const v of vasallar){
      const l = vassalLoyalty(v);
      if (l > enSadik){ enSadik = l; hedef = v; }
    }
    if (!hedef) continue;

    /* Hangi emri istiyor? Mizaç ve duruma göre */
    const P = (typeof personaOf === 'function') ? personaOf(lord) : null;
    let savasta = false;
    for (const w in lord.war)
      if (lord.war[w] && G.emps[w] && !G.emps[w].wild) savasta = true;

    const adaylar = [];
    if (savasta) adaylar.push('savasCagri');
    if (P && (P.n === 'Teknokrasi' || P.n === 'Tüccar')) adaylar.push('bilimPayi');
    if ((lord.res.ala || 0) < 1500) adaylar.push('ekVergi');
    if (typeof councilExists === 'function' && councilExists() &&
        G.council.members.includes(lord.id)) adaylar.push('oyBirligi');
    if (!adaylar.length) adaylar.push('ekVergi');

    /* GÜVENLİ SEÇİM: sadakati yeten emirlerden en değerlisi.
       AI kumar oynamaz — isyan riskini bilerek almaz. */
    let secim = null;
    for (const k of adaylar){
      const E = EDICTS[k];
      if (!E || (hedef.edicts && hedef.edicts[k])) continue;
      if (enSadik >= E.sadakat + 8){ secim = k; break; }   // 8 puan pay
    }
    if (!secim) continue;

    const r = issueEdict(lord, hedef, secim);
    lord._aiEdictCd = (G.memAge || 0) + 30;
    if (r && r.ok && !r.kabul && G.p && !G.p.dead &&
        G.p.contact && G.p.contact[hedef.id])
      say('⛓ ' + hedef.name + ', ' + lord.name + ' emrini reddetti — isyan!', 'war');
  }
}

/* ═══════════════════════════════════════════════════════════════════
   FAZ 72 — AI FEDERASYON İÇ YASA OYLAMASI
   AI üyeler kendi ideolojilerine uygun iç yasayı öneriyor.
   ═══════════════════════════════════════════════════════════════════ */
function aiFedLawTick(){
  if (typeof proposeFedLaw !== 'function' || typeof findFed !== 'function') return;

  for (const e of G.emps){
    if (e.dead || e.wild || e.crisisSide || !e.ai) continue;
    if (e._fedLawCd && e._fedLawCd > (G.memAge || 0)) continue;
    if ((e.res.etk || 0) < 220) continue;

    const f = findFed(e);
    if (!f || f.vote || f.lawVote) continue;
    if (typeof fedCohesion === 'function' && fedCohesion(f) < 35) continue;

    const P = (typeof personaOf === 'function') ? personaOf(e) : null;
    const sira = [];
    if (P){
      if (P.n === 'Militarist') sira.push('ortakDon','ortakDoktrin','seriUretim','ikmalStandardi','serbest');
      else if (P.n === 'Teknokrasi') sira.push('bilimAgi','sivilFon','uyumProgrami','serbest');
      else if (P.n === 'Tüccar') sira.push('sivilFon','patentOzerk','refah','serbest');
      else if (P.n === 'Pasifist') sira.push('savasOnay','refah','uyumProgrami','bilimAgi');
      else sira.push('serbest','uyumProgrami','ortakDon','ikmalStandardi');
    } else sira.push('serbest');

    for (const k of sira){
      if (f.laws && f.laws[k]) continue;
      if (fedLawConflicts(f,k).length) continue; // AI aynı bütçeyi durmadan tersine çevirmesin.
      if (!FED_INNER_LAWS[k] || !canFedLaw(e, k).ok) continue;
      if(!fedLawRetryAllowed(f,k,e))continue;
      if ((e.res.etk || 0) < FED_INNER_LAWS[k].c) continue;
      // The proposer must pass its own assessment before paying and committing
      // its explicit YES. This is not a prediction or veto of other members.
      if(aiFedVoteAssessment(e,f,{kind:'inner',law:k,proposer:e.id}).score<.5)continue;
      const r = proposeFedLaw(e, k);
      if (r && r.ok) e._fedLawCd = (G.memAge || 0) + 36;
      break;
    }
  }
}

/* 95B political decisions use the same learned graph and estimates as 95A.
   No foreign stock, private technologies or unexplored capital coordinates. */
function aiFedAffinity(e,type){
 const p=e._prof||aiProfile({...e}),war=Object.keys(e.war||{}).some(id=>e.war[id]&&!G.emps[id]?.wild);
 const doctrine=researchDoctrine(e);
 if(type==='yagmaci')return .25+p.war*.5+(doctrine==='kriminal'?.45:doctrine==='militarist'?.35:doctrine==='yayilmaci'?.25:0)+(['regional','contain'].includes(e.aiStrategy?.objective?.kind)?.15:0)-p.dip*.1-(e.aiStrategy?.objective?.kind==='recovery'?.8:0);
 if(type==='askeri')return .35+p.war*.45+(war?.2:0)+(doctrine==='militarist'?.25:0);
 if(type==='bilimsel')return .35+p.sci*.45+(doctrine==='teknokrasi'?.3:0)+((e.factions||[]).some(x=>x.k==='bilim'&&x.mood<40)?.15:0);
 return .35+p.eco*.45+(['tuccar','kriminal'].includes(doctrine)?.25:0)+((e.inc.ene||0)<5?.1:0);
}
function aiFedType(e){return Object.keys(FED_TYPES).sort((a,b)=>aiFedAffinity(e,b)-aiFedAffinity(e,a)||a.localeCompare(b))[0];}
function aiFedHelp(e,other,warTarget=false){
 if(!e||!other)return null;
 const home=G.sys[e.home];if(!home)return null;
 const targets=aiKnownSystems(e,other.id).sort((a,b)=>dist(home,a)-dist(home,b)||a.id-b.id).slice(0,4);
 const forces=G.fleets.filter(f=>f.e===e.id&&isArmed(f)&&!f.retreating&&fleetSupply(e,f)>.55);
 for(const target of targets)for(const f of forces){const r=aiKnownRoute(e,f,f.mv?f.mv.to:f.sys,target.id,e,warTarget?other.id:null);if(r&&r.eta<=180)return {ok:true,eta:r.eta};}
 return null;
}
/* 96G: candidate estimates use only the actor's observed/remembered map
   and bilateral contracts. Member mandates are explicitly shared political
   data, not a grant of hidden fleet, treasury or planetary intelligence. */
function aiFedKnownMandate(e,o,f=null){
 if(e===o)return fedSelfMandate(e);
 if(f?.members.includes(e.id)&&f.members.includes(o.id)&&f.representation?.by[o.id])return f.representation.by[o.id];
 const view=aiView(e),footprint=Object.values(view.systems).filter(r=>r.owner===o.id);
 const visible=G.fleets.filter(fl=>fl.e===o.id&&isArmed(fl)&&view.ctx.visible.has(fl.mv?fl.mv.to:fl.sys)).reduce((n,fl)=>n+fleetPower(fl),0);
 const memory=e.aiIntel?.powers?.[o.id],remembered=memory&&G.day-memory.day<=720?memory.value:0;
 const bilateral=Commerce.state().contracts.filter(c=>!Commerce.closed(c)&&[c.a,c.b].includes(e.id)&&[c.a,c.b].includes(o.id)).length;
 return {military:Math.sqrt(Math.max(visible,remembered,100+footprint.length*120)+25),economic:Math.sqrt(1+footprint.reduce((n,r)=>n+Math.max(1,r.colonies||0)*12,0)+bilateral*10)};
}
function aiFedRegimeScore(e,mode,ids,f=null){
 const members=[...new Set(ids)].filter(id=>G.emps[id]&&!G.emps[id].dead),ratings=Object.fromEntries(members.map(id=>[id,aiFedKnownMandate(e,G.emps[id],f)]));
 const weights=fedWeightsFrom(members,mode,ratings),total=Object.values(weights).reduce((a,b)=>a+b,0)||1;
 const share=(weights[e.id]||1)/total,equal=1/Math.max(1,members.length),p=aiProfile({...e}),goal=e.aiStrategy?.objective?.kind;
 const interest=clamp((share/equal-1)*.7,-.28,.28);
 const personality=mode==='hegemonic'?(p.war-.5)*.14+(e.ethics?.aut||0)*.02:mode==='economic'?(p.eco-.5)*.14:mode==='mixed'?(p.dip-.4)*.08:-(e.ethics?.aut||0)*.015;
 const strategy=mode==='hegemonic'&&['regional','contain'].includes(goal)?.05:mode==='economic'&&['economy','trade'].includes(goal)?.05:mode==='mixed'&&['science','federation'].includes(goal)?.05:0;
 return {score:clamp(.55+interest+personality+strategy,.05,.95),share,why:FED_BALLOTS[mode].n+' · tahmini oy payı %'+(share*100).toFixed(1)+' · çıkar '+interest.toFixed(2)+' · kişilik '+personality.toFixed(2)+' · hedef '+strategy.toFixed(2)};
}
function aiFedBallot(e,ids){return ['equal','hegemonic','economic','mixed'].sort((a,b)=>aiFedRegimeScore(e,b,ids).score-aiFedRegimeScore(e,a,ids).score||a.localeCompare(b))[0];}
/* Compare only this member's real production and payment rules. Synchronous
   shadow calculation mirrors aiBuildingDelta; no stock, RNG or foreign
   intelligence is changed. There is no forecast credit for unbuilt ships. */
function aiFedLawForecast(e,f,v){
 const laws=f.laws,shadow={...e,_trAt:-1,_trCache:null};
 const before=aiFedBudget(e,empireIncome({...e},false),f).net;
 let after;
 try{
  f.laws={...laws};
  if(v.repeal)delete f.laws[v.law];
  else{for(const k of fedLawConflicts(f,v.law))delete f.laws[k];f.laws[v.law]={since:G.memAge||0};}
  recalcMods(shadow);after=aiFedBudget(e,empireIncome(shadow,false),f).net;
 }finally{f.laws=laws;}
 const delta=Object.fromEntries(Object.keys(before).map(r=>[r,after[r]-before[r]]));
 const committed=aiConstructionCommitment(e),risks=[];let pressure=0,benefit=0;
 for(const r of ['ene','min','yiy','tuk','ala','ara','etk']){
  const d=delta[r]||0,scale=Math.max(r==='ala'?4:r==='ara'?10:4,Math.abs(before[r]||0));
  if(d<0){pressure+=Math.min(.4,-d/scale*.4);if(['ene','min','yiy','tuk','ala'].includes(r)&&after[r]<0&&Math.max(0,(e.res[r]||0)-(committed[r]||0))<-after[r]*6)risks.push(r);}
  else benefit+=Math.min(.15,d/scale*.12);
 }
 // This law locks alloy in a separate treasury: it has no automatic ship,
 // maintenance or combat benefit. Do not value it as a military upgrade.
 const lockedReserve=v.law==='filo'&&!v.repeal?.18:0;
 return {before,after,delta,risks,pressure:Math.min(.65,pressure),benefit:Math.min(.2,benefit),lockedReserve};
}
function aiFedWarBurden(e){
 const budget=aiEconomyPlan(e),goal=e.aiStrategy?.objective?.kind;
 const deployment=fleetUpkeep(e)*.5; // conservative field/supply contingency
 const ene=budget.rows.ene,ala=budget.rows.ala;
 const short=ene.stock<Math.max(0,deployment-ene.net)*6||ala.stock<Math.max(0,-ala.net)*6;
 return {budget,goal,deployment,short};
}
function aiFedVoteAssessment(e,f,v){
 const factors=[],add=(n,value)=>{factors.push({n,v:value});return value;};let score;
 if(v.externalWar){
  const sponsor=G.emps[v.sponsor],target=G.emps[v.target];
  if(!sponsor||!target||!e.contact[sponsor.id]||!e.contact[target.id])return {score:0,factors:[],why:'Savaşın iki tarafıyla temas gerekli'};
  const q=aiWarJoinGate(e,target,sponsor);
  if(!q.ok)return {score:0,factors:[],why:q.why};
 }
 if(v.kind==='motion'){
  score=aiFedVoteWant(e,f,v);add('Gündem çıkarı',score-.5);
  if(v.motion==='admit'){const q=aiFedAdmissionScore(e,G.emps[v.target],f.type,f);return {...q,score,why:q.why};}
  if(v.motion==='charter'&&v.field==='ballot')factors.push({n:aiFedRegimeScore(e,v.value,f.members,f).why,v:0});
 }else if(v.kind==='war'){
  const target=G.emps[v.target];if(!target||!e.contact[target.id]||e.ally[target.id])return {score:0,factors:[],why:'Bilinen yasal dış hedef yok veya müttefik'};
  score=aiFedVoteWant(e,f,{...v,motion:'newWar'});add('Bilinen tehdit, erişim ve savaş bütçesi',score-.5);
 }else{
  const p=aiProfile({...e}),proposer=G.emps[v.proposer],rel=proposer?(e.rel[proposer.id]||0):0,goal=e.aiStrategy?.objective?.kind;
  const bias=FED_INNER_LAWS[v.law]?.ai||({savunma:'war',arastirma:'sci',ticaret:'eco',filo:'war'})[v.law]||'dip';
  score=.45+add('Kişilik ve yasa yararı',(p[bias]||.5)*.3)+add('Önerene güven',proposer?clamp(trustOf(e,proposer.id)/500,-.15,.15)+clamp(rel/600,-.15,.15):0)+add('Birlik uyumu',(fedCohesion(f)-50)/500);
  const costly=['ortakDon','ortakDoktrin','ikmalStandardi','filo','uyumProgrami'].includes(v.law);
  score+=add('Gerçek ekonomik hazırlık',costly&&aiEconomyPlan(e).critical?-.3:0);
  score+=add('Uzun vadeli hedef',bias==='sci'&&goal==='science'||bias==='eco'&&['economy','trade','recovery'].includes(goal)||bias==='war'&&['regional','security','contain'].includes(goal)||bias==='dip'&&['federation','influence'].includes(goal)?.08:0);
  if(v.law==='savunma'&&!fedDuty(f,'defense')&&goal==='recovery')score+=add('Toparlanma planı: yeni otomatik savaş yükümlülüğü',-.35);
  if(v.law==='savasOnay')score+=add('Saldırı özerkliği',.12-p.war*.18);
  if(v.repeal)score=1-score;
  if(v.law!=='savunma'&&v.law!=='savasOnay'&&v.law!=='serbest'&&v.law!=='ticaret'&&v.law!=='arastirma'){
   const q=aiFedLawForecast(e,f,v);
   score+=add('Gerçek aylık maliyet ve üretim farkı',q.benefit-q.pressure-q.lockedReserve);
   if(q.risks.length)score=Math.min(score,.15);
   factors.push({n:'Altı aylık bütçe '+(q.risks.length?'yetersiz: '+q.risks.join(','):'karşılanabilir')+' · Δenerji '+q.delta.ene.toFixed(2)+' · Δalaşım '+q.delta.ala.toFixed(2)+' · Δbilim '+q.delta.ara.toFixed(2),v:0});
  }
  if(v.law==='savunma'&&!fedDuty(f,'defense')&&!v.repeal){
   const q=aiFedWarBurden(e);
   if(q.short||q.budget.critical)score+=add('Yeni savunma görevi için altı aylık sefer bütçesi yetersiz',-.4);
  }
 }
 const yes=score>=.5;return {score:clamp(score,0,1),factors,why:(yes?'Destek':'Ret')+' · '+factors.map(x=>x.n+(x.v?' '+(x.v>0?'+':'')+x.v.toFixed(2):'')).join(' · ')};
}
function aiFedAdmissionScore(e,other,type,f=null){
 if(!other||other.dead||!e.contact[other.id]||e.war[other.id]||other.war[e.id]||diploBlocked(e,other))return {ok:false,score:-10,why:'Temas, savaş veya doktrin engeli'};
 const factors=[],add=(n,v)=>{factors.push({n,v});return v;};
 const profile=aiProfile({...e}),et=e.ethics||{},ot=other.ethics||{};
 const distance=['mil','aut','mat','ahl'].reduce((sum,k)=>sum+Math.abs((et[k]||0)-(ot[k]||0)),0);
 const common=G.emps.filter(o=>o!==e&&o!==other&&!o.dead&&!o.wild&&e.contact[o.id]&&e.war[o.id]&&other.war[o.id]).length;
 const doctrine=researchDoctrine(e),same=doctrine===researchDoctrine(other);
 const wars=Object.keys(e.war||{}).filter(id=>e.war[id]&&e.contact[id]&&!G.emps[id]?.wild);
 let score=.34+add('İlişki',clamp((e.rel[other.id]||0)/150,-.6,.6))+add('Güven',clamp(trustOf(e,other.id)/300,-.3,.3))+
  add('Etik uyumu',.10-distance*.025)+add('Doktrin',same?.10:0)+add('Ortak düşman',Math.min(.24,common*.12))+
  add('Askerî tehdit',wars.length?Math.min(.15,wars.length*.05):0)+
  add('Stratejik güvenlik çıkarı',e.aiStrategy?.objective?.kind==='federation'?.08:e.aiStrategy?.objective?.kind==='security'?.04:0)+
  add('Ekonomik / bilimsel çıkar',type==='ticaret'?profile.eco*.12:type==='bilimsel'?profile.sci*.12:profile.war*.08)+
  add('Antlaşmalar',(e.ally[other.id]?.12:0)+(e.pact?.[other.id]?.08:0)+((e.nap?.[other.id]||0)>G.day?.03:0))+
  add('Bağımsızlık eğilimi',-clamp(.6-profile.dip,0,.6)*.15+(e.origin==='kapali'?-.18:e.origin==='golgeden'?-.08:e.origin==='gocebe'?-.05:0));
 const known=aiFedKnownMandate(e,other),own=aiFedKnownMandate(e,e),goal=e.aiStrategy?.objective?.kind;
 score+=add('Gözlenen askerî katkı',clamp((known.military/Math.max(1,own.military)-1)*.035,-.07,.09));
 score+=add('Bilinen ekonomik bağlantı',clamp(known.economic/Math.max(1,own.economic)*.025,0,.07));
 score+=add('Ticaret ve güvenilirlik',e.pact?.[other.id]?clamp(trustOf(e,other.id)/500,-.05,.06):0);
 if(f&&f.members.includes(e.id)){
  const mode=fedBallot(f),before=aiFedRegimeScore(e,mode,f.members,f).share,after=aiFedRegimeScore(e,mode,f.members.concat(other.id),f).share;
  score+=add('Oy dengesi ve stratejik genişleme',clamp((after-before)*.15,-.06,0)+(['federation','influence','trade'].includes(goal)?.04:0));
  const concentration=aiFedConcentration(e,f,other.id);
  if(concentration)score+=add('Büyük federasyonun genişlemesi',-concentration);
 }
 const ok=score>=.5,sorted=factors.slice().sort((a,b)=>ok?b.v-a.v:a.v-b.v).slice(0,3);
 return {ok,score,factors,why:(ok?'Olumlu':'Olumsuz')+': '+sorted.map(x=>x.n+' '+(x.v>=0?'+':'')+x.v.toFixed(2)).join(' · ')};
}
function aiFedWilling(e,founder,type,f=null,ballot=null,founders=null,threat=0){
 if(!e||!founder||e.dead||e.wild||e.crisisSide||isPurifier(e)||isVassal(e)||!e.contact[founder.id]||e.war[founder.id]||(e._fedLeaveUntil||0)>G.day)return {ok:false,why:'Siyasi koşullar uygun değil'};
 /* FED-AI-SİYASET.0: var olan bir birliğe (f.id) katılım — başvuru, davet, kabul oyu sonrası kabul ve "yaşayabilir alternatif" aynı kapıdan geçer.
    Ayrılık kuralıyla aynı ölçüt: türü doktrinle uyumsuz ve reform desteği olmayan birliğe katılmaz (katıl → 2 yıl → ayrıl çalkantısı); tür
    uyumsuzluğuyla ayrıldığı birliğe türü değişmedikçe dönmez. Kuruluş (f.id yok) ve insan değişmez. */
 if(e.ai&&f&&f.id&&(aiFedLeftRecently(e,f)||aiFedDoctrineBar(e,f)))return {ok:false,why:'Birliğin türü doktrinle uyumsuz; reform desteği yok'};
 const rel=e.rel[founder.id]||0;if(rel<15-threat*50||trustOf(e,founder.id)<-35)return {ok:false,why:'Güven veya ilişki yetersiz'};   // BETA-RIVAL-BLOCS.0: ortak tehdit (yalnız kuruluşta, varsayılan 0) eşiği gevşetir
 let eta=Infinity;const home=G.sys[e.home];
 const targets=aiKnownSystems(e,founder.id).sort((a,b)=>dist(home,a)-dist(home,b)||a.id-b.id).slice(0,3);
 const probe={e:e.id,ships:[{c:type==='askeri'?'kor':'bil',h:1}]};
 for(const s of targets){const route=aiKnownRoute(e,probe,e.home,s.id);if(route)eta=Math.min(eta,route.eta);}
 if(eta>(type==='askeri'?180:360))return {ok:false,why:'Bilinen yardım/iş birliği rotası yetersiz'};
 // Protection uses 95A's observation/uncertainty estimate, never a private force total.
 const partners=f?f.members.filter(id=>e.contact[id]).map(id=>G.emps[id]):[founder];
 const protection=type==='askeri'?clamp(partners.reduce((sum,o)=>sum+aiKnownPower(e,o),0)/(totalPower({...e})+100),0,2)*.08:0;
 const assessment=aiFedAdmissionScore(e,founder,type);
 const peers=f?f.members.filter(id=>id!==founder.id&&e.contact[id]):[];
 const peerBias=peers.length?peers.reduce((sum,id)=>sum+clamp((e.rel[id]||0)/500,-.15,.15),0)/peers.length:0;
 const regime=ballot||f&&fedBallot(f),regimeVote=regime?aiFedRegimeScore(e,regime,founders||[...(f?.members||[founder.id]),e.id],f):null;
 const concentration=aiFedConcentration(e,f,e.id);
 const score=assessment.score+(regimeVote?(regimeVote.score-.55)*.7:0)+(aiFedAffinity(e,type)-.5)*.3+protection+peerBias-(f&&fedCohesion(f)<35?.4:0)-concentration+threat;
 const why=score>=.5?'İlişki, çıkar ve bilinen erişim uygun · '+assessment.why:assessment.why+' · birlik uyumu / bilinen koruma '+(score-assessment.score).toFixed(2);
 return {ok:score>=.5,score,eta,why:why+(concentration?' · Büyük federasyonda bağımsızlık maliyeti −'+concentration.toFixed(2):'')};
}
function aiFedConcentration(e,f,candidate){
 if(!f||!G.cfg?.aiRivals)return 0;
 const known=G.emps.filter(o=>!o.dead&&!o.wild&&!o.crisisSide&&(o.id===e.id||e.contact[o.id]));
 if(known.length<4)return 0;
 const projected=known.filter(o=>o.id===candidate||f.members.includes(o.id)).length/known.length;
 return clamp((projected-.5)*1.8,0,.9);
}
function aiFedVoteWant(e,f,v){
 const proposer=G.emps[v.proposer],rel=proposer?(e.rel[proposer.id]||0):0;
 /* FED-AI-SİYASET.0: tür reformunda (anayasal, %75) iyi niyet terimi en çok +0,10. Barışta ilişki ve uyum 100'e doyunca bu terim +0,53'e
    çıkıyor ve doktrine açıkça ters reformlara da "evet" oyu verdiriyordu (ölçüm: yağmacı uyumu 0,20 olan üye yağmacı reformuna evet). */
 const goodwill=rel/300+(fedCohesion(f)-50)/250;
 let want=.4+(v.motion==='reform'?Math.min(goodwill,.1):goodwill);
 if(v.motion==='admit')return aiFedAdmissionScore(e,G.emps[v.target],f.type,f).score;
 if(v.motion==='expel')return clamp(.3-(e.rel[v.target]||0)/120-trustOf(e,v.target)/200,.02,.95);
 if(v.motion==='elect'){const target=G.emps[v.target];return clamp(.35+(e.rel[v.target]||0)/160+trustOf(e,v.target)/500+(v.target===e.id?.2:0)+(target?clamp(aiFedKnownMandate(e,target,f).military/Math.max(1,aiFedKnownMandate(e,e,f).military)*.04,0,.12):0),.02,.95);}
 if(v.motion==='reform')want+=aiFedAffinity(e,v.type)-aiFedAffinity(e,f.type);
 if(v.motion==='charter'){
  if(v.field==='ballot')want+=(aiFedRegimeScore(e,v.value,f.members,f).score-aiFedRegimeScore(e,fedBallot(f),f.members,f).score)*1.5;
  if(v.field==='offense'&&v.value==='auto')want+=aiProfile({...e}).war*.5-.5;
  if(v.field==='defense'&&v.value==='auto')want+=aiProfile({...e}).war*.2+aiProfile({...e}).dip*.1;
  if(v.field==='admission'&&v.value==='contact')want+=aiProfile({...e}).dip*.25;
 }
 if(v.motion==='joinWar'||v.motion==='newWar'||v.motion==='fedWar'){   // BETA-WAR-GOALS.0: +fedWar
  const target=G.emps[v.target];if(!target||!e.contact[target.id]||e.ally[target.id]||(e.nap?.[target.id]||0)>G.day)return .01;
  if(!e.war[target.id]&&(!fedSupportGate(e,target).ok||!aiFedHelp(e,target,true)))return .01;
  if(f.type==='yagmaci'&&v.motion==='newWar'&&!e.war[target.id]){const shown=shownPower(e,target),combined=aiKnownPower(e,e)+f.members.filter(id=>id!==e.id).reduce((n,id)=>n+aiKnownPower(e,G.emps[id])*.75,0);if(combined<shown.v*(1+shown.band)*1.1)return .02;}
  const ratio=totalPower({...e})/(aiKnownPower(e,target)+1);
  want=.3+aiProfile({...e}).war*.35-(e.rel[target.id]||0)/250+((e.war[target.id]||aiObservedThreat(e,e.home)>0)?.25:0)-clamp(.8-ratio,0,.8)*.35;
  if(!e.war[target.id])want+=aiWarVoteLegitTerm(e,target,G.emps[v.sponsor??v.proposer]);   // BETA-WAR-GOALS.0
  if(!e.war[target.id]){
   const burden=aiFedWarBurden(e),defending=aiObservedThreat(e,e.home)>0;
   if(burden.budget.critical||burden.short)want-=defending?.15:.45;
   if(burden.goal==='recovery'&&!defending)want-=.25;
  }
 }
 return clamp(want,.02,.95);
}
function aiFederationPolitics(){
 for(const e of G.emps){
  if(!e.ai||e.dead||e.wild||e.crisisSide||isPurifier(e)||isVassal(e))continue;
  const month=G.year*12+G.month;if(e._fedPoliticsMonth===month)continue;e._fedPoliticsMonth=month;
  if(aiFederationEmergency(e))continue;
  if(aiRaiderPending(e))continue;
  if(aiFoundPending(e))continue;   // BETA-RIVAL-BLOCS.0
  if((e._fedPoliticsAfter||0)>G.day)continue;
  let f=findFed(e);
  if(!f){
   let invited=false;
   for(const other of G.feds||[])if(other.invites?.[e.id]){const inv=other.invites[e.id],founder=G.emps[inv.by];if(aiFedWilling(e,founder,other.type,other).ok)acceptFedInvite(e,other.id);else rejectFedInvite(e,other.id);invited=true;break;}
   if(invited)continue;
   aiRivalBlocChoice(e);   // BETA-RIVAL-BLOCS.0: katıl / bağımsız kal / rakip blok kur aynı değerlendirmede
   continue;
  }
  for(const d of Object.values(f.decisions||{}))if(d.state==='ready'&&(d.by===e.id||f.leader===e.id))executeFedDecision(e,f.id,d.id);
  if(f.agenda?.items.some(r=>r.by===e.id))continue;
  if(!f.vote&&G.day-f.founded>=720&&fedCohesion(f)<20&&(e.rel[f.leader]||0)<-50){leaveFederation(e);e.aiFedReason={day:G.day,kind:'leave',why:'Uzun süreli uyumsuzluk ve başkana güvensizlik'};continue;}
  if(aiFedStayReview(e,f))continue;   // BETA-RIVAL-BLOCS.0
  if(f.leader!==e.id){aiFedMemberReform(e,f);continue;}   // FED-AI-SİYASET.0: üye sesi (mevcut reform önergesi ve oylaması)
  const offer=(kind,options)=>{const result=proposeFedMotion(e,kind,options);if(result.ok){e._fedPoliticsAfter=G.day+360;e.aiFedReason={day:G.day,kind,...options,why:'Güven, doktrin, erişim ve mevcut birlik koşulları'};}return result.ok;};
  const hostile=f.members.find(id=>id!==e.id&&(e.rel[id]||0)<-65&&trustOf(e,id)<-40);
  if(hostile!==undefined&&offer('expel',{target:hostile}))continue;
  const preferred=aiFedType(e);
  if(G.day-f.founded>=720&&preferred!==f.type&&aiFedAffinity(e,preferred)>aiFedAffinity(e,f.type)+.2&&offer('reform',{type:preferred}))continue;
  if(f.type==='yagmaci'&&aiRaiderMilitaryProposal(e,f,offer))continue;
  if(aiFedWarProposal(e,f,offer))continue;   // BETA-WAR-GOALS.0
  const candidate=G.emps.find(o=>o!==e&&e.contact[o.id]&&(e.rel[o.id]||0)>45&&fedAdmissionGate(f,o,true).ok&&aiFedWilling(o,e,f.type,f).ok);
  if(candidate&&offer('admit',{target:candidate.id}))continue;
  if(f.type==='askeri'||f.type==='yagmaci'){
   const enemy=G.emps.find(o=>e.war[o.id]&&!o.dead&&!o.wild&&!o.crisisSide&&f.members.some(id=>!G.emps[id].war[o.id]));
   if(enemy)offer('joinWar',{target:enemy.id,sponsor:e.id});

  }
 }
}

/* BETA-FED-AI.0: extend the existing long-term plan with canonical p18
   preparation IDs. No second combat/deal engine, no extra strategic RNG. */
function aiCoalitionSend(e,o,give,want){
 const offer={from:e.id,to:o.id,give,want,born:G.day,expires:G.day+180};if(!dealQuote(offer).ok)return {karar:'gecersiz',uygulandi:false};
 if(o.id===0)return {karar:UI.aiOffer(offer)?'bekliyor':'bekle',uygulandi:false};
 return aiNegotiate(e,o,give,want,true);
}
function aiWarAidPassage(e,enemy,front){
 if(warSupportRouteState(e,enemy,e)!=='passage'||!aiWarBudget(e,enemy).ok)return false;
 const key='aidPassage:'+front.id;
 if(e.aiTalk?.[key]?.until>G.day)return false;
 const known=aiView(e),owners=new Set(Object.values(known.systems).map(s=>s.owner));
 const candidates=G.emps.filter(o=>o!==e&&o!==enemy&&!o.dead&&e.contact[o.id]&&owners.has(o.id)&&!e.war[o.id]&&!diploBlocked(e,o))
  .sort((a,b)=>(e.rel[b.id]||0)-(e.rel[a.id]||0)||a.id-b.id).slice(0,3);
 const owner=candidates.find(o=>warSupportReach(e,enemy,o,[{t:'passage'}]));
 if(!owner)return false;
 const gift=Math.min(30,Math.floor(Math.max(0,(e.res.etk||0)-100)*.1));
 const r=aiCoalitionSend(e,owner,gift?[{t:'res',r:'etk',v:gift}]:[],[{t:'passage'}]);
 (e.aiTalk||={})[key]={until:G.day+180,reason:'Yardım güzergâhı için geçiş istendi'};
 aiPlanEvent(e,'support-passage',{front:front.id,other:owner.id,result:r.karar,applied:!!r.uygulandi});
 return true;
}
function aiPendingPoliticalCommitment(e,except=null){
 return !!G.fedFounding?.proposals.some(p=>p.id!==except&&p.status==='pending'&&G.day<p.expires&&(p.by===e.id||p.members.includes(e.id)&&p.replies[e.id]?.status==='accepted'));
}
function aiCoalitionSafe(e){
 if(!e?.ai||e.dead||e.wild||e.crisisSide||isPurifier(e)||isVassal(e)||!e.aiStrategy?.objective||['recovery'].includes(e.aiStrategy.objective.kind))return false;
 if(Object.keys(e.war||{}).some(id=>e.war[id]&&!G.emps[id]?.wild)||Math.max(0,...Object.values(e.exh||{}))>45)return false;
 if(aiPendingPoliticalCommitment(e))return false;
 return !aiFedWarBurden(e).short&&!aiEconomyPlan(e).critical;
}
/* SAVAŞ-DESTEK-AI.0: AI'dan mevcut cepheye katılım (warJoin) istendiğinde koruyucu kapılar. p54'e kadar yalnız erişim ve 2,5× güç
   bakılıyordu: ekonomik krizdeki, iki cephede savaşan, sefer bütçesi yetmeyen ya da başkenti tehdit altındaki AI ödemeyle kabul
   edebiliyordu. Hepsi AI'nın kendi verisi + gözlediği tehdit (aiObservedThreat, aiView); RNG yok. Değer / pazarlık evalOffer'da kalır. */
function aiWarJoinGate(ai,enemy,sender,give=[]){
 const no=why=>({ok:false,why});
 if(!enemy||!sender||!warSupportReach(ai,enemy,sender,give)||aiKnownPower(ai,enemy)>Math.max(1,aiKnownPower(ai,ai)+aiKnownPower(ai,sender))*2.5)return no('Bilinen güç veya askerî erişim desteği karşılamıyor');
 if(aiEconomyPlan(ai).critical)return no('Ekonomimiz kriz içinde; yeni cepheye giremeyiz');
 const foes=Object.keys(ai.war||{}).filter(id=>ai.war[id]&&G.emps[id]&&!G.emps[id].wild&&!G.emps[id].crisisSide).map(id=>G.emps[id]);
 if(foes.length>=2||Math.max(0,...Object.values(ai.exh||{}))>45)return no('Mevcut savaşlarımız ve yorgunluğumuz yeni bir cepheye izin vermiyor');
 if(foes.length&&aiKnownPower(ai,ai)<foes.reduce((n,o)=>n+aiKnownPower(ai,o),0)*1.2)return no('Süren savaşımız kuvvetimizi bağlıyor; ikinci cepheye ayıracak güç yok');
 const b=aiWarBudget(ai,enemy);if(!b.ok)return no('Sefer bütçemiz (enerji / alaşım) bu cepheyi taşımıyor');
 const home=G.sys[ai.home];if(home&&aiObservedThreat(ai,home.id)>Math.max(1,aiKnownPower(ai,ai))*.5)return no('Başkentimiz tehdit altında; kuvvet ayıramayız');
 return {ok:true};
}
/* SAVAŞ-DESTEK-AI.0: AI kendi AÇIK savaşında (koalisyonla açılmamış, kendisinin taraf olduğu kök cephe) zorlanırsa bir devletten
   cepheye katılım ister. p54'te yalnız koalisyonla açılan cephelerde (warCoalitionTick) ve yalnız müttefike istek vardı; sıradan
   savunma savaşında AI hiç yardım istemiyordu. Aday: müttefik > federasyon ortağı > yakın dost (ilişki ≥ 40); uygunluk aynı
   warSupportGate; ödeme gerçek stoktan (alaşım ya da mineral, ≤ %6, ≤ 300, rezerv korunur). Karar karşı tarafın (AI: aiRespond /
   aiWarJoinGate; insan: gelen kutusu). Bekleme: aynı cephe + aday 180 gün, AI başına ayda bir istek; RNG yok. */
function aiWarHelpAsk(e){
 if(!e.ai||e.dead||e.wild||e.crisisSide||isPurifier(e)||isVassal(e)||!G.warLedger||e.aiTalk?.warHelp?.until>G.day)return false;
 const fronts=(G.warLedger.fronts||[]).filter(f=>f.ended===null&&!f.coalition&&f.parent===null&&f.sides.includes(e.id)&&warLedgerPair(...f.sides));
 for(const f of fronts){const enemy=G.emps[f.sides.find(id=>id!==e.id)];if(!enemy||enemy.wild||enemy.crisisSide||enemy.dead)continue;
  const me=f.sides.indexOf(e.id),m=f.metrics?.[me]||{},own=aiKnownPower(e,e),theirs=aiKnownPower(e,enemy);
  const strained=theirs>own*.9||(m.shipsLost||0)>(m.shipsDestroyed||0)+2||(e.exh?.[enemy.id]||0)>=25;if(!strained)continue;
  const fed=typeof findFed==='function'?findFed(e):null;
  const cand=risky=>G.emps.filter(o=>o!==e&&o!==enemy&&!o.dead&&!o.wild&&!o.crisisSide&&e.contact[o.id]&&!isPurifier(o)&&!aiKnownWar(e,o,enemy)&&!(e.aiTalk?.['warHelp:'+f.id+':'+o.id]?.until>G.day)&&
   (e.ally[o.id]||fed&&fed===findFed(o)||(e.rel[o.id]||0)>=40)&&(!risky||warNapUntil(o,enemy))&&warSupportGate(o,e,risky?warJoinTerm(o,{t:'warJoin',front:f.id,target:enemy.id}):{t:'warJoin',front:f.id,target:enemy.id}).ok)
   .map(o=>({o,score:(e.ally[o.id]?3:0)+(fed&&fed===findFed(o)?2:0)+((e.rel[o.id]||0)>=40?1:0)})).sort((a,b)=>b.score-a.score||aiKnownPower(e,b.o)-aiKnownPower(e,a.o)||a.o.id-b.o.id);
  let pool=cand(false),risky=false;
  if(!pool.length){
   const bloc=fedExternalWarRows(e,{front:f.id}).find(r=>r.ok&&e.ally[fedOf(r.id)?.leader]);
   if(bloc){const r=fedExternalWarInvite(e,bloc.id,{front:f.id});if(r.ok){(e.aiTalk||={}).warHelp={until:G.day+180,reason:'Dış federasyon desteği istendi'};aiPlanEvent(e,'war-fed-invite',{front:f.id,fed:bloc.id,pending:!!r.pending});return true;}}
   /* SAVAŞ-DAVET-PAKT.0: paktsız aday ve dış blok yoksa, hedefle paktı olan dosttan açık ihlal şartıyla ve daha yüksek gerçek vaatle istenir; bekleme aynı */
   if(aiNapAsk(e)){pool=cand(true);risky=!!pool.length;}if(!pool.length)continue;
  }const o=pool[0].o;
  const r=(e.res.ala||0)>=400?'ala':'min',v=Math.min(risky?600:300,Math.floor(Math.max(0,(e.res[r]||0)-200)*(risky?.12:.06))),give=v>=20?[{t:'res',r,v}]:[];
  (e.aiTalk||={}).warHelp={until:G.day+30,reason:'Savaş desteği isteği'};e.aiTalk['warHelp:'+f.id+':'+o.id]={until:G.day+180,reason:'Cepheye destek istendi'};
  const res=aiCoalitionSend(e,o,give,[warJoinTerm(o,{t:'warJoin',front:f.id,target:enemy.id})]);
  /* gerekçeli ret (güç / erişim / kriz) aynı cephede kısa sürede değişmez: aynı adaya bir yıl yeniden sorulmaz (kampanyada 180 günlük tekrar istekler ölçüldü) */
  if(res.karar==='red')e.aiTalk['warHelp:'+f.id+':'+o.id].until=G.day+360;
  aiPlanEvent(e,'war-help-ask',{front:f.id,other:o.id,payment:v>=20?r+':'+v:'yok',...(risky?{breakNap:true}:{}),result:res.karar,applied:!!res.uygulandi,why:theirs>own*.9?'Bilinen güç dengesi aleyhimize':(m.shipsLost||0)>(m.shipsDestroyed||0)+2?'Cephede kayıplarımız ağır':'Savaş yorgunluğu arttı'});
  return true;
 }
 return false;
}
function aiCoalitionDiplomacy(e){
 const s=e.aiStrategy;if(!e.ai||!s?.objective||e.dead||e.wild||e.crisisSide)return;
 const memory=s.coalition,p=memory&&warPreparation(memory.plan);
 if(p&&warPreparationState(p)==='pending'){
  if(!aiCoalitionSafe(e)){warPrepareWithdraw(e,p.id);aiPlanEvent(e,'coalition-cancel',{plan:p.id,why:'Savunma yükü, ekonomi veya toparlanma önceliği'});return;}
  const enemy=G.emps[p.target],members=p.commitments.filter(c=>c.state==='accepted').map(c=>G.emps[c.member]);
  const force=aiKnownPower(e,e)+members.reduce((v,o)=>v+aiKnownPower(e,o)*.75,0),known=aiKnownPower(e,enemy);
  if(G.day-p.opened>=30&&members.length&&force>=known*1.2&&warSupportReach(e,enemy,e,[])){
   memory.ready=true;
  }else if(G.day-p.opened>=90&&!members.length){warPrepareWithdraw(e,p.id);aiPlanEvent(e,'coalition-cancel',{plan:p.id,why:'Geçerli destek kabulü gelmedi'});}
  return;
 }
 if(!aiCoalitionSafe(e)||(memory?.after||0)>G.day)return;
 const plan=s.plan,enemy=G.emps[plan?.enemy];
 if(['regional','contain'].includes(s.objective.kind)&&['arm','ready'].includes(plan?.stage)&&enemy&&!e.war[enemy.id]&&e.contact[enemy.id]&&(e.rel[enemy.id]||0)<-25){
  const own=aiKnownPower(e,e),power=aiKnownPower(e,enemy),goal=aiProfile({...e}).eco>.7?'harac':'fetih';
  if(!e.ally[enemy.id]&&!(e.nap?.[enemy.id]>G.day)&&G.day-(e.peaceAt?.[enemy.id]??-9999)>=720-grudgeOf(e,enemy.id)*5&&power>own*.8&&own>power*.3&&aiWarBudget(e,enemy).ok&&warSupportReach(e,enemy,e,[])){
   const friends=G.emps.filter(o=>o!==e&&!o.dead&&!o.wild&&!o.crisisSide&&e.ally[o.id]&&e.contact[o.id]&&(e.rel[o.id]||0)>25&&trustOf(e,o.id)>-20&&!isVassal(o)&&!isPurifier(o));
   const eligible=friends.filter(o=>!aiKnownWar(e,o,enemy)&&aiFedHelp(e,o)).sort((a,b)=>aiKnownPower(e,b)-aiKnownPower(e,a)||a.id-b.id).slice(0,3);
   if(eligible.length){const created=aiCoalitionAuthorize(e,enemy,()=>warPrepareCreate(e,enemy.id,goal));if(created.ok){s.coalition={plan:created.id,after:G.day+Math.round(360/tensionMul())};aiPlanEvent(e,'coalition-prepare',{plan:created.id,target:enemy.id,why:'Mevcut bölgesel hedef için tek başına yetersiz, bilinen müttefik desteği erişilebilir'});
    const payment=Math.min(750,Math.floor(Math.max(0,e.res.min||0)*.06));
    for(const o of eligible){const give=[...(payment>=20?[{t:'res',r:'min',v:payment}]:[]),{t:'passage'}],want=[aiNapAsk(e)?warJoinTerm(o,{t:'warJoin',plan:created.id,target:enemy.id}):{t:'warJoin',plan:created.id,target:enemy.id}];const r=aiCoalitionSend(e,o,give,want);aiPlanEvent(e,'coalition-offer',{plan:created.id,other:o.id,result:r.karar,applied:!!r.uygulandi});}return;}}
  }
 }
 // Only wars already known through the existing observer/ledger model.
 const candidates=warCenterIndex(e).filter(f=>f.ended===null&&!f.mine).sort((a,b)=>a.id-b.id);
 for(const f of candidates)for(const side of f.sides){const sponsor=G.emps[side],enemy=G.emps[f.sides.find(id=>id!==side)];
  if(!sponsor||!enemy||!e.ally[sponsor.id]||(e.rel[enemy.id]||0)>-25||!warSupportGate(e,sponsor,{front:f.id,target:enemy.id}).ok||!aiWarBudget(e,enemy).ok)continue;
  const signature=[f.id,sponsor.id,Math.floor(aiKnownPower(e,e)/100),Math.floor(aiKnownPower(e,enemy)/100),Math.floor((e.rel[sponsor.id]||0)/20)].join(':');
  if(s.supportOpportunity?.signature===signature||(s.supportOpportunity?.after||0)>G.day)continue;
  const reachable=warSupportReach(e,enemy,sponsor,[]),via=reachable||warSupportReach(e,enemy,sponsor,[{t:'passage'}]);
  if(!via){if(aiWarAidPassage(e,enemy,f))return;continue;}
  const ask=Math.min(240,Math.max(40,Math.ceil(fleetUpkeep(e)*3))),give=[{t:'warJoin',front:f.id,target:enemy.id}],want=[{t:'res',r:'min',v:ask},...(!reachable?[{t:'passage'}]:[])];
  s.supportOpportunity={signature,front:f.id,after:G.day+Math.round(360/tensionMul())};const r=aiCoalitionSend(e,sponsor,give,want);aiPlanEvent(e,'support-opportunity',{front:f.id,other:sponsor.id,payment:ask,passage:!reachable,result:r.karar,applied:!!r.uygulandi});return;
 }
}

function aiCoalitionAuthorize(e,enemy,fn){
 const cb=warAppetite(e,enemy).cb;if(!cb)return {ok:false,why:'Geçerli Casus Belli yok'};
 const had=Object.hasOwn(G,'_warAuth'),auth=G._warAuth,whyHad=Object.hasOwn(G,'_warWhy'),why=G._warWhy;
 warAuthorize(e,enemy,cb);try{return fn();}finally{if(had)G._warAuth=auth;else delete G._warAuth;if(whyHad)G._warWhy=why;else delete G._warWhy;}
}
function aiCoalitionCommit(e){
 const memory=e.aiStrategy?.coalition,p=memory&&warPreparation(memory.plan);if(!p||warPreparationState(p)!=='pending'||!memory.ready||!aiCoalitionSafe(e))return false;
 const enemy=G.emps[p.target],members=p.commitments.filter(c=>c.state==='accepted');
 if(aiKnownPower(e,e)+members.reduce((n,c)=>n+aiKnownPower(e,G.emps[c.member])*.75,0)<aiKnownPower(e,enemy)*1.2||!warSupportReach(e,enemy,e,[]))return false;
 const r=aiCoalitionAuthorize(e,enemy,()=>{const q=warPrepareQuote(e,p.id);return q.ok?warPrepareLaunch(e,p.id,q.stamp):q;});
 aiPlanEvent(e,'coalition-launch',{plan:p.id,front:r.front||null,ok:r.ok,why:r.why||'Geçerli CB, güncel rıza ve ortak kuvvet'});return !!r.ok;
}

function aiRaiderFound(e,ids,ballot){
 if(!aiCoalitionSafe(e)||warPreparationState(warPreparation(e.aiStrategy?.coalition?.plan)||{state:'none'})==='pending'||!['regional','contain','federation'].includes(e.aiStrategy?.objective?.kind))return false;
 const members=ids.filter(id=>id!==e.id&&fedFoundCandidate(e,G.emps[id]).ok).slice(0,3);if(members.length<2)return false;
 const q=fedFoundPropose(e,'yagmaci',ballot,members);if(q.ok){e._fedPoliticsAfter=G.day+360;aiPlanEvent(e,'raider-founding',{proposal:q.id,members,why:'Uygun müttefikler, gerçek davet ve bağımsız yanıtlar'});}return q.ok;
}
function aiRaiderPending(e){
 const p=G.fedFounding?.proposals.find(p=>p.by===e.id&&p.type==='yagmaci'&&p.status==='pending');
 if(p){
  const q=fedFoundValid(p);if(!q.ok){fedFoundTick();return true;}
  if(p.members.every(id=>p.replies[id]?.status==='accepted')&&G.day-p.opened>=30){const r=fedFoundFinish(e,p.id,p.revision||0);aiPlanEvent(e,'raider-founded',{proposal:p.id,ok:r.ok,fed:r.fed?.id||null,why:r.why||'Bütün güncel rızalar alındı'});}
  else if(p.members.some(id=>p.replies[id]?.status==='rejected')&&G.day-p.opened>=30){const keep=p.members.filter(id=>id!==e.id&&p.replies[id]?.status!=='rejected'),extra=G.emps.find(o=>!p.members.includes(o.id)&&fedFoundCandidate(e,o).ok);if(extra)keep.push(extra.id);if(keep.length>=2)fedFoundUpdate(e,p.id,p.revision||0,p.type,p.ballot,keep);else fedFoundCancel(e,p.id);}
  return true;
 }
 const f=findFed(e);if(f?.type==='yagmaci')for(const d of Object.values(f.decisions||{}))if(d.state==='ready'&&(d.by===e.id||f.leader===e.id)&&!(d.kind==='newWar'&&(aiEconomyPlan(e).critical||aiObservedThreat(e,e.home)>0)))executeFedDecision(e,f.id,d.id);
 return false;
}

function aiFederationEmergency(e){
 const f=findFed(e);if(!f)return false;
 for(const id of Object.keys(e.war||{})){if(!e.war[id]||!fedEmergencyId(f,e,'joinWar',{target:+id,sponsor:e.id}))continue;
  const q=canFedMotion(e,'joinWar',{target:+id,sponsor:e.id});if(!q.ok)continue;
  const r=proposeFedMotion(e,'joinWar',{target:+id,sponsor:e.id});if(r.ok){aiPlanEvent(e,'emergency-defense',{front:q.defenseFront,fed:f.id,enemy:+id,queued:!!r.queued});return true;}
 }return false;
}

function aiRaiderMilitaryProposal(e,f,offer){
 const ongoing=G.emps.find(o=>e.war[o.id]&&!o.dead&&!o.wild&&!o.crisisSide&&f.members.some(id=>!G.emps[id].war[o.id]));
 if(ongoing)return offer('joinWar',{target:ongoing.id,sponsor:e.id});
 const target=G.emps[e.aiStrategy?.plan?.enemy]||aiStrategicFacts(e).enemies.find(o=>warAppetite(e,o).cb);
 return !!(target&&e.contact[target.id]&&!e.ally[target.id]&&!e.war[target.id]&&warAppetite(e,target).cb&&aiFedVoteAssessment(e,f,{kind:'motion',motion:'newWar',target:target.id,proposer:e.id}).score>=.5&&offer('newWar',{target:target.id}));
}

/* ═══ BETA-RIVAL-BLOCS.0 — rakip bloklar ve dürüstlük ═══
   Bütün kararlar deterministik (yeni RNG yok); mevcut aiFedWilling / aiFedAdmissionScore / fedFoundPropose / requestFederation
   yollarını kullanır. Dürüst–Sahtekâr (ethics.ahl, −3…+3) söz bozma eşiğini ölçekler: savaş tutumunu (mil) değil yöntemi değiştirir. */
function aiHonesty(e){return clamp(((e&&e.ethics&&e.ethics.ahl)||0)/3,-1,1);}
function aiOathMul(e){return e&&e.ai?1+.40*aiHonesty(e):1;}
function aiOathReputation(e,o){
 if(!e||!e.ai)return 0;
 const known=G.emps.filter(x=>x!==e&&x!==o&&!x.dead&&!x.wild&&e.contact[x.id]).length;
 return clamp(known*.02,0,.30)*(1+.5*aiHonesty(e));   // gelecekte ortak bulmanın / itibarın bilinen maliyeti
}
/* SAVAŞ-DAVET-PAKT.0: saldırmazlık paktını bozarak savaşa katılmanın AI için maliyeti (itemValue birimi). Dürüstlük, doktrinin itibar
   duyarlılığı, tanıyan devlet sayısı ve mevcut onur, hedefle / davet edenle ilişki, müttefiklik ve hedefe duyulan kin. Güç, rota, ekonomi ve
   süren savaşlar aiWarJoinGate'te aynen denetlenir. refuse: dürüst AI (ahlak ≥ 2) kin, açık düşmanlık veya güçlü bağ yoksa sözünü bozmaz.
   Deterministik; sayılar GEÇİCİ. */
function aiNapBreach(ai,enemy,sponsor){
 const hon=aiHonesty(ai),re=ai.rel?.[enemy.id]||0,rs=ai.rel?.[sponsor.id]||0,grudge=grudgeOf(ai,enemy.id),fed=typeof findFed==='function'?findFed(ai):null;
 const bound=!!ai.ally?.[sponsor.id]||!!(fed&&fed===findFed(sponsor)),care=PERSONAS[personaKey(ai)]?.honorCare??1;
 const parts={soz:130*(1+hon),itibar:aiOathReputation(ai,enemy)*400*care*clamp(1+honorOf(ai)/200,.5,1.25),hedef:re>0?re*2:re*.6,davetEden:-(bound?60:0)-Math.max(0,rs)*.6,kin:-grudge*.8};
 return {cost:clamp(Object.values(parts).reduce((a,b)=>a+b,0),40,700),refuse:hon>=.6&&grudge<40&&re>-40&&!(bound&&rs>=60),parts};
}
/* Paktlı devletten ihlal isteme: dürüst AI başkasını söz bozmaya çağırmaz. */
function aiNapAsk(e){return aiHonesty(e)<.6;}
function aiOathStrain(e){return e&&e.ai?-aiHonesty(e)*15:0;}
/* Kabul edilmiş federasyon savunma yükümlülüğü: AI üye bilerek kaçabilir. Bilinen güç oranı, bütçe, açık cepheler, kurbana
   ilişki ve dürüstlük; düşük getirili kaçış iki profilde de yapılmaz. Sonuç: hafıza + uyum + haber. */
function aiDefenseShirk(m,attacker,victim,f){
 if(!m||!m.ai||!attacker||!victim||!f)return false;
 const h=aiHonesty(m),risk=aiKnownPower(m,attacker)/(aiKnownPower(m,m)+1),burden=aiFedWarBurden(m);
 const open=Object.keys(m.war||{}).filter(id=>m.war[id]&&G.emps[id]&&!G.emps[id].wild).length;
 const score=-.75-h*.45+clamp((risk-1.2)*.5,-.3,.6)+(burden.short||burden.budget?.critical?.30:0)+(open>=1?.25:0)-clamp((m.rel[victim.id]||0)/200,-.25,.4);
 if(score<=0)return false;
 if((m.oathLog||[]).some(x=>x.kind==='defense'&&x.target===attacker.id&&x.victim===victim.id&&G.day-x.day<30))return true;   // aynı çağrının tekrarı ikinci kez kaydedilmez
 remember(victim,m.id,'paktBozdu');
 for(const id of f.members)if(id!==m.id&&G.emps[id]){const x=G.emps[id];x.rel[m.id]=clamp((x.rel[m.id]||0)-10,-100,100);if(id!==victim.id)remember(x,m.id,'sozAksadi');}
 f.cohesion=clamp((f.cohesion===undefined?70:f.cohesion)-6,0,100);
 m.oathLog=(Array.isArray(m.oathLog)?m.oathLog:[]).concat([{day:G.day,kind:'defense',target:attacker.id,victim:victim.id,why:'Bilinen güç oranı '+risk.toFixed(2)+(burden.short?', bütçe yetersiz':'')+(open?', açık cephe':'')}]).slice(-12);
 m.aiFedReason={day:G.day,kind:'shirk',target:attacker.id,why:'Savunma yükümlülüğünden kaçtı: risk '+risk.toFixed(2)};
 if(typeof GalacticNews!=='undefined')GalacticNews.emit({category:'federation',federation:f,empires:[m.id,victim.id,attacker.id],key:'shirk:'+f.id+':'+m.id+':'+attacker.id+':'+G.day,important:true,
   title:'Savunma yükümlülüğü çiğnendi — '+m.name,text:m.name+', '+f.name+' üyesi '+victim.name+' saldırıya uğradığında ortak savunmaya katılmadı.'});
 if(victim.id===0)say(m.name+' federasyon savunma yükümlülüğünü çiğnedi — '+attacker.name+' karşısında yalnız bırakıldın','war');
 return true;
}
/* Bilinen en büyük federasyon ve ona karşı ortak tehdit (kriz sırasında geniş koalisyon serbest kalır). */
function aiBlocThreat(e,exclude=[]){
 if(!e||(typeof crisisActive==='function'&&crisisActive()))return {bonus:0};
 const known=G.emps.filter(o=>!o.dead&&!o.wild&&!o.crisisSide&&(o.id===e.id||e.contact[o.id]));if(known.length<4)return {bonus:0};
 let best=null;for(const f of G.feds||[]){if(f.members.includes(e.id)||f.members.some(id=>exclude.includes(id)))continue;const seen=f.members.filter(id=>id!==e.id&&e.contact[id]&&G.emps[id]&&!G.emps[id].dead);if(seen.length<2)continue;if(!best||seen.length>best.seen.length)best={f,seen};}
 if(!best)return {bonus:0};
 const share=best.seen.length/known.length,war=best.seen.some(id=>e.war[id]),rel=best.seen.reduce((n,id)=>n+(e.rel[id]||0),0)/best.seen.length;
 const power=best.seen.reduce((n,id)=>n+aiKnownPower(e,G.emps[id]),0),own=aiKnownPower(e,e)+1,hostile=war||rel<5||power>own*1.4;
 return share>=.34&&hostile?{bonus:clamp(.10+(share-.34)*.4,0,.28),fed:best.f.id,share,war,rel}:{bonus:0,fed:best.f.id,share};
}
function aiFoundWilling(o,e,p){
 if(aiPendingPoliticalCommitment(o,p.id??null))return {ok:false,why:'Başka bir kuruluş sürecine bağlı'};
 const t=aiBlocThreat(o,p.members),base=aiFedWilling(o,e,p.type,{members:p.members,cohesion:70,type:p.type,charter:{...fedDefaultCharter(p.type),ballot:p.ballot}},p.ballot,p.members,t.bonus);
 return t.bonus&&base.ok?{...base,why:base.why+' · Ortak tehdit: büyük blok karşısında denge +'+t.bonus.toFixed(2)}:base;
}
/* Bağımsız AI: mevcut bloğa katıl / bağımsız kal / rakip blok kur — aynı değerlendirmede. */
function aiRivalBlocChoice(e){
 const joinable=G.emps.filter(o=>o!==e&&e.contact[o.id]&&findFed(o)&&canRequestFederation(e,o).ok)
  .map(o=>({o,a:aiFedWilling(e,o,findFed(o).type,findFed(o))})).filter(x=>x.a.ok)
  .sort((a,b)=>(G.cfg?.aiRivals?b.a.score-a.a.score:0)||(e.rel[b.o.id]||0)-(e.rel[a.o.id]||0)||a.o.id-b.o.id);
 const join=joinable[0]||null;
 const types=Object.keys(FED_TYPES).sort((a,b)=>aiFedAffinity(e,b)-aiFedAffinity(e,a)||a.localeCompare(b));
 const allyIds=[e.id,...G.emps.filter(o=>o!==e&&e.contact[o.id]&&e.ally[o.id]&&!o.dead&&!o.wild&&!findFed(o)).map(o=>o.id)];
 if(!join&&types[0]==='yagmaci'){aiRaiderFound(e,allyIds,aiFedBallot(e,allyIds));return true;}   // Yağmacı yolu ve kuralları aynen (BETA-FED-AI.0)
 const type=types[0],threat=aiBlocThreat(e);
 // AI kuruluşa insanı otomatik davet etmez (BETA-FED-FOUND.0); insan AI'ları davet eder, AI yanıtlar. Kabul eden müttefik varsa
 // önce müttefikler (eski topoloji tercihi); yoksa ittifaksız ortaklar — eksik ittifaklar kuruluşla kurulur.
 const tempo=(G.fedFounding?.proposals||[]).some(p=>G.emps[p.by]?.ai&&Math.floor(p.opened/30)===Math.floor(G.day/30))||(G.feds||[]).some(f=>Math.floor(f.founded/30)===Math.floor(G.day/30));
 const pool0=tempo||aiPendingPoliticalCommitment(e)||aiEconomyPlan(e).critical?[]:G.emps.filter(o=>o!==e&&o.ai&&!o.dead&&!o.wild&&!o.crisisSide&&e.contact[o.id]&&!fedFoundHuman(o)&&fedFoundCandidate(e,o).ok)
  .map(o=>({o,ally:!!(e.ally[o.id]&&o.ally[e.id]),s:aiFedAdmissionScore(e,o,type).score+(threat.bonus&&aiBlocThreat(o,[e.id]).fed===threat.fed?threat.bonus*.5:0)})).filter(x=>x.s>=.5)
  .filter(x=>aiFoundWilling(x.o,e,{type,ballot:'equal',members:[e.id,x.o.id]}).ok);
 const pool=(pool0.some(x=>x.ally)?pool0.filter(x=>x.ally):pool0).sort((a,b)=>b.s-a.s||a.o.id-b.o.id).slice(0,3);
 const cost=fedFoundCost(e,[e.id,...pool.map(x=>x.o.id)]),score=pool.length?pool.reduce((n,x)=>n+x.s,0)/pool.length+threat.bonus:0;
 const found=pool.length&&(e.res.etk||0)>=cost?{score,ids:pool.map(x=>x.o.id)}:null;
 if(join&&(!found||join.a.score+.03>=found.score)){
  const result=requestFederation(e,join.o);if(result.ok){e._fedPoliticsAfter=G.day+360;e.aiFedReason={day:G.day,kind:'apply',why:'Bilinen erişim, ilişki ve ortak çıkar'+(found?' · katılım '+join.a.score.toFixed(2)+' ≥ yeni blok '+found.score.toFixed(2):'')};}
  return true;
 }
 if(found&&found.score>=.5){
  const ids=found.ids.slice().sort((a,b)=>a-b),ballot=aiFedBallot(e,[e.id,...ids]),q=fedFoundPropose(e,type,ballot,ids);
  if(q.ok){e._fedPoliticsAfter=G.day+180;e.aiFedReason={day:G.day,kind:'propose',type,ballot,members:ids,why:(threat.bonus?'Büyük blok karşısında ortak tehdit · ':'')+'Kurucu ortaklarla ilişki, erişim ve doktrin uyumu '+found.score.toFixed(2)+(join?' > katılım '+join.a.score.toFixed(2):'')};
   const p=fedFoundGet(q.id);if(p&&p.members.every(id=>p.replies[id]?.status==='accepted'))aiFoundPending(e);}   // yalnız AI: bütün açık kabuller davette geldiyse son onay hemen
  return true;
 }
 return false;
}
/* AI'ın öne sürdüğü (Yağmacı dışı) kuruluş: bütün güncel kabuller gelince son onay; ret/sürede kadro düzenlenir ya da iptal. */
function aiFoundPending(e){
 const p=G.fedFounding?.proposals.find(p=>p.by===e.id&&p.type!=='yagmaci'&&p.status==='pending');if(!p)return false;
 const q=fedFoundValid(p);if(!q.ok){fedFoundTick();return true;}
 if(p.members.every(id=>p.replies[id]?.status==='accepted')){const r=fedFoundFinish(e,p.id,p.revision||0);e.aiFedReason={day:G.day,kind:r.ok?'found':'found-failed',type:p.type,ballot:p.ballot,why:r.ok?'Bütün kurucuların güncel açık kabulü alındı':r.why};if(r.ok)e._fedPoliticsAfter=G.day+360;return true;}
 if(p.members.some(id=>p.replies[id]?.status==='rejected')){
  const keep=p.members.filter(id=>id!==e.id&&p.replies[id]?.status!=='rejected');
  if(keep.length>=1&&(p.revision||0)<12)fedFoundUpdate(e,p.id,p.revision||0,p.type,p.ballot,keep);else fedFoundCancel(e,p.id);
 }
 return true;
}
/* Üye: uzun süren çıkar çatışması + yaşayabilir alternatif → anayasaya uygun ayrılış. Dürüst üye daha uzun sabreder. */
/* FED-AI-SİYASET.0 — üyenin tür uyumsuzluğu: tercih ettiği türün uyumu federasyonun türünü ≥0,35 geçiyorsa "uyumsuz".
   Ses: tür reformu mevcut önergeyle (150 Etki, %75 onay, 12 ay geçiş, 120 ay reform beklemesi) yalnız gerçek destek varsa önerilir
   (üyelerin en az yarısı aynı türü bugünkünden uygun buluyorsa; boşa oylama yok). Çıkış: reform reddedildiyse ya da destek yoksa
   uyumsuzluk kalma değerlendirmesine çatışma olarak girer (aiFedStayReview; mevcut sabır sayacı ve yaşayabilir alternatif kapısı aynen).
   p55 ölçümü: barışta ilişki ve birlik uyumu 100'e doyduğundan eski çatışma terimi hiçbir doğal kampanyada pozitif olmadı. RNG yok. */
function aiFedMismatch(e,f){
 const pref=aiFedType(e),gap=pref===f.type?0:aiFedAffinity(e,pref)-aiFedAffinity(e,f.type);if(gap<.35)return null;
 const live=f.members.filter(id=>G.emps[id]&&!G.emps[id].dead),support=live.filter(id=>{const o=G.emps[id];return o===e||aiFedAffinity(o,pref)>aiFedAffinity(o,f.type);}).length;
 const lv=f.lastVote,ask=e._fedReformAsk,asked=!!(ask&&ask.fed===f.id&&ask.type===pref&&G.day-ask.day<=1440);
 /* kendi önerisi 4 yıl içinde sonuçlandı ve tür hâlâ aynıysa reddedilmiş sayılır (lastVote araya giren oylamalarla değişir; tekrar öneri yok) */
 const rejected=!!(lv&&lv.motion==='reform'&&!lv.passed&&lv.type===pref&&G.day-lv.day<=1440)||asked&&!f.vote&&!f.reform&&f.type!==pref&&G.day-ask.day>=30;
 const blocked=!!f.reform||(f.reformAfter||0)>G.day;
 return {pref,gap,support,live:live.length,plausible:support*2>=live.length&&!blocked&&!rejected&&!asked,unresolved:rejected||blocked||support*2<live.length};
}
function aiFedDoctrineBar(e,f){
 const pref=aiFedType(e);if(pref===f.type||aiFedAffinity(e,pref)-aiFedAffinity(e,f.type)<.35)return false;
 const live=(f.members||[]).filter(id=>id!==e.id&&G.emps[id]&&!G.emps[id].dead),support=1+live.filter(id=>aiFedAffinity(G.emps[id],pref)>aiFedAffinity(G.emps[id],f.type)).length;
 return support*2<live.length+1;
}
function aiFedLeftRecently(e,f){const l=e&&e._fedLeft;return !!(l&&f&&l.fed===f.id&&l.type===f.type);}   /* tür uyumsuzluğuyla ayrıldığı birliğe, türü değişmedikçe geri dönmez (zaman sınırı çalkantı üretiyordu: ayrıl → 4 yıl → katıl → 2 yıl → ayrıl) */
function aiFedMemberReform(e,f){
 if(!e.ai||f.leader===e.id||f.vote||G.day-(f.dutyConsent?.[e.id]?.since??f.founded)<720)return false;
 const m=aiFedMismatch(e,f);if(!m||!m.plausible)return false;
 const r=proposeFedMotion(e,'reform',{type:m.pref});
 if(r.ok){e._fedPoliticsAfter=G.day+360;e._fedReformAsk={fed:f.id,type:m.pref,day:G.day};e.aiFedReason={day:G.day,kind:'reform',type:m.pref,why:'Üye önerisi: tercih edilen tür uyumu +'+m.gap.toFixed(2)+' · destek '+m.support+'/'+m.live};}
 return !!r.ok;
}
function aiFedStayReview(e,f){
 if(!e.ai||f.leader===e.id||f.vote||G.day-(f.dutyConsent?.[e.id]?.since??f.founded)<720)return false;
 const m=aiFedMismatch(e,f),doctrine=m&&m.unresolved?m.gap-.35-clamp(trustOf(e,f.leader)/200,0,.25):-1;
 const conflict=Math.max(doctrine,(45-fedCohesion(f))/100+(-(e.rel[f.leader]||0))/150+(.45-aiFedAffinity(e,f.type))+(aiBlocThreat(e).bonus?0:-.05));
 e._fedStrain=conflict>.15?(e._fedStrain||0)+1:Math.max(0,(e._fedStrain||0)-1);
 if(e._fedStrain<Math.round(12+8*aiHonesty(e)))return false;
 const alt=G.emps.some(o=>o!==e&&!o.dead&&!o.wild&&e.contact[o.id]&&!f.members.includes(o.id)&&(findFed(o)?aiFedWilling(e,o,findFed(o).type,findFed(o)).score>=.55:fedFoundCandidate(e,o).ok&&aiFedAdmissionScore(e,o,aiFedType(e)).score>=.55));
 if(!alt)return false;
 leaveFederation(e);e._fedStrain=0;if(doctrine>.15)e._fedLeft={fed:f.id,type:f.type,day:G.day};e.aiFedReason={day:G.day,kind:'leave',why:(doctrine>.15?'Çözülemeyen tür uyumsuzluğu (reform reddi / desteksiz)':'Uzun süreli çıkar çatışması')+' ve yaşayabilir alternatif blok (anayasaya uygun ayrılış)'};return true;
}

/* ═══ BETA-WAR-GOALS.0 — AI meşruiyet terimleri (sınırlı; RNG yok). Askerî katılım bütçe/rota/cephe kapılarında ayrıca değerlendirilir. ═══ */
function aiWarLegitTerm(e,o){
 if(!e||!o||!e.ai)return 0;
 return clamp((warLegitimacy(e,o,'fetih',{targets:[0,0]}).score-.31)*.25,-.08,.08);
}
function aiWarJoinLegitMul(sponsor,enemy){
 if(!sponsor||!enemy)return 1;
 return 1+clamp(.3-warLegitimacy(sponsor,enemy).score,0,.3);
}
function aiWarVoteLegitTerm(e,target,sponsor){
 const L=Math.max(warLegitimacy(e,target).score,sponsor&&sponsor!==e?warLegitimacy(sponsor,target).score:0);
 return clamp((L-.3)*.3,-.1,.08);
}
/* Federasyona karşı savaş önergesi: yalnız başkan; 720 günde bir; gerçek katılımcı, erişim, meşruiyet ve güç dengesi. Kör döngü yok. */
function aiFedWarProposal(e,f,offer){
 if(f.leader!==e.id||(f.fedWarAt||-1e9)>G.day-720||f.type==='yagmaci')return false;
 let best=null;
 for(const o of (G.feds||[])){
  if(o===f||!o.members.length)continue;
  for(const id of o.members){const t=G.emps[id];if(!t||t.dead||!e.contact[t.id]||e.war[t.id])continue;
   const ap=warAppetite(e,t);if(!ap.cb)continue;
   const c=aiWarGoalChoice(e,t,'fetih'),opts={targetFed:o.id,target:t.id,goal:c.key,...(c.opts||{targets:warFetihDefault(e,t)})};
   const p=fedWarPreview(e,f,opts);if(!p.ok||p.legit.score<p.legit.need*.5)continue;
   const ours=p.ours.conditional.map(r=>G.emps[r.id]).filter(Boolean),theirs=[t,...p.theirs.certain.map(r=>G.emps[r.id])];
   const pa=ours.reduce((n,m)=>n+aiKnownPower(e,m),0),pb=theirs.reduce((n,m)=>n+aiKnownPower(e,m),0);
   if(ours.length<2||pa<pb*1.15)continue;
   const score=ap.score+(pa/Math.max(1,pb)-1)*.3+p.legit.score*.4;
   if(!best||score>best.score)best={score,opts};}
 }
 if(!best||best.score<.9)return false;
 f.fedWarAt=G.day;return offer('fedWar',best.opts);
}
/* Sahte Bayrak operasyon SEÇİMİ: dürüst AI daha az, sahtekâr daha çok dener (×0,55 … ×1,45). falseFlagOp başarı/ifşa oranları değişmez. */
function aiFalseFlagHonestyMul(e){return clamp(1-aiHonesty(e)*.45,.55,1.45);}
/* END BETA-WAR-GOALS.0 AI */
