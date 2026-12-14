'use strict';
/* HABITAT-KÜLTÜR-HAZIRLIK.0 A1 — gönüllü yörünge çıkarıcısı sökümü.
   Yedi yörünge tesisi: söküm → yörünge kilidi kalkar, aynı yatağın koloni tesisi kurulabilir (koloni→yörünge ise mevcut bina yıkımı).
   İade yok, üretim durur, pasif (araştırmasız) tesis de sökülür; yabancı / başkasının / çatışmalı / çok yataklı / yatak dışı yapı
   reddedilir; ikinci söküm sonuç üretmez; Save8 devamı. MP: dar host komutu structDismantle (yetki, tekrar cid, eski demolish ayrımı,
   ayna). STARS_ROOT=<K0> negatif kontrol (K0'da söküm yolu yok). */
const assert=require('node:assert/strict'),path=require('node:path'),fs=require('node:fs'),crypto=require('node:crypto');
const {fresh}=require('./helpers/dispatch-fixture');
const {runtime}=require('./helpers/runtime');
const H=require('./helpers/95e-fixture').harness(),end=H.end;
const test=(n,f)=>H.test(n,()=>{const r=f();if(r!==undefined)console.log('  ↳ '+n.split(' ')[0]+' '+JSON.stringify(r));});
const root=process.env.STARS_ROOT?path.resolve(process.env.STARS_ROOT):path.resolve(__dirname,'..');
const J=(h,x)=>JSON.parse(h.run('JSON.stringify('+x+')'));
const mk=()=>{const h=fresh(0,root);h.run(`G.cfg.strategic=true;STRATEGIC_V2_WORLDS.set(G.sys,true);
  for(const k of STRATEGIC_IDS){E.res[k]=0;O.res[k]=0;}
  function site(id,key,t){const s=G.sys[id],p=s.planets[0];s.owner=-1;s.surv=[E.id,O.id];s.seen=[E.id,O.id];s.cr=0;s.built={};s.work=[];
   for(const q of s.planets){delete q.strategic;}p.strategic=key;p.t=t;p.owner=-1;p.col=null;delete p.hab;delete p.shattered;delete p.terra;
   if(typeof AI_DEPOSIT_INDEX!=='undefined')AI_DEPOSIT_INDEX.delete(G.sys);return {s,p};}
  function colony(s,p,e=E){territoryOwnerSet(p,e.id);p.col=JSON.parse(JSON.stringify(template));p.col.b={santral:1};p.col.pop=30;p.col.q=[];p.col.e=e.id;
   if(s.owner<0)territoryOwnerSet(s,e.id);e.colonies.push({s:s.id,p:p.i});}
  function month(e=E){G._structAt=-1;strategicExtraction(e);}
  for(const r of ['min','ala','ene','yiy'])E.res[r]=O.res[r]=50000;
  for(const k of STRATEGIC_IDS){E.techs[STRATEGIC[k].extract]=true;O.techs[STRATEGIC[k].extract]=true;E.techs[STRUCTS[STRATEGIC[k].orbit].tech]=true;}`);return h;};

test('A1-1 · yedi yörünge tesisi: söküm → üretim durur, iade yok, yörünge kilidi kalkar, aynı yatağın koloni tesisi kurulur',()=>{
 const h=mk();
 const n=J(h,`(()=>{const out=[];for(const k of STRATEGIC_IDS){const m=STRATEGIC[k],a=site(6,k,'col');colony(a.s,a.p);a.s.built[m.orbit]=E.id;
   const lock=strategicBuildingIssue(E,a.p,m.mine);E.res[k]=0;month();const prod=E.res[k];
   const res0=JSON.stringify(E.res);const r=dismantleOrbitalStruct(E,a.s,m.orbit);const res1=JSON.stringify(E.res);
   E.res[k]=0;month();const after=E.res[k];
   const free=strategicBuildingIssue(E,a.p,m.mine),queued=queueBuilding(E,a.s,a.p,m.mine);
   const orbitNow=strategicStructureIssue(E,a.s,m.orbit);
   out.push({k,lock:!!lock&&/zaten kurulu/.test(lock),prod:prod>0,ok:r.ok,gone:a.s.built[m.orbit]===undefined,refund:res0===res1,after,free,queued:!!queued,orbitLocked:/inşa ediliyor/.test(orbitNow||'')});}
  return out;})()`);
 assert.equal(n.length,7);
 for(const x of n){assert.equal(x.lock,true,x.k+' kilit');assert.equal(x.prod,true,x.k+' üretim');assert.equal(x.ok,true,x.k);assert.equal(x.gone,true);
  assert.equal(x.refund,true,x.k+' iade yok');assert.equal(x.after,0,x.k+' sökümden sonra üretim yok');assert.equal(x.free,null,x.k+' koloni yolu');assert.equal(x.queued,true);assert.equal(x.orbitLocked,true,x.k+' koloni kuyruğu yörüngeyi kilitler');}
 return n.map(x=>x.k);
});

