'use strict';
// TİCARET-SAHA-MP-TAMAMLAMA.0 Kapı D — TD7 Save8 gidiş-dönüş farkının sınıfı: aynı Save8 → deserialize → serialize (oyun ilerlemeden) farkı.
// node yukle-kaydet-fark.cjs <kök> <kayıt...>   → alan grupları (yol kalıbı → sayı); gün / RNG aynı mı.
const fs=require('fs'),path=require('path');const {runtime}=require(path.resolve(__dirname,'../../tests/helpers/runtime'));
const [root,...saves]=process.argv.slice(2);const out={};
for(const f of saves){const S=fs.readFileSync(f,'utf8');const h=runtime({root:path.resolve(root)});h.sb.S=S;if(!h.run('deserialize(S)'))throw Error('yükleme '+f);
  const a=JSON.parse(S),b=JSON.parse(h.run('serialize()'));const groups={};let n=0;
  const walk=(x,y,p)=>{if(JSON.stringify(x)===JSON.stringify(y))return;if(typeof x!=='object'||typeof y!=='object'||!x||!y){n++;const k=p.replace(/\.\d+/g,'.#');groups[k]=(groups[k]||0)+1;return;}
    for(const k of new Set([...Object.keys(x),...Object.keys(y)]))walk(x[k],y[k],p+'.'+k);};walk(a,b,'$');
  out[path.basename(f)]={same:n===0,count:n,day:a.day===b.day,groups};console.log(path.basename(f),JSON.stringify(out[path.basename(f)]).slice(0,700));}
if(process.env.OUT)fs.writeFileSync(process.env.OUT,JSON.stringify(out,null,1)+'\n');
