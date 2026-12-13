'use strict';
/* FED-HARITA-TICARET-UX.0 (Paket 2) — gerçek Chromium kabulü.
   FHT_STAGE=A   : 32 + 33 — federasyon ASKERÎ sekmesi adları ve yerleşimi (800×360, 844×390, 915×412 dokunma; 1280×720 fare/klavye),
                   sağ panel açık/kapalı, uzun ad, bir devlette birden çok öneri, pasif düğme, uzun basma yardımı, kaydırma,
                   gerçek dokunuşla ortak saldırı önerisi (aktif karar) ve diğer alt sekmelerde yatay taşma yok.
   FHT_STAGE=A35 : 35 — uzun basma / klavye yardımı: ortak filo (aktif + pasif), dış federasyon daveti (Savaş Merkezi, aktif + pasif),
                   temsil (anayasa oy rejimi), arşiv pusulası, bir aktif karar; yardım yalnız bilgi, ekran içinde, durum değişmez;
                   normal dokunuş / Enter eylemi ayrı ve çalışır. 800×360, 844×390 dokunma; 1280×720 fare + klavye.
   FHT_STAGE=B34 : 34 — orta ölçek bilinen materyal simgeleri: yakın / orta / uzak eşikleri, bilgi sınırı (sahiplik / yüzey araştırması,
                   sensör dışı kalıcı), katman anahtarı ve oyun ayarı, 7 tür + çoklu yatak + çakışma, DPR 1/2, Save8/RNG eşitliği;
                   100 / 500 sistem yoğun simge fikstüründe kare süresi aday ↔ K0 (STARS_CONTROL_ROOT, aynı tarayıcıda ABBA).
   STARS_ROOT=<kök> başka kökü (K0) aynı testle koşar; STARS_OUTPUT ekran görüntüsü ve ölçüm dizini.
   Chromium: STARS_CHROMIUM_PATH (yoksa /opt/pw-browsers/chromium). Sıralı çalıştırın. */
const assert=require('node:assert/strict');
const fs=require('node:fs/promises');
const path=require('node:path');
const {createServer}=require('node:http');
const {chromium}=require('playwright');

const root=path.resolve(process.env.STARS_ROOT||path.join(__dirname,'..'));
const out=path.resolve(process.env.STARS_OUTPUT||'/tmp/stars-fht-ux0');
const stage=process.env.FHT_STAGE||'A';
const server=createServer(async(req,res)=>{
 const url=new URL(req.url,'http://localhost');
 const file=path.resolve(root,'.'+(url.pathname==='/'?'/index.html':url.pathname));
 if(!file.startsWith(root+path.sep))return res.writeHead(403).end();
 const types={'.html':'text/html','.js':'text/javascript','.css':'text/css','.json':'application/json'};
 try{const data=await fs.readFile(file);res.writeHead(200,{'Content-Type':types[path.extname(file)]||'application/octet-stream'}).end(data);}
 catch{res.writeHead(404).end();}
});
let passed=0,failed=0;const rows=[];
async function test(name,fn){try{const r=await fn();passed++;console.log('PASS '+name+(r?' · '+JSON.stringify(r):''));rows.push({name,ok:true,r});}
 catch(e){failed++;console.log('FAIL '+name+' · '+String(e&&e.message||e).split('\n').slice(0,4).join(' | '));rows.push({name,ok:false,why:String(e&&e.message||e).slice(0,600)});}}

