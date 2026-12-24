'use strict';
// Yalnız zaman eşiği aşan testin E bölümü, aynı fikstür ve aynı 20 ms iddiasıyla.
const assert=require('node:assert/strict');
const fs=require('node:fs');
const path=require('node:path');
const {createRequire}=require('node:module');
const file=path.resolve(__dirname,'../../tests/faz86c_3_ai_negotiation_test.js');
const full=fs.readFileSync(file,'utf8').replace(/^#![^\n]*\n/,'');
const first=full.indexOf('/* ═══ A. DOSYA SINIRI');
const start=full.indexOf('/* ═══ E. PERFORMANS');
const end=full.indexOf('/* ═══ F. ÖNCEKİ FAZ');
assert(first>0&&start>first&&end>start,'test bölümleri bulunmalı');
process.env.STARS_SOURCE_ROOT=path.resolve(process.argv[2]);
const action=`
  G.p.res.etk=99999;G.p.res.min=99999;G.emps[1].res.min=0;
  var deal={from:0,to:1,give:[{t:'res',r:'min',v:1}],want:[]};
  var q=dealQuote(deal),ok=executeDeal(deal);
  return JSON.stringify({valid:q.valid,reasons:q.reasons,ok,stock:[G.p.res.min,G.emps[1].res.min]});
`;
const probe=`
  const probe=harness();
  if(probe.R(KUR(99))!=='ok')throw Error('İşlem fikstürü kurulamadı');
  const check=probe.R(${JSON.stringify(action)});
  return {gecen,kalan,check:JSON.parse(check)};
`;
const run=new Function('require','__dirname',full.slice(0,first)+full.slice(start,end)+probe);
const {gecen,kalan,check}=run(createRequire(file),path.dirname(file));
console.log('İşlem sonucu',JSON.stringify(check));
console.log(`GEÇEN: ${gecen} KALAN: ${kalan}`);
process.exitCode=kalan?1:0;
