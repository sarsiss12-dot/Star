// TİCARET-SAHA-MP-TAMAMLAMA.0 kopyası (research/ticaret-acil-eksikler0/perf-frame.cjs): yeni oyun yerine KAYITTAN (60/120/180. ay Save8) ve
// dördüncü kip "ilan" (Borsa → İLAN VER formu açık; Konsey borsaKur iki kolda aynı biçimde açılır). İlan kipinde ayrıca UI.boardFormHtml() süresi (20 çağrı).
// node perf-frame-kayit.cjs <K0 kökü> <aday kökü> <çıkış.json> <kayıt...>   (TUR=4)
'use strict';
// TİCARET-ACİL-EKSİKLER.0 kopyası (research/liman-harita-secim0/perf-frame.cjs): ST=<k> ortamıyla iki kolda aynı k Ticaret İstasyonu (built.tic_ist) eklenir.
// Kare maliyeti ABBA: node perf-frame.cjs <K0 kökü> <aday kökü> <çıkış.json> [tur=4]
// Aynı Chromium, iki ayrı bağlam (her kök kendi yerel sunucusundan). Her kolda aynı tohumla yeni oyun (100/9 tohum 11, 500/16 tohum 404), hız 0.
// Ölçüm: View.draw süresi (performance.now; gerçek rAF döngüsü) — normal kip 120 kare, diplomasi kipi 120 kare; adayda ayrıca liman seçim kipi 120 kare
// (oyuncu başkenti + en yakın 4 sistemde sentetik liman, ortak AI'da 4 liman). Ayrıca kare başına Commerce.route / preview / freightPlan çağrısı sayılır.
// Sıra ABBA (tur tek: A,B; çift: B,A). Sonuç p50 / p95 / ortalama; fark yüzde.
const path=require('path'),fs=require('fs'),http=require('http');
const {chromium}=require(require.resolve('playwright',{paths:[path.join(__dirname,'../../tests/node_modules')]}));
const [rA,rB,outFile,...SAVES]=process.argv.slice(2);const TUR=+(process.env.TUR||4);
function serve(root){root=path.resolve(root);const srv=http.createServer((q,r)=>{const u=decodeURIComponent(new URL(q.url,'http://x').pathname),f=path.join(root,u==='/'?'index.html':u.replace(/^\/+/,''));
  if(!f.startsWith(root)||!fs.existsSync(f)||fs.statSync(f).isDirectory()){r.writeHead(404);r.end();return;}
  const t={'.html':'text/html; charset=utf-8','.js':'text/javascript; charset=utf-8','.json':'application/json','.css':'text/css'}[path.extname(f)]||'application/octet-stream';r.writeHead(200,{'Content-Type':t});fs.createReadStream(f).pipe(r);});
  return new Promise(res=>srv.listen(0,'127.0.0.1',()=>res({srv,url:'http://127.0.0.1:'+srv.address().port+'/'})));}
