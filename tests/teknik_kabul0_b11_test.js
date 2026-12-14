'use strict';
/* TEKNİK-KABUL.0 B11 — aktif hiper röle hatlarının haritada gösterimi (View.relayLegList / drawRelayLegs). Yalnız gösterim: çizim
   listesi relayLegBonus > 0 olan doğrudan hiperhatlardır; tek uç, inşaattaki iş, sisli yabancı tesis, savaştaki / izni kalkmış yabancı
   röle ve fetih sonrası eski sahip çizilmez. Liste ve çizim Save8 / RNG değiştirmez. STARS_ROOT=<K0> negatif kontrol (View.relayLegList yok). */
const assert=require('node:assert/strict'),path=require('node:path');
const {fresh}=require('./helpers/dispatch-fixture');
const H=require('./helpers/95e-fixture').harness(),end=H.end;
const test=(n,f)=>H.test(n,()=>{const r=f();if(r!==undefined)console.log('  ↳ '+n.split(' ')[0]+' '+JSON.stringify(r));});
const root=process.env.STARS_ROOT?path.resolve(process.env.STARS_ROOT):path.resolve(__dirname,'..');
const J=(h,x)=>JSON.parse(h.run('JSON.stringify('+x+')'));
/* 10–11–12–13 zinciri oyuncunun (devlet 0), 14 sahipsiz; A = başka devlet */
const mk=()=>{const h=fresh(0,root);h.run(`
  for(let i=10;i<15;i++){const s=G.sys[i];s.x=i*100;s.y=0;s.built={};s.work=[];s.cr=0;delete s.nebulaS;s.seen=[0];}
  link(10,11);link(11,12);link(12,13);link(13,14);for(let i=10;i<14;i++)territoryOwnerSet(G.sys[i],0);G.sys[14].owner=-1;
  var A=G.emps[3];A.dead=false;delete G.p.war[A.id];delete A.war[0];
  function legs(){G._structAt=-1;return View.relayLegList().map(x=>x.join('-')).sort();}
  function stamp(){rebuildStructIndex();}
  function vis(ids){G.vis=new Set(ids);}`);return h;};

test('B11-1 · iki uçta kendi rölesi olan doğrudan hat çizilir; tek uç ve inşaattaki iş çizilmez',()=>{
 const h=mk();
 const o=J(h,`(()=>{const r={};G.sys[10].built.role=0;r.single=legs();G.sys[11].work=[{key:'role',e:0,left:30}];r.work=legs();
  G.sys[11].built.role=0;r.two=legs();G.sys[12].built.role=0;r.three=legs();r.bonus=relayLegBonus(G.p,10,11,false);return r;})()`);
 assert.deepEqual(o.single,[]);assert.deepEqual(o.work,[]);assert.deepEqual(o.two,['10-11']);assert.deepEqual(o.three,['10-11','11-12']);assert.equal(o.bonus,.4);
 return o;
});

test('B11-2 · yabancı müttefik rölesi yalnız şu an görünürken; savaş / ittifak bitince çizilmez',()=>{
 const h=mk();
 const o=J(h,`(()=>{const r={};G.sys[13].built.role=0;territoryOwnerSet(G.sys[14],A.id);G.sys[14].built.role=A.id;G.sys[14].seen=[0,A.id];
  G.p.ally=G.p.ally||{};A.ally=A.ally||{};G.p.ally[A.id]=1;A.ally[0]=1;
  vis([10,11,12,13]);r.fog=legs();r.fogBonus=relayLegBonus(G.p,13,14,false);vis([10,11,12,13,14]);r.seen=legs();
  delete G.p.ally[A.id];delete A.ally[0];r.noRight=legs();G.p.ally[A.id]=1;A.ally[0]=1;G.p.war[A.id]=1;A.war[0]=1;r.war=legs();return r;})()`);
 assert.equal(o.fogBonus,.4,'oyunda hız bonusu var');assert.deepEqual(o.fog,[],'sisli yabancı tesis gösterilmez');
 assert.deepEqual(o.seen,['13-14']);assert.deepEqual(o.noRight,[]);assert.deepEqual(o.war,[]);
 return o;
});

test('B11-3 · fetih / abluka sonrası hat kalkar; kapı kenarı (doğrudan hat değil) çizilmez',()=>{
 const h=mk();
 const o=J(h,`(()=>{const r={};G.sys[10].built.role=0;G.sys[11].built.role=0;r.before=legs();G.sys[11].cr=3;r.blockade=legs();G.sys[11].cr=0;
  territoryOwnerSet(G.sys[11],A.id);r.captured=legs();territoryOwnerSet(G.sys[11],0);G.sys[11].built.role=0;
  G.sys[12].built.role=0;G.sys[10].lanes=G.sys[10].lanes.filter(x=>x!==11);G.sys[11].lanes=G.sys[11].lanes.filter(x=>x!==10);r.noLane=legs();return r;})()`);
 assert.deepEqual(o.before,['10-11']);assert.deepEqual(o.blockade,[]);assert.deepEqual(o.captured,[]);assert.deepEqual(o.noLane,['11-12']);
 return o;
});

test('B11-4 · liste ve çizim Save8 / RNG değiştirmez; röleli sistem dizini yapı damgası ya da gün değişince yenilenir',()=>{
 const h=mk();
 const o=J(h,`(()=>{G.sys[10].built.role=0;G.sys[11].built.role=0;G._structAt=-1;const s0=serialize(),r0=RND_STATE;const a=View.relayLegList();
  const g={save(){},restore(){},setLineDash(){},beginPath(){},moveTo(){},lineTo(){},stroke(){}};View.drawRelayLegs(g,.5);
  const save1=serialize()===s0;stamp();View.relayLegList();const idx1=View._relayIdx;View.relayLegList();const same=View._relayIdx===idx1;
  G.sys[12].built.role=0;G._structAt=-1;const b=View.relayLegList();
  return {a:a.length,b:b.length,same,save:save1,rng:RND_STATE===r0,drawn:typeof View._relayDrawn};})()`);
 assert.equal(o.a,1);assert.equal(o.save,true,'liste + çizim Save8 baytını değiştirmez');assert.equal(o.same,true,'aynı damgada dizin yeniden kurulmaz');assert.equal(o.b,2);assert.equal(o.rng,true);assert.equal(o.drawn,'number');
 return o;
});

test('B11-5 · KATMANLAR düğmesi: varsayılan açık, eylem aç / kapa (tercih cihazda, Save8 dışı; çizim kapısı map.js)',()=>{
 const h=mk();
 const o=J(h,`(()=>{G.sys[10].built.role=0;G.sys[11].built.role=0;G._structAt=-1;const on=RELAY_LINKS_ON;
  try{UI.act('relayLinksToggle');}catch(e){}const off=RELAY_LINKS_ON;try{UI.act('relayLinksToggle');}catch(e){}return {on,off,back:RELAY_LINKS_ON};})()`);
 assert.equal(o.on,true);assert.equal(o.off,false);assert.equal(o.back,true);
 return o;
});

end();
