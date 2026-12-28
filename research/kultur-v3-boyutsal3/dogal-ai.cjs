'use strict';
/* KÜLTÜR-V3-BOYUTSAL.3 C — doğal ölçüm. Kol D: hiçbir şey verilmez (AI kültürü kendi seçer mi?). Kol K: KONTROLLÜ, 24. ayda her AI'a yalnız BB4, Warp Drive kaydı ve Navigasyon Merkezi verilir; stok, koloni, sipariş ve karar doğaldır.
   node research/kultur-v3-boyutsal3/dogal-ai.cjs <D|K> <boy> <ai> <tohum> <ay> [kayıt.save]  (kayıt verilirse o dünyadan başlar, K hemen uygulanır) */
const path=require('path'),{runtime}=require(path.resolve(__dirname,'../../tests/helpers/runtime')),{STEP}=require(path.resolve(__dirname,'../../tests/helpers/kultur-v3-fixture'));
const [,,kol='D',boy='orta',ai='5',tohum='22',ay='120',kayit]=process.argv,h=runtime();
h.run(STEP+`setupConfigError=()=>'';setupGame({...CFG,size:'${boy}',aiCount:${+ai},seed:${+tohum},culture:true,strategic:false});G.p.ai=true;`);if(kayit){h.sb.K=require('fs').readFileSync(kayit,'utf8');if(!h.run('deserialize(K)'))throw Error('kayıt');}
h.run(`G.autoSave=false;
 function done(e,id){const s=cultureState(e),n=CULTURE_BY_ID.get(id);for(const r of n.req)done(e,r);if(!s.done.includes(id)){s.done.push(id);s.in+=n.k;s.out+=n.k;}}
 var ist={siparis:0,hazirlik:0,gecis:0};const q0=queueShip;queueShip=function(e,s,c,...r){const o=q0.call(this,e,s,c,...r);if(c==='por'&&o)ist.siparis++;return o;};
 const c0=cultureCommand;cultureCommand=function(e,op,...r){const o=c0.call(this,e,op,...r);if(op==='portal_ac'&&o.ok)ist.hazirlik++;return o;};
 function ver(){for(const e of G.emps)if(e.ai&&!e.dead&&!e.wild&&!e.crisisSide){done(e,'BB4');cultureOpAdd(e,{t:'warp_tek',k:'warp'});if(G.sys[e.home]?.owner===e.id)(G.sys[e.home].built||={}).nav_merkez=e.id;}G._structAt=-1;}`);
/* huni: AI ayı başına ilk takılan koşul (salt okunur) */
h.run(`var huni={},enIyi=0,stokTepe={min:0,ala:0,ene:0};function gozle(){for(const e of G.emps){if(!e.ai||e.dead||e.wild||e.crisisSide||!cultureHas(e,'BB4'))continue;const c=shipCost(e,'por');for(const r in stokTepe)stokTepe[r]=Math.max(stokTepe[r],Math.round(e.res[r]||0));
 const acc=shipBuildAccess(e,'por').ok,pl=aiEconomyPlan(e),eksik=missingStock(e,c),y=G.sys[e.home]?.owner===e.id&&hasYard(G.sys[e.home])?aiPortalPlan(e,e.home,AI_PORTAL.gain):null;if(y)enIyi=Math.max(enIyi,Math.round(y.net));
 const k=(!acc?'uretimKapisi':pl.critical?'kritikEkonomi':eksik?'stok-'+eksik:Object.entries(AI_PORTAL.keep).find(([r,n])=>e.res[r]-(c[r]||0)-(pl.committed?.[r]||0)<n)?'rezerv':!aiShipPurchaseSustainable(e,'por',pl,pl.committed||{})?'bakim':'ekonomiTamam')+(y?(y.net>=AI_PORTAL.net?'+yararli':'+dusuk'):'+hedefYok');huni[k]=(huni[k]||0)+1;}}`);
const t0=Date.now();let ilk=null;const seen=new Set();
for(let m=0;m<+ay;m++){if(kol==='K'&&m===(kayit?0:24))h.run('ver()');
 for(let i=0;i<60;i++)h.run(`G.day+=.5;dailyTick(.5);structTick(.5);`),h.run('G.fleets.filter(f=>f.mv?.portal).map(f=>f.id+":"+f.mv.portal+":"+f.mv.from).join()').split(',').filter(Boolean).forEach(k=>{if(!seen.has(k)){seen.add(k);}});
 h.run('G.month++;if(G.month>11){G.month=0;G.year++;}monthTick();gozle();');
 const n=h.run('(G.portals||[]).length');if(n&&ilk===null)ilk=m+1;}
console.log(JSON.stringify({kol,boy,ai:+ai,tohum:+tohum,ay:+ay,ilkPortalAy:ilk,...JSON.parse(h.run(`JSON.stringify({kulturluAI:G.emps.filter(e=>e.ai&&e.culture?.done?.length).length,bb4:G.emps.filter(e=>e.ai&&cultureHas(e,'BB4')).length,yasayan:G.emps.filter(e=>e.ai&&!e.dead&&!e.wild&&!e.crisisSide).length,...ist,huni,enIyi,stokTepe,portal:(G.portals||[]).length,por:G.fleets.filter(f=>f.ships.some(s=>s.c==='por')).length,kayit:cultureEnvelopeIssue(JSON.parse(serialize()))})`)),benzersizGecis:seen.size,sn:Math.round((Date.now()-t0)/1000)}));
