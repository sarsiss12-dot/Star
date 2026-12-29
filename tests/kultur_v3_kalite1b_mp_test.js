'use strict';
/* KÜLTÜR-V3-KALİTE.1B — MP (Node, gerçek mp-core + mirror + misafir dünyası): eski davet yanıtı, süresi dolan davet, AI kültür kararının host'ta kalması ve gizliliği. */
const assert=require('assert/strict'),fs=require('fs'),path=require('path'),crypto=require('crypto');const {runtime}=require('./helpers/runtime');
const ROOT=path.resolve(__dirname,'..');let pass=0,fail=0;
function test(n,fn){try{fn();pass++;console.log('✓ '+n);}catch(e){fail++;console.log('✗ '+n+' — '+String(e&&e.stack||e).slice(0,900));}}
const J=(h,x)=>JSON.parse(h.run('JSON.stringify('+x+')')),read=f=>fs.readFileSync(path.join(ROOT,'research',f),'utf8');
const h=runtime({root:ROOT});let n=0;h.sb.out=[];h.sb.rand=k=>crypto.createHash('sha256').update(String(n++)).digest('hex').slice(0,k*2);
for(const f of ['mp0/mp-core.js','mp6/mirror.js'])h.run(read(f));
/* B = 1 kurucu, C = 3 davetli insan, D = B'nin tek gönüllü AI tanıdığı; H (devlet 0) B ile temassız */
h.run(`var MP=StarsMP.createHost({roomId:'k1b',random:rand,send:(c,t)=>out.push([c,t]),kick(){},lobby:{generate(s){const {culture:_c,...d}=CFG;setupGame({...d,...s});G.autoSave=false;return {ok:true}}}});MP.installGuards();MP.setCapacity(4);
  var CFGR=MP.configure({size:'orta',aiCount:5,seed:22,culture:true});for(const [c,e]of [['B',1],['C',3]]){MP.onMessage(c,JSON.stringify({v:1,type:'hello',name:c}));MP.onMessage(c,JSON.stringify({v:1,type:'claim',empire:e}));MP.onMessage(c,JSON.stringify({v:1,type:'ready',value:true}));}
  if(!CFGR.ok||!MP.start().ok)throw Error('start');var seq={},B=G.emps[1],C=G.emps[3],D=G.emps.find(e=>e.ai&&!e.wild&&e.id>1&&RACES[e.race].dip>.1),O=G.emps.find(e=>e.ai&&!e.wild&&e!==D&&e.id>1);G.council=null;
  for(const a of G.emps){a.contact={};a.war={};a.ethics.mil=0;a.civics=[];a.res.etk=1000;for(const b of G.emps)a.rel[b.id]=0;}for(const x of [C,D])B.contact[x.id]=x.contact[1]=true;
  {const s=cultureState(B);s.k+=40;s.in+=40;}
  var mir=i=>StarsMirror.build(i,{cosmeticSeed:1,log:[],news:[]});`);
