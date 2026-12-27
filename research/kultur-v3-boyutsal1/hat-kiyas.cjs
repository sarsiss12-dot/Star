'use strict';
/* node hat-kiyas.cjs [D=400] — D hiperyol birimi harita biriminde (gerçek kayıtlarda 369–417; Node fikstürü 90). aynı iki liman (kuş uçuşu 2 D), aynı yük: normal hat uzunluğuna göre gerçek teslim günü, teslim miktarı, enerji ve son stok defteri. Kontrollü fikstür; doğal oyun değil. */
const {hd}=require('../../tests/helpers/kultur-v3-boyutsal1-fixture');
const BIRIM=+(process.argv[2]||400);
const run=(dim,len,far,r,v)=>{const h=hd({far,lanes:len>0,strategic:['nul','aet'].includes(r)});
 return JSON.parse(h.run(`(()=>{const k=${len}*90;
  if(k){const x=${far}*90,y=Math.max(0,(k-x)/2);xy(1,0,y||1);xy(2,x,y||1);if(!y){for(const i of [0,1,2,3])G.sys[i].lanes=[];join2(0,3);}}for(const q of G.sys){q.x*=${BIRIM/90};q.y*=${BIRIM/90};}_cultureD.delete(G.sys);Commerce.memoReset();updateVision();
  const sum=()=>['${r}','ene'].map(q=>total(q)),q=cultureHdView(E,A,0,3,'${r}',${v}),a=[E.res.${r},E.res.ene,A.res.${r}||0],t=sum(),o={from:0,to:1,give:[{t:'cargo',r:'${r}',v:${v},source:0,target:3${dim?',dim:true':''}}],want:[]};
  if(!executeDeal(o))return JSON.stringify({yok:dealQuote(o).reasons[0]});let g=0;while(g<400){tick(1);g++;const c=G.commerce.convoys[0];if(c&&Commerce.terminal(c))break;}
  const c=G.commerce.convoys[0];return JSON.stringify({gun:g,durum:c?.status,alinan:(A.res.${r}||0)-a[2],verilen:a[0]-E.res.${r},enerji:a[1]-E.res.ene-('${r}'==='ene'?${v}:0),defterFarki:sum().map((x,i)=>+(x-t[i]).toFixed(6)),ekran:q});})()`));};
const rows=[];for(const [len,far,r,v] of [[8,2,'min',80],[5,2,'min',80],[4,2,'min',80],[2,2,'min',80],[0,2,'min',80],[8,2,'min',20],[8,1,'min',80],[3,1,'min',80],[8,2,'ene',80],[8,2,'nul',8],[8,2.2,'min',80],[1,1,'min',80]])
 rows.push({normalD:len||'yok',duzD:far,mal:r,yuk:v,normal:len?run(false,len,far,r,v):null,boyutsal:run(true,len,far,r,v)});
console.log(JSON.stringify(rows,null,1));
