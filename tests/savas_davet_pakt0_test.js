'use strict';
/* SAVAŞ-DAVET-PAKT.0 — saldırmazlık paktı olan devlete koşullu savaş daveti (gerçek çalışma zamanı).
   STARS_ROOT=<#142 kökü> ile eski davranış koşulur (paktlı aday kilitli → N1, A1 … FAIL beklenir).
   Fikstür (açıkça): orta / 6 AI / tohum 22; temas ve keşif açık; A = oyuncu, T = 1 (hedef), 2–3 müttefik, 6 = T ile paktlı aday (P).
   P'nin silahlı filosu T'nin yanında (erişim); ahlak ekseni ve ilişkiler vakada yazılır. */
const assert=require('assert/strict'),path=require('path'),{runtime}=require('./helpers/runtime');
const ROOT=process.env.STARS_ROOT?path.resolve(process.env.STARS_ROOT):path.resolve(__dirname,'..');
const J=(h,s)=>JSON.parse(h.run('JSON.stringify('+s+')'));
let pass=0,fail=0;const only=process.env.SDP_ONLY?new RegExp(process.env.SDP_ONLY):null;
const test=(n,f)=>{if(only&&!only.test(n))return;try{f();pass++;console.log('PASS '+n);}catch(e){fail++;console.log('FAIL '+n+'\n  '+String(e&&e.stack||e).split('\n').slice(0,+process.env.SDP_LINES||4).join('\n  '));}};
const SETUP=`setupGame({...CFG,seed:22,size:'orta',aiCount:6,pirates:false});G.autoSave=false;var A=G.p,T=G.emps[1],P=G.emps[6];
 for(const e of G.emps){e.res.etk=5000;e.civics=[];for(const o of G.emps)if(e!==o&&!o.wild){e.contact[o.id]=true;e.ally[o.id]=false;e.war[o.id]=false;e.rel[o.id]=40;(e.intel||={})[o.id]=3;if(e.nap)delete e.nap[o.id];}}
 for(const s of G.sys)for(const e of G.emps)if(!e.wild&&!s.seen.includes(e.id))s.seen.push(e.id);
 for(const e of G.emps.filter(e=>!e.wild)){const nb=G.sys[e.home].lanes.filter(l=>G.sys[l].owner<0).slice(0,3);for(const l of nb)territoryOwnerSet(G.sys[l],e.id);}
 for(const id of [2,3]){A.ally[id]=G.emps[id].ally[0]=true;A.rel[id]=G.emps[id].rel[0]=90;}
 for(const e of [A,T,P,G.emps[2],G.emps[3]])for(const r of ['min','ene','ala','yiy','tuk'])e.res[r]=4000;
 {const adj=G.sys[T.home].lanes[0];for(const id of [2,6])for(let i=0;i<4;i++)newFleet(G.emps[id],adj,[{c:'kor'},{c:'kor'},{c:'muh'}],'güç');}
 P._pers='militarist';P._persAt=G.memAge;P.ethics={...(P.ethics||{}),ahl:-2};P.rel[1]=-20;P.rel[0]=70;
 var pact=(a,b,until=G.day+3000)=>{(a.nap||={})[b.id]=until;(b.nap||={})[a.id]=until;return until;};
 var TS=warFetihDefault(A,T).slice(0,1),UNTIL=pact(P,T);
 var snap=()=>JSON.stringify({nap:[P.nap[1]||0,T.nap[6]||0],rel:G.emps.map(e=>e.wild?0:e.rel[6]||0),mem:G.emps.map(e=>(e.mem?.[6]||[]).length),oath:(P.oathLog||[]).length,war:!!P.war[1],res:[A.res.ala,P.res.ala]});
 var openWar=()=>{warAuthorize(A,T,{n:'t'});declareWar(A,T);warAuthClear();return warLedgerFind(0,1);};`;
