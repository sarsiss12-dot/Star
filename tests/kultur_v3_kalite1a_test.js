'use strict';
/* KÜLTÜR-V3-KALİTE.1A — Konsey kuruluş hakkı (ödenmiş D0 ya da Pasifist 2+), 350 Etki, en az iki gönüllü, oyuncu rızası, AI aynı kapı, erken Konsey / Borsa ve iki kültür yolu sınırı. */
const {assert,J,cult,roundTrip,suite,runtime}=require('./helpers/kultur-v3-fixture');
const S=suite(),test=S.test;
/* V: temas eden, barışta, kurucuya karşı düşmanca olmayan AI'lar; X = ilk insan adayı (AI'dan insana çevrilir) */
const LIB=`G.council=null;delete G.cncCalls;G.cfg.council='normal';E.ethics={...E.ethics,mil:0};E.res.etk=1000;var N=G.emps.filter(o=>o!==E&&!o.dead&&!o.wild&&!o.crisisSide);for(const o of N){o.ai=true;o.race='meclis';o.ethics={mil:0,aut:0,mat:0};o.civics=[];E.war={};o.war={};o.rel[0]=0;E.contact[o.id]=o.contact[0]=true;delete o._prof;}
 function only(k){N.forEach((o,i)=>{if(i>=k){E.contact[o.id]=o.contact[0]=false;}});}
 function pay(e=E){give(40,e);const r=cultureAdopt(e,'D0');if(!r.ok)throw Error(r.why);}
 var Q=()=>{const q=councilGate(E);return [q.ok,q.code||'',q.have,q.right];};`;
const w=(...ids)=>{const h=cult(...ids);h.run(LIB);return h;};
const id=h=>J(h,'N.map(o=>o.id)');

