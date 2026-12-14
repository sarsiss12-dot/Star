'use strict';
/* SON-DÜZELTME-ROTA0 P2 — MP borsa rota / ETA: yayın ömürlü keşif bağlamı paylaşımı saf optimizasyon mu?
   Aynı çalışma zamanında iki host: K0 mp-core (git 15bb3668, ya da STARS_K0_MPCORE=<dosya>) ve aday mp-core. publish-abba fikstürü
   (host + B + C, Konsey borsası; C = devlet 3 bu tohumda Arındırıcı → ilan veremez, teklif satırı var) + normal / aylık / özel materyal /
   AI alım-satım ilanları. Her adımda dünya değişikliği → yayın; iki tarafın gönderdiği bütün çerçeveler bayt eşit, Save8 + RNG eşit,
   aiView önbellek içeriği eşit. Ölçek ulu/9 (STARS_ROTA0_SIZE=s500). STARS_ROOT=<aday kök>. */
const assert=require('node:assert/strict'),fs=require('node:fs'),path=require('node:path'),crypto=require('node:crypto'),cp=require('node:child_process');
const {runtime}=require('./helpers/runtime');
const ROOT=process.env.STARS_ROOT?path.resolve(process.env.STARS_ROOT):path.resolve(__dirname,'..');
const SIZE=process.env.STARS_ROTA0_SIZE||'ulu';
const conf=SIZE==='s500'?{size:'s500',aiCount:16,seed:404}:{size:'ulu',aiCount:9,seed:11};
let pass=0,fail=0;
function test(n,fn){try{const r=fn();pass++;console.log('✓ '+n+(r?' · '+JSON.stringify(r):''));}catch(e){fail++;console.log('✗ '+n+' — '+String(e&&e.message||e).split('\n')[0]);}}
const sha=s=>crypto.createHash('sha256').update(s).digest('hex').slice(0,16);
const K0SRC=process.env.STARS_K0_MPCORE?fs.readFileSync(process.env.STARS_K0_MPCORE,'utf8'):
 cp.execFileSync('git',['show','15bb3668c977f07a8f2e5bddf66f681dbe9503a5:research/mp0/mp-core.js'],{cwd:path.resolve(__dirname,'..'),encoding:'utf8',maxBuffer:64<<20});
const CANDSRC=fs.readFileSync(path.join(ROOT,'research/mp0/mp-core.js'),'utf8');
const POSTS=[[1,{side:'sell',r:'ala',v:20,mode:'once',price:null,days:360}],[1,{side:'sell',r:'yiy',v:20,mode:'monthly',every:30,months:6,price:null,days:360}],
 [1,{side:'sell',r:'nul',v:10,mode:'once',price:null,days:360}],[2,{side:'sell',r:'min',v:20,mode:'once',price:null,days:360}],
 [2,{side:'buy',r:'ene',v:20,mode:'monthly',every:30,months:6,price:null,days:360}],[0,{side:'sell',r:'min',v:20,mode:'once',price:null,days:360}]];
function build(core){
 const h=runtime({root:ROOT});let n=0;h.sb.out=[];h.sb.rand=k=>crypto.createHash('sha256').update(String(n++)).digest('hex').slice(0,k*2);
 h.run(core);h.run(fs.readFileSync(path.join(ROOT,'research/mp6/mirror.js'),'utf8'));
 h.run(`var MP=StarsMP.createHost({roomId:'rota0',random:rand,send:(c,t)=>{out.push(c+'|'+t);},kick(){},lobby:{generate(s){setupGame({...CFG,...s});G.autoSave=false;return {ok:true}}}});
  MP.installGuards();MP.setCapacity(3);MP.configure(${JSON.stringify(conf)});
  for(const [c,e] of [['B',1],['C',3]]){MP.onMessage(c,JSON.stringify({v:1,type:'hello',name:c}));MP.onMessage(c,JSON.stringify({v:1,type:'claim',empire:e}));MP.onMessage(c,JSON.stringify({v:1,type:'ready',value:true}));}
  if(!MP.start().ok)throw Error('start');
  G.council={name:councilName(),founder:0,members:G.emps.filter(e=>!e.dead&&!e.wild).map(e=>e.id),laws:{borsaKur:true},targeted:{},treasury:0,president:0,termStart:G.day,terms:{},voteIn:12,vote:null,dead:false,pariahs:{}};
  marketInit();Commerce.state();
  for(const e of G.emps){if(e.dead||e.wild)continue;e.res.etk=10000;for(const k of ['min','ene','ala','yiy','nul'])e.res[k]=3000;for(const o of G.emps)if(o!==e&&!o.wild){e.contact[o.id]=true;e.rel[o.id]=80;}}
  for(const id of [0,1,2,3]){const e=G.emps[id],col=G.sys[e.home].planets.find(p=>p.col&&p.owner===id).col;col.b.liman=1;col.pop=Math.max(col.pop,120);}
  for(const s of G.sys)for(const id of [0,1,3])if(!s.seen.includes(id))s.seen.push(id);updateVision();
  globalThis.__post=[];for(const [who,spec] of ${JSON.stringify(POSTS)}){const r=Commerce.boardPost(G.emps[who],spec);__post.push(r.ok||r.why);}
  for(const L of Commerce.boardState().list){const st=Commerce.boardState();for(const by of [0,1,3])if(by!==L.by)L.bids.push({id:st.nextBid++,by,r:'etk',v:5+by,born:G.day,st:'pending',rounds:0});}
  out.length=0;MP.publish();`);
 return h;
}
const H={k0:build(K0SRC),cand:build(CANDSRC)};
const snap=h=>{const o=h.sb.out.splice(0).join('\n');
 return {out:sha(o),len:o.length,save:sha(h.run('serialize()')),rng:h.run('RND_STATE'),
  av:sha(h.run('JSON.stringify(G.emps.map(e=>aiViewCached(e)?[...AI_VIEW_CACHE.get(e).ctx.visible].sort((a,b)=>a-b).join(","):"-"))'))};};