const world=(x='')=>{const h=runtime({root:ROOT});h.run(SETUP+x);return h;};
const cmd=(h,c)=>J(h,`warCoalitionCommand(A,${JSON.stringify(c)})`);
const inv=(h,list)=>cmd(h,{kind:'warInvite',target:1,goal:'fetih',targets:J(h,'TS'),list});
const row=(h,id=6)=>cmd(h,{kind:'warCoalition',target:1,goal:'fetih',targets:J(h,'TS')}).extra.candidates.find(c=>c.id===id);
const RICH=[{t:'res',r:'ala',v:1800}];
const LAUNCH=`(()=>{const p=warCoalitionPending(A,1),q=warCoalitionQuote(A,p.id);return {members:q.members,invalid:q.invalid,r:warPrepareLaunch(A,p.id,q.stamp,'partial')};})()`;

test('N1 ilan öncesi: paktlı aday kilitli değil, işaretli risk; normal adayda işaret yok; önizleme gerçek cezayı söyler, dünya / RNG değişmez',()=>{const h=world();
  const before=h.run('serialize()+"|"+G.rngState'),c=row(h),n=row(h,4);assert.equal(h.run('serialize()+"|"+G.rngState'),before,'salt okuma');
  assert.equal(c.invitable,true);assert.equal(c.state,'invitable');assert.equal(c.breakNap,true);
  assert.equal(c.napWarn,'Savaşa katılırsa saldırmazlık paktını ihlal eder; diplomatik itibar kaybı doğar.');assert.match(c.napText,/−14/);assert.match(c.napText,/bir kez/);
  assert.equal(n.invitable,true);assert.equal(n.breakNap,undefined);});
test('N2 rızasız davet geçmez: breakNap yoksa gerekçeli engel; hazırlık / savaş / ceza yok',()=>{const h=world();const s=h.run('snap()');
  const r=inv(h,[{member:6,give:RICH}]);assert.equal(r.ok,true);assert.equal(r.extra.results[0].result,'blocked');assert.match(r.extra.results[0].why,/saldırmazlık/);assert.equal(h.run('snap()'),s);});
test('N3 gerçek engeller aşılmaz: ölü, temassız, vasal, evrensel barış, zorunlu barış dönemi, hedef müttefiki, karşı tarafta savaşan',()=>{
  const g=(x,id=6)=>{const h=world(x);return J(h,`warSupportGate(G.emps[${id}],A,{draft:true,target:1,breakNap:true})`);};
  assert.equal(g('').ok,true);
  for(const [n,x,re] of [['ölü','P.dead=true;',/Geçerli/],['temassız','delete P.contact[1];',/temas/],['evrensel',"P.civics=['evrensel_baris'];for(const k in CIVICS)if(CIVICS[k].e&&CIVICS[k].e.universal||CIVICS[k].universal)P.civics=[k];",/./],
    ['barış','P.peaceAt={1:G.day};T.peaceAt={6:G.day};',/./],['müttefik','P.ally[1]=T.ally[6]=true;',/ittifak|İttifak/],['karşı taraf','P.war[0]=A.war[6]=true;',/./]]){
    const r=g(x);if(n==='evrensel'&&r.ok){const u=world(x);assert.ok(!J(u,"hasCivic(P,'universal')"),'doktrin fikstürü');continue;}assert.equal(r.ok,false,n+' '+JSON.stringify(r));assert.match(r.why,re,n);}
  const f=world('var FF=openWar();');const c=J(f,'warSupportGate(P,A,{front:FF.id,target:1,breakNap:true},true)');assert.equal(c.ok,false,'federasyon oyu rıza değildir');assert.match(c.why,/federasyon/);});
