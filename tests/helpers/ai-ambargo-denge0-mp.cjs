'use strict';
/* AI-AMBARGO-DENGE.0 — AM senaryosu (MP8_SCEN=AM): host (844×390) + B (800×360) + C (915×412), ayrı Chromium, gerçek STARS misafir arayüzü,
   yerel relay + TLS vekili + oyuncu başına kesilebilir hat; fiziksel cihaz / internet / Render DEĞİL. Varsayılan 100 sistem / 9 AI (MP8_AM500=1 → 500 / 16).
   AM0 fikstür (host motoru): B / C ile iki AI (X, Y) arasında temas + istihbarat; oyun duraklı.
   AM1 host'ta AI X → B ambargosu (motorun setEmbargo'su, aday karar kategorisi 'güvensizlik'): B'nin gerçek Diplomasi → İLİŞKİ sayfasında
       "🧾 Ticaret kapalı · neden: onun ambargosu · … genel ticaret anlaşması ayrıca gerekir"; metinde sayı yok; B'nin bildirimi gizli güven vermez.
       C'nin X sayfasında (C–X arasında ambargo yok) etiket yok.
   AM2 gizlilik: host'ta AI X–Y kriz kaldırması bekleme kaydı (e.aiTalk['embargo:'+id]) ve AI anıları; B / C aynası ve dünyası aiTalk / 'crisis-lift' /
       AI'nın başka devlete güven anısı (mem) taşımaz.
   AM3 kötü niyetli ham komutlar (MP1Join.cmd): kendine ambargo, var olmayan / metin hedef, boolean olmayan 'on', fazla anahtar, zaten açık olanı açma,
       müttefikine ambargo (koruma) → host'ta bayrak / Save8 değişmez.
   AM4 B'nin elle ambargosu (gerçek protokol 'embargo'): host'ta tek yön bayrak, haber "B → X · oyuncu kararı" değil insan nedeni; X aynı turda otomatik
       misilleme YAZMAZ (insan kararı AI kararını tetiklemez); B kaldırınca X'in ambargosu sürer → B'nin etiketinde yalnız "onun ambargosu".
   AM5 kriz döngüsü (host motoru, AI X–Y): iki yön ambargo, gerçek crisisDiplomacyTick kaldırır (rnd yalnız o çağrıda 0), sonra kriz sürerken 6 ay
       embargoTick: aynı çifte yeniden ambargo / ambargo haberi yok (K0'da 30. günde yeniden). Ardından B / C ile eşitleme (settle). */
