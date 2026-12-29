'use strict';
/* KÜLTÜR-V3-KALİTE.1A — MP (Node, gerçek mp-core + mirror + misafir dünyası): D0 ödeyen misafir kurucu, insan rızası, tek ödeme, yetkisiz / eski emir, gizlilik, paket. */
const assert=require('assert/strict'),fs=require('fs'),path=require('path'),crypto=require('crypto');const {runtime}=require('./helpers/runtime');
const ROOT=path.resolve(__dirname,'..');let pass=0,fail=0;
function test(n,fn){try{fn();pass++;console.log('✓ '+n);}catch(e){fail++;console.log('✗ '+n+' — '+String(e&&e.stack||e).slice(0,900));}}
const J=(h,x)=>JSON.parse(h.run('JSON.stringify('+x+')')),read=f=>fs.readFileSync(path.join(ROOT,'research',f),'utf8');
const h=runtime({root:ROOT});let n=0;h.sb.out=[];h.sb.rand=k=>crypto.createHash('sha256').update(String(n++)).digest('hex').slice(0,k*2);
for(const f of ['mp0/mp-core.js','mp6/mirror.js'])h.run(read(f));
/* B = 1 kurucu, C = 3 davetli insan, D = B'nin tek gönüllü AI tanıdığı; H (devlet 0) B ile temassız */
h.run(`var MP=StarsMP.createHost({roomId:'k1a',random:rand,send:(c,t)=>out.push([c,t]),kick(){},lobby:{generate(s){const {culture:_c,...d}=CFG;setupGame({...d,...s});G.autoSave=false;return {ok:true}}}});MP.installGuards();MP.setCapacity(4);
  var CFGR=MP.configure({size:'orta',aiCount:5,seed:22,culture:true});for(const [c,e]of [['B',1],['C',3]]){MP.onMessage(c,JSON.stringify({v:1,type:'hello',name:c}));MP.onMessage(c,JSON.stringify({v:1,type:'claim',empire:e}));MP.onMessage(c,JSON.stringify({v:1,type:'ready',value:true}));}
  if(!CFGR.ok||!MP.start().ok)throw Error('start');var seq={},B=G.emps[1],C=G.emps[3],D=G.emps.find(e=>e.ai&&!e.wild&&e.id>1&&RACES[e.race].dip>.1),O=G.emps.find(e=>e.ai&&!e.wild&&e!==D&&e.id>1);G.council=null;
  for(const a of G.emps){a.contact={};a.war={};a.ethics.mil=0;a.civics=[];a.res.etk=1000;for(const b of G.emps)a.rel[b.id]=0;}for(const x of [C,D])B.contact[x.id]=x.contact[1]=true;
  {const s=cultureState(B);s.k+=40;s.in+=40;}
  var mir=i=>StarsMirror.build(i,{cosmeticSeed:1,log:[],news:[]});`);
