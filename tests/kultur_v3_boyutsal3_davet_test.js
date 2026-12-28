'use strict';
/* KÜLTÜR-V3-BOYUTSAL.3 A — toplu savaş davetinde sabit 8 / 16 sınırı yok (gerçek çalışma zamanı).
   STARS_CONTROL_ROOT=<PR #143 kökü> verilirse eski sürümle kayıt sınırı da koşar (D6); verilmezse NOT RUN yazar.
   Fikstür (açıkça): büyük / 26 AI / tohum 22, temas ve keşif açık, hedef 1; zenginlik ve ilişki vakada yazılır. */
const assert=require('assert/strict'),path=require('path'),fs=require('fs'),{runtime}=require('./helpers/runtime');
const {world:mpWorld,cmd:mpCmd}=require('./helpers/beta-fed-found0-mp-world.cjs');
const J=(h,s)=>JSON.parse(h.run('JSON.stringify('+s+')'));
let pass=0,fail=0;const test=(n,f)=>{try{f();pass++;console.log('PASS '+n);}catch(e){fail++;console.log('FAIL '+n+'\n  '+String(e&&e.stack||e).split('\n').slice(0,5).join('\n  '));}};
const FIX=`for(const e of G.emps){if(e.wild)continue;e.civics=[];e.overlord=null;for(const o of G.emps)if(e!==o&&!o.wild){e.contact[o.id]=true;e.ally[o.id]=false;e.war[o.id]=false;e.rel[o.id]=40;(e.intel||={})[o.id]=3;if(e.nap)delete e.nap[o.id];}for(const r of ['min','ene','ala','yiy','tuk','etk'])e.res[r]=9000;}for(const e of G.emps)if(isPurifier(e)){e.mizac=null;e._pers='tuccar';e._persAt=G.memAge;}G.feds=[];
 for(const s of G.sys)for(const e of G.emps)if(!e.wild&&!s.seen.includes(e.id))s.seen.push(e.id);
 for(const e of G.emps.filter(e=>!e.wild))for(const l of G.sys[e.home].lanes.filter(l=>G.sys[l].owner<0).slice(0,3))territoryOwnerSet(G.sys[l],e.id);
 var pact=(a,b,until=G.day+3000)=>{(a.nap||={})[b.id]=until;(b.nap||={})[a.id]=until;return until;};`;
const world=(ai=26,x='',root)=>{const h=runtime(root?{root}:{});h.run(`setupConfigError=()=>'';/* fikstür: arayüzün 16 AI deneysel kapısı; motorun teknik sınırı 48 */setupGame({...CFG,seed:22,size:'buyuk',aiCount:${ai},pirates:false});G.autoSave=false;var A=G.p,T=G.emps[1];${FIX}var TS=warFetihDefault(A,T).slice(0,1);${x}`);return h;};
const cmd=(h,c)=>J(h,`warCoalitionCommand(A,${JSON.stringify(c)})`),goal=h=>({target:1,goal:'fetih',targets:J(h,'TS')});
const inv=(h,list)=>cmd(h,{kind:'warInvite',...goal(h),list});
const ids=(a,b)=>Array.from({length:b-a+1},(_,i)=>a+i);
/* taze dünyanın ilk kaydı türetilmiş alanları tamamlar: kimlik ikinci turda ölçülür */
const load=(h,sv)=>h.run('deserialize('+JSON.stringify(sv)+')'),round=h=>{assert.equal(load(h,h.run('serialize()')),true);const a=h.run('serialize()');assert.equal(load(h,a),true);assert.ok(h.run('serialize()')===a,'Save8 gidiş dönüşü bayt eşit');h.run('A=G.p;T=G.emps[1]');return a;};
/* bekleyen kaydı motorun kendi satır kapısından üretir (AI anında yanıtlar; insan alıcı kancası bekletir) */
const pendAll=(h,list)=>J(h,`(()=>{const real=G.emps.map(e=>e.ai);for(const e of G.emps)if(e!==A&&e!==T)e.ai=false;let n=0;const r=warCoalitionCommand(A,${JSON.stringify({kind:'warInvite',...goal(h),list})},{human:()=>({ok:true,offer:++n})});G.emps.forEach((e,i)=>e.ai=real[i]);return r;})()`);

