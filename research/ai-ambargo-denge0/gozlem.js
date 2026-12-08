/* AI-AMBARGO-DENGE.0 — PR #98 (AI-OTOMATİK-AMBARGO-ÖLÇÜM.0) gözlemcisinin uyarlaması. Değişiklikler: misilleme etiketi 'misilleme' ile
   BAŞLAYAN gerekçe (adayda 'misilleme — …'); embargoTick içindeki diğer açılışlar AI_INITIAL (K0'da gerekçe yalnız 'güven …' olduğundan
   K0'da sınıflama PR #98 ile aynı); aday karar tanıları (AIDiagnostics 'embargo-*') O.dec'e; ay sonu devlet satırına silahlı gemi sayısı.
   Özgün açıklama:
   AI-OTOMATİK-AMBARGO-ÖLÇÜM.0 — salt-okunur ambargo gözlemcisi (vm içinde, oyun betiklerinden SONRA yüklenir).
   Dünyaya YAZMAZ, RNG çekmez. Global işlevleri sarmalar; sarmalayıcı yalnız önce/sonra okur ve özgün işlevi aynı
   bağımsız değişkenlerle, aynı sırada çağırıp aynı değeri döndürür.
   Etiketleme (çağrı kenarı):
     embargoTick içinde setEmbargo(on, 'güven …')  → AI_INITIAL
     setEmbargo(on, 'misilleme')                    → RETALIATION (karşı tarafın eşiği denetlenmez)
     embargoTick içinde setEmbargo(off)            → AI_LIFT
     crisisDiplomacyTick içinde setEmbargo(off)    → CRISIS_LIFT
     clearBilateralEmbargo                          → NORMALIZE (normalizeDiplomaticBindings içinde) / BIND (ittifak, vasallık…)
     ay sonu bayrak kaybı (kayıtsız delete)          → DIRECT_DELETE (parya affı, devletin yok oluşu)
   Okuma yardımcıları oyunun önbellek yazan işlevlerini (pariahMap, personaOf, tradeInfo, Commerce.portRight…) ÇAĞIRMAZ;
   aynı kuralı salt okunur yeniden hesaplar. Eşdeğerlik kampanya.cjs bare/obs ay ay Save8 SHA-256 + RNG ile denetlenir. */
