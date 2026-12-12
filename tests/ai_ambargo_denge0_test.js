'use strict';
/* AI-AMBARGO-DENGE.0 — AI ambargo kararı, misilleme, kriz sonrası tekrar döngüsü ve ticaretin toparlanması (kontrollü Node vakaları).
   Fikstür: 96a cargoWorld (devlet 0 insan liman 0, AI 1 liman 3, AI 2 liman 2; 0-1-2-3 hattı). Yalnız 0 / 1 / 2 birbirini tanır
   (diğer AI'lar temas dışı → embargoTick / aiOpportunityTick yalnız bu üçlüye bakar). Güven bir anı kaydıyla kurulur (trustOf = anı + trustStart).
   STARS_ROOT=<K0 kökü> ile koşulursa eski davranış görülür: A1 / A2 / A3 / A4 / B1 / B2 / C2 K0'da beklenen FAIL (negatif kontrol), B4 / C5 / H1 geçer.
   A1  mizaç × güven × ticaret bağı tablosu: tek tip değil; orta güvensizlikte gerçek ithalat (ve Tüccar'da pakt) caydırır; derin çöküş ve
       ağır ihanet her zaman ambargo; eşiğin üstünde hiç yok.
   A2  zaten kapalı ticaret (savaş / Konsey paryası / kaçakçılık / Fanatik Arındırıcı doktrini) ve bağ (ittifak / federasyon / vasallık): ambargo
       yazılmaz; insan devlet için hiçbir otomatik karar yok; insanın elle ambargosu aynen (haber "oyuncu kararı").
   A3  Tüccar: ticari zarar (pakt + sözleşme, orta güvensizlik) → ambargo yok, pakt ve sözleşme sürer; aynı çiftte ihanet → ambargo, pakt kırılır,
       tradeBlocked. Haber metninde gizli güven sayısı yok, neden kategorisi var.
   A4  çiftlik yok: 12 ay boyunca reddedilen karar 'yaptirim' anısı / ilişki cezası üretmez; bağlı çift (ittifak) güven −90'da da bağını korur.
   B1  misilleme hedefin kendi kararı: hedefin güveni kendi kaldırma eşiğinin üstündeyse misilleme yok (K0'da %100, çoğu 0–30 günde kalkıyordu);
       güveni eşiğin altında → misilleme; ara bölgede mizaç / önceki ticari bağ; iki id sırası; aynı ya da sonraki ay kendiliğinden kalkmaz.
   B2  kriz kaldırması (gerçek crisisDiplomacyTick, rnd saplaması yalnız bu çağrıda): kriz sürerken 30/60/90/180/360. günde aynı nedenle yeniden
       ambargo yok; kriz bitince 180 gün sonra yeniden mümkün (kalıcı bağışıklık yok); yeni ağır olay ya da belirgin güven düşüşü hemen açar.
   B3  bekleme kaydı Save8 içinde (e.aiTalk): kaydet → yükle → devam ile kesintisiz koşu aynı kararı verir, aynı Save8 baytlarına ulaşır.
   B4  tek yön kaldırma: diğer yön sürerken tradeBlocked ve portRight kapalı.
   C2  iki yön temizlenince: portTransit silinmez, portRight izinle geri döner; pakt kendiliğinden dönmez; AI–AI'da eski 'blocked' sözleşme
       'trade-existing' ile sonsuza dek atlanmaz → pakt müzakeresi (kabul karşı tarafın kararı), pakt dönünce sözleşme canlanır; insan ortakta
       yalnız gelen kutusu teklifi (onaysız pakt yok).
   C5  kaçakçılık hattı ambargoyu deler ama portRight açmaz.
   H1  karar yardımcıları (embargoDecision / embargoRetaliationDecision / embargoTradeTies) RNG çekmez, Save8 değiştirmez (K0'da yok → NOT RUN). */
