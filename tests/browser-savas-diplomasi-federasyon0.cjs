'use strict';
const assert=require('node:assert/strict'),fs=require('node:fs/promises'),path=require('node:path');
const {createServer}=require('node:http'),{chromium}=require('playwright');
const B=path.resolve(__dirname,'..'),A=path.resolve(process.env.STARS_SDF_ROOT||B);
const out=path.resolve(process.env.STARS_OUTPUT||'/tmp/stars-sdf-sp');
const server=createServer(async(req,res)=>{
  const {pathname}=new URL(req.url,'http://localhost'),root=pathname.startsWith('/A/')?A:B;
  const file=path.resolve(root,pathname.slice(3)||'index.html');
  if(!file.startsWith(root+path.sep))return res.writeHead(403).end();
  const types={'.html':'text/html','.js':'text/javascript','.css':'text/css','.json':'application/json'};
  try{res.writeHead(200,{'Content-Type':types[path.extname(file)]||'application/octet-stream'}).end(await fs.readFile(file));}catch{res.end();}
});
function fixture(){
  setupGame({...CFG,size:'ulu',aiCount:9,seed:11,strategic:true});G.autoSave=false;ADVISOR_OFF=true;
  $('title').classList.add('hidden');enterGame(true);UI.setSpeed(0);UI.closeModal();
  const [a,b,c]=G.emps,ids=[a.id,b.id,c.id];
  for(const e of [a,b,c]){e.civics=[];e.mizac='yayilmaci';for(const id of ids){if(id===e.id)continue;e.contact[id]=true;e.ally[id]=true;e.rel[id]=70;}}
  const f={id:++G.fedUid,name:'Sınama Federasyonu',type:'bilimsel',members:ids,leader:a.id,founder:a.id,
    laws:{},charter:fedDefaultCharter('bilimsel'),nextVote:G.day+90,vote:null,treasury:0,founded:G.day,typeSince:G.day,cohesion:100};
  G.feds.push(f);fedNormalize(f);fedRefreshRepresentation(f,true);
  const home=G.sys[a.home],far=G.sys.reduce((m,s)=>dist(home,s)>dist(home,m)?s:m,home);
  const fleets=Array.from({length:9},(_,i)=>newFleet(a,i===1?far.id:home.id,Array.from({length:4},()=>({c:'kor'})),'Çok Uzun Yıldız Muhafızları '+(i+1)));
  View.sel=fleets[0];View.center(home.x,home.y);View.cam.z=.85;UI.tab('filo');
  window.sdf={home,far,f,fleets};return fleets.map(f=>f.id);
}
const pin='#panel [data-a="fleetQuickPin"]';
const pick=id=>`#fleetQuickbar button[data-x="${id}"]`;
const cam=()=>({x:View.cam.x,y:View.cam.y,z:View.cam.z,pan:View._pan??null,aim:View.aimFleet??null});
async function run(){
  await fs.mkdir(out,{recursive:true});await new Promise(done=>server.listen(0,'127.0.0.1',done));
  const browser=await chromium.launch({executablePath:process.env.STARS_CHROMIUM_PATH,args:['--no-sandbox','--disable-dev-shm-usage']});
  const output=[];
  try{
    for(const [width,height] of [[800,360],[844,390],[915,412]]){
      for(const arm of ['A','B']){
        const ctx=await browser.newContext({viewport:{width,height},hasTouch:true,isMobile:true,serviceWorkers:'block'});
        try{
          const page=await ctx.newPage(),errors=[];page.on('pageerror',e=>errors.push(e.message));
          await page.goto(`http://127.0.0.1:${server.address().port}/${arm}/`);
          const ids=await page.evaluate(fixture);
          for(const id of ids){await page.evaluate(id=>{View.sel=G.fleets.find(f=>f.id===id);UI.tab('filo');},id);await page.locator(pin).tap();}
          const before=await page.evaluate(cam),size=await page.locator('#fleetQuickbar').evaluate(bar=>{
            const r=bar.firstElementChild.getBoundingClientRect();return {card:{width:r.width,height:r.height},visible:bar.clientWidth,content:bar.scrollWidth};
          });
          await page.locator(pick(ids[1])).tap();assert.deepEqual(await page.evaluate(cam),before);
          assert.equal(await page.evaluate(()=>View.sel.id),ids[1]);
          if(arm==='A'){output.push({arm,width,height,...size});continue;}
          assert(size.content>size.visible&&size.card.height>=40&&size.card.width>=80);
          assert(size.card.height<output.at(-1).card.height&&size.card.width<output.at(-1).card.width);
          const card=page.locator(pick(ids[1]));assert.equal(await card.locator(':scope > *').count(),2);
          const power0=await card.locator('b').innerText();
          await page.evaluate(()=>{sdf.fleets[1].ships.push({c:'kor',h:1});UI.tick();});
          assert.notEqual(await card.locator('b').innerText(),power0);
          await page.locator(pick(ids[0])).tap();await page.screenshot({path:path.join(out,`filo-${width}x${height}.png`)});
          await page.evaluate(()=>UI.openFed());
          const tab=page.locator('#diploPane button[data-a="fedTab"][data-x="members"]');
          const point=await tab.boundingBox(),x=point.x+point.width/2,y=point.y+point.height/2;
          const devtools=await ctx.newCDPSession(page);
          await devtools.send('Input.dispatchTouchEvent',{type:'touchStart',touchPoints:[{x,y}]});
          const tip=page.getByRole('tooltip');await tip.waitFor({state:'visible'});
          const shown=await tip.innerText(),rect=await tip.boundingBox();assert.match(shown,/seçilen bölüm/i);
          assert(rect.x>=0&&rect.x+rect.width<=width+1&&rect.y+rect.height<=height+1);
          await page.screenshot({path:path.join(out,`fed-${width}x${height}.png`)});
          await devtools.send('Input.dispatchTouchEvent',{type:'touchEnd',touchPoints:[]});
          assert.notEqual(await page.evaluate(()=>UI.fedTab),'members','uzun basma işlemi tetiklememeli');
          await tab.tap();assert.equal(await page.evaluate(()=>UI.fedTab),'members');
          const annotated=await page.locator('#diploPane button[data-a]').evaluateAll(buttons=>buttons.every(b=>!!b.dataset.fedHelp));
          assert(annotated);
          await page.evaluate(()=>{G.p.res.etk=0;});
          await page.locator('#diploPane [data-a="fedTab"][data-x="laws"]').tap();
          const disabledLaw=page.locator('.fedLawTable button[data-a="fedLawPropose"][aria-disabled="true"]').first();
          await disabledLaw.scrollIntoViewIfNeeded();
          const lawRect=await disabledLaw.boundingBox();
          await devtools.send('Input.dispatchTouchEvent',{type:'touchStart',touchPoints:[{x:lawRect.x+lawRect.width/2,y:lawRect.y+lawRect.height/2}]});
          await tip.waitFor({state:'visible'});
          const lawHelp=await tip.innerText();
          assert.match(lawHelp,/60 Etki/);assert.match(lawHelp,/Kullanılamıyor/);
          const reason=await disabledLaw.getAttribute('data-help-reason');
          assert(reason);assert(lawHelp.includes(await page.evaluate(s=>{const t=document.createElement('textarea');t.innerHTML=s;return t.value;},reason)));
          await devtools.send('Input.dispatchTouchEvent',{type:'touchEnd',touchPoints:[]});
          assert.equal(await page.evaluate(()=>sdf.f.vote),null);
          await disabledLaw.focus();
          await page.keyboard.press('Enter');
          assert.equal(await page.evaluate(()=>sdf.f.vote),null);
          await page.locator('#diploPane [data-a="closeFed"]').tap();
          await page.evaluate(()=>{
            const s=sdf.home,ids=Object.keys(STRATEGIC);s.planets=s.planets.map((p,i)=>i<Math.min(2,s.planets.length)?{...p,strategic:ids[i]}:p);
            if(!s.surv.includes(G.p.id))s.surv.push(G.p.id);
            View.sel=null;View.selSys=s;View.center(s.x,s.y);UI.tab('sistem');
          });
          const known=await page.evaluate(()=>strategicMapDeposits(G.p,sdf.home));assert(known.includes('nul'));
          const layer=page.locator('#strategicMapBtn');await page.locator('[data-a="grpTog"][data-x="map"]').tap();
          await layer.tap();assert.equal(await page.evaluate(()=>View.strategicLabels),false);
          await layer.tap();assert.equal(await page.evaluate(()=>View.strategicLabels),true);
          await page.locator('[data-a="grpTog"][data-x="map"]').tap();
          await page.screenshot({path:path.join(out,`yatak-${width}x${height}.png`)});
          assert.deepEqual(errors,[]);
          output.push({arm,width,height,...size,tooltip:shown,disabledLaw:lawHelp,camera:before,known,power0});
          console.log('PASS '+width+'×'+height+' · '+JSON.stringify(output.at(-1)));
        }finally{await ctx.close();}
      }
    }
  }finally{await fs.writeFile(path.join(out,'sp.json'),JSON.stringify(output,null,2)+'\n');await browser.close();server.close();}
}
run().catch(e=>{console.error(e);server.close();process.exitCode=1;});
