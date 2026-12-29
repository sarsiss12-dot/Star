'use strict';
/* KÜLTÜR-V3-KALİTE.1A — host + misafir B (kurucu) + misafir C (davetli), ayrı Chromium, gerçek STARS arayüzü.
   KN1 B Gelişmiş Diplomasi'den D0 öder, hak host kararıyla açılır; KN2 çağrı / rıza / gizlilik; KN3 tek ödemeli kuruluş ve üç tarafta aynı kayıt; KN4 yetkisiz ve tekrar emir. */
module.exports=async X=>{const {test,pg,metrics,sleep,shot,assert,wait,tap,settle,cmd}=X;const M=metrics.kn={},H=()=>pg.H,B=()=>pg.B,C=()=>pg.C,E={};
 const clean=p=>p.evaluate(()=>{for(let i=0;i<6&&!document.getElementById('modal').classList.contains('hidden');i++)UI.closeModal();try{UI.act('closeDiplo');}catch{}});
 for(const n of ['B','C'])E[n]=await pg[n].evaluate(()=>MP1Join.empireId);
 /* fikstür: temas, Etki, kültür puanı; B yalnız C'yi, bir gönüllü AI'yı ve host'u tanır */
 Object.assign(E,await H().evaluate(([b,c])=>{try{UI.closeModal();}catch{}MP1Host.host.local({kind:'speed',value:0});G.council=null;delete G.cncCalls;const D=G.emps.find(e=>e.ai&&!e.wild&&!e.dead&&!e.crisisSide&&RACES[e.race].dip>.1),B=G.emps[b];
   for(const e of G.emps){if(e.wild)continue;e.civics=[];e.contact={};e.war={};e.ethics.mil=0;e.res.etk=1000;for(const o of G.emps)e.rel[o.id]=0;}for(const x of [0,c,D.id]){B.contact[x]=true;G.emps[x].contact[b]=true;}
   const s=cultureState(B);s.k+=40;s.in+=40;MP1Host.host.publish();return {D:D.id};},[E.B,E.C]));await settle('kn0');
 const hub=async(p,t)=>{await clean(p);await tap(p,'#grpEmp .grpHead');await tap(p,'#dipHubBtn');await wait(p,()=>UI.dipHubOpen());if(t)await tap(p,`[data-a="dipHubTab"][data-x="${t}"]`);};
 await test('KN1 misafir B: sol panel → Gelişmiş Diplomasi → Diplomatik Kurumlar gerçek dokunuşla ödenir; benimseme sürerken Konsey hakkı host kararıyla açılır',async()=>{
  await hub(B(),'yetki');assert.equal(await B().evaluate(()=>document.querySelector('.dipHub [data-cond="hak"]').dataset.ok),'0');await tap(B(),'.dipHub [data-a="cultureOpen"][data-x="D0"]');await tap(B(),'[data-a="cultureAsk"][data-x="D0"]');await tap(B(),'[data-a="cultureBuy"]');
  await wait(H(),b=>culturePaid(cultureView(G.emps[b])).some(x=>x.id==='D0'),E.B,20000);await settle('kn1');assert.equal(await H().evaluate(b=>cultureHas(G.emps[b],'D0'),E.B),false);
  await hub(B(),'yetki');await wait(B(),()=>document.querySelector('.dipHub [data-cond="hak"]')?.dataset.ok==='1',undefined,15000);await shot(B(),'kn1-yetki');});
 await test('KN2 davet: B çağırır, bedel kesilmez; C ve host kartı görür, oyun durmaz; C kabul, host red eder; C host\'un yanıtını görmez',async()=>{
  await clean(B());await B().evaluate(()=>UI.act('cncPane'));assert.equal(await B().locator('[data-a="cncFound"]').isDisabled(),true);await tap(B(),'[data-a="cncInvite"]');await wait(H(),b=>!!councilCallOf(b),E.B,15000);await settle('kn2');
  await wait(C(),()=>[...document.querySelectorAll('.nCard')].some(x=>/KONSEY DAVETİ/.test(x.innerText)),undefined,15000);await shot(C(),'kn2-kart');assert.equal(await H().evaluate(()=>councilInvitesFor(G.p).length),1);
  await hub(C(),'teklif');await tap(C(),'.cncAsk [data-a="cncReply"][data-x$=":y"]');await wait(H(),([b,c])=>councilCallOf(b)?.ans[c]===1,[E.B,E.C],15000);
  await H().evaluate(b=>UI.act('cncReply',b+':'+councilCallNo(councilCallOf(b))+':n'),E.B);await settle('kn2b');assert.equal(await H().evaluate(b=>councilCallOf(b).ans[0],E.B),2);
  assert.equal(await C().evaluate(()=>Object.keys(G.cncCalls[0].ans).length),1);assert.equal(await B().evaluate(()=>Object.keys(G.cncCalls[0].ans).length),2);assert.equal(await H().evaluate(b=>G.emps[b].res.etk,E.B),1000);});
 await test('KN3 kuruluş: çift basış tek 350 Etki; üyeler B, C ve gönüllü AI, reddeden host üye değil; üç dünyada aynı Konsey',async()=>{
  await clean(B());await B().evaluate(()=>UI.act('cncPane'));await wait(B(),()=>document.querySelector('[data-a="cncFound"]')&&!document.querySelector('[data-a="cncFound"]').disabled,undefined,15000);await shot(B(),'kn3-kur');
  await B().evaluate(()=>{const b=document.querySelector('[data-a="cncFound"]');b.click();b.click();});await wait(H(),()=>!!G.council,undefined,15000);await sleep(1500);await settle('kn3');
  const h=await H().evaluate(b=>[G.emps[b].res.etk,G.council.members.slice().sort((a,b)=>a-b),G.council.founder,G.council.name],E.B);assert.equal(h[0],650);assert.deepEqual(h[1],[E.B,E.C,E.D].sort((a,b)=>a-b));assert.equal(h[2],E.B);
  for(const [p,me] of [[B(),E.B],[C(),E.C]]){const r=await p.evaluate(()=>[G.council.name,G.council.members.length,inCouncil(G.p),G.council.members.slice()]);assert.deepEqual(r.slice(0,3),[h[3],3,true]);const real=r[3].map(x=>x===0?me:x===me?0:x).sort((a,b)=>a-b);assert.deepEqual(real,h[1]);}
  await B().evaluate(()=>UI.act('cncPane'));await shot(B(),'kn3-kuruldu');});
 await test('KN4 kurulduktan sonra: ikinci kuruluş, eski çağrıya yanıt ve sıra atlayan Borsa yasası reddedilir; Etki değişmez',async()=>{
  const e=()=>H().evaluate(b=>G.emps[b].res.etk,E.B),a=await e();for(const [n,x] of [['B',{kind:'councilFound'}],['B',{kind:'councilInvite'}],['C',{kind:'councilReply',by:E.B,accept:true}],['B',{kind:'bill',key:'borsaKur',target:null}]]){const r=await cmd(n,x);assert.notEqual(r.status,'ok',JSON.stringify([x,r]));}assert.equal(await e(),a);M.etk=a;await clean(B());await clean(C());await settle('kn4');});
};