test('A1-2 · koloni → yörünge (mevcut bina yıkımı) ve yörünge → koloni (söküm) iki yönlü geçiş; pasif (araştırmasız) tesis de sökülür',()=>{
 const h=mk();
 const n=J(h,`(()=>{const o={};const a=site(6,'nul','col');colony(a.s,a.p);a.p.col.b.nullit_ocagi=1;
  o.orbitLocked=strategicStructureIssue(E,a.s,'nul_platformu');o.dem=queueDemolish(E,a.s,a.p,'nullit_ocagi');
  for(let i=0;i<400&&(a.p.col.b.nullit_ocagi||0)>0;i++)colonyBuildTick(1);
  o.orbitFree=strategicStructureIssue(E,a.s,'nul_platformu');a.s.built.nul_platformu=E.id;
  delete E.techs.m_nullit;E.res.nul=0;month();o.passiveProd=E.res.nul;o.passiveDismantle=dismantleOrbitalStruct(E,a.s,'nul_platformu').ok;
  E.techs.m_nullit=true;o.mineFree=strategicBuildingIssue(E,a.p,'nullit_ocagi');return o;})()`);
 assert.match(n.orbitLocked,/Nulllit Ocağı zaten kurulu/);assert.ok(n.dem);assert.equal(n.orbitFree,null);
 assert.equal(n.passiveProd,0);assert.equal(n.passiveDismantle,true);assert.equal(n.mineFree,null);
 return n;
});

test('A1-3 · güvenlik: başkasının tesisi, yabancı sistemde kalan eski kayıt, çatışma, çok yatak, yatak dışı yapı, kurulu olmayan; ikinci söküm sonuçsuz',()=>{
 const h=mk();
 const n=J(h,`(()=>{const o={};let a=site(6,'aet','gaz');a.s.built.aether_toplayici=O.id;o.other=dismantleOrbitalStruct(E,a.s,'aether_toplayici');o.otherKept=a.s.built.aether_toplayici;
  a=site(6,'aet','gaz');territoryOwnerSet(a.s,O.id);a.s.built.aether_toplayici=E.id;o.foreign=dismantleOrbitalStruct(E,a.s,'aether_toplayici');
  a=site(6,'aet','gaz');a.s.built.aether_toplayici=E.id;a.s.cr=3;o.contested=dismantleOrbitalStruct(E,a.s,'aether_toplayici');
  a=site(6,'aet','gaz');a.s.built.aether_toplayici=E.id;a.s.planets[1].strategic='aet';o.multi=dismantleOrbitalStruct(E,a.s,'aether_toplayici');delete a.s.planets[1].strategic;
  a=site(6,'aet','gaz');a.s.built.role=E.id;o.role=dismantleOrbitalStruct(E,a.s,'role');o.roleKept=a.s.built.role;
  a=site(6,'aet','gaz');o.none=dismantleOrbitalStruct(E,a.s,'aether_toplayici');
  a=site(6,'aet','gaz');a.s.built.aether_toplayici=E.id;const res0=JSON.stringify(E.res);o.first=dismantleOrbitalStruct(E,a.s,'aether_toplayici');o.second=dismantleOrbitalStruct(E,a.s,'aether_toplayici');o.sameRes=JSON.stringify(E.res)===res0;
  return o;})()`);
 assert.equal(n.other.ok,false);assert.match(n.other.why,/başka devletin/);assert.equal(n.otherKept,1);
 assert.equal(n.foreign.ok,false);assert.match(n.foreign.why,/kendi veya sahipsiz/);
 assert.equal(n.contested.ok,false);assert.match(n.contested.why,/Çatışma/);
 assert.equal(n.multi.ok,false);assert.match(n.multi.why,/belirsiz/);
 assert.equal(n.role.ok,false);assert.match(n.role.why,/Yalnız yörünge çıkarma/);assert.equal(n.roleKept,0);
 assert.equal(n.none.ok,false);assert.equal(n.first.ok,true);assert.equal(n.second.ok,false);assert.equal(n.sameRes,true);
 return {other:n.other.why,second:n.second.why};
});

test('A1-4 · yarış: söküm sonrası koloni tesisi kuyruğa girer, eşzamanlı yörünge yeniden kurulum reddedilir; tam bedelle yeniden kurulum (iade yok)',()=>{
 const h=mk();
 const n=J(h,`(()=>{const o={};const a=site(6,'qcr','col');colony(a.s,a.p);a.s.built.kuantum_madeni=E.id;
  o.d=dismantleOrbitalStruct(E,a.s,'kuantum_madeni').ok;o.q=!!queueBuilding(E,a.s,a.p,'kuantum_ocagi');
  const f=newFleet(E,a.s.id,[{c:'ins'}]);o.re=startStruct(E,a.s,'kuantum_madeni',f);
  a.p.col.q=[];const min0=E.res.min;o.re2=startStruct(E,a.s,'kuantum_madeni',f);o.paid=min0-E.res.min;o.cost=structCost(E,'kuantum_madeni').min;return o;})()`);
 assert.equal(n.d,true);assert.equal(n.q,true);assert.equal(n.re,false);assert.equal(n.re2,true);assert.equal(n.paid,n.cost);
 return n;
});

