'use strict';
/* FED-HARITA-TICARET-UX.0 (Paket 2) — hedefli Node kabulü.
   A32: federasyon savaş önerilerinin yeni adları yalnız metindir. Aynı senaryo K0 (STARS_CONTROL_ROOT, PR #113 f5bf7200)
   ve aday kökte koşar; adaydaki Save8'de yalnız bilinen etiket metinleri K0 karşılığına çevrilince bayt bayt eşit olmalı,
   RNG ve her adımın sonucu (ok/why/joined) aynı. Kapsam: oy, çoğunluk, ret, çekimser/süre sonu, öneren/başkan uygulaması,
   süresi dolmuş karar, yetkisiz uygulayıcı, yetkisiz sponsor, tekrar uygulama, bireysel savaş izni.
   STARS_CONTROL_ROOT yoksa eşitlik vakaları NOT RUN yazılır (PASS sayılmaz). */
const assert=require('node:assert/strict');
const fs=require('node:fs');
const path=require('node:path');
const {runtime}=require('./helpers/runtime');
const candidate=path.resolve(process.env.STARS_ROOT||path.join(__dirname,'..'));
const control=process.env.STARS_CONTROL_ROOT?path.resolve(process.env.STARS_CONTROL_ROOT):null;
let passed=0,failed=0,notRun=0;
function test(name,fn){try{fn();passed++;console.log('PASS '+name);}catch(e){failed++;console.log('FAIL '+name+' · '+(e&&e.stack||e).toString().split('\n').slice(0,3).join(' | '));}}
function skip(name,why){notRun++;console.log('NOT RUN '+name+' · '+why);}

const FIXTURE=`setupGame({...CFG,seed:22,size:'ulu',aiCount:9,pirates:false});G.autoSave=false;
  for(const e of G.emps){e.civics=[];e.res.etk=5000;for(const o of G.emps)if(e!==o){e.contact[o.id]=true;(e.intel||={})[o.id]=3;e.rel[o.id]=60;e.ally[o.id]=false;e.war[o.id]=false;(e.nap||{})[o.id]=0;}}
  G.council=null;
  const members=[0,1,2];
  var FX={id:++G.fedUid,name:'Sınama Birliği',type:'askeri',members,leader:0,founder:0,laws:{savasOnay:true},charter:fedDefaultCharter('askeri'),nextVote:G.day+900,vote:null,treasury:0,founded:G.day,typeSince:G.day,cohesion:100};
  for(const a of members)for(const b of members)if(a!==b)G.emps[a].ally[b]=true;
  G.feds.push(FX);fedNormalize(FX);fedRefreshRepresentation(FX,true);
  G.emps[1].war[4]=true;G.emps[4].war[1]=true;
  /* Ulaşım bu fazın konusu değil: iki kökte aynı sabit erişim (uygulama yolu, savaş ilanı ve yetki denetimi gerçek). */
  aiFedHelp=(e,o)=>e&&o?{ok:true,eta:30}:null;`;