test('D1 9, 17 ve 24 aday tek komutta: hiçbir aday sessizce düşmez, her adaya bir sonuç; eski 8 sınırı yok',()=>{
 for(const n of [9,17,24]){const h=world(),r=inv(h,ids(2,n+1).map(member=>({member})));assert.equal(r.ok,true,JSON.stringify(r).slice(0,200));assert.equal(r.extra.results.length,n);assert.ok(r.extra.results.every(x=>['accepted','countered','rejected','pending'].includes(x.result)),JSON.stringify(r.extra.results));
  const p=J(h,'warCoalitionPending(A,1).invites');assert.ok(new Set(p.map(v=>v.member)).size===p.length);}});
test('D2 karma liste (normal, paktlı, işaretsiz paktlı, ittifaklı, temassız, bekleyen): her satır kendi gerekçesiyle; liste sırası korunur; tekrar gönderim ikinci teklif açmaz',()=>{
 const h=world(26,'pact(G.emps[5],T);pact(G.emps[6],T);G.emps[7].ally[1]=T.ally[7]=true;delete A.contact[8];');
 assert.equal(pendAll(h,[{member:9}]).extra.results[0].result,'pending');const l=ids(2,20).map(member=>({member,...(member===5?{breakNap:true}:{})})),r=inv(h,l).extra.results,by=id=>r.find(x=>x.member===id);
 assert.deepEqual(r.map(x=>x.member),l.map(x=>x.member));assert.notEqual(by(5).result,'blocked');assert.match(by(6).why,/saldırmazlık/i);assert.equal(by(7).result,'blocked');assert.equal(by(8).result,'blocked');assert.equal(by(9).result,'skip');
 const s=h.run('serialize()+G.rngState'),again=pendAll(h,[{member:9}]).extra.results[0];assert.equal(again.result,'skip');assert.ok(h.run('serialize()+G.rngState')===s,'dünya ve RNG aynı');
 const v=cmd(h,{kind:'warCoalition',target:1}).extra;assert.equal(v.limit,undefined);assert.equal(v.candidates.find(c=>c.id===9).state,'pending');assert.equal(v.candidates.length,24,'temassız devlet listede yok');});
test('D3 16\'dan çok canlı kayıt: hiçbiri budanmaz, Save8 gidiş dönüşü bayt eşit; geçmiş (ret) satırı eklenince yalnız geçmiş düşer',()=>{
 const h=world();assert.equal(pendAll(h,ids(2,22).map(member=>({member}))).extra.results.filter(x=>x.result==='pending').length,21);
 round(h);
 assert.equal(J(h,'warCoalitionPending(A,1).invites.length'),21);
 h.run(`(()=>{const p=warCoalitionPending(A,1);for(const m of [23,24])warInviteAdd(p,{member:m,at:G.day,expires:p.expires,state:'rejected',why:'x'});})()`);
 const rows=J(h,'warCoalitionPending(A,1).invites.map(v=>[v.member,v.state])');assert.equal(rows.filter(r=>r[1]==='pending').length,21);assert.equal(rows.filter(r=>r[1]==='rejected').length,0);});
