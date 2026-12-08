'use strict';
/* AI-OTOMATİK-AMBARGO-ÖLÇÜM.0 — FAZ B: iki devletli KONTROLLÜ mekanik deney (doğal oran DEĞİL).
   Kullanım: node research/ai-otomatik-ambargo-olcum0/ikili.cjs <kök> <çıkış.json> [boyut=ulu] [ai=9] [tohumlar=11,23,42,123,404]
   1) Doğal oyun ay ay ilerletilir (bare); ilk uygun AI çifti aranır: iki yönlü temas + pakt, korumasız, savaşsız, kapanmamış
      DÜZENLİ (once olmayan) fiziksel sözleşme. Bulunan ayın Save8'i S0.
   2) Her senaryo S0'dan TAZE bir çalışma zamanında açılır (deserialize). Zorlama YALNIZ bu kontrol dünyasında:
      - başlatıcının (a) b hakkındaki hafızası tek 'ihanet' anısıyla değiştirilir (trust ≈ −90); b'nin hafızasına dokunulmaz,
      - iki yönde 5 yıllık (1.800 gün) portTransit kaydı yoksa sentetik olarak yazılır (ön koşul),
      - negatif kontrollerde ilgili tek koşul (ittifak / insan hedef / ters ambargo / parya / savaş / kaçakçılık / federasyon) kurulur.
      Ardından oyunun KENDİ embargoTick() işlevi çağrılır (gözlemci gozlem.js çağrı kenarlarını etiketler).
   3) Geri dönüş: iki yönün güveni nötrlenir → embargoTick → izin kaydı / portRight / pakt / sözleşme gerekçesi, sonra doğal aylar
      (pakt yeniden kuruldu mu, ilk tekil teslim günü). Tek yön temizliği (asimetri) ve izin vadesinin dolması ayrı.
   Bu sonuçlar MEKANİK doğruluktur; doğal sıklık için kampanya.cjs. */
const fs=require('node:fs'),path=require('node:path');
const {runtime}=require('../../tests/helpers/runtime');
const [root,out,size='ulu',ai='9',seedList='11,23,42,123,404']=process.argv.slice(2);
const OBS=fs.readFileSync(path.join(__dirname,'gozlem.js'),'utf8');
const ADV=`function advance(){const m=Math.floor(G.day/30);let guard=0;
 while(Math.floor(G.day/30)===m&&guard++<100){G.day+=.5;dailyTick(.5);structTick(.5);colonyBuildTick(.5);autoExploreTick();}
 monthTick();}`;
function boot(cfg,save){
 const h=runtime({root:path.resolve(root)});h.sb.config=cfg;
 h.run('resetSetupNaming();setupGame({...CFG,...config});G.autoSave=false;'+ADV);
 if(save!==undefined){h.sb.S0=save;if(h.run('deserialize(S0)')!==true)throw Error('S0 açılamadı');}
 return h;
}
const FIND=`(()=>{const ok=e=>e&&!e.dead&&!e.wild&&!e.crisisSide&&e.ai===true;
 for(const c of (G.commerce?.contracts||[])){if(Commerce.closed(c)||c.once||c.borsa)continue;const a=G.emps[c.a],b=G.emps[c.b];
  if(!ok(a)||!ok(b)||!a.contact[b.id]||!b.contact[a.id]||!a.pact?.[b.id]||!b.pact?.[a.id]||a.war[b.id]||b.war[a.id]||protectedDiplomaticPair(a,b))continue;
  if(AMB0.embargoOnRO(a,b.id)||AMB0.embargoOnRO(b,a.id))continue;
  return JSON.stringify({a:a.id,b:b.id,contract:c.id,legs:c.legs.map(l=>[l.e,l.to,l.r,l.v,l.every])});}
 return 'null';})()`;
