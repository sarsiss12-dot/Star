'use strict';
/* MP.6.4 — Galaktik Borsa, uzak insanlarla. Host'un gerçek STARS motoru (Node vm), seed 22, orta, 5 AI; uzak insanlar B=3, C=5.
   FİKSTÜR (açıkça): Galaktik Konsey motorun kendi biçiminde (diplomacy.js 4482 alanları) ve "Galaktik Borsayı Kur" yasası
   (laws.borsaKur) — borsa motorda yalnız bu yasayla açılır; kaynak.
   Kanıtlanan: takas motorun marketTrade'i; fiyat host'ta işlem anında; gördüğü fiyat eskiyse 'stale' (işlem yok); eşzamanlı
   iki alım host sırasıyla, ikincisi yeni fiyatla yeniden onay ister; bakiye/miktar/kapalı borsa motor gerekçesiyle; kaynak
   çoğalmaz (muhasebe tam); aynı cid ikinci kez uygulanmaz; reddedilen komut Save8/RNG değiştirmez; görünüm yalnız herkese açık
   fiyatlar; MP.4 kayıt/yükleme sonrası fiyatlar. */
const fs=require('fs'),path=require('path'),crypto=require('crypto'),assert=require('assert/strict');
const {runtime}=require('./helpers/runtime'),{harness}=require('./helpers/95e-fixture');
const {test,end}=harness(),root=path.resolve(__dirname,'..');
const CORE=fs.readFileSync(path.join(root,'research/mp0/mp-core.js'),'utf8');
const B=3,C=5,CONN={[B]:'cB',[C]:'cC'};
const COUNCIL=`G.council={name:councilName(),founder:2,members:[0,1,2,3,4,5],laws:{borsaKur:true},targeted:{},treasury:0,president:2,termStart:G.day,terms:{},voteIn:12,vote:null,dead:false};marketInit();`;
function rnd(n0){let n=n0;return k=>crypto.createHash('sha256').update(String(n++)).digest('hex').slice(0,k*2);}
function world(open=true){
  const h=runtime({root});h.sb.__rand=rnd(0);h.sb.__out=[];h.run(CORE);
  h.run(`var MP=StarsMP.createHost({roomId:'r64m',random:__rand,send:(c,t)=>__out.push([c,t]),kick(){},lobby:{generate(s){setupGame({...CFG,...s});applyChosenPersona(G.p,CFG.mizac);G.autoSave=false;return {ok:true};}}});
    MP.installGuards();MP.setCapacity(3);MP.configure({size:'orta',aiCount:5,seed:22});
    for(const [c,e] of [['cB',${B}],['cC',${C}]]){MP.onMessage(c,JSON.stringify({v:1,type:'hello',name:c==='cB'?'Bora':'Cem'}));MP.onMessage(c,JSON.stringify({v:1,type:'claim',empire:e}));MP.onMessage(c,JSON.stringify({v:1,type:'ready',value:true}));}
    if(!MP.start().ok)throw Error('start');var seq={};for(const e of G.emps)if(!e.wild)for(const k of ['ene','min','ala','yiy','tuk'])e.res[k]=2000;${open?COUNCIL:''}MP.publish();`);
  return h;
}
const J=(h,x)=>JSON.parse(h.run('JSON.stringify('+x+')'));
function msg(h,conn,obj){const n=h.sb.__out.length;h.run(`MP.onMessage(${JSON.stringify(conn)},${JSON.stringify(JSON.stringify(obj))})`);return h.sb.__out.slice(n).filter(([c])=>c===conn).map(([,t])=>JSON.parse(t));}
function cmd(h,who,c,cid){const conn=CONN[who],s=h.run(`seq[${JSON.stringify(conn)}]=(seq[${JSON.stringify(conn)}]||0)+1`);
  return msg(h,conn,{v:1,type:'cmd',seq:s,cid:cid||('m64m'+conn+String(s).padStart(6,'0')),cmd:c}).find(m=>m.type==='result');}
const st=h=>({save:h.run('serialize()'),rng:h.run('RND_STATE')});
const quote=(h,sat,al,n)=>J(h,`marketQuote(${JSON.stringify(sat)},${JSON.stringify(al)},${n})`);
const res=(h,id)=>J(h,`Object.fromEntries(['ene','min','ala','yiy','tuk'].map(r=>[r,G.emps[${id}].res[r]]))`);

