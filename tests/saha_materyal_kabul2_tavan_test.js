'use strict';
/* SAHA-MATERYAL-KABUL2 · madde 2: AI–AI düzenli sözleşmede sefer tavanı karşılanmamış ihtiyaçla büyür; öteki bütün sınırlar aynen keser.
   STARS_ROOT=<e635cfd6> negatif kontrol: T1 FAIL (16'da kesilir), T2 aynı şartlar. */
const assert=require('node:assert/strict'),path=require('node:path');
const {fresh}=require('./helpers/dispatch-fixture'),{setup}=require('./helpers/96a-fixture');
const {test,end}=require('./helpers/95e-fixture').harness();
const root=process.env.STARS_ROOT?path.resolve(process.env.STARS_ROOT):path.resolve(__dirname,'..');
const J=(h,x)=>JSON.parse(h.run('JSON.stringify('+x+')'));
/* a alaşım fazlalı, b alaşım açıklı; b mineral fazlalı. S(): aiBalance satırlarının denetimli kopyası. */
const world=()=>{const h=fresh(0,root);h.run(setup);h.run(`var a=G.emps[1],b=G.emps[2],P={source:3,target:4,distance:90};port(b,4);G.sys[4].lanes=[3];G.sys[3].lanes.push(4);a.pact[2]=b.pact[1]=true;for(const e of [a,b]){e.res.etk=1000;e.aiTalk={};for(const r of Commerce.resources){e.res[r]=500;e.inc[r]=10;}}a.inc.ala=60;b.inc.ala=-30;b.res.ala=20;b.inc.min=60;a.inc.min=-10;a.res.min=20;var __rv=routeVolume,CAP=120;routeVolume=()=>CAP;
 function rows(over){const o={};for(const r of Commerce.resources)o[r]={stock:0,net:0,reserve:60,incoming:0,export:0,need:0,...(over[r]||{})};return o;}
 function terms(need,x={}){const A=rows({ala:{stock:9000,net:300,export:200,...(x.ala||{})}}),B=rows({ala:{need,incoming:x.incoming||0},min:{stock:9000,net:400,export:300,...(x.min||{})}});
  const before=RND_STATE,n=Commerce.aiTerms(a,b,A,B,P);if(RND_STATE!==before)throw Error('RNG');return n&&{v:n.give[0].v,r:n.give[0].r,w:n.want[0].v,every:n.give[0].every};}`);return h;};
test('T1 · gerçek açık 16\'yı aşınca sefer büyür, ihtiyacın %25 üstünü ve 96\'yı geçmez',()=>{const h=world();
 const r=J(h,'[terms(40),terms(1000)]');console.log('T1 '+JSON.stringify(r));
 assert.ok(r[0]&&r[0].v>16,JSON.stringify(r));assert.ok(r[0].v<=Math.ceil(40*r[0].every/30*1.25));assert.ok(r[1].v<=96&&r[1].w<=120);});
test('T2 · açık küçükse, açık yoldaki sözleşmeyle karşılanıyorsa eski 16 aynen',()=>{const h=world();const r=J(h,'[terms(4),terms(60,{incoming:58})]');console.log('T2 '+JSON.stringify(r));
 for(const x of r)if(x){assert.ok(x.v<=16&&x.w<=16,JSON.stringify(x));}assert.ok(r[0]);});
test('T3 · sınırlar keser: hat kapasitesi, ihraç payı, stok − rezerv (iki bacak)',()=>{const h=world();
 const r=J(h,`(()=>{const o={};CAP=24;o.cap=terms(1000);CAP=120;o.export=terms(1000,{ala:{export:9}});o.stock=terms(1000,{ala:{stock:71}});o.pay=terms(1000,{min:{stock:75}});o.none=terms(1000,{ala:{export:0}});return o;})()`);console.log('T3 '+JSON.stringify(r));
 assert.ok(r.cap.v<=24&&r.cap.w<=24);assert.ok(r.export.v<=9*r.export.every/30);assert.ok(r.stock.v<=11);assert.ok(r.pay===null||r.pay.w<=15);assert.equal(r.none,null);});
end();
