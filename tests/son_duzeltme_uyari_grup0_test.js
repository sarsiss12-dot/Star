'use strict';
/* SON-DÜZELTME-UYARI-GRUP.0 (Parça 4C) — gizli BİLGİ borsa kartları ☰ durum listesinde tek "💱 N gizli borsa uyarısı" satırı (sayı 0).
   Kontrollü tek oyunculu fikstür = son_duzeltme_uyari1_b_test / research/son-duzeltme-hud4b/b-repro.cjs (orta / 5 AI / tohum 23; insan 0,
   ilan sahibi AI 3); MP fikstürü = son_duzeltme_uyari1_a_test (host 0, misafir 1 ve 4). Doğal kampanya değil.
   STARS_ROOT=<kök>; K0 (8ca76845) kökünde grup satırı yok → 10 vakanın tümü FAIL (ölçüldü 0/10). */
const assert=require('assert/strict'),fs=require('fs'),path=require('path'),crypto=require('crypto');
const {runtime}=require('./helpers/runtime');
const ROOT=process.env.STARS_ROOT?path.resolve(process.env.STARS_ROOT):path.resolve(__dirname,'..');
let pass=0,fail=0;const test=(n,f)=>{try{const r=f();pass++;console.log('PASS '+n+(r?' · '+JSON.stringify(r):''));}catch(e){fail++;console.log('FAIL '+n+' — '+String(e&&e.message||e).split('\n')[0]);}};
const J=(h,s)=>JSON.parse(h.run('JSON.stringify('+s+')'));
const src=f=>fs.readFileSync(path.join(ROOT,f),'utf8');
const sha=s=>crypto.createHash('sha256').update(s).digest('hex').slice(0,16);
const GRP=/^💱 (\d+) gizli borsa uyarısı$/;
function fixture(){const h=runtime({root:ROOT});h.run(`setupGame({...CFG,size:'orta',aiCount:5,seed:23});G.autoSave=false;G.speed=0;
 G.council={name:councilName(),founder:0,members:G.emps.filter(e=>!e.dead&&!e.wild).map(e=>e.id),laws:{borsaKur:true},targeted:{},treasury:0,president:0,termStart:G.day,terms:{},voteIn:12,vote:null,dead:false,pariahs:{}};
 marketInit();Commerce.state();for(const e of G.emps)if(!e.wild){e.res.etk=10000;for(const o of G.emps)if(o!==e&&!o.wild){e.contact[o.id]=true;e.war[o.id]=false;}}
 {const e=G.emps[3],col=G.sys[e.home].planets.find(p=>p.col&&p.owner===3).col;col.b.liman=1;col.pop=Math.max(col.pop,120);for(const k of ['min','ene','ala'])e.res[k]=3000;}`);return h;}
const post=h=>J(h,`(()=>{const r=Commerce.boardPost(G.emps[3],{side:'sell',r:'min',v:40,mode:'once',price:null,days:360});if(!r.ok)throw Error(r.why);return Commerce.boardState().list.filter(L=>L.st==='open'&&L.by===3).map(L=>L.id).pop();})()`);
const rej=(h,id)=>J(h,`(()=>{const st=Commerce.boardState(),L=Commerce.boardGet(${id}),B={id:st.nextBid++,by:0,r:'etk',v:5,born:G.day,st:'pending',rounds:0};L.bids.push(B);L.rev++;
 return Commerce.boardReject(G.emps[3],${id},B.id,L.rev).ok;})()`);