test('N4 ön taahhüt: kabul paktı bozmaz, ceza ve ödeme yok; taahhüt rızayı ve paktın kimliğini taşır; son onayda gerçek giriş, tek ceza, −14',()=>{const h=world();const s=h.run('snap()');
  const r=inv(h,[{member:6,give:RICH,breakNap:true}]);assert.equal(r.extra.results[0].result,'accepted',JSON.stringify(r));assert.equal(h.run('snap()'),s,'kabulde yan etki yok');
  const c=J(h,'warCoalitionPending(A,1).commitments[0].terms'),it=c.give.concat(c.want).find(i=>i.t==='warJoin');assert.equal(it.breakNap,true);assert.equal(it.nap,h.run('Math.floor(UNTIL)'));
  assert.ok(!JSON.stringify(J(h,'warCoalitionView(A,1)')).includes('"nap":'),'paktın son günü görünümde yok');
  /* judgeCasusBelli'nin gerekçesiz savaş cezası (−16 + aynı hafıza türü) paktsız girişte de vardır: pakt cezası paktsız ikiz dünyaya göre fark */
  const k=world('delete P.nap[1];delete T.nap[6];');inv(k,[{member:6,give:RICH}]);const REL='G.emps.map(e=>e.rel[6]||0)',k0=J(k,REL);assert.equal(J(k,LAUNCH).r.ok,true);const k1=J(k,REL);
  const rel0=J(h,REL);
  const L=J(h,LAUNCH);assert.equal(L.r.ok,true,JSON.stringify(L));assert.deepEqual(L.members,[6]);
  const a=J(h,`({nap:[P.nap[1]||0,T.nap[6]||0],war:!!P.war[1]&&!!T.war[6],oath:(P.oathLog||[]).length,mem:G.emps.map(e=>(e.mem?.[6]||[]).filter(m=>m.k==='paktBozdu').length),news0:0,paid:4000-A.res.ala,wild:G.emps.map(e=>!!e.wild||e.dead),news:(G.news?.items||G.news||[]).length})`);
  assert.deepEqual(a.nap,[0,0]);assert.equal(a.war,true);assert.equal(a.oath,1);assert.equal(a.paid,1800,'ödeme bir kez');
  J(h,'G.emps.map(e=>e.id)').forEach(id=>{if(id===6||a.wild[id])return;assert.equal(a.mem[id],1,'hafıza kaydı '+id);});
  const rel1=J(h,REL);for(const id of [0,2,3,4,5])assert.equal((rel0[id]-rel1[id])-(k0[id]-k1[id]),14,'pakt cezası −14: '+id);assert.equal(J(k,'(P.oathLog||[]).length'),0);
  const s2=h.run('snap()');assert.equal(J(h,`warPrepareLaunch(A,G.warLedger.preparations[0].id,'x','partial').ok`),false);assert.equal(h.run('snap()'),s2,'tekrar komut etkisiz');});
test('A1 aktif savaş: tekliften kabul anında gerçek giriş, tek ceza; ikinci uygulama yok',()=>{const h=world('var FF=openWar();');
  const o=`{from:0,to:6,give:${JSON.stringify(RICH)},want:[{t:'warJoin',front:FF.id,target:1,breakNap:true}],born:G.day,expires:G.day+60}`;
  const s=J(h,`warSupportOptions(A,P)`)[0];assert.equal(s.ok,true);assert.equal(s.breakNap,true);
  assert.equal(J(h,`dealQuote({...${o},want:[{t:'warJoin',front:FF.id,target:1}]}).ok`),false,'rıza alanı yoksa geçmez');
  const v=J(h,`(()=>{const q=dealQuote(${o}),r=aiRespond(P,q.norm);return {q:q.ok,v:r.v,why:r.why};})()`);assert.equal(v.q,true);assert.equal(v.v,'kabul',JSON.stringify(v));
  const r=J(h,`(()=>{const x=${o};const a=executeDeal(x),s1=snap(),b=executeDeal(x);return {a:!!a,b:!!b,same:snap()===s1,oath:P.oathLog.length,war:!!P.war[1],nap:P.nap[1]||0,paid:4000-A.res.ala,camp:warLedgerFind(6,1).campaign===FF.campaign};})()`);
  assert.deepEqual(r,{a:true,b:false,same:true,oath:1,war:true,nap:0,paid:1800,camp:true});});
