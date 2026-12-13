'use strict';
/* FED-HARITA-TICARET-UX.0: index.html inceleme adaptörü üreticisi.
   Kullanım: node tools/fht-reviewed-gen.cjs <K0 index.html> <aday index.html> <çıkış json>
   K0 ile aday arasındaki her değişen satır bölgesi, benzersiz olana dek çevre satırlarla genişletilmiş tam metin
   hunk'ı olur; adaptör (tests/helpers/ui-preservation.js) yalnız aday SHA'sı tam eşleşince hunk'ları geri alır ve
   sonucun K0 SHA'sına döndüğünü doğrular. Gevşek normalizasyon yok. */
const fs=require('node:fs'),{createHash}=require('node:crypto');
const sha=s=>createHash('sha256').update(s).digest('hex');
const [beforeFile,afterFile,outFile]=process.argv.slice(2);
const before=fs.readFileSync(beforeFile,'utf8'),after=fs.readFileSync(afterFile,'utf8');
const A=before.split('\n'),B=after.split('\n');
// En uzun ortak alt dizi (satır) — dosyalar küçük farklı olduğundan önek/sonek kırpması + LCS yeterli
let p=0;while(p<A.length&&p<B.length&&A[p]===B[p])p++;
let s=0;while(s<A.length-p&&s<B.length-p&&A[A.length-1-s]===B[B.length-1-s])s++;
const a=A.slice(p,A.length-s),b=B.slice(p,B.length-s);
const n=a.length,m=b.length,dp=Array.from({length:n+1},()=>new Int32Array(m+1));
for(let i=n-1;i>=0;i--)for(let j=m-1;j>=0;j--)dp[i][j]=a[i]===b[j]?dp[i+1][j+1]+1:Math.max(dp[i+1][j],dp[i][j+1]);
const regions=[];let i=0,j=0,cur=null;
while(i<n||j<m){
  if(i<n&&j<m&&a[i]===b[j]){if(cur){regions.push(cur);cur=null;}i++;j++;continue;}
  cur=cur||{ai:p+i,bi:p+j,ae:p+i,be:p+j};
  if(j<m&&(i>=n||dp[i][j+1]>=dp[i+1][j])){j++;cur.be=p+j;}else{i++;cur.ae=p+i;}
}
if(cur)regions.push(cur);
const hunks=[];
for(const r of regions){
  let c=1;
  for(;;){
    const a0=Math.max(0,r.ai-c),b0=Math.max(0,r.bi-c),a1=Math.min(A.length,r.ae+c),b1=Math.min(B.length,r.be+c);
    const hb=A.slice(a0,a1).join('\n'),ha=B.slice(b0,b1).join('\n');
    if(after.split(ha).length===2&&before.split(hb).length===2){hunks.push({before:hb,after:ha});break;}
    c++;
  }
}
let restored=after;for(const h of hunks)restored=restored.replace(h.after,()=>h.before);
if(sha(restored)!==sha(before))throw new Error('Hunk geri alımı K0 metnini vermedi');
fs.writeFileSync(outFile,JSON.stringify({beforeSha256:sha(before),afterSha256:sha(after),hunks},null,2)+'\n');
console.log(outFile+' · '+hunks.length+' hunk · '+sha(after));