const step=(name,code)=>test(name,()=>{const r={};for(const k of ['k0','cand']){H[k].run(code);H[k].run('MP.publish()');r[k]=snap(H[k]);}
 assert.deepEqual(r.cand,r.k0);return {len:r.k0.len,out:r.k0.out};});
test('R0 · fikstür: ilanlar ve ilk yayın iki kökte aynı; satırlarda rota alanı var',()=>{const a=H.k0.run('JSON.stringify(__post)'),b=H.cand.run('JSON.stringify(__post)');assert.equal(a,b);
 const r={k0:snap(H.k0),cand:snap(H.cand)};assert.deepEqual(r.cand,r.k0);
 const routed=+H.cand.run(`(()=>{let n=0;for(const p of MP.state.players.values()){const b=p.lastView?.mkt?.board||[];for(const L of b){if(L.route)n++;for(const B of L.bids||[])if(B.route)n++;}}return n;})()`);
 assert.ok(routed>=3,'rota alanlı satır');return {post:JSON.parse(a),routed};});
step('R1 · aynı gün yeniden yayın (önbellek isabeti)','');
step('R2 · +1 gün','G.day+=1;');
step('R3 · +5 gün (5 günlük önbellek bitti, yeniden hesap)','G.day+=5;');
step('R4 · teklif karşılığı değişti (yeni anahtar)','for(const L of Commerce.boardState().list)for(const B of L.bids)if(B.by===3)B.v+=3;');
step('R5 · ilan rev değişti','for(const L of Commerce.boardState().list)if(L.by===1)L.rev=(L.rev|0)+1;');
step('R6 · liman yıkıldı (ilan sahibi 1) + 5 gün','{const c=G.sys[G.emps[1].home].planets.find(p=>p.col&&p.owner===1).col;c.b.liman=0;}G.day+=5;');
step('R7 · liman geri, kapasite (nüfus) düştü + 5 gün','{const c=G.sys[G.emps[1].home].planets.find(p=>p.col&&p.owner===1).col;c.b.liman=1;c.pop=40;}G.day+=5;');
step('R8 · ambargo 1 → 3 + 5 gün','G.emps[1].embargo=G.emps[1].embargo||{};G.emps[1].embargo[3]=true;G.day+=5;');
step('R9 · ambargo kalktı, savaş 1 ↔ 2 + 5 gün','delete G.emps[1].embargo[3];G.emps[1].war[2]=true;G.emps[2].war[1]=true;G.day+=5;');
step('R10 · barış, 3 ile 2 teması kesildi (bilinmeyen devlet adı maskesi) + 5 gün','delete G.emps[1].war[2];delete G.emps[2].war[1];G.emps[3].contact[2]=false;G.day+=5;');
step('R11 · abluka (cr) host limanında + 5 gün','G.emps[3].contact[2]=true;G.sys[G.emps[0].home].cr=1;G.day+=5;');
step('R12 · sahiplik devri + filo hareketi + 5 gün','G.sys[G.emps[0].home].cr=0;{const s=G.sys.find(s=>s.owner===1&&s.id!==G.emps[1].home);if(s&&typeof territoryOwnerSet==="function")territoryOwnerSet(s,0);}{const f=G.fleets.find(f=>f.e===3&&f.sys>=0&&!f.mv&&f.ships.length);if(f)f.sys=G.sys[f.sys].lanes[0];}G.day+=5;');
step('R13 · +30 gün','G.day+=30;');
test('R14 · 20 yayın her gün +1: çerçeve / Save8 / RNG / aiView önbelleği her yayında eşit',()=>{for(let i=0;i<20;i++){const r={};for(const x of ['k0','cand']){H[x].run('G.day+=1;MP.publish()');r[x]=snap(H[x]);}assert.deepEqual(r.cand,r.k0,'yayın '+i);}return {n:20};});
test('R15 · tek publishTo (resync) eşit; yayından sonra genel explorationContext sarılı kalmaz, kapsam kapalı',()=>{
 for(const x of ['k0','cand'])H[x].run(`G.day+=5;MP.onMessage('B',JSON.stringify({v:1,type:'resync'}));`);
 const r={k0:snap(H.k0),cand:snap(H.cand)};assert.deepEqual(r.cand,r.k0);
 assert.equal(H.cand.run('explorationContext.toString().includes("ecOf")'),false);});
console.log('GEÇEN: '+pass+' KALAN: '+fail);process.exitCode=fail?1:0;
