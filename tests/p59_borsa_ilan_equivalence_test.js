'use strict';
/* P59-BORSA-İLAN.0 — tek oyunculu eşdeğerlik (kontrol = p58 görev tabanı, STARS_CONTROL_ROOT = git archive 9b2da075; yoksa NOT RUN).
   Aynı tohumdan yeni oyun, kontrol ve aday aynı gerçek gün adımlarıyla; her ay Save8 SHA-256 + RNG.
   (1) Bu faz BİLEREK AI kararını değiştirir (R1): siyasi yükümlülük içermeyen pakette normal mal yerine Etki (aiSweetEtk, masraf payı,
       açığı kapatma sırası), anlık borsa takası yok, Galaktik Borsa ilanları (yalnız borsaKur açıkken). Tetik = ilk dealPolitical(...)=false
       değerlendirmesi, aiSweetEtk, marketTrade ya da ilan defteri işlemi. Tetikten ÖNCEKİ her ay iki kol birebir olmalı.
   (2) Eski kayıt: kontrolde 60 ay oynanmış Save8 adayda açılır, yükle → kaydet bayt bayt aynı (kullanılmayan ilan defteri kayda yazılmaz);
       tek istisna §8: kayıtta bekleyen anlık normal mal teklifi yüklemede gerekçeyle geçersizleşir (yalnız bu kayıtlar ayıklanıp karşılaştırılır).
   (4) Eski kayıtta bekleyen anlık mineral teklifi (p58 UI.aiOffer) p59'da DiplomaticInbox.sync ile geçersiz (gerekçe kayıtlı, kart kalkar);
       kabul edilemez, stok değişmez.
   (3) Aday kendi içinde belirlenimci: aynı tohum iki ayrı süreçte 36 ay Save8 + RNG birebir. */
const assert=require('assert/strict'),crypto=require('crypto'),path=require('path'),fs=require('fs'),{runtime}=require('./helpers/runtime');
const M5=require('./helpers/ticaret-menzil5-trigger');/* TİCARET-MENZİL-3TEN5E.0: menzil tetiği + türetilmiş ticaret alanı adaptörü (MENZIL5_GEOMETRY=0 kapatır) */
const CTL=process.env.STARS_CONTROL_ROOT;let pass=0,fail=0;const ROOT=path.resolve(__dirname,'..');
const sha=s=>crypto.createHash('sha256').update(s).digest('hex');
const STEP=`var __step=()=>{const m0=Math.floor(G.day/30);let g=0;while(Math.floor(G.day/30)<m0+1&&g++<20000){const pm=Math.floor(G.day/30);G.day+=.5;dailyTick(.5);structTick(.5);colonyBuildTick(.5);if(Math.floor(G.day/30)>pm)monthTick();}};`;
const TRIG=`var TRIG=null;const T=k=>{if(TRIG===null)TRIG={d:G.day,k};};
{const f=dealPolitical;dealPolitical=function(){const r=f.apply(this,arguments);if(!r)T('dealPolitical=false');return r;};}
{const f=aiSweetEtk;aiSweetEtk=function(){T('aiSweetEtk');return f.apply(this,arguments);};}
{const f=marketTrade;marketTrade=function(){T('marketTrade');return f.apply(this,arguments);};}
for(const k of ['boardPost','boardBid','boardAccept','boardCounter'])if(Commerce[k]){const f=Commerce[k];Commerce[k]=function(){T(k);return f.apply(this,arguments);};}`;
function run(root,seed,size,ais,months,cand){const h=runtime({root});
  h.run(`resetSetupNaming();Object.assign(CFG,{seed:${seed},size:'${size}',aiCount:${ais}});setupGame({...CFG});G.autoSave=false;`+STEP+(cand?TRIG:'var TRIG=null;'));
  const out=[];for(let m=0;m<months;m++){h.run('__step()');out.push(sha(h.run('serialize()'))+':'+h.run('RND_STATE'));}
  return {out,trig:JSON.parse(h.run('JSON.stringify(TRIG)'))};}
