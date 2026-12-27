'use strict';
/* node ticaret-kiyas.cjs <#139 kökü> <aday kökü> [çıkış.json]
   Kontrollü fikstür (doğal kampanya DEĞİL): dış ekonomi sabit, stoklar 5000, hat 0-1-2-3-4-5, limanlar 0 (B, kültür sahibi), 3 (A), 5 (C).
   Gerçek Commerce, onay ve gün adımı çalışır. İşletme: heyetin 8 Enerjisi motorun ay adımından; Ticaret Temsilcisinin 3 Enerji bakımı ekonomi adımı
   koşmadığı için burada açıkça düşülür. Net Enerji = son − ilk stok (bütün ücret, ödeme ve bakım dahil). */
const path=require('node:path'),fs=require('node:fs');
const [old,cand]=process.argv.slice(2,4).map(s=>path.resolve(s));
function run(root,mode,months,o={}){
 const {cargoWorld}=require(path.join(root,'tests/helpers/96a-fixture')),h=cargoWorld();h.sb.OPT={cut:2,buy:1.2,good:'yiy',liman:3,pop:30,fee:5,...o};
 return JSON.parse(h.run(`JSON.stringify((()=>{
  const mode=${JSON.stringify(mode)},months=${months},B=G.p,A=G.emps[1],C=G.emps[2],kultur=mode!=='normal';G.cfg.culture=kultur;if(OPT.materyal!==undefined)G.cfg.strategic=OPT.materyal;G.autoSave=false;B.home=0;
  port(C,5);for(let i=3;i<5;i++){G.sys[i].lanes.push(i+1);G.sys[i+1].lanes.push(i);}
  for(const x of [B,A,C]){x.ai=false;x.pact={};x.portTransit={};Object.assign(x.res,{min:5000,ene:5000,ala:5000,yiy:5000,tuk:5000,etk:5000});for(const y of [B,A,C])if(x!==y)x.rel[y.id]=OPT.rel??20;}
  for(const s of [0,3,5]){const c=G.sys[s].planets[0].col;c.b.liman=OPT.liman;c.pop=OPT.pop;}
  if(OPT.pact){B.pact[1]=A.pact[0]=B.pact[2]=C.pact[0]=true;}if(OPT.acPact)A.pact[2]=C.pact[1]=true;
  Object.assign(B.inc,{yiy:-50,min:120});Object.assign(A.inc,{yiy:100,min:-22,ene:5});Object.assign(C.inc,{yiy:OPT.ai?-40:-20,ene:80});
  if(OPT.ai){A.ai=C.ai=true;C.res.yiy=120;}
  const go=(k,...a)=>cultureCommand(B,k,a),yes=o=>{const q=cultureAsks(o)[0];if(!q)return;const r=cultureCommand(o,'yanit',[q.by,q.u,1]);if(!r.ok)throw Error(r.why);};
  const must=(k,...a)=>{const r=go(k,...a);if(!r.ok)throw Error(k+': '+r.why);return r;};
  const begin=[B,A,C].map(x=>({...x.res})),out={mode,months,opt:{...OPT}};let ships=0,f=null;
  const chain=id=>{const c=CULTURE_BY_ID.get(id);for(const r of c.req)chain(r);const s=cultureState(B);if(!s.done.includes(id)){s.in+=c.k;s.out+=c.k;s.done.push(id);}};
  const step=()=>{G.day++;Commerce.tick(1);if(kultur)cultureTick(1);};
  const settle=(o)=>{if(OPT.ai)for(let i=0;i<10&&cultureAsks(o).length;i++)step();else yes(o);};
  const build=()=>{B.res.min-=SHIPS.tem.cost.min;B.res.ala-=SHIPS.tem.cost.ala;ships=1;f=newFleet(B,3,[{c:'tem',h:1}],'Temsil');};
  const lease=(o,s)=>{f.sys=s;const w=()=>cultureOps(B,'kira').find(k=>k.e===o.id);
   if(CULTURE_TABLES.kira_yenile){for(const p of [OPT.fee,10]){must('temsil',f.id,0,p);settle(o);if(w())return w();if(OPT.ai)B.culture.ops=B.culture.ops.filter(k=>k.t!=='temsil');}throw Error('imtiyaz verilmedi');}
   must('temsil',f.id);settle(o);return w();};
  const leg=(r,v,a,b)=>({t:'freight',r,v,source:a,target:b,every:30,months});
  let ka,kb,row=null,n=0;
  if(mode==='normal'){const d={from:0,to:1,give:[leg('min',40,0,3)],want:[leg('yiy',50,3,0)]};const q=dealQuote(d);out.imza=q.ok?executeDeal(d):q.reasons[0];}
  if(mode==='tedarik'){chain('ET2');build();ka=lease(A,3);}
  if(mode==='merkez'){chain('ET1');build();ka=lease(A,3);must('heyet',ka.u);settle(A);if(!ka.o)throw Error('heyet');kb=lease(C,5);out.pay=[ka.pay,kb.pay,ka.ucret,kb.ucret];}
  const brok=()=>{if(OPT.row)row=OPT.row;else{const g=MARKET_BASE[OPT.good],k=cultureBrokerRows(B,[ka.u,kb.u,OPT.good]).find(r=>Math.abs(r[1][2]/(r[1][0]*g)-OPT.cut)<.08&&Math.abs(r[1][1]/(r[1][0]*g)-OPT.buy)<.08);row=k?[OPT.good,...k[1]]:null;}
   if(!row){out.imza='Kârlı satır yok';return;}const q=cultureOpQuote(B,'araci_oner',[ka.u,kb.u,...row]);if(!q.ok){out.imza=q.why;return;}must('araci_oner',ka.u,kb.u,...row);settle(A);settle(C);out.imza=!!cultureOps(B,'araci').length;n++;};
  const start=G.day;let mal=0;
  for(let d=0;d<months*30;d++){
   if(mode==='tedarik'&&d%90===0){if(cultureOps(B,'kira')[0]?.left<90){const k=cultureOps(B,'kira')[0];if(CULTURE_TABLES.kira_yenile&&k.left<=60){must('kira_yenile',k.u,0,OPT.fee);yes(A);}}
     const k=cultureOps(B,'kira')[0];if(!k)ka=lease(A,3);const r=cultureSupplyRows(B,[cultureOps(B,'kira')[0].u])[0];if(r){must('tedarik_agi',cultureOps(B,'kira')[0].u,...r[1]);yes(A);n++;}}
   if(mode==='tedarik'&&CULTURE_TABLES.kira_yenile){const k=cultureOps(B,'kira')[0];if(k&&k.left<=60&&d<months*30-60){must('kira_yenile',k.u,0,OPT.fee);yes(A);}}
   if(mode==='merkez'){
    for(const k of cultureOps(B,'kira'))if(k.left<=60&&d<months*30-60&&!B.culture.ops.some(w=>w.t==='kira_yenile'&&w.c===k.u)){must('kira_yenile',k.u,k.b,k.ucret);settle(G.emps[k.e]);}
    if(d%360===0&&d<months*30)brok();
    if(OPT.iptal===d)must('araci_bitir',cultureOps(B,'araci')[0].u);
    if(OPT.kayip&&d>=(out.kayip||0)*OPT.kayip+OPT.kayip){const v=G.commerce.convoys.find(v=>!Commerce.terminal(v)&&(v.to===2||v.to===0&&v.r!=='ene')&&(!OPT.yon||v.to===OPT.yon-1));if(v){Commerce.finish(v,'destroyed','fikstür kaybı');out.kayip=(out.kayip||0)+1;}}
    if(OPT.abluka===d)G.sys[4].cr=1;if(OPT.abluka+90===d)G.sys[4].cr=0;
   }
   step();
   if((d+1)%30===0){if(OPT.ai)for(const x of [A,C])for(const k of ['ene','min','yiy'])x.res[k]=Math.max(0,x.res[k]+x.inc[k]);if(ships)B.res.ene-=SHIPS.tem.up*ships;if(kultur&&B.culture?.ops)cultureOpsMonth(B,B.culture);}
  }
  const yolda=G.commerce.convoys.filter(v=>!Commerce.terminal(v)),dl=G.commerce.convoys.filter(v=>v.status==='delivered');
  const diff=(x,i)=>Object.fromEntries(['ene','min','ala','tuk','yiy','etk'].map(k=>[k,Math.round((x.res[k]-begin[i][k])*10)/10]).filter(r=>r[1]));
  const span=dl.map(v=>v.finished-v.started);
  return {...out,satir:row,imzalanan:n,B:diff(B,0),A:diff(A,1),C:diff(C,2),teslim:Object.entries(dl.reduce((m,v)=>{const k=v.e+'→'+v.to+' '+v.r;m[k]=(m[k]||0)+v.delivered;return m;},{})).map(x=>x.join(' ')),
   eta:span.length?[Math.min(...span),Math.max(...span)]:null,ortak:new Set(dl.flatMap(v=>[v.e,v.to]).filter(i=>i!==0)).size,yolda:yolda.length,depo:cultureOps?.(B,'araci')[0]?.d||0,haftalik:undefined,aylikNetE:Math.round((B.res.ene-begin[0].ene)/months*100)/100};
 })())`));
}
const cases=[
 ['normal · anlaşma var',old,'normal',{pact:1}],['normal · anlaşma YOK',cand,'normal',{}],
 ['eski ET2 (#139) · anlaşma var',old,'tedarik',{pact:1}],['yeni ET2 · anlaşma var',cand,'tedarik',{pact:1}],['yeni ET0+ET2 · anlaşma YOK',cand,'tedarik',{}],
 ['merkez ×2 · liman 3',cand,'merkez',{}],['merkez ×2 · liman 6',cand,'merkez',{liman:6}],['merkez ×1,5 · liman 6',cand,'merkez',{liman:6,cut:1.5}],['merkez ×1,5 · liman 3 (kârsız)',cand,'merkez',{cut:1.5}],
 ['merkez ×2 · liman 6 · anlaşmalı ortaklar (ücretsiz)',cand,'merkez',{liman:6,pact:1}],['merkez ×2 · liman 6 · ücret 10',cand,'merkez',{liman:6,fee:10}],
 ['merkez ×2 · düşük kapasite (liman 1, nüfus 6)',cand,'merkez',{liman:1,pop:6}],['merkez ×2 · liman 6 · 6. ayda iptal',cand,'merkez',{liman:6,iptal:180}],
 ['merkez ×2 · liman 6 · her 120 günde alım konvoyu kaybı',cand,'merkez',{liman:6,kayip:120,yon:1}],['merkez ×2 · liman 6 · her 120 günde satış konvoyu kaybı',cand,'merkez',{liman:6,kayip:120,yon:3}],['merkez ×2 · liman 6 · özel materyal AÇIK',cand,'merkez',{liman:6,materyal:true}],['merkez ×2 · liman 6 · özel materyal KAPALI',cand,'merkez',{liman:6,materyal:false}],['merkez ×2 · liman 6 · 90 gün abluka',cand,'merkez',{liman:6,abluka:120}],
 ['merkez ×2 · liman 6 · AI ortaklar',cand,'merkez',{liman:6,ai:1}],['merkez taban alış ×2 · liman 6',cand,'merkez',{liman:6,buy:1}],['merkez taban alış ×1,5 · liman 6 · AI ortaklar, ilişki 60',cand,'merkez',{liman:6,buy:1,cut:1.5,ai:1,rel:60}],['merkez taban alış ×1,5 · liman 6 · AI ortaklar, anlaşma var',cand,'merkez',{liman:6,buy:1,cut:1.5,ai:1,pact:1}],['merkez ×2 · liman 6 · AI ortaklar, anlaşma var',cand,'merkez',{liman:6,ai:1,pact:1}],['merkez ×2 · AI · A–C doğrudan ticaret',cand,'merkez',{liman:6,ai:1,acPact:1}]];