test('A2 başarısız giriş atomik: savaş ilanı geçmezse pakt, ilişki, ödeme değişmez',()=>{const h=world('var FF=openWar();');
  const r=J(h,`(()=>{const o={from:0,to:6,give:[{t:'res',r:'ala',v:500}],want:[{t:'warJoin',front:FF.id,target:1,breakNap:true}],born:G.day,expires:G.day+60},s=snap(),d=declareWar;declareWar=()=>false;let ok;try{ok=executeDeal(o);}finally{declareWar=d;}return {ok:!!ok,same:snap()===s};})()`);
  assert.deepEqual(r,{ok:false,same:true});});
test('T1 pakt doğal sona ererse: taahhüt geçerli kalır, ihlal cezası uydurulmaz',()=>{const h=world();inv(h,[{member:6,give:RICH,breakNap:true}]);
  h.run('delete P.nap[1];delete T.nap[6];');const L=J(h,LAUNCH);assert.equal(L.r.ok,true,JSON.stringify(L));assert.deepEqual(L.members,[6]);
  const k=world('delete P.nap[1];delete T.nap[6];');inv(k,[{member:6,give:RICH}]);J(k,LAUNCH);assert.equal(h.run('snap()'),k.run('snap()'),'hiç pakt olmamış dünyayla aynı sonuç');assert.equal(J(h,'(P.oathLog||[]).length'),0);assert.equal(J(h,'!!P.war[1]'),true);});
test('T2 pakt yenilenirse / sonradan kurulursa: eski onay sayılmaz, yeniden onay ister; yeniden davetle geçer',()=>{const h=world();inv(h,[{member:6,give:RICH,breakNap:true}]);
  h.run('pact(P,T,G.day+3600);');const q=J(h,'warCoalitionQuote(A,warCoalitionPending(A,1).id)');assert.deepEqual(q.members,[]);assert.match(q.invalid[0].why,/yeniden onay/);
  const c=row(h);assert.equal(c.state,'stale');assert.equal(c.breakNap,true);assert.match(c.why,/pakt/);
  assert.equal(inv(h,[{member:6,give:RICH,breakNap:true}]).extra.results[0].result,'accepted');assert.deepEqual(J(h,'warCoalitionQuote(A,warCoalitionPending(A,1).id).members'),[6]);
  const k=world('delete P.nap[1];delete T.nap[6];');assert.equal(inv(k,[{member:6,give:RICH}]).extra.results[0].result,'accepted','paktsız normal davet');k.run('pact(P,T);');
  assert.deepEqual(J(k,'warCoalitionQuote(A,warCoalitionPending(A,1).id).members'),[],'sonradan kurulan pakt rızasız bozulmaz');const L=J(k,LAUNCH);assert.equal(J(k,'!!P.war[1]'),false,JSON.stringify(L));});
test('T3 paktı olmayan devlete breakNap yazılırsa kayda geçmez (gelecekteki pakta açık çek yok)',()=>{const h=world();const r=inv(h,[{member:2,breakNap:true}]);assert.ok(['accepted','countered','rejected'].includes(r.extra.results[0].result));
  const p=J(h,'warCoalitionPending(A,1)');assert.ok(!/breakNap/.test(JSON.stringify(p)),JSON.stringify(p.commitments));});