const rows=[];
if(!CTL||!fs.existsSync(path.join(CTL,'ai.js'))){console.log('NOT RUN: STARS_CONTROL_ROOT (p58 görev tabanı sabit kopya kökü, git archive 9b2da075) verilmedi');console.log('GEÇEN: 0 KALAN: 0');}
else{
 for(const [seed,size,ais] of [[11,'orta',6],[22,'orta',6],[404,'ulu',9]])try{const a=run(CTL,seed,size,ais,48,false),b=run(ROOT,seed,size,ais,48,true);
   const diff=b.out.findIndex((x,k)=>x!==a.out[k]),tm=b.trig?Math.floor(b.trig.d/30):null;rows.push({seed,size,ais,firstDiffMonth:diff<0?null:diff+1,trigger:b.trig});
   if(diff>=0)assert.ok(tm!==null&&diff>=tm-1,'seed '+seed+': ayrışma '+(diff+1)+'. ay, tetik '+(b.trig?b.trig.k+' gün '+Math.floor(b.trig.d):'yok'));
   pass++;console.log('PASS seed '+seed+' '+size+'/'+ais+' 48 ay · '+(diff<0?'48 ay birebir':'tetikten önce birebir; ilk ayrışma '+(diff+1)+'. ay')+' · tetik '+(b.trig?b.trig.k+' gün '+Math.floor(b.trig.d):'yok'));}
  catch(e){fail++;console.log('FAIL seed '+seed+'\n'+(e&&e.stack||e).slice(0,1500));}
 try{const a=runtime({root:CTL});a.run(`resetSetupNaming();Object.assign(CFG,{seed:11,size:'ulu',aiCount:9});setupGame({...CFG});G.autoSave=false;`+STEP);
   for(let m=0;m<60;m++)a.run('__step()');const save=a.run('serialize()');
   const b=runtime({root:ROOT});b.sb.S=save;assert.equal(b.run('deserialize(S)'),true,'kontrol kaydı açıldı');
   const c=runtime({root:CTL});c.sb.S=save;c.run('deserialize(S)');
   /* R1 (§8): kayıttaki bekleyen anlık normal mal teklifi yüklemede gerekçeyle geçersizleşir; başka her bayt kontrolle aynı olmalı. */
   const inv=JSON.parse(b.run(`JSON.stringify((G.diplomaticInbox?.records||[]).filter(r=>r.status==='invalid'&&r.finished===G.day&&/anlık aktarılamaz|Aylık ödeme yalnız/.test(r.why||'')).map(r=>({id:r.id,uid:r.note?.uid??null,items:(()=>{const d=DiplomaticInbox.deal(r);return d?(d.give||[]).concat(d.want||[]):null;})()})))`));
   for(const x of inv)assert.ok(x.items&&b.run(`dealInstantGoodsIssue(${JSON.stringify(x.items)})`),'geçersizleşen kayıt gerçekten anlık mal içeriyor: '+JSON.stringify(x));
   const strip=s=>{const o=JSON.parse(s),ids=new Set(inv.map(x=>x.id)),uids=new Set(inv.map(x=>x.uid).filter(u=>u!==null));
     if(o.diplomaticInbox)o.diplomaticInbox.records=o.diplomaticInbox.records.filter(r=>!ids.has(r.id));if(Array.isArray(o.inbox))o.inbox=o.inbox.filter(n=>!uids.has(n.uid));return JSON.stringify(o);};
   /* TİCARET-MENZİL-3TEN5E.0 adaptörü: ticaret ağı (tradeLinks) yüklemede yeniden hesaplanır. Aday dünyada 4–5 sıçramalık bir liman bağı
      VARSA yalnız türetilmiş e.inc / e._trCache / e.trade ayıklanır (G.commerce ve diğer her bayt aynı kalmalı); bağ yoksa bayt eşitliği aynen.
      MENZIL5_GEOMETRY=0 adaptörü kapatır. */
   const far=M5.farLinks(b),derived=x=>far?M5.stripDerivedTrade(x):x;
   const sb=derived(b.run('serialize()')),sc=derived(c.run('serialize()'));if(far)rows.push({menzil5DerivedTradeStripped:true});
   if(!inv.length)assert.equal(sb,sc,'yükle → kaydet: aday = kontrol bayt bayt');else assert.equal(strip(sb),strip(sc),'yükle → kaydet: R1 ile geçersizleşen '+inv.length+' kayıt dışında aday = kontrol');
   assert.equal(b.run('!!(G.market&&G.market.board)'),false,'eski kayıtta ilan defteri yok');rows.push({oldSaveInvalidated:inv.map(x=>({id:x.id,items:x.items}))});
   pass++;console.log('PASS kontrol Save8 (60 ay) adayda açılır, yeniden kayıt '+(inv.length?'R1 ile geçersizleşen '+inv.length+' bekleyen anlık mal teklifi dışında ':'')+'bayt bayt aynı, ilan defteri eklenmez');}
  catch(e){fail++;console.log('FAIL eski kayıt uyumu\n'+(e&&e.stack||e).slice(0,1500));}
 try{const a=runtime({root:CTL});a.run(`resetSetupNaming();Object.assign(CFG,{seed:11,size:'orta',aiCount:6});setupGame({...CFG});G.autoSave=false;G.feds=[];
     const o=G.emps.find(e=>e.ai&&!e.dead&&!e.wild);o.contact[0]=G.p.contact[o.id]=true;o.war[0]=G.p.war[o.id]=false;o.res.min=Math.max(o.res.min,500);
     UI.aiOffer({from:o.id,to:0,give:[{t:'res',r:'min',v:25}],want:[],born:G.day,expires:G.day+180});`);
   const n=JSON.parse(a.run('JSON.stringify({rec:(G.diplomaticInbox?.records||[]).filter(r=>r.status==="pending").length})'));assert.ok(n.rec>=1,'p58 bekleyen anlık mineral teklifi kaydı');
   const save=a.run('serialize()');const b=runtime({root:ROOT});b.sb.S=save;assert.equal(b.run('deserialize(S)'),true,'p58 kaydı açıldı');
   const r=JSON.parse(b.run(`(()=>{DiplomaticInbox.sync();const rec=G.diplomaticInbox.records.filter(r=>r.kind==='aideal').at(-1);const m0=G.p.res.min,o=G.emps[rec.from],om=o?o.res.min:null;
     const res=DiplomaticInbox.resolve(rec.id,true);return JSON.stringify({ok:!!(res&&res.ok),dm:G.p.res.min-m0,dom:o?o.res.min-om:null,status:rec.status,why:rec.why||null,card:(G.inbox||[]).some(n=>n.uid===rec.note?.uid)});})()`));
   rows.push({oldPendingInstant:r});
   assert.equal(r.status,'invalid','yüklemede kayıt geçersiz '+JSON.stringify(r));assert.match(String(r.why),/anlık aktarılamaz/,'gerekçe kayıtlı');assert.equal(r.card,false,'kart kalktı');
   assert.equal(r.ok,false,'eski anlık mal teklifi kabul edilmez');assert.equal(r.dm,0,'oyuncuya mineral yazılmaz');assert.ok(r.dom===null||r.dom===0,'verenden düşülmez');
   pass++;console.log('PASS eski kayıttaki bekleyen anlık mineral teklifi p59\'da yüklemede geçersiz (gerekçe kayıtlı, kart kalkar), kabul edilemez, stok değişmez');}
  catch(e){fail++;console.log('FAIL eski bekleyen anlık teklif\n'+(e&&e.stack||e).slice(0,1500));}
 try{const x=run(ROOT,23,'orta',6,36,false),y=run(ROOT,23,'orta',6,36,false);const d=x.out.findIndex((v,k)=>v!==y.out[k]);
   assert.equal(d,-1,'aday kendi içinde '+(d+1)+'. ay ayrıştı');pass++;console.log('PASS aday belirlenimci: seed 23 orta/6 36 ay iki koşu Save8 + RNG birebir');}
  catch(e){fail++;console.log('FAIL belirlenimcilik\n'+(e&&e.stack||e).slice(0,1500));}
 if(process.env.STARS_EQ_OUT)fs.writeFileSync(process.env.STARS_EQ_OUT,JSON.stringify(rows,null,1)+'\n');
 console.log(`GEÇEN: ${pass} KALAN: ${fail}`);if(fail)process.exitCode=1;}
