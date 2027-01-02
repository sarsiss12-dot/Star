'use strict';
/* Physical shipments share one loading, movement, loss and delivery ledger. */
const Commerce={
 resources:['ene','min','yiy','ala','tuk'],strategicNear:2,
 /* TİCARET-MENZİL-3TEN5E.0: tek ikmal etabında en çok hopLimit hiperyol kenarı (economy.js TRADE_HOP_LIMIT; eski 3).
    Rota durumu sayaç 0..hopLimit taşır; durum anahtarı adımı hopStride=hopLimit+1 (eski *4 sayaç 0..3 içindi). */
 hopLimit:TRADE_HOP_LIMIT,hopStride:TRADE_HOP_LIMIT+1,maxContracts:128,maxPerEmpire:12,maxConvoys:256,historyLimit:256,speed:18,prepareDays:2,waitLimit:180,
 cargoResources(){return G.cfg.strategic?this.resources.concat(STRATEGIC_IDS):this.resources;},
 cargoResource(r){return this.resources.includes(r)||G.cfg.strategic&&isStrategicResource(r);},
 strategicLogistics(a,b){return G.cfg.strategic&&a.techs.t_lojistik&&b.techs.t_lojistik;},
 fuel(path){return 12+2*(path.length-1);},
 labels:{active:'Aktif',waiting:'Bekliyor',blocked:'Engellendi',expired:'Sona erdi',cancelled:'İptal edildi',preparing:'Hazırlanıyor',moving:'Seyahat ediyor',attacked:'Saldırı altında',delivered:'Teslim edildi',destroyed:'İmha edildi',raided:'Yağmalandı'},
 empty(){return {v:1,nextContract:1,nextConvoy:1,contracts:[],convoys:[],stats:{},aiAt:{},dispatchDay:-1,clock:null,visible:true};},
 state(){return G.commerce||(G.commerce=this.empty());},
 terminal(c){return ['delivered','destroyed','raided'].includes(c.status);},
 closed(c){return ['expired','cancelled'].includes(c.status);},
 stats(id){const s=this.state();return s.stats[id]||(s.stats[id]={loaded:{},sent:{},received:{},lost:{},destroyed:{},plundered:{},lootReceived:{},deliveries:0,lastDay:null});},
 add(id,key,r,n){const s=this.stats(id);s[key][r]=(s[key][r]||0)+n;},
 known(e,s){return !!s&&(e.id===0?pSeen(s):(s.seen||[]).includes(e.id));},
 port(e,id){return !!e&&!e.dead&&(!!G.sys[id]?.planets.some(p=>p.owner===e.id&&p.col?.b?.liman>0)&&!cultureOff(G.sys[id],'liman')||this.station(e,id));},
 /* TİCARET-ACİL-EKSİKLER.0: inşaat gemisinin kurduğu Ticaret İstasyonu (G.sys[id].built.tic_ist = kuran devlet) gerçek uç liman sayılır:
    yapının sahibi yaşıyor ve sistem sahipsiz ya da yine onun (ele geçirilmiş sistemdeki yabancı yapı liman olmaz). İstasyon stok tutmaz:
    yükleme / teslim devlet stokundan. Normal aktarma hakkı DEĞİŞMEDİ (istasyon aktarması yalnız genişletilmiş stratejik rota, relay()). */
 station(e,id){const s=G.sys[id];return !!e&&!e.dead&&!!s&&s.built?.tic_ist===e.id&&(s.owner<0||s.owner===e.id)&&!cultureOff(s,'tic_ist');},
 /* uç liman listesi: koloni Ticaret Limanları (tradeHubs, aynı sıra) + kolonili limanı olmayan geçerli istasyon sistemleri (sistem kimliği sırası).
    Aynı sistemde koloni limanı da varsa sistem bir kez sayılır. tradeHubs (ekonomik ticaret geliri / AI liman tercihleri) değişmez. */
 terminals(e){const out=e?tradeHubs(e):[];if(!e||e.dead)return out;for(const s of G.sys)if(s.built&&s.built.tic_ist===e.id&&out.indexOf(s.id)<0&&this.station(e,s.id))out.push(s.id);return out;},
 /* istasyon uç kapasitesi: sistemde koloni Ticaret Limanı yoksa (routeVolume orada 0 sayar) istasyon ucu stationVolume ekler; koloni limanlı
    sistemde ek yok (çift sayım yok). Eski dünyada istasyon-yalnız uç hiç geçerli olmadığından mevcut hatların hacmi aynen kalır. */
 /* Otomatik (açık seçimsiz) planda uçlar K0 gibi koloni limanlarıdır; devletin hiç koloni limanı yoksa istasyonları. İstasyon açık seçimde
    (form / PortPick / MP source-target) her zaman uç olabilir. Böylece AI'nın eski karar ETA'sı (tradeHubs) ile gerçek plan ayrışmaz. */
 autoTerminals(e){const h=e?tradeHubs(e):[];return h.length||!e?h:this.terminals(e);},
 stationVolume:12,
 stationOnly(id){const s=G.sys[id];return !!s&&s.built?.tic_ist!==undefined&&!s.planets.some(p=>p.col?.b?.liman>0);},
 volume(e,from,to){return routeVolume(e,from,to)+this.stationVolume*(Number(this.stationOnly(from))+Number(this.stationOnly(to)));},
 /* pakt kaynaklı ticari transit: karşılıklı yürürlükteki genel ticaret anlaşması (pact) iki tarafa birbirinin ticari limanlarından /
    istasyonlarından aktarma hakkı verir; ayrı kayıt yazılmaz (Save8 aynı), pakt bitince kendiliğinden biter. Askerî geçiş / görüş DEĞİL. */
 /* TİCARET-ACİL-EKSİKLER.0: kapasite reddinin görünür gerekçesi: yön (çıkış → varış), miktar, hattın birleşik sefer kapasitesi (aylık
    sınırda: zaten taşınan aylık hacim) ve sığan miktar önerisi. Karşı tarafın stoğu / liman seviyesi ayrıca söylenmez (yalnız birleşik hat değeri). */
 capacityText(e,source,target,amount,fixed=false,already=null){
  const cap=Math.floor(this.volume(e,source,target)),n=id=>G.sys[id]?.name||'?',r=x=>Math.round(x*10)/10;
  const head=already===null?(fixed?'Seçilen hattın sefer kapasitesi bu miktar için yetersiz':'Sefer miktarı yol kapasitesini aşıyor'):'Aylık hat kapasitesi dolu';
  const body=already===null?n(source)+' → '+n(target)+': '+r(amount)+' birim > '+cap+' birim/sefer':
   n(source)+' → '+n(target)+': bu hatta zaten '+r(already)+' birim/ay taşınıyor; eklenince '+r(amount)+' > '+cap+' birim/ay';
  const room=already===null?cap:Math.max(0,Math.floor(cap-already));
  return head+' · '+body+' · '+(room>0?'en çok '+room+' birim ya da başka liman çifti / daha seyrek sefer seç':'başka liman çifti ya da daha seyrek sefer seç');
 },
 /* TİCARET-ACİL-EKSİKLER.0: ticaret penceresinin stok / aylık net görünümü — tek yetki kuralı (econRight):
    kendi devlet 'self' → tam; istihbarat ≥3 'intel' → standart mal + stratejik miktar / net; karşılıklı yürürlükte ticaret paktı (savaş /
    yaptırım yok) 'pact' → standart 5 malın stok + aylık neti, stratejikte yalnız var / yok. Yetki yoksa {level:null} (arayüz '?', asla 0).
    MP misafiri hiçbir yabancı değeri kendi aynasından türetmez: yalnız host'un yetki denetleyip gönderdiği G.p.mpEcon[ortak] okunur. */
 econRight(v,o){
  if(!v||!o||o.dead)return null;if(v===o)return 'self';
  if(intelOf(v,o.id)>=3)return 'intel';
  return this.pactRight(o,v)&&!!v.contact?.[o.id]&&!!o.contact?.[v.id]?'pact':null;
 },
 econView(v,o){
  if(!v||!o)return null;
  if(v!==o&&typeof MP6Stars!=='undefined'&&MP6Stars.S?.on){const d=v.mpEcon?.[o.id];return d&&typeof d==='object'&&d.level?d:{level:null};}
  return this.econView0(v,o);
 },
 econView0(v,o){
  const level=this.econRight(v,o);if(!level)return {level:null};
  const r1=x=>Math.round((+x||0)*10)/10,out={level,res:{},inc:{}};
  for(const k of this.resources){out.res[k]=Math.floor(o.res[k]||0);out.inc[k]=r1(o.inc?.[k]);}
  if(G.cfg.strategic){out.strat={};
   for(const k of STRATEGIC_IDS){
    const amount=Math.floor(o.res[k]||0),detail=level!=='pact';let deposit=false,produce=false;
    for(const c of o.colonies){const sy=G.sys[c.s],p=sy?.planets[c.p];if(!p||p.owner!==o.id||p.strategic!==k)continue;
     if(v===o||strategicDepositKnown(v,sy,p)){deposit=true;if(p.col?.b?.[STRATEGIC[k].mine]>0)produce=true;}}
    if(STRATEGIC[k].orbit)for(const sy of strategicSiteSystems(k)){
     if(sy.built?.[STRATEGIC[k].orbit]!==o.id||!sy.planets.some(p=>p.strategic===k&&strategicDepositKnown(v,sy,p)))continue;
     deposit=true;produce=true;break;}
    out.strat[k]={deposit,stock:amount>0,produce,sell:v!==o&&amount>0&&!!this.strategicLogistics(v,o)&&!this.pairGate(o,v,true),amount:detail?amount:null,inc:detail?r1(o.inc?.[k]):null};
   }}
  if(level==='self'){const out0={},in0={};
   for(const c of this.state().contracts){if(this.closed(c))continue;for(const l of c.legs){const m=l.v*30/l.every;if(l.e===o.id)out0[l.r]=r1((out0[l.r]||0)+m);if(l.to===o.id)in0[l.r]=r1((in0[l.r]||0)+m);}}
   out.contracts={out:out0,in:in0};}
  return out;
 },
 pactRight(owner,carrier){return !!owner&&!!carrier&&owner!==carrier&&!!owner.pact?.[carrier.id]&&!!carrier.pact?.[owner.id]&&!tradeBlocked(owner,carrier);},
 transitInfo(owner,carrier){const end=owner?.portTransit?.[carrier?.id];const f=carrier&&findFed(carrier);
  return {open:!!owner&&!!carrier&&this.portRight(owner,carrier),pact:this.pactRight(owner,carrier),permit:end>G.day?end:null,fed:!!(f?.laws?.ticaret&&f.members.includes(owner?.id))};},
 pairBlock(a,b,once=false){
  if(!a||!b||a===b||a.dead||b.dead||a.wild||b.wild||a.crisisSide||b.crisisSide)return ['portInvalid','Taraflardan biri geçerli değil'];
  if(a.war[b.id]||b.war[a.id])return ['atWar','Savaş nedeniyle ticaret kapalı'];
  if(!a.contact?.[b.id]||!b.contact?.[a.id]||diploBlocked(a,b))return ['noContact','Diplomatik temas kapalı'];
  if(tradeBlocked(a,b))return ['embargo','Ambargo / ticari yaptırım'];
  if(!once&&(!a.pact?.[b.id]||!b.pact?.[a.id]))return ['pactMissing','Genel ticaret anlaşması yok'];
  return null;
 },
 pairGate(a,b,once=false){return this.pairBlock(a,b,once)?.[1]||null;},
 key(a,b){return a<b?a+'_'+b:b+'_'+a;},
 // Each autonomous sender assesses its own known hazards. No partner's
 // private fleets/treasury are consulted and unknown pirates remain a risk.
 aiHazards(e){
  const cached=this._aiHazardScope?.get(e.id);if(cached)return cached;
  const view=aiView(e),risk=new Set(view.ctx.pirates);
  for(const f of G.fleets){const at=f.mv?f.mv.to:f.sys;if(f.e!==e.id&&f.ships.length&&isArmed(f)&&hostile(e.id,f.e)&&view.ctx.visible.has(at))risk.add(at);}
  this._aiHazardScope?.set(e.id,risk);return risk;
 },
 portRight(owner,carrier,grants){
  if(owner===carrier)return true;
  if(!owner||owner.dead||!carrier.contact?.[owner.id]||!owner.contact?.[carrier.id]||owner.war[carrier.id]||carrier.war[owner.id]||
     diploBlocked(owner,carrier)||embargoOn(owner,carrier.id)||embargoOn(carrier,owner.id))return false;
  if(owner.portTransit?.[carrier.id]>G.day||grants?.has(owner.id+':'+carrier.id))return true;
  if(this.pactRight(owner,carrier))return true;   /* TİCARET-ACİL-EKSİKLER.0: pakt sürerken süresiz, iki yön */
  const f=findFed(carrier);
  return !!(f?.laws?.ticaret&&f.members.includes(owner.id));
 },
 knownTerminals(viewer,owner){
  if(viewer===owner)return this.terminals(owner);
  if(typeof MP6Stars!=='undefined'&&MP6Stars.S?.on)return viewer.mpTradePorts?.[owner.id]?.ids||[];
  if(this.pairGate(viewer,owner,true))return [];
  return this.terminals(owner).filter(id=>this.identifiedPort(viewer,G.sys[id],owner));
 },
 portSelectionView(viewer,visible){
  const by={},stations=new Map();
  for(const s of G.sys){
   const owner=G.emps[s.built?.tic_ist];
   if(!owner||owner===viewer||!viewer.contact?.[owner.id]||!this.station(owner,s.id))continue;
   if(!stations.has(owner.id))stations.set(owner.id,[]);
   stations.get(owner.id).push(s.id);
  }
  for(const o of G.emps){
   if(o===viewer||o.dead||!viewer.contact?.[o.id]||!o.contact?.[viewer.id])continue;
   const intel=intelOf(viewer,o.id)>=2;
   const ids=[...new Set([...tradeHubs(o),...(stations.get(o.id)||[])])].filter(id=>
     this.known(viewer,G.sys[id])&&(intel||visible.has(id)));
   if(!ids.length)continue;
   const why=this.pairGate(viewer,o,true);
   by[o.id]={ids:why?[]:ids,...(why?{why}:{})};
  }
  return by;
 },
 identifiedPort(viewer,s,owner){
  return viewer===owner||!!owner&&this.known(viewer,s)&&(intelOf(viewer,owner.id)>=2||
   (viewer===G.p?pVis(s):aiView(viewer).ctx.visible.has(s.id)));
 },
 relay(a,s,grants,extended=false){
  if(s.cr>0)return false;
  const station=extended?G.emps[s.built?.tic_ist]:null;
  return !!(station&&this.identifiedPort(a,s,station)&&this.portRight(station,a,grants))||
   s.planets.some(p=>p.col?.b?.liman>0&&this.identifiedPort(a,s,G.emps[p.owner])&&this.portRight(G.emps[p.owner],a,grants));
 },
 capacity(a,from,to,extended=false){
  if(!extended)return this.volume(a,from,to);
  return routeVolume(a,from,to)+8*Number(G.sys[from].built?.tic_ist!==undefined)+8*Number(G.sys[to].built?.tic_ist!==undefined);
 },
 /* KÜLTÜR-V3-BOYUTSAL.3 D — konvoyda portal bacağı. Seçim yükü gönderenindir: bacakta / konvoyda por:true (yoksa kapalı); AI devleti politika olarak
    kullanır, kayda yazılmaz. Portal bacağı 1 gün ve 1 sıçramadır; varış sisteminde hiperyolla AYNI denetim (openEnd) geçer. Geçiş sürerken
    v.gate = portal kimliği. Hat da varsa kısa süren seçilir. Portal yoksa hiçbir çağrı farklı sonuç vermez. */
 portalOn(a,por){return culturePortals().length>0&&(por===true||!!a&&!!a.ai&&!a.wild&&!a.crisisSide);},
 portalLeg(from,to){if(!culturePortalEnds().get(from)?.includes(to))return null;return !G.sys[from].lanes.includes(to)||dist(G.sys[from],G.sys[to])/this.speed>1?culturePortalPair(from,to):null;},
 legDays(from,to,on){return on&&this.portalLeg(from,to)?1:Math.max(1,dist(G.sys[from],G.sys[to])/this.speed);},
 pathDays(a,path,por,base=0){const on=this.portalOn(a,por);return path.slice(1).reduce((n,id,i)=>n+this.legDays(path[i],id,on),base);},
 convoyGate(v,a,from,to){return v.t>0?v.gate:this.portalOn(a,v.por)?this.portalLeg(from,to)?.id:undefined;},
 convoyEdge(v,a,b,from,to,extended){return this.convoyGate(v,a,from,to)?this.openEnd(a,b,to,extended):this.openEdge(a,b,from,to,extended);},
 openEdge(a,b,from,to,extended=false,grants){return !!G.sys[from]?.lanes.includes(to)&&this.openEnd(a,b,to,extended,grants);},
 openEnd(a,b,to,extended=false,grants){
  const s=G.sys[to];
  return !!s&&!(s.cr>0)&&this.known(a,s)&&this.known(b,s)&&
   !(s.owner>=0&&(a.war[s.owner]||b.war[s.owner]))&&
   (!extended||s.owner<0||s.owner===a.id||s.owner===b.id||this.portRight(G.emps[s.owner],a,grants));
 },
 route(a,b,source,target,{inFlight=false,avoidObserved=false,initialHops=0,initialPort=source,grants,volume=0,extended=false,routeCheck,portal}={}){
  if(!G.sys[source]||!G.sys[target]||source===target||initialHops>this.hopLimit)return null;
  if(extended&&!this.strategicLogistics(a,b))return null;
  if(!inFlight&&(!this.identifiedPort(a,G.sys[target],b)||!this.identifiedPort(b,G.sys[source],a)))return null;
  const risk=avoidObserved?this.aiHazards(a):null;
  if(risk?.has(source)||!inFlight&&G.raids?.[this.key(source,target)]>G.day)return null;
  const ends=!routeCheck&&this.portalOn(a,portal)?culturePortalEnds():null;
  // Positive travel times. A system reached with fuel for another leg is a distinct state.
  const queue=[],best=new Map(),relays=new Map();
  const enqueue=(id,hops,cost,parent,origin)=>{
   const key=volume?(origin*G.sys.length+id)*this.hopStride+hops:id*this.hopStride+hops;
   if(cost>=(best.get(key)??Infinity))return;
   best.set(key,cost);
   const row={id,hops,cost,parent,key,origin};let lo=0,hi=queue.length;
   while(lo<hi){const mid=(lo+hi)>>1,q=queue[mid];if(q.cost>cost||q.cost===cost&&q.id>id)lo=mid+1;else hi=mid;}
   queue.splice(lo,0,row);
  };
  enqueue(source,initialHops,0,null,initialPort);
  while(queue.length){
   const row=queue.pop();
   if(best.get(row.key)!==row.cost)continue;
   if(row.id===target){const path=[];for(let r=row;r;r=r.parent)path.push(r.id);return path.reverse();}
   if(row.hops>=this.hopLimit)continue;
   const s=G.sys[row.id];
   const gates=ends?.get(s.id),L=s.lanes.length,next=gates?s.lanes.concat(gates):s.lanes;
   for(let i=0;i<next.length;i++){
    const id=next[i];
    if(!(i>=L?this.openEnd(a,b,id,extended,grants):routeCheck?routeCheck.edge(a,b,s.id,id):this.openEdge(a,b,s.id,id,extended,grants))||risk?.has(id))continue;
    let repeat=false;for(let r=row;r;r=r.parent)if(r.id===id){repeat=true;break;}
    if(repeat)continue;
    const n=G.sys[id];
    if(!relays.has(id))relays.set(id,routeCheck?routeCheck.relay(a,n):this.relay(a,n,grants,extended));
    const days=row.cost+(i>=L?1:Math.max(1,dist(s,n)/this.speed));
    const fits=!volume||id!==target&&!relays.get(id)||this.capacity(a,row.origin,id,extended)>=volume;
    if(id===target&&!fits)continue;
    const stop=id!==target&&relays.get(id)&&fits;
    enqueue(id,stop?0:row.hops+1,days,row,stop?id:row.origin);
    if(stop&&volume&&row.hops<this.hopLimit-1)enqueue(id,row.hops+1,days,row,row.origin);
   }
  }
  return null;
 },
 /* ÖZEL-MATERYAL-EKONOMİSİ.0 (37–38): özel materyalde imzalı ama henüz yüklenmemiş çıkış ayrılmış sayılır. Tek seferlik
    sözleşme ilk yüklemesine dek, düzenli sözleşmenin 30 gün içindeki sıradaki seferi. before=<sözleşme id> yükleme sırasında
    yalnız ondan ÖNCE imzalananları sayar (önce imzalanan önce yüklenir; karşılıklı kilit yok). Bekleyen teklif sayılmaz.
    Normal mallar aynen (0). */
 committed(e,r,before){
  if(!isStrategicResource(r)||!e)return 0;
  let n=0;
  for(const c of G.commerce?.contracts||[]){
   if(this.closed(c)||before!==undefined&&c.id>=before)continue;
   for(const l of c.legs){
    if(l.e!==e.id||l.r!==r)continue;
    if(c.once){if(!c.cycle)n+=l.v;}
    else if(c.next<c.until&&c.next<=G.day+30)n+=l.v;
   }
  }
  return n;
 },
 firstLoad(e,r,v,before){
  const own=Number.isFinite(e.res[r])?Math.max(0,e.res[r]):0,held=this.committed(e,r,before),stock=Math.max(0,own-held);
  return held?{stock,short:Math.max(0,v-stock),held}:{stock,short:Math.max(0,v-stock)};
 },
 loadText(r,v,stock,short,held){
  const fmt=x=>String(Math.round(x*100)/100);
  return RES[r].n+': '+fmt(v)+' gerekli · '+fmt(stock)+' '+(held?'kullanılabilir ('+fmt(held)+' imzalı sevkiyata ayrılmış)':'mevcut')+' · '+fmt(short)+' eksik';
 },
 supplyForecast(e,r,v,every,months){
  const {stock,short}=this.firstLoad(e,r,v),day=G.day,first=day+this.prepareDays,end=day+months*30;
  const raw=e.inc?.[r],net=Number.isFinite(raw)?raw:0,flow=net>0?net*.9:net;
  const count=Math.max(0,Math.ceil((end-first)/every)),rate=v*30/every;
  const base={stock,short,net,rate,count,total:v*count};
  if(short>0)return {...base,ok:false,why:this.loadText(r,v,stock,short)};
  const due=new Map();
  const add=(start,stop,period,quantity)=>{
   if(!Number.isFinite(start)||!Number.isFinite(stop)||!Number.isInteger(period)||period<30)return;
   const until=Math.min(stop,day+3600);
   for(let t=Math.max(day,start);t<until-1e-7;t+=period)due.set(t,(due.get(t)||0)+quantity);
  };
  add(first,end,every,v);
  let liveRate=0,horizon=end;
  for(const c of G.commerce?.contracts||[]){
   if(c.once||this.closed(c)||c.until<=day)continue;
   for(const l of c.legs)if(l.e===e.id&&l.r===r){
    liveRate+=l.v*30/l.every;horizon=Math.min(day+3600,Math.max(horizon,c.until));
    add(c.next,c.until,l.every,l.v);
   }
  }
  const out={...base,after:net-liveRate-rate,reserve:Math.max(0,-net),already:liveRate};
  let remaining=stock,min=stock,lastMonth=Math.floor(day/30);
  for(const [t,load] of [...due].sort((a,b)=>a[0]-b[0])){
   const month=Math.max(lastMonth,Math.floor((t-1e-7)/30));
   remaining+=(month-lastMonth)*flow-load;
   min=Math.min(min,remaining);lastMonth=month;
  }
  remaining+=(Math.floor(horizon/30)-lastMonth)*flow;
  const deficit=Math.max(0,-min,out.reserve-remaining);
  return {...out,ok:deficit<=1e-7,remaining,deficit,why:deficit>1e-7?
   RES[r].n+' · '+count+' sefer / '+months+' ay karşılanamıyor · tahmini '+(Math.ceil(deficit*100)/100)+' eksik':null};
 },
 legGate(a,b,it,{stock=false,once=false,pact=false,grants,live=false,plan=null,viewer=null,before}={}){
  const why=this.pairGate(a,b,once||pact);if(why)return why;
  const rare=isStrategicResource(it.r);
  if(!this.cargoResource(it.r)||!Number.isFinite(it.v)||it.v<=0||it.v>1000||rare&&(!Number.isInteger(it.v)||it.v>12))return 'Geçersiz kargo kaynağı / miktarı';
  if(!Number.isInteger(it.source)||!Number.isInteger(it.target)||!this.port(a,it.source)||!this.port(b,it.target)||it.source===it.target)return 'Çıkış veya varış limanı geçerli değil';
  if(G.sys[it.source].cr>0||G.sys[it.target].cr>0)return 'Ticaret limanı aktif çatışma / abluka altında';
  if(!Number.isInteger(it.every)||it.every<30||it.every>180||!Number.isInteger(it.months)||it.months<3||it.months>120)return 'Sıklık 30–180 gün, süre 3–120 ay olmalı';
  if(it.v>this.volume(a,it.source,it.target))return this.capacityText(a,it.source,it.target,it.v);
  if(it.dim){   /* KÜLTÜR-V3-BOYUTSAL.1 (BB2): hat dışı bacak hiperyol aramaz; uç, yetki ve menzil denetimi */
   const no=(once?cultureHdIssue(a,b,it.source,it.target):'Boyutsal sevkiyat tek seferliktir')||(rare&&[it.source,it.target].some(id=>this.aiHazards(a).has(id))?'Özel materyal için uçlardan biri tehlikeli':null);
   if(no)return a.name+' → '+no;
  }
  let route=it.dim?[it.source,it.target]:rare||live||grants?.size
   ?this.route(a,b,it.source,it.target,{grants,volume:it.v,extended:!!it.extended,avoidObserved:rare,portal:it.por})
   :this.aiQuoteRoute(a,b,it.source,it.target,it.v,it.por);
  if(!route&&rare&&!once&&plan&&this.strategicLogistics(a,b)){
   route=this.route(a,b,it.source,it.target,{grants,volume:it.v,extended:true,avoidObserved:true,portal:it.por});
   if(route){plan.extended=true;plan.fuel=this.fuel(route);}
  }
  if(!route)return rare?'Stratejik kargo için açık ve izinli bağlantı bulunamadı':'Limanlar arasında beş sıçrama içinde açık ve izinli bağlantı bulunamadı';
  if(stock){
   const row=this.firstLoad(a,it.r,it.v,before);
   if(row.short>0)return viewer===a?this.loadText(it.r,it.v,row.stock,row.short,row.held):'İlk sefer için depoda yeterli '+RES[it.r].n+' yok';
  }
  return null;
 },
 signature(n){return JSON.stringify([n.from,n.to,n.give,n.want]);},
 // Produce the same transport obligations for preview and commit. Project only rights in this offer.
 freightPlan(n,{proposal=false,near=0,viewer=null}={}){
  const a=G.emps[n.from],b=G.emps[n.to],st=G.commerce||{contracts:[]},legs=[],grants=new Set();
  const sides=[[a,b,n.effectiveGive||n.give],[b,a,n.effectiveWant||n.want]];
  const all=sides.flatMap(x=>x[2]),once=!all.some(i=>i.t==='freight');
  for(const [from,to,items] of sides)if(items.some(i=>i.t==='portTransit'))grants.add(from.id+':'+to.id);
  if(!once&&all.some(i=>!['freight','portTransit','pact'].includes(i.t)))return {why:'Düzenli sözleşmeye yalnız sevkiyat, ticaret anlaşması ve liman izni eklenebilir'};
  for(const [from,to,items] of sides){
   const goods=items.filter(i=>once?i.t==='cargo':i.t==='freight');
   if(!goods.length)continue;
   if(!once){for(const it of goods)legs.push({...it,e:from.id,to:to.id});continue;}
   const gate=this.pairGate(from,to,true);if(gate)return {why:gate};
   const amount=goods.reduce((sum,i)=>sum+i.v,0),rare=goods.every(i=>isStrategicResource(i.r));
   const por=goods[0].por;if(goods.some(i=>i.por!==por))return {why:'Aynı yöndeki kargo maddeleri aynı portal seçimini taşımalı'};
   let best=null,S=this.autoTerminals(from),D=this.autoTerminals(to);
   /* LİMAN-HARİTA-SEÇİM.0: açık liman çifti (normalizeDeal tek çift garantiler) yalnız o hatta denenir; otomatik limana dönüş YOK.
      Karşı tarafın limanı yalnız teklifi verenin tanıdığı limansa kabul edilir (bilinmeyen / limansız sistem aynı genel gerekçe). */
   const fixed=goods.find(i=>i.source!==undefined);
   if(fixed){
    const own=(e,id)=>e===a?this.port(e,id):!!G.sys[id]&&this.identifiedPort(a,G.sys[id],e)&&this.port(e,id);
    if(goods.some(i=>i.source!==fixed.source||i.target!==fixed.target))return {why:'Aynı yöndeki fiziksel kargo maddeleri tek liman çifti kullanmalı'};
    if(!own(from,fixed.source))return {why:'Seçilen çıkış limanı gönderenin bilinen ticaret limanı değil'};
    if(!own(to,fixed.target))return {why:'Seçilen varış limanı alıcının bilinen ticaret limanı değil'};
    if(G.sys[fixed.source].cr>0||G.sys[fixed.target].cr>0)return {why:'Seçilen liman aktif çatışma / abluka altında'};
    if(amount>this.volume(from,fixed.source,fixed.target))return {why:this.capacityText(from,fixed.source,fixed.target,amount,true)};
    if(fixed.dim){
     const no=goods.length>1?'Boyutsal sevkiyat tek yük taşır':cultureHdIssue(from,to,fixed.source,fixed.target);if(no)return {why:from.name+' → '+no};
     legs.push({...fixed,e:from.id,to:to.id,every:30,months:3,fuel:cultureHdPlan(from,fixed.source,fixed.target,fixed.r,fixed.v).ene});continue;
    }
    S=[fixed.source];D=[fixed.target];
   }else
   /* STRATEJİK-TALEP.1: near>0 (yalnız AI stratejik alım önizlemesi) her yanda karşı tarafa düz çizgide en yakın near liman; verilmezse tüm çiftler aynen */
   if(near>0){const gap=(id,set)=>Math.min(...set.map(o=>dist(G.sys[id],G.sys[o])));
    const S0=S.slice().sort((x,y)=>gap(x,D)-gap(y,D)||x-y).slice(0,near);D=D.slice().sort((x,y)=>gap(x,S0)-gap(y,S0)||x-y).slice(0,near);S=S0;}
   for(const source of S)for(const target of D){
    if(source===target||G.sys[source].cr>0||G.sys[target].cr>0||amount>this.volume(from,source,target))continue;
    const options={grants,volume:amount,avoidObserved:rare,portal:por};
    const local=this.route(from,to,source,target,options);
    const path=local||(rare&&this.route(from,to,source,target,{...options,extended:true}));if(!path)continue;
    const extended=!local;
    const cost=this.pathDays(from,path,por);
    if(!best||best.extended&&!extended||best.extended===extended&&(cost<best.cost||cost===best.cost&&(source<best.source||source===best.source&&target<best.target)))
     best={source,target,cost,extended,path};
   }
   if(!best&&rare&&!this.strategicLogistics(from,to))return {why:'Kısa hat uygun değil. Genişletilmiş hat için iki tarafın Galaktik Lojistik araştırması ve açık rota gerekir'};
   if(!best)return {why:fixed?'Seçilen limanlar arasında beş sıçramalık etaplarla açık ve izinli hat yok':'Tek seferlik yük için yeterli kapasiteli, açık ve izinli liman hattı yok'};
   for(const it of goods)legs.push({...it,source:best.source,target:best.target,e:from.id,to:to.id,every:30,months:3,
    ...(best.extended?{extended:true,fuel:this.fuel(best.path)}:{})});
  }
  if(!once){
   const [x,y]=legs;
   if(legs.length!==2||x.e===y.e||x.source!==y.target||x.target!==y.source||x.every!==y.every||x.months!==y.months||x.r===y.r)return {why:'İki karşı seferin limanları, sıklığı ve süresi eşleşmeli'};
  }
  if(!legs.length)return {legs,once};
  /* KÜLTÜR-V3-KALİTE.1 (ET0): genel ticaret anlaşması olmayan çiftte yalnız imtiyazın iki ucu arasındaki sürekli sözleşme */
  const im=this._imt||(!once&&!all.some(i=>i.t==='pact')&&!this.boardSignRight()&&this.pairBlock(a,b)?.[0]==='pactMissing'?cultureConcession(a,b,legs[0]):null);
  if(im){const why=cultureConcessionRoom(im,legs,once);if(why)return {why};}
  const active=st.contracts.filter(c=>!this.closed(c));
  if(active.length>=this.maxContracts||[a,b].some(e=>{const own=active.filter(c=>c.a===e.id||c.b===e.id);return own.length>=this.maxPerEmpire&&own.length>=this.maxPerEmpire+cultureLeaseSlots(e,own.flatMap(c=>c.legs).concat(legs));}))return {why:'Aktif sözleşme sınırı dolu'};
  for(const l of legs){
   const from=G.emps[l.e],why=this.legGate(from,G.emps[l.to],l,{stock:!proposal,once,grants,
    plan:!once?l:null,viewer,pact:!!im||all.some(i=>i.t==='pact')||this.boardSignRight()});if(why)return {why};
   if(!once&&!proposal){
    const forecast=this.supplyForecast(from,l.r,l.v,l.every,l.months);
    if(!forecast.ok)return {why:viewer===from?forecast.why:'Taraflardan biri '+RES[l.r].n+' için düzenli sevk yükümlülüğünü karşılayamıyor'};
   }
   const onLine=i=>i.e===l.e&&i.source===l.source&&i.target===l.target;
   const used=active.flatMap(c=>c.legs).concat(legs).filter(onLine).reduce((sum,i)=>sum+i.v*30/i.every,0);
   if(used>this.volume(from,l.source,l.target)+1e-7)return {why:this.capacityText(from,l.source,l.target,used,false,used-l.v*30/l.every)};
  }
  if(!proposal&&legs.some(l=>l.extended||l.dim))for(const giver of [a,b]){
   const fuel=legs.filter(l=>l.e===giver.id).reduce((sum,l)=>sum+(l.fuel||0),0);
   const items=giver===a?sides[0][2]:sides[1][2];
   const energy=items.filter(i=>i.r==='ene'&&['res','cargo','freight'].includes(i.t)).reduce((sum,i)=>sum+i.v,0);
   if(fuel&&giver.res.ene<energy+fuel)return {why:legs.some(l=>l.dim&&l.e===giver.id)?giver.name+' → Boyutsal sevkiyat için enerji yetersiz: '+(energy+fuel)+' gerekli':'Stratejik konvoy için yeterli yakıt enerjisi yok'};
  }
  if(st.contracts.some(c=>c.signature===this.signature(n)&&(!this.closed(c)||once&&G.day<c.born+30)))return {why:'Bu sevkiyat zaten imzalandı'};
  return {legs,once,...(im?{imt:[im.x.id,im.w.u]}:{})};
 },
 stops(a,path,grants){
  return path.filter((id,i)=>i===0||i===path.length-1||this.relay(a,G.sys[id],grants));
 },
 // Physical connectivity over known systems, with and without current blockades.
 knownCorridor(a,b,source,target){
  const queue=[source],seen=new Set(queue);
  for(const id of queue){
   if(id===target)return true;
   for(const next of G.sys[id].lanes){
    if(seen.has(next))continue;
    const n=G.sys[next];
    if(!this.known(a,n)||!this.known(b,n)||n.owner>=0&&(a.war[n.owner]||b.war[n.owner])||n.cr>0)continue;
    seen.add(next);queue.push(next);
   }
  }
  return false;
 },
 // This diagnostic never grants rights. It only probes obstacles on both carriers' known map.
 corridorObstacle(a,b,source,target,volA,volB){
  const edge=(x,y,from,to)=>{
   const s=G.sys[to];return this.known(x,s)&&this.known(y,s)&&G.sys[from].lanes.includes(to);
  };
  const probe=(routeCheck)=>this.route(a,b,source,target,{volume:volA,routeCheck})&&
   this.route(b,a,target,source,{volume:volB,routeCheck});
  const permitted=(x,s)=>s.planets.some(p=>{
   const o=G.emps[p.owner];
   return p.col?.b?.liman>0&&o&&!o.dead&&!o.wild&&!o.crisisSide&&this.identifiedPort(x,s,o)&&
    (this.portRight(o,x)||this.identifiedPort(a,s,o)&&o.contact?.[x.id]&&x.contact?.[o.id]&&
     !x.war[o.id]&&!o.war[x.id]&&!embargoOn(o,x.id)&&!embargoOn(x,o.id)&&!tradeBlocked(o,x)&&!diploBlocked(o,x)&&!diploBlocked(x,o));
  });
  const peaceful=(x,y,f,t)=>edge(x,y,f,t)&&!(G.sys[t].owner>=0&&(x.war[G.sys[t].owner]||y.war[G.sys[t].owner]));
  if(probe({edge:peaceful,relay:permitted}))return ['blockade','Bilinen koridor abluka veya çatışma nedeniyle kapalı'];
  if(probe({edge,relay:(x,s)=>s.planets.some(p=>{
   const o=G.emps[p.owner];
   return p.col?.b?.liman>0&&o&&!o.dead&&(o===a||a.contact?.[o.id])&&this.identifiedPort(a,s,o)&&this.identifiedPort(x,s,o);
  })}))return ['politicalTransit','Bilinen liman zincirinde savaş, ambargo veya diplomatik erişim engeli var'];
  return null;
 },
 lineHasCapacity(a,source,target,volume,every){
  const reserved=(G.commerce?.contracts||[]).filter(c=>!this.closed(c)).reduce((n,c)=>n+c.legs
   .filter(l=>l.e===a.id&&l.source===source&&l.target===target).reduce((sum,l)=>sum+l.v*30/l.every,0),0);
  return reserved+volume*30/every<=this.volume(a,source,target)+1e-7;
 },
 preview(a,b,source,target,volA=0,volB=0,every=30,portal){
  const closed=(code,why)=>({open:false,stops:[],missing:[],missingPermitOwners:[],code,why});
  const im=this.pairBlock(a,b)?.[0]==='pactMissing'?cultureConcession(a,b,{e:a.id,source,target}):null,block=this.pairBlock(a,b,!!im);if(block)return closed(...block);
  if(!this.known(a,G.sys[target])||!this.identifiedPort(a,G.sys[target],b))
   return closed('portUnknown','Hedefte bilinen bir ticaret limanı yok');
  if(source===target||!this.port(a,source)||!this.port(b,target))return closed('portInvalid','Çıkış veya varış limanı geçerli değil');
  if(G.sys[source].cr>0||G.sys[target].cr>0||G.raids?.[this.key(source,target)]>G.day)
   return closed('blockade','Ticaret hattı aktif çatışma, abluka veya baskın nedeniyle kapalı');
  if(volA>this.volume(a,source,target)||volB>this.volume(b,target,source))return closed('capacity',volA>this.volume(a,source,target)?this.capacityText(a,source,target,volA):this.capacityText(b,target,source,volB));
  if(!this.lineHasCapacity(a,source,target,volA,every)||!this.lineHasCapacity(b,target,source,volB,every))
   return closed('capacity','Aylık hat kapasitesi dolu');
  const plan=this.transitPlan(a,b,source,target,{volA,volB,portal});
  if(!plan){
   if((volA||volB)&&this.transitPlan(a,b,source,target,{portal}))return closed('capacity','Miktar, bilinen hattın taşıma kapasitesini aşıyor');
   const obstacle=this.corridorObstacle(a,b,source,target,volA,volB);
   if(obstacle)return closed(...obstacle);
   if(!this.knownCorridor(a,b,source,target))return closed('noKnownRoute','Bilinen güzergâhla iki yönlü rota doğrulanamadı');
   return closed('supplyHops','Bilinen hatta beş sıçrama içinde kullanılabilir aktarma limanı doğrulanamadı');
  }
  const total=plan.legs.filter(l=>l.c===a.id).length*this.transitPay;
  if(total>a.res.etk)return closed('influence','Transit talepleri için '+total+' ◈ gerekli; Etki yetersiz');
  const routeRequest={a:a.id,b:b.id,source,target,legs:plan.legs,volumes:[volA,volB]};
  const legs=[];
  for(const l of plan.legs){
   const owner=G.emps[l.o],id=this.transitVia(routeRequest,l);
   if(!a.contact?.[l.o]||!owner?.contact?.[a.id]||id===null||!this.identifiedPort(a,G.sys[id],owner))
    return closed('noKnownRoute','Bilinen limanlarla iki yönlü izin planı doğrulanamadı');
   legs.push({...l,s:id,pay:this.transitPay,end:l.c===a.id?owner.portTransit?.[l.c]??null:null});
  }
  const grants=new Set(plan.legs.map(l=>l.o+':'+l.c));
  const path=this.route(a,b,source,target,{grants,volume:volA,portal});
  if(!path)return closed('noKnownRoute','Bilinen güzergâhla ileri yön doğrulanamadı');
  const stops=this.stops(a,path,grants).filter(id=>this.known(a,G.sys[id])).map(id=>({id}));
  const days=this.pathDays(a,path,portal,2*this.prepareDays);
  const gates=this.portalOn(a,portal)?path.slice(1).map((id,i)=>[path[i],id]).filter(([x,y])=>this.portalLeg(x,y)&&this.known(a,G.sys[x])&&this.known(a,G.sys[y])):[];
  return {...(gates.length?{gates}:{}),open:!legs.length,code:legs.length?'permitNeeded':'open',why:legs.length?'İki yön için ticari liman izni gerekli':'Hat açık',
    stops,missing:[...new Set(legs.map(l=>l.o))],missingPermitOwners:legs,total,
    stamp:legs.map(l=>[l.o,l.c,l.s,l.end].join(':')).join(','),days:Math.ceil(days)};
 },
 remainingRoute(v,a,b){
  let hops=v.hops??v.step,origin=v.legSource??v.source;
  for(let i=v.step;i<v.route.length-1;i++){
   const here=G.sys[v.route[i]],next=v.route[i+1];
   const extended=!!v.extended;
   if((i!==v.step||v.t===0)&&(extended?this.relay(a,here,null,true):this.memoRelay(a,here))&&this.capacity(a,origin,here.id,extended)>=v.amount){hops=0;origin=here.id;}
   if(++hops>this.hopLimit||!(this.convoyGate({por:v.por,t:i===v.step?v.t:0,gate:v.gate},a,here.id,next)?this.openEnd(a,b,next,extended):extended?this.openEdge(a,b,here.id,next,true):this.memoEdge(a,b,here.id,next))||next===v.target&&this.capacity(a,origin,next,extended)<v.amount)return here;
  }
  return null;
 },
 quote(n){return this.freightPlan(n).why||null;},
 sign(n){
  const {legs,once,imt,why}=this.freightPlan(n);if(why)throw Error(why);if(!legs.length)return;
  const st=this.state(),c={id:st.nextContract++,a:n.from,b:n.to,signature:this.signature(n),legs,
   born:G.day,until:G.day+(once?180:legs[0].months*30),next:G.day+this.prepareDays,cycle:0,status:'active',
   reason:'İmzalandı · ilk yükleme bekleniyor',delivered:{},lost:{},lastDelivery:null};
  if(once){c.once=true;if([n.give,n.want].some(items=>!items.length)&&n.give.concat(n.want).every(i=>i.t==='cargo'))c.gift=true;}
  if(imt)c.imt=imt;                     /* KÜLTÜR-V3-KALİTE.1: [kiracı, imtiyaz no] */
  if(this._borsa)c.borsa=this._borsa;   /* P59: Galaktik Borsa ilanından doğan sözleşme (borsa ticaret hakkı) */
  if(this._gift&&c.gift)c.giftDo=1;     /* P59: HEDİYE düğmesi — ilişki kazancı eski hediye kuralıyla, yalnız varışta */
  st.contracts.push(c);return c;
 },
 cancel(id,actor){const c=this.state().contracts.find(c=>c.id===+id);if(!c||![c.a,c.b].includes(actor?.id)||this.closed(c))return {ok:false,why:'Sözleşme yok veya yetkin yok'};c.status='cancelled';c.reason='Yeni sefer yok; yoldaki yük geçerli limana teslim edilir. Anlaşma/liman kapalıysa en çok 180 gün bekler.';return {ok:true};},
 note(c,event){c.history=c.history||[];c.history.push({day:G.day,event});if(c.history.length>12)c.history.shift();},
 /* Yola çıkan her yükün tek kaydı: sözleşme sevki ve şirket sevki (KÜLTÜR-V3-KALİTE.4B) aynı biçimi kullanır */
 convoy(l,load,contract,cycle,leg,sy=G.sys[l.source]){return {id:this.state().nextConvoy++,contract,cycle,leg,e:l.e,to:l.to,source:l.source,target:l.target,r:l.r,
  loaded:load,amount:load,delivered:0,lost:0,plundered:0,route:l.route.slice(),step:0,t:0,at:l.source,x:sy.x,y:sy.y,status:'preparing',
  reason:'Yük ayrıldı; alıcıya henüz eklenmedi',depart:G.day+this.prepareDays,started:G.day,updated:G.day,blockedSince:null,retryAt:G.day,riskAt:-1,attackers:[],receipt:null,history:[]};},
 liveCount(){let n=0;for(const v of this.state().convoys)if(!this.terminal(v))n++;return n;},
 lineUsed(e,source,target){let n=0;for(const v of this.state().convoys)if(v.e===e.id&&v.source===source&&v.target===target&&v.started>G.day-30)n+=v.loaded;return n;},
 /* KÜLTÜR-V3-KALİTE.4B — şirket sevki: yük tesisin yerel deposundan çıkar, ana stoktan DÜŞMEZ; gönderen ve alıcı aynı devlettir. firma=[şirket no, sevk no].
    Rota, hat hacmi, 256 konvoy sınırı, seyir, baskın, abluka ve teslim sözleşme konvoyuyla aynıdır. Yetki ve rezerv economy.js cultureFirmLoad'dadır. */
 firmDispatch(e,{source,target,route,firma,load,por}){
  const v=this.convoy({e:e.id,to:e.id,source,target,r:'min',route},load,0,firma[1],0);
  if(por)v.por=true;v.firma=firma;this.state().convoys.push(v);this.add(v.e,'loaded',v.r,v.loaded);this.note(v,'loaded');return v;
 },
 bankDispatch(l,load,kredi,fuel){
  const v=this.convoy(l,load,0,kredi[2],0);
  v.kredi=kredi;v.once=true;v.por=true;
  if(fuel){v.extended=true;v.fuel=fuel;}
  this.state().convoys.push(v);this.add(v.e,'loaded',v.r,v.loaded);this.note(v,'loaded');
  return v;
 },
 packets(l,once){return once||isStrategicResource(l.r)?1:Math.ceil(l.v/100);},
 /* KÜLTÜR-V3-AĞAÇLAR (EF0): ayrılmış parti yalnız sevk denemesi süresince stokta görünür */
 dispatch(c){const held=culturePledgeOpen(c),ok=this.dispatch0(c,held);culturePledgeClose(held,ok);return ok;},
 dispatch0(c,held=[]){
  const st=this.state();if(this.closed(c))return false;
  const im=c.imt?cultureConcessionOf(c):null,halt=cultureOn()?cultureCargoHalt(c,im,held):null;
  if(G.day>=c.until){c.status='expired';c.reason='Süre doldu; yeni sefer yok, yoldaki kargolar ayrı sonuçlanır';return false;}
  if(st.convoys.some(v=>v.contract===c.id&&!this.terminal(v))){c.status='waiting';c.reason='Önceki karşılıklı sefer tamamlanıyor';return false;}
  if(st.convoys.filter(v=>!this.terminal(v)).length+c.legs.reduce((n,l)=>n+this.packets(l,c.once),0)>this.maxConvoys){c.status='waiting';c.reason='256 aktif konvoy sınırı; yük depoda, sevkiyat bekliyor';return false;}
  if(halt){[c.status,c.reason]=halt;return false;}
  const legs=[];
  for(let l of c.legs){
   const a=G.emps[l.e],b=G.emps[l.to],gate=x=>this.legGate(a,b,x,{stock:true,once:c.once,pact:this.contractRight(c),before:c.id});let why=gate(l);
   if(why&&!l.dim){const alt=cultureBackupLegs(c,c.legs.indexOf(l)).find(x=>!gate(x));if(alt){l=alt;why=null;}}   /* KÜLTÜR-V3-AĞAÇLAR (E1): yedek uç */
   if(why){c.status='blocked';c.reason=why;return false;}
   const sameLine=i=>i.e===l.e&&i.source===l.source&&i.target===l.target;
   const used=st.convoys.filter(v=>sameLine(v)&&v.started>G.day-30).reduce((sum,v)=>sum+v.loaded,0);
   const pending=legs.filter(sameLine).reduce((sum,i)=>sum+i.v,0);
   if(used+pending+l.v>this.volume(a,l.source,l.target)+1e-7){
    c.status='waiting';c.reason='Son 30 günlük rota kapasitesi dolu; yük depoda bekliyor';return false;
   }
   const options={volume:l.v,extended:!!l.extended,portal:l.por};
   const path=l.dim?[l.source,l.target]:this.route(a,b,l.source,l.target,{...options,avoidObserved:true})||(!isStrategicResource(l.r)&&this.route(a,b,l.source,l.target,options));
   if(!path){c.status='blocked';c.reason='Yüklemede liman erişimi değişti';return false;}
   const fuel=l.extended?this.fuel(path):l.dim?l.fuel:0;
   const energy=legs.filter(x=>x.e===l.e).reduce((sum,x)=>sum+(x.fuel||0)+(x.r==='ene'?x.v:0),0)+fuel+(l.r==='ene'?l.v:0);
   if((fuel||legs.some(x=>x.e===l.e&&x.fuel))&&a.res.ene<energy){c.status='waiting';c.reason=l.dim?'Boyutsal sevkiyat için enerji yetersiz; yük depoda':'Stratejik konvoy yakıtı için enerji yetersiz';return false;}
   legs.push({...l,route:path,...(l.extended?{fuel}:{})});
  }
  const fee=im?cultureConcessionFee(im,legs):0;
  if(fee){const x=im.x;if(x.res.ene<fee+legs.filter(l=>l.e===x.id).reduce((n,l)=>n+(l.fuel||0)+(l.r==='ene'?l.v:0),0)){c.status='waiting';c.reason='Liman ücreti için enerji yetersiz';return false;}}
  // Validate both outgoing loads before touching either stock. No partial cycle debt.
  for(const l of legs){G.emps[l.e].res[l.r]-=l.v;if(l.fuel)G.emps[l.e].res.ene-=l.fuel;}
  if(fee)cultureConcessionPay(im,fee);
  c.cycle++;c.next=G.day+c.legs[0].every;c.status='active';c.reason='İki yön ayrı teslim edilir; kayıp karşı seferi geri almaz';
  for(let i=0;i<legs.length;i++){
   const l=legs[i],sy=G.sys[l.source],count=this.packets(l,c.once);
   for(let part=0;part<count;part++){
    const load=count===1?l.v:Math.min(100,l.v-part*100);
    const v=this.convoy(l,load,c.id,c.cycle,i,sy);
    if(l.extended){v.extended=true;v.fuel=l.fuel;}
    if(l.dim){v.dim=cultureHdPlan(G.emps[l.e],l.source,l.target,l.r,l.v).days;v.fuel=l.fuel;}
    if(l.por)v.por=true;
    if(c.borsa)v.borsa=c.borsa;
    if(c.imt)v.imt=1;
    if(c.once)v.once=true;st.convoys.push(v);this.add(v.e,'loaded',v.r,v.loaded);this.note(v,'loaded');
   }
  }
  if(c.once){c.status='expired';c.reason='Tek seferlik yük depodan çıktı · konvoy varışı bekleniyor';}
  return true;
 },
 finish(v,status,reason){if(this.terminal(v))return false;const c=this.state().contracts.find(c=>c.id===v.contract),n=v.amount;
  if(status==='delivered'){
   if(v.at!==v.target||v.route[v.step]!==v.target||!this.port(G.emps[v.to],v.target)||!v.firma&&this.pairGate(G.emps[v.e],G.emps[v.to],c?.once||!!v.kredi||!!v.imt||this.boardContractRight(c)))return false;
   const to=G.emps[v.to];if(!to||to.dead)return this.finish(v,'destroyed','Alıcı devlet yok oldu; kargo kaybedildi');
   const stock=to.res[v.r]??(isStrategicResource(v.r)?0:NaN);
   if(v.kredi?!GalacticBank.canReceive(v,n):!Number.isFinite(stock)||stock+n>Number.MAX_SAFE_INTEGER){v.status='blocked';v.reason=v.kredi?'Kredi hesabı veya alıcı depo sınırı':'Alıcı depo sayı sınırı';return false;}
   if(!v.kredi)to.res[v.r]=stock+n;
   v.delivered+=n;this.add(v.e,'sent',v.r,n);this.add(v.to,'received',v.r,n);const s=this.stats(v.e);s.deliveries++;s.lastDay=G.day;
   if(c){c.delivered[v.r]=(c.delivered[v.r]||0)+n;c.lastDelivery=G.day;}
   if(c?.giftDo){const donor=G.emps[v.e];if(donor&&!donor.dead){const base=itemValue(to,{t:'res',r:v.r,v:n},donor),gain=clamp(Math.round(base*.10*(1+(donor.mods?.dipMul||0))),3,45);
     donor.rel[to.id]=clamp(donor.rel[to.id]+gain,-100,100);to.rel[donor.id]=clamp(to.rel[donor.id]+gain,-100,100);
     if(v.e===0||v.to===0)recordNews({category:'diplomacy',empires:[v.e,v.to],scope:'player',key:'gift:'+v.id,title:'Hediye ulaştı',text:to.name+' '+n.toFixed(0)+' '+RES[v.r].n+' hediyesini aldı (+'+gain+' ilişki)'});}}
   else if(c?.gift&&!giftOnCooldown(G.emps[v.e],to)){
    const donor=G.emps[v.e],reward=dealGoodwill(to,donor,{from:v.e,to:v.to,give:[{t:'res',r:v.r,v:n}],want:[]});
    if(reward>0){to.rel[v.e]=clamp(to.rel[v.e]+reward,-100,100);(donor.giftAt||={})[v.to]=G.memAge||0;}
   }
   if(c&&n>0&&c.cycle>=2&&G.day-c.born>=180&&typeof rememberEvidence==='function')rememberEvidence(to,G.emps[v.e],'ticaretGuveni','freight:'+v.id,6);
   if(!v.firma&&!v.kredi){const e=G.emps[v.e];e.tradeFlow=e.tradeFlow||{};e.tradeFlow[v.to]=(e.tradeFlow[v.to]||0)+n;}
  }else{v.lost+=n;this.add(v.e,'lost',v.r,n);this.add(v.e,'destroyed',v.r,n);if(c)c.lost[v.r]=(c.lost[v.r]||0)+n;}
  v.amount=0;v.status=status;v.reason=reason;v.finished=G.day;v.receipt=v.id;this.note(v,status);
  if(v.kredi){GalacticBank.cargoEnd(v,n,status,reason);return true;}
  cultureConvoyDone(v,status==='delivered'?n:0);if(v.firma){cultureFirmConvoyEnd(v,n,status,reason);return true;}
  if(v.e===0||v.to===0)recordNews({category:'economy',empires:[v.e,v.to],scope:'player',system:status==='delivered'?v.target:v.at,key:'freight:'+v.id,title:status==='delivered'?'Kargo teslim edildi':'Ticaret kargosu kaybedildi',text:n.toFixed(1)+' '+RES[v.r].n+' · '+reason});return true;
 },
 /* Baskının salt okunur koşulu. Defter sarmalı attack'ı her çağrıda stok görüntüsüyle ölçer: günlük tarama önce buraya sorar */
 raidable(v,f){
  if(!v||this.terminal(v)||v.gate||   /* portal içindeki yük hiçbir sistemde değildir; giriş ve çıkışta eski kural */
     !f||!f.ships?.length||!isArmed(f)||f.combat||f.e===v.e||v.attackers.includes(f.id))return false;
  const e=G.emps[v.e],raider=G.emps[f.e];return !(!raider||raider.dead||!(e.war[f.e]||raider.wild&&G.cfg.pirates!==false)||Math.hypot(f.x-v.x,f.y-v.y)>160);
 },
 attack(v,f){
  if(!this.raidable(v,f))return false;const raider=G.emps[f.e];
  v.attackers.push(f.id);const loot=v.firma?cultureFirmLoot(v):v.kredi?Math.min(v.amount,Math.ceil(v.amount*.4)):v.amount*.4;v.amount-=loot;v.lost+=loot;v.plundered+=loot;
  raider.res[v.r]=(raider.res[v.r]||0)+loot;this.add(v.e,'lost',v.r,loot);this.add(v.e,'plundered',v.r,loot);this.add(raider.id,'lootReceived',v.r,loot);
  const c=this.state().contracts.find(c=>c.id===v.contract);if(c)c.lost[v.r]=(c.lost[v.r]||0)+loot;
  G.raids=G.raids||{};G.raids[this.key(v.source,v.target)]=G.day+90;this.note(v,'plundered:'+f.id);
  if(fleetPower(f)>=12)return this.finish(v,'raided','Gerçek kargonun %40’ı ele geçirildi; kalanı imha edildi');
  v.status='attacked';v.reason='Kargonun %40’ı yağmalandı; 10 gün kaçış/mola';v.depart=G.day+10;return true;
 },
 raidTick(){
  const st=this.state(),live=st.convoys.filter(v=>!this.terminal(v));if(!live.length)return;
  const armed=G.fleets.filter(f=>f.ships.length&&!f.combat&&isArmed(f));
  for(const v of live){const day=Math.floor(G.day/10);if(v.riskAt===day)continue;v.riskAt=day;for(const f of armed)if(this.raidable(v,f)&&this.attack(v,f))break;}
 },
 position(v){const a=G.sys[v.route[v.step]],b=G.sys[v.route[v.step+1]];if(!a)return;if(b&&v.status==='moving'&&!v.gate){v.x=lerp(a.x,b.x,v.t);v.y=lerp(a.y,b.y,v.t);}else if(v.t===0||v.gate){v.x=a.x;v.y=a.y;}},
 block(v,why){if(v.blockedSince===null){v.blockedSince=G.day;if(v.dim>0)cultureNote(G.emps[v.e],'hd-wait:'+v.id+':'+Math.floor(G.day),'Boyutsal konvoy bekliyor',why+'. Engel '+this.waitLimit+' gün içinde kalkmazsa yük kaybolur.');}v.status='blocked';v.reason=why;if(G.day-v.blockedSince>=this.waitLimit)this.finish(v,'destroyed',why+' · 180 gün sonra kargo kaybedildi');},
 // TİCARET-FİNAL.0: aynı Commerce.tick çağrısı içinde (aynı gün, aynı dünya) kalan rota denetimindeki openEdge / relay sonuçları paylaşılır.
 // Tick içinde liman, izin, savaş, sahiplik, abluka (cr) ve görünürlük değişmez (saldırı yalnız stok / G.raids yazar); memo tick sonunda atılır.
 /* Yoldaki konvoyun kalan yolu (kesintide ve portal tercihi değişince aynı arama): sürmekte olan bacak biter, sonrası yeniden aranır */
 replan(v,a,b,at,moving,targets,por){
  const extended=!!v.extended,used=v.hops??v.step,origin=v.legSource??v.source;
  const stop=this.relay(a,G.sys[at],null,extended)&&this.capacity(a,origin,at,extended)>=v.amount;
  const initialHops=stop?0:used+(moving?1:0);
  let choice=null;
  for(const target of targets){
   if(G.sys[target].cr>0||!this.identifiedPort(a,G.sys[target],b))continue;
   if(at===target&&(used+(moving?1:0)>this.hopLimit||this.capacity(a,origin,target,extended)<v.amount))continue;
   const path=at===target?[at]:this.route(a,b,at,target,{inFlight:true,initialHops,initialPort:stop?at:origin,volume:v.amount,extended,avoidObserved:extended,portal:por});
   if(!path||moving&&path.includes(v.at))continue;
   const days=this.pathDays(a,path,por);
   if(!choice||days<choice.days||days===choice.days&&target<choice.target)choice={target,path,days};
  }
  return choice;
 },
 reroute(v,choice,moving){const used=v.hops??v.step;v.target=choice.target;v.route=moving?[v.at,...choice.path]:choice.path;v.step=0;v.hops=used;},
 /* Yükü gönderen kendi bacağının portal tercihini değiştirir: sonraki yüklemeler ve yoldaki kendi konvoyları. Kapatırken hatla açık yolu olmayan
    konvoy portallı yolunda kalır (tercih yüzünden yük kaybolmaz). */
 portalLegs(c,e){return c.legs.filter(l=>l.e===e.id&&!l.dim);},
 portalLive(c,e){return this.state().convoys.filter(v=>v.contract===c.id&&v.e===e.id&&!this.terminal(v)&&v.dim===undefined);},
 portalIssue(id,e,on){
  const c=this.state().contracts.find(c=>c.id===id);
  if(!c||!e||![c.a,c.b].includes(e.id))return 'Sözleşme yok veya yetkin yok';
  const legs=this.portalLegs(c,e);if(!legs.length)return 'Portal tercihini yalnız yükü gönderen seçer';
  if(this.closed(c)&&!this.portalLive(c,e).length)return 'Bu sözleşmenin yükleme ya da yolda konvoyu kalmadı';
  if(on&&!culturePortals().length)return 'Açık portal yok';
  return legs.every(l=>(l.por===true)===!!on)?'Tercih zaten böyle':null;
 },
 setPortal(id,e,on){
  const why=this.portalIssue(id,e,on);if(why)return {ok:false,why};
  const c=this.state().contracts.find(c=>c.id===id);let kept=0;
  for(const l of this.portalLegs(c,e))if(on)l.por=true;else delete l.por;
  for(const v of this.portalLive(c,e)){
   const moving=v.t>0,at=moving?v.route[v.step+1]:v.at,p=this.replan(v,e,G.emps[v.to],at,moving,[v.target],on?true:undefined);
   if(p){this.reroute(v,p,moving);v.retryAt=G.day;}else if(!on){if(v.route.slice(v.step+(moving?1:0)).some((id,i,r)=>i&&!G.sys[r[i-1]].lanes.includes(id))){kept++;continue;}}
   if(on)v.por=true;else delete v.por;
  }
  return {ok:true,kept,why:kept?kept+' konvoyun hatla açık yolu yok; portallı yolunda kalıyor':''};
 },
 memoRelay(a,s){const m=this._tickMemo;if(!m||s.id>65535)return this.relay(a,s);const k=a.id*65536+s.id;let v=m.relay.get(k);if(v===undefined){v=this.relay(a,s);m.relay.set(k,v);}return v;},
 memoEdge(a,b,from,to){const m=this._tickMemo;if(!m||a.id>255||b.id>255||from>65535||to>65535)return this.openEdge(a,b,from,to);const k=((a.id*256+b.id)*65536+from)*65536+to;let v=m.edge.get(k);if(v===undefined){v=this.openEdge(a,b,from,to);m.edge.set(k,v);}return v;},
 tick(dt){this._tickMemo={relay:new Map(),edge:new Map()};try{return this.tick0(dt);}finally{this._tickMemo=null;if(G.commerce?.transit)this.transitSweep();this.permitWarn();}},
 tick0(dt){
  const st=this.state();if(!Number.isFinite(dt)||dt<0)return;
  dt=st.clock===null?dt:Math.max(0,Math.min(dt,G.day-st.clock));st.clock=G.day;
  // Dispatch and route retries run once per simulation day, not once per paint.
  const newDay=Math.floor(G.day)!==st.dispatchDay;
  if(newDay){st.dispatchDay=Math.floor(G.day);for(const c of st.contracts){if(!this.closed(c)&&(G.emps[c.a]?.dead||G.emps[c.b]?.dead)){c.status='expired';c.reason='Taraf devlet yok oldu; yeni yükleme yok';}if(G.day>=c.until&&!this.closed(c)){c.status='expired';c.reason='Süre doldu; yeni yükleme yok';}if(!this.closed(c)&&G.day>=c.next){this.dispatch(c);if(c.status==='blocked')c.next=G.day+10;}}this.raidTick();if(G.market?.board)this.boardTick();}
  if(newDay){GalacticBank.daily();if(st.dispatchDay%10===0&&st.dispatchDay%30!==0)this.boardAiSchedule();}
  let armedAtArrival=null;
  for(const v of st.convoys){
   if(this.terminal(v))continue;const a=G.emps[v.e],b=G.emps[v.to];
   if(!a||a.dead||!b||b.dead){this.finish(v,'destroyed','Taraflardan biri yok oldu');continue;}
   const extended=!!v.extended,hd=v.dim>0;   /* hd: hat dışı bacak henüz bitmedi */
   const why=(v.firma?null:this.pairGate(a,b,v.once||!!v.imt||!!v.borsa&&this.boardOpen()))||(extended&&!this.strategicLogistics(a,b)?'Stratejik lojistik yetkisi yok':null)||(G.sys[v.at]?.cr>0&&!(hd&&v.t>0)?'Konvoy sistemi muharebe ablukasında':null);
   if(why){this.block(v,why);continue;}
   if(v.status==='attacked'&&G.day<v.depart)continue;
   if(v.status==='preparing'&&G.day<v.depart)continue;
   const targetLost=!this.port(b,v.target)||G.sys[v.target].cr>0;
   if(newDay&&!targetLost&&!hd&&v.route.length>4&&v.status!=='blocked'){
    const closed=this.remainingRoute(v,a,b);
    if(closed)this.block(v,'Liman bağlantısı kesildi · '+closed.name);
   }
   if(targetLost||v.status==='blocked'){
    if(G.day<v.retryAt){this.block(v,v.reason);continue;}
    v.retryAt=G.day+10;
    if(hd){const no=v.t>0?cultureHdEnd(a,b,v.route[1]):cultureHdIssue(a,b,v.at,v.route[1],true);if(no){this.block(v,no);continue;}}
    if(!hd||v.t>0){
    // An interrupted edge keeps its exact progress. Replan its suffix from the arrival node.
    const next=v.route[v.step+1],moving=v.t>0;
    const at=moving?next:v.at;
    if(moving&&!hd&&!this.convoyEdge(v,a,b,v.at,next,extended)){this.block(v,v.gate?'Portal çıkışı kapalı · '+G.sys[next].name:'Konvoyun bulunduğu hiperhat kapalı');continue;}
    const choice=this.replan(v,a,b,at,moving,targetLost?tradeHubs(b):[v.target],v.por);
    if(!choice){this.block(v,v.reason?.startsWith('Liman bağlantısı kesildi')?v.reason:'Liman erişimi kapalı · '+G.sys[v.target].name+' · açık alternatif yok');continue;}
    this.reroute(v,choice,moving);
    }
   }
   const ready=Math.max(0,G.day-Math.max(G.day-dt,v.depart));
   v.status='moving';v.reason=hd?'Hat dışı boyutsal seyirde':'Gerçek kargo yolda';let remaining=ready;
   // Large ticks still account for each physical arrival.
   for(let hops=0;hops<v.route.length&&!this.terminal(v);hops++){
    if(v.at===v.target){this.finish(v,'delivered','Varış limanına ulaştı');break;}
    const from=G.sys[v.route[v.step]],next=G.sys[v.route[v.step+1]],off=v.dim>0,gate=!off&&from&&next?this.convoyGate(v,a,from.id,next.id):undefined;
    if(off){const no=v.t>0?cultureHdEnd(a,b,next.id):cultureHdIssue(a,b,from.id,next.id,true);if(no){this.block(v,no);break;}}   /* kalkışta tam denetim, seyirde uç denetimi */
    else if(!from||!next||!(gate?this.openEnd(a,b,next.id,extended):this.openEdge(a,b,from.id,next.id,extended))){this.block(v,gate?'Portal çıkışı kapalı / düşman denetiminde':'Hiper-yol kapalı / düşman denetiminde');break;}
    if(next.cr>0){this.block(v,'Sonraki sistem muharebe / abluka altında');break;}
    if(!v.t&&this.relay(a,from,null,extended)&&this.capacity(a,v.legSource??v.source,from.id,extended)>=v.amount){
     v.hops=0;if(from.id!==v.source)v.legSource=from.id;
    }
    if((v.hops??v.step)>=this.hopLimit){this.block(v,'Aktarma limanına erişilemiyor · '+from.name);break;}
    v.blockedSince=null;
    const days=off?v.dim:gate?1:Math.max(1,dist(from,next)/this.speed),need=(1-v.t)*days;
    if(remaining<need){if(gate&&remaining>0){v.gate=gate;v.reason='Portaldan geçiyor · '+from.name+' → '+next.name;}v.t+=remaining/days;remaining=0;this.position(v);break;}
    remaining-=need;v.hops=(v.hops??v.step)+1;v.step++;v.at=next.id;v.t=0;v.x=next.x;v.y=next.y;if(off)v.dim=0;if(gate)delete v.gate;this.note(v,'arrived:'+next.id);
    if(!armedAtArrival)armedAtArrival=G.fleets.filter(f=>f.ships.length&&isArmed(f)&&!f.combat);const threat=armedAtArrival.find(f=>(a.war[f.e]||G.emps[f.e]?.wild&&G.cfg.pirates!==false)&&Math.hypot(f.x-v.x,f.y-v.y)<=160&&!v.attackers.includes(f.id));if(threat)this.attack(v,threat);
    if(v.status==='attacked'||this.terminal(v))break;
    if(v.at===v.target){this.finish(v,'delivered','Varış limanına ulaştı');break;}if(remaining<=0)break;
   }v.updated=G.day;
  }
  const terminal=st.convoys.filter(v=>this.terminal(v));if(terminal.length>this.historyLimit){const remove=new Set(terminal.slice(0,terminal.length-this.historyLimit).map(v=>v.id));st.convoys=st.convoys.filter(v=>!remove.has(v.id));}
  const closed=st.contracts.filter(c=>this.closed(c)&&!st.convoys.some(v=>v.contract===c.id&&!this.terminal(v)));if(closed.length>128){const ids=new Set(closed.slice(0,closed.length-128).map(c=>c.id));st.contracts=st.contracts.filter(c=>!ids.has(c.id));st.convoys=st.convoys.filter(v=>!ids.has(v.contract));}
 },
 /* Self-assessed supply/demand, not access to another empire's hidden treasury.
    Stocks committed to export remain distinct from recurring production. */
 aiBalance(e){
  const out={},incoming={},st=this.state();
  for(const c of st.contracts)if(!c.once&&!this.closed(c))for(const l of c.legs){if(l.e===e.id)out[l.r]=(out[l.r]||0)+l.v*30/l.every;if(l.to===e.id)incoming[l.r]=(incoming[l.r]||0)+l.v*30/l.every;}
  const base={ene:80,min:60,yiy:40,ala:60,tuk:40},rows={};
  for(const r of this.resources){const stock=Math.max(0,e.res[r]||0),net=(e.inc?.[r]||0)-(out[r]||0),reserve=base[r]+Math.max(0,-net)*6;
   rows[r]={stock,net,reserve,incoming:incoming[r]||0,export:Math.max(0,Math.min(stock-reserve,Math.max(0,net)*.45+Math.max(0,stock-reserve)/12)),need:Math.max(0,-net)+Math.max(0,base[r]*2-stock)/6};
  }return rows;
 },
 /* 96C.1: bounded derived topology memo, used only during an AI opportunity pass.
    Exact signature includes world identity, lanes/owners/knowledge, all wars and
    raid deadlines. Ports/pacts/embargo/stock gates are always evaluated live. */
 aiRouteSignature(){
  const owners=G.emps.filter(e=>!e.dead&&tradeHubs(e).length);
  const rights=owners.map(o=>[o.id,...G.emps.filter(e=>!e.dead&&this.portRight(o,e)).map(e=>e.id)]);
  const ports=owners.map(o=>tradeHubs(o).map(id=>[id,routeVolume(o,id,id),...G.emps.filter(e=>!e.dead&&this.identifiedPort(e,G.sys[id],o)).map(e=>e.id)]));
  return JSON.stringify([rights,ports,G.sys.map(s=>[s.owner,s.lanes,s.seen,s.cr]),
   G.emps.map(e=>[e.dead,e.war]),G.p?G.sys.map(s=>this.known(G.p,s)):[],
   Object.entries(G.raids||{}).map(([key,until])=>[key,until>G.day]),...(culturePortals().length?[culturePortals().length]:[])]);
 },
 aiQuoteRoute(a,b,source,target,volume=0,portal){
  const scope=this._aiRouteScope;if(!scope)return this.route(a,b,source,target,{volume,portal});
  const key=['quote',a.id,b.id,source,target,volume].join(':')+(portal?':p':'');
  if(scope.paths.has(key))return scope.paths.get(key)?.slice()||null;
  const path=this.route(a,b,source,target,{volume,portal});if(scope.paths.size>=2048)scope.paths.clear();scope.paths.set(key,path?.slice()||null);return path;
 },
 aiPortRoute(a,b,source,target){
  const scope=this._aiRouteScope;if(!scope)return this.route(a,b,source,target,{avoidObserved:true});
  const key=[a.id,b.id,source,target,...[...this.aiHazards(a)].sort((x,y)=>x-y)].join(':');
  if(scope.paths.has(key))return scope.paths.get(key)?.slice()||null;
  const path=this.route(a,b,source,target,{avoidObserved:true});if(scope.paths.size>=2048)scope.paths.clear();scope.paths.set(key,path?.slice()||null);return path;
 },
 aiPorts(a,b,budget){
  let best=null;
  const pairs=tradeHubs(a).flatMap(source=>tradeHubs(b).map(target=>({source,target,d:dist(G.sys[source],G.sys[target])}))).sort((x,y)=>x.d-y.d||x.source-y.source||x.target-y.target);
  // Inspect every pair for ordinary small networks. For large networks keep
  // the closest half and rotate the rest; never claim an untested path failed.
  const limit=Math.min(12,pairs.length),near=Math.min(6,limit),tail=pairs.slice(near),offset=(Math.floor(G.day/30)+a.id+b.id)%Math.max(1,tail.length);
  const candidates=pairs.slice(0,near).concat(Array.from({length:limit-near},(_,i)=>tail[(offset+i)%tail.length]));
  const scan={total:pairs.length,tried:0,exhausted:false,limited:false};budget.lastScan=scan;
  const hazards=this.aiHazards(a),found=[];
  for(const {source,target} of candidates){
   if(budget.routes<=0){scan.exhausted=true;break;}budget.routes--;scan.tried++;
   if(G.sys[source].cr>0||G.sys[target].cr>0)continue;
   const path=this.aiPortRoute(a,b,source,target);if(!path)continue;
   if(path.some(id=>hazards.has(id)))continue;
   const on=this.portalOn(a),distance=path.slice(1).reduce((n,id,i)=>n+(on&&this.portalLeg(path[i],id)?this.speed:dist(G.sys[path[i]],G.sys[id])),0);
   const row={source,target,distance};found.push(row);
   if(!best||distance<best.distance)best=row;
  }
  scan.limited=scan.tried<scan.total;
  // TİCARET-GEÇERLİ-HAT.0: aynı taramada ileri yönü açık bulunan diğer liman çiftleri (ek rota araması yok); en yakını teklif kapısında
  // dönüş rotası / kapasite yüzünden düşerse aiAltPorts bunları sırayla dener. En iyi seçim aynen (ilk en kısa) kalır.
  if(best)best.alts=found.filter(r=>r!==best).sort((x,y)=>x.distance-y.distance);
  return best;
 },
 // TİCARET-GEÇERLİ-HAT.0: en yakın liman çiftinin teklifi (aiTerms / dealQuote) oluşmuyorsa aynı karar anında, aynı bütçeden (aday başı 1 rota birimi)
 // en çok 3 bilinen alternatif çift denenir. Karar yine aiTerms + dealQuote (rota, izin, kapasite, stok, diplomasi kapıları) ile; teklif kabulü sonra aiNegotiate / UI.aiOffer.
 aiAltPorts(a,b,A,B,ports,budget){
  for(const alt of (ports?.alts||[]).slice(0,3)){
   if(budget.routes<1)return null;budget.routes--;
   const terms=b.id===0||!b.ai?this.aiPlayerTerms(a,A,alt,b):this.aiTerms(a,b,A,B,alt);if(!terms)continue;
   const quote=dealQuote(terms);if(quote.ok){AIDiagnostics.note('trade-alt-port',a,b,ports.target+' → '+alt.target);return {ports:alt,terms,quote};}
  }
  return null;
 },
 aiPortInvestment(a,b,A,B,budget){
  if(!B||!a.ai||!b.ai||a.crisis||a.shortage||a.war[b.id]||Object.values(a.war).some(Boolean)||
    !this.resources.some(r=>A[r].net<0&&A[r].need>0&&B[r].export>=1))return false;
  if(a.colonies.some(c=>G.sys[c.s]?.planets[c.p]?.col?.q?.some(q=>q.key==='liman')))return false;
  const targets=tradeHubs(b).filter(id=>this.identifiedPort(a,G.sys[id],b));
  if(!targets.length)return false;
  let plan;
  const producer={ene:'santral',min:'maden',yiy:'ciftlik',ala:'dokum',tuk:'fabrika'};
  for(const col of a.colonies){
   const s=G.sys[col.s],p=s.planets[col.p],cost=buildingOrderCost(a,p,'liman');
   if(!cost||p.col.q?.length||this.port(a,s.id))continue;
   for(const target of targets){
    if(budget.routes<2)return false;budget.routes-=2;
    const path=this.aiPortRoute(a,b,s.id,target);
    if(!path||!this.aiPortRoute(b,a,target,s.id))continue;
    const distance=path.slice(1).reduce((n,id,i)=>n+dist(G.sys[path[i]],G.sys[id]),0);
    const n=this.aiTerms(a,b,A,B,{source:s.id,target,distance});
    if(!n)continue;
    const value=this.aiValue(a,{from:b.id,to:a.id,give:n.want,want:n.give}).net;
    const price=Object.entries(cost).reduce((sum,[r,v])=>sum+itemValue(a,{t:'res',r,v},b),0);
    if(value<=price)continue;
    plan||=aiEconomyPlan(a);if(plan.critical)return false;
    if(!aiBuildingSustainable(a,s,p,'liman',plan)||this.resources.some(r=>A[r].net<0&&buildingOrderCost(a,p,producer[r])&&aiBuildingDelta(a,s,p,producer[r])[r]>0))continue;
    if(!queueBuilding(a,s,p,'liman'))continue;
    AIDiagnostics.note('trade-port-investment',a,b,'Bilinen hat · '+s.id+' → '+target);
    return true;
   }
  }
  return false;
 },
 aiTransitRequest(a,b,A,B,budget){
  if(!B||!a.ai||!b.ai||a.res.etk<80||!this.resources.some(r=>A[r].need>0&&B[r].export>=1))return false;
  const key='portTransit:'+b.id;
  if(a.aiTalk?.[key]?.until>G.day)return false;
  const owners=G.emps.filter(o=>o!==a&&o!==b&&!o.dead&&!o.wild&&!o.crisisSide&&a.contact[o.id]&&
    !this.portRight(o,a)&&!a.war[o.id]&&!diploBlocked(a,o)&&!tradeBlocked(a,o)&&
    tradeHubs(o).some(id=>this.identifiedPort(a,G.sys[id],o)));
  // TİCARET-AI.0: Transit İzni taşıyıcı başınadır (portRight(owner,carrier)). Çiftler yakından uzağa (aiPorts ile aynı sıra); bilinen
  // sahiplerin a'ya verebileceği bütün izinlerle bile ileri rota yoksa (yapısal liman boşluğu) çift tek rota bedeliyle elenir.
  // Geri yön (b → a) izinsiz açık değilse b de AYNI sahipten kendi Etki'siyle izin alır: yalnız AI sahip, iki teklif de önce sahibin
  // aiRespond önizlemesinden 'kabul' alırsa; insan / misafir sahibe iki yönlü istek gönderilmez.
  const pairs=tradeHubs(a).flatMap(source=>tradeHubs(b).map(target=>({source,target,d:dist(G.sys[source],G.sys[target])}))).sort((x,y)=>x.d-y.d||x.source-y.source||x.target-y.target);
  const reach=new Set(owners.map(o=>o.id+':'+a.id)),guestOf=id=>typeof __mpHumanVoter==='function'&&__mpHumanVoter(id);
  for(const {source,target} of pairs){
   if(budget.routes<2)return false;
   if(!this.identifiedPort(a,G.sys[target],b))continue;
   budget.routes--;if(!this.route(a,b,source,target,{grants:reach,avoidObserved:true}))continue;
   budget.routes--;const back=this.aiPortRoute(b,a,target,source);
   for(const owner of owners){
    const bNeeds=!back;
    if(bNeeds&&(owner.id===0||!owner.ai||guestOf(owner.id)||this.portRight(owner,b)||!b.contact[owner.id]||b.war[owner.id]||owner.war[b.id]||
       diploBlocked(b,owner)||tradeBlocked(b,owner)||b.res.etk<80||b.aiTalk?.['portTransit:'+a.id]?.until>G.day))continue;
    if(budget.routes<=0)return false;budget.routes--;
    const grants=new Set([owner.id+':'+a.id]);
    const path=this.route(a,b,source,target,{grants,avoidObserved:true});
    if(!path)continue;
    const distance=path.slice(1).reduce((n,id,i)=>n+dist(G.sys[path[i]],G.sys[id]),0);
    const terms=this.aiTerms(a,b,A,B,{source,target,distance});
    if(!terms)continue;
    // A paid grant must enable this actual load in both directions.
    if(budget.routes<3)return false;
    budget.routes-=3;
    if(this.route(a,b,source,target,{avoidObserved:true,volume:terms.give[0].v})||
       !this.route(a,b,source,target,{grants,avoidObserved:true,volume:terms.give[0].v})||
       !this.route(b,a,target,source,{grants:bNeeds?new Set([owner.id+':'+b.id]):undefined,avoidObserved:true,volume:terms.want[0].v}))continue;
    const payment=36,offer={from:a.id,to:owner.id,give:[{t:'res',r:'etk',v:payment}],want:[{t:'portTransit'}]};
    if(!dealQuote(offer).ok||a.res.etk-payment<40)continue;
    const backOffer=bNeeds?{from:b.id,to:owner.id,give:[{t:'res',r:'etk',v:payment}],want:[{t:'portTransit'}]}:null;
    if(backOffer&&(!dealQuote(backOffer).ok||b.res.etk-payment<40||!this.aiDealWould(a,owner,offer)||!this.aiDealWould(b,owner,backOffer)))continue;
    (a.aiTalk||={})[key]={until:G.day+180,reason:'Transit izni değerlendirildi'};
    if(backOffer)(b.aiTalk||={})['portTransit:'+a.id]={until:G.day+180,reason:'Transit izni değerlendirildi'};
    if(owner.id===0)return !!UI.aiOffer(offer);
    const guest=typeof __mpHumanVoter==='function'&&__mpHumanVoter(owner.id);
    if(!owner.ai&&!guest)return false;
    // TİCARET-AI.1: iki yönlü izin tek işlem: b'nin izni alınamazsa a'nın ödemesi ve izni de geri alınır (bekleme süreleri işlemden önce yazıldığı için kalır).
    const tx=backOffer?dealTxBegin():null;
    const result=aiNegotiate(a,owner,offer.give,offer.want,true);
    const pending=guest&&result.tur>0&&result.karar==='bekle';
    AIDiagnostics.note(result.uygulandi?'trade-transit-granted':pending?'trade-transit-pending':'trade-transit-refused',a,owner,'Kargo ortağı '+b.id+' · '+path.length+' sistem');
    if(backOffer){let r=null;try{if(result.uygulandi)r=aiNegotiate(b,owner,backOffer.give,backOffer.want,true);}catch(e){r=null;}
     if(!r?.uygulandi){if(result.uygulandi)dealTxRollback(tx);AIDiagnostics.note('trade-transit-refused',b,owner,'Kargo ortağı '+a.id+' · geri yön; iki yönlü izin geri alındı');return false;}
     AIDiagnostics.note('trade-transit-granted',b,owner,'Kargo ortağı '+a.id+' · geri yön');}
    return result.uygulandi||pending;
   }
  }
  // TİCARET-SON-EKSİKLER.0: tek AI sahiple iki yön açılamadıysa insan sahipli ara liman(lar) için çok taraflı onay talebi (yalnız insan aday varken).
  return this.aiTransitHuman(a,b,A,B,pairs);
 },
 // TİCARET-AI.0: aiNegotiate kabul yolunun salt okunur önizlemesi (aiRespond 'kabul' ya da tek tur karşı teklif aiCounterBudget tavanı içinde).
 aiDealWould(p,t,o){
  const r=aiRespond(t,o);if(r.v==='kabul')return true;
  if(r.v!=='karsi'||!Array.isArray(r.add)||!r.add.length||diploBlocked(p,t))return false;
  const k={from:o.from,to:o.to,give:o.give.concat(r.add),want:o.want.slice()};if(!dealQuote(k).ok)return false;
  const c=aiCounterBudget(p,t,o,r.add);return !(c.extraValue>c.cap);
 },
 /* TİCARET-SON-EKSİKLER.0: çok taraflı transit izni koordinatörü. Kapsam yalnız ticaret transit izinleri (portTransit) ve bunların
    Etki bedelleri; ikinci bir diplomasi / ticaret motoru değildir. Kayıt G.commerce.transit (yalnız kullanıldığında yazılır; eski kayıt
    ve hiç tetiklenmeyen dünya Save8 baytlarını değiştirmez). Her bacak {o: liman sahibi, c: taşıyıcı, pay: taşıyıcının ödeyeceği Etki}.
    İnsan taraflar (liman sahibi ya da ödeme yapacak taşıyıcı) yalnız KENDİ kararını verir; AI taraflar mevcut aiRespond / aiDealWould
    önizlemesiyle açılışta ve uygulamada yeniden değerlendirilir. Bütün onaylar gelmeden hiçbir izin ya da ödeme yazılmaz; son onayda
    dünya yeniden doğrulanır ve izinler (+ AI talebinde ilgili düzenli sözleşme) mevcut executeDeal / aiNegotiate yoluyla TEK işlemde
    (dealTxBegin / dealTxRollback) uygulanır. Durumlar: pending → committed | rejected | expired | cancelled | invalid. */
 transitLife:120,transitPay:36,transitLimit:64,transitPendingLimit:16,
 transitStates:{pending:'Onay bekliyor',committed:'Uygulandı',rejected:'Reddedildi',expired:'Süresi doldu',cancelled:'Geri çekildi',invalid:'Geçersizleşti'},
 human(e){return !!e&&(e.ai===false||typeof __mpHumanVoter==='function'&&!!__mpHumanVoter(e.id));},
 transitList(){return G.commerce?.transit||[];},
 transitGet(id){return this.transitList().find(t=>t.id===+id)||null;},
 transitParties(t){return [...new Set([t.a,t.b].concat(t.legs.flatMap(l=>[l.o,l.c])))].sort((x,y)=>x-y);},
 transitOffer(l,term){return {from:l.c,to:l.o,give:[{t:'res',r:'etk',v:l.pay}],want:[{t:'portTransit',...(term?{term}:{})}]};},
 transitCands(c,exclude){
  return G.emps.filter(o=>!exclude.includes(o.id)&&!o.dead&&!o.wild&&!o.crisisSide&&c.contact?.[o.id]&&o.contact?.[c.id]&&!this.portRight(o,c)&&
   !c.war[o.id]&&!o.war[c.id]&&!diploBlocked(c,o)&&!tradeBlocked(c,o)&&tradeHubs(o).some(id=>this.identifiedPort(c,G.sys[id],o)));
 },
 // İki yönlü (a → b ve b → a) rota için gereken en küçük izin kümesi: aday sahiplerin bütün izinleriyle rota yoksa null; varsa her
 // izin sırayla çıkarılır, iki yön hâlâ açıksa düşer (deterministik, kimlik sırası). İzinsiz açıksa boş liste.
 transitPlan(a,b,source,target,{volA=0,volB=0,cands=null,portal}={}){
  const ok=g=>!!this.route(a,b,source,target,{grants:g,volume:volA,portal})&&!!this.route(b,a,target,source,{grants:g,volume:volB,portal});
  if(ok(undefined))return {legs:[]};
  const [ca,cb]=cands||[this.transitCands(a,[a.id,b.id]),this.transitCands(b,[a.id,b.id])];
  const keys=ca.map(o=>o.id+':'+a.id).concat(cb.map(o=>o.id+':'+b.id));if(!keys.length)return null;
  const g=new Set(keys);if(!ok(g))return null;
  for(const k of keys){g.delete(k);if(!ok(g))g.add(k);}
  return {legs:[...g].map(k=>{const [o,c]=k.split(':').map(Number);return {o,c};})};
 },
 // Bacağın kullanıldığı liman (taşıyıcının izinli rotasındaki ilk durak); yalnız gösterim.
 transitVia(t,l){
  const a=G.emps[t.a],b=G.emps[t.b],g=new Set(t.legs.map(x=>x.o+':'+x.c)),[x,y,s,d]=l.c===t.a?[a,b,t.source,t.target]:[b,a,t.target,t.source];
  const path=this.route(x,y,s,d,{grants:g,volume:t.volumes?.[l.c===t.a?0:1]||0});if(!path)return null;
  const hit=this.stops(x,path,g).slice(1,-1).find(id=>G.sys[id].planets.some(p=>p.owner===l.o&&p.col?.b?.liman>0));return hit===undefined?null:hit;
 },
 transitAiWould(e,t){
  for(const l of t.legs)if(l.o===e.id){
   const offer=this.transitOffer(l,t.term);
   if(t.term){
    const reply=aiRespond(e,offer);
    if(reply.v!=='kabul')return e.name+': '+(reply.v==='karsi'?'Bu bedeli kabul etmedi; karşı teklif istiyor':reply.why||'Liman iznini vermiyor');
   }else if(!this.aiDealWould(G.emps[l.c],e,offer))return e.name+' liman iznini bu şartlarla vermiyor';
  }
  const pay=t.legs.filter(l=>l.c===e.id).reduce((n,l)=>n+l.pay,0);
  if(pay>0&&e.res.etk-pay<40)return e.name+' için Etki yetersiz';
  if(!t.renew&&pay>0&&e.id!==t.by&&this.pairGate(G.emps[t.a],G.emps[t.b]))return e.name+' bu ortakla genel ticaret anlaşmasında değil';
  return null;
 },
 // Uygulama anındaki yeniden doğrulama; gerekçe metni ya da null. Eski onay değişen koşulda hak yaratmaz.
 transitValid(t){
  const a=G.emps[t.a],b=G.emps[t.b];
  if(this.transitParties(t).some(id=>{const e=G.emps[id];return !e||e.dead||e.wild||e.crisisSide;}))return 'Taraflardan biri artık geçerli değil';
  const pg=this.pairGate(a,b,!!t.renew||(!t.term&&!t.terms));if(pg)return pg;
  if(!t.renew&&(!this.port(a,t.source)||!this.port(b,t.target)))return 'Çıkış veya varış limanı el değiştirdi';
  for(const l of t.legs){const o=G.emps[l.o],c=G.emps[l.c];
   if(o.war[c.id]||c.war[o.id])return o.name+' ile '+c.name+' savaşta';
   if(!o.contact?.[c.id]||!c.contact?.[o.id]||diploBlocked(o,c)||diploBlocked(c,o))return o.name+' ile '+c.name+' arasında diplomatik temas kapalı';
   if(tradeBlocked(o,c)||embargoOn(o,c.id)||embargoOn(c,o.id))return o.name+' ile '+c.name+' arasında ambargo';
   if(t.term&&l.s!==undefined&&!this.port(o,l.s))return 'Seçilen aktarma limanı el değiştirdi';}
  if(t.renew){
   if(b.portTransit?.[a.id]!==t.renew.end||!this.renewable(t.renew.end))return 'Mevcut iznin vadesi değişti veya doldu';
  }
  if(t.every!==undefined&&(!this.lineHasCapacity(a,t.source,t.target,t.volumes[0],t.every)||
   !this.lineHasCapacity(b,t.target,t.source,t.volumes[1],t.every)))return 'Aylık hat kapasitesi dolu';
  const fresh=this.transitRequired(t);
  if(!fresh)return 'Rota artık açılamıyor (liman, sahiplik, abluka ya da beş sıçrama sınırı değişti)';
  const have=new Set(t.legs.map(l=>l.o+':'+l.c));
  if(fresh.legs.some(l=>!have.has(l.o+':'+l.c)))return 'Koşullar değişti: onaylanmamış başka bir liman izni gerekiyor';
  const need=new Set(fresh.legs.map(l=>l.o+':'+l.c)),owed=new Map();
  for(const l of t.legs)if(need.has(l.o+':'+l.c)){const q=dealQuote(this.transitOffer(l,t.term));if(!q.valid)return (q.reasons[0]||'İzin maddesi geçersiz');owed.set(l.c,(owed.get(l.c)||0)+l.pay+(q.cost||0));}
  for(const [id,n] of owed)if(!(G.emps[id].res.etk>=n))return G.emps[id].name+' için Etki yetersiz ('+n+' ◈ gerekir)';
  for(const id of this.transitParties(t)){const e=G.emps[id];if(!this.human(e)){const w=this.transitAiWould(e,t);if(w)return w;}}
  return null;
 },
 transitRequired(t){
  if(t.renew)return {legs:t.legs};
  return this.transitPlan(G.emps[t.a],G.emps[t.b],t.source,t.target,
   {volA:t.volumes?.[0]??t.terms?.give?.[0]?.v??0,volB:t.volumes?.[1]??t.terms?.want?.[0]?.v??0});
 },
 renewable(end){return end!==PORT_TRANSIT_PERMANENT&&end>G.day&&end-G.day<=PORT_TRANSIT_RENEW;},
 transitText(t){return t.legs.map(l=>(G.emps[l.o]?.name||'?')+' → '+(G.emps[l.c]?.name||'?')+' ('+l.pay+' ◈)').join(', ');},
 transitTell(t,text,cls){const ids=this.transitParties(t).filter(id=>this.human(G.emps[id]));if(ids.length&&typeof transitNote==='function')transitNote(ids,text,cls,t.id);},
 transitOpen(by,a,b,source,target,legs,terms=null,options={}){
  const st=this.state(),list=this.transitList();
  if(!a||!b||a===b)return {ok:false,why:'Geçersiz ticaret ortağı'};
  if(!legs.length)return {ok:false,why:'Transit izni gerekmiyor; hat zaten açık'};
  if(options.term&&!portTransitTerm(options.term))return {ok:false,why:'Geçersiz ticari transit süresi'};
  if(options.term&&list.some(t=>t.st==='pending'&&t.legs.some(l=>legs.some(x=>x.o===l.o&&x.c===l.c))))
   return {ok:false,why:'Bu sahip ve taşıyıcı için bekleyen izin isteği var'};
  if(list.some(t=>t.st==='pending'&&(t.a===a.id&&t.b===b.id||t.a===b.id&&t.b===a.id)))return {ok:false,why:'Bu ortakla bekleyen transit talebi var'};
  if(list.filter(t=>t.st==='pending').length>=this.transitPendingLimit)return {ok:false,why:'Bekleyen transit talebi sınırı dolu'};
  const t={id:(st.nextTransit||1),by,a:a.id,b:b.id,source,target,legs:legs.map(l=>({o:l.o,c:l.c,pay:this.transitPay})),votes:{},born:G.day,until:G.day+this.transitLife,st:'pending',why:''};
  if(terms)t.terms={give:JSON.parse(JSON.stringify(terms.give)),want:JSON.parse(JSON.stringify(terms.want))};
  if(options.term)t.term=options.term;
  if(options.volumes){t.volumes=options.volumes.slice();t.every=options.every;}
  if(options.renew)t.renew={end:options.renew.end};
  if(!t.renew)for(const l of t.legs){const s=this.transitVia(t,l);if(s!==null)l.s=s;}
  for(const id of this.transitParties(t)){const e=G.emps[id];if(id===by)continue;if(this.human(e))t.votes[id]='pending';else{const w=this.transitAiWould(e,t);if(w)return {ok:false,why:w};}}
  const v=this.transitValid(t);if(v)return {ok:false,why:v};
  if(!st.transit){st.transit=[];}st.nextTransit=t.id+1;st.transit.push(t);this.transitTrim();
  if(!Object.values(t.votes).includes('pending'))return {...this.transitCommit(t),id:t.id};
  this.transitTell(t,'⚓ Transit izni talebi #'+t.id+' — '+(G.emps[by]?.name||'?')+': '+this.transitText(t)+' · son gün '+Math.floor(t.until),'sci');
  return {ok:true,st:'pending',id:t.id};
 },
 transitClose(t,st,why){t.st=st;t.why=String(why||'').slice(0,200);t.done=G.day;this.transitTell(t,'⚓ Transit talebi #'+t.id+' '+this.transitStates[st].toLowerCase()+(t.why?' — '+t.why:''),st==='committed'?'win':'war');return t;},
 transitVote(e,id,yes){
  const t=this.transitGet(id);if(!e||!t)return {ok:false,why:'Transit talebi bulunamadı'};
  if(t.st!=='pending')return {ok:false,why:'Talep sonuçlandı: '+this.transitStates[t.st],terminal:true};
  if(G.day>=t.until){this.transitClose(t,'expired','Onay süresi doldu');return {ok:false,why:'Talebin süresi doldu',terminal:true};}
  if(t.votes[e.id]!=='pending')return {ok:false,why:t.votes[e.id]?'Bu talepte kararın zaten kayıtlı':'Bu talepte karar yetkin yok'};
  if(!yes){t.votes[e.id]='no';this.transitClose(t,'rejected',e.name+' reddetti');return {ok:true,st:'rejected'};}
  const v=this.transitValid(t);if(v){this.transitClose(t,'invalid',v);return {ok:false,why:v,terminal:true};}
  t.votes[e.id]='yes';
  if(Object.values(t.votes).includes('pending')){this.transitTell(t,'⚓ Transit talebi #'+t.id+': '+e.name+' onayladı; diğer onaylar bekleniyor','sci');return {ok:true,st:'pending'};}
  return this.transitCommit(t);
 },
 transitCancel(e,id){const t=this.transitGet(id);if(!e||!t||t.st!=='pending'||t.by!==e.id)return {ok:false,why:'Geri çekilebilecek talep yok'};this.transitClose(t,'cancelled',e.name+' talebi geri çekti');return {ok:true,st:'cancelled'};},
 transitCommit(t){
  const v=this.transitValid(t);if(v){this.transitClose(t,'invalid',v);return {ok:false,why:v,terminal:true};}
  const a=G.emps[t.a],b=G.emps[t.b],need=new Set((this.transitRequired(t)?.legs||[]).map(l=>l.o+':'+l.c));
  const tx=dealTxBegin();let why=null;
  try{
   for(const l of t.legs){if(!need.has(l.o+':'+l.c)){l.skip=1;continue;}const offer=this.transitOffer(l,t.term);if(!executeDeal(offer)){why=dealQuote(offer).reasons?.[0]||'Liman izni uygulanamadı';break;}}
   if(!why&&t.terms){const r=aiNegotiate(a,b,t.terms.give,t.terms.want,true);if(!r?.uygulandi)why='Ticaret ortağı düzenli sözleşmeyi artık kabul etmiyor';}
  }catch(err){why='İşlem uygulanamadı';}
  if(why){dealTxRollback(tx);this.memoReset();this.transitClose(t,'invalid',why);return {ok:false,why,terminal:true};}
  this.memoReset();this.transitClose(t,'committed',this.transitText(t));
  return {ok:true,st:'committed'};
 },
 transitTrim(){const st=this.state();if(!st.transit)return;const done=st.transit.filter(t=>t.st!=='pending');if(st.transit.length>this.transitLimit){const drop=new Set(done.slice(0,st.transit.length-this.transitLimit).map(t=>t.id));st.transit=st.transit.filter(t=>!drop.has(t.id));}},
 transitSweep(){for(const t of this.transitList())if(t.st==='pending'){if(G.day>=t.until)this.transitClose(t,'expired','Onay süresi doldu');else if(this.transitParties(t).some(id=>G.emps[id]?.dead))this.transitClose(t,'cancelled','Taraflardan biri yok oldu');}},
 // İnsan oyuncunun (SP / MP) kendi taşıyıcısı ve ortağı için koridor talebi.
 transitAsk(e,o,source,target,options){
  if(!e||!o||e===o||!this.human(e))return {ok:false,why:'Talep yalnız oyuncu devletten gönderilebilir'};
  if(options){
   const {term,volA,volB,stamp,every=30}=options;
   if(!portTransitTerm(term)||!this.previewVolumes(volA,volB)||!this.previewInterval(every))return {ok:false,why:'Geçersiz süre veya sefer miktarı'};
   const quote=this.preview(e,o,source,target,volA,volB,every);
   if(quote.code!=='permitNeeded')return {ok:false,why:quote.why};
   if(quote.stamp!==stamp)return {ok:false,why:'Gereken izinler değişti; önizlemeyi yeniden aç'};
   return this.transitOpen(e.id,e,o,source,target,quote.missingPermitOwners,null,{term,volumes:[volA,volB],every});
  }
  const pg=this.pairGate(e,o,true);if(pg)return {ok:false,why:pg};
  if(!this.port(e,source)||!this.port(o,target)||!this.identifiedPort(e,G.sys[target],o))return {ok:false,why:'Çıkış veya varış limanı geçerli değil'};
  const plan=this.transitPlan(e,o,source,target);if(!plan)return {ok:false,why:'Bilinen limanlarla iki yönde beş sıçrama içinde izinli rota bulunamadı'};
  return this.transitOpen(e.id,e,o,source,target,plan.legs);
 },
 previewInterval(n){return Number.isInteger(n)&&n>=30&&n<=180;},
 previewVolumes(...amounts){return amounts.every(v=>Number.isFinite(v)&&v>=0&&v<=1000);},
 renewPermits(e,owners,term){
  if(!this.human(e)||!portTransitTerm(term)||!Array.isArray(owners)||owners.length<1||owners.length>16||
     new Set(owners).size!==owners.length||owners.some(id=>!Number.isInteger(id)||id===e.id||!e.contact?.[id]||!G.emps[id]?.contact?.[e.id]))
   return {ok:false,why:'Geçersiz yenileme seçimi'};
  const results=owners.map(id=>{
   const o=G.emps[id],end=o.portTransit?.[e.id];
   const result=this.renewable(end)?
    this.transitOpen(e.id,e,o,null,null,[{o:id,c:e.id}],null,{term,renew:{end}}):
    {ok:false,why:'Geçerli izin son 60 gününde olmalı'};
   return {owner:id,...result};
  });
  return {ok:true,results};
 },
 // AI: en yakın iki liman çifti için insan sahipli (bir ya da birden çok) ara liman gerektiren iki yönlü koridor talebi.
 aiTransitHuman(a,b,A,B,pairs){
  const key='transitTx:'+b.id;
  if(a.aiTalk?.[key]?.until>G.day||b.res.etk<80||this.transitList().some(t=>t.st==='pending'&&(t.a===a.id||t.b===a.id)))return false;
  if(!G.emps.some(o=>o!==a&&o!==b&&!o.dead&&this.human(o)&&(a.contact[o.id]||b.contact[o.id])))return false;
  const ex=[a.id,b.id],ca=this.transitCands(a,ex),cb=this.transitCands(b,ex);
  if(!ca.concat(cb).some(o=>this.human(o)))return false;
  for(const {source,target} of pairs.slice(0,2)){
   if(!this.identifiedPort(a,G.sys[target],b)||!this.identifiedPort(b,G.sys[source],a))continue;
   const plan=this.transitPlan(a,b,source,target,{cands:[ca,cb]});
   if(!plan||!plan.legs.length||!plan.legs.some(l=>this.human(G.emps[l.o])))continue;
   const g=new Set(plan.legs.map(l=>l.o+':'+l.c)),path=this.route(a,b,source,target,{grants:g,avoidObserved:true});if(!path)continue;
   const distance=path.slice(1).reduce((n,id,i)=>n+dist(G.sys[path[i]],G.sys[id]),0),terms=this.aiTerms(a,b,A,B,{source,target,distance});
   if(!terms||!this.route(a,b,source,target,{grants:g,avoidObserved:true,volume:terms.give[0].v})||!this.route(b,a,target,source,{grants:g,avoidObserved:true,volume:terms.want[0].v}))continue;
   (a.aiTalk||={})[key]={until:G.day+180,reason:'Çok taraflı transit talebi'};
   const r=this.transitOpen(a.id,a,b,source,target,plan.legs,terms);
   AIDiagnostics.note(r.ok?'trade-transit-human':'trade-transit-refused',a,b,r.why||('talep #'+r.id));
   return !!r.ok;
  }
  return false;
 },
 // TİCARET-SON-EKSİKLER.0: AI taşıyıcı, aktif sözleşmesinin kullandığı izin bitmeden (son 60 gün) mevcut teklif yoluyla yenileme ister.
 // Sahibin kararı değişmez (AI: aiRespond; insan: gelen kutusu / MP bekleyen teklif). 30 gün bekleme; Etki ya da kullanım yoksa istemez.
 aiPermitRenew(c){
  for(const o of G.emps){const end=o.portTransit?.[c.id];if(o===c||o.dead||end===PORT_TRANSIT_PERMANENT||!(end>G.day)||end-G.day>PORT_TRANSIT_RENEW)continue;
   if(this.pactRight(o,c))continue;   /* TİCARET-ACİL-EKSİKLER.0: pakt sürdükçe ticari transit zaten açık; 36 ◈ yenileme istenmez */
   const key='portRenew:'+o.id;if(c.aiTalk?.[key]?.until>G.day||c.res.etk-this.transitPay<40||!this.permitUsers(o,c).length)continue;
   const offer={from:c.id,to:o.id,give:[{t:'res',r:'etk',v:this.transitPay}],want:[{t:'portTransit'}]};if(!dealQuote(offer).ok)continue;
   (c.aiTalk||={})[key]={until:G.day+30,reason:'Liman izni yenileme'};
   if(o.ai&&!(typeof __mpHumanVoter==='function'&&__mpHumanVoter(o.id))&&!this.aiDealWould(c,o,offer)){AIDiagnostics.note('trade-transit-refused',c,o,'Yenileme önizlemesi');continue;}   // boşa ret kaydı yok
   if(o.id===0){const sent=!!UI.aiOffer(offer);AIDiagnostics.note(sent?'trade-transit-pending':'trade-transit-refused',c,o,'Yenileme');continue;}
   const guest=typeof __mpHumanVoter==='function'&&__mpHumanVoter(o.id);if(!o.ai&&!guest)continue;
   const r=aiNegotiate(c,o,offer.give,offer.want,true);
   AIDiagnostics.note(r.uygulandi?'trade-transit-renewed':guest&&r.karar==='bekle'?'trade-transit-pending':'trade-transit-refused',c,o,'Yenileme');
  }
 },
 memoReset(){if(this._tickMemo)this._tickMemo={relay:new Map(),edge:new Map()};},
 // TİCARET-SON-EKSİKLER.0: insan tarafı olan liman izinleri için bitişten 60 / 30 gün önce ve bitişte tek uyarı. Eşik geçişi tick'ler
 // arasında bir kez yakalanır (kayda alan yazılmaz); kayıt yüklemesi başlangıcı sıfırlar, geçmiş eşikler uydurulmaz.
 permitWarnAt:[60,30,0],
 permitUsers(o,c){
  const out=[];for(const k of this.state().contracts){if(this.closed(k)||![k.a,k.b].includes(c.id))continue;
   for(const l of k.legs){if(l.e!==c.id)continue;const partner=G.emps[l.to],g=new Set([o.id+':'+c.id]),path=partner&&this.route(c,partner,l.source,l.target,{grants:g});
    if(path&&this.stops(c,path,g).slice(1,-1).some(id=>G.sys[id].planets.some(p=>p.owner===o.id&&p.col?.b?.liman>0))){out.push(k.id);break;}}}
  return out;
 },
 permitWarn(){
  const d0=this._warnDay;this._warnDay=G.day;if(d0===undefined||!(G.day>d0))return;
  for(const o of G.emps){const g=o.portTransit;if(!g||o.dead)continue;
   for(const [cid,end] of Object.entries(g)){const c=G.emps[cid];if(!c||c.dead||!Number.isFinite(end)||end===PORT_TRANSIT_PERMANENT)continue;const ho=this.human(o),hc=this.human(c);if(!ho&&!hc)continue;
    const th=this.permitWarnAt.find(n=>end-n>d0&&end-n<=G.day);if(th===undefined)continue;
    const when=(th>0?th+' gün sonra (gün '+Math.floor(end)+') bitiyor':'süresi doldu')+(this.pactRight(o,c)?' · ticaret anlaşması sürdükçe ticari transit yine açık':'');
    if(hc){const used=this.permitUsers(o,c);if(typeof transitNote==='function')transitNote([c.id],'⚓ '+o.name+' liman transit iznin '+when+(used.length?' · etkilenen sözleşme '+used.map(id=>'#'+id).join(', '):'')+(th>0?' · yenilemek için müzakere masasından izni yeniden iste':''),th>0?'sci':'war',0);}
    if(ho&&typeof transitNote==='function')transitNote([o.id],'⚓ '+c.name+' için verdiğin liman transit izni '+when,'sci',0);}}
 },
 aiValue(e,n){return evalOffer({...e},n);},
 aiTerms(a,b,A,B,ports){
  let best=null;const scan={pairs:0,ratios:0,amounts:0};this._aiTermsScan=scan;
  const exports=this.resources.filter(r=>A[r].export>=1).sort((x,y)=>B[y].need-B[x].need||A[y].export-A[x].export);
  const imports=this.resources.filter(r=>B[r].export>=1).sort((x,y)=>A[y].need-A[x].need||B[y].export-B[x].export);
  const valuation=new Map(),cap=Math.min(routeVolume(a,ports.source,ports.target),routeVolume(b,ports.target,ports.source));
  // Freight value is linear in quantity. Reuse canonical one-unit evaluations
  // for each resource/direction/period inside this one decision only. All
  // politics, memory, envoy and strategic multipliers still come from aiValue.
  const units=every=>{
   if(valuation.has(every))return valuation.get(every);
   const buyer={},seller={};let hardLock=false;
   for(let i=0;i<this.resources.length;i++){
    const r=this.resources[i],q=this.resources[(i+1)%this.resources.length];
    const n={from:a.id,to:b.id,give:[{t:'freight',r,v:1,source:ports.source,target:ports.target,every,months:12}],want:[{t:'freight',r:q,v:1,source:ports.target,target:ports.source,every,months:12}]};
    const B=this.aiValue(b,n),A=this.aiValue(a,{from:b.id,to:a.id,give:n.want,want:n.give});hardLock=hardLock||B.hardLock||A.hardLock;
    (buyer[r]||(buyer[r]={})).gain=B.gain;(buyer[q]||(buyer[q]={})).cost=B.cost;
    (seller[q]||(seller[q]={})).gain=A.gain;(seller[r]||(seller[r]={})).cost=A.cost;
   }
   const row={buyer,seller,hardLock};valuation.set(every,row);return row;
  };
  for(const r of exports)for(const q of imports){
   if(r===q||A[q].need<=0&&B[r].need<=0)continue;
   scan.pairs++;
   const travel=ports.distance??dist(G.sys[ports.source],G.sys[ports.target]),period=Math.min(180,Math.max(30,Math.ceil((travel/this.speed+this.prepareDays*2)/30)*30));
   for(const every of [...new Set([period,Math.min(180,period*2)])]){
    const make=(v,w)=>({from:a.id,to:b.id,give:[{t:'freight',r,v,source:ports.source,target:ports.target,every,months:12}],want:[{t:'freight',r:q,v:w,source:ports.target,target:ports.source,every,months:12}]});
    const values=units(every),buyer={gain:values.buyer[r].gain,cost:values.buyer[q].cost,hardLock:values.hardLock},seller={gain:values.seller[q].gain,cost:values.seller[r].cost,hardLock:values.hardLock};
    if(buyer.hardLock||seller.hardLock||buyer.cost<=0||seller.gain<=0)continue;
    const low=seller.cost/seller.gain*1.04,high=buyer.gain/buyer.cost*.96;if(low>=high)continue;scan.ratios++;
    const ratio=Math.sqrt(low*high),X=this.aiShipmentCap(A,B,r,q,every,ratio),
     maxA=Math.min(X,cap,A[r].export*every/30,A[r].stock-A[r].reserve),maxB=Math.min(X>16?Math.max(16,X*ratio):16,cap,B[q].export*every/30,B[q].stock-B[q].reserve);
    const amount=Math.floor(Math.min(maxA,maxB/ratio)*10)/10,payment=Math.floor(amount*ratio*10)/10;if(amount<1||payment<1)continue;scan.amounts++;
    const n=make(amount,payment);
    if(buyer.gain*amount-buyer.cost*payment<=0||seller.gain*payment-seller.cost*amount<=0)continue;
    const score=(Math.min(amount,B[r].need*every/30)+Math.min(payment,A[q].need*every/30))*30/every;
    if(!best||score>best.score)best={n,score};
   }
  }
  if(!best)return null;
  const n=best.n,receiver=this.aiValue(b,n),owner=this.aiValue(a,{from:b.id,to:a.id,give:n.want,want:n.give});
  return receiver.net>0&&owner.net>0?n:null;
 },
 /* SAHA-MATERYAL-KABUL2: AI–AI düzenli sözleşmede sefer tavanı. Sabit 16, hattın / fazlanın / rezervin izin verdiği gerçek açığı kesiyordu.
    Tavan yalnız karşılanmamış ihtiyaç (gelen sözleşme kargosu düşülmüş) 16'yı aşınca büyür; hat kapasitesi, ihraç payı, stok − rezerv, enerji
    freni ve aylık sözleşme sınırları aynen kesmeye devam eder. */
 aiShipmentCap(A,B,r,q,every,ratio){
  const unmet=(S,k)=>{const x=S[k].need-(S[k].incoming||0);return Number.isFinite(x)&&x>0?x:0;};
  const need=Math.max(unmet(B,r),unmet(A,q)/ratio)*every/30;
  return Math.min(96,Math.max(16,Math.ceil(need*1.25)));
 },
 aiPlayerTerms(a,A,ports,b=G.p){
  // No reading player stocks/net to infer a hidden need. The player alone decides.
  const r=this.resources.filter(r=>A[r].export>=2).sort((x,y)=>A[y].export-A[x].export)[0];
  const q=this.resources.filter(q=>q!==r&&A[q].need>0).sort((x,y)=>A[y].need-A[x].need)[0];if(!r||!q)return null;
  const cap=Math.min(routeVolume(a,ports.source,ports.target),routeVolume(b,ports.target,ports.source)),v=Math.floor(Math.min(8,cap,A[r].export)),w=Math.min(6,cap,v);
  if(v<1||w<1)return null;const n={from:a.id,to:b.id,give:[{t:'freight',r,v,source:ports.source,target:ports.target,every:30,months:12}],want:[{t:'freight',r:q,v:w,source:ports.target,target:ports.source,every:30,months:12}]};
  return this.aiValue(a,{from:b.id,to:a.id,give:n.want,want:n.give}).net>0?n:null;
 },
 aiHumanOffer(a,b,offer){
  if(b.id===0)return UI.aiOffer(offer);
  return aiNegotiate(a,b,offer.give,offer.want,true).tur===1;
 },
 aiStrategicTrade(buyer,budget){
  if(!aiStrategicEconomyReady(buyer)||buyer.res.etk<160||!tradeHubs(buyer).length)return false;
  return aiMaterialMemo(()=>this.aiStrategicTrade0(buyer,budget));   /* UZAY-ALTYAPI.0 A1: salt okunur ön değerlendirme not defteri */
 },
 /* UZAY-ALTYAPI.0 A1: aiStrategicTrade0 satıcı döngüsünün deneme koşulu (bekleme, satıcı limanı, rota bütçesi); salt okunur. */
 aiStrategicTry(buyer,seller,key,budget){
  if(buyer.aiTalk?.['strategic:'+seller.id+':'+key]?.until>G.day)return false;
  const near=this.strategicNear;
  return !!tradeHubs(seller).length&&budget.routes>=6*Math.min(near,tradeHubs(buyer).length)*Math.min(near,tradeHubs(seller).length)+6;
 },
 aiStrategicTrade0(buyer,budget){
  for(const key of STRATEGIC_IDS){
   const material=STRATEGIC[key],qty=aiStrategicNeed(buyer,key);aiMaterialMemoFresh();
   /* UZAY-ALTYAPI.0 A1: denenecek satıcı yoksa (tedarikçi yok ya da ilk üçünün hepsi bekleme / limansız / rota bütçesi dışı) bu
      anahtarın turu hiçbir şey yazmadan biter (proje değerlendirmesi saf, state() kurulu, tedarikçi araması önbellekli görünümle
      yan etkisiz, atlanan satıcı bütçeyi değiştirmez); aynı sonuç pahalı aiMaterialProject(…,replace) olmadan. */
   if(qty&&material.sites&&buyer.techs[material.apply]&&G.commerce&&aiViewCached(buyer)&&
      !aiStrategicSuppliers(buyer,key).slice(0,3).some(seller=>this.aiStrategicTry(buyer,seller,key,budget)))continue;
   if(!qty||!buyer.techs[material.apply]||material.sites&&(!aiMaterialProject(buyer,key,strategicWorldV2()?2:false,strategicWorldV2())||aiMaterialOrbitInUse(buyer,key))||aiStrategicSites(buyer,key).some(x=>x.p.col.b[material.mine]||x.p.col.q?.some(q=>q.key===material.mine&&!q.dem)))continue;
   if(!G.commerce)aiMaterialMemoEnd();   /* UZAY-ALTYAPI.0 A1: ticaret durumu kurulursa not defteri kapanır */
   const st=this.state();
   if(st.convoys.some(v=>v.to===buyer.id&&v.r===key&&!this.terminal(v))||
      st.contracts.some(c=>!this.closed(c)&&c.legs.some(l=>l.to===buyer.id&&l.r===key)))continue;
   for(const seller of aiStrategicSuppliers(buyer,key).slice(0,3)){
    const wait='strategic:'+seller.id+':'+key;
    if(buyer.aiTalk?.[wait]?.until>G.day)continue;
    /* STRATEJİK-TALEP.1: önizleme her yanda en yakın STRATEGIC_NEAR liman çiftini rotalar (500 sistemde 9×7 limanlı çift 384 çağrı
       tahminiyle aylık 96'lık bütçeye hiç sığmıyordu); bağlayıcı sözleşme dealQuote / executeDeal'de tüm çiftlerle yeniden planlanır. */
    const near=this.strategicNear,calls=6*Math.min(near,tradeHubs(buyer).length)*Math.min(near,tradeHubs(seller).length)+6;
    if(!tradeHubs(seller).length||budget.routes<calls)continue;
    aiMaterialMemoEnd();   /* UZAY-ALTYAPI.0 A1: satıcı denemesi dünyayı değiştirebilir (aiTalk, sözleşme); sonraki anahtar boş defterle */
    budget.routes-=calls;
    const give=[{t:'res',r:'etk',v:qty*20}],want=[{t:'cargo',r:key,v:qty}];
    const plan=this.freightPlan({from:buyer.id,to:seller.id,give,want},{proposal:true,near});
    const l=plan.legs?.[0];
    if(!l){(buyer.aiTalk||={})[wait]={until:G.day+120};continue;}
    const path=this.route(seller,buyer,l.source,l.target,{avoidObserved:true,volume:qty,extended:!!l.extended});
    const eta=path?this.pathDays(seller,path,l.por,2*this.prepareDays):Infinity;
    const value=this.aiValue(buyer,{from:seller.id,to:buyer.id,give:want,want:give});
    if(eta>150||value.hardLock||value.net*(1-eta/400)<12)continue;
    const result=aiNegotiate(buyer,seller,give,want,true);
    (buyer.aiTalk||={})[wait]={until:G.day+120};
    if(result.uygulandi){AIDiagnostics.note('trade-strategic-signed',buyer,seller,JSON.stringify({key,qty,price:give[0].v,eta,hops:path.length-1,fuel:l.fuel||0}));return true;}
   }
  }
  return false;
 },
 /* STRATEJİK-TALEP.1: satıcının meşru ticari ilanı. Satıcı AI yalnız KENDİ fazlasını (uygulama teknolojisi varsa bir siparişi
    kendine ayırır) temaslı, ticaret anlaşmalı (pairGate açık) ve limanlı AI ortaklarına duyurur. Stok miktarı, tesis ya da üretim
    verisi gitmez; yalnız satıcının limanını zaten tanıyan (identifiedPort) alıcıya; alıcıda aiTalk içinde 180 gün geçerli kayıt kalır (misafir aynası aiTalk'ı ayıklar). İnsana ilan yok: insanın
    yolu aiStrategicPlayerOffer + kendi onayı. Rota hesabı yok; RNG yok. */
 aiStrategicAnnounce(seller){
  if(!aiStrategicEconomyReady(seller)||!tradeHubs(seller).length)return 0;
  return aiWithPreservedPowerCache(()=>this.aiStrategicAnnounce0(seller));   /* identifiedPort → aiView: Save8 güç önbelleği değişmez */
 },
 aiStrategicAnnounce0(seller){
  let told=0;
  for(const key of STRATEGIC_IDS){
   const order=strategicBatch(key),keep=seller.techs[STRATEGIC[key].apply]?order:0,out='strategic-ilan-out:'+key;
   if((seller.res[key]||0)<order+keep||seller.aiTalk?.[out]?.until>G.day)continue;
   let n=0;
   for(const b of G.emps){
    if(b===seller||!b.ai||b.id===0||b.dead||b.wild||b.crisisSide||!seller.contact[b.id]||!b.contact[seller.id]||this.pairGate(seller,b)||!tradeHubs(b).length||
     !tradeHubs(seller).some(id=>this.identifiedPort(b,G.sys[id],seller)))continue;   /* alıcı satıcının limanını tanımıyorsa ilan işe yaramaz */
    (b.aiTalk||={})['strategic-ilan:'+seller.id+':'+key]={until:G.day+180};n++;
   }
   if(n){(seller.aiTalk||={})[out]={until:G.day+90};told+=n;}   /* alıcısız ayda kayıt izi yok */
  }
  return told;
 },
 aiStrategicPlayerOffer(seller,budget){
  if(!aiStrategicEconomyReady(seller)||!tradeHubs(seller).length)return false;
  const key=STRATEGIC_IDS.find(k=>seller.res[k]>=2*strategicBatch(k));
  if(!key)return false;
  for(const human of G.emps){
   if(human.ai||human.dead||(human.id!==0&&(typeof __mpHumanVoter!=='function'||!__mpHumanVoter(human.id)))||this.pairGate(seller,human))continue;
   const wait='strategic-human:'+human.id+':'+key;
   if(seller.aiTalk?.[wait]?.until>G.day||!tradeHubs(human).length)continue;
   const cost=6*tradeHubs(seller).length*tradeHubs(human).length+6;
   if(budget.routes<cost)continue;
   budget.routes-=cost;
   const qty=strategicBatch(key),give=[{t:'cargo',r:key,v:qty}],want=[{t:'res',r:'etk',v:qty*20}];
   // This proposal leaves the human's funds, research and consent to the normal offer path.
   (seller.aiTalk||={})[wait]={until:G.day+360};
   return !!this.aiHumanOffer(seller,human,{from:seller.id,to:human.id,give,want});
  }
  return false;
 },
 aiTick(){
  const signature=this.aiRouteSignature(),old=this._aiRouteMemo;
  if(!old||old.world!==G.sys||old.signature!==signature)this._aiRouteMemo={world:G.sys,signature,paths:new Map()};
  this._aiRouteScope=this._aiRouteMemo;this._aiHazardScope=new Map();
  try{return this.aiOpportunityTick();}finally{this._aiRouteScope=null;this._aiHazardScope=null;}
 },
 aiPartnerOffers(a,partners,balances,budget){
  const A=balances.get(a.id),quotes=new Map();
  if(!A||!this.resources.some(r=>A[r].need>0)||!tradeHubs(a).length)return quotes;
  // Only compare competing solvent offers. The other trader supplies its own export assessment.
  const peers=partners.filter(b=>b.ai&&b.id>a.id&&balances.has(b.id)&&a.pact?.[b.id]&&!this.pairGate(a,b)&&
    this.resources.some(r=>A[r].export>=1&&balances.get(b.id)[r].need>0||balances.get(b.id)[r].export>=1&&A[r].need>0)&&
    tradeHubs(b).length&&!(a.aiTalk?.['commerce:'+b.id]?.until>G.day));
  if(peers.length<2)return quotes;
  for(const b of peers.slice(0,4)){
   if(budget.routes<2)break;
   const ports=this.aiPorts(a,b,budget);if(!ports)continue;
   const terms=this.aiTerms(a,b,A,balances.get(b.id),ports);
   if(!terms||!dealQuote(terms).ok)continue;
   const score=this.aiValue(a,{from:b.id,to:a.id,give:terms.want,want:terms.give}).net/
    (terms.give[0].every+ports.distance/this.speed);
   if(score>0)quotes.set(b.id,{score,ports,terms});
  }
  return quotes;
 },
 aiOpportunityTick(){
  this.boardAiSchedule();
  const st=this.state(),month=Math.floor(G.day/30),budget={routes:96};let created=0;
  const normal=e=>e&&!e.dead&&!e.wild&&!e.crisisSide;
  const balances=new Map(G.emps.filter(e=>normal(e)&&e.ai&&e.id!==0).map(e=>[e.id,this.aiBalance(e)]));
  for(const a of G.emps){if(!normal(a)||!a.ai||a.id===0||st.aiAt[a.id]===month)continue;st.aiAt[a.id]=month;
   for(const c of st.contracts)if(!c.once&&[c.a,c.b].includes(a.id)&&!this.closed(c)){
    const leg=c.legs.find(l=>l.e===a.id),row=balances.get(a.id)[leg.r];
    if(c.cycle>0&&(Object.values(c.lost).reduce((x,y)=>x+y,0)>Object.values(c.delivered).reduce((x,y)=>x+y,0)+20||row&&row.net<0&&row.stock<row.reserve)){
     this.cancel(c.id,a);AIDiagnostics.note('trade-review-cancel',a,null,'Loss or outgoing reserve pressure; existing cargo remains physical');
    }
   }
   this.aiPermitRenew(a);   // TİCARET-SON-EKSİKLER.0
   if(G.cfg.strategic)this.aiStrategicAnnounce(a);   // STRATEJİK-TALEP.1
   if(created>=4)break;
   if(G.cfg.strategic&&(this.aiStrategicTrade(a,budget)||this.aiStrategicPlayerOffer(a,budget))){created++;continue;}
   const partners=G.emps.slice().sort((x,y)=>Number(x.id===0||!x.ai)-Number(y.id===0||!y.ai)||x.id-y.id);
   const offers=this.aiPartnerOffers(a,partners,balances,budget);
   if(offers.size)partners.sort((x,y)=>(offers.get(y.id)?.score||0)-(offers.get(x.id)?.score||0));
   for(const b of partners){
    const human=b.id===0||!b.ai;
    if(!normal(b)||b===a||!human&&a.id>b.id)continue;
    if(human&&b.id!==0&&(typeof __mpHumanVoter!=='function'||!__mpHumanVoter(b.id)))continue;
    const note=(code,why)=>AIDiagnostics.note(code,a,b,why);
    if(!a.contact[b.id]||!b.contact[a.id]){note('trade-no-contact');continue;}
    const existing=st.contracts.filter(c=>!this.closed(c)&&[c.a,c.b].includes(a.id)&&[c.a,c.b].includes(b.id));
    if(existing.length){
     /* AI-AMBARGO-DENGE.0: ambargo / savaş paktı iki yönde kırınca eski düzenli sözleşme 'blocked' kalır ve bu tur pakt teklifine hiç
        ulaşmadan 'trade-existing' ile atlanıyordu. İki yönün bayrağı temizse (kaçakçılık istisnası DEĞİL), tek eksik genel ticaret
        anlaşmasıysa ve sözleşmelerin hepsi engelliyse normal pakt müzakeresi (aiNegotiate / insanda gelen kutusu teklifi) açılır;
        kabul yine karşı tarafın kararıdır, insan adına onay yok. Sözleşme pakt dönünce mevcut kurallarla (10 günlük denetim) canlanır. */
     const revive=existing.every(c=>c.status==='blocked')&&!(a.embargo?.[b.id]||b.embargo?.[a.id])&&this.pairGate(a,b)==='Genel ticaret anlaşması yok'&&!(a.aiTalk?.['commerce:'+b.id]?.until>G.day);
     if(!revive){note('trade-existing');continue;}
     const cool=(reason,days=120)=>{(a.aiTalk||(a.aiTalk={}))['commerce:'+b.id]={until:G.day+days,reason};note(reason);};
     if(!canPact(a,b)){cool('trade-pact-unavailable');continue;}
     const terms=aiProposeTerms(a,b,'pact');
     if(human){if(this.aiHumanOffer(a,b,{from:a.id,to:b.id,...terms}))created++;cool('trade-existing-pact-player-pending',180);}
     else{const result=aiNegotiate(a,b,terms.give,terms.want,true);if(result.uygulandi)created++;cool(result.uygulandi?'trade-existing-pact-agreed':'trade-existing-pact-rejected');}
     break;
    }
    const political=this.pairGate(a,b);if(political&&political!=='Genel ticaret anlaşması yok'){note('trade-political',political);continue;}
    const wait=a.aiTalk?.['commerce:'+b.id];if(wait?.until>G.day){note('trade-cooldown',wait.reason);continue;}
    const A=balances.get(a.id),B=balances.get(b.id);
    if(!tradeHubs(a).length||!tradeHubs(b).length){
     if(!political&&b.ai&&this.aiPortInvestment(a,b,A,B,budget)){created++;break;}
     note('trade-no-port');continue;
    }
    if(!human&&!this.resources.some(r=>A[r].export>=1&&B[r].need>0||B[r].export>=1&&A[r].need>0)){note('trade-no-supply-demand');continue;}
    let ports=offers.get(b.id)?.ports||this.aiPorts(a,b,budget);if(!ports){if(!political&&b.ai&&(this.aiTransitRequest(a,b,A,B,budget)||this.aiPortInvestment(a,b,A,B,budget))){created++;break;}note(budget.lastScan?.exhausted?'trade-route-budget':budget.lastScan?.limited?'trade-route-not-exhausted':'trade-no-safe-route',JSON.stringify(budget.lastScan));continue;}
    let n=offers.get(b.id)?.terms||(human?this.aiPlayerTerms(a,A,ports,b):this.aiTerms(a,b,A,B,ports));
    if(!n&&!political){const alt=this.aiAltPorts(a,b,A,B,ports,budget);if(alt){ports=alt.ports;n=alt.terms;}}
    const cool=(reason,days=120)=>{(a.aiTalk||(a.aiTalk={}))['commerce:'+b.id]={until:G.day+days,reason};note(reason);};
    if(!n){const scan=this._aiTermsScan;cool(human?'trade-player-no-supply':!scan?.pairs?'trade-no-barter-candidates':!scan.ratios?'trade-no-fair-ratio':!scan.amounts?'trade-volume-below-minimum':'trade-no-positive-value',60);continue;}
    if(political){
     if(!canPact(a,b)){cool('trade-pact-unavailable');continue;}
     const terms=aiProposeTerms(a,b,'pact');
     if(human){if(this.aiHumanOffer(a,b,{from:a.id,to:b.id,...terms}))created++;cool('trade-pact-player-pending',180);}
     else{const result=aiNegotiate(a,b,terms.give,terms.want,true);if(result.uygulandi)created++;cool(result.uygulandi?'trade-pact-agreed':'trade-pact-rejected');}
     break;
    }
    let quote=dealQuote(n);
    if(!quote.ok){const alt=this.aiAltPorts(a,b,A,B,ports,budget);if(alt){ports=alt.ports;n=alt.terms;quote=alt.quote;}}
    if(!quote.ok){cool('trade-quote-rejected');note('trade-quote-reason',quote.reasons[0]);continue;}
    if(human){if(this.aiHumanOffer(a,b,n)){created++;cool('trade-player-pending',180);break;}cool('trade-player-wait',180);continue;}
    const result=aiNegotiate(a,b,n.give,n.want,true);note(result.uygulandi?'trade-signed':'trade-negotiation-rejected',result.why);
    cool(result.uygulandi?'trade-agreed':'trade-retry-wait');if(result.uygulandi){balances.set(a.id,this.aiBalance(a));balances.set(b.id,this.aiBalance(b));created++;break;}
   }
  }
 },
 visible(v,viewer=G.p){if(!viewer||this.terminal(v))return false;if(v.e===viewer.id||v.to===viewer.id)return true;return false;},
 restore(raw){
  for(const e of G.emps)if(e.portTransit!==undefined){
   const g=e.portTransit;
   if(!g||typeof g!=='object'||Array.isArray(g)||Object.entries(g).some(([id,end])=>!/^\d+$/.test(id)||!G.emps[id]||+id===e.id||!Number.isFinite(end)||end<0||end>PORT_TRANSIT_PERMANENT))throw Error('Bozuk liman transit izni');
  }
  this._warnDay=undefined;
  if(!raw){G.commerce=this.empty();if(cultureFirmCargoIssue(G.commerce)||GalacticBank.cargoIssue(G.commerce))throw Error('Özel sevkiyatın konvoy kaydı yok');return;}
  if(raw.v!==1||!raw.stats||typeof raw.stats!=='object'||Array.isArray(raw.stats)||!raw.aiAt||typeof raw.aiAt!=='object'||!Array.isArray(raw.contracts)||!Array.isArray(raw.convoys)||raw.contracts.length>256||raw.convoys.length>this.maxConvoys+this.historyLimit)throw Error('Geçersiz ticaret kaydı');
  const st=JSON.parse(JSON.stringify(raw)),ids=new Set(),cids=new Set(),num=n=>Number.isFinite(n)&&n>=0&&n<=Number.MAX_SAFE_INTEGER;
  if(st.boardAiAt!==undefined&&(!Number.isSafeInteger(st.boardAiAt)||st.boardAiAt<0||st.boardAiAt>Math.floor(G.day/10)))throw Error('Bozuk borsa AI saati');
  const validMode=x=>x.dim!==undefined||x.extended===undefined&&x.fuel===undefined||x.extended===true&&isStrategicResource(x.r)&&Number.isInteger(x.fuel)&&x.fuel>=14&&x.fuel<=12+2*G.sys.length;
  if(st.convoys.some(v=>!v||!validMode(v)||isStrategicResource(v.r)&&(!Number.isInteger(v.loaded)||v.loaded<1||v.loaded>12))||
     st.contracts.some(c=>!Array.isArray(c?.legs)||c.legs.some(l=>!l||!validMode(l)||isStrategicResource(l.r)&&(!Number.isInteger(l.v)||l.v<1||l.v>12))))
    throw Error('Bozuk stratejik kargo kaydı');
  if(st.contracts.some(c=>c.legs.some(l=>l.dim!==undefined&&!cultureHdLegValid(l,c.once))))throw Error('Bozuk boyutsal sevkiyat kaydı');
  if(st.contracts.some(c=>c.legs.some(l=>l.por!==undefined&&(l.por!==true||!cultureOn()||l.dim!==undefined))))throw Error('Bozuk portal tercihi');
  for(const v of st.convoys){
   if(v.por!==undefined&&(v.por!==true||!cultureOn()||v.dim!==undefined))throw Error('Bozuk portal tercihi');
   if(v.gate!==undefined){const p=culturePortals()[v.gate-1],x=v.route?.[v.step],y=v.route?.[v.step+1];if(!p||!(v.t>0&&v.t<=1)||!(p.a===x&&p.b===y||p.a===y&&p.b===x))throw Error('Bozuk portal konvoyu');}
  }
  for(const c of st.contracts){if(!Number.isSafeInteger(c.id)||cids.has(c.id)||!Array.isArray(c.legs)||(c.once?c.legs.length<1||c.legs.length>10:c.legs.length!==2)||!num(c.next)||!num(c.until)||!num(c.cycle)||!this.labels[c.status])throw Error('Bozuk sözleşme');cids.add(c.id);if(c.borsa!==undefined&&(!Number.isSafeInteger(c.borsa)||c.borsa<1)||c.giftDo!==undefined&&(c.giftDo!==1||!c.gift)||c.imt!==undefined&&(!Array.isArray(c.imt)||c.imt.length!==2||![c.a,c.b].includes(c.imt[0])||!Number.isSafeInteger(c.imt[1])||c.imt[1]<0))throw Error('Bozuk borsa / hediye sözleşmesi');for(const l of c.legs)if(!this.cargoResource(l.r)||!num(l.v)||l.v<=0||!G.emps[l.e]||!G.emps[l.to]||!G.sys[l.source]||!G.sys[l.target])throw Error('Bozuk sözleşme yükü');}
  for(const v of st.convoys){if(v.borsa!==undefined&&(!Number.isSafeInteger(v.borsa)||v.borsa<1)||v.imt!==undefined&&v.imt!==1)throw Error('Bozuk borsa konvoyu');
   const badLink=v.kredi!==undefined?!GalacticBank.validConvoy(v):v.firma!==undefined?!cultureFirmConvoyValid(v):!cids.has(v.contract);
   if(!Number.isSafeInteger(v.id)||ids.has(v.id)||badLink||!G.emps[v.e]||!G.emps[v.to]||!this.cargoResource(v.r)||!Array.isArray(v.route)||v.route.length>G.sys.length||new Set(v.route).size!==v.route.length||v.legSource!==undefined&&(!Number.isInteger(v.legSource)||!G.sys[v.legSource])||v.hops!==undefined&&(!Number.isInteger(v.hops)||v.hops<0||v.hops>this.hopLimit)||!v.route.length||v.route.some(id=>!G.sys[id])||!Number.isInteger(v.step)||v.step<0||v.step>=v.route.length||!num(v.t)||v.t>1||!['loaded','amount','delivered','lost','plundered','x','y','started','depart','riskAt'].filter(k=>!['x','y','riskAt'].includes(k)).every(k=>num(v[k]))||!Number.isFinite(v.x)||!Number.isFinite(v.y)||!this.labels[v.status]||Math.abs(v.loaded-v.amount-v.delivered-v.lost)>1e-6||this.terminal(v)&&v.amount!==0)throw Error('Bozuk konvoy / kargo muhasebesi');ids.add(v.id);}
  {const hd=st.contracts.filter(c=>c.legs.some(l=>l.dim));for(const v of st.convoys){const c=hd.length?hd.find(c=>c.id===v.contract):undefined;if((c||v.dim!==undefined)&&!cultureHdConvoyValid(v,c))throw Error('Bozuk boyutsal konvoy');}}
  for(const [id,stats] of Object.entries(st.stats||{})){if(!G.emps[id]||!stats||!Number.isSafeInteger(stats.deliveries)||stats.deliveries<0)throw Error('Bozuk ticaret sayacı');for(const key of ['loaded','sent','received','lost','destroyed','plundered','lootReceived']){if(!stats[key]||typeof stats[key]!=='object'||Array.isArray(stats[key])||Object.entries(stats[key]).some(([r,n])=>!this.cargoResource(r)||!num(n)))throw Error('Bozuk kargo toplamı');}}
  if(st.clock!==null&&!num(st.clock))throw Error('Bozuk ticaret saati');
  if(st.convoys.some(v=>v.at!==v.route[v.step]||!Array.isArray(v.attackers)||v.attackers.some(id=>!Number.isSafeInteger(id))||this.terminal(v)&&v.receipt!==v.id))throw Error('Bozuk konum / teslimat makbuzu');
  if(!Number.isSafeInteger(st.nextConvoy)||st.nextConvoy<=Math.max(0,...ids)||!Number.isSafeInteger(st.nextContract)||st.nextContract<=Math.max(0,...cids))throw Error('Ticaret kimliği tekrar edebilir');
  // TİCARET-SON-EKSİKLER.0: çok taraflı transit onay kayıtları (isteğe bağlı alan; yalnız kullanıldığında vardır).
  if(st.transit!==undefined||st.nextTransit!==undefined){
   if(!Array.isArray(st.transit)||st.transit.length>this.transitLimit+this.transitPendingLimit||!Number.isSafeInteger(st.nextTransit))throw Error('Bozuk transit onay kaydı');
   const tids=new Set(),vote=['pending','yes','no'];
   for(const t of st.transit){
    const parties=t&&Array.isArray(t.legs)?new Set([t.a,t.b].concat(t.legs.flatMap(l=>[l?.o,l?.c]))):null;
    if(!parties||!Number.isSafeInteger(t.id)||t.id<1||tids.has(t.id)||!Object.hasOwn(this.transitStates,t.st)||![t.by,t.a,t.b].every(Number.isInteger)||!G.emps[t.by]||!G.emps[t.a]||!G.emps[t.b]||t.a===t.b||(!t.renew&&(!Number.isInteger(t.source)||!Number.isInteger(t.target)||!G.sys[t.source]||!G.sys[t.target]))||
     t.term!==undefined&&!portTransitTerm(t.term)||
     t.volumes!==undefined&&(!Array.isArray(t.volumes)||t.volumes.length!==2||!this.previewVolumes(...t.volumes))||
     t.every!==undefined&&(!t.volumes||!this.previewInterval(t.every))||
     t.renew!==undefined&&(!t.renew||!portTransitTerm(t.term)||!Number.isFinite(t.renew.end)||t.renew.end<=0||
       t.renew.end>=PORT_TRANSIT_PERMANENT||t.source!==null||t.target!==null||t.by!==t.a||
       t.legs.length!==1||t.legs[0]?.o!==t.b||t.legs[0]?.c!==t.a)||
     !num(t.born)||!num(t.until)||t.until<t.born||!t.legs.length||t.legs.length>16||
     t.legs.some(l=>!l||!G.emps[l.o]||!G.emps[l.c]||l.o===l.c||!Number.isInteger(l.pay)||l.pay<0||l.pay>1000||l.s!==undefined&&!G.sys[l.s]||l.skip!==undefined&&l.skip!==1)||
     !t.votes||typeof t.votes!=='object'||Array.isArray(t.votes)||Object.entries(t.votes).some(([id,v])=>!/^\d+$/.test(id)||!parties.has(+id)||+id===t.by||!vote.includes(v))||
     typeof t.why!=='string'||t.done!==undefined&&!num(t.done)||t.st!=='pending'&&t.done===undefined||
     t.terms!==undefined&&(!t.terms||!Array.isArray(t.terms.give)||!Array.isArray(t.terms.want)||t.terms.give.concat(t.terms.want).some(i=>!i||i.t!=='freight'))||
     t.st==='pending'&&Object.values(t.votes).includes('no')||t.st==='committed'&&Object.values(t.votes).some(v=>v!=='yes'))throw Error('Bozuk transit onay kaydı');
    tids.add(t.id);}
   if(st.nextTransit<=Math.max(0,...tids))throw Error('Transit kimliği tekrar edebilir');
  }
  if(cultureFirmCargoIssue(st))throw Error('Şirket sevkiyatı ile depo kaydı uyuşmuyor');
  if(GalacticBank.cargoIssue(st))throw Error('Banka konvoyu ile kredi makbuzu uyuşmuyor');
  G.commerce=st; // No dispatch, payment, arrival, history synthesis or RNG during loading.
 },
};
/* ═══ P59-BORSA-İLAN.0 — GALAKTİK BORSA İLAN DEFTERİ ═══
   Galaktik Konsey borsaKur yasasını çıkardıktan sonra açılır. İlan defteri ayrı fiziksel akış: devletler
   ilan verir, karşı taraflar teklif verir, ilan sahibi karşı teklif yapabilir ve SON ONAYI verir. Kabul edilen eşleşme mevcut
   diplomasi yolundan (dealQuote → executeDeal) Commerce sözleşmesine dönüşür: tek seferlik → 'cargo' konvoyu, aylık → iki yönlü
   'freight' sözleşmesi. Normal kaynak hiçbir aşamada anlık aktarılmaz; Etki (◈) ödemesi siyasi para olarak anlıktır.
   R2: ilan ve teklif hiçbir şey ayırmaz / garanti etmez; her yükleme gerçek stok ve kapasiteyle Commerce.dispatch'te denetlenir.
   R3: AI yalnız kendi adına teklif verir / seçer; insanın ilanı yalnız insanın açık son onayıyla eşleşir. Onaysız teklif hiçbir
   şey tüketmez. Kayıt yalnız kullanıldığında G.market.board içinde (Save8 v8, isteğe bağlı alan; boardRestore sınırlar / temizler).
   Borsa ticaret hakkı: ilan sözleşmesi borsa yasası yürürlükteyken genel ticaret anlaşması (pact) yerine geçer; savaş, ambargo,
   temas, liman, transit izni, rota ve ikmal kuralları AYNEN geçerlidir (pairGate / legGate / route). */