test('T4 iptal / süre dolumu / ret: pakt ve ilişki aynı',()=>{const h=world();inv(h,[{member:6,give:RICH,breakNap:true}]);const s=h.run('snap()');const id=J(h,'warCoalitionPending(A,1).id');
  assert.equal(cmd(h,{kind:'warPrepareWithdraw',id,member:6}).ok,true);assert.equal(cmd(h,{kind:'warPrepareWithdraw',id,member:null}).ok,true);assert.equal(h.run('snap()'),s);
  const k=world();inv(k,[{member:6,give:RICH,breakNap:true}]);const s2=k.run('snap()');k.run('G.day+=200;');assert.equal(J(k,'warPreparationState(G.warLedger.preparations[0])'),'expired');assert.equal(k.run('snap()'),s2);
  const m=world('P.ethics.ahl=3;P.rel[1]=30;P.rel[0]=45;');const s3=m.run('snap()');const r=inv(m,[{member:6,give:RICH,breakNap:true}]);assert.equal(r.extra.results[0].result,'rejected');assert.match(r.extra.results[0].why,/söz/);assert.equal(m.run('snap()'),s3);});
test('S1 Save8: hazırlık, bekleyen riskli teklif, taahhüt ve başlamış savaş gidiş–dönüşte aynı; bozuk / eksik rıza reddedilir ya da rıza sayılmaz',()=>{const h=world();inv(h,[{member:6,give:RICH,breakNap:true}]);
  h.run(`var O2=sealWarSupportOffer({from:0,to:6,give:[],want:[{t:'warJoin',plan:warCoalitionPending(A,1).id,target:1,breakNap:true}],born:G.day,expires:G.day+90});`);
  assert.deepEqual(J(h,'encodeOffer(O2)').want,J(h,'O2').want,'teklif kodlaması alanları korur');assert.equal(J(h,"encodeOffer({...O2,want:[{...O2.want[0],breakNap:'evet'}]})"),null);assert.equal(J(h,'encodeOffer({...O2,want:[{t:"warJoin",plan:1,target:1,nap:5}]})'),null);
  const save=h.run('serialize()');const g=runtime({root:ROOT});g.sb.S0=save;assert.equal(g.run('deserialize(S0)'),true,g.run('JSON.stringify(saveLoadReject())'));assert.deepEqual(J(g,'G.warLedger.preparations'),J(h,'G.warLedger.preparations'),'hazırlık birebir');const sv=g.run('serialize()'),g2=runtime({root:ROOT});g2.sb.S0=sv;assert.equal(g2.run('deserialize(S0)'),true);assert.equal(g2.run('serialize()')===sv,true,'yükle → kaydet kimliği');
  g.run('var A=G.p,T=G.emps[1],P=G.emps[6];');const L=J(g,LAUNCH);assert.deepEqual(L.members,[6]);assert.equal(L.r.ok,true);assert.equal(J(g,'P.oathLog.length'),1);
  const s2=g.run('serialize()'),k=runtime({root:ROOT});k.sb.S0=s2;assert.equal(k.run('deserialize(S0)'),true);assert.equal(k.run('serialize()')===s2,true,'başlamış savaş kaydı');assert.deepEqual(J(k,'({w:!!G.emps[6].war[1],o:G.emps[6].oathLog.length,r:G.warLedger.preparations[0].state})'),{w:true,o:1,r:'launched'});
  const old=JSON.parse(save),txt=JSON.stringify(old).replace(/"breakNap":true,"nap":\d+/g,'"x0":0').replace(/,"x0":0/g,'');const m=runtime({root:ROOT});m.sb.S0=txt;
  if(m.run('deserialize(S0)')===true){m.run('var A=G.p,P=G.emps[6];');assert.deepEqual(J(m,'warCoalitionQuote(A,warCoalitionPending(A,1).id).members'),[],'alan eksikse rıza yok');}});
