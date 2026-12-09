'use strict';
/* TİCARET-SAHA-MP-TAMAMLAMA.0 Kapı B — BR senaryosu (MP8_SCEN=BR; MP8_BR500=1 → 500 / 16 AI): host + B + C, ayrı Chromium, gerçek STARS misafir arayüzü,
   yerel relay + TLS vekili; fiziksel cihaz / internet / Render DEĞİL.
   Kök (K0 d3517957): misafir Borsa formu "Uygun rota yok" / "en fazla N" kararını YEREL aynadan (Commerce.boardOnceCap) veriyordu. Ayna yabancı
   koloninin limanını (col.b.liman) yalnız o an GÖRÜNÜRSE taşır; host ise identifiedPort ile istihbarat ≥2 olan, görülmüş ama şu an görünmeyen limanı
   da sayar ve ilanı KABUL eder. Sonuç: misafir kırmızı kesin ret görür, oysa İLAN VER host'ta başarılı.
   BR0 fikstür (SENTETİK, host motoru): Konsey + borsaKur; B limanı; AI Z'nin B'den uzak, B'nin görmüş ama şu an görmediği, büyük nüfuslu limanı;
       B→Z istihbarat 2; diğer bütün limanlar kapalı (yerel tahminin 0 olduğu açık durum). C Z ile temaslı, istihbaratı 0.
   BR1 B gerçek formu: tek sefer / sat / enerji / 900 → misafirde kesin rota reddi YOK; host kararı (boardSpecIssue) null; host sınırı formda.
   BR2 B İLAN VER (dokunuş) → host'ta B'nin ilanı (900), B stok / Etki aynı (ücret eşleşmede).
   BR3 ters kontrol: host Z limanını kapatır → host gerçekten reddeder; B formu host kararıyla "Uygun rota yok"; İLAN VER → host reddi, ilan yok.
   BR4 gizlilik: C görünümünde yalnız kendi sınırı (host'un C hesabı); B'nin sınırı / Z'nin gizli limanı C'nin görünümünde, aynasında yok;
       B aynasında gizli Z limanının yapı bilgisi yok (col.b boş).
   BR5 bilinmeyen: host görünümünde sınır yokken (ör. eski host) misafir "denetleniyor" der, kesin ret vermez; host bağlantısı yokken de. */
