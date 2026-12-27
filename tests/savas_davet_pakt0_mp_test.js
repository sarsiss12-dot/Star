'use strict';
/* SAVAŞ-DAVET-PAKT.0 — MP: gerçek mp-core komutlarıyla host yetkisi (misafir B=1, C=3, D=4; hedef AI 2). C'nin hedefle saldırmazlık paktı var. */
const assert=require('assert/strict'),{world,cmd,J}=require('./helpers/beta-fed-found0-mp-world.cjs');
let pass=0,fail=0;const test=(n,f)=>{try{f();pass++;console.log('PASS '+n);}catch(e){fail++;console.log('FAIL '+n+'\n'+(e&&e.stack||e));}};
const prep=h=>{h.run(`for(const e of G.emps){for(const o of G.emps)if(e!==o&&!o.wild){e.contact[o.id]=true;e.ally[o.id]=false;e.rel[o.id]=40;e.war[o.id]=false;if(e.nap)delete e.nap[o.id];}}
  for(const s of G.sys)for(const e of G.emps)if(!e.wild&&!s.seen.includes(e.id))s.seen.push(e.id);
  for(const e of G.emps.filter(e=>!e.wild)){const nb=G.sys[e.home].lanes.filter(l=>G.sys[l].owner<0).slice(0,4);for(const l of nb)territoryOwnerSet(G.sys[l],e.id);}
  for(const e of G.emps)for(const r of ['min','ene','ala','yiy','tuk','etk'])e.res[r]=4000;
  var pact=(a,b,u)=>{(a.nap||={})[b]=u;(G.emps[b].nap||={})[a.id]=u;};pact(G.emps[3],2,G.day+3000);
  var cs=()=>JSON.stringify({n:[G.emps[3].nap?.[2]||0,G.emps[2].nap?.[3]||0],r:G.emps.map(e=>e.rel[3]||0),o:(G.emps[3].oathLog||[]).length,w:!!G.emps[3].war[2]});`);
  return J(h,'warFetihDefault(G.emps[1],G.emps[2]).slice(0,1)');};
const pend=(h,to)=>J(h,`MP.dip.offers.filter(r=>r.status==='pending'&&r.to===${to}).map(r=>r.id)`);
const goal=ts=>({target:2,goal:'fetih',targets:ts});

test('K1 ilan öncesi: işaretsiz davet geçmez; açık şartla C\'nin kutusuna düşer; gönderme rıza değildir; C kabul eder → pakt durur; B ilan eder → C tek cezayla girer',()=>{
  const h=world(),ts=prep(h),s0=h.run('cs()');const v=cmd(h,'B',{kind:'warCoalition',...goal(ts)}),c=v.extra.candidates.find(c=>c.id===3);assert.equal(c.breakNap,true);assert.match(c.napWarn,/itibar kaybı/);
  const bad=cmd(h,'B',{kind:'warInvite',...goal(ts),list:[{member:3}]});assert.equal(bad.extra.results[0].result,'blocked');
  const s=cmd(h,'B',{kind:'warInvite',...goal(ts),list:[{member:3,give:[{t:'res',r:'ala',v:300}],breakNap:true}]});assert.equal(s.extra.results[0].result,'pending',JSON.stringify(s));assert.equal(h.run('cs()'),s0);
  const off=pend(h,3)[0],plan=s.extra.plan;const view=J(h,`MP.dipView(G.emps[3]).offers.find(o=>o.id===${off})`),wj=view.want.find(i=>i.t==='warJoin');assert.equal(wj.breakNap,true);assert.equal(wj.nap,undefined,'paktın son günü ağda yok');assert.match(wj.l,/PAKT İHLALİ/);
  assert.equal(cmd(h,'C',{kind:'respond',offer:off,action:'accept'}).status,'ok');assert.equal(h.run('cs()'),s0,'ön taahhüt paktı bozmaz');assert.notEqual(cmd(h,'C',{kind:'respond',offer:off,action:'accept'}).status,'ok');
  const q=cmd(h,'B',{kind:'warCoalition',target:2}).extra.quote;assert.deepEqual(q.members,[3]);const L=cmd(h,'B',{kind:'warLaunch',id:plan,stamp:q.stamp,mode:'partial'});assert.equal(L.status,'ok',JSON.stringify(L));
  assert.deepEqual(J(h,'({o:G.emps[3].oathLog.length,w:!!G.emps[3].war[2],n:G.emps[3].nap[2]||0,p:4000-G.emps[1].res.ala})'),{o:1,w:true,n:0,p:300});
  const s1=h.run('cs()');assert.notEqual(cmd(h,'B',{kind:'warLaunch',id:plan,stamp:q.stamp,mode:'partial'}).status,'ok');assert.equal(h.run('cs()'),s1);});
