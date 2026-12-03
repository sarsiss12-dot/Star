'use strict';
// P59-BORSA-İLAN.0 ekonomi farkı (salt okunur): node research/p59-borsa-ilan0/ekonomi.cjs <kolA dizini> <kolB dizini> <ay,..> [--json çıkış]
// Her tohum/boyut için verilen ayda (kampanya o aya ulaştıysa) yaşayan AI devletlerin toplam koloni / gemi / teknoloji,
// kriz ve kıtlık sayısı, enerji-yiyecek-alaşım net geliri toplamı; ulaşılmadıysa "-" (oyuncu elendi vb.).
const fs=require('fs'),path=require('path');const a=process.argv.slice(2),ji=a.indexOf('--json'),outJ=ji>=0?a.splice(ji,2)[1]:null;
const [A,B,list]=a;const months=String(list).split(',').map(Number);const rows=[];
const pick=(d,m)=>{const x=(d.months||[])[m-1];if(!x)return null;const s=x.states.filter(z=>z.id!==0);const sum=k=>s.reduce((t,z)=>t+(+z[k]||0),0);
 const inc=i=>Math.round(s.reduce((t,z)=>t+((z.inc||[])[i]||0),0));
 return {states:s.length,colonies:sum('colonies'),ships:sum('ships'),techs:sum('techs'),crisis:s.filter(z=>z.crisis).length,shortage:s.filter(z=>z.shortage).length,incEne:inc(0),incMin:inc(1),incYiy:inc(2),incAla:inc(3)};};
for(const f of fs.readdirSync(A).filter(f=>f.endsWith('.json')).sort()){if(!fs.existsSync(path.join(B,f)))continue;
 const da=JSON.parse(fs.readFileSync(path.join(A,f))),db=JSON.parse(fs.readFileSync(path.join(B,f)));
 for(const m of months)rows.push({file:f,month:m,A:pick(da,m),B:pick(db,m)});}
const cols=['colonies','ships','techs','crisis','shortage','incEne','incYiy','incAla'];
console.log(['dosya','ay',...cols.map(c=>c+' A/B')].join('\t'));
for(const r of rows)console.log([r.file,r.month,...cols.map(c=>(r.A?r.A[c]:'-')+'/'+(r.B?r.B[c]:'-'))].join('\t'));
if(outJ)fs.writeFileSync(outJ,JSON.stringify(rows,null,1)+'\n');