const lastVisible=h=>J(h,`(G.inbox.filter(n=>n.kind==='borsa'&&!n.hidden).pop()||{}).uid`);
/* n farklı ilan: her biri 6 günde bir (30 günde 6 ilan sınırı), ret → kart → kaydırarak gizle → ilan iptal */
function hidden(h,n){const d0=J(h,'G.day'),out=[];for(let k=0;k<n;k++){h.run(`G.day=${d0+6*k};`);const id=post(h);rej(h,id);const u=lastVisible(h);h.run(`UI.noteSwipe(${u})`);J(h,`Commerce.boardCancel(G.emps[3],${id}).ok`);out.push({id,uid:u});}return out;}
const st=h=>J(h,`(()=>{const s=UI.topStatusItems();return {count:s.count,rows:s.items.map(x=>({label:x.label,action:x.action||null,count:x.count,x:x.x||null,open:typeof x.open==='function'}))};})()`);
const group=s=>s.rows.filter(r=>GRP.test(r.label));
const borsaRows=(h,s)=>s.rows.filter(r=>r.action==='openNote'&&J(h,`G.inbox.some(n=>String(n.uid)===${JSON.stringify(String(r.x))}&&n.kind==='borsa')`));
const load=s=>{const g=runtime({root:ROOT});g.sb.__s=s;if(!g.run('deserialize(__s)'))throw Error('deserialize');return g;};
const openGroup=h=>{const r=J(h,'UI.topStatusItems().items.findIndex(x=>typeof x.open==="function")');assert.ok(r>=0,'grup satırı yok');h.run('UI.openTopStatus()');h.run(`UI._hooks.pickOne(${r})`);return h.run("$('modal').innerHTML");};
const borsaState=h=>J(h,`G.inbox.filter(n=>n.kind==='borsa').map(n=>n.uid+':'+!!n.hidden)`);
const pickedFocus=h=>h.run(`(function(){window.__focus=[];const f=UI.boardFocus;UI.boardFocus=function(id){window.__focus.push(id);return f.apply(this,arguments);};})()`);

test('G1 0 / 1 / 24 farklı gizli kart: grup satırı yok / "1" / "24", sayı 0; tek tek borsa satırı yok; rozet gizli kartları saymaz',()=>{
 const h=fixture(),s0=st(h);assert.equal(group(s0).length,0,'0 kartta grup var');
 hidden(h,1);const s1=st(h);assert.deepEqual(group(s1).map(r=>[r.label,r.count]),[['💱 1 gizli borsa uyarısı',0]]);assert.equal(borsaRows(h,s1).length,0);assert.equal(s1.count,s0.count,'rozet');
 const g=fixture();hidden(g,24);const s24=st(g);assert.deepEqual(group(s24).map(r=>r.label),['💱 24 gizli borsa uyarısı']);assert.equal(borsaRows(g,s24).length,0);
 assert.equal(s24.count,st(fixture()).count,'24 gizli kart rozete girmez');return {rows24:s24.rows.length};});
test('G2 aynı key iki gizli kart tek sayılır (mevcut key|uid tekilleştirmesi); görünür yeni borsa uyarısı ☰ dışı ve kart olarak aynen',()=>{
 const h=fixture();h.run(`for(const u of [1,2])G.inbox.push({uid:(G.inboxUid=(G.inboxUid||0)+1),kind:'borsa',data:7,key:'borsa:7:ayni',ico:'💱',cls:'war',title:'aynı '+u,sub:'aynı',born:G.day,hidden:true});`);
 assert.deepEqual(group(st(h)).map(r=>r.label),['💱 1 gizli borsa uyarısı']);
 const [id]=[post(h)];rej(h,id);const v=lastVisible(h);assert.ok(v>0);assert.equal(J(h,`!!G.inbox.find(n=>n.uid===${v}).hidden`),false,"görünür kart");
 assert.deepEqual(group(st(h)).map(r=>r.label),['💱 1 gizli borsa uyarısı'],'görünür kart gruba girdi');});
test('G3 gizli karar olayı ve küçültülmüş kart ayrı satır (sayı 1 / restoreModal); grup kararların arkasında',()=>{
 const h=fixture();hidden(h,3);h.run(`UI.notify({kind:'event',data:{id:EVENTS[0].id},key:'grup:karar',ico:'⚖',cls:'war',title:'GRUP karar',sub:'karar',pause:true});UI.noteSwipe(G.inbox.find(n=>n.key==='grup:karar').uid);`);
 const m=J(h,`G.inbox.filter(n=>n.kind==='borsa'&&n.hidden)[0].uid`);h.run(`G.minNote=${m};`);
 const s=st(h),ev=s.rows.findIndex(r=>r.label==='▣ GRUP karar'),mi=s.rows.findIndex(r=>r.action==='restoreModal'&&r.x===String(m)),gi=s.rows.findIndex(r=>GRP.test(r.label));
 assert.ok(ev>=0&&s.rows[ev].count===1&&s.rows[ev].action==='openNote','karar satırı');assert.ok(mi>=0&&s.rows[mi].count===1,'küçültülmüş satır');
 assert.equal(s.rows[gi].label,'💱 2 gizli borsa uyarısı','küçültülmüş kart grupta sayılmaz');assert.ok(gi>ev&&gi>mi,'grup arkada');
 assert.equal(J(h,'UI.topStatusItems().minimized'),true);});
