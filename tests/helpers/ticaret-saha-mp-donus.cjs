'use strict';
/* TİCARET-SAHA-MP-TAMAMLAMA.0 — Kapı D (MP8_SCEN=TD): ticaret durumunun aynı odada kopma / yenileme / arka plan ve Save8 → host + relay SÜRECİ kapanır →
   yeni relay → yeni oda kodu gidiş-dönüşü. Üretim kipi relay + TLS vekili + oyuncu başına kesilebilir hat; host + B + C ayrı Chromium + ayrı kalıcı profil;
   gerçek STARS misafir arayüzü. Fiziksel Android / internet / LAN / Render DEĞİL (NOT RUN). Varsayılan 100 sistem / 9 AI; MP8_TD500=1 → 500 / 16.
   TD0 fikstür (SENTETİK, host motoru — her öğe raporda işaretli): yalıtılmış 10 sistemlik zincir c0..c9 (SP V8 ile aynı desen):
       c1 = B'nin Ticaret İstasyonu (built.tic_ist, sahipsiz sistem), c3 = B limanı, c6 = C limanı, c9 = AI Z limanı. B ↔ Z ticaret paktı (pakt transiti),
       Z → B bağımsız SÜRESİZ izin, B–C / C–Z paktsız, istihbarat 2 (ekonomi yok). Konsey borsaKur + borsa. B'de 6 Nulllit, C'de 0.
   TD1 koridor: B'nin GERÇEK formu (istasyon c1 → Z c9) host önizlemesi permitNeeded, eksik izin yalnız üçüncü devlet C; izin yokken istasyon hediyesi host'ta red;
       5 yıl seçilip İSTE dokunuşu → host'ta bekleyen talep, oy yalnız C'de.
   TD2 B 4 s kopar → aynı koltuk, talep aynen bekliyor, B mpEcon yalnız pakt ortağı Z.
   TD3 C 30 s kopar (host 10 gün) → döner; C oyu yanıt düşürülerek + AYNI cid ile: tek commit, B tam bir kez 36 ◈; C → B ve C → Z 5 yıllık bağımsız izin.
   TD4 B istasyon c1'den Z'ye fiziksel hediye kargosu (C koridoru izinle açık) + B → C tek seferlik stratejik kargo teklifi (bekler).
   TD5 borsa: B süresiz aylık ilan + tek seferlik satış ilanı; C teklif; B son onayı yanıt düşürülerek + AYNI cid: tek sözleşme, tek ilan ücreti.
   TD6 C sekmesi yenilenir (aynı profil yeni sekme) + B arka plan (CDP frozen → active): aynı devlet, B mpEcon Z, C mpEcon yok.
   TD7 Save8 → H / B / C / relay kapanır → yeni relay → KAYITLI OYUNA DEVAM ET → FARKLI kod; ticaret kayıtları (izin, talep, sözleşme, konvoy, ilan) birebir;
       B ana menü + yeni kod, C davet bağlantısı → aynı devlet; mpEcon iki tarafta yeniden; yoldaki konvoylar TEK teslim; bekleyen stratejik teklif tek kabul.
   TD8 yeni odada B formu açıkken host B–Z paktını bozar → B hücreleri ≤5 sn '?'; Z limanı bağımsız süresiz izinle B'ye açık kalır; C izni geri alır. */
