'use strict';
/* HABITAT-KÜLTÜR-HAZIRLIK.0 A2 — savunma platformunda devlet kimliği çarpanı.
   sys.built[k] tesis sahibinin devlet kimliğidir; #117 orbitDefenseAlive (S.def||40)*(sys.built[k]||1) aynı yapıya sahibi 0/1 → taban,
   5 → 5×, 11 → 11× güç veriyordu. Artık taban katkı bir kez (platform 220, Nötroniyum Kalkan 300, tersane 40); materyal platformu
   structDefense ile aynı şart. Savunma / tersane fetihte yeni sahibe geçer (C16 istisnası kalktı); gerçek muharebe hasarı kimlikten
   bağımsız. STARS_ROOT=<K0> negatif kontrol. */
const assert=require('node:assert/strict'),path=require('node:path');
const {fresh}=require('./helpers/dispatch-fixture');
const H=require('./helpers/95e-fixture').harness(),end=H.end;
const test=(n,f)=>H.test(n,()=>{const r=f();if(r!==undefined)console.log('  ↳ '+n.split(' ')[0]+' '+JSON.stringify(r));});
const root=process.env.STARS_ROOT?path.resolve(process.env.STARS_ROOT):path.resolve(__dirname,'..');
const J=(h,x)=>JSON.parse(h.run('JSON.stringify('+x+')'));
const mk=()=>{const h=fresh(0,root);h.run(`var X=G.sys[30];X.star.ozel=false;X.planets.forEach(p=>{p.col=null;p.owner=-1;});X.built={};X.work=[];X.cr=0;
  function own(id,keys){territoryOwnerSet(X,id);X.built={};for(const k of keys)X.built[k]=id;G._structAt=-1;return orbitDefenseAlive(X,id);}`);return h;};

/* Nötroniyum taban gücü ürün kararıyla değişti: 300 → 360 (SAVAŞ-SİSTEM-V2) → 1200 → 3600 (SAVUNMA-BORSA-V1, 6c0da723 öncesi denge ölçümü).
   Bu paketin ölçtüğü kural (kimlik çarpanı ve çift sayım yok, materyal + araştırma şartı) aynı; değer sabit yazılır ki sessiz değişim FAIL versin.
   Eski kökte (STARS_ROOT) o kökün kendi sabit tabanı: birimli platform yoksa 360 / 300. */
const KALE=(()=>{const h=mk();return h.run("typeof restoreLegacyNeutron==='function'")?3600:h.run('STRUCTS.notron_kale.def')===360?360:300;})();

test('A2-1 · aynı Savunma Platformu sahibi 0 / 1 / 5 / 11 → aynı yörünge gücü (220)',()=>{
 const h=mk();
 const n=J(h,`[0,1,5,11].map(id=>own(id,['platform']))`);
 assert.deepEqual(n,[220,220,220,220]);
 return n;
});

test('A2-2 · tersane halkası 40 bir kez; Nötroniyum platformu yalnız materyal + araştırma şartında (structDefense ile aynı); platform + kalkan çift sayılmaz',()=>{
 const h=mk();
 const n=J(h,`(()=>{const o={};o.yard=[0,5].map(id=>own(id,['tersane_h']));G.cfg.strategic=true;STRATEGIC_V2_WORLDS.set(G.sys,true);
  const e=G.emps[5];delete e.techs.m_zirh2;o.kaleNoTech=own(5,['notron_kale']);o.sysNoTech=structDefense(X);e.techs.m_zirh2=true;o.kale=own(5,['notron_kale']);o.sysKale=structDefense(X);
  o.both=own(5,['platform','notron_kale']);o.sysBoth=structDefense(X);o.all=own(5,['platform','notron_kale','tersane_h']);return o;})()`);
 assert.deepEqual(n.yard,[40,40]);assert.equal(n.kaleNoTech,0);assert.equal(n.sysNoTech,0);assert.equal(n.kale,KALE);assert.equal(n.sysKale,KALE);
 assert.equal(n.both,220+KALE);assert.equal(n.sysBoth,220+KALE);assert.equal(n.all,260+KALE);
 return n;
});

test('A2-3 · gerçek muharebe turu: aynı platform, aynı saldırgan; savunan kimliği 1 ve 5 iken saldırgana verilen hasar aynı',()=>{
 const h=mk();
 const n=J(h,`(()=>{const out=[];for(const d of [1,5]){const D=G.emps[d],A=G.emps[3];D.war[A.id]=1;A.war[D.id]=1;own(d,['platform']);
   const save=RND_STATE;const fa=newFleet(A,X.id,[{c:'kor'},{c:'kor'}]);fa.combat=true;
   const tmpl=JSON.parse(JSON.stringify(A.mods));const h0=fa.ships.reduce((s,x)=>s+x.h,0);
   battleRound(X,A.id,[fa],D.id,[],X.def||0,1);const h1=fa.ships.reduce((s,x)=>s+x.h,0);out.push({d,orbit:orbitDefenseAlive(X,d),lost:+(h0-h1).toFixed(4)});
   G.fleets.splice(G.fleets.indexOf(fa),1);RND_STATE=save;delete D.war[A.id];delete A.war[D.id];}
  return out;})()`);
 assert.equal(n[0].orbit,220);assert.equal(n[1].orbit,220);assert.equal(n[0].lost,n[1].lost,'kimlik hasarı değiştirdi');assert.ok(n[0].lost>0);
 return n;
});

test('A2-4 · fetih: platform ve tersane yeni sahibe geçer; yörünge gücü aynı; eski kurucu ikmal / savunma almaz; geri almada çift sayım yok',()=>{
 const h=mk();
 const n=J(h,`(()=>{const o={};own(0,['platform','tersane_h']);const O=G.emps[5];E.war[5]=1;O.war[0]=1;o.def0=orbitDefenseAlive(X,0);
  captureSystem(X,5,'conquest');o.built={...X.built};o.defNew=orbitDefenseAlive(X,5);o.defOld=orbitDefenseAlive(X,0);o.supOld=isSupplyNode(E,X);
  captureSystem(X,0,'conquest');o.back={...X.built};o.defBack=orbitDefenseAlive(X,0);return o;})()`);
 assert.equal(n.def0,260);assert.deepEqual(n.built,{platform:5,tersane_h:5});assert.equal(n.defNew,260);assert.equal(n.defOld,0);assert.equal(n.supOld,false);
 assert.deepEqual(n.back,{platform:0,tersane_h:0});assert.equal(n.defBack,260);
 return n;
});

test('A2-5 · eski tutarsız kayıt (yabancı sistemde eski kurucu kimliği): kanonik okuma sistemin sahibine göre, kayıt yeniden yazılmaz',()=>{
 const h=mk();
 const n=J(h,`(()=>{territoryOwnerSet(X,5);X.built={platform:11};G._structAt=-1;const s=JSON.stringify(X.built);return {def5:orbitDefenseAlive(X,5),def11:orbitDefenseAlive(X,11),kept:JSON.stringify(X.built)===s};})()`);
 assert.equal(n.def5,220);assert.equal(n.def11,0);assert.equal(n.kept,true);
 return n;
});

end();
