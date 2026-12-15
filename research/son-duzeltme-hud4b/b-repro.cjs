'use strict';
/* SON-DÜZELTME-HUD4B B — gizlenen borsa bilgi kartı birikimi: küçük kontrollü tekrar (ürün değişikliği yok, salt ölçüm).
   Fikstür son_duzeltme_uyari1_b_test ile aynı (orta / 5 AI / tohum 23; insan 0, ilan sahibi AI 3). Her turda (6 günde bir; 30 günde 6 ilan sınırı) AI 3 yeni ilan açar,
   insanın teklifini gerçek boardReject ile reddeder (→ insana 'war' borsa kartı), ilanı iptal eder; insan kartı kaydırarak gizler.
   Ölçülen: G.inbox gizli borsa kartı sayısı, ☰ durum listesindeki (topStatusItems) '▣' satırları, Save8 kutu boyutu, kayıt → yükleme
   sonrası aynı sayılar, 30. gün aynı ilan için gerçek yeni uyarı ve karar kartının (event) ☰ listesindeki yeri.
   Kullanım: STARS_ROOT=<kök> node research/son-duzeltme-hud4b/b-repro.cjs [tur=24] [çıkış.json] */
const path=require('path'),fs=require('fs');
const {runtime}=require(path.resolve(__dirname,'../../tests/helpers/runtime'));
const ROOT=process.env.STARS_ROOT?path.resolve(process.env.STARS_ROOT):path.resolve(__dirname,'../..');
const TURNS=+(process.argv[2]||24),OUT=process.argv[3]||null;
const J=(h,s)=>JSON.parse(h.run('JSON.stringify('+s+')'));
function fixture(){const h=runtime({root:ROOT});h.run(`setupGame({...CFG,size:'orta',aiCount:5,seed:23});G.autoSave=false;G.speed=0;
 G.council={name:councilName(),founder:0,members:G.emps.filter(e=>!e.dead&&!e.wild).map(e=>e.id),laws:{borsaKur:true},targeted:{},treasury:0,president:0,termStart:G.day,terms:{},voteIn:12,vote:null,dead:false,pariahs:{}};
 marketInit();Commerce.state();for(const e of G.emps)if(!e.wild){e.res.etk=10000;for(const o of G.emps)if(o!==e&&!o.wild){e.contact[o.id]=true;e.war[o.id]=false;}}
 {const e=G.emps[3],col=G.sys[e.home].planets.find(p=>p.col&&p.owner===3).col;col.b.liman=1;col.pop=Math.max(col.pop,120);for(const k of ['min','ene','ala'])e.res[k]=3000;}`);return h;}
const post=h=>J(h,`(()=>{const r=Commerce.boardPost(G.emps[3],{side:'sell',r:'min',v:40,mode:'once',price:null,days:360});if(!r.ok)throw Error(r.why);return Commerce.boardState().list.filter(L=>L.st==='open'&&L.by===3).map(L=>L.id).pop();})()`);
const rej=(h,id)=>J(h,`(()=>{const st=Commerce.boardState(),L=Commerce.boardGet(${id}),B={id:st.nextBid++,by:0,r:'etk',v:5,born:G.day,st:'pending',rounds:0};L.bids.push(B);L.rev++;
 return Commerce.boardReject(G.emps[3],${id},B.id,L.rev).ok;})()`);
const cancel=(h,id)=>J(h,`Commerce.boardCancel(G.emps[3],${id}).ok`);
const lastBorsaUid=h=>J(h,`(G.inbox.filter(n=>n.kind==='borsa'&&!n.hidden).pop()||{}).uid`);
const snap=h=>J(h,`(()=>{const b=(G.inbox||[]).filter(n=>n.kind==='borsa'),st=UI.topStatusItems().items,box=serializeEventsWorld().inbox;
 return {borsaTotal:b.length,borsaHidden:b.filter(n=>n.hidden).length,borsaVisible:b.filter(n=>!n.hidden).length,inboxTotal:(G.inbox||[]).length,
  statusNoteRows:st.filter(x=>x.action==='openNote'||x.action==='restoreModal').length,statusBorsaRows:st.filter(x=>x.action==='openNote'&&G.inbox.some(n=>String(n.uid)===x.x&&n.kind==='borsa')).length,
  statusRows:st.length,statusCount:UI.topStatusItems().count,save8InboxBytes:JSON.stringify(box).length,save8BorsaRecs:box.filter(r=>r.kind==='borsa').length,told:(Commerce.boardState().told||[]).length};})()`);
