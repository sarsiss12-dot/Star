'use strict';
/* TİCARET-SAHA-MP-TAMAMLAMA.0 Kapı A tanı aracı (salt gözlem): duraklatılmış dünyada yalnız arayüz yenilemesi (UI.refresh, 'sistem' paneli)
   bir gün ilerletildikten sonra (G.day+=1; Commerce.tick) Save8'e yazılan güç / baskı önbellek zaman damgalarını (_powAt / _pressAt) değiştirir mi? Gün ve RNG değişmez.
   Kullanım: node te4-guc-onbellek-tani.cjs <kök> [boyut=ulu] [ai=9] [tohum=11] [gün=40]
   Çıktı: değişen Save8 alan yolları (gruplanmış), gün / RNG eşitliği ve totalPower çağrı yığını (ilk 6 çerçeve). */
const path=require('path');const [root0,size='ulu',ai='9',seed='11',days='40']=process.argv.slice(2);const root=path.resolve(root0||path.join(__dirname,'../..'));
const {runtime}=require(path.join(root,'tests/helpers/runtime'));const h=runtime({root});
const r=JSON.parse(h.run(`(()=>{setupGame({...CFG,size:${JSON.stringify(size)},aiCount:${+ai},seed:${+seed}});G.autoSave=false;
  for(let i=0;i<${+days}*2;i++){const b=Math.floor(G.day/30);G.day+=.5;dailyTick(.5);structTick(.5);colonyBuildTick(.5);autoExploreTick();if(Math.floor(G.day/30)>b)monthTick();}
  G.speed=0;G.day+=1;Commerce.tick(1);   /* TE4 kök deneyi: gün ilerler ama AI turu önbellekleri tazelemez (mp8 advance / Commerce.tick) */
  const a=serialize(),rng0=String(RND_STATE),day0=G.day;const stacks=[];const tp=totalPower;
  totalPower=function(){if(stacks.length<3)stacks.push(String(new Error().stack).split('\\n').slice(2,8).map(x=>x.trim()));return tp.apply(this,arguments);};
  try{UI.cur='sistem';View.selSys=G.sys[G.p.home];UI.refresh();}catch(e){stacks.push(['refresh hata: '+e.message]);}totalPower=tp;
  const b=serialize(),A=JSON.parse(a),B=JSON.parse(b),diffs=[];
  const walk=(x,y,p)=>{if(diffs.length>400||JSON.stringify(x)===JSON.stringify(y))return;if(x&&y&&typeof x==='object'&&typeof y==='object'){for(const k of new Set([...Object.keys(x),...Object.keys(y)]))walk(x[k],y[k],p+'.'+k);return;}diffs.push(p);};
  walk(A,B,'$');const groups={};for(const d of diffs){const k=d.replace(/\\.\\d+(?=\\.|$)/g,'.#');groups[k]=(groups[k]||0)+1;}
  return JSON.stringify({size:${JSON.stringify(size)},ai:${+ai},seed:${+seed},day:[day0,G.day],sameDay:day0===G.day,sameRng:rng0===String(RND_STATE),save8Same:a===b,changed:diffs.length,groups,stacks});})()`));
console.log(JSON.stringify(r,null,1));