test('S2 gelen kutusu: insan davetli uyarıyı ve kabulün anlamını görür; kabul pakt değişirse kapanır; ret / karşı teklif ceza üretmez; kabulde tek ceza',()=>{
  const mk=()=>world(`var S=G.emps[2];pact(A,T);A.nap[1]=T.nap[0];warAuthorize(S,T,{n:'t'});declareWar(S,T);warAuthClear();var FF=warLedgerFind(2,1);S.ally[0]=A.ally[2]=true;
    var ask=()=>UI.aiOffer({from:2,to:0,give:[{t:'res',r:'ala',v:300}],want:[warJoinTerm(A,{t:'warJoin',front:FF.id,target:1})],born:G.day,expires:G.day+90});`);
  const h=mk();assert.equal(!!h.run('ask()'),true);const R=`DiplomaticInbox.state().records.find(r=>r.status==='pending'&&r.kind==='aideal')`;
  const c=J(h,`warNapConsent(A,DiplomaticInbox.deal(${R}))`);assert.equal(c.active,true);assert.equal(c.plan,false);assert.match(c.when,/ANINDA/);assert.match(c.warn,/ihlal/);
  assert.match(h.run(`UI.napConsentHtml(DiplomaticInbox.deal(${R}))`),/napConsent/);
  const own=J(h,`(()=>{const n0=(A.oathLog||[]).length,r0=G.emps[4].rel[0],id=${R}.id,x=DiplomaticInbox.resolve(id,true,'haracguzar',G.emps),y=DiplomaticInbox.resolve(id,true,'haracguzar',G.emps);return {x:x.ok,y:y.ok,n:A.oathLog.length-n0,d:r0-G.emps[4].rel[0],w:!!A.war[1]};})()`);const kk=mk();kk.run('delete A.nap[1];delete T.nap[0];ask()');const d0=J(kk,`(()=>{const r0=G.emps[4].rel[0];DiplomaticInbox.resolve(${R}.id,true,'haracguzar',G.emps);return r0-G.emps[4].rel[0];})()`);assert.deepEqual({...own,d:own.d-d0},{x:true,y:false,n:1,d:14,w:true});
  const k=mk();k.run('ask()');k.run('pact(A,T,G.day+3600)');const g=J(k,`(()=>{const r=${R};const g=DiplomaticInbox.gate(r);return {ok:g.ok,why:g.why,t:g.terminal};})()`);assert.equal(g.ok,false);assert.match(g.why,/pakt/);
  const m=mk();m.run('ask()');const z=J(m,`(()=>{const n0=A.nap[1],l0=S.rel[0],x=DiplomaticInbox.resolve(${R}.id,false,'haracguzar',G.emps);return {x:x.ok,rel:S.rel[0]-l0,nap:A.nap[1]===n0,w:!!A.war[1],o:(A.oathLog||[]).length};})()`);assert.deepEqual(z,{x:true,rel:0,nap:true,w:false,o:0});});
test('B1 toplu gönderim: karma havuzda her adaya ayrı gerçek yanıt; ikinci gönderim tekrar üretmez; toplam vaat stoğu aşarsa hiçbiri gitmez ve boş hazırlık kalmaz',()=>{const h=world();
  const big=inv(h,[{member:2,give:[{t:'res',r:'ala',v:2500}]},{member:6,give:[{t:'res',r:'ala',v:2500}],breakNap:true}]);assert.equal(big.ok,false);assert.match(big.why,/Toplam vaat/);assert.equal(J(h,'(G.warLedger.preparations||[]).length'),0,'yan etki yok');
  const r=inv(h,[{member:2,give:[{t:'res',r:'ala',v:900}]},{member:4},{member:6,give:RICH,breakNap:true}]);assert.equal(r.ok,true,JSON.stringify(r));assert.equal(r.extra.results.length,3);const st=Object.fromEntries(r.extra.results.map(x=>[x.member,x.result]));assert.equal(st[6],'accepted');assert.equal(st[2],'accepted');
  const n=J(h,'warCoalitionPending(A,1).invites.length'),again=inv(h,[{member:6,give:RICH,breakNap:true}]);assert.equal(again.extra.results[0].result,'skip');assert.equal(J(h,'warCoalitionPending(A,1).invites.length'),n);
  const over=inv(h,[{member:5,give:[{t:'res',r:'ala',v:2000}]}]);assert.equal(over.ok,false,'önceki kabuller toplamda');assert.equal(J(h,'warCoalitionPending(A,1).invites.length'),n);
  assert.deepEqual(J(h,'warCoalitionView(A,1).pledged'),{ala:2700});});
