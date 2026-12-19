'use strict';
const assert=require('node:assert/strict');
const fs=require('node:fs');
const path=require('node:path');
const {runtime}=require('./helpers/runtime');
const {world,cmd,J}=require('./helpers/beta-fed-found0-mp-world.cjs');

function pack(h){
  return h.run('JSON.stringify(MP.snapshot().pkg)');
}
function rewrite(h,raw,version,build,strip=false){
  h.sb.input=raw;
  return h.run(`(()=>{
    const pkg=JSON.parse(input);pkg.mpVersion=${version};pkg.build=${JSON.stringify(build)};
    if(${strip})for(const row of pkg.diplomacy.offers)for(const item of row.give.concat(row.want))delete item.roster;
    const {integrity,save8,...body}=pkg;
    pkg.integrity.body=StarsMP.sha256(StarsMP.canon({...body,save8:integrity.save8}));
    return JSON.stringify(pkg);
  })()`);
}
const h=world();
const before=pack(h);
const offer=J(h,`(()=>{
  const a=G.p,b=G.emps[1],o=G.emps[2];a.res.ala=1000;a.res.etk=1000;
  for(const e of [a,b,o])e.ally={};
  a.war[o.id]=o.war[a.id]=true;const f=warLedgerOpen(a.id,o.id);
  return MP.local({kind:'offer',to:b.id,give:[{t:'res',r:'ala',v:50}],want:[{t:'warJoin',front:f.id,target:o.id}]});
})()`);
assert(offer.ok,JSON.stringify(offer));
const v5=pack(h),v4= rewrite(h,v5,4,'96h10p58m2'),v4plain=rewrite(h,before,4,'96h10p58m2');
const v4legacy=rewrite(h,v5,4,'96h10p58m2',true);
const validate=(rt,raw)=>{rt.sb.input=raw;return J(rt,'(()=>{const v=StarsMP.validatePackage(input);return {ok:v.ok,why:v.why}})()');};
for(const raw of [v5,v4,v4plain,v4legacy])assert(validate(h,raw).ok);
for(const name of ['K0','A0','V2']){
  const root=process.env['STARS_'+name];
  assert(root,'STARS_'+name+' sabit checkout gerekli');
  const r=runtime({root});
  r.run(fs.readFileSync(path.join(root,'research/mp0/mp-core.js'),'utf8'));
  const written=r.run(`(()=>{
    setupGame({...CFG,size:'kucuk',aiCount:3,seed:22});
    const host=StarsMP.createHost({roomId:'eski-oda',random:k=>'a'.repeat(k*2),send(){},kick(){}});
    const saved=host.snapshot();
    if(!saved.ok)throw Error(JSON.stringify(saved));
    return JSON.stringify(saved.pkg);
  })()`);
  assert.equal(JSON.parse(written).mpVersion,4);
  assert(validate(h,written).ok,name+' eski gerçek yazıcı → aday okuyucu');
  const row=[validate(r,v4plain),validate(r,v4),validate(r,v5)];
  assert(row[0].ok,name+' damgasız MP4');
  assert.equal(row[1].ok,name==='V2',name+' V2 MP4 damga');
  assert.equal(row[2].why,'version',name+' MP5 açık ret');
  console.log(JSON.stringify({reader:name,payloads:['MP4','V2 MP4 roster','MP5'],row,oldWriterAccepted:true}));
}
if(process.env.STARS_KF1){
  const root=process.env.STARS_KF1;
  const control=runtime({root});
  control.run(fs.readFileSync(path.join(root,'research/mp0/mp-core.js'),'utf8'));
  const original=control.run(`(()=>{
    setupGame({...CFG,size:'kucuk',aiCount:3,seed:22});
    return JSON.stringify(StarsMP.createHost({roomId:'kf1',random:k=>'c'.repeat(k*2),send(){},kick(){}}).snapshot().pkg);
  })()`);
  assert.equal(JSON.parse(original).build,'96h10p58m2kf1');
  assert.equal(JSON.parse(original).mpVersion,5);
  const oldToNew=validate(h,original),newToOld=validate(control,v5);
  assert(oldToNew.ok);
  assert.deepEqual(newToOld,{ok:false,why:'build'});
  console.log(JSON.stringify({mp5:{oldToNew,newToOld}}));
}
h.sb.input=v4legacy;
const guarded=J(h,`(()=>{
  const v=StarsMP.validatePackage(input),row=v.pkg.diplomacy.offers.at(-1);
  MP.dip.offers.find(r=>r.id===row.id).want=row.want;
  return {id:row.id,src:G.p.res.ala,dst:G.emps[1].res.ala};
})()`);
const denied=cmd(h,'B',{kind:'respond',offer:guarded.id,action:'accept'});
assert.notEqual(denied.status,'ok');assert.match(denied.detail.join(' '),/Yeni davet/);
assert.equal(h.run('G.p.res.ala'),guarded.src);assert.equal(h.run('G.emps[1].res.ala'),guarded.dst);
assert.equal(h.run('!!G.emps[1].war[2]'),false);
console.log(JSON.stringify({candidateReads:'MP4, eski dosyada damgasız, V2 damgalı ve MP5',legacyOffer:'yeniden onay gerekli',noPayment:true,noNewFront:true}));

const resumed=runtime();
resumed.run(fs.readFileSync('research/mp0/mp-core.js','utf8'));
resumed.sb.stamped=v5;
const roundTrip=J(resumed,`(()=>{
  const valid=StarsMP.validatePackage(stamped);
  const loading=StarsMP.loadWorld(valid.pkg);
  if(!loading.ok)throw Error(JSON.stringify(loading));
  const host=StarsMP.createHost({roomId:'yeni-oda',random:k=>'b'.repeat(k*2),send(){},kick(){},
    lobby:{generate(){throw Error('Var olan dünya yeniden üretilmemeli');}},resume:valid.pkg});
  const before=valid.pkg.diplomacy.offers.at(-1),after=host.dip.offers.at(-1);
  return {same:JSON.stringify(before)===JSON.stringify(after),status:after.status,
    roster:!!after.want[0].roster,rng:RND_STATE===JSON.parse(valid.pkg.save8).rs};
})()`);
assert.deepEqual(roundTrip,{same:true,status:'pending',roster:true,rng:true});
console.log(JSON.stringify({resumed:roundTrip}));