const assert=require('node:assert/strict'),path=require('node:path');
const {fresh}=require('./helpers/dispatch-fixture');
const {setup}=require('./helpers/96a-fixture');
const {harness}=require('./helpers/95e-fixture');
const {test,end}=harness();
const ROOT=process.env.STARS_ROOT?path.resolve(process.env.STARS_ROOT):path.resolve(__dirname,'..');
const J=(h,x)=>JSON.parse(h.run(`JSON.stringify(${x})`));
const AMB=`
port(G.emps[2],2);G.memAge=G.memAge||40;G.crisis=null;
for(const e of G.emps){e.mem={};e.aiTalk={};e.smuggle={};e.ally={};e.embargo={};e.pact={};e.war={};e.passage={};delete e.portTransit;
  e.mizac=e._pers='yayilmaci';e._persAt=-1;e.overlord=null;
  for(const o of G.emps){const k=[0,1,2].includes(e.id)&&[0,1,2].includes(o.id);e.contact[o.id]=k;e.rel[o.id]=k?20:0;}}
AIDiagnostics.enabled=true;AIDiagnostics.reset();
var A=G.emps[1],B=G.emps[2],H=G.p;
function pers(e,k){e.mizac=k;e._pers=null;e._persAt=-1;}
function trust(e,o,t,k){e.mem[o.id]=[{k:k||'kervanYagma',v:t-((o.mods&&o.mods.trustStart)||0),t:G.memAge}];}
function portOf(e){return e.id===0?0:e.id===1?3:2;}
function ties(a,b,kind){if(kind==='none')return;a.pact[b.id]=b.pact[a.id]=true;if(kind==='contract'){
 const deal=terms(a.id,b.id,portOf(a),portOf(b));
 a.res.min=Math.max(a.res.min,12*12);b.res.ene=Math.max(b.res.ene,8*12);
 if(!executeDeal(deal))throw Error('Fikstür sözleşmesi: '+dealQuote(deal).reasons.join(' / '));
}}
function emb(a,b){return !!(a.embargo&&a.embargo[b.id]);}
function yaptirim(e,o){return (e.mem[o.id]||[]).filter(m=>m.k==='yaptirim').length;}
function month(n=1){for(let i=0;i<n;i++){G.day+=30;G.memAge++;embargoTick();}}
function rng(){return JSON.stringify([typeof RND_STATE!=='undefined'?RND_STATE:null]);}
function notes(code){return AIDiagnostics.report().samples.filter(s=>!code||s.code===code);}
`;
function world(){const h=fresh(0,ROOT);h.run(setup);h.run(AMB);return h;}
function roundtrip(h){const s=h.run('serialize()');assert.notEqual(h.run(`deserialize(${JSON.stringify(s)})`),false,'yükleme');h.run(`A=G.emps[1];B=G.emps[2];H=G.p;AIDiagnostics.reset();`);}
const has=(h,fn)=>h.run(`typeof ${fn}==='function'`)===true;

/* Aday kuralının bildirimsel özeti (A1): eşik, derin çöküş, ithalat ve Tüccar bağı caydırması */
const ESIK={tuccar:-60,militarist:-35,yayilmaci:-40,pasifist:-40};
function expectA1(p,t,kind){const e=ESIK[p];if(t>e)return false;if(t<=e-25)return true;if(kind==='contract')return false;if(p==='tuccar'&&kind==='pact')return false;return true;}

