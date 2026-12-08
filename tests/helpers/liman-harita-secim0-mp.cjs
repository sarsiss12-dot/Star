'use strict';
/* LİMAN-HARİTA-SEÇİM.0 — LH senaryosu (MP8_SCEN=LH): host (844×390) + B (800×360) + C (915×412), ayrı Chromium, gerçek STARS misafir arayüzü,
   yerel relay + TLS vekili + oyuncu başına kesilebilir hat; fiziksel cihaz / internet / Render DEĞİL. Varsayılan 100 sistem / 9 AI (MP8_LH500=1 → 500 / 16).
   LH0 fikstür (SENTETİK, host motoru): B'ye başkente komşu 2. liman; C'ye B'nin sensörüyle gördüğü iki limanlı koloni + B'nin hiç görmediği GİZLİ
       limanlı koloni; B–C temas / ticaret anlaşması / ilişki / istihbarat; stok. Misafirlerin aynası host'tan.
   LH1 B hediye menüsünden HARİTADAN SEÇ (gerçek dokunuş) → kanvasta ⚓ çıkış + varış → ONAYLA → GÖNDER: host'ta tek hediye sözleşmesi, bacak ve konvoy
       B'nin seçtiği çift; B'nin aday listesinde C'nin gizli limanı yok; seçim sırasında C'de seçim şeridi / işaret yok (yerel kip, ağ yok).
   LH2 B müzakere masası: tek seferlik kargo iki yön ayrı çift (haritadan) → TEKLİFİ SUN → host'ta bekleyen teklif aynı çiftlerle; C hattı 30 s kesilir,
       teklif host'ta bekler; C dönünce gerçek protokol `respond` ile kabul → tek sözleşme, bacaklar / konvoylar aynı çift; C aynasında aynı.
   LH3 kötü niyetli misafir komutları (MP1Join.cmd ile ham): yarım çift, metin kimlik, aynı sistem, fazla anahtar, C'nin gizli limanı, B'nin olmayan çıkışı
       → hepsi host'ta red, yeni sözleşme / bekleyen teklif yok, host Save8 aynı.
   LH4 aynı cid: host'un hediye yanıtı düşürülür, misafir aynı cid ile yeniden gönderir → tek sözleşme.
   LH5 B seçim kipindeyken hattı 4 s kesilir: kip temiz kapanır (şerit / dinleyici yok), yeniden bağlanınca seçim baştan; ikinci seçim tek hediye, seçilen çift. */
