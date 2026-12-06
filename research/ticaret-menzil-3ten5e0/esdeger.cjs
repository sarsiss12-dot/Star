'use strict';
/* TİCARET-MENZİL-3TEN5E.0 — doğal galaksi eşdeğerliği ve ilk ayrışma tanısı (salt ölçüm; oyun kodu değiştirmez).
   Kullanım: node research/ticaret-menzil-3ten5e0/esdeger.cjs <K0 kökü> <K1 kökü> <çıkış.json>
   Ortam: EQ_SIZE (ulu), EQ_AI (9), EQ_SEEDS (11,99,404), EQ_MONTHS (24).
   Kollar: K0 (PR #96), K1 (aday, 5 sıçrama), K1@3 (aday kaynağı, yalnız TRADE_HOP_LIMIT=3 — geçici kopya).
   K1@3 ≡ K0 ay ay Save8 SHA-256 + RNG: tek davranış farkı sınır değeridir (durum anahtarı adımı, sabitler, metinler davranışsız).
   K0 ↔ K1 ilk ayrışma ayı + o aydan önceki gözlenen tetikler (ayrı gözlemci runtime'ı: her ay K1 kaydı yüklenir, kollara dokunulmaz).
   Tetik: (a) bir devletin tradeLinks ağında hopDist > 3 olan bağ (4–5 sıçrama), (b) herhangi bir konvoyun rotasında ikmalsiz > 3 sıçramalık etap. */
const fs=require('node:fs'),os=require('node:os'),path=require('node:path');
const {createHash}=require('node:crypto');
const {runtime}=require('../../tests/helpers/runtime');
const [k0,k1,out]=process.argv.slice(2);
const SIZE=process.env.EQ_SIZE||'ulu',AI=+(process.env.EQ_AI||9),MONTHS=+(process.env.EQ_MONTHS||24);
const SEEDS=(process.env.EQ_SEEDS||'11,99,404').split(',').map(Number);
const sha=x=>createHash('sha256').update(x).digest('hex');
const RUNTIME=['index.html','manifest.json','sw.js','main.js','map.js','combat.js','ui.js','ai.js','diplomacy.js','economy.js','commerce.js','commerce-ui.js','economic-ledger.js','economy-ui.js','news.js','inbox.js','construction.js','archive-ui.js','audio.js','RELEASE-MANIFEST.json'];
function k1at3(){
 const dir=fs.mkdtempSync(path.join(os.tmpdir(),'menzil5-k1at3-'));
 for(const f of RUNTIME)if(fs.existsSync(path.join(k1,f)))fs.copyFileSync(path.join(k1,f),path.join(dir,f));
 const p=path.join(dir,'economy.js'),src=fs.readFileSync(p,'utf8');
 if(src.split('const TRADE_HOP_LIMIT = 5;').length!==2)throw Error('K1 economy.js: tek TRADE_HOP_LIMIT bekleniyor');
 fs.writeFileSync(p,src.replace('const TRADE_HOP_LIMIT = 5;','const TRADE_HOP_LIMIT = 3;'));
 return dir;
}
const fixture=`resetSetupNaming();Object.assign(CFG,{seed:seedIn,size:sizeIn,aiCount:aiIn});setupGame({...CFG});G.autoSave=false;
function nextMonth(){const start=Math.floor(G.day/30);do{G.day+=.5;dailyTick(.5);structTick(.5);colonyBuildTick(.5);autoExploreTick();}while(Math.floor(G.day/30)===start);monthTick();}`;
const DIAG=`(()=>{const L=TRADE_HOP_LIMIT,out={links45:[],seg45:[],links:0,ene:0,mul:[],convoys:0,delivered:0,contracts:0};
 for(const e of G.emps){if(e.dead||e.wild)continue;const ls=tradeLinks(e);out.links+=ls.filter(l=>!l.bl).length;
  for(const l of ls){const d=hopDist(l.a,l.b,L);if(d>3)out.links45.push([e.id,l.a,l.b,d,l.bl?1:0]);}
  out.ene+=e.inc?.ene||0;out.mul.push(+(e.trade?.mul??tradeInfo(e).mul).toFixed(4));}
 const st=G.commerce;if(st){out.contracts=st.contracts.filter(c=>!Commerce.closed(c)).length;
  for(const v of st.convoys){out.convoys++;if(v.status==='delivered')out.delivered++;const a=G.emps[v.e];let run=0;
   for(let i=1;i<v.route.length;i++){run++;const s=G.sys[v.route[i]];if(i<v.route.length-1&&Commerce.relay(a,s,null,!!v.extended))run=0;if(run>3){out.seg45.push([v.id,v.e,v.to,v.route.length-1,v.status]);break;}}}}
 out.ene=+out.ene.toFixed(3);return JSON.stringify(out);})()`;