/* Yerli üretim kıyası: aynı sermayenin kaba karşılığı (motor katalogundan, koloni çarpanı ve işgücü hariç) */
if(process.env.AY!=='24'){const h=require(path.join(cand,'tests/helpers/96a-fixture')).cargoWorld();console.log('yerli kıyas | '+h.run("JSON.stringify({santral:[BUILDINGS.santral.c,BUILDINGS.santral.up,BUILDINGS.santral.g],ciftlik:[BUILDINGS.ciftlik.c,BUILDINGS.ciftlik.up,BUILDINGS.ciftlik.g],temsilci:[SHIPS.tem.cost,SHIPS.tem.up],taban:MARKET_BASE})"));}
const out=[];for(const months of (process.env.AY||'12,24').split(',').map(Number))for(const [n,root,mode,o] of cases){let r;try{r=run(root,mode,months,o);}catch(e){r={hata:String(e.message).split('\n')[0]};}out.push({ad:n,...r});
 const f=x=>x?Object.entries(x).map(([k,v])=>k+(v>0?'+':'')+v).join(' '):'-';console.log((r.kayip?'['+r.kayip+' kayıp] ':'')+months+' ay | '+n+' | '+(r.hata||('imza '+r.imza+' | B '+f(r.B)+' | A '+f(r.A)+' | C '+f(r.C)+' | ayda '+r.aylikNetE+' E | '+(r.satir||'')+' | eta '+r.eta+' | yolda '+r.yolda+' depo '+r.depo)));}
if(process.argv[4])fs.writeFileSync(process.argv[4],JSON.stringify(out,null,1));