const q=(xs,p)=>{xs=[...xs].sort((a,b)=>a-b);const i=(xs.length-1)*p,lo=Math.floor(i),hi=Math.min(lo+1,xs.length-1);return xs[lo]+(xs[hi]-xs[lo])*(i-lo);};
const st=xs=>({n:xs.length,p50:+q(xs,.5).toFixed(3),p95:+q(xs,.95).toFixed(3),mean:+(xs.reduce((a,b)=>a+b,0)/Math.max(1,xs.length)).toFixed(3)});
(async()=>{const A=await serve(rA),B=await serve(rB);const browser=await chromium.launch({executablePath:process.env.STARS_CHROMIUM_PATH||undefined,args:['--no-sandbox','--disable-gpu']});
 const out={roots:[path.resolve(rA),path.resolve(rB)],tur:TUR,stations:+(process.env.ST||0),cases:{}};
 try{for(const file of SAVES){const label=path.basename(file,'.json'),[seed,size,ai]=/s500/.test(label)?[404,'s500',16]:[11,'ulu',9],TXT=fs.readFileSync(file,'utf8');
  const pages=[];for(const S of [A,B]){const ctx=await browser.newContext({viewport:{width:844,height:390},isMobile:true,hasTouch:true,deviceScaleFactor:2});const p=await ctx.newPage();
    await p.goto(S.url);await p.evaluate(([seed,size,ai])=>{try{localStorage.clear();}catch{}resetSetupNaming();leaveTitle('setup');Object.assign(CFG,{seed,size:'orta',aiCount:3,pirates:false});safeRenderSetup();startGame();},[seed,size,ai]);
    await p.waitForFunction(()=>typeof G!=='undefined'&&G.p&&!document.getElementById('game').classList.contains('hidden'),undefined,{timeout:120000});
    await p.waitForTimeout(800);await p.evaluate(txt=>{if(!deserialize(txt))throw Error('kayıt');G.autoSave=false;
      if(G.council&&!G.council.dead){G.council.laws=G.council.laws||{};G.council.laws.borsaKur=true;}
      else G.council={name:'Ölçüm Konseyi',founder:0,members:G.emps.filter(e=>!e.dead&&!e.wild).map(e=>e.id),laws:{borsaKur:true},targeted:{},treasury:0,president:0,termStart:G.day,terms:{0:1},voteIn:12,vote:null,dead:false};
      if(typeof marketInit==='function')marketInit();UI.refresh();},TXT);await p.waitForTimeout(400);await p.evaluate(ST=>{window.__ST=ST;for(let i=0;i<6&&!document.getElementById('modal').classList.contains('hidden');i++){if(document.querySelector('#modal [data-a="advClose"]'))UI.act('advClose');else UI.closeModal();}UI.setSpeed(0);
      const c=window.__pf={n:{}};for(const k of ['route','preview','freightPlan']){const f=Commerce[k];Commerce[k]=function(){c.n[k]=(c.n[k]||0)+1;return f.apply(this,arguments);};}
      const d=View.draw;window.__pfT=[];View.draw=function(t){const a=performance.now();const r=d.call(this,t);window.__pfT.push(performance.now()-a);return r;};
      /* sentetik limanlar (iki kolda aynı): oyuncu başkenti + yakın boş sistemler, ilk temaslı olmayan AI'ya da */
      const me=G.p,o=G.emps.find(x=>x.id!==0&&!x.dead&&!x.wild);for(const [a,b] of [[me,o],[o,me]]){for(const k of ['contact','rel','intel','pact'])a[k]=a[k]||{};a.contact[b.id]=true;a.rel[b.id]=100;a.intel[b.id]=3;a.pact[b.id]=true;}
      const home=me.home,depth={[home]:0},qq=[home];for(const id of qq)for(const n of G.sys[id].lanes)if(depth[n]===undefined){depth[n]=depth[id]+1;qq.push(n);}
      const free=id=>{const s=G.sys[id];return s.planets.length&&s.planets.every(p=>!p.col&&p.owner<0)&&s.owner<0&&!s.nest;};const ids=qq.filter(free).slice(0,8);
      ids.forEach((id,i)=>{const sy=G.sys[id],pl=sy.planets[0];doColonize(i<4?me:o,sy,pl);pl.col.b.liman=1;pl.col.pop=150;for(const x of [0,o.id])if(!sy.seen.includes(x))sy.seen.push(x);});
      const hc=G.sys[home].planets.find(p=>p.col&&p.owner===0).col;hc.b.liman=1;window.__pfO=o.id;
      let k=0;for(const s of G.sys){if(k>=window.__ST)break;if(s.built&&Object.keys(s.built).length||s.planets.some(p=>p.col)||s.nest||s.owner>=0)continue;s.built=s.built||{};s.built.tic_ist=k%2?o.id:0;k++;}window.__STn=k;},+(process.env.ST||0));
    pages.push(p);}
  const rows={normal:[[],[]],diplomasi:[[],[]],ilan:[[],[]],secim:[[],[]],form:[[],[]],calls:[{},{}]};
  const frames=async(p,mode)=>p.evaluate(async mode=>{const c=window.__pf.n;const r0={...c};
    if(mode==='ilan'){UI.boardUi().tab='new';UI.openMarket();}else if(mode==='secim'&&typeof PortPick!=='undefined'){PortPick.start('perf',{partner:window.__pfO,back(){}});}else if(mode==='diplomasi'){MAP_MODE='diplomasi';}else MAP_MODE='siyasi';
    window.__pfT=[];await new Promise(res=>{let k=0;const f=()=>{if(++k<=120)requestAnimationFrame(f);else res();};requestAnimationFrame(f);});
    const t=window.__pfT.slice();let form=[];if(mode==='ilan'){for(let i=0;i<20;i++){const a=performance.now();UI.boardFormHtml();form.push(performance.now()-a);}UI.act('closeMarket');}if(typeof PortPick!=='undefined'&&PortPick.s)PortPick.cancel(null,false);MAP_MODE='siyasi';
    const d={};for(const k of Object.keys(c))d[k]=(c[k]||0)-(r0[k]||0);return {t,d,form,drawn:typeof PortPick!=='undefined'?PortPick.drawn:null};},mode);
  for(let i=0;i<TUR;i++)for(const a of (i%2?[1,0]:[0,1]))for(const mode of ['normal','diplomasi','ilan','secim']){if(mode==='secim'&&a===0&&!(await pages[0].evaluate(()=>typeof PortPick!=='undefined')))continue;
    const r=await frames(pages[a],mode);rows[mode][a].push(...r.t);if(r.form)rows.form[a].push(...r.form);const c=rows.calls[a];c[mode]=c[mode]||{};for(const [k,v] of Object.entries(r.d))c[mode][k]=(c[mode][k]||0)+v;}
  const C=out.cases[label]={};for(const mode of ['normal','diplomasi','ilan','secim','form']){const a=rows[mode][0],b=rows[mode][1];C[mode]={K0:a.length?st(a):null,aday:st(b),...(a.length?{fark:{p50:+((q(b,.5)/q(a,.5)-1)*100).toFixed(2),p95:+((q(b,.95)/q(a,.95)-1)*100).toFixed(2)}}:{})};}
  C.calls={K0:rows.calls[0],aday:rows.calls[1]};console.log(label,JSON.stringify(C));
  for(const p of pages)await p.context().close();}}
 finally{await browser.close();A.srv.close();B.srv.close();}
 fs.writeFileSync(outFile,JSON.stringify(out,null,1));})().catch(e=>{console.error(e);process.exit(1);});