/* Fikstür: oyuncu (0) başkan; üç üyeli federasyon + karşı federasyon; uzun adlı hedefte iki üye cephesi; onaylı kararlar. */
function fedFixture(){
 setupGame({...CFG,size:'ulu',aiCount:9,seed:11,strategic:true});
 G.autoSave=false;ADVISOR_OFF=true;
 $('title').classList.add('hidden');enterGame(true);UI.setSpeed(0);UI.closeModal();
 G.emps[4].name='Büyük Kuzey Yıldız Cumhuriyetleri ve Serbest Sınır Kolonileri Konfederasyonu';
 for(const members of [[0,1,2],[3,7]]){
  const leader=members[0];
  const f={id:++G.fedUid,name:'Sınama Birliği '+leader,type:'askeri',members,leader,founder:leader,laws:{savasOnay:true},
   charter:fedDefaultCharter('askeri'),nextVote:G.day+900,vote:null,treasury:0,founded:G.day,typeSince:G.day,cohesion:100};
  for(const id of members)for(const o of G.emps){if(id===o.id)continue;const e=G.emps[id];
   (e.contact||={})[o.id]=true;(e.intel||={})[o.id]=3;e.rel[o.id]=70;if(members.includes(o.id))(e.ally||={})[o.id]=true;}
  G.feds.push(f);fedNormalize(f);fedRefreshRepresentation(f,true);
 }
 G.p.res.etk=500;
 for(const [a,b] of [[1,6],[2,4],[1,4]]){G.emps[a].war[b]=true;G.emps[b].war[a]=true;}
 const F=findFed(G.p);
 F.requestAfter={'newWar:9':G.day+60};   /* pasif öneri: bekleme süresi */
 F.decisions={k1:{id:'k1',kind:'newWar',sponsor:0,target:5,by:0,approved:[0,1],expires:G.day+120,state:'ready'},
  k2:{id:'k2',kind:'joinWar',sponsor:2,target:4,by:2,approved:[2],expires:G.day+40,state:'ready'},
  k3:{id:'k3',kind:'joinWar',sponsor:1,target:6,by:1,approved:[1],expires:G.day-1,state:'ready'}};
}
async function openMilitary(page,{panel}){
 await page.evaluate(panel=>{
  if(panel){const s=G.sys[G.p.home];UI.select&&UI.select({type:'sys',id:s.id});if(typeof View!=='undefined'&&View.sel!==undefined)View.sel={type:'sys',id:s.id};UI.renderPanel&&UI.renderPanel();}
  UI.openFed();UI.fedTab='military';UI.openFed();
  for(const d of document.querySelectorAll('#diploPane .fedTabBody details'))d.open=true;
 },panel);
 await page.waitForTimeout(250);
}
/* Gerçek render ölçümü: ad/düğme kutuları, boşluklar, kırpılma, panel sınırı. */
function measure(){
 const body=document.querySelector('#diploPane .fedTabBody'),br=body.getBoundingClientRect();
 const R=x=>{const r=x.getBoundingClientRect();return {x:r.x,y:r.y,w:r.width,h:r.height,r:r.right,b:r.bottom};};
 const issues=[],boxes=[];let minGap=Infinity,minNameGap=Infinity,minH=Infinity,minFont=Infinity;
 const groups=[...body.querySelectorAll('details .box,.fedReady,.fedReady .fedWarTarget,details .fedWarTarget')].filter((x,i,a)=>a.indexOf(x)===i);
 for(const box of groups){
  const name=box.querySelector(':scope > b');
  const btns=[...box.querySelectorAll(':scope > button, :scope > .fedWarActs button, :scope > .fedWarActs .fedWarAct > button')];
  if(!btns.length)continue;
  const nr=name&&R(name),label=(name?.textContent||'').slice(0,40);
  const bs=btns.map(b=>({b,r:R(b)}));
  for(const {b,r} of bs){
   minH=Math.min(minH,r.h);minFont=Math.min(minFont,parseFloat(getComputedStyle(b).fontSize));
   if(r.x<br.x-0.5||r.r>br.right+0.5)issues.push('panel dışı: '+label+' / '+b.textContent.trim());
   if(b.scrollWidth>b.clientWidth+1||b.scrollHeight>b.clientHeight+1)issues.push('kırpık: '+b.textContent.trim());
   if(r.w<96)issues.push('dar: '+b.textContent.trim()+' '+Math.round(r.w));
   if(nr){
    const overlapX=Math.min(nr.r,r.r)-Math.max(nr.x,r.x),overlapY=Math.min(nr.b,r.b)-Math.max(nr.y,r.y);
    const gap=overlapY>0?(overlapX>0?-1:Math.max(r.x-nr.r,nr.x-r.r)):Math.max(r.y-nr.b,nr.y-r.b);
    minNameGap=Math.min(minNameGap,gap);
    if(gap<4)issues.push('ad–düğme '+Math.round(gap)+'px: '+label+' / '+b.textContent.trim());
   }
  }
  for(let i=0;i<bs.length;i++)for(let j=i+1;j<bs.length;j++){
   const a=bs[i].r,c=bs[j].r,ox=Math.min(a.r,c.r)-Math.max(a.x,c.x),oy=Math.min(a.b,c.b)-Math.max(a.y,c.y);
   const gap=ox>0&&oy>0?-1:ox>0?Math.max(c.y-a.b,a.y-c.b):oy>0?Math.max(c.x-a.r,a.x-c.r):Math.max(c.x-a.r,a.x-c.r,c.y-a.b,a.y-c.b);
   minGap=Math.min(minGap,gap);
   if(gap<6)issues.push('düğme–düğme '+Math.round(gap)+'px: '+label);
  }
  boxes.push({label,name:nr&&[nr.x,nr.y,nr.w,nr.h].map(Math.round),btns:bs.map(({b,r})=>({t:b.textContent.trim(),r:[r.x,r.y,r.w,r.h].map(Math.round),dis:b.matches('[aria-disabled="true"],[disabled]')}))});
 }
 return {body:[br.x,br.y,br.width,br.height].map(Math.round),hOverflow:body.scrollWidth>body.clientWidth+1,scrollable:body.scrollHeight>body.clientHeight,
  minGap:Math.round(minGap),minNameGap:Math.round(minNameGap),minH:Math.round(minH),minFont,issues:[...new Set(issues)].slice(0,12),count:boxes.length,boxes:boxes.slice(0,8)};
}
async function stageA(browser){
 for(const [width,height] of [[800,360],[844,390],[915,412],[1280,720]]){
  const touch=width<1000;
  for(const panel of [false,true]){
   const tag=width+'x'+height+(panel?'-panel':'');
   const ctx=await browser.newContext({viewport:{width,height},hasTouch:touch,isMobile:touch,serviceWorkers:'block'});
   const page=await ctx.newPage(),errors=[];page.on('pageerror',e=>errors.push(e.message));
   try{
    await page.goto('http://127.0.0.1:'+server.address().port);
    await page.evaluate(()=>{localStorage.setItem('stars:eventHud',JSON.stringify({x:.2,y:.3,opacity:.7}));localStorage.setItem('stars:fleetHud',JSON.stringify({x:.6,y:.8,opacity:.9}));});
    await page.evaluate(fedFixture);
    const prefs0=await page.evaluate(()=>[localStorage.getItem('stars:eventHud'),localStorage.getItem('stars:fleetHud')]);
    await openMilitary(page,{panel});
    await page.screenshot({path:path.join(out,'A-askeri-'+tag+'.png')});
    await test('A32 '+tag+' adlar: ortak saldırı / mevcut savaşa katılım / başlat / katıl / bireysel izin',async()=>{
     const t=await page.evaluate(()=>{const b=document.querySelector('#diploPane .fedTabBody');return {html:b.innerHTML,text:b.innerText};});
     assert.ok(!/Ortak savaş izni/i.test(t.text),'yanıltıcı "Ortak savaş izni" metni duruyor');
     assert.match(t.html,/data-x="newWar:\d+"[^>]*>Ortak saldırı öner</);
     assert.match(t.html,/data-x="joinWar:4:2"[^>]*>Mevcut savaşa katılım öner · [^<]+ cephesi</);
     assert.match(t.html,/data-x="\d+:k1"[^>]*>ORTAK SAVAŞI BAŞLAT</);
     assert.match(t.html,/data-x="\d+:k2"[^>]*>MEVCUT SAVAŞA KATIL</);
     assert.match(t.html,/data-x="\d+:k3"[^>]*data-help-reason="Karar süresi doldu"/);
     assert.match(t.html,/data-a="fedWarRequest"[^>]*>BİREYSEL İZİN ÖNER</);
     return null;
    });
    await test('A33 '+tag+' yerleşim: ad ayrı, düğmeler ≥6px aralıklı, panel içinde, kırpılmaz, ≥44px',async()=>{
     const m=await page.evaluate(measure);
     await fs.writeFile(path.join(out,'A-olcu-'+tag+'.json'),JSON.stringify(m,null,1));
     assert.deepEqual(m.issues,[]);
     assert.equal(m.hOverflow,false);assert.ok(m.minH>=44,'düğme yüksekliği '+m.minH);assert.ok(m.minFont>=11,'yazı '+m.minFont);
     assert.ok(m.count>=8,'ölçülen grup '+m.count);
     return {minGap:m.minGap,minNameGap:m.minNameGap,minH:m.minH,minFont:m.minFont,count:m.count};
    });
    await test('A33 '+tag+' kaydırma: son öneri görünür alana gelir ve üstü örtülmez',async()=>{
     const r=await page.evaluate(()=>{const body=document.querySelector('#diploPane .fedTabBody');const btns=[...body.querySelectorAll('details .fedWarAct > button')];const last=btns[btns.length-1];
      last.scrollIntoView({block:'center'});const r=last.getBoundingClientRect(),hit=document.elementFromPoint(r.x+r.width/2,r.y+r.height/2);
      return {top:body.scrollTop,hit:!!hit&&(hit===last||last.contains(hit)),text:last.textContent.trim()};});
     assert.ok(r.top>0,'kaydırma yok');assert.ok(r.hit,'son düğme örtülü: '+r.text);return r;
    });
    await test('A33 '+tag+' uzun basma yalnız bilgi; pasif öneri nedeni görünür; durum değişmez',async()=>{
     const state=()=>page.evaluate(()=>JSON.stringify({f:G.feds,w:G.emps.map(e=>e.war),r:G.p.res,rng:RND_STATE}));
     const before=await state();
     const passive=page.locator('#diploPane .fedTabBody [data-x="newWar:9"]');
     await passive.scrollIntoViewIfNeeded();
     const desc=await passive.getAttribute('aria-description');
     assert.match(desc,/Ortak Saldırı · Açılış bedeli 0 Etki\. Ortak saldırı oylaması açar\..*Kullanılamıyor/);
     const reason=await page.locator('#diploPane .fedTabBody [data-x="newWar:9"] + .mini').innerText();
     assert.match(reason,/bekleme/i);
     const tip=page.locator('#fedHoldHelp');
     if(touch){
      const target=page.locator('#diploPane .fedTabBody [data-x="newWar:5"]');await target.scrollIntoViewIfNeeded();await page.waitForTimeout(250);
      const cdp=await ctx.newCDPSession(page),bb=await target.boundingBox();
      await cdp.send('Input.dispatchTouchEvent',{type:'touchStart',touchPoints:[{x:bb.x+bb.width/2,y:bb.y+bb.height/2}]});
      await tip.waitFor({state:'visible'});
      const box=await tip.boundingBox();assert.ok(box.x>=0&&box.x+box.width<=width+1&&box.y>=0&&box.y+box.height<=height+1,'yardım ekran dışı');
      assert.match(await tip.innerText(),/Ortak saldırı oylaması açar/);
      await cdp.send('Input.dispatchTouchEvent',{type:'touchEnd',touchPoints:[]});
      await page.waitForTimeout(80);
     }else{
      const b=page.locator('#diploPane .fedTabBody [data-x="newWar:5"]');await b.scrollIntoViewIfNeeded();await page.waitForTimeout(250);await b.focus();await page.keyboard.press('Shift+Tab');await page.keyboard.press('Tab');
      await tip.waitFor({state:'visible'});assert.match(await tip.innerText(),/Ortak saldırı oylaması açar/);
     }
     assert.equal(await state(),before,'uzun basma/odak durumu değiştirdi');
     return {desc:desc.slice(0,80)};
    });
    if(!panel)await test('A33 '+tag+' diğer alt sekmeler yatay taşmaz; seçili sekme işaretli',async()=>{
     const res={};
     for(const tab of ['general','members','votes','laws','manage','military']){
      await page.evaluate(tab=>{UI.fedTab=tab;UI.openFed();},tab);
      res[tab]=await page.evaluate(()=>{const b=document.querySelector('#diploPane .fedTabBody');const sel=document.querySelector('.fedTabs [aria-pressed="true"]');return {over:b.scrollWidth>b.clientWidth+1,sel:sel?.dataset.x};});
      assert.equal(res[tab].over,false,tab+' yatay taşma');assert.equal(res[tab].sel,tab);
     }
     return null;
    });
    if(!panel)await test('A32 '+tag+' gerçek '+(touch?'dokunuşla':'tıklamayla')+' ortak saldırı önerisi oy açar; kart adı Ortak Saldırı',async()=>{
     await openMilitary(page,{panel:false});
     const b=page.locator('#diploPane .fedTabBody [data-x="newWar:5"]');await b.scrollIntoViewIfNeeded();
     if(touch)await b.tap();else await b.click();
     await page.waitForFunction(()=>!!findFed(G.p).vote||findFed(G.p).agenda?.history?.length,null,{timeout:5000});
     const v=await page.evaluate(()=>{const f=findFed(G.p),v=f.vote;return {motion:v?.motion,target:v?.target,label:v?fedVoteLaw(v).n:null,sub:UI.fedVoteSub(f),inbox:G.inbox.filter(n=>n.kind==='fedvote').map(n=>n.sub)};});
     assert.equal(v.motion,'newWar');assert.equal(v.target,5);assert.equal(v.label,'Ortak Saldırı');assert.match(v.sub,/^Ortak Saldırı/);
     return v;
    });
    const prefs1=await page.evaluate(()=>[localStorage.getItem('stars:eventHud'),localStorage.getItem('stars:fleetHud')]);
    await test('A33 '+tag+' HUD tercihleri ve sayfa hatası',async()=>{assert.deepEqual(prefs1,prefs0);assert.deepEqual(errors,[]);return null;});
   }finally{await ctx.close();}
  }
 }
}