/* Her adımın motor sonucu: metin dışı alanlar + why (gerekçe metinleri bu fazda değişmedi). */
const SCENARIO=`JSON.stringify((()=>{
  const out=[],pick=r=>r&&({ok:!!r.ok,why:r.why||null,pending:!!r.pending,joined:r.joined||null,blocked:(r.blocked||[]).map(b=>b.id)});
  const step=(k,r)=>out.push([k,pick(r)]);
  const tok=()=>FX.vote&&fedVoteToken(FX.vote);
  /* S1 ortak saldırı: öneren oyuncu, üç kafa, oyuncu evet → kabul → başkan uygular → tekrar uygulama reddedilir */
  step('newWar.open',proposeFedMotion(G.p,'newWar',{target:5}));
  if(FX.vote){FX.vote.yes=FX.vote.yes.filter(id=>id!==2);FX.vote.no=FX.vote.no.filter(id=>id!==2);FX.vote.yes.includes(1)||FX.vote.yes.push(1);FX.vote.no=FX.vote.no.filter(id=>id!==1);FX.vote.no.push(2);}
  step('newWar.yes',castFedVote(G.p,FX.id,tok(),true));
  const d1=Object.values(FX.decisions||{}).find(d=>d.kind==='newWar');
  step('newWar.ready',{ok:!!d1&&d1.state==='ready',why:d1?String(d1.expires-G.day):'yok'});
  step('newWar.unauthorized',d1&&executeFedDecision(G.emps[2],FX.id,d1.id));
  step('newWar.apply',d1&&executeFedDecision(G.p,FX.id,d1.id));
  step('newWar.repeat',d1&&executeFedDecision(G.p,FX.id,d1.id));
  step('newWar.wars',{ok:true,why:[0,1,2].map(id=>+!!G.emps[id].war[5]).join('')});
  /* S2 ret: hayır çoğunluğu */
  step('reject.open',proposeFedMotion(G.p,'newWar',{target:6}));
  if(FX.vote){FX.vote.yes=FX.vote.yes.filter(id=>id===0);FX.vote.no=[1,2];}
  step('reject.yes',castFedVote(G.p,FX.id,tok(),true));
  step('reject.last',{ok:!!FX.lastVote?.passed,why:FX.lastVote?.why||null});
  /* S3 mevcut savaşa katılım: oyuncu çekimser kalır, süre dolunca çözülür */
  G.day+=200;
  G.emps[7].war[4]=true;G.emps[4].war[7]=true;
  step('join.badSponsor',canFedMotion(G.p,'joinWar',{target:4,sponsor:7}));
  step('join.noWar',canFedMotion(G.p,'joinWar',{target:3,sponsor:2}));
  step('join.open',proposeFedMotion(G.p,'joinWar',{target:4,sponsor:1}));
  if(FX.vote){FX.vote.yes=[1];FX.vote.no=[];}
  step('join.early',finishFedVote(FX));
  G.day=FX.vote?FX.vote.expires+1:G.day;
  step('join.expired',finishFedVote(FX));
  step('join.last',{ok:!!FX.lastVote?.passed,why:(FX.lastVote?.why||'')+' / '+FX.lastVote?.abstain});
  G.day+=200;
  step('join2.open',proposeFedMotion(G.p,'joinWar',{target:4,sponsor:1}));
  if(FX.vote){FX.vote.yes=[1,2];FX.vote.no=[];}
  step('join2.yes',castFedVote(G.p,FX.id,tok(),true));
  const d2=Object.values(FX.decisions||{}).find(d=>d.kind==='joinWar'&&d.state==='ready');
  /* S4 süresi dolmuş karar */
  if(d2){const day=G.day;G.day=d2.expires+1;step('join.stale',executeFedDecision(G.p,FX.id,d2.id));G.day=day;}
  else step('join.stale',{ok:false,why:'karar yok'});
  step('join.apply',d2&&executeFedDecision(G.p,FX.id,d2.id));
  step('join.repeat',d2&&executeFedDecision(G.p,FX.id,d2.id));
  step('join.wars',{ok:true,why:[0,1,2].map(id=>+!!G.emps[id].war[4]).join('')});
  /* S5 yetkisiz sponsor (üye olmayan devletin savaşı) ve hedefsiz katılım */

  /* S6 bireysel savaş izni: yalnız öneren için geçici izin */
  G.day+=200;
  step('permit.open',proposeFedWar(G.p,G.emps[8]));
  if(FX.vote&&FX.vote.kind==='war'){FX.vote.yes=[1,2].filter(id=>FX.vote.eligible.includes(id));FX.vote.no=[];step('permit.yes',castFedVote(G.p,FX.id,tok(),true));}
  else step('permit.yes',{ok:false,why:'pusula yok'});
  step('permit.allowed',{ok:true,why:[0,1,2].map(id=>+!!fedWarAllowed(G.emps[id],G.emps[8])).join('')});
  return {out,rng:RND_STATE};
})())`;

/* Adaydaki bilinçli metin değişikliklerini K0 karşılığına çevirir (yalnız beklenen UI/kayıt metinleri). */
const TEXT_MAP=[
  ['Ortak Saldırı','Ortak Savaş İzni'],['Mevcut Savaşa Katılım','Mevcut Savaşa Katılma'],['Bireysel Savaş İzni','Savaş İzni'],
];
function normalize(save){let s=save;for(const [a,b] of TEXT_MAP)s=s.split(a).join(b);return s;}
function run(root){
  const h=runtime({root});
  h.run(FIXTURE);
  const result=JSON.parse(h.run(SCENARIO));
  return {...result,save:h.run('serialize()'),h};
}