Object.assign(Commerce,{
 /* P59 R1: HEDİYE düğmesi (SP / MP host) — tek yönlü fiziksel kargo; executeDeal tek işlem, ilişki varışta. */
 /* LİMAN-HARİTA-SEÇİM.0: ports={source,target} isteğe bağlı (haritadan seçim); verilmezse eski otomatik liman seçimi */
 sendGift(e,o,r,v,ports,por){
  if(!e||!o||!this.cargoResource(r)||!Number.isInteger(v)||v<1||v>(isStrategicResource(r)?12:1000))return {ok:false,why:'Geçersiz hediye kaynağı veya miktarı'};
  const it={t:'cargo',r,v};
  if(ports!==undefined&&ports!==null){if(typeof ports!=='object'||ports.source===undefined||ports.target===undefined)return {ok:false,why:'Hediye için çıkış ve varış limanı birlikte seçilmeli'};it.source=ports.source;it.target=ports.target;if(ports.dim)it.dim=true;}
  if(por)it.por=true;
  const n={from:e.id,to:o.id,give:[it],want:[]},q=dealQuote(n);if(!q.ok)return {ok:false,why:q.reasons[0]||'Liman / rota yok'};
  const old=this._gift;this._gift=true;let ok=false;try{ok=executeDeal(n);}finally{this._gift=old;}
  return ok?{ok:true}:{ok:false,why:'Hediye kargosu imzalanamadı'};
 },
 boardCfg:{days:180,minDays:30,maxDays:360,open:64,perEmpire:4,perAi:2,bids:8,bidsPerEmpire:6,rounds:3,history:48,maxEtk:2000,recent:6},
 /* BORSA-İLAN-SÜRESİ-SÜRESİZ.0: oyuncunun açık seçimiyle SÜRESİZ ilan (spec.days===0) mevcut sayısal L.until alanında bu tek, sonlu, tam sayı
    değerle temsil edilir (Save8 v8 / MP paketi biçimi aynı; JSON'da aynı sayı: 9000000000000000 ≤ 2^53−1). G.day hiçbir zaman ulaşmaz →
    G.day>=L.until (süre doldu) hiç doğmaz; ilan eşleşene, sahibi iptal edene ya da mevcut kanonik kapı (borsa kapandı / sahip geçersiz)
    kapatana dek açık kalır. Ticari transitin Number.MAX_SAFE_INTEGER'ından AYRI değer; sözleşme (c.until) ve transit süreleri etkilenmez. */
 boardOpenEnd:9e15,
 boardForever(L){return !!L&&L.until===this.boardOpenEnd;},
 boardStates:{open:'Açık',matched:'Anlaşıldı',cancelled:'İptal edildi',expired:'Süresi doldu',invalid:'Geçersiz'},
 bidStates:{pending:'Bekliyor',countered:'Karşı teklif',agreed:'Son onay bekliyor',accepted:'Kabul edildi',rejected:'Reddedildi',withdrawn:'Geri çekildi',closed:'Kapandı',invalid:'Geçersiz'},
 boardOpen(){return typeof marketOpen==='function'&&marketOpen();},
 boardSignRight(){return !!this._borsa&&this.boardOpen();},
 boardContractRight(c){return !!c?.borsa&&!c.once&&this.boardOpen();},
 /* KÜLTÜR-V3-KALİTE.1: genel ticaret anlaşması olmadan yeni yükleme hakkı veren sözleşme kökenleri */
 concessionWith(im,fn){const old=this._imt;this._imt=im;try{return fn();}finally{this._imt=old;}},
 contractRight(c){return this.boardContractRight(c)||!!c?.imt&&!!cultureConcessionOf(c);},
 boardFee(){return Math.round((typeof marketFeeNow==='function'?marketFeeNow():.08)*100);},   /* piyasaReg: 8 → 3 Etki ilan ücreti */
 boardState(create=false){const m=G.market||(create&&typeof marketInit==='function'?marketInit():null);if(!m)return null;if(!m.board&&create)m.board={v:1,next:1,nextBid:1,list:[]};return m.board||null;},
 boardGet(id){return this.boardState()?.list.find(l=>l.id===+id)||null;},
 boardLive(L){return !!L&&L.st==='open';},
 bidLive(B){return !!B&&['pending','countered','agreed'].includes(B.st);},
 boardGoods(r){return this.cargoResource(r);},
 boardPayRes(r,mode){return r==='etk'&&mode==='once'||this.boardGoods(r,mode);},
 boardQty(r,v){if(!Number.isInteger(v)||v<1)return false;if(r==='etk')return v<=this.boardCfg.maxEtk;return isStrategicResource(r)?v<=12:v<=1000;},
 boardName(r){return r==='etk'?'Etki':(RES[r]?.n||r);},
 boardTerms(x){return x?x.v+' '+this.boardName(x.r):'?';},
 boardActor(e){return !!e&&!e.dead&&!e.wild&&!e.crisisSide&&!(typeof isPurifier==='function'&&isPurifier(e));},
 boardSees(viewer,L){return !!viewer&&!!L&&(L.by===viewer.id||!!viewer.contact?.[L.by]&&!!G.emps[L.by]?.contact?.[viewer.id]);},
 boardNorm(spec){
  const s=spec||{},n=x=>typeof x==='string'&&x.trim()!==''?Number(x):x;
  const out={side:s.side,r:s.r,v:n(s.v),mode:s.mode||'once',days:n(s.days??this.boardCfg.days),price:null};
  if(out.mode==='monthly'){out.every=n(s.every??30);out.months=n(s.months??12);}
  if(s.price&&s.price!=='?'&&s.price.r!==undefined)out.price={r:s.price.r,v:n(s.price.v)};
  return out;
 },
 boardSpecIssue(e,s){
  const C=this.boardCfg;
  if(!this.boardOpen())return 'Galaktik Konsey henüz Galaktik Borsayı kurmadı';
  if(!this.boardActor(e))return 'Bu devlet borsaya ilan veremez';
  if(!['sell','buy'].includes(s.side))return 'İlan yönü: Satıyorum ya da Alıyorum';
  if(!['once','monthly'].includes(s.mode))return 'Teslim biçimi: tek seferlik ya da aylık';
  if(!this.boardGoods(s.r,s.mode))return 'Bu kaynak fiziksel ilana konamaz';
  if(!this.boardQty(s.r,s.v))return 'Miktar geçersiz ('+(isStrategicResource(s.r)?'1–12 birim':'1–1000')+')';
  if(s.mode==='monthly'&&(!Number.isInteger(s.every)||s.every<30||s.every>180||!Number.isInteger(s.months)||s.months<3||s.months>120))return 'Aylık ilan: sıklık 30–180 gün, süre 3–120 ay';
  if(s.price){if(!this.boardPayRes(s.price.r,s.mode))return 'Karşılık kaynağı geçersiz';
   if(s.price.r===s.r)return 'Karşılık aynı kaynak olamaz';if(!this.boardQty(s.price.r,s.price.v))return 'Karşılık miktarı geçersiz';}
  if(s.days===0){if(e.ai)return 'Süresiz ilan yalnız oyuncunun açık seçimiyle';}   /* SÜRESİZ.0: 0 = süresiz (yalnız insan); AI hep sonlu */
  else if(!Number.isInteger(s.days)||s.days<C.minDays||s.days>C.maxDays)return 'İlan süresi '+C.minDays+'–'+C.maxDays+' gün';
  if(!this.autoTerminals(e).length)return 'İlan için en az bir Ticaret Limanın olmalı';
  const st=this.boardState(),open=(st?.list||[]).filter(L=>this.boardLive(L));
  if(open.length>=C.open)return 'Borsa ilan defteri dolu ('+C.open+')';
  if(open.filter(L=>L.by===e.id).length>=(e.ai?C.perAi:C.perEmpire))return 'Açık ilan sınırın dolu ('+(e.ai?C.perAi:C.perEmpire)+')';
  /* P60: ücret eşleşmede alındığından ilan verme bedava DEĞİL sınırsız da değil: 30 günde en çok C.recent yeni ilan (iptal edip yeniden açma dahil) */
  if((st?.list||[]).filter(L=>L.by===e.id&&L.born>G.day-30).length>=C.recent)return '30 günde en çok '+C.recent+' yeni ilan verilebilir';
  /* P60: insanın tek seferlik normal mal ilanı tanıdığı hiçbir liman hattının taşıma hacmine sığmıyorsa açık neden (miktar gizlice değiştirilmez) */
  if(!e.ai&&s.mode==='once'&&this.resources.includes(s.r)){const cap=this.boardOnceCap(e);if(cap!==null&&s.v>cap)return cap?'Bu güzergâhlarda tek seferde en fazla '+cap+' '+this.boardName(s.r)+' taşınabilir — miktarı düşür':'Uygun rota yok: temaslı devletlerin tanıdığın Ticaret Limanına hat yok';}
  const give=s.side==='sell'?{r:s.r,v:s.v}:s.price;
  if(give&&!((e.res[give.r]||0)>=give.v))return 'Depoda yeterli '+this.boardName(give.r)+' yok (yükleme anında yeniden denetlenir)';
  if(!((e.res.etk||0)>=this.boardFee()+(give?.r==='etk'?give.v:0)))return 'İlan ücreti için Etki yetersiz ('+this.boardFee()+' ◈ eşleşmede alınır)';
  return null;
 },
 boardPost(e,spec){
  const s=this.boardNorm(spec),why=this.boardSpecIssue(e,s);if(why)return {ok:false,why};
  /* P60: ilan ücreti ilan anında DEĞİL, ilan bir teklifle eşleşip sözleşme kurulduğunda (boardAccept → boardChargeFee) bir kez alınır;
     eşleşmeyen / iptal edilen / süresi dolan ilandan ücret alınmaz. due: ücret eşleşmede borçlu (p59 kayıtlarındaki ilanlar ücreti zaten ödedi). */
  const st=this.boardState(true),fee=this.boardFee();
  const L={id:st.next++,by:e.id,side:s.side,r:s.r,v:s.v,mode:s.mode,price:s.price?{r:s.price.r,v:s.price.v}:null,born:G.day,until:s.days===0?this.boardOpenEnd:G.day+s.days,st:'open',rev:1,bids:[],due:true};
  if(s.mode==='monthly'){L.every=s.every;L.months=s.months;}
  st.list.push(L);this.boardTrim();this.boardTell([e.id],'💱 İlan #'+L.id+' borsada: '+this.boardLine(L)+(this.boardForever(L)?' · süresiz (eşleşene / iptale kadar)':''),'sci',L.id);
  return {ok:true,id:L.id,fee,feeAt:'match'};
 },
 /* P60: tek kanonik ilan ücreti kaydı (EconomyLedger 'market' olayı). Yalnız boardAccept başarılı executeDeal'den sonra çağırır. */
 boardChargeFee(e,L){
  if(!L?.due)return 0;const fee=this.boardFee(),pay=()=>{e.res.etk-=fee;};
  if(typeof EconomyLedger==='object'&&EconomyLedger?.observe)EconomyLedger.observe('Galaktik Borsa ilan ücreti','market',pay);else pay();
  delete L.due;L.paid=fee;return fee;
 },
 boardLine(L){const dir=L.side==='sell'?'Satılık':'Aranıyor',per=L.mode==='monthly'?' / '+L.every+' gün · '+L.months+' ay · '+Math.ceil((L.months*30-this.prepareDays)/L.every)+' planlı sefer':'';
  return dir+' '+L.v+' '+this.boardName(L.r)+per+' ⇄ '+(L.price?this.boardTerms(L.price)+per:'? (teklif bekleniyor)');},
 /* Eşleşme anlaşması: A ilan sahibi, B teklif sahibi. Aylık ilanda iki yön aynı liman çiftini ters yönde kullanır. */
 boardDeal(L,bidder,pay,ports){
  const goods={r:L.r,v:L.v},aGives=L.side==='sell'?goods:pay,bGives=L.side==='sell'?pay:goods;
  const item=(x,fromOwner)=>x.r==='etk'?{t:'res',r:'etk',v:x.v}:L.mode==='once'?{t:'cargo',r:x.r,v:x.v}:
   {t:'freight',r:x.r,v:x.v,source:fromOwner?ports.source:ports.target,target:fromOwner?ports.target:ports.source,every:L.every,months:L.months};
  return {from:L.by,to:bidder,give:[item(aGives,true)],want:[item(bGives,false)]};
 },
 boardWith(L,fn){const old=this._borsa;this._borsa=L.id;try{return fn();}finally{this._borsa=old;}},
 boardTermsOf(L,B){return B.st==='agreed'&&B.ctr?B.ctr:L.price||{r:B.r,v:B.v};},
 /* Bir eşleşmenin uygulanabilir planı (salt okunur). full=false: teklif anında yalnız rota / liman / kapasite + teklif verenin kendi
   stoğu (ilan sahibinin stoğu sızmaz). full=true: son onayda tam dealQuote (iki tarafın stoğu, diplomasi, kapasite). */
 boardPlan(L,bidder,pay,{full=false,budget=null,routeOnly=false}={}){
  const a=G.emps[L.by],b=G.emps[bidder];
  const gate=this.pairGate(a,b,true);if(gate)return {why:gate};
  const try1=ports=>{const n=this.boardDeal(L,bidder,pay,ports);
   return this.boardWith(L,()=>{if(full){const q=dealQuote(n);return q.ok?{n,q}:{why:q.reasons[0]||'Anlaşma geçersiz'};}
    const p=this.freightPlan(n,{proposal:true});if(p.why)return {why:p.why};if(routeOnly)return {n,p};
    const give=L.side==='sell'?pay:{r:L.r,v:L.v},stock=this.firstLoad(b,give.r,give.v);
    if(stock.short>0)return {why:this.loadText(give.r,give.v,stock.stock,stock.short)};
    if(L.mode==='monthly'){const check=this.supplyForecast(b,give.r,give.v,L.every,L.months);if(!check.ok)return {why:check.why};}
    return {n,p};});};
  if(L.mode==='once')return try1(null);
  const targets=this.autoTerminals(b);
  let pairs=this.autoTerminals(a).flatMap(source=>targets.map(target=>({source,target,d:dist(G.sys[source],G.sys[target])}))).sort((x,y)=>x.d-y.d||x.source-y.source||x.target-y.target);
  /* SAVUNMA-BORSA-V1: AI turunda iki yönü de kesin kapalı çiftler rota aramasına girmez (boardReach gerek koşuldur, kalan çift yine tam
     denetlenir). Hacmi iki yöne yeten çift önce denenir; yetmeyen zaten kapasiteden düşerdi. Oyuncu / misafir yolu aynen en yakın altı çift. */
  if(this._boardReach&&![L.r,pay?.r].some(isStrategicResource)){
   const out=L.side==='sell'?L.v:pay.v,back=L.side==='sell'?pay.v:L.v;
   pairs=this.boardReachPairs(a,b).slice(0,6).map(x=>({...x,fit:Number(Math.max(out,back)<=x.vol)})).sort((x,y)=>y.fit-x.fit);
  }
  pairs=pairs.slice(0,6);
  let last={why:'Ortak liman hattı yok'};
  for(const ports of pairs){if(budget){if(budget.routes<1)return {why:'Rota bütçesi'};budget.routes--;}const r=try1(ports);if(!r.why)return r;last=r;}
  return last;
 },
 boardBidIssue(e,L,pay,rev){
  const C=this.boardCfg;
  if(!this.boardOpen())return 'Borsa kapalı';
  if(!this.boardLive(L))return L?'İlan sonuçlandı: '+this.boardStates[L.st]:'İlan bulunamadı';
  if(G.day>=L.until)return 'İlanın süresi doldu';
  if(rev!==undefined&&rev!==null&&+rev!==L.rev)return 'İlan değişti; yeniden bak (stale)';
  if(!this.boardActor(e))return 'Bu devlet teklif veremez';
  if(e.id===L.by)return 'Kendi ilanına teklif veremezsin';
  if(!this.boardSees(e,L))return 'İlan sahibiyle temas yok';
  if(L.bids.some(B=>B.by===e.id&&this.bidLive(B)))return 'Bu ilanda açık teklifin var; önce geri çek';
  if(L.bids.filter(B=>this.bidLive(B)).length>=C.bids)return 'İlanın teklif sınırı dolu ('+C.bids+')';
  const mine=(this.boardState()?.list||[]).reduce((n,X)=>n+X.bids.filter(B=>B.by===e.id&&this.bidLive(B)).length,0);
  if(mine>=C.bidsPerEmpire)return 'Açık teklif sınırın dolu ('+C.bidsPerEmpire+')';
  if(!pay||!this.boardPayRes(pay.r,L.mode)||pay.r===L.r||!this.boardQty(pay.r,pay.v))return 'Karşılık kaynağı / miktarı geçersiz';
  if(L.price&&(pay.r!==L.price.r||pay.v!==L.price.v))return 'Sabit fiyatlı ilan: karşılık '+this.boardTerms(L.price);
  if(!this.autoTerminals(e).length)return 'Teklif için Ticaret Limanı gerekir';
  return null;
 },
 boardBid(e,id,offer,rev){
  const L=this.boardGet(id),given=offer&&{r:offer.r,v:typeof offer.v==='string'?Number(offer.v):offer.v},pay=L?.price?(given||{...L.price}):given;
  const why=this.boardBidIssue(e,L,pay,rev);if(why)return {ok:false,why};
  const plan=this.boardPlan(L,e.id,pay);if(plan.why)return {ok:false,why:plan.why};
  const st=this.boardState(true),B={id:st.nextBid++,by:e.id,r:pay.r,v:pay.v,born:G.day,st:'pending',rounds:0};
  L.bids.push(B);L.rev++;this.boardTell([L.by],'💱 İlan #'+L.id+': '+e.name+' teklif verdi — '+this.boardTerms(pay),'sci',L.id);
  return {ok:true,id:B.id,rev:L.rev};
 },
 boardBidOf(L,bid){return L?.bids.find(B=>B.id===+bid)||null;},
 boardOwnerIssue(e,L,B,rev){
  if(!L)return 'İlan bulunamadı';if(!e||L.by!==e.id)return 'Bu ilanın sahibi değilsin';
  if(!this.boardLive(L))return 'İlan sonuçlandı: '+this.boardStates[L.st];
  if(G.day>=L.until)return 'İlanın süresi doldu';
  if(rev!==undefined&&rev!==null&&+rev!==L.rev)return 'İlan değişti; yeniden bak (stale)';
  if(!B)return 'Teklif bulunamadı';return null;
 },
 boardCounter(e,id,bid,offer,rev){
  const L=this.boardGet(id),B=this.boardBidOf(L,bid),why=this.boardOwnerIssue(e,L,B,rev);if(why)return {ok:false,why};
  if(!['pending','agreed'].includes(B.st))return {ok:false,why:'Bu teklife karşı teklif yapılamaz ('+this.bidStates[B.st]+')'};
  if(B.rounds>=this.boardCfg.rounds)return {ok:false,why:'Karşı teklif tur sınırı ('+this.boardCfg.rounds+')'};
  const pay={r:offer?.r,v:typeof offer?.v==='string'?Number(offer.v):offer?.v};
  if(!this.boardPayRes(pay.r,L.mode)||pay.r===L.r||!this.boardQty(pay.r,pay.v))return {ok:false,why:'Karşı teklif kaynağı / miktarı geçersiz'};
  B.ctr=pay;B.st='countered';B.rounds++;B.at=G.day;L.rev++;
  this.boardTell([B.by],'💱 İlan #'+L.id+': '+G.emps[L.by].name+' karşı teklif yaptı — '+this.boardTerms(pay),'sci',L.id);
  return {ok:true,rev:L.rev};
 },
 /* Teklif sahibinin karşı teklife yanıtı: 'accept' → ilan sahibinin son onayına; 'reject' → teklif geri çekilir; {r,v} → yeni teklif. */
 boardReply(e,id,bid,answer,rev){
  const L=this.boardGet(id),B=this.boardBidOf(L,bid);
  if(!L||!B)return {ok:false,why:'Teklif bulunamadı'};if(!e||B.by!==e.id)return {ok:false,why:'Bu teklif senin değil'};
  if(!this.boardLive(L))return {ok:false,why:'İlan sonuçlandı: '+this.boardStates[L.st]};
  if(rev!==undefined&&rev!==null&&+rev!==L.rev)return {ok:false,why:'İlan değişti; yeniden bak (stale)'};
  if(B.st!=='countered')return {ok:false,why:'Yanıt bekleyen karşı teklif yok'};
  if(answer==='reject'){B.st='withdrawn';B.why='Karşı teklif reddedildi';L.rev++;this.boardTell([L.by],'💱 İlan #'+L.id+': '+e.name+' karşı teklifi reddetti','war',L.id);return {ok:true,rev:L.rev};}
  if(answer==='accept'){const plan=this.boardPlan(L,e.id,B.ctr);if(plan.why)return {ok:false,why:plan.why};
   B.st='agreed';L.rev++;this.boardTell([L.by],'💱 İlan #'+L.id+': '+e.name+' karşı teklifini kabul etti — son onay senin','win',L.id);return {ok:true,rev:L.rev};}
  if(B.rounds>=this.boardCfg.rounds)return {ok:false,why:'Karşı teklif tur sınırı ('+this.boardCfg.rounds+')'};
  if(L.price)return {ok:false,why:'Sabit fiyatlı ilanda yeni karşılık önerilemez'};
  const pay={r:answer?.r,v:typeof answer?.v==='string'?Number(answer.v):answer?.v};
  if(!this.boardPayRes(pay.r,L.mode)||pay.r===L.r||!this.boardQty(pay.r,pay.v))return {ok:false,why:'Karşılık kaynağı / miktarı geçersiz'};
  const plan=this.boardPlan(L,e.id,pay);if(plan.why)return {ok:false,why:plan.why};
  B.r=pay.r;B.v=pay.v;delete B.ctr;B.st='pending';B.rounds++;B.at=G.day;L.rev++;
  this.boardTell([L.by],'💱 İlan #'+L.id+': '+e.name+' yeni karşılık önerdi — '+this.boardTerms(pay),'sci',L.id);return {ok:true,rev:L.rev};
 },
 boardWithdraw(e,id,bid){
  const L=this.boardGet(id),B=this.boardBidOf(L,bid);
  if(!B||!e||B.by!==e.id)return {ok:false,why:'Geri çekilebilecek teklif yok'};if(!this.bidLive(B))return {ok:false,why:'Teklif sonuçlandı: '+this.bidStates[B.st]};
  B.st='withdrawn';B.why='Teklif sahibi geri çekti';L.rev++;return {ok:true,rev:L.rev};
 },
 boardReject(e,id,bid,rev){
  const L=this.boardGet(id),B=this.boardBidOf(L,bid),why=this.boardOwnerIssue(e,L,B,rev);if(why)return {ok:false,why};
  if(!this.bidLive(B))return {ok:false,why:'Teklif sonuçlandı: '+this.bidStates[B.st]};
  B.st='rejected';B.why='İlan sahibi reddetti';L.rev++;this.boardTell([B.by],'💱 İlan #'+L.id+': teklifin reddedildi','war',L.id);return {ok:true,rev:L.rev};
 },
 boardCancel(e,id){
  const L=this.boardGet(id);if(!L||!e||L.by!==e.id)return {ok:false,why:'İptal edilebilecek ilan yok'};
  if(!this.boardLive(L))return {ok:false,why:'İlan sonuçlandı: '+this.boardStates[L.st]};
  this.boardClose(L,'cancelled','İlan sahibi iptal etti');return {ok:true};
 },
 boardClose(L,st,why){
  L.st=st;L.why=why;L.fin=G.day;L.rev++;
  const notify=[];for(const B of L.bids)if(this.bidLive(B)){B.st='closed';B.why='İlan kapandı: '+why;notify.push(B.by);}
  if(notify.length)this.boardTell(notify,'💱 İlan #'+L.id+' kapandı — '+why,'war',L.id);
 },
 boardPayment(e,L,B){
  const term=this.boardAiGives(L,e.id===L.by,this.boardTermsOf(L,B)),{r,v}=term;
  const row=this.firstLoad(e,r,v),fee=e.id===L.by&&L.due?this.boardFee():0;
  const forecast=L.mode==='monthly'?this.supplyForecast(e,r,v,L.every,L.months):
   {...row,ok:row.short===0,count:1,total:v,why:row.short>0?this.loadText(r,v,row.stock,row.short):null};
  const why=forecast.why||((e.res.etk||0)<fee+(r==='etk'?v:0)?'Etki yetersiz · ilan ücreti '+fee+' ◈':null);
  return {...forecast,r,v,fee,why};
 },
 /* SON ONAY (ilan sahibi). Tek kabul: ilan açık değilse ret; tüm denetimler uygulama anında yeniden; executeDeal tek işlem (rollback). */
 boardAccept(e,id,bid,rev){
  const L=this.boardGet(id),B=this.boardBidOf(L,bid),why=this.boardOwnerIssue(e,L,B,rev);if(why)return {ok:false,why};
  if(!['pending','agreed'].includes(B.st))return {ok:false,why:B.st==='countered'?'Karşı teklifin teklif sahibinin yanıtını bekliyor':'Teklif sonuçlandı: '+this.bidStates[B.st]};
  const bidder=G.emps[B.by];if(!this.boardActor(bidder))return this.boardBidFail(L,B,'Teklif veren devlet artık geçerli değil');
  const own=this.boardPayment(e,L,B);if(own.why){
   const why=own.short>0?'Depoda yeterli '+RES[own.r].n+' yok — teklif bekliyor · '+own.why:
    own.why.startsWith('Etki yetersiz')?'Etki yetersiz — teklif bekliyor · ilan ücreti '+own.fee+' ◈':own.why+' — teklif bekliyor';
   return {ok:false,why};
  }
  if(this.boardPayment(bidder,L,B).why)return {ok:false,why:'Teklif verenin yükümlülüğü şu anda karşılanamıyor — teklif bekliyor'};
  if(bidder.ai&&bidder.id!==0&&!this.boardAiWould(bidder,L,B))return this.boardBidFail(L,B,bidder.name+' teklifini artık sürdürmüyor');
  const pay=this.boardTermsOf(L,B);
  const plan=this.boardPlan(L,B.by,pay,{full:true});if(plan.why)return this.boardBidFail(L,B,plan.why);
  const st=this.state(),before=st.nextContract;
  /* P60: tek seferlik kargo kabulde hemen sevk edilir; aynı hattın son 30 günlük taşıma hacmi (dispatch kuralı) doluysa teklif GEÇERSİZ
     sayılmaz, bekler (eskiden işlem açılıp geri alınıyor, teklif "koşullar değişti" ile düşüyordu). */
  if(L.mode==='once'){const lanes=this.boardWith(L,()=>this.freightPlan(plan.q.norm).legs)||[];
   for(const l of lanes){const used=st.convoys.filter(v=>v.e===l.e&&v.source===l.source&&v.target===l.target&&v.started>G.day-30).reduce((sum,v)=>sum+v.loaded,0);
    if(used+l.v>routeVolume(G.emps[l.e],l.source,l.target)+1e-7)return {ok:false,why:'Hattın son 30 günlük taşıma kapasitesi dolu — teklif bekliyor (sonraki ay yeniden denenir)'};}}
  const ok=this.boardWith(L,()=>executeDeal(plan.n));
  if(!ok)return this.boardBidFail(L,B,'Anlaşma uygulanamadı (koşullar değişti)');
  const paid=this.boardChargeFee(e,L);   /* P60: ücret yalnız başarılı eşleşmede, bir kez */
  const c=st.contracts.find(c=>c.id>=before&&c.borsa===L.id);
  B.st='accepted';L.win=B.id;L.contract=c?c.id:null;L.terms=pay;this.boardClose(L,'matched','Teklif #'+B.id+' kabul edildi');
  const msg='💱 İlan #'+L.id+' anlaşıldı: '+G.emps[L.by].name+' ⇄ '+bidder.name+' · '+this.boardLine({...L,price:pay})+(c?' · sözleşme #'+c.id+(L.mode==='once'?' — konvoy varışında teslim':' — her sefer ayrı teslim'):'');
  this.boardTell([L.by,B.by],msg+(paid?' · ilan ücreti '+paid+' ◈':''),'win',L.id);
  return {ok:true,contract:c?c.id:null,rev:L.rev,fee:paid};
 },
 boardBidFail(L,B,why){B.st='invalid';B.why=why;L.rev++;this.boardTell([B.by],'💱 İlan #'+L.id+': teklif geçersiz — '+why,'war',L.id);return {ok:false,why,rev:L.rev};},
 boardTick(){
  const st=this.boardState();if(!st)return;const open=this.boardOpen();
  for(const L of st.list){if(!this.boardLive(L))continue;
   const a=G.emps[L.by];
   if(!open)this.boardClose(L,'cancelled','Galaktik Borsa kapandı');
   else if(!this.boardActor(a))this.boardClose(L,'invalid','İlan sahibi artık geçerli değil');
   else if(G.day>=L.until)this.boardClose(L,'expired','İlan süresi doldu');
   else for(const B of L.bids)if(this.bidLive(B)&&!this.boardActor(G.emps[B.by])){B.st='invalid';B.why='Teklif veren devlet artık geçerli değil';L.rev++;}
  }
  this.boardTrim();
 },
 boardTrim(){const st=this.boardState();if(!st)return;const done=st.list.filter(L=>!this.boardLive(L));
  if(done.length>this.boardCfg.history){const drop=new Set(done.slice(0,done.length-this.boardCfg.history).map(L=>L.id));st.list=st.list.filter(L=>!drop.has(L.id));}},
 boardTell(ids,text,cls,id){
  if(typeof boardNote!=='function')return text;
  if(cls==='war'){
   const told=this.boardTold(),t=this.boardNoticeText(text),lid=+id||0;
   /* SON-DÜZELTME-UYARI1 A: tek kanonik pencere G.market.board.told (canlı karar = kayıt). Yalnız gösterim anında yazılır; kısılan olay
      süreyi uzatmaz. Süresi dolan satır (gün ≤ bugün−30) yalnız burada, gerçek uyarı anında budanır (kayıt / yükleme dünyayı değiştirmez). */
   for(let i=told.length-1;i>=0;i--)if(told[i][3]<=G.day-30)told.splice(i,1);
   ids=ids.filter(owner=>{if(!this.boardNoticeHuman(owner))return true;   /* AI'ya görünür uyarı gitmez: iz yazılmaz */
    const row=told.find(r=>r[0]===owner&&r[1]===lid&&r[2]===t);if(row)return false;
    told.push([owner,lid,t,G.day]);return true;});
   while(told.length>256)told.shift();
  }
  if(ids.length)boardNote(ids,text,cls,id);
  return text;
 },
 boardNoticeHuman(owner){const e=G.emps[owner];return !!e&&e.ai===false;},
 /* Kalıcı pencere: alan yoksa (eski kayıt / paket) ilk gerçek uyarıda K0 kaynaklarından (inbox kartı, MP oturum notları) bir kez kurulur. */
 boardTold(){
  const st=this.boardState(true);
  if(!Array.isArray(st.told)){st.told=[];
   for(const [k,d] of this.boardNoticeSeed()){const m=/^(\d+):(\d+):([\s\S]*)$/.exec(k);if(m&&this.boardNoticeHuman(+m[1]))st.told.push([+m[1],+m[2],m[3],d]);}}
  return st.told;
 },
 /* Görünüm (UI / MP aynası): ilanlar yalnız temaslı devletlere; teklifler yalnız ilan sahibine ve teklif verene. */
 /* FED-HARITA-TICARET-UX.0 (39): uyarı penceresinin anahtar metni MP oturum notuyla aynı biçimde (etiketsiz, ≤160) ve yeni dünyada
    (kayıt yükleme / yeni oda) pencere mevcut kalıcı kayıtlardan yeniden kurulur: yerel insanın borsa kartı (G.inbox: born + data + sub).
    MP host'u uzak insanların oturum notlarını (session.notes) extra olarak ekler. Yeni Save8 alanı yok; kartı açılmış uyarının izi kalmaz. */
 boardNoticeText(text){return String(text).replace(/<[^>]*>/g,'').slice(0,160);},
 boardNoticeSeed(extra){
  const rows=[],p=typeof G!=='undefined'?G.p:null;
  if(p&&p.ai===false)for(const n of G.inbox||[])if(n&&n.kind==='borsa'&&n.cls==='war'&&Number.isFinite(n.born))rows.push({owner:p.id,id:+n.data||0,text:n.sub,day:n.born});
  for(const x of extra||[])if(x&&Number.isFinite(x.day))rows.push(x);
  const list=new Map();
  for(const x of rows.filter(x=>x.day>G.day-30).sort((a,b)=>a.day-b.day)){const k=x.owner+':'+x.id+':'+this.boardNoticeText(x.text);list.delete(k);list.set(k,x.day);}
  while(list.size>256)list.delete(list.keys().next().value);
  return list;
 },
 boardView(viewer){
  const st=this.boardState();if(!viewer||!st||!this.boardOpen())return [];
  return st.list.filter(L=>this.boardSees(viewer,L)&&(L.by===viewer.id||!G.emps[L.by]?.dead&&
    (this.boardLive(L)&&L.until>G.day||!this.boardLive(L)&&L.bids.some(B=>B.by===viewer.id)))).map(L=>{
   const own=L.by===viewer.id,checks=new Map();
   const bids=L.bids.filter(B=>own||B.by===viewer.id).map(B=>{
    let payment;
    if(own&&L.st==='open'&&['pending','agreed'].includes(B.st)){
     const term=this.boardTermsOf(L,B),key=term.r+':'+term.v;
     if(!checks.has(key))checks.set(key,this.boardPayment(viewer,L,B));
     payment=checks.get(key);
    }
    return {...B,...(B.ctr?{ctr:{...B.ctr}}:{}),...(payment?{payment}:{})};
   });
   return {id:L.id,by:L.by,side:L.side,r:L.r,v:L.v,mode:L.mode,every:L.every,months:L.months,price:L.price?{...L.price}:null,born:L.born,until:L.until,st:L.st,why:L.why,rev:L.rev,fin:L.fin,
    ...(own?{due:!!L.due,paid:L.paid}:{}),
    contract:own||bids.some(B=>B.st==='accepted')?L.contract:undefined,terms:own||bids.some(B=>B.st==='accepted')?L.terms:undefined,bids,live:own?L.bids.filter(B=>this.bidLive(B)).length:undefined};});
 },
 /* Kayıt: sınırlı ve temizlenmiş. Bozuk ilan / teklif atılır (yükleme reddedilmez); kimlik sayaçları tekrar etmez. */
 boardRestore(raw){
  if(!raw||typeof raw!=='object'||!Array.isArray(raw.list))return undefined;
  const num=x=>typeof x==='number'&&Number.isFinite(x),C=this.boardCfg,ids=new Set(),bidIds=new Set(),list=[];
  const res=(r,mode)=>this.resources.includes(r)||isStrategicResource(r)||mode==='once'&&r==='etk';
  const order=(src,v)=>{const o={};for(const k of Object.keys(src))if(Object.hasOwn(v,k))o[k]=v[k];for(const k of Object.keys(v))if(!Object.hasOwn(o,k))o[k]=v[k];return o;};   /* kayıt baytları: özgün anahtar sırası */
  const qty=(r,v)=>Number.isInteger(v)&&v>=1&&v<=(r==='etk'?C.maxEtk:isStrategicResource(r)?12:1000);
  for(const L of raw.list.slice(-(C.open+C.history))){
   if(!L||!Number.isSafeInteger(L.id)||L.id<1||ids.has(L.id)||!G.emps[L.by]||!['sell','buy'].includes(L.side)||!['once','monthly'].includes(L.mode)||!this.boardStates[L.st]||
    !res(L.r,L.mode)||L.r==='etk'||!qty(L.r,L.v)||!num(L.born)||!num(L.until)||L.until<L.born||L.until!==this.boardOpenEnd&&L.until-L.born>C.maxDays+1e-6||   /* SÜRESİZ.0: süre ya 30–360 gün ya tam süresiz değeri; açıklanmayan dev until süresiz sayılmaz */
    !Number.isSafeInteger(L.rev)||!Array.isArray(L.bids)||
    L.mode==='monthly'&&(!Number.isInteger(L.every)||L.every<30||L.every>180||!Number.isInteger(L.months)||L.months<3||L.months>120)||
    L.price!==null&&(!L.price||!res(L.price.r,L.mode)||L.price.r===L.r||!qty(L.price.r,L.price.v)))continue;
   const v={id:L.id,by:L.by,side:L.side,r:L.r,v:L.v,mode:L.mode,price:L.price?{r:L.price.r,v:L.price.v}:null,born:L.born,until:L.until,st:L.st,rev:L.rev,bids:[]};
   if(L.mode==='monthly'){v.every=L.every;v.months=L.months;}
   if(typeof L.why==='string')v.why=L.why.slice(0,200);if(num(L.fin))v.fin=L.fin;if(Number.isSafeInteger(L.win))v.win=L.win;
   if(Number.isSafeInteger(L.contract)||L.contract===null)v.contract=L.contract;
   if(L.due===true)v.due=true;if(Number.isInteger(L.paid)&&L.paid>=0&&L.paid<=100)v.paid=L.paid;   /* P60 ücret: eşleşmede borçlu / ödenen */if(L.terms&&res(L.terms.r,L.mode)&&qty(L.terms.r,L.terms.v))v.terms={r:L.terms.r,v:L.terms.v};
   const out=order(L,v);
   for(const B of L.bids.slice(0,C.bids*4)){
    if(!B||!Number.isSafeInteger(B.id)||B.id<1||bidIds.has(B.id)||!G.emps[B.by]||B.by===L.by||!this.bidStates[B.st]||!res(B.r,L.mode)||B.r===L.r||!qty(B.r,B.v)||!num(B.born)||!Number.isInteger(B.rounds)||B.rounds<0||B.rounds>C.rounds)continue;
    if(B.ctr!==undefined&&(!B.ctr||!res(B.ctr.r,L.mode)||B.ctr.r===L.r||!qty(B.ctr.r,B.ctr.v)))continue;
    if((B.st==='countered'||B.st==='agreed')&&!B.ctr)continue;
    const w={id:B.id,by:B.by,r:B.r,v:B.v,born:B.born,st:out.st==='open'||!this.bidLive(B)?B.st:'closed',rounds:B.rounds};
    if(B.ctr)w.ctr={r:B.ctr.r,v:B.ctr.v};if(typeof B.why==='string')w.why=B.why.slice(0,200);if(num(B.at))w.at=B.at;
    bidIds.add(w.id);out.bids.push(order(B,w));}
   ids.add(out.id);list.push(out);}
  const next=Number.isSafeInteger(raw.next)?raw.next:1,nextBid=Number.isSafeInteger(raw.nextBid)?raw.nextBid:1;
  const outB={v:1,next:Math.max(next,1+Math.max(0,...ids)),nextBid:Math.max(nextBid,1+Math.max(0,...bidIds)),list};
  /* SON-DÜZELTME-UYARI1 A: uyarı penceresi [sahip, ilan, metin, gün]; yalnız biçim denetimi (zaman budaması yok → N = R = R2).
     Sahip geçerli devlet (yazım yalnız insana; koltuk AI'ya dönse de satır atılmaz → N = R), ilan ≥0 tam sayı, metin boardNoticeText ile aynı (etiketsiz, ≤160), gün sonlu 0..G.day, tekrar anahtar yok, en çok 256 (son 256). */
  if(Array.isArray(raw.told)){const seen=new Set(),told=[];
   for(const r of raw.told.slice(-256)){if(!Array.isArray(r)||r.length!==4)continue;const [o,lid,t,d]=r;
    if(!Number.isSafeInteger(o)||!G.emps[o]||!Number.isSafeInteger(lid)||lid<0||typeof t!=='string'||t.length>160||this.boardNoticeText(t)!==t||
     !num(d)||d<0||d>G.day)continue;
    const k=o+':'+lid+':'+t;if(seen.has(k))continue;seen.add(k);told.push([o,lid,t,d]);}
   outB.told=told;}
  return outB;
 },
});
/* P59 Aşama D — AI borsa kullanımı. Yalnız kendi bilgisi: aiBalance (kendi stok / gelir / sözleşme), Commerce.aiValue (evalOffer; RNG
   yok), görebildiği ilanlar. Başkasının stoğunu okumaz. Ay başına AI başına bir tur (Commerce.aiOpportunityTick içinde, aynı rota
   bütçesiyle); tur başına en çok bir yeni ilan ve iki yeni teklif. Karar sırası kimliğe göre deterministik. */
