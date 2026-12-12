'use strict';
const assert=require('node:assert/strict');
const fs=require('node:fs/promises');
const path=require('node:path');
const {createServer}=require('node:http');
const {chromium}=require('playwright');

const root=path.resolve(__dirname,'..');
const out=path.resolve(process.env.STARS_OUTPUT||'/tmp/stars-borsa-v2');
const server=createServer(async(req,res)=>{
 const url=new URL(req.url,'http://localhost');
 const file=path.resolve(root,'.'+(url.pathname==='/'?'/index.html':url.pathname));
 if(!file.startsWith(root+path.sep))return res.writeHead(403).end();
 const types={'.html':'text/html','.js':'text/javascript','.css':'text/css','.json':'application/json'};
 try{const data=await fs.readFile(file);res.writeHead(200,{'Content-Type':types[path.extname(file)]||'application/octet-stream'}).end(data);}
 catch{res.writeHead(404).end();}
});
function fixture(){
 setupGame({...CFG,size:'ulu',aiCount:9,seed:11,strategic:true});
 G.autoSave=false;ADVISOR_OFF=true;
 $('title').classList.add('hidden');enterGame(true);UI.setSpeed(0);UI.closeModal();
 G.council={name:'Sınama',founder:0,members:G.emps.map(e=>e.id),laws:{borsaKur:true},targeted:{},treasury:0,president:0,termStart:G.day,terms:{0:1},voteIn:12,vote:null,dead:false};
 Object.assign(G.p.res,{ene:2000,min:2000,ala:2000,yiy:2000,tuk:2000});
 UI.act('mktTrade','');
}
async function federationMatrix(page,ctx,touch){
 await page.evaluate(()=>{
  UI.act('closeMarket','');
  for(const members of [[0,1,2],[3,4,5]]){
   const leader=members[0];
   const f={id:++G.fedUid,name:'Sınama Birliği '+leader,type:'bilimsel',members,leader,founder:leader,
    laws:{savasOnay:true},charter:fedDefaultCharter('bilimsel'),nextVote:G.day+90,vote:null,
    treasury:0,founded:G.day,typeSince:G.day,cohesion:100};
   for(const id of members)for(const o of G.emps){
    if(id===o.id)continue;
    const e=G.emps[id];
    (e.contact||={})[o.id]=true;(e.intel||={})[o.id]=3;e.rel[o.id]=70;
    if(members.includes(o.id))(e.ally||={})[o.id]=true;
   }
   G.feds.push(f);fedNormalize(f);fedRefreshRepresentation(f,true);
  }
  G.p.res.etk=0;G.p.res.ene=40;G.p.res.ala=10;
  G.emps[1].war[6]=true;G.emps[6].war[1]=true;
  UI.openFed();
 });
 const activate=control=>touch?control.tap():control.click();
 const state=()=>page.evaluate(()=>JSON.stringify({fed:G.feds,stocks:G.p.res,war:G.p.war,rng:RND_STATE}));
 const cdp=touch?await ctx.newCDPSession(page):null;
 const choose=tab=>activate(page.locator('.fedTabs [data-x="'+tab+'"]'));
 const rows=[];
 async function check(action,selector,matches,{details=false,root='#diploPane'}={}){
  const grouping=page.locator(root);
  if(details){
   const captions=grouping.locator('details:not([open]) > summary').filter({hasText:details});
   if(await captions.count())await activate(captions.first());
  }
  const button=grouping.locator(selector).first();
  await button.scrollIntoViewIfNeeded();
  const expect=await button.getAttribute('aria-description');
  assert.match(expect,matches,action+' · '+expect);
  const prior=await state();
  const tip=page.getByRole('tooltip');
  if(touch){
   const target=await button.boundingBox();
   await cdp.send('Input.dispatchTouchEvent',{type:'touchStart',touchPoints:[{x:target.x+target.width/2,y:target.y+target.height/2}]});
   await tip.waitFor({state:'visible'});
   assert.equal(await tip.innerText(),expect);
   await cdp.send('Input.dispatchTouchEvent',{type:'touchEnd',touchPoints:[]});
  }else{
   await button.focus();
   await page.keyboard.press('Shift+Tab');await page.keyboard.press('Tab');
   await tip.waitFor({state:'visible'});
   assert.equal(await tip.innerText(),expect);
  }
  assert.equal(await state(),prior,action);
  rows.push({action,description:expect,unchanged:true});
 }
 await check('fon ve acil hibe','[data-a="fedGrant"]',/500 alaşım.*1.000 enerji.*Kullanılamıyor/);
 await choose('members');
 await check('üyeler','[data-a="fedMember"]:not([aria-disabled])',/Üyenin bilinen diplomatik bilgilerini/);
 await check('başkan seçimi','[data-x^="elect:"]',/Başkanlık.*federal gemi/i);
 await check('üyelik önerisi','[data-x^="admit:"]',/adayın ayrıca kabulü/,{details:/Üyelik önerisi gönder/});
 await check('ihraç','[data-x^="expel:"]',/Hedef oy kullanamaz/);
 await choose('laws');
 await check('yasa','[data-a="fedLawPropose"]',/60 Etki.*Kullanılamıyor/);
 await choose('manage');
 await check('anayasa','[data-x^="charter:"]',/100 Etki/,{details:/Anayasa ve tür reformu/});
 await check('tür reformu','[data-x^="reform:"]',/150 Etki/);
 await check('ayrılma','[data-a="fedLeave"]',/Üyeliği bırakır/);
 await choose('military');
 await check('ortak savaş','[data-x^="newWar:"]',/onay savaşı başlatmaz.*evet oyu/i,{details:/Ortak savaş kararları/});
 await check('mevcut savaşa katılım','[data-x^="joinWar:"]',/mevcut savaşa destek.*evet oyu/i);
 await check('dış federasyona karşı öneri','[data-a="fedWarOpen"]',/ortak savaş önerisinin koşullarını/);
 await check('savaş izni','[data-a="fedWarRequest"]',/savaş izni ister/,{details:/Savaş izni önerileri/});
 await page.evaluate(()=>{
  G.p.res.etk=400;
  const key=Object.keys(FED_LAWS).find(k=>k!=='savasOnay');
  if(!proposeFedLaw(G.p,key).ok)throw new Error('Açık pusula oluşturulamadı');
  UI.openFed();
 });
 await choose('votes');
 await check('açık oylama','[data-a="fedVoteNow"]',/Açık pusulayı/);
 await activate(page.locator('#diploPane .fedTabBody [data-a="fedVoteNow"]').last());
 await check('arşiv pusulası','[data-a="inboxYes"], [data-a="fedYes"]',/evet oyu/i,{root:'#modal'});
 return rows;
}
async function run(){
 await fs.mkdir(out,{recursive:true});await new Promise(done=>server.listen(0,'127.0.0.1',done));
 const browser=await chromium.launch({executablePath:process.env.STARS_CHROMIUM_PATH,args:['--no-sandbox','--disable-dev-shm-usage']});
 try{
  const matrix=process.env.BV_FED_MATRIX==='1';
  for(const [width,height] of matrix?[[915,412],[1280,720]]:[[800,360],[844,390],[915,412],[1280,720]]){
   const touch=width<1000,ctx=await browser.newContext({viewport:{width,height},hasTouch:touch,isMobile:touch,serviceWorkers:'block'});
   try{
    const page=await ctx.newPage(),errors=[];page.on('pageerror',e=>errors.push(e.message));
    await page.goto('http://127.0.0.1:'+server.address().port);
    await page.evaluate(fixture);
    if(matrix){
     const rows=await federationMatrix(page,ctx,touch);
     assert.deepEqual(errors,[]);
     await page.screenshot({path:path.join(out,'federasyon-pusula-'+width+'x'+height+'.png')});
     console.log(JSON.stringify({width,height,touch,rows}));
     continue;
    }
    const btn=(a,x)=>page.locator('#instantMarket [data-a="'+a+'"]'+(x?'[data-x="'+x+'"]':''));
    const hit=(a,x)=>touch?btn(a,x).tap():btn(a,x).click();
    const picks=await btn('instantSelect').evaluateAll(xs=>xs.map(x=>x.dataset.x));
    assert.deepEqual(picks,['sat','al'].flatMap(s=>['ene','min','ala','yiy','tuk'].map(r=>s+':'+r)));
    await hit('instantSelect','sat:min');await hit('instantSelect','al:tuk');await hit('instantFlip');
    await hit('instantStep','=100');
    const before=await page.evaluate(()=>({tuk:G.p.res.tuk,min:G.p.res.min,rng:RND_STATE,seq:G.market.instantSeq||0}));
    const quote=await page.locator('#instantQuote').innerText();
    assert.match(quote,/100 Tüketim Malı ver/);assert.match(quote,/komisyon %28/);
    const state=await page.evaluate(()=>UI.instantState().amount);
    assert.equal(state,100);
    await btn('instantCommit').scrollIntoViewIfNeeded();
    const crop=await btn('instantCommit').boundingBox();
    assert(crop.x>=0&&crop.x+crop.width<=width+1);
    await page.screenshot({path:path.join(out,'hizli-'+width+'x'+height+'.png')});
    const stamp=await btn('instantCommit').getAttribute('data-x');
    await hit('instantCommit');
    const result=await page.locator('#instantResult').innerText();
    assert.match(result,/İşlendi/);
    await page.evaluate(stamp=>UI.act('instantCommit',stamp),stamp);
    assert.match(await page.locator('#instantResult').innerText(),/Kur değişti/);
    const after=await page.evaluate(()=>({tuk:G.p.res.tuk,min:G.p.res.min,rng:RND_STATE,seq:G.market.instantSeq}));
    assert.equal(before.tuk-after.tuk,100);assert(after.min>before.min);assert.equal(after.seq,before.seq+1);assert.equal(after.rng,before.rng);
    const entry=page.locator('[data-a="mktTab"][data-x="list"]');
    if(touch)await entry.tap();else await entry.click();
    assert.equal(await page.locator('.mktBoard[data-view="list"]').count(),1);
    if(width===800){
     const f=await page.evaluate(()=>{
      const a=G.p,b=G.emps[1],home=G.sys[a.home],origin=home.planets.find(p=>p.col&&p.owner===a.id);
      const neighbor=home.lanes.map(i=>G.sys[i]).find(s=>s.owner<0&&s.planets.length&&!s.planets.some(p=>p.col));
      origin.col.b.liman=2;origin.col.pop=120;const p=neighbor.planets[0];
      p.owner=b.id;p.col=JSON.parse(JSON.stringify(origin.col));p.col.e=b.id;
      b.colonies.push({s:neighbor.id,p:0});neighbor.owner=b.id;
      for(const s of [home,neighbor])for(const id of [a.id,b.id])if(!s.seen.includes(id))s.seen.push(id);
      for(const [e,o] of [[a,b],[b,a]]){
       (e.contact||={})[o.id]=true;(e.rel||={})[o.id]=80;(e.intel||={})[o.id]=3;
       (e.war||={})[o.id]=false;e.civics=[];
      }
      b.ai=false;b.res.ene=5000;b.inc.ene=200;a.res.yiy=3200;a.inc.yiy=-15;a.res.etk=300;
      const r=Commerce.boardPost(a,{side:'buy',r:'ene',v:100,mode:'monthly',every:30,months:12,price:{r:'yiy',v:78},days:0});
      const bid=Commerce.boardBid(b,r.id,null);a.res.yiy=0;
      return {r,bid,count:Commerce.state().contracts.length};
     });
     assert(f.r.ok&&f.bid.ok,JSON.stringify(f));
     await page.locator('[data-a="mktTab"][data-x="offers"]').tap();
     const pay=page.locator('.mktPay').first();
     assert.match(await pay.innerText(),/78 gerekli · 0 mevcut · 78 eksik/);
     const accept=page.locator('[data-a="mktAccept"]').first();
     assert.equal(await accept.getAttribute('aria-disabled'),'true');
     await accept.tap({force:true});
     const pending=await page.evaluate(id=>({st:Commerce.boardGet(id).st,food:G.p.res.yiy,count:Commerce.state().contracts.length}),f.r.id);
     assert.deepEqual(pending,{st:'open',food:0,count:f.count});
     await page.screenshot({path:path.join(out,'ilk-yuk-800x360.png')});
     console.log(JSON.stringify({firstLoad:await pay.innerText(),pending}));
     await page.evaluate(()=>{
      UI.act('closeMarket','');
      (G.p.pact||={})[1]=true;(G.emps[1].pact||={})[0]=true;
      G.p.res.nul=20;G.p.inc.nul=3;
      UI.act('commerceNew','1');
     });
     const options=await page.locator('#cargoGive option').evaluateAll(rows=>rows.map(o=>o.value));
     const strategic=await page.evaluate(()=>[...STRATEGIC_IDS]);assert(strategic.every(k=>options.includes(k)));
     await page.locator('#cargoGive').selectOption('nul');
     await page.locator('#cargoWant').selectOption('aet');
     await page.locator('#cargoGiveN').fill('2');await page.locator('#cargoGiveN').dispatchEvent('change');
     await page.evaluate(()=>{
      const s=G.sys[+$('cargoTarget').value];
      const p=s.planets.find(p=>p.col&&p.owner===1);delete p.col.b.liman;
      CommerceUI.refreshTarget();
     });
     assert.equal(await page.locator('#cargoTarget').inputValue(),'');
     await page.locator('[data-a="commercePropose"]').tap();
     assert.match(await page.locator('#cargoReason').innerText(),/Çıkış ve varış limanı geçerli seçilmeli/);
     const count=await page.evaluate(()=>Commerce.state().contracts.length);assert.equal(count,f.count);
     console.log(JSON.stringify({monthlyMaterials:strategic,removedTerminal:true,contracts:count}));
    }
    if(width===915){
     await page.evaluate(()=>{
      UI.act('closeMarket','');
      const members=[0,1,2],f={id:++G.fedUid,name:'Sınama Federasyonu',type:'bilimsel',members,leader:0,founder:0,laws:{},
       charter:fedDefaultCharter('bilimsel'),nextVote:G.day+90,vote:null,treasury:0,founded:G.day,typeSince:G.day,cohesion:100};
      for(const id of members)for(const other of members)if(id!==other){
       (G.emps[id].contact||={})[other]=true;(G.emps[id].ally||={})[other]=true;G.emps[id].rel[other]=70;
      }
      G.feds.push(f);fedNormalize(f);fedRefreshRepresentation(f,true);G.p.res.etk=0;UI.openFed();
     });
     await page.locator('#diploPane [data-a="fedTab"][data-x="laws"]').tap();
     const laws=page.locator('.fedLawTable [data-a="fedLawPropose"][aria-disabled="true"]').first();
     assert.match(await laws.getAttribute('aria-description'),/Etki/);
     await laws.scrollIntoViewIfNeeded();const target=await laws.boundingBox();
     const cdp=await ctx.newCDPSession(page);
     const before=await page.evaluate(()=>({vote:findFed(G.p).vote,etk:G.p.res.etk}));
     await cdp.send('Input.dispatchTouchEvent',{type:'touchStart',touchPoints:[{x:target.x+target.width/2,y:target.y+target.height/2}]});
     const tip=page.getByRole('tooltip');await tip.waitFor({state:'visible'});
     const help=await tip.innerText();assert.match(help,/Kullanılamıyor/);
     await page.screenshot({path:path.join(out,'federasyon-yardim-915x412.png')});
     await cdp.send('Input.dispatchTouchEvent',{type:'touchEnd',touchPoints:[]});
     assert.deepEqual(await page.evaluate(()=>({vote:findFed(G.p).vote,etk:G.p.res.etk})),before);
     console.log(JSON.stringify({help,unchanged:before}));
    }
    assert.deepEqual(errors,[]);
    console.log(JSON.stringify({width,height,touch,quote,result,before,after,crop}));
   }finally{await ctx.close();}
  }
 }finally{await browser.close();await new Promise(done=>server.close(done));}
}
run().catch(error=>{console.error(error);process.exitCode=1;});
