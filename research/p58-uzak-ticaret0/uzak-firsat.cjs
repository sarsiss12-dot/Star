'use strict';
/* P58-UZAK-TİCARET.0 B1 — uzak stratejik satın alma fırsatı sınıflandırması (salt okunur; Save8 değişmez denetlenir).
   node research/p58-uzak-ticaret0/uzak-firsat.cjs <kök> <kayıt.save> [...]
   Her AI üretici S (çalışan ocak / ayırıcı ve stok > 0) × kendi tesisi olmayan AI alıcı B için:
   sıçrama = lane grafiğinde S limanlarından B limanlarına en kısa sıçrama (fiziksel; izin / görünürlük gözetmez, yalnız ölçü).
   Görev §6 sıralı sınıflar (ilk takılan):
     0-diplomatik   temas / ticaret anlaşması / ambargo / savaş (pairGate)
     1-bilinmiyor   alıcı tedarikçiyi meşru bilmiyor (aiStrategicSuppliers)
     2-ihtiyac      alıcıda uygulama teknolojisi yok ya da tam sipariş stoğu var
     3-stok         satıcının fazlası yok (uygulaması varsa bir sipariş kendine)
     4-lojistik     uzak hat gerekiyor ve alıcı ya da satıcı t_lojistik bilmiyor
     5-ikmal        t_lojistik var ama tüm liman çiftlerinde izinli ikmalli rota yok
     6-eta          rota var, ETA > 150 gün ya da yakıt enerjisi yetmiyor
     7-near         tüm çiftlerde rota var ama near=2 önizlemesi kaçırıyor
     8-butce        near=2 maliyet tahmini > 96 ya da değer < 12
     aday           AI önizlemesinin bütün kapıları açık (ekonomik hazırlık ayrıca yazılır). */
const fs=require('fs'),path=require('path'),{runtime}=require('../../tests/helpers/runtime');
const [root,...saves]=process.argv.slice(2);const h=runtime({root:path.resolve(root)});
for(const f of saves){h.sb.S=fs.readFileSync(f,'utf8');
 const r=JSON.parse(h.run(`(()=>{if(!deserialize(S))throw Error('kayıt');const before=serialize();const out=[];
  aiWithPreservedPowerCache(()=>{
  const hopsFrom=(src)=>{const d=new Map(src.map(id=>[id,0])),q=[...src];for(let i=0;i<q.length;i++){const u=q[i];for(const v of G.sys[u].lanes)if(!d.has(v)){d.set(v,d.get(u)+1);q.push(v);}}return d;};
  const ok=e=>e&&e.ai&&e.id!==0&&!e.dead&&!e.wild&&!e.crisisSide;
  for(const key of STRATEGIC_IDS){const m=STRATEGIC[key],order=key==='nul'?4:3;
   const sellers=G.emps.filter(e=>ok(e)&&aiStrategicSites(e,key).some(x=>x.p.col.b[m.mine])&&(e.res[key]||0)>0);
   for(const s of sellers){const sh=tradeHubs(s),dist=sh.length?hopsFrom(sh):null;
    for(const b of G.emps){if(!ok(b)||b===s||aiStrategicSites(b,key).some(x=>x.p.col.b[m.mine]))continue;
     const bh=tradeHubs(b),hops=dist&&bh.length?Math.min(...bh.map(id=>dist.get(id)??Infinity)):null;
     const row={key,s:s.id,b:b.id,hops:Number.isFinite(hops)?hops:null,sh:sh.length,bh:bh.length,ready:aiStrategicEconomyReady(b),etk:Math.round(b.res.etk||0),
      lojS:!!s.techs.t_lojistik,lojB:!!b.techs.t_lojistik,stock:+(s.res[key]||0).toFixed(1)};out.push(row);
     const gate=Commerce.pairGate(s,b);if(gate){row.cls='0-diplomatik';row.why=gate;continue;}
     if(!aiStrategicSuppliers(b,key).some(e=>e===s)){row.cls='1-bilinmiyor';continue;}
     if(!b.techs[m.apply]||!aiStrategicNeed(b,key)){row.cls='2-ihtiyac';row.why=!b.techs[m.apply]?'uygulama yok':'stok var';continue;}
     const keep=s.techs[m.apply]?order:0;if((s.res[key]||0)<order+keep){row.cls='3-stok';continue;}
     if(!sh.length||!bh.length){row.cls='5-ikmal';row.why='liman yok';continue;}
     const qty=aiStrategicNeed(b,key),give=[{t:'res',r:'etk',v:qty*20}],want=[{t:'cargo',r:key,v:qty}],n={from:b.id,to:s.id,give,want};
     const full=Commerce.freightPlan(n,{proposal:true});const fl=full.legs?.[0];
     if(!fl){const loj=Commerce.strategicLogistics(s,b);row.cls=loj?'5-ikmal':'4-lojistik';row.why=full.why;continue;}
     const p=Commerce.route(s,b,fl.source,fl.target,{avoidObserved:true,volume:qty,extended:!!fl.extended});
     const eta=p?p.slice(1).reduce((sum,id,i)=>sum+Math.max(1,dist0(G.sys[p[i]],G.sys[id])/Commerce.speed),2*Commerce.prepareDays):Infinity;
     row.eta=+eta.toFixed(1);row.legHops=p?p.length-1:null;row.extended=!!fl.extended;row.fuel=fl.fuel||0;
     if(eta>150||fl.extended&&(s.res.ene||0)<(fl.fuel||0)){row.cls='6-eta';continue;}
     const near=Commerce.strategicNear||2,np=Commerce.freightPlan(n,{proposal:true,near});
     if(!np.legs?.[0]){row.cls='7-near';row.why=np.why;continue;}
     const calls=6*Math.min(near,bh.length)*Math.min(near,sh.length)+6,v=Commerce.aiValue(b,{from:s.id,to:b.id,give:want,want:give});row.val=+(v.net*(1-eta/400)).toFixed(1);row.calls=calls;
     if(calls>96||v.hardLock||row.val<12){row.cls='8-butce';continue;}
     row.cls='aday';}}}});
  return JSON.stringify({day:G.day,pure:serialize()===before,rows:out});
  function dist0(a,b){return dist(a,b);}})()`));
 const far=r.rows.filter(x=>x.hops!=null&&x.hops>=10),tally=rows=>rows.reduce((o,x)=>(o[x.key+' '+x.cls]=(o[x.key+' '+x.cls]||0)+1,o),{});
 console.log(JSON.stringify({save:path.basename(f),day:Math.round(r.day),pure:r.pure,pairs:r.rows.length,far:far.length,tallyAll:tally(r.rows),tallyFar:tally(far),
  hops:r.rows.map(x=>x.hops).filter(x=>x!=null).sort((a,b)=>a-b),rows:r.rows}));}