/* A35 fikstürü: oyuncu başkan (Savaş Onayı + Ortak Filo), dış federasyon [7,8], 5 ile gerçek savaş cephesi, ortak fon yalnız korvete yeter. */
function fedFixture35(){
 setupGame({...CFG,size:'ulu',aiCount:9,seed:11,strategic:true});
 G.autoSave=false;ADVISOR_OFF=true;
 $('title').classList.add('hidden');enterGame(true);UI.setSpeed(0);UI.closeModal();
 for(const members of [[0,1,2],[7,8]]){
  const leader=members[0];
  const f={id:++G.fedUid,name:'Sınama Birliği '+leader,type:'askeri',members,leader,founder:leader,laws:{savasOnay:true,filo:true},
   charter:fedDefaultCharter('askeri'),nextVote:G.day+900,vote:null,treasury:0,fund:{ala:60,ene:3000},founded:G.day,typeSince:G.day,cohesion:100};
  for(const id of members)for(const o of G.emps){if(id===o.id)continue;const e=G.emps[id];
   (e.contact||={})[o.id]=true;(e.intel||={})[o.id]=3;e.rel[o.id]=70;if(members.includes(o.id))(e.ally||={})[o.id]=true;}
  G.feds.push(f);fedNormalize(f);fedRefreshRepresentation(f,true);
 }
 G.p.res.etk=500;G.p.res.ala=900;G.p.res.ene=2000;
 const F=findFed(G.p);F.warPermits={'0>5':{by:0,target:5,expires:G.day+100}};
 if(!declareWar(G.p,G.emps[5]))throw new Error('fikstür savaşı açılamadı');
 /* Ulaşım bu kapının konusu değil ve erken oyunda hiçbir devletin 180 gün içinde rotası yok: Node A32 testindeki aynı sabit erişim.
    Uygulama yolu (executeFedDecision → fedJoinSide → savaş ilanı) ve yetki denetimi gerçek. */
 aiFedHelp=(e,o)=>e&&o?{ok:true,eta:30}:null;
 const t=G.emps.find(o=>!o.dead&&!o.wild&&o.id>0&&o.id!==5&&!F.members.includes(o.id)&&!G.feds[1].members.includes(o.id)&&fedSupportGate(G.p,o).ok);
 if(!t)throw new Error('fikstür: ulaşılabilir ortak saldırı hedefi yok');window.__k1t=t.id;
 F.decisions={k1:{id:'k1',kind:'newWar',sponsor:0,target:t.id,by:0,approved:[0,1],expires:G.day+120,state:'ready'}};
 return G.warLedger.fronts.find(f=>f.ended===null&&f.sides.includes(0)&&f.sides.includes(5)).id;
}
function world35(){const F=findFed(G.p);return JSON.stringify({feds:G.feds.map(f=>({v:f.vote,d:f.decisions,fund:f.fund,ra:f.requestAfter||null})),w:G.emps.map(e=>e.war),r:G.p.res,q:G.sys[G.p.home].queue,rng:RND_STATE,F:F.id});}
async function stageA35(browser){
 for(const [width,height] of [[800,360],[844,390],[1280,720]]){
  const touch=width<1000,tag=width+'x'+height;
  const ctx=await browser.newContext({viewport:{width,height},hasTouch:touch,isMobile:touch,serviceWorkers:'block'});
  const page=await ctx.newPage(),errors=[];page.on('pageerror',e=>errors.push(e.message));
  const tip=page.locator('#fedHoldHelp');
  /* uzun basma (dokunma: CDP touch 700 ms; fare: basılı tut) veya klavye odağı → ipucu; bırakınca kapanır. Metin ve kutu döner. */
  const hold=async(loc,how)=>{
   await loc.scrollIntoViewIfNeeded();await page.waitForTimeout(250);
   const bb=await loc.boundingBox(),x=bb.x+bb.width/2,y=bb.y+bb.height/2;let cdp=null;
   if(how==='touch'){cdp=await ctx.newCDPSession(page);await cdp.send('Input.dispatchTouchEvent',{type:'touchStart',touchPoints:[{x,y}]});}
   else if(how==='mouse'){await page.mouse.move(x,y);await page.mouse.down();}
   else{await loc.focus();await page.keyboard.press('Shift+Tab');await page.keyboard.press('Tab');}
   await tip.waitFor({state:'visible',timeout:3000});
   const text=await tip.innerText(),box=await tip.boundingBox(),desc=await loc.getAttribute('aria-description');
   if(cdp){await cdp.send('Input.dispatchTouchEvent',{type:'touchEnd',touchPoints:[]});await cdp.detach();}
   else if(how==='mouse')await page.mouse.up();
   else await page.keyboard.press('Shift+Tab');
   await page.waitForTimeout(150);
   assert.equal(text,desc,'ipucu aria-description ile aynı değil');
   assert.ok(box.x>=0&&box.y>=0&&box.x+box.width<=width+1&&box.y+box.height<=height+1,'ipucu ekran dışı '+JSON.stringify(box));
   if(how!=='key')assert.equal(await tip.isVisible(),false,'bırakınca ipucu kapanmadı');
   return {text,box:[box.x,box.y,box.width,box.height].map(Math.round)};
  };
  const how=touch?'touch':'mouse';
  try{
   await page.goto('http://127.0.0.1:'+server.address().port);
   const front=await page.evaluate(fedFixture35);
   await test('A35 '+tag+' ortak filo: pasif ve aktif federal sipariş yardımı yalnız bilgi; normal '+(touch?'dokunuş':'Enter')+' siparişi verir',async()=>{
    await page.evaluate(()=>{const s=G.sys[G.p.home];View.sel=null;View.selSys=s;UI.tab('sistem');UI.refresh();});
    const pas=page.locator('#panel [data-a="fedShip"][aria-disabled="true"]').first(),act=page.locator('#panel [data-a="fedShip"]:not([aria-disabled="true"])').first();
    assert.equal(await page.locator('#panel [data-a="fedShip"][disabled]').count(),0,'yerel disabled kaldı (uzun basma çalışmaz)');
    const s0=await page.evaluate(world35);
    const why=await pas.getAttribute('data-help-reason');
    const a=await hold(pas,how);assert.match(a.text,/^Ortak filo · .* federal siparişi\. Bedel \d+ alaşım ortak fondan.*üye × 4 gemi.*Kullanılamıyor · /);assert.ok(why&&a.text.endsWith(why),'gerçek engel nedeni yok: '+why);
    await pas.click({force:true}).catch(()=>{});await page.waitForTimeout(150);
    const b=await hold(act,touch?'touch':'key');assert.match(b.text,/^Ortak filo · Korvet federal siparişi\. Bedel 37 alaşım/);
    assert.equal(await page.evaluate(world35),s0,'yardım / pasif dokunuş dünyayı değiştirdi');
    if(touch)await act.tap();else{await act.focus();await page.keyboard.press('Enter');}
    await page.waitForFunction(()=>G.sys[G.p.home].queue.some(q=>q.fed!==undefined),null,{timeout:5000});
    await page.screenshot({path:path.join(out,'A35-ortak-filo-'+tag+'.png')});
    return {pasif:a.text.slice(0,60),aktif:b.box};
   });
   await test('A35 '+tag+' dış federasyon daveti (Savaş Merkezi): aktif ve pasif yardım, bilgi dokunuşu oy açmaz',async()=>{
    await page.evaluate(f=>{UI.closeModal();UI.act('warCenterDetail',String(f));UI.act('warCenterSupport',f+':0');for(const d of document.querySelectorAll('#warSupportRoot details'))d.open=true;},front);
    const btn=page.locator('#warSupportRoot [data-a="warCenterAskFed"]').first();
    await btn.waitFor({state:'attached',timeout:4000});
    const s0=await page.evaluate(world35);
    const a=await hold(btn,how);assert.match(a.text,/^Dış federasyon daveti · bedel yok\..*oy kullanamazsın.*başkanı uygular.*180 gün/);
    assert.equal(await page.evaluate(world35),s0,'uzun basma davet açtı');
    await page.evaluate(f=>{const o=G.feds[1];(o.requestAfter||={})['externalWar:0:5']=G.day+90;UI.act('warCenterDetail',String(f));UI.act('warCenterSupport',f+':0');for(const d of document.querySelectorAll('#warSupportRoot details'))d.open=true;},front);
    const pas=page.locator('#warSupportRoot [data-a="warCenterAskFed"][aria-disabled="true"]').first();
    const b=await hold(pas,how);assert.match(b.text,/Kullanılamıyor · Yeni davet için bekleme süresi$/);
    await pas.click({force:true}).catch(()=>{});await page.waitForTimeout(200);
    assert.equal(await page.evaluate(()=>G.feds[1].vote),null,'pasif davet oy açtı');
    await page.screenshot({path:path.join(out,'A35-dis-davet-'+tag+'.png')});
    await page.evaluate(()=>{delete G.feds[1].requestAfter['externalWar:0:5'];UI.closeModal();});
    return {aktif:a.box,pasif:b.box};
   });
   await test('A35 '+tag+' temsil: anayasa oy rejimi önerisi kanonik açıklama ve %75',async()=>{
    await page.evaluate(()=>{UI.closeModal();UI.openFed();UI.fedTab='manage';UI.openFed();for(const d of document.querySelectorAll('#diploPane .fedTabBody details'))d.open=true;});
    const b=page.locator('#diploPane [data-a="fedMotion"][data-x="charter:ballot:equal"]');
    const s0=await page.evaluate(world35);
    const r=await hold(b,how),d=await page.evaluate(()=>FED_BALLOTS.equal.d+'|'+FED_MOTIONS.charter.c);
    assert.ok(r.text.includes(d.split('|')[0]),'temsil açıklaması kanonik değil');assert.match(r.text,new RegExp('bedeli '+d.split('|')[1]+' Etki'));assert.match(r.text,/%75/);
    assert.equal(await page.evaluate(world35),s0);
    await page.screenshot({path:path.join(out,'A35-temsil-'+tag+'.png')});
    return r.box;
   });
   await test('A35 '+tag+' arşiv pusulası: EVET yardımı oy vermez',async()=>{
    const id=await page.evaluate(()=>{UI.closeDiplo&&UI.closeDiplo();const r=proposeFedMotion(G.p,'elect',{target:1});if(!r.ok)throw new Error(r.why);DiplomaticInbox.sync();
     const rec=DiplomaticInbox.state().records.find(n=>n.kind==='fedvote'&&n.status==='pending');ArchiveUI.record(rec.id);return rec.id;});
    const b=page.locator('[data-a="inboxYes"]').first();await b.waitFor({state:'attached',timeout:4000});
    const s0=await page.evaluate(world35);
    const r=await hold(b,how);assert.match(r.text,/açık pusulaya evet oyu verir/);
    assert.equal(await page.evaluate(world35),s0,'uzun basma oy verdi');
    assert.equal(await page.evaluate(()=>findFed(G.p).vote.yes.includes(0)),false);
    await page.screenshot({path:path.join(out,'A35-arsiv-'+tag+'.png')});
    await page.evaluate(()=>{const f=findFed(G.p);f.vote=null;UI.closeModal();});
    return {rec:id,box:r.box};
   });
   await test('A35 '+tag+' aktif karar: uygulama yardımı savaş açmaz, normal '+(touch?'dokunuş':'tıklama')+' uygular',async()=>{
    await page.evaluate(()=>{UI.closeModal();UI.openFed();UI.fedTab='military';UI.openFed();});
    const b=page.locator('#diploPane .fedTabBody .fedReady [data-a="fedExecute"][data-x$=":k1"]');
    const s0=await page.evaluate(world35);
    const r=await hold(b,how);assert.match(r.text,/^Ortak saldırı kararı · ORTAK SAVAŞI BAŞLAT\..*Uygulayabilen: başkan veya öneren.*\d+ gün geçerli\.$/);
    assert.equal(await page.evaluate(world35),s0,'uzun basma kararı uyguladı');
    if(touch)await b.tap();else await b.click();
    await page.waitForFunction(()=>G.p.war[window.__k1t]===true,null,{timeout:5000});
    return r.box;
   });
   await test('A35 '+tag+' sayfa hatası yok',async()=>{assert.deepEqual(errors,[]);return null;});
  }finally{await ctx.close();}
 }
}

