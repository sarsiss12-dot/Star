'use strict';

const assert=require('node:assert/strict');
const {createServer}=require('node:http');
const fs=require('node:fs/promises');
const path=require('node:path');
const {chromium}=require('playwright');

const root=path.resolve(__dirname,'..');
const types={'.html':'text/html','.js':'text/javascript','.css':'text/css','.json':'application/json'};
const server=createServer(async(req,res)=>{
  const file=path.resolve(root,'.'+new URL(req.url,'http://localhost').pathname.replace(/^\/$/,'/index.html'));
  if(!file.startsWith(root+path.sep))return res.writeHead(404).end();
  try{const content=await fs.readFile(file);res.writeHead(200,{'Content-Type':types[path.extname(file)]||'application/octet-stream'}).end(content);}
  catch{res.writeHead(404).end();}
});

async function run(){
  await new Promise(resolve=>server.listen(0,'127.0.0.1',resolve));
  const url='http://127.0.0.1:'+server.address().port;
  const browser=await chromium.launch({executablePath:process.env.STARS_CHROMIUM_PATH,args:['--no-sandbox']});
  try{
    for(const [width,height] of [[800,360],[844,390],[901,411],[915,412],[390,844],[1280,720]]){
      const hasTouch=width<1000;
      const context=await browser.newContext({viewport:{width,height},isMobile:hasTouch,hasTouch,serviceWorkers:'block'});
      try{
        const page=await context.newPage();
        await page.goto(url);
        await page.waitForFunction(()=>typeof setupGame==='function');
        const before=await page.evaluate(()=>{
          setupGame({...CFG,size:'ulu',aiCount:9,seed:11,pirates:false});ADVISOR_OFF=true;
          $('title').classList.add('hidden');enterGame(true);LOOP.on=false;UI.setSpeed(0);G.speed=0;
          const e=G.p,a=G.emps[1],b=G.emps[2];
          const start=$('warFatigueHud').hidden;
          e.war[1]=a.war[e.id]=e.war[2]=b.war[e.id]=true;e.exh={1:32,2:81};
          UI.drawWarFatigue();
          const hud=$('warFatigueHud'),rect=hud.getBoundingClientRect(),x=rect.left+rect.width/2,y=rect.top+rect.height/2;
          const under=document.elementFromPoint(x,y);
          window.penetrated=false;under.addEventListener('pointerup',ev=>{window.penetrated=ev.isTrusted;},{once:true});
          const opacity=getComputedStyle(hud).opacity;
          return {start,label:hud.textContent,x,y,under:under.id,opacity};
        });
        assert(before.start);assert.equal(before.label,'Savaş yorgunluğu %81');assert.equal(before.opacity,'0.7');
        assert.equal(before.under,height>width?'rotate':'map');
        if(hasTouch)await page.touchscreen.tap(before.x,before.y);else await page.mouse.click(before.x,before.y);
        assert(await page.evaluate(()=>window.penetrated));
        if(height>width){
          console.log(JSON.stringify({viewport:[width,height],input:'touch',rotateGate:true,under:before.under}));
          continue;
        }
        const snapshot=()=>page.evaluate(()=>({save:serialize(),rng:RND_STATE}));
        const save=await snapshot();
        await page.evaluate(()=>{UI.closeModal();UI.saveMenu();});
        const press=locator=>hasTouch?locator.tap():locator.click();
        await press(page.locator('#warFatigueToggle'));
        assert(await page.locator('#warFatigueHud').isHidden());
        await press(page.locator('#warFatigueToggle'));
        assert(await page.locator('#warFatigueHud').isVisible());
        const slider=page.locator('#warFatigueOpacity');
        await slider.focus();await slider.press('Home');
        assert.equal(await page.locator('#warFatigueHud').evaluate(el=>el.style.opacity),'0.2');
        await slider.press('End');
        assert.equal(await page.locator('#warFatigueHud').evaluate(el=>el.style.opacity),'1');
        const palette=()=>page.evaluate(()=>{
          View.selSys=G.sys[G.p.home];return {text:UI.p_sistem(),world:JSON.parse(serialize()).rs};
        });
        assert(!(await palette()).text.includes('data-building="aether_reaktor"'));
        await press(page.locator('#hideLockedConstruction'));
        assert((await palette()).text.includes('data-building="aether_reaktor"'));
        assert.deepEqual(await snapshot(),save);
        const peace=await page.evaluate(()=>{
          G.p.war[2]=G.emps[2].war[0]=false;UI.drawWarFatigue();
          const text=$('warFatigueHud').textContent;
          G.p.war[1]=G.emps[1].war[0]=false;UI.drawWarFatigue();
          return {text,hidden:$('warFatigueHud').hidden};
        });
        assert.deepEqual(peace,{text:'Savaş yorgunluğu %32',hidden:true});
        await page.reload();await page.waitForFunction(()=>typeof UI?.hideLockedConstruction==='function');
        const restored=await page.evaluate(()=>({fatigue:UI.warFatiguePreference(),filter:UI.hideLockedConstruction(),event:localStorage.getItem('stars:eventHud'),fleet:localStorage.getItem('stars:fleetHud')}));
        assert.deepEqual(restored,{fatigue:{show:true,opacity:100},filter:false,event:null,fleet:null});
        console.log(JSON.stringify({viewport:[width,height],input:hasTouch?'touch':'pointer',before,peace,restored,saveAndRng:true}));
      }finally{await context.close();}
    }
  }finally{await browser.close();server.close();}
}
run().catch(error=>{console.error(error);server.close();process.exitCode=1;});
