'use strict';
// TİCARET-SAHA-MP-TAMAMLAMA.0 — host yayınındaki tembel borsa sınırı (mp-core boardCapOf) = Commerce.boardOnceCap, gerçek kayıtlarda her devlet bakışı.
// node cap-esitlik.cjs <kök> <kayıt...>  (OUT=çıkış.json). Her kayıt: yükle, borsa aç, her canlı devlet için (a) yayın görünümü cap (pure içinde),
// (b) Commerce.boardOnceCap; ayrıca görüş kümesine (aiView) ihtiyaç duyulan bakış sayısı ve iki yolun soğuk önbellekle süresi.
const fs=require('fs'),path=require('path'),crypto=require('crypto');const {runtime}=require(path.resolve(__dirname,'../../tests/helpers/runtime'));
const [root0,...saves]=process.argv.slice(2);const root=path.resolve(root0);const now=()=>Number(process.hrtime.bigint())/1e6;const out={};
for(const f of saves){const h=runtime({root});let k=0;h.sb.rand=q=>crypto.createHash('sha256').update(String(k++)).digest('hex').slice(0,q*2);h.sb.S=fs.readFileSync(f,'utf8');h.sb.__now=now;
  h.run(fs.readFileSync(path.join(root,'research/mp0/mp-core.js'),'utf8'));
  h.run(`if(!deserialize(S))throw Error('yükleme');G.autoSave=false;var MP=StarsMP.createHost({roomId:'cap',random:rand,send(){},kick(){}});
    if(G.council&&!G.council.dead){G.council.laws=G.council.laws||{};G.council.laws.borsaKur=true;}else G.council={name:'x',founder:0,members:G.emps.filter(e=>!e.dead&&!e.wild).map(e=>e.id),laws:{borsaKur:true},targeted:{},treasury:0,president:0,termStart:G.day,terms:{0:1},voteIn:12,vote:null,dead:false};
    var __av=0;{const a=aiView;aiView=function(){__av++;return a.apply(this,arguments);};}`);
  const rows=JSON.parse(h.run(`(()=>{const r=[];for(const e of G.emps)if(!e.dead&&!e.wild&&e!==G.p){
      AI_VIEW_CACHE.delete(e);__av=0;let t=__now();const v=MP.viewFor(e).mkt.cap;const tv=__now()-t,av=__av;
      AI_VIEW_CACHE.delete(e);t=__now();const d=Commerce.boardOnceCap(e);const td=__now()-t;
      r.push({e:e.id,view:v,direct:d,eq:v===d,aiViewInView:av,msView:+tv.toFixed(3),msDirectCold:+td.toFixed(3)});}return JSON.stringify(r);})()`));
  const b=path.basename(f);out[b]={all:rows.length,eq:rows.filter(x=>x.eq).length,viewForAiView:rows.filter(x=>x.aiViewInView>0).length,pos:rows.filter(x=>x.direct>0).length,rows};
  console.log(b,JSON.stringify({all:out[b].all,eq:out[b].eq,viewForAiView:out[b].viewForAiView,pos:out[b].pos}));}
if(process.env.OUT)fs.writeFileSync(process.env.OUT,JSON.stringify(out,null,1)+'\n');
const bad=Object.values(out).some(x=>x.eq!==x.all);if(bad){console.log('EŞİTSİZ');process.exitCode=1;}