const assert=require('assert/strict');
module.exports=async X=>{const {test,pg,metrics,sleep,shot,wait,tap,settle}=X;
 const M=metrics.am={};const H=pg.H,B=pg.B,C=pg.C;
 const EB=await B.evaluate(()=>MP1Join.empireId),EC=await C.evaluate(()=>MP1Join.empireId);M.E={B:EB,C:EC};
 const closeAll=p=>p.evaluate(()=>{for(let i=0;i<6&&!document.getElementById('modal').classList.contains('hidden');i++){try{UI.closeModal();}catch{break;}}try{UI.act('closeDiplo');}catch{}});
 const hostSave=()=>H.evaluate(async()=>__sha(serialize()));
 const F={};
 const openRel=async(p,id)=>{await closeAll(p);await tap(p,'#tools [data-a="grpTog"][data-x="emp"]');await tap(p,'#tools [data-a="diploPane"]');
   await p.evaluate(o=>UI.act('diploRelation',o),id);await sleep(300);
   return p.evaluate(()=>{const pane=document.getElementById('diploPane'),pr=pane.getBoundingClientRect();const spans=[...pane.querySelectorAll('.dcTreaties span')];
     const tag=spans.find(s=>/^🧾/.test(s.textContent));
     return {show:pane.classList.contains('show'),tag:tag?tag.textContent:null,tags:spans.map(s=>s.textContent.slice(0,60)),
       over:spans.filter(s=>{const r=s.getBoundingClientRect();return r.right>Math.min(innerWidth,pr.right)+1;}).length,sw:document.documentElement.scrollWidth,w:innerWidth};});};
 const rawCmd=async(p,c)=>{const r=await p.evaluate(c=>MP1Join.cmd(c),c);if(!r||!r.cid)return {status:'local-reject',why:r&&r.why||null};
   return (await wait(p,cid=>{const x=MP1Join.results.find(r=>r.cid===cid);return x?{status:x.status,code:x.code||null}:null;},r.cid,20000)).jsonValue();};

 await test('AM0 fikstür (host motoru): B / C ile iki AI (X, Y) temas + istihbarat, oyun duraklı',async()=>{
   await H.evaluate(()=>MP1Host.host.local({kind:'speed',value:0}));
   Object.assign(F,await H.evaluate(([eb,ec])=>{
     const ais=G.emps.filter(e=>e.ai===true&&!e.dead&&!e.wild&&!e.crisisSide&&!isPurifier(e)&&!isVassal(e)&&!findFed(e));
     const [x,y]=ais;if(!x||!y)throw Error('uygun iki AI yok');
     const link=(a,b)=>{for(const [p,q] of [[a,b],[b,a]]){for(const k of ['contact','rel','intel','war','pact','embargo','ally','smuggle','mem'])p[k]=p[k]||{};
       p.contact[q.id]=true;p.rel[q.id]=0;p.intel[q.id]=3;delete p.war[q.id];delete p.embargo[q.id];delete p.ally[q.id];delete p.smuggle[q.id];delete p.pact[q.id];}};
     for(const g of [G.emps[eb],G.emps[ec]])for(const a of [x,y])link(g,a);link(x,y);
     if(typeof updateVision==='function')updateVision();
     return {X:x.id,Y:y.id,nameX:x.name};},[EB,EC]));
   await settle('am0');M.F=F;});

 await test('AM1 AI X → B ambargosu: B İLİŞKİ etiketinde neden + kalkınca gereken; sayı yok; C\'de etiket yok',async()=>{
   await H.evaluate(([x,eb])=>setEmbargo(G.emps[x],G.emps[eb],true,'güvensizlik'),[F.X,EB]);await settle('am1');
   const rb=await openRel(B,F.X);await shot(B,'AM1-B-iliski');const rc=await openRel(C,F.X);await shot(C,'AM1-C-iliski');
   const note=await B.evaluate(()=>(G.log||[]).filter(l=>/AMBARGO/.test(l.m)).map(l=>l.m).concat(JSON.stringify(G.news||{}).match(/Ticari ambargo[^}]{0,160}/g)||[]));
   M.am1={B:rb,C:rc,note};await closeAll(B);await closeAll(C);
   assert.ok(rb.show,'B diplomasi paneli');assert.ok(rb.tag,'B etiketi yok (K0 beklenen FAIL): '+JSON.stringify(rb.tags));
   assert.ok(/Ticaret kapalı/.test(rb.tag)&&/onun ambargosu/.test(rb.tag)&&/genel ticaret anlaşması ayrıca gerekir/.test(rb.tag),rb.tag);
   assert.ok(!/\d/.test(rb.tag),'etikette sayı yok');assert.equal(rb.over,0,'taşma yok');assert.ok(rb.sw<=rb.w+1,'yatay kaydırma yok');
   assert.equal(rc.tag,null,'C–X arasında ambargo yok → etiket yok');
   for(const m of note)assert.ok(!/güven -?\d/.test(m),'gizli güven sayısı: '+m);});

 await test('AM2 gizlilik: AI bekleme kaydı / anıları misafir aynasına ve dünyasına gitmez',async()=>{
   await H.evaluate(([x,y])=>{const a=G.emps[x],b=G.emps[y];
     if(typeof embargoCrisisLiftMark==='function')embargoCrisisLiftMark(a,b);else (a.aiTalk||(a.aiTalk={}))['embargo:'+y]={until:G.day+180,reason:'crisis-lift',tr:-50,mem:G.memAge||0};
     (a.mem[y]||(a.mem[y]=[])).push({k:'kervanYagma',v:-40,t:G.memAge||0});},[F.X,F.Y]);
   await settle('am2');
   const rows={};for(const [n,p] of [['B',B],['C',C]])rows[n]=await p.evaluate(x=>{const m=JSON.stringify(MP6Stars.S.mirror||{}),w=JSON.stringify(G.emps.map(e=>({id:e.id,aiTalk:e.aiTalk,mem:e.mem})));
     const ex=G.emps[x];return {mirrorTalk:/aiTalk|crisis-lift|"embargo:\d/.test(m),worldTalk:G.emps.some(e=>e.aiTalk&&Object.keys(e.aiTalk).length),crisisLift:/crisis-lift/.test(w),
       xMem:!!(ex&&ex.mem&&Object.keys(ex.mem).length)};},F.X);
   M.am2=rows;
   for(const [n,r] of Object.entries(rows))assert.deepEqual(r,{mirrorTalk:false,worldTalk:false,crisisLift:false,xMem:false},n+' gizlilik');});

 await test('AM3 kötü niyetli ham embargo komutları host\'ta etkisiz: bayrak / Save8 aynı',async()=>{
   await H.evaluate(([eb,ec])=>{const b=G.emps[eb],c=G.emps[ec];b.ally=b.ally||{};c.ally=c.ally||{};b.ally[ec]=c.ally[eb]=true;b.embargo=b.embargo||{};delete b.embargo[ec];},[EB,EC]);
   await settle('am3-on');const s0=await hostSave();const rows=[];
   const flags0=await H.evaluate(eb=>JSON.stringify(G.emps.map(e=>e.embargo||{})),EB);
   const bad=[{kind:'embargo',target:EB,on:true},{kind:'embargo',target:63,on:true},{kind:'embargo',target:String(F.X),on:true},{kind:'embargo',target:F.X,on:'evet'},
     {kind:'embargo',target:F.X,on:true,actor:F.Y},{kind:'embargo',target:F.X,on:false},{kind:'embargo',target:EC,on:true}];
   for(const c of bad){const rep=await rawCmd(B,c);rows.push({c,rep});}
   await sleep(800);const s1=await hostSave(),flags1=await H.evaluate(()=>JSON.stringify(G.emps.map(e=>e.embargo||{})));M.am3=rows;
   assert.equal(flags1,flags0,'ambargo bayrakları aynı');assert.equal(s1,s0,'host Save8 aynı: '+JSON.stringify(rows));
   for(const r of rows.slice(0,6))assert.notEqual(r.rep.status,'ok','kabul edildi: '+JSON.stringify(r));
   await H.evaluate(([eb,ec])=>{delete G.emps[eb].ally[ec];delete G.emps[ec].ally[eb];},[EB,EC]);await settle('am3-off');});

 await test('AM4 B\'nin elle ambargosu: tek yön, X aynı turda misilleme yazmaz; B kaldırınca X\'in ambargosu sürer',async()=>{
   await H.evaluate(([x,eb])=>{const a=G.emps[x];a.mem[eb]=[];if(a.embargo)delete a.embargo[eb];},[F.X,EB]);await settle('am4-pre');
   const rep=await rawCmd(B,{kind:'embargo',target:F.X,on:true});
   await wait(H,([eb,x])=>!!(G.emps[eb].embargo&&G.emps[eb].embargo[x]),[EB,F.X],20000);
   const st=await H.evaluate(([x,eb])=>{embargoTick();return {b:!!G.emps[eb].embargo[x],x:!!(G.emps[x].embargo&&G.emps[x].embargo[eb])};},[F.X,EB]);
   await H.evaluate(([x,eb])=>setEmbargo(G.emps[x],G.emps[eb],true,'güvensizlik'),[F.X,EB]);
   const off=await rawCmd(B,{kind:'embargo',target:F.X,on:false});await wait(H,([eb,x])=>!(G.emps[eb].embargo&&G.emps[eb].embargo[x]),[EB,F.X],20000);
   await settle('am4');const rb=await openRel(B,F.X);await shot(B,'AM4-B-tek-yon');await closeAll(B);
   M.am4={rep,st,off,tag:rb.tag};
   assert.equal(rep.status,'ok','B ambargo komutu');assert.deepEqual(st,{b:true,x:false},'insan kararı AI misillemesini tetiklemez');
   assert.equal(off.status,'ok');assert.ok(rb.tag&&/onun ambargosu/.test(rb.tag)&&!/senin ambargon/.test(rb.tag),'tek yön kalkınca ticaret kapalı kalır: '+rb.tag);
   await H.evaluate(([x,eb])=>setEmbargo(G.emps[x],G.emps[eb],false),[F.X,EB]);});

 await test('AM5 kriz döngüsü: kaldırmadan sonra kriz sürerken 6 ay aynı çifte yeniden ambargo / haber yok; misafirler eşit',async()=>{
   const r=await H.evaluate(([x,y])=>{const a=G.emps[x],b=G.emps[y],c0=G.crisis;
     const tr=(e,o,t)=>{e.mem[o.id]=[{k:'kervanYagma',v:t-((o.mods&&o.mods.trustStart)||0),t:G.memAge||0}];};
     if(a.aiTalk)delete a.aiTalk['embargo:'+y];tr(a,b,-50);tr(b,a,-50);setEmbargo(a,b,true,'güvensizlik');setEmbargo(b,a,true,'misilleme');
     const crisisOn=()=>{G.crisis=Object.assign({},c0||{},{stage:Math.max(1,(c0&&c0.stage)||1),over:false});};
     const news=()=>JSON.stringify(G.news||{}).split(a.name+' → '+b.name).length-1;
     crisisOn();const R=rnd;rnd=()=>0;try{crisisDiplomacyTick();}finally{rnd=R;}
     const lifted=!(a.embargo&&a.embargo[y])&&!(b.embargo&&b.embargo[x]);const n0=news(),day0=G.day,mem0=G.memAge;const seq=[];
     for(let i=0;i<6;i++){G.day+=30;G.memAge=(G.memAge||0)+1;crisisOn();tr(a,b,-50);tr(b,a,-50);embargoTick();seq.push(+!!(a.embargo&&a.embargo[y])+2*!!(b.embargo&&b.embargo[x]));}
     const extra=news()-n0;
     /* dünyayı geri al: test kendi zamanını / krizini bırakmaz */
     setEmbargo(a,b,false);setEmbargo(b,a,false);G.day=day0;G.memAge=mem0;G.crisis=c0;a.mem[y]=[];b.mem[x]=[];
     return {lifted,seq,extra};},[F.X,F.Y]);
   await settle('am5');M.am5=r;
   assert.equal(r.lifted,true,'kriz diplomasisi iki yönü kaldırdı');
   assert.deepEqual(r.seq,[0,0,0,0,0,0],'kriz sürerken aynı çifte yeniden ambargo yok (K0 beklenen FAIL: 30. gün)');
   assert.equal(r.extra,0,'30 günlük ambargo haberi yok');});
};