const assert=require('assert/strict');
module.exports=async X=>{const {test,pg,metrics,sleep,shot,wait,tap,settle,lanes}=X;
 const M=metrics.lh={};const H=pg.H,B=pg.B,C=pg.C;
 const EB=await B.evaluate(()=>MP1Join.empireId),EC=await C.evaluate(()=>MP1Join.empireId);M.E={B:EB,C:EC};
 const closeAll=p=>p.evaluate(()=>{for(let i=0;i<6&&!document.getElementById('modal').classList.contains('hidden');i++){try{UI.closeModal();}catch{break;}}try{UI.act('closeDiplo');}catch{}});
 /* misafir kanvasında sistem: boş noktaya kamera, gerçek dokunuş */
 const tapSys=async(p,id)=>{const pt=await p.evaluate(id=>{const s=G.sys[id],cv=document.getElementById('map'),r=cv.getBoundingClientRect();View._pan=null;
     const free=(x,y)=>document.elementFromPoint(r.left+x,r.top+y)===cv;let fx=null,fy=null;
     outer:for(const ky of [.4,.3,.5,.6,.25,.7])for(const kx of [.35,.45,.25,.55,.15,.65]){const x=View.vw*kx,y=View.vh*ky;if([[0,0],[14,0],[-14,0],[0,14],[0,-14]].every(([dx,dy])=>free(x+dx,y+dy))){fx=x;fy=y;break outer;}}
     if(fx===null)return null;View.cam.x=s.x-(fx-View.vw/2)/View.cam.z;View.cam.y=s.y-(fy-View.vh/2)/View.cam.z;const q=View.w2s(s.x,s.y);return {x:r.left+q.x,y:r.top+q.y};},id);
   if(!pt)throw Error('kanvasta boş dokunma noktası yok');await sleep(150);await p.touchscreen.tap(pt.x,pt.y);await sleep(300);return pt;};
 const pickDone=async p=>{await wait(p,()=>PortPick.s&&PortPick.s.res&&PortPick.s.res.state!=='pending',undefined,15000);const r=await p.evaluate(()=>({s:PortPick.s.source,t:PortPick.s.target,res:PortPick.s.res}));await tap(p,'#ppDone');await sleep(300);return r;};
 const hostC=()=>H.evaluate(()=>({n:(G.commerce?.contracts||[]).length,list:(G.commerce?.contracts||[]).map(c=>({id:c.id,a:c.a,b:c.b,gift:!!c.gift,once:!!c.once,legs:c.legs.map(l=>[l.e,l.source,l.target,l.r,l.v])})),
   conv:(G.commerce?.convoys||[]).map(v=>({c:v.contract,e:v.e,s:v.source,t:v.target,st:v.status})),pend:MP1Host.host.dip.offers.filter(o=>o.status==='pending').map(o=>({id:o.id,from:o.from,to:o.to,give:o.give,want:o.want}))}));
 const hostSave=()=>H.evaluate(async()=>__sha(serialize()));
 const F={};
 await test('LH0 fikstür (sentetik, host motoru): B 2 liman, C görünen 2 liman + gizli 1 liman, B–C ticaret anlaşması',async()=>{
   await H.evaluate(()=>MP1Host.host.local({kind:'speed',value:0}));
   Object.assign(F,await H.evaluate(([eb,ec])=>{const b=G.emps[eb],c=G.emps[ec];
     for(const [x,y] of [[b,c],[c,b]]){for(const k of ['contact','rel','intel','war','pact','mem'])x[k]=x[k]||{};x.contact[y.id]=true;x.rel[y.id]=100;x.intel[y.id]=3;delete x.war[y.id];if(x.ally)delete x.ally[y.id];if(x.embargo)delete x.embargo[y.id];x.pact[y.id]=true;x.mem[y.id]=[{v:100,d:G.day,k:'t'}];}
     const home=b.home,depth={[home]:0},q=[home];for(const id of q)for(const n of G.sys[id].lanes)if(depth[n]===undefined){depth[n]=depth[id]+1;q.push(n);}
     const free=id=>{const s=G.sys[id];return s.planets.length&&s.planets.every(p=>!p.col&&p.owner<0)&&s.owner<0&&!s.nest&&!(s.cr>0)&&!s.ruin;};
     const mk=(e,sid)=>{const sy=G.sys[sid],pl=sy.planets[0];doColonize(e,sy,pl);pl.col.b.liman=1;pl.col.pop=200;delete pl.col.shock;};
     const s2=q.find(id=>depth[id]===1&&free(id));if(s2===undefined)throw Error('B için boş komşu yok');mk(b,s2);
     for(const id of q.filter(id=>depth[id]<=5))for(const x of [eb,ec])if(!G.sys[id].seen.includes(x))G.sys[id].seen.push(x);
     for(const id of q.filter(id=>depth[id]<=5))for(const x of [eb,ec])if(!G.sys[id].surv.includes(x))G.sys[id].surv.push(x);
     let V=humanVisionContext(b).visible;const vis=q.filter(id=>depth[id]>=2&&depth[id]<=4&&free(id)&&V.has(id));if(vis.length<2)throw Error('B\'nin gördüğü boş sistem yetersiz: '+vis.length);
     const t1=vis[0],t2=vis.find(id=>id!==t1&&depth[id]!==depth[t1])??vis[1];mk(c,t1);mk(c,t2);
     const hid=G.sys.find(s=>free(s.id)&&!V.has(s.id)&&depth[s.id]===undefined||free(s.id)&&!V.has(s.id)&&depth[s.id]>6);if(!hid)throw Error('gizli sistem yok');
     mk(c,hid.id);hid.seen=hid.seen.filter(x=>x!==eb);hid.surv=hid.surv.filter(x=>x!==eb);if(b.mapOwners)delete b.mapOwners[hid.id];
     const hc=G.sys[home].planets.find(p=>p.col&&p.owner===eb).col;hc.b.liman=Math.max(1,hc.b.liman||0);hc.pop=Math.max(hc.pop,200);
     for(const e of [b,c]){for(const k of ['min','ene','ala'])e.res[k]=Math.max(e.res[k],20000);e.res.etk=Math.max(e.res.etk||0,800);recalcMods(e);}
     if(typeof updateVision==='function')updateVision();V=humanVisionContext(b).visible;
     return {home,s2,t1,t2,hidden:hid.id,depth:[depth[s2],depth[t1],depth[t2]],vis:[V.has(t1),V.has(t2),V.has(hid.id)],srcB:tradeHubs(b),dstC:tradeHubs(c)};},[EB,EC]));
   await settle('lh0');await sleep(1500);
   const g=await B.evaluate(([c,hid])=>({src:PortPick.cands(G.p),dst:PortPick.cands(G.emps[c]),hiddenSys:(G.sys[hid].planets||[]).some(p=>p.col&&p.col.b&&p.col.b.liman>0),hiddenOwner:G.sys[hid].owner}),[EC,F.hidden]);
   M.lh0={F,guest:g};console.log('LH0 '+JSON.stringify(M.lh0));
   assert.ok(g.src.includes(F.home)&&g.src.includes(F.s2),'B kendi iki limanını görür: '+JSON.stringify(g));
   assert.ok(g.dst.includes(F.t1)&&g.dst.includes(F.t2),'B C\'nin görünen iki limanını tanır: '+JSON.stringify(g));
   assert.ok(!g.dst.includes(F.hidden)&&!g.hiddenSys,'C\'nin gizli limanı B aynasında yok');});

 await test('LH1 B hediye: haritadan gerçek dokunuşla çıkış + varış → GÖNDER → host\'ta tek hediye, seçilen çift; C\'de seçim izi yok',async()=>{
   await closeAll(B);const c0=await hostC();
   await B.evaluate(c=>UI.act('gift',c),EC);await wait(B,()=>!!document.querySelector('#modal .ppGift'),undefined,10000);
   await tap(B,'#modal .ppGift [data-x$=":source"]');await wait(B,()=>!!document.getElementById('portPickBar'),undefined,5000);
   const cIdle=await C.evaluate(()=>({bar:!!document.getElementById('portPickBar'),pick:!!(window.PortPick&&PortPick.s),drawn:window.PortPick?PortPick.drawn:0}));
   await tapSys(B,F.s2);await tapSys(B,F.t2);const sel=await pickDone(B);
   await wait(B,()=>!!document.querySelector('#modal .ppGift[data-mode="map"]'),undefined,10000);await shot(B,'lh1-b-hediye-harita');
   await tap(B,'#modal [data-a="giftDo"][data-x$=":min:200"]');
   await wait(H,n=>(G.commerce?.contracts||[]).length>n,c0.n,20000);await sleep(800);const c1=await hostC();
   const g=c1.list.filter(c=>c.gift&&c.a===EB);M.lh1={sel,cIdle,gift:g};
   assert.deepEqual([sel.s,sel.t],[F.s2,F.t2],'seçim');assert.equal(c1.n-c0.n,1,'tek sözleşme');assert.equal(g.length,1);
   assert.deepEqual(g[0].legs.map(l=>l.slice(0,3)),[[EB,F.s2,F.t2]],'bacak seçilen çift');
   assert.deepEqual(cIdle,{bar:false,pick:false,drawn:0},'C\'de seçim izi yok');
   await H.evaluate(()=>{G.day+=3;Commerce.tick(3);});const cv=(await hostC()).conv.filter(v=>v.c===g[0].id);M.lh1.conv=cv;
   assert.ok(cv.length===1&&cv[0].s===F.s2&&cv[0].t===F.t2,'konvoy seçilen çift: '+JSON.stringify(cv));});

 await test('LH2 B masa: iki yön ayrı çift → host bekleyen teklif; C hattı 30 s kesik, dönünce kabul → tek sözleşme aynı çiftler',async()=>{
   await closeAll(B);const c0=await hostC();
   await B.evaluate(c=>{UI.openDeal(c);UI.deal.give=[{t:'cargo',r:'min',v:30}];UI.deal.want=[{t:'cargo',r:'ene',v:20}];UI.deal.cargoMode=true;UI.drawDeal();},EC);
   await tap(B,'#diploPane .ppDeal[data-side="give"] [data-x="give:source"]');await tapSys(B,F.home);await tapSys(B,F.t1);const g1=await pickDone(B);
   await wait(B,()=>!!document.querySelector('#diploPane.show .ppDeal[data-side="give"][data-mode="map"]'),undefined,10000);
   await tap(B,'#diploPane .ppDeal[data-side="want"] [data-x="want:source"]');await tapSys(B,F.t2);await tapSys(B,F.s2);const g2=await pickDone(B);
   await wait(B,()=>!!document.querySelector('#diploPane.show .ppDeal[data-side="want"][data-mode="map"]'),undefined,10000);await shot(B,'lh2-b-masa');
   const dg=await B.evaluate(()=>{const n={from:0,to:UI.deal.to,give:UI.deal.give,want:UI.deal.want};const q=dealQuote(n);let w=null,pl=null;try{w=Commerce.quote(q.norm||n);pl=Commerce.freightPlan(q.norm||n,{proposal:true});}catch(e){w='hata '+e.message;}
     return {give:UI.deal.give,want:UI.deal.want,ok:q.ok,reasons:q.reasons,gf:q.giveFail,wf:q.wantFail,host:q.hostCheck||null,on:MP6Stars.S.on,building:MP6Stars.S.building,src:String(window.dealQuote).slice(0,240),why:w,planWhy:pl&&pl.why||null,send:!!document.querySelector('#diploPane [data-a="dealSend"]')};});
   if(!dg.ok)console.log('LH2 tanı '+JSON.stringify(dg));assert.ok(dg.ok,'misafir önizlemesi teklifi engellemez: '+JSON.stringify(dg.reasons));
   await tap(B,'#diploPane [data-a="dealSend"]');
   await wait(H,n=>MP1Host.host.dip.offers.filter(o=>o.status==='pending').length>n,c0.pend.length,20000);const c1=await hostC();
   const of=c1.pend.find(o=>o.from===EB&&o.to===EC);M.lh2={g1,g2,offer:of};
   assert.ok(of,'bekleyen teklif');assert.deepEqual(of.give,[{t:'cargo',r:'min',v:30,source:F.home,target:F.t1}]);assert.deepEqual(of.want,[{t:'cargo',r:'ene',v:20,source:F.t2,target:F.s2}]);
   /* C hattı 30 s: host ilerler, teklif bekler */
   await lanes.C.down();await H.evaluate(()=>MP1Host.host.local({kind:'speed',value:2}));
   try{await sleep(30000);}finally{await H.evaluate(()=>MP1Host.host.local({kind:'speed',value:0}));await lanes.C.up();}
   const mid=await hostC();assert.ok(mid.pend.some(o=>o.id===of.id),'teklif kopma sırasında bekler');
   await wait(C,()=>MP1Join.hostOnline&&MP1Join.ws&&MP1Join.ws.readyState===1,undefined,60000);await settle('lh2');await sleep(1000);
   const r=await C.evaluate(id=>MP1Join.cmd({kind:'respond',offer:id,action:'accept'}),of.id);
   const rep=await (await wait(C,cid=>{const x=MP1Join.results.find(r=>r.cid===cid);return x?{status:x.status,code:x.code||null}:null;},r.cid,20000)).jsonValue();
   assert.equal(rep.status,'ok','kabul: '+JSON.stringify(rep));await sleep(800);const c2=await hostC();
   const k=c2.list.filter(c=>c.once&&!c.gift&&(c.a===EB||c.b===EB)&&c.legs.length===2);M.lh2.contract=k;M.lh2.mid=mid.pend.length;
   assert.equal(c2.n-c1.n,1,'tek sözleşme');assert.equal(k.length,1);
   assert.deepEqual(k[0].legs.map(l=>l.slice(0,3)).sort(),[[EB,F.home,F.t1],[EC,F.t2,F.s2]].sort(),'bacaklar seçilen çiftler');
   const again=await C.evaluate(id=>MP1Join.cmd({kind:'respond',offer:id,action:'accept'}),of.id);
   const rep2=await (await wait(C,cid=>{const x=MP1Join.results.find(r=>r.cid===cid);return x?{status:x.status,code:x.code||null}:null;},again.cid,20000)).jsonValue();
   assert.notEqual(rep2.status,'ok','ikinci kabul yok');assert.equal((await hostC()).n,c2.n);
   await settle('lh2b');await sleep(1200);
   const mc=await C.evaluate(id=>(G.commerce?.contracts||[]).filter(c=>c.id===id).map(c=>c.legs.map(l=>[l.source,l.target])),k[0].id);M.lh2.cMirror=mc;
   assert.equal(mc.length,1,'C aynasında sözleşme');assert.deepEqual(mc[0].map(x=>x.join('>')).sort(),[F.home+'>'+F.t1,F.t2+'>'+F.s2].sort());});

 await test('LH3 kötü niyetli ham komutlar host\'ta reddedilir: yeni sözleşme / teklif yok, host Save8 aynı',async()=>{
   await settle('lh3-on');const s0=await hostSave(),c0=await hostC();const rows=[];
   const bad=[
     {kind:'gift',target:EC,r:'min',v:20,source:F.s2},
     {kind:'gift',target:EC,r:'min',v:20,source:String(F.s2),port:F.t1},
     {kind:'gift',target:EC,r:'min',v:20,source:F.s2,port:F.s2},
     {kind:'gift',target:EC,r:'min',v:20,source:F.s2,port:F.hidden},
     {kind:'gift',target:EC,r:'min',v:20,source:F.t1,port:F.t2},
     {kind:'offer',to:EC,give:[{t:'cargo',r:'min',v:20,source:F.s2,target:F.t1,x:1}],want:[]},
     {kind:'offer',to:EC,give:[{t:'cargo',r:'min',v:20,source:F.s2}],want:[]},
     {kind:'offer',to:EC,give:[{t:'cargo',r:'min',v:20,source:F.s2,target:F.hidden}],want:[]},
     {kind:'offer',to:EC,give:[{t:'cargo',r:'min',v:20,source:F.s2,target:F.t1},{t:'cargo',r:'ene',v:20,source:F.home,target:F.t2}],want:[]}];
   for(const c of bad){const r=await B.evaluate(c=>MP1Join.cmd(c),c);
     const rep=await (await wait(B,cid=>{const x=MP1Join.results.find(r=>r.cid===cid);return x?{status:x.status,code:x.code||null,detail:x.detail||null}:null;},r.cid,20000)).jsonValue();rows.push({c,rep});
     assert.notEqual(rep.status,'ok','kabul edildi: '+JSON.stringify(c));}
   await sleep(800);const c1=await hostC(),s1=await hostSave();M.lh3=rows;
   assert.equal(c1.n,c0.n,'sözleşme yok');assert.equal(c1.pend.length,c0.pend.length,'bekleyen teklif yok');assert.equal(s1,s0,'host Save8 aynı');});

 await test('LH4 aynı cid: host hediye yanıtı düşürülür, misafir aynı cid ile yeniden gönderir → tek sözleşme',async()=>{
   await H.evaluate(()=>{if(window.__lhDrop)return;window.__lhDrop={want:null,dropped:[]};const S0=WebSocket.prototype.send;
     WebSocket.prototype.send=function(d){const W=window.__lhDrop.want;if(W&&typeof d==='string'&&d[0]==='T'){const i=d.indexOf('\n');if(d.slice(1,i)===String(W.conn)){try{const m=JSON.parse(d.slice(i+1));if(m.type==='result'){window.__lhDrop.want=null;window.__lhDrop.dropped.push(m.cid);return;}}catch{}}}return S0.call(this,d);};});
   const conn=await H.evaluate(e=>[...MP1Host.host.state.players.values()].find(p=>p.empireId===e).conn,EB);await H.evaluate(c=>{window.__lhDrop.want={conn:c};},conn);
   const c0=await hostC();const cmd={kind:'gift',target:EC,r:'ene',v:40,source:F.home,port:F.t1};
   const first=await B.evaluate(c=>MP1Join.cmd(c),cmd);assert.ok(first.ok,'ilk gönderim');
   await wait(H,n=>(G.commerce?.contracts||[]).length>n,c0.n,20000);await sleep(1200);
   const again=await B.evaluate(([c,cid])=>MP1Join.cmd(c,cid),[cmd,first.cid]);
   const rep=await (await wait(B,cid=>{const x=MP1Join.results.filter(r=>r.cid===cid);return x.length?x.map(r=>({status:r.status,dup:!!r.dup})):null;},first.cid,20000)).jsonValue();
   await sleep(800);const c1=await hostC(),dropped=await H.evaluate(()=>window.__lhDrop.dropped.slice());M.lh4={first:first.cid,again:again.cid,rep,dropped,n:c1.n-c0.n};
   assert.ok(dropped.includes(first.cid),'ilk yanıt düşürülmedi');assert.equal(again.cid,first.cid);assert.ok(rep.some(r=>r.status==='ok'),'yanıt');
   assert.equal(c1.n-c0.n,1,'tek sözleşme');const g=c1.list.slice(-1)[0];assert.deepEqual(g.legs.map(l=>l.slice(1,3)),[[F.home,F.t1]]);});

 await test('LH5 B seçim kipindeyken hat 4 s kesilir: kip temiz kapanır; yeniden bağlanınca yeni seçim tek hediye, seçilen çift',async()=>{
   await closeAll(B);const kd0=await B.evaluate(()=>{window.__lhKd=window.__lhKd||{n:0};if(!window.__lhKdW){window.__lhKdW=1;const a=EventTarget.prototype.addEventListener;EventTarget.prototype.addEventListener=function(t,f,o){if(this===document&&t==='keydown')window.__lhKd.n++;return a.call(this,t,f,o);};}return window.__lhKd.n;});
   await B.evaluate(c=>UI.act('gift',c),EC);await wait(B,()=>!!document.querySelector('#modal .ppGift'),undefined,10000);
   await tap(B,'#modal .ppGift [data-x$=":source"]');await wait(B,()=>!!document.getElementById('portPickBar'),undefined,5000);await tapSys(B,F.home);
   await lanes.B.down();try{await sleep(4000);}finally{await lanes.B.up();}
   const dur=await B.evaluate(()=>({bar:!!document.getElementById('portPickBar'),pick:!!PortPick.s,mode:MAP_MODE}));
   await wait(B,()=>MP1Join.hostOnline&&MP1Join.ws&&MP1Join.ws.readyState===1,undefined,60000);await settle('lh5');await sleep(1200);
   const after=await B.evaluate(()=>({bar:!!document.getElementById('portPickBar'),pick:!!PortPick.s,mode:MAP_MODE}));
   const c0=await hostC();await closeAll(B);
   await B.evaluate(c=>UI.act('gift',c),EC);await wait(B,()=>!!document.querySelector('#modal .ppGift'),undefined,10000);
   await tap(B,'#modal .ppGift [data-x$=":source"]');await tapSys(B,F.s2);await tapSys(B,F.t1);const sel=await pickDone(B);
   await wait(B,()=>!!document.querySelector('#modal .ppGift[data-mode="map"]'),undefined,10000);
   await tap(B,'#modal [data-a="giftDo"][data-x$=":ala:200"]');await wait(H,n=>(G.commerce?.contracts||[]).length>n,c0.n,20000);await sleep(800);
   const c1=await hostC(),kd=await B.evaluate(()=>window.__lhKd.n);M.lh5={dur,after,sel,n:c1.n-c0.n,kd:kd-kd0};
   assert.ok(!after.bar&&!after.pick,'kip yeniden bağlanmadan sonra açık kalmadı: '+JSON.stringify(after));
   assert.equal(c1.n-c0.n,1,'tek hediye');assert.deepEqual(c1.list.slice(-1)[0].legs.map(l=>l.slice(1,3)),[[F.s2,F.t1]]);
   assert.ok(kd-kd0<=0,'yeni keydown dinleyicisi: '+(kd-kd0));await shot(B,'lh5-b-yeniden');});
 await test('LH6 B → C düzenli iki yönlü kaynak sözleşmesi: formdan haritaya çıkış + varış (otomatik olmayan çift) → TEKLİF ET → host bekler → C kabul → bacaklar / konvoylar seçilen çift',async()=>{
   await closeAll(B);const c0=await hostC();
   await B.evaluate(c=>{CommerceUI.ports={partner:c,source:null,target:null,how:'list'};UI.act('commerceNew',c);},EC);await wait(B,()=>!!document.getElementById('cargoPickSource'),undefined,10000);
   await tap(B,'#cargoPickSource');await wait(B,()=>!!document.getElementById('portPickBar'),undefined,5000);await tapSys(B,F.s2);await tapSys(B,F.t2);const sel=await pickDone(B);
   await wait(B,()=>!!document.getElementById('cargoPortMode')&&document.getElementById('cargoPortMode').dataset.mode==='map',undefined,10000);
   const form=await B.evaluate(()=>{const v=id=>document.getElementById(id).value;document.getElementById('cargoGiveN').value='6';document.getElementById('cargoWantN').value='4';document.getElementById('cargoEvery').value='30';document.getElementById('cargoMonths').value='3';
     document.getElementById('cargoSource').dispatchEvent(new Event('change'));return {src:v('cargoSource'),dst:v('cargoTarget'),mode:document.getElementById('cargoPortMode').dataset.mode,give:v('cargoGive'),want:v('cargoWant')};});
   await shot(B,'lh6-b-form');await tap(B,'[data-a="commercePropose"]');
   await wait(H,n=>MP1Host.host.dip.offers.filter(o=>o.status==='pending').length>n,c0.pend.length,20000);const c1=await hostC();
   const of=c1.pend.find(o=>o.from===EB&&o.to===EC&&o.give.some(i=>i.t==='freight'));assert.ok(of,'bekleyen düzenli sözleşme teklifi');
   const fg=of.give.find(i=>i.t==='freight'),fw=of.want.find(i=>i.t==='freight');
   assert.deepEqual([fg.source,fg.target],[F.s2,F.t2],'giden yön seçilen çift');assert.deepEqual([fw.source,fw.target],[F.t2,F.s2],'karşı yön ters çift');
   const r=await C.evaluate(id=>MP1Join.cmd({kind:'respond',offer:id,action:'accept'}),of.id);
   const rep=await (await wait(C,cid=>{const x=MP1Join.results.find(r=>r.cid===cid);return x?{status:x.status,code:x.code||null}:null;},r.cid,20000)).jsonValue();
   assert.equal(rep.status,'ok','kabul: '+JSON.stringify(rep));await sleep(800);
   /* konvoy yükleme + varış: host hızı kısa süre açılır */
   await H.evaluate(()=>MP1Host.host.local({kind:'speed',value:3}));
   try{await wait(H,([eb,ec])=>{const c=(G.commerce?.contracts||[]).find(c=>!c.once&&!c.gift&&(c.a===eb&&c.b===ec||c.a===ec&&c.b===eb)&&c.legs.some(l=>l.source!==undefined));return !!c&&G.commerce.convoys.some(v=>v.contract===c.id);},[EB,EC],60000);}
   finally{/* hız komutu 700 ms aralık sınırına (SPEED_GAP) takılabilir: duraklama gerçekten uygulanana kadar yeniden dene */
     await sleep(800);for(let i=0;i<10&&await H.evaluate(()=>G.speed!==0);i++){await H.evaluate(()=>MP1Host.host.local({kind:'speed',value:0}));await sleep(800);}}
   assert.equal(await H.evaluate(()=>G.speed),0,'host duraklatıldı');
   const c2=await hostC();const k=c2.list.filter(c=>!c.gift&&!c.once&&c.legs.length===2&&(c.a===EB&&c.b===EC||c.a===EC&&c.b===EB));
   M.lh6={sel,form,offer:{give:of.give,want:of.want},rep,contracts:k,conv:c2.conv.filter(v=>k.some(c=>c.id===v.c))};
   assert.equal(k.length,1,'tek düzenli sözleşme');const L=k[0].legs;
   assert.deepEqual(L.find(l=>l[0]===EB).slice(1,3),[F.s2,F.t2]);assert.deepEqual(L.find(l=>l[0]===EC).slice(1,3),[F.t2,F.s2]);
   assert.ok(M.lh6.conv.length>=1&&M.lh6.conv.every(v=>v.e===EB?v.s===F.s2&&v.t===F.t2:v.s===F.t2&&v.t===F.s2),'konvoylar seçilen çift: '+JSON.stringify(M.lh6.conv));
   if(process.env.LH6_TRACE)for(let i=0;i<16;i++){const row={H:await H.evaluate(()=>[Math.floor(G.day),G.speed])};for(const [n,p] of [['B',B],['C',C]])row[n]=await p.evaluate(()=>{const S=MP6Stars.S;return [Math.floor(G.day),S.rev,S.appliedRev,S.held,!document.getElementById('modal').classList.contains('hidden'),document.querySelector('#modal .mbox')?.className||'',!!S.timer,S.building];});console.log('LH6 iz '+JSON.stringify(row));await sleep(3000);}
   try{await settle('lh6');}catch(err){const dg={};for(const [n,p] of [['B',B],['C',C]])dg[n]=await p.evaluate(()=>{const S=MP6Stars.S;return {rev:S.rev,applied:S.appliedRev,err:S.boot&&S.boot.err,fails:S.boot&&S.boot.fails,desync:S.desync,building:S.building,held:S.held,
       log:(S.boot&&S.boot.log||[]).slice(-6),sync:(S.sync&&S.sync.log||[]).slice(-6),modal:!document.getElementById('modal').classList.contains('hidden'),day:Math.floor(G.day)};});
     dg.H=await H.evaluate(()=>({day:Math.floor(G.day),mirrors:[...MP1Host.host.state.players.values()].map(p=>({e:p.empireId,rev:p.mirrorRev,timer:!!p.mirrorTimer}))}));console.log('LH6 tanı '+JSON.stringify(dg).slice(0,4000));throw err;}
   const cv=await C.evaluate(()=>(G.commerce?.contracts||[]).filter(c=>!c.once&&!c.gift&&c.legs.length===2).map(c=>c.legs.map(l=>[l.source,l.target])));
   assert.ok(cv.some(x=>JSON.stringify(x.slice().sort())===JSON.stringify([[F.s2,F.t2],[F.t2,F.s2]].sort())),'C aynasında sözleşme: '+JSON.stringify(cv));await shot(C,'lh6-c-sozlesme');});
};
