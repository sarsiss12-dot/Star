'use strict';
// TİCARET-MENZİL-3TEN5E.0: koruma zinciri için tam metin hunk listesi üretir (taban → aday).
// Kullanım: node tools/menzil5-reviewed-gen.cjs <taban-ref> <çıkış.json> dosya...
const {execFileSync}=require('child_process'),fs=require('fs'),crypto=require('crypto');
const sha=s=>crypto.createHash('sha256').update(s).digest('hex');
const [base,out,...files]=process.argv.slice(2);
const res={};
for(const f of files){
  const before=execFileSync('git',['show',base+':'+f],{encoding:'utf8',maxBuffer:1<<28});
  const after=fs.readFileSync(f,'utf8');
  if(before===after)continue;
  const diff=execFileSync('git',['diff','-U3','--no-color',base,'--',f],{encoding:'utf8',maxBuffer:1<<28});
  const hunks=[];
  for(const part of diff.split(/^@@[^\n]*@@[^\n]*\n/m).slice(1)){
    let b='',a='';
    for(const line of part.split('\n')){
      if(line.startsWith('\\'))continue;
      if(line.startsWith('diff --git'))break;
      const c=line[0],t=line.slice(1)+'\n';
      if(c===' '){b+=t;a+=t;}else if(c==='-')b+=t;else if(c==='+')a+=t;
    }
    hunks.push({before:b,after:a});
  }
  // Sondaki fazladan "\n" (split artığı) düzelt; benzersizliği doğrula.
  let src=after;
  for(const h of hunks){
    if(after.split(h.after).length!==2)throw Error(f+': hunk benzersiz değil');
  }
  for(const h of hunks)src=src.replace(h.after,()=>h.before);
  if(src!==before)throw Error(f+': hunk geri alımı tabanı vermiyor');
  res[f]={note:'TİCARET-MENZİL-3TEN5E.0 (Claude): ticari ikmal etabı 3 → 5 sıçrama (TRADE_HOP_LIMIT, Commerce.hopLimit/hopStride, metinler); hunk geri alınınca PR #96 (56a3805) baytları',
    beforeSha256:sha(before),afterSha256:sha(after),hunks};
}
fs.writeFileSync(out,JSON.stringify(res,null,1)+'\n');
console.log(Object.keys(res).map(k=>k+' '+res[k].hunks.length).join('\n'));
