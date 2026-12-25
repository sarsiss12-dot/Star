'use strict';
/* SAHA-MATERYAL-KABUL2 · madde 2: AI–AI ikili ticaret kampanyası (salt okunur sayım). node tavan-kampanya.cjs <kök> <kayıt[.gz]> <ay>
   PLACEBO_DAY=n: n. yarım günde tek fazladan rnd() (kaotik ayrışma bandı). */
const assert=require('node:assert/strict'),path=require('node:path'),fs=require('node:fs'),{gunzipSync}=require('node:zlib'),{createHash}=require('node:crypto');
const {runtime}=require(path.resolve(__dirname,'../../tests/helpers/runtime'));
const [root,file,months]=process.argv.slice(2),raw=fs.readFileSync(file),h=runtime({root:path.resolve(root),processGlobal:true}),plc=+process.env.PLACEBO_DAY||-1;
globalThis.__s=(file.endsWith('.gz')?gunzipSync(raw):raw).toString('utf8');assert(h.run('deserialize(__s)'));
h.run(`G.autoSave=false;var R={yeni:0,sefer:[],teslim:{},teslimN:0,kayip:0,iptal:0,bekle:0,eksiEneStok:0,eksiEneNet:0,kitlik:0,kriz:0,aiAy:0,borsa:0};
 {const f=Commerce.sign;Commerce.sign=function(n){const c=f.apply(this,arguments);if(c&&!c.once&&!c.borsa&&c.a!==0&&c.b!==0){R.yeni++;for(const l of c.legs)R.sefer.push(l.v);}return c;};
  const g=Commerce.finish;Commerce.finish=function(v,s){const n=v.amount,r=g.apply(this,arguments);if(r&&v.e!==0&&v.to!==0){if(s!=='delivered')R.kayip+=n;else if(v.borsa)R.borsa+=n;else if(!v.once){R.teslim[v.r]=(R.teslim[v.r]||0)+n;R.teslimN++;}}return r;};}
 for(let i=0;i<${+months}*60&&!G.over;i++){if(i===${plc})rnd();const m=Math.floor(G.day/30);G.day+=.5;dailyTick(.5);structTick(.5);colonyBuildTick(.5);autoExploreTick();
  if(Math.floor(G.day/30)>m){monthTick();for(const e of G.emps)if(e.ai&&!e.dead&&!e.wild&&!e.crisisSide){R.aiAy++;if((e.res.ene||0)<=0)R.eksiEneStok++;if((e.inc.ene||0)<0)R.eksiEneNet++;if(e.shortage)R.kitlik++;if(e.crisis)R.kriz++;}
   for(const c of G.commerce?.contracts||[])if(!c.once&&!c.borsa){if(['waiting','blocked'].includes(c.status))R.bekle++;}}}
 R.iptal=(G.commerce?.contracts||[]).filter(c=>!c.once&&!c.borsa&&c.status==='cancelled').length;R.gun=G.day;`);
const r=JSON.parse(h.run('JSON.stringify(R)'));r.sefer.sort((a,b)=>a-b);const p=q=>r.sefer[Math.min(r.sefer.length-1,Math.floor(q*r.sefer.length))]??null;
const top=Object.values(r.teslim).reduce((a,b)=>a+b,0);
process.stdout.write(JSON.stringify({kayit:path.basename(file),ay:+months,plasebo:plc,sha:createHash('sha256').update(h.run('serialize()')).digest('hex').slice(0,16),yeniSozlesme:r.yeni,seferP50:p(.5),seferP95:p(.95),seferMax:p(1),n16ustu:r.sefer.filter(v=>v>16).length,teslim:+top.toFixed(1),teslimN:r.teslimN,teslimMal:Object.fromEntries(Object.entries(r.teslim).map(([k,v])=>[k,+v.toFixed(1)])),borsaTeslim:+r.borsa.toFixed(1),kayip:+r.kayip.toFixed(1),bekleAy:r.bekle,iptal:r.iptal,aiAy:r.aiAy,eksiEneStok:r.eksiEneStok,eksiEneNet:r.eksiEneNet,kitlik:r.kitlik,kriz:r.kriz,gun:r.gun})+'\n');
