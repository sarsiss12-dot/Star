'use strict';
/* P59-BORSA-İLAN.0 — MP: host-yetkili ilan defteri (Node, gerçek mp-core komutları + misafir görünümü; Chromium değil).
   Düzen: host A = devlet 0 (insan), misafir B = 1 (ilan sahibi), misafir C = 3 (rakip teklif veren). 4 sistemlik ayrılmış zincir A–C–B–X.
   M1 B ilan verir ('board' post); A ve C teklif verir; görünüm: C, A'nın teklifini görmez; B ikisini görür; ayna devlet kimliği bakışa göre.
   M2 B, C'ye karşı teklif yapar; C kabul eder (agreed); AI turu B'nin (insan) ilanını kabul etmez; B son onay verir → tek sözleşme;
      aynı cid tekrarı önbellekten; farklı cid ile ikinci kabul / A'nın teklifinin kabulü reddedilir (yarış: tek kabul).
   M3 C sahte bilgiyle başkasının ilanını iptal edemez / B'nin teklifini geri çekemez; eski rev 'stale'; sözleşme mal teslimini konvoyla yapar.
   M4 eski anlık 'market' komutu ve 'gift' anlık aktarımı kapalı: hediye yalnız konvoy (varışta).
   M5 MP paketi → yeni host: defter birebir; yeni host'ta kabul bir kez uygulanır.
   M6 eski MP paketinden gelen bekleyen insan–insan teklifi anlık normal mal içeriyorsa host süpürmesi (dipSweep) onu gerekçeyle
      geçersiz kılar; respond ile kabul edilemez, stok değişmez; Etki maddeli teklif bekler. */
const assert=require('assert/strict'),fs=require('fs'),path=require('path'),crypto=require('crypto');const {runtime}=require('./helpers/runtime');
const ROOT=process.env.STARS_ROOT?path.resolve(process.env.STARS_ROOT):path.resolve(__dirname,'..');let pass=0,fail=0;
function test(n,fn){try{fn();pass++;console.log('✓ '+n);}catch(e){fail++;console.log('✗ '+n+' — '+String(e&&e.message||e).split('\n')[0]);}}
const J=(h,x)=>JSON.parse(h.run('JSON.stringify('+x+')'));
function mpWorld(){const h=runtime({root:ROOT});let n=0;h.sb.out=[];h.sb.rand=k=>crypto.createHash('sha256').update(String(n++)).digest('hex').slice(0,k*2);
  h.run(fs.readFileSync(path.join(ROOT,'research/mp0/mp-core.js'),'utf8'));h.run(fs.readFileSync(path.join(ROOT,'research/mp6/mirror.js'),'utf8'));
  h.run(`var MP=StarsMP.createHost({roomId:'p59b',random:rand,send:(c,t)=>out.push([c,t]),kick(){},lobby:{generate(s){setupGame({...CFG,...s});G.autoSave=false;return {ok:true}}}});MP.installGuards();MP.setCapacity(4);MP.configure({size:'orta',aiCount:5,seed:22});
    for(const [c,e]of [['B',1],['C',3]]){MP.onMessage(c,JSON.stringify({v:1,type:'hello',name:c}));MP.onMessage(c,JSON.stringify({v:1,type:'claim',empire:e}));MP.onMessage(c,JSON.stringify({v:1,type:'ready',value:true}));}
    if(!MP.start().ok)throw Error('start');var seq={};
    var A=G.emps[0],B=G.emps[1],C=G.emps[3],X=G.emps.filter(o=>o.ai&&!o.dead&&!o.wild&&![0,1,3].includes(o.id))[0];
    for(const a of G.emps)for(const b of G.emps)if(a!==b){a.contact[b.id]=true;a.war[b.id]=false;a.ally[b.id]=false;a.rel[b.id]=60;(a.intel||={})[b.id]=3;(a.mem||={})[b.id]=[{v:60,d:G.day,k:'t'}];if(a.nap)delete a.nap[b.id];if(a.embargo)delete a.embargo[b.id];if(a.pact)delete a.pact[b.id];}
    for(const e of G.emps)for(const k of ['min','ene','ala','etk','yiy','tuk'])e.res[k]=Math.max(e.res[k]||0,400);
    const tpl=JSON.parse(JSON.stringify(G.sys.flatMap(s=>s.planets).find(p=>p.col).col));
    const free=G.sys.filter(s=>s.planets.length&&!s.planets.some(p=>p.col)&&s.owner<0).slice(0,4);if(free.length<4)throw Error('fikstür');
    const ids=new Set(free.map(s=>s.id));for(const s of G.sys)s.lanes=s.lanes.filter(x=>!ids.has(x));
    free.forEach((s,i)=>{s.lanes=[];s.x=-40000+i*90;s.y=-40000;s.cr=0;s.seen=G.emps.map(e=>e.id);s.surv=s.seen.slice();});for(let i=0;i<3;i++){free[i].lanes.push(free[i+1].id);free[i+1].lanes.push(free[i].id);}
    function port(e,s){const p=s.planets[0];p.owner=e.id;p.col=JSON.parse(JSON.stringify(tpl));p.col.e=e.id;p.col.b={liman:1};p.col.pop=120;p.col.q=[];e.colonies.push({s:s.id,p:0});s.owner=e.id;}
    port(A,free[0]);port(C,free[1]);port(B,free[2]);port(X,free[3]);
    G.council={name:'Test Konseyi',founder:0,members:G.emps.filter(e=>!e.dead).map(e=>e.id),laws:{borsaKur:true},targeted:{},treasury:0,president:0,termStart:G.day,terms:{0:1},voteIn:12,vote:null,dead:false};
    function sail(n){for(let i=0;i<n;i++){G.day+=1;Commerce.tick(1);}}`);return h;}