const cand=run(candidate);
console.log('  aday adımları: '+JSON.stringify(cand.out));

test('A32 senaryo motor yolunu gerçekten kullanır (kabul, uygulama, ret, süre sonu, izin)',()=>{
  const m=Object.fromEntries(cand.out);
  assert.equal(m['newWar.open'].ok,true);assert.equal(m['newWar.ready'].ok,true);assert.equal(m['newWar.ready'].why,'180');
  assert.equal(m['newWar.unauthorized'].ok,false);assert.equal(m['newWar.apply'].ok,true);assert.deepEqual(m['newWar.apply'].joined,[0,1]);assert.equal(m['newWar.repeat'].ok,false);
  assert.equal(m['newWar.wars'].why,'110');
  assert.equal(m['reject.last'].ok,false);
  assert.equal(m['join.early'].pending,true);assert.equal(m['join.last'].ok,false);assert.equal(m['join.stale'].ok,false);assert.match(m['join.stale'].why,/yetkisi geçerli değil/);
  assert.equal(m['join.apply'].ok,true);assert.deepEqual([...m['join.apply'].joined].sort(),[0,2]);assert.equal(m['join.repeat'].ok,false);assert.equal(m['join.wars'].why,'111');
  assert.equal(m['permit.allowed'].why,'100');
  assert.equal(m['join.badSponsor'].ok,false);assert.match(m['join.badSponsor'].why,/desteklenen üye/);assert.equal(m['join.noWar'].ok,false);
});

if(!control){skip('A32 K0 ile kural/Save8/RNG eşitliği','STARS_CONTROL_ROOT verilmedi');}
else{
  const base=run(control);
  test('A32 K0 ile her adımın sonucu ve RNG aynı',()=>{
    assert.deepEqual(cand.out,base.out);assert.equal(cand.rng,base.rng);
  });
  test('A32 Save8 yalnız bilinen etiket metinlerinde ayrışır',()=>{
    const diff=cand.save!==base.save;
    assert.equal(normalize(cand.save),base.save);
    console.log('  ham Save8 farklı: '+diff+' · uzunluk '+cand.save.length+' / '+base.save.length);
  });
}

test('A32 görünen adlar: ortak saldırı, ortak savaşı başlat, mevcut savaşa katılım, bireysel izin ayrı',()=>{
  const h=runtime({root:candidate});
  h.run(FIXTURE);
  const r=JSON.parse(h.run(`JSON.stringify((()=>{
    FX.leader=1;window.innerWidth=844;window.innerHeight=390;
    FX.decisions={x1:{id:'x1',kind:'newWar',sponsor:0,target:5,by:0,approved:[0,1],expires:G.day+30,state:'ready'},
      x2:{id:'x2',kind:'joinWar',sponsor:1,target:4,by:2,approved:[1],expires:G.day+30,state:'ready'},
      x3:{id:'x3',kind:'joinWar',sponsor:1,target:4,by:1,approved:[1],expires:G.day-1,state:'ready'},
      x4:{id:'x4',kind:'joinWar',externalWar:{fed:9},sponsor:3,target:4,by:1,approved:[1],expires:G.day+30,state:'ready'}};
    const mil=UI.fedGovernance(FX,'military');
    UI.openFed();UI.fedTab='military';UI.openFed();
    const pane=document.getElementById('diploPane').innerHTML;
    const pending=UI.fedPendingItems(FX).map(x=>x.text+' | '+x.btn);
    return {mil,pane,pending,labels:{nw:FED_MOTIONS.newWar.n,jw:FED_MOTIONS.joinWar.n,war:fedVoteLaw({kind:'war'}).n,agenda:fedAgendaLabel({kind:'war',options:{}})},
      ext:fedDecisionLabel(FX.decisions.x4).n,fw:fedDecisionLabel({kind:'fedWar'}).act};
  })())`));
  assert.equal(r.labels.nw,'Ortak Saldırı');assert.equal(r.labels.jw,'Mevcut Savaşa Katılım');
  assert.equal(r.labels.war,'Bireysel Savaş İzni');assert.equal(r.labels.agenda,'Bireysel Savaş İzni');
  assert.ok(!/Ortak savaş izni/i.test(r.pane),'eski yanıltıcı ad kaldı');
  assert.match(r.mil,/data-x="newWar:\d+"[^>]*>Ortak saldırı öner</);
  assert.match(r.mil,/data-x="joinWar:4:1"[^>]*>Mevcut savaşa katılım öner · /);
  assert.match(r.mil,/data-a="fedExecute" data-x="\d+:x1" >ORTAK SAVAŞI BAŞLAT</);
  assert.match(r.mil,/data-a="fedExecute" data-x="\d+:x2" disabled data-help-reason="Başkan veya yetkili önerici gerekli">MEVCUT SAVAŞA KATIL</);
  assert.match(r.mil,/data-x="\d+:x3" disabled data-help-reason="Karar süresi doldu"/);
  assert.match(r.mil,/Öneren: Sen · Evet veren katılımcılar: Sen, /);assert.match(r.mil,/data-x="\d+:x1" >ORTAK SAVAŞI BAŞLAT/);
  assert.equal(r.ext,'Dış federasyon savaş desteği kararı');assert.equal(r.fw,'FEDERASYONA KARŞI SAVAŞI BAŞLAT');
  assert.match(r.pane,/data-a="fedWarRequest"[^>]*>BİREYSEL İZİN ÖNER</);
  assert.match(r.pane,/Savaş izni önerileri · bireysel, yalnız öneren/);
  assert.ok(r.pending.some(x=>/Ortak saldırı kararı .* \| ORTAK SAVAŞI BAŞLAT$/.test(x)),r.pending.join(' / '));
});

