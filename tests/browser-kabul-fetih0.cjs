'use strict';
const assert=require('node:assert/strict');
const {createServer}=require('node:http');
const fs=require('node:fs/promises');
const path=require('node:path');
const {chromium}=require('playwright');

const root=path.resolve(__dirname,'..');
const mime={'.html':'text/html','.js':'text/javascript','.css':'text/css','.json':'application/json'};
const server=createServer(async(req,res)=>{
  const file=path.resolve(root,'.'+new URL(req.url,'http://localhost').pathname.replace(/^\/$/,'/index.html'));
  if(!file.startsWith(root+path.sep))return res.writeHead(404).end();
  try{res.writeHead(200,{'Content-Type':mime[path.extname(file)]||'application/octet-stream'}).end(await fs.readFile(file));}
  catch{res.end();}
});
async function run(){
  await new Promise(resolve=>server.listen(0,'127.0.0.1',resolve));
  const browser=await chromium.launch({executablePath:process.env.STARS_CHROMIUM_PATH,args:['--no-sandbox']});
  try{
    for(const [width,height] of [[800,360],[1280,720]]){
      const touch=width<1000;
      const context=await browser.newContext({viewport:{width,height},hasTouch:touch,isMobile:touch,serviceWorkers:'block'});
      try{
        const page=await context.newPage();page.setDefaultTimeout(10000);
        await page.goto('http://127.0.0.1:'+server.address().port);
        const fixture=await page.evaluate(()=>{
          setupGame({...CFG,seed:22,size:'s500',aiCount:9,pirates:false});
          ADVISOR_OFF=true;$('title').classList.add('hidden');enterGame(true);LOOP.on=false;UI.setSpeed(0);
          const p=G.p,o=G.emps[1];p.contact[o.id]=o.contact[p.id]=true;remember(p,o.id,'sistemAldi');
          p.res.etk=2e6;G.council=null;
          const free=G.sys.filter(s=>s.owner<0&&s.id!==p.home).slice(0,271),hidden=free.pop();
          for(const s of free){territoryOwnerSet(s,o.id);s.seen=[0];}
          territoryOwnerSet(hidden,o.id);hidden.seen=[];
          if(!G.sys[o.home].seen.includes(0))G.sys[o.home].seen.push(0);
          const rows=warFetihCandidates(p,o,{capital:true});
          UI.warGoalPick(o.id,'fetih');
          return {expected:rows.map(r=>r.id),name:rows[30].name,hidden:hidden.id,id:o.id,stock:p.res.etk};
        });
        assert(fixture.expected.length>256);
        assert(!fixture.expected.includes(fixture.hidden));
        const snapshot=()=>page.evaluate(()=>[serialize(),RND_STATE]);
        const press=action=>{const el=page.locator('#modal [data-a="'+action+'"]');return touch?el.tap():el.click();};
        await page.evaluate(()=>{G.p.res.etk=0;});
        await press('wgAll');
        await page.waitForFunction(()=>document.querySelector('.wgGo')?.disabled&&document.querySelector('.wgGoWhy')?.textContent.includes('yetersiz Etki'));
        await page.evaluate(stock=>{G.p.res.etk=stock;},fixture.stock);
        const before=await snapshot();
        await press('wgClear');
        await page.waitForFunction(()=>document.querySelector('.wgGo')?.disabled);
        const initialRows=await page.locator('.wgT').count();assert.equal(initialRows,40);
        await press('wgMore');
        await page.waitForFunction(()=>document.querySelector('#wgList').innerText.includes('Sayfa 2/'));
        await press('wgPrev');
        await page.waitForFunction(()=>document.querySelector('#wgList').innerText.includes('Sayfa 1/'));
        await page.locator('#wgSearch').fill(fixture.name);
        await page.waitForFunction(()=>document.querySelectorAll('.wgT').length===1);
        await press('wgAll');await press('wgAll');
        const selected=()=>page.evaluate(()=>UI._wgSel.targets.slice());
        assert.deepEqual(await selected(),fixture.expected);
        assert.equal(await page.locator('.wgT').count(),1);
        await press('wgTarget');assert.equal((await selected()).length,fixture.expected.length-1);
        await press('wgAll');assert.deepEqual(await selected(),fixture.expected);
        assert.deepEqual(await snapshot(),before,'seçimler Save8/RNG değiştirmiyor');
        await page.waitForFunction(()=>!document.querySelector('.wgGo')?.disabled);
        await press('wgGo');const confirm=page.locator('#warFinalConfirm');
        await confirm.waitFor({state:'visible'});
        await page.waitForFunction(()=>WarCoal.view?.preview?.ok||WarCoal.view?.preview?.blockers.length);
        const quote=await page.evaluate(()=>({n:WarCoal.view.preview.goal?.targets.length,cost:WarCoal.view.preview.cost,blockers:WarCoal.view.preview.blockers}));
        assert.deepEqual(quote.blockers,[]);assert.equal(quote.n,fixture.expected.length);
        assert.deepEqual(await snapshot(),before,'önizleme Save8/RNG değiştirmiyor');
        await (touch?confirm.tap():confirm.click());
        const outcome=await page.evaluate(id=>({war:G.p.war[id],targets:G.p.wg[id]?.targets,stock:G.p.res.etk}),fixture.id);
        assert.equal(outcome.war,true);assert.deepEqual(outcome.targets,fixture.expected);
        assert.equal(fixture.stock-outcome.stock,quote.cost);
        const retained=await page.evaluate(id=>{const saved=serialize();return deserialize(saved)&&G.p.wg[id]?.targets?.length;},fixture.id);
        assert.equal(retained,quote.n);
        console.log(JSON.stringify({viewport:[width,height],input:touch?'touch':'pointer',initialRows,targets:quote.n,cost:quote.cost,saveAndRng:true,retained}));
      }finally{await context.close();}
    }
    if(process.env.STARS_REAL_FETIH_SAVE){
      const page=await browser.newPage({viewport:{width:800,height:360},isMobile:true,hasTouch:true,serviceWorkers:'block'});
      await page.goto('http://127.0.0.1:'+server.address().port);
      const result=await page.evaluate(raw=>{
        if(!deserialize(raw))return null;
        ADVISOR_OFF=true;$('title').classList.add('hidden');enterGame(true);LOOP.on=false;UI.setSpeed(0);
        for(const o of G.emps){
          if(o.id===0||!G.p.contact[o.id]||o.dead||o.wild||o.crisisSide)continue;
          const rows=warFetihCandidates(G.p,o,{capital:true});
          if(rows.length){UI.warGoalPick(o.id,'fetih');return {count:rows.length};}
        }
        return {count:0};
      },await fs.readFile(process.env.STARS_REAL_FETIH_SAVE,'utf8'));
      assert(result&&result.count>0);
      await page.locator('#modal [data-a="wgAll"]').tap();
      const resultAfter=await page.evaluate(()=>({count:UI._wgSel.targets.length,disabled:!!document.querySelector('.wgGo')?.disabled}));
      assert.equal(resultAfter.count,result.count);
      console.log(JSON.stringify({realRecord:'2263.02',...resultAfter}));
      await page.close();
    }
  }finally{await browser.close();server.close();}
}
run().catch(error=>{console.error(error);server.close();process.exitCode=1;});