function cmd(h,c,x,cid){const n=h.sb.out.length,s=h.run(`seq['${c}']=(seq['${c}']||0)+1`);h.sb.message=JSON.stringify({v:1,type:'cmd',seq:s,cid:cid||'p59'+c+String(s).padStart(6,'0'),cmd:x});h.run(`MP.onMessage('${c}',message)`);
  return h.sb.out.slice(n).map(([to,t])=>({to,...JSON.parse(t)})).find(m=>m.to===c&&m.type==='result');}
const view=(h,id)=>J(h,`MP.viewFor?MP.viewFor(${id}):null`);
function setupBids(h){
  const p=cmd(h,'B',{kind:'board',op:'post',spec:{side:'sell',r:'yiy',v:60,mode:'once',price:null}});
  const a=J(h,`Commerce.boardBid(A,1,{r:'ene',v:50})`);const c=cmd(h,'C',{kind:'board',op:'bid',id:1,offer:{r:'min',v:40}});return {p,a,c};}

test('M1 ilan + iki teklif; görünüm: rakip birbirinin teklifini görmez, ilan sahibi ikisini görür',()=>{
  const h=mpWorld();const {p,a,c}=setupBids(h);
  assert.equal(p.status,'ok',JSON.stringify(p));assert.equal(a.ok,true,JSON.stringify(a));assert.equal(c.status,'ok',JSON.stringify(c));
  const vB=J(h,'Commerce.boardView(B)'),vC=J(h,'Commerce.boardView(C)'),vA=J(h,'Commerce.boardView(A)');
  assert.equal(vB[0].bids.length,2);assert.deepEqual(vC[0].bids.map(b=>b.by),[3]);assert.deepEqual(vA[0].bids.map(b=>b.by),[0]);
  /* misafire giden host görünümü (mkt.board) yalnız izleyicinin bakışı */
  const mk=J(h,`(()=>{const out={};for(const [k,e] of [['B',B],['C',C],['X',X]]){const v=MP.viewFor(e);out[k]=v&&v.mkt?v.mkt.board||[]:null;}return out;})()`);
  assert.equal(mk.B[0].bids.length,2,'ilan sahibine giden görünüm');assert.deepEqual(mk.C[0].bids.map(b=>b.by),[3],'rakibe yalnız kendi teklifi');
  assert.equal(mk.X[0].bids.length,0,'üçüncü tarafa teklif gitmez');});