test('E1 breakAlly kuralı değişmedi: ittifaklı aday yalnız hazırlıkta ve bağsızsa; pakt + ittifak birlikteyse iki şart da gerekir',()=>{const h=world('P.ally[1]=T.ally[6]=true;P.rel[1]=10;');
  const g=x=>J(h,`warSupportGate(P,A,{draft:true,target:1,${x}})`);assert.equal(g('breakNap:true').ok,false);assert.equal(g('breakAlly:true').ok,false);assert.equal(g('breakNap:true,breakAlly:true').ok,true);
  h.run('var FF=openWar();');assert.equal(J(h,'warSupportGate(P,A,{front:FF.id,target:1,breakNap:true,breakAlly:true}).ok'),false,'aktif cephede ittifak feshi yok');});
const verdict=(x,give)=>{const h=world('var FF=openWar();'+x);return J(h,`(()=>{const r0=G.rngState,o={from:0,to:6,give:${JSON.stringify(give)},want:[{t:'warJoin',front:FF.id,target:1,breakNap:true}],born:G.day,expires:G.day+60},q=dealQuote(o),r=aiRespond(P,q.norm),b=aiNapBreach(P,T,A);return {v:r.v,why:String(r.why||''),add:r.add,cost:Math.round(b.cost),refuse:b.refuse,item:Math.round(itemValue(P,o.want[0],A)),rng:G.rngState===r0};})()`);};
test('D1 AI kararı aynı dünyada vaat ve karakterle değişir: çıkarcı yüksek vaade kabul, düşük vaade karşı teklif / ret; dürüst sözünü bozmaz; ciddi neden (güçlü müttefik bağı) kararı açar; RNG yok',()=>{
  const opp='',hon='P.ethics.ahl=3;P.rel[1]=10;P.rel[0]=45;',bond='P.ethics.ahl=3;P.rel[1]=0;P.rel[0]=90;P.ally[0]=A.ally[6]=true;';
  const t={c_yuksek:verdict(opp,RICH),c_dusuk:verdict(opp,[{t:'res',r:'ala',v:100}]),d_yuksek:verdict(hon,RICH),d_bag:verdict(bond,[{t:'res',r:'ala',v:2600}])};
  for(const [k,x] of Object.entries(t))console.log('  '+k+' '+x.v+' · ihlal bedeli '+x.cost+' · madde '+x.item+' · '+x.why.slice(0,110));
  assert.equal(t.c_yuksek.v,'kabul');assert.notEqual(t.c_dusuk.v,'kabul');assert.equal(t.d_yuksek.v,'red');assert.equal(t.d_yuksek.refuse,true);assert.equal(t.d_bag.refuse,false);assert.notEqual(t.d_bag.why,t.d_yuksek.why);assert.ok(Object.values(t).every(x=>x.rng));});
test('D2 paktsız davetin AI değeri ve kararı değişmez (ihlal bedeli yalnız ihlal şartında)',()=>{const h=world('delete P.nap[1];delete T.nap[6];var FF=openWar();');
  const r=J(h,`(()=>{const it={t:'warJoin',front:FF.id,target:1};return {a:itemValue(P,it,A),b:itemValue(P,{...it,breakNap:true},A)};})()`);assert.equal(r.a,r.b);});
