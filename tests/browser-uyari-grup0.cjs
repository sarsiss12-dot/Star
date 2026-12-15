'use strict';
/* SON-DÜZELTME-UYARI-GRUP.0 (Parça 4C) — gerçek Chromium: ☰ durum listesinde "💱 N gizli borsa uyarısı" grubu.
   844×390 gerçek dokunma (isMobile + hasTouch) ve 1280×720 fare. Kontrollü fikstür (orta / 5 AI / tohum 23; AI 3 ilan sahibi), doğal oyun değil.
   Akış: 24 farklı gizli borsa kartı + gizlenen bir karar olayı → ☰ → grup satırı kararların arkasında, rozet gizli borsa kartlarını saymaz →
   grup aç (kaydırılabilir pencere; pencere açıkken Save8 / RNG aynı) → Vazgeç (kartlar aynı; pencere kapanınca mevcut closeModal oyunu
   önceki hıza döndürür, gün ilerleyebilir — bu adımda Save8 kıyaslanmaz) → Durum listesine dön → tek kart dokun (yalnız o kart tüketilir).
   STARS_ROOT=<kök>, STARS_CHROMIUM_PATH. */
const assert=require('node:assert/strict');
const {createServer}=require('node:http');const {readFile}=require('node:fs');const path=require('node:path');const {chromium}=require('playwright');
const root=path.resolve(process.env.STARS_ROOT||path.join(__dirname,'..'));
const server=createServer((req,res)=>{const p=new URL(req.url,'http://localhost').pathname;const file=path.resolve(root,'.'+(p==='/'?'/index.html':p));
 if(!file.startsWith(root+path.sep))return res.writeHead(403).end();readFile(file,(e,d)=>{if(e)return res.writeHead(404).end();res.setHeader('Content-Type',{'.js':'text/javascript','.html':'text/html'}[path.extname(file)]||'application/json');res.end(d);});});
function setup(){
 setupGame({...CFG,seed:23,size:'orta',aiCount:5});G.autoSave=false;$('title').classList.add('hidden');enterGame(true);LOOP.on=false;UI.setSpeed(0);UI.closeModal();
 G.council={name:councilName(),founder:0,members:G.emps.filter(e=>!e.dead&&!e.wild).map(e=>e.id),laws:{borsaKur:true},targeted:{},treasury:0,president:0,termStart:G.day,terms:{},voteIn:12,vote:null,dead:false,pariahs:{}};
 marketInit();Commerce.state();for(const e of G.emps)if(!e.wild){e.res.etk=10000;for(const o of G.emps)if(o!==e&&!o.wild){e.contact[o.id]=true;e.war[o.id]=false;}}
 const e3=G.emps[3],col=G.sys[e3.home].planets.find(p=>p.col&&p.owner===3).col;col.b.liman=1;col.pop=Math.max(col.pop,120);for(const k of ['min','ene','ala'])e3.res[k]=3000;
 const d0=G.day,out=[];
 for(let k=0;k<24;k++){G.day=d0+6*k;const r=Commerce.boardPost(e3,{side:'sell',r:'min',v:40,mode:'once',price:null,days:360});if(!r.ok)throw Error(r.why);
  const id=Commerce.boardState().list.filter(L=>L.st==='open'&&L.by===3).map(L=>L.id).pop(),st=Commerce.boardState(),L=Commerce.boardGet(id);
  const B={id:st.nextBid++,by:0,r:'etk',v:5,born:G.day,st:'pending',rounds:0};L.bids.push(B);L.rev++;if(!Commerce.boardReject(e3,id,B.id,L.rev).ok)throw Error('ret');
  const n=G.inbox.filter(x=>x.kind==='borsa'&&!x.hidden).pop();UI.noteSwipe(n.uid);Commerce.boardCancel(e3,id);out.push({id,uid:n.uid});}
 UI.notify({kind:'event',data:{id:EVENTS[0].id},key:'grup:karar',ico:'⚖',cls:'war',title:'GRUP karar',sub:'karar',pause:true});UI.noteSwipe(G.inbox.find(n=>n.key==='grup:karar').uid);
 UI.setSpeed(0);UI.closeModal();UI.refresh();UI.topbar();window.__cards=out;return out.length;}
const labels=page=>page.$$eval('#modal [data-a="pickOne"] .cht',els=>els.map(e=>e.textContent.trim()));
const state=page=>page.evaluate(()=>({borsa:G.inbox.filter(n=>n.kind==='borsa').map(n=>n.uid+':'+!!n.hidden).join(','),save:serialize().length+':'+(()=>{let h=0;const s=serialize();for(let i=0;i<s.length;i++)h=(h*31+s.charCodeAt(i))|0;return h;})(),rng:String(RND_STATE)}));
async function press(page,loc,touch){await loc.scrollIntoViewIfNeeded();const b=await loc.boundingBox();assert.ok(b,'düğme kutusu');
 const x=b.x+b.width/2,y=b.y+b.height/2;const hit=await page.evaluate(([x,y])=>{const el=document.elementFromPoint(x,y);return !!el&&!!el.closest('#modal');},[x,y]);assert.ok(hit,'elementFromPoint pencere dışı');
 if(touch)await page.touchscreen.tap(x,y);else await page.mouse.click(x,y);await page.waitForTimeout(120);}