test('M2 karşı teklif → kabul → son onay; AI turu insan ilanını kabul etmez; yarışta tek kabul; cid tekrarı önbellekten',()=>{
  const h=mpWorld();setupBids(h);
  h.run('G.commerce.aiAt={};Commerce.aiTick();');assert.equal(J(h,'Commerce.boardGet(1).st'),'open','AI insan adına kabul etmez');
  const k=cmd(h,'B',{kind:'board',op:'counter',id:1,bid:2,offer:{r:'min',v:55}});assert.equal(k.status,'ok',JSON.stringify(k));
  const rev=J(h,'Commerce.boardGet(1).rev');const y=cmd(h,'C',{kind:'board',op:'reply',id:1,bid:2,answer:'accept',rev});assert.equal(y.status,'ok',JSON.stringify(y));
  assert.equal(J(h,'Commerce.boardGet(1).bids[1].st'),'agreed');
  const s0=J(h,'[B.res.yiy,C.res.yiy,C.res.min,B.res.min]');
  const acc=cmd(h,'B',{kind:'board',op:'accept',id:1,bid:2},'p59Bacc000001');assert.equal(acc.status,'ok',JSON.stringify(acc));
  h.sb.message=JSON.stringify({v:1,type:'cmd',seq:90,cid:'p59Bacc000001',cmd:{kind:'board',op:'accept',id:1,bid:2}});const n=h.sb.out.length;h.run(`MP.onMessage('B',message)`);
  const dup=h.sb.out.slice(n).map(([to,t])=>JSON.parse(t)).find(m=>m.type==='result');assert.equal(dup.dup,1,'aynı cid önbellekten');
  const second=cmd(h,'B',{kind:'board',op:'accept',id:1,bid:1});assert.notEqual(second.status,'ok','ikinci kabul (A teklifi) reddedilir');
  const again=cmd(h,'B',{kind:'board',op:'accept',id:1,bid:2});assert.notEqual(again.status,'ok','aynı teklif farklı cid ile ikinci kez kabul edilmez');
  assert.equal(J(h,'Commerce.state().contracts.filter(c=>c.borsa===1).length'),1,'tek sözleşme');
  assert.deepEqual(J(h,'[B.res.yiy,C.res.yiy,C.res.min,B.res.min]').slice(1,2),s0.slice(1,2),'imzada C\'ye yiyecek yazılmaz');
  h.run('sail(40)');const s1=J(h,'[B.res.yiy,C.res.yiy,C.res.min,B.res.min]');
  assert.equal(s1[1]-s0[1],60,'C varışta 60 yiyecek');assert.equal(s1[3]-s0[3],55,'B varışta karşı teklif kadar mineral');
  assert.deepEqual(J(h,'Commerce.boardGet(1).bids.map(b=>b.st)'),['closed','accepted']);});

test('M3 yetki: başkasının ilanını iptal / teklifini geri çekme yok; eski rev stale; sahte alan reddi',()=>{
  const h=mpWorld();setupBids(h);
  assert.notEqual(cmd(h,'C',{kind:'board',op:'cancel',id:1}).status,'ok');
  assert.notEqual(cmd(h,'B',{kind:'board',op:'withdraw',id:1,bid:2}).status,'ok');
  assert.notEqual(cmd(h,'C',{kind:'board',op:'accept',id:1,bid:2}).status,'ok','teklif veren kendi teklifini kabul edemez');
  const st=cmd(h,'B',{kind:'board',op:'accept',id:1,bid:2,rev:1});assert.notEqual(st.status,'ok');assert.match(JSON.stringify(st),/stale/);
  assert.notEqual(cmd(h,'C',{kind:'board',op:'bid',id:1,offer:{r:'min',v:40},by:0}).status,'ok','bilinmeyen alan');
  assert.equal(J(h,'Commerce.boardGet(1).st'),'open');});

