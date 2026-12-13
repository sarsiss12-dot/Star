'use strict';/* UZAY-ALTYAPI.0 A1: aiStrategicTrade içinde replace çağrılarının alıcı/anahtar dağılımı ve sonrası (salt ölçüm). node dagilim.cjs <kök> <kayıt> */
const fs=require('fs'),path=require('path'),{runtime}=require(path.resolve(__dirname,'../../tests/helpers/runtime'));const [root,save]=process.argv.slice(2);
const h=runtime({root:path.resolve(root)});h.sb.S=fs.readFileSync(save,'utf8');h.run('deserialize(S);G.autoSave=false;G.speed=0;');
h.run(`var L=[],cur=null;
 {const o=Commerce.aiStrategicTrade;Commerce.aiStrategicTrade=function(b){cur={b:b.id,d:G.day,ev:[]};L.push(cur);try{return o.apply(this,arguments)}finally{cur=null}};}
 {const o=Commerce.state;Commerce.state=function(){if(cur)cur.ev.push('S');return o.apply(this,arguments)};}
 {const o=aiStrategicSuppliers;aiStrategicSuppliers=function(e,k){const r=o.apply(this,arguments);if(cur)cur.ev.push('U'+r.length);return r};}
 {const o=aiMaterialProject;aiMaterialProject=function(e,k,l,rep){const r=o.apply(this,arguments);if(cur&&rep)cur.ev.push(k+(r?(r.replace?'R':'+'):'-'));return r};}
 const m=Math.floor(G.day/30);while(Math.floor(G.day/30)<=m){G.day+=.5;dailyTick(.5);structTick(.5);colonyBuildTick(.5);if(Math.floor(G.day/30)>m)monthTick();}`);
for(const x of JSON.parse(h.run('JSON.stringify(L.filter(x=>x.ev.length))')))console.log(x.d,x.b,x.ev.join(' '));