test('A1 · mizaç × güven × ticaret bağı: tek tip değil; ithalat / Tüccar paktı orta güvensizliği caydırır; derin çöküş ve ihanet her zaman',()=>{
  const rows=[],bad=[];
  for(const p of ['tuccar','militarist','yayilmaci','pasifist'])for(const kind of ['none','pact','contract'])for(const t of [-20,-35,-45,-65,-90]){
    const h=world();
    const got=J(h,`(()=>{pers(A,'${p}');ties(A,B,'${kind}');trust(A,B,${t});trust(B,A,60);embargoTick();return emb(A,B);})()`);
    const want=expectA1(p,t,kind);rows.push([p,kind,t,got?1:0]);if(got!==want)bad.push([p,kind,t,'got',got,'want',want]);
  }
  /* ağır ihanet: ticaret bağı ve Tüccar sabrı caydırmaz (güven eşiğin hemen altında, derin değil) */
  for(const [p,t] of [['tuccar',-65],['yayilmaci',-45],['pasifist',-45],['militarist',-40]]){
    const h=world();const got=J(h,`(()=>{pers(A,'${p}');ties(A,B,'contract');trust(A,B,${t},'ihanet');trust(B,A,60);embargoTick();return emb(A,B);})()`);
    rows.push([p,'contract+ihanet',t,got?1:0]);if(!got)bad.push([p,'ihanet',t,'got',got,'want',true]);
  }
  console.log('A1 '+JSON.stringify(rows.filter(r=>r[2]<=-35).map(r=>r.join(':'))));
  assert.deepEqual(bad,[],'karar tablosu');
  const on=k=>rows.filter(r=>r[1]===k&&r[3]).length;
  assert.ok(on('none')>on('pact')&&on('pact')>on('contract'),'ticaret bağı kararı değiştirir (tek tip değil): '+[on('none'),on('pact'),on('contract')]);});

test('A2 · zaten kapalı ticaret ve bağlı çift: ambargo yazılmaz; insan adına karar yok; insanın elle ambargosu aynen',()=>{
  const cases={
    savas:`A.war[B.id]=B.war[A.id]=true;`,
    parya:`G.council={name:'K',founder:1,members:[0,1,2],laws:{},targeted:{},pariahs:{2:{since:G.memAge}},treasury:0,president:1,termStart:G.day,terms:{},voteIn:12,vote:null,dead:false};`,
    kacakcilik:`A.smuggle[B.id]=G.day+300;`,
    doktrin:`pers(B,'izolasyonist');`,
    ittifak:`A.ally[B.id]=B.ally[A.id]=true;`,
    vasal:`B.overlord=A.id;A.vassals=[B.id];`,
  };
  const out={};
  for(const [k,code] of Object.entries(cases)){const h=world();
    out[k]=J(h,`(()=>{${code}trust(A,B,-90);trust(B,A,-90);const y0=yaptirim(B,A),r0=B.rel[A.id];embargoTick();return {a:emb(A,B),b:emb(B,A),y:yaptirim(B,A)-y0,rel:B.rel[A.id]-r0};})()`);}
  console.log('A2 '+JSON.stringify(out));
  for(const [k,r] of Object.entries(out))assert.deepEqual([r.a,r.b,r.y,r.rel],[false,false,0,0],k+': ambargo / anı / ilişki cezası yok');
  /* insan: AI insana ambargo uygulayabilir, insan adına misilleme yazılmaz; insanın elle ambargosu tek yön ve "oyuncu kararı" */
  const h=world();
  const r=J(h,`(()=>{trust(A,H,-90);embargoTick();const ai={a:emb(A,H),h:emb(H,A)};
    trust(B,H,60);const ok=setEmbargo(H,B,true);embargoTick();
    const news=JSON.stringify(G.news||{});return {ai,ok,hb:emb(H,B),bh:emb(B,H),player:/oyuncu kararı/.test(news)};})()`);
  console.log('A2 insan '+JSON.stringify(r));
  assert.deepEqual(r.ai,{a:true,h:false},'AI insana ambargo uygulayabilir; insan adına misilleme yok');
  assert.deepEqual([r.ok,r.hb,r.bh,r.player],[true,true,false,true],'insanın elle ambargosu aynen; AI güveni yüksekken karşılık yok');});

