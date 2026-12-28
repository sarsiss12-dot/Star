'use strict';
/* KALİTE.1A: node kongre-zaman.cjs <kontrol #144> <aday> <boy:ai:tohum[:kapali]> <ay>
   Aynı yeni oyun iki kökte: ilk farklı ay (Save8 + RNG), Konsey kuruluş ayı / yolu / üye sayısı, Borsa yasası ayı; pasif oyuncunun 350 Etki + 2 temas ayı. */
const path=require('path'),{runtime}=require('../../tests/helpers/runtime');
const [,,CTL,CAND,SRC,M]=process.argv,[boy,ai,tohum,kapali]=SRC.split(':');
const mk=root=>{const h=runtime({root:path.resolve(root),processGlobal:false});h.run(`Object.assign(CFG,{seed:${+tohum},size:'${boy}',aiCount:${+ai},culture:${!kapali}});setupGame({...CFG});G.autoSave=false;G.speed=0;var K={};
 function ay(){const m=Math.floor(G.day/30);do{G.day+=.5;dailyTick(.5);structTick(.5);colonyBuildTick(.5);autoExploreTick();if(Math.floor(G.day/30)>m)monthTick();}while(Math.floor(G.day/30)===m);
  const t=Math.floor(G.day/30);if(G.council&&!K.konsey)K.konsey={ay:t,kongre:!!G.council.byConvention,uye:G.council.members.length,oyuncu:G.council.members.includes(0)};if(G.council?.laws.borsaKur&&!K.borsa)K.borsa=t;
  if(!K.hak&&G.p.res.etk>=350&&G.emps.filter(o=>o!==G.p&&!o.dead&&!o.wild&&G.p.contact[o.id]).length>1)K.hak=t;if(!K.cagri&&G.cncCalls)K.cagri=t;}`);return h;};
const a=mk(CTL),b=mk(CAND);let ilk=null;
for(let i=0;i<=+M;i++){if(i){a.run('ay()');b.run('ay()');}if(ilk===null&&(a.run('serialize()')!==b.run('serialize()')||a.run('RND_STATE')!==b.run('RND_STATE')))ilk=i;}
const f=h=>JSON.parse(h.run('JSON.stringify({...K,uyeSon:G.council?G.council.members.length:0,yasa:G.council?Object.keys(G.council.laws).filter(k=>G.council.laws[k]):[]})'));
console.log(JSON.stringify({dunya:SRC,ay:+M,ilkFark:ilk,kontrol:f(a),aday:f(b)}));