test('A32 oy kartı, gündem ve arşiv aynı adları kullanır; karar kimliği değişmez',()=>{
  const h=runtime({root:candidate});
  h.run(FIXTURE);
  const r=JSON.parse(h.run(`JSON.stringify((()=>{
    const open=proposeFedMotion(G.p,'newWar',{target:5});
    const v=FX.vote,ctx=UI.fedAgendaContext(v),sub=UI.fedVoteSub(FX);
    DiplomaticInbox.sync&&DiplomaticInbox.sync();
    const rec=DiplomaticInbox.state().records.find(n=>n.kind==='fedvote');
    FX.vote.yes=[1,2];FX.vote.no=[];castFedVote(G.p,FX.id,fedVoteToken(FX.vote),true);
    const d=Object.values(FX.decisions).find(x=>x.kind==='newWar');
    DiplomaticInbox.sync&&DiplomaticInbox.sync();
    const dec=DiplomaticInbox.state().records.find(n=>n.kind==='decision');
    const arch=dec?ArchiveUI.decisionContext(dec,FX):'';
    return {open:open.ok,ctx,sub,rec:rec&&rec.note?.sub||rec?.sub||null,decKey:dec&&dec.key,decTitle:dec&&(dec.note?.title||dec.title),decSub:dec&&(dec.note?.sub||dec.sub),arch,id:d&&d.id};
  })())`));
  assert.equal(r.open,true);
  assert.match(r.ctx,/Ortak saldırı kararı hazırlanır; onay tek başına savaş başlatmaz\. Karar 180 gün geçerlidir/);
  assert.match(r.sub,/^Ortak Saldırı — /);
  assert.equal(r.decKey,'decision:'+1+':'+r.id);
  assert.match(String(r.decTitle),/^Ortak saldırı kararı — Sınama Birliği/);
  assert.ok(!/newWar/.test(String(r.decSub)),'ham karar türü kullanıcıya gösteriliyor: '+r.decSub);
  assert.match(r.arch,/Kabul: Ortak saldırı kararı şimdi uygulanır\. Uygulandığında öneren hedefe savaş ilan eder/);
});

