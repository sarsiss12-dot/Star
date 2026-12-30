'use strict';

const fs = require('node:fs');
const path = require('node:path');
const { assert, J, suite, runtime } = require('./helpers/kultur-v3-fixture');
const { firma } = require('./helpers/kultur-v3-kalite3-fixture');
const S = suite();

function works(cut=20) {
  const h = firma();
  h.run(`
    function install(cut, b=X) {
      const u=basvur(b,40,cut,10);
      if(!cultureCommand(A,'yanit',[0,u,1]).ok)throw Error('imza');
      ins(3);must('sirket_kur',u);gun(260);
      if(fir(u).st!==2)throw Error('inşaat');
      return u;
    }
    var U=install(${cut});
    function days4(n,close=true,denominator=2){
      for(let i=0;i<n*denominator;i++){
        const month=Math.floor(G.day/30),dt=1/denominator;
        G.day+=dt;cultureTick(dt);
        if(close&&Math.floor(G.day/30)>month)cultureMonth();
      }
    }
    function boundary(){const n=Math.ceil(G.day/30)*30;days4(n-G.day,false);fir(U).prod.work=0;}
    function result(){const p=fir(U).prod;return [p.stock,p.last?.gross,p.last?.share,p.last?.local,p.last?.energy];}
    function restore(s){if(!deserialize(s))throw Error(JSON.stringify(saveLoadReject()));E=G.p;A=G.emps[1];C=G.emps[2];S3=G.sys[3];}
  `);
  return h;
}

S.test('Ü1 · %20/%30, 7 brüt, Enerji gideri, yerel depo ve tek dönem',()=>{
  for(const cut of [20,30]){
    const h=works(cut);
    const r=J(h,`(()=>{boundary();const z=[E.res.min,A.res.min,E.res.ene,RND_STATE];EconomyLedger.sync();
      days4(30,true,${cut===20?16:2});const a=result(),n=G.economyHistory.next;cultureMonth();
      const out={flow:a,stock:[E.res.min-z[0],A.res.min-z[1],E.res.ene-z[2]],again:G.economyHistory.next===n,
       rng:RND_STATE===z[3],ledger:[E,A].map(o=>EconomyLedger.view(o).events.filter(x=>x.kind==='company').map(x=>x.changes))};
      const before=JSON.stringify([E.res,A.res,fir(U).prod]);empireIncome(E);UI.firmHtml();out.read=before===JSON.stringify([E.res,A.res,fir(U).prod]);return out;})()`);
    const share=7*cut/100;
    assert.deepEqual(r.flow,[42000*(100-cut)/100,42000,share*6000,42000*(100-cut)/100,2]);
    assert.equal(r.stock[0],0);assert.ok(Math.abs(r.stock[1]-share)<1e-9);assert.equal(r.stock[2],-2);
    assert.ok(r.again&&r.rng&&r.read);
    assert.deepEqual(r.ledger[0],[{ene:-2},{}]);
    assert.equal(r.ledger[1].length,1);
  }
});

S.test('Ü2 · yarım ay, savaş/ambargo/abluka: askıdaki günler üretmez ve bedel almaz; son gün başlayan askı önceki 29 geçerli günü silmez',()=>{
  for(const stop of ['E.war[1]=true','E.embargo[1]=true','S3.cr=1']){
    const h=works();
    const r=J(h,`(()=>{boundary();const z=E.res.ene;${stop};days4(15);E.war={};E.embargo={};S3.cr=0;days4(15);
      const a=result(),cost=E.res.ene-z;days4(29);${stop};days4(1);const last=fir(U).prod.last.ticks;days4(30);return {a,cost,last,blocked:result(),energy:E.res.ene-z};})()`);
    assert.equal(r.a[1],21000);assert.equal(r.a[2],4200);assert.equal(r.cost,-1);assert.equal(r.last,58);assert.equal(r.blocked[1],58*700);assert.equal(r.blocked[0],16800+58*560);assert.ok(Math.abs(r.energy+1+58/30)<1e-9);
  }
});

