'use strict';
/* Physical shipments share one loading, movement, loss and delivery ledger. */
const Commerce={
 resources:['ene','min','yiy','ala','tuk'],strategicNear:2,maxContracts:128,maxPerEmpire:12,maxConvoys:256,historyLimit:256,speed:18,prepareDays:2,waitLimit:180,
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
 port(e,id){return !!e&&!e.dead&&G.sys[id]?.planets.some(p=>p.owner===e.id&&p.col?.b?.liman>0);},
 pairGate(a,b,once=false){if(!a||!b||a===b||a.dead||b.dead||a.wild||b.wild||a.crisisSide||b.crisisSide)return 'Taraflardan biri geçerli değil';if(a.war[b.id]||b.war[a.id])return 'Savaş nedeniyle ticaret kapalı';if(!a.contact?.[b.id]||!b.contact?.[a.id]||diploBlocked(a,b))return 'Diplomatik temas kapalı';if(tradeBlocked(a,b))return 'Ambargo / ticari yaptırım';if(!once&&(!a.pact?.[b.id]||!b.pact?.[a.id]))return 'Genel ticaret anlaşması yok';return null;},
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
  if(!owner||owner.dead||!carrier.contact?.[owner.id]||owner.war[carrier.id]||carrier.war[owner.id]||
     diploBlocked(owner,carrier)||embargoOn(owner,carrier.id)||embargoOn(carrier,owner.id))return false;
  if(owner.portTransit?.[carrier.id]>G.day||grants?.has(owner.id+':'+carrier.id))return true;
  const f=findFed(carrier);
  return !!(f?.laws?.ticaret&&f.members.includes(owner.id));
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
  const ordinary=routeVolume(a,from,to);
  return extended?ordinary+8*Number(G.sys[from].built?.tic_ist!==undefined)+8*Number(G.sys[to].built?.tic_ist!==undefined):ordinary;
 },
 openEdge(a,b,from,to,extended=false,grants){
  const s=G.sys[to];
  return !!s&&G.sys[from]?.lanes.includes(to)&&!(s.cr>0)&&this.known(a,s)&&this.known(b,s)&&
   !(s.owner>=0&&(a.war[s.owner]||b.war[s.owner]))&&
   (!extended||s.owner<0||s.owner===a.id||s.owner===b.id||this.portRight(G.emps[s.owner],a,grants));
 },
 route(a,b,source,target,{inFlight=false,avoidObserved=false,initialHops=0,initialPort=source,grants,volume=0,extended=false}={}){
  if(!G.sys[source]||!G.sys[target]||source===target||initialHops>3)return null;
  if(extended&&!this.strategicLogistics(a,b))return null;
  if(!inFlight&&(!this.identifiedPort(a,G.sys[target],b)||!this.identifiedPort(b,G.sys[source],a)))return null;
  const risk=avoidObserved?this.aiHazards(a):null;
  if(risk?.has(source)||!inFlight&&G.raids?.[this.key(source,target)]>G.day)return null;
  // Positive travel times. A system reached with fuel for another leg is a distinct state.
  const queue=[],best=new Map(),relays=new Map();
  const enqueue=(id,hops,cost,parent,origin)=>{
   const key=volume?(origin*G.sys.length+id)*4+hops:id*4+hops;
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
   if(row.hops>=3)continue;
   const s=G.sys[row.id];
   for(const id of s.lanes){
    if(!this.openEdge(a,b,s.id,id,extended,grants)||risk?.has(id))continue;
    let repeat=false;for(let r=row;r;r=r.parent)if(r.id===id){repeat=true;break;}
    if(repeat)continue;
    const n=G.sys[id];
    if(!relays.has(id))relays.set(id,this.relay(a,n,grants,extended));
    const days=row.cost+Math.max(1,dist(s,n)/this.speed);
    const fits=!volume||id!==target&&!relays.get(id)||this.capacity(a,row.origin,id,extended)>=volume;
    if(id===target&&!fits)continue;
    const stop=id!==target&&relays.get(id)&&fits;
    enqueue(id,stop?0:row.hops+1,days,row,stop?id:row.origin);
    if(stop&&volume&&row.hops<2)enqueue(id,row.hops+1,days,row,row.origin);
   }
  }
  return null;
 },
 legGate(a,b,it,{stock=false,once=false,pact=false,grants,live=false}={}){
  const why=this.pairGate(a,b,once||pact);if(why)return why;
  const rare=isStrategicResource(it.r);
  if(!this.cargoResource(it.r)||!Number.isFinite(it.v)||it.v<=0||it.v>1000||rare&&(!once||!Number.isInteger(it.v)||it.v>12))return 'Geçersiz kargo kaynağı / miktarı';
  if(!Number.isInteger(it.source)||!Number.isInteger(it.target)||!this.port(a,it.source)||!this.port(b,it.target)||it.source===it.target)return 'Çıkış veya varış limanı geçerli değil';
  if(G.sys[it.source].cr>0||G.sys[it.target].cr>0)return 'Ticaret limanı aktif çatışma / abluka altında';
  if(!Number.isInteger(it.every)||it.every<30||it.every>180||!Number.isInteger(it.months)||it.months<3||it.months>120)return 'Sıklık 30–180 gün, süre 3–120 ay olmalı';
  if(it.v>routeVolume(a,it.source,it.target))return 'Sefer miktarı yol kapasitesini aşıyor';
  const route=rare||live||grants?.size
   ?this.route(a,b,it.source,it.target,{grants,volume:it.v,extended:!!it.extended,avoidObserved:rare})
   :this.aiQuoteRoute(a,b,it.source,it.target,it.v);
  if(!route)return rare?'Stratejik kargo için açık ve izinli bağlantı bulunamadı':'Limanlar arasında üç sıçrama içinde açık ve izinli bağlantı bulunamadı';
  if(stock&&(!Number.isFinite(a.res[it.r])||a.res[it.r]<it.v))return 'İlk sefer için depoda yeterli '+RES[it.r].n+' yok';return null;
 },
 signature(n){return JSON.stringify([n.from,n.to,n.give,n.want]);},
 // Produce the same transport obligations for preview and commit. Project only rights in this offer.
 freightPlan(n,{proposal=false,near=0}={}){
  const a=G.emps[n.from],b=G.emps[n.to],st=this.state(),legs=[],grants=new Set();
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
   let best=null,S=tradeHubs(from),D=tradeHubs(to);
   /* STRATEJİK-TALEP.1: near>0 (yalnız AI stratejik alım önizlemesi) her yanda karşı tarafa düz çizgide en yakın near liman; verilmezse tüm çiftler aynen */
   if(near>0){const gap=(id,set)=>Math.min(...set.map(o=>dist(G.sys[id],G.sys[o])));
    const S0=S.slice().sort((x,y)=>gap(x,D)-gap(y,D)||x-y).slice(0,near);D=D.slice().sort((x,y)=>gap(x,S0)-gap(y,S0)||x-y).slice(0,near);S=S0;}
   for(const source of S)for(const target of D){
    if(source===target||G.sys[source].cr>0||G.sys[target].cr>0||amount>routeVolume(from,source,target))continue;
    const options={grants,volume:amount,avoidObserved:rare};
    const local=this.route(from,to,source,target,options);
    const path=local||(rare&&this.route(from,to,source,target,{...options,extended:true}));if(!path)continue;
    const extended=!local;
    const cost=path.slice(1).reduce((sum,id,i)=>sum+Math.max(1,dist(G.sys[path[i]],G.sys[id])/this.speed),0);
    if(!best||best.extended&&!extended||best.extended===extended&&(cost<best.cost||cost===best.cost&&(source<best.source||source===best.source&&target<best.target)))
     best={source,target,cost,extended,path};
   }
   if(!best)return {why:'Tek seferlik yük için yeterli kapasiteli, açık ve izinli liman hattı yok'};
   for(const it of goods)legs.push({...it,source:best.source,target:best.target,e:from.id,to:to.id,every:30,months:3,
    ...(best.extended?{extended:true,fuel:this.fuel(best.path)}:{})});
  }
  if(!once){
   const [x,y]=legs;
   if(legs.length!==2||x.e===y.e||x.source!==y.target||x.target!==y.source||x.every!==y.every||x.months!==y.months||x.r===y.r)return {why:'İki karşı seferin limanları, sıklığı ve süresi eşleşmeli'};
  }
  if(!legs.length)return {legs,once};
  const active=st.contracts.filter(c=>!this.closed(c));
  if(active.length>=this.maxContracts||[a,b].some(e=>active.filter(c=>c.a===e.id||c.b===e.id).length>=this.maxPerEmpire))return {why:'Aktif sözleşme sınırı dolu'};
  for(const l of legs){
   const from=G.emps[l.e],why=this.legGate(from,G.emps[l.to],l,{stock:!proposal,once,grants,pact:all.some(i=>i.t==='pact')});if(why)return {why};
   const onLine=i=>i.e===l.e&&i.source===l.source&&i.target===l.target;
   const used=active.flatMap(c=>c.legs).concat(legs).filter(onLine).reduce((sum,i)=>sum+i.v*30/i.every,0);
   if(used>routeVolume(from,l.source,l.target)+1e-7)return {why:'Aylık hat kapasitesi dolu'};
  }
  if(!proposal&&legs.some(l=>l.extended))for(const giver of [a,b]){
   const fuel=legs.filter(l=>l.e===giver.id).reduce((sum,l)=>sum+(l.fuel||0),0);
   const items=giver===a?sides[0][2]:sides[1][2];
   const energy=items.filter(i=>i.r==='ene'&&(i.t==='res'||i.t==='cargo')).reduce((sum,i)=>sum+i.v,0);
   if(fuel&&giver.res.ene<energy+fuel)return {why:'Stratejik konvoy için yeterli yakıt enerjisi yok'};
  }
  if(st.contracts.some(c=>c.signature===this.signature(n)&&(!this.closed(c)||once&&G.day<c.born+30)))return {why:'Bu sevkiyat zaten imzalandı'};
  return {legs,once};
 },
 stops(a,path,grants){
  return path.filter((id,i)=>i===0||i===path.length-1||this.relay(a,G.sys[id],grants));
 },
 preview(a,b,source,target){
  const closed={open:false,stops:[],missing:[]};
  if(this.pairGate(a,b)||!this.port(a,source)||!this.port(b,target)||!this.identifiedPort(a,G.sys[target],b))return closed;
  const grants=new Set();let path=this.route(a,b,source,target);
  const open=!!path;
  if(!path){
   for(const e of G.emps)if(e!==a&&!e.dead&&a.contact[e.id])grants.add(e.id+':'+a.id);
   path=this.route(a,b,source,target,{grants});
   if(!path)return closed;
  }
  const missing=new Set();
  const stops=this.stops(a,path,grants).map((id,i,all)=>{
   if(i===0||i===all.length-1)return {id};
   const known=G.sys[id].planets.filter(p=>p.col?.b?.liman&&this.identifiedPort(a,G.sys[id],G.emps[p.owner]));
   const pl=known.find(p=>this.portRight(G.emps[p.owner],a))||known.find(p=>this.portRight(G.emps[p.owner],a,grants));
   if(!pl)return {id};
   if(!this.portRight(G.emps[pl.owner],a))missing.add(pl.owner);
   return {id,owner:pl.owner};
  });
  const days=2*this.prepareDays+path.slice(1).reduce((n,id,i)=>n+Math.max(1,dist(G.sys[id],G.sys[path[i]])/this.speed),0);
  return {open,stops,missing:[...missing],days:Math.ceil(days)};
 },
 remainingRoute(v,a,b){
  let hops=v.hops??v.step,origin=v.legSource??v.source;
  for(let i=v.step;i<v.route.length-1;i++){
   const here=G.sys[v.route[i]],next=v.route[i+1];
   const extended=!!v.extended;
   if((i!==v.step||v.t===0)&&(extended?this.relay(a,here,null,true):this.memoRelay(a,here))&&this.capacity(a,origin,here.id,extended)>=v.amount){hops=0;origin=here.id;}
   if(++hops>3||!(extended?this.openEdge(a,b,here.id,next,true):this.memoEdge(a,b,here.id,next))||next===v.target&&this.capacity(a,origin,next,extended)<v.amount)return here;
  }
  return null;
 },
 quote(n){return this.freightPlan(n).why||null;},
 sign(n){
  const {legs,once,why}=this.freightPlan(n);if(why)throw Error(why);if(!legs.length)return;
  const st=this.state(),c={id:st.nextContract++,a:n.from,b:n.to,signature:this.signature(n),legs,
   born:G.day,until:G.day+(once?180:legs[0].months*30),next:G.day+this.prepareDays,cycle:0,status:'active',
   reason:'İmzalandı · ilk yükleme bekleniyor',delivered:{},lost:{},lastDelivery:null};
  if(once){c.once=true;if([n.give,n.want].some(items=>!items.length)&&n.give.concat(n.want).every(i=>i.t==='cargo'))c.gift=true;}
  st.contracts.push(c);return c;
 },
 cancel(id,actor){const c=this.state().contracts.find(c=>c.id===+id);if(!c||![c.a,c.b].includes(actor?.id)||this.closed(c))return {ok:false,why:'Sözleşme yok veya yetkin yok'};c.status='cancelled';c.reason='Yeni sefer yok; yoldaki yük geçerli limana teslim edilir. Anlaşma/liman kapalıysa en çok 180 gün bekler.';return {ok:true};},
 note(c,event){c.history=c.history||[];c.history.push({day:G.day,event});if(c.history.length>12)c.history.shift();},
 dispatch(c){
  const st=this.state();if(this.closed(c))return false;
  if(G.day>=c.until){c.status='expired';c.reason='Süre doldu; yeni sefer yok, yoldaki kargolar ayrı sonuçlanır';return false;}
  if(st.convoys.some(v=>v.contract===c.id&&!this.terminal(v))){c.status='waiting';c.reason='Önceki karşılıklı sefer tamamlanıyor';return false;}
  if(st.convoys.filter(v=>!this.terminal(v)).length+c.legs.length>this.maxConvoys){c.status='waiting';c.reason='256 aktif konvoy sınırı; yük depoda, sevkiyat bekliyor';return false;}
  const legs=[];
  for(const l of c.legs){
   const a=G.emps[l.e],b=G.emps[l.to],why=this.legGate(a,b,l,{stock:true,once:c.once});
   if(why){c.status='blocked';c.reason=why;return false;}
   const sameLine=i=>i.e===l.e&&i.source===l.source&&i.target===l.target;
   const used=st.convoys.filter(v=>sameLine(v)&&v.started>G.day-30).reduce((sum,v)=>sum+v.loaded,0);
   const pending=legs.filter(sameLine).reduce((sum,i)=>sum+i.v,0);
   if(used+pending+l.v>routeVolume(a,l.source,l.target)+1e-7){
    c.status='waiting';c.reason='Son 30 günlük rota kapasitesi dolu; yük depoda bekliyor';return false;
   }
   const options={volume:l.v,extended:!!l.extended};
   const path=this.route(a,b,l.source,l.target,{...options,avoidObserved:true})||(!isStrategicResource(l.r)&&this.route(a,b,l.source,l.target,options));
   if(!path){c.status='blocked';c.reason='Yüklemede liman erişimi değişti';return false;}
   const fuel=l.extended?this.fuel(path):0;
   const energy=legs.filter(x=>x.e===l.e).reduce((sum,x)=>sum+(x.fuel||0)+(x.r==='ene'?x.v:0),0)+fuel+(l.r==='ene'?l.v:0);
   if((fuel||legs.some(x=>x.e===l.e&&x.fuel))&&a.res.ene<energy){c.status='waiting';c.reason='Stratejik konvoy yakıtı için enerji yetersiz';return false;}
   legs.push({...l,route:path,...(l.extended?{fuel}:{})});
  }
  // Validate both outgoing loads before touching either stock. No partial cycle debt.
  for(const l of legs){G.emps[l.e].res[l.r]-=l.v;if(l.fuel)G.emps[l.e].res.ene-=l.fuel;}
  c.cycle++;c.next=G.day+c.legs[0].every;c.status='active';c.reason='İki yön ayrı teslim edilir; kayıp karşı seferi geri almaz';
  for(let i=0;i<legs.length;i++){
   const l=legs[i],sy=G.sys[l.source],v={id:st.nextConvoy++,contract:c.id,cycle:c.cycle,leg:i,e:l.e,to:l.to,source:l.source,target:l.target,r:l.r,loaded:l.v,amount:l.v,delivered:0,lost:0,plundered:0,route:l.route,step:0,t:0,at:l.source,x:sy.x,y:sy.y,status:'preparing',reason:'Yük ayrıldı; alıcıya henüz eklenmedi',depart:G.day+this.prepareDays,started:G.day,updated:G.day,blockedSince:null,retryAt:G.day,riskAt:-1,attackers:[],receipt:null,history:[]};
   if(l.extended){v.extended=true;v.fuel=l.fuel;}
   if(c.once)v.once=true;st.convoys.push(v);this.add(v.e,'loaded',v.r,v.loaded);this.note(v,'loaded');
  }
  if(c.once){c.status='expired';c.reason='Tek seferlik yük depodan çıktı · konvoy varışı bekleniyor';}
  return true;
 },
 finish(v,status,reason){if(this.terminal(v))return false;const c=this.state().contracts.find(c=>c.id===v.contract),n=v.amount;
  if(status==='delivered'){
   if(v.at!==v.target||v.route[v.step]!==v.target||!this.port(G.emps[v.to],v.target)||this.pairGate(G.emps[v.e],G.emps[v.to],c?.once))return false;
   const to=G.emps[v.to];if(!to||to.dead)return this.finish(v,'destroyed','Alıcı devlet yok oldu; kargo kaybedildi');
   const stock=to.res[v.r]??(isStrategicResource(v.r)?0:NaN);
   if(!Number.isFinite(stock)||stock+n>Number.MAX_SAFE_INTEGER){v.status='blocked';v.reason='Alıcı depo sayı sınırı';return false;}
   to.res[v.r]=stock+n;v.delivered+=n;this.add(v.e,'sent',v.r,n);this.add(v.to,'received',v.r,n);const s=this.stats(v.e);s.deliveries++;s.lastDay=G.day;
   if(c){c.delivered[v.r]=(c.delivered[v.r]||0)+n;c.lastDelivery=G.day;}
   if(c?.gift&&!giftOnCooldown(G.emps[v.e],to)){
    const donor=G.emps[v.e],reward=dealGoodwill(to,donor,{from:v.e,to:v.to,give:[{t:'res',r:v.r,v:n}],want:[]});
    if(reward>0){to.rel[v.e]=clamp(to.rel[v.e]+reward,-100,100);(donor.giftAt||={})[v.to]=G.memAge||0;}
   }
   if(c&&n>0&&c.cycle>=2&&G.day-c.born>=180&&typeof rememberEvidence==='function')rememberEvidence(to,G.emps[v.e],'ticaretGuveni','freight:'+v.id,6);
   const e=G.emps[v.e];e.tradeFlow=e.tradeFlow||{};e.tradeFlow[v.to]=(e.tradeFlow[v.to]||0)+n;
  }else{v.lost+=n;this.add(v.e,'lost',v.r,n);this.add(v.e,'destroyed',v.r,n);if(c)c.lost[v.r]=(c.lost[v.r]||0)+n;}
  v.amount=0;v.status=status;v.reason=reason;v.finished=G.day;v.receipt=v.id;this.note(v,status);
  if(v.e===0||v.to===0)recordNews({category:'economy',empires:[v.e,v.to],scope:'player',system:status==='delivered'?v.target:v.at,key:'freight:'+v.id,title:status==='delivered'?'Kargo teslim edildi':'Ticaret kargosu kaybedildi',text:n.toFixed(1)+' '+RES[v.r].n+' · '+reason});return true;
 },
 attack(v,f){
  if(!v||this.terminal(v)||!f||!f.ships?.length||!isArmed(f)||f.combat||f.e===v.e||v.attackers.includes(f.id))return false;
  const e=G.emps[v.e],raider=G.emps[f.e];if(!raider||raider.dead||!(e.war[f.e]||raider.wild&&G.cfg.pirates!==false)||Math.hypot(f.x-v.x,f.y-v.y)>160)return false;
  v.attackers.push(f.id);const loot=v.amount*.4;v.amount-=loot;v.lost+=loot;v.plundered+=loot;
  raider.res[v.r]=(raider.res[v.r]||0)+loot;this.add(v.e,'lost',v.r,loot);this.add(v.e,'plundered',v.r,loot);this.add(raider.id,'lootReceived',v.r,loot);
  const c=this.state().contracts.find(c=>c.id===v.contract);if(c)c.lost[v.r]=(c.lost[v.r]||0)+loot;
  G.raids=G.raids||{};G.raids[this.key(v.source,v.target)]=G.day+90;this.note(v,'plundered:'+f.id);
  if(fleetPower(f)>=12)return this.finish(v,'raided','Gerçek kargonun %40’ı ele geçirildi; kalanı imha edildi');
  v.status='attacked';v.reason='Kargonun %40’ı yağmalandı; 10 gün kaçış/mola';v.depart=G.day+10;return true;
 },
 raidTick(){
  const st=this.state(),live=st.convoys.filter(v=>!this.terminal(v));if(!live.length)return;
  const armed=G.fleets.filter(f=>f.ships.length&&!f.combat&&isArmed(f));
  for(const v of live){const day=Math.floor(G.day/10);if(v.riskAt===day)continue;v.riskAt=day;for(const f of armed)if(this.attack(v,f))break;}
 },
 position(v){const a=G.sys[v.route[v.step]],b=G.sys[v.route[v.step+1]];if(!a)return;if(b&&v.status==='moving'){v.x=lerp(a.x,b.x,v.t);v.y=lerp(a.y,b.y,v.t);}else if(v.t===0){v.x=a.x;v.y=a.y;}},
 block(v,why){if(v.blockedSince===null)v.blockedSince=G.day;v.status='blocked';v.reason=why;if(G.day-v.blockedSince>=this.waitLimit)this.finish(v,'destroyed',why+' · 180 gün sonra kargo kaybedildi');},
 // TİCARET-FİNAL.0: aynı Commerce.tick çağrısı içinde (aynı gün, aynı dünya) kalan rota denetimindeki openEdge / relay sonuçları paylaşılır.
 // Tick içinde liman, izin, savaş, sahiplik, abluka (cr) ve görünürlük değişmez (saldırı yalnız stok / G.raids yazar); memo tick sonunda atılır.
 memoRelay(a,s){const m=this._tickMemo;if(!m||s.id>65535)return this.relay(a,s);const k=a.id*65536+s.id;let v=m.relay.get(k);if(v===undefined){v=this.relay(a,s);m.relay.set(k,v);}return v;},
 memoEdge(a,b,from,to){const m=this._tickMemo;if(!m||a.id>255||b.id>255||from>65535||to>65535)return this.openEdge(a,b,from,to);const k=((a.id*256+b.id)*65536+from)*65536+to;let v=m.edge.get(k);if(v===undefined){v=this.openEdge(a,b,from,to);m.edge.set(k,v);}return v;},
 tick(dt){this._tickMemo={relay:new Map(),edge:new Map()};try{return this.tick0(dt);}finally{this._tickMemo=null;if(G.commerce?.transit)this.transitSweep();this.permitWarn();}},
 tick0(dt){
  const st=this.state();if(!Number.isFinite(dt)||dt<0)return;
  dt=st.clock===null?dt:Math.max(0,Math.min(dt,G.day-st.clock));st.clock=G.day;
  // Dispatch and route retries run once per simulation day, not once per paint.
  const newDay=Math.floor(G.day)!==st.dispatchDay;
  if(newDay){st.dispatchDay=Math.floor(G.day);for(const c of st.contracts){if(!this.closed(c)&&(G.emps[c.a]?.dead||G.emps[c.b]?.dead)){c.status='expired';c.reason='Taraf devlet yok oldu; yeni yükleme yok';}if(G.day>=c.until&&!this.closed(c)){c.status='expired';c.reason='Süre doldu; yeni yükleme yok';}if(!this.closed(c)&&G.day>=c.next){this.dispatch(c);if(c.status==='blocked')c.next=G.day+10;}}this.raidTick();}
  let armedAtArrival=null;
  for(const v of st.convoys){
   if(this.terminal(v))continue;const a=G.emps[v.e],b=G.emps[v.to];
   if(!a||a.dead||!b||b.dead){this.finish(v,'destroyed','Taraflardan biri yok oldu');continue;}
   const extended=!!v.extended;
   const why=this.pairGate(a,b,v.once)||(extended&&!this.strategicLogistics(a,b)?'Stratejik lojistik yetkisi yok':null)||(G.sys[v.at]?.cr>0?'Konvoy sistemi muharebe ablukasında':null);
   if(why){this.block(v,why);continue;}
   if(v.status==='attacked'&&G.day<v.depart)continue;
   if(v.status==='preparing'&&G.day<v.depart)continue;
   const targetLost=!this.port(b,v.target)||G.sys[v.target].cr>0;
   if(newDay&&!targetLost&&v.route.length>4&&v.status!=='blocked'){
    const closed=this.remainingRoute(v,a,b);
    if(closed)this.block(v,'Liman bağlantısı kesildi · '+closed.name);
   }
   if(targetLost||v.status==='blocked'){
    if(G.day<v.retryAt){this.block(v,v.reason);continue;}
    v.retryAt=G.day+10;
    // An interrupted edge keeps its exact progress. Replan its suffix from the arrival node.
    const next=v.route[v.step+1],moving=v.t>0;
    const at=moving?next:v.at;
    if(moving&&!this.openEdge(a,b,v.at,next,extended)){this.block(v,'Konvoyun bulunduğu hiperhat kapalı');continue;}
    const used=v.hops??v.step;
    const origin=v.legSource??v.source;
    const stop=this.relay(a,G.sys[at],null,extended)&&this.capacity(a,origin,at,extended)>=v.amount;
    const initialHops=stop?0:used+(moving?1:0);
    let choice=null;
    for(const target of targetLost?tradeHubs(b):[v.target]){
     if(G.sys[target].cr>0||!this.identifiedPort(a,G.sys[target],b))continue;
     if(at===target&&(used+(moving?1:0)>3||this.capacity(a,origin,target,extended)<v.amount))continue;
     const path=at===target?[at]:this.route(a,b,at,target,{inFlight:true,initialHops,initialPort:stop?at:origin,volume:v.amount,extended,avoidObserved:extended});
     if(!path||moving&&path.includes(v.at))continue;
     const days=path.slice(1).reduce((sum,id,i)=>sum+Math.max(1,dist(G.sys[path[i]],G.sys[id])/this.speed),0);
     if(!choice||days<choice.days||days===choice.days&&target<choice.target)choice={target,path,days};
    }
    if(!choice){this.block(v,v.reason?.startsWith('Liman bağlantısı kesildi')?v.reason:'Liman erişimi kapalı · '+G.sys[v.target].name+' · açık alternatif yok');continue;}
    v.target=choice.target;v.route=moving?[v.at,...choice.path]:choice.path;v.step=0;v.hops=used;
   }
   const ready=Math.max(0,G.day-Math.max(G.day-dt,v.depart));
   v.status='moving';v.reason='Gerçek kargo yolda';let remaining=ready;
   // Large ticks still account for each physical arrival.
   for(let hops=0;hops<v.route.length&&!this.terminal(v);hops++){
    if(v.at===v.target){this.finish(v,'delivered','Varış limanına ulaştı');break;}
    const from=G.sys[v.route[v.step]],next=G.sys[v.route[v.step+1]];
    if(!from||!next||!this.openEdge(a,b,from.id,next.id,extended)){this.block(v,'Hiper-yol kapalı / düşman denetiminde');break;}
    if(next.cr>0){this.block(v,'Sonraki sistem muharebe / abluka altında');break;}
    if(!v.t&&this.relay(a,from,null,extended)&&this.capacity(a,v.legSource??v.source,from.id,extended)>=v.amount){
     v.hops=0;if(from.id!==v.source)v.legSource=from.id;
    }
    if((v.hops??v.step)>=3){this.block(v,'Aktarma limanına erişilemiyor · '+from.name);break;}
    v.blockedSince=null;
    const days=Math.max(1,dist(from,next)/this.speed),need=(1-v.t)*days;
    if(remaining<need){v.t+=remaining/days;remaining=0;this.position(v);break;}
    remaining-=need;v.hops=(v.hops??v.step)+1;v.step++;v.at=next.id;v.t=0;v.x=next.x;v.y=next.y;this.note(v,'arrived:'+next.id);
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
   Object.entries(G.raids||{}).map(([key,until])=>[key,until>G.day])]);
 },
 aiQuoteRoute(a,b,source,target,volume=0){
  const scope=this._aiRouteScope;if(!scope)return this.route(a,b,source,target,{volume});
  const key=['quote',a.id,b.id,source,target,volume].join(':');
  if(scope.paths.has(key))return scope.paths.get(key)?.slice()||null;
  const path=this.route(a,b,source,target,{volume});if(scope.paths.size>=2048)scope.paths.clear();scope.paths.set(key,path?.slice()||null);return path;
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
   const distance=path.slice(1).reduce((n,id,i)=>n+dist(G.sys[path[i]],G.sys[id]),0);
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
 transitOffer(l){return {from:l.c,to:l.o,give:[{t:'res',r:'etk',v:l.pay}],want:[{t:'portTransit'}]};},
 transitCands(c,exclude){
  return G.emps.filter(o=>!exclude.includes(o.id)&&!o.dead&&!o.wild&&!o.crisisSide&&c.contact?.[o.id]&&o.contact?.[c.id]&&!this.portRight(o,c)&&
   !c.war[o.id]&&!o.war[c.id]&&!diploBlocked(c,o)&&!tradeBlocked(c,o)&&tradeHubs(o).some(id=>this.identifiedPort(c,G.sys[id],o)));
 },
 // İki yönlü (a → b ve b → a) rota için gereken en küçük izin kümesi: aday sahiplerin bütün izinleriyle rota yoksa null; varsa her
 // izin sırayla çıkarılır, iki yön hâlâ açıksa düşer (deterministik, kimlik sırası). İzinsiz açıksa boş liste.
 transitPlan(a,b,source,target,{volA=0,volB=0,cands=null}={}){
  const ok=g=>!!this.route(a,b,source,target,{grants:g,volume:volA})&&!!this.route(b,a,target,source,{grants:g,volume:volB});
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
  const path=this.route(x,y,s,d,{grants:g});if(!path)return null;
  const hit=this.stops(x,path,g).slice(1,-1).find(id=>G.sys[id].planets.some(p=>p.owner===l.o&&p.col?.b?.liman>0));return hit===undefined?null:hit;
 },
 transitAiWould(e,t){
  for(const l of t.legs)if(l.o===e.id&&!this.aiDealWould(G.emps[l.c],e,this.transitOffer(l)))return e.name+' liman iznini bu bedelle vermiyor';
  const pay=t.legs.filter(l=>l.c===e.id).reduce((n,l)=>n+l.pay,0);
  if(pay>0&&e.res.etk-pay<40)return e.name+' için Etki yetersiz';
  if(pay>0&&e.id!==t.by&&this.pairGate(G.emps[t.a],G.emps[t.b]))return e.name+' bu ortakla genel ticaret anlaşmasında değil';
  return null;
 },
 // Uygulama anındaki yeniden doğrulama; gerekçe metni ya da null. Eski onay değişen koşulda hak yaratmaz.
 transitValid(t){
  const a=G.emps[t.a],b=G.emps[t.b];
  if(this.transitParties(t).some(id=>{const e=G.emps[id];return !e||e.dead||e.wild||e.crisisSide;}))return 'Taraflardan biri artık geçerli değil';
  const pg=this.pairGate(a,b,!t.terms);if(pg)return pg;
  if(!this.port(a,t.source)||!this.port(b,t.target))return 'Çıkış veya varış limanı el değiştirdi';
  for(const l of t.legs){const o=G.emps[l.o],c=G.emps[l.c];
   if(o.war[c.id]||c.war[o.id])return o.name+' ile '+c.name+' savaşta';
   if(!o.contact?.[c.id]||!c.contact?.[o.id]||diploBlocked(o,c))return o.name+' ile '+c.name+' arasında diplomatik temas kapalı';
   if(tradeBlocked(o,c))return o.name+' ile '+c.name+' arasında ambargo';}
  const fresh=this.transitPlan(a,b,t.source,t.target,{volA:t.terms?.give?.[0]?.v||0,volB:t.terms?.want?.[0]?.v||0});
  if(!fresh)return 'Rota artık açılamıyor (liman, sahiplik, abluka ya da üç sıçrama sınırı değişti)';
  const have=new Set(t.legs.map(l=>l.o+':'+l.c));
  if(fresh.legs.some(l=>!have.has(l.o+':'+l.c)))return 'Koşullar değişti: onaylanmamış başka bir liman izni gerekiyor';
  const need=new Set(fresh.legs.map(l=>l.o+':'+l.c)),owed=new Map();
  for(const l of t.legs)if(need.has(l.o+':'+l.c)){const q=dealQuote(this.transitOffer(l));if(!q.valid)return (q.reasons[0]||'İzin maddesi geçersiz');owed.set(l.c,(owed.get(l.c)||0)+l.pay+(q.cost||0));}
  for(const [id,n] of owed)if(!(G.emps[id].res.etk>=n))return G.emps[id].name+' için Etki yetersiz ('+n+' ◈ gerekir)';
  for(const id of this.transitParties(t)){const e=G.emps[id];if(!this.human(e)){const w=this.transitAiWould(e,t);if(w)return w;}}
  return null;
 },
 transitText(t){return t.legs.map(l=>(G.emps[l.o]?.name||'?')+' → '+(G.emps[l.c]?.name||'?')+' ('+l.pay+' ◈)').join(', ');},
 transitTell(t,text,cls){const ids=this.transitParties(t).filter(id=>this.human(G.emps[id]));if(ids.length&&typeof transitNote==='function')transitNote(ids,text,cls,t.id);},
 transitOpen(by,a,b,source,target,legs,terms=null){
  const st=this.state(),list=this.transitList();
  if(!a||!b||a===b)return {ok:false,why:'Geçersiz ticaret ortağı'};
  if(!legs.length)return {ok:false,why:'Transit izni gerekmiyor; hat zaten açık'};
  if(list.some(t=>t.st==='pending'&&(t.a===a.id&&t.b===b.id||t.a===b.id&&t.b===a.id)))return {ok:false,why:'Bu ortakla bekleyen transit talebi var'};
  if(list.filter(t=>t.st==='pending').length>=this.transitPendingLimit)return {ok:false,why:'Bekleyen transit talebi sınırı dolu'};
  const t={id:(st.nextTransit||1),by,a:a.id,b:b.id,source,target,legs:legs.map(l=>({o:l.o,c:l.c,pay:this.transitPay})),votes:{},born:G.day,until:G.day+this.transitLife,st:'pending',why:''};
  if(terms)t.terms={give:JSON.parse(JSON.stringify(terms.give)),want:JSON.parse(JSON.stringify(terms.want))};
  for(const l of t.legs){const s=this.transitVia(t,l);if(s!==null)l.s=s;}
  for(const id of this.transitParties(t)){const e=G.emps[id];if(id===by)continue;if(this.human(e))t.votes[id]='pending';else{const w=this.transitAiWould(e,t);if(w)return {ok:false,why:w};}}
  const v=this.transitValid(t);if(v)return {ok:false,why:v};
  if(!st.transit){st.transit=[];}st.nextTransit=t.id+1;st.transit.push(t);this.transitTrim();
  if(!Object.values(t.votes).includes('pending'))return this.transitCommit(t);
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
  const a=G.emps[t.a],b=G.emps[t.b],need=new Set((this.transitPlan(a,b,t.source,t.target,{volA:t.terms?.give?.[0]?.v||0,volB:t.terms?.want?.[0]?.v||0})?.legs||[]).map(l=>l.o+':'+l.c));
  const tx=dealTxBegin();let why=null;
  try{
   for(const l of t.legs){if(!need.has(l.o+':'+l.c)){l.skip=1;continue;}const offer=this.transitOffer(l);if(!executeDeal(offer)){why=dealQuote(offer).reasons?.[0]||'Liman izni uygulanamadı';break;}}
   if(!why&&t.terms){const r=aiNegotiate(a,b,t.terms.give,t.terms.want,true);if(!r?.uygulandi)why='Ticaret ortağı düzenli sözleşmeyi artık kabul etmiyor';}
  }catch(err){why='İşlem uygulanamadı';}
  if(why){dealTxRollback(tx);this.memoReset();this.transitClose(t,'invalid',why);return {ok:false,why,terminal:true};}
  this.memoReset();this.transitClose(t,'committed',this.transitText(t));
  return {ok:true,st:'committed'};
 },
 transitTrim(){const st=this.state();if(!st.transit)return;const done=st.transit.filter(t=>t.st!=='pending');if(st.transit.length>this.transitLimit){const drop=new Set(done.slice(0,st.transit.length-this.transitLimit).map(t=>t.id));st.transit=st.transit.filter(t=>!drop.has(t.id));}},
 transitSweep(){for(const t of this.transitList())if(t.st==='pending'){if(G.day>=t.until)this.transitClose(t,'expired','Onay süresi doldu');else if(this.transitParties(t).some(id=>G.emps[id]?.dead))this.transitClose(t,'cancelled','Taraflardan biri yok oldu');}},
 // İnsan oyuncunun (SP / MP) kendi taşıyıcısı ve ortağı için koridor talebi.
 transitAsk(e,o,source,target){
  if(!e||!o||e===o||!this.human(e))return {ok:false,why:'Talep yalnız oyuncu devletten gönderilebilir'};
  const pg=this.pairGate(e,o,true);if(pg)return {ok:false,why:pg};
  if(!this.port(e,source)||!this.port(o,target)||!this.identifiedPort(e,G.sys[target],o))return {ok:false,why:'Çıkış veya varış limanı geçerli değil'};
  const plan=this.transitPlan(e,o,source,target);if(!plan)return {ok:false,why:'Bilinen limanlarla iki yönde üç sıçrama içinde izinli rota bulunamadı'};
  return this.transitOpen(e.id,e,o,source,target,plan.legs);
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
  for(const o of G.emps){const end=o.portTransit?.[c.id];if(o===c||o.dead||!(end>G.day)||end-G.day>PORT_TRANSIT_RENEW)continue;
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
   for(const [cid,end] of Object.entries(g)){const c=G.emps[cid];if(!c||c.dead||!Number.isFinite(end))continue;const ho=this.human(o),hc=this.human(c);if(!ho&&!hc)continue;
    const th=this.permitWarnAt.find(n=>end-n>d0&&end-n<=G.day);if(th===undefined)continue;
    const when=th>0?th+' gün sonra (gün '+Math.floor(end)+') bitiyor':'süresi doldu';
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
    const ratio=Math.sqrt(low*high),maxA=Math.min(16,cap,A[r].export*every/30,A[r].stock-A[r].reserve),maxB=Math.min(16,cap,B[q].export*every/30,B[q].stock-B[q].reserve);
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
  for(const key of STRATEGIC_IDS){
   const material=STRATEGIC[key],qty=aiStrategicNeed(buyer,key);
   if(!qty||!buyer.techs[material.apply]||aiStrategicSites(buyer,key).some(x=>x.p.col.b[material.mine]||x.p.col.q?.some(q=>q.key===material.mine&&!q.dem)))continue;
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
    budget.routes-=calls;
    const give=[{t:'res',r:'etk',v:qty*20}],want=[{t:'cargo',r:key,v:qty}];
    const plan=this.freightPlan({from:buyer.id,to:seller.id,give,want},{proposal:true,near});
    const l=plan.legs?.[0];
    if(!l){(buyer.aiTalk||={})[wait]={until:G.day+120};continue;}
    const path=this.route(seller,buyer,l.source,l.target,{avoidObserved:true,volume:qty,extended:!!l.extended});
    const eta=path?path.slice(1).reduce((sum,id,i)=>sum+Math.max(1,dist(G.sys[path[i]],G.sys[id])/this.speed),2*this.prepareDays):Infinity;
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
   const order=key==='nul'?4:3,keep=seller.techs[STRATEGIC[key].apply]?order:0,out='strategic-ilan-out:'+key;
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
  const key=STRATEGIC_IDS.find(k=>seller.res[k]>=(k==='nul'?8:6));
  if(!key)return false;
  for(const human of G.emps){
   if(human.ai||human.dead||(human.id!==0&&(typeof __mpHumanVoter!=='function'||!__mpHumanVoter(human.id)))||this.pairGate(seller,human))continue;
   const wait='strategic-human:'+human.id+':'+key;
   if(seller.aiTalk?.[wait]?.until>G.day||!tradeHubs(human).length)continue;
   const cost=6*tradeHubs(seller).length*tradeHubs(human).length+6;
   if(budget.routes<cost)continue;
   budget.routes-=cost;
   const qty=key==='nul'?4:3,give=[{t:'cargo',r:key,v:qty}],want=[{t:'res',r:'etk',v:qty*20}];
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
  const st=this.state(),month=Math.floor(G.day/30),budget={routes:96};let created=0;
  const normal=e=>e&&!e.dead&&!e.wild&&!e.crisisSide;
  const balances=new Map(G.emps.filter(e=>normal(e)&&e.ai&&e.id!==0).map(e=>[e.id,this.aiBalance(e)]));
  for(const a of G.emps){if(!normal(a)||!a.ai||a.id===0||st.aiAt[a.id]===month)continue;st.aiAt[a.id]=month;
   for(const c of st.contracts)if(!c.once&&[c.a,c.b].includes(a.id)&&!this.closed(c)){
    const leg=c.legs.find(l=>l.e===a.id),row=balances.get(a.id)[leg.r];
    if(c.cycle>0&&(Object.values(c.lost).reduce((x,y)=>x+y,0)>Object.values(c.delivered).reduce((x,y)=>x+y,0)+20||row.net<0&&row.stock<row.reserve)){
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
    if(st.contracts.some(c=>!this.closed(c)&&[c.a,c.b].includes(a.id)&&[c.a,c.b].includes(b.id))){note('trade-existing');continue;}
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
   if(!g||typeof g!=='object'||Array.isArray(g)||Object.entries(g).some(([id,end])=>!/^\d+$/.test(id)||!G.emps[id]||+id===e.id||!Number.isFinite(end)||end<0))throw Error('Bozuk liman transit izni');
  }
  this._warnDay=undefined;
  if(!raw){G.commerce=this.empty();return;}
  if(raw.v!==1||!raw.stats||typeof raw.stats!=='object'||Array.isArray(raw.stats)||!raw.aiAt||typeof raw.aiAt!=='object'||!Array.isArray(raw.contracts)||!Array.isArray(raw.convoys)||raw.contracts.length>256||raw.convoys.length>this.maxConvoys+this.historyLimit)throw Error('Geçersiz ticaret kaydı');
  const st=JSON.parse(JSON.stringify(raw)),ids=new Set(),cids=new Set(),num=n=>Number.isFinite(n)&&n>=0&&n<=Number.MAX_SAFE_INTEGER;
  const validMode=x=>x.extended===undefined&&x.fuel===undefined||x.extended===true&&isStrategicResource(x.r)&&Number.isInteger(x.fuel)&&x.fuel>=14&&x.fuel<=12+2*G.sys.length;
  if(st.convoys.some(v=>!v||!validMode(v)||isStrategicResource(v.r)&&(!v.once||!Number.isInteger(v.loaded)||v.loaded>12))||
     st.contracts.some(c=>!Array.isArray(c?.legs)||c.legs.some(l=>!l||!validMode(l)||isStrategicResource(l.r)&&(!c.once||!Number.isInteger(l.v)||l.v>12))))
    throw Error('Bozuk stratejik kargo kaydı');
  for(const c of st.contracts){if(!Number.isSafeInteger(c.id)||cids.has(c.id)||!Array.isArray(c.legs)||(c.once?c.legs.length<1||c.legs.length>10:c.legs.length!==2)||!num(c.next)||!num(c.until)||!num(c.cycle)||!this.labels[c.status])throw Error('Bozuk sözleşme');cids.add(c.id);for(const l of c.legs)if(!this.cargoResource(l.r)||!num(l.v)||l.v<=0||!G.emps[l.e]||!G.emps[l.to]||!G.sys[l.source]||!G.sys[l.target])throw Error('Bozuk sözleşme yükü');}
  for(const v of st.convoys){if(!Number.isSafeInteger(v.id)||ids.has(v.id)||!cids.has(v.contract)||!G.emps[v.e]||!G.emps[v.to]||!this.cargoResource(v.r)||!Array.isArray(v.route)||v.route.length>G.sys.length||new Set(v.route).size!==v.route.length||v.legSource!==undefined&&(!Number.isInteger(v.legSource)||!G.sys[v.legSource])||v.hops!==undefined&&(!Number.isInteger(v.hops)||v.hops<0||v.hops>3)||!v.route.length||v.route.some(id=>!G.sys[id])||!Number.isInteger(v.step)||v.step<0||v.step>=v.route.length||!num(v.t)||v.t>1||!['loaded','amount','delivered','lost','plundered','x','y','started','depart','riskAt'].filter(k=>!['x','y','riskAt'].includes(k)).every(k=>num(v[k]))||!Number.isFinite(v.x)||!Number.isFinite(v.y)||!this.labels[v.status]||Math.abs(v.loaded-v.amount-v.delivered-v.lost)>1e-6||this.terminal(v)&&v.amount!==0)throw Error('Bozuk konvoy / kargo muhasebesi');ids.add(v.id);}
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
    if(!parties||!Number.isSafeInteger(t.id)||t.id<1||tids.has(t.id)||!Object.hasOwn(this.transitStates,t.st)||![t.by,t.a,t.b,t.source,t.target].every(Number.isInteger)||!G.emps[t.by]||!G.emps[t.a]||!G.emps[t.b]||t.a===t.b||!G.sys[t.source]||!G.sys[t.target]||
     !num(t.born)||!num(t.until)||t.until<t.born||!t.legs.length||t.legs.length>16||
     t.legs.some(l=>!l||!G.emps[l.o]||!G.emps[l.c]||l.o===l.c||!Number.isInteger(l.pay)||l.pay<0||l.pay>1000||l.s!==undefined&&!G.sys[l.s]||l.skip!==undefined&&l.skip!==1)||
     !t.votes||typeof t.votes!=='object'||Array.isArray(t.votes)||Object.entries(t.votes).some(([id,v])=>!/^\d+$/.test(id)||!parties.has(+id)||+id===t.by||!vote.includes(v))||
     typeof t.why!=='string'||t.done!==undefined&&!num(t.done)||t.st!=='pending'&&t.done===undefined||
     t.terms!==undefined&&(!t.terms||!Array.isArray(t.terms.give)||!Array.isArray(t.terms.want)||t.terms.give.concat(t.terms.want).some(i=>!i||i.t!=='freight'))||
     t.st==='pending'&&Object.values(t.votes).includes('no')||t.st==='committed'&&Object.values(t.votes).some(v=>v!=='yes'))throw Error('Bozuk transit onay kaydı');
    tids.add(t.id);}
   if(st.nextTransit<=Math.max(0,...tids))throw Error('Transit kimliği tekrar edebilir');
  }
  G.commerce=st; // No dispatch, payment, arrival, history synthesis or RNG during loading.
 },
};
/* TİCARET-SON-EKSİKLER.0: transit onayı / izin süresi bildirimleri. Tek oyunculuda ve host'ta oyuncunun bildirim kartı (Gelen kutusu
   kaydı değil; karar TİCARET → Liman izinleri bölümünde); MP host'u bu işlevi sarar ve uzak insan taraflara aynı metni iletir. */
function transitNote(ids,text,cls,id){
  if(typeof G!=='undefined'&&G.p&&G.p.ai===false&&Array.isArray(ids)&&ids.includes(G.p.id)&&typeof UI!=='undefined'&&typeof UI.notify==='function')
    UI.notify({kind:'transit',data:Number.isSafeInteger(+id)?+id:0,key:'transit:'+(+id||0)+':'+String(text).slice(0,80),ico:'⚓',cls:cls||'sci',title:String(text).slice(0,90),sub:String(text).slice(0,300)});
  return text;
}
