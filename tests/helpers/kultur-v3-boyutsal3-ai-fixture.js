'use strict';
/* KÜLTÜR-V3-BOYUTSAL.3 C — gerçek galaksi (setupGame), tek fikstür: AI devleti M'e BB4 ve ödenmiş önkoşulları, Warp Drive kaydı, Navigasyon Merkezi, tersane, stok ve galaksinin uzak ucunda ikinci bir koloni verilir.
   Karar, sipariş, üretim, hareket ve portal yalnız motorun kendi döngüsünden çıkar. */
const {runtime}=require('./runtime'),{STEP}=require('./kultur-v3-fixture');
const aiWorld=(x='',size='orta',seed=22,ai=5)=>{const h=runtime();h.run(STEP+`setupGame({...CFG,size:'${size}',aiCount:${ai},seed:${seed},culture:true,pirates:false,strategic:false,crisis:'yok'});G.autoSave=false;G.cfg.randomEvents=false;G.p.ai=false;
 function done(e,id){const s=cultureState(e),n=CULTURE_BY_ID.get(id);for(const r of n.req)done(e,r);if(!s.done.includes(id)){s.done.push(id);s.in+=n.k;s.out+=n.k;}}
 var M=G.emps[1],H=G.sys[M.home];
 function rich(e,k=1){Object.assign(e.res,{min:20000*k,ene:40000*k,ala:15000*k,yiy:9000,tuk:9000,etk:500});}
 function ready(e){done(e,'BB4');cultureOpAdd(e,{t:'warp_tek',k:'warp'});(G.sys[e.home].built||={}).nav_merkez=e.id;G._structAt=-1;const c=G.sys[e.home].planets.find(p=>p.col&&p.owner===e.id).col;c.b.tersane=Math.max(1,c.b.tersane||0);rich(e);}
 function know(e,ids=G.sys.map(s=>s.id)){for(const i of ids)if(!G.sys[i].seen.includes(e.id))G.sys[i].seen.push(e.id);}
 const days2=(e,to,f={id:-1,e:e.id,ships:[{c:'kru',h:1}],path:[],mv:null,sys:e.home})=>aiKnownRoute(e,f,f.sys,to)?.eta??null;
 /* uzak ikinci koloni: başkentten hatla en uzun süren sahipsiz, gezegenli sistem */
 function outpost(e){know(e);for(const o of G.emps)if(o!==e){e.contact[o.id]=o.contact[e.id]=true;(o.passage||={})[e.id]=true;}const C=aiKnownRoute(e,{id:-1,e:e.id,ships:[{c:'kru',h:1}],path:[],mv:null,sys:e.home},e.home,null),s=G.sys.filter(s=>s.owner<0&&claimOf(s)<0&&Number.isFinite(C[s.id])&&!s.nest&&!s.ruin&&s.planets.some(p=>!p.col)).sort((a,b)=>C[b.id]-C[a.id]||a.id-b.id)[0],p=s.planets.find(p=>!p.col);territoryOwnerSet(s,e.id);p.owner=e.id;p.col=JSON.parse(JSON.stringify(G.sys[e.home].planets.find(p=>p.col).col));p.col.b={santral:1,maden:1};p.col.q=[];p.col.pop=4;e.colonies.push({s:s.id,p:s.planets.indexOf(p)});return s.id;}
 const pors=e=>G.fleets.filter(f=>f.e===e.id&&f.ships.some(s=>s.c==='por')).length,porq=e=>G.sys.reduce((n,s)=>n+(s.queue||[]).filter(q=>q.e===e.id&&q.cls==='por').length,0);
 const gates=()=>(G.portals||[]).map(p=>[p.id,p.a,p.b]);${x}`);return h;};
module.exports={aiWorld};