S.test('Ü3 · enerji ve kapasite kısmi, 60 dönem boyunca tek pay ve depo korunumu',()=>{
  const h=works();
  const r=J(h,`(()=>{boundary();E.res.ene=1;days4(30);const partial=result(),empty=E.res.ene;
   days4(30);const again=result();E.res.ene=100;const z=A.res.min,log=[];
   for(let m=1;m<=60;m++){days4(30);if([1,12,24,60].includes(m))log.push([m,...result(),A.res.min-z,E.res.ene]);}
   return {partial,empty,again,log,cap:cultureFirmCapacity(),status:cultureFirmStatus(E,fir(U))};})()`);
  assert.equal(r.partial[1],21000);assert.equal(r.empty,0);assert.deepEqual(r.again,r.partial);
  assert.match(r.status,/dolu/i);
  assert.ok(r.cap-r.log[3][1]<560);assert.deepEqual(r.log[1].slice(1),r.log[3].slice(1));
  return r;
});

S.test('Ü4 · yenilemede eski süre eski payla bir kez kapanır, yeni pay yalnız sonraki güne uygulanır; fetih sonrası yeni rıza ve kendi sahasında sıfır yabancı pay',()=>{
  const h=works();
  const r=J(h,`(()=>{boundary();days4(30);const old=JSON.stringify(fir(U).prod.last),a=A.res.min;days4(15);
   fir(U).left=359;const q=basvur(X,40,30,5);if(!cultureCommand(A,'yanit',[0,q,1]).ok)throw Error('yenileme');
   const renewal={...fir(U).prod.last};const preserved=JSON.parse(old).id!==renewal.id&&JSON.parse(old).gross===42000;days4(15);const refreshed={...fir(U).prod.last};
   S3.owner=C.id;days4(30);const captured=JSON.stringify(fir(U).prod.last)===JSON.stringify(refreshed);
   S3.owner=E.id;days4(30);return {renewal,preserved,refreshed,captured,own:fir(U).prod.last,shareAfter:A.res.min-a};})()`);
  assert.ok(r.preserved&&r.captured);assert.deepEqual([r.renewal.gross,r.renewal.share,r.renewal.ticks],[21000,4200,30]);assert.notEqual(r.renewal.id,r.refreshed.id);assert.equal(r.renewal.period,r.refreshed.period);assert.equal(r.refreshed.gross,21000);assert.equal(r.refreshed.share,6300);
  assert.equal(r.own.share,0);assert.ok(Math.abs(r.shareAfter-1.75)<1e-9);
});

S.test('Ü5 · donmuş depo budanmaz, yeni şirket stok almaz, gerçek yıkım bir kez kayıp yazar',()=>{
  const h=works();
  const r=J(h,`(()=>{boundary();days4(30);const stored=fir(U).prod.stock;
   must('sirket_kapat',U);E.res.etk=5000;for(let i=0;i<11;i++)must('sirket_kapat',izin());
   const V=izin(),fresh=fir(V).prod??null;days4(365);const keep=fir(U).prod.stock;
   S3.planets[X].shattered=true;days4(1);const lost=fir(U).prod.lost;days4(1);
   const events=EconomyLedger.view(E).events.filter(x=>x.label==='Şirket stoku kaybı').length;
   return {stored,fresh,keep,lost,events,site:cultureFirmAt(3,X),issue:cultureEnvelopeIssue(JSON.parse(serialize()))};})()`);
  assert.equal(r.stored,r.keep);assert.equal(r.keep,r.lost);assert.equal(r.fresh,null);assert.equal(r.events,1);assert.equal(r.site,null);assert.equal(r.issue,null);
});

