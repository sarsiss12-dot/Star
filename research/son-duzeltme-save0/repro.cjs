// SON-DÜZELTME-SAVE0 Parça 1 — G.vis canlı görüş kök kanıtı. node repro.cjs <kök>
// Fikstür seed11-month66-siege.save (kontrollü): oyuncu filosu ay ortasında komşu sisteme varır; o anda kayıt → yükle (R).
// N (kesintisiz) ile R'nin canlı görüşü, aynı tikte gerçek GalacticNews.emit ve Commerce.identifiedPort sonucu, sonra ay sonuna kadar Save8/RNG.
'use strict';
const fs=require('fs'),path=require('path'),crypto=require('crypto');
const {runtime}=require(path.resolve(__dirname,'../../tests/helpers/runtime'));
const ROOT=path.resolve(process.argv[2]||path.resolve(__dirname,'../..'));
const SAVE=fs.readFileSync(path.resolve(__dirname,'../../tests/fixtures/96h9/seed11-month66-siege.save'),'utf8');
const HALF='(function(){const m=Math.floor(G.day/30);G.day+=.5;dailyTick(.5);structTick(.5);colonyBuildTick(.5);autoExploreTick();if(Math.floor(G.day/30)>m)monthTick();})()';
const open=raw=>{const h=runtime({root:ROOT});h.sb.raw=raw;if(h.run('deserialize(raw)')!==true)throw Error('yükleme');h.run('G.autoSave=false;G.speed=0;');return h;};
const sha=s=>crypto.createHash('sha256').update(s).digest('hex').slice(0,12);
const N=open(SAVE);
// Seçim: hareketsiz oyuncu filosu, komşu Y (bulutsu değil), Y'nin komşusu X şu an canlı görüşte değil.
const pick=JSON.parse(N.run(`JSON.stringify((()=>{for(const f of G.fleets){if(f.e!==0||f.sys<0||f.mv||!f.ships.length)continue;
 for(const y of G.sys[f.sys].lanes){const Y=G.sys[y];if(Y.nebulaS||Y.owner>=0&&Y.owner!==0&&hostile(0,Y.owner))continue;
  for(const x of Y.lanes)if(!G.vis.has(x))return {f:f.id,from:f.sys,y,x,day:G.day};}}return null;})())`));
if(!pick)throw Error('aday yok');
const ai=JSON.parse(N.run(`JSON.stringify(G.emps.find(e=>e.ai&&!e.dead&&!e.wild&&G.p.contact[e.id]&&intelOf(G.p,e.id)<2)?.id??null)`));
// Kontrollü kurulum (iki kola da kayıtla geçer): X daha önce haritalanmış (seen), AI X'te limanlı koloni gibi değerlendirilsin diye yalnız identifiedPort sorgusu.
N.run(`(()=>{const X=G.sys[${pick.x}];if(!X.seen.includes(0))X.seen.push(0);})()`);
N.run(`orderMove(G.fleets.find(f=>f.id===${pick.f}),${pick.y})`);
let steps=0;while(steps<60){N.run(HALF);steps++;const st=JSON.parse(N.run(`JSON.stringify((()=>{const f=G.fleets.find(f=>f.id===${pick.f});return {sys:f?.sys,mv:!!f?.mv,m:Math.floor(G.day/30)};})())`));
 if(st.sys===pick.y&&!st.mv)break;}
const day=N.run('G.day'),month=N.run('Math.floor(G.day/30)');
const raw=N.run('serialize()');const R=open(raw);
const live=h=>JSON.parse(h.run(`JSON.stringify({xVis:G.vis.has(${pick.x}),pVisX:pVis(G.sys[${pick.x}]),visN:G.vis.size,
 port:${ai}==null?null:Commerce.identifiedPort(G.p,G.sys[${pick.x}],G.emps[${ai}])})`));
const n0=live(N),r0=live(R);
// Aynı tikte aynı gerçek haber çağrısı: X sisteminde, temaslı AI hakkında, kapsam yok → bilinen kayıt mı gizli kayıt mı.
const NEWS=`(()=>{const r=GalacticNews.emit({category:'territory',empires:[${ai}],system:${pick.x},title:'SAVE0 deneme',key:'save0:x'});const st=GalacticNews.state();
 return JSON.stringify({known:st.records.some(r=>r.key==='save0:x'),hidden:st.hidden.some(r=>r.key==='save0:x'),knowledge:r?.knowledge??null});})()`;
const nN=JSON.parse(N.run(NEWS)),nR=JSON.parse(R.run(NEWS));
const saveEq=sha(N.run('serialize()'))===sha(R.run('serialize()'));
// Haber çağrısından sonra kalan ay: ilk Save8 farkı.
let first=null;for(let i=0;i<70&&!first;i++){N.run(HALF);R.run(HALF);const a=N.run('serialize()'),b=R.run('serialize()');
 if(a!==b||N.run('RND_STATE')!==R.run('RND_STATE'))first={half:i+1,day:N.run('G.day'),rngEq:N.run('RND_STATE')===R.run('RND_STATE')};
 if(N.run('Math.floor(G.day/30)')>month+1)break;}
const out={root:path.basename(ROOT),pick,ai,arrivalHalfSteps:steps,saveDay:day,midMonth:day%30!==0,N:n0,R:r0,newsN:nN,newsR:nR,save8AfterNewsEqual:saveEq,firstDivergenceAfter:first};
console.log(JSON.stringify(out,null,1));