/* B34 fikstürü: X (4 tür, +N), W (X'in 25 birim yanında: çakışma), Y (bilinen, sensör dışı), Z (keşfedilmiş ama araştırılmamış),
   H (başkent, sahiplikle bilinen). Diğer sistemlerin yatakları temizlenir (ölçüm yalnız bu beş sistem). */
function oreFixture(){
 setupGame({...CFG,size:'ulu',aiCount:9,seed:11,strategic:true});
 G.autoSave=false;ADVISOR_OFF=true;
 $('title').classList.add('hidden');enterGame(true);UI.closeModal();UI.setSpeed(0);
 for(const s of G.sys)for(const p of s.planets)if(p.strategic)delete p.strategic;
 const H=G.sys[G.p.home],by=G.sys.filter(s=>s!==H&&s.owner<0).sort((a,b)=>dist(H,a)-dist(H,b));
 const X=by.find(s=>s.planets.length>=4),rest=by.filter(s=>s!==X);
 const [W,Y,Z]=rest.slice(0,3);
 const put=(s,keys,known)=>{keys.forEach((k,i)=>{s.planets[i%s.planets.length].strategic=k;});if(!s.seen.includes(0))s.seen.push(0);s.surv=(s.surv||[]).filter(id=>id!==0);if(known)s.surv.push(0);};
 put(X,['nul','aet','qcr','neu'],true);put(W,['nan'],true);put(Y,['exp'],true);put(Z,['bio'],false);
 W.x=X.x+25;W.y=X.y;
 const hp=H.planets.find(p=>p.owner===0);hp.strategic='bio';
 /* Y'yi sensör dışına it: görünürlük haritasından çıkar (yüzey araştırması kalıcı) */
 for(const [dx,dy] of [[-220,140],[260,220],[-320,-240],[340,-260],[-420,300],[460,320]]){
  Y.x=X.x+dx;Y.y=X.y+dy;updateVision();
  if(!pVis(Y)&&G.sys.every(o=>o===Y||dist(o,Y)>150))break;
 }
 return {X:X.id,W:W.id,Y:Y.id,Z:Z.id,H:H.id,yVis:pVis(Y),zSeen:pSeen(Z)};
}
function oreDraw([z,cx,cy]){
 View._pan=null;View.cam.x=cx;View.cam.y=cy;View.cam.z=z;
 View.draw(performance.now());View.draw(performance.now());
 const o=View._oreMid||{drawn:0,skipped:0,boxes:[]};return {z,drawn:o.drawn,skipped:o.skipped,boxes:o.boxes.map(b=>({...b}))};
}
function oreDense([size,ai,seed]){
 setupGame({...CFG,size,aiCount:ai,seed,strategic:true});
 G.autoSave=false;ADVISOR_OFF=true;
 $('title').classList.add('hidden');enterGame(true);UI.closeModal();UI.setSpeed(0);
 /* yoğun: her sistem keşfedilmiş, her sistemin bir gezegeninde araştırılmış yatak (7 tür döngüsü) */
 G.sys.forEach((s,i)=>{if(!s.planets.length)return;s.planets[0].strategic=STRATEGIC_IDS[i%STRATEGIC_IDS.length];if(!s.seen.includes(0))s.seen.push(0);if(!(s.surv||[]).includes(0))(s.surv||=[]).push(0);});
 const xs=G.sys.map(s=>s.x),ys=G.sys.map(s=>s.y);
 return {cx:(Math.min(...xs)+Math.max(...xs))/2,cy:(Math.min(...ys)+Math.max(...ys))/2,n:G.sys.length};
}
function oreTime([z,cx,cy,n]){
 View._pan=null;View.cam.x=cx;View.cam.y=cy;View.cam.z=z;View.draw(performance.now());
 const t=[];for(let i=0;i<n;i++){const a=performance.now();View.draw(a);t.push(performance.now()-a);}
 return {t,drawn:View._oreMid?View._oreMid.drawn:0,skipped:View._oreMid?View._oreMid.skipped:0};
}
async function stageB34(browser){
 const port=server.address().port;
 for(const [width,height,dpr] of [[844,390,1],[844,390,2],[1280,720,1]]){
  const tag=width+'x'+height+'@'+dpr;
  const ctx=await browser.newContext({viewport:{width,height},deviceScaleFactor:dpr,serviceWorkers:'block'});
  const page=await ctx.newPage(),errors=[];page.on('pageerror',e=>errors.push(e.message));
  try{
   await page.goto('http://127.0.0.1:'+port);
   const fx=await page.evaluate(oreFixture);
   await page.evaluate('window.oreDraw='+oreDraw.toString());
   const c=await page.evaluate(id=>({x:G.sys[id].x,y:G.sys[id].y}),fx.X);
   const at=z=>page.evaluate(oreDraw,[z,c.x,c.y]);
   const save=()=>page.evaluate(()=>serialize()+'|'+RND_STATE);
   await test('B34 '+tag+' eşikler: yakın (>.38) ad eki, orta (.12,.38] simge, uzak (≤.12) yok',async()=>{
    const s0=await save(),rows={};
    for(const z of [.6,.381,.38,.25,.13,.12,.08,.04]){rows[z]=await at(z);if(dpr===1&&[.6,.25,.08].includes(z))await page.screenshot({path:path.join(out,'B34-z'+z+'-'+tag+'.png')});}
    if(dpr===2)await at(.25),await page.screenshot({path:path.join(out,'B34-z0.25-'+tag+'.png')});
    for(const z of [.6,.381,.12,.08,.04])assert.equal(rows[z].drawn,0,'z='+z+' simge çizildi');
    for(const z of [.38,.25,.13]){const ids=rows[z].boxes.map(b=>b.s);assert.ok(ids.includes(fx.X),'z='+z+' X yok '+JSON.stringify(ids));}
    assert.equal(await save(),s0,'çizim Save8/RNG değiştirdi');
    return Object.fromEntries(Object.entries(rows).map(([z,r])=>[z,r.drawn+'/'+r.skipped]));
   });
   await test('B34 '+tag+' bilgi sınırı: araştırılmış / sahip olunan görünür, araştırılmamış yok, sensör dışı kalıcı; 4 tür → 2 simge + "+2"',async()=>{
    const r=await at(.25),by=Object.fromEntries(r.boxes.map(b=>[b.s,b]));
    assert.equal(by[fx.X]?.keys,'nul,aet,qcr,neu');assert.ok(!by[fx.Z],'araştırılmamış yatak gösterildi');
    assert.equal(fx.yVis,false,'Y sensör içinde (fikstür)');assert.equal(by[fx.Y]?.keys,'exp','sensör dışı bilinen yatak yok');
    for(const b of r.boxes)assert.equal(b.h,14);
    /* +N: dar kutu = 2 simge + "+2" (4 simge genişliğinden dar) */
    const wX=by[fx.X].w,wY=by[fx.Y].w;assert.ok(wX>wY&&wX<wY*4,'küme genişliği '+wX+' / '+wY);
    return {X:by[fx.X],Y:by[fx.Y],n:r.boxes.length};
   });
   await test('B34 '+tag+' çakışma: X ve W (25 birim) kutuları kesişmez; pikselde simge var',async()=>{
    const r=await at(.25);
    for(let i=0;i<r.boxes.length;i++)for(let j=i+1;j<r.boxes.length;j++){const a=r.boxes[i],b=r.boxes[j];
     assert.ok(!(a.x<b.x+b.w&&a.x+a.w>b.x&&a.y<b.y+b.h&&a.y+a.h>b.y),'kesişen kutular '+a.s+'/'+b.s);}
    const lit=await page.evaluate(b=>{const cv=$('map'),g=cv.getContext('2d'),k=cv.width/cv.clientWidth,d=g.getImageData(Math.round(b.x*k),Math.round(b.y*k),Math.max(1,Math.round(b.w*k)),Math.round(b.h*k)).data;let n=0;for(let i=0;i<d.length;i+=4)if(d[i]+d[i+1]+d[i+2]>360)n++;return n;},r.boxes.find(b=>b.s===fx.X));
    assert.ok(lit>4*dpr,'X kutusunda simge pikseli yok '+lit);
    return {boxes:r.boxes.length,skipped:r.skipped,lit,W:r.boxes.some(b=>b.s===fx.W)};
   });
   if(width===1280)await test('B34 '+tag+' arayüz ölçeği %125: harita simgesi aynı boyut ve yerde (ölçek yalnız arayüz)',async()=>{
    const a=await at(.25);
    const scale=await page.evaluate(()=>{UI.setUIScale(125);return getComputedStyle(document.documentElement).getPropertyValue('--ui-scale').trim();});
    await page.waitForTimeout(150);const b=await at(.25);await page.screenshot({path:path.join(out,'B34-z0.25-ui125-'+tag+'.png')});
    await page.evaluate(()=>UI.setUIScale(100));
    assert.equal(scale,'1.25');assert.deepEqual(b.boxes,a.boxes);return {scale,boxes:b.boxes.length};
   });
   await test('B34 '+tag+' katman anahtarı ve oyun ayarı kapatır',async()=>{
    const off=await page.evaluate(([x,y])=>{View.strategicLabels=false;const a=oreDraw([.25,x,y]);View.strategicLabels=true;G.cfg.strategic=false;const b=oreDraw([.25,x,y]);G.cfg.strategic=true;const c=oreDraw([.25,x,y]);return [a.drawn,b.drawn,c.drawn];},[c.x,c.y]);
    assert.equal(off[0],0);assert.equal(off[1],0);assert.ok(off[2]>0);return off;
   });
   await test('B34 '+tag+' sayfa hatası yok',async()=>{assert.deepEqual(errors,[]);return null;});
  }finally{await ctx.close();}
 }
 /* Yoğun fikstür kare süresi: aday ↔ K0 aynı tarayıcıda, iki sayfa, ABBA blokları */
 const control=process.env.STARS_CONTROL_ROOT?path.resolve(process.env.STARS_CONTROL_ROOT):null;
 if(!control){console.log('NOT RUN B34 kare süresi K0 karşılaştırması · STARS_CONTROL_ROOT verilmedi');return;}
 const k0srv=createServer(async(req,res)=>{const url=new URL(req.url,'http://localhost');const file=path.resolve(control,'.'+(url.pathname==='/'?'/index.html':url.pathname));
  if(!file.startsWith(control+path.sep))return res.writeHead(403).end();
  try{const data=await fs.readFile(file);res.writeHead(200,{'Content-Type':file.endsWith('.js')?'text/javascript':file.endsWith('.html')?'text/html':'application/octet-stream'}).end(data);}catch{res.writeHead(404).end();}});
 await new Promise(r=>k0srv.listen(0,'127.0.0.1',r));
 try{
  for(const [size,ai,seed] of [['ulu',9,11],['s500',16,404]]){
   const ctx=await browser.newContext({viewport:{width:1280,height:720},deviceScaleFactor:1,serviceWorkers:'block'});
   try{
    const A=await ctx.newPage(),B=await ctx.newPage();
    await A.goto('http://127.0.0.1:'+port);await B.goto('http://127.0.0.1:'+k0srv.address().port);
    const cfgA=await A.evaluate(oreDense,[size,ai,seed]);await B.evaluate(oreDense,[size,ai,seed]);
    const res={};
    for(const z of [.25,.5]){
     const ta=[],tb=[];let drawnA=0,drawnB=0;
     for(const order of ['AB','BA','AB','BA','AB','BA','AB','BA']){for(const who of order){const p=who==='A'?A:B;const r=await p.evaluate(oreTime,[z,cfgA.cx,cfgA.cy,30]);(who==='A'?ta:tb).push(...r.t);if(who==='A')drawnA=r.drawn+'/'+r.skipped;else drawnB=r.drawn;}}
     const q=(a,p)=>{const s=a.slice().sort((x,y)=>x-y);return +s[Math.floor(p*(s.length-1))].toFixed(3);};
     res[z]={aday:{p50:q(ta,.5),p95:q(ta,.95),simge:drawnA},k0:{p50:q(tb,.5),p95:q(tb,.95),simge:drawnB},n:ta.length};
    }
    await test('B34 kare süresi '+size+' ('+cfgA.n+' sistem, yoğun simge) aday ↔ K0',async()=>{
     await fs.writeFile(path.join(out,'B34-perf-'+size+'.json'),JSON.stringify(res,null,1));
     assert.ok(parseInt(res[.25].aday.simge)>0,'orta ölçekte simge yok');assert.equal(parseInt(res[.5].aday.simge),0);
     /* yakın ölçekte kod yolu aynı; orta ölçekte ek çizim maliyeti p95'te ≤ %15 veya ≤ 1,5 ms */
     for(const z of [.25,.5]){const a=res[z].aday.p95,b=res[z].k0.p95;assert.ok(a<=Math.max(b*1.15,b+1.5),'z='+z+' p95 '+a+' > K0 '+b);}
     return res;
    });
   }finally{await ctx.close();}
  }
 }finally{k0srv.close();}
}
(async()=>{
 await fs.mkdir(out,{recursive:true});await new Promise(done=>server.listen(0,'127.0.0.1',done));
 const browser=await chromium.launch({executablePath:process.env.STARS_CHROMIUM_PATH||'/opt/pw-browsers/chromium',args:['--no-sandbox','--disable-dev-shm-usage']});
 try{
  if(stage==='A')await stageA(browser);
  else if(stage==='A35')await stageA35(browser);
  else if(stage==='B34')await stageB34(browser);
  else throw new Error('Bilinmeyen FHT_STAGE '+stage);
 }finally{await browser.close();server.close();
  await fs.writeFile(path.join(out,'sonuc-'+stage+'.json'),JSON.stringify({root,stage,passed,failed,rows},null,1));
  console.log(`GEÇEN: ${passed} KALAN: ${failed}`);process.exitCode=failed?1:0;}
})();
