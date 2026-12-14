const fs=require('fs');const crypto=require('crypto');const f=process.argv[2];
for(const root of process.argv.slice(3)){const {runtime}=require(root+'/tests/helpers/runtime');const h=runtime({root});h.sb.S=fs.readFileSync(f,'utf8');h.run('deserialize(S)');const out=h.run('serialize()');
console.log(root.split('/').pop(), crypto.createHash('sha256').update(out).digest('hex').slice(0,16), out===h.sb.S?'==dosya':'!=dosya');}
