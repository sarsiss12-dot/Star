'use strict';
/* KÜLTÜR-V3-KALİTE.1B — davet süresi / çağrı numarası, AI Konsey kararı, AI kültür seçimi (iki yol, tek uzmanlaşma, ilerleme, kilitli düğüm, puan muhasebesi) ve eldeki yeteneklerin sınırlı kullanımı. */
const {assert,J,cult,suite,runtime,STEP}=require('./helpers/kultur-v3-fixture');
const S=suite(),test=S.test;
const KON=`G.council=null;delete G.cncCalls;G.cfg.council='normal';E.ethics={...E.ethics,mil:-2};E.res.etk=1000;var N=G.emps.filter(o=>o!==E&&!o.dead&&!o.wild&&!o.crisisSide);for(const o of N){o.ai=true;o.race='meclis';o.ethics={mil:0,aut:0,mat:0};o.civics=[];E.contact[o.id]=o.contact[0]=true;E.war[o.id]=o.war[0]=false;E.rel[o.id]=o.rel[0]=0;o.res.etk=0;}
 N.slice(2).forEach(o=>{E.contact[o.id]=o.contact[0]=false;});var X=N[0],Y=N[1];X.ai=false;var g=()=>{const q=councilGate(E);return [q.ok,q.have,q.wait];};`;
/* A: denetlenen AI. Hareketsiz sınama dünyası: yalnız kültür turu koşar. */
const AI=`A.ai=true;A.race='meclis';A.civics=[];A.ethics={mil:0,aut:0,mat:0};A.colonies=[];Object.assign(A.res,{min:9000,ene:9000,ala:9000,yiy:900,tuk:900,etk:900});for(const o of G.emps)if(o!==A){A.war[o.id]=o.war[A.id]=false;}
 /* A'ya kontrollü tek koloni: E'nin sistemi A'ya devredilir */
 var koloni=()=>{const s=G.sys.find(s=>s.owner===0&&s.planets.some(p=>p.col)),p=s.planets.find(p=>p.col);s.owner=p.owner=A.id;A.home=s.id;A.colonies=[{s:s.id,p:s.planets.indexOf(p)}];E.colonies=E.colonies.filter(c=>c.s!==s.id);s.surv=[0,A.id];return s;};
 var prof=o=>{A._prof=null;Object.assign(aiProfile(A),{war:.3,exp:.3,sci:.3,eco:.3,dip:.3,turtle:.3,spy:.3},o);},goal=k=>{A.aiStrategy=k?{objective:{kind:k}}:undefined;};prof({});
 function yol(n){const L=[];for(let i=0;i<n;i++){G.day+=30;G.memAge++;cultureTick(30);for(const j of A.culture.jobs)j.day=Math.max(j.day,0);aiCultureTurn(A);}return cultureView(A);}
 var ilk=()=>{const s=aiCultureScores(A);return aiCultureBest(A,s).k;};`;
const k=()=>{const h=cult();h.run(KON);return h;},a=(...ids)=>{const h=cult();h.run(AI+ids.map(i=>`chain('${i}',A);`).join(''));return h;};
const H=runtime(),LOCK=new Set(JSON.parse(H.run("JSON.stringify(CULTURE_NODES.filter(n=>!cultureAvailable(n.id)).map(n=>n.id))")));

