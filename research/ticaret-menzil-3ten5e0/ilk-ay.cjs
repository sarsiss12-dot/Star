'use strict';
/* TİCARET-MENZİL-3TEN5E.0 — geç oyun kaydında 5 sıçramanın ilk ay etkisi (salt ölçüm).
   Kullanım: node research/ticaret-menzil-3ten5e0/ilk-ay.cjs <K0 kökü> <K1 kökü> <çıkış.json> <kayıt[.gz]>...
   Aynı Save8 iki kökte yüklenir; yükleme anında devlet başına ticaret ağı (tradeInfo: açık bağ, n, cap, ham, mul) ve 4–5 sıçramalık
   yeni bağlar; bir ay sonra devlet başına enerji geliri / stok farkı ve ticaret kaydı (sözleşme, konvoy, 3'ten uzun ikmalsiz etap). */
const fs=require('node:fs'),path=require('node:path'),{gunzipSync}=require('node:zlib'),{createHash}=require('node:crypto');
const {runtime}=require('../../tests/helpers/runtime');
const [k0,k1,out,...files]=process.argv.slice(2);
const sha=x=>createHash('sha256').update(x).digest('hex');
const STEP=`function oneMonth(){G.autoSave=false;G.speed=0;const m=Math.floor(G.day/30);do{G.day+=.5;dailyTick(.5);structTick(.5);colonyBuildTick(.5);autoExploreTick();}while(Math.floor(G.day/30)===m);monthTick();}`;
const NET=`JSON.stringify(G.emps.filter(e=>!e.dead&&!e.wild).map(e=>{const t=tradeInfo(e);const ls=t.links;
 return {id:e.id,hubs:tradeHubs(e).length,links:ls.length,open:ls.filter(l=>!l.bl).length,n:t.n,cap:t.cap,ham:+t.ham.toFixed(5),mul:+t.mul.toFixed(5),
  far:ls.filter(l=>hopDist(l.a,l.b,5)>3).map(l=>[l.a,l.b,hopDist(l.a,l.b,5),l.bl?1:0,l.dis?1:0]),ene:+(e.inc?.ene||0).toFixed(3),stock:+(e.res.ene||0).toFixed(3)};}))`;
const COM=`JSON.stringify((()=>{const st=G.commerce||{contracts:[],convoys:[]};let seg=0;for(const v of st.convoys){const a=G.emps[v.e];let run=0;for(let i=1;i<v.route.length;i++){run++;if(i<v.route.length-1&&Commerce.relay(a,G.sys[v.route[i]],null,!!v.extended))run=0;if(run>3){seg++;break;}}}
 return {contracts:st.contracts.filter(c=>!Commerce.closed(c)).length,convoys:st.convoys.length,delivered:st.convoys.filter(v=>v.status==='delivered').length,seg45:seg};})())`;
const res={};
for(const file of files){
 const bytes=fs.readFileSync(file),raw=(file.endsWith('.gz')?gunzipSync(bytes):bytes).toString('utf8');
 const row={input:sha(bytes)};
 for(const [n,root] of [['K0',k0],['K1',k1]]){
  const h=runtime({root});h.sb.S=raw;if(h.run('deserialize(S)')!==true)throw Error(n+' yükleyemedi '+file);h.run(STEP);
  const at0=JSON.parse(h.run(NET));h.run('oneMonth()');
  row[n]={at0,at1:JSON.parse(h.run(NET)),com1:JSON.parse(h.run(COM)),save1:sha(h.run('serialize()')).slice(0,16),rng1:h.run('RND_STATE')};
 }
 const sum=(a,k)=>+a.reduce((n,x)=>n+x[k],0).toFixed(3);
 row.summary={newFarLinksAtLoad:row.K1.at0.reduce((n,e)=>n+e.far.length,0),empiresWithFar:row.K1.at0.filter(e=>e.far.length).map(e=>e.id),
  openLinks:[sum(row.K0.at0,'open'),sum(row.K1.at0,'open')],usedLinksN:[sum(row.K0.at0,'n'),sum(row.K1.at0,'n')],
  mulAvg:[+(sum(row.K0.at0,'mul')/row.K0.at0.length).toFixed(4),+(sum(row.K1.at0,'mul')/row.K1.at0.length).toFixed(4)],
  eneIncomeAfter1:[sum(row.K0.at1,'ene'),sum(row.K1.at1,'ene')],eneStockAfter1:[sum(row.K0.at1,'stock'),sum(row.K1.at1,'stock')],
  commerce1:[row.K0.com1,row.K1.com1],sameSave1:row.K0.save1===row.K1.save1};
 res[path.basename(file)]=row;fs.writeFileSync(out,JSON.stringify(res,null,1)+'\n');
 console.log(path.basename(file),JSON.stringify(row.summary));
}
