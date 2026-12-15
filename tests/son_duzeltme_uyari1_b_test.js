'use strict';
/* SON-DÜZELTME-UYARI1 B — açılmış (okunmuş) ya da kaydırılarak gizlenmiş borsa bilgi kartı kayıt → yüklemeden sonra yeniden görünür kart olmaz.
   Açılmamış kart ve gerçek yeni uyarı (30. gün) görünür kalır; borsa dışı kartlar ve açık karar olayı aynen. Kontrollü tek oyunculu fikstür
   (orta / 5 AI / tohum 23; insan 0, ilan sahibi AI 3). STARS_ROOT=<kök>; K0 (fcc24208) kökünde B1, B2, B3 FAIL beklenir. */
const assert=require('assert/strict'),path=require('path'),crypto=require('crypto');
const {runtime}=require('./helpers/runtime');
const ROOT=process.env.STARS_ROOT?path.resolve(process.env.STARS_ROOT):path.resolve(__dirname,'..');
let pass=0,fail=0;const test=(n,f)=>{try{const r=f();pass++;console.log('PASS '+n+(r?' · '+JSON.stringify(r):''));}catch(e){fail++;console.log('FAIL '+n+' — '+String(e&&e.message||e).split('\n')[0]);}};
const J=(h,s)=>JSON.parse(h.run('JSON.stringify('+s+')'));
const sha=s=>crypto.createHash('sha256').update(s).digest('hex').slice(0,16);
const REJ='teklifin reddedildi';
function fixture(){const h=runtime({root:ROOT});h.run(`setupGame({...CFG,size:'orta',aiCount:5,seed:23});G.autoSave=false;G.speed=0;
 G.council={name:councilName(),founder:0,members:G.emps.filter(e=>!e.dead&&!e.wild).map(e=>e.id),laws:{borsaKur:true},targeted:{},treasury:0,president:0,termStart:G.day,terms:{},voteIn:12,vote:null,dead:false,pariahs:{}};
 marketInit();Commerce.state();for(const e of G.emps)if(!e.wild){e.res.etk=10000;for(const o of G.emps)if(o!==e&&!o.wild){e.contact[o.id]=true;e.war[o.id]=false;}}
 {const e=G.emps[3],col=G.sys[e.home].planets.find(p=>p.col&&p.owner===3).col;col.b.liman=1;col.pop=Math.max(col.pop,120);for(const k of ['min','ene','ala'])e.res[k]=3000;}
 for(const k of [1,2]){const r=Commerce.boardPost(G.emps[3],{side:'sell',r:k===1?'min':'ene',v:40,mode:'once',price:null,days:360});if(!r.ok)throw Error(r.why);}`);return h;}
const ids=h=>J(h,'Commerce.boardState().list.filter(L=>L.st==="open").map(L=>L.id)');
/* insan 0'ın teklifi (defter biçiminde; rota fikstürü gerekmez), AI ilan sahibi gerçek boardReject ile reddeder → 0'a 'war' kartı */
const rej=(h,id)=>J(h,`(()=>{const st=Commerce.boardState(),L=Commerce.boardGet(${id}),B={id:st.nextBid++,by:0,r:'etk',v:5,born:G.day,st:'pending',rounds:0};L.bids.push(B);L.rev++;
 return Commerce.boardReject(G.emps[3],${id},B.id,L.rev).ok;})()`);
const cards=(h,id)=>J(h,`(G.inbox||[]).filter(n=>n.kind==='borsa'&&n.data===${id}&&String(n.sub).includes(${JSON.stringify(REJ)})).map(n=>({born:n.born,hidden:!!n.hidden}))`);
const visible=(h,id)=>cards(h,id).filter(c=>!c.hidden);
const uidOf=(h,id)=>J(h,`G.inbox.find(n=>n.kind==='borsa'&&n.data===${id}).uid`);
const load=s=>{const g=runtime({root:ROOT});g.sb.__s=s;if(!g.run('deserialize(__s)'))throw Error('deserialize');return g;};
const day=(h,d)=>h.run(`G.day=${d};`);

