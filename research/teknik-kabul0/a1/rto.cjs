const fs=require('fs'),path=require('path');const [root,f,key]=process.argv.slice(2);const {runtime}=require(path.resolve(root,'tests/helpers/runtime'));
const s=fs.readFileSync(f,'utf8');const h=runtime({root:path.resolve(root)});h.sb.S=s;h.run('deserialize(S)');const s2=h.run('serialize()');
const a=JSON.parse(s)[key],b=JSON.parse(s2)[key];const walk=(x,y,p)=>{if(typeof x!=='object'||!x||!y)return;const kx=Object.keys(x),ky=Object.keys(y);if(kx.join()!==ky.join())console.log(p,'\n  önce:',kx.join(','),'\n  sonra:',ky.join(','));for(const k of kx)walk(x[k],y[k],p+'.'+k);};walk(a,b,key);