const order=(h,sat,al,amount)=>({kind:'market',sat,al,amount,expect:quote(h,sat,al,amount).stamp});
const amountEq=(value,expected)=>assert(Math.abs(value-expected)<1e-7,JSON.stringify({value,expected}));
test('kapalı borsa: motorun gerekçesi; görünümde open 0; reddedilen komut Save8/RNG değiştirmez',()=>{
  const h=world(false);assert.equal(J(h,`MP.viewFor(G.emps[${B}]).mkt.open`),0);const s0=st(h);
  const r=cmd(h,B,order(h,'min','ala',100));assert.equal(r.code,'rules:engine');assert.match(r.detail[0],/Borsa henüz kurulmadı/);assert.deepEqual(st(h),s0);
});
test('B ve C kendi stokundan öder; ortak kur ve izleyiciye özel kota aynada doğru',()=>{
  const h=world();const v=J(h,`MP.viewFor(G.emps[${B}]).mkt`);
  assert.equal(v.open,1);assert.deepEqual(Object.keys(v.mul).sort(),['ala','ene','min']);assert.equal(v.board,undefined);
  const rng=h.run('RND_STATE');
  for(const [who,other,sat,al,n] of [[B,C,'min','ala',300],[C,B,'yiy','tuk',50]]){
    const prev=res(h,who),beforeOther=res(h,other),q=quote(h,sat,al,n);
    const r=cmd(h,who,order(h,sat,al,n));assert.equal(r.status,'ok',JSON.stringify(r));
    assert.equal(r.extra.alinan,q.alinan);
    assert.equal(prev[sat]-res(h,who)[sat],n);amountEq(res(h,who)[al]-prev[al],q.alinan);
    assert.deepEqual(res(h,other),beforeOther);
    assert.equal(J(h,`MP.viewFor(G.emps[${who}]).mkt.instantLeft`),1800-q.volume);
  }
  assert.equal(h.run('RND_STATE'),rng);
  const b=J(h,`MP.viewFor(G.emps[${B}]).mkt`),c=J(h,`MP.viewFor(G.emps[${C}]).mkt`);
  assert.deepEqual(b.mul,c.mul);assert.notEqual(b.instantLeft,c.instantLeft);
  assert.equal(b.instantSeq,2);assert.equal(c.instantSeq,2);
});
test('eşzamanlı eski önizlemede yalnız ilk alım geçer; ikinci misafir güncel kurla yeniden onaylar',()=>{
  const h=world(),request=order(h,'min','ala',300),b=res(h,B),c=res(h,C);
  const rb=cmd(h,B,request);assert.equal(rb.status,'ok');assert.equal(b.min-res(h,B).min,300);
  const s1=st(h),rc=cmd(h,C,request);
  assert.equal(rc.code,'rules:engine');assert.match(rc.detail[0],/Kur veya işlem sırası değişti/);
  assert.deepEqual(res(h,C),c);assert.deepEqual(st(h),s1);
  const retry=cmd(h,C,order(h,'min','ala',300));assert.equal(retry.status,'ok');assert.equal(c.min-res(h,C).min,300);
  assert(retry.extra.alinan<rb.extra.alinan,'ikinci alım güncel kurda daha az ürün getirir');
});
test('geçersiz, yetkisiz, eski biçimli ve mükerrer komut yan etkisiz; geçerli bakiye hatası motor gerekçeli',()=>{
  const h=world(),request=order(h,'min','ala',10);
  let s0=st(h);
  for(const bad of [{amount:0},{amount:-5},{amount:2.5},{amount:1001},{al:'min'},{sat:'etk'},{al:'nul'},{sat:'aet'},{actor:C},{extra:1},{expect:500},{expect:undefined}]){
    assert.equal(cmd(h,B,{...request,...bad}).code,'bad-params',JSON.stringify(bad));
  }
  assert.deepEqual(st(h),s0);
  h.run(`G.emps[${B}].res.min=9`);s0=st(h);
  const low=cmd(h,B,request);assert.equal(low.code,'rules:engine');assert.match(low.detail[0],/Yeterli/);
  assert.deepEqual(st(h),s0);
  h.run(`G.emps[${B}].res.min=2000`);
  const key='m64marketdup01',first=cmd(h,B,request,key);assert.equal(first.status,'ok');
  s0=st(h);const duplicate=cmd(h,B,request,key);assert.equal(duplicate.dup,1);
  assert.deepEqual(st(h),s0,'aynı fiyat imzası ve aynı komut kimliği stokları ikinci kez değiştirmez');
  h.run(`{const c=G.emps[${B}].colonies[0];G.sys[c.s].planets[c.p].col.b.liman=1;}`);/* ilan için Ticaret Limanı şart; P60: insanın rotasız TEK SEFERLİK ilanı açık nedenle reddedilir (fikstürde B'nin tanıdığı limanlı ortak yok) → çift cid denetimi aylık '?' ilanla */
  const ok=cmd(h,B,{kind:'board',op:'post',spec:{side:'sell',r:'min',v:10,mode:'monthly',every:30,months:3,price:null}},'m64mdup0001');assert.equal(ok.status,'ok');const s1=st(h);
  const d=cmd(h,B,{kind:'board',op:'post',spec:{side:'sell',r:'min',v:10,mode:'monthly',every:30,months:3,price:null}},'m64mdup0001');assert(d.dup);assert.deepEqual(st(h),s1,'duplicate not applied');assert.equal(J(h,`MP.viewFor(G.emps[${B}]).mkt.board.filter(L=>L.by===${B}).length`),1,'tek ilan');
});
test('MP.4: fiyat çarpanları (Save8 G.market) kayıt/yükleme sonrası aynı; görünüm yeniden kurulur',()=>{
  const h=world(),r=cmd(h,B,order(h,'yiy','tuk',50));assert.equal(r.status,'ok');
  const market=J(h,'G.market'),quota=J(h,`marketVolumeLeft(G.emps[${B}])`),stock=res(h,B);
  const text=JSON.stringify(J(h,'MP.snapshot({})').pkg);
  const g=runtime({root});g.sb.__rand=rnd(800);g.sb.__out=[];g.sb.__text=text;g.run(CORE);
  assert.equal(J(g,`(()=>{var V=StarsMP.validatePackage(__text);if(!V.ok)return V;var LW=StarsMP.loadWorld(V.pkg);if(!LW.ok)return LW;
    globalThis.MP=StarsMP.createHost({roomId:'r64n',random:__rand,send:(c,t)=>__out.push([c,t]),kick(){},lobby:{generate(){return {ok:false};}},resume:V.pkg});globalThis.seq={};return {ok:true};})()`).ok,true);
  assert.deepEqual(J(g,'G.market'),market);assert.deepEqual(res(g,B),stock);
  const guest=J(g,`MP.viewFor(G.emps[${B}]).mkt`);
  assert.deepEqual(guest.mul,market.mul);assert.equal(guest.instantSeq,market.instantSeq);assert.equal(guest.instantLeft,quota);
});
end();
