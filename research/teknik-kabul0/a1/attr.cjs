const fs=require('fs');const [root,f]=process.argv.slice(2);const {runtime}=require(root+'/tests/helpers/runtime');const h=runtime({root});h.sb.S=fs.readFileSync(f,'utf8');h.run('deserialize(S)');
h.run('G.autoSave=false;G.speed=0;var __L=[];const __o=threatModsSync;threatModsSync=function(e){__L.push([G.day,e.id,e.threat]);return __o(e);}');
for(let i=0;i<60;i++)h.run('(function(){const m=Math.floor(G.day/30);G.day+=.5;dailyTick(.5);structTick(.5);colonyBuildTick(.5);autoExploreTick();if(Math.floor(G.day/30)>m)monthTick();})()');console.log(h.run('JSON.stringify(__L)'));