test('A3 · Tüccar: ticari zarar caydırır (pakt + sözleşme sürer); ihanet ambargo + pakt kırılır; haber gizli güven sayısı vermez',()=>{
  const go=kind=>{const h=world();return J(h,`(()=>{pers(A,'tuccar');ties(A,B,'contract');trust(A,B,-65,'${kind}');trust(B,A,60);embargoTick();
    const n=JSON.stringify(G.news||{});
    return {emb:emb(A,B),pact:!!(A.pact[B.id]&&B.pact[A.id]),blocked:tradeBlocked(A,B),leak:/güven -?\\d/.test(n),cat:/ihanet|güvensizlik|güven çöktü/.test(n)};})()`);};
  const harm=go('kervanYagma'),bet=go('ihanet');console.log('A3 '+JSON.stringify({harm,bet}));
  assert.deepEqual([harm.emb,harm.pact,harm.blocked],[false,true,false],'Tüccar orta güvensizlikte ticareti korur');
  assert.deepEqual([bet.emb,bet.pact,bet.blocked],[true,false,true],'ihanet: ambargo, pakt kırık, ticaret kapalı');
  assert.equal(bet.leak,false,'haberde gizli güven sayısı yok');assert.equal(bet.cat,true,'haberde neden kategorisi var');});

test('A4 · çiftlik yok: reddedilen karar 12 ayda anı / ilişki cezası üretmez; ittifak −90 güvende de korunur',()=>{
  const h=world();
  const r=J(h,`(()=>{ties(A,B,'contract');trust(A,B,-45);trust(B,A,-45);const r0=[A.rel[B.id],B.rel[A.id]];
    const ons=[];for(let i=0;i<12;i++){month();ons.push(+emb(A,B)+ +emb(B,A));trust(A,B,-45);trust(B,A,-45);}
    return {ons,y:[yaptirim(A,B),yaptirim(B,A)],rel:[A.rel[B.id]-r0[0],B.rel[A.id]-r0[1]],pact:!!A.pact[B.id]};})()`);
  const h2=world();
  const al=J(h2,`(()=>{A.ally[B.id]=B.ally[A.id]=true;trust(A,B,-90);trust(B,A,-90);month(6);return {a:emb(A,B),b:emb(B,A),ally:!!(A.ally[B.id]&&B.ally[A.id])};})()`);
  console.log('A4 '+JSON.stringify({r,al}));
  assert.deepEqual(r.ons,Array(12).fill(0),'karşılıklı ithalat bağı orta güvensizlikte ambargoyu engeller');
  assert.deepEqual([r.y,r.rel,r.pact],[[0,0],[0,0],true],'yaptırım anısı / ilişki cezası / pakt kaybı yok');
  assert.deepEqual(al,{a:false,b:false,ally:true},'ittifak bağı korunur');});

