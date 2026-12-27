'use strict';
/* node konvoy-yuk.cjs <açık kültür Save8> [konvoy=64] [tur=5] — aynı kayıtta 0 / N normal / N boyutsal canlı konvoy: Commerce.tick süresi, rota araması sayısı, N=R=R2.
   8 devlet çifti; başkentler 1,8 D uzağa taşınır, aralarına bir hiperyol eklenir (her kolda aynı harita). Konvoylar ilk gerçek yüklemenin kopyasıdır; yük ölçümü, doğal oyun değil. */
const fs=require('fs'),crypto=require('crypto'),{runtime}=require('../../tests/helpers/runtime');
const [file,n='64',tur='5']=process.argv.slice(2),h=runtime({root:require('path').resolve(__dirname,'../..')});const sha=s=>crypto.createHash('sha256').update(s).digest('hex').slice(0,16);
h.sb.start=fs.readFileSync(file,'utf8');h.sb.now=()=>Number(process.hrtime.bigint())/1e6;
h.run(`var T=0,RT=0;function yukle(s){if(!deserialize(s))throw Error(JSON.stringify(saveLoadReject()));G.autoSave=false;G.speed=0;}
 const t0=Commerce.tick,r0=Commerce.route;Commerce.tick=function(d){const t=now();try{return t0.call(this,d);}finally{T+=now()-t;}};Commerce.route=function(...a){RT++;return r0.apply(this,a);};
 function kur(kol,n){yukle(start);const l=G.emps.filter(e=>!e.dead&&!e.wild&&!e.crisisSide&&e.home>=0&&!pariahMap()[e.id]&&G.sys[e.home].planets.some(p=>p.owner===e.id&&p.col)).slice(0,16),P=[];
  for(let i=0;i+1<l.length;i+=2)P.push([l[i],l[i+1]]);G.fleets=G.fleets.filter(f=>!G.emps[f.e]?.wild);const D=cultureWarpUnit(l[0]);
  for(const [a,b] of P){const s=G.sys[a.home],t=G.sys[b.home];t.x=s.x+1.8*D;t.y=s.y;if(!s.lanes.includes(t.id)){s.lanes=[...s.lanes,t.id];t.lanes=[...t.lanes,s.id];}
   for(const [x,y] of [[a,b],[b,a]]){const q=G.sys[x.home];q.cr=0;q.planets.find(p=>p.owner===x.id&&p.col).col.b.liman=6;x.contact[y.id]=true;(x.intel||(x.intel={}))[y.id]=3;delete x.war[y.id];if(x.embargo)delete x.embargo[y.id];x.overlord=null;Object.assign(x.res,{min:9000,ene:9000});if(!q.seen.includes(y.id))q.seen.push(y.id);}
   const c=cultureState(a);delete a.culture;const st=cultureState(a),go=id=>{const k=CULTURE_BY_ID.get(id);for(const r of k.req)go(r);if(!st.done.includes(id)){st.done.push(id);st.in+=k.k;st.out+=k.k;}};go('BB2');cultureOpAdd(a,{t:'warp_tek',k:'warp'});(s.built||(s.built={})).nav_merkez=a.id;}
  _cultureD.delete(G.sys);G._structAt=-1;G.commerce=Commerce.empty();Commerce.memoReset();updateVision();
  if(kol==='yok')return 0;const st=Commerce.state();
  for(const [a,b] of P){const o={from:a.id,to:b.id,give:[{t:'cargo',r:'min',v:10,source:a.home,target:b.home,...(kol==='boyutsal'?{dim:true}:{})}],want:[]};if(!executeDeal(o))throw Error(a.name+': '+dealQuote(o).reasons.join());}
  for(let i=0;i<3;i++){G.day++;Commerce.tick(1);}const k=st.convoys.slice();let id=Math.max(...k.map(v=>v.id));if(k.length!==P.length)throw Error('yükleme '+k.length);
  for(let i=0;st.convoys.length<n;i++){const v=JSON.parse(JSON.stringify(k[i%k.length]));v.id=++id;st.convoys.push(v);}if('nextConvoy' in st)st.nextConvoy=id+1;return st.convoys.length;}
 function gun(k){for(let i=0;i<k*2;i++){G.day+=.5;Commerce.tick(.5);}}
 function olc(){T=RT=0;gun(8);return {ms:T,rota:RT,canli:G.commerce.convoys.filter(v=>!Commerce.terminal(v)).length};}`);
const kollar={yok:[],normal:[],boyutsal:[]};for(let i=0;i<+tur;i++)for(const k of i%2?['boyutsal','normal','yok']:['yok','normal','boyutsal']){h.run(`kur('${k}',${+n})`);kollar[k].push(JSON.parse(h.run('JSON.stringify(olc())')));}
const med=a=>a.sort((x,y)=>x-y)[a.length>>1],out={kayit:file.split('/').pop(),konvoy:+n,gun:8,kollar:Object.fromEntries(Object.entries(kollar).map(([k,l])=>[k,{medyanMs:+med(l.map(x=>x.ms)).toFixed(2),rota:l[0].rota,canli:l[0].canli}]))};
const dongu=m=>{h.run(`kur('boyutsal',${+n})`);const y=()=>h.run('yukle(serialize())');if(m!=='N')y();h.run('gun(8)');if(m==='R2')y();h.run('gun(25)');return sha(h.run('serialize()'))+':'+h.run('RND_STATE+":"+G.commerce.convoys.filter(v=>v.status==="delivered").length');};
out.NRR2=['N','R','R2'].map(dongu);out.esit=new Set(out.NRR2).size===1;console.log(JSON.stringify(out,null,1));