test('G4 grubu açmak kartları okunmuş yapmaz; Save8 ve RNG değişmez; Vazgeç hiçbir şeyi değiştirmez',()=>{
 const h=fixture();hidden(h,4);const N=h.run('serialize()'),r0=h.run('RND_STATE'),b0=borsaState(h);
 const html=openGroup(h);assert.match(html,/Gizli borsa uyarıları · 4/);assert.equal((html.match(/data-a="pickOne"/g)||[]).length,5,'4 kart + geri');assert.match(html,/Vazgeç/);assert.match(html,/Durum listesine dön/);
 assert.deepEqual(borsaState(h),b0);assert.equal(sha(h.run('serialize()')),sha(N),'Save8');assert.equal(h.run('RND_STATE'),r0,'RNG');
 h.run('UI.closeModal()');assert.deepEqual(borsaState(h),b0,'vazgeç');
 openGroup(h);h.run('UI._hooks.pickOne(4)');assert.match(h.run("$('modal').innerHTML"),/Savaşlar, olaylar ve durumlar/,'geri → durum listesi');assert.deepEqual(borsaState(h),b0);});
test('G5 gruptan tek kart açmak yalnız o kartı mevcut openNote yoluyla tüketir (Borsa panosu o ilana odaklanır)',()=>{
 const h=fixture(),c=hidden(h,3);pickedFocus(h);openGroup(h);h.run('UI._hooks.pickOne(1)');
 assert.deepEqual(J(h,'window.__focus'),[c[1].id],'odak');assert.deepEqual(borsaState(h),[c[0].uid+':true',c[2].uid+':true']);
 assert.deepEqual(group(st(h)).map(r=>r.label),['💱 2 gizli borsa uyarısı']);});
test('G6 30. gün gerçek yeni uyarı görünür kart; aynı anahtarlı gizli kart yer değiştirir, grup küçülür',()=>{
 const h=fixture(),d0=J(h,'G.day'),id=post(h);rej(h,id);h.run(`UI.noteSwipe(${lastVisible(h)})`);assert.deepEqual(group(st(h)).map(r=>r.label),['💱 1 gizli borsa uyarısı']);
 h.run(`G.day=${d0+30};`);rej(h,id);assert.equal(J(h,`G.inbox.filter(n=>n.kind==='borsa'&&n.data===${id}&&!n.hidden).length`),1);assert.equal(group(st(h)).length,0);});
test('G7 kayıt → yükleme: grup aynı; N = R = R2; grup açma kaydı değiştirmez',()=>{
 const h=fixture();hidden(h,5);const N=h.run('serialize()'),g=load(N);assert.deepEqual(group(st(g)).map(r=>r.label),['💱 5 gizli borsa uyarısı']);
 openGroup(g);g.run('UI.closeModal()');const R=g.run('serialize()');assert.equal(sha(R),sha(N));assert.equal(sha(load(R).run('serialize()')),sha(N));});
test('G8 eski geri çağrı: kart kayboldu / dünya değişti (kayıt yükleme) / aktör değişti → yanlış kart açılmaz',()=>{
 let h=fixture(),c=hidden(h,3);pickedFocus(h);openGroup(h);h.run(`UI.openNote(${c[0].uid})`);h.run('window.__focus=[];UI._hooks.pickOne(0)');
 assert.deepEqual(J(h,'window.__focus'),[],'kaybolan kart');assert.deepEqual(borsaState(h),[c[1].uid+':true',c[2].uid+':true']);
 h=fixture();c=hidden(h,3);const N=h.run('serialize()');pickedFocus(h);openGroup(h);
 h.sb.__s=N;h.run('deserialize(__s)');h.run('UI._hooks.pickOne(0)');assert.deepEqual(J(h,'window.__focus'),[],'yeni dünya');assert.equal(J(h,`G.inbox.filter(n=>n.kind==='borsa'&&n.hidden).length`),3);
 h=fixture();c=hidden(h,2);pickedFocus(h);openGroup(h);h.run('G.p=G.emps[1];UI._hooks.pickOne(0);G.p=G.emps[0];');assert.deepEqual(J(h,'window.__focus'),[],'aktör');assert.equal(J(h,`G.inbox.filter(n=>n.kind==='borsa'&&n.hidden).length`),2);});