test('B1 · misilleme hedefin kararı: yüksek güven yok, çöküş var, ara bölge mizaç / ticari zarar; iki id sırası; hemen kalkmaz',()=>{
  const run=(ai,bi,p,tb,kind)=>{const h=world();return J(h,`(()=>{const a=G.emps[${ai}],b=G.emps[${bi}];pers(b,'${p}');ties(a,b,'${kind}');
    trust(a,b,-90);trust(b,a,${tb});embargoTick();const ret0=emb(b,a);const y=yaptirim(a,b);
    month(1);const ret1=emb(b,a);return {init:emb(a,b),ret0,ret1,y,why:notes().filter(s=>/embargo-(retaliate|no-retaliation)/.test(s.code)).map(s=>s.code+':'+s.detail)};})()`);};
  const res={};
  for(const [ai,bi] of [[1,2],[2,1]]){
    res['yuksek'+ai]=run(ai,bi,'yayilmaci',40,'none');       /* misilleme sonrası güven ≈ +40−26 → kaldırma eşiği (−22) üstü */
    res['cokus'+ai]=run(ai,bi,'yayilmaci',-50,'none');
    res['ara'+ai]=run(ai,bi,'yayilmaci',-5,'none');           /* ≈ −31: eşik −40 ile kaldırma −22 arası, bağ yok → diplomatik tepki */
    res['araPakt'+ai]=run(ai,bi,'yayilmaci',-5,'pact');       /* aynı güven, kırılan pakt → ticari zarar */
    res['araMil'+ai]=run(ai,bi,'militarist',10,'none');       /* militarist: +10−34 ≈ −24 ≤ −17 kaldırma; karşı baskı */
    res['araTuc'+ai]=run(ai,bi,'tuccar',-25,'pact');          /* tüccar: −25−22 ≈ −47; eşik −60, kaldırma −42 arası → bekler */
  }
  console.log('B1 '+JSON.stringify(Object.fromEntries(Object.entries(res).map(([k,v])=>[k,[v.init,v.ret0,v.ret1,v.why.join('|')]]))));
  for(const ai of [1,2]){
    for(const k of ['yuksek','ara','araTuc'])assert.deepEqual([res[k+ai].init,res[k+ai].ret0,res[k+ai].ret1,res[k+ai].y],[true,false,false,0],k+ai+': misilleme yok, karşı anı yok');
    for(const k of ['cokus','araPakt','araMil'])assert.deepEqual([res[k+ai].init,res[k+ai].ret0,res[k+ai].ret1],[true,true,true],k+ai+': misilleme var ve bir ay sonra hâlâ yürürlükte');
  }});

const CRISIS=`function crisisOn(){G.crisis={stage:1,over:false};}
function crisisLift(){crisisOn();const r=rnd;rnd=()=>0;try{crisisDiplomacyTick();}finally{rnd=r;}}
function both(){return +emb(A,B)+2*emb(B,A);}
function hold(t){trust(A,B,t);trust(B,A,t);}`;
test('B2 · kriz kaldırması: kriz sürerken 30–360. gün yeniden ambargo yok; kriz bitince 180 gün sonra mümkün; yeni ağır olay / güven düşüşü istisna',()=>{
  const scen=(after)=>{const h=world();h.run(CRISIS);return J(h,`(()=>{hold(-50);embargoTick();const start=both();crisisLift();const lifted=both();
    const seq=[];for(const d of [30,60,90,180,360]){while(G.day<LIFT+d){G.day+=30;G.memAge++;hold(-50);${after}embargoTick();}seq.push(both());}
    return {start,lifted,seq};})()`.replace('crisisLift();','crisisLift();var LIFT=G.day;'));};
  const sur=scen(''),
    bitti=scen(`if(G.day-LIFT>=60)G.crisis.over=true;`),
    ihanet=scen(`if(G.day-LIFT>=60)A.mem[B.id].push({k:'ihanet',v:-30,t:IH||(IH=G.memAge)});`.replace('IH||(IH=G.memAge)','(globalThis.IH||(globalThis.IH=G.memAge))')),
    dusus=scen(`if(G.day-LIFT>=60)A.mem[B.id].push({k:'kervanYagma',v:-50,t:G.memAge});`);
  console.log('B2 '+JSON.stringify({sur,bitti,ihanet,dusus}));
  assert.deepEqual([sur.start,sur.lifted],[3,0],'fikstür: iki yön ambargo, kriz ikisini kaldırır');
  assert.deepEqual(sur.seq,[0,0,0,0,0],'kriz sürerken aynı nedenle yeniden ambargo yok (30/60/90/180/360)');
  assert.deepEqual(bitti.seq,[0,0,0,3,3],'kriz bitti: bekleme 180 gün, sonra yeniden mümkün (kalıcı bağışıklık yok)');
  assert.equal(ihanet.seq[1]>0,true,'kaldırmadan sonra yeni ihanet: bekleme hemen düşer');
  assert.equal(ihanet.seq[0],0,'ihanetten önce bekleme sürer');
  assert.equal(dusus.seq[1]>0,true,'kaldırma anına göre belirgin güven düşüşü (≥20) bekleme düşer');});

