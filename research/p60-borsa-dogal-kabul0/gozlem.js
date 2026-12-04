/* P60-BORSA-DOĞAL-KABUL.0 — kampanya gözlemcisi (campaign.cjs STARS_OBSERVER). Dünyaya YAZMAZ, RNG çekmez (plasebo kolu hariç).
   p59 gözlemcisinin bütün sayaçları + Konsey (gündem önerisi, oylama: anahtar / öneren / evet-hayır / sonuç), aylık borsaKur isteği
   (agendaDesire, yalnız Konsey varken ve borsa kapalıyken), borsa konvoylarının sıçrama sayısı ve gerçek süresi (yükleme → sonuç günü),
   ilan ücretinin tahsil anı (p60: Commerce.boardChargeFee; p59: boardPost).
   P60_FUNNEL=1: ay 60/120/180/240'ta AI çiftleri için fiziksel darboğaz sınıflandırması + aylık açık ilan × AI teklif hunisi (salt okunur;
   raporda ayrı kol, NOCLONE eşitliği ayrıca denetlenir).
   P59_FORCE_BORSA=<ay> KONTROLLÜ kol; P59_PLACEBO_MONTH=<ay[,ay]> PLASEBO kolu (o ay(lar)ın sonunda TEK rnd()). */
(function(){
 const env=(typeof process!=='undefined'&&process.env)||{};
 const P={council:null,borsa:null,forced:null,posts:[],bids:0,counters:0,replies:0,accepts:[],rejects:0,cancels:0,acceptFail:{},postFail:{},bidFail:{},
  contracts:0,loads:{n:0,amt:{}},rec:{delivered:0,amt:{},lost:0,lostAmt:0},fee:0,feeAt:[],instantGoods:0,instantPolitical:0,marketOk:0,monthly:[],
  agenda:[],votes:[],desire:[],trips:[],feasible:{ok:0,no:0},pairs:{},funnel:[]};
 P.wars=[];P.eneLow=[];T.p59=P;T.p60=P;
 /* KAPI D: savaş başlatma (ilan eden, hedef, ilan edenin gemi sayısı ve enerji stoku / net geliri) — salt okunur */
 if(typeof declareWar==='function'){const oldW=declareWar;declareWar=function(a,b){const was=!!(a&&b&&a.war&&a.war[b.id]);const r=oldW.apply(this,arguments);
  if(a&&b&&!was&&a.war&&a.war[b.id])P.wars.push([G.day,a.id,b.id,a.ai?1:0,G.fleets.filter(f=>f.e===a.id).reduce((n,f)=>n+f.ships.length,0),Math.round(a.res?.ene||0),Math.round(a.inc?.ene||0)]);return r;};}
 const why=(m,k)=>{k=String(k||'?').slice(0,60);m[k]=(m[k]||0)+1;};
 const wrap=(name,fn)=>{const old=Commerce[name];if(typeof old!=='function')return;Commerce[name]=function(...a){return fn.call(this,old,a);};};
 const p60fee=typeof Commerce.boardChargeFee==='function';
 if(p60fee)wrap('boardChargeFee',function(old,a){const e=a[0],before=e.res.etk,r=old.apply(this,a);const paid=before-e.res.etk;if(paid>0){P.fee+=paid;P.feeAt.push([G.day,e.id,a[1]?.id??null,paid]);}return r;});
 wrap('boardPost',function(old,a){const e=a[0],fee=this.boardFee(),r=old.apply(this,a);if(r?.ok){if(!p60fee){P.fee+=fee;P.feeAt.push([G.day,e.id,r.id,fee]);}const L=this.boardGet(r.id);P.posts.push([G.day,e.id,e.ai?1:0,L.side,L.r,L.v,L.mode,L.price?L.price.r+':'+L.price.v:'?',L.every||null,L.months||null]);}else why(P.postFail,r?.why);return r;});
 wrap('boardBid',function(old,a){const r=old.apply(this,a);if(r?.ok)P.bids++;else why(P.bidFail,r?.why);return r;});
 wrap('boardCounter',function(old,a){const r=old.apply(this,a);if(r?.ok)P.counters++;return r;});
 wrap('boardReply',function(old,a){const r=old.apply(this,a);if(r?.ok)P.replies++;return r;});
 wrap('boardReject',function(old,a){const r=old.apply(this,a);if(r?.ok)P.rejects++;return r;});
 wrap('boardCancel',function(old,a){const r=old.apply(this,a);if(r?.ok)P.cancels++;return r;});
 /* P60_FUNNEL: AI başına borsa turu öncesi / sonrası ortak rota bütçesi (aiOpportunityTick budget.routes, 96) */
 wrap('boardAiTick',function(old,a){const b=a[1],r0=b?b.routes:null,r=old.apply(this,a);if(env.P60_FUNNEL==='1'&&b){const B=(P.budget||={calls:0,zeroIn:0,zeroOut:0,used:0,maxUsed:0});
   B.calls++;if(r0<1)B.zeroIn++;if(b.routes<1)B.zeroOut++;B.used+=r0-b.routes;B.maxUsed=Math.max(B.maxUsed,r0-b.routes);}return r;});
 wrap('boardAiFeasible',function(old,a){const r=old.apply(this,a);if(r)P.feasible.ok++;else{P.feasible.no++;if(env.P60_FUNNEL==='1')postClass(a[0],a[1]);}return r;});
 /* P60_FUNNEL: uygulanamayan AI ilan taslağının ilk engeli (salt okunur, rota bütçesiz; boardAiFeasible ile aynı aday kümesi + tüm temaslılar) */
 function postClass(a,spec){const F=(P.postFunnel||={}),k0=spec.side+':'+spec.r+':'+spec.mode,S=tradeHubs(a);const add=k=>{F[k0+' '+k]=(F[k0+' '+k]||0)+1;};
  const L={id:-1,by:a.id,side:spec.side,r:spec.r,v:spec.v,mode:spec.mode,every:spec.every,months:spec.months,price:spec.price||null,bids:[]};
  const all=G.emps.filter(c=>c!==a&&Commerce.boardActor(c));if(!all.length)return add('aktor-yok');
  const port=all.filter(c=>tradeHubs(c).length);if(!port.length)return add('liman-yok');
  const sees=port.filter(c=>Commerce.boardSees(c,L));if(!sees.length)return add('gormuyor');
  const gate=sees.filter(c=>!Commerce.pairGate(a,c,true));if(!gate.length)return add('kapi');
  const cs=gate.map(c=>({c,d:Math.min(...S.flatMap(s=>tradeHubs(c).map(t=>dist(G.sys[s],G.sys[t]))))})).sort((x,y)=>x.d-y.d).slice(0,4);
  let best=null;const pay=Commerce.boardProbePay(spec);
  for(const {c} of cs){const v=spec.mode==='once'?Math.min(spec.v,Math.floor(.9*Math.max(0,...S.flatMap(s=>tradeHubs(c).map(t=>routeVolume(a,s,t)))))):spec.v;
   let k;if(v<(spec.mode==='once'?20:1))k='hacim';else{const info=Commerce.boardRouteInfo({...L,v},c.id,pay,{});k=info.why?'rota:'+info.why.slice(0,36):info.eta>150?'eta>150':'uygun?';
    if(!info.why&&info.eta>150)(P.etaOver||=[]).length<400&&P.etaOver.push([G.day,a.id,c.id,info.eta,info.hops]);}
   const rank=['uygun?','eta>150','hacim'];if(best===null||(rank.indexOf(k)>=0&&(rank.indexOf(best)<0||rank.indexOf(k)<rank.indexOf(best))))best=k;}
  add(best);}
 wrap('boardAccept',function(old,a){const L=this.boardGet(a[1]),r=old.apply(this,a);if(r?.ok){P.contracts++;const B=L.bids.find(b=>b.id===a[2]);P.accepts.push([G.day,L.id,L.by,B?.by,L.side,L.r,L.v,L.mode,B?B.r+':'+B.v:'',L.price?1:0,L.every||null,L.months||null,G.emps[L.by]?.ai?1:0,G.emps[B?.by]?.ai?1:0]);}else why(P.acceptFail,r?.why);return r;});
 const oldD=Commerce.dispatch;Commerce.dispatch=function(c){const n0=(G.commerce?.convoys||[]).length,y=oldD.apply(this,arguments);if(y&&c.borsa)for(const v of (G.commerce?.convoys||[]).slice(n0)){P.loads.n++;P.loads.amt[v.r]=(P.loads.amt[v.r]||0)+(v.loaded||0);}return y;};
 const oldF=Commerce.finish;Commerce.finish=function(v,status){const ok=oldF.apply(this,arguments);if(ok&&v.borsa){
  P.trips.push([v.contract,v.cycle??null,v.e,v.to,v.r,v.loaded||0,v.delivered||0,status,v.started??null,G.day,(v.route?.length||1)-1]);
  if(status==='delivered'){P.rec.delivered++;P.rec.amt[v.r]=(P.rec.amt[v.r]||0)+(v.delivered||0);}else{P.rec.lost++;P.rec.lostAmt+=(v.lost||v.loaded||0);}}return ok;};
 const oldX=executeDeal;executeDeal=function(o){const items=(o.give||[]).concat(o.want||[]),r=oldX.apply(this,arguments);
  if(r&&items.some(i=>i.t==='res'&&['ene','min','yiy','ala','tuk'].includes(i.r))){if(typeof dealPolitical==='function'&&dealPolitical(items))P.instantPolitical++;else P.instantGoods++;}return r;};
 const oldM=marketTrade;marketTrade=function(){const r=oldM.apply(this,arguments);if(r?.ok)P.marketOk++;return r;};
 /* Konsey: gündem önerileri (yalnız borsaKur ve yeni anahtarlar) ve bütün oylamalar */
 const oldAg=agendaTick;agendaTick=function(){const c=G.council,before=new Set((c?.agenda||[]).map(a=>a.key+':'+a.by));const r=oldAg.apply(this,arguments);
  for(const a of (G.council?.agenda||[]))if(!before.has(a.key+':'+a.by)&&a.backers.length===1)P.agenda.push([G.day,a.key,a.by]);return r;};
 const oldFin=finishCouncilVote;finishCouncilVote=function(){const v=G.council?.vote;const snap=v&&!v.done?{key:v.key,sponsor:v.sponsor,yes:v.yes.slice(),no:v.no.slice(),opened:v.opened,target:v.target??null,prev:G.council.targeted?.[v.key]??null,inForce:!!G.council.laws?.[v.key]}:null;
  const r=oldFin.apply(this,arguments);const lv=G.council?.lastVote;if(snap&&lv&&lv.key===snap.key)P.votes.push([G.day,snap.key,snap.sponsor,snap.yes,snap.no,lv.passed?1:0,+lv.weight.yes.toFixed(1),+lv.weight.no.toFixed(1),snap.target,snap.prev,snap.inForce?1:0]);return r;};
 const oldPrep=prepareCouncilVote;prepareCouncilVote=function(){const had=!!G.council?.campaign;const r=oldPrep.apply(this,arguments);const k=G.council?.campaign;if(!had&&k)(P.campaigns||=[]).push([G.day,k.key,k.sponsor??null,k.agenda?k.agenda.backers.length:0]);return r;};
 const placebo=String(env.P59_PLACEBO_MONTH||'').split(',').map(Number).filter(x=>x>0);
 const force=+(env.P59_FORCE_BORSA||0),funnel=env.P60_FUNNEL==='1';
 const RE=['ene','min','yiy','ala','tuk'];
 /* Fiziksel darboğaz sınıfı (a → b tek seferlik 20 birim): ilk engel. Salt okunur. */
 function pairClass(a,b){
  const g=Commerce.pairGate(a,b,true);if(g)return /temas/.test(g)?'temas':/Savaş/.test(g)?'savas':/Ambargo/.test(g)?'ambargo':'gecersiz';
  const S=tradeHubs(a),D=tradeHubs(b);if(!S.length||!D.length)return 'liman-yok';
  const pr=[];for(const s of S)for(const t of D)if(s!==t&&Commerce.identifiedPort(a,G.sys[t],b)&&Commerce.identifiedPort(b,G.sys[s],a))pr.push([s,t,dist(G.sys[s],G.sys[t])]);
  if(!pr.length)return 'liman-tanınmıyor';
  pr.sort((x,y)=>x[2]-y[2]);const near=pr.slice(0,4);
  let path=null,cap=0,eta=Infinity;
  for(const [s,t] of near){const p=Commerce.route(a,b,s,t,{});if(p){const d=p.slice(1).reduce((n,id,i)=>n+Math.max(1,dist(G.sys[p[i]],G.sys[id])/Commerce.speed),0);if(d<eta)eta=d;path=p;cap=Math.max(cap,routeVolume(a,s,t));}}
  if(!path){const all=new Set();for(const o of G.emps)if(!o.dead)all.add(o.id+':'+a.id);
   for(const [s,t] of near)if(Commerce.route(a,b,s,t,{grants:all}))return 'izin';return 'ikmal-3sicrama';}
  if(cap<20)return 'kapasite';
  if(eta>150)return 'eta';
  return 'acik';
 }
 function pairScan(m){
  const ais=G.emps.filter(e=>e.ai&&!e.dead&&!e.wild&&!e.crisisSide&&Commerce.boardActor(e)),row={};
  for(const a of ais)for(const b of ais)if(a!==b){const k=pairClass(a,b);row[k]=(row[k]||0)+1;}
  P.pairs[m]=row;
 }
 /* İlan hunisi: açık ilan × AI teklifçi — ilk engel (salt okunur; aiBalance kendi verisi). */
 function listingFunnel(m){
  const st=Commerce.boardState();if(!st)return;const row={};
  for(const L of st.list){if(!Commerce.boardLive(L))continue;
   for(const a of G.emps){if(!a.ai||a.dead||a.wild||a.id===L.by||!Commerce.boardActor(a))continue;let k;
    if(!Commerce.boardSees(a,L))k='gormuyor';else if(Commerce.pairGate(a,G.emps[L.by],true))k='kapi';else if(!tradeHubs(a).length)k='liman-yok';
    else{const A=Commerce.aiBalance(a),sell=L.side==='sell';
     if(sell?!Commerce.boardAiWants(a,A,L.r):!Commerce.boardAiCanGive(a,A,{r:L.r,v:L.v},L))k='ilgisiz';
     else{const pay=L.price||{r:'etk',v:1},pl=Commerce.boardPlan(L,a.id,pay,{routeOnly:true});if(pl.why){const p1=Commerce.boardPlan({...L,v:1},a.id,pay,{routeOnly:true});k=p1.why?'rota:'+pl.why.slice(0,40):'kapasite';}else k='uygun';}}
    row[k]=(row[k]||0)+1;}}
  P.funnel.push([m,row]);
 }
 const oldA=advance;advance=function(){oldA.apply(this,arguments);
  const m=T.months.length;
  if(placebo.includes(m)){rnd();(P.placebo||=[]).push(G.day);}
  if(force&&m===force&&!marketOpen()){
   if(!councilExists())G.council={name:typeof councilName==='function'?councilName():'Konsey',founder:G.emps.find(e=>!e.dead&&!e.wild).id,members:G.emps.filter(e=>!e.dead&&!e.wild&&!e.crisisSide).map(e=>e.id),laws:{},targeted:{},treasury:0,president:G.emps.find(e=>!e.dead&&!e.wild).id,termStart:G.day,terms:{},voteIn:12,vote:null,dead:false};
   G.council.laws.borsaKur=true;marketInit();P.forced=G.day;}
  if(P.council===null&&councilExists())P.council=G.day;
  if(P.borsa===null&&marketOpen())P.borsa=G.day;
  if(councilExists()&&!marketOpen()){const c=G.council,ds=c.members.map(id=>G.emps[id]).filter(e=>e&&e.ai&&!e.dead&&!e.wild).map(e=>agendaDesire(e,'borsaKur'));
   if(ds.length)P.desire.push([m,+Math.max(...ds).toFixed(3),ds.filter(d=>d>.45).length,ds.length]);}
  if(funnel){if([60,120,180,240].includes(m))pairScan(m);if(marketOpen()&&m%6===0)listingFunnel(m);}
  const st=G.market?.board;
  P.monthly.push([m,G.day,marketOpen()?1:0,st?st.list.filter(L=>L.st==='open').length:0,st?st.list.length:0,
   (G.commerce?.contracts||[]).filter(c=>c.borsa&&!Commerce.closed(c)).length,
   (G.commerce?.convoys||[]).filter(v=>v.borsa&&!['delivered','lost','destroyed','returned'].includes(v.status)).length]);
 };
})();
