'use strict';
/* SAHA-UX-ACİL.0 — gerçek runtime (Node vm).
   Fikstür: beş boş sistem küçük bir ağa bağlanır (başkent H; A ve B yakın, C uzak yoldan N üstünden, D sahipsiz uç); kaynak boldur, AI ticareti ve olaylar kapalı gün adımı. */
const assert=require('assert/strict'),path=require('path'),{runtime}=require('./helpers/runtime');
const ROOT=path.resolve(process.env.STARS_ROOT||path.join(__dirname,'..'));
let pass=0,fail=0;const test=(n,f)=>{try{const r=f();pass++;console.log('✓ '+n+(r?' '+JSON.stringify(r):''));}catch(e){fail++;console.log('✗ '+n+' — '+String(e&&e.stack||e).slice(0,900));}};
const J=(h,x)=>JSON.parse(h.run('JSON.stringify('+x+')'));
const STEP=`var RC=RemoteConstruction,adim=n=>{for(let i=0;i<n;i++){G.day+=1;RC.tick();stepFleets(1);structTick(1);}},dolu=k=>{for(const r of ['min','ene','yiy','tuk','ala','etk','ara'])G.p.res[r]=k;};`;
function dunya(o={}){
  const h=runtime({root:ROOT});h.run(`setupGame({...CFG,seed:22,size:'orta',aiCount:5,pirates:false,strategic:${!!o.strategic},culture:${!!o.culture}});G.autoSave=false;var E=G.p,H=G.sys[E.home];
   ${STEP}dolu(50000);G.fleets=G.fleets.filter(f=>f.e!==0);
   var [A,B,N,C,D]=G.sys.filter(s=>s.owner<0&&s.id!==H.id&&!s.nest&&!s.ruin&&!G.emps.some(e=>e.home===s.id)).slice(0,5);
   for(const s of G.sys)s.lanes=s.lanes.filter(l=>![A,B,N,C,D].some(x=>x.id===l));for(const s of [A,B,N,C,D])s.lanes=[];
   var bag=(a,b)=>{a.lanes.push(b.id);b.lanes.push(a.id);};bag(H,A);bag(H,B);bag(H,N);bag(N,C);bag(C,D);
   A.x=H.x+90;A.y=H.y;B.x=H.x-90;B.y=H.y;N.x=H.x;N.y=H.y+90;C.x=H.x;C.y=H.y+180;D.x=H.x;D.y=H.y+270;
   for(const s of [A,B,N,C,D]){for(const k of ['seen','surv'])if(!s[k].includes(0))s[k].push(0);s.built={};s.work=[];s.star.ozel=undefined;}H.built={};H.work=[];
   if(typeof TRADE_PATHS!=='undefined')TRADE_PATHS.clear?.();
   var ins=(s,ad)=>newFleet(E,s.id,[{c:'ins'}],ad),em=(s,k)=>RC.autoOrder(E,s.id,k,{queue:true}),durum=()=>RC.jobs(E).map(t=>[t.id,t.fleet,t.state]),kur=(s,k)=>s.built?.[k]===0,
     harca=(k0,r)=>k0[r]-E.res[r],bedel=(...ks)=>ks.reduce((n,k)=>n+(structCost(E,k).min||0),0);`);
  return h;
}
const K1='bilim_ist',K2='sensor';
const KEYS=(()=>{const h=dunya();return J(h,"structKeys().filter(k=>!STRUCTS[k].mega&&k!=='karakol'&&structAllowed(E,A,k)&&structAllowed(E,B,k)&&structAllowed(E,C,k))");})();
const [P,Q,R]=KEYS;