test('D4 8\'den çok gerçek kabul: 12 ön taahhüt kaydedilir, yüklenir, tek son onayda hepsi savaşa girer, bedel bir kez',()=>{
 const h=world();h.run(`aiRespond=()=>({v:'kabul'});`);const r=inv(h,ids(2,13).map(member=>({member,give:[{t:'res',r:'ala',v:100}]})));assert.equal(r.extra.results.filter(x=>x.result==='accepted').length,12,JSON.stringify(r.extra));
 round(h);
 const q=cmd(h,{kind:'warCoalition',target:1}).extra;assert.equal(q.quote.members.length,12);assert.equal(q.quote.own.ala,1200);assert.equal(q.pledged.ala,1200);
 const L=cmd(h,{kind:'warLaunch',id:q.prep.id,stamp:q.quote.stamp,mode:'partial'});assert.equal(L.ok,true,JSON.stringify(L));assert.equal(J(h,'A.res.ala'),7800);assert.equal(J(h,'G.emps.filter(e=>e.id>1&&e.war[1]).length'),12);});
test('D5 toplam vaat stoğu aşarsa hiçbiri gitmez, boş hazırlık kalmaz; çok sayıda yetmeyen katılımcı son onayda tek tek ve gerekçeyle dışarıda kalır',()=>{
 const h=world(),s=h.run('serialize()+G.rngState'),bad=inv(h,ids(2,18).map(member=>({member,give:[{t:'res',r:'ala',v:600}]})));assert.equal(bad.ok,false);assert.match(bad.why,/Toplam vaat stoğunu aşıyor: 10200/);assert.ok(h.run('serialize()+G.rngState')===s,'dünya ve RNG aynı');
 assert.equal(inv(h,[{member:3},{member:3}]).ok,false);assert.equal(inv(h,ids(0,40).map(member=>({member}))).ok,false);
 h.run(`aiRespond=()=>({v:'kabul'});`);inv(h,ids(2,14).map(member=>({member})));
 h.run('for(const c of warCoalitionPending(A,1).commitments)if(c.member<13)c.terms.want.push({t:"res",r:"min",v:500});for(let i=2;i<13;i++)G.emps[i].res.min=10;');
 const q=J(h,'warCoalitionQuote(A,warCoalitionPending(A,1).id)');assert.equal(q.ok,true,q.why);assert.deepEqual(q.members,[13,14]);assert.equal(q.invalid.length,11);});
test('D6 eski sürüm sınırı: 16 ve altı davet / 8 ve altı kabul PR #143\'te açılır ve bayt eşittir; üstü eski sürümde bozulmadan reddedilir',()=>{
 const K=process.env.STARS_CONTROL_ROOT;if(!K){console.log('  NOT RUN (STARS_CONTROL_ROOT yok)');return;}
 const save=n=>{const h=world();pendAll(h,ids(2,n+1).map(member=>({member})));return round(h);},old=runtime({root:path.resolve(K)});old.run("setupGame({...CFG,seed:5,size:'orta',aiCount:3})");
 const a=save(16),b=save(17);assert.equal(old.run('deserialize('+JSON.stringify(a)+')'),true);assert.ok(old.run('serialize()')===a,'eski sürümde bayt eşit');assert.equal(old.run('deserialize('+JSON.stringify(b)+')'),false,'eski sürüm açık biçimde reddeder');assert.ok(old.run('serialize()')===a,'reddedilen yükleme dünyayı değiştirmez');
 const h=world();assert.equal(h.run('deserialize('+JSON.stringify(a)+')'),true);assert.ok(h.run('serialize()')===a);});