test('M4 eski anlık market komutu reddedilir; hediye komutu yalnız konvoyla (varışta) teslim',()=>{
  const h=mpWorld();
  const m=cmd(h,'B',{kind:'market',sat:'min',al:'ene',amount:100});assert.notEqual(m.status,'ok');
  const c0=J(h,'C.res.ene'),g=cmd(h,'B',{kind:'gift',target:3,r:'ene',v:30});assert.equal(g.status,'ok',JSON.stringify(g));
  assert.equal(J(h,'C.res.ene'),c0,'hediye anlık yazılmaz');h.run('sail(40)');assert.equal(J(h,'C.res.ene')-c0,30,'varışta');});

test('M5 MP paketi → yeni host: defter birebir; kabul yeni host\'ta bir kez',()=>{
  const h=mpWorld();setupBids(h);const snap=J(h,'MP.snapshot()');assert.equal(snap.ok,true);
  const g=runtime({root:ROOT});g.run(fs.readFileSync(path.join(ROOT,'research/mp0/mp-core.js'),'utf8'));g.sb.pk=JSON.stringify(snap.pkg);
  const v=J(g,`(()=>{const p=JSON.parse(pk);const v=StarsMP.validatePackage(p);if(!v.ok)return v;StarsMP.loadWorld(p);return {ok:true};})()`);assert.equal(v.ok,true,JSON.stringify(v));
  assert.equal(g.run('JSON.stringify(G.market.board)'),h.run('JSON.stringify(G.market.board)'),'defter birebir');
  const r=J(g,'(()=>{const a=Commerce.boardAccept(G.emps[1],1,2),b=Commerce.boardAccept(G.emps[1],1,2);return {a:a.ok,b:b.ok,c:Commerce.state().contracts.filter(c=>c.borsa===1).length};})()');
  assert.deepEqual(r,{a:true,b:false,c:1});});

test('M6 eski bekleyen anlık normal mal teklifi host süpürmesinde geçersiz (gerekçe), kabul edilemez, stok aynı; Etki teklifi bekler',()=>{
  const h=mpWorld();
  h.run(`MP.dip.offers.push({id:MP.dip.next++,from:1,to:3,give:[{t:'res',r:'min',v:30}],want:[],born:G.day,expires:G.day+180,round:1,prev:null,status:'pending',why:'',by:1,cost:0});
    MP.dip.offers.push({id:MP.dip.next++,from:1,to:3,give:[{t:'res',r:'etk',v:10}],want:[],born:G.day,expires:G.day+180,round:1,prev:null,status:'pending',why:'',by:1,cost:0});`);
  const s0=J(h,'[B.res.min,C.res.min,B.res.etk,C.res.etk]');h.run('MP.publish()');
  const r=J(h,'MP.dip.offers.slice(-2).map(o=>({st:o.status,why:o.why}))');
  assert.equal(r[0].st,'invalid',JSON.stringify(r));assert.match(r[0].why,/anlık aktarılamaz/);assert.equal(r[1].st,'pending','Etki teklifi süpürülmez');
  const id=J(h,'MP.dip.offers.at(-2).id'),y=cmd(h,'C',{kind:'respond',id,accept:true});assert.notEqual(y&&y.status,'ok','geçersiz teklif kabul edilemez');
  assert.deepEqual(J(h,'[B.res.min,C.res.min,B.res.etk,C.res.etk]'),s0,'stok değişmez');});

console.log('GEÇEN: '+pass+' KALAN: '+fail);process.exitCode=fail?1:0;
