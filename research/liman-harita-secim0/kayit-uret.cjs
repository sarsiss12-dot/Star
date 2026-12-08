// LİMAN-HARİTA-SEÇİM.0 perf kayıtları: node kayit-uret.cjs <kök> <tohum> <boyut> <ai> <ay> <çıkış.sav.json>
// Aynı tohumdan yeni oyun, gerçek gün adımları; Save8 metni dosyaya. Kayıtlar commit edilmez (büyük); kanıtta SHA-256 yazılır.
const fs=require('fs'),path=require('path'),crypto=require('crypto');const {runtime}=require(path.resolve(__dirname,'../../tests/helpers/runtime'));
const [root,seed,size,ai,months,out]=process.argv.slice(2);const h=runtime({root:path.resolve(root)});
h.run(`resetSetupNaming();Object.assign(CFG,{seed:${+seed},size:'${size}',aiCount:${+ai}});setupGame({...CFG});G.autoSave=false;G.speed=0;`);
for(let m=0;m<+months;m++)h.run(`{const m0=Math.floor(G.day/30);let g=0;while(Math.floor(G.day/30)<=m0&&g++<200){G.day+=.5;dailyTick(.5);structTick(.5);colonyBuildTick(.5);if(Math.floor(G.day/30)>m0)monthTick();}}`);
const s=h.run('serialize()');fs.writeFileSync(out,s);
console.log(JSON.stringify({out,bytes:s.length,sha:crypto.createHash('sha256').update(s).digest('hex'),day:h.run('G.day'),contracts:h.run('(G.commerce?.contracts||[]).length'),convoys:h.run('(G.commerce?.convoys||[]).length')}));