const assert=require('assert/strict');
module.exports=async X=>{const {test,pg,metrics,sleep,shot,wait,tap,settle}=X;
 const M=metrics.br={};const H=pg.H,B=pg.B,C=pg.C;
 const EB=await B.evaluate(()=>MP1Join.empireId),EC=await C.evaluate(()=>MP1Join.empireId);M.E={B:EB,C:EC};
 const closeAll=p=>p.evaluate(()=>{try{UI.closeModal();}catch{}try{if(document.getElementById('diploPane')?.classList.contains('show'))UI.act('closeDiplo');}catch{}});
 const SPEC={side:'sell',r:'ene',v:900,mode:'once',days:30,price:null};
 const form=async(p,v)=>{await closeAll(p);await p.evaluate(()=>UI.act('marketPane'));await sleep(250);
   await p.evaluate(v=>{const M=UI.boardUi();Object.assign(M,{tab:'new',side:'sell',mode:'once',r:'ene',v,pmode:'free',forever:false,days:30});UI.openMarket();},v);
   await wait(p,()=>!!document.querySelector('#diploPane #mktForm'),undefined,10000);await sleep(300);
   return p.evaluate(()=>{const f=document.querySelector('#diploPane #mktForm'),cap=f.querySelector('.mktCap'),sum=f.querySelector('[data-mkf="sum"]'),btn=f.querySelector('[data-a="mktPost"]');
     return {cap:cap?cap.textContent.replace(/\s+/g,' ').trim():null,capState:cap?.dataset.state||null,over:cap?.dataset.over||null,sum:sum?sum.textContent.replace(/\s+/g,' ').trim():'',
       red:!!sum?.querySelector('b[style*="ff5f6d"]'),btnDis:!!btn?.classList.contains('dis'),local:(()=>{try{return Commerce.boardOnceCap(G.p);}catch(e){return 'err:'+e.message;}})()};});};
 const hostBoard=eb=>H.evaluate(eb=>({mine:(G.market?.board?.list||[]).filter(L=>L.by===eb).map(L=>({id:L.id,v:L.v,r:L.r,mode:L.mode,st:L.st})),res:{ene:G.emps[eb].res.ene,etk:G.emps[eb].res.etk}}),eb);
 const F={};
 await test('BR0 fikstür (sentetik, host): Konsey + borsaKur; B limanı; B\'nin görmüş ama şu an görmediği Z limanı (istihbarat 2); diğer limanlar kapalı',async()=>{
   await H.evaluate(()=>MP1Host.host.local({kind:'speed',value:0}));
   Object.assign(F,await H.evaluate(([eb,ec])=>{const b=G.emps[eb],c=G.emps[ec];
     const z=G.emps.find(o=>o.ai&&!o.dead&&!o.wild&&!o.crisisSide);
     G.council={name:'Sentetik Konsey',founder:0,president:0,members:G.emps.filter(e=>!e.wild).map(e=>e.id),laws:{borsaKur:true},targeted:{},treasury:0,terms:{},voteIn:12,vote:null,dead:false};
     marketInit();
     const T=[b,c,z];for(const x of T)for(const y of T)if(x!==y){for(const k of ['contact','rel','intel','war','embargo'])x[k]=x[k]||{};x.contact[y.id]=true;x.rel[y.id]=80;x.intel[y.id]=0;delete x.war[y.id];delete x.embargo[y.id];}
     b.intel[z.id]=2;
     for(const e of G.emps)for(const cc of e.colonies){const p=G.sys[cc.s]?.planets[cc.p];if(p?.col)p.col.b.liman=0;}
     const hc=G.sys[b.home].planets.find(p=>p.col&&p.owner===eb).col;hc.b.liman=1;hc.pop=Math.max(hc.pop,120);
     const V=humanVisionContext(b).visible,mineS=new Set(b.colonies.map(c=>c.s));
     const depth={},q=[...mineS];for(const s of q)depth[s]=0;for(const id of q)for(const n of G.sys[id].lanes)if(depth[n]===undefined){depth[n]=depth[id]+1;q.push(n);}
     const free=id=>{const s=G.sys[id];return s.planets.length&&s.planets.every(p=>!p.col&&p.owner<0)&&s.owner<0&&!s.nest&&!(s.cr>0);};
     const t=q.find(id=>depth[id]>=6&&free(id)&&!V.has(id));if(t===undefined)throw Error('B\'nin görmediği uzak boş sistem yok');
     const sy=G.sys[t],pl=sy.planets[0];pl.owner=z.id;pl.col=JSON.parse(JSON.stringify(hc));pl.col.e=z.id;pl.col.b={liman:1};pl.col.pop=1500;pl.col.q=[];z.colonies.push({s:t,p:0});sy.owner=z.id;
     for(const k of ['seen','surv'])if(!sy[k].includes(eb))sy[k].push(eb);
     b.res.ene=3000;b.res.etk=400;updateVision();Commerce.state();
     const spec={side:'sell',r:'ene',v:900,mode:'once',days:30,price:null};
     return {z:z.id,zName:z.name,t,depth:depth[t],visible:humanVisionContext(b).visible.has(t),ident:Commerce.identifiedPort(b,sy,z),
       hostCap:Commerce.boardOnceCap(b),hostWhy:Commerce.boardSpecIssue(b,Commerce.boardNorm(spec)),cCap:Commerce.boardOnceCap(c)};},[EB,EC]));
   await H.evaluate(()=>MP1Host.host.publish());await settle('br0');M.F=F;console.log('BR0 '+JSON.stringify(F));
   assert.equal(F.visible,false,'Z limanı B için şu an görünmez');assert.equal(F.ident,true,'host: B limanı tanır (istihbarat 2)');
   assert.ok(F.hostCap>=900,'host sınırı ≥ 900: '+F.hostCap);assert.equal(F.hostWhy,null,'host 900 enerjilik tek seferlik ilanı kabul eder');});

 await test('BR1 B gerçek formu (tek sefer, 900 enerji): misafirde kesin rota reddi yok; sınır host hesabı',async()=>{
   const f=await form(B,900);await shot(B,'br1-b-form');M.br1=f;console.log('BR1 '+JSON.stringify(f));
   assert.ok(!/Uygun rota yok|en fazla \d+/.test(f.sum),'özet kesin rota reddi vermez: '+f.sum);
   assert.ok(!/Temaslı bir devletin tanıdığın Ticaret Limanı yok/.test(f.cap||''),'sınır satırı yanlış "liman yok" demez: '+f.cap);
   assert.equal(f.local,F.hostCap,'misafirin gördüğü sınır host hesabı');assert.equal(f.red,false);assert.equal(f.btnDis,false);});

 await test('BR2 B İLAN VER (dokunuş) → host\'ta B\'nin 900 enerjilik ilanı; stok / Etki aynı',async()=>{
   const b0=await hostBoard(EB);await tap(B,'#diploPane #mktForm [data-a="mktPost"]');
   await wait(H,([eb,n])=>(G.market?.board?.list||[]).filter(L=>L.by===eb).length>n,[EB,b0.mine.length],20000);await sleep(400);
   const b1=await hostBoard(EB);M.br2={b0,b1};
   const L=b1.mine.find(L=>!b0.mine.some(x=>x.id===L.id));assert.ok(L&&L.v===900&&L.r==='ene'&&L.mode==='once','host ilanı: '+JSON.stringify(b1.mine));
   assert.deepEqual(b1.res,b0.res,'ücret eşleşmede; stok / Etki aynı');await closeAll(B);});

 await test('BR3 ters kontrol: host Z limanını kapatır → host reddeder; B formu host kararıyla "Uygun rota yok"; İLAN VER → red, ilan yok',async()=>{
   const why=await H.evaluate(([eb,t])=>{G.sys[t].planets[0].col.b.liman=0;MP1Host.host.publish();return Commerce.boardSpecIssue(G.emps[eb],Commerce.boardNorm({side:'sell',r:'ene',v:900,mode:'once',days:30,price:null}));},[EB,F.t]);
   await settle('br3');assert.match(why||'',/Uygun rota yok/,'host gerçekten reddeder: '+why);
   const f=await form(B,900);M.br3={why,f};console.log('BR3 '+JSON.stringify(M.br3));await shot(B,'br3-b-form-red');
   assert.match(f.sum,/Uygun rota yok/,'misafir host kararını gösterir');assert.equal(f.local,0);
   const b0=await hostBoard(EB);await tap(B,'#diploPane #mktForm [data-a="mktPost"]');await sleep(1500);const b1=await hostBoard(EB);
   assert.deepEqual(b1.mine,b0.mine,'host yeni ilan açmadı');
   const toast=await B.evaluate(()=>[...document.querySelectorAll('.toast,#toast,.mp61toast')].map(t=>t.textContent).join(' | '));M.br3.toast=toast;
   await H.evaluate(t=>{G.sys[t].planets[0].col.b.liman=1;MP1Host.host.publish();},F.t);await settle('br3b');await closeAll(B);});

 await test('BR4 gizlilik: C görünümünde yalnız kendi sınırı; B sınırı / gizli Z limanı C\'de yok; B aynasında gizli limanın yapısı yok',async()=>{
   const cv=await C.evaluate(()=>({mkt:MP1Join.game?.view?.mkt?{...MP1Join.game.view.mkt,board:undefined,mul:undefined}:null}));
   const hostC=await H.evaluate(ec=>Commerce.boardOnceCap(G.emps[ec]),EC);
   const bm=await B.evaluate(t=>{const s=MP6Stars.S.mirror?.sys?.[t];return {p:s&&s.p?s.p.map(p=>p.col?{b:p.col.b,pop:p.col.pop}:null):null};},F.t);
   const cRaw=await C.evaluate(()=>JSON.stringify(MP1Join.game?.view?.mkt||{}));
   M.br4={cv,hostC,bm};console.log('BR4 '+JSON.stringify(M.br4));
   assert.ok(cv.mkt&&'cap' in cv.mkt,'C görünümünde kendi sınırı var');assert.equal(cv.mkt.cap,hostC,'C sınırı host\'un C hesabı');
   assert.ok(!cRaw.includes('"cap":'+F.hostCap)||F.hostCap===hostC,'B sınırı C görünümünde yok');
   assert.ok(!bm.p||bm.p.every(x=>!x||!x.b||!x.b.liman),'B aynasında gizli Z limanının yapısı yok: '+JSON.stringify(bm));});

 await test('BR5 bilinmeyen: host sınırı yokken misafir "denetleniyor" der, kesin ret yok; İLAN VER host\'a gider',async()=>{
   const r=await B.evaluate(()=>{const m=MP1Join.game.view.mkt,had='cap' in m,keep=m.cap;delete m.cap;let out;
     try{const M=UI.boardUi();Object.assign(M,{tab:'new',side:'sell',mode:'once',r:'ene',v:900,pmode:'free'});UI.openMarket();
       const f=document.querySelector('#diploPane #mktForm'),cap=f?.querySelector('.mktCap'),sum=f?.querySelector('[data-mkf="sum"]');
       out={had,local:Commerce.boardOnceCap(G.p),cap:cap?.textContent.replace(/\s+/g,' ').trim()||null,state:cap?.dataset.state||null,sum:sum?.textContent.replace(/\s+/g,' ').trim()||''};}
     finally{if(had)m.cap=keep;UI.openMarket();}return out;});
   M.br5=r;console.log('BR5 '+JSON.stringify(r));
   assert.equal(r.local,null,'host sınırı yok → bilinmiyor');assert.equal(r.state,'pending');assert.match(r.cap||'',/denetleniyor/);
   assert.ok(!/Uygun rota yok|en fazla \d+/.test(r.sum),'kesin ret yok: '+r.sum);await closeAll(B);});
};
