const fs=require('fs'),path=require('path');const F=process.argv[2];
const rows=[];for(const sv of ['h500-404-240','h100-11-180']){const by={k118:[],kH:[]};
 for(const f of fs.readdirSync(F).filter(f=>f.startsWith(sv)&&f.endsWith('.json'))){const r=f.includes('-kH')?'kH':'k118';by[r].push(JSON.parse(fs.readFileSync(path.join(F,f))));}
 const armN=['hız 0 · uzak','hız 0 · paylaşım · uzak','hız 0 · paylaşım · yakın','hız 4 · uzak','hız 4 · paylaşım · uzak'];
 for(let i=0;i<5;i++){const agg=k=>{const xs=by[k].map(j=>j.arms[i]);const m=f=>+(xs.reduce((a,x)=>a+f(x),0)/xs.length).toFixed(2);return {fps:m(x=>x.fps),p95:m(x=>x.p95Ms),o50:m(x=>x.over50),dp95:m(x=>x.draw.p95),dmax:Math.max(...xs.map(x=>x.draw.max)),days:m(x=>x.daysAdvanced),err:xs.reduce((a,x)=>a+(x.errors?x.errors.length:0),0)}};
  const a=agg('k118'),b=agg('kH');rows.push(`| ${sv} | ${armN[i]} | ${a.fps} / ${b.fps} | ${a.p95} / ${b.p95} | ${a.o50} / ${b.o50} | ${a.dp95} / ${b.dp95} | ${a.dmax} / ${b.dmax} | ${a.days} / ${b.days} | ${a.err+b.err} |`);}}
console.log('| Kayıt | Kol | FPS K0 / nihai | rAF p95 ms | >50 ms kare | çizim p95 ms | çizim en kötü ms | ilerleyen gün | hata |\n|---|---|---|---|---|---|---|---|---|\n'+rows.join('\n'));