var AMB=(function(){
 const O={ev:[],ep:[],open:{},pact:[],pactBreak:[],deals:[],notes:[],fin:[],disp:[],cblock:[],scan:[],emp:[],pairs:{},wars:[],council:[],
  ctx:[],tracked:{},noteSeen:{},cbSeen:{},dec:[]};
 const RES=['ene','min','yiy','ala','tuk'];
 const top=()=>O.ctx[O.ctx.length-1]||null;
 const inCtx=k=>O.ctx.includes(k);
 const mon=()=>Math.floor(G.day/30);
 /* ---- salt okunur kurallar ---- */
 function pariahRO(id){const c=G.council;if(!c)return false;if(c.pariahs)return !!c.pariahs[id];return c.targeted&&c.targeted.parya!==undefined&&c.targeted.parya===id;}
 function embargoOnRO(e,id){if(!e)return false;if(G.council&&pariahRO(id)&&e.id!==id)return true;return !!(e.embargo&&e.embargo[id]&&!protectedDiplomaticPair(e,G.emps[id]));}
 function tradeBlockedRO(a,b){if(!a||!b)return true;if(a.war[b.id])return true;const k=embargoOnRO(a,b.id)||embargoOnRO(b,a.id);if(k&&smuggling(a,b))return false;return k;}
 function persKey(e){ // personaOf yazmasın: aynı kural, önbelleğe dokunmadan
  if(e._persAt===G.memAge&&e._pers)return e._pers;
  const had1=Object.prototype.hasOwnProperty.call(e,'_pers'),had2=Object.prototype.hasOwnProperty.call(e,'_persAt'),v1=e._pers,v2=e._persAt;
  personaOf(e);const k=e._pers;
  if(had1)e._pers=v1;else delete e._pers;if(had2)e._persAt=v2;else delete e._persAt;return k;}
 function thr(e){const k=persKey(e),P=PERSONAS[k];if(!P)return EMBARGO_TRUST;return P.n==='Tüccar'?-60:P.n==='İzolasyonist'?-30:P.n==='Militarist'?-35:EMBARGO_TRUST;}
 const r1=x=>Math.round(x*10)/10;
 function contractsOf(a,b){const st=G.commerce;if(!st)return [];
  return st.contracts.filter(c=>!Commerce.closed(c)&&[c.a,c.b].includes(a.id)&&[c.a,c.b].includes(b.id))
   .map(c=>({id:c.id,st:c.status,once:!!c.once,borsa:!!c.borsa,until:c.until,legs:c.legs.map(l=>[l.e,l.to,l.r,l.v,l.every||null])}));}
 function convoysOf(a,b){const st=G.commerce;if(!st)return 0;return st.convoys.filter(v=>!Commerce.terminal(v)&&[v.e,v.to].includes(a.id)&&[v.e,v.to].includes(b.id)).length;}
 function linksTo(a,b){const tr=a.trade;if(!tr||!tr.links)return null;const hb=new Set(tradeHubs(b));let n=0,open=0;for(const l of tr.links)if(hb.has(l.a)||hb.has(l.b)){n++;if(!l.bl)open++;}return [n,open];}
 function luxFrom(a,b){const m=a.luxImport||{};return Object.keys(m).filter(k=>m[k]===b.id);}
 function pairState(a,b){
  const c=G.council;
  return {ta:r1(trustOf(a,b.id)),tb:r1(trustOf(b,a.id)),ra:r1(a.rel[b.id]||0),rb:r1(b.rel[a.id]||0),tha:thr(a),thb:thr(b),
   pa:persKey(a),pb:persKey(b),aiA:a.ai===true?1:0,aiB:b.ai===true?1:0,
   ea:a.embargo&&a.embargo[b.id]?1:0,eb:b.embargo&&b.embargo[a.id]?1:0,eoa:embargoOnRO(a,b.id)?1:0,eob:embargoOnRO(b,a.id)?1:0,
   blk:tradeBlockedRO(a,b)?1:0,war:(a.war[b.id]||b.war[a.id])?1:0,smug:smuggling(a,b)?1:0,prot:protectedDiplomaticPair(a,b)?1:0,
   allyA:a.ally&&a.ally[b.id]?1:0,allyB:b.ally&&b.ally[a.id]?1:0,ca:a.contact[b.id]?1:0,cb:b.contact[a.id]?1:0,
   parA:pariahRO(a.id)?1:0,parB:pariahRO(b.id)?1:0,tic:c&&c.targeted?(c.targeted.ticAmbargo??null):null,yap:c&&c.targeted?(c.targeted.yaptirim??null):null,
   pactA:a.pact&&a.pact[b.id]?1:0,pactB:b.pact&&b.pact[a.id]?1:0,
   ptA:a.portTransit&&a.portTransit[b.id]!==undefined?a.portTransit[b.id]:null,ptB:b.portTransit&&b.portTransit[a.id]!==undefined?b.portTransit[a.id]:null,
   con:contractsOf(a,b),cv:convoysOf(a,b),
   eneA:Math.round(a.res.ene||0),eneB:Math.round(b.res.ene||0),incA:r1(a.inc?.ene||0),incB:r1(b.inc?.ene||0),
   mulA:a.trade?+(+a.trade.mul||0).toFixed(4):null,mulB:b.trade?+(+b.trade.mul||0).toFixed(4):null,
   lnkA:linksTo(a,b),lnkB:linksTo(b,a),luxA:luxFrom(a,b),luxB:luxFrom(b,a),crisis:G.emps.some(x=>x.crisisSide&&!x.dead)?1:0};
 }
 function pk(a,b){return a<b?a+'_'+b:b+'_'+a;}
 function track(a,b){O.tracked[pk(a,b)]=1;}
 function openEp(a,b,cls,ev){const k=a+'>'+b;if(O.open[k])return;O.open[k]={a,b,start:G.day,cls,ev};track(a,b);}
 function closeEp(a,b,cls,ev){const k=a+'>'+b,e=O.open[k];if(!e)return;delete O.open[k];O.ep.push({a,b,start:e.start,cls:e.cls,startEv:e.ev,end:G.day,endCls:cls,endEv:ev});}
 /* ---- sarmalayıcılar ---- */
 const oldSet=setEmbargo;
 setEmbargo=function(e,target,on,sebep){
  const ctx=inCtx('embargoTick')?'embargoTick':inCtx('crisis')?'crisis':top()||'diger';
  const cls=on?(/^misilleme/.test(String(sebep||''))?'RETALIATION':ctx==='embargoTick'?'AI_INITIAL':'ON_'+ctx):(ctx==='embargoTick'?'AI_LIFT':ctx==='crisis'?'CRISIS_LIFT':'OFF_'+ctx);
  const ok0=e&&target&&!e.dead&&!target.dead;
  const pre=ok0?pairState(e,target):null;
  O.ctx.push('setEmbargo');let r;try{r=oldSet.apply(this,arguments);}finally{O.ctx.pop();}
  if(!ok0)return r;
  const ev={i:O.ev.length,d:G.day,m:mon(),cls,a:e.id,b:target.id,why:String(sebep||''),ok:r?1:0,pre,post:pairState(e,target)};
  if(cls==='AI_INITIAL'&&r){ev.revOpenCls=O.open[target.id+'>'+e.id]?.cls||null;
   ev.retWould=(!embargoOnRO(target,e.id)&&!target.ally[e.id]&&target.ai)?1:0;
   ev.retWhy=ev.retWould?null:embargoOnRO(target,e.id)?(pariahRO(e.id)?'karsi-parya':'karsi-zaten-ambargolu'):target.ally[e.id]?'karsi-ittifak':!target.ai?'karsi-insan':'?';}
  O.ev.push(ev);
  if(r){if(on)openEp(e.id,target.id,cls,ev.i);else closeEp(e.id,target.id,cls,ev.i);}
  return r;
 };
 const oldTick=embargoTick;
 embargoTick=function(){
  /* payda: ay başındaki AI→temaslı çiftler (embargoTick'in kendi koşullarıyla; çağrı öncesi durum) */
  const row={m:mon(),d:G.day,aiPairs:0,elig:0,below:0,belowProt:0,belowOpen:0,belowParya:0,near10:0,openAI:0,byActor:{}};
  for(const e of G.emps){if(e.dead||e.wild||e.ai!==true)continue;const th=thr(e);
   for(const o of G.emps){if(o.dead||o.wild||o.id===e.id||!e.contact[o.id])continue;row.aiPairs++;
    const t=trustOf(e,o.id),acik=embargoOnRO(e,o.id),bagli=protectedDiplomaticPair(e,o);
    if(acik&&e.embargo&&e.embargo[o.id])row.openAI++;
    if(!acik&&!bagli){row.elig++;(row.byActor[e.id]||(row.byActor[e.id]=[0,0]))[0]++;if(t<=th){row.below++;row.byActor[e.id][1]++;}else if(t<=th+10)row.near10++;}
    else if(t<=th){if(bagli)row.belowProt++;else if(pariahRO(o.id)&&!(e.embargo&&e.embargo[o.id]))row.belowParya++;else row.belowOpen++;}}}
  O.scan.push(row);
  O.ctx.push('embargoTick');try{return oldTick.apply(this,arguments);}finally{O.ctx.pop();}
 };
 const oldCr=crisisDiplomacyTick;
 crisisDiplomacyTick=function(){O.ctx.push('crisis');try{return oldCr.apply(this,arguments);}finally{O.ctx.pop();}};
 const oldNorm=normalizeDiplomaticBindings;
 normalizeDiplomaticBindings=function(){O.ctx.push('normalize');try{return oldNorm.apply(this,arguments);}finally{O.ctx.pop();}};
 const oldEnd=endTreatiesForWar;
 endTreatiesForWar=function(a,b){O.ctx.push('war');try{return oldEnd.apply(this,arguments);}finally{O.ctx.pop();}};
 const oldClr=clearBilateralEmbargo;
 clearBilateralEmbargo=function(a,b){
  const had=[a&&b&&a.embargo&&a.embargo[b.id]?1:0,a&&b&&b.embargo&&b.embargo[a.id]?1:0];
  const r=oldClr.apply(this,arguments);
  if(r){const cls=inCtx('normalize')?'NORMALIZE':'BIND';const ev={i:O.ev.length,d:G.day,m:mon(),cls,a:a.id,b:b.id,ok:1,had,post:pairState(a,b)};O.ev.push(ev);
   if(had[0])closeEp(a.id,b.id,cls,ev.i);if(had[1])closeEp(b.id,a.id,cls,ev.i);}
  return r;
 };
 const oldBreak=breakPact;
 breakPact=function(a,b){
  const pre=[a&&a.pact&&a.pact[b.id]?1:0,b&&b.pact&&b.pact[a.id]?1:0];
  const r=oldBreak.apply(this,arguments);
  if(pre[0]||pre[1])O.pactBreak.push([G.day,a.id,b.id,pre[0],pre[1],inCtx('setEmbargo')?'ambargo':inCtx('war')?'savas':top()||'diger']);
  return r;
 };
 const oldMake=makePact;
 makePact=function(a,b){const r=oldMake.apply(this,arguments);if(r){O.pact.push([G.day,a.id,b.id,top()||'diger']);}return r;};
 const oldDeal=executeDeal;
 executeDeal=function(o){
  const items=(o&&o.give||[]).concat(o&&o.want||[]),kinds=[...new Set(items.map(i=>i.t))];
  O.ctx.push('deal');let r;try{r=oldDeal.apply(this,arguments);}finally{O.ctx.pop();}
  if(r&&kinds.some(k=>['pact','portTransit','freight','cargo','embargoLift'].includes(k)))
   O.deals.push([G.day,o.from,o.to,kinds.join('+'),items.filter(i=>i.t==='portTransit').map(i=>i.term||'360').join('/')]);
  return r;
 };
 const oldNote=AIDiagnostics.note;
 AIDiagnostics.note=function(code,a,b,why){
  if(/^embargo-/.test(String(code))&&a&&b)O.dec.push([G.day,a.id,b.id,code,String(why||'').slice(0,60)]);
  /* trade-existing yalnız pakt eksikken: kapanmamış (ör. blocked) sözleşme pakt yeniden teklifinin önünde mi? */
  if(a&&b&&(/^trade-pact|^trade-political/.test(code)||code==='trade-existing'&&!(a.pact&&a.pact[b.id]&&b.pact&&b.pact[a.id]))){const k=mon()+':'+a.id+':'+b.id+':'+code;if(!O.noteSeen[k]){O.noteSeen[k]=1;O.notes.push([G.day,a.id,b.id,code,code==='trade-political'?String(why||'').slice(0,40):'']);}}
  return oldNote.apply(this,arguments);
 };
 const oldFin=Commerce.finish;
 Commerce.finish=function(v,status,reason){
  const pre=v&&!Commerce.terminal(v);const r=oldFin.apply(this,arguments);
  if(r&&pre){const c=G.commerce.contracts.find(c=>c.id===v.contract);
   O.fin.push([G.day,v.e,v.to,v.r,Math.round(v.loaded||0),Math.round(v.delivered||0),status,v.contract,c?(c.once?1:0):null,c&&c.borsa?1:0,String(reason||'').slice(0,50)]);}
  return r;
 };
 const oldDisp=Commerce.dispatch;
 Commerce.dispatch=function(c){
  const n0=G.commerce?G.commerce.convoys.length:0;const r=oldDisp.apply(this,arguments);
  if(r){for(const v of G.commerce.convoys.slice(n0))O.disp.push([G.day,v.e,v.to,v.r,Math.round(v.loaded||0),c.id,c.once?1:0]);}
  else if(c&&c.status==='blocked'){const k=c.id+':'+mon()+':'+c.reason;if(!O.cbSeen[k]){O.cbSeen[k]=1;O.cblock.push([G.day,c.id,c.a,c.b,String(c.reason||'').slice(0,60)]);}}
  return r;
 };
 /* ---- ay sonu ---- */
 function monthEnd(){
  const m=mon();
  /* kayıtsız silinen bayraklar (parya affı / devletin yok oluşu) ve beklenmeyen açık bayraklar */
  for(const k of Object.keys(O.open)){const e=O.open[k],a=G.emps[e.a];if(!(a&&a.embargo&&a.embargo[e.b])){const b=G.emps[e.b];closeEp(e.a,e.b,(a&&a.dead)||(b&&b.dead)?'DEATH':'DIRECT_DELETE',null);}}
  for(const a of G.emps){if(!a.embargo)continue;for(const id in a.embargo)if(a.embargo[id]&&!O.open[a.id+'>'+id])openEp(a.id,+id,'UNSEEN',null);}
  const armed={};for(const f of G.fleets){if(!f.ships||!f.ships.length)continue;let n=0;for(const sh of f.ships)if(sh&&SHIPS[sh.c]&&SHIPS[sh.c].dmg>0)n++;armed[f.e]=(armed[f.e]||0)+n;}
  for(const e of G.emps){if(e.wild)continue;
   const tr=e.trade||{};
   O.emp.push([m,e.id,e.dead?1:0,e.ai===true?1:0,Math.round(e.res?.ene||0),r1(e.inc?.ene||0),tr.mul!==undefined?+(+tr.mul).toFixed(4):null,tr.foreign??null,tr.n??null,Math.round(tr.vol||0),
    Object.keys(e.luxImport||{}).length,Object.keys(e.luxury||{}).length,pariahRO(e.id)?1:0,e.colonies?e.colonies.length:0,RES.map(r=>Math.round(e.inc?.[r]||0)),
    armed[e.id]||0,Math.round(e.res?.ala||0),Math.round(e.res?.min||0)]);}
  const ws=[];for(const a of G.emps){if(a.dead||a.wild)continue;for(const id in a.war)if(a.war[id]&&a.id<+id&&!G.emps[id]?.wild)ws.push(a.id+'_'+id);}
  O.wars.push([m,ws]);
  const c=G.council;O.council.push([m,c&&!c.dead?1:0,c?Object.keys(c.pariahs||{}).map(Number):[],c&&c.targeted?(c.targeted.ticAmbargo??null):null,c&&c.targeted?(c.targeted.yaptirim??null):null,G.emps.some(x=>x.crisisSide&&!x.dead)?1:0]);
  for(const k of Object.keys(O.tracked)){const [x,y]=k.split('_').map(Number),a=G.emps[x],b=G.emps[y];if(!a||!b||a.dead||b.dead)continue;
   (O.pairs[k]||(O.pairs[k]=[])).push([m,pairState(a,b)]);}
 }
 function out(){const r={};for(const k of ['ev','ep','pact','pactBreak','deals','notes','fin','disp','cblock','scan','emp','pairs','wars','council','dec'])r[k]=O[k];
  r.openAtEnd=Object.values(O.open);return r;}
 return {monthEnd,out,pairState,embargoOnRO,tradeBlockedRO,thr,O};
})();