test('K1 · D0 bedeli ödendiği anda hak doğar: ödemeden önce yok, benimseme sürerken ve bitince var; Pasifist etik yolu sürer; kültür kapalıyken D0 kaydı hak vermez',()=>{
 const h=w(),o=J(h,`(()=>{const out=[Q()];pay();out.push(Q(),cultureHas(E,'D0'));E.culture.done.push('D0');E.culture.jobs=[];out.push(Q());E.culture.done=[];E.ethics.mil=-2;out.push(Q());E.ethics.mil=-1;out.push(Q());
  E.culture.done=['D0'];G.cfg.culture=false;out.push(Q());return out;})()`);
 const n=id(h).length;assert.ok(n>=3);assert.deepEqual(o,[[false,'hak',n,null],[true,'',n,'kultur'],false,[true,'',n,'kultur'],[true,'',n,'etik'],[false,'hak',n,null],[false,'hak',n,null]]);
});
test('K2 · korunan şartlar: Konsey ayarı, tek Konsey, 2 temas, 350 Etki; ret dünyayı ve RNG\'yi değiştirmez',()=>{
 const h=w('D0');for(const [b,re] of [["G.cfg.council='kapali'",/devre dışı/],['only(1)',/En az 2 imparatorlukla/],['E.res.etk=349',/350 etki/],['foundCouncil(N[0])||0;G.council={members:[1,2],laws:{}}',/zaten kurulmuş/]]){
  const g=w('D0');g.run(b);assert.match(g.run('same(()=>foundCouncil(E))'),re,b);}
 const o=J(h,`(()=>{E.res.etk=350;const r=foundCouncil(E);return [r.ok,E.res.etk,G.council.voteIn,G.council.firstLaw,G.council.president,G.council.members.length];})()`);assert.deepEqual(o,[true,0,12,'ticaretStd',0,id(h).length+1]);
 assert.match(h.run("(E.res.etk=1000,same(()=>foundCouncil(E)))"),/zaten kurulmuş/);assert.equal(h.run('E.res.etk'),1000);
});
test('K3 · gönüllülük: savaşta, düşman, diplomasi tanımayan ya da doktrini kapalı AI üye yazılmaz; gönüllü ikiden azsa kurulamaz, ikiyse yalnız onlar üye olur',()=>{
 const h=w('D0'),o=J(h,`(()=>{const out={};E.war[N[0].id]=N[0].war[0]=1;out.savas=councilVolunteer(N[0],E).why;N[1].rel[0]=-36;out.dusman=councilVolunteer(N[1],E).why;const r0=Object.keys(RACES).find(k=>RACES[k].dip<=.02);if(r0){const k=N[2].race;N[2].race=r0;out.irk=councilVolunteer(N[2],E).st;N[2].race=k;}
  only(4);out.dort=Q();out.uye=null;N[3].rel[0]=-90;out.az=Q();out.ret=same(()=>foundCouncil(E));N[1].rel[0]=-35;out.iki=Q();foundCouncil(E);out.uye=G.council.members;out.bekle=N.slice(0,4).map(o=>o.id);return out;})()`);
 assert.match(o.savas,/savaşta/);assert.match(o.dusman,/düşmanca/);assert.ok(o.irk===undefined||o.irk==='hayir');assert.deepEqual(o.dort.slice(0,3),[true,'',2]);assert.deepEqual(o.az.slice(0,3),[false,'gonullu',1]);assert.match(o.ret,/en az 2 gönüllü/);
 assert.deepEqual(o.iki.slice(0,3),[true,'',2]);assert.deepEqual(o.uye,[0,o.bekle[1],o.bekle[2]]);
});
test('K4 · insan asla kendiliğinden üye olmaz: çağrı bedelsiz, yanıtsız ve reddeden sayılmaz, kabul eden kurucu üye olur; ödeme yalnız kuruluşta ve bir kez',()=>{
 const h=w('D0'),o=J(h,`(()=>{const out={};only(2);N[1].ai=false;const X=N[1];out.once=Q();out.kur=same(()=>foundCouncil(E));const a=E.res.etk;out.cagri=councilInvite(E).ok;out.ikinci=same(()=>councilInvite(E));out.etk=E.res.etk===a;out.acik=Q();out.davet=councilInvitesFor(X).length;
  out.bekle=same(()=>foundCouncil(E));councilInviteReply(X,0,false);out.red=Q();councilInviteReply(X,0,true);out.ayni=same(()=>councilInviteReply(X,0,true));out.kabul=Q();round();const r=foundCouncil(E);out.son=[r.ok,a-E.res.etk,G.council.members.includes(X.id),G.cncCalls===undefined];out.cift=same(()=>foundCouncil(E));out.gec=same(()=>councilInviteReply(X,0,false));round();return out;})()`);
 assert.deepEqual([o.once[1],o.once[2]],['gonullu',1]);assert.match(o.kur,/davet gönder/);assert.deepEqual([o.cagri,o.etk,o.davet],[true,true,1]);assert.match(o.ikinci,/zaten açık/);assert.match(o.bekle,/gönüllü/);
 assert.deepEqual([o.acik[2],o.red[2],o.kabul[0]],[1,1,true]);assert.match(o.ayni,/zaten kayıtlı/);assert.deepEqual(o.son,[true,350,true,true]);assert.match(o.cift,/zaten kurulmuş/);assert.match(o.gec,/geçerli değil/);
});
test('K5 · iptal, süre ve ölüm: geri çekme ve 150 gün dolması Etki götürmez / getirmez; geri çekilen çağrıda onay sayılmaz, yeniden açılınca kabul yeniden sorulur; reddeden yeniden rahatsız edilmez; sahte yanıt iz bırakmaz',()=>{
 const h=w('D0'),o=J(h,`(()=>{const out={};only(2);const X=N[1],a=E.res.etk;X.ai=false;councilInvite(E);councilInviteReply(X,0,true);out.ok=Q()[0];councilInviteCancel(E);out.geri=[Q()[0],councilInvitesFor(X).length,E.res.etk-a];out.cift=same(()=>councilInviteCancel(E));out.kapali=same(()=>councilInviteReply(X,0,false));
  councilInvite(E);out.yeniden=Q()[0];councilInviteReply(X,0,false);councilInviteCancel(E);councilInvite(E);out.sus=councilCallOf(0).ans[X.id];out.sahte=[same(()=>councilInviteReply(N[0],0,true)),same(()=>councilInviteReply(X,3,true)),same(()=>councilInviteReply(X,99,true))];
  G.day+=150;councilCallTick();out.surer=!!G.cncCalls;G.day+=1;out.gec=same(()=>councilInviteReply(X,0,true));councilCallTick();out.bitti=G.cncCalls===undefined;out.etk=E.res.etk-a;return out;})()`);
 assert.deepEqual([o.ok,o.geri,o.yeniden,o.sus,o.surer,o.bitti,o.etk],[true,[false,0,0],false,2,true,true,0]);for(const s of [o.cift,o.kapali,o.gec,...o.sahte])assert.ok(s);
});
test('K6 · ay 100 kongresi: yalnız gönüllüler; insan önceden çağrılır, yanıtsızsa üye değildir ve sonra katılabilir; kabul ederse kurucu üye; üçten az gönüllüde kurulmaz',()=>{
 const kur=(b,n=5)=>J(w(),`(()=>{for(const a of N)for(const b of N)if(a!==b)a.contact[b.id]=true;G.memAge=94;councilConventionCall();if(G.cncCalls)throw Error('erken');G.memAge=95;councilConventionCall();const c=councilInvitesFor(E);if(c.length!==1||c[0].by!==-1)throw Error('çağrı');${b};round();G.memAge=100;const r=foundCouncilByConvention();return [r,!!G.council&&G.council.members.includes(0),G.council?G.council.members.length:0,G.cncCalls===undefined,r&&joinCouncil(E)];})()`);
 const n=id(w()).length;assert.deepEqual(kur(''),[true,false,n,true,true]);assert.deepEqual(kur('councilInviteReply(E,-1,true)'),[true,true,n+1,true,false]);assert.deepEqual(kur('councilInviteReply(E,-1,false)'),[true,false,n,true,true]);
 assert.deepEqual(kur("N.slice(2).forEach(o=>o.dead=true)"),[false,false,0,false,false]);
});
test('K7 · AI aynı kapıdan geçer: hak ve gönüllü yoksa kuramaz, ödenmiş D0 ile kurar, kültür kapalı dünyada 60 ay beklemesi ve %18 zarı aynı (kültür açıkken bekleme / zar yok: KALİTE.1B); diplomasiye uzak AI D0 hakkını kullanmaz; gönüllü yetmezse oyuncuyu çağırır',()=>{
 const run=(b,on=true)=>J(w(),`(()=>{const A=N[0];for(const o of N){for(const q of N)if(o!==q){o.contact[q.id]=true;o.rel[q.id]=0;}o.res.etk=0;o.ethics.mil=0;}A.res.etk=1000;G.cncAge=0;${b};G.cfg.culture=${on};let r=RND_STATE,k=0;while(!G.council&&k++<120){${'councilCallTick();'}aiTryFoundCouncil();if(!G.council&&(${on}||G.cncAge<60)&&RND_STATE!==r)throw Error('zar');}
  return [!!G.council&&G.council.founder===A.id,G.cncAge,1000-A.res.etk,G.council?G.council.members.includes(0):null,!!councilCallOf(A.id)];})()`);
 assert.deepEqual(run(''),[false,120,0,null,false]);
 {const o=run("A.ethics.mil=-2",false);assert.equal(o[0],true);assert.ok(o[1]>=60);assert.deepEqual(o.slice(2,4),[350,false]);}
 for(const b of ["pay(A);A._prof=null;aiProfile(A).dip=.9","A.ethics.mil=-2;A._prof=null;aiProfile(A).dip=.9"]){const o=run(b);assert.equal(o[0],true,b);assert.ok(o[1]<60,b+o[1]);assert.deepEqual(o.slice(2,4),[350,false]);}
 assert.equal(run("pay(A);A._prof=null;aiProfile(A).dip=.4")[0],false);
 assert.equal(run("A.ethics.mil=-2;A.res.etk=349")[0],false);
 const cagri="A.ethics.mil=-2;A._prof=null;aiProfile(A).dip=.9;A.contact[0]=true;N.slice(2).forEach(o=>{A.contact[o.id]=false;})";assert.deepEqual(run(cagri).filter((x,i)=>[0,2,4].includes(i)),[false,0,true]);
 const kabul=J(w(),`(()=>{const A=N[0];for(const o of N)o.res.etk=0;${cagri};A.res.etk=1000;G.cncAge=61;aiTryFoundCouncil();councilInviteReply(E,A.id,true);aiTryFoundCouncil();return [G.council.members,A.res.etk];})()`);assert.deepEqual(kabul,[[id(w())[0],0,id(w())[1]],650]);
});
test('K8 · erken Konsey: ilk oturum Ticaret Standardı\'nındır, kurucu Borsa yasasını öne alamaz; sonra alabilir; D0 ödemesi geri alınamaz, düğüm kaybı kurulmuş Konseyi bozmaz',()=>{
 const h=w('D0'),o=J(h,`(()=>{const out={};E.res.etk=2000;foundCouncil(E);out.tasari=same(()=>proposeBill(E,'borsaKur'));let ay=0;while(!G.council.vote&&ay<40){councilTick();ay++;}out.ilk=[G.council.vote.key,ay];const v=G.council.vote;for(const m of G.council.members)if(!v.yes.includes(m)&&!v.no.includes(m))v.yes.push(m);finishCouncilVote();
  out.kabul=!!G.council.laws.ticaretStd;out.borsa=marketOpen();G.council.campaign=null;out.sonra=proposeBill(E,'borsaKur').ok;E.culture.done=[];E.culture.out-=40;E.culture.in-=40;councilTick();out.kalir=councilExists();return out;})()`);
 assert.match(o.tasari,/İlk oturum/);assert.equal(o.ilk[0],'ticaretStd');assert.ok(o.ilk[1]>=14,'ay '+o.ilk[1]);assert.deepEqual([o.kabul,o.borsa,o.sonra,o.kalir],[true,false,true,true]);return {ilkOturumAy:o.ilk[1]};
});
test('K9 · mevcut Konsey bozulmaz: eski kayıttaki üyelik, ilk yasa ve tasarı kuralı aynen; kayıt gidiş-dönüşü bayt eşit',()=>{
 const h=w();h.run("G.council={name:'Eski',founder:1,members:[0,1,2],laws:{},targeted:{},treasury:0,president:1,termStart:G.day,terms:{1:1},voteIn:7,vote:null,dead:false,pariahs:{},firstLaw:'ticaretStd'};E.res.etk=1000");
 h.sb.S=h.run('round()');const g=runtime();g.sb.S=h.sb.S;assert.equal(g.run('deserialize(S)'),true);assert.deepEqual(J(g,'G.council'),J(h,'G.council'));assert.equal(g.run('canProposeBill(G.emps[0]).ok'),true);assert.equal(g.run('G.cncCalls'),undefined);
});
test('K10 · çağrı kaydı: bayt eşit döner, bozuk satır oyunu kilitlemeden elenir, Konsey varken taşınmaz; eski sürüm kaydı aynen açılır',()=>{
 const h=w('D0');h.run('only(2);N[1].ai=false;councilInvite(E);councilInviteReply(N[1],0,true)');const g=roundTrip(h);assert.deepEqual(J(g,'G.cncCalls'),J(h,'G.cncCalls'));assert.equal(g.run('serialize()')===runtimeTwice(g),true);
 const c=J(h,'G.cncCalls[0]'),bad=[null,{...c,by:99},{...c,until:c.at},{...c,ans:null}];
 for(const b of bad)assert.equal(h.run(`councilCallsRestore(${JSON.stringify([b])})`),null,JSON.stringify(b));assert.deepEqual(J(h,`councilCallsRestore(${JSON.stringify([{...c,ans:{...c.ans,0:1,77:1,1:9}}])})[0].ans`),c.ans);
});
function runtimeTwice(g){const s=g.run('serialize()'),k=runtime();k.sb.S=s;assert.equal(k.run('deserialize(S)'),true);return k.run('serialize()');}
test('K11 · iki kültür yolu ve uzmanlaşma kilidi aynı; D0 ikinci yol sayılır, üçüncü yol açılmaz; Konsey hakkı yol açmaz',()=>{
 const h=w('E0'),o=J(h,`(()=>{const out={};pay();out.yol=culturePaths(E).trees;give(500);out.uc=same(()=>cultureAdopt(E,'B0'));out.cift=same(()=>cultureAdopt(E,'D0'));out.k=E.culture.k;return out;})()`);
 assert.equal(o.yol.length,2);assert.match(o.uc,/yol/);assert.ok(o.cift);
 const u=J(w('DA0'),`(()=>{give(500);return same(()=>cultureAdopt(E,'DH0'));})()`);assert.match(u,/uzmanlaş|kapa|seç/i);
});
S.end();
