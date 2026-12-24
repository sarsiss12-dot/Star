'use strict';
// SAVE8-GENEL-ONARIM.0 Kapı I — View.draw kare maliyeti, K0 ↔ aday (ya da A/A), aynı Node süreci, ABBA, gerçek saat (hrtime).
// Chromium kare ölçümü bu boyutta (0,4–1,1 ms, 0,1 ms çözünürlük) A/A ±%17 p50 oynadığı için karar ölçümü budur. Sahte canvas (tests/helpers/runtime).
// node cizim-abba.cjs <kökA> <kökB> <kayıt...>   (N=tur [12], K=tur başına kare [200], OUT=çıkış.json)
// Kipler: none (seçimsiz), sel (seçili filo + lojistik katmanı), sys (seçili sistem). Her kare öncesi/sonrası Save8 değişmez denetimi turun sonunda.
const fs=require('fs'),path=require('path'),zlib=require('zlib'),crypto=require('crypto');const {runtime}=require(path.resolve(__dirname,'../../tests/helpers/runtime'));
const [ra,rb,...saves]=process.argv.slice(2);const N=+(process.env.N||12),K=+(process.env.K||200);
const now=()=>Number(process.hrtime.bigint())/1e6;const sha=s=>crypto.createHash('sha256').update(s).digest('hex').slice(0,16);
function arm(root,raw,mode){const h=runtime({root:path.resolve(root)});h.sb.S=raw;h.run("setupGame({...CFG,seed:1,size:'orta',aiCount:3})");
  if(!h.run('deserialize(S)'))throw Error('yükleme');h.run('View.g||View.init();G.speed=0;G.autoSave=false');
  if(mode==='sel')h.run('View.sel=G.fleets.find(f=>f.e===0&&f.ships.length&&f.sys>=0)||null;LOGI_ON=true;');
  if(mode==='sys')h.run('View.selSys=G.sys[G.p.home];');
  h.run('for(let i=0;i<50;i++)View.draw(i*16)');return {h,s0:sha(h.run('serialize()'))};}
const q=(xs,p)=>{xs=[...xs].sort((a,b)=>a-b);const i=(xs.length-1)*p,lo=Math.floor(i),hi=Math.min(lo+1,xs.length-1);return xs[lo]+(xs[hi]-xs[lo])*(i-lo);};
const out={roots:[path.resolve(ra),path.resolve(rb)],N,K,cases:{}};
for(const f of saves){let raw=fs.readFileSync(f);raw=(f.endsWith('.gz')?zlib.gunzipSync(raw):raw).toString();
  for(const mode of ['none','sel','sys']){const A=[arm(ra,raw,mode),arm(rb,raw,mode)];const per=[[],[]];let fr=0;
    for(let i=0;i<N;i++)for(const a of (i%2?[1,0]:[0,1])){const h=A[a].h;const t=now();h.run(`for(let i=0;i<${K};i++)View.draw(${fr}+i*16)`);per[a].push((now()-t)/K);}
    const same=A.map(x=>sha(x.h.run('serialize()'))===x.s0);
    const st=xs=>({p50:+q(xs,.5).toFixed(4),p95:+q(xs,.95).toFixed(4),mean:+(xs.reduce((a,b)=>a+b,0)/xs.length).toFixed(4)});
    const r={A:st(per[0]),B:st(per[1]),save8Unchanged:same};r.d={p50:+((r.B.p50/r.A.p50-1)*100).toFixed(2),mean:+((r.B.mean/r.A.mean-1)*100).toFixed(2)};
    out.cases[path.basename(f)+':'+mode]=r;console.log(path.basename(f),mode,JSON.stringify(r));}}
if(process.env.OUT)fs.writeFileSync(process.env.OUT,JSON.stringify(out,null,1)+'\n');