test('K2 aktif savaş: warSupportList riski söyler; kabul anında giriş, tek ceza; ret ve karşı teklif ceza üretmez',()=>{
  const h=world();prep(h);h.run("warAuthorize(G.emps[1],G.emps[2],{n:'t'});declareWar(G.emps[1],G.emps[2]);warAuthClear();");const f=J(h,'warLedgerFind(1,2).id'),s0=h.run('cs()');
  const row=cmd(h,'B',{kind:'warSupportList',to:3}).extra.rows.find(r=>r.front===f);assert.equal(row.ok,true);assert.equal(row.breakNap,true);
  const it=x=>({t:'warJoin',front:f,target:2,...x});assert.notEqual(cmd(h,'B',{kind:'offer',to:3,give:[],want:[it({})]}).status,'ok','şartsız teklif geçmez');
  assert.equal(cmd(h,'B',{kind:'offer',to:3,give:[],want:[it({breakNap:true})]}).status,'ok');let id=pend(h,3)[0];assert.equal(cmd(h,'C',{kind:'respond',offer:id,action:'reject'}).status,'ok');assert.equal(h.run('cs()'),s0);
  assert.equal(cmd(h,'B',{kind:'offer',to:3,give:[{t:'res',r:'min',v:100}],want:[it({breakNap:true})]}).status,'ok');id=pend(h,3)[0];
  assert.equal(cmd(h,'C',{kind:'counter',offer:id,give:[it({breakNap:true})],want:[{t:'res',r:'min',v:250}]}).status,'ok');assert.equal(h.run('cs()'),s0);
  const back=pend(h,1)[0];assert.equal(cmd(h,'B',{kind:'respond',offer:back,action:'accept'}).status,'ok');assert.deepEqual(J(h,'({o:G.emps[3].oathLog.length,w:!!G.emps[3].war[2],p:4000-G.emps[1].res.min})'),{o:1,w:true,p:250});});
test('K3 sahte komutlar: nap alanı, breakNap:false, metin değeri, yabancının kabulü ve davetsiz üçüncü taraf adına giriş reddedilir; dünya aynı',()=>{
  const h=world();prep(h);h.run("warAuthorize(G.emps[1],G.emps[2],{n:'t'});declareWar(G.emps[1],G.emps[2]);warAuthClear();");const f=J(h,'warLedgerFind(1,2).id'),s0=h.run('cs()'),w=x=>[{t:'warJoin',front:f,target:2,...x}];
  for(const x of [{breakNap:true,nap:99999},{breakNap:false},{breakNap:'true'},{breakNap:1},{nap:3000}])assert.notEqual(cmd(h,'B',{kind:'offer',to:3,give:[],want:w(x)}).status,'ok',JSON.stringify(x));
  assert.equal(cmd(h,'B',{kind:'offer',to:3,give:[],want:w({breakNap:true})}).status,'ok');const id=pend(h,3)[0];
  assert.notEqual(cmd(h,'D',{kind:'respond',offer:id,action:'accept'}).status,'ok');assert.notEqual(cmd(h,'B',{kind:'respond',offer:id,action:'accept'}).status,'ok','gönderen davetli adına kabul edemez');
  assert.notEqual(cmd(h,'B',{kind:'offer',to:3,give:[],want:w({breakNap:true})}).status,'ok','aynı teklif ikinci kez açılmaz');assert.equal(h.run('cs()'),s0);
  assert.equal(JSON.stringify(J(h,'MP.dipView(G.emps[4])')).includes('breakNap'),false,'D teklifi görmez');});
test('K4 pakt değişirse bekleyen teklif kapanır; doğal bitişte geçerli kalır ve ceza yok; MP kayıt paketi alanı taşır',()=>{
  const mk=()=>{const h=world();prep(h);h.run("warAuthorize(G.emps[1],G.emps[2],{n:'t'});declareWar(G.emps[1],G.emps[2]);warAuthClear();");const f=J(h,'warLedgerFind(1,2).id');assert.equal(cmd(h,'B',{kind:'offer',to:3,give:[],want:[{t:'warJoin',front:f,target:2,breakNap:true}]}).status,'ok');return h;};
  const h=mk(),id=pend(h,3)[0];h.run('pact(G.emps[3],2,G.day+3600)');const r=cmd(h,'C',{kind:'respond',offer:id,action:'accept'});assert.notEqual(r.status,'ok');assert.match(JSON.stringify(r),/pakt/);assert.equal(J(h,'!!G.emps[3].war[2]'),false);
  const k=mk(),id2=pend(k,3)[0];assert.ok(J(k,`MP.dip.offers.find(o=>o.id===${id2}).want[0].nap`)>0);
  k.run('delete G.emps[3].nap[2];delete G.emps[2].nap[3];');assert.equal(cmd(k,'C',{kind:'respond',offer:id2,action:'accept'}).status,'ok');assert.deepEqual(J(k,'({o:(G.emps[3].oathLog||[]).length,w:!!G.emps[3].war[2]})'),{o:0,w:true});});
test('K5 toplu davet MP: karma alıcı (insan + AI), toplam vaat stoğu aşarsa hiçbir teklif açılmaz',()=>{
  const h=world(),ts=prep(h);const x=v=>[{t:'res',r:'ala',v}];const bad=cmd(h,'B',{kind:'warInvite',...goal(ts),list:[{member:3,give:x(2500),breakNap:true},{member:4,give:x(2500)}]});assert.notEqual(bad.status,'ok');assert.match(JSON.stringify(bad),/Toplam vaat/);assert.equal(pend(h,3).length+pend(h,4).length,0);assert.equal(J(h,'(G.warLedger.preparations||[]).length'),0);
  const ok=cmd(h,'B',{kind:'warInvite',...goal(ts),list:[{member:3,give:x(200),breakNap:true},{member:4,give:x(200)},{member:5}]});assert.equal(ok.status,'ok',JSON.stringify(ok));assert.equal(ok.extra.results.length,3);assert.equal(pend(h,3).length,1);assert.equal(pend(h,4).length,1);});
console.log(`GEÇEN: ${pass} KALAN: ${fail}`);if(fail)process.exitCode=1;