test('B1 · süresi dolan davet: kabul ay başı süpürmesinden önce de sayılmaz, yanıtlanamaz, kapıyı açmaz; son gün hâlâ geçerlidir',()=>{
 const o=J(k(),`(()=>{const out=[];councilInvite(E);councilInviteReply(X,0,true,councilCallOf(0).n);out.push(g());G.day=councilCallOf(0).until;out.push(g());G.day+=.5;out.push(g(),councilCallLive(councilCallOf(0)),councilInvitesFor(X).length,councilInviteReply(X,0,true).ok,foundCouncil(E).ok,/Oyunculara davet gönder/.test(UI.councilGateHtml(E,true)));return out;})()`);
 assert.deepEqual(o,[[true,2,0],[true,2,0],[false,1,1],false,0,false,false,true]);
});
test('B2 · çağrı numarası: geri çekilip aynı gün yeniden açılan, süresi dolup yenilenen ve silinip doğan çağrı hep daha büyük numara alır; eski numaralı yanıt iz bırakmadan reddedilir; kabul sıfırlanır, ret kalır',()=>{
 const o=J(k(),`(()=>{Y.ai=false;Y.res.etk=0;const C=()=>councilCallOf(0),n=[];councilInvite(E);n.push(C().n);councilInviteReply(X,0,true,C().n);councilInviteReply(Y,0,false,C().n);councilInviteCancel(E);const kapali=councilInviteReply(X,0,true,n[0]).ok;councilInvite(E);n.push(C().n);const ans=[C().ans[X.id],C().ans[Y.id]];
  const why=same(()=>councilInviteReply(X,0,true,n[0]));const yeni=councilInviteReply(X,0,true,n[1]).ok;G.day=C().until+1;const r=councilInvite(E);n.push(C().n);const son=[r.ok,C().ans[X.id],G.cncCalls.length];G.day=C().until+1;councilCallTick();const silindi=!councilCallOf(0);councilInvite(E);n.push(C().n);return {n,kapali,ans,why,yeni,son,silindi};})()`);
 for(let i=1;i<o.n.length;i++)assert.ok(o.n[i]>o.n[i-1],o.n.join());assert.deepEqual([o.kapali,o.ans,o.yeni,o.son,o.silindi],[false,[0,2],true,[true,0,1],true]);assert.match(o.why,/yenilendi/);
});
test('B3 · kayıt: çağrı numarası gidiş-dönüşte aynı; numarasız eski çağrı 0 sayılır ve yanıtlanır; bozuk numara düşer; kongre çağrısı alan yazmaz',()=>{
 const h=k();h.run('councilInvite(E)');h.sb.S=h.run('serialize()');const y=f=>{const d=JSON.parse(h.sb.S);f(d);const g=runtime();g.sb.S=JSON.stringify(d);assert.equal(g.run('deserialize(S)'),true);return J(g,"[G.cncCalls[0].n??null,councilInviteReply(G.emps.find(e=>G.cncCalls[0].ans[e.id]!==undefined),0,true,councilCallNo(G.cncCalls[0])).ok]");};
 const n=J(h,'councilCallOf(0).n'),yer=d=>JSON.stringify(d).includes('cncCalls');assert.ok(yer(JSON.parse(h.sb.S)));const bul=(d,f)=>{const s=[d];while(s.length){const x=s.pop();if(x&&typeof x==='object'){if(Array.isArray(x.cncCalls))x.cncCalls.forEach(f);s.push(...Object.values(x));}}};
 assert.deepEqual(y(()=>{}),[n,true]);assert.deepEqual(y(d=>bul(d,c=>delete c.n)),[null,true]);for(const b of [-1,1.5,'7',null])assert.deepEqual(y(d=>bul(d,c=>{c.n=b;})),[null,true]);
 assert.equal(h.run("delete G.cncCalls;councilCallOpen(-1,[X.id],90);'n' in G.cncCalls[0]"),false);
});
test('B4 · AI Konsey kararı: kültür açıkken oyuncuyla aynı kapı, sabit bekleme ve zar yok; savaş ya da krizde ertelenir; diplomasiye uzak AI kurmaz; Etki eksikse seçmeli harcama durur',()=>{
 const run=b=>J(k(),`(()=>{X.ai=true;for(const o of N){for(const q of N)if(o!==q){o.contact[q.id]=true;o.war[q.id]=false;o.rel[q.id]=0;}o.ethics.mil=0;}E.ethics.mil=0;X.ethics.mil=-2;X.res.etk=1000;X._prof=null;aiProfile(X).dip=.75;X.aiStrategy=undefined;G.cncAge=0;${b};const r=RND_STATE,q=canFoundCouncil(X),s=aiCouncilSaving(X);aiTryFoundCouncil();return [!!G.council,q.ok,s,!!G.council||RND_STATE===r];})()`);
 assert.deepEqual(run(''),[true,true,false,true]);assert.deepEqual(run('aiProfile(X).dip=.4'),[false,true,false,true]);assert.deepEqual(run('X.war[Y.id]=Y.war[X.id]=true'),[false,true,false,true]);assert.deepEqual(run("X.aiStrategy={objective:{kind:'recovery'}}"),[false,true,false,true]);
 assert.deepEqual(run('X.res.etk=349'),[false,false,true,true]);assert.deepEqual(run('X.res.etk=349;G.cfg.culture=false'),[false,false,false,true]);assert.deepEqual(run('X.ethics.mil=0'),[false,false,false,true]);
});
test('B5 · ilerleme: AI giriş → ortak → uzmanlaşma → zorunlu → ikinci yol → isteğe bağlı sırasıyla sürer; en çok iki yol, yolda tek uzmanlaşma, kilitli düğüm / zirve / sentez yok; ödenen puan kazanılandan düşer; RNG çekilmez',()=>{
 for(const p of ['{war:.9}','{spy:1}','{dip:.9}','{eco:1}','{sci:1,exp:.6}']){const h=a(),o=J(h,`(()=>{prof(${p});give(3000,A);const r=RND_STATE,b=cultureState(A).k;let kur=0;const v=yol(160);return {r:RND_STATE===r,done:v.done,k:v.k,harc:v.out,b,trees:culturePaths(A).trees,specs:culturePaths(A).specs,iss:cultureEnvelopeIssue(JSON.parse(serialize()))};})()`);
  const cat=J(h,`CULTURE_NODES.map(n=>[n.id,n.tree,n.spec,n.kind,n.k])`),by=new Map(cat.map(n=>[n[0],n]));
  assert.equal(o.r,true);assert.equal(o.trees.length,2,p);assert.equal(o.iss,null);assert.equal(o.harc,o.done.reduce((s,i)=>s+by.get(i)[4],0));assert.equal(o.b-o.k,o.harc,'bedava puan yok');
  for(const t of o.trees){const l=o.done.map(i=>by.get(i)).filter(n=>n[1]===t);assert.deepEqual(l.slice(0,3).map(n=>n[3]),['giris','ortak','uzmanlik'],p);assert.equal(new Set(l.map(n=>n[2]).filter(Boolean)).size,1);assert.equal(l.filter(n=>n[3]==='zorunlu').length,2);}
  for(const i of o.done){assert.ok(!LOCK.has(i),i);assert.ok(by.get(i)[3]!=='sentez'&&(by.get(i)[3]!=='nihai'||i==='BB4'),i);}
  assert.equal(h.run('cultureAdopt(A,CULTURE_NODES.find(n=>!culturePaths(A).trees.includes(n.tree)).id).ok'),false);}
});
test('B6 · seçim ihtiyaca göre: farklı kimlik ve durumlar farklı dal seçer; başka devletin kültürü kararı değiştirmez; arındırıcı ve diplomasisiz tür ticaret / diplomasi yolu almaz',()=>{
 const t=b=>{const h=a();return h.run(`${b};ilk()`);},s=[['prof({war:1});goal("regional")',['AT']],['prof({turtle:1});goal("security")',['AK']],['prof({dip:1});goal("influence")',['DA','DH']],['prof({eco:1});goal("economy")',['EF','IM']],['prof({eco:.8,dip:.6});goal("trade")',['ET']],['prof({sci:1,exp:.4});goal("science");A.techs.f_sensor=1',['BB','BS']],['prof({spy:1})',['SH','SM']]];
 const got=s.map(([b])=>t(b));s.forEach(([b,w],i)=>assert.ok(w.includes(got[i]),b+' → '+got[i]));assert.ok(new Set(got).size>=6,got.join());
 const h=a();assert.equal(h.run(`(()=>{const x=JSON.stringify(aiCultureScores(A));for(const id of ['EF0','AT0'])chain(id,E);return x===JSON.stringify(aiCultureScores(A));})()`),true);
 for(const b of ["A.civics=['purify']","A.race=Object.keys(RACES).find(k=>RACES[k].dip<=.02)||'x'"]){const h=a();const r=h.run(`${b};RACES[A.race]&&(isPurifier(A)||RACES[A.race].dip<=.02)?(prof({dip:1}),JSON.stringify([ilk(),aiCultureBest(A,aiCultureScores(A),'diplomasi')])):''`);if(r){const [x,d]=JSON.parse(r);assert.ok(!['ET','DA','DH'].includes(x));assert.equal(d,null);}}
 return got;
});
test('B7 · özel materyal kapalıyken Egzotik Fizik seçilmez, açıkken uygun AI seçebilir',()=>{
 const run=on=>J(a(),`(()=>{G.cfg.strategic=${on};prof({sci:1,war:.8});goal('science');A.res.nul=5;const b=aiCultureBest(A,aiCultureScores(A),'bilim');give(400,A);yol(40);return [b.k,cultureView(A).done.filter(x=>/^BE/.test(x)).length];})()`);
 const kapali=run(false),acik=run(true);assert.notEqual(kapali[0],'BE');assert.equal(kapali[1],0);assert.equal(acik[0],'BE');assert.ok(acik[1]>0);
});
test('B8 · puan biriktirme: sırası gelen düğüm için beklenir, süren düğümün ardılına puan ayrılır, yalnız artan puan ikinci yola gider; 40 puanın altında seçim yok',()=>{
 const o=J(a('E0','E1','EF0'),`(()=>{prof({eco:1});const s=cultureState(A),set=n=>{s.k=n;},p=()=>aiCulturePick(A),out=[];set(39);out.push(p());set(74);out.push(p());set(75);out.push(p());cultureAdopt(A,'EF1',cultureView(A).rev);
  const z=CULTURE_BY_ID.get('EF2').k;set(z+39);out.push(p());set(z+40);const q=p();out.push(CULTURE_BY_ID.get(q)?.kind,CULTURE_BY_ID.get(q)?.tree!=='ekonomi');return out;})()`);
 assert.deepEqual(o,[null,null,'EF1',null,'giris',true]);
});
test('B9 · BB4: portal işe yarıyorsa bedeli biriktirilir ve alınır, yaramıyorsa ikinci yola geçilir; kilitli zirveler hiç denenmez',()=>{
 const run=v=>J(a('BB1','BB2'),`(()=>{prof({sci:1});aiCulturePortalWorth=()=>${v};const s=cultureState(A),out=[];s.k=200;G.memAge=3-A.id%3;out.push(aiCulturePick(A));s.k=300;out.push(aiCulturePick(A));return out;})()`);
 assert.deepEqual(run(true),[null,'BB4']);const n=run(false);assert.ok(n[0]&&n[0]!=='BB4');
 assert.equal(a('EF2').run("prof({eco:1});cultureState(A).k=2000;const D=new Set();for(let i=0;i<60;i++){const x=aiCulturePick(A);if(x)D.add(x);G.memAge++;if(!cultureAdopt(A,x,cultureView(A).rev).ok)G.day+=30;cultureTick(600);}[...D].some(x=>CULTURE_BY_ID.get(x).kind==='nihai'&&x!=='BB4'||CULTURE_BY_ID.get(x).kind==='sentez')"),false);
});
test('B10 · yetkiler: insan devletine, kültürsüz dünyaya, elenmiş devlete dokunmaz; kapalı dünyada istek listesi boş, ayrım 0',()=>{
 const h=a();h.run("give(500,E);give(500,A);A.ai=false");assert.equal(h.run('same(()=>{aiCultureTurn(E);aiCultureTurn(A);return {ok:false,why:"x"};})'),'x');h.run("A.ai=true;chain('EF2',A)");
 assert.deepEqual(J(h,`(()=>{const p=aiEconomyPlan(A);const x=aiCultureWants(A,p).slice();G.cfg.culture=false;return [x,aiCultureWants(A,p),aiCultureAlloy(A,p,aiShipInventory(A)),aiCouncilSaving(A)];})()`),[['modul_dokum'],[],0,false]);
});
test('B11 · yetenek komutları: olağan kapı ve bedel; rezervin altında, kritik ekonomide ve ayda ikiden çok komut yok; başarısız deneme iz bırakmaz',()=>{
 const o=J(a('EF2'),`(()=>{const s=koloni();put(s.id,'modul_dokum',A);const say=()=>cultureOps(A,'parti').length;A.res.min=289;const x=serialize();aiCultureTurn(A);const az=[say(),serialize()===x];A.res.min=9000;const m=A.res.min,e=A.res.ene;aiCultureTurn(A);const bir=[say(),m-A.res.min,e-A.res.ene];aiCultureTurn(A);return {az,bir,iki:say()};})()`);
 assert.deepEqual(o,{az:[0,true],bir:[1,90,40],iki:1});
});
test('B12 · tesis: istenen kültür yapısı olağan inşaat aramasından bir kez seçilir; alaşım barışta ayrılır, savaşta, düşman komşuda, zayıf donanmada ya da maden yetmeyecekse ayrılmaz',()=>{
 const o=J(a('EF2'),`(()=>{const p=aiEconomyPlan(A),i={combatUsage:A.cap},s=koloni();p.rows.ene.net=20;p.critical=false;for(const x of G.emps){A.rel[x.id]=0;A.contact[x.id]=true;}
  G.fleets.push({id:9999,e:A.id,sys:s.id,path:[],mv:null,ships:[{c:'ins',h:1}]});const q=()=>Math.round(aiCultureAlloy(A,p,i)),out={sec:aiCultureSiteFor(A,s,'modul_dokum'),baris:q()};A.war[0]=true;out.savas=q();A.war[0]=false;A.rel[0]=-60;out.dusman=q();A.rel[0]=0;out.donanma=Math.round(aiCultureAlloy(A,p,{combatUsage:0}));const m=A.res.min;A.res.min=0;A.inc.min=0;out.maden=q();A.res.min=m;put(s.id,'modul_dokum',A);out.kuruldu=aiCultureWants(A,p).length;return out;})()`);
 assert.deepEqual(o,{sec:true,baris:150,savas:0,dusman:0,donanma:0,maden:0,kuruldu:0});
});
test('B13 · yükleme: 30 ay doğal oyunda kaydedilip yüklenen dünya aynı kültür kararlarını sürdürür; bütün AI\'lar yol seçer',()=>{
 const h=runtime();h.run(STEP+"setupConfigError=()=>'';setupGame({...CFG,size:'orta',aiCount:5,seed:23,culture:true});G.p.ai=true;G.autoSave=false;step(22)");h.sb.S=h.run('serialize()');const g=runtime();g.run(STEP);g.sb.S=h.sb.S;assert.equal(g.run('deserialize(S)'),true);
 const q="G.emps.filter(e=>e.culture&&!e.dead).map(e=>[e.id,e.culture.done,e.culture.jobs.map(j=>j.id)])";h.run('step(18)');g.run('G.autoSave=false;step(18)');const x=J(h,q);assert.deepEqual(J(g,q),x);assert.ok(x.length>=5&&x.every(r=>r[1].length>=2)&&x.filter(r=>r[1].length>=3).length>=4,JSON.stringify(x))   /* istikrarı 0 olan devlet, oyuncu gibi, puan kazanmaz */;return x.map(r=>r[1].at(-1));
});
S.end();
