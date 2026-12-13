'use strict';
/* ÖZEL-MATERYAL-EKONOMİSİ.0 D (madde 40): AI–AI ikili navlun teriminde sefer başına sabit 16 tavanı ne sıklıkta bağlayıcı?
   Salt gözlem: Commerce.aiTerms sarılır; dönen her terim için (sefer miktarı v, karşılık w, dönem every) tavansız uygulanabilir üst sınır
   ayrı ayrı hesaplanır: hat kapasitesi (routeVolume iki yön), satıcının ihraç fazlası × dönem, stok − rezerv ve alıcının gerçek ihtiyacı × dönem.
   "bağlayıcı" = v ya da w 16'da ve dört sınırın en küçüğü 16'dan büyük. RNG / dünya yazılmaz (son satırda Save8 SHA probsuz koşuyla
   karşılaştırılabilir: NOPROBE=1).
   Kullanım: node ticaret-tavan.cjs <kök> <ulu|s500> <tohum> <ay> */
const path=require('node:path'),crypto=require('node:crypto');
const {runtime}=require(path.resolve(__dirname,'../../tests/helpers/runtime'));
const [root,size,seed,months]=process.argv.slice(2);
const h=runtime({root:path.resolve(root)});h.sb.config={size,aiCount:size==='ulu'?9:16,seed:Number(seed),strategic:true};
h.run('setupGame({...CFG,...config});G.autoSave=false;');
h.run(`var P={terms:0,capV:0,capW:0,bindV:0,bindW:0,free:[],need:[],v:[]};
 function advance(){const m=Math.floor(G.day/30);while(Math.floor(G.day/30)===m){G.day+=.5;dailyTick(.5);structTick(.5);colonyBuildTick(.5);autoExploreTick();}monthTick();}`);
if(process.env.NOPROBE!=='1')h.run(`{const o=Commerce.aiTerms;Commerce.aiTerms=function(a,b,A,B,ports){const n=o.apply(this,arguments);if(!n)return n;
 P.terms++;const g=n.give[0],w=n.want[0],every=g.every,cap=Math.min(routeVolume(a,ports.source,ports.target),routeVolume(b,ports.target,ports.source));
 const freeV=Math.min(cap,A[g.r].export*every/30,A[g.r].stock-A[g.r].reserve),needV=B[g.r].need*every/30;
 const freeW=Math.min(cap,B[w.r].export*every/30,B[w.r].stock-B[w.r].reserve),needW=A[w.r].need*every/30;
 P.v.push(g.v);if(g.v>=16){P.capV++;if(Math.min(freeV,needV)>16){P.bindV++;P.free.push(Math.round(freeV));P.need.push(Math.round(needV));}}
 if(w.v>=16){P.capW++;if(Math.min(freeW,needW)>16)P.bindW++;}
 return n;};}`);
for(let m=1;m<=Number(months)&&!h.run('G.over');m++)h.run('advance()');
const P=JSON.parse(h.run('JSON.stringify(P)'));
const q=(a,p)=>{if(!a.length)return 0;const s=a.slice().sort((x,y)=>x-y);return s[Math.min(s.length-1,Math.floor(p*(s.length-1)+.5))];};
console.log(JSON.stringify({root:path.basename(path.resolve(root)),size,seed:+seed,months:+months,terms:P.terms,v:{p50:q(P.v,.5),p90:q(P.v,.9),max:Math.max(0,...P.v)},
 at16:{give:P.capV,want:P.capW},binding:{give:P.bindV,want:P.bindW},bindingFree:{p50:q(P.free,.5),p90:q(P.free,.9),max:Math.max(0,...P.free)},
 bindingNeed:{p50:q(P.need,.5),p90:q(P.need,.9),max:Math.max(0,...P.need)},
 sha:crypto.createHash('sha256').update(h.run('serialize()')).digest('hex').slice(0,16)},null,1));