S.test('Ü6 · etkin ve donmuş Save8, yarım dönem devamı, bozuk stok/makbuz ve eski okuyucu',()=>{
  const h=works(),a=J(h,`(()=>{boundary();days4(30);days4(15);
   const a=serialize();days4(15);const b=result();restore(a);days4(15);const resumed=result();
   must('sirket_kapat',U);const c=serialize();restore(c);
   const invalid=['stock','id','period','total'].map(k=>{const d=JSON.parse(c),p=d.emps[0].culture.ops.find(w=>w.u===U).prod;
     if(k==='id')p.last.id='bozuk';else p[k]+=100000;return !!cultureEnvelopeIssue(d);});
   return {b,resumed,closed:fir(U).prod.stock,invalid};})()`);
  assert.deepEqual(a.b,a.resumed);assert.ok(a.closed>0);assert.ok(a.invalid.every(Boolean));
  if(process.env.STARS_CONTROL_ROOT){
    const root=path.resolve(process.env.STARS_CONTROL_ROOT),base=runtime({root});
    base.sb.T=h.run('serialize()');
    assert.equal(base.run('deserialize(T)'),false);
    const legacy=require(path.join(root,'tests/helpers/kultur-v3-kalite3-fixture.js')).firma();
    legacy.run('var U=kurulu()');
    const updated=runtime();
    const s=legacy.run('serialize()');updated.sb.S=base.sb.S=s;
    assert.equal(base.run('deserialize(S)'),true);
    assert.equal(updated.run('deserialize(S)'),true);
    // Eski okuyucunun kendi yükleme normalizasyonu da kontrol kolunda çalışır.
    assert.equal(updated.run('serialize()'),base.run('serialize()'));
    assert.equal(updated.run('cultureFirms(G.p)[0].prod'),undefined);
    const first=J(updated,`(()=>{const e=G.p,w=cultureFirms(e)[0],host=G.emps[w.e],start=host.res.min;
     const next=Math.floor(G.day/30+1)*30;
     while(G.day<next){G.day+=.5;cultureTick(.5);}
     cultureMonth();return [w.prod.stock,host.res.min-start,w.prod.last.ticks];})()`);
    assert.ok(first[0]>0&&first[0]<33600);
    assert.ok(first[1]>0&&first[1]<1.4&&first[2]<60);
  }
});

S.test('Ü7 · MP ayna yatırımcının deposunu yalnız ona, ev sahibinin makbuz payını ona verir; üçüncüde alan yok',()=>{
  const h=works();h.run(fs.readFileSync(path.resolve(__dirname,'../research/mp6/mirror.js'),'utf8'));
  const r=J(h,`(()=>{boundary();days4(30);const m=i=>StarsMirror.build(i,{cosmeticSeed:1,log:[],news:[]});
   const B=m(1),C=m(2),A=m(0),own=A.emps[0].culture.ops.find(w=>w.u===U);
   const row=B.emps[0].mpFirms.find(w=>w.u===U);
   return {owned:own.prod.stock,id:own.prod.last.id,receipt:row.receipt,private:row.prod??null,
    other:C.emps[0].mpFirms?.some(x=>x.receipt||x.prod||x.m!==undefined)||false,
    issue:cultureEnvelopeIssue(B)};})()`);
  assert.equal(r.owned,33600);assert.equal(r.receipt.share,8400);assert.equal(r.receipt.id,r.id);assert.equal(r.private,null);assert.equal(r.other,false);assert.equal(r.issue,null);
});

S.test('Ü8 · iki şirket ve olağan istasyon ayrı, süre sonunda stok donuyor, elenme kaybı bir kez yazılıyor',()=>{
  const h=works();
  const r=J(h,`(()=>{
    const v=install(30,X2),a=fir(U),b=fir(v);
    S3.planets.push({...S3.planets[X],i:S3.planets.length});
    S3.built={...(S3.built||{}),[K]:1};rebuildStructIndex();
    boundary();if(b.prod)b.prod.work=0;
    const mineral=A.res.min,energy=E.res.ene,normal=JSON.stringify(structBonus(A));
    days4(30);const total=UI.firmHtml().match(/data-firm-total="1">([^<]*)/)[1];const flow=[a.prod.stock,b.prod.stock,A.res.min-mineral,E.res.ene-energy];
    const same=normal===JSON.stringify(structBonus(A));
    a.left=.5;days4(1);const expired=[a.st,a.w,a.prod.stock];
    const last=b.prod.last.id;E.dead=true;days4(1);days4(1);
    const losses=EconomyLedger.view(E).events.filter(w=>w.label==='Şirket stoku kaybı').length;
    return {flow,total,same,expired,last:b.prod.last.id===last,losses,
      lost:[a.prod.lost,b.prod.lost],sites:[cultureFirmAt(3,X),cultureFirmAt(3,X2)]};
  })()`);
  assert.deepEqual(r.flow.slice(0,2),[33600,29400]);
  assert.match(r.total,/^2 kurulu tesis\. .*2 tesis: brüt 14 · ev sahibi 3,5 · depolara \+10,5 Mineral · bakım −4 Enerji/);
  assert.ok(Math.abs(r.flow[2]-3.5)<1e-9);
  assert.equal(r.flow[3],-4);
  assert.deepEqual(r.expired,[3,'sure',33600]);
  assert.ok(r.same&&r.last);
  assert.equal(r.losses,2);
  assert.deepEqual(r.lost,[33600,29400]);
  assert.deepEqual(r.sites,[null,null]);
});

