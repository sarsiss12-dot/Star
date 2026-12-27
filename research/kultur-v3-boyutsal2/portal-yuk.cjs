'use strict';
/* BOYUTSAL.2 yük ölçümü. Kullanım: node portal-yuk.cjs <kök> <açık kültür kaydı> [çıkış.json]
   Node: 0 / 1 / 10 / 50 portal çifti, 50'de ayrıca 40 geçiş ve 10 hazırlık → 30 günlük ilerleme (ABBA, aynı süreç), kayıt boyutu ve doğrulama süresi.
   Chromium: aynı çift sayılarında haritanın tam kare çizimi ve yalnız portal katmanı. Portallar sentetik fikstürdür. */
const path=require('path'),fs=require('fs'),http=require('http');const root=path.resolve(process.argv[2]),save=fs.readFileSync(process.argv[3],'utf8'),{runtime}=require(path.join(__dirname,'../../tests/helpers/runtime'));
const med=a=>{const s=[...a].sort((x,y)=>x-y);return Math.round(s[Math.floor(s.length/2)]*1000)/1000;},p95=a=>{const s=[...a].sort((x,y)=>x-y);return Math.round(s[Math.min(s.length-1,Math.floor(s.length*.95))]*1000)/1000;};
/* n çift: sistemlerin yarısı girişte; ilk üç çift aynı sistemden çıkar */
const FIX=`function fix(n,yuk){delete G.portals;if(n){G.portals=[];const S=G.sys.length,seen=new Set();for(let i=0;G.portals.length<n;i++){let a=i<3?0:(i*7)%S,b=(i*13+S/2|0)%S;if(a===b)continue;if(a>b)[a,b]=[b,a];const k=a+':'+b;if(seen.has(k))continue;seen.add(k);G.portals.push({id:G.portals.length+1,a,b,d:0});}}
 if(yuk){const E=G.emps.find(e=>e.culture&&!e.dead);for(let i=0;i<40;i++){const p=G.portals[i],f=newFleet(E,p.a,[{c:'ins',h:1}],'Y'+i);f.path=[p.b];f.mv={from:p.a,to:p.b,t:0,portal:p.id};f.sys=-1;}
  const s=cultureState(E);if(!s.done.includes('BB4'))s.done.push('BB4');for(let i=0;i<10;i++){const f=newFleet(E,E.home,[{c:'por',h:1}],'H'+i);cultureOpAdd(E,{t:'portal',f:f.id,s:E.home,y:(E.home+7+i)%G.sys.length,left:45});}}}`;
(async()=>{const out={kok:path.basename(root)};
 const h=runtime({root});h.sb.S=save;h.sb.now=()=>Number(process.hrtime.bigint())/1e6;h.run(FIX+`function gun(){const t=now();for(let i=0;i<20;i++){G.day+=.5;cultureTick(.5);stepFleets(.5);}return now()-t;}`);
 const load=(n,y)=>{if(!h.run('deserialize(S)'))throw Error(h.run('JSON.stringify(saveLoadReject())'));h.run(`G.autoSave=false;fix(${n},${!!y})`);};
 const arms=[[0,0],[1,0],[10,0],[50,0],[50,1]],T=Object.fromEntries(arms.map(a=>[a.join('+'),[]]));for(let r=0;r<4;r++)for(const a of r%2?[...arms].reverse():arms){load(...a);h.run('gun()');T[a.join('+')].push(h.run('gun()')/10);}
 out.gunMs=Object.fromEntries(Object.entries(T).map(([k,v])=>[k,{med:med(v),max:p95(v)}]));
 load(50,0);out.boyut={portal0:save.length,portal50:h.run('serialize().length')};h.run('var D=JSON.parse(serialize())');const e=[];for(let i=0;i<20;i++)e.push(h.run('(()=>{const t=now();const r=culturePortalEnvelopeIssue(D,true);if(r)throw Error(r);return now()-t;})()'));out.dogrulamaMs=med(e);
 const {chromium}=require(require.resolve('playwright',{paths:[path.join(__dirname,'../../tests/node_modules'),__dirname]}));
 const srv=http.createServer((q,r)=>{const u=new URL(q.url,'http://x').pathname,f=path.join(root,u==='/'?'index.html':u.slice(1));if(!fs.existsSync(f)){r.writeHead(404);return r.end();}r.writeHead(200,{'Content-Type':{'.html':'text/html; charset=utf-8','.js':'text/javascript; charset=utf-8'}[path.extname(f)]||'application/json'});fs.createReadStream(f).pipe(r);});await new Promise(r=>srv.listen(0,'127.0.0.1',r));
 const b=await chromium.launch({executablePath:process.env.STARS_CHROMIUM_PATH||undefined,args:['--no-sandbox','--disable-gpu']}),p=await (await b.newContext({viewport:{width:844,height:390},deviceScaleFactor:2})).newPage();await p.goto('http://127.0.0.1:'+srv.address().port+'/');
 out.kare=await p.evaluate(async([S,FIX])=>{resetSetupNaming();leaveTitle('setup');Object.assign(CFG,{seed:22,size:'kucuk',aiCount:1});startGame();await new Promise(r=>setTimeout(r,1500));(0,eval)(FIX);const res={};
  if(!deserialize(S))throw Error(JSON.stringify(saveLoadReject()));UI.setSpeed(0);G.autoSave=false;const xs=G.sys.map(s=>s.x),ys=G.sys.map(s=>s.y);View.cam.x=(Math.min(...xs)+Math.max(...xs))/2;View.cam.y=(Math.min(...ys)+Math.max(...ys))/2;View.cam.z=Math.min(View.vw/(Math.max(...xs)-Math.min(...xs)),View.vh/(Math.max(...ys)-Math.min(...ys)));
  const q=(a,k)=>{a.sort((x,y)=>x-y);return Math.round(a[Math.floor(a.length*k)]*1000)/1000;};const T={};
  for(let r=0;r<4;r++){const arms=[0,1,10,50];if(r%2)arms.reverse();for(const n of arms){fix(n);const t=T[n]||(T[n]={tam:[],katman:[]});const kare=()=>new Promise(r=>requestAnimationFrame(r)),flush=()=>View.g.getImageData(0,0,1,1);
   /* her örnek ayrı karede ve boyama tamamlanınca biter (kuyrukta kalan boyama sonraki örneğe yazılmasın) */
   for(let i=0;i<40;i++){await kare();flush();let a=performance.now();View.draw(1000+i*16);flush();t.tam.push(performance.now()-a);await kare();flush();a=performance.now();PortalUI.draw(View.g,1000+i*16);flush();t.katman.push(performance.now()-a);}t.simge=PortalUI.hits.length;await new Promise(r=>setTimeout(r,20));}}
  for(const n in T)res[n]={simge:T[n].simge,tamMed:q(T[n].tam,.5),tamP95:q(T[n].tam,.95),katmanMed:q(T[n].katman,.5),katmanP95:q(T[n].katman,.95)};res.sistem=G.sys.length;return res;},[save,FIX]);await b.close();srv.close();
 const j=JSON.stringify(out,null,1);if(process.argv[4])fs.writeFileSync(process.argv[4],j);console.log(j);})().catch(e=>{console.error(e);process.exit(1);});
