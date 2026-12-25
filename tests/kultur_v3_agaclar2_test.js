'use strict';
/* KÜLTÜR-V3-AĞAÇLAR-2 — iki ana yol sınırı, kalıcı uzmanlaşma kilidi ve habitat sınırı. Yalnız gerçek açık düğümler ve cultureAdopt yolu;
   kilit listesi yalnız K6'da (sentez) test için açılır. Her ret: puan, dünya (Save8) ve RNG aynı kalır. */
const assert=require('node:assert/strict');
const {runtime}=require('./helpers/runtime'),{world,harness}=require('./helpers/95e-fixture');
const H=harness(),J=(h,x)=>JSON.parse(h.run('JSON.stringify('+x+')'));
const only=process.env.KV3_ONLY&&new RegExp(process.env.KV3_ONLY);
const test=(n,f)=>{if(!only||only.test(n))H.test(n,()=>{const r=f();if(r!==undefined)console.log('  ↳ '+JSON.stringify(r));});};
const LIB=`function step(n){for(let m=0;m<n;m++){const k=Math.floor(G.day/30);let g=0;while(Math.floor(G.day/30)<=k&&g++<400){G.day+=.5;dailyTick(.5);structTick(.5);colonyBuildTick(.5);if(Math.floor(G.day/30)>k)monthTick();}}}
 function give(k){const s=cultureState(E);s.k+=k;s.in+=k;}
 function same(f){const a=serialize(),r=RND_STATE,x=f();if(serialize()!==a||RND_STATE!==r)throw Error('ret durumu değiştirdi');if(x.ok)throw Error('kabul edildi');return x.code;}
 function wait(id){const j=E.culture.jobs.find(j=>j.id===id);G.day=j.due/2;cultureTick(.5);if(!cultureHas(E,id))throw Error(id+' bitmedi');}
 function buy(...ids){for(const id of ids){const r=cultureAdopt(E,id,cultureView(E).rev);if(!r.ok)throw Error(id+': '+r.why);}}
 function take(...ids){for(const id of ids){buy(id);wait(id);}}
 function codes(f){const o={};for(const x of CULTURE_BY_ID.values())if(f(x)){const c=same(()=>cultureAdopt(E,x.id));(o[c]||(o[c]=[])).push(x.id);}return o;}
 function ok(){const i=cultureEnvelopeIssue(JSON.parse(serialize()));if(i)throw Error(i);}`;
const cult=(k=5000)=>{const h=world();h.run(LIB+`G.cfg.culture=true;G.cfg.strategic=true;G.autoSave=false;E.ai=false;E.home=0;builder.path=[];give(${k});`);return h;};
const nodes=J(runtime(),'[...CULTURE_BY_ID.values()].map(x=>({id:x.id,tree:x.tree,spec:x.spec,kind:x.kind,trees:x.trees,live:cultureAvailable(x.id)}))');
const of=(...t)=>nodes.filter(x=>t.includes(x.tree)).map(x=>x.id);
const sorted=o=>Object.fromEntries(Object.entries(o).map(([k,v])=>[k,v.slice().sort()]));

