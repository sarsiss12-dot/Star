'use strict';
/* TEKNİK-KABUL.0 B4: publish-abba.cjs ile aynı host + 2 misafir kurulumunda iki kökün yayın ÇIKTISINI karşılaştırır (süre değil iş eşitliği).
   Kullanım: node publish-esit.cjs <kökA> <kökB> <ulu|s500> [yayın=60]. Her yayında gönderilen tüm çerçevelerin SHA-256'sı; ilk farklı yayın. */
const fs=require('fs'),path=require('path'),crypto=require('crypto');
const [,,A,B,SIZE='ulu',PER='60']=process.argv;
const {runtime}=require(path.resolve(__dirname,'../../tests/helpers/runtime'));
const conf=SIZE==='s500'?{size:'s500',aiCount:16,seed:404}:{size:'ulu',aiCount:9,seed:11};
function build(root){
 const h=runtime({root});let n=0;h.sb.out=[];h.sb.rand=k=>crypto.createHash('sha256').update(String(n++)).digest('hex').slice(0,k*2);
 h.run(fs.readFileSync(path.join(root,'research/mp0/mp-core.js'),'utf8'));h.run(fs.readFileSync(path.join(root,'research/mp6/mirror.js'),'utf8'));
 h.run(`var MP=StarsMP.createHost({roomId:'perf',random:rand,send:(c,t)=>{out.push(c+'|'+t);},kick(){},lobby:{generate(s){setupGame({...CFG,...s});G.autoSave=false;return {ok:true}}}});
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
  out.length=0;MP.publish();`);
 return h;
}
const hA=build(A),hB=build(B);let first=-1,bytesA=0,bytesB=0;
const take=h=>{const o=h.sb.out.splice(0);const s=o.join('\n');return {sha:crypto.createHash('sha256').update(s).digest('hex').slice(0,16),len:s.length};};
for(let i=0;i<=+PER;i++){if(i){for(const h of [hA,hB]){h.run('G.day+=1;MP.publish()');}}const a=take(hA),b=take(hB);bytesA+=a.len;bytesB+=b.len;if(a.sha!==b.sha&&first<0)first=i;}
console.log(JSON.stringify({size:SIZE,A,B,publishes:+PER+1,firstDiff:first,bytesA,bytesB}));