/* yalnız salt okunur yardımcılar için gözlemciyi ayrı ad altında yükle (sarmalayıcıları kurmadan) */
const RO=`var AMB0={embargoOnRO(e,id){const c=G.council;const par=c?(c.pariahs?!!c.pariahs[id]:c.targeted&&c.targeted.parya===id):false;if(par&&e.id!==id)return true;return !!(e.embargo&&e.embargo[id]&&!protectedDiplomaticPair(e,G.emps[id]));}};`;
const SNAP=`(()=>{const a=G.emps[PA],b=G.emps[PB],c=(G.commerce?.contracts||[]).find(x=>x.id===PC);
 return JSON.stringify({day:G.day,state:AMB.pairState(a,b),portRightAB:Commerce.portRight(a,b),portRightBA:Commerce.portRight(b,a),
  pairGateMonthly:Commerce.pairGate(a,b),pairGateOnce:Commerce.pairGate(a,b,true),tradeBlocked:tradeBlocked(a,b),
  contract:c?{st:c.status,why:c.reason,next:c.next,until:c.until,cycle:c.cycle}:null,
  convoys:(G.commerce?.convoys||[]).filter(v=>v.contract===PC&&!Commerce.terminal(v)).map(v=>[v.id,v.status,String(v.reason||'').slice(0,40)])});})()`;
