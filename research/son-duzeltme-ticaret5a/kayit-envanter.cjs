'use strict';
/* SON-DÜZELTME-TİCARET5A A — olgun doğal kayıtlardan salt okunur ticaret envanteri (dünya ilerletilmez; kayıt yalnız okunur).
   Ölçülen: sözleşme bacakları (normal / stratejik, AI–AI / insan / borsa, tek sefer / düzenli), bacak miktarı v (sefer başına), aylık hız
   v·30/every, v=16 tavanında olanlar; konvoy yükü / teslim / kayıp (geçmiş ≤256), Commerce.stats korunumu (yüklenen = teslim + kayıp + yolda);
   AI başına aiBalance (stok, rezerv, net, ihraç payı, ihtiyaç) ve ölçek (koloni, gelir); AI limanları arası routeVolume.
   Kullanım: node kayit-envanter.cjs <kök> <çıkış.json> <kayıt.sav.gz>... */
const fs=require('node:fs'),zlib=require('node:zlib'),path=require('node:path');
const {runtime}=require(path.resolve(__dirname,'../../tests/helpers/runtime'));
const [root,out,...saves]=process.argv.slice(2);
const q=(a,p)=>{if(!a.length)return null;const s=[...a].sort((x,y)=>x-y);return s[Math.min(s.length-1,Math.floor(p*(s.length-1)+.5))];};
const dist=a=>({n:a.length,p50:q(a,.5),p95:q(a,.95),max:a.length?Math.max(...a):null,ge16:a.filter(x=>x>=16).length,ge20:a.filter(x=>x>=20).length,ge50:a.filter(x=>x>=50).length,ge100:a.filter(x=>x>=100).length});
const R={root:path.basename(root),saves:{}};
for(const f of saves){
 const h=runtime({root:path.resolve(root)});h.sb.S=zlib.gunzipSync(fs.readFileSync(f)).toString('utf8');if(!h.run('deserialize(S)'))throw Error('yükleme '+f);
 const J=x=>JSON.parse(h.run('JSON.stringify('+x+')'));
 R.saves[path.basename(f)]=J(`(()=>{const st=G.commerce||{contracts:[],convoys:[],stats:{}},normal=e=>e&&!e.dead&&!e.wild&&!e.crisisSide;
  const legs=[];for(const c of st.contracts)for(const l of c.legs){const A=G.emps[l.e],B=G.emps[l.to];
   legs.push({c:c.id,r:l.r,v:+l.v,every:l.every||30,monthly:c.once?null:Math.round((+l.v)*30/(l.every||30)*10)/10,strat:isStrategicResource(l.r),aiai:!!(A&&A.ai&&B&&B.ai),borsa:!!c.borsa,once:!!c.once,open:!Commerce.closed(c),status:c.status,cycle:c.cycle||0,
    delivered:(c.delivered&&c.delivered[l.e])||0,lost:(c.lost&&c.lost[l.e])||0});}
  const conv=st.convoys.filter(v=>!isStrategicResource(v.r)).map(v=>({r:v.r,loaded:v.loaded,delivered:v.delivered,lost:v.lost,term:Commerce.terminal(v),borsa:!!v.borsa,once:!!v.once}));
  const tot={};for(const [id,s] of Object.entries(st.stats||{}))for(const k of ['loaded','sent','received','lost','plundered','lootReceived'])for(const [r,n] of Object.entries((s&&s[k])||{})){if(isStrategicResource(r))continue;((tot[r]||(tot[r]={}))[k]=((tot[r]||{})[k]||0)+n);}
  const inflight={};for(const v of st.convoys)if(!Commerce.terminal(v)&&!isStrategicResource(v.r))inflight[v.r]=(inflight[v.r]||0)+(v.loaded-v.delivered-v.lost);
  const ai=G.emps.filter(e=>normal(e)&&e.ai&&e.id!==0);
  const bal=ai.map(e=>{const b=Commerce.aiBalance(e),hubs=tradeHubs(e);return {id:e.id,col:e.colonies.length,hubs:hubs.length,hubVol:hubs.map(s=>routeVolume(e,s,s)),
   rows:Object.fromEntries(Commerce.resources.map(r=>[r,{stock:Math.round(b[r].stock),reserve:Math.round(b[r].reserve),net:Math.round(b[r].net*10)/10,inc:Math.round((e.inc[r]||0)*10)/10,exp:Math.round(b[r].export*10)/10,need:Math.round(b[r].need*10)/10,incoming:Math.round(b[r].incoming*10)/10}]))};});
  const pairs=[];for(const a of ai)for(const b of ai)if(a.id<b.id){const ha=tradeHubs(a),hb=tradeHubs(b);if(!ha.length||!hb.length)continue;let best=0;for(const s of ha)for(const t of hb)best=Math.max(best,Math.min(routeVolume(a,s,t),routeVolume(b,t,s)));
   pairs.push({a:a.id,b:b.id,pact:!!(a.pact&&a.pact[b.id]&&b.pact&&b.pact[a.id]),war:!!a.war[b.id],contact:!!(a.contact[b.id]&&b.contact[a.id]),embargo:!!tradeBlocked(a,b),capMax:best});}
  return {month:Math.floor(G.day/30),borsaOpen:!!(Commerce.boardOpen&&Commerce.boardOpen()),aiN:ai.length,contractsTotal:st.contracts.length,contractsOpen:st.contracts.filter(c=>!Commerce.closed(c)).length,legs,conv,tot,inflight,bal,pairs,aiAt:st.aiAt};})()`);
}
/* özet */
const S={};for(const [k,s] of Object.entries(R.saves)){
 const nl=s.legs.filter(l=>!l.strat),aiai=nl.filter(l=>l.aiai&&!l.borsa),bors=nl.filter(l=>l.borsa);
 const cons={};for(const [r,t] of Object.entries(s.tot)){const loaded=t.loaded||0,sent=t.sent||0,lost=t.lost||0,fl=s.inflight[r]||0;cons[r]={loaded:Math.round(loaded),sent:Math.round(sent),received:Math.round(t.received||0),lost:Math.round(lost),inflight:Math.round(fl),fark:Math.round((loaded-sent-lost-fl)*100)/100};}
 const capArr=s.pairs.map(p=>p.capMax),ok=s.pairs.filter(p=>p.pact&&!p.war&&p.contact&&!p.embargo);
 const res={};for(const r of ['ene','min','yiy','ala','tuk']){const rows=s.bal.map(b=>b.rows[r]);res[r]={inc:dist(rows.map(x=>x.inc)),stockMinusReserve:dist(rows.map(x=>x.stock-x.reserve)),exp:dist(rows.map(x=>x.exp)),need:dist(rows.map(x=>x.need)),exporters:rows.filter(x=>x.exp>=1).length,needy:rows.filter(x=>x.need>0).length};}
 S[k]={month:s.month,aiN:s.aiN,borsaOpen:s.borsaOpen,contracts:{total:s.contractsTotal,open:s.contractsOpen},
  aiaiLegs:{v:dist(aiai.map(l=>l.v)),monthly:dist(aiai.filter(l=>l.monthly!=null).map(l=>l.monthly)),at16:aiai.filter(l=>l.v>=15.95&&l.v<=16).length,every:[...new Set(aiai.map(l=>l.every))].sort((a,b)=>a-b),byRes:Object.fromEntries(['ene','min','yiy','ala','tuk'].map(r=>[r,aiai.filter(l=>l.r===r).length]))},
  borsaLegs:{v:dist(bors.map(l=>l.v)),once:bors.filter(l=>l.once).length},
  convoys:{loaded:dist(s.conv.map(v=>v.loaded)),terminal:s.conv.filter(v=>v.term).length,deliveredShare:(()=>{const t=s.conv.filter(v=>v.term);const L=t.reduce((a,v)=>a+v.loaded,0);return L?Math.round(t.reduce((a,v)=>a+v.delivered,0)/L*1000)/1000:null;})()},
  korunum:cons,pairs:{n:s.pairs.length,tradeable:ok.length,capMax:dist(capArr),capTradeable:dist(ok.map(p=>p.capMax))},res,
  scale:{col:dist(s.bal.map(b=>b.col)),hubs:dist(s.bal.map(b=>b.hubs))}};}
R.ozet=S;fs.writeFileSync(out,JSON.stringify(R,null,1));console.log(JSON.stringify(S,null,1));
