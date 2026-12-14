'use strict';
/* TEKNİK-KABUL.0 A2 — RNG denetimi: görünüm eylemleri (misafir VIEW listesi = yalnız yerel görünüm sayılan bütün UI.act eylemleri),
   harita katmanı / sensör / röle hattı hesapları, panel yenilemeleri ve oyun hızı 0 iken bekleme RNG çekmez, Save8 baytlarını değiştirmez.
   Ayrıca aynı kayıttan iki bağımsız süreçte (iki ayrı runtime) aynı 3 aylık simülasyon birebir aynı iz verir (deterministik replay).
   Fikstür: tests/fixtures/96h9/seed11-month66-siege.save (doğal 66. ay). STARS_ROOT=<kök>. */
const assert=require('node:assert/strict'),fs=require('node:fs'),path=require('node:path'),crypto=require('node:crypto');
const {runtime}=require('./helpers/runtime');
const ROOT=process.env.STARS_ROOT?path.resolve(process.env.STARS_ROOT):path.resolve(__dirname,'..');
const SAVE=fs.readFileSync(path.join(__dirname,'fixtures/96h9/seed11-month66-siege.save'),'utf8');
const GUEST=fs.readFileSync(path.join(__dirname,'../research/mp6/client/guest-stars.js'),'utf8');
const VIEW=[...new Set((GUEST.match(/const VIEW=new Set\(\[([^\]]*)\]/)||[,''])[1].match(/'([^']+)'/g).map(x=>x.slice(1,-1)))];
let pass=0,fail=0;
function test(n,fn){try{const r=fn();pass++;console.log('✓ '+n+(r?' · '+JSON.stringify(r):''));}catch(e){fail++;console.log('✗ '+n+' — '+String(e&&e.message||e).split('\n')[0]);}}
const sha=s=>crypto.createHash('sha256').update(s).digest('hex').slice(0,16);
function load(){const h=runtime({root:ROOT});h.sb.raw=SAVE;assert.equal(h.run('deserialize(raw)'),true);h.run('G.autoSave=false;UI.setSpeed&&UI.setSpeed(0);G.speed=0;');return h;}
const state=h=>sha(h.run('serialize()'))+':'+h.run('RND_STATE');

/* K0'dan gelen, simülasyon dışı bilinen Save8 izleri: oyuncu geri bildirimi G.log, kalıcı katman tercihleri viewPrefs,
   konvoy katmanı commerce.visible, ticaret panelinin ay sayacı kovası commerce.stats.<ay>, istihbarat dosyasının G.p._prof
   önbelleği (aylık memTick siler; 60 yarım günlük denemede sonraki simülasyon bayt eşit). Başka her alan FAIL. */
const ALLOW=[/^\.log\./,/^\.viewPrefs\./,/^\.commerce\.visible$/,/^\.commerce\.stats\./,/^\.emps\.0\._prof$/];
const diffPaths=(x,y,p='',out=[])=>{if(JSON.stringify(x)===JSON.stringify(y))return out;
 if(x&&y&&typeof x==='object'&&typeof y==='object'&&!ALLOW.some(r=>r.test(p))){for(const k of new Set([...Object.keys(x),...Object.keys(y)]))diffPaths(x[k],y[k],p+'.'+k,out);return out;}
 out.push(p);return out;};
test('A2-1 · '+VIEW.length+' görünüm eylemi (misafir VIEW listesi) RNG çekmez; Save8 izi yalnız bilinen görünüm alanlarında',()=>{
 const h=load();const r=VIEW;const rng=[],other=[],known=new Set();let errs=0;
 for(const a of r){const r0=h.run('RND_STATE'),b=JSON.parse(h.run('serialize()'));try{h.run(`UI.act(${JSON.stringify(a)});`);}catch(e){errs++;}try{h.run('UI.closeModal&&UI.closeModal();');}catch(e){}
  if(h.run('RND_STATE')!==r0)rng.push(a);
  for(const p of diffPaths(b,JSON.parse(h.run('serialize()')))){if(ALLOW.some(x=>x.test(p)))known.add(a);else other.push(a+':'+p);}}
 assert.deepEqual(rng,[],'RNG çeken görünüm eylemi');assert.deepEqual(other,[],'bilinmeyen Save8 izi');
 return {view:r.length,errs,knownTrace:[...known]};
});
test('A2-2 · harita/sensör/röle görünüm hesapları ve bekleme (hız 0, 200 kare) RNG çekmez, Save8 değişmez',()=>{
 const h=load();const s0=state(h);
 h.run(`for(let i=0;i<200;i++){updateVision(false);nativeSensorVision(G.p);humanVisionContext(G.p);if(View.relayLegList)View.relayLegList();UI.refresh&&UI.refresh(true);}`);
 assert.equal(state(h),s0);return {s:s0};
});
test('A2-3 · bağımsız iki süreç (ayrı runtime) aynı kayıttan 3 ay: ay ay Save8 SHA + RNG birebir',()=>{
 const run=()=>{const h=load();const t=[];for(let m=0;m<3;m++){h.run('(()=>{const m=Math.floor(G.day/30);while(Math.floor(G.day/30)===m){G.day+=.5;dailyTick(.5);structTick(.5);colonyBuildTick(.5);autoExploreTick();}monthTick();})()');t.push(state(h));}return t;};
 const a=run(),b=run();assert.deepEqual(a,b);return {last:a[2]};
});
console.log('GEÇEN: '+pass+' KALAN: '+fail);process.exit(fail?1:0);
