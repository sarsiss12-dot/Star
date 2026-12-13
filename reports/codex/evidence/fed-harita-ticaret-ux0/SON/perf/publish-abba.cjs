'use strict';
/* FED-HARITA-TICARET-UX.0 son entegrasyon: MP host yayın maliyeti (C36 mkt.route + C39 uyarı penceresi) K0 ↔ aday, aynı Node süreci, ABBA.
   Kullanım: node publish-abba.cjs <K0 kök> <aday kök> <ulu|s500> [blok=8] [blok başına yayın=30]
   Her kökte ayrı vm: gerçek runtime + o kökün mp-core / mirror'u, host + 2 uzak insan (B, C), Konsey borsası, 4 açık ilan + teklifler.
   Her yayından önce G.day += 1 (rota önbelleği 5 günde bir yenilenir) ve tam yayın (iki misafir için görünüm + ayna). Süre vm dışından
   process.hrtime ile (sandbox performance.now deterministik saplamadır). Çıktı JSON: p50 / p95 / ortalama (ms) ve A/A (K0 blokları kendi içinde). */
const fs=require('fs'),path=require('path'),crypto=require('crypto');
const [,,K0,CAND,SIZE='ulu',BLOCKS='8',PER='30']=process.argv;
const {runtime}=require(path.resolve(__dirname,'../../../../../../tests/helpers/runtime'));
const conf=SIZE==='s500'?{size:'s500',aiCount:16,seed:404}:{size:'ulu',aiCount:9,seed:11};
function build(root){
 const h=runtime({root});let n=0;h.sb.out=[];h.sb.rand=k=>crypto.createHash('sha256').update(String(n++)).digest('hex').slice(0,k*2);
 h.run(fs.readFileSync(path.join(root,'research/mp0/mp-core.js'),'utf8'));h.run(fs.readFileSync(path.join(root,'research/mp6/mirror.js'),'utf8'));
 h.run(`var MP=StarsMP.createHost({roomId:'perf',random:rand,send:(c,t)=>{out.length=0;},kick(){},lobby:{generate(s){setupGame({...CFG,...s});G.autoSave=false;return {ok:true}}}});
  MP.installGuards();MP.setCapacity(3);MP.configure(${JSON.stringify(conf)});
  for(const [c,e] of [['B',1],['C',3]]){MP.onMessage(c,JSON.stringify({v:1,type:'hello',name:c}));MP.onMessage(c,JSON.stringify({v:1,type:'claim',empire:e}));MP.onMessage(c,JSON.stringify({v:1,type:'ready',value:true}));}
  if(!MP.start().ok)throw Error('start');
  G.council={name:councilName(),founder:0,members:G.emps.filter(e=>!e.dead&&!e.wild).map(e=>e.id),laws:{borsaKur:true},targeted:{},treasury:0,president:0,termStart:G.day,terms:{},voteIn:12,vote:null,dead:false,pariahs:{}};
  marketInit();Commerce.state();
  for(const e of G.emps){if(e.dead||e.wild)continue;e.res.etk=10000;for(const k of ['min','ene','ala'])e.res[k]=3000;for(const o of G.emps)if(o!==e&&!o.wild){e.contact[o.id]=true;e.rel[o.id]=80;}}
  for(const id of [0,1,3]){const e=G.emps[id],col=G.sys[e.home].planets.find(p=>p.col&&p.owner===id).col;col.b.liman=1;col.pop=Math.max(col.pop,120);}
  for(const s of G.sys)for(const id of [0,1,3])if(!s.seen.includes(id))s.seen.push(id);updateVision();
  for(const [who,r] of [[3,'min'],[3,'ene'],[1,'ala'],[0,'min']])Commerce.boardPost(G.emps[who],{side:'sell',r,v:20,mode:'once',price:null,days:360});
  for(const L of Commerce.boardState().list){const st=Commerce.boardState();for(const by of [0,1,3])if(by!==L.by)L.bids.push({id:st.nextBid++,by,r:'etk',v:5+by,born:G.day,st:'pending',rounds:0});}
  MP.publish();`);
 return h;
}
const roots={K0,CAND},H={K0:build(K0),CAND:build(CAND)},T={K0:[],CAND:[]},AA=[];
const block=(k)=>{const h=H[k],xs=[];for(let i=0;i<+PER;i++){h.run('G.day+=1;');const t0=process.hrtime.bigint();h.run('MP.publish()');xs.push(Number(process.hrtime.bigint()-t0)/1e6);}return xs;};
for(let b=0;b<+BLOCKS;b++){const order=b%2?['CAND','K0','K0','CAND']:['K0','CAND','CAND','K0'];for(const k of order){const xs=block(k);T[k].push(...xs);if(k==='K0')AA.push(xs);}}
const q=(a,p)=>{const s=[...a].sort((x,y)=>x-y);return +s[Math.min(s.length-1,Math.floor(p*s.length))].toFixed(3);};
const st=a=>({n:a.length,p50:q(a,.5),p95:q(a,.95),mean:+(a.reduce((x,y)=>x+y,0)/a.length).toFixed(3)});
const half=[AA.filter((_,i)=>i%2===0).flat(),AA.filter((_,i)=>i%2===1).flat()];
console.log(JSON.stringify({size:conf,roots,K0:st(T.K0),CAND:st(T.CAND),AA:{a:st(half[0]),b:st(half[1])},
 ratioP95:+(q(T.CAND,.95)/q(T.K0,.95)).toFixed(3),aaP95:+(q(half[1],.95)/q(half[0],.95)).toFixed(3)},null,1));