Object.assign(Commerce,{
 /* SAVUNMA-BORSA-V1: routes = AI başına 30 günlük rota payı (üç tura bölünür). 16'da tur başına 5–6 kalıyor, aylık taslağın ilk
    karşı tarafında bitiyor, ilan ve teklif aşaması rota göremiyordu (ölçüm: borsa-miktar-tani). */
 boardAiCfg:{bids:3,scan:8,tries:2,margin:1.08,ask:1.15,offer:.85,routes:48},
 /* e'nin bakışından eşleşmenin değeri: owner ise ilan sahibi, değilse teklif veren. Dönüş {net,gain,cost,lock}. */
 boardValue(e,L,bidder,pay){
  const owner=e.id===L.by,a=G.emps[L.by],b=G.emps[bidder];if(!a||!b)return {net:-1e9,gain:0,cost:1,lock:true};
  const ports={source:tradeHubs(a)[0]??0,target:tradeHubs(b)[0]??0},n=this.boardDeal(L,bidder,pay,ports);
  const v=owner?this.aiValue(e,{from:bidder,to:L.by,give:n.want,want:n.give}):this.aiValue(e,n);
  return {net:v.net,gain:v.gain||0,cost:v.cost||0,lock:!!v.hardLock};
 },
 /* Kendi rezervini koruma: verdiği kaynak kendi aiBalance fazlasından (tek sefer) ya da aylık ihracat payından karşılanmalı. */
 boardAiCanGive(e,A,x,L){
  if(!x)return false;
  if(x.r==='etk')return (e.res.etk||0)-x.v>=60;
  if(isStrategicResource(x.r)){const keep=STRATEGIC[x.r]&&e.techs[STRATEGIC[x.r].apply]?strategicBatch(x.r):0;return (e.res[x.r]||0)-keep-this.committed(e,x.r)>=x.v&&(L.mode!=='monthly'||this.supplyForecast(e,x.r,x.v,L.every,L.months).ok);}
  const row=A[x.r];if(!row)return false;
  return L.mode==='monthly'?x.v*30/L.every<=row.export+1e-9&&row.stock-row.reserve>=x.v&&this.supplyForecast(e,x.r,x.v,L.every,L.months).ok:row.stock-row.reserve>=x.v;
 },
 boardAiGives(L,asOwner,pay){const goods={r:L.r,v:L.v};return (L.side==='sell')===asOwner?goods:pay;},
 /* P60: eşleşmenin fiziksel rota bilgisi (salt okunur): boardPlan (rota / izin / liman / kapasite; stok yok) + her yönün gerçek Commerce.route
    yolu → ETA (2 hazırlık günü + yol günleri; konvoylar paralel, en uzunu) ve sıçrama sayısı. Rota bütçesi verilirse her yol 1 birim. */
 boardRouteInfo(L,bidder,pay,{budget=null}={}){
  const r=this.boardPlan(L,bidder,pay,{routeOnly:true,budget});if(r.why)return {why:r.why};
  let eta=0,hops=0,cap=Infinity;   /* cap (P60): bulunan gerçek hattın sefer kapasitesi (routeVolume; legGate ile aynı ölçü) */
  for(const l of r.p?.legs||[]){
   if(budget){if(budget.routes<1)return {why:'Rota bütçesi'};budget.routes--;}
   const path=this.route(G.emps[l.e],G.emps[l.to],l.source,l.target,{volume:l.v,extended:!!l.extended,grants:undefined,portal:l.por});
   if(!path)return {why:'Limanlar arasında beş sıçrama içinde açık ve izinli bağlantı bulunamadı'};
   eta=Math.max(eta,this.pathDays(G.emps[l.e],path,l.por,2*this.prepareDays));hops=Math.max(hops,path.length-1);
   cap=Math.min(cap,this.volume(G.emps[l.e],l.source,l.target));
  }
  return {n:r.n,eta:Math.ceil(eta),hops,cap};
 },
 /* P60: AI'nın borsa kararında ETA kuralı (stratejik alımla aynı ölçü): 150 günü aşan teslim ekonomik değil. */
 boardEtaOk(info){return !!info&&!info.why&&info.eta<=150;},
 /* SAVUNMA-BORSA-V1: bir borsa turu ömürlü ucuz erişim taraması (yalnız AI, salt okunur, kayda girmez). e'nin limanından, bilinen ve
    düşman olmayan sistemlerle en çok hopLimit sıçramalık etaplarda varılabilen sistemler. Karşı tarafın bilgisi, hacim ve risk burada
    sayılmaz: sonuç gerek koşuldur; içinde olmayan hedef route() ile de bulunamaz. */
 boardReachOf(e,source){
  const memo=this._boardReach,key=e.id+':'+source;if(memo.has(key))return memo.get(key);
  const seen=new Map([[source,0]]),ends=this.portalOn(e)?culturePortalEnds():null;let ring=[source];
  while(ring.length){
   const next=[];
   for(const id of ring){
    const hops=seen.get(id);if(hops>=this.hopLimit)continue;
    for(const to of ends?.has(id)?G.sys[id].lanes.concat(ends.get(id)):G.sys[id].lanes){
     const n=G.sys[to],old=seen.get(to);if(old!==undefined&&old<=0)continue;
     if(n.cr>0||!this.known(e,n)||n.owner>=0&&e.war[n.owner])continue;
     const rk='r'+e.id+':'+to;let relay=memo.get(rk);if(relay===undefined){relay=this.relay(e,n);memo.set(rk,relay);}
     const h=relay?0:hops+1;if(old===undefined||h<old){seen.set(to,h);next.push(to);}
    }
   }
   ring=next;
  }
  memo.set(key,seen);return seen;
 },
 boardReachPairs(a,b){
  const key='p'+a.id+':'+b.id,memo=this._boardReach;if(memo.has(key))return memo.get(key);
  const S=this.autoTerminals(a),T=this.autoTerminals(b),out=[];
  for(const source of S){const go=this.boardReachOf(a,source);
   for(const target of T)if(source!==target&&go.has(target)&&this.boardReachOf(b,target).has(source))
    out.push({source,target,d:dist(G.sys[source],G.sys[target]),vol:this.volume(a,source,target)});}
  out.sort((x,y)=>x.d-y.d||x.source-y.source||x.target-y.target);memo.set(key,out);return out;
 },
 /* Uygulanabilirlik denemesi için karşılık (yalnız rota denetimi; değer değil): tek seferde Etki, aylıkta başka bir normal kaynak
    (aylık sözleşmeye Etki maddesi giremez — p59'da aylık AI ilanı bu yüzden hiç uygulanabilir çıkmıyordu). */
 boardProbePay(spec){return spec.price||(spec.mode==='once'?{r:'etk',v:1}:{r:this.resources.find(r=>r!==spec.r),v:1});},
 /* AI: taslak ilan için uygulanabilir karşı taraflar (salt okunur; rota bütçesi tüketir). P60: aday sırası önce kamuya açık talep
    (aynı kaynakta ters yönlü açık ilanı olan devlet — borsadaki görünür niyet), sonra mesafe; en çok 4 aday, her biri gerçek rota + ETA ≤ 150.
    Tek seferlikte miktar, uygulanabilir adayların İKİNCİ büyük hat hacmine (tek aday varsa onunkine, %90) iner: ilan tek bir ortağa göre
    boyutlanıp diğer teklifçilerin kapasitesini aşmasın (p59 500/23: 17 teklif kapasite yüzünden düştü). Rakibin stoğu okunmaz.
    Dönüş {c,v,n,eta} ya da null. */
 boardAiFeasible(a,spec,budget){
  const L={id:-1,by:a.id,side:spec.side,r:spec.r,v:spec.v,mode:spec.mode,every:spec.every,months:spec.months,price:spec.price||null,bids:[]},S=this.autoTerminals(a);
  const live=(this.boardState()?.list||[]).filter(X=>this.boardLive(X)&&X.r===spec.r&&X.side!==spec.side&&X.by!==a.id&&this.boardSees(a,X));
  const cands=G.emps.filter(c=>c!==a&&this.boardActor(c)&&this.boardSees(c,L)&&!this.pairGate(a,c,true))
   .map(c=>({c,ports:this.autoTerminals(c)})).filter(x=>x.ports.length)
   .filter(x=>!this._boardReach||isStrategicResource(spec.r)||this.boardReachPairs(a,x.c).length)
   .map(({c,ports})=>({c,ports,w:live.some(X=>X.by===c.id)?1:0,d:Math.min(...S.flatMap(s=>ports.map(t=>dist(G.sys[s],G.sys[t]))))}))
   .sort((x,y)=>y.w-x.w||x.d-y.d||x.c.id-y.c.id).slice(0,4);
  /* SAVUNMA-BORSA-V1: bütçe dört adaya yetmediğinde her tur aynı ilk adayı denemesin; başlangıç oyun gününe göre döner. */
  const turn=cands.length?Math.floor(G.day/10)%cands.length:0;cands.push(...cands.splice(0,turn));
  const ok=[],pay=this.boardProbePay(spec);
  /* P60 (500/16 kök neden: doğal açılan borsada 27 ayda 0 AI ilanı; uygulanamayan taslakların ilk engeli kapasite — tek seferlikte
     "yeterli kapasiteli hat yok" 124, aylıkta "sefer miktarı yol kapasitesini aşıyor" 164): miktar, rotası OLAN liman çiftinin kapasitesine
     göre boyutlanır. Tek sefer: en geniş çiftle denenir, kapasite yüzünden düşerse 20 birimlik yoklamanın bulduğu gerçek hattın %90'ına
     inip bir kez yeniden denenir. Aylık: boardPlan'ın denediği en yakın 6 çiftin en geniş hattına sefer miktarı ve sabit karşılık AYNI
     oranla iner (fiyat oranı korunur). Rota her denemede tek kanonik Commerce'den; bütçe aynen tüketilir. Sessiz miktar değişikliği yok:
     ilan küçültülmüş miktarla yayınlanır (AI kendi ilanı). */
  const capErr=w=>/kapasite/.test(w||'');
  for(const {c,ports} of cands){
   if(budget&&budget.routes<1)break;
   let v=spec.v,p=pay;
   /* SAVUNMA-BORSA-V1: tek seferlikte de karşılık miktarla aynı oranda iner (eskiden yalnız miktar iniyor, büyük taslak karşılıktan düşüyordu). */
   const at=n=>p.r==='etk'?p:{r:p.r,v:Math.max(1,Math.floor(pay.v*n/spec.v))};
   if(spec.mode==='once'){const top=.9*Math.max(0,...S.flatMap(s=>ports.map(t=>this.volume(a,s,t)))),wide=Math.max(v,p.r==='etk'?0:p.v);
    if(wide>top){v=Math.min(spec.v,Math.floor(spec.v*top/wide));p=at(v);}}
   if(spec.mode!=='once'){const vol=Math.max(0,...this._boardReach&&!isStrategicResource(spec.r)?this.boardReachPairs(a,c).slice(0,6).map(x=>x.vol):S.flatMap(s=>ports.map(t=>({s,t,d:dist(G.sys[s],G.sys[t])}))).sort((x,y)=>x.d-y.d||x.s-y.s||x.t-y.t).slice(0,6).map(x=>this.volume(a,x.s,x.t)));
    const top=Math.max(v,p.r==='etk'?0:p.v);if(top>vol){const k=vol/top;v=Math.floor(v*k);if(p.r!=='etk')p={r:p.r,v:Math.max(1,Math.floor(p.v*k))};}}
   if(v<(spec.mode==='once'?20:1))continue;
   if(budget)budget.routes--;
   let info=this.boardRouteInfo({...L,v,price:spec.price?p:null},c.id,p,{budget});
   if(spec.mode==='once'&&info&&capErr(info.why)&&v>20&&(!budget||budget.routes>0)){
    const small=at(20),probe=this.boardRouteInfo({...L,v:20,price:spec.price?small:null},c.id,small,{budget});
    if(probe&&!probe.why){const v2=Math.min(v,Math.floor(.9*probe.cap));if(v2>=20){v=v2;p=at(v);info=v2===20?probe:this.boardRouteInfo({...L,v:v2,price:spec.price?p:null},c.id,p,{budget});}}
   }
   /* SAVUNMA-BORSA-V1: ara limanların hacmi uç limanlardan küçük olabilir; aylık miktar bir kez aynı oranla yarıya iner. */
   if(spec.mode!=='once'&&this._boardReach&&info?.why&&info.why!=='Rota bütçesi'&&Math.max(v,p.v)>=20&&(!budget||budget.routes>1)){
    v=Math.floor(v/2);p=p.r==='etk'?p:{r:p.r,v:Math.max(1,Math.floor(p.v/2))};
    if(v>=1)info=this.boardRouteInfo({...L,v,price:spec.price?p:null},c.id,p,{budget});
   }
   if(this.boardEtaOk(info)){ok.push({c,v,eta:info.eta,p});if(spec.mode!=='once')break;}   /* aylıkta ilk uygun ortak yeter */
  }
  if(!ok.length)return null;
  const vs=ok.map(x=>x.v).sort((x,y)=>y-x),v=spec.mode==='once'?(vs[1]??vs[0]):ok[0].v;
  return {c:ok[0].c,v,n:ok.length,eta:Math.min(...ok.map(x=>x.eta)),price:spec.mode==='once'?null:ok[0].p};
 },
 /* Tek seferlik ilan için görünür üst sınır (yalnız bilgi): kendi limanlarından temaslı devletlerin TANINAN limanlarına en yüksek hat hacmi
    (freightPlan'ın routeVolume sınırı). Ortak yoksa 0. Salt okunur. */
 /* TİCARET-SAHA-MP-TAMAMLAMA.0: MP misafirinde bu işlev host'un aynı hesabıyla yer değiştirir (guest-stars); host verisi yoksa null =
    bilinmiyor (boardSpecIssue kesin ret vermez, form "denetleniyor" der). Tek oyunculu / host'ta her zaman sayı. */
 boardOnceCap(e){
  let best=0;const S=tradeHubs(e);
  for(const o of G.emps)if(o!==e&&!o.dead&&!o.wild&&e.contact?.[o.id]&&o.contact?.[e.id])for(const t of tradeHubs(o))if(this.identifiedPort(e,G.sys[t],o))for(const s of S)best=Math.max(best,routeVolume(e,s,t));
  return best;
 },
 /* P60: AI sabit fiyatı KENDİ değerlemesinden (boardValue doğrusal; counter ile aynı varsayım): karşılığı veriyorsa başabaşın %8 altı ve
    referans kurdan pahalı değil; karşılığı alıyorsa başabaşın %8 üstü ve referans kurun 1,6 katını aşmaz. Verdiği karşılık kendi rezervinden /
    aylık ihracat payından karşılanmalı. Değersizse null. */
 boardAiFixedPrice(a,A,spec,c){
  const K=this.boardAiCfg,P={...spec,id:-1,by:a.id,bids:[]},ref=spec.price,v0=this.boardValue(a,P,c.id,ref);
  if(v0.lock||!(v0.gain>0)||!(v0.cost>0))return null;
  const ownerPays=spec.side==='buy';let pv;
  if(ownerPays)pv=Math.min(ref.v,Math.floor(ref.v*v0.gain/v0.cost/K.margin));
  else{pv=Math.ceil(ref.v*v0.cost/v0.gain*K.margin);if(pv>ref.v*1.6)return null;pv=Math.max(pv,1);}
  if(!(pv>=1)||!this.boardQty(ref.r,pv))return null;
  const price={r:ref.r,v:pv},P2={...P,price},val=this.boardValue(a,P2,c.id,price);
  if(val.lock||val.net<=0||!this.boardAiCanGive(a,A,this.boardAiGives(P2,true,price),P2))return null;
  return price;
 },
 boardAiWould(e,L,B){const A=this.aiBalance(e),pay=this.boardTermsOf(L,B);
  if(!this.boardAiCanGive(e,A,this.boardAiGives(L,false,pay),L))return false;const v=this.boardValue(e,L,e.id,pay);return !v.lock&&v.net>0;},
 /* SAVUNMA-BORSA-V1: aylık alım talebi. Stok açığına (need) ek olarak, üretildiği hızda tüketilen kaynakta (stok iki aylık netin altında)
    aylık netin yarısı: talep ekonominin ölçeğiyle büyür. Gelen sözleşme kargosu düşülür. Karşılık yine yalnız ihracat payından. */
 boardAiDemand(row,incoming=0){return Math.max(0,Math.max(row.need,row.net>0&&row.stock<row.net*2?row.net*.5:0)-incoming);},
 boardAiWants(e,A,r){
  if(r==='etk')return false;
  if(isStrategicResource(r))return !!e.techs?.[STRATEGIC[r].apply]&&aiStrategicNeed(e,r)>0;
  const row=A[r];return !!row&&(row.need>0||row.stock<row.reserve*1.5||this.boardAiDemand(row)>0);
 },
 boardAiSchedule(){
  if(!this.boardOpen())return;
  const st=this.state(),slot=Math.floor(G.day/10);
  if(st.boardAiAt===slot)return;
  const peers=G.emps.filter(e=>e.id!==0&&e.ai&&this.boardActor(e)&&tradeHubs(e).length);
  if(!peers.length)return;
  st.boardAiAt=slot;
  // Borsanın aylık rota payını üç tura dağıt. İkili ticaretin imza kotası bu sırayı kesmez.
  const total=this.boardAiCfg.routes,routes=Math.floor(total/3)+Number(slot%3<total%3);
  const first=slot%peers.length;
  this._boardReach=new Map();
  try{for(let i=0;i<peers.length;i++)this.boardAiTick(peers[(first+i)%peers.length],{routes});}finally{this._boardReach=null;}
 },
 boardAiTick(a,budget){
  if(!this.boardOpen()||!this.boardActor(a)||!a.ai||a.id===0||!tradeHubs(a).length)return 0;
  const C=this.boardCfg,K=this.boardAiCfg,A=this.aiBalance(a);let acts=0;
  const list=()=>this.boardState()?.list||[];
  /* 1) Kendi ilanları: en iyi olumlu teklifi kabul et (son onay); olmazsa en yakın '?' teklifine karşı teklif; 30 günlük eksi teklifleri reddet. */
  for(const L of list().filter(L=>L.by===a.id&&this.boardLive(L))){
   if(G.day-L.born>=60&&!L.bids.some(B=>this.bidLive(B))&&
      (L.side==='buy'?!this.boardAiWants(a,A,L.r):!this.boardAiCanGive(a,A,{r:L.r,v:L.v},L))){
    this.boardClose(L,'cancelled','İhtiyaç veya ihraç fazlası değişti');acts++;
    (a.aiTalk||={})['borsa:'+L.r]={until:G.day+90,reason:'İlanın ihtiyacı veya fazlası değişti'};
    AIDiagnostics.note('borsa-cancel',a,null,'#'+L.id+' · ihtiyaç veya ihraç fazlası değişti');continue;
   }
   const rows=L.bids.filter(B=>['pending','agreed'].includes(B.st)).map(B=>{const pay=this.boardTermsOf(L,B);
    return {B,pay,v:this.boardValue(a,L,B.by,pay),can:this.boardAiCanGive(a,A,this.boardAiGives(L,true,pay),L)};});
   const ok=rows.filter(x=>x.can&&!x.v.lock&&x.v.net>0).sort((x,y)=>y.v.net-x.v.net||x.B.id-y.B.id);
   let done=false;
   for(const x of ok.slice(0,K.tries)){
    /* P60: son onaydan önce gerçek rota + ETA (≤150 gün); yetişmeyecek teslim kabul edilmez */
    const info=this.boardRouteInfo(L,x.B.by,x.pay,{budget});if(!this.boardEtaOk(info)){AIDiagnostics.note('borsa-eta',a,G.emps[x.B.by],'#'+L.id+' '+(info.why||info.eta+' gün'));continue;}
    const r=this.boardAccept(a,L.id,x.B.id);if(r.ok){acts++;done=true;AIDiagnostics.note('borsa-accept',a,G.emps[x.B.by],'#'+L.id+' ETA '+info.eta+' gün · '+info.hops+' sıçrama');break;}}
   if(done)continue;
   if(!L.price){const near=rows.filter(x=>x.B.st==='pending'&&x.B.rounds<C.rounds&&!x.v.lock&&x.v.gain>0&&x.v.net<=0).sort((x,y)=>y.v.net-x.v.net||x.B.id-y.B.id)[0];
    if(near){/* ilan sahibi alıyorsa karşılığı azalt, satıyorsa artır: değer doğrusal kabul edilir (ölçülü oran, en çok %60) */
     const sell=L.side==='sell',ratio=sell?near.v.cost/near.v.gain*K.margin:near.v.gain/near.v.cost/K.margin;
     const w=sell?Math.ceil(near.pay.v*ratio):Math.floor(near.pay.v*ratio);
     if(Number.isFinite(w)&&w>=1&&(sell?w<=near.pay.v*1.6:w>=near.pay.v*.6)&&w!==near.pay.v&&this.boardQty(near.pay.r,w)){
      const r=this.boardCounter(a,L.id,near.B.id,{r:near.pay.r,v:w});if(r.ok){acts++;AIDiagnostics.note('borsa-counter',a,G.emps[near.B.by],'#'+L.id+' '+w);}}}}
   for(const x of rows)if(this.bidLive(x.B)&&x.B.st==='pending'&&G.day-(x.B.at??x.B.born)>=30&&!(x.can&&x.v.net>0))this.boardReject(a,L.id,x.B.id);
  }
  /* 2) Kendi tekliflerine gelen karşı teklifler: olumluysa kabul (ilan sahibinin son onayına), değilse geri çek. */
  for(const L of list())for(const B of L.bids)if(B.by===a.id&&B.st==='countered'&&this.boardLive(L)){
   const can=this.boardAiCanGive(a,A,this.boardAiGives(L,false,B.ctr),L),v=this.boardValue(a,L,a.id,B.ctr);
   const r=this.boardReply(a,L.id,B.id,can&&!v.lock&&v.net>0?'accept':'reject');if(r.ok)acts++;}
  /* 3) Yeni ilan: kendi fazlası (serbest fiyat '?', tek sefer) ya da kendi açığı (alış ilanı '?'). Aylık: hem fazla hem açık varsa. */
  /* SAVUNMA-BORSA-V1: ilan taslağı kalan rota payının en çok yarısını kullanır; başkalarının ilanlarına teklif aşaması rotasız kalmaz. */
  const share=budget?{routes:Math.ceil(budget.routes/2)}:budget,held=share?budget.routes-share.routes:0;
  const mine=list().filter(L=>L.by===a.id&&this.boardLive(L));
  if(mine.length<C.perAi&&(a.res.etk||0)>=this.boardFee()+80){
   /* P60: açık = gelen sözleşme kargosuyla karşılanmayan ihtiyaç (aiBalance.need gelen kargoyu saymıyordu) */
   const incoming={};
   for(const c of this.state().contracts){
    if(c.once||this.closed(c)||c.status==='blocked'||c.next>G.day+30||c.lastDelivery===null)continue;
    for(const leg of c.legs)if(leg.to===a.id&&c.delivered[leg.r]>0)
     incoming[leg.r]=(incoming[leg.r]||0)+leg.v*30/leg.every;
   }
   const unmet=r=>this.boardAiDemand(A[r],incoming[r]||0);
   const need=this.resources.filter(r=>unmet(r)>=1&&!mine.some(L=>L.r===r)).sort((x,y)=>unmet(y)-unmet(x)||x.localeCompare(y))[0];
   /* SAVUNMA-BORSA-V1: sefer hacmi sınırlı (hat ~40–120 birim); ihraç malı bir seferde taşınabilen payın kur değerine göre seçilir,
      açığı kapatılacak mal satılmaz. */
   const ref=r=>MARKET_RES.includes(r)?marketPrice(r):1,carry=r=>Math.min(100,A[r].export)*ref(r);
   const exp=this.resources.filter(r=>r!==need&&A[r].export>=2&&A[r].stock-A[r].reserve>=60&&!mine.some(L=>L.r===r)).sort((x,y)=>carry(y)-carry(x)||A[y].export-A[x].export||x.localeCompare(y))[0];
   const cool=r=>a.aiTalk?.['borsa:'+r]?.until>G.day;
   /* Aday sırası (P60): (1) AYLIK SABİT FİYAT — gerçek açık için aylık alım, karşılığı aylık ihracat payından (ör. 20 Enerji/ay al ·
      15 Mineral/ay ver); (2) gerçek açık için tek seferlik alım '?'; (3) fazla satışı tek sefer — açığı varsa SABİT FİYAT (karşılık açık
      kaynağı), yoksa '?'; (4) aylık '?' satış. Fiyat: kamuya açık referans kur (marketPrice; yalnız bilgi) ve AI'nın kendi değerlemesi
      (boardValue > 0). Bir turda en çok K.tries uygulanabilirlik denemesi; uygulanamayan mal 90 gün yeniden denenmez. Ücret eşleşmede. */
   const specs=[];
   if(G.cfg.strategic&&!mine.some(L=>L.mode==='monthly')){
    // Strategic extraction is credited separately from the recurring e.inc balance.
    const produced=EconomyLedger.state()?.empires[a.id]?.events.findLast(ev=>
      ev.day>G.day-30&&ev.kind==='production'&&ev.label==='Stratejik hammadde çıkarma')?.changes;
    const rare=produced&&STRATEGIC_IDS.find(r=>!cool(r)&&!mine.some(L=>L.r===r)&&(produced[r]||0)>0&&
      (a.res[r]||0)>=2*strategicBatch(r)&&this.supplyForecast(a,r,1,30,3).ok);
    if(rare)specs.push({side:'sell',r:rare,v:1,mode:'monthly',every:30,months:3,price:null,days:120,tag:'monthly-material'});
   }
   /* SAVUNMA-BORSA-V1: normal malda aylık ilan tek taneyle sınırlı değil (toplam AI ilan sınırı perAi aynen); açığı olmayan üretici de aylık satar. */
   if(exp&&need&&!cool(need)&&A[exp].export>=2){
    let v=Math.max(5,Math.min(1000,Math.ceil(unmet(need)))),pv=Math.ceil(v*ref(need)/ref(exp));
    const cap=Math.floor(A[exp].export);if(pv>cap){v=Math.floor(v*cap/pv);pv=Math.ceil(v*ref(need)/ref(exp));}
    if(v>=5&&pv>=1&&pv<=cap)specs.push({side:'buy',r:need,v,mode:'monthly',every:30,months:12,price:{r:exp,v:pv},days:120,tag:'monthly-fixed'});
   }
   const flow=r=>Math.floor(Math.min(A[r].net,A[r].export)*.8);
   const free=this.resources.filter(r=>r!==need&&!cool(r)&&!mine.some(L=>L.r===r)&&flow(r)>=10).sort((x,y)=>Math.min(100,flow(y))*ref(y)-Math.min(100,flow(x))*ref(x)||x.localeCompare(y))[0];
   if(free)specs.push({side:'sell',r:free,v:Math.min(1000,flow(free)),mode:'monthly',every:30,months:12,price:null,days:120,tag:'monthly-free'});
   if(need&&!cool(need))specs.push({side:'buy',r:need,v:Math.floor(Math.min(1000,Math.max(40,unmet(need)*8))),mode:'once',price:null,days:120,tag:'once-buy'});
   /* Tek seferlik fazla satışı yalnız açık aylık ilanı yokken ve en az 40 birimken (hatta sığan miktar): önemsiz kargo ilanı defteri doldurmaz. */
   if(exp&&!mine.some(L=>L.mode==='monthly')){const v=Math.floor(Math.min(1000,(A[exp].stock-A[exp].reserve)*.5));
    specs.push({side:'sell',r:exp,v,mode:'once',price:need&&need!==exp?{r:need,v:Math.max(1,Math.floor(v*ref(exp)/ref(need)*.9))}:null,days:120,tag:need&&need!==exp?'once-fixed':'once-sell'});}
   let tried=0;
   const infeasible=new Set();
   for(const spec of specs){
    if(tried>=K.tries||cool(spec.r)||spec.v<(spec.mode==='monthly'?1:20))continue;tried++;
    const fit=this.boardAiFeasible(a,spec,share);
    if(fit&&spec.mode==='monthly'){spec.v=fit.v;if(spec.price&&fit.price)spec.price=fit.price;}   /* P60: hat kapasitesine inen aylık miktar (oran korunur) */
    /* sabit fiyat: verilen karşılık kendi rezervinden / aylık ihracat payından karşılanmalı ve kendi değerlemesinde olumlu olmalı */
    if(fit&&spec.price){const price=this.boardAiFixedPrice(a,A,{...spec,v:spec.mode==='once'?fit.v:spec.v},fit.c);
     if(price)spec.price=price;else spec.price=null;}   /* değersiz sabit fiyat → serbest '?' ilan (karşı teklif turu kendi değerlemesiyle) */
    if(fit&&(spec.mode==='monthly'||(spec.v=fit.v)>=(spec.side==='sell'?40:20))){const tag=spec.tag;delete spec.tag;const r=this.boardPost(a,spec);
     if(r.ok){acts++;infeasible.delete(spec.r);(a.aiTalk||={})['borsa:'+spec.r]={until:G.day+30,reason:'Borsa ilanı'};AIDiagnostics.note('borsa-post',a,null,tag+' '+this.boardLine(this.boardGet(r.id))+' · '+fit.n+' ortak · ETA ≥'+fit.eta);break;}}
    else if(!share||share.routes>0)infeasible.add(spec.r);
    if(share&&share.routes<1)break;
   }
   for(const r of infeasible)if(!cool(r))(a.aiTalk||={})['borsa:'+r]={until:G.day+30,reason:'Borsa ilanı uygulanamaz'};
  }
  if(budget)budget.routes=held+share.routes;
  /* 4) Başkalarının ilanlarına teklif (görebildiği, temaslı, açık ilanlar; kimliğe göre sıra). */
  let bids=list().reduce((n,L)=>n+L.bids.filter(B=>B.by===a.id&&this.bidLive(B)).length,0),tries=0;
  for(const L of list()){
   if(bids>=K.bids||tries>=K.scan||budget&&budget.routes<2)break;
   if(!this.boardLive(L)||L.by===a.id||G.day>=L.until||!this.boardSees(a,L)||L.bids.some(B=>B.by===a.id)||this.pairGate(a,G.emps[L.by],true))continue;
   const sell=L.side==='sell';   /* sell: a malı alır, karşılık öder; buy: a malı verir, karşılık alır */
   if(sell?!this.boardAiWants(a,A,L.r):!this.boardAiCanGive(a,A,{r:L.r,v:L.v},L))continue;
   tries++;let pay=L.price;
   if(!pay){
    const opts=sell?this.resources.filter(r=>r!==L.r&&A[r].export>=1).concat(L.mode==='once'&&(a.res.etk||0)>=200?['etk']:[])
                   :this.resources.filter(r=>r!==L.r&&this.boardAiWants(a,A,r)).concat(L.mode==='once'?['etk']:[]);
    if(L.mode==='monthly'&&G.cfg.strategic)for(const r of STRATEGIC_IDS)
     if(r!==L.r&&(sell?this.boardAiCanGive(a,A,{r,v:1},L):this.boardAiWants(a,A,r)))opts.push(r);
    let best=null;
    for(const r of opts){const probe={r,v:L.v},v=this.boardValue(a,L,a.id,probe);if(v.lock||v.gain<=0||v.cost<=0)continue;
     const w=sell?Math.floor(L.v*v.gain/v.cost*K.offer):Math.ceil(L.v*v.cost/v.gain*K.ask);
     const x={r,v:w};if(!this.boardQty(r,w)||sell&&!this.boardAiCanGive(a,A,x,L))continue;
     const vv=this.boardValue(a,L,a.id,x);if(vv.lock||vv.net<=0)continue;if(!best||vv.net>best.net)best={pay:x,net:vv.net};}
    if(!best)continue;pay=best.pay;
   }else{if(sell&&!this.boardAiCanGive(a,A,pay,L))continue;const v=this.boardValue(a,L,a.id,pay);if(v.lock||v.net<=0)continue;}
   /* P60: teklif öncesi kendi gerçek rotası + ETA (≤150 gün); ilan sahibinin bir başka ortağa rota bulmuş olması yetmez */
   const info=this.boardRouteInfo(L,a.id,pay,{budget});if(!this.boardEtaOk(info))continue;
   const r=this.boardBid(a,L.id,pay,L.rev);if(r.ok){bids++;acts++;AIDiagnostics.note('borsa-bid',a,G.emps[L.by],'#'+L.id+' '+this.boardTerms(pay)+' · ETA '+info.eta+' gün');}
  }
  return acts;
 },
});
/* İlan bildirimleri: tek oyunculuda / host'ta oyuncunun bildirim kartı (karar Borsa penceresinde); MP host'u bu işlevi sarar ve uzak insan
   taraflara aynı metni iletir. AI'ya bildirim gitmez (AI defteri kendi turunda okur). */
