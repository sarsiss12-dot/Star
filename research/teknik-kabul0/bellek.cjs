'use strict';
/* TEKNİK-KABUL.0 B4: aynı kayıttan W ay doğal ilerlemede V8 yığın kullanımı (ayrı süreç; node --expose-gc).
   Kullanım: node --expose-gc bellek.cjs <kök> <kayıt.sav[.gz]> <ay>. Her ay sonunda gc → heapUsed (MB); RNG / Save8 SHA son ay. */
const fs=require('node:fs'),zlib=require('node:zlib'),path=require('node:path'),crypto=require('node:crypto');
const {runtime}=require(path.resolve(__dirname,'../../tests/helpers/runtime'));
const [root,src,months]=process.argv.slice(2);
const h=runtime({root:path.resolve(root)});const b=fs.readFileSync(src);h.sb.S=src.endsWith('.gz')?zlib.gunzipSync(b).toString('utf8'):b.toString('utf8');
if(!h.run('deserialize(S)'))throw Error('yükleme');h.sb.S=null;
const mb=()=>{global.gc();global.gc();return +(process.memoryUsage().heapUsed/1048576).toFixed(1);};
const out={root:path.basename(root),save:path.basename(src),heap:[mb()]};
h.run('function __adv(){const m=Math.floor(G.day/30);let g=0;while(Math.floor(G.day/30)===m&&g++<400){G.day+=.5;dailyTick(.5);structTick(.5);colonyBuildTick(.5);autoExploreTick();}monthTick();}');   /* kampanya.cjs __adv ile aynı gün adımı (gözlemcisiz) */
for(let m=0;m<+months;m++){h.run('__adv()');out.heap.push(mb());}
out.sha=crypto.createHash('sha256').update(h.run('serialize()')).digest('hex').slice(0,16);out.rnd=h.run('typeof RND_STATE!=="undefined"?RND_STATE:null');
console.log(JSON.stringify(out));
