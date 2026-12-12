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
    const state=await page.evaluate(()=>({form:UI.instantState().amount,entry:$('instantMarket'),body:document.querySelector('.mktHome .dpBody')}).form);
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
    assert.deepEqual(errors,[]);
    console.log(JSON.stringify({width,height,touch,quote,result,before,after,crop}));
   }finally{await ctx.close();}
  }
 }finally{await browser.close();await new Promise(done=>server.close(done));}
}
run().catch(error=>{console.error(error);process.exitCode=1;});
