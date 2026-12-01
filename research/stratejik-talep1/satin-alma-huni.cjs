'use strict';
/* STRATEJİK-TALEP.1 — AI stratejik satın alma kararının adım adım hunisi (salt okunur).
   node research/stratejik-talep1/satin-alma-huni.cjs <kök> <kayıt.save> [...kayıt]
   Her AI alıcı × malzeme için Commerce.aiStrategicTrade'in sırasını izler ve İLK takılan adımı yazar; satıcı başına rota bütçesi
   (calls = 6·alıcı limanı·satıcı limanı + 6, ay bütçesi 96), freightPlan bacağı, ETA, değer ve satıcının aiRespond önizlemesi.
   STT_SKIP_ECON=1: ekonomi kapısı row.econ'a yazılır, adımlar sürer (varsayımsal tanı).
   Dünya kopyası üzerinde: her kayıt ayrı yüklenir, yazılar atılır (önizleme aiRespond yalnız okur; aiTalk / Save8 değişmez denetlenir). */
const fs=require('fs'),path=require('path'),{runtime}=require('../../tests/helpers/runtime');
const [root,...saves]=process.argv.slice(2);const h=runtime({root:path.resolve(root)});
h.sb.SKIP=process.env.STT_SKIP_ECON==='1';
if(process.env.STT_NEAR)h.run('Commerce.strategicNear='+(+process.env.STT_NEAR));   /* varsayımsal yakın çift sayısı (0 = tüm çiftler) */   /* varsayımsal: ekonomi kapısını kaydet ama sonraki adımları da ölç (karar değil, tanı) */
for(const f of saves){h.sb.S=fs.readFileSync(f,'utf8');
 const r=JSON.parse(h.run(`(()=>{if(!deserialize(S))throw Error('kayıt');const before=serialize();const out=[];
  const why=e=>e.crisis?'kriz':e.shortage?'kitlik':e.res.ene<160?'ene':e.res.min<320?'min':(e.inc?.ene||0)<0?'ene-gelir':'?';
  aiWithPreservedPowerCache(()=>{
  for(const b of G.emps){if(!b.ai||b.id===0||b.dead||b.wild||b.crisisSide)continue;
   for(const key of STRATEGIC_IDS){const m=STRATEGIC[key];if(!b.techs[m.apply])continue;
    const row={b:b.id,key,qty:aiStrategicNeed(b,key),stock:+(b.res[key]||0).toFixed(1),hubs:tradeHubs(b).length,etk:Math.round(b.res.etk),mn:[Math.round(b.res.min),+(b.inc.min||0).toFixed(0)]};out.push(row);
    if(!row.qty){row.step='0-stok-yeterli';continue;}
    if(aiStrategicSites(b,key).some(x=>x.p.col.b[m.mine]||x.p.col.q?.some(q=>q.key===m.mine&&!q.dem))){row.step='0-kendi-tesisi';continue;}
    if(!aiStrategicEconomyReady(b)){row.econ=why(b);if(!SKIP){row.step='1-ekonomi:'+why(b);continue;}}
    if(b.res.etk<160){row.step='1-etki';continue;}
    if(!row.hubs){row.step='1-liman-yok';continue;}
    const st=Commerce.state();
    if(st.convoys.some(v=>v.to===b.id&&v.r===key&&!Commerce.terminal(v))||st.contracts.some(c=>!Commerce.closed(c)&&c.legs.some(l=>l.to===b.id&&l.r===key))){row.step='2-yolda';continue;}
    const sup=aiStrategicSuppliers(b,key);row.sup=sup.map(e=>e.id);
    if(!sup.length){row.step='3-tedarikci-yok';continue;}
    row.sellers=[];
    for(const s of sup.slice(0,3)){const x={s:s.id,sh:tradeHubs(s).length,sstock:+(s.res[key]||0).toFixed(1)};row.sellers.push(x);
     if(b.aiTalk?.['strategic:'+s.id+':'+key]?.until>G.day){x.step='4-bekleme';continue;}
     const near=Commerce.strategicNear||0;x.calls=near?6*Math.min(near,tradeHubs(b).length)*Math.min(near,tradeHubs(s).length)+6:6*tradeHubs(b).length*tradeHubs(s).length+6;
     if(!x.sh){x.step='4-satici-liman';continue;}
     if(x.calls>96){x.step='4-rota-butcesi';continue;}
     const give=[{t:'res',r:'etk',v:row.qty*20}],want=[{t:'cargo',r:key,v:row.qty}];
     const plan=Commerce.freightPlan({from:b.id,to:s.id,give,want},{proposal:true,near:Commerce.strategicNear||0});const l=plan.legs?.[0];
     if(!l){x.step='5-bacak:'+(plan.why||plan.reason||'?');continue;}
     const p=Commerce.route(s,b,l.source,l.target,{avoidObserved:true,volume:row.qty,extended:!!l.extended});
     x.eta=p?+p.slice(1).reduce((sum,id,i)=>sum+Math.max(1,dist(G.sys[p[i]],G.sys[id])/Commerce.speed),2*Commerce.prepareDays).toFixed(1):null;x.hops=p?p.length-1:null;
     if(!p){x.step='5-rota';continue;}
     const v=Commerce.aiValue(b,{from:s.id,to:b.id,give:want,want:give});x.val=+(v.net*(1-x.eta/400)).toFixed(1);
     if(x.eta>150){x.step='6-eta';continue;}
     if(v.hardLock||x.val<12){x.step='6-deger';continue;}
     const resp=aiRespond(s,{from:b.id,to:s.id,give,want});x.resp=resp.v;x.why=resp.why;
     x.step=resp.v==='kabul'?'7-KABUL':'7-satici:'+resp.v;}
    row.step=row.sellers.map(x=>x.step).join('|');}}});
  return JSON.stringify({day:G.day,same:serialize()===before,rows:out});})()`));
 const tally={};for(const x of r.rows)for(const s of String(x.step).split('|'))tally[x.key+' '+s.split(':')[0]]=(tally[x.key+' '+s.split(':')[0]]||0)+1;
 console.log(JSON.stringify({save:path.basename(f),day:Math.round(r.day),pure:r.same,tally,rows:r.rows.filter(x=>!/^0-/.test(x.step))}));}
