'use strict';
/* P59-BORSA-İLAN.0 — eski paket uyum adaptörünün sınırı.
   G1 adaptör yalnız dealInstantGoodsIssue / dealPolitical'i nötrler (başka ürün işlevine dokunmaz) ve yalnız listedeki paketlerde.
   G2 ürün kodunda (19 runtime dosyası + MP kaynakları) adaptörü açan bayrak / ortam değişkeni YOK: R1 ürün tarafında atlanamaz.
   G3 listedeki her paket dosyası var; liste dışı (bu dosya) için adaptör uygulanmaz → R1 kapısı gerçek motorda reddeder. */
const assert=require('node:assert/strict'),fs=require('node:fs'),path=require('node:path');
const {harness}=require('./helpers/95e-fixture');const {test,end}=harness();
const root=path.resolve(__dirname,'..'),A=require('./helpers/p59-legacy-instant');
test('G1 adaptör kaynağı yalnız iki işlevi nötrler',()=>{
  assert.equal(A.LEGACY_INSTANT_SOURCE,'if(typeof dealInstantGoodsIssue==="function"){dealInstantGoodsIssue=function(){return null;};}');
  assert.equal(A.LEGACY_POLITICAL_SOURCE,'if(typeof dealPolitical==="function"){dealPolitical=function(){return true;};}');
  for(const f of A.LEGACY_POLITICAL_SUITES)assert.ok(A.LEGACY_INSTANT_SUITES.has(f),f);
});
test('G2 ürün kodunda atlama bayrağı yok',()=>{
  const files=JSON.parse(fs.readFileSync(path.join(root,'RELEASE-MANIFEST.json'),'utf8')).files;
  const mp=['research/mp0/mp-core.js','research/mp6/mirror.js','research/mp6/client/guest-stars.js'];
  for(const f of [...Object.keys(files),...mp]){const s=fs.readFileSync(path.join(root,f),'utf8');
    assert.ok(!/STARS_P59|p59-legacy|LEGACY_INSTANT/.test(s),f+' adaptöre başvurmamalı');}
});
test('G3 listedeki paketler var; liste dışında R1 gerçek motorda reddeder',()=>{
  for(const f of A.LEGACY_INSTANT_SUITES)assert.ok(fs.existsSync(path.join(__dirname,f)),f);
  assert.equal(A.legacySuite(),false);
  const {runtime}=require('./helpers/runtime');const h=runtime({root});
  assert.equal(h.run(`dealInstantGoodsIssue([{t:'res',r:'min',v:10}])`).startsWith('Normal kaynak anlık aktarılamaz'),true);
  assert.equal(h.run(`dealInstantGoodsIssue([{t:'peace'},{t:'res',r:'min',v:10}])`),null,'siyasi istisna');
  assert.equal(h.run(`dealInstantGoodsIssue([{t:'res',r:'etk',v:10}])`),null,'Etki serbest');
});
end();
