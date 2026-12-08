'use strict';
/* AI-AMBARGO-DENGE.0 — PR #98 kampanya sürücüsünün kopyası; ek: SAVE_AT="60,180" SAVE_DIR=<dizin> ile o ayların Save8'i yazılır (salt okuma: serialize).
   Özgün: AI-OTOMATİK-AMBARGO-ÖLÇÜM.0 — doğal kampanya sürücüsü (salt ölçüm; oyun kodu değiştirmez).
   Kullanım: node research/ai-otomatik-ambargo-olcum0/kampanya.cjs <kök> <boyut> <ai> <tohum> <ay> <çıkış.json> [obs|bare]
   Kök = git archive sabit kopyası. bare: gözlemci YÜKLENMEZ (yalnız ay sonu Save8 SHA-256 + RNG).
   obs: gozlem.js yüklenir; aynı ay sonu SHA/RNG + olay günlüğü. obs ≡ bare ay ay eşitliği ayrı denetlenir (esdeger.cjs).
   Oyuncu (devlet 0, insan) hiçbir girdi vermez; ay ilerletme research/ticaret-kok-neden0/campaign.cjs ile aynı adımlar. */
const fs=require('node:fs'),path=require('node:path');
const {createHash}=require('node:crypto');
const {runtime}=require('../../tests/helpers/runtime');
const [root,size,ai,seed,months,out,mode='obs']=process.argv.slice(2);
const sha=x=>createHash('sha256').update(x).digest('hex');
const h=runtime({root:path.resolve(root),processGlobal:true});
h.sb.config={seed:Number(seed),size,aiCount:Number(ai)};
h.run(`resetSetupNaming();setupGame({...CFG,...config});G.autoSave=false;
function advance(){const m=Math.floor(G.day/30);let guard=0;
 while(Math.floor(G.day/30)===m&&guard++<100){G.day+=.5;dailyTick(.5);structTick(.5);colonyBuildTick(.5);autoExploreTick();}
 monthTick();}`);
if(mode==='obs')h.run(fs.readFileSync(path.join(__dirname,'gozlem.js'),'utf8'),{filename:'gozlem.js'});
const rows=[];const t0=process.cpuUsage();
const saveAt=new Set(String(process.env.SAVE_AT||'').split(',').filter(Boolean).map(Number)),saveDir=process.env.SAVE_DIR;
const start={save:sha(h.run('serialize()')),rng:h.run('RND_STATE')};
let cut=null;
for(let m=1;m<=Number(months);m++){
 if(h.run('!!G.over')){cut={month:m-1,why:h.run('G.over&&G.over.txt||"over"')};break;}
 const c0=process.cpuUsage();
 h.run('advance()');
 const cpu=process.cpuUsage(c0);
 if(mode==='obs')h.run('AMB.monthEnd()');
 const ser=h.run('serialize()');
 rows.push([m,sha(ser).slice(0,24),h.run('RND_STATE'),Math.round((cpu.user+cpu.system)/1000)]);
 if(saveAt.has(m)&&saveDir){fs.mkdirSync(saveDir,{recursive:true});fs.writeFileSync(path.join(saveDir,`${size}-${ai}-s${seed}-m${m}.sav.json`),ser);}
 if(m%30===0)process.stderr.write(`${size}/${ai} s${seed} ${mode} ay ${m}\n`);
}
const data={tool:'ai-ambargo-denge0/kampanya.cjs',root:path.resolve(root),size,ai:+ai,seed:+seed,months:+months,mode,node:process.version,
 start,cut,rows,cpuMs:Math.round((process.cpuUsage(t0).user+process.cpuUsage(t0).system)/1000),
 alive:JSON.parse(h.run('JSON.stringify(G.emps.filter(e=>!e.wild).map(e=>[e.id,e.dead?0:1,e.ai===true?1:0,(typeof personaKey==="function"&&!e.dead)?e._pers||null:null]))')),
 obs:mode==='obs'?JSON.parse(h.run('JSON.stringify(AMB.out())')):null};
fs.writeFileSync(out,JSON.stringify(data)+'\n');
console.log(size,ai,seed,mode,rows.length,'ay',data.cpuMs,'ms',cut?('KESİM '+cut.month):'');