test('D7 onay ekranı: 24 aday tek listede, tek tek çıkarılır; liste değişince yeni / riskli aday kendiliğinden seçilmez, neden yazılır',()=>{
 const h=world(),r=J(h,`(()=>{const om=UI.openModal,sr=UI.surfaceRender;UI.openModal=()=>{};UI.surfaceRender=()=>{};try{
   const st=WarCoal.st={id:1,key:'fetih',sel:{targets:TS},picks:[],terms:{}};const load=()=>{WarCoal.view=warCoalitionCommand(A,{kind:'warCoalition',target:1,goal:'fetih',targets:TS}).extra;};
   delete A.contact[20];load();st.bulk={ids:null,out:new Set(),at:0};let b=WarCoal.bulkOf(null);const n0=WarBulk.chosen(b).length;st.bulk.out.add(4);const n1=WarBulk.chosen(WarCoal.bulkOf(null)).length,at0=st.bulk.at;
   A.contact[20]=true;pact(G.emps[10],T);delete G.emps[11].contact[1];load();b=WarCoal.bulkOf(null);const c=WarBulk.chosen(b).map(r=>r.id),html=WarBulk.html(b);
   return {n0,n1,c20:c.includes(20),c10:c.includes(10),c11:c.includes(11),n:c.length,note:b.note,re:st.bulk.at>at0,shown:/bulkNote/.test(html),rows:(html.match(/data-bulk=/g)||[]).length,foot:WarBulk.foot(b)};}finally{UI.openModal=om;UI.surfaceRender=sr;}})()`);
 assert.equal(r.n0,24);assert.equal(r.n1,23);assert.deepEqual([r.c20,r.c10,r.c11],[false,false,false]);assert.equal(r.n,21);assert.match(r.note,/artık uygun/);assert.match(r.note,/şart değişti/);assert.match(r.note,/listeden çıktı/);assert.equal(r.re,true);assert.equal(r.shown,true);assert.equal(r.rows,24);assert.match(r.foot,/21 Devlete/);});
test('D8 kısa metin paketi: 62 aday × 6 öğe misafir çerçevesine sığar, birebir açılır; bozuk metin reddedilir',()=>{
 const h=world(3),l=ids(2,63).map(member=>({member,give:[...['min','ene','ala','yiy','tuk'].map(r=>({t:'res',r,v:10000000})),{t:'passage'}],...(member%2?{breakNap:true}:{}),...(member%3?{}:{breakAlly:true})}));
 h.sb.L=JSON.stringify(l);const t=h.run('warInvitePack(JSON.parse(L))');assert.ok(t.length<6500,'uzunluk '+t.length);const back=J(h,`warInviteUnpack(${JSON.stringify(t)})`),n=x=>JSON.stringify(x.map(r=>[r.member,!!r.breakNap,!!r.breakAlly,r.give]));assert.equal(n(back),n(l));
 for(const x of ['','2','2::;','2:x:min5','2:n:min-5','2:n:min5,','a:n:','2:n:min123456789','200:n:'])assert.equal(h.run(`warInviteUnpack(${JSON.stringify(x)})`),null,x);});
/* ---- çok oyunculu: gerçek mp-core komutları ---- */
const mp=(x='')=>{const h=mpWorld();h.run(`setupConfigError=()=>'';/* fikstür: arayüzün 16 AI deneysel kapısı; motorun teknik sınırı 48 */setupGame({...CFG,seed:22,size:'buyuk',aiCount:26,pirates:false});G.autoSave=false;for(const id of [1,3,4])G.emps[id].ai=false;${FIX}for(const e of G.emps)if(!e.wild&&e!==G.emps[1]){}var B=G.emps[1],TS=(()=>{B.mapOwners||={};for(const s of G.sys)if(s.owner===2)B.mapOwners[s.id]=2;return warFetihDefault(B,G.emps[2]).slice(0,1);})();${x}`);return h;};
test('D9 MP misafir: 22 adaylık davet (uzun liste kısa metinle), aday başına tek sonuç, insanlara tek bekleyen teklif; aşan toplam ve bozuk biçim reddi yan etkisiz',()=>{
 const h=mp(),to=[3,4,...ids(5,24)],g={target:2,goal:'fetih',targets:J(h,'TS')},give=[{t:'res',r:'ala',v:100},{t:'res',r:'min',v:50}];h.sb.L=JSON.stringify(to.map(member=>({member,give})));const pack=h.run('warInvitePack(JSON.parse(L))');
 const n0=J(h,'MP.dip.offers.length'),bad=mpCmd(h,'B',{kind:'warInvite',...g,list:to.map(member=>({member,give:[{t:'res',r:'ala',v:900}]}))});assert.notEqual(bad.status,'ok');assert.match(JSON.stringify(bad),/Toplam vaat/);
 for(const x of [{pack:'zz'},{pack,list:[{member:3}]},{},{pack:'3::etc5'},{pack:'3::min5;3::min5'}])assert.notEqual(mpCmd(h,'B',{kind:'warInvite',...g,...x}).status,'ok',JSON.stringify(x).slice(0,60));
 assert.equal(J(h,'MP.dip.offers.length'),n0);assert.equal(J(h,'(G.warLedger.preparations||[]).length'),0);
 const r=mpCmd(h,'B',{kind:'warInvite',...g,pack});assert.equal(r.status,'ok',JSON.stringify(r).slice(0,300));assert.equal(r.extra.results.length,22);assert.ok(!r.extra.results.some(x=>['blocked','skip'].includes(x.result)),JSON.stringify(r.extra.results));
 for(const id of [3,4])assert.equal(J(h,`MP.dip.offers.filter(r=>r.status==='pending'&&r.to===${id}&&r.from===1).length`),1);
 const again=mpCmd(h,'B',{kind:'warInvite',...g,pack:'3::;4::'});assert.ok(again.extra.results.every(x=>x.result==='skip'));});