test('D3 AI kendi zorlanan savaşında paktsız aday yoksa paktlı dosta açık ihlal şartıyla gider; bekleme aynı, tekrar yok; dürüst AI istemez',()=>{
  const x=ahl=>`var S=G.emps[2],P2=G.emps[6];S.ethics={...(S.ethics||{}),ahl:${ahl}};S.ally[0]=A.ally[2]=false;for(const o of G.emps)if(o!==S&&!o.wild){S.rel[o.id]=o.id===6?80:0;o.rel[2]=o.id===6?80:0;}
   warAuthorize(T,S,{n:'t'});declareWar(T,S);warAuthClear();(S.exh||={})[1]=40;S.res.ala=9000;S.res.min=6000;S.aiStrategy={v:1,objective:{kind:'survive'},history:[]};P2.rel[1]=-30;P2.ethics={...(P2.ethics||{}),ahl:-2};`;
  const h=world(x(-1));const r=J(h,`(()=>{const r0=G.rngState,ok=aiWarHelpAsk(S),ev=S.aiStrategy.history.find(x=>x.kind==='war-help-ask')||null,again=aiWarHelpAsk(S);return {ok,ev,again,rng:G.rngState===r0,why:aiRespond(P2,dealQuote({from:2,to:6,give:[{t:'res',r:'ala',v:600}],want:[warJoinTerm(P2,{t:'warJoin',front:warLedgerFind(2,1).id,target:1})],born:G.day,expires:G.day+60}).norm).why,war:!!P2.war[1],oath:(P2.oathLog||[]).length};})()`);console.log('  '+JSON.stringify(r));
  assert.equal(r.ok,true);assert.equal(r.ev.breakNap,true);assert.equal(r.again,false,'spam yok');assert.equal(r.ev.result,'kabul',r.why);assert.equal(r.war,true);assert.equal(r.oath,1,'gerçek AI daveti → AI kabulü → giriş, tek ceza');
  const k=world(x(3));assert.equal(J(k,'aiWarHelpAsk(S)'),false,'dürüst AI söz bozmaya çağırmaz');});
test('U1 Savaş Merkezi: onaysız toplu istek riskli adaya gitmez; onayla açık şart taşır; adaylar normal / riskli ayrılır',()=>{const h=world('var FF=openWar();');
  const r=J(h,`(()=>{WarCenterUI.status={id:FF.id,sides:[0,1],campaign:FF.campaign,ended:null};let H='';const om=UI.openModal,sr=UI.surfaceRender;UI.openModal=x=>{H=x;};UI.surfaceRender=(el,x)=>{H=x;};const sent=[],cmd=WarCenterUI.command;WarCenterUI.command=function(c,done){sent.push(c);done({ok:true,extra:{ai:'red',why:'x'}});};
   try{WarCenterUI.support(FF.id,0);const html=H;WarCenterUI.askAll(FF.id,1);const a=sent.map(c=>c.to);WarCenterUI._sup={};sent.length=0;WarCenterUI._supBulk={front:FF.id,out:new Set([4]),give:{ala:100},at:0};WarCenterUI.support(FF.id,0);const b=WarCenterUI.bulkOf();
    const ids=WarBulk.chosen(b).map(r=>r.id),sums=WarBulk.sums(b),bh=WarBulk.html(b);WarCenterUI.askAll(FF.id,1,ids,b.rows[0].terms);return {html:/napRisk/.test(html)&&/warCenterBulk/.test(html),a,ids,sums,risk:(bh.match(/data-risk="1"/g)||[]).length,sent:sent.map(c=>({to:c.to,n:c.want[0].breakNap===true,g:c.give}))};}finally{UI.openModal=om;UI.surfaceRender=sr;WarCenterUI.command=cmd;}})()`);
  assert.equal(r.html,true);assert.ok(!r.a.includes(6));assert.ok(r.ids.includes(6)&&!r.ids.includes(4));assert.equal(r.sums.ala,r.ids.length*100);assert.equal(r.risk,1);assert.deepEqual(r.sent.map(x=>x.to).sort(),r.ids.slice().sort());for(const x of r.sent)assert.equal(x.n,x.to===6);});
console.log('GEÇEN: '+pass+' KALAN: '+fail);process.exitCode=fail?1:0;