test('B3 · bekleme kaydı Save8 içinde: kaydet → yükle → devam = kesintisiz koşu (karar ve kanonik Save8)',()=>{
  const go=reload=>{const h=world();h.run(CRISIS);roundtrip(h);   /* fikstür ilk yüklemede normalize olur (s→s2), sonra kararlı (s2→s3) */
    h.run(`hold(-50);embargoTick();crisisLift();G.crisis.over=true;`);
    if(reload)roundtrip(h);
    return J(h,`(()=>{const seq=[];for(let i=0;i<8;i++){G.day+=30;G.memAge++;hold(-50);embargoTick();seq.push(both());}
      return {seq,rec:A.aiTalk['embargo:2']||null,s:serialize()};})()`);};
  /* Kanonik özet: yükleme haber kayıtlarının anahtar SIRASINI değiştirir ve setEmbargo'nun −1 yaptığı ticaret önbelleğini (_trAt) yeniden
     hesaplar (ikisi de K0'dan beri; bu fazın alanı değil). Anahtarlar sıralanır, _trAt çıkarılır; geri kalan her değer aynı olmalı. */
  const canon=x=>Array.isArray(x)?x.map(canon):x&&typeof x==='object'?Object.fromEntries(Object.keys(x).filter(k=>k!=='_trAt').sort().map(k=>[k,canon(x[k])])):x;
  const hash=s=>require('node:crypto').createHash('sha256').update(JSON.stringify(canon(JSON.parse(s)))).digest('hex').slice(0,16);
  const a=go(false),b=go(true);a.h=hash(a.s);b.h=hash(b.s);console.log('B3 '+JSON.stringify({a:a.seq,b:b.seq,rec:b.rec,ha:a.h,hb:b.h}));
  assert.ok(b.rec===null||b.rec.reason==='crisis-lift','kayıt biçimi');
  assert.deepEqual(b.seq,a.seq,'aynı karar dizisi');
  assert.deepEqual(a.seq.slice(0,5),[0,0,0,0,0],'yüklemeden sonra da bekleme sürer');
  assert.equal(b.h,a.h,'aynı Save8');});

test('B4 · tek yön kaldırma: diğer yön sürerken ticaret ve liman hakkı kapalı',()=>{
  const h=world();
  const r=J(h,`(()=>{A.portTransit={2:G.day+300};B.portTransit={1:G.day+300};A.embargo[B.id]=true;B.embargo[A.id]=true;
    setEmbargo(A,B,false);return {blocked:tradeBlocked(A,B),pr:Commerce.portRight(B,A),pr2:Commerce.portRight(A,B)};})()`);
  console.log('B4 '+JSON.stringify(r));assert.deepEqual(r,{blocked:true,pr:false,pr2:false});});

