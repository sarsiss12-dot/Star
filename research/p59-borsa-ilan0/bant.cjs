'use strict';
// P59-BORSA-İLAN.0 plasebo bandı (salt okunur): node research/p59-borsa-ilan0/bant.cjs <aday dizini> <ay,..> <kontrol dizini>... [--json çıkış]
// Kontrol kolları = p58 + tek rnd() plasebo kolları (kaotik ayrışma bandı). Her tohum / ay / metrik için bant [min,max] ve adayın
// bant içinde mi, altında mı, üstünde mi olduğu. Metrikler AI devletlerin toplamı (koloni, gemi, teknoloji, kriz, kıtlık, net enerji / yiyecek / alaşım).
const fs=require('fs'),path=require('path');const a=process.argv.slice(2),ji=a.indexOf('--json'),outJ=ji>=0?a.splice(ji,2)[1]:null;
const [cand,list,...ctl]=a;const months=String(list).split(',').map(Number);
const pick=(d,m)=>{const x=(d.months||[])[m-1];if(!x)return null;const s=x.states.filter(z=>z.id!==0);const sum=k=>s.reduce((t,z)=>t+(+z[k]||0),0);const inc=i=>Math.round(s.reduce((t,z)=>t+((z.inc||[])[i]||0),0));
 return {colonies:sum('colonies'),ships:sum('ships'),techs:sum('techs'),crisis:s.filter(z=>z.crisis).length,shortage:s.filter(z=>z.shortage).length,incEne:inc(0),incYiy:inc(2),incAla:inc(3)};};
const keys=['colonies','ships','techs','crisis','shortage','incEne','incYiy','incAla'];const rows=[];const tally={};
for(const f of fs.readdirSync(cand).filter(f=>f.endsWith('.json')).sort()){
 const dc=JSON.parse(fs.readFileSync(path.join(cand,f)));const ds=ctl.filter(d=>fs.existsSync(path.join(d,f))).map(d=>JSON.parse(fs.readFileSync(path.join(d,f))));if(!ds.length)continue;
 for(const m of months){const c=pick(dc,m),b=ds.map(d=>pick(d,m)).filter(Boolean);const row={file:f,month:m,n:b.length,cand:c,band:{},pos:{}};
  for(const k of keys){if(!b.length){row.band[k]=null;continue;}const lo=Math.min(...b.map(x=>x[k])),hi=Math.max(...b.map(x=>x[k]));row.band[k]=[lo,hi];
   row.pos[k]=!c?'-':c[k]<lo?'ALT':c[k]>hi?'ÜST':'içinde';if(c)(tally[k]||={içinde:0,ALT:0,ÜST:0})[row.pos[k]]++;}
  rows.push(row);}}
console.log(['dosya','ay','n',...keys].join('\t'));
for(const r of rows)console.log([r.file,r.month,r.n,...keys.map(k=>r.band[k]?(r.cand?r.cand[k]:'-')+' ['+r.band[k][0]+'–'+r.band[k][1]+'] '+r.pos[k]:'-')].join('\t'));
console.log('ÖZET',JSON.stringify(tally));if(outJ)fs.writeFileSync(outJ,JSON.stringify({rows,tally},null,1)+'\n');
