'use strict';

const assert=require('node:assert/strict');
const {fresh}=require('./helpers/dispatch-fixture');
const {setup}=require('./helpers/96a-fixture');

let pass=0,fail=0;
function test(name,fn){
  try{fn();pass++;console.log('✓ '+name);}
  catch(err){fail++;console.error('✗ '+name+' — '+err.stack);}
}
const json=(h,expr)=>JSON.parse(h.run('JSON.stringify('+expr+')'));
function world(){
  const h=fresh();h.run(setup);
  h.run(`
    G.sys[3].planets[0].col=null;
    G.emps[1].colonies=[];
    port(G.emps[1],12);port(G.emps[2],3);port(G.emps[3],6);port(G.emps[4],9);
    for(let i=3;i<12;i++){G.sys[i].lanes.push(i+1);G.sys[i+1].lanes.push(i);}
    for(const e of G.emps)e.res.etk=1000;
    globalThis.__mpHumanVoter=id=>[1,2,3,4].includes(id);
    globalThis.preview=()=>Commerce.preview(G.p,G.emps[1],0,12,12,8);
    globalThis.request=(term='five',stamp=preview().stamp)=>Commerce.transitAsk(G.p,G.emps[1],0,12,{term,stamp,volA:12,volB:8});
    globalThis.permits=()=>G.emps.slice(0,5).map(e=>e.portTransit||{});
    globalThis.effect=()=>G.emps.slice(0,5).map(e=>e.res.etk);
  `);
  return h;
}
test('T1 üç sahip, iki yön, altı izin; iki önizleme Save8/RNG değiştirmez',()=>{
  const h=world(),s=h.run('serialize()'),row=json(h,'preview()');
  assert.equal(row.code,'permitNeeded');assert.deepEqual(row.missing,[2,3,4]);
  assert.deepEqual(row.missingPermitOwners.map(l=>[l.o,l.c,l.s,l.pay]),[[2,0,3,36],[3,0,6,36],[4,0,9,36],[2,1,3,36],[3,1,6,36],[4,1,9,36]]);
  assert.equal(row.total,108);assert.deepEqual(json(h,'preview()'),row);assert.equal(h.run('serialize()'),s);
  console.log('  '+JSON.stringify(row));
});
test('T1 ayrı politika ve fiziksel engellerde izin önerisi yok',()=>{
  for(const [edit,expected] of [
    ['G.p.war[1]=true','atWar'],['G.p.embargo[1]=true','embargo'],['G.emps[1].contact[0]=false','noContact'],
    ['G.p.pact[1]=false','pactMissing'],['G.sys[6].cr=1','blockade'],
    ['G.sys[6].planets[0].col.b.liman=0','supplyHops'],['G.p.res.etk=30','influence'],
    ['G.emps[3].embargo[0]=true','politicalTransit'],
    ['G.sys[7].seen=[]','noKnownRoute']
  ]){
    const h=world();h.run(edit);
    const row=json(h,'preview()');assert.equal(row.code,expected,edit);assert.deepEqual(row.missingPermitOwners,[]);
  }
  const h=world();assert.equal(json(h,'Commerce.preview(G.p,G.emps[1],0,12,1000,8)').code,'capacity');
  h.run('G.commerce.contracts.push({status:"active",legs:[{e:0,source:0,target:12,v:40,every:30}]})');
  assert.equal(json(h,'preview().code'),'capacity');
  assert.equal(json(h,'Commerce.preview(G.p,G.emps[1],0,12,12,8,180).code'),'permitNeeded');
});
test('T1 gizli aktarma sahibi ve geçersiz damga ifşa/işlem üretmez',()=>{
  const h=world(),stamp=json(h,'preview().stamp');
  h.run('G.p.contact[4]=false;G.emps[4].contact[0]=false');
  assert.deepEqual(json(h,'preview().missingPermitOwners'),[]);
  assert.equal(json(h,'request("five",'+JSON.stringify(stamp)+')').ok,false);
  assert.deepEqual(json(h,'Commerce.transitList()'),[]);
});
test('T1 federasyon ticaret yetkisi yalnız geçerli üye yönünde kullanılır',()=>{
  const h=world();
  h.run('G.feds=[{id:1,members:[0,2],laws:{ticaret:true},type:"trade"}]');
  const row=json(h,'preview()');
  assert.ok(!row.missingPermitOwners.some(l=>l.o===2&&l.c===0));
  assert.ok(row.missingPermitOwners.some(l=>l.o===2&&l.c===1));
});
test('T2 eski bitiş, beş yıl, süresiz v8, geri alma, savaş ve gerçek vade sınırı',()=>{
  const h=world(),r=json(h,`(()=>{
    const o=G.emps[2],b=G.emps[3],n=(to,term)=>({from:0,to,give:[{t:'res',r:'etk',v:36}],want:[{t:'portTransit',term}]});
    o.portTransit={0:G.day+40};const legacy=o.portTransit[0],etk=G.p.res.etk;
    const first=executeDeal(n(2,'five')),duplicate=executeDeal(n(2,'five'));
    const extension=o.portTransit[0]-legacy,payment=etk-G.p.res.etk;
    const permanent=executeDeal(n(3,'permanent')),until=b.portTransit[0];
    const end=portTransitExpiry(PORT_TRANSIT_PERMANENT-30,'five'),warn=Commerce.renewable(until);
    return {first,duplicate,extension,payment,permanent,until,end,warn};
  })()`);
  assert.deepEqual(r,{first:true,duplicate:false,extension:1800,payment:36,permanent:true,until:Number.MAX_SAFE_INTEGER,end:null,warn:false});
  const old=world();old.sb.SAVE=h.run('serialize()');assert.equal(old.run('deserialize(SAVE)'),true);
  assert.equal(old.run('G.emps[3].portTransit[0]'),Number.MAX_SAFE_INTEGER);
  assert.equal(old.run('Commerce.portRight(G.emps[3],G.p)'),true);
  old.run('G.emps[3].embargo[0]=true');assert.equal(old.run('Commerce.portRight(G.emps[3],G.p)'),false);
  old.run('delete G.emps[3].embargo[0];G.emps[3].dead=true');
  assert.equal(old.run('Commerce.portRight(G.emps[3],G.p)'),false);
  assert.equal(old.run('G.emps[3].dead=false;revokePortTransit(G.emps[3],G.p)'),true);
  assert.equal(old.run('Commerce.portRight(G.emps[3],G.p)'),false);
  old.run('G.day=G.emps[2].portTransit[0]');assert.equal(old.run('Commerce.portRight(G.emps[2],G.p)'),false);
  const save=JSON.parse(h.run('serialize()'));save.emps[3].portTransit[0]=null;
  old.sb.BAD=JSON.stringify(save);assert.equal(old.run('deserialize(BAD)'),false);
  console.log('  '+JSON.stringify(r));
});
test('T3 bir ret, sahte oy veya sonradan sahip değişimi kısmi işlem yapmaz',()=>{
  for(const changed of [false,true]){
    const h=world(),money=json(h,'effect()'),rights=json(h,'permits()');
    assert.equal(json(h,'request()').st,'pending');
    assert.equal(json(h,'request()').ok,false);
    assert.equal(json(h,'Commerce.transitVote(G.p,1,true)').ok,false);
    assert.equal(json(h,'Commerce.transitVote(G.emps[2],1,true)').st,'pending');
    if(changed)h.run('G.sys[6].planets[0].owner=5');
    const r=json(h,'Commerce.transitVote(G.emps[3],1,'+changed+')');
    if(changed)assert.match(r.why,/el değiştirdi/);else assert.equal(r.st,'rejected');
    assert.deepEqual(json(h,'effect()'),money);assert.deepEqual(json(h,'permits()'),rights);
  }
});
test('T3 gerçek AI karşı teklifi oyuncu adına otomatik ödenmez',()=>{
  const h=world(),money=json(h,'effect()');
  h.run('globalThis.__mpHumanVoter=id=>[1,3,4].includes(id);G.emps[2].rel[0]=-99;G.emps[2].inc.etk=20');
  const ai=json(h,'aiRespond(G.emps[2],Commerce.transitOffer({o:2,c:0,pay:36},"five")).v');
  assert.notEqual(ai,'kabul');
  const refusal=json(h,'request()');
  assert.equal(refusal.ok,false);assert.match(refusal.why,/kabul etmedi|karşılıklı|yetersiz/);
  assert.doesNotMatch(refusal.why,/Yaklaşık 0 /);
  assert.deepEqual(json(h,'effect()'),money);assert.deepEqual(json(h,'Commerce.transitList()'),[]);
  console.log('  '+JSON.stringify({ai,refusal}));
});
test('T3 ilk izin uygulandıktan sonraki hata tüm ödemeleri ve izinleri geri alır',()=>{
  const h=world(),before=json(h,'effect()');
  assert.equal(json(h,'request()').st,'pending');
  h.run(`
    for(const id of [1,2,3])Commerce.transitVote(G.emps[id],1,true);
    var calls=0,seenFirst=false,applyBefore=executeDeal;
    executeDeal=function(offer){
      if(++calls===2){
        seenFirst=G.emps[2].portTransit?.[0]===G.day+1800;
        throw Error('İkinci izinde sentetik hata');
      }
      return applyBefore(offer);
    };
  `);
  const result=json(h,'Commerce.transitVote(G.emps[4],1,true)');
  assert.equal(result.ok,false);assert.equal(h.run('seenFirst'),true);
  assert.equal(json(h,'Commerce.transitGet(1).st'),'invalid');
  assert.deepEqual(json(h,'effect()'),before);assert.deepEqual(json(h,'permits()'),[{},{},{},{},{}]);
});
test('T3 bütün oylar, 1.800 gün ve tek tahsilat',()=>{
  const h=world(),money=json(h,'effect()');assert.equal(json(h,'request()').st,'pending');
  h.run('for(const id of [1,2,3])Commerce.transitVote(G.emps[id],1,true);');
  assert.deepEqual(json(h,'effect()'),money);
  assert.equal(json(h,'Commerce.transitVote(G.emps[4],1,true)').st,'committed');
  assert.equal(json(h,'Commerce.transitVote(G.emps[4],1,true)').ok,false);
  assert.deepEqual(json(h,'effect().map((v,i)=>v-'+JSON.stringify(money)+'[i])'),[-108,-108,72,72,72]);
  assert.ok(json(h,'permits().slice(2).every(p=>p[0]===G.day+1800&&p[1]===G.day+1800)'));
  assert.equal(json(h,'preview().code'),'open');
});
test('T3 ayrı yenilemeler, ret eski izni korur; bekleyen süre v8 ve RNG korur',()=>{
  const h=world(),before=json(h,'effect()');
  h.run('G.emps[2].portTransit={0:G.day+40};G.emps[3].portTransit={0:G.day+50}');
  const offered=json(h,'Commerce.renewPermits(G.p,[2,3],"permanent")');
  assert.deepEqual(offered.results.map(r=>r.st),['pending','pending']);
  assert.equal(json(h,'Commerce.renewPermits(G.p,[2],"five").results[0].ok'),false);
  assert.deepEqual(json(h,'effect()'),before);
  const old=world();old.sb.SAVE=h.run('serialize()');assert.equal(old.run('deserialize(SAVE)'),true);
  assert.equal(old.run('JSON.parse(serialize()).rs'),h.run('JSON.parse(serialize()).rs'));
  assert.deepEqual(json(old,'Commerce.transitList()'),json(h,'Commerce.transitList()'));
  assert.equal(json(old,'Commerce.transitVote(G.emps[2],1,false)').st,'rejected');
  assert.equal(json(old,'Commerce.transitVote(G.emps[3],2,true)').st,'committed');
  assert.equal(old.run('G.emps[2].portTransit[0]'),160);
  assert.equal(old.run('G.emps[3].portTransit[0]'),Number.MAX_SAFE_INTEGER);
  assert.deepEqual(json(old,'effect().map((v,i)=>v-'+JSON.stringify(before)+'[i])'),[-36,0,0,36,0]);
});

console.log('GEÇEN: '+pass+' KALAN: '+fail);
process.exitCode=fail?1:0;