test('C2 · iki yön temiz: izin geri döner, pakt kendiliğinden dönmez; AI–AI pakt yeniden müzakere; insan yalnız teklif',()=>{
  const h=world();
  const r=J(h,`(()=>{ties(A,B,'contract');A.portTransit={2:G.day+900};B.portTransit={1:G.day+900};
    trust(A,B,-60,'ihanet');trust(B,A,-60);embargoTick();const on=[emb(A,B),emb(B,A)];
    for(const c of G.commerce.contracts)c.next=G.day+1;advanceCargo(1);const st0=G.commerce.contracts.map(c=>c.status);
    A.mem={};B.mem={};setEmbargo(A,B,false);setEmbargo(B,A,false);
    const after={permit:[!!A.portTransit?.[2],!!B.portTransit?.[1]],pr:[Commerce.portRight(B,A),Commerce.portRight(A,B)],pact:!!(A.pact[B.id]||B.pact[A.id]),gate:Commerce.pairGate(A,B)};
    AIDiagnostics.reset();Commerce.aiTick();const n=notes().filter(s=>s.actor===1&&s.partner===2).map(s=>s.code);
    const pact=!!(A.pact[B.id]&&B.pact[A.id]);for(let i=0;i<12;i++)advanceCargo(1);const st1=G.commerce.contracts.map(c=>c.status);
    return {on,st0,after,n,pact,st1};})()`);
  console.log('C2 '+JSON.stringify(r));
  assert.deepEqual(r.on,[true,true],'fikstür: iki yön ambargo');assert.deepEqual(r.st0,['blocked'],'sözleşme engelli');
  assert.deepEqual(r.after.permit,[true,true],'portTransit silinmez');assert.deepEqual(r.after.pr,[true,true],'iki yön temiz → izinle liman hakkı');
  assert.equal(r.after.pact,false,'pakt kendiliğinden dönmez');assert.equal(r.after.gate,'Genel ticaret anlaşması yok');
  assert.equal(r.n.includes('trade-existing'),false,'engelli eski sözleşme pakt müzakeresini sonsuza dek kesmez: '+r.n);
  assert.ok(r.n.some(c=>/^trade-existing-pact-(agreed|rejected)$/.test(c)),'AI–AI pakt müzakeresi açıldı: '+r.n);
  if(r.pact)assert.deepEqual(r.st1,['active'],'pakt dönünce sözleşme mevcut 10 günlük denetimle canlanır');
  /* insan ortak: yalnız gelen kutusu teklifi, pakt yok */
  const h2=world();
  const q=J(h2,`(()=>{ties(A,H,'contract');trust(A,H,-90,'ihanet');embargoTick();for(const c of G.commerce.contracts)c.next=G.day+1;advanceCargo(1);
    A.mem={};setEmbargo(A,H,false);const n0=(G.inbox||[]).length;AIDiagnostics.reset();Commerce.aiTick();
    return {pact:!!(A.pact[H.id]||H.pact[A.id]),inbox:(G.inbox||[]).length-n0,n:notes().filter(s=>s.actor===1&&s.partner===0).map(s=>s.code),st:G.commerce.contracts.map(c=>c.status)};})()`);
  console.log('C2 insan '+JSON.stringify(q));
  assert.equal(q.pact,false,'insan adına pakt yok');
  assert.ok(q.n.includes('trade-existing-pact-player-pending')&&q.inbox>0,'insana normal teklif: '+JSON.stringify(q));});

test('C5 · kaçakçılık hattı ambargoyu deler ama liman hakkı açmaz',()=>{
  const h=world();
  const r=J(h,`(()=>{A.portTransit={2:G.day+300};A.embargo[B.id]=true;B.smuggle[A.id]=G.day+300;return {blocked:tradeBlocked(A,B),pr:Commerce.portRight(A,B)};})()`);
  console.log('C5 '+JSON.stringify(r));assert.deepEqual(r,{blocked:false,pr:false});});

test('H1 · karar yardımcıları salt okunur: RNG ve Save8 aynı',()=>{
  const h=world();
  if(!has(h,'embargoDecision')){console.log('H1 NOT RUN (K0: karar yardımcıları yok)');return;}
  const r=J(h,`(()=>{ties(A,B,'contract');trust(A,B,-50);trust(B,A,-30);for(const e of G.emps)personaOf(e);embargoThreshold(A);embargoThreshold(B);serialize();const s0=serialize(),r0=rng();
    const d=embargoDecision(A,B,trustOf(A,B.id),embargoThreshold(A)),q=embargoRetaliationDecision(B,A,embargoTradeTies(B,A)),t=embargoTradeTies(A,B);
    return {d,q,t,same:serialize()===s0&&rng()===r0};})()`);
  console.log('H1 '+JSON.stringify(r));assert.equal(r.same,true);assert.equal(r.d.go,false);assert.equal(r.t.imports,1);});

end();
