'use strict';
// TEKNİK-KABUL.0 B4: aynı Save8'den W ardışık ay penceresi, aynı Node süreci, ABBA (perf-abba.cjs ile aynı saat / sıra / ısınma).
// perf-abba yalnız ilk ayı ölçer; kural değişikliği (ör. B12 +3 görüş) eski kayıtta yalnız ilk ayda birikmiş fırsat patlaması
// üretebilir. Burada her örnek = yükle + W ay; ay sırası başına ms ve pencere toplamı ayrı raporlanır. Kayıt .gz olabilir.
// N=<örnek/kol> W=<ay> OUT=<json> node perf-pencere.cjs <kökA> <kökB> <kayıt...>
const fs=require('fs'),path=require('path'),zlib=require('zlib'),crypto=require('crypto');const {runtime}=require(path.resolve(__dirname,'../../tests/helpers/runtime'));
const [ra,rb,...saves]=process.argv.slice(2);const N=+(process.env.N||8),W=+(process.env.W||6);
const now=()=>Number(process.hrtime.bigint())/1e6;
const read=f=>{const b=fs.readFileSync(f);return (f.endsWith('.gz')?zlib.gunzipSync(b):b).toString('utf8');};
function arm(root){const h=runtime({root:path.resolve(root)});h.sb.__realNow=now;h.run(`var __T={opp:0};
 {const o=Commerce.aiOpportunityTick;Commerce.aiOpportunityTick=function(){const t=__realNow();try{return o.apply(this,arguments);}finally{__T.opp+=__realNow()-t;}};}
 var __month=()=>{G.autoSave=false;G.speed=0;const m=Math.floor(G.day/30);let g=0;while(Math.floor(G.day/30)<=m&&g++<200){G.day+=.5;dailyTick(.5);structTick(.5);colonyBuildTick(.5);if(Math.floor(G.day/30)>m)monthTick();}};`);return h;}
const q=(xs,p)=>{xs=[...xs].sort((a,b)=>a-b);const i=(xs.length-1)*p,lo=Math.floor(i),hi=Math.min(lo+1,xs.length-1);return xs[lo]+(xs[hi]-xs[lo])*(i-lo);};
const stat=xs=>({n:xs.length,mean:+(xs.reduce((a,b)=>a+b,0)/xs.length).toFixed(2),p50:+q(xs,.5).toFixed(2),p95:+q(xs,.95).toFixed(2)});
const pct=(b,a)=>+((b/a-1)*100).toFixed(2);const out={};
for(const file of saves){const S=read(file);const H=[arm(ra),arm(rb)];for(const h of H)h.sb.S=S;
 const R=[{win:[],month:[],rest:[],opp:[],by:[...Array(W)].map(()=>[])},{win:[],month:[],rest:[],opp:[],by:[...Array(W)].map(()=>[])}];const sha=[new Set(),new Set()];
 for(const h of H)h.run('deserialize(S);__month()');
 for(let i=0;i<N;i++)for(const a of (i%2?[1,0]:[0,1])){const h=H[a];h.run('if(!deserialize(S))throw Error("yükleme");__T.opp=0;');let tot=0;
  for(let m=0;m<W;m++){const t=now();h.run('__month()');const ms=now()-t;tot+=ms;R[a].month.push(ms);R[a].by[m].push(ms);if(m>0)R[a].rest.push(ms);}
  R[a].win.push(tot);R[a].opp.push(JSON.parse(h.run('__T.opp')));if(i<2)sha[a].add(crypto.createHash('sha256').update(h.run('serialize()')).digest('hex').slice(0,16)+':'+h.run('RND_STATE'));}
 const row={W,N,A:{win:stat(R[0].win),month:stat(R[0].month),rest:stat(R[0].rest),opp:stat(R[0].opp),first:stat(R[0].by[0])},
  B:{win:stat(R[1].win),month:stat(R[1].month),rest:stat(R[1].rest),opp:stat(R[1].opp),first:stat(R[1].by[0])},sha:[[...sha[0]],[...sha[1]]]};
 row.d={win:{p50:pct(row.B.win.p50,row.A.win.p50),p95:pct(row.B.win.p95,row.A.win.p95),mean:pct(row.B.win.mean,row.A.win.mean)},
  month:{p50:pct(row.B.month.p50,row.A.month.p50),p95:pct(row.B.month.p95,row.A.month.p95),mean:pct(row.B.month.mean,row.A.month.mean)},
  first:{p50:pct(row.B.first.p50,row.A.first.p50),p95:pct(row.B.first.p95,row.A.first.p95)},
  rest:{p50:pct(row.B.rest.p50,row.A.rest.p50),p95:pct(row.B.rest.p95,row.A.rest.p95),mean:pct(row.B.rest.mean,row.A.rest.mean)},oppWinMs:+(row.B.opp.mean-row.A.opp.mean).toFixed(1)};
 out[path.basename(file)]=row;console.log(path.basename(file),JSON.stringify({d:row.d,A:row.A.month,B:row.B.month,sha:row.sha}));}
if(process.env.OUT)fs.writeFileSync(process.env.OUT,JSON.stringify(out,null,1));
