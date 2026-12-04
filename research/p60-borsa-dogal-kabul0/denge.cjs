'use strict';
/* P60 KAPI D — enerji / savaş dengesi (salt okunur).
   node research/p60-borsa-dogal-kabul0/denge.cjs <aday dizini> <ay,..> --ctl <kontrol dizini>... [--ref <ad=dizin>...] [--json çıkış]
   Kontrol kolları (p59 + tek rnd() plasebo kolları) kaotik ayrışma bandını kurar; aday ve --ref kolları (ör. p58) bu banda göre
   ALT / içinde / ÜST. Metrikler (yaşayan AI devletleri, verilen ay): koloni, gemi, teknoloji, net enerji toplamı ve ortalaması,
   enerji açığındaki devlet (net<0), KRONİK açık (son 6 ayın hepsinde net<0), kıtlık / kriz, o aya kadar AI'nın başlattığı savaş sayısı
   ve savaş başlatanın ortalama gemi sayısı, o aya kadar borsa ilan ücreti (Etki), borsa teslimi. */
const fs=require('fs'),path=require('path');
const argv=process.argv.slice(2),take=(flag)=>{const out=[];let i;while((i=argv.indexOf(flag))>=0){out.push(argv[i+1]);argv.splice(i,2);}return out;};
const ctl=take('--ctl'),refs=take('--ref').map(x=>x.split('=')),outJ=take('--json')[0];
const [cand,list]=argv;const months=String(list).split(',').map(Number);
const KEYS=['colonies','ships','techs','incEne','eneAvg','eneNeg','eneChronic','shortage','crisis','wars','warShips','fee','delivered'];
function pick(d,m){
  const x=(d.months||[])[m-1];if(!x)return null;const s=x.states.filter(z=>z.id!==0);const sum=k=>s.reduce((t,z)=>t+(+z[k]||0),0);
  const ene=z=>(z.inc||[])[0]||0,incEne=s.reduce((t,z)=>t+ene(z),0);
  const last6=(d.months||[]).slice(Math.max(0,m-6),m);
  const chronic=s.filter(z=>last6.length===6&&last6.every(mm=>{const y=mm.states.find(q=>q.id===z.id);return y&&((y.inc||[])[0]||0)<0;})).length;
  const P=d.p60||d.p59||{},day=x.day;const wars=(P.wars||[]).filter(w=>w[0]<=day&&w[3]===1);
  return {colonies:sum('colonies'),ships:sum('ships'),techs:sum('techs'),incEne:Math.round(incEne),eneAvg:s.length?Math.round(incEne/s.length*10)/10:0,
    eneNeg:s.filter(z=>ene(z)<0).length,eneChronic:chronic,shortage:s.filter(z=>z.shortage).length,crisis:s.filter(z=>z.crisis).length,
    wars:P.wars?wars.length:null,warShips:wars.length?Math.round(wars.reduce((t,w)=>t+w[4],0)/wars.length):null,
    fee:(P.feeAt||[]).filter(f=>f[0]<=day).reduce((t,f)=>t+f[3],0),delivered:(P.trips||[]).filter(t=>t[9]<=day&&t[7]==='delivered').length};
}
const load=f=>{try{return JSON.parse(fs.readFileSync(f));}catch{return null;}};
const rows=[],tally={};
for(const f of fs.readdirSync(cand).filter(f=>f.endsWith('.json')).sort()){
  const dc=load(path.join(cand,f));if(!dc)continue;const ds=ctl.map(d=>load(path.join(d,f))).filter(Boolean);
  const rs=refs.map(([n,d])=>[n,load(path.join(d,f))]).filter(x=>x[1]);
  for(const m of months){const c=pick(dc,m),b=ds.map(d=>pick(d,m)).filter(Boolean);if(!c)continue;
    const row={file:f,month:m,n:b.length,cand:c,band:{},pos:{},ref:{}};
    for(const k of KEYS){const vals=b.map(x=>x[k]).filter(v=>v!==null);if(!vals.length){row.band[k]=null;continue;}
      const lo=Math.min(...vals),hi=Math.max(...vals);row.band[k]=[lo,hi];
      const P=v=>v===null?'-':v<lo?'ALT':v>hi?'ÜST':'içinde';row.pos[k]=P(c[k]);if(c[k]!==null)(tally['aday:'+k]||={içinde:0,ALT:0,ÜST:0})[row.pos[k]]++;
      for(const [n,d] of rs){const r=pick(d,m);if(!r)continue;(row.ref[n]||={})[k]=[r[k],P(r[k])];if(r[k]!==null)(tally[n+':'+k]||={içinde:0,ALT:0,ÜST:0})[P(r[k])]++;}}
    rows.push(row);}
}
console.log(['dosya','ay','n',...KEYS].join('\t'));
for(const r of rows){console.log([r.file,r.month,r.n,...KEYS.map(k=>r.band[k]?r.cand[k]+' ['+r.band[k][0]+'–'+r.band[k][1]+'] '+r.pos[k]:String(r.cand[k]))].join('\t'));
  for(const n of Object.keys(r.ref))console.log(['  '+n,'','',...KEYS.map(k=>r.ref[n][k]?r.ref[n][k].join(' '):'-')].join('\t'));}
console.log('ÖZET');for(const k of Object.keys(tally).sort())console.log(k,JSON.stringify(tally[k]));
if(outJ)fs.writeFileSync(outJ,JSON.stringify({rows,tally},null,1)+'\n');