/* ── A35: uzun basma / klavye yardımı — envanter, kanonik maliyet, pasif neden, sızıntı ve yazmama ── */
const A35=`JSON.stringify((()=>{
  FX.laws.filo=true;FX.fund={ala:4000,ene:4000};G.p.res.ala=900;G.p.res.ene=2000;
  const hidden=G.emps[8];G.p.contact[8]=false;
  FX.decisions={h1:{id:'h1',kind:'newWar',sponsor:0,target:8,by:0,approved:[0,1],expires:G.day+40,state:'ready'},
    h2:{id:'h2',kind:'joinWar',sponsor:1,target:4,by:1,approved:[1],expires:G.day-1,state:'ready'}};
  let rows=[];
  const scan=(where,html)=>{for(const m of html.matchAll(/<button\\b[^>]*>([\\s\\S]*?)<\\/button>/g)){const tag=m[0],a=(tag.match(/data-a="([^"]+)"/)||[])[1];if(!a)continue;
    rows.push({where,a,x:(tag.match(/data-x="([^"]+)"/)||[])[1]||'',dis:/\\sdisabled(?=[\\s>])/.test(tag),aria:/aria-disabled="true"/.test(tag),
      reason:(tag.match(/data-help-reason="([^"]*)"/)||[])[1]||null,help:(tag.match(/data-fed-help="([^"]*)"/)||[])[1]||null,desc:(tag.match(/aria-description="([^"]*)"/)||[])[1]||null});}};
  /* ilk çizim mevcut panel önbelleklerini ısıtır; yazmama ölçümü ikinci tam çizim + ipucu çevresinde */
  let before=null;
  for(let pass=0;pass<2;pass++){rows=[];if(pass===1)before=serialize()+'|'+RND_STATE;
  for(const t of ['general','members','votes','laws','military','manage']){UI.openFed();UI.fedTab=t;UI.openFed();scan('fed:'+t,document.getElementById('diploPane').innerHTML);}
  scan('fedOrder',UI.fedOrderHtml(G.sys[G.p.home]));
  scan('coal',WarCoal.fedRows([{id:7,name:'Dış Birlik',ok:true,why:''},{id:8,name:'Dolu Birlik',ok:false,why:'Federasyon gündemi dolu'}],'coalFedInvite',null));
  scan('wc',WarCoal.fedRows([{id:7,name:'Dış Birlik',ok:false,why:'Yeni davet için bekleme süresi'}],'warCenterAskFed',4));
  UI.act('diploPick','5');UI.act('diploNav','relation');scan('diplo',document.getElementById('diploPane').innerHTML.replace(/[\\s\\S]*?(<button[^>]*data-a="war"[\\s\\S]*)/,'$1'));}
  /* gerçek DOM düğmesinde showFedHelp: yalnız ipucu metni değişir */
  UI.openFed();UI.fedTab='manage';UI.openFed();const row=rows.find(r=>r.a==='fedMotion'&&r.x.startsWith('charter:ballot:')),btn=row&&{isConnected:true,dataset:{fedHelp:row.help.replace(/&quot;/g,'"').replace(/&amp;/g,'&')}};UI.showFedHelp(btn);
  const tip=document.getElementById('fedHoldHelp'),shown=tip&&!tip.hidden?tip.textContent:null;UI.showFedHelp(null);
  const after=serialize()+'|'+RND_STATE;
  return {rows,same:before===after,shown,btnHelp:btn&&btn.dataset.fedHelp,hidden:hidden.name,
    canon:{motions:Object.fromEntries(Object.entries(FED_MOTIONS).map(([k,v])=>[k,v.c])),ballots:Object.fromEntries(Object.entries(FED_BALLOTS).map(([k,v])=>[k,v.d])),
      types:Object.fromEntries(Object.entries(FED_TYPES).map(([k,v])=>[k,v.d])),ship:Object.fromEntries(FED_FLEET.classes.map(k=>[k,fedShipCost(k).ala])),grant:[GRANT_ALA,GRANT_ENE],
      laws:Object.fromEntries(Object.keys({...FED_LAWS,...FED_INNER_LAWS}).map(k=>[k,[fedLawCost(k,false),fedLawCost(k,true)]]))}};
})())`;
let a35=null;
try{const h=runtime({root:candidate});h.run(FIXTURE);a35=JSON.parse(h.run(A35));}catch(e){a35={error:String(e&&e.stack||e)};}
test('A35 federasyon yüzeylerindeki her etkileşimli düğmenin özel yardımı var (genel metin yok)',()=>{
  assert.ok(!a35.error,a35.error);
  const fed=a35.rows.filter(r=>r.where!=='diplo'||['war','fedWarRequest'].includes(r.a));
  assert.ok(fed.length>=40,'envanter küçük: '+fed.length);
  const bad=fed.filter(r=>!r.help||!r.desc||r.help!==r.desc||/Bu düğme seçilen federasyon işlemini/.test(r.help));
  assert.deepEqual(bad.map(r=>r.where+':'+r.a+':'+r.x),[]);
  for(const need of ['fed:general:fedGrant','fed:military:jointChooseTarget','fed:military:fedExecute','fed:manage:fedMotion','fedOrder:fedShip','coal:coalFedInvite','wc:warCenterAskFed','diplo:war','diplo:fedWarRequest'])
    assert.ok(fed.some(r=>(r.where+':'+r.a).startsWith(need)),'envanterde yok: '+need);
});
test('A35 pasif seçenek: disabled yerine aria-disabled ve gerçek engel nedeni yardımda',()=>{
  const pas=a35.rows.filter(r=>r.aria);
  assert.ok(pas.length>=4,'pasif örnek az');
  assert.deepEqual(a35.rows.filter(r=>r.help&&r.dis).map(r=>r.a),[],'yardımlı düğme hâlâ yerel disabled');
  for(const r of pas){assert.match(r.help,/Kullanılamıyor/);if(r.reason)assert.ok(r.help.endsWith(r.reason.replace(/&quot;/g,'"'))||r.help.includes(r.reason),r.a+' nedeni yok');}
  assert.ok(pas.some(r=>r.a==='coalFedInvite'&&/Federasyon gündemi dolu/.test(r.help)));
  assert.ok(pas.some(r=>r.a==='warCenterAskFed'&&/Yeni davet için bekleme süresi/.test(r.help)));
  assert.ok(pas.some(r=>r.a==='fedExecute'&&/Karar süresi doldu/.test(r.help)));
});
test('A35 maliyet ve şartlar kanonik kaynaktan (Etki, ortak filo, hibe, temsil, reform)',()=>{
  const C=a35.canon,find=(a,re)=>a35.rows.filter(r=>r.a===a&&re.test(r.x));
  for(const r of find('fedMotion',/^(admit|expel|elect|charter|reform):/)){const k=r.x.split(':')[0];assert.match(r.help,new RegExp('bedeli '+C.motions[k]+' Etki'),r.x);}
  for(const [k,c] of Object.entries({admit:60,expel:80,elect:50,charter:100,reform:150}))assert.equal(C.motions[k],c,'kanonik Etki bedeli değişmiş: '+k);
  for(const r of find('fedMotion',/^charter:ballot:/)){const v=r.x.split(':')[2];assert.ok(r.help.includes(C.ballots[v]),'temsil açıklaması kanonik değil: '+v);assert.match(r.help,/%75/);}
  for(const r of find('fedMotion',/^reform:/))assert.ok(r.help.includes(C.types[r.x.split(':')[1]]),r.x);
  for(const r of find('fedShip',/./)){const k=r.x.split(':')[1];assert.match(r.help,new RegExp('Bedel '+C.ship[k]+' alaşım ortak fondan'));assert.match(r.help,/üye × 4 gemi/);}
  const g=a35.rows.find(r=>r.a==='fedGrant');assert.match(g.help,new RegExp(C.grant[0]+' alaşım ve '+C.grant[1]+' enerji'));
  for(const r of a35.rows.filter(r=>r.a==='fedLawPropose'||r.a==='fedLawRepeal'))assert.match(r.help,new RegExp('bedeli '+C.laws[r.x][r.a==='fedLawRepeal'?1:0]+' Etki'),r.x);
  for(const r of a35.rows.filter(r=>r.a==='coalFedInvite'||r.a==='warCenterAskFed'))assert.match(r.help,/bedel yok.*oy kullanamazsın.*başkanı uygular.*180 gün/);
  assert.match(a35.rows.find(r=>r.where==='diplo'&&r.a==='war').help,/Savaş kilidi: .*Savaş Onayı/);
});
test('A35 yardım dünyaya yazmaz, gerçek ipucunda aynı metin, temassız hedefin adı sızmaz',()=>{
  assert.equal(a35.same,true,'Save8/RNG değişti');
  assert.ok(a35.shown&&a35.shown===a35.btnHelp.replace(/&quot;/g,'"').replace(/&amp;/g,'&'),'ipucu metni farklı');
  assert.ok(!a35.rows.some(r=>r.help&&r.help.includes(a35.hidden)),'temassız devlet adı yardımda');
});
console.log(`GEÇEN: ${passed} KALAN: ${failed}${notRun?' NOT RUN: '+notRun:''}`);
process.exitCode=failed?1:0;
