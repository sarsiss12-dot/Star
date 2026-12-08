'use strict';
/* BİLİM-PANEL-YENİLEME.0 — BP senaryosu (MP8_SCEN=BP): host (844×390) + B (800×360) + C (915×412), ayrı Chromium, gerçek STARS misafir arayüzü,
   yerel relay + TLS vekili + oyuncu başına kesilebilir hat; fiziksel cihaz / internet / Render DEĞİL. Varsayılan 100 sistem / 9 AI (MP8_BP500=1 → 500 / 16).
   BP0 B ve C bilim panelini gerçek dokunuşla açar; B: MÜHENDİSLİK, zoom %130, odak + açık ayrıntı, açık özet, kaydırma; C: TOPLUM, zoom %85, kaydırma.
   BP1 host GERÇEK hızla (hız 4) 3 ay ilerler; misafirler her aynada dünyayı yeniden kurar. Misafir paneli: .scienceBox / .scienceRoot / .scViewport
       aynı, openScience / surfaceReplace(science) 0, sekme / zoom / odak / kaydırma / açık özet ve ayrıntı korunur, veri güncellenir
       (misafirin ekranı = host'taki o devletin araştırması), yeni görünüm dinleyicisi yok.
   BP2 sızıntı yok: B ekranı yalnız B'nin (host G.emps[EB]) araştırmasını, C yalnız C'ninkini gösterir; aynada başka devletin hedefi / rp'si yok.
   BP3 B seçilebilir düğüme gerçek dokunuş → host'a tek 'research' komutu, host'ta tek hedef; aynı cid yeniden gönderim (host yanıtı düşürülür)
       hedefi ikinci kez çevirmez; geçersiz komut (tamamlanmış teknoloji) host'ta 'done' reddi, dünya değişmez. B paneli yerinde, C paneli etkilenmez.
   BP4 B hattı 4 s kesilir, host ilerlerken; hat gelince yeniden bağlanır, panel ve durumu korunur, veri host'a yetişir. */
