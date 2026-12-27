'use strict';
/* node dogal-fiyat.cjs <kayıt.save> — salt gözlem: doğal kampanya kaydındaki AI çiftlerinde aracılık alış / satış fiyatının değerlendirme sınırı ve
   imtiyaz ücretinin kabulü. Kayda yazılmaz; RNG çekilmez. Kapasite 60 birim / ay varsayımıyla yalnız değerleme ölçülür (rota ve heyet ayrı kapıdır). */
const path=require('node:path'),fs=require('node:fs'),{runtime}=require(path.resolve(__dirname,'../../tests/helpers/runtime'));
const h=runtime({root:path.resolve(__dirname,'../..')});h.sb.S=fs.readFileSync(process.argv[2],'utf8');if(!h.run('deserialize(S)'))throw Error('yükleme');
const r=JSON.parse(h.run(`JSON.stringify((()=>{const R=RND_STATE,es=G.emps.filter(e=>!e.dead&&!e.crisis&&e.ai&&Commerce.terminals(e).length),out={devlet:es.length,cift:0,kapali:{},alis:{},satis:{},ucret:{5:0,10:0,say:0},uclu:{}};
 const S=[1,1.1,1.2,1.3,1.5],K=[1.5,1.75,2,2.5],good=['min','ala','yiy','tuk'],A=new Map(),C=new Map();
 for(const b of es)for(const o of es)if(b!==o){const why=Commerce.pairGate(b,o,true);if(why){out.kapali[why]=(out.kapali[why]||0)+1;continue;}out.cift++;
  out.ucret.say++;for(const u of [5,10])if(cultureLeaseWorth(b,o,{pay:60,ucret:u}))out.ucret[u]++;
  const s=Commerce.terminals(b)[0],t=Commerce.terminals(o)[0];
  for(const r of good){const p=MARKET_BASE[r];for(const k of S){const v=Math.floor(40/p),g=Math.ceil(v*p*k);if(cultureLikes(o,cultureOffer(b,o,[{t:'cargo',r:'ene',v:g,source:s,target:t}],[{t:'cargo',r,v,source:t,target:s}]))){(out.alis[r]??={})[k]=(out.alis[r][k]||0)+1;if(!A.has(b.id+r)||A.get(b.id+r)>k)A.set(b.id+r,k);}}
   for(const k of K){const v=Math.floor(60/(p*k)),g=Math.floor(v*p*k);if(cultureLikes(o,cultureOffer(b,o,[{t:'cargo',r,v,source:s,target:t}],[{t:'cargo',r:'ene',v:g,source:t,target:s}]))){(out.satis[r]??={})[k]=(out.satis[r][k]||0)+1;if(!C.has(b.id+r)||C.get(b.id+r)<k)C.set(b.id+r,k);}}}}
 for(const b of es)for(const r of good){const a=A.get(b.id+r),c=C.get(b.id+r);if(a&&c)out.uclu[r+' '+a+'→'+c]=(out.uclu[r+' '+a+'→'+c]||0)+1;}
 out.rng=R===RND_STATE;return out;})())`));console.log(JSON.stringify(r));