test('U1 · tek gemi, farklı sistemlerde ardışık iş: gemi uzaktayken tek emirle gider; meşgulken ikinci iş sırada bekler, gemi boşalınca kendiliğinden yapılır; her bedel bir kez',()=>{
  assert.ok(R,'üç uygun yapı '+KEYS);const h=dunya();
  const o=J(h,`(()=>{const f=ins(H,'Usta'),k0={...E.res},r=em(A,'${P}'),q=em(B,'${Q}'),out={r:[r.ok,r.queued,r.fleet===f.id,r.eta>0],q:[q.ok,q.queued,q.fleet],once:durum().map(x=>x.slice(1)),para:harca(k0,'min')};
    let ara=null;for(let i=0;i<900&&!(kur(A,'${P}')&&kur(B,'${Q}'));i++){adim(1);if(kur(A,'${P}')&&!ara)ara=[kur(B,'${Q}'),harca(k0,'min')];}
    return {...out,ara,son:[kur(A,'${P}'),kur(B,'${Q}'),harca(k0,'min'),bedel('${P}','${Q}')],kalan:RC.jobs(E).length,pool:'pool' in G.construction,gemi:f.building===undefined&&RC.idle(f)};})()`);
  assert.deepEqual(o.r,[true,false,true,true]);assert.deepEqual(o.q,[true,true,-1]);assert.deepEqual(o.once.map(x=>x[1]),['queued','queued']);assert.equal(o.para,0,'emirde ödeme yok');
  assert.equal(o.ara[0],false,'ikinci iş birinciden sonra');assert.deepEqual(o.son.slice(0,2),[true,true]);assert.equal(o.son[2],o.son[3],'iki bedel birer kez');assert.equal(o.kalan,0);assert.equal(o.pool,false,'boş sıra alanı yazılmaz');
});
test('U2 · iki gemi paralel; hedefteki gemi hemen başlar; üçüncü iş ilk boşalan gemiye gider',()=>{
  const h=dunya();
  const o=J(h,`(()=>{const f=ins(A,'Yerinde'),g=ins(H,'Uzakta'),a=em(A,'${P}'),b=em(B,'${Q}'),c=em(C,'${R}');adim(2);const ilk=[a.fleet===f.id&&a.eta===0,b.fleet===g.id,c.fleet,A.work.length];let es=false,kim=null;
    for(let i=0;i<1500&&!kur(C,'${R}');i++){adim(1);if(A.work.length&&B.work.length)es=true;const t=RC.jobs(E).find(t=>t.system===C.id);if(t&&t.fleet>=0&&kim===null)kim=[t.fleet,kur(A,'${P}'),kur(B,'${Q}')];}
    return {ilk,es,kim,f:f.id,g:g.id,son:[kur(A,'${P}'),kur(B,'${Q}'),kur(C,'${R}')]};})()`);
  assert.deepEqual(o.ilk,[true,true,-1,1]);assert.equal(o.es,true,'iki inşaat aynı anda');assert.ok(o.kim&&(o.kim[1]||o.kim[2])&&!(o.kim[1]&&o.kim[2]),'ilk boşalan gemi aldı '+JSON.stringify(o.kim));assert.deepEqual(o.son,[true,true,true]);
});
test('U3 · gemi yokken iş kaybolmaz; yeni gemi yapar. Yolda kaybedilen geminin işi ödemesiz sıraya döner, öbür gemi yapar',()=>{
  const h=dunya();
  const o=J(h,`(()=>{const k0={...E.res},r=em(A,'${P}');adim(3);const bos=[r.ok,durum()[0][1],RC.jobs(E)[0].why];const f=ins(B,'İlk');adim(1);const al=durum()[0][1]===f.id;
    G.fleets=G.fleets.filter(x=>x!==f);adim(1);const kayip=[durum()[0].slice(1),harca(k0,'min'),RC.state().history.length];const g=ins(H,'İkinci');adim(500);return {bos,al,kayip,son:kur(A,'${P}'),para:harca(k0,'min')===bedel('${P}'),n:RC.state().history.filter(t=>t.state==='done').length};})()`);
  assert.equal(o.bos[0],true);assert.equal(o.bos[1],-1);assert.match(o.bos[2],/İnşaat gemisi yok/);assert.equal(o.al,true);assert.deepEqual(o.kayip,[[-1,'queued'],0,0]);assert.deepEqual([o.son,o.para,o.n],[true,true,1]);
});
test('U4 · mükerrer: aynı yapı sırada / yolda / inşada / kuruluyken ikinci kez alınmaz, dünya değişmez; aynı karta art arda dokunuş tek emir',()=>{
  const h=dunya();
  const o=J(h,`(()=>{const dene=()=>{const a=serialize(),r=em(A,'${P}');return [r.ok,serialize()===a];},out=[];em(A,'${P}');out.push(dene());ins(H,'U');adim(1);out.push(dene());adim(40);const w=A.work.length;out.push(dene());adim(500);out.push(dene());
    UI.refresh=()=>{};const id=G.construction.next;UI.act('autoBuild',B.id+':${Q}');UI.act('autoBuild',B.id+':${Q}');return {out,w,n:G.construction.next-id,msg:UI._autoBuildMsg};})()`);
  assert.deepEqual(o.out,[[false,true],[false,true],[false,true],[false,true]]);assert.equal(o.w,1);assert.equal(o.n,1);assert.equal(o.msg,null,'ikinci dokunuş hata da göstermez');
});
test('U5 · Nötroniyum platformu: birden çok iş alınır, iki gemi aynı sistemde ayrı ayrı bitirir; bedel iki kez, kayıtlar karışmaz',()=>{
  const h=dunya({strategic:true});
  const o=J(h,`(()=>{const S=STRUCTS.notron_kale;E.techs[S.tech]=1;for(const r in structCost(E,'notron_kale'))E.res[r]=50000;E.mods=E.mods||{};ins(H,'1');ins(H,'2');const k0={...E.res},a=em(H,'notron_kale'),b=em(H,'notron_kale');adim(3);const w=H.work.map(x=>x.remoteTask);
    if(!a.ok)return {hata:a.why};adim(900);return {ok:[a.ok,b.ok,a.fleet!==b.fleet],w,n:H.neutron?.units.length,para:harca(k0,'min')===bedel('notron_kale','notron_kale'),h:RC.state().history.map(t=>t.state)};})()`);
  assert.equal(o.hata,undefined,o.hata);assert.deepEqual(o.ok,[true,true,true]);assert.equal(new Set(o.w).size,2);assert.equal(o.n,2);assert.equal(o.para,true);assert.deepEqual(o.h,['done','done']);
});
test('U6 · iptal: sıradaki ve yoldaki iş ödemesiz kalkar, yoldaki gemi durur; başlamış inşaat iptal edilmez; başka devletin işi bulunmaz',()=>{
  const h=dunya();
  const o=J(h,`(()=>{const f=ins(H,'U'),k0={...E.res},a=em(C,'${P}').task,b=em(B,'${Q}').task;adim(2);const x=RC.cancelJob(E,b.id),y=RC.cancelJob(E,a.id),yol=f.path.filter(i=>!f.mv||i!==f.mv.to).length,yab=RC.cancelJob(G.emps[1],a.id).ok,ilk=[x.ok,y.ok,yol,harca(k0,'min'),RC.jobs(E).length,yab];adim(60);
    const c=em(A,'${R}').task;adim(60);const z=RC.cancelJob(E,c.id);return {ilk,z:[z.ok,z.why,c.state]};})()`);
  assert.deepEqual(o.ilk,[true,true,0,0,0,false]);assert.equal(o.z[0],false);assert.match(o.z[1],/ödendi/);assert.equal(o.z[2],'building');
});
test('U7 · kaynak: yetmezse emir kaynağın adıyla ve izsiz reddedilir; sıradayken biterse iş nedenini yazıp bekler, uygun işin önünü kesmez, kaynak gelince yapılır',()=>{
  const h=dunya();
  const o=J(h,`(()=>{dolu(0);const s0=serialize(),r=em(A,'${P}'),iz=serialize()===s0;dolu(50000);const pahali=['${P}','${Q}'].sort((a,b)=>structCost(E,b).min-structCost(E,a).min);em(A,pahali[0]);em(B,pahali[1]);dolu(50000);E.res.min=structCost(E,pahali[1]).min;ins(H,'U');adim(1);
    const ara=RC.jobs(E).map(t=>[t.key===pahali[0],t.fleet<0,t.why]);adim(400);const orta=[kur(A,pahali[0]),kur(B,pahali[1]),E.res.min];dolu(50000);adim(500);return {fark:structCost(E,pahali[0]).min-structCost(E,pahali[1]).min,r,iz,ara,orta,son:kur(A,pahali[0])};})()`);
  assert.equal(o.r.ok,false);assert.match(o.r.why,/yetersiz/);assert.equal(o.iz,true);assert.ok(o.fark>0,'bedelleri farklı iki yapı');
  const ucuz=o.ara.find(x=>!x[0]),pah=o.ara.find(x=>x[0]);assert.equal(ucuz[1],false);assert.equal(pah[1],true);assert.match(pah[2],/yetersiz.*sırada/);assert.deepEqual(o.orta,[false,true,0]);assert.equal(o.son,true);
});
test('U8 · rota kapanırsa: yoldaki iş sınırlı denemeden sonra başarısız olmaz, sıraya döner; gemi öbür uygun işi yapar; rota açılınca iş tamamlanır',()=>{
  const h=dunya();
  const o=J(h,`(()=>{const f=ins(H,'U'),t=em(C,'${P}').task;adim(1);N.nest={hp:1400,timer:9999};if(f.mv)f.mv=null,f.sys=H.id;f.path=[];adim(60);const kap=[t.state,t.fleet,t.why];em(B,'${Q}');adim(500);const ara=[kur(B,'${Q}'),kur(C,'${P}'),RC.jobs(E).length];delete N.nest;adim(600);
    return {kap,ara,son:kur(C,'${P}'),bas:RC.state().history.filter(x=>x.state==='failed').length};})()`);
  assert.deepEqual(o.kap.slice(0,2),['queued',-1]);assert.match(o.kap[2],/rota|tehdit/i);assert.deepEqual(o.ara,[true,false,1]);assert.equal(o.son,true);assert.equal(o.bas,0);
});
test('U9 · hedef yabancı olursa ya da yapı başka yoldan kurulursa iş gerekçeyle kapanır, ödeme yok; elle yönlendirilen geminin işi sıraya döner',()=>{
  const h=dunya();
  const o=J(h,`(()=>{const k0={...E.res};em(A,'${P}');em(B,'${Q}');A.owner=1;B.built['${Q}']=0;adim(1);const son=RC.state().history.map(t=>[t.state,t.why]);A.owner=-1;const para=harca(k0,'min');const f=ins(H,'U'),t=em(C,'${R}').task;adim(1);orderMove(f,A.id);const m=[t.fleet,t.state,t.why];adim(700);return {son,para,m,c:kur(C,'${R}')};})()`);
  assert.deepEqual(o.son.map(x=>x[0]),['failed','failed']);assert.match(o.son[0][1],/başka bir devletin/);assert.match(o.son[1][1],/zaten/);assert.equal(o.para,0);assert.equal(o.m[0],-1);assert.match(o.m[2],/elle yönlendirildi/);assert.equal(o.c,true);
});
test('U10 · kayıt: sırada, yolda ve inşada işler ortasından yüklenir, yüklenmemiş dünya ile aynı biter; bozuk sıra kaydı atılır; eski kayıttaki gemi arkası otomatik iş sıraya açılır',()=>{
  const h=dunya();h.run(`ins(A,'1');ins(H,'2');em(A,'${P}');em(C,'${Q}');em(B,'${R}');adim(2);`);
  h.sb.S=h.run('serialize()');const g=runtime({root:ROOT});g.sb.S=h.sb.S;assert.equal(g.run('deserialize(S)'),true);g.run(STEP+'G.autoSave=false;var E=G.p;');
  const f='[RemoteConstruction.jobs(G.p).map(t=>[t.id,t.fleet,t.system,t.key,t.state,t.eta]),G.p.res.min,G.sys.flatMap(s=>Object.keys(s.built||{}).map(k=>s.id+k)).length]';assert.deepEqual(J(g,f),J(h,f));assert.deepEqual(J(h,f)[0].map(x=>x[4]).sort(),['building','queued','travel']);
  for(let i=0;i<16;i++){h.run('adim(60)');g.run('adim(60)');assert.deepEqual(J(g,f),J(h,f),'gün '+i*60);}assert.equal(J(h,f)[0].length,0);
  const o=J(h,`(()=>{const id=A.id,ok={id:900,fleet:-1,empire:0,system:id,key:'${P}',state:'queued',auto:true},raw={v:1,next:1,queues:{},history:[],pool:[ok,{...ok,id:901,empire:77},{...ok,id:902,state:'building'},{...ok,id:903,fleet:5},{...ok,id:904,key:'yok'},{...ok,id:900},{...ok,id:905,auto:0},null]};RC.restore(raw);const n=RC.pool(E).map(t=>t.id),nx=RC.state().next;
    RC.restore({v:1,next:1,queues:{},history:[]});const bos='pool' in G.construction;const f=ins(H,'E'),e={fleet:f.id,empire:0,state:'queued',next:G.day,auto:true};RC.restore({v:1,next:5,history:[],queues:{[f.id]:[{...e,id:1,system:C.id,key:'capa_yok'},{...e,id:2,system:C.id,key:'${R}'},{...e,id:3,system:B.id,key:'${P}'},{...e,id:4,system:A.id,key:'${Q}',auto:false}]}});adim(1);return {n,nx,bos,eski:RC.jobs(E).map(t=>[t.id,t.fleet<0])};})()`);
  assert.deepEqual(o.n,[900]);assert.equal(o.nx,906);assert.equal(o.bos,false);assert.deepEqual(o.eski,[[2,false],[4,false],[3,true]]);
});
test('U11 · panel: gemi olsun olmasın tek katalog; her uygun yapı bir kez; eski listeler ve düğmeler yok; çizim rota aramaz ve dünyayı değiştirmez; yabancı sistemde kısa neden',()=>{
  const h=dunya({culture:true});
  const o=J(h,`(()=>{UI._hideLockedConstruction=true;View.selSys=A;View.sel=null;const ciz=s=>{View.selSys=s;return UI.p_sistem();},say=t=>(t.match(/data-a="autoBuild"/g)||[]).length,uygun=s=>structKeys().filter(k=>structAllowed(E,s,k)&&(G.cfg.strategic||!STRUCTS[k].deposit&&!STRUCTS[k].material)).length;
    const a=ciz(A),out={bos:[say(a),uygun(A),/data-catalog/g.test(a)&&a.match(/data-catalog/g).length]};const f=ins(A,'U');View.sel=f;const b=ciz(A);out.var=[say(b),b.match(/data-catalog/g).length];out.eski=/build2|remoteBuild|autoBuildQueue|BURAYA/.test(a+b);
    em(A,'${P}');em(B,'${Q}');UI._buildJobsOpen=true;let rota=0;const eg=explorationGraph;explorationGraph=function(){rota++;return eg.apply(this,arguments);};const s0=serialize(),q0=RND_STATE,c=ciz(A),d=ciz(B);explorationGraph=eg;out.rota=rota;out.iz=serialize()===s0&&RND_STATE===q0;
    out.is=[(c.match(/data-a="remoteCancel"/g)||[]).length,/data-state="pool"/.test(d),/Bütün inşaat işleri · 2/.test(d)];UI._hideLockedConstruction=false;const k=ciz(H);out.kilit=/Gereken araştırma|Gereken kültür/.test(k)&&say(k)===structKeys().filter(k=>!STRUCTS[k].deposit&&!STRUCTS[k].material).length;UI._hideLockedConstruction=true;
    const y=G.sys.find(s=>s.owner===1);if(!y.surv.includes(0))y.surv.push(0);const z=ciz(y);out.yab=[say(z),/başka bir devletin/.test(z)];out.filo=ArchiveUI.construction(f);return out;})()`);
  assert.equal(o.bos[0],o.bos[1]);assert.equal(o.bos[2],1);assert.deepEqual(o.var,[o.bos[0],1]);assert.equal(o.eski,false);assert.equal(o.rota,0);assert.equal(o.iz,true);assert.equal(o.is[0]>=2,true);assert.deepEqual(o.is.slice(1),[true,true]);assert.equal(o.kilit,true);assert.deepEqual(o.yab,[0,true]);
  assert.doesNotMatch(o.filo,/<select|remoteBuild/);assert.match(o.filo,/BEKLEME SIRASI · 1/);
});
test('U12 · AI yolu: hiçbir AI işi sıraya girmez, `pool` yalnız insan işi varken yazılır; insanın bekleyen işi AI kapısını kapatmaz',()=>{
  const h=dunya();
  const o=J(h,`(()=>{em(A,'${P}');const e=G.emps[1],g=newFleet(e,A.id,[{c:'ins'}],'AI');for(const r in e.res)e.res[r]=50000;for(const k of ['seen','surv'])if(!A[k].includes(1))A[k].push(1);const q=RC.gate(g,A.id,'${P}',{});RC.cancelJob(E,RC.jobs(E)[0].id);const bos='pool' in G.construction;for(let i=0;i<120;i++){G.day+=1;dailyTick(1);structTick(1);}for(const x of G.emps)if(x.ai)aiTurn(x);return {q:q.ok||q.why,bos,son:'pool' in G.construction,ai:RC.state().metrics.aiOrdered>=0};})()`);
  assert.doesNotMatch(String(o.q),/zaten bir görev/);assert.equal(o.bos,false);assert.equal(o.son,false);
});
const KU=`var ver=k=>{const s=cultureState(E);s.k+=k;s.in+=k;},ay=n=>{for(let i=0;i<n;i++){G.day+=30;cultureMonth();cultureTick(30);}},kart=()=>G.inbox.filter(n=>n.kind==='kultur').map(n=>n.key),hazir=()=>CULTURE_LIVE_IDS.filter(id=>cultureQuote(E,id).ok);`;
test('K1 · seçilebilir gelişme kart / haber üretmez (0,25× / 1× / 5×, çok eşik, harcayıp yeniden aşma); sayaç kuralla birebir; tamamlanma kartı kalır',()=>{
  const out=[];for(const mul of [.25,1,5]){const h=dunya({culture:true});h.run(KU+`G.cfg.cultureMul=${mul};G.inbox=[];`);
    out.push(J(h,`(()=>{const a=[UI.cultureReady().length,hazir().length];ay(8);ver(500);const b=[UI.cultureReady().length,hazir().length];ay(4);const id=UI.cultureReady()[0],q=cultureAdopt(E,id),c=[q.ok,UI.cultureReady().length,hazir().length];ver(300);ay(12);const s0=serialize();UI.cultureReady();UI.cultureHtml();
      return {a,b,c,k:kart(),bitti:cultureState(E).done.includes(id)&&id,told:cultureState(E).told.length,d:[UI.cultureReady().length,hazir().length],iz:serialize()===s0,html:/cuReady/.test(UI.cultureHtml())};})()`));}
  for(const o of out){for(const k of 'abcd')assert.equal(o[k].at(-1),o[k].at(-2),JSON.stringify(o));assert.ok(o.b[0]>1);assert.equal(o.c[0],true);assert.deepEqual(o.k,['culture-finished:0:'+o.bitti]);assert.equal(o.told,0);assert.equal(o.iz&&o.html,true);}
  return out.map(o=>o.b[0]);
});
test('K2 · eski kayıt: birikmiş "seçilebilir" kartları yüklemede kalkar, tamamlanma ve başka kartlar kalır; `told` alanı bozulmadan yüklenir',()=>{
  const h=dunya({culture:true});h.run(KU+`G.inbox=[];cultureState(E).told.push('E0','A0');const y=(key,kind='kultur',data='E0')=>UI.notify({kind,data,key,ico:'❂',cls:'sci',title:key,sub:''});y('culture-eligible:0:E0');y('culture-eligible:0:A0');y('culture-finished:0:E0');`);
  assert.equal(h.run('kart().length'),3);h.sb.S=h.run('serialize()');const g=runtime({root:ROOT});g.sb.S=h.sb.S;assert.equal(g.run('deserialize(S)'),true);
  assert.deepEqual(J(g,"[G.inbox.filter(n=>n.kind==='kultur').map(n=>n.key),G.p.culture.told]"),[['culture-finished:0:E0'],['E0','A0']]);
});
console.log(`GEÇEN: ${pass} KALAN: ${fail}`);if(fail)process.exitCode=1;