S.test('Ü9 · kapatma ve süre dolumu o güne kadarki geçerli süreyi bir kez işler; fetih ve saha yok oluşu eski ruhsatın süresini düşürür; ay kapanışı ikinci kez yazmaz',()=>{
  const go=x=>{const h=works();return J(h,`(()=>{boundary();const z=[A.res.min,E.res.ene];days4(10);${x};const w=fir(U),a=[w.st,w.prod.last?.ticks??0,w.prod.stock,A.res.min-z[0],E.res.ene-z[1]];
    days4(25);cultureMonth();return {a,b:[w.prod.stock,A.res.min-z[0]],lost:w.prod.lost??0,issue:cultureEnvelopeIssue(JSON.parse(serialize()))};})()`);};
  const c=go(`must('sirket_kapat',U)`),e=go(`fir(U).left=.5;days4(.5)`);
  for(const r of [c,e]){assert.equal(r.a[0],3);assert.equal(r.a[1],20);assert.equal(r.a[2],20*560);assert.ok(Math.abs(r.a[3]-20*140/6000)<1e-9);assert.ok(Math.abs(r.a[4]+20/30)<1e-9);assert.deepEqual(r.b,[r.a[2],r.a[3]]);assert.equal(r.issue,null);}
  const f=go(`S3.owner=C.id;days4(1)`),s=go(`S3.planets[X].shattered=true;days4(1)`);
  assert.deepEqual([f.a[1],f.b],[0,[0,0]]);assert.deepEqual([s.a[0],s.a[1],s.b,s.issue],[3,0,[0,0],null]);
});

S.test('Ü10 · yatırımcı sistemi alırsa aynı sahaya olağan istasyon kurulamaz; şirket kapanınca saha açılır, donmuş stok istasyona geçmez; ev sahibinin yerli geliri şirketten etkilenmez',()=>{
  const h=works();
  const r=J(h,`(()=>{boundary();const inc=JSON.stringify(empireIncome(A));days4(30);const same=inc===JSON.stringify(empireIncome(A));
   S3.owner=E.id;S3.planets[X2].shattered=true;const shut=structPlacementIssue(E,S3,K);days4(30);const own=fir(U).prod.last.share,stock=fir(U).prod.stock;
   must('sirket_kapat',U);return {same,shut,own,open:structPlacementIssue(E,S3,K),stock,after:fir(U).prod.stock,min:Object.keys(S3.built||{}).includes(K)};})()`);
  assert.equal(r.same,true);assert.match(r.shut,/şirket sahası/);assert.equal(r.own,0);assert.doesNotMatch(r.open||'',/şirket/);assert.equal(r.stock,r.after);assert.equal(r.min,false);
});

