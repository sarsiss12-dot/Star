'use strict';
/* TİCARET-ACİL-EKSİKLER.0 — TE senaryosu (MP8_SCEN=TE): host (844×390) + B (800×360) + C (915×412), ayrı Chromium, gerçek STARS misafir arayüzü,
   yerel relay + TLS vekili + oyuncu başına kesilebilir hat; fiziksel cihaz / internet / Render DEĞİL. Varsayılan 100 sistem / 9 AI (MP8_TE500=1 → 500 / 16).
   TE0 fikstür (SENTETİK, host motoru): B ↔ AI Z karşılıklı ticaret paktı; B–C ve C–Z paktsız; üçü arasında temas, istihbarat 2 (ekonomi için yetmez).
       B'nin başkente komşu boş sistemde kendi Ticaret İstasyonu (built.tic_ist); C'ye B'nin gördüğü limanlı koloni; Z ve C'de özel materyal stoğu.
   TE1 B gerçek formu (UI.act commerceNew) Z'ye: stok / aylık tablosu pakt hakkıyla HOST'un gerçek değerleri; B aynasında mpEcon yalnız Z.
       C: aynada hiç mpEcon yok, B'ye formunda bütün ortak hücreleri '?'; C aynasında B ve Z kabuklarının res'i sıfır (gizli değer yok).
   TE2 host pakt feshi (B–Z) B'nin formu AÇIKKEN: B'de ortak hücreler ≤5 sn '?' (pencere aynayı bekletse de), mpEcon'da Z yok; C'de değişiklik yok.
   TE3 B–C paktı (host makePact) → B formunda çıkış listesinde istasyon; gerçek dokunuşla TEKLİF ET → host'ta C'ye bekleyen teklif, giden bacak
       çıkışı istasyon. C gerçek protokol `respond` kabul → tek sözleşme; konvoy istasyondan.
   TE4 ham komutlar: C, B'nin istasyonundan hediye; B yıkılmış istasyondan hediye; B metin kimlik; → hepsi red, host Save8 aynı. Sonra B
       geçerli istasyon hediyesi → tek hediye sözleşmesi + konvoy istasyondan. */
