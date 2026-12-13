'use strict';
/* FED-HARITA-TICARET-UX.0 (Paket 2) — gerçek Chromium kabulü.
   FHT_STAGE=A   : 32 + 33 — federasyon ASKERÎ sekmesi adları ve yerleşimi (800×360, 844×390, 915×412 dokunma; 1280×720 fare/klavye),
                   sağ panel açık/kapalı, uzun ad, bir devlette birden çok öneri, pasif düğme, uzun basma yardımı, kaydırma,
                   gerçek dokunuşla ortak saldırı önerisi (aktif karar) ve diğer alt sekmelerde yatay taşma yok.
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
(async()=>{
 await fs.mkdir(out,{recursive:true});await new Promise(done=>server.listen(0,'127.0.0.1',done));
 const browser=await chromium.launch({executablePath:process.env.STARS_CHROMIUM_PATH||'/opt/pw-browsers/chromium',args:['--no-sandbox','--disable-dev-shm-usage']});
 try{
  if(stage==='A')await stageA(browser);
  else throw new Error('Bilinmeyen FHT_STAGE '+stage);
 }finally{await browser.close();server.close();
  await fs.writeFile(path.join(out,'sonuc-'+stage+'.json'),JSON.stringify({root,stage,passed,failed,rows},null,1));
  console.log(`GEÇEN: ${passed} KALAN: ${failed}`);process.exitCode=failed?1:0;}
})();
