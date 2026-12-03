/* P59-BORSA-İLAN.0 — doğal kampanya gözlemcisi (campaign.cjs STARS_OBSERVER; dünyaya YAZMAZ, RNG çekmez).
   Kaydedilen (T.p59): Konsey kuruluş günü, borsaKur yasasının ilk açık günü, ilan / teklif / karşı teklif / kabul / ret sayıları,
   borsa sözleşmeleri ve konvoyları (yüklenen / teslim / kayıp), ilan ücreti, anlık normal mal denetimi (siyasi olmayan
   executeDeal'de normal mal res maddesi ve başarılı marketTrade — ikisi de 0 olmalı).
   P59_FORCE_BORSA=<ay> KONTROLLÜ kol: o ayın sonunda Konsey yoksa test fikstürüyle kurulur ve borsaKur yasası açılır
   (doğal değildir; raporda ayrı yazılır).
   P59_PLACEBO_MONTH=<ay> PLASEBO kolu (yalnız kontrol kökünde ekonomi farkı bandı için): o ayın sonunda TEK rnd() çekilir
   (dünyaya başka yazım yok). Bu kolda gözlemci salt okunur DEĞİLDİR; raporda ayrı yazılır. */
(function(){
 const P={council:null,borsa:null,forced:null,posts:[],bids:0,counters:0,replies:0,accepts:[],rejects:0,cancels:0,acceptFail:{},postFail:{},bidFail:{},
  contracts:0,loads:{n:0,amt:{}},rec:{delivered:0,amt:{},lost:0,lostAmt:0},fee:0,instantGoods:0,instantPolitical:0,marketOk:0,monthly:[]};
 T.p59=P;
 const why=(m,k)=>{k=String(k||'?').slice(0,60);m[k]=(m[k]||0)+1;};
 const wrap=(name,fn)=>{const old=Commerce[name];if(typeof old!=='function')return;Commerce[name]=function(...a){return fn.call(this,old,a);};};
 wrap('boardPost',function(old,a){const e=a[0],fee=this.boardFee(),r=old.apply(this,a);if(r?.ok){P.fee+=fee;const L=this.boardGet(r.id);P.posts.push([G.day,e.id,e.ai?1:0,L.side,L.r,L.v,L.mode,L.price?L.price.r+':'+L.price.v:'?']);}else why(P.postFail,r?.why);return r;});
 wrap('boardBid',function(old,a){const r=old.apply(this,a);if(r?.ok)P.bids++;else why(P.bidFail,r?.why);return r;});
 wrap('boardCounter',function(old,a){const r=old.apply(this,a);if(r?.ok)P.counters++;return r;});
 wrap('boardReply',function(old,a){const r=old.apply(this,a);if(r?.ok)P.replies++;return r;});
 wrap('boardReject',function(old,a){const r=old.apply(this,a);if(r?.ok)P.rejects++;return r;});
 wrap('boardCancel',function(old,a){const r=old.apply(this,a);if(r?.ok)P.cancels++;return r;});
 wrap('boardAccept',function(old,a){const L=this.boardGet(a[1]),r=old.apply(this,a);if(r?.ok){P.contracts++;const B=L.bids.find(b=>b.id===a[2]);P.accepts.push([G.day,L.id,L.by,B?.by,L.side,L.r,L.v,L.mode,B?B.r+':'+B.v:'',L.terms?L.terms.hops??null:null]);}else why(P.acceptFail,r?.why);return r;});
 const oldD=Commerce.dispatch;Commerce.dispatch=function(c){const n0=(G.commerce?.convoys||[]).length,y=oldD.apply(this,arguments);if(y&&c.borsa)for(const v of (G.commerce?.convoys||[]).slice(n0)){P.loads.n++;P.loads.amt[v.r]=(P.loads.amt[v.r]||0)+(v.loaded||0);}return y;};
 const oldF=Commerce.finish;Commerce.finish=function(v,status){const ok=oldF.apply(this,arguments);if(ok&&v.borsa){if(status==='delivered'){P.rec.delivered++;P.rec.amt[v.r]=(P.rec.amt[v.r]||0)+(v.delivered||0);}else{P.rec.lost++;P.rec.lostAmt+=(v.lost||v.loaded||0);}}return ok;};
 const oldX=executeDeal;executeDeal=function(o){const items=(o.give||[]).concat(o.want||[]),r=oldX.apply(this,arguments);
  if(r&&items.some(i=>i.t==='res'&&['ene','min','yiy','ala','tuk'].includes(i.r))){if(typeof dealPolitical==="function"&&dealPolitical(items))P.instantPolitical++;else P.instantGoods++;}return r;};
 const oldM=marketTrade;marketTrade=function(){const r=oldM.apply(this,arguments);if(r?.ok)P.marketOk++;return r;};
 const placebo=+(typeof process!=='undefined'&&process.env?.P59_PLACEBO_MONTH||0);
 const force=+(typeof process!=='undefined'&&process.env?.P59_FORCE_BORSA||0);
 const oldA=advance;advance=function(){oldA.apply(this,arguments);
  const m=T.months.length;
  if(placebo&&m===placebo){rnd();P.placebo=G.day;}
  if(force&&m===force&&!marketOpen()){
   if(!councilExists())G.council={name:typeof councilName==='function'?councilName():'Konsey',founder:G.emps.find(e=>!e.dead&&!e.wild).id,members:G.emps.filter(e=>!e.dead&&!e.wild&&!e.crisisSide).map(e=>e.id),laws:{},targeted:{},treasury:0,president:G.emps.find(e=>!e.dead&&!e.wild).id,termStart:G.day,terms:{},voteIn:12,vote:null,dead:false};
   G.council.laws.borsaKur=true;marketInit();P.forced=G.day;}
  if(P.council===null&&councilExists())P.council=G.day;
  if(P.borsa===null&&marketOpen())P.borsa=G.day;
  const st=G.market?.board;
  P.monthly.push([m,G.day,marketOpen()?1:0,st?st.list.filter(L=>L.st==='open').length:0,st?st.list.length:0,
   (G.commerce?.contracts||[]).filter(c=>c.borsa&&!Commerce.closed(c)).length,
   (G.commerce?.convoys||[]).filter(v=>v.borsa&&!['delivered','lost','destroyed','returned'].includes(v.status)).length]);
 };
})();