test('G9 HTML kaçışı: kart başlığı etiket olarak çalışmaz',()=>{
 const h=fixture();h.run(`G.inbox.push({uid:(G.inboxUid=(G.inboxUid||0)+1),kind:'borsa',data:9,key:'borsa:9:x',ico:'💱',cls:'war',title:'<img src=x onerror=alert(1)>"&',sub:'x',born:G.day,hidden:true});`);
 const html=openGroup(h);assert.ok(!html.includes('<img'),'ham etiket');assert.match(html,/&lt;img src=x onerror=alert\(1\)&gt;/);});
/* MP: host 0 ve iki uzak insan (1, 4). Misafir ayna dünyası (StarsMirror.build → motorun deserialize'ı) G.inbox taşımaz: host'un gizli borsa
   kartları misafirde grup üretmez; misafirin kendi yerel kutusundaki gizli kart yalnız kendi grubunda. */
function mpWorld(){const h=runtime({root:ROOT});let n=0;h.sb.out=[];h.sb.rand=k=>crypto.createHash('sha256').update(String(n++)).digest('hex').slice(0,k*2);
 h.run(src('research/mp0/mp-core.js'));h.run(src('research/mp6/mirror.js'));
 h.run(`var MP=StarsMP.createHost({roomId:'ug0',random:rand,send:(c,t)=>out.push([c,t]),kick(){},lobby:{generate(s){setupGame({...CFG,...s});G.autoSave=false;return {ok:true}}}});MP.installGuards();MP.setCapacity(4);MP.configure({size:'orta',aiCount:5,seed:23});
  for(const [c,e]of [['B',1],['D',4]]){MP.onMessage(c,JSON.stringify({v:1,type:'hello',name:c}));MP.onMessage(c,JSON.stringify({v:1,type:'claim',empire:e}));MP.onMessage(c,JSON.stringify({v:1,type:'ready',value:true}));}
  if(!MP.start().ok)throw Error('start');`);return h;}
test('G10 iki misafir: host\'un gizli borsa kartları aynaya ve misafir grubuna girmez; misafir yalnız kendi yerel kartını görür',()=>{
 const h=mpWorld();h.run(`for(let i=0;i<3;i++)G.inbox.push({uid:(G.inboxUid=(G.inboxUid||0)+1),kind:'borsa',data:i,key:'borsa:'+i+':host',ico:'💱',cls:'war',title:'HOSTGIZLI '+i,sub:'x',born:G.day,hidden:true});`);
 assert.deepEqual(group(st(h)).map(r=>r.label),['💱 3 gizli borsa uyarısı'],'host');
 const res={};for(const id of [1,4]){const m=h.run(`JSON.stringify(StarsMirror.build(${id},{cosmeticSeed:7,log:[],news:[]}))`);assert.ok(!m.includes('HOSTGIZLI'),'aynada host kartı '+id);
  const g=runtime({root:ROOT});g.sb.__s=m;assert.ok(g.run('deserialize(__s)'),'misafir deserialize '+id);g.run('G.speed=0;');assert.equal(group(st(g)).length,0,'misafir '+id+' grubu');
  g.run(`G.inbox.push({uid:(G.inboxUid=(G.inboxUid||0)+1),kind:'borsa',data:1,key:'borsa:1:yerel${id}',ico:'💱',cls:'war',title:'YEREL ${id}',sub:'x',born:G.day,hidden:true});`);
  const html=openGroup(g);assert.match(html,new RegExp('YEREL '+id));assert.ok(!html.includes('HOSTGIZLI'));res[id]=group(st(g)).map(r=>r.label)[0];}
 return res;});
console.log('GEÇEN: '+pass+' KALAN: '+fail);process.exitCode=fail?1:0;