test('B1 açılan (okunan) borsa kartı: kayıt → yükleme sonrası görünür kart yok; stash / küçültme de geri getirmez; Borsa panosu odaklanır',()=>{
 const h=fixture(),[a]=ids(h);assert.equal(rej(h,a),true);h.run(`UI.openNote(${uidOf(h,a)})`);
 assert.equal(cards(h,a).length,0,'açılınca kart kalkar');h.run('UI.stashNote()');assert.equal(cards(h,a).length,0,'stash geri getirdi');
 const N=h.run('serialize()'),g=load(N),R=g.run('serialize()'),R2=load(R).run('serialize()');
 assert.equal(visible(g,a).length,0,'yüklemede görünür döndü');assert.equal(sha(R),sha(N),'N = R');assert.equal(sha(R2),sha(N),'R = R2');return {save8:sha(N)};});
test('B2 kaydırılan (gizlenen) borsa kartı: yüklemede gizli kalır (☰ listesinde, canlıyla aynı); N = R = R2',()=>{
 const h=fixture(),[a]=ids(h);rej(h,a);h.run(`UI.noteSwipe(${uidOf(h,a)})`);assert.deepEqual(cards(h,a).map(c=>c.hidden),[true]);
 const N=h.run('serialize()'),g=load(N),R=g.run('serialize()');assert.deepEqual(cards(g,a).map(c=>c.hidden),[true],'yüklemede görünür döndü');
 assert.equal(sha(R),sha(N));assert.equal(sha(load(R).run('serialize()')),sha(N));});
test('B3 açık başka karar olayı varken borsa kartı açmak o olayı kaybettirmez (_openNote korunur ve kayda girer)',()=>{
 const h=fixture(),[a]=ids(h);rej(h,a);
 h.run(`UI._openNote={uid:(G.inboxUid=(G.inboxUid||0)+1),kind:'peace',data:3,ico:'☮',cls:'sci',title:'barış',sub:'barış',born:G.day};`);const uidP=J(h,'UI._openNote.uid');
 h.run(`UI.openNote(${uidOf(h,a)})`);assert.equal(J(h,'UI._openNote&&UI._openNote.uid'),uidP,'açık olay kayboldu');
 const g=load(h.run('serialize()'));assert.ok(J(g,`G.inbox.some(n=>n.uid===${uidP})`),'açık olay kayda girmedi');assert.equal(visible(g,a).length,0);});
test('B4 açılmamış kart yüklemede görünür kalır; okunan / gizlenen karttan sonra 30. gün gerçek yeni uyarı görünür kart üretir',()=>{
 const h=fixture(),[a,b]=ids(h),d0=J(h,'G.day');rej(h,a);rej(h,b);h.run(`UI.noteSwipe(${uidOf(h,b)})`);
 let g=load(h.run('serialize()'));assert.equal(visible(g,a).length,1,'açılmamış kart');
 day(g,d0+30);rej(g,b);assert.deepEqual(visible(g,b).map(c=>c.born),[d0+30],'gizli karttan sonra yeni uyarı');
 g.run(`UI.openNote(${uidOf(g,a)})`);day(g,d0+31);g=load(g.run('serialize()'));day(g,d0+61);rej(g,a);assert.deepEqual(visible(g,a).map(c=>c.born),[d0+61],'okunan karttan sonra yeni uyarı');});
test('B5 borsa kartını açmak RNG'yi ve defterdeki kararı (rejected) değiştirmez',()=>{
 const h=fixture(),[a]=ids(h);rej(h,a);const r0=h.run('RND_STATE');h.run(`UI.openNote(${uidOf(h,a)})`);assert.equal(h.run('RND_STATE'),r0,'RNG');
 const st=J(h,`Commerce.boardGet(${a}).bids.map(B=>B.st)`);assert.deepEqual(st,['rejected'],'karar defterde');});
console.log('GEÇEN: '+pass+' KALAN: '+fail);process.exitCode=fail?1:0;