S.test('Ü11 · defter: şirketten önce oluşan stok farkı kendi işleminin adını korur; geri alınan yenileme eski süreyi ve deftere yazılanı da geri getirir',()=>{
  const h=works();
  const r=J(h,`(()=>{boundary();days4(29.5,false);EconomyLedger.sync();const mark=EconomyLedger.state().next;
   EconomyLedger.observe('Dış işlem','other',()=>{E.res.min+=5;G.day+=.5;cultureTick(.5);cultureMonth();});
   const ev=EconomyLedger.view(E).events.filter(x=>x.id>=mark).map(x=>[x.label.split(' · ')[0],x.kind,x.changes]);
   days4(15);fir(U).left=359;const q=basvur(X,40,30,5),f=()=>JSON.stringify([fir(U),E.res.min,E.res.ene,A.res,EconomyLedger.view(E).events.filter(x=>x.kind==='company').length]),z=f();
   const T=CULTURE_TABLES.sirket_izin,sign=T.sign;T.sign=(e,w)=>{sign(e,w);return 'geri al';};const bad=cultureCommand(A,'yanit',[0,q,1]);T.sign=sign;
   return {ev,bad:bad.text,same:z===f(),un:EconomyLedger.view(E).unexplained.min};})()`);
  assert.deepEqual(r.ev[0].slice(0,2),['Dış işlem','other']);assert.equal(r.ev[0][2].min,5);assert.ok(r.ev.some(x=>x[1]==='company'&&x[2].ene<0));assert.ok(!r.ev.some(x=>x[1]==='unexplained'));
  assert.match(r.bad,/İmzalanamadı/);assert.equal(r.same,true);assert.equal(r.un,0);
});

S.test('Ü12 · gerçek ay motoru: monthTick bir dönem yazar, yeniden yüklenen kayıt aynı aya ikinci üretim eklemez, sonraki ay kesintisiz oyunla bayt bayt aynıdır',()=>{
  const h=works();
  const r=J(h,`(()=>{boundary();const ay=()=>{const m=Math.floor(G.day/30);do{G.day+=.5;dailyTick(.5);structTick(.5);colonyBuildTick(.5);if(Math.floor(G.day/30)>m)monthTick();}while(Math.floor(G.day/30)===m);};
   ay();const one=result(),save=serialize();cultureMonth();const again=JSON.stringify(result())===JSON.stringify(one);restore(save);const s1=serialize();cultureMonth();
   const loaded=JSON.stringify(result())===JSON.stringify(one);restore(save);ay();const x=JSON.stringify([fir(U).prod,E.res,A.res]);restore(save);ay();
   return {one,again,loaded,rt:s1===save,same:x===JSON.stringify([fir(U).prod,E.res,A.res]),two:result()[0]};})()`);
  assert.equal(r.one[1],42000);assert.ok(r.again&&r.loaded&&r.same);assert.equal(r.two,67200);
});

S.test('Ü13 · saha dizini: açma, kapatma, geri alma, yükleme ve gün değişiminde doğrudan taramayla aynı; aynı sahada iki açık şirketli kayıt reddedilir',()=>{
  const h=works();
  const r=J(h,`(()=>{const scan=()=>{const o=[];for(const s of G.sys)for(let b=0;b<s.planets.length;b++){let r=null;for(const e of G.emps)for(const w of e.culture?.ops||[])if(!r&&w.t==='sirket'&&w.s===s.id&&w.b===b&&w.st<3)r={by:e.id,u:w.u};o.push(JSON.stringify(r)===JSON.stringify(cultureFirmAt(s.id,b)));}return o.every(Boolean);};
   const out=[scan()],v=izin(X2);out.push(scan());must('sirket_kapat',v);out.push(scan());const s=serialize();must('sirket_kapat',U);out.push(scan());restore(s);out.push(scan());days4(1);out.push(scan());
   const d=JSON.parse(serialize()),l=d.emps[0].culture.ops,w=JSON.parse(JSON.stringify(l.find(x=>x.u===U)));w.u=9999;d.emps[2].culture={...JSON.parse(JSON.stringify(d.emps[0].culture)),ops:[{...w,e:1,prod:undefined,k:'maden'}]};
   return {out,two:cultureEnvelopeIssue(JSON.parse(JSON.stringify(d)))};})()`);
  assert.ok(r.out.every(Boolean),JSON.stringify(r.out));assert.match(r.two,/saha/);
});
S.end();
