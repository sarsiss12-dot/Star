'use strict';
/* MP-DÖNÜŞ-KABUL.0 — A (aynı oda) ve B (Save8 → yeni oda) senaryolarının ortak ölçüm araçları. Hepsi SALT OKUNUR:
   host'ta G.day / RNG / Save8'e dokunmaz (komut günlüğü HANDLERS.cmd ve WebSocket.send'i yalnız gözler; çerçeve aynen geçer).
   - trace(): olay başına host günü, host dünya rev'i, misafire son gönderilen ayna rev'i, misafirde alınan / uygulanan rev, son ayna yaşı,
     WebSocket readyState, hostOnline, hız + duraklatma nedeni, bekleyen teklif / karar sayısı, filo / gemi / tersane varlığı, son cid + yanıt,
     sekme görünürlüğü ve rAF çerçeve sayacı.
   - hostLog(): host'un aldığı her 'cmd' (oyuncu, devlet, cid, tür, gün) ve gönderdiği her 'result' (cid, durum, kod, dup).
   - tersane: gerçek sistem paneli → tersane düğmesi (J3 ile aynı yol), tek ödeme ölçümü; yanıt düşürüp AYNI cid ile tekrar (J4 ile aynı yol). */
const assert=require('assert/strict');
const fs=require('fs'),path=require('path');
module.exports=X=>{const {pg,metrics,sleep,wait,tap,out}=X;const H=()=>pg.H;
 const D=metrics.dk=metrics.dk||{trace:[],rows:[],notes:[]};
 const hostLog=()=>H().evaluate(()=>{if(window.__dk)return;const L=window.__dk={cmd:[],res:[]};const h=MP1Host.host,f=h.onMessage;
   /* HANDLERS dondurulmuş tablo (Object.freeze): sarmalama sessizce etkisiz kalır → host'un gelen ileti girişi (mp1-host her çerçevede API.host.onMessage'ı çağırır) gözlenir */
   h.onMessage=function(conn,text){try{if(typeof text==='string'&&text.includes('"type":"cmd"')){const m=JSON.parse(text);const pid=h.state.conns.get(conn),p=pid&&h.state.players.get(pid);
       L.cmd.push({pid:pid||null,e:p?p.empireId:null,cid:m.cid,seq:m.seq,kind:m.cmd&&m.cmd.kind,day:+G.day.toFixed(2),t:Date.now()});}}catch{}return f.apply(this,arguments);};
   const S0=WebSocket.prototype.send;WebSocket.prototype.send=function(d){try{if(typeof d==='string'&&d[0]==='T'){const i=d.indexOf('\n');if(d.includes('"type":"result"')){const m=JSON.parse(d.slice(i+1));L.res.push({conn:d.slice(1,i),cid:m.cid,status:m.status,code:m.code||null,dup:!!m.dup,t:Date.now()});}}}catch{}return S0.call(this,d);};});
 const cmdsOf=(e,since=0)=>H().evaluate(([e,s])=>window.__dk.cmd.filter(x=>x.e===e&&x.t>=s),[e,since]);
 const resOf=cid=>H().evaluate(cid=>window.__dk.res.filter(x=>x.cid===cid),cid);
 const frames=p=>p.evaluate(()=>{if(window.__fr)return;const F=window.__fr={n:0};const f=()=>{F.n++;requestAnimationFrame(f);};requestAnimationFrame(f);});
 const empOf=p=>p.evaluate(()=>MP1Join.empireId);
 async function trace(label,names,extra){const t=Date.now();
   const ids={};for(const n of names)ids[n]=await empOf(pg[n]).catch(()=>null);
   const h=await H().evaluate(ids=>{const S=MP1Host.host.state,Dp=MP1Host.host.dip,r={day:+G.day.toFixed(2),worldRev:S.worldRevision,speed:G.speed|0,connected:!!MP1Host.connected,
       pause:MP1Host.pause?MP1Host.pause.state():null,rng:String(RND_STATE),who:{}};
     for(const [n,e] of Object.entries(ids)){if(e===null||e===undefined)continue;const p=[...S.players.values()].find(x=>x.empireId===e),E=G.emps[e];
       r.who[n]={e,pid:p?p.playerId:null,conn:!!(p&&p.conn),mirrorRev:p?p.mirrorRev|0:null,timer:!!(p&&p.mirrorTimer),
         offers:Dp.offers.filter(o=>o.status==='pending'&&(o.to===e||o.from===e)).length,decisions:(E.decisions?.pending||[]).filter(x=>x.status==='pending').length,
         fleets:G.fleets.filter(f=>f.e===e&&f.ships.length).length,ships:G.fleets.filter(f=>f.e===e).reduce((a,f)=>a+f.ships.length,0),
         yard:G.sys.reduce((a,s)=>a+(s.queue||[]).filter(q=>q.e===e).length,0),res:{min:Math.floor(E.res.min),ala:Math.floor(E.res.ala),ene:Math.floor(E.res.ene),etk:Math.floor(E.res.etk)}};}
     return r;},ids);
   const g={};for(const n of names){const p=pg[n];g[n]=await p.evaluate(()=>{const S=window.MP6Stars&&MP6Stars.S,J=window.MP1Join;if(!J)return {page:'yok'};
       const last=J.results.at(-1);return {code:J.code,screen:J.screen,ws:J.ws?J.ws.readyState:-1,hostOnline:!!J.hostOnline,err:J.err||'',e:J.empireId,pid:J.playerId,
         recvRev:S?S.rev|0:null,appliedRev:S?S.appliedRev|0:null,gen:S?S.gen|0:null,mirrorAgeMs:S&&S.mirrorAt?Date.now()-S.mirrorAt:null,
         day:typeof G!=='undefined'&&G&&G.day!==undefined?+G.day.toFixed(2):null,speed:typeof G!=='undefined'&&G?G.speed|0:null,vis:document.visibilityState,frames:window.__fr?window.__fr.n:null,
         lastCid:J.pending?J.pending.cid:null,lastResult:last?{cid:last.cid,status:last.status,code:last.code||null}:null,pend:S&&S.pend?S.pend.size:0,decWait:S&&S.decWait?S.decWait.size:0,
         stats:S?{mirrors:S.stats.mirrors|0,deltas:S.stats.deltas|0,resyncs:S.stats.resyncs|0,crash:S.stats.crash|0,reconnects:S.sync?S.sync.reconnects|0:0}:null};}).catch(e=>({page:'hata',err:String(e).slice(0,120)}));}
   const row={label,t,host:h,guest:g,...(extra?{extra}:{})};D.trace.push(row);console.log('TRACE '+JSON.stringify({label,day:h.day,worldRev:h.worldRev,
     g:Object.fromEntries(Object.entries(g).map(([n,x])=>[n,[x.ws,x.hostOnline?1:0,x.recvRev,x.appliedRev,(h.who[n]||{}).mirrorRev,x.day]]))}));return row;}
 const flush=name=>fs.writeFileSync(path.join(out,name),JSON.stringify(D,null,1));
 /* tersane (J3 / J4 ile aynı gerçek yol; sayfa ve devlet parametreli) */
 const pickShip=p=>p.evaluate(()=>{const s=G.sys[G.p.home];const ks=Object.keys(SHIPS).filter(k=>!SHIPS[k].crisisOnly&&shipBuildAccess(G.p,k).ok);
   const ok=ks.filter(k=>{const c=shipCost(G.p,k);return Object.keys(c).every(r=>G.p.res[r]>=c[r]);});ok.sort((a,b)=>shipProductionDays(G.p,b)-shipProductionDays(G.p,a));
   return {sys:s.id,k:ok[0],n:ok[0]&&SHIPS[ok[0]].n,cost:ok[0]&&shipCost(G.p,ok[0]),days:ok[0]&&shipProductionDays(G.p,ok[0])};});
 const openYard=(p,sid)=>p.evaluate(sid=>{UI.closeModal();document.getElementById('diploPane')?.classList.remove('show');View.sel=null;View.selSys=G.sys[sid];UI.tab('sistem');UI.refresh();},sid);
 const yardRows=(p,name)=>p.evaluate(name=>[...document.querySelectorAll('#panel .shipCancelBtn')].filter(b=>(b.getAttribute('aria-label')||'').startsWith(name)).length,name);
 const hostQ=(sid,e,k)=>H().evaluate(([sid,e,k])=>G.sys[sid].queue.filter(q=>q.e===e&&q.cls===k).length,[sid,e,k]);
 const hostRes=e=>H().evaluate(e=>({...G.emps[e].res}),e);
 const fund=e=>H().evaluate(e=>{const x=G.emps[e];for(const r of ['min','ala','ene'])x.res[r]=Math.max(x.res[r],20000);MP1Host.host.publish();return true;},e);
 /* misafirin GERÇEK dokunuşuyla ilk tersane emri: host yanıtı, host kuyruğu ve misafir tersane ekranı ayrı; kaynak tam bir kez */
 async function shipTap(p,e,label){const sh=await pickShip(p);assert(sh.k,label+': kurulabilir gemi');await openYard(p,sh.sys);
   const q0=await hostQ(sh.sys,e,sh.k),res0=await hostRes(e),y0=await yardRows(p,sh.n),r0=await p.evaluate(()=>MP1Join.results.length),t0=Date.now();
   const sel='#panel [data-a="ship"][data-x="'+sh.sys+':'+sh.k+'"]';await p.locator(sel).scrollIntoViewIfNeeded();await tap(p,sel);
   let tAck=null,tHost=null,tGuest=null,ack=null;
   for(;Date.now()-t0<30000&&(tAck===null||tHost===null||tGuest===null);){
     if(tAck===null){ack=await p.evaluate(n0=>{const x=MP1Join.results.slice(n0).find(r=>r.status);return x?{status:x.status,code:x.code||null,cid:x.cid}:null;},r0);if(ack)tAck=Date.now()-t0;}
     if(tHost===null&&await hostQ(sh.sys,e,sh.k)>q0)tHost=Date.now()-t0;
     if(tGuest===null){await openYard(p,sh.sys);if(await yardRows(p,sh.n)>y0)tGuest=Date.now()-t0;}
     await sleep(100);}
   await sleep(600);const q1=await hostQ(sh.sys,e,sh.k),res1=await hostRes(e);const paid={};for(const r in sh.cost)paid[r]=Math.round(res0[r]-res1[r]);
   const hostCmds=ack?(await cmdsOf(e,t0-50)).filter(x=>x.cid===ack.cid).length:null;
   const row={label,kind:'ship',ship:sh.n,ack,tAckMs:tAck,tHostQueueMs:tHost,tGuestYardMs:tGuest,q0,q1,paid,cost:sh.cost,hostCmds};D.rows.push(row);console.log('ORDER '+JSON.stringify(row));
   assert.equal(ack&&ack.status,'ok',label+' host kabulü: '+JSON.stringify(ack));assert(tHost!==null,label+' host kuyruğu');assert(tGuest!==null,label+' misafir tersane ekranı');
   assert.equal(q1,q0+1,label+' tek sipariş');assert.equal(hostCmds,1,label+' host komutu tam bir kez aldı');
   for(const r in sh.cost)assert(Math.abs(paid[r]-Math.round(sh.cost[r]))<=1,label+' tek ödeme: '+r+' '+paid[r]+'/'+sh.cost[r]);return {...row,sh};}
 /* host'un bu misafire 'result' iletisini düşür → misafir AYNI cid (ve aynı seq) ile tekrar gönderir: tek sipariş, tek ödeme, yinelenen yanıt */
 async function shipResend(p,e,label){const sh=await pickShip(p);assert(sh.k,label+': kurulabilir gemi');
   const q0=await hostQ(sh.sys,e,sh.k),res0=await hostRes(e);
   await H().evaluate(()=>{if(window.__dkDrop)return;window.__dkDrop={want:null,dropped:[]};const S0=WebSocket.prototype.send;
     WebSocket.prototype.send=function(d){const W=window.__dkDrop.want;if(W&&typeof d==='string'&&d[0]==='T'){const i=d.indexOf('\n');if(d.slice(1,i)===String(W.conn)){try{const m=JSON.parse(d.slice(i+1));if(m.type==='result'){window.__dkDrop.want=null;window.__dkDrop.dropped.push(m.cid);return;}}catch{}}}return S0.call(this,d);};});
   const conn=await H().evaluate(e=>[...MP1Host.host.state.players.values()].find(p=>p.empireId===e).conn,e);await H().evaluate(c=>{window.__dkDrop.want={conn:c};},conn);
   const c={kind:'ship',sys:sh.sys,key:sh.k};const first=await p.evaluate(c=>MP1Join.cmd(c),c);assert(first.ok,label+' ilk gönderim '+JSON.stringify(first));
   await wait(H(),([sid,e,k,n])=>G.sys[sid].queue.filter(q=>q.e===e&&q.cls===k).length>n,[sh.sys,e,sh.k,q0],20000);await sleep(1500);
   const lost=await p.evaluate(cid=>!MP1Join.results.some(r=>r.cid===cid),first.cid);
   const again=await p.evaluate(([c,cid])=>MP1Join.cmd(c,cid),[c,first.cid]);
   const rep=await (await wait(p,cid=>{const x=MP1Join.results.filter(r=>r.cid===cid);return x.length?x.map(r=>({status:r.status,dup:!!r.dup,code:r.code||null})):null;},first.cid,20000)).jsonValue();
   await sleep(800);const q1=await hostQ(sh.sys,e,sh.k),res1=await hostRes(e);const paid={};for(const r in sh.cost)paid[r]=Math.round(res0[r]-res1[r]);
   const dropped=await H().evaluate(()=>window.__dkDrop.dropped.slice()),hostCmds=(await H().evaluate(cid=>window.__dk.cmd.filter(x=>x.cid===cid).length,first.cid)),answers=await resOf(first.cid);
   const row={label,kind:'shipResend',cid:first.cid,lost,again,rep,q0,q1,paid,dropped,hostCmds,answers:answers.map(a=>({status:a.status,dup:a.dup}))};D.rows.push(row);console.log('ORDER '+JSON.stringify(row));
   assert(dropped.includes(first.cid),label+' ilk yanıt düşürüldü');assert.equal(lost,true,label+' misafir ilk yanıtı almadı');assert.equal(again.cid,first.cid,label+' aynı cid');
   assert(rep.some(r=>r.status==='ok'),label+' yanıt geldi');assert.equal(hostCmds,2,label+' host iki çerçeve aldı (ilk + tekrar)');assert.equal(q1,q0+1,label+' tek sipariş');
   for(const r in sh.cost)assert(Math.abs(paid[r]-Math.round(sh.cost[r]))<=1,label+' tek ödeme: '+r+' '+paid[r]+'/'+sh.cost[r]);return row;}
 /* misafirin filo emri (misafirin MP komut yolu; host motorunun 'move' kapısı) — rota host'ta, tek kez */
 async function fleetMove(n,e,label,cmdFn){const plan=await H().evaluate(e=>{const fs=G.fleets.filter(f=>f.e===e&&f.ships.length&&!f.mv&&!f.path.length&&f.sys>=0&&!f.combat);
     for(const f of fs){const s=G.sys[f.sys];for(const a of s.lanes)for(const b of G.sys[a].lanes){if(b===f.sys||s.lanes.includes(b))continue;if(__mp8.why(G.emps[e],{kind:'move',fleet:f.id,to:b})===null)return {fleet:f.id,from:f.sys,to:b,hops:2};}
       const to=s.lanes.find(l=>__mp8.why(G.emps[e],{kind:'move',fleet:f.id,to:l})===null);if(to!==undefined)return {fleet:f.id,from:f.sys,to,hops:1};}return null;},e);
   if(!plan){D.notes.push(label+': uygun filo / hedef yok');return null;}
   const t0=Date.now();const r=await cmdFn(n,{kind:'move',fleet:plan.fleet,to:plan.to});
   const st=await H().evaluate(([e,c])=>__mp8.probe(e,c),[e,{kind:'move',fleet:plan.fleet,to:plan.to}]);const hostCmds=r.cid?(await cmdsOf(e,t0-50)).filter(x=>x.cid===r.cid).length:null;
   const path0=await H().evaluate(id=>{const f=G.fleets.find(x=>x.id===id);return f?{sys:f.sys,path:f.path.slice(),mv:f.mv?f.mv.to:null}:null;},plan.fleet);
   const row={label,kind:'move',plan,r,probe:st,hostCmds,fleet:path0};D.rows.push(row);console.log('ORDER '+JSON.stringify(row));
   assert.equal(r.status,'ok',label+' filo emri '+JSON.stringify(r));assert.equal(st,true,label+' host rotası hedefe gidiyor');assert.equal(hostCmds,1,label+' host emri tam bir kez aldı');return row;}
 return {D,hostLog,cmdsOf,resOf,frames,trace,flush,shipTap,shipResend,fleetMove,fund,empOf,pickShip,hostQ};};
