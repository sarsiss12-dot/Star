'use strict';/* ÇIKARIM-TERRAFORM.0 eşitlik: K0 ve aday aynı başlangıçtan M ay; her ay Save8 SHA-256 + RND_STATE.
   N = kesintisiz aday; R = aday her 4 ayda bir serialize → yeni VM'de deserialize → devam; R2 = R'nin kaydı iki kez yüklenip kaydedilir.
   Çıktı: K0↔N ilk ayrışma ayı (yeni AI fırsatı beklenebilir), N↔R ve N↔R2 ilk ayrışma (adayın kayıt/yükleme belirlenimi; null olmalı),
   ayrıca ayrışma ayında adayda ilk kez görülen "kolonileştirilebilir sınıfta yörünge tesisi" (yeni kural tetiği) var mı.
   node esitlik.cjs <K0> <aday> <seed:boyut:ai | kayıt.sav> <ay> [çıktı.json] */
const fs=require('fs'),path=require('path'),crypto=require('crypto'),{runtime}=require(path.resolve(__dirname,'../../tests/helpers/runtime'));
const [k0,cand,src,months='12',out]=process.argv.slice(2);const M=+months;const sha=s=>crypto.createHash('sha256').update(s).digest('hex').slice(0,20);
const STEP=`var __m=()=>{G.autoSave=false;G.speed=0;const m=Math.floor(G.day/30);let g=0;while(Math.floor(G.day/30)<=m&&g++<400){G.day+=.5;dailyTick(.5);structTick(.5);colonyBuildTick(.5);if(Math.floor(G.day/30)>m)monthTick();}};
var __trig=()=>{const r=[];for(const s of G.sys){for(const p of s.planets){const m=STRATEGIC[p.strategic];if(!m?.orbit||p.shattered||PLANETS[p.t].k!=='hab')continue;
  if(s.built?.[m.orbit]!==undefined)r.push('built:'+s.id+':'+m.orbit+':'+s.built[m.orbit]);for(const w of s.work||[])if(w.key===m.orbit)r.push('work:'+s.id+':'+m.orbit+':'+w.e);
  for(const l of Object.values(G.construction?.queues||{}))for(const t of l)if(t.system===s.id&&t.key===m.orbit)r.push('task:'+s.id+':'+m.orbit+':'+t.empire+':'+t.state);}}return r;};`;
function start(root,raw){const h=runtime({root:path.resolve(root)});h.run(STEP);
 if(raw!==undefined){h.sb.S=raw;if(!h.run('deserialize(S)'))throw Error('yükleme');}
 else{const [seed,size,ai]=src.split(':');h.run(`resetSetupNaming();setupGame({...CFG,seed:${+seed},size:'${size}',aiCount:${+ai},strategic:true});`);}
 h.run('G.autoSave=false;G.speed=0;');return h;}
const raw=src.includes(':')&&!fs.existsSync(src)?undefined:fs.readFileSync(src,'utf8');
const trace=(root,reload,trig)=>{let h=start(root,raw);const t=[],tr=[];for(let m=0;m<M;m++){h.run('__m()');let s=h.run('serialize()');
  if(reload&&m%4===3){const r=reload===2?(()=>{const x=start(root,s);return x.run('serialize()');})():s;h=start(root,r);s=h.run('serialize()');}
  t.push(sha(s)+':'+h.run('RND_STATE'));if(trig)tr.push(JSON.parse(h.run('JSON.stringify(__trig())')));}return {t,tr};};
const K=trace(k0,0,true),N=trace(cand,0,true),R=trace(cand,1),R2=trace(cand,2);
const first=(a,b)=>{const i=a.findIndex((x,k)=>x!==b[k]);return i<0?null:i+1;};
const firstTrig=x=>{const i=x.tr.findIndex(r=>r.length);return i<0?null:{month:i+1,rows:x.tr[i]};};
const res={src:path.basename(src),months:M,K_vs_N:first(N.t,K.t),N_vs_R:first(R.t,N.t),N_vs_R2:first(R2.t,N.t),trigK:firstTrig(K),trigN:firstTrig(N),lastTrigN:N.tr[M-1],last:{K:K.t[M-1],N:N.t[M-1]}};
console.log(JSON.stringify(res));if(out)fs.writeFileSync(out,JSON.stringify(res,null,1));
