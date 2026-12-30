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
    function days4(n,close=true){
      for(let i=0;i<n*2;i++){
        G.day+=.5;cultureTick(.5);
        if(close&&G.day%30===0)cultureMonth();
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
      days4(30);const a=result(),n=G.economyHistory.next;cultureMonth();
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

S.test('Ü2 · yarım ay, savaş/ambargo/abluka ve son gün kesintisi; işlenmemiş süreye bedel yok',()=>{
  for(const stop of ['E.war[1]=true','E.embargo[1]=true','S3.cr=1']){
    const h=works();
    const r=J(h,`(()=>{boundary();const z=E.res.ene;${stop};days4(15);E.war={};E.embargo={};S3.cr=0;days4(15);
      const a=result(),cost=E.res.ene-z;days4(29);${stop};days4(1);return {a,cost,blocked:result()};})()`);
    assert.equal(r.a[1],21000);assert.equal(r.a[2],4200);assert.equal(r.cost,-1);assert.deepEqual(r.blocked,r.a);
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

S.test('Ü4 · yenilemede eski makbuz değişmez, fetih sonrası yeni rıza ve kendi sahasında sıfır yabancı pay',()=>{
  const h=works();
  const r=J(h,`(()=>{boundary();days4(30);const old=JSON.stringify(fir(U).prod.last),a=A.res.min;days4(15);
   fir(U).left=359;const q=basvur(X,40,30,5);if(!cultureCommand(A,'yanit',[0,q,1]).ok)throw Error('yenileme');
   const preserved=old===JSON.stringify(fir(U).prod.last);days4(15);const refreshed={...fir(U).prod.last};
   S3.owner=C.id;days4(30);const captured=JSON.stringify(fir(U).prod.last)===JSON.stringify(refreshed);
   S3.owner=E.id;days4(30);return {preserved,refreshed,captured,own:fir(U).prod.last,shareAfter:A.res.min-a};})()`);
  assert.ok(r.preserved&&r.captured);assert.equal(r.refreshed.gross,21000);assert.equal(r.refreshed.share,6300);
  assert.equal(r.own.share,0);assert.ok(Math.abs(r.shareAfter-1.05)<1e-9);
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
    const legacy=firma();legacy.run('var U=kurulu();');
    const d=JSON.parse(legacy.run('serialize()')); for(const e of d.emps)for(const w of e.culture?.ops||[])if(w.t==='sirket'){w.k='maden';delete w.prod;}
    assert.equal(legacy.run('deserialize('+JSON.stringify(JSON.stringify(d))+')'),true);
    assert.equal(legacy.run("cultureFirms(G.p)[0].prod"),undefined);
  }
});

S.test('Ü7 · MP ayna yatırımcının deposunu yalnız ona, ev sahibinin makbuz payını ona verir; üçüncüde alan yok',()=>{
  const h=works();h.run(fs.readFileSync(path.resolve(__dirname,'../research/mp6/mirror.js'),'utf8'));
  const r=J(h,`(()=>{boundary();days4(30);const m=i=>StarsMirror.build(i,{cosmeticSeed:1,log:[],news:[]});
   const B=m(1),C=m(2),A=m(0),own=A.emps[0].culture.ops.find(w=>w.u===U);
   const row=B.emps[0].mpFirms.find(w=>w.u===U);
   return {owned:own.prod.stock,receipt:row.receipt,private:row.prod??null,
    other:C.emps[0].mpFirms?.some(x=>x.receipt||x.prod||x.m!==undefined)||false,
    issue:cultureEnvelopeIssue(B)};})()`);
  assert.equal(r.owned,33600);assert.equal(r.receipt.share,8400);assert.equal(r.private,null);assert.equal(r.other,false);assert.equal(r.issue,null);
});
S.end();
