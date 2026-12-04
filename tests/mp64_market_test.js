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
    if(!MP.start().ok)throw Error('start');var seq={};for(const e of G.emps)if(!e.wild)for(const k of ['ene','min','ala'])e.res[k]=2000;${open?COUNCIL:''}MP.publish();`);
  return h;
}
const J=(h,x)=>JSON.parse(h.run('JSON.stringify('+x+')'));
function msg(h,conn,obj){const n=h.sb.__out.length;h.run(`MP.onMessage(${JSON.stringify(conn)},${JSON.stringify(JSON.stringify(obj))})`);return h.sb.__out.slice(n).filter(([c])=>c===conn).map(([,t])=>JSON.parse(t));}
function cmd(h,who,c,cid){const conn=CONN[who],s=h.run(`seq[${JSON.stringify(conn)}]=(seq[${JSON.stringify(conn)}]||0)+1`);
  return msg(h,conn,{v:1,type:'cmd',seq:s,cid:cid||('m64m'+conn+String(s).padStart(6,'0')),cmd:c}).find(m=>m.type==='result');}
const st=h=>({save:h.run('serialize()'),rng:h.run('RND_STATE')});
const quote=(h,sat,al,n)=>J(h,`marketQuote(${JSON.stringify(sat)},${JSON.stringify(al)},${n}).alinan`);
const res=(h,id)=>J(h,`({ene:G.emps[${id}].res.ene,min:G.emps[${id}].res.min,ala:G.emps[${id}].res.ala})`);

test('kapalı borsa: motorun gerekçesi; görünümde open 0; reddedilen komut Save8/RNG değiştirmez',()=>{
  const h=world(false);assert.equal(J(h,`MP.viewFor(G.emps[${B}]).mkt.open`),0);const s0=st(h);
  const r=cmd(h,B,{kind:'market',sat:'min',al:'ala',amount:100});assert.equal(r.code,'rules:market');assert.match(r.detail[0],/Borsa henüz kurulmadı/);assert.deepEqual(st(h),s0);
});
/* P59-BORSA-İLAN.0 R1 (bilinçli değişiklik): anlık borsa takası kapalı. Eski alım-satım / eşzamanlı / geçersiz testleri artık
   kapalılığı ve atomikliği sınar; Galaktik Borsa ilanları MP 'board' komutuyla (tests/p59_borsa_ilan_mp_test.js M1–M5). */
test('alım-satım kapalı: B ve C market komutu motor gerekçesiyle reddedilir; stok, fiyat, Save8, RNG aynı; görünüm açık fiyatları ve ilan defterini verir',()=>{
  const h=world();const v=J(h,`MP.viewFor(G.emps[${B}]).mkt`);assert.equal(v.open,1);assert.deepEqual(Object.keys(v.mul).sort(),['ala','ene','min']);assert.equal(v.board,undefined,'kullanılmayan defter görünüme girmez');
  const s0=st(h),b0=res(h,B),c0=res(h,C),exp=quote(h,'min','ala',300);
  for(const [who,sat,al,n] of [[B,'min','ala',300],[C,'ala','ene',50]]){const r=cmd(h,who,{kind:'market',sat,al,amount:n,expect:Math.round(exp*100)/100});assert.equal(r.code,'rules:market');assert.equal(r.detail[0],h.run('MARKET_INSTANT_CLOSED'));}
  assert.deepEqual([res(h,B),res(h,C)],[b0,c0]);assert.deepEqual(st(h),s0,'kapalı takas Save8 / RNG değiştirmez');
});
test('eşzamanlı: B ve C aynı anda aynı fiyatla market ister — ikisi de reddedilir, hiçbir şey uygulanmaz, fiyat kaymaz',()=>{
  const h=world();const exp=Math.round(quote(h,'min','ala',1500)*100)/100;const s0=st(h),mul=J(h,'G.market.mul');
  const rb=cmd(h,B,{kind:'market',sat:'min',al:'ala',amount:1500,expect:exp}),rc=cmd(h,C,{kind:'market',sat:'min',al:'ala',amount:1500,expect:exp});
  assert.equal(rb.code,'rules:market');assert.equal(rc.code,'rules:market');assert.deepEqual(J(h,'G.market.mul'),mul);assert.deepEqual(st(h),s0);
});
test('geçersiz: sıfır/negatif/ondalık miktar, aynı kaynak, bilinmeyen kaynak, fazla alan — bad-params; geçerli biçimli istek kapalı takasla reddedilir; aynı cid ikinci kez uygulanmaz',()=>{
  const h=world();const s0=st(h);
  let r=cmd(h,B,{kind:'market',sat:'min',al:'ala',amount:999999});assert.equal(r.code,'rules:market');
  for(const bad of [{amount:0},{amount:-5},{amount:2.5},{al:'min'},{sat:'etk'},{amount:10,extra:1}])assert.equal(cmd(h,B,{kind:'market',sat:'min',al:'ala',amount:10,...bad}).code,'bad-params',JSON.stringify(bad));
  assert.deepEqual(st(h),s0,'no change for any refused order');
  h.run(`{const c=G.emps[${B}].colonies[0];G.sys[c.s].planets[c.p].col.b.liman=1;}`);/* ilan için Ticaret Limanı şart; P60: insanın rotasız TEK SEFERLİK ilanı açık nedenle reddedilir (fikstürde B'nin tanıdığı limanlı ortak yok) → çift cid denetimi aylık '?' ilanla */
  const ok=cmd(h,B,{kind:'board',op:'post',spec:{side:'sell',r:'min',v:10,mode:'monthly',every:30,months:3,price:null}},'m64mdup0001');assert.equal(ok.status,'ok');const s1=st(h);
  const d=cmd(h,B,{kind:'board',op:'post',spec:{side:'sell',r:'min',v:10,mode:'monthly',every:30,months:3,price:null}},'m64mdup0001');assert(d.dup);assert.deepEqual(st(h),s1,'duplicate not applied');assert.equal(J(h,`MP.viewFor(G.emps[${B}]).mkt.board.filter(L=>L.by===${B}).length`),1,'tek ilan');
});
test('MP.4: fiyat çarpanları (Save8 G.market) kayıt/yükleme sonrası aynı; görünüm yeniden kurulur',()=>{
  const h=world();h.run('G.market.mul.ala=1.07;G.market.mul.min=.94');const mul=J(h,'G.market.mul');/* P59: fiyat çarpanı artık anlık takasla kaymaz; sabit değer kaydın taşınmasını sınar */const text=JSON.stringify(J(h,'MP.snapshot({})').pkg);
  const g=runtime({root});g.sb.__rand=rnd(800);g.sb.__out=[];g.sb.__text=text;g.run(CORE);
  assert.equal(J(g,`(()=>{var V=StarsMP.validatePackage(__text);if(!V.ok)return V;var LW=StarsMP.loadWorld(V.pkg);if(!LW.ok)return LW;
    globalThis.MP=StarsMP.createHost({roomId:'r64n',random:__rand,send:(c,t)=>__out.push([c,t]),kick(){},lobby:{generate(){return {ok:false};}},resume:V.pkg});globalThis.seq={};return {ok:true};})()`).ok,true);
  assert.deepEqual(J(g,'G.market.mul'),mul);assert.deepEqual(J(g,`MP.viewFor(G.emps[${B}]).mkt.mul`),mul);
});
end();
