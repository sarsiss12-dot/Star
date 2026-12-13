'use strict';
/* UZAY-ALTYAPI.0 A1 — saf performans düzeltmesinin eşdeğerliği.
   (1) Not defteri şeffaflığı: aiMaterialProject(…,replace) ve aiDemolitionChoice not defteri açıkken / kapalıyken aynı sonucu verir,
       Save8 + RNG değişmez (aynı kapsamda ikinci çağrı önbellekten aynı nesneyi döndürür).
   (2) aiViewCached yalnız aiView'ın önbellekten döneceği koşulda doğrudur.
   (3) Kontrol = K0 (#115 a2947905 sabit kopyası, STARS_CONTROL_ROOT; yoksa NOT RUN): özel materyaller açık iki galaksi, her ay Save8 SHA-256
       + RND_STATE birebir; adayda ön denetim ve not defteri gerçekten çalıştı (sayaç > 0). */
const assert=require('assert/strict'),crypto=require('crypto'),path=require('path'),fs=require('fs'),{runtime}=require('./helpers/runtime');
const ROOT=path.resolve(__dirname,'..'),CTL=process.env.STARS_CONTROL_ROOT;let pass=0,fail=0;
const sha=s=>crypto.createHash('sha256').update(s).digest('hex');
const test=(name,fn)=>{try{const r=fn();pass++;console.log('PASS '+name+(r?' '+JSON.stringify(r):''));}catch(e){fail++;console.log('FAIL '+name+'\n'+String(e&&e.stack||e).slice(0,1500));}};
const STEP=`var __step=()=>{const m0=Math.floor(G.day/30);let g=0;while(Math.floor(G.day/30)<m0+1&&g++<20000){const pm=Math.floor(G.day/30);G.day+=.5;dailyTick(.5);structTick(.5);colonyBuildTick(.5);if(Math.floor(G.day/30)>pm)monthTick();}};`;
const world=(root,seed,size,ais)=>{const h=runtime({root});h.run(`resetSetupNaming();setupGame({...CFG,seed:${seed},size:'${size}',aiCount:${ais},strategic:true});G.autoSave=false;G.speed=0;`+STEP);return h;};

test('A1-1 · not defteri şeffaf: dolu kolonide aiDemolitionChoice / aiMaterialProject(replace) aynı sonuç, Save8 + RNG aynı',()=>{
 const h=world(ROOT,11,'orta',6);for(let m=0;m<30;m++)h.run('__step()');
 const out=JSON.parse(h.run(`JSON.stringify((()=>{const rows=[];const s0=serialize(),r0=RND_STATE;
  for(const e of G.emps)if(e.ai&&!e.dead&&!e.wild)for(const c of e.colonies){const s=G.sys[c.s],p=s?.planets[c.p];if(!p?.col||p.owner!==e.id)continue;
   for(const need of [['kuantum_lab'],['nano_dokum'],['plazma_hucresi'],['lab']]){
    const plain=JSON.stringify(aiDemolitionChoice(e,s,p,need));
    const memo=aiMaterialMemo(()=>{const a=JSON.stringify(aiDemolitionChoice(e,s,p,need)),b=JSON.stringify(aiDemolitionChoice(e,s,p,need));return a===b?a:'!'+a+'|'+b;});
    rows.push(plain===memo?1:0);}}
  for(const e of G.emps)if(e.ai&&!e.dead&&!e.wild)for(const k of V2_STRATEGIC_IDS){const a=JSON.stringify(aiMaterialProject(e,k,2,true),(x,v)=>x==='s'||x==='p'?(v?.id??v?.i):v);
   const b=aiMaterialMemo(()=>JSON.stringify(aiMaterialProject(e,k,2,true),(x,v)=>x==='s'||x==='p'?(v?.id??v?.i):v));rows.push(a===b?1:0);}
  return {n:rows.length,bad:rows.filter(x=>!x).length,same:serialize()===s0&&RND_STATE===r0,closed:AI_MATERIAL_MEMO===null};})())`));
 assert.ok(out.n>20,'yeterli örnek yok');assert.equal(out.bad,0);assert.equal(out.same,true);assert.equal(out.closed,true,'kapsam dışında not defteri açık');
 return out;
});
test('A1-2 · aiViewCached: aiView sonrası doğru; gün / filo sayısı değişince yanlış',()=>{
 const h=world(ROOT,22,'orta',6);h.run('__step()');
 const r=JSON.parse(h.run(`JSON.stringify((()=>{const e=G.emps.find(e=>e.ai&&!e.dead);AI_VIEW_CACHE.delete(e);const a=aiViewCached(e);aiView(e);const b=aiViewCached(e);
  G.day+=1;const c=aiViewCached(e);G.day-=1;const d=aiViewCached(e);G.fleets.push({id:-1,e:-1,ships:[]});const f=aiViewCached(e);G.fleets.pop();return {a,b,c,d,f};})())`));
 assert.deepEqual(r,{a:false,b:true,c:false,d:true,f:false});return r;
});
if(!CTL||!fs.existsSync(path.join(CTL,'ai.js')))console.log('NOT RUN A1-3: STARS_CONTROL_ROOT (K0 #115 a2947905 sabit kopya kökü) verilmedi');
else for(const [seed,size,ais,months] of [[11,'orta',6,48],[404,'ulu',9,36]])test('A1-3 · K0 (#115) ile '+size+'/'+ais+' seed '+seed+' '+months+' ay Save8 + RNG birebir; ön denetim / not defteri çalıştı',()=>{
 const a=world(CTL,seed,size,ais),b=world(ROOT,seed,size,ais);
 b.run(`var __n={try:0,fresh:0};{const o=Commerce.aiStrategicTry;Commerce.aiStrategicTry=function(){__n.try++;return o.apply(this,arguments);};}
  {const o=aiMaterialMemoFresh;aiMaterialMemoFresh=function(){__n.fresh++;return o.apply(this,arguments);};}`);
 for(let m=0;m<months;m++){a.run('__step()');b.run('__step()');
  const x=sha(a.run('serialize()'))+':'+a.run('RND_STATE'),y=sha(b.run('serialize()'))+':'+b.run('RND_STATE');
  assert.equal(y,x,(m+1)+'. ay ayrıştı');}
 const n=JSON.parse(b.run('JSON.stringify(__n)'));assert.ok(n.fresh>0,'not defteri hiç açılmadı');return n;
});
console.log(`GEÇEN: ${pass} KALAN: ${fail}`);if(fail)process.exitCode=1;
