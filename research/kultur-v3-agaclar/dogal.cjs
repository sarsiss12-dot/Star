'use strict';
// KÜLTÜR-V3-AĞAÇLAR — doğal puan birikimi: yeni galaksi, gerçek ay adımları, puan / kaynak / düğüm verilmez.
// Oyuncu betiği yalnız oyuncunun düğmelerinin çağırdığı motor işlevlerini kullanır: cultureAdopt, startStruct (başkent sistemi), cultureCommand, researchTarget.
// node dogal.cjs <tohum> <boyut> <ai> <hedefDüğüm> <enÇokAy> [çıkış.json] [kayıt.save]
const path=require('path'),fs=require('fs');const {runtime}=require(path.resolve(__dirname,'../../tests/helpers/runtime'));
const [seed,size,ai,goal,max,out,save]=process.argv.slice(2),h=runtime({root:path.resolve(process.env.STARS_ROOT||path.join(__dirname,'../..'))});
h.run(`setupGame({...CFG,seed:${+seed},size:'${size}',aiCount:${+ai},pirates:false,culture:true});G.autoSave=false;UI.closeModal();
var E=G.p,LOG=[],CHAIN=[];(function add(id){const n=CULTURE_BY_ID.get(id);for(const r of n.req)add(r);if(!CHAIN.includes(id))CHAIN.push(id);})('${goal}');
function say_(t){LOG.push([Math.floor(G.day/30),t,E.culture?.k??0]);}
function play(){
 for(const n of (G.inbox||[]).slice())if(n.kind!=='kultur')G.inbox=G.inbox.filter(x=>x!==n);UI.closeModal();
 const next=CHAIN.find(id=>!cultureHas(E,id));if(next){const q=cultureQuote(E,next);if(q.ok){const r=cultureAdopt(E,next,q.rev);if(r.ok)say_('benimse '+next);}}
 for(const key of Object.keys(STRUCTS)){const S=STRUCTS[key];if(!S.culture||!cultureHas(E,S.culture))continue;if(G.sys.some(s=>s.built?.[key]===E.id||s.work?.some(w=>w.key===key&&w.e===E.id)))continue;
  const s=G.sys[E.home];if(s.owner!==E.id)continue;const r=startStruct(E,s,key);if(r===true||r?.ok)say_('kur '+key);}
 for(const op of Object.keys(CULTURE_OPS)){const O=CULTURE_OPS[op];if(!O.adds||USED[op]>2||!cultureHas(E,O.node))continue;for(const [,g] of O.groups?O.groups(E):[['',[]]]){const l=O.opts?O.opts(E,g):[['',[]]],o=l.find(x=>cultureOpQuote(E,op,[...g,...x[1]]).ok);if(o){const r=cultureCommand(E,op,[...g,...o[1]]);if(r.ok){USED[op]=(USED[op]||0)+1;say_('komut '+op);}break;}}}
}var USED={};`);
let m=0,done=false;const t=Date.now();
for(;m<+max&&!done;m++){h.run('for(let i=0;i<60;i++){const a=Math.floor(G.day/30);G.day+=.5;dailyTick(.5);structTick(.5);colonyBuildTick(.5);autoExploreTick();if(Math.floor(G.day/30)>a)monthTick();}play();');done=h.run(`cultureHas(E,'${goal}')&&CHAIN.every(id=>cultureHas(E,id))`)&&h.run('Object.keys(USED).length')>=+(process.env.KOMUT||1);if(h.run('E.dead'))break;}
const r=JSON.parse(h.run('JSON.stringify({done:E.culture.done,in:E.culture.in,out:E.culture.out,k:E.culture.k,koloni:E.colonies.length,ops:E.culture.ops||[],used:USED,log:LOG,chain:CHAIN})'));
r.dengeli=r.in-r.out===r.k;r.ay=m;r.tamam=!!done;r.sn=(Date.now()-t)/1000;if(out)fs.writeFileSync(out,JSON.stringify(r,null,1));if(save)fs.writeFileSync(save,h.run('serialize()'));
console.log(JSON.stringify({...r,log:r.log.map(x=>x.join('·')).join(' | ')}));
