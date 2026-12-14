const fs=require('fs'),zlib=require('zlib'),{runtime}=require(require('path').resolve(__dirname,'../../tests/helpers/runtime'));const [root,...files]=process.argv.slice(2);
for(const f of files){const h=runtime({root});const b=fs.readFileSync(f);h.sb.S=f.endsWith('.gz')?zlib.gunzipSync(b).toString('utf8'):b.toString('utf8');h.run('deserialize(S)');
 console.log(JSON.stringify({f,stale:+h.run(`(()=>{let n=0;for(const s of G.sys){if(!s.built||s.owner<0)continue;for(const k in s.built){const v=s.built[k];if(v===undefined||v===s.owner||!structOwnerFollows(k))continue;n++;}}return n;})()`)}));}
