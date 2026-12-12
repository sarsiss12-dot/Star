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
async function run(){
 await fs.mkdir(out,{recursive:true});await new Promise(done=>server.listen(0,'127.0.0.1',done));
 const browser=await chromium.launch({executablePath:process.env.STARS_CHROMIUM_PATH,args:['--no-sandbox','--disable-dev-shm-usage']});
 try{
  for(const [width,height] of [[800,360],[844,390],[915,412],[1280,720]]){
   const touch=width<1000,ctx=await browser.newContext({viewport:{width,height},hasTouch:touch,isMobile:touch,serviceWorkers:'block'});
   try{
    const page=await ctx.newPage(),errors=[];page.on('pageerror',e=>errors.push(e.message));
    await page.goto('http://127.0.0.1:'+server.address().port);
    await page.evaluate(fixture);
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
    }
    assert.deepEqual(errors,[]);
    console.log(JSON.stringify({width,height,touch,quote,result,before,after,crop}));
   }finally{await ctx.close();}
  }
 }finally{await browser.close();await new Promise(done=>server.close(done));}
}
run().catch(error=>{console.error(error);process.exitCode=1;});