async function run(){
 await new Promise(r=>server.listen(0,'127.0.0.1',r));
 const browser=await chromium.launch({executablePath:process.env.STARS_CHROMIUM_PATH,args:['--no-sandbox','--disable-dev-shm-usage']});
 let pass=0,fail=0;
 try{for(const [w,h,touch] of [[844,390,true],[1280,720,false]]){
  const ctx=await browser.newContext({viewport:{width:w,height:h},isMobile:touch,hasTouch:touch});
  try{const page=await ctx.newPage(),errors=[];page.on('pageerror',e=>errors.push(e.message));
   await page.goto('http://127.0.0.1:'+server.address().port);assert.equal(await page.evaluate(setup),24);
   const aria=await page.getAttribute('#topStatusBtn','aria-label');const count=+aria.split(' ')[0];
   const expect=await page.evaluate(()=>UI.topStatusItems().items.filter(x=>x.count).reduce((n,x)=>n+x.count,0));assert.equal(count,expect,'rozet');
   assert.ok(count<24,'rozet gizli borsa kartlarını sayıyor: '+count);
   const btn=page.locator('#topStatusBtn');if(touch)await btn.tap();else await btn.click();await page.waitForTimeout(150);
   let L=await labels(page);const gi=L.findIndex(l=>l==='💱 24 gizli borsa uyarısı'),ei=L.findIndex(l=>l==='▣ GRUP karar');
   assert.ok(gi>=0,'grup satırı yok: '+L.join(' | '));assert.ok(ei>=0&&ei<gi,'grup kararın arkasında değil');assert.equal(L.filter(l=>/reddedildi/.test(l)).length,0,'tek tek borsa satırı');
   const s0=await state(page);
   const openGroup=async()=>{await press(page,page.locator('#modal [data-a="pickOne"]').filter({hasText:'gizli borsa uyarısı'}),touch);};
   await openGroup();assert.match(await page.textContent('#modal .mhd'),/Gizli borsa uyarıları · 24/);L=await labels(page);assert.equal(L.length,25);
   const scroll=await page.evaluate(()=>{const m=document.querySelector('#modal .mbox');return {sh:m.scrollHeight,ch:m.clientHeight,ov:getComputedStyle(m).overflowY};});
   assert.ok(scroll.ov==='auto'||scroll.ov==='scroll','kaydırma');if(touch)assert.ok(scroll.sh>scroll.ch,'844×390 uzun liste kaydırılabilir olmalı');
   assert.deepEqual(await state(page),s0,'grup açmak Save8 / RNG / kartları değiştirdi');
   await press(page,page.locator('#modal [data-a="closem"]').last(),touch);assert.equal((await state(page)).borsa,s0.borsa,'vazgeç kartları değiştirdi');assert.equal(await page.evaluate(()=>document.querySelector('#modal').classList.contains('hidden')),true,'pencere kapanmadı');
   if(touch)await btn.tap();else await btn.click();await page.waitForTimeout(150);await openGroup();
   await press(page,page.locator('#modal [data-a="pickOne"]').filter({hasText:'Durum listesine dön'}),touch);assert.match(await page.textContent('#modal .mhd'),/Savaşlar, olaylar ve durumlar/);
   assert.equal((await state(page)).borsa,s0.borsa,'geri kartları değiştirdi');
   await openGroup();const target=await page.evaluate(()=>window.__cards[3]);
   await press(page,page.locator('#modal [data-a="pickOne"]').nth(3),touch);
   const after=await page.evaluate(t=>({gone:!G.inbox.some(n=>n.uid===t.uid),hidden:G.inbox.filter(n=>n.kind==='borsa'&&n.hidden).length,grp:UI.topStatusItems().items.filter(x=>typeof x.open==='function').map(x=>x.label)}),target);
   assert.deepEqual(after,{gone:true,hidden:23,grp:['💱 23 gizli borsa uyarısı']});
   assert.deepEqual(errors,[]);pass++;console.log('PASS '+w+'×'+h+' · '+(touch?'gerçek dokunma':'fare')+' · rozet '+count+' · grup kararın arkasında · kaydırma '+scroll.sh+'/'+scroll.ch+' · aç / vazgeç / geri / tek kart');
  }catch(e){fail++;console.log('FAIL '+w+'×'+h+' — '+String(e&&e.message||e).split('\n')[0]);}finally{await ctx.close();}
 }}finally{await browser.close();server.close();}
 console.log('GEÇEN: '+pass+' KALAN: '+fail);process.exitCode=fail?1:0;}
run().catch(e=>{console.error(e);process.exitCode=1;});
