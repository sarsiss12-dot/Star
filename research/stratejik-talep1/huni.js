// STRATEJİK-TALEP.1 Faz A huni gözlemcisi. campaign.cjs ile gozlem.js'ten SONRA yüklenir; dünyaya yazmaz, RNG çekmez.
// Her ay: AI başına iki zincirin teknoloji durumu, eksik önkoşul maliyeti / araştırma geliri, dal başına seçilen teknoloji;
// üretici × alıcı çiftleri için görev §5'teki bilgi / rota / ekonomi eşiklerinden İLK takılınan (ayrık sınıf).
const sttObserve=observe;
const STT_CHAIN={nul:['m_robot','m_nullit','m_zirh1','m_muhrip','m_kruvazor','m_zirh2','m_zirhli','f_lazer1','f_kalkan1','f_hiperkalkan'],
 aet:['m_robot','m_aether','t_habitat','f_reaktor','f_sensor','f_aether']};
T.stt=[];T.sttPairs=[];
function sttMissing(e,id){const r=researchRoute(e,id);return r.ok?r.order.filter(k=>!e.techs[k]):null;}
function sttCost(e,ids){return (ids||[]).reduce((n,k)=>n+techCost(e,k),0);}
observe=function(){
 const rows=sttObserve(),day=G.day;
 for(const e of G.emps.filter(ai)){
  const nr=e.crisis?'kriz':e.shortage?'kitlik':e.res.ene<160?'ene':e.res.min<320?'min':(e.inc?.ene||0)<0?'ene-gelir':null;   /* aiStrategicEconomyReady'nin ilk kapanan koşulu */
  const row={d:Math.floor(day),id:e.id,ready:aiStrategicEconomyReady(e),nr,mn:[Math.round(e.res.min||0),+(e.inc?.min||0).toFixed(1),Math.round(e.res.ala||0),+(e.inc?.ene||0).toFixed(1)],etk:Math.round(e.res.etk||0),ara:+(e.inc?.ara||0).toFixed(1),
   rq:{fiz:e.rq.fiz||null,muh:e.rq.muh||null,top:e.rq.top||null},ports:tradeHubs(e).length,k:{}};
  for(const key of STRATEGIC_IDS){const m=STRATEGIC[key],miss=sttMissing(e,m.apply);
   row.k[key]={ex:!!e.techs[m.extract],ap:!!e.techs[m.apply],miss:miss?miss.length:-1,cost:miss?sttCost(e,miss):-1,
    stock:e.res[key]||0,mines:aiStrategicSites(e,key).reduce((n,x)=>n+(x.p.col.b[m.mine]||0),0),
    known:T.deposits.filter(([s,p,r])=>r===key&&strategicDepositKnown(e,G.sys[s],G.sys[s].planets[p])).length,
    chain:STT_CHAIN[key].filter(t=>e.techs[t]).length,
    sites:aiStrategicSites(e,key).length,exReady:researchReady(e,m.extract),exMiss:(sttMissing(e,m.extract)||[]).length,apReady:researchReady(e,m.apply)};}
  T.stt.push(row);
 }
 // üretici × alıcı çiftleri (alıcı: o maldan tesisi ve tam sipariş stoğu yok)
 const view=new Map();
 for(const key of STRATEGIC_IDS){const m=STRATEGIC[key],need=key==='nul'?4:3;
  const sellers=G.emps.filter(e=>ai(e)&&e.id!==0&&(e.res[key]||0)>=need&&aiStrategicSites(e,key).some(x=>x.p.col.b[m.mine]));
  if(!sellers.length)continue;
  for(const b of G.emps.filter(e=>ai(e)&&e.id!==0)){
   if((b.res[key]||0)>=need||aiStrategicSites(b,key).some(x=>x.p.col.b[m.mine]))continue;
   if(!view.has(b.id))view.set(b.id,aiView(b).ctx.visible);
   const vis=view.get(b.id),sup=new Set(aiStrategicSuppliers(b,key).map(x=>x.id));
   for(const s of sellers){if(s===b)continue;
    const sites=aiStrategicSites(s,key).filter(x=>x.p.col.b[m.mine]);
    const known=sites.some(x=>strategicDepositKnown(b,x.s,x.p)),live=sites.some(x=>vis.has(x.s.id)&&x.s.surv.includes(b.id)&&!x.s.cr);
    const gate=Commerce.pairGate(s,b),ports=tradeHubs(b).length>0&&tradeHubs(s).length>0;
    const cls=!known?'1-yatak-bilinmiyor':!live?'3-canli-gorulmuyor':gate?'4-diplomatik':!ports?'4-liman-yok':
     !b.techs[m.apply]?'7-teknoloji':!aiStrategicEconomyReady(b)||(b.res.etk||0)<160?'6-ekonomi':'aday';
    T.sttPairs.push({d:Math.floor(day),key,s:s.id,b:b.id,cls,sup:sup.has(s.id),ap:!!b.techs[m.apply],miss:(sttMissing(b,m.apply)||[]).length,
     ready:aiStrategicEconomyReady(b),gate:gate||null,ports});
   }
  }
 }
 return rows;
};