test('A1-5 · Save8: söküm sonrası kayıt / yükleme tesisi diriltmez, stok ve koloni yolu aynı; yapı indeksi yeniden kurulur',()=>{
 const h=mk();
 const n=J(h,`(()=>{const a=site(6,'neu','col');colony(a.s,a.p);a.s.built.notron_platformu=E.id;E.res.neu=7;dismantleOrbitalStruct(E,a.s,'notron_platformu');
  const s=serialize();deserialize(s);const s2=G.sys[6];return {built:s2.built?.notron_platformu??null,neu:G.emps[0].res.neu,free:strategicBuildingIssue(G.emps[0],s2.planets[0],'notron_isleme'),again:serialize()===s};})()`);
 assert.equal(n.built,null);assert.equal(n.neu,7);assert.equal(n.free,null);assert.equal(n.again,true);
 return n;
});

/* ---------- MP (Node, gerçek mp-core) ---------- */
function mpWorld(){const h=runtime({root});let n=0;h.sb.out=[];h.sb.rand=k=>crypto.createHash('sha256').update(String(n++)).digest('hex').slice(0,k*2);
 h.run(fs.readFileSync(path.join(root,'research/mp0/mp-core.js'),'utf8'));h.run(fs.readFileSync(path.join(root,'research/mp6/mirror.js'),'utf8'));
 h.run(`var MP=StarsMP.createHost({roomId:'hk1',random:rand,send:(c,t)=>out.push([c,t]),kick(){},lobby:{generate(s){setupGame({...CFG,...s});G.autoSave=false;return {ok:true}}}});MP.installGuards();MP.setCapacity(3);MP.configure({seed:11,size:'orta',aiCount:5});
  for(const [c,e]of [['B',1],['C',2]]){MP.onMessage(c,JSON.stringify({v:1,type:'hello',name:c}));MP.onMessage(c,JSON.stringify({v:1,type:'claim',empire:e}));MP.onMessage(c,JSON.stringify({v:1,type:'ready',value:true}));}
  if(!MP.start().ok)throw Error('start');var seq={};var B=G.emps[1],Cc=G.emps[2];G.cfg.strategic=true;STRATEGIC_V2_WORLDS.set(G.sys,true);
  var SB=G.sys[B.colonies[0].s];for(const p of SB.planets)delete p.strategic;var DP=SB.planets.find(p=>!p.col)||SB.planets[0];DP.strategic='nul';
  SB.built=SB.built||{};SB.built.nul_platformu=1;B.techs.m_nullit=true;SB.surv=[1,2];SB.seen=[0,1,2];SB.cr=0;G._structAt=-1;`);return h;}
function cmd(h,c,x,cid){const n=h.sb.out.length,s=h.run(`seq['${c}']=(seq['${c}']||0)+1`);h.sb.message=JSON.stringify({v:1,type:'cmd',seq:s,cid:cid||'hk'+c+String(s).padStart(6,'0'),cmd:x});
 h.run(`MP.onMessage('${c}',message)`);return h.sb.out.slice(n).map(([to,t])=>({to,...JSON.parse(t)})).find(m=>m.to===c&&m.type==='result');}

test('A1-6 MP · B kendi tesisini söker (tek sonuç, aynı cid tekrar, yeni cid "none"); C yetkisiz; demolish komutu yörünge anahtarını kabul etmez; yatak dışı anahtar reddi',()=>{
 const h=mpWorld();const sid=J(h,'SB.id');
 const c1=cmd(h,'C',{kind:'structDismantle',sys:sid,key:'nul_platformu'});const keptC=J(h,'SB.built.nul_platformu');
 const dm=cmd(h,'B',{kind:'demolish',sys:sid,planet:0,key:'nul_platformu'});
 const rl=cmd(h,'B',{kind:'structDismantle',sys:sid,key:'role'});
 const res0=J(h,'JSON.stringify(B.res)');
 const a=cmd(h,'B',{kind:'structDismantle',sys:sid,key:'nul_platformu'},'hk-sok-1');const gone=J(h,'SB.built.nul_platformu===undefined');
 const b=cmd(h,'B',{kind:'structDismantle',sys:sid,key:'nul_platformu'},'hk-sok-1');
 const c=cmd(h,'B',{kind:'structDismantle',sys:sid,key:'nul_platformu'});const res1=J(h,'JSON.stringify(B.res)');
 const mir=J(h,`JSON.stringify(StarsMirror.build(1,{})).includes('nul_platformu')`);
 assert.notEqual(c1.status,'ok');assert.equal(keptC,1);assert.notEqual(dm.status,'ok');assert.notEqual(rl.status,'ok');
 assert.equal(a.status,'ok');assert.equal(gone,true);assert.equal(b.status,'ok');assert.notEqual(c.status,'ok');assert.equal(res0,res1);assert.equal(mir,false);
 return {c1:c1.code,dm:dm.code,rl:rl.code,a:a.status,b:b.status,c:c.code};
});

end();
