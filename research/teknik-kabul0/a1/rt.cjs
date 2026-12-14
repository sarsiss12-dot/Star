'use strict';// gidiş-dönüş: her ay s=serialize; s2=serialize(deserialize(s)) yeni VM; fark alanları
const fs=require('fs'),path=require('path'),{runtime}=require(path.resolve(process.argv[2],'tests/helpers/runtime'));
const [root,src,months='12']=process.argv.slice(2);
const STEP=`var __m=()=>{G.autoSave=false;G.speed=0;const m=Math.floor(G.day/30);let g=0;while(Math.floor(G.day/30)<=m&&g++<400){G.day+=.5;dailyTick(.5);structTick(.5);colonyBuildTick(.5);if(Math.floor(G.day/30)>m)monthTick();}};`;
const start=raw=>{const h=runtime({root:path.resolve(root)});h.run(STEP);h.sb.S=raw;if(!h.run('deserialize(S)'))throw Error('yükleme');h.run('G.autoSave=false;G.speed=0;');return h;};
const diff=(a,b,p,out)=>{if(out.length>40)return;if(typeof a!==typeof b||a===null||b===null||typeof a!=='object'){if(JSON.stringify(a)!==JSON.stringify(b))out.push(p+': '+JSON.stringify(a)?.slice(0,120)+' -> '+JSON.stringify(b)?.slice(0,120));return;}
 const ks=new Set([...Object.keys(a),...Object.keys(b)]);for(const k of ks)diff(a[k],b[k],p+'.'+k,out);};
let h=start(fs.readFileSync(src,'utf8'));
for(let m=1;m<=+months;m++){h.run('__m()');const s=h.run('serialize()');const s2=start(s).run('serialize()');
 if(s!==s2){const o=[];diff(JSON.parse(s),JSON.parse(s2),'',o);console.log('AY',m,'day',h.run('G.day'),'fark',o.length);o.forEach(x=>console.log('  ',x));}else console.log('AY',m,'eşit');}
