'use strict';
const assert=require('node:assert/strict');
const {runtime}=require('./helpers/runtime');
const root=process.env.STARS_SDF_ROOT;
const world=()=>{
  const h=runtime({root});
  h.run(`setupGame({...CFG,seed:947506836,size:'ulu',aiCount:9,pirates:false});
    G.day=9268.701939996945;G.year=2235;G.month=9;G.autoSave=false;
    var SDF_A=G.p,SDF_T=G.emps[1],SDF_M=G.emps[2],SDF_X=G.emps[3];
    for(const e of G.emps){e.civics=[];e.res.etk=5000;for(const o of G.emps)if(e!==o){e.contact[o.id]=true;e.rel[o.id]=60;e.ally[o.id]=false;e.war[o.id]=false;}}
    SDF_T.mizac='izolasyonist';
    const sdfDeal=(from,to,items=[],want=[])=>({from:from.id,to:to.id,give:items,want,born:G.day,expires:G.day+30});
    const sdfAssert=(ok,msg)=>{if(!ok)throw Error(msg);};`);
  return h;
};
let passed=0,failed=0;
function test(name,fn){try{fn(world());passed++;console.log('PASS '+name);}catch(e){failed++;console.log('FAIL '+name+' · '+e.message);}}
test('Arındırıcı hedefle ambargo sürer; üçüncü tarafın gerçek cephe desteği uygulanır',h=>{
  const r=JSON.parse(h.run(`JSON.stringify((()=>{
    const p=isPurifier(SDF_T),n=dealQuote(sdfDeal(SDF_A,SDF_T,[{t:'res',r:'etk',v:10}])).ok;
    const start=declareWar(SDF_A,SDF_T),front=warLedgerFind(SDF_A.id,SDF_T.id)?.id;
    const d=sdfDeal(SDF_A,SDF_M,[],[{t:'warJoin',front,target:SDF_T.id}]);
    const q=dealQuote(d),applied=q.ok&&executeDeal(q.norm);
    return {p,n,start,quote:q.ok,reasons:q.reasons,applied,side:!!SDF_M.war[SDF_T.id],again:executeDeal(d)};
  })())`));
  console.log('  '+JSON.stringify(r));
  assert.equal(r.p,true);assert.equal(r.n,false);assert.equal(r.start,true);
  assert.equal(r.applied,true);assert.equal(r.side,true);assert.equal(r.again,false);
});
test('Gölge, Evrensel Barış, saldırmazlık ve Konsey ayrı savaş engelleridir',h=>{
  const r=JSON.parse(h.run(`JSON.stringify((()=>{
    const invite={draft:true,target:SDF_T.id};
    SDF_M.civics=['golge_kons'];const shadow=warSupportGate(SDF_M,SDF_A,invite);
    CIVICS.__sdfPeace={flag:'universal'};SDF_M.civics=['__sdfPeace'];const universal=warSupportGate(SDF_M,SDF_A,invite);
    SDF_M.civics=[];(SDF_M.nap||={})[SDF_T.id]=G.day+60;const nap=warSupportGate(SDF_M,SDF_A,invite);
    delete SDF_M.nap[SDF_T.id];
    G.council={members:[SDF_M.id],targeted:{savasYasak:SDF_T.id}};
    const council=warSupportGate(SDF_M,SDF_A,invite);
    return {shadow,universal,nap,council};
  })())`));
  console.log('  '+JSON.stringify(r));
  assert.match(r.shadow.why,/doktrin/i);assert.match(r.universal.why,/Evrensel Barış/);
  assert.match(r.nap.why,/saldırmazlık/i);assert.match(r.council.why,/Konsey/i);
});
test('Rota durumları savaş sonrasındaki gerçek geçişle eşleşir ve önizleme saftır',h=>{
  const r=JSON.parse(h.run(`JSON.stringify((()=>{
    const [a,x,t]=G.sys;G.sys.forEach(s=>s.lanes=[]);a.lanes=[x.id];x.lanes=[a.id,t.id];t.lanes=[x.id];
    a.owner=SDF_M.id;x.owner=SDF_X.id;t.owner=SDF_T.id;
    [a,x,t].forEach(s=>{s.seen=[SDF_M.id];if(s.built)delete s.built.kapi;});
    const f=newFleet(SDF_M,a.id,[{c:'kor'}]);G.fleets=[f];
    const before=serialize(),rng=RND_STATE;
    const state=()=>warPure(()=>warSupportRouteState(SDF_M,SDF_T,SDF_A));
    const blocked=state(),pure=before===serialize()&&rng===RND_STATE;
    (SDF_X.passage||={})[SDF_M.id]=true;const withPermit=state();
    const beforePath=findPathAllowed(SDF_M,f,a.id,t.id);
    x.seen=[];const unseen=state();x.seen=[SDF_M.id];x.lanes=[a.id];const isolated=state();x.lanes=[a.id,t.id];
    const auth=G._warAuth;warAuthorize(SDF_M,SDF_T,{n:'Sınama bildirimi'});const war=declareWar(SDF_M,SDF_T);warAuthClear();
    return {blocked,pure,withPermit,beforePath,unseen,isolated,auth,war,afterPath:findPathAllowed(SDF_M,f,a.id,t.id)};
  })())`));
  console.log('  '+JSON.stringify(r));
  assert.equal(r.pure,true);assert.equal(r.blocked,'passage');assert.equal(r.withPermit,'open');
  assert.equal(r.unseen,'unknown');assert.equal(r.isolated,'unreachable');assert.equal(r.beforePath,null);assert.equal(r.war,true);assert.equal(r.afterPath.length,2);
});
const putFed=`const sdfFed=(members,type='bilimsel')=>{
 const f={id:++G.fedUid,name:'Kutupyıldızı Sınama Birliği',type,leader:members[0].id,founder:members[0].id,
   members:members.map(m=>m.id),charter:fedDefaultCharter(type),laws:{},dutyConsent:{},decisions:{},
   treasury:0,nextVote:G.day+180,vote:null,founded:G.day,typeSince:G.day,dutySince:{offense:G.day,defense:G.day},cohesion:100};
 G.feds.push(f);fedNormalize(f);fedRefreshRepresentation(f,true);return f;
};`;
test('Saha benzeri Arındırıcı hedef: onaylı otomatik saldırı ve onaysız üye ayrımı',h=>{
 h.run(putFed);
 const r=JSON.parse(h.run(`JSON.stringify((()=>{
    const f=sdfFed([SDF_A,SDF_M,SDF_X]);f.charter.offense='auto';f.laws.savasOnay={since:G.day};
    f.dutyConsent[SDF_M.id]={offense:true,since:G.day};f.dutyConsent[SDF_X.id]={offense:false,since:G.day};
    f.warPermits={[SDF_A.id+'>'+SDF_T.id]:{by:SDF_A.id,target:SDF_T.id,expires:G.day+1}};
    const view=warDeclarationPreview(SDF_A,SDF_T,'harac');
    const ok=declareWar(SDF_A,SDF_T);
    return {ok,preview:view.certain.filter(x=>x.side==='attack').map(x=>x.id),joined:!!SDF_M.war[SDF_T.id],notJoined:!SDF_X.war[SDF_T.id],consumed:!Object.keys(f.warPermits).length};
 })())`));
 console.log('  '+JSON.stringify(r));
 assert.deepEqual(r,{ok:true,preview:[2],joined:true,notJoined:true,consumed:true});
});
test('Arındırıcı saldırısına otomatik savunmada barış doktrini ve vasallık korunur',h=>{
 h.run(putFed);
 const result=JSON.parse(h.run(`JSON.stringify((()=>{
   const f=sdfFed([SDF_A,SDF_M,SDF_X],'askeri');
   f.charter.defense='auto';SDF_M.ai=false;SDF_X.ai=false;
   CIVICS.__sdfPeace={flag:'universal'};SDF_X.civics=['__sdfPeace'];
   warAuthorize(SDF_T,SDF_A,{n:'Sınama saldırısı'});const started=declareWar(SDF_T,SDF_A);warAuthClear();
   const original=warLedgerFind(SDF_A.id,SDF_T.id),support=warLedgerFind(SDF_M.id,SDF_T.id);
   SDF_X.civics=[];SDF_X.overlord=SDF_T.id;
   const reason=canPromiseWarOn(SDF_X,SDF_T).why;
   return {started,joined:!!support&&support.campaign===original.campaign,peace:!SDF_X.war[SDF_T.id],reason};
 })())`));
 console.log('  '+JSON.stringify(result));
 assert.equal(result.started,true);assert.equal(result.joined,true);assert.equal(result.peace,true);
 assert.match(result.reason,/bağımsızlık|vasal/i);
});
test('Dış davet reddedilir, çekimser kalır veya sponsor iptal ederse katılım açılmaz',h=>{
 h.run(putFed);
 const result=JSON.parse(h.run(`JSON.stringify((()=>{
   const f=sdfFed([SDF_A,SDF_X]);(SDF_M.intel||={})[SDF_A.id]=3;
   aiFedVoteAssessment=()=>({score:1,why:'Fikstür: AI evet',factors:[]});
   const offer=()=>{
    warAuthorize(SDF_M,SDF_T,{n:'Sınama hazırlığı'});
    const p=warPrepareCreate(SDF_M,SDF_T.id,'harac');warAuthClear();sdfAssert(p.ok,p.why);
    const r=fedExternalWarInvite(SDF_M,f.id,{plan:p.id});sdfAssert(r.ok&&r.pending,r.why);return p;
   };
   let p=offer(),token=fedVoteToken(f.vote);
   castFedVote(SDF_A,f.id,token,false);
   const initial={passed:f.lastVote.passed,no:f.lastVote.noMembers};
   warPrepareWithdraw(SDF_M,p.id);G.day+=181;
   p=offer();G.day=f.vote.expires;finishFedVote(f);
   const timeout={passed:f.lastVote.passed,abstain:f.lastVote.abstain};
   warPrepareWithdraw(SDF_M,p.id);G.day+=181;
   p=offer();token=fedVoteToken(f.vote);
   warPrepareWithdraw(SDF_M,p.id);castFedVote(SDF_A,f.id,token,true);
   const cancelled={passed:f.lastVote.passed,reason:f.lastVote.invalid};
   return {initial,timeout,cancelled,decisions:Object.keys(f.decisions),war:!!SDF_X.war[SDF_T.id]};
 })())`));
 console.log('  '+JSON.stringify(result));
 assert.deepEqual(result.initial,{passed:false,no:[0]});assert.deepEqual(result.timeout,{passed:false,abstain:1});
 assert.equal(result.cancelled.passed,false);assert.match(result.cancelled.reason,/hazırlığı kapandı/);
 assert.deepEqual(result.decisions,[]);assert.equal(result.war,false);
});
test('Federal izni bekleyen imza ödeme yapmaz ve izin çıkmadan cepheye girmez',h=>{
 h.run(putFed);
 const r=JSON.parse(h.run(`JSON.stringify((()=>{
   const f=sdfFed([SDF_M,SDF_X]);f.laws.savasOnay={since:G.day};
   const p=warPrepareCreate(SDF_A,SDF_T.id,'harac');sdfAssert(p.ok,p.why);
   const deal=sdfDeal(SDF_A,SDF_M,[{t:'res',r:'etk',v:10}],[{t:'warJoin',plan:p.id,target:SDF_T.id}]);
   const stock=SDF_A.res.etk,quote=dealQuote(deal),accepted=quote.ok&&executeDeal(quote.norm);
   const before=warCoalitionQuote(SDF_A,p.id);
   const noPay=stock===SDF_A.res.etk,noWar=!SDF_M.war[SDF_T.id];
   f.warPermits={[SDF_M.id+'>'+SDF_T.id]:{by:SDF_M.id,target:SDF_T.id,expires:G.day+1}};
   const after=warCoalitionQuote(SDF_A,p.id);const launch=warPrepareLaunch(SDF_A,p.id,after.stamp,'partial');
   return {accepted,waiting:before.invalid[0]?.why,noPay,noWar,joined:!!SDF_M.war[SDF_T.id],launch:launch.ok,next:after.members};
 })())`));
 console.log('  '+JSON.stringify(r));assert.equal(r.accepted,true);assert.match(r.waiting,/izni/i);assert.equal(r.noPay,true);assert.equal(r.noWar,true);assert.deepEqual(r.next,[2]);assert.equal(r.launch,true);assert.equal(r.joined,true);
});
test('Dış federasyon oyunda dış sponsor oy veremez, izinli üyeler kaynak cepheye ulaşır',h=>{
 h.run(putFed);
 const r=JSON.parse(h.run(`JSON.stringify((()=>{
   const f=sdfFed([SDF_M,SDF_X]);(SDF_A.intel||={})[SDF_M.id]=3;
   for(const s of G.sys)if(!s.seen.includes(SDF_M.id))s.seen.push(SDF_M.id);
   for(const s of G.sys)if(!s.seen.includes(SDF_X.id))s.seen.push(SDF_X.id);
   // Bu deney bilinçli oy tercihlerini sabitler. Gerçek insan oy kapısı MP testindedir.
   aiFedVoteAssessment=()=>({score:1,why:'Fikstür: iki bağımsız evet',factors:[]});
   do {const m=SDF_M,home=G.sys[m.home],t=G.sys[SDF_T.home];if(!home.lanes.includes(t.id)){home.lanes.push(t.id);t.lanes.push(home.id);}newFleet(m,home.id,[{c:'kor'}]);} while(false);
   do {const m=SDF_X,home=G.sys[m.home],t=G.sys[SDF_T.home];if(!home.lanes.includes(t.id)){home.lanes.push(t.id);t.lanes.push(home.id);}newFleet(m,home.id,[{c:'kor'}]);} while(false);
   aiObserve(SDF_M);aiObserve(SDF_X);
   declareWar(SDF_A,SDF_T);const front=warLedgerFind(SDF_A.id,SDF_T.id);const rng=RND_STATE;
   const invite=fedExternalWarInvite(SDF_A,f.id,{front:front.id});
   const id=String(f.lastVote?.id),denied=executeFedDecision(SDF_A,f.id,id);
   const repeat=fedExternalWarInvite(SDF_A,f.id,{front:front.id});const sameRng=rng===RND_STATE;
   const beforeSave=serialize(),fVote=f.lastVote,decision=f.decisions[id];
   const apply=executeFedDecision(SDF_M,f.id,id),src=warLedgerFind(SDF_M.id,SDF_T.id);
   const mover=G.fleets.filter(x=>x.e===SDF_M.id&&isArmed(x)).at(-1);
   const move=apply.ok&&orderMove(mover,SDF_T.home);const dest=mover.path.at(-1);
   if(move){for(let i=0;i<360&&mover.sys!==SDF_T.home;i++){G.day+=.5;stepFleets(.5);}}
   return {invite,denied,repeat,sameRng,yes:fVote?.yesMembers,approval:decision?.approved,apply,sameCampaign:src?.campaign===front.campaign,move,dest,arrived:mover.sys===SDF_T.home,version:JSON.parse(beforeSave).v};
 })())`));
 console.log('  '+JSON.stringify(r));assert.equal(r.invite.ok,true);assert.equal(r.denied.ok,false);assert.equal(r.repeat.ok,false);assert.equal(r.sameRng,true);
 assert.deepEqual(r.yes,[2,3]);assert.deepEqual(r.approval,[2,3]);assert.equal(r.apply.ok,true);assert.equal(r.sameCampaign,true);assert.equal(r.move,true);assert.equal(r.arrived,true);assert.equal(r.version,8);
});
test('Otomasyon tek neden bildirimi, 180 gün, eşik dönüşü ve benzersiz gezegen sayısı',h=>{
 const r=JSON.parse(h.run(`JSON.stringify((()=>{
  const e=SDF_A,first=e.colonies[0],base=G.sys[first.s].planets[first.p].col;
  const pool=G.sys.flatMap(s=>s.planets.map((p,i)=>[s,p,i])).slice(0,50);
  e.colonies=[];for(const [s,p,i] of pool){p.owner=e.id;p.col={...base,b:{},q:[],auto:true,autoAfter:0,cap:10};e.colonies.push({s:s.id,p:i});}
  const all=e.colonies.slice();const msgs=[],savedSay=say;say=(m,c)=>msgs.push(m);const start=G.day,rng=RND_STATE,show=[];
  for(const n of [1,10,50]){
    e.colonies=all.slice(0,n);e.res.ala=299;e.res.min=500;directiveTick();
    show.push([msgs.length,e.directiveWarnings?.ala?.count]);G.day+=179;directiveTick();
    show.push([msgs.length,e.directiveWarnings?.ala?.count]);G.day++;directiveTick();
    show.push([msgs.length,e.directiveWarnings?.ala?.count]);e.res.ala=300;e.res.min=0;directiveTick();
    show.push([msgs.length,e.directiveWarnings?.min?.count]);
  }
  const right=directiveStatus(e,pool[0][1].col).resource;
  say=savedSay;return {show,msgs,right,rng:RND_STATE===rng,total:G.day-start};
 })())`));
 console.log('  '+JSON.stringify(r));assert.deepEqual(r.show,[[1,1],[1,1],[2,1],[3,1],[4,10],[4,10],[5,10],[6,10],[7,50],[7,50],[8,50],[9,50]]);
 assert.equal(r.rng,true);
});
test('Otomasyon tekrar yüklemede susar; 300 ve 301 alaşım engeli kaldırır',h=>{
 const raw=h.run(`(()=>{
  const e=G.p,c=e.colonies[0],pl=G.sys[c.s].planets[c.p];
  pl.col.auto=true;pl.col.autoAfter=0;pl.col.q=[];pl.col.cap=99;
  e.res.ala=299;e.res.min=500;directiveTick();return serialize();
 })()`);
 const loaded=runtime({root});loaded.sb.raw=raw;
 assert.equal(loaded.run('deserialize(raw)'),true);
 const result=JSON.parse(loaded.run(`JSON.stringify((()=>{
   const e=G.p,c=e.colonies[0],pl=G.sys[c.s].planets[c.p],seen=[];
   const date=e.directiveWarnings?.ala?.day,rng=RND_STATE;let notifications=0;
   say=(message)=>{if(message.includes('otomasyonu bekliyor'))notifications++;};
   for(const value of [299,300,301]){
    e.res.ala=value;seen.push(directiveStatus(e,pl.col).resource??null);
   }
   e.res.ala=299;directiveTick();
   return {seen,retained:e.directiveWarnings?.ala?.day===date,notifications,rng:RND_STATE===rng};
 })())`));
 console.log('  '+JSON.stringify(result));
 assert.deepEqual(result,{seen:['ala',null,null],retained:true,notifications:0,rng:true});
});
test('Bilinen yedi materyal: tarama, çoklu yatak, sahiplik ve hasar',h=>{
 const r=JSON.parse(h.run(`JSON.stringify((()=>{
   G.cfg.strategic=true;const s=G.sys.at(-1);s.surv=[];
   const keys=Object.keys(STRATEGIC);s.planets=keys.concat(keys[0]).map(strategic=>({strategic,owner:-1}));
   const none=strategicMapDeposits(SDF_A,s);s.planets[0].owner=SDF_A.id;const one=strategicMapDeposits(SDF_A,s);
   s.surv.push(SDF_A.id);const all=strategicMapDeposits(SDF_A,s);
   s.planets[1].shattered=true;const broken=strategicMapDeposits(SDF_A,s);G.cfg.strategic=false;
   const off=strategicMapDeposits(SDF_A,s);return {none,one,all,broken,off,keys};
 })())`));
 assert.deepEqual(r.none,[]);assert.deepEqual(r.one,r.keys.slice(0,1));assert.deepEqual(r.all,r.keys);assert.equal(r.broken.length,6);assert.deepEqual(r.off,[]);
});
test('Aday N/R/R2 dış federasyon onayı ve uygulaması, Save8 v8 ve RNG',h=>{
 h.run(`G.day=0;G.year=2210;G.month=1;`+putFed);
 const raw=h.run(`(()=>{
    const f=sdfFed([SDF_M,SDF_X]);(SDF_A.intel||={})[SDF_M.id]=3;
    for(const m of [SDF_M,SDF_X]){
      const home=G.sys[m.home],t=G.sys[SDF_T.home];if(!home.lanes.includes(t.id)){home.lanes.push(t.id);t.lanes.push(home.id);}
      if(!t.seen.includes(m.id))t.seen.push(m.id);
    }
    declareWar(SDF_A,SDF_T);
    aiFedVoteAssessment=()=>({score:1,why:'Fikstür: iki bağımsız evet',factors:[]});
    sdfAssert(fedExternalWarInvite(SDF_A,f.id,{front:warLedgerFind(SDF_A.id,SDF_T.id).id}).gecti,'oy geçmedi');
    for(const e of G.emps)recalcMods(e);economyTick(true);
    return serialize();
 })()`);
 const r=runtime({root}),r2=runtime({root});r.sb.raw=raw;
 assert.equal(r.run('deserialize(raw)'),true);r2.sb.raw=r.run('serialize()');assert.equal(r2.run('deserialize(raw)'),true);
 const run=`JSON.stringify((()=>{
   const f=G.feds[0],d=Object.values(f.decisions)[0];const apply=executeFedDecision(G.emps[f.leader],f.id,d.id);
   return {apply,rng:RND_STATE,world:serialize()};
 })())`;
 const n=JSON.parse(h.run(run)),a=JSON.parse(r.run(run)),b=JSON.parse(r2.run(run));
 const sha=require('node:crypto').createHash;
 console.log('  '+JSON.stringify({N:n.apply,R:a.apply,R2:b.apply,rng:[n.rng,a.rng,b.rng],sha:[n,a,b].map(x=>sha('sha256').update(x.world).digest('hex'))}));
 assert.equal(n.apply.ok,true);assert.deepEqual(a,b,'R/R2');
 const nSave=JSON.parse(n.world),aSave=JSON.parse(a.world);
 const different=Object.keys(nSave).filter(k=>JSON.stringify(nSave[k])!==JSON.stringify(aSave[k]));
 if(different.length){
  console.log('  N/R ayrışan kökler '+different.join(','));
  const delta=[];
  for(const [i,e] of nSave.emps.entries())for(const k of new Set([...Object.keys(e),...Object.keys(aSave.emps[i])])){
    if(JSON.stringify(e[k])!==JSON.stringify(aSave.emps[i][k])&&delta.length<12)delta.push([i,k,e[k],aSave.emps[i][k]]);
  }
  console.log('  N/R ilk devlet alanları '+JSON.stringify(delta));
 }
 assert.deepEqual(n.apply,a.apply);assert.equal(n.rng,a.rng);assert.deepEqual(different,[],'N/R Save8');
});
process.on('exit',()=>{console.log(`GEÇEN: ${passed} KALAN: ${failed}`);if(failed)process.exitCode=1;});