const load=s=>{const g=runtime({root:ROOT});g.sb.__s=s;if(!g.run('deserialize(__s)'))throw Error('deserialize');return g;};
const out={root:path.basename(ROOT),turns:TURNS,steps:[]};
const h=fixture(),d0=J(h,'G.day'),ids=[];
for(let k=0;k<TURNS;k++){
 h.run(`G.day=${d0+6*k};`);const id=post(h);ids.push(id);if(!rej(h,id))throw Error('reject '+id);
 const uid=lastBorsaUid(h);if(!(uid>0))throw Error('kart yok '+id);h.run(`UI.noteSwipe(${uid})`);cancel(h,id);
 if((k+1)%6===0)out.steps.push({turn:k+1,day:6*k,...snap(h)});
}
const N=h.run('serialize()');out.beforeLoad=snap(h);out.save8Bytes=N.length;
let g=load(N);out.afterLoad=snap(g);
/* Kayıttaki kart sayısı yeniden kayıtta değişmez (N = R kart kümesi) */
out.reloadStable=J(g,`G.inbox.filter(n=>n.kind==='borsa').map(n=>n.uid+':'+!!n.hidden).join(',')`)===J(load(g.run('serialize()')),`G.inbox.filter(n=>n.kind==='borsa').map(n=>n.uid+':'+!!n.hidden).join(',')`);
/* 30. gün: ilk ilanın aynı anahtarlı gerçek yeni uyarısı (ilan iptal edildiği için yeni ilan + aynı metin değil; aynı id ile ölçmek için
   ilk ilanı yeniden açmak yerine 30 gün sonra yeni bir ilan + ret + aynı kartın tekrarı: önce kendisi) */
{const id=post(g);g.run(`G.day=${d0+6*TURNS+30};`);rej(g,id);const v1=J(g,`G.inbox.filter(n=>n.kind==='borsa'&&n.data===${id}&&!n.hidden).length`);
 g.run(`UI.noteSwipe(${lastBorsaUid(g)})`);g.run(`G.day=${d0+6*TURNS+60};`);rej(g,id);
 out.day30={listing:id,firstVisible:v1,afterHideNewWarningVisible:J(g,`G.inbox.filter(n=>n.kind==='borsa'&&n.data===${id}&&!n.hidden).length`),
  sameKeyHiddenLeft:J(g,`G.inbox.filter(n=>n.kind==='borsa'&&n.data===${id}&&n.hidden).length`),...snap(g)};}
/* Karar kartı: gerçek authored olay kimliği (EVENTS[0]) ile pause'lu olay kartı, kaydırılarak gizlenir; ☰ listesindeki yeri ölçülür */
{g.run(`UI.notify({kind:'event',data:{id:EVENTS[0].id},key:'hud4b:karar',ico:'⚖',cls:'war',title:'HUD4B karar kartı',sub:'karar',pause:true});`);
 const ev=J(g,`G.inbox.find(n=>n.key==='hud4b:karar').uid`);g.run(`UI.noteSwipe(${ev})`);
 const st=J(g,`UI.topStatusItems().items.map(x=>x.label)`);const i=st.findIndex(l=>l.includes('HUD4B karar kartı'));
 out.decision={statusIndex:i,statusRows:st.length,borsaRowsBefore:st.slice(0,Math.max(0,i)).filter(l=>/İlan #|reddedildi|💱/.test(l)).length,
  hidden:J(g,`G.inbox.find(n=>n.key==='hud4b:karar').hidden===true`),afterReload:(()=>{const r=load(g.run('serialize()'));return {kept:J(r,`G.inbox.some(n=>n.key==='hud4b:karar'&&n.hidden===true)`),
   statusIndex:J(r,`UI.topStatusItems().items.findIndex(x=>x.label.includes('HUD4B karar kartı'))`)};})(),
  note:'gizlenen karar olayı ☰ listesinde gizli borsa satırlarıyla aynı listede, G.inbox sırasıyla (eski borsa satırları önce)'};}
/* ☰ listesinden gizli borsa kartını açmak onu kutudan kaldırır (UYARI1 B erken dönüş): kullanıcı tek tek temizleyebilir */
{const u=J(g,`(G.inbox.find(n=>n.kind==='borsa'&&n.hidden)||G.inbox.find(n=>n.kind==='borsa')||{}).uid`);const before=J(g,`G.inbox.filter(n=>n.kind==='borsa').length`);g.run(`UI.openNote(${u})`);
 out.openFromList={before,after:J(g,`G.inbox.filter(n=>n.kind==='borsa').length`)};}
const s=JSON.stringify(out,null,1);if(OUT)fs.writeFileSync(OUT,s+'\n');console.log(s);