const assert=require('assert/strict');
module.exports=async X=>{const {test,pg,metrics,sleep,shot,wait,tap,settle,lanes}=X;
 const M=metrics.bp={};const H=pg.H,B=pg.B,C=pg.C;
 const EB=await B.evaluate(()=>MP1Join.empireId),EC=await C.evaluate(()=>MP1Join.empireId);M.E={B:EB,C:EC};
 const instr=p=>p.evaluate(()=>{if(window.__bpy)return;const c=window.__bpy={n:{},updates:[],cmds:[]};
   const wrap=(o,k)=>{const f=o[k];if(typeof f!=='function')return;o[k]=function(...a){c.n[k]=(c.n[k]||0)+1;return f.apply(this,a);};};
   for(const k of ['openScience','p_bilim','scienceRender','scienceAction'])wrap(UI,k);
   const sr=UI.surfaceReplace;UI.surfaceReplace=function(el,html,key){if(el&&el.id==='diploPane'&&key==='science')c.n.scienceReplace=(c.n.scienceReplace||0)+1;return sr.apply(this,arguments);};
   const ael=EventTarget.prototype.addEventListener;EventTarget.prototype.addEventListener=function(t,f,o){if(this&&this.classList&&this.classList.contains('scViewport'))c.n.vpListeners=(c.n.vpListeners||0)+1;return ael.call(this,t,f,o);};
   if(MP1Join.cmd){const f=MP1Join.cmd;MP1Join.cmd=function(cmd){c.cmds.push(cmd&&cmd.kind);return f.apply(this,arguments);};}
   window.__bpyTruth=()=>{const e=G.p,p=document.getElementById('diploPane'),bad=[];
     const m=p.querySelector('.scMonthly');if(!m||String(m.dataset.monthlyResearch)!==String(e.inc.ara))bad.push('monthly');
     const exp=Object.entries(BRANCH).map(([b,B])=>{const id=e.rq[b];return B.n+': '+(id?TECHS[id].n+' · '+fmt(e.rp[b])+'/'+fmt(techCost(e,id))+' ✦':'Tamamlandı / bekliyor');});
     if([...p.querySelectorAll('.scSummary>div')].map(d=>d.textContent).join('|')!==exp.join('|'))bad.push('summary');
     const plan=researchPlan(e);for(const b of p.querySelectorAll('.scNode'))if(!b.classList.contains(UI.scienceStatus(b.dataset.tech,plan)[0]))bad.push('node:'+b.dataset.tech);
     return bad;};
   const rf=UI.refreshScience;UI.refreshScience=function(){const pane=document.getElementById('diploPane'),v=pane.querySelector('.scViewport'),pre={sig:this._scienceSig,box:pane.querySelector('.scienceBox'),root:pane.querySelector('.scienceRoot'),vp:v,sl:v&&v.scrollLeft,st:v&&v.scrollTop};
     const r=rf.apply(this,arguments);
     if(this._scienceSig!==pre.sig&&pane.classList.contains('show')){const v2=pane.querySelector('.scViewport'),s=UI.scienceState();
       c.updates.push({day:Math.floor(G.day),sameBox:pane.querySelector('.scienceBox')===pre.box,sameRoot:pane.querySelector('.scienceRoot')===pre.root,sameVp:v2===pre.vp,
         jump:!v2||!pre.vp||Math.abs(v2.scrollLeft-pre.sl)>1||Math.abs(v2.scrollTop-pre.st)>1,tab:s.tab,zoom:s.zoom,focus:s.focus,bad:window.__bpyTruth()});}
     return r;};});
 const view=p=>p.evaluate(()=>{const d=document.getElementById('diploPane'),v=d.querySelector('.scViewport'),s=UI.scienceState();
   return {show:d.classList.contains('show'),key:d._surfaceKey,tab:s.tab,zoom:s.zoom,focus:s.focus,sl:v?v.scrollLeft:null,st:v?v.scrollTop:null,sumOpen:!!d.querySelector('.scSummary')?.open,detailOpen:!!d.querySelector('.scDetail')?.open,
     builds:MP6Stars.S.stats.builds,day:Math.floor(G.day),rp:{...G.p.rp},rq:{...G.p.rq},ara:G.p.inc.ara,targets:(G.p.research?.targets||[]).slice(),truth:window.__bpyTruth(),n:{...window.__bpy.n},upd:window.__bpy.updates.length};});
 const mark=p=>p.evaluate(()=>{const d=document.getElementById('diploPane');window.__ref={box:d.querySelector('.scienceBox'),root:d.querySelector('.scienceRoot'),vp:d.querySelector('.scViewport')};window.__bpy.n={};window.__bpy.updates=[];window.__bpy.cmds=[];});
 const same=p=>p.evaluate(()=>{const d=document.getElementById('diploPane'),r=window.__ref;return {box:d.querySelector('.scienceBox')===r.box,root:d.querySelector('.scienceRoot')===r.root,vp:d.querySelector('.scViewport')===r.vp,n:{...window.__bpy.n},cmds:window.__bpy.cmds.slice(),updates:window.__bpy.updates.slice()};});
 const hostSci=e=>H.evaluate(e=>{const x=G.emps[e];return {rp:{...x.rp},rq:{...x.rq},ara:x.inc.ara,targets:(x.research?.targets||[]).slice(),techs:Object.keys(x.techs).length,day:Math.floor(G.day)};},e);
 const closeAll=p=>p.evaluate(()=>{for(let i=0;i<6&&!document.getElementById('modal').classList.contains('hidden');i++){try{UI.closeModal();}catch{break;}}});
 const runHost=async(days,label)=>{const d0=await H.evaluate(()=>G.day);await H.evaluate(()=>MP1Host.host.local({kind:'speed',value:4}));const t0=Date.now();
   while(Date.now()-t0<300000){await sleep(700);const r=await H.evaluate(()=>{const m=document.getElementById('modal');if(m&&!m.classList.contains('hidden')){UI.closeModal();}if(G.speed===0)MP1Host.host.local({kind:'speed',value:4});return G.day;});if(r>=d0+days)break;}
   await H.evaluate(()=>MP1Host.host.local({kind:'speed',value:0}));const d1=await H.evaluate(()=>G.day);(M.runs||(M.runs=[])).push({label,days:+(d1-d0).toFixed(1),ms:Date.now()-t0});return d1-d0;};
 const S={};
 await test('BP0 B / C bilim panelini gerçek dokunuşla açar; B MÜHENDİSLİK %130 odak + ayrıntı + özet, C TOPLUM %85; kaydırma',async()=>{
   for(const p of [B,C]){await closeAll(p);await instr(p);await tap(p,'#grpEmp [data-a="grpTog"]');await sleep(250);await tap(p,'#bilimBtn');await sleep(400);
     assert.equal(await p.evaluate(()=>document.getElementById('diploPane')._surfaceKey),'science');}
   await tap(B,'#diploPane [data-a="scienceTab"][data-x="muh"]');for(let i=0;i<2;i++)await tap(B,'#diploPane [data-a="scienceZoom"][data-x="0.15"]');
   const fid=await B.evaluate(()=>Object.keys(TECHS).find(id=>TECHS[id].b==='muh'&&TECHS[id].t>=2));await B.evaluate(id=>UI.act('scienceFocus',id),fid);await sleep(300);
   await B.evaluate(()=>{const d=document.getElementById('diploPane'),v=d.querySelector('.scViewport');v.scrollLeft=137;v.scrollTop=41;d.querySelector('.scSummary').open=true;});
   await tap(C,'#diploPane [data-a="scienceTab"][data-x="top"]');await tap(C,'#diploPane [data-a="scienceZoom"][data-x="-0.15"]');
   await C.evaluate(()=>{const v=document.querySelector('#diploPane .scViewport');v.scrollLeft=90;v.scrollTop=30;});await sleep(500);
   for(const [n,p] of [['B',B],['C',C]]){await mark(p);S[n]=await view(p);}
   M.bp0={B:S.B,C:S.C};assert.equal(S.B.tab,'muh');assert.ok(Math.abs(S.B.zoom-1.3)<1e-9);assert.equal(S.B.focus,fid);assert.equal(S.B.detailOpen,true);assert.equal(S.C.tab,'top');
   await shot(B,'bp0-b-bilim-800x360');await shot(C,'bp0-c-bilim-915x412');});
 await test('BP1 host gerçek hızla 3 ay: misafir paneli yerinde güncellenir, sekme / zoom / odak / kaydırma / açık bölümler korunur, ekran = host gerçeği',async()=>{
   await runHost(90,'BP1');await settle('bp1');await sleep(1500);   /* misafir tiki (0,4 s) son aynayı çizer */
   const r={};for(const [n,p,e] of [['B',B,EB],['C',C,EC]]){const v=await view(p),k=await same(p),h=await hostSci(e);r[n]={v,k:{box:k.box,root:k.root,vp:k.vp,n:k.n,updates:k.updates.length,bad:k.updates.filter(u=>!u.sameBox||!u.sameRoot||!u.sameVp||u.jump||u.bad.length).slice(0,4)},h};}
   M.bp1=r;
   /* Ölçüm (iddia değil): aynada inc boş gider (mirror.js inc:{}), misafir aylık geliri kendi aynasından economyTick ile yerel hesaplar; host'tan farkı
      bu fazdan bağımsız mevcut ayna yaklaşıklığıdır (K0'da da basılır). Panel misafirin kendi e.inc.ara değerini gösterir (truth denetimi). */
   for(const n of ['B','C'])console.log('NOTE BP1 '+n+' aylık araştırma misafir='+r[n].v.ara+' host='+r[n].h.ara+' fark=%'+((r[n].v.ara/r[n].h.ara-1)*100).toFixed(1));
   for(const n of ['B','C']){const {v,k,h}=r[n],s0=S[n];
     assert.ok(v.builds-s0.builds>=3,n+': ayna yeniden kurulumu yok ('+(v.builds-s0.builds)+')');assert.ok(k.updates>=2,n+': veri güncellemesi yok ('+k.updates+')');
     assert.ok(k.box&&k.root&&k.vp,n+': .scienceBox / .scienceRoot / .scViewport yeniden kuruldu');assert.equal(k.n.openScience||0,0,n+': openScience '+(k.n.openScience||0));assert.equal(k.n.scienceReplace||0,0,n+': surfaceReplace(science)');
     assert.deepEqual(k.bad,[],n+': güncelleme sırasında kimlik / kaydırma / metin sorunu');assert.equal(k.n.vpListeners||0,0,n+': yeni görünüm dinleyicisi');
     assert.equal(v.tab,s0.tab,n+': sekme');assert.equal(v.zoom,s0.zoom,n+': zoom');assert.equal(v.focus,s0.focus,n+': odak');
     assert.ok(Math.abs(v.sl-s0.sl)<=1&&Math.abs(v.st-s0.st)<=1,n+': kaydırma '+[v.sl,v.st]+' ≠ '+[s0.sl,s0.st]);assert.equal(v.sumOpen,s0.sumOpen,n+': özet');assert.equal(v.detailOpen,s0.detailOpen,n+': ayrıntı');
     assert.deepEqual(v.truth,[],n+': ekran misafir dünyasıyla uyuşmuyor');assert.deepEqual(v.rp,h.rp,n+': misafir rp ≠ host');assert.deepEqual(v.rq,h.rq,n+': misafir rq ≠ host');
     assert.ok(Object.values(v.rp).some((x,i)=>x!==Object.values(s0.rp)[i]),n+': rp değişmedi');}
   await shot(B,'bp1-b-3ay-sonra');});
 await test('BP2 sızıntı yok: misafir yalnız kendi araştırmasını görür; aynada başka devletin hedefi / rp\'si yok',async()=>{
   const r={};for(const [n,p] of [['B',B],['C',C]])r[n]=await p.evaluate(()=>({others:G.emps.filter(e=>e!==G.p).map(e=>({rp:Object.values(e.rp||{}).some(x=>x),t:(e.research?.targets||[]).length,rq:Object.values(e.rq||{}).some(Boolean)})),
     summary:[...document.querySelectorAll('#diploPane .scSummary>div')].map(d=>d.textContent)}));
   const hb=await hostSci(EB),hc=await hostSci(EC);M.bp2={B:r.B.summary,C:r.C.summary,hb,hc};
   for(const n of ['B','C'])assert.ok(r[n].others.every(o=>!o.rp&&!o.t&&!o.rq),n+': aynada başka devletin araştırması var');
   const fmtB=await B.evaluate(h=>Object.entries(BRANCH).map(([b,B])=>{const id=h.rq[b];return B.n+': '+(id?TECHS[id].n+' · '+fmt(h.rp[b])+'/'+fmt(techCost(G.p,id))+' ✦':'Tamamlandı / bekliyor');}),hb);
   assert.deepEqual(r.B.summary,fmtB,'B ekranı host G.emps[EB] ile aynı değil');});
 await test('BP3 B düğüm dokunuşu → host\'a tek research, aynı cid tekrar hedefi çevirmez, tamamlanmış teknoloji reddi; B paneli yerinde, C etkilenmez',async()=>{
   await mark(B);await mark(C);const c0=await view(C),h0=await hostSci(EB);
   /* manuel kip: kip komutu da host'tan geçer */
   await tap(B,'#diploPane [data-a="scienceMode"][data-x="manual"]');await wait(H,e=>researchMode(G.emps[e])==='manual',EB,20000);
   const id=await B.evaluate(()=>document.querySelector('#diploPane .scNode.ready:not([aria-pressed="true"])')?.dataset.tech);assert.ok(id,'B: seçilebilir düğüm yok');
   await tap(B,`#diploPane .scNode[data-tech="${id}"]`);await wait(H,([e,id])=>(G.emps[e].research?.targets||[]).includes(id),[EB,id],20000);
   await settle('bp3a');await sleep(1200);
   const v1=await view(B),k1=await same(B),h1=await hostSci(EB);
   assert.deepEqual(h1.targets.filter(x=>x===id),[id],'host: tek hedef');assert.deepEqual(v1.targets,h1.targets,'misafir hedefleri ≠ host');
   assert.equal(await B.evaluate(id=>document.querySelector(`#diploPane .scNode[data-tech="${id}"]`).getAttribute('aria-pressed'),id),'true','B düğümü hedef görünmüyor');
   assert.deepEqual(k1.cmds.filter(x=>x==='research'),['research'],'B: tek research komutu');
   /* aynı cid yeniden gönderim: host 'result' düşürülür → misafir aynı cid ile yeniden yollar → host sonucu önbellekten, hedef ikinci kez çevrilmez */
   await H.evaluate(()=>{if(window.__bpDrop)return;window.__bpDrop={want:null,dropped:[]};const S0=WebSocket.prototype.send;
     WebSocket.prototype.send=function(d){const W=window.__bpDrop.want;if(W&&typeof d==='string'&&d[0]==='T'){const i=d.indexOf('\n');if(d.slice(1,i)===String(W.conn)){try{const m=JSON.parse(d.slice(i+1));if(m.type==='result'){window.__bpDrop.want=null;window.__bpDrop.dropped.push(m.cid);return;}}catch{}}}return S0.call(this,d);};});
   const conn=await H.evaluate(e=>[...MP1Host.host.state.players.values()].find(p=>p.empireId===e).conn,EB);await H.evaluate(c=>{window.__bpDrop.want={conn:c};},conn);
   const id2=await H.evaluate(([e,a])=>Object.keys(TECHS).find(k=>!G.emps[e].techs[k]&&!(G.emps[e].research?.targets||[]).includes(k)&&k!==a&&researchRoute(G.emps[e],k).ok),[EB,id]);
   const first=await B.evaluate(t=>MP1Join.cmd({kind:'research',tech:t}),id2);assert.ok(first.ok,'ilk gönderim '+JSON.stringify(first));
   await wait(H,([e,t])=>(G.emps[e].research?.targets||[]).includes(t),[EB,id2],20000);await sleep(1200);
   const again=await B.evaluate(([t,cid])=>MP1Join.cmd({kind:'research',tech:t},cid),[id2,first.cid]);
   const rep=await (await wait(B,cid=>{const x=MP1Join.results.filter(r=>r.cid===cid);return x.length?x.map(r=>({status:r.status,dup:!!r.dup})):null;},first.cid,20000)).jsonValue();
   await sleep(800);const h2=await hostSci(EB),dropped=await H.evaluate(()=>window.__bpDrop.dropped.slice());
   assert.ok(dropped.includes(first.cid),'ilk yanıt düşürülmedi');assert.equal(again.cid,first.cid,'aynı cid');assert.ok(rep.some(r=>r.status==='ok'),'tekrar gönderimde yanıt');
   assert.deepEqual(h2.targets.filter(x=>x===id2),[id2],'aynı cid hedefi ikinci kez çevirdi');
   /* ret: tamamlanmış teknoloji (host 'done'); yoksa erişilemeyen. Dünya değişmez. */
   const doneId=await H.evaluate(e=>Object.keys(G.emps[e].techs).find(k=>TECHS[k]),EB);
   let rej=null;if(doneId){const r=await B.evaluate(t=>MP1Join.cmd({kind:'research',tech:t}),doneId);
     rej=await (await wait(B,cid=>{const x=MP1Join.results.find(r=>r.cid===cid);return x?{status:x.status,code:x.code||x.why||null}:null;},r.cid,20000)).jsonValue();
     assert.notEqual(rej.status,'ok','tamamlanmış teknoloji kabul edildi');assert.deepEqual((await hostSci(EB)).targets,h2.targets,'ret dünyayı değiştirdi');}
   await settle('bp3b');await sleep(1200);
   const kB=await same(B),kC=await same(C),c1=await view(C);
   M.bp3={id,id2,first:{ok:first.ok,cid:first.cid},again,rep,dropped,rej,doneId:doneId||null,hostTargets:h2.targets,b:{box:kB.box,root:kB.root,vp:kB.vp,n:kB.n},c:{box:kC.box,root:kC.root,vp:kC.vp,n:kC.n}};
   assert.ok(kB.box&&kB.root&&kB.vp,'B paneli yeniden kuruldu');assert.equal(kB.n.openScience||0,0,'B openScience');
   assert.ok(kC.box&&kC.root&&kC.vp,'C paneli yeniden kuruldu');assert.equal(kC.n.openScience||0,0,'C openScience');
   assert.equal(c1.tab,c0.tab);assert.equal(c1.zoom,c0.zoom);assert.deepEqual(kC.cmds,[],'C komut göndermedi');
   await B.evaluate(()=>UI.act('scienceMode','semi'));await wait(H,e=>researchMode(G.emps[e])==='semi',EB,20000);});
 await test('BP4 B hattı 4 s kesilir (host ilerlerken): yeniden bağlanır, panel ve durum korunur, veri host\'a yetişir',async()=>{
   await settle('bp4-on');await sleep(800);await mark(B);const s0=await view(B);
   await H.evaluate(()=>MP1Host.host.local({kind:'speed',value:4}));await lanes.B.down();
   try{await sleep(4000);}finally{await lanes.B.up();}
   await sleep(3000);await H.evaluate(()=>MP1Host.host.local({kind:'speed',value:0}));
   await wait(B,()=>MP1Join.hostOnline,undefined,30000);
   await settle('bp4');await sleep(1500);
   const v=await view(B),k=await same(B),h=await hostSci(EB);M.bp4={s0:{tab:s0.tab,zoom:s0.zoom,focus:s0.focus,sl:s0.sl,st:s0.st},v:{tab:v.tab,zoom:v.zoom,focus:v.focus,sl:v.sl,st:v.st,day:v.day},h,k:{box:k.box,root:k.root,vp:k.vp,n:k.n}};
   assert.equal(v.show,true,'panel kapandı');assert.equal(v.tab,s0.tab);assert.equal(v.zoom,s0.zoom);assert.equal(v.focus,s0.focus);
   assert.ok(Math.abs(v.sl-s0.sl)<=1&&Math.abs(v.st-s0.st)<=1,'kaydırma');assert.deepEqual(v.rp,h.rp,'rp host\'a yetişmedi');assert.deepEqual(v.truth,[],'ekran güncel değil');
   assert.ok(k.box&&k.root,'kök yeniden kuruldu');assert.equal(k.n.openScience||0,0,'openScience');
   await shot(B,'bp4-b-yeniden-baglanti');});
};