const res={tool:'ai-otomatik-ambargo-olcum0/ikili.cjs',root:path.resolve(root),node:process.version,size,ai:+ai,cases:[]};
for(const seed of seedList.split(',').map(Number)){
 const cfg={seed,size,aiCount:+ai};
 const h=boot(cfg);h.run(RO);
 let found=null,m=0;
 for(m=1;m<=180&&!h.run('!!G.over');m++){h.run('advance()');const f=JSON.parse(h.run(FIND));if(f){found=f;break;}}
 if(!found){res.cases.push({seed,found:null,months:m});continue;}
 const S0=h.run('serialize()');
 const row={seed,month:m,pair:found,scen:{}};
 /* senaryo: S0 → zorlamalar → gözlemci → embargoTick (+ isteğe bağlı devam) */
 function scen(name,setup,after){
  const w=boot(cfg,S0);Object.assign(w.sb,{PA:found.a,PB:found.b,PC:found.contract});
  w.run(OBS,{filename:'gozlem.js'});
  w.run(`(()=>{const a=G.emps[PA],b=G.emps[PB];
   for(const [x,y] of [[a,b],[b,a]]){x.portTransit=x.portTransit||{};if(!(x.portTransit[y.id]>G.day))x.portTransit[y.id]=G.day+1800;}
   a.mem=a.mem||{};a.mem[b.id]=[{k:'ihanet',v:-90,t:G.memAge||0}];})()`);
  if(setup)w.run(setup);
  const before=JSON.parse(w.run(SNAP));
  w.run('embargoTick()');
  const tick=JSON.parse(w.run(SNAP));
  const evs=JSON.parse(w.run('JSON.stringify(AMB.O.ev.map(e=>({cls:e.cls,a:e.a,b:e.b,ok:e.ok,why:e.why,retWould:e.retWould,retWhy:e.retWhy,pre:{ta:e.pre?.ta,tb:e.pre?.tb,ra:e.pre?.ra,rb:e.pre?.rb,tha:e.pre?.tha,thb:e.pre?.thb},post:{ta:e.post.ta,tb:e.post.tb,ra:e.post.ra,rb:e.post.rb}})))'));
  const r={before,tick,events:evs,pactBreak:JSON.parse(w.run('JSON.stringify(AMB.O.pactBreak)'))};
  if(after)Object.assign(r,after(w));
  row.scen[name]=r;return w;
 }
 const C1=scen('C1-ilk-karar-ve-misilleme',null,w=>{
  /* iki ay doğal ilerleme: sözleşme / konvoy engel gerekçesi */
  const months=[];for(let i=0;i<2;i++){w.run('advance()');w.run('AMB.monthEnd()');months.push(JSON.parse(w.run(SNAP)));}
  return {months};});
 scen('N1-ittifak','(()=>{const a=G.emps[PA],b=G.emps[PB];a.ally[b.id]=true;b.ally[a.id]=true;})()');
 scen('N2-federasyon','(()=>{G.feds=G.feds||[];G.feds.unshift({id:9999,name:"kontrol",type:"ekonomik",members:[PA,PB],laws:{},fund:{}});})()');
 scen('N3-karsi-zaten-ambargolu','(()=>{const b=G.emps[PB];b.embargo=b.embargo||{};b.embargo[PA]=true;})()');
 scen('N4-parya-hedef',`(()=>{if(!G.council)G.council={name:'Konsey',founder:PA,members:G.emps.filter(e=>!e.dead&&!e.wild&&!e.crisisSide).map(e=>e.id),laws:{},targeted:{},treasury:0,president:PA,termStart:G.day,terms:{},voteIn:12,vote:null,dead:false};addPariah(PB);})()`);
 scen('N5-savas','(()=>{const a=G.emps[PA],b=G.emps[PB];a.war[b.id]=true;b.war[a.id]=true;})()');
 scen('N6-kacakcilik','(()=>{const a=G.emps[PA];a.smuggle=a.smuggle||{};a.smuggle[PB]=G.day+1440;})()');
 scen('N7-insan-hedef',`(()=>{const a=G.emps[PA],p=G.emps[0];if(p&&!p.dead){a.contact[0]=true;p.contact[PA]=true;a.mem[0]=[{k:'ihanet',v:-90,t:G.memAge||0}];}})()`);
 /* C1b: hedefin güveni eşiğin üstünde ama eşik+18'in altında kalacak (kendi ilk kararı YOK, misilleme kalıcı) */
 const KALICI=`(()=>{const b=G.emps[PB];b.mem=b.mem||{};b.mem[PA]=[{k:'sinirGergin',v:-6,t:G.memAge||0}];})()`;
 scen('C1b-misilleme-kalici',KALICI,w=>{const months=[];for(let i=0;i<2;i++){w.run('advance()');w.run('AMB.monthEnd()');months.push(JSON.parse(w.run(SNAP)));}return {months};});
 /* geri dönüş: C1'in embargoTick sonrası durumundan iki yön nötr */
 const lift=(name,both,extra,setup)=>scen(name,setup||null,w=>{
  w.run(`(()=>{const a=G.emps[PA],b=G.emps[PB];delete a.mem[b.id];${both?'delete b.mem[a.id];':''}${extra||''}})()`);
  const pre=JSON.parse(w.run(SNAP));w.run('embargoTick()');const post=JSON.parse(w.run(SNAP));
  const months=[];const day0=w.run('G.day');
  for(let i=0;i<24&&!w.run('!!G.over');i++){w.run('advance()');w.run('AMB.monthEnd()');const s=JSON.parse(w.run(SNAP));s.m=i+1;months.push(s);}
  const O=JSON.parse(w.run(`JSON.stringify({pact:AMB.O.pact,deals:AMB.O.deals,notes:AMB.O.notes.filter(n=>(n[1]===PA&&n[2]===PB)||(n[1]===PB&&n[2]===PA)),
   fin:AMB.O.fin.filter(f=>f[7]===PC||((f[1]===PA&&f[2]===PB)||(f[1]===PB&&f[2]===PA))),disp:AMB.O.disp.filter(d=>d[5]===PC),cblock:AMB.O.cblock.filter(c=>c[1]===PC),ev:AMB.O.ev.slice(-8).map(e=>[e.d,e.cls,e.a,e.b,e.ok])})`));
  return {liftPre:pre,liftPost:post,day0,months,log:O};
 });
 lift('G1-iki-yon-temiz',true);
 lift('G2-tek-yon-temiz-asimetri',false);
 lift('G3-iki-yon-temiz-izin-bitti',true,'a.portTransit[b.id]=G.day+1;b.portTransit[a.id]=G.day+1;');
 lift('G4-kalici-misilleme-tek-yon-temiz',false,'',KALICI);
 lift('G5-kalici-misilleme-iki-yon-temiz',true,'',KALICI);
 res.cases.push(row);
 fs.writeFileSync(out,JSON.stringify(res,null,1)+'\n');
 console.log('tohum',seed,'ay',m,'çift',found.a,found.b,'sözleşme',found.contract);
 if(res.cases.filter(c=>c.found!==null&&c.pair).length>=3)break;
}
fs.writeFileSync(out,JSON.stringify(res,null,1)+'\n');