test('K1 · ana yol sınırı: her giriş çifti (15); ikinci giriş ödenir ödenmez, benimseme bitmeden öteki dört yolun bütün düğümleri kapanır',()=>{
 const trees=[...new Set(nodes.map(x=>x.tree).filter(Boolean))],root=t=>nodes.find(x=>x.tree===t&&x.kind==='giris').id;let n=0;
 for(let i=0;i<6;i++)for(let k=i+1;k<6;k++){const h=cult(),a=trees[i],b=trees[k],rest=trees.filter(t=>t!==a&&t!==b);
  const o=J(h,`(()=>{buy('${root(a)}');const bir=culturePaths(E).trees.length;buy('${root(b)}');const f=x=>x.tree&&${JSON.stringify(rest)}.includes(x.tree),out={bir,sure:codes(f)};
   const s=serialize();ok();wait('${root(a)}');if(E.culture.jobs.length)wait('${root(b)}');out.bitti=codes(f);out.sentez=[...CULTURE_BY_ID.values()].filter(x=>x.kind==='sentez'&&!cultureQuote(E,x.id).blockers.some(b=>b.code==='path')).map(x=>x.trees.slice().sort().join());out.why=cultureQuote(E,'${root(rest[0])}').blockers[0].why;
   if(!deserialize(s))throw Error('kayıt');E=G.p;out.kayit=codes(f);return out;})()`);
  const all={path:of(...rest).sort()};assert.equal(o.bir,1);for(const k of ['sure','bitti','kayit'])assert.deepEqual(sorted(o[k]),all,a+'+'+b+' '+k);assert.deepEqual(o.sentez,[[a,b].sort().join()]);assert.match(o.why,/^Kalıcı kapalı: iki ana yolun .+ ve .+/);n+=all.path.length*3;}
 return {cift:15,ret:n};
});
test('K2 · uzmanlaşma kilidi: açık sekiz kökün her biri ödenir ödenmez kardeş dalların bütün düğümleri kapanır; bitince ve yüklemeden sonra da kapalı',()=>{
 const out={};
 for(const [chain,tree] of [[['E0','E1','EF0'],'ekonomi'],[['A0','A1','AT0'],'askeri'],[['A0','A1','AK0'],'askeri'],[['B0','B1','BE0'],'bilim'],[['B0','B1','BS0'],'bilim'],[['I0','I1','IY0'],'insaat'],[['I0','I1','IM0'],'insaat'],[['S0','S1','SM0'],'istihbarat']]){
  const id=chain[2],spec=id.slice(0,2),h=cult(),sib=nodes.filter(x=>x.tree===tree&&x.spec&&x.spec!==spec).map(x=>x.id).sort();
  const o=J(h,`(()=>{take('${chain[0]}','${chain[1]}');const f=x=>x.tree==='${tree}'&&x.spec&&x.spec!=='${spec}',out={once:[...CULTURE_BY_ID.values()].filter(f).some(x=>cultureQuote(E,x.id).blockers.some(b=>b.code==='spec'))};buy('${id}');out.sure=codes(f);out.why=cultureQuote(E,'${sib[0]}').blockers[0].why;ok();
   const s=serialize();wait('${id}');out.bitti=codes(f);step(2);out.sonra=codes(f);if(!deserialize(s))throw Error('kayıt');E=G.p;out.kayit=codes(f);out.jobs=E.culture.jobs.map(j=>j.id);return out;})()`);
  assert.equal(o.once,false);for(const k of ['sure','bitti','sonra','kayit'])assert.deepEqual(sorted(o[k]),{spec:sib},id+' '+k);assert.deepEqual(o.jobs,[id]);assert.match(o.why,/^Kalıcı kapalı: bu yolda .+ uzmanlaşması seçildi$/);out[id]=sib.length;}
 return out;
});
test('K3 · aynı anda gelen emirler: son yol yuvasına iki giriş ve iki kardeş kök; biri kabul, öteki iz bırakmaz; sıra ters çevrilince sonuç da döner',()=>{
 for(const [a,b] of [['A0','B0'],['B0','A0']]){const h=cult();assert.deepEqual(J(h,`(()=>{take('E0');const rev=E.culture.rev,k=E.culture.k,x=cultureAdopt(E,'${a}',rev).ok,y=same(()=>cultureAdopt(E,'${b}',rev)),z=same(()=>cultureAdopt(E,'${b}',E.culture.rev)),w=same(()=>cultureAdopt(E,'${a}',E.culture.rev));ok();return [x,y,z,w,k-E.culture.k,E.culture.jobs.map(j=>j.id)];})()`),[true,'path','path','adopting',40,[a]]);}
 for(const [a,b] of [['BE0','BS0'],['BS0','BE0'],['AT0','AK0'],['IY0','IM0']]){const h=cult(),t=a[0];assert.deepEqual(J(h,`(()=>{take('${t}0','${t}1');const rev=E.culture.rev,k=E.culture.k,x=cultureAdopt(E,'${a}',rev).ok,y=same(()=>cultureAdopt(E,'${b}',rev)),z=same(()=>cultureAdopt(E,'${b}'));wait('${a}');const w=same(()=>cultureAdopt(E,'${b}'));ok();return [x,y,z,w,k-E.culture.k];})()`),[true,'spec','spec','spec',90]);}
 /* bayat ekran: rev eşleşmiyor ama kural uygun → yalnız bayat reddi */
 const h=cult();assert.deepEqual(J(h,`(()=>{const rev=cultureView(E).rev;buy('E0');return [same(()=>cultureAdopt(E,'A0',rev)),cultureAdopt(E,'A0',E.culture.rev).ok];})()`),['stale',true]);
});
test('K4 · üretilmiş dünyada bekleyen benimseme kaydedilip yüklenir: 8 ay N = R (Save8 + RNG); kilit ve bitiş günü aynı',()=>{
 const h=runtime();h.run(LIB+`CFG.seed=404;setupGame({...CFG,size:'orta',aiCount:5,seed:404,culture:true});G.autoSave=false;var E=G.p;E.ai=false;step(2);give(900);take('B0','B1','A0');buy('BS0','A1');step(1);var S0=serialize();`);
 const g=runtime();g.sb.S0=h.run('S0');assert.equal(g.run('deserialize(S0)'),true,JSON.stringify(g.run('saveLoadReject()')));g.run(`G.autoSave=false;var E=G.p;`+LIB);assert.equal(g.run('serialize()'),h.run('S0'));
 for(let m=0;m<8;m++){h.run('step(1)');g.run('step(1)');assert.ok(g.run('serialize()+RND_STATE')===h.run('serialize()+RND_STATE'),'ay '+m);}
 for(const x of [h,g])assert.deepEqual(J(x,`[cultureHas(E,'BS0'),cultureHas(E,'A1'),same(()=>cultureAdopt(E,'BE0')),same(()=>cultureAdopt(E,'I0')),same(()=>cultureAdopt(E,'BB0'))]`),[true,true,'spec','path','spec']);
});
test('K5 · bozuk kayıt: üçüncü yol, kardeş dal, aynı yolda iki iş, sentez ve kilitli düğüm reddedilir; açık dünya değişmez',()=>{
 const h=cult();h.run(`take('E0','E1','EF0','A0');buy('EF1','A1');ok();function forge(ids,jobs){const d=JSON.parse(serialize()),c=d.emps[0].culture;if(jobs)c.jobs=[];c.out=0;c.done.push(...ids);if(jobs)c.jobs=jobs.map(id=>({id,start:2*Math.floor(G.day),due:2*Math.floor(G.day)+60*CULTURE_BY_ID.get(id).ay}));for(const id of [...c.done,...c.jobs.map(j=>j.id)])c.out+=CULTURE_BY_ID.get(id).k;c.k=c.in-c.out;const i=cultureEnvelopeIssue(d);G._t=0;delete G._t;const a=serialize()+RND_STATE,r=deserialize(JSON.stringify(d));if(serialize()+RND_STATE!==a)throw Error('dünya değişti');return [r,i&&i.split('.').at(-1)];}`);
 const o=J(h,`({temiz:cultureEnvelopeIssue(JSON.parse(serialize())),yol:forge(['B0']),yolIs:forge([],['EF1','B0']),dal:forge(['ET0']),dalIs:forge([],['ET0']),ayniYol:forge([],['EF1','EF2']),ayniYolA:forge([],['A1','A1']),sentez:forge(['X01']),sentezIs:forge([],['X01','EF1']),kilitli:forge(['A1','AK0','AK1','AK2','AK4'],['EF1']),nihai:forge(['EF1','EF2','EF4'],[])})`);
 assert.deepEqual(o,{temiz:null,yol:[false,'path'],yolIs:[false,'path'],dal:[false,'spec'],dalIs:[false,'spec'],ayniYol:[false,'jobs'],ayniYolA:[false,'jobs'],sentez:[false,'locked'],sentezIs:[false,'jobs'],kilitli:[false,'locked'],nihai:[false,'locked']});
});
test('K6 · sentez (şema düzeyi, bütün düğümler test için açık): öncesinde, sürerken ve sonrasında üçüncü yol ile kardeş dal kapalı; koşulsuz sentez kaydı reddedilir',()=>{
 const h=cult(9000);
 const o=J(h,`(()=>{for(const x of CULTURE_BY_ID.values()){CULTURE_LIVE[x.id]='test';delete CULTURE_LOCKED[x.id];}take('E0','E1','ET0','ET1','ET2','ET4','I0','I1','IY0','IY1','IY2');const f=x=>x.tree&&(!['ekonomi','insaat'].includes(x.tree)||x.spec&&!['ET','IY'].includes(x.spec)),n=()=>{const c=codes(f);return Object.fromEntries(Object.entries(c).map(([k,v])=>[k,v.length]));},out={yarim:same(()=>cultureAdopt(E,'X03'))};
  take('IY4');out.once=n();buy('X03');out.sure=n();ok();out.baska=[...CULTURE_BY_ID.values()].filter(x=>x.kind==='sentez'&&x.id!=='X03').every(x=>same(()=>cultureAdopt(E,x.id))==='path');wait('X03');out.sonra=n();out.yol=culturePaths(E);ok();
  const d=JSON.parse(serialize()),c=d.emps[0].culture;c.done=c.done.filter(i=>i!=='IY4');c.out-=300;c.k+=300;out.kayit=cultureEnvelopeIssue(d);return out;})()`);
 const say={path:nodes.filter(x=>x.tree&&!['ekonomi','insaat'].includes(x.tree)).length,spec:10};
 assert.equal(o.yarim,'req');for(const k of ['once','sure','sonra'])assert.deepEqual(o[k],say,k);assert.equal(o.baska,true);assert.deepEqual(o.yol,{trees:['ekonomi','insaat'],specs:{ekonomi:'ET',insaat:'IY'}});assert.match(o.kayit,/req$/);return say;
});
test('K7 · benimseme sürerken elenen devlet: ödenen seçim kalır, kayıt yüklenir ve kültür alamaz',()=>{
 const h=cult();h.run(`take('E0');buy('E1','A0');E.dead=true;cultureTick(.5);`);assert.equal(J(h,'cultureEnvelopeIssue(JSON.parse(serialize()))'),null);
 assert.deepEqual(J(h,`[E.culture.k,E.culture.in-E.culture.out,E.culture.jobs.length,same(()=>cultureAdopt(E,'EF0'))]`),[4860,4860,2,'actor']);
});
test('K8 · doğal birikim: üretilmiş 100 sistemlik galakside hediye puansız iki yol ve uzmanlaşma; sonra puan yetse de üçüncü yol ve kardeş dal kapalı',()=>{
 const h=runtime();h.run(LIB+`CFG.seed=22;setupGame({...CFG,size:'ulu',aiCount:9,seed:22,culture:true});G.autoSave=false;var E=G.p;E.ai=false;`);
 const o=J(h,`(()=>{const plan=['A0','I0','A1','AK0'],log=[];let m=0;while(m<48&&!(plan.length===0&&E.culture.k>=90&&!E.culture.jobs.length)){step(1);m++;if(plan.length&&cultureQuote(E,plan[0]).ok){const id=plan.shift();buy(id);log.push([m,id]);if(id==='I0')log.push([m,codes(x=>['B0','E0','D0','S0'].includes(x.id))]);if(id==='AK0')log.push([m,same(()=>cultureAdopt(E,'AT0'))]);}}
  const s=E.culture;return {n:G.sys.length,m,log,k:s.k,denge:s.k===s.in-s.out,son:codes(x=>['B0','E0','D0','S0','AT0','AT1','X07'].includes(x.id)),kayit:cultureEnvelopeIssue(JSON.parse(serialize()))};})()`);
 assert.equal(o.log.filter(x=>typeof x[1]==='string'&&/\d$/.test(x[1])).length,4,JSON.stringify(o));assert.deepEqual(sorted(o.log.find(x=>typeof x[1]==='object')[1]),{path:['B0','D0','E0','S0']});assert.ok(o.k>=90);assert.equal(o.denge,true);assert.equal(o.kayit,null);assert.deepEqual(sorted(o.son),{path:['B0','D0','E0','S0'],spec:['AT0','AT1'],unavailable:['X07']});return o;
});

