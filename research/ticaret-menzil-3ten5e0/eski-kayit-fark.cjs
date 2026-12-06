'use strict';
/* TİCARET-MENZİL-3TEN5E.0 — eski kayıt yükle→kaydet fark kategorileri (salt ölçüm).
   Kullanım: node research/ticaret-menzil-3ten5e0/eski-kayit-fark.cjs <kontrol kökü> <K0> <K1>  (LIM=fark yolu üst sınırı)
   Kontrolde seed 11 ulu/9 60 ay oynanır; aynı Save8 K0 ve K1'de yüklenip kaydedilir; farklı yollar kategoriye göre sayılır,
   G.commerce ve türetilmiş ticaret ağı alanları (e.inc, e._trCache, e.trade) dışı eşitlik yazılır. */
const {runtime}=require('../../tests/helpers/runtime');
const [CTL,K0,K1]=process.argv.slice(2);
const STEP=`function __step(){const m=Math.floor(G.day/30);do{G.day+=.5;dailyTick(.5);structTick(.5);colonyBuildTick(.5);autoExploreTick();}while(Math.floor(G.day/30)===m);monthTick();}`;
const a=runtime({root:CTL});a.run(`resetSetupNaming();Object.assign(CFG,{seed:11,size:'ulu',aiCount:9});setupGame({...CFG});G.autoSave=false;`+STEP);
for(let m=0;m<60;m++)a.run('__step()');const save=a.run('serialize()');
const out={};for(const [n,r] of [['K0',K0],['K1',K1]]){const h=runtime({root:r});h.sb.S=save;h.run('deserialize(S)');out[n]=JSON.parse(h.run('serialize()'));}
const paths=[];const LIM=+(process.env.LIM||60);const d=(x,y,p)=>{if(paths.length>=LIM||JSON.stringify(x)===JSON.stringify(y))return;if(typeof x!=='object'||!x||!y||typeof y!=='object'){paths.push(p+' '+JSON.stringify(x)+' → '+JSON.stringify(y));return;}for(const k of new Set([...Object.keys(x),...Object.keys(y)]))d(x[k],y[k],p+'.'+k);};
d(out.K0,out.K1,'');const cat={};for(const q of paths){const k=q.split(' ')[0].split('.').slice(1).map(x=>/^\d+$/.test(x)?'#':x).slice(0,4).join('.');cat[k]=(cat[k]||0)+1;}console.log(paths.length,JSON.stringify(cat,null,1));console.log('commerce eşit',JSON.stringify(out.K0.commerce)===JSON.stringify(out.K1.commerce));const strip=o=>{o=JSON.parse(JSON.stringify(o));for(const e of o.emps){delete e._trCache;delete e.inc;delete e.trade;}return JSON.stringify(o);};console.log('inc/_trCache/trade dışı eşit',strip(out.K0)===strip(out.K1));