const assert=require('assert/strict');
const fs=require('fs'),path=require('path');
module.exports=async X=>{const {test,pg,metrics,sleep,wait,tap,shot,lanes,origin,open,ctx,startRelay,stopRelay,getCode,setCode,CANON,HOSTLIB,GUESTLIB,TIMERS,settle,syncCheck,advance,cmd,errors,out}=X;
 const O=require('./mp-donus-kabul0-ortak.cjs')(X);const {D,trace,flush}=O;const H=()=>pg.H,B=()=>pg.B,C=()=>pg.C;
 const M=metrics.td={prep:[]};const E={},F={},S={};
 const prep=(what,kind,detail)=>{M.prep.push({what,kind,...(detail!==undefined?{detail}:{})});};
 const ready=(p,e,t=120000)=>wait(p,e=>window.MP6Stars&&MP6Stars.S.started&&!document.getElementById('game').classList.contains('hidden')&&MP1Join.empireId===e,e,t);
 const back=(n,t=90000)=>wait(pg[n],()=>MP1Join.hostOnline&&MP1Join.screen!=='join'&&MP1Join.ws&&MP1Join.ws.readyState===1,undefined,t);
 const closeAll=p=>p.evaluate(()=>{for(let i=0;i<6&&!document.getElementById('modal').classList.contains('hidden');i++){try{UI.closeModal();}catch{break;}}try{UI.act('closeDiplo');}catch{}});
 const localId=(p,name)=>p.evaluate(n=>G.emps.findIndex(e=>e&&e.name===n),name);
 const same=async(n,label)=>{const g=await pg[n].evaluate(()=>({code:MP1Join.code.replace(/-/g,''),e:MP1Join.empireId,pid:MP1Join.playerId}));const s=await H().evaluate(()=>__mp8.seats());
   assert.equal(g.code,S.code.replace(/-/g,''),label+' '+n+' aynı oda kodu');assert.equal(g.e,E[n],label+' '+n+' aynı devlet');assert.equal(s.length,2,label+' ikinci koltuk yok');return g;};
 /* host ticaret özeti (salt okunur) */
 const hostTrade=()=>H().evaluate(([F,eb,ec])=>{const st=G.commerce||{},z=G.emps[F.z],b=G.emps[eb],c=G.emps[ec];
   const pt=e=>Object.fromEntries(Object.entries(e.portTransit||{}).filter(([k,v])=>v>G.day).map(([k,v])=>[k,v]));
   const recv=(id,r)=>Math.round(((st.stats||{})[id]?.received?.[r])||0),sent=(id,r)=>Math.round(((st.stats||{})[id]?.sent?.[r])||0);
   return {day:G.day,rng:String(RND_STATE),contracts:(st.contracts||[]).filter(k=>[k.a,k.b].some(x=>[eb,ec,F.z].includes(x))).map(k=>({id:k.id,a:k.a,b:k.b,once:!!k.once,gift:!!k.gift,borsa:k.borsa||0,status:k.status,legs:k.legs.map(l=>[l.e,l.to,l.source,l.target,l.r,l.v])})),
     convoys:(st.convoys||[]).filter(v=>[v.e,v.to].some(x=>[eb,ec,F.z].includes(x))).map(v=>({id:v.id,c:v.contract,e:v.e,to:v.to,s:v.source,t:v.target,r:v.r,loaded:v.loaded,delivered:v.delivered||0,st:v.status,at:v.at})),
     transit:(st.transit||[]).map(t=>({id:t.id,by:t.by,a:t.a,b:t.b,st:t.st,term:t.term||null,votes:{...t.votes},legs:t.legs.map(l=>l.o+':'+l.c)})),
     permits:{b:pt(b),c:pt(c),z:pt(z)},pact:{bz:!!b.pact?.[z.id]&&!!z.pact?.[b.id],bc:!!b.pact?.[c.id],cz:!!c.pact?.[z.id]},
     info:{zb:Commerce.transitInfo(z,b),cb:Commerce.transitInfo(c,b),cz:Commerce.transitInfo(c,z)},
     res:{b:{etk:Math.round(b.res.etk*100)/100,nul:b.res[F.rare]||0,min:Math.floor(b.res.min)},c:{etk:Math.round(c.res.etk*100)/100,nul:c.res[F.rare]||0,min:Math.floor(c.res.min)},z:{etk:Math.round(z.res.etk*100)/100}},
     stats:{zMinRecv:recv(F.z,'min'),cMinRecv:recv(ec,'min'),cNulRecv:recv(ec,F.rare),bMinSent:sent(eb,'min'),bNulSent:sent(eb,F.rare)},
     board:G.market?.board?G.market.board.list.filter(L=>[eb,ec].includes(L.by)).map(L=>({id:L.id,by:L.by,st:L.st,until:L.until,forever:Commerce.boardForever(L),r:L.r,v:L.v,mode:L.mode,due:!!L.due,paid:L.paid||0,contract:L.contract||null,bids:L.bids.map(x=>({id:x.id,by:x.by,st:x.st}))})):[],
     offers:MP1Host.host.dip.offers.filter(o=>o.status==='pending'&&[o.from,o.to].includes(eb)).map(o=>({id:o.id,from:o.from,to:o.to,give:o.give,want:o.want}))};},[F,E.B,E.C]);
 /* misafir ekonomi görünümü: aynadaki mpEcon anahtarları (misafir yerel kimlik → ad) ve yabancı kabuk stokları */
 const econ=p=>p.evaluate(()=>({keys:Object.keys(G.p.mpEcon||{}).map(k=>G.emps[+k]?.name||('?'+k)),raw:JSON.stringify(MP6Stars.S.mirror?.emps?.[0]?.mpEcon||null).slice(0,400),
   shells:G.emps.filter(o=>o.id!==0).map(o=>({n:o.name,res:Object.values(o.res||{}).reduce((a,b)=>a+Math.abs(+b||0),0)}))}));
 /* host'un bir oyuncuya giden 'result' iletisini bir kez düşür, aynı cid ile yeniden gönder: host komutu iki çerçeve, etki tek */
 async function dropResend(n,c,effect,label){const p=pg[n],e=E[n];
   await H().evaluate(()=>{if(window.__tdDrop)return;window.__tdDrop={want:null,dropped:[]};const S0=WebSocket.prototype.send;
     WebSocket.prototype.send=function(d){const W=window.__tdDrop.want;if(W&&typeof d==='string'&&d[0]==='T'){const i=d.indexOf('\n');if(d.slice(1,i)===String(W.conn)){try{const m=JSON.parse(d.slice(i+1));if(m.type==='result'){window.__tdDrop.want=null;window.__tdDrop.dropped.push(m.cid);return;}}catch{}}}return S0.call(this,d);};});
   const conn=await H().evaluate(e=>[...MP1Host.host.state.players.values()].find(p=>p.empireId===e).conn,e);await H().evaluate(c=>{window.__tdDrop.want={conn:c};},conn);
   const first=await p.evaluate(c=>MP1Join.cmd(c),c);assert(first.ok,label+' ilk gönderim '+JSON.stringify(first));
   await wait(H(),cid=>window.__tdDrop.dropped.includes(cid),first.cid,20000);await effect();await sleep(1200);
   const lost=await p.evaluate(cid=>!MP1Join.results.some(r=>r.cid===cid),first.cid);
   const again=await p.evaluate(([c,cid])=>MP1Join.cmd(c,cid),[c,first.cid]);
   const rep=await (await wait(p,cid=>{const x=MP1Join.results.filter(r=>r.cid===cid);return x.length?x.map(r=>({status:r.status,dup:!!r.dup,code:r.code||null})):null;},first.cid,20000)).jsonValue();
   await sleep(600);const hostCmds=await H().evaluate(cid=>window.__dk.cmd.filter(x=>x.cid===cid).length,first.cid),answers=await O.resOf(first.cid);
   const row={label,cid:first.cid,lost,again:again.cid,rep,hostCmds,answers:answers.map(a=>({status:a.status,dup:a.dup}))};D.rows.push(row);console.log('RESEND '+JSON.stringify(row));
   assert.equal(lost,true,label+': misafir ilk yanıtı almadı');assert.equal(again.cid,first.cid,label+': aynı cid');assert(rep.some(r=>r.status==='ok'),label+': açık yanıt '+JSON.stringify(rep));
   assert.equal(hostCmds,2,label+': host iki çerçeve aldı');return row;}
 const toDay=async(pred,max,label)=>{let d=0;for(;d<max;d+=5){if(await H().evaluate(pred,[F,E.B,E.C]))return d;await advance(5);}throw Error(label+': '+max+' günde gerçekleşmedi');};

 await test('TD0 fikstür (SENTETİK, host motoru): yalıtılmış zincir, B istasyonu c1, B / C / Z limanları, B–Z pakt, Z → B süresiz izin, borsa, Nulllit',async()=>{
   await O.hostLog();for(const n of ['B','C']){E[n]=await O.empOf(pg[n]);await O.frames(pg[n]);}S.code=getCode();
   await H().evaluate(()=>MP1Host.host.local({kind:'speed',value:0}));
   Object.assign(F,await H().evaluate(([eb,ec])=>{const b=G.emps[eb],c=G.emps[ec];
     const link=T=>{for(const x of T)for(const y of T)if(x!==y){for(const k of ['contact','rel','intel','war','pact','mem','ally','embargo'])x[k]=x[k]||{};x.contact[y.id]=true;x.rel[y.id]=90;x.intel[y.id]=2;delete x.war[y.id];delete x.ally[y.id];delete x.embargo[y.id];x.pact[y.id]=false;}};
     let z=null;for(const o of G.emps){if(!o.ai||o.dead||o.wild||o.crisisSide||o.id===eb||o.id===ec)continue;link([b,c,o]);makePact(b,o);if(Commerce.pactRight(o,b)&&Commerce.pactRight(b,o)){z=o;break;}breakPact(b,o);o.pact[b.id]=b.pact[o.id]=false;}
     if(!z)throw Error('pakt hakkı açılan AI yok');
     const busy=new Set(G.fleets.filter(f=>f.ships.length).flatMap(f=>[f.sys,f.mv?f.mv.to:-1,...(f.path||[])]));
     const free=G.sys.filter(s=>s.planets.length&&!s.planets.some(p=>p.col||p.owner>=0)&&s.owner<0&&!s.nest&&!(s.cr>0)&&!s.ruin&&!(s.built&&Object.keys(s.built).length)&&!busy.has(s.id)&&!G.emps.some(e=>e.home===s.id)).slice(0,10);
     if(free.length<10)throw Error('zincir için 10 boş sistem yok');const ids=new Set(free.map(s=>s.id));for(const s of G.sys)if(!ids.has(s.id))s.lanes=s.lanes.filter(x=>!ids.has(x));
     const h=G.sys[b.home];free.forEach((s,i)=>{s.lanes=[];s.x=h.x+40+i*30;s.y=h.y+60;s.cr=0;s.seen=G.emps.map(e=>e.id);s.surv=s.seen.slice();});
     for(let i=0;i<9;i++){free[i].lanes.push(free[i+1].id);free[i+1].lanes.push(free[i].id);}
     const tpl=JSON.parse(JSON.stringify(G.sys.flatMap(s=>s.planets).find(p=>p.col&&p.owner===eb).col));
     const port=(e,s)=>{const p=s.planets[0];p.owner=e.id;p.col=JSON.parse(JSON.stringify(tpl));p.col.e=e.id;p.col.b={liman:1};p.col.pop=120;p.col.q=[];delete p.col.shock;e.colonies.push({s:s.id,p:0});s.owner=e.id;};
     port(b,free[3]);port(c,free[6]);port(z,free[9]);free[1].built={tic_ist:eb};
     /* B'nin limansız gözlem kolonileri c5 / c8: C ve Z limanları B'nin sensör menzilinde (misafir aynası görünmeyen tanınan limanı taşımıyor — açık bulgu, raporda) */
     for(const i of [5,8]){port(b,free[i]);free[i].planets[0].col.b={};}
     const rare=STRATEGIC_IDS[0];for(const e of [b,c,z]){for(const k of ['min','ene','ala','yiy','tuk'])e.res[k]=Math.max(e.res[k]||0,3000);e.res.etk=Math.max(e.res.etk||0,800);recalcMods(e);}
     b.res[rare]=6;c.res[rare]=0;(z.portTransit||={})[b.id]=PORT_TRANSIT_PERMANENT;
     G.council={name:'Sentetik Konsey',founder:0,president:0,members:G.emps.filter(e=>!e.wild&&!e.dead).map(e=>e.id),laws:{borsaKur:true},targeted:{},treasury:0,terms:{},voteIn:12,vote:null,dead:false};marketInit();
     if(typeof updateVision==='function')updateVision();Commerce.state();Commerce.memoReset?.();MP1Host.host.publish();
     return {z:z.id,zName:z.name,bName:b.name,cName:c.name,chain:free.map(s=>s.id),st:free[1].id,bp:free[3].id,cp:free[6].id,zp:free[9].id,rare,strategic:!!G.cfg.strategic};},[E.B,E.C]));
   for(const x of ['yalıtılmış 10 sistemlik zincir (eski hatlar kesildi, konumlar B başkentinin yanına)','B istasyonu c1 built.tic_ist','B / C / Z liman kolonileri c3 / c6 / c9','B limansız gözlem kolonileri c5 / c8 (C / Z limanları sensör menzilinde)',
     'B ↔ Z ticaret paktı (makePact)','Z → B bağımsız süresiz izin (portTransit = PORT_TRANSIT_PERMANENT)','B / C / Z kaynak ≥3000, Etki ≥800; B 6 Nulllit, C 0',
     'Konsey borsaKur + marketInit','B–C–Z temas, ilişki 90, istihbarat 2'])prep(x,'sentetik');
   assert(F.strategic,'stratejik kaynaklar açık');await settle('td0');M.F=F;console.log('TD0 '+JSON.stringify(F));await trace('TD0',['B','C']);});

 await test('TD1 B gerçek formu: istasyon c1 → Z c9 host önizlemesi permitNeeded (yalnız C bacakları); izinsiz istasyon hediyesi host\'ta red; 5 yıl + İSTE dokunuşu → talep bekler',async()=>{
   const neg=await cmd('B',{kind:'gift',target:F.z,r:'min',v:20,source:F.st,port:F.zp});S.negGift=neg;
   assert.notEqual(neg.status,'ok','izin yokken koridordan hediye reddedilir ('+neg.code+')');
   const host=await H().evaluate(([F,eb])=>{const q=Commerce.preview(G.emps[eb],G.emps[F.z],F.st,F.zp,0,0,30);return {code:q.code,why:q.why,total:q.total,owners:q.missingPermitOwners.map(l=>l.o+':'+l.c),stamp:q.stamp};},[F,E.B]);
   S.pre=host;assert.equal(host.code,'permitNeeded','host önizlemesi: '+JSON.stringify(host));assert(host.owners.length>=1&&host.owners.every(k=>+k.split(':')[0]===E.C),'eksik izin yalnız C: '+JSON.stringify(host.owners));
   await closeAll(B());const zB=await localId(B(),F.zName);
   await B().evaluate(z=>{CommerceUI.ports={partner:z,source:null,target:null,how:'list'};UI.act('commerceNew',z);},zB);await wait(B(),()=>!!document.getElementById('cargoSource'),undefined,10000);
   await B().evaluate(F=>{const s=document.getElementById('cargoSource'),t=document.getElementById('cargoTarget');s.value=String(F.st);s.dispatchEvent(new Event('change'));t.value=String(F.zp);t.dispatchEvent(new Event('change'));},F);
   try{await wait(B(),()=>document.getElementById('cargoReason')?.dataset.code==='permitNeeded'&&!document.getElementById('cargoPermit').hidden,undefined,15000);}
   catch(err){const dg=await B().evaluate(()=>({code:document.getElementById('cargoReason')?.dataset.code,text:document.getElementById('cargoReason')?.textContent,permitHidden:document.getElementById('cargoPermit')?.hidden,
       src:[...document.querySelectorAll('#cargoSource option')].map(o=>o.value+':'+o.textContent.slice(0,30)),dst:[...document.querySelectorAll('#cargoTarget option')].map(o=>o.value+':'+o.textContent.slice(0,30)),
       sv:document.getElementById('cargoSource')?.value,tv:document.getElementById('cargoTarget')?.value}));console.log('TD1 TANI '+JSON.stringify(dg));throw err;}
   const g=await B().evaluate(()=>({reason:document.getElementById('cargoReason').textContent,legs:[...document.querySelectorAll('#cargoPermitLegs .row')].map(l=>l.textContent.trim()),dis:document.getElementById('cargoTransitAsk').disabled,
     cName:null,level:document.querySelector('.cargoEconWho')?.dataset.level}));
   assert.match(g.reason,/İki yön için ticari liman izni gerekli/);assert(g.legs.length>=1&&g.legs.every(t=>t.startsWith(F.cName)),'misafir bacakları yalnız C: '+JSON.stringify(g.legs));
   assert.equal(g.dis,true,'süre seçilmeden İSTE pasif');assert.equal(g.level,'pact','B, Z ekonomisini pakt düzeyinde görür');
   await B().locator('#cargoPermitTerm').selectOption('five');await sleep(300);await shot(B(),'td1-b-koridor');const etk0=(await hostTrade()).res.b.etk;
   await tap(B(),'#cargoTransitAsk');await wait(H(),eb=>(G.commerce.transit||[]).some(t=>t.by===eb&&t.st==='pending'),E.B,20000);
   const t=(await hostTrade()).transit.find(x=>x.by===E.B&&x.st==='pending');S.tx=t;S.etkB0=etk0;
   assert.equal(t.term,'five');assert.deepEqual(Object.keys(t.votes).map(Number),[E.C],'oy yalnız C');assert.equal((await hostTrade()).res.b.etk,etk0,'onaydan önce ödeme yok');
   await closeAll(B());await settle('td1');const card=await C().evaluate(id=>{UI.drawInbox();return (G.inbox||[]).some(n=>n.kind==='transit'||String(n.key||'').startsWith('mptransit:'));},t.id);
   M.td1={neg,host:{...host,stamp:undefined},guest:g,tx:t,cardC:card};console.log('TD1 '+JSON.stringify(M.td1).slice(0,700));
   assert.equal(card,true,'C gelen kutusunda transit talebi kartı');});

 await test('TD2 B hattı 4 s kesilir → aynı koltuk; talep aynen bekliyor; B mpEcon yalnız pakt ortağı Z, C mpEcon yok',async()=>{
   const t0=Date.now();await lanes.B.down();await sleep(700);const during=await B().evaluate(()=>MP1Join.cmd({kind:'researchMode',mode:'auto'}));await sleep(3300);await lanes.B.up();await back('B');
   await same('B','TD2');await syncCheck('TD2');const tr=await hostTrade(),eb=await econ(B()),ec=await econ(C());
   M.td2={backMs:Date.now()-t0,during,econB:eb.keys,econC:ec.keys,tx:tr.transit.find(x=>x.id===S.tx.id)};console.log('TD2 '+JSON.stringify(M.td2));
   assert.equal(during.ok,false,'kesikte komut yerelde reddedilir');assert.equal(M.td2.tx.st,'pending','talep bekliyor');
   assert(eb.keys.includes(F.zName),'B mpEcon Z: '+JSON.stringify(eb.keys));assert(!eb.keys.includes(F.cName),'B mpEcon C yok (paktsız)');
   assert.deepEqual(ec.keys,[],'C mpEcon yok: '+JSON.stringify(ec.keys));assert(!ec.shells.some(s=>s.res>0),'C aynasında yabancı stok yok');await trace('TD2',['B','C']);});

 await test('TD3 C 30 s kopar (host 10 gün) → döner; C oyu yanıt düşürülerek + aynı cid: tek commit, B tam bir kez 36 ◈, C → B ve C → Z 5 yıl',async()=>{
   const t0=Date.now();await lanes.C.down();await advance(10);const left=30000-(Date.now()-t0);if(left>0)await sleep(left);await lanes.C.up();await back('C');await same('C','TD3');await syncCheck('TD3-dönüş');
   const st0=(await hostTrade()).transit.find(x=>x.id===S.tx.id);assert.equal(st0.st,'pending','10 gün sonra talep hâlâ bekliyor');const etk0=(await hostTrade()).res.b.etk;
   let day=null;const rs=await dropResend('C',{kind:'transitVote',id:S.tx.id,yes:true},async()=>{await wait(H(),id=>G.commerce.transit.find(t=>t.id===id).st!=='pending',S.tx.id,20000);day=await H().evaluate(()=>G.day);},'TD3 C oyu');
   const again=await cmd('C',{kind:'transitVote',id:S.tx.id,yes:true});const tr=await hostTrade();const tx=tr.transit.find(x=>x.id===S.tx.id);
   M.td3={rs,again,tx,permits:tr.permits.c,etk:[etk0,tr.res.b.etk],day};console.log('TD3 '+JSON.stringify(M.td3));
   assert.equal(tx.st,'committed','talep onaylandı');assert.notEqual(again.status,'ok','ikinci oy reddedilir ('+again.code+')');
   assert.equal(Math.round((etk0-tr.res.b.etk)*100)/100,S.pre.total,'B tam bir kez '+S.pre.total+' ◈');
   for(const k of [E.B,F.z])assert.equal(Math.round(tr.permits.c[k]-day),1800,'C → '+k+' 5 yıl: '+JSON.stringify(tr.permits.c));
   assert(tr.info.cb.open&&!tr.info.cb.pact&&tr.info.cb.permit,'C limanı B\'ye bağımsız izinle açık');
   const q=await H().evaluate(([F,eb])=>Commerce.preview(G.emps[eb],G.emps[F.z],F.st,F.zp,0,0,30).code,[F,E.B]);assert.equal(q,'open','koridor artık açık');await settle('td3');});

 await test('TD4 B istasyon c1 → Z c9 fiziksel hediye kargosu (izinli C koridoru); B → C tek seferlik stratejik kargo teklifi bekler',async()=>{
   const g=await cmd('B',{kind:'gift',target:F.z,r:'min',v:20,source:F.st,port:F.zp});assert.equal(g.status,'ok','istasyon hediyesi ('+g.code+')');
   const tr=await hostTrade();const k=tr.contracts.filter(x=>x.gift&&x.a===E.B&&x.b===F.z);assert.equal(k.length,1,'tek hediye sözleşmesi');assert.deepEqual(k[0].legs[0].slice(2,4),[F.st,F.zp],'çıkış istasyon c1');S.gift=k[0].id;
   await toDay(([F,eb])=>(G.commerce.convoys||[]).some(v=>v.e===eb&&v.source===F.st&&v.r==='min'),40,'TD4 istasyondan yükleme');
   const v=(await hostTrade()).convoys.find(v=>v.c===S.gift);assert(v&&v.s===F.st&&v.loaded===20,'konvoy istasyondan 20 yükledi: '+JSON.stringify(v));S.giftConvoy=v.id;
   const of=await cmd('B',{kind:'offer',to:E.C,give:[{t:'cargo',r:F.rare,v:2}],want:[]});assert.equal(of.status,'ok','B → C stratejik kargo teklifi ('+of.code+')');
   S.offer=(await hostTrade()).offers.find(o=>o.from===E.B&&o.to===E.C).id;M.td4={gift:g,contract:k[0],convoy:v,offer:S.offer,stats:(await hostTrade()).stats};console.log('TD4 '+JSON.stringify(M.td4).slice(0,600));
   prep('B → C stratejik kargo teklifi (misafir offer komutu)','doğal',S.offer);await settle('td4');});

 await test('TD5 borsa: B süresiz aylık ilan + tek seferlik satış; C teklif; B son onayı yanıt düşürülerek + aynı cid → tek sözleşme, tek ilan ücreti, C tek ödeme',async()=>{
   const p1=await cmd('B',{kind:'board',op:'post',spec:{side:'sell',r:'ene',v:10,mode:'monthly',every:30,months:12,days:0,price:{r:'ala',v:10}}});assert.equal(p1.status,'ok','süresiz ilan ('+p1.code+')');
   const p2=await cmd('B',{kind:'board',op:'post',spec:{side:'sell',r:'min',v:30,mode:'once',days:60,price:{r:'etk',v:4}}});assert.equal(p2.status,'ok','tek seferlik ilan ('+p2.code+')');
   const tr0=await hostTrade();const forever=tr0.board.find(L=>L.forever&&L.by===E.B),once=tr0.board.find(L=>L.mode==='once'&&L.by===E.B&&L.st==='open');S.forever=forever.id;S.once=once.id;
   const bid=await cmd('C',{kind:'board',op:'bid',id:once.id,offer:null});assert.equal(bid.status,'ok','C teklif ('+bid.code+')');
   const tr1=await hostTrade();const L=tr1.board.find(x=>x.id===once.id),bidId=L.bids.find(x=>x.by===E.C).id;const r0={b:tr1.res.b.etk,c:tr1.res.c.etk};
   const fee=await H().evaluate(()=>Commerce.boardFee());
   const rs=await dropResend('B',{kind:'board',op:'accept',id:once.id,bid:bidId},()=>wait(H(),id=>Commerce.boardGet(id).st==='matched',once.id,20000),'TD5 B son onay');
   const again=await cmd('B',{kind:'board',op:'accept',id:once.id,bid:bidId});const tr2=await hostTrade();const L2=tr2.board.find(x=>x.id===once.id);
   const ks=tr2.contracts.filter(x=>x.borsa===once.id);S.boardContract=ks[0]&&ks[0].id;
   M.td5={fee,rs,again,listing:L2,contracts:ks,etk:{b:[r0.b,tr2.res.b.etk],c:[r0.c,tr2.res.c.etk]},forever:tr2.board.find(x=>x.id===S.forever)};console.log('TD5 '+JSON.stringify(M.td5).slice(0,800));
   assert.equal(L2.st,'matched');assert.equal(ks.length,1,'tek sözleşme');assert.equal(L2.paid,fee,'ilan ücreti kaydı');assert.notEqual(again.status,'ok','ikinci onay reddedilir ('+again.code+')');
   assert.equal(Math.round((r0.b-tr2.res.b.etk)*100)/100,fee-4,'B: −ücret +4 Etki, tam bir kez');assert.equal(Math.round((r0.c-tr2.res.c.etk)*100)/100,4,'C: −4 Etki tam bir kez');
   assert(M.td5.forever&&M.td5.forever.forever&&M.td5.forever.st==='open','süresiz ilan açık');await settle('td5');});

 await test('TD6 C sekmesi yenilenir (aynı profil yeni sekme) + B arka plan (CDP frozen → active, host 5 gün): aynı devlet, mpEcon B → Z, C yok',async()=>{
   const code=getCode();await C().close();await sleep(1500);const p=await ctx.C.newPage();p.on('pageerror',e=>errors.push('C(yeni sekme): '+e.message));pg.C=p;await p.addInitScript(TIMERS);
   await p.goto(origin.C+'/mp/play?code='+code);await wait(p,()=>window.MP1Join&&document.getElementById('jName'));if(await p.evaluate(()=>!MP1Join.ws))await tap(p,'[data-j="go"]');await ready(p,E.C);
   await p.evaluate(CANON+GUESTLIB);await O.frames(p);await same('C','TD6-sekme');await syncCheck('TD6-sekme');
   const cdp=await ctx.B.newCDPSession(B());let frozen=null;try{await cdp.send('Page.setWebLifecycleState',{state:'frozen'});frozen=true;}catch(e){frozen='hata: '+String(e.message).slice(0,100);}
   await advance(5);await sleep(3000);if(frozen===true)await cdp.send('Page.setWebLifecycleState',{state:'active'});await back('B');await syncCheck('TD6-ön plan');
   const eb=await econ(B()),ec=await econ(C());M.td6={frozen,econB:eb.keys,econC:ec.keys};console.log('TD6 '+JSON.stringify(M.td6));
   assert.equal(frozen,true,'CDP dondurma');assert(eb.keys.includes(F.zName));assert.deepEqual(ec.keys,[]);await trace('TD6',['B','C']);});

 await test('TD7 Save8 → H / B / C / relay kapanır → yeni relay → yeni oda (FARKLI kod); ticaret kayıtları birebir; dönüş; konvoylar tek teslim; eski stratejik teklif tek kabul',async()=>{
   await H().evaluate(()=>MP1Host.host.local({kind:'speed',value:0}));S.preTrade=await hostTrade();S.preText=await H().evaluate(()=>serialize());S.preSha=await H().evaluate(async()=>__sha(serialize()));
   await H().evaluate(()=>MP1Host.mp4.saveNow('manual'));await wait(H(),()=>MP1Host.lastSave&&MP1Host.lastSave.ok);S.postSha=await H().evaluate(async()=>__sha(serialize()));
   assert.equal(S.postSha,S.preSha,'kaydetmek Save8 baytlarını değiştirmez');
   const inFlight=S.preTrade.convoys.filter(v=>v.st!=='delivered'&&v.delivered<v.loaded);
   S.oldCode=getCode();for(const n of Object.keys(ctx))await ctx[n].close().catch(()=>{});for(const n of Object.keys(pg))delete pg[n];
   const pid1=metrics.relayPid1;await stopRelay();const pid2=await startRelay();assert.notEqual(pid1,pid2,'yeni relay süreci');
   const h=await open('H');await h.addInitScript(TIMERS);await h.goto(origin.H+'/');await wait(h,()=>typeof setupGame==='function'&&document.getElementById('mp1Btn'),undefined,60000);
   await tap(h,'#mp1Btn');await wait(h,()=>MP1Host.screen==='menu');await tap(h,'[data-m="saves"][data-mode="resume"]');await wait(h,()=>document.querySelector('#mp1 [data-save]'));
   await tap(h,'#mp1 [data-save] [data-m="resume"]');await wait(h,()=>document.getElementById('mp1Sheet'));await tap(h,'#mp1Sheet [data-m="sheetOk"]');
   await wait(h,()=>MP1Host.lobby&&MP1Host.lobby.phase==='resume',undefined,120000);const code1=await h.evaluate(()=>MP1Host.code);
   assert.notEqual(code1.replace(/-/g,''),S.oldCode.replace(/-/g,''),'yeni oda kodu farklı');setCode(code1);S.code=code1;
   await h.evaluate(CANON);await h.evaluate(HOSTLIB);await O.hostLog();
   S.loadTrade=await hostTrade();S.loadText=await H().evaluate(()=>serialize());S.loadSha=await H().evaluate(async()=>__sha(serialize()));
   await tap(h,'[data-m="resumeGo"]');await wait(h,()=>document.getElementById('mp1Sheet'));await tap(h,'#mp1Sheet [data-m="sheetOk"]');await wait(h,()=>MP1Host.started&&MP1Host.host.lobby.phase==='ingame',undefined,60000);
   await h.evaluate(()=>{const m=document.getElementById('modal');if(m&&!m.classList.contains('hidden'))UI.closeModal();MP1Host.host.local({kind:'speed',value:0});});
   const b=await open('B');await b.addInitScript(TIMERS);await b.goto(origin.B+'/');await wait(b,()=>document.getElementById('mp1Btn'),undefined,60000);await tap(b,'#mp1Btn');await tap(b,'[data-m="join"]');
   await b.waitForURL(u=>/\/mp\/play/.test(String(u)),{timeout:20000});await wait(b,()=>document.getElementById('jCode'));await b.fill('#jCode',code1);await tap(b,'[data-j="go"]');await ready(b,E.B);
   const c=await open('C');await c.addInitScript(TIMERS);await c.goto(origin.C+'/mp/play?code='+code1);await wait(c,()=>window.MP1Join&&document.getElementById('jName'));if(await c.evaluate(()=>!MP1Join.ws))await tap(c,'[data-j="go"]');await ready(c,E.C);
   for(const p of [b,c]){await p.evaluate(CANON+GUESTLIB);await O.frames(p);}await syncCheck('TD7-yeni oda');
   const strip=t=>({...t,day:undefined,rng:undefined,info:undefined});
   const eq={day:S.preTrade.day===S.loadTrade.day,rng:S.preTrade.rng===S.loadTrade.rng,sha:S.preSha===S.loadSha,trade:JSON.stringify(strip(S.preTrade))===JSON.stringify(strip(S.loadTrade))};
   if(!eq.sha){const A=JSON.parse(S.preText),Bv=JSON.parse(S.loadText),diffs=[];const walk=(a,b,p)=>{if(diffs.length>=400)return;if(JSON.stringify(a)===JSON.stringify(b))return;
       if(a&&b&&typeof a==='object'&&typeof b==='object'&&Array.isArray(a)===Array.isArray(b)){for(const k of new Set([...Object.keys(a),...Object.keys(b)]))walk(a[k],b[k],p+'.'+k);return;}diffs.push({p,a:JSON.stringify(a)?.slice(0,80),b:JSON.stringify(b)?.slice(0,80)});};walk(A,Bv,'$');
     const groups={};for(const d of diffs){const k=d.p.replace(/\.\d+(?=\.|$)/g,'.#');groups[k]=(groups[k]||0)+1;}eq.diff={count:diffs.length,groups};fs.writeFileSync(path.join(out,'td7-save8-gidis-donus-fark.json'),JSON.stringify({diffs:diffs.slice(0,60),groups},null,1));}
   const eb=await econ(b),ec=await econ(c);
   /* yoldaki konvoyların TEK teslimi + eski stratejik teklifin yeni odada tek kabulü */
   const r0=await hostTrade();const acc=await cmd('C',{kind:'respond',offer:S.offer,action:'accept'});const acc2=await cmd('C',{kind:'respond',offer:S.offer,action:'accept'});
   const r1=await hostTrade();assert.equal(acc.status,'ok','eski teklif yeni odada kabul ('+acc.code+')');assert.notEqual(acc2.status,'ok','ikinci kabul reddedilir');
   const nk=r1.contracts.filter(k=>k.a===E.B&&k.b===E.C&&k.once&&k.legs.some(l=>l[4]===F.rare));assert.equal(nk.length,1,'tek stratejik sözleşme');
   await toDay(([F,eb,ec])=>{const s=G.commerce.stats||{};return (s[F.z]?.received?.min||0)>=20&&(s[ec]?.received?.min||0)>=30&&(s[ec]?.received?.[F.rare]||0)>=2;},200,'TD7 teslimler');
   await advance(30);const r2=await hostTrade();
   M.td7={oldCode:S.oldCode,newCode:code1,relay:[pid1,pid2],eq,inFlight,econB:eb.keys,econC:ec.keys,accept:[acc,acc2],stats:[S.preTrade.stats,r0.stats,r2.stats],res:{pre:S.preTrade.res,after:r2.res},
     convoys:r2.convoys.filter(v=>[S.giftConvoy].includes(v.id)||v.c===S.boardContract||v.r===F.rare)};console.log('TD7 '+JSON.stringify({...M.td7,eq:{...eq,diff:eq.diff&&eq.diff.count}}).slice(0,1500));
   assert(eq.day&&eq.rng,'aynı gün ve RNG');assert(eq.trade,'ticaret kayıtları birebir');assert(inFlight.length>=1,'kayıtta yolda konvoy vardı');
   assert(eb.keys.includes(F.zName),'yeni odada B mpEcon Z');assert.deepEqual(ec.keys,[],'yeni odada C mpEcon yok');
   const dz=r2.stats.zMinRecv-S.preTrade.stats.zMinRecv,dc=r2.stats.cMinRecv-S.preTrade.stats.cMinRecv,dn=r2.stats.cNulRecv-S.preTrade.stats.cNulRecv;
   assert.equal(r2.stats.zMinRecv,20,'Z istasyon hediyesini tam bir kez aldı ('+r2.stats.zMinRecv+')');assert.equal(r2.stats.cMinRecv,30,'C borsa kargosunu tam bir kez aldı ('+r2.stats.cMinRecv+')');
   assert.equal(r2.stats.cNulRecv,2,'C 2 Nulllit tam bir kez');assert.equal(r2.res.c.nul-S.preTrade.res.c.nul,2,'C Nulllit stoğu +2');assert.equal(S.preTrade.res.b.nul-r2.res.b.nul,2,'B Nulllit stoğu −2');
   M.td7.deltas={dz,dc,dn};await syncCheck('TD7-teslim');await trace('TD7',['B','C']);});

 await test('TD8 yeni odada B formu AÇIKKEN host B–Z paktını bozar → B hücreleri ≤5 sn ?; Z limanı süresiz bağımsız izinle açık; C izni geri alır; süresiz ilan aynen',async()=>{
   await closeAll(B());const zB=await localId(B(),F.zName);await B().evaluate(z=>{CommerceUI.ports={partner:z,source:null,target:null,how:'list'};UI.act('commerceNew',z);},zB);
   await wait(B(),()=>!!document.querySelector('#cargoEcon td[data-k]')&&document.querySelector('.cargoEconWho')?.dataset.level==='pact',undefined,10000);
   const t0=Date.now();await H().evaluate(([b,z])=>{breakPact(G.emps[b],G.emps[z]);MP1Host.host.publish();},[E.B,F.z]);
   await wait(B(),()=>{const t=[...document.querySelectorAll('#cargoEcon td[data-k]')];return t.length>=10&&t.every(td=>td.textContent==='?')&&!Object.keys(G.p.mpEcon||{}).length;},undefined,5000);const ms=Date.now()-t0;
   await shot(B(),'td8-b-pakt-bitti');await closeAll(B());const tr=await hostTrade();
   const rv=await cmd('C',{kind:'revokePortTransit',target:E.B});const tr2=await hostTrade();
   M.td8={ms,zb:tr.info.zb,revoke:rv,permitsC:tr2.permits.c,forever:tr2.board.find(x=>x.id===S.forever)};console.log('TD8 '+JSON.stringify(M.td8));
   assert(tr.info.zb.open&&!tr.info.zb.pact&&tr.info.zb.permit,'Z limanı B\'ye bağımsız süresiz izinle açık: '+JSON.stringify(tr.info.zb));
   assert.equal(rv.status,'ok','C izni geri alır ('+rv.code+')');assert(!(E.B in tr2.permits.c),'C → B izni kalktı');assert(F.z in tr2.permits.c||String(F.z) in tr2.permits.c,'C → Z izni duruyor');
   assert(M.td8.forever&&M.td8.forever.forever&&M.td8.forever.st==='open','süresiz ilan yeni odada açık');await syncCheck('TD8');flush('td.json');});
 fs.writeFileSync(path.join(out,'td.json'),JSON.stringify({td:M,dk:D},null,1));};