function boardNote(ids,text,cls,id){
  if(typeof G!=='undefined'&&G.p&&G.p.ai===false&&Array.isArray(ids)&&ids.includes(G.p.id)&&typeof UI!=='undefined'&&typeof UI.notify==='function'){
    const key='borsa:'+(+id||0)+':'+String(text).slice(0,80);
    /* FED-HARITA-TICARET-UX.0 (39): aynı anahtarlı eski kart duruyorsa gerçek yeni olay onu tazeler (eskiden UI.notify yenisini sessizce atıyordu) */
    if(Array.isArray(G.inbox)&&G.inbox.some(n=>n.kind==='borsa'&&n.key===key)){G.inbox=G.inbox.filter(n=>!(n.kind==='borsa'&&n.key===key&&n.uid!==G.minNote));}
    UI.notify({kind:'borsa',data:Number.isSafeInteger(+id)?+id:0,key,ico:'💱',cls:cls||'sci',title:String(text).slice(0,90),sub:String(text).slice(0,300)});
  }
  return text;
}
/* TİCARET-SON-EKSİKLER.0: transit onayı / izin süresi bildirimleri. Tek oyunculuda ve host'ta oyuncunun bildirim kartı (Gelen kutusu
   kaydı değil; karar TİCARET → Liman izinleri bölümünde); MP host'u bu işlevi sarar ve uzak insan taraflara aynı metni iletir. */
function transitNote(ids,text,cls,id){
  if(typeof G!=='undefined'&&G.p&&G.p.ai===false&&Array.isArray(ids)&&ids.includes(G.p.id)&&typeof UI!=='undefined'&&typeof UI.notify==='function')
    UI.notify({kind:'transit',data:Number.isSafeInteger(+id)?+id:0,key:'transit:'+(+id||0)+':'+String(text).slice(0,80),ico:'⚓',cls:cls||'sci',title:String(text).slice(0,90),sub:String(text).slice(0,300)});
  return text;
}
