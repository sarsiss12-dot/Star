'use strict';
/* TEKNİK-KABUL.0 madde 9 — doğal kapı çiftinin gerçek geçiş kullanımı (salt okunur). Kayıt yüklenir, kampanya.cjs ile aynı gün
   adımı <ay> ilerletilir. Kapı bacağı (uzunluk 0,1) yarım gün içinde bittiğinden adım sonu f.mv taraması onu kaçırır; bunun yerine
   bacak hızı hesabındaki relayLegBonus(e,from,to,gate) çağrısı sarmalanır (asıl işlev aynı argümanlarla, sonucu döner): gate=true
   her (devlet, uç, uç, gün) bir kez sayılır. Gözlem yalnız okur; OBS=0 ile son Save8+RNG eşitliği.
   node kapi-gecis.cjs <kök> <kayıt.sav[.gz]> <ay> */
const fs=require('node:fs'),zlib=require('node:zlib'),path=require('node:path'),crypto=require('node:crypto');
const {runtime}=require(path.resolve(__dirname,'../../tests/helpers/runtime'));
const [root,src,months]=process.argv.slice(2);const OBS=process.env.OBS!=='0';
const h=runtime({root:path.resolve(root)});const b=fs.readFileSync(src);
h.sb.S=src.endsWith('.gz')?zlib.gunzipSync(b).toString('utf8'):b.toString('utf8');if(!h.run('deserialize(S)'))throw Error('yükleme');
h.run(`G.autoSave=false;G.speed=0;var __G={legs:{},n:0,byEmp:{},pairs:{}};
function __adv(){const mo=Math.floor(G.day/30);let g=0;while(Math.floor(G.day/30)===mo&&g++<400){G.day+=.5;dailyTick(.5);structTick(.5);colonyBuildTick(.5);autoExploreTick();}monthTick();}`);
if(OBS)h.run(`(()=>{const r0=relayLegBonus;relayLegBonus=function(e,from,to,gate){if(gate===true&&e){const k=e.id+':'+from+'>'+to+':'+Math.floor(G.day);
  if(!__G.legs[k]){__G.legs[k]=1;__G.n++;__G.byEmp[e.id]=(__G.byEmp[e.id]||0)+1;const p=Math.min(from,to)+'-'+Math.max(from,to);__G.pairs[p]=(__G.pairs[p]||0)+1;}}
  return r0.apply(this,arguments);};})()`);
const gates0=h.run(`JSON.stringify(G.sys.filter(s=>s.built&&s.built.kapi!==undefined).map(s=>s.id+':e'+s.built.kapi))`);
for(let m=0;m<+months;m++)h.run('__adv()');
const sha=crypto.createHash('sha256').update(h.run('serialize()')+h.run('RND_STATE')).digest('hex').slice(0,16);
console.log(JSON.stringify({src:path.basename(path.dirname(src))+'/'+path.basename(src),months:+months,obs:OBS,gates0:JSON.parse(gates0),
  gates1:JSON.parse(h.run(`JSON.stringify(G.sys.filter(s=>s.built&&s.built.kapi!==undefined).map(s=>s.id+':e'+s.built.kapi))`)),
  legs:JSON.parse(h.run('JSON.stringify(__G)')).n,byEmp:JSON.parse(h.run('JSON.stringify(__G.byEmp)')),pairs:JSON.parse(h.run('JSON.stringify(__G.pairs)')),sha}));
