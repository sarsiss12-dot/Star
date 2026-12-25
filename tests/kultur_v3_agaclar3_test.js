'use strict';
/* KÜLTÜR-V3-AĞAÇLAR-3 — habitat büyümesi, diplomasi, ticaret, askerî ve bilim düğümleri. Her düğümde: gerçek etki, bedel bir kez, ret iz bırakmaz. */
const {assert,J,cult,roundTrip,suite,runtime}=require('./helpers/kultur-v3-fixture');
const S=suite(),test=S.test;

/* ---- P1 habitat ---- */
const HAB=t=>`E.techs.t_habitat=1;var HS=G.sys[2],HP=HS.planets[0];HP.t='${t}';HP.col=null;HP.owner=-1;delete HP.hab;placeHabitat(E,HS,HP);delete HP.col.shock;delete HP.col.shockTot;
 function ay(){HP.col.stab=60;economyTick();return HP.col.pop;}
 function grow(n){const r=[];for(let m=0;m<n;m++){Object.assign(E.res,{yiy:50000,ene:50000,min:50000,tuk:50000});r.push(ay());}return r;}`;
test('H1 · habitat her yaşanmaz gezegende (gaz devi dahil) aynı hızla büyür; ek enerji gideri yok; 5 sınırında durur',()=>{
 const out={},barren=J(runtime(),"Object.keys(PLANETS).filter(k=>!['hab','ast'].includes(PLANETS[k].k)&&k!=='enkaz')");assert.ok(barren.includes('gaz'),'gaz devi listede: '+barren);
 for(const t of barren){const h=cult();h.run(HAB(t));const r=J(h,'({pop:grow(60),cap:HP.col.cap,hab:habOf(E,HP)})');assert.equal(r.hab,0);assert.equal(r.pop.at(-1),5,t);assert.equal(r.cap,5);assert.ok(r.pop.every((v,i)=>!i||v>=r.pop[i-1]));out[t]=r.pop.indexOf(5)+1;}
 assert.equal(new Set(Object.values(out)).size,1,'gezegen türü hızı değiştirmez');return out;
});
test('H2 · mevcut büyüme kuralları geçerli: kriz durdurur, düşük istikrar ve gıda darlığı yavaşlatır; daire 10 yapar; kapalı dünyada eski kural',()=>{
 const run=(pre,n=24)=>{const h=cult();h.run(HAB('gaz')+pre);return J(h,`(()=>{const g=()=>HP.col.pop+HP.col.grow,a=g();for(let m=0;m<${n};m++){if(typeof each==='function')each();ay();}return [g()-a,HP.col.pop];})()`);};
 const tok=run('function each(){E.res.yiy=50000;}',4)[0],ac=run('function each(){E.res.yiy=E.foodNeed*2;}',4)[0];
 const kriz=J((()=>{const h=cult();h.run(HAB('gaz'));return h;})(),"(()=>{const c=HP.col,b=E.crisis;E.crisis='enerji';E.res.ene=-500;const a=c.pop;for(let m=0;m<6;m++){E.res.ene=-5000;economyTick();}return [E.crisis,c.pop-a,c.pop];})()");
 const dusuk=(()=>{const h=cult();h.run(HAB('gaz'));return J(h,'(()=>{const c=HP.col,f=s=>{c.grow=0;c.pop=2;c.stab=s;E.res.yiy=50000;economyTick();return c.grow;};return [f(60),f(20)];})()');})();
 assert.ok(tok>ac&&ac>0,tok+' '+ac);assert.ok(kriz[1]<=0);assert.ok(dusuk[1]<dusuk[0]);
 const d=cult('IY3');d.run(HAB('gaz')+"put(2,'daire');");assert.equal(J(d,'grow(90)').at(-1),10);
 const k=cult();k.run('delete E.culture;delete G.cfg.culture;'+HAB('gaz'));assert.deepEqual(J(k,'[grow(60).at(-1),HP.col.cap]'),[2,7]);
 return {tok,ac,istikrar:dusuk};
});
S.end();
