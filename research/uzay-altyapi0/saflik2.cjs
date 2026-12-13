'use strict';/* UZAY-ALTYAPI.0 A1: aiStrategicSuppliers ve Commerce.state yan etkisi (Save8/RNG), aiStrategicTrade içinde. node saflik2.cjs <kök> <kayıt> [ay] */
const fs=require('fs'),path=require('path'),{runtime}=require(path.resolve(__dirname,'../../tests/helpers/runtime'));const [root,save,ay='3']=process.argv.slice(2);
const h=runtime({root:path.resolve(root)});h.sb.S=fs.readFileSync(save,'utf8');h.run('deserialize(S);G.autoSave=false;G.speed=0;');
h.run(`var P={sup:0,supDiff:0,supRng:0,st:0,stDiff:0,ex:[]},inT=0;
 {const o=Commerce.aiStrategicTrade;Commerce.aiStrategicTrade=function(){inT++;try{return o.apply(this,arguments)}finally{inT--}};}
 {const o=aiStrategicSuppliers;aiStrategicSuppliers=function(){if(!inT)return o.apply(this,arguments);const a=serialize(),r=RND_STATE,v=o.apply(this,arguments),b=serialize();P.sup++;
   if(a!==b){P.supDiff++;if(P.ex.length<2){let i=0;while(a[i]===b[i])i++;P.ex.push(a.slice(Math.max(0,i-60),i+30)+' ||| '+b.slice(Math.max(0,i-60),i+30));}}if(r!==RND_STATE)P.supRng++;return v;};}
 for(let k=0;k<${+ay};k++){const m=Math.floor(G.day/30);while(Math.floor(G.day/30)<=m){G.day+=.5;dailyTick(.5);structTick(.5);colonyBuildTick(.5);if(Math.floor(G.day/30)>m)monthTick();}}`);
console.log(path.basename(save),h.run('JSON.stringify(P)'));