function cmd(c,x){const k=h.sb.out.length,s=h.run(`seq['${c}']=(seq['${c}']||0)+1`);h.sb.message=JSON.stringify({v:1,type:'cmd',seq:s,cid:'k1a'+c+String(s).padStart(6,'0'),cmd:x});h.run(`MP.onMessage('${c}',message)`);return h.sb.out.slice(k).map(([to,t])=>({to,...JSON.parse(t)})).find(m=>m.to===c&&m.type==='result');}
const err=r=>r.status==='ok'?'ok':(r.code||'')+(r.detail?.length?'|'+r.detail.join(' '):'');
const ret=(f,re)=>{const a=h.run('serialize()+RND_STATE'),r=f();assert.match(err(r),re);assert.notEqual(r.status,'ok');assert.equal(h.run('serialize()+RND_STATE')===a,true,'ret iz bıraktı: '+err(r));};
function guest(i){const g=runtime({root:ROOT});g.sb.S=h.run(`JSON.stringify(mir(${i}))`);g.run('var MP6Stars={S:{on:false,building:true}}');assert.equal(g.run('deserialize(S)'),true,JSON.stringify(g.run('saveLoadReject()')));g.run('MP6Stars.S={on:true}');return g;}
const no=b=>h.run(`councilCallNo(councilCallOf(${b})||{})`);   // KÜLTÜR-V3-KALİTE.1B: yanıt, gördüğü çağrının numarasını taşır
const I=J(h,'({d:D.id,o:O.id})');
test('KM1 · hak host\'ta: D0 ödenmeden kurma reddedilir; misafir D0 öder, benimseme sürerken hak açılır; insan davetsiz sayılmaz, misafir ekranı host kararını gösterir',()=>{
 ret(()=>cmd('B',{kind:'councilFound'}),/Kuruluş hakkı/);ret(()=>cmd('B',{kind:'councilInvite'}),/Kuruluş hakkı/);
 assert.equal(err(cmd('B',{kind:'culture',node:'D0',rev:h.run('cultureView(B).rev')})),'ok');assert.equal(h.run("cultureHas(B,'D0')"),false);ret(()=>cmd('B',{kind:'councilFound'}),/davet gönder/);
 const g=guest(1),q=J(g,'canFoundCouncil(G.p)');assert.deepEqual([q.ok,q.right,q.have,q.wait],[false,'kultur',1,1]);const t=g.run('UI.councilGateHtml(G.p,true)');assert.match(t,/Oyunculara davet gönder/);assert.match(t,/data-a="cncFound" disabled/);
 assert.equal(h.run('councilGate(G.p).right'),null,'hak yalnız ödeyen devlete');
});
test('KM2 · davet ve rıza: C çağrıyı görür ve yanıtlar; davetsiz, sahte ve bozuk yanıt iz bırakmaz; bedel kesilmez; geri çekme yanıtı durdurur',()=>{
 assert.equal(err(cmd('B',{kind:'councilInvite'})),'ok');ret(()=>cmd('B',{kind:'councilInvite'}),/zaten açık/);assert.equal(h.run('B.res.etk'),1000);
 ret(()=>cmd('B',{kind:'councilReply',by:1,no:no(1),accept:true}),/geçerli değil/);ret(()=>cmd('C',{kind:'councilReply',by:0,no:no(0),accept:true}),/geçerli değil/);for(const x of [{by:'1',no:no(1),accept:true},{by:1,no:no(1),accept:1},{by:1,no:no(1),accept:true,cost:0},{by:99,no:no(1),accept:true},{by:1,accept:true},{by:1,no:-1,accept:true}])ret(()=>cmd('C',{kind:'councilReply',...x}),/bad/);
 const g=guest(3);assert.equal(J(g,'councilInvitesFor(G.p).length'),1);assert.match(g.run('UI.councilInvitesHtml()'),/kurucu üyeliğe çağırıyor/);assert.equal(g.run('UI.instInviteRows().filter(r=>r.cnc!==undefined).length'),1);
 ret(()=>cmd('B',{kind:'councilFound'}),/gönüllü/);assert.equal(err(cmd('B',{kind:'councilInviteCancel'})),'ok');ret(()=>cmd('C',{kind:'councilReply',by:1,no:no(1),accept:true}),/geçerli değil/);assert.equal(guest(3).run('councilInvitesFor(G.p).length'),0);
 assert.equal(err(cmd('B',{kind:'councilInvite'})),'ok');assert.equal(err(cmd('C',{kind:'councilReply',by:1,no:no(1),accept:true})),'ok');ret(()=>cmd('C',{kind:'councilReply',by:1,no:no(1),accept:true}),/zaten kayıtlı/);
});
test('KM3 · gizlilik: çağrıyı yalnız kurucu ve davetli görür; davetli başkasının yanıtını görmez; ilişki, etik ve stok sayısı aynaya girmez',()=>{
 h.run(`councilCallOf(1).ans[0]=2`);const m=i=>J(h,`mir(${i})`);assert.equal(m(0).world.cncCalls.length,1);
 const c=m(3).world.cncCalls,p=J(h,`(()=>{const x=mir(3).world.cncCalls[0];return [x.by,x.ans];})()`);assert.equal(c.length,1);assert.deepEqual(p,[1,{0:1}]);const b=m(1).world.cncCalls[0];assert.equal(b.by,0);assert.equal(Object.keys(b.ans).length,2);
 const q=m(1).emps[0].mpCouncil;assert.deepEqual(Object.keys(q.cand[0]).sort(),['h','id','st','why']);h.run('delete councilCallOf(1).ans[0]');assert.equal(m(0).world.cncCalls,undefined);
});
test('KM4 · paket: açık çağrı ve yanıt yeni host\'ta sürer',()=>{
 const snap=J(h,'MP.snapshot()');assert.equal(snap.ok,true);const g=runtime({root:ROOT});g.run(read('mp0/mp-core.js'));g.sb.pk=JSON.stringify(snap.pkg);const r=J(g,"(()=>{const p=JSON.parse(pk),v=StarsMP.validatePackage(p);if(!v.ok)return v;const l=StarsMP.loadWorld(p);return {l,c:G.cncCalls};})()");assert.deepEqual(r.c,J(h,'G.cncCalls'),JSON.stringify(r).slice(0,300));
});
test('KM5 · kuruluş: B bir kez 350 Etki öder; üyeler yalnız B, C ve gönüllü AI; ikinci emir ve eski çağrı reddedilir; host üye yazılmaz ama haberi alır ve katılabilir',()=>{
 assert.equal(err(cmd('B',{kind:'councilFound'})),'ok');assert.equal(h.run('B.res.etk'),650);assert.deepEqual(J(h,'G.council.members.slice().sort()'),[1,3,I.d].sort());ret(()=>cmd('B',{kind:'councilFound'}),/zaten kurulmuş/);ret(()=>cmd('C',{kind:'councilReply',by:1,no:no(1),accept:false}),/geçerli değil/);
 assert.equal(h.run("G.news.records.some(r=>r.title==='Galaktik Konsey kuruldu')"),true);const g=guest(1);assert.equal(g.run('G.council.president===0&&G.p.mpCouncil===undefined&&councilExists()'),true);assert.equal(h.run('joinCouncil(G.p)'),true);
 ret(()=>cmd('B',{kind:'bill',key:'borsaKur',target:null}),/İlk oturum/);assert.match(J(g,'canProposeBill(G.p)').why||'',/İlk oturum/);
});
console.log('GEÇEN: '+pass+' KALAN: '+fail);process.exitCode=fail?1:0;