const assert=require('assert/strict');
module.exports=async X=>{const {test,pg,metrics,sleep,shot,wait,tap,settle}=X;
 const M=metrics.te={};const H=pg.H,B=pg.B,C=pg.C;
 const EB=await B.evaluate(()=>MP1Join.empireId),EC=await C.evaluate(()=>MP1Join.empireId);M.E={B:EB,C:EC};
 const closeAll=p=>p.evaluate(()=>{for(let i=0;i<6&&!document.getElementById('modal').classList.contains('hidden');i++){try{UI.closeModal();}catch{break;}}try{UI.act('closeDiplo');}catch{}});
 const hostSave=()=>H.evaluate(async()=>__sha(serialize()));
 const hostC=()=>H.evaluate(()=>({n:(G.commerce?.contracts||[]).length,list:(G.commerce?.contracts||[]).map(c=>({id:c.id,a:c.a,b:c.b,gift:!!c.gift,once:!!c.once,legs:c.legs.map(l=>[l.e,l.source,l.target,l.r,l.v])})),
   conv:(G.commerce?.convoys||[]).map(v=>({c:v.contract,e:v.e,s:v.source,t:v.target,st:v.status})),pend:MP1Host.host.dip.offers.filter(o=>o.status==='pending').map(o=>({id:o.id,from:o.from,to:o.to,give:o.give,want:o.want}))}));
 /* misafir: host kimliği → misafirin yerel kimliği (π; kendi devleti 0) — ad üzerinden */
 const localId=(p,name)=>p.evaluate(n=>G.emps.findIndex(e=>e&&e.name===n),name);
 const cmdRes=async(p,c)=>{const r=await p.evaluate(c=>MP1Join.cmd(c),c);return (await wait(p,cid=>{const x=MP1Join.results.find(r=>r.cid===cid);return x?{status:x.status,code:x.code||null,detail:x.detail||null}:null;},r.cid,20000)).jsonValue();};
 const F={};
 await test('TE0 fikstür (sentetik, host motoru): B–Z pakt, B istasyonu, C limanı, özel materyal stoğu',async()=>{
   await H.evaluate(()=>MP1Host.host.local({kind:'speed',value:0}));
   Object.assign(F,await H.evaluate(([eb,ec])=>{const b=G.emps[eb],c=G.emps[ec];
     const link=T=>{for(const x of T)for(const y of T)if(x!==y){for(const k of ['contact','rel','intel','war','pact','mem','ally','embargo'])x[k]=x[k]||{};x.contact[y.id]=true;x.rel[y.id]=90;x.intel[y.id]=2;delete x.war[y.id];delete x.ally[y.id];delete x.embargo[y.id];x.pact[y.id]=false;}};
     /* Z: ticaret paktı motorca gerçekten hak açan AI (ör. tohum 11'de devlet 3 yalıtımcı: pakt ticareti açmaz — doğru davranış) */
     const pr=(o,x)=>typeof Commerce.pactRight==='function'?Commerce.pactRight(o,x):!!o.pact?.[x.id]&&!!x.pact?.[o.id]&&!tradeBlocked(o,x);   /* K0'da pactRight yok: aynı kapı */
     let z=null;for(const o of G.emps){if(!o.ai||o.dead||o.wild||o.crisisSide||o.id===eb||o.id===ec)continue;link([b,c,o]);makePact(b,o);if(pr(o,b)&&pr(b,o)){z=o;break;}breakPact(b,o);o.pact[b.id]=b.pact[o.id]=false;}
     if(!z)throw Error('pakt hakkı açılan AI yok');const T=[b,c,z];
     const home=b.home,depth={[home]:0},q=[home];for(const id of q)for(const n of G.sys[id].lanes)if(depth[n]===undefined){depth[n]=depth[id]+1;q.push(n);}
     const free=id=>{const s=G.sys[id];return s.planets.length&&s.planets.every(p=>!p.col&&p.owner<0)&&s.owner<0&&!s.nest&&!(s.cr>0)&&!s.ruin&&!(s.built&&Object.keys(s.built).length);};
     const st=q.find(id=>depth[id]===1&&free(id));if(st===undefined)throw Error('B için boş komşu yok');G.sys[st].built=G.sys[st].built||{};G.sys[st].built.tic_ist=eb;
     for(const id of q.filter(id=>depth[id]<=5))for(const x of [eb,ec])for(const k of ['seen','surv'])if(!G.sys[id][k].includes(x))G.sys[id][k].push(x);
     if(typeof updateVision==='function')updateVision();const V=humanVisionContext(b).visible;
     const t1=q.find(id=>depth[id]>=2&&depth[id]<=3&&free(id)&&id!==st&&V.has(id));if(t1===undefined)throw Error('B\'nin gördüğü boş sistem yok');
     const sy=G.sys[t1],pl=sy.planets[0];doColonize(c,sy,pl);pl.col.b.liman=1;pl.col.pop=200;delete pl.col.shock;
     const hc=G.sys[home].planets.find(p=>p.col&&p.owner===eb).col;hc.b.liman=Math.max(1,hc.b.liman||0);hc.pop=Math.max(hc.pop,200);
     const rare=STRATEGIC_IDS[0];for(const e of T){for(const k of ['min','ene','ala','yiy','tuk'])e.res[k]=Math.max(e.res[k]||0,3000);e.res.etk=Math.max(e.res.etk||0,800);e.techs.t_lojistik=1;recalcMods(e);}
     z.res.min=4321;c.res.min=1234;z.res[rare]=7;c.res[rare]=5;if(typeof updateVision==='function')updateVision();
     return {z:z.id,zName:z.name,bName:b.name,cName:c.name,home,st,t1,rare,strategic:!!G.cfg.strategic,depth:[depth[st],depth[t1]]};},[EB,EC]));
   await settle('te0');await sleep(1500);M.F=F;console.log('TE0 '+JSON.stringify(F));});

 await test('TE1 B formu Z\'ye: pakt hakkıyla host gerçek değerleri; C aynasında ekonomi yok, B formu ?',async()=>{
   await closeAll(B);await closeAll(C);
   const zB=await localId(B,F.zName);await B.evaluate(z=>UI.act('commerceNew',z),zB);await wait(B,()=>!!document.getElementById('cargoEcon')&&!!document.querySelector('#cargoEcon td[data-k]'),undefined,10000);
   const real=await H.evaluate(z=>({min:Math.round(G.emps[z].res.min),ene:Math.round(G.emps[z].res.ene)}),F.z);
   const b=await B.evaluate(z=>({level:document.querySelector('.cargoEconWho')?.dataset.level,min:document.querySelector('#cargoEcon tr[data-r="min"] td[data-k="ps"]')?.textContent,
     keys:Object.keys(G.p.mpEcon||{}).map(Number),z,rare:[...document.querySelectorAll('.cargoEconRare [data-rare]')].map(d=>d.textContent.split('|')[1]||'').slice(0,2)}),zB);
   await shot(B,'te1-b-form-z');
   const cB=await localId(C,F.bName);await C.evaluate(b=>UI.act('commerceNew',b),cB);await wait(C,()=>!!document.querySelector('#cargoEcon td[data-k]'),undefined,10000);
   const c=await C.evaluate(([b,zn])=>{const z=G.emps.findIndex(e=>e&&e.name===zn);return {mp:G.p.mpEcon||null,cells:[...document.querySelectorAll('#cargoEcon td[data-k]')].map(td=>td.textContent),
     bres:Object.values(G.emps[b].res||{}).filter(v=>v!==0).length,zres:z>=0?Object.values(G.emps[z].res||{}).filter(v=>v!==0).length:null};},[cB,F.zName]);
   await shot(C,'te1-c-form-b');M.te1={b,real,c};console.log('TE1 '+JSON.stringify(M.te1).slice(0,600));
   assert.equal(b.level,'pact');assert.equal(b.min.replace(/\D/g,''),String(real.min),'B, Z stoğunu host değeriyle görür');assert.deepEqual(b.keys,[zB],'B aynasında yalnız Z');
   if(F.strategic)assert.ok(b.rare.every(x=>/depoda (var|yok)/.test(x)),'pakt: özel materyal var / yok, miktar yok: '+JSON.stringify(b.rare));
   assert.equal(c.mp,null,'C aynasında ekonomi görünümü yok');assert.ok(c.cells.length>=10&&c.cells.every(x=>x==='?'),'C formunda ?');
   assert.equal(c.bres,0,'B kabuğu res sıfır');assert.ok(c.zres===null||c.zres===0,'Z kabuğu res sıfır');
   const raw=await C.evaluate(()=>JSON.stringify(MP6Stars.S.mirror||{}));assert.ok(!raw.includes('mpEcon'),'C ham aynasında mpEcon yok');
   await closeAll(C);});

 await test('TE2 host pakt feshi B formu AÇIKKEN: B ortak hücreleri ≤5 sn ?, mpEcon temiz',async()=>{
   const open=await B.evaluate(()=>!!document.getElementById('cargoEcon'));assert.ok(open,'B formu açık');
   /* settle() bütün pencereleri kapatır: burada kullanılmaz; host yayını tetiklenir, misafir formu AÇIK kalır (ayna bekletilir) */
   const t0=Date.now();await H.evaluate(([b,z])=>{breakPact(G.emps[b],G.emps[z]);MP1Host.host.publish();},[EB,F.z]);
   await wait(B,()=>{const t=[...document.querySelectorAll('#cargoEcon td[data-k]')];return t.length>=10&&t.every(td=>td.textContent==='?')&&!Object.keys(G.p.mpEcon||{}).length;},undefined,5000);
   const ms=Date.now()-t0;const r=await B.evaluate(()=>({open:!!document.getElementById('cargoEcon'),held:MP6Stars.S.stats.held|0,builtRev:MP6Stars.S.appliedRev??null,rev:MP6Stars.S.rev,who:document.querySelector('.cargoEconWho')?.dataset.level,live:MP6Stars.S.stats.liveEcon|0,raw:JSON.stringify(MP6Stars.S.mirror?.emps?.[0]?.mpEcon||null)}));
   await shot(B,'te2-b-pakt-bitti');M.te2={ms,...r};console.log('TE2 '+JSON.stringify(M.te2));
   assert.ok(r.open,'form açık kaldı');assert.equal(r.who,'none');assert.equal(r.raw,'null');await closeAll(B);});

 await test('TE3 B–C paktı → B gerçek formu: istasyon çıkışı, TEKLİF ET → host bekleyen teklif; C kabul → konvoy istasyondan',async()=>{
   await H.evaluate(([b,c])=>makePact(G.emps[b],G.emps[c]),[EB,EC]);await settle('te3');await sleep(1200);
   const cB=await localId(B,F.cName);await closeAll(B);await B.evaluate(c=>{CommerceUI.ports={partner:c,source:null,target:null,how:'list'};UI.act('commerceNew',c);},cB);
   await wait(B,()=>!!document.querySelector('#cargoEcon td[data-k]'),undefined,10000);
   const f=await B.evaluate(()=>({src:[...document.querySelectorAll('#cargoSource option')].map(o=>({v:+o.value,t:o.textContent})),dst:[...document.querySelectorAll('#cargoTarget option')].map(o=>+o.value),level:document.querySelector('.cargoEconWho')?.dataset.level}));
   const so=f.src.find(o=>o.v===F.st);assert.ok(so&&/istasyon/.test(so.t),'istasyon seçeneği: '+JSON.stringify(f.src));assert.ok(f.dst.includes(F.t1),'C limanı');assert.equal(f.level,'pact');
   await B.evaluate(F=>{const s=document.getElementById('cargoSource');s.value=String(F.st);s.dispatchEvent(new Event('change'));const t=document.getElementById('cargoTarget');t.value=String(F.t1);t.dispatchEvent(new Event('change'));
     document.getElementById('cargoGiveN').value='9';document.getElementById('cargoWantN').value='2';document.getElementById('cargoEvery').value='30';document.getElementById('cargoMonths').value='3';},F);
   await sleep(600);await shot(B,'te3-b-form-c');const c0=await hostC();await tap(B,'#modal [data-a="commercePropose"]');
   await wait(H,n=>MP1Host.host.dip.offers.filter(o=>o.status==='pending').length>n,c0.pend.length,20000);const c1=await hostC();
   const of=c1.pend.find(o=>o.from===EB&&o.to===EC);assert.ok(of,'bekleyen teklif');assert.equal(of.give[0].source,F.st,'giden bacak istasyondan: '+JSON.stringify(of.give));assert.equal(of.give[0].target,F.t1);
   await settle('te3b');const rep=await cmdRes(C,{kind:'respond',offer:of.id,action:'accept'});assert.equal(rep.status,'ok','kabul: '+JSON.stringify(rep));await sleep(800);
   const c2=await hostC();const k=c2.list.filter(c=>!c.once&&!c.gift&&c.a===EB&&c.b===EC);assert.equal(k.length,1,'tek sözleşme');
   assert.deepEqual(k[0].legs.find(l=>l[0]===EB).slice(1,3),[F.st,F.t1]);
   await H.evaluate(()=>{for(let i=0;i<40;i++){G.day+=1;Commerce.tick(1);}});const cv=(await hostC()).conv.filter(v=>v.c===k[0].id);M.te3={offer:of,contract:k[0],conv:cv};
   assert.ok(cv.some(v=>v.e===EB&&v.s===F.st),'konvoy istasyondan: '+JSON.stringify(cv));await closeAll(B);});

 await test('TE4 ham komutlar: başkasının / yıkılmış istasyonu, metin kimlik → red, Save8 aynı; geçerli istasyon hediyesi → konvoy',async()=>{
   /* TİCARET-SAHA-MP-TAMAMLAMA.0 Kapı A: tanı HOST'ta. snap(l): host serialize() kopyası (window.__te4[l]) + SHA + RNG + gün + hız + dünya rev + döngü sayaçları.
      a0→a1: komutsuz 600 ms (A/A, host aynı döngüsüyle açık); her komut için hemen önce / hemen sonra; aynı cid tekrarı; sonunda +600 ms.
      Farkta alan düzeyinde yol listesi (diff). Asıl iddia değişmedi (s0 → +600 ms sonu aynı); tanı salt okunur (serialize + SHA). */
   await settle('te4');
   const snap=l=>H.evaluate(async l=>{const t=serialize();(window.__te4||={})[l]=t;const A=MP1Host;return {l,sha:await __sha(t),len:t.length,day:G.day,speed:G.speed,rng:typeof RND_STATE!=='undefined'?RND_STATE:null,
     wrev:A.host.state.worldRevision,pub:A.publishes|0,loopErr:A.loopErrors|0,lastErr:A.loopErr?A.loopErr.part+':'+A.loopErr.msg:null,month:Math.floor(G.day/30),modal:!document.getElementById('modal').classList.contains('hidden'),t:Date.now()};},l);
   const diff=(a,b)=>H.evaluate(([a,b])=>{const x0=JSON.parse(window.__te4[a]),y0=JSON.parse(window.__te4[b]),out=[];
     const walk=(x,y,p,d)=>{if(out.length>=60)return;if(JSON.stringify(x)===JSON.stringify(y))return;if(d>=7||typeof x!=='object'||typeof y!=='object'||!x||!y){out.push(p+': '+JSON.stringify(x)?.slice(0,160)+' → '+JSON.stringify(y)?.slice(0,160));return;}
       for(const k of new Set([...Object.keys(x),...Object.keys(y)]))walk(x[k],y[k],p+'.'+k,d+1);};walk(x0,y0,'',0);return out;},[a,b]);
   const okKeys=/^\.emps\.\d+\.(_powAt|_pressAt): /;
   const D=M.te4diag={snaps:[],diffs:{},cmds:[]};const take=async l=>{const r=await snap(l);D.snaps.push(r);return r;};
   /* Komutsuz gözlem (Kapı A kökü): host duraklatılmış (hız 0, oyun günü / RNG / dünya rev sabit) ama STARS arayüzü 2,2 sn'de bir UI.refresh yapar;
      kenar çubuğu p_sistem → jointPanel → jointView → aiView → explorationContext → borderPressure / totalPower, TE3'te gün ilerletilip eskiyen günlük
      güç önbelleğinin DAMGASINI (_powAt / _pressAt — Save8'e girer) yeniden yazar. PR #105 TE500 ilk FAIL'i (6a802c67 → 0202bb3e) bu pencereye denk geldi.
      Gözlem: totalPower yeniden hesaplamasının çağrı yığını (yalnız ölçüm sarmalayıcısı; değer ve dünya aynı) + ardışık 2,6 sn'lik anlık görüntüler
      iki kez eşit olana dek (en çok 5). Fark yalnız _powAt / _pressAt damgası ve _powC / _press DEĞERLERİ aynı olmalı; gün / RNG / rev sabit.
      Ancak bundan sonra her ret komutu TAM Save8 eşitliğiyle ölçülür (gevşetme yok). */
   await H.evaluate(()=>{Error.stackTraceLimit=40;window.__te4stk={};const tp=window.__te4tp||totalPower;window.__te4tp=tp;window.totalPower=function(e){if(e&&e._powAt!==G.day){const k=(new Error().stack||'').split('\n').slice(2,14).map(x=>x.trim().replace(/^at /,'').replace(/\s*\(?https?:\/\/[^/]+\/(.*?):\d+\)?$/,' $1')).join(' < ');window.__te4stk[k]=(window.__te4stk[k]||0)+1;}return tp.apply(this,arguments);};});
   /* Kontrollü kök deneyi (deterministik): TE3'teki gibi host günü bir gün ilerlet (güç önbelleği eskir; kimse totalPower çağırmaz),
      sonra arayüzün kendi periyodik çağrısını (UI.refresh, kenar çubuğu) bir kez el ile çalıştır. Fark = arayüz yolunun Save8 yazımı. */
   await H.evaluate(()=>{MP1Host.host.local({kind:'speed',value:0});G.day+=1;Commerce.tick(1);});
   const k0=await take('k0');await H.evaluate(()=>{UI.cur='sistem';UI.refresh();});const k1=await take('k1');D.root={ui:k1.sha!==k0.sha,diff:k1.sha!==k0.sha?await diff('k0','k1'):[],day:[k0.day,k1.day],rng:[k0.rng,k1.rng]};
   console.log('TE4 KÖK '+JSON.stringify({ui:D.root.ui,n:D.root.diff.length,keys:[...new Set(D.root.diff.map(x=>x.replace(/^\.emps\.\d+\./,'').split(':')[0]))],stacks:await H.evaluate(()=>window.__te4stk)}));
   const legacy=process.env.MP8_TE4_K0==='1';
   assert.ok(D.root.day[0]===D.root.day[1]&&D.root.rng[0]===D.root.rng[1],'gün / RNG aynı');
   if(legacy){
     assert.equal(D.root.ui,true,'K0 negatif kontrol: arayüz Save8 damgasını yazar');
     assert.ok(D.root.diff.length>0&&D.root.diff.every(x=>okKeys.test(x)),'K0 yalnız güç önbelleği damgası yazar');
   }else{
     assert.equal(D.root.ui,false,'eskimiş güç önbelleğinde arayüz yenilemesi Save8 yazmaz');
     assert.deepEqual(D.root.diff,[]);
   }
   await settle('te4k');
   let a0=await take('a0'),prev=a0,stable=0;D.warm=[];
   for(let i=1;i<=5&&stable<1;i++){await sleep(2600);const cur=await take('w'+i);if(cur.sha===prev.sha)stable++;else{const df=await diff(prev.l,cur.l);D.diffs[prev.l+'>'+cur.l]=df;D.warm.push(df);}prev=cur;}
   const stk=await H.evaluate(()=>{const r=window.__te4stk;window.totalPower=window.__te4tp;return r;});D.powerStacks=stk;
   const a1=prev;
   assert.equal(stable,1,'komutsuz host Save8 durağanlaşmadı: '+JSON.stringify(D.warm).slice(0,600));
   if(legacy)assert.ok(D.warm.flat().every(x=>okKeys.test(x)),'K0 komutsuz fark yalnız güç önbelleği damgası');
   else assert.deepEqual(D.warm,[],'komutsuz host Save8 yazmaz');
   assert.ok(D.snaps.filter(x=>x.l==='a0'||x.l[0]==='w').every(x=>x.day===a0.day&&x.rng===a0.rng&&x.wrev===a0.wrev&&x.speed===0),'gözlemde oyun günü / RNG / dünya rev sabit');
   await H.evaluate(l=>{window.__te4save=window.__te4[l];},a1.l);const s0=a1.sha,c0=await hostC();const rows=[];
   const raw=[[C,{kind:'gift',target:EB,r:'ene',v:20,source:F.st,port:F.home}],[B,{kind:'gift',target:EC,r:'ene',v:20,source:String(F.st),port:F.t1}],[B,{kind:'gift',target:EC,r:'ene',v:20,source:F.st,port:F.st}]];
   for(let i=0;i<raw.length;i++){const [p,c]=raw[i];const b0=await take('c'+i+'b');
     const sent=await p.evaluate(c=>MP1Join.cmd(c),c);const rep=await (await wait(p,cid=>{const x=MP1Join.results.find(r=>r.cid===cid);return x?{status:x.status,code:x.code||null,detail:x.detail||null}:null;},sent.cid,20000)).jsonValue();
     const b1=await take('c'+i+'a');if(b1.sha!==b0.sha)D.diffs['c'+i]=await diff('c'+i+'b','c'+i+'a');
     /* aynı cid tekrarı (J.cmd(cmd,cid0)): host sonuç önbelleği ikinci kaydı engeller; dünya yine aynı */
     const dup=await p.evaluate(([c,cid])=>MP1Join.cmd(c,cid),[c,sent.cid]);await sleep(150);const b2=await take('c'+i+'d');if(b2.sha!==b1.sha)D.diffs['c'+i+'dup']=await diff('c'+i+'a','c'+i+'d');
     D.cmds.push({i,c,cid:sent.cid,rep,dupOk:!!dup.ok,same:b1.sha===b0.sha&&b1.rng===b0.rng,dupSame:b2.sha===b1.sha&&b2.rng===b1.rng});rows.push({c,rep});assert.notEqual(rep.status,'ok','kabul edildi: '+JSON.stringify(c));}
   await sleep(600);const z=await take('z');const s0b=z.sha;if(s0b!==s0){D.diffs[a1.l+'>z']=await diff(a1.l,'z');M.te4diff=D.diffs[a1.l+'>z'];console.log('TE4 SAVE8 FARK '+JSON.stringify(M.te4diff));}
   console.log('TE4 TANI '+JSON.stringify({powerStacks:D.powerStacks,snaps:D.snaps.map(x=>({...x,sha:x.sha.slice(0,10)})),diffs:D.diffs,cmds:D.cmds.map(x=>({i:x.i,code:x.rep&&x.rep.code,same:x.same,dupSame:x.dupSame}))}));
   for(const x of D.cmds){
     assert.equal(x.same,true,'ret komutu '+x.i+' host Save8 / RNG değiştirmedi: '+JSON.stringify(D.diffs['c'+x.i]||[]));
     assert.equal(x.dupSame,true,'aynı cid tekrarı host Save8 / RNG değiştirmedi: '+JSON.stringify(D.diffs['c'+x.i+'dup']||[]));
   }
   assert.equal(s0b,s0,'host Save8 aynı');assert.equal((await hostC()).n,c0.n);
   await H.evaluate(st=>{delete G.sys[st].built.tic_ist;},F.st);await settle('te4b');const s1=await hostSave();
   const gone=await cmdRes(B,{kind:'gift',target:EC,r:'ene',v:20,source:F.st,port:F.t1});rows.push({gone});assert.notEqual(gone.status,'ok','yıkılmış istasyon');
   await sleep(500);assert.equal(await hostSave(),s1,'yıkılmış: Save8 aynı');
   await H.evaluate(([st,eb])=>{G.sys[st].built.tic_ist=eb;},[F.st,EB]);await settle('te4c');
   const ok=await cmdRes(B,{kind:'gift',target:EC,r:'ene',v:20,source:F.st,port:F.t1});assert.equal(ok.status,'ok',JSON.stringify(ok));await sleep(600);
   const c1=await hostC();const g=c1.list.filter(c=>c.gift&&c.a===EB);assert.equal(g.length,1);assert.deepEqual(g[0].legs.map(l=>l.slice(0,3)),[[EB,F.st,F.t1]]);
   await H.evaluate(()=>{G.day+=3;Commerce.tick(3);});const cv=(await hostC()).conv.filter(v=>v.c===g[0].id);M.te4={rows,gift:g[0],conv:cv};
   assert.ok(cv.length===1&&cv[0].s===F.st,'konvoy istasyondan: '+JSON.stringify(cv));});

 if(process.env.MP8_MATERIAL_V2==='1')await test('TE5 özel materyal · B arayüzünden C’ye gerçek hediye ve tek varış',async()=>{
   await closeAll(B);
   await H.evaluate(([eb,ec])=>{G.emps[eb].res.qcr=6;G.emps[ec].res.qcr=0;},[EB,EC]);await settle('mat-prefix');
   const cLocal=await localId(B,F.cName);
   await B.evaluate(({cLocal,st,t1})=>{UI._giftPorts={to:cLocal,source:st,target:t1};UI.giftMenu(cLocal);},{cLocal,st:F.st,t1:F.t1});
   await tap(B,'#giftRare summary');await B.locator('#giftRareRes').selectOption('qcr');await B.locator('#giftRareN').selectOption('3');
   await tap(B,'#giftRareSend');
   await wait(H,()=>G.commerce.contracts.some(c=>c.giftDo&&c.legs[0].r==='qcr'));
   M.te5=await H.evaluate(([eb,ec])=>{
     const c=G.commerce.contracts.find(c=>c.giftDo&&c.legs[0].r==='qcr'),before=G.emps[ec].res.qcr||0;
     for(let i=0;i<160&&!c.delivered.qcr;i++){G.day+=1;Commerce.tick(1);}
     const serial=serialize(),pack=MP1Host.host.snapshot(),ship=G.commerce.convoys.find(v=>v.contract===c.id);
     return {before,from:G.emps[eb].res.qcr,to:G.emps[ec].res.qcr,receipts:G.commerce.convoys.filter(v=>v.contract===c.id&&v.receipt).length,
       duplicate:Commerce.finish(ship,'delivered','tekrar'),save:pack.ok&&pack.pkg.save8===serial};
   },[EB,EC]);await settle('mat-delivered');
   await wait(C,()=>G.p.res.qcr===3);await wait(B,()=>G.p.res.qcr===3);
   const foreign=await C.evaluate(b=>G.emps.find(e=>e.name===b)?.res.qcr,F.bName);
   assert.deepEqual(M.te5,{before:0,from:3,to:3,receipts:1,duplicate:false,save:true});
   assert.equal(foreign,undefined);console.log('TE5 '+JSON.stringify(M.te5));
 });
};
