// SAVE8-GENEL-ONARIM.0 Kapı I: node cizim-cagri-say.cjs <kök> <kayıt> <none|sel|sys>
// Kare başına totalPower / borderPressure yeniden hesap sayısı + süre (Node vm, sahte canvas), K0 ↔ aday aynı kayıt.
const path=require('path'),fs=require('fs'),zlib=require('zlib');const {runtime}=require('/home/user/Star/tests/helpers/runtime');
const [root,save,mode]=process.argv.slice(2);const h=runtime({root:path.resolve(root)});
let raw=fs.readFileSync(save);raw=(save.endsWith('.gz')?zlib.gunzipSync(raw):raw).toString();h.sb.S=raw;h.run("setupGame({...CFG,seed:1,size:'orta',aiCount:3})");h.run('deserialize(S)');h.run('View.g||View.init()');h.run('G.speed=0;G.autoSave=false');
h.sb.__now=()=>Number(process.hrtime.bigint())/1e6;
h.run(`var __c={tp:0,tpRe:0,bp:0};{const f=totalPower;totalPower=function(e){__c.tp++;if(e&&e._powAt!==G.day)__c.tpRe++;return f.apply(this,arguments);};}
 {const f=borderPressure;borderPressure=function(){__c.bp++;return f.apply(this,arguments);};}`);
if(mode==='sel')h.run('View.sel=G.fleets.find(f=>f.e===0&&f.ships.length&&f.sys>=0)||null;LOGI_ON=true;');
if(mode==='sys')h.run('View.selSys=G.sys[G.p.home];');
h.run('View.draw(0)');h.run('__c={tp:0,tpRe:0,bp:0}');
const t=Number(process.hrtime.bigint());h.run('for(let i=1;i<=200;i++)View.draw(i*16)');const ms=(Number(process.hrtime.bigint())-t)/1e6/200;
console.log(JSON.stringify({root:path.basename(root),save:path.basename(save),mode,perFrame:{...JSON.parse(h.run('JSON.stringify(__c)'))},msPerFrame:+ms.toFixed(4)}));
