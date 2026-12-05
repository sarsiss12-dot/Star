'use strict';

const assert=require('node:assert/strict');
const fs=require('node:fs');
const http=require('node:http');
const path=require('node:path');
const {gunzipSync}=require('node:zlib');
const {createHash}=require('node:crypto');
const {chromium}=require('../../tests/node_modules/playwright');

const [control,candidate,input,out]=process.argv.slice(2);
const file=fs.readFileSync(input);
const save=(input.endsWith('.gz')?gunzipSync(file):file).toString();
const n=Number(process.env.SAMPLES||20);
assert(n>=4&&n%2===0);

async function serve(root){
  const server=http.createServer((req,res)=>{
    const pathname=new URL(req.url,'http://localhost').pathname;
    const local=path.resolve(root,'.'+(pathname==='/'?'/index.html':pathname));
    if(!local.startsWith(path.resolve(root)+path.sep)||!fs.existsSync(local)||!fs.statSync(local).isFile()){
      res.writeHead(404);res.end();return;
    }
    const types={'.html':'text/html; charset=utf-8','.js':'application/javascript; charset=utf-8','.css':'text/css'};
    res.setHeader('Content-Type',types[path.extname(local)]||'application/octet-stream');
    fs.createReadStream(local).pipe(res);
  });
  await new Promise(resolve=>server.listen(0,'127.0.0.1',resolve));
  return server;
}

function fixture(save){
  if(!deserialize(save))throw Error('Performans girdisi yüklenemedi');
  G.autoSave=false;G.speed=0;
  for(const l of G.market?.board?.list||[])if(Commerce.boardLive(l)){
    G.p.contact[l.by]=G.emps[l.by].contact[0]=true;
  }
  const active=Commerce.boardView(G.p).filter(l=>l.st==='open'&&l.until>G.day).length;
  const peers=G.emps.filter(e=>e.id!==0&&!e.dead&&!e.wild&&!e.crisisSide&&!isPurifier(e)).slice(0,3);
  const actors=[G.p,...peers],partner=peers[0];
  for(const a of actors)for(const b of actors)if(a!==b){
    a.contact[b.id]=true;a.war[b.id]=false;
    (a.intel||={})[b.id]=3;if(a.embargo)delete a.embargo[b.id];if(a.portTransit)delete a.portTransit[b.id];
  }
  (G.p.pact||={})[partner.id]=(partner.pact||={})[0]=true;
  G.p.res.etk=800;partner.res.etk=800;
  const chain=G.sys.filter(s=>s.owner===-1&&s.planets.length&&!s.planets.some(p=>p.col)).slice(0,10);
  if(chain.length!==10)throw Error('On ayrı boş sistem gerekli');
  const ids=new Set(chain.map(s=>s.id));
  for(const s of G.sys)s.lanes=s.lanes.filter(id=>!ids.has(id));
  chain.forEach((s,i)=>{
    s.cr=0;s.seen=actors.map(e=>e.id);s.surv=s.seen.slice();s.lanes=[];
    if(i)s.lanes.push(chain[i-1].id);
    if(i<9)s.lanes.push(chain[i+1].id);
  });
  const tpl=G.sys[G.p.home].planets.find(p=>p.col&&p.owner===0).col;
  for(const [i,e] of [G.p,peers[1],peers[2],partner].entries()){
    const s=chain[i*3],p=s.planets[0];p.owner=e.id;p.col=JSON.parse(JSON.stringify(tpl));
    p.col.e=e.id;p.col.b={liman:1};p.col.pop=120;p.col.q=[];e.colonies.unshift({s:s.id,p:0});s.owner=e.id;
  }
  G.feds=[];G.raids={};updateVision();
  Commerce.memoReset();
  const source=chain[0].id,target=chain[9].id;
  const opening=Commerce.preview(G.p,partner,source,target);
  return {active,partner:partner.id,source,target,opening};
}

function sample({mode,partner,source,target}){
  if(mode==='board'){
    UI.closeModal();G.speed=0;$('diploPane').classList.remove('show');
    const start=performance.now();
    UI.openMarket();
    const rows=$('diploPane').querySelectorAll('.mktRow').length;
    $('diploPane').getBoundingClientRect();
    return {ms:performance.now()-start,rows};
  }
  UI.closeModal();G.speed=0;$('diploPane').classList.remove('show');
  const start=performance.now();
  CommerceUI.form(partner);
  $('cargoSource').value=source;$('cargoTarget').value=target;
  $('cargoTarget').dispatchEvent(new Event('change'));
  $('modal').getBoundingClientRect();
  return {ms:performance.now()-start,reason:$('cargoReason').textContent,source:$('cargoSource').value,target:$('cargoTarget').value,partner:$('cargoPartner').value};
}

function p95(rows){
  const sorted=rows.map(x=>x.ms).sort((a,b)=>a-b),at=(sorted.length-1)*.95;
  return sorted[Math.floor(at)]+(sorted[Math.ceil(at)]-sorted[Math.floor(at)])*(at-Math.floor(at));
}
(async()=>{
  const servers=[await serve(control),await serve(candidate)];
  const browser=await chromium.launch({executablePath:process.env.STARS_CHROMIUM_PATH||'/usr/bin/chromium',args:['--no-sandbox','--disable-gpu']});
  try{
    const guests=[];
    for(const i of [0,1,0,0]){
      const ctx=await browser.newContext({viewport:{width:844,height:390},isMobile:true,hasTouch:true});
      const page=await ctx.newPage(),server=servers[i];
      await page.goto('http://127.0.0.1:'+server.address().port+'/');
      await page.waitForFunction(()=>typeof CommerceUI!=='undefined');
      const state=await page.evaluate(fixture,save);
      assert.equal(state.active,64);
      guests.push({page,state});
    }
    const data={input:createHash('sha256').update(file).digest('hex'),n,fixture:guests.map(g=>g.state)};
    fs.writeFileSync(out,JSON.stringify(data,null,2)+'\n');
    for(const mode of (process.env.STARS_UI_PERF_MODE?.split(',')||['board','transit'])){
      const run=({page,state})=>page.evaluate(sample,{...state,mode});
      for(let i=0;i<4;i++)for(const c of guests)await run(c);
      const ab=[[],[]],aa=[[],[]];
      for(let i=0;i<n/2;i++){
        const order=i%2?[1,0,0,1]:[0,1,1,0];
        for(const [rows,offset] of i%2?[[aa,2],[ab,0]]:[[ab,0],[aa,2]])
          for(const j of order)rows[j].push(await run(guests[j+offset]));
      }
      const deltas=[ab,aa].map(([a,b])=>({a:p95(a),b:p95(b),change:100*(p95(b)/p95(a)-1)}));
      data[mode]={ab,aa,deltas};
      fs.writeFileSync(out,JSON.stringify(data,null,2)+'\n');
      if(mode==='board')assert(ab.flat().every(row=>row.rows===64));
      else{
        const wrongA=ab[0].filter(row=>!/Gereken transit izni/.test(row.reason));
        const wrongB=ab[1].filter(row=>!/ticari liman izni/.test(row.reason));
        assert(!wrongA.length&&!wrongB.length,JSON.stringify({wrongA,wrongB}));
      }
      console.log(mode,JSON.stringify(deltas));
    }
  }finally{await browser.close();for(const s of servers)s.close();}
})().catch(error=>{console.error(error.stack);process.exitCode=1;});