test('D10 MP süren cephe: tek salt okuma bütün adayları verir; 22 adaya tek komut, host aday başına ayrı karar; taraf olmayan / yabancı cephe / aşan vaat reddi',()=>{
 const h=mp("pact(G.emps[3],G.emps[2]);");h.run("warAuthorize(G.emps[1],G.emps[2],{n:'t'});declareWar(G.emps[1],G.emps[2]);warAuthClear();");const front=J(h,'warLedgerFind(1,2).id'),rows=mpCmd(h,'B',{kind:'warFrontSupport',front}).extra.rows;assert.equal(rows.length,25);assert.equal(rows.find(r=>r.id===3).breakNap,true);
 assert.notEqual(mpCmd(h,'D',{kind:'warFrontSupport',front}).status,'ok','taraf olmayan okuyamaz');
 const members=[3,4,...ids(5,24)].filter(id=>rows.find(r=>r.id===id).ok),c={kind:'warSupportInvite',front,target:2,give:[{t:'res',r:'ala',v:100}],members,nap:[3]};assert.equal(members.length,22);const n0=J(h,'MP.dip.offers.length');
 for(const x of [{give:[{t:'res',r:'ala',v:900}]},{members:[3,3],nap:[]},{nap:[25]},{target:5},{front:99}])assert.notEqual(mpCmd(h,'B',{...c,...x}).status,'ok',JSON.stringify(x));assert.notEqual(mpCmd(h,'D',c).status,'ok');assert.equal(J(h,'MP.dip.offers.length'),n0);
 const noNap=mpCmd(h,'B',{...c,members:[3],nap:[]});assert.equal(noNap.extra.results[0].ok,false);assert.match(noNap.extra.results[0].why,/saldırmazlık/i);
 const r=mpCmd(h,'B',c);assert.equal(r.status,'ok',JSON.stringify(r).slice(0,300));assert.equal(r.extra.results.length,22);assert.ok(r.extra.results.every(x=>x.ok||x.why),JSON.stringify(r.extra.results));
 assert.equal(J(h,`MP.dip.offers.filter(r=>r.status==='pending'&&r.to===3&&r.from===1).length`),1);assert.equal(J(h,'!!G.emps[3].war[2]'),false,'gönderim rıza değildir');
 const again=mpCmd(h,'B',{...c,members:[3,4]});assert.ok(again.extra.results.every(x=>!x.ok&&/zaten bekliyor/.test(x.why)),JSON.stringify(again.extra));});
console.log(`GEÇEN: ${pass} KALAN: ${fail}`);if(fail)process.exitCode=1;