/* ---- habitat ---- */
const HAB=`var HS=G.sys[2],HP=HS.planets.find(p=>!['hab','ast'].includes(PLANETS[p.t].k))||(HS.planets[0].t=Object.keys(PLANETS).find(t=>!['hab','ast'].includes(PLANETS[t].k)),HS.planets[0]);HP.owner=-1;HP.col=null;Object.assign(E.res,{min:50000,ene:50000,ala:50000,yiy:50000,tuk:50000});placeHabitat(E,HS,HP);HP.col.auto=false;
 function ay(){E.res.yiy=E.res.ene=E.res.min=E.res.tuk=50000;HP.col.stab=70;economyTick();return [HP.col.cap,Math.floor(HP.col.pop)];}`;
const GRANT=`function grant(id){const x=CULTURE_BY_ID.get(id);for(const r of x.req)grant(r);const s=cultureState(E);if(s.done.includes(id))return;s.k-=x.k;s.out+=x.k;s.done.push(id);}
 function ring(on){if(on)(HS.built||(HS.built={})).daire=0;else delete HS.built.daire;G._structAt=-1;}
 function mont(){const r=cultureCommand(E,'montaj',[2,HP.i]);if(!r.ok)return r.why;for(let i=0;i<200;i++){G.day+=.5;cultureTick(.5);}return Math.floor(HP.col.pop);}`;