const roots={K0:k0,K1:k1,'K1@3':k1at3()};
const results={size:SIZE,ai:AI,months:MONTHS,roots:{K0:k0,K1:k1},seeds:[]};
for(const seed of SEEDS){
 const arms=Object.fromEntries(Object.entries(roots).map(([n,root])=>{const h=runtime({root});Object.assign(h.sb,{seedIn:seed,sizeIn:SIZE,aiIn:AI});h.run(fixture);return [n,h];}));
 const obs=runtime({root:k1}),obs0=runtime({root:k0});
 const rows=[];let first=null,firstAt3=null;
 for(let m=0;m<=MONTHS;m++){
  const t0=Date.now();if(m)for(const h of Object.values(arms))h.run('nextMonth()');
  const row={m,ms:Date.now()-t0};
  const saves={};for(const [n,h] of Object.entries(arms)){saves[n]=h.run('serialize()');row[n]={save:sha(saves[n]).slice(0,16),rng:h.run('RND_STATE')};}
  row.eqK0K1=row.K0.save===row.K1.save&&row.K0.rng===row.K1.rng;row.eqK0K13=row.K0.save===row['K1@3'].save&&row.K0.rng===row['K1@3'].rng;
  obs.sb.S=saves.K1;if(obs.run('deserialize(S)')!==true)throw Error('gözlemci K1 kaydı yüklenemedi');row.diag=JSON.parse(obs.run(DIAG));
  obs0.sb.S=saves.K0;if(obs0.run('deserialize(S)')!==true)throw Error('gözlemci K0 kaydı yüklenemedi');row.diag0=JSON.parse(obs0.run(DIAG.replace('const L=TRADE_HOP_LIMIT','const L=5')));
  if(!row.eqK0K1&&first===null){first=m;
   const a=JSON.parse(saves.K0),b=JSON.parse(saves.K1),paths=[];
   const d=(x,y,p)=>{if(paths.length>=40||JSON.stringify(x)===JSON.stringify(y))return;if(typeof x!=='object'||!x||!y||typeof y!=='object'){paths.push(p);return;}for(const k of new Set([...Object.keys(x),...Object.keys(y)]))d(x[k],y[k],p+'.'+k);};
   d(a,b,'');row.firstDiffPaths=paths;}
  if(!row.eqK0K13&&firstAt3===null)firstAt3=m;
  rows.push(row);
  console.log(seed,'ay',m,'K0=K1',row.eqK0K1,'K0=K1@3',row.eqK0K13,'tetik ağ',row.diag.links45.length,'etap',row.diag.seg45.length,'ms',row.ms);
 }
 const firstTrig=rows.findIndex(r=>r.diag.links45.length||r.diag.seg45.length);
 results.seeds.push({seed,firstDifferenceK0K1:first,firstDifferenceK0K1at3:firstAt3,firstTriggerMonth:firstTrig<0?null:firstTrig,
  noTriggerBeforeDiff:first===null||firstTrig===-1?first===null:firstTrig<=first,rows});
 fs.writeFileSync(out,JSON.stringify(results,null,1)+'\n');
}
const bad=results.seeds.filter(s=>s.firstDifferenceK0K1at3!==null||!s.noTriggerBeforeDiff);
console.log(bad.length?'FAIL':'PASS',results.seeds.map(s=>[s.seed,s.firstDifferenceK0K1,s.firstTriggerMonth,s.firstDifferenceK0K1at3]));
process.exitCode=bad.length?1:0;
