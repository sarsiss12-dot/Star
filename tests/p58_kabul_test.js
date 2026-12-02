'use strict';
/* P58-UZAK-TİCARET.0 — KAPI A ürün kabulü hedefli testleri.
   G1  p57'ye düşürülüp orada kaydedilen stratejik dünya (defter vektörlerinde nul/aet HİÇ yok) p58'de açılır; stok değişmez,
       yeniden kayıtta eksik anahtarlar 0, devam eder (Android / PWA eski önbellek geri dönüşü).
   G2  yalnız biri eksik (nul var, aet yok) ya da bozuk değer → sessiz doldurma YOK, kayıt reddedilir, açık dünya korunur.
   G3  stratejik kapalı dünyada ve anahtarları tam stratejik dünyada göç etkisiz (aynı nesne, defter aynen).
   STARS_ROOT=<PR #88 kökü> negatif kontrol: G1 FAIL beklenir. */
const assert=require('node:assert/strict'),path=require('node:path');
const {runtime}=require('./helpers/runtime');
const {harness}=require('./helpers/95e-fixture');
const {test,end}=harness();
const ROOT=process.env.STARS_ROOT?path.resolve(process.env.STARS_ROOT):path.resolve(__dirname,'..');
const STEP=`var __step=()=>{const m0=Math.floor(G.day/30);let g=0;while(Math.floor(G.day/30)<m0+1&&g++<20000){const pm=Math.floor(G.day/30);G.day+=.5;dailyTick(.5);structTick(.5);colonyBuildTick(.5);if(Math.floor(G.day/30)>pm)monthTick();}};`;
function world(strategic=true,months=2){
  const h=runtime({root:ROOT});
  h.run(`resetSetupNaming();Object.assign(CFG,{seed:22,size:'orta',aiCount:6});setupGame({...CFG${strategic?'':',strategic:false'}});G.autoSave=false;`+STEP);
  for(let m=0;m<months;m++)h.run('__step()');
  return h;
}
/* p57'nin defter yazımı: temel anahtarlar; nul/aet iki alanda da yok */
function p57Ledger(save,mode='both'){
  const s=JSON.parse(save),vec=['balance','opening','in','out'],mv=['opening','closing','delta','in','out','net'];
  const strip=o=>{if(!o)return;if(mode==='both'||mode==='aet')delete o.aet;if(mode==='both')delete o.nul;};
  for(const r of Object.values(s.economyHistory.empires)){for(const k of vec)strip(r[k]);for(const m of r.months)for(const k of mv)strip(m[k]);}
  return JSON.stringify(s);
}

test('G1 · p57 biçimli defterli stratejik dünya açılır; stok aynı, anahtarlar 0 ile tamamlanır, oyun sürer',()=>{
  const a=world(true);const save=a.run('serialize()');
  const h=runtime({root:ROOT});h.sb.S=p57Ledger(save);
  assert.equal(h.run('deserialize(S)'),true,h.run('JSON.stringify(typeof saveLoadReject==="function"?saveLoadReject():null)'));
  const r=JSON.parse(h.run(`JSON.stringify({strategic:!!G.cfg.strategic,res:G.emps.map(e=>[e.res.nul||0,e.res.aet||0,Math.round(e.res.ene)]),
    keys:Object.values(G.economyHistory.empires).every(r=>['balance','opening','in','out'].every(k=>r[k].nul===0&&r[k].aet===0||Number.isFinite(r[k].nul)&&Number.isFinite(r[k].aet)))})`));
  const src=JSON.parse(a.run(`JSON.stringify(G.emps.map(e=>[e.res.nul||0,e.res.aet||0,Math.round(e.res.ene)]))`));
  assert.equal(r.strategic,true);assert.deepEqual(r.res,src,'stok değişmez');assert.equal(r.keys,true);
  h.run(STEP);h.run('__step()');
  const again=runtime({root:ROOT});again.sb.S=h.run('serialize()');assert.equal(again.run('deserialize(S)'),true,'devamdan sonra yeniden kayıt açılır');});

test('G2 · yalnız aet eksik ya da bozuk değer: sessiz doldurma yok, ret, açık dünya korunur',()=>{
  const a=world(true);const save=a.run('serialize()');
  const h=world(true,1);const before=h.run('serialize()');
  h.sb.S=p57Ledger(save,'aet');assert.equal(h.run('deserialize(S)'),false,'tek anahtar eksik → ret');
  assert.equal(h.run('serialize()'),before,'açık dünya korunur');
  const s=JSON.parse(save);const r=Object.values(s.economyHistory.empires)[0];r.balance.nul='x';h.sb.S=JSON.stringify(s);
  assert.equal(h.run('deserialize(S)'),false,'bozuk değer → ret');});

test('G3 · göç kapsam dışında etkisiz: stratejik kapalı ve tam anahtarlı dünyada aynı nesne, defter aynen',()=>{
  for(const strategic of [false,true]){
    const a=world(strategic);const save=a.run('serialize()');
    const h=runtime({root:ROOT});h.sb.S=save;assert.equal(h.run('deserialize(S)'),true);
    if(h.run('typeof EconomyLedger.legacyStrategic==="function"'))assert.equal(h.run('(()=>{const raw=JSON.parse(S).economyHistory;return EconomyLedger.legacyStrategic(raw)===raw;})()'),true,'aynı nesne '+strategic);
    assert.equal(h.run('JSON.stringify(G.economyHistory)'),JSON.stringify(JSON.parse(save).economyHistory),'defter aynen '+strategic);}});

end();