function cmd(c,x){const k=h.sb.out.length,s=h.run(`seq['${c}']=(seq['${c}']||0)+1`);h.sb.message=JSON.stringify({v:1,type:'cmd',seq:s,cid:'k1b'+c+String(s).padStart(6,'0'),cmd:x});h.run(`MP.onMessage('${c}',message)`);return h.sb.out.slice(k).map(([to,t])=>({to,...JSON.parse(t)})).find(m=>m.to===c&&m.type==='result');}
const err=r=>r.status==='ok'?'ok':(r.code||'')+(r.detail?.length?'|'+r.detail.join(' '):'');
const ret=(f,re)=>{const a=h.run('serialize()+RND_STATE'),r=f();assert.match(err(r),re);assert.notEqual(r.status,'ok');assert.equal(h.run('serialize()+RND_STATE')===a,true,'ret iz bıraktı: '+err(r));};
function guest(i){const g=runtime({root:ROOT});g.sb.S=h.run(`JSON.stringify(mir(${i}))`);g.run('var MP6Stars={S:{on:false,building:true}}');assert.equal(g.run('deserialize(S)'),true,JSON.stringify(g.run('saveLoadReject()')));g.run('MP6Stars.S={on:true}');return g;}
const no=b=>h.run(`councilCallNo(councilCallOf(${b})||{})`);   // KÜLTÜR-V3-KALİTE.1B: yanıt, gördüğü çağrının numarasını taşır
const I=J(h,'({d:D.id,o:O.id})');
test('BM1 · eski yanıt: geri çekilip aynı gün yeniden açılan davete yoldaki eski kabul yazılmaz; numarasız emir biçimce reddedilir; güncel numara çalışır; aynada numara vardır',()=>{
 assert.equal(err(cmd('B',{kind:'culture',node:'D0',rev:h.run('cultureView(B).rev')})),'ok');assert.equal(err(cmd('B',{kind:'councilInvite'})),'ok');const eski=no(1);assert.ok(eski>0);assert.equal(guest(3).run('councilInvitesFor(G.p)[0].n'),eski);
 assert.equal(err(cmd('B',{kind:'councilInviteCancel'})),'ok');assert.equal(err(cmd('B',{kind:'councilInvite'})),'ok');assert.ok(no(1)>eski);
 ret(()=>cmd('C',{kind:'councilReply',by:1,no:eski,accept:true}),/yenilendi/);ret(()=>cmd('C',{kind:'councilReply',by:1,accept:true}),/bad/);assert.equal(h.run('councilCallOf(1).ans[3]'),0);
 const g=guest(3);assert.match(g.run('UI.councilInvitesHtml()'),new RegExp('data-x="1:'+no(1)+':y"'),'kart kurucuyu ve güncel numarayı taşır');assert.equal(g.run('UI.instInviteRows().find(r=>r.cnc!==undefined).cno'),no(1));
 assert.equal(err(cmd('C',{kind:'councilReply',by:1,no:no(1),accept:true})),'ok');assert.equal(h.run('councilGate(B).ok'),true);
});
test('BM2 · süre: davet dolunca kabul sayılmaz, misafir kuramaz ve davet aynadan düşer; yenilenen davet yeni yanıt ister',()=>{
 h.run('var gun=G.day;G.day=councilCallOf(1).until+1');ret(()=>cmd('B',{kind:'councilFound'}),/gönüllü|davet/);ret(()=>cmd('C',{kind:'councilReply',by:1,no:no(1),accept:false}),/geçerli değil/);assert.equal(h.run('(mir(3).world.cncCalls||[]).length'),0);
 const n=no(1);assert.equal(err(cmd('B',{kind:'councilInvite'})),'ok');assert.ok(no(1)>n);assert.equal(h.run('councilGate(B).ok'),false);assert.equal(err(cmd('C',{kind:'councilReply',by:1,no:no(1),accept:true})),'ok');assert.equal(h.run('councilGate(B).ok'),true);
});
test('BM3 · yetki: AI kültür turu yalnız host dünyasında AI devletine işler; insan devletleri (host ve uzak) ile misafir aynası değişmez; AI\'nın yolu ve puanı aynaya girmez',()=>{
 h.run(`for(const e of G.emps)if(!e.wild&&!e.crisisSide){const s=cultureState(e);s.k+=300;s.in+=300;}`);const q="JSON.stringify([0,1,3].map(i=>G.emps[i].culture))",a=h.run(q);h.run('for(const i of [0,1,3])aiCultureTurn(G.emps[i])');assert.equal(h.run(q),a);
 h.run('for(const e of G.emps)if(e.ai)aiCultureTurn(e)');const id=h.run('G.emps.find(e=>e.ai&&e.culture?.jobs.length).id');assert.ok(id>1);
 const g=guest(1),s=g.run('serialize()+RND_STATE');g.run('for(const e of G.emps)aiCultureTurn(e)');assert.equal(g.run('serialize()+RND_STATE')===s,true,'misafir aynası simülasyon yürütmez');assert.equal(J(g,'G.emps.filter(e=>e!==G.p&&e.culture&&(e.culture.done.length||e.culture.jobs.length||e.culture.k)).length'),0);
});
test('BM4 · paket: AI seçimleri ve çağrı numarası yeni host\'ta aynen sürer',()=>{
 const snap=J(h,'MP.snapshot()');assert.equal(snap.ok,true);const g=runtime({root:ROOT});g.run(read('mp0/mp-core.js'));g.sb.pk=JSON.stringify(snap.pkg);const r=J(g,"(()=>{const p=JSON.parse(pk),v=StarsMP.validatePackage(p);if(!v.ok)return v;StarsMP.loadWorld(p);return {c:G.cncCalls,k:G.emps.map(e=>e.culture||null)};})()");
 assert.deepEqual(r,J(h,'({c:G.cncCalls,k:G.emps.map(e=>e.culture||null)})'));
});
console.log('GEÇEN: '+pass+' KALAN: '+fail);process.exitCode=fail?1:0;