test('H1 · habitat: 340 Mineral, 90 Alaşım; başlangıç sınırı 5 ve 60 ay hesabı değiştirmez; ek enerji gideri yok; montaj 5 nüfusta durur, daireyle 10',()=>{
 const h=cult();h.run(HAB+GRANT);
 const o=J(h,`(()=>{const out={bedel:BUILDINGS.habitat.c,ilk:[HP.col.cap,HP.col.pop],bina:{...HP.col.b}};out.aylar=[];for(let m=0;m<60;m++)out.aylar.push(ay());
  empireIncome(E);const a=E.inc.ene;HP.hab=false;empireIncome(E);const b=E.inc.ene;HP.hab=true;empireIncome(E);out.ene=[a-b,E.inc.ene-a];
  out.buyume=Math.floor(HP.col.pop);HP.col.pop=2;HP.col.grow=0;grant('BS0');grant('IY3');(HS.built||(HS.built={})).montaj_tes=0;G._structAt=-1;out.montaj=[mont(),mont(),mont(),same(()=>({code:mont()}))];ring(true);ay();out.daire=[HP.col.cap,mont(),mont(),mont(),mont(),mont(),mont()];return out;})()`);
 assert.deepEqual(o.bedel,{min:340,ala:90});assert.deepEqual(o.ilk,[5,2]);assert.deepEqual(o.bina,{santral:1});assert.ok(o.aylar.every(x=>x[0]===5));assert.deepEqual(o.ene,[0,0]);
 assert.deepEqual(o.montaj,[3,4,5,'Gezegen nüfus sınırında yer yok']);assert.deepEqual(o.daire,[10,6,7,8,9,10,'Gezegen nüfus sınırında yer yok']);
 /* KÜLTÜR-V3-AĞAÇLAR-3 kararı: habitat artık doğal büyür (önce 60 ayda 2'de kalıyordu) */
 assert.equal(o.buyume,5);return {dogalBuyume60Ay:o.buyume-2};
});
test('H2 · eski habitatta 7 nüfus silinmez ve taşınmaz; daire 10 yapar; daire düşünce 10 nüfus kalır; kayıt aynı sürer',()=>{
 const h=cult();h.run(HAB+GRANT+`HP.col.cap=7;HP.col.pop=7;`);
 const o=J(h,`(()=>{const out={};for(let m=0;m<24;m++)out.eski=ay();grant('IY3');ring(true);out.daire=ay();HP.col.pop=10;ring(false);for(let m=0;m<24;m++)out.kayip=ay();out.kol=E.colonies.filter(c=>c.s===2).length;const s=serialize();ay();const a=JSON.stringify(HP.col);if(!deserialize(s))throw Error('kayıt');E=G.p;HP=G.sys[2].planets[HP.i];ay();out.kayit=JSON.stringify(HP.col)===a;return out;})()`);
 assert.deepEqual(o,{eski:[5,7],daire:[10,7],kayip:[5,10],kol:1,kayit:true});
});
test('H3 · kültür kapalı dünyada habitat sınırı eskisi gibi 7 (#134 eşitliği)',()=>{
 const h=cult();h.run('delete E.culture;delete G.cfg.culture;'+HAB);assert.deepEqual(J(h,'ay()')[0],7);
});
H.end();
