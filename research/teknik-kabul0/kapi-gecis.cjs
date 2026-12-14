'use strict';
/* TEKNİK-KABUL.0 madde 9 — doğal kapı çiftinin gerçek geçiş kullanımı (salt okunur). Kayıt yüklenir, kampanya.cjs ile aynı gün
   adımı <ay> ilerletilir; her yarım günden sonra filolar okunur: f.mv.gate (motorun kapı bacağı, fleet hareketi main.js) taşıyan her
   yeni bacak (filo kimliği + bacak başlangıcı) sayılır, sahip ve kapı uçlarıyla. Gözlem yalnız okur; OBS=0 ile son Save8+RNG eşitliği.
   node kapi-gecis.cjs <kök> <kayıt.sav[.gz]> <ay> */
const fs=require('node:fs'),zlib=require('node:zlib'),path=require('node:path'),crypto=require('node:crypto');
const {runtime}=require(path.resolve(__dirname,'../../tests/helpers/runtime'));
const [root,src,months]=process.argv.slice(2);const OBS=process.env.OBS!=='0';
const h=runtime({root:path.resolve(root)});const b=fs.readFileSync(src);
h.sb.S=src.endsWith('.gz')?zlib.gunzipSync(b).toString('utf8'):b.toString('utf8');if(!h.run('deserialize(S)'))throw Error('yükleme');
h.run(`G.autoSave=false;G.speed=0;var __G={legs:{},n:0,byEmp:{},pairs:{}};
function __scan(){for(const f of G.fleets){const m=f.mv;if(!m||!m.gate)continue;const k=f.id+':'+m.from+'>'+m.to+':'+(m.t0??m.start??'');
  if(__G.legs[k])continue;__G.legs[k]=1;__G.n++;__G.byEmp[f.e]=(__G.byEmp[f.e]||0)+1;const p=Math.min(m.from,m.to)+'-'+Math.max(m.from,m.to);__G.pairs[p]=(__G.pairs[p]||0)+1;}}
function __adv(obs){const mo=Math.floor(G.day/30);let g=0;while(Math.floor(G.day/30)===mo&&g++<400){G.day+=.5;dailyTick(.5);structTick(.5);colonyBuildTick(.5);autoExploreTick();if(obs)__scan();}monthTick();}`);
const gates0=h.run(`JSON.stringify(G.sys.filter(s=>s.built&&s.built.kapi!==undefined).map(s=>s.id+':e'+s.built.kapi))`);
for(let m=0;m<+months;m++)h.run(`__adv(${OBS})`);
const sha=crypto.createHash('sha256').update(h.run('serialize()')+h.run('RND_STATE')).digest('hex').slice(0,16);
console.log(JSON.stringify({src:path.basename(path.dirname(src))+'/'+path.basename(src),months:+months,obs:OBS,gates0:JSON.parse(gates0),
  gates1:JSON.parse(h.run(`JSON.stringify(G.sys.filter(s=>s.built&&s.built.kapi!==undefined).map(s=>s.id+':e'+s.built.kapi))`)),
  legs:JSON.parse(h.run('JSON.stringify(__G)')).n,byEmp:JSON.parse(h.run('JSON.stringify(__G.byEmp)')),pairs:JSON.parse(h.run('JSON.stringify(__G.pairs)')),sha}));
