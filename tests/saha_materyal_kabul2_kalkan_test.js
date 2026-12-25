'use strict';
/* SAHA-MATERYAL-KABUL2 · madde 3: AI kalkanı gerçek inşaat adayı aramasından (aiConstructionCandidate) geçer. STARS_ROOT=<e635cfd6> negatif
   kontrol: K1 FAIL (eski kural yalnız başkentte tehdit varken seçiyor, aynı tehdit başkenti aday dışı bırakıyordu). */
const assert=require('node:assert/strict'),path=require('node:path');
const {runtime}=require('./helpers/runtime');
const {test,end}=require('./helpers/95e-fixture').harness();
const root=process.env.STARS_ROOT?path.resolve(process.env.STARS_ROOT):path.resolve(__dirname,'..');
const J=(h,x)=>JSON.parse(h.run('JSON.stringify('+x+')'));
/* A: başkenti güvende, kalkan teknolojisi ve kaynağı olan AI; B: başkenti A'nınkine n hiperhat uzakta bilinen düşman sistemi. */
const world=(n,{war=true,known=true,seed=11}={})=>{const h=runtime({root});h.run(`setupGame({...CFG,size:'ulu',aiCount:9,seed:${seed},strategic:true,pirates:false,randomEvents:false});G.autoSave=false;
 var A=G.emps[1],B=G.emps[2],S=G.sys[A.home];Object.assign(A.techs,{f_kalkan1:true,m_zirh2:true});A.contact[B.id]=B.contact[A.id]=true;
 function rich(){Object.assign(A.res,{ene:6000,min:12000,ala:12000,yiy:900,tuk:900});A.inc.ene=60;delete A.crisis;delete A.shortage;}rich();
 for(const s of G.sys)if(s.owner===B.id&&s.id!==B.home)s.owner=-1;
 var hops=new Map([[S.id,0]]),q=[S.id];for(let i=0;i<q.length;i++)for(const x of G.sys[q[i]].lanes)if(!hops.has(x)){hops.set(x,hops.get(q[i])+1);q.push(x);}
 for(const s of G.sys)if(!s.seen.includes(A.id))s.seen.push(A.id);
 var T=G.sys.find(s=>hops.get(s.id)===${n}&&s.owner<0&&(${known}||!aiView(A).ctx.visible.has(s.id)));if(!T)throw Error('hedef yok');T.owner=B.id;
 for(const s of G.sys)if(s!==T&&s.owner===B.id&&hops.get(s.id)<=${n})throw Error('fikstür');
 if(${war}){A.war[B.id]=B.war[A.id]=1;}
 for(const s of ${known}?[S,T]:[S])if(!s.surv.includes(A.id))s.surv.push(A.id);
 (A.mapOwners||={})[T.id]=${known}?B.id:-1;updateVision();rich();
 /* gözlem kaydı: T'ye kadarki yol biliniyor; T yalnız known iken */
 A.aiIntel={v:1,powers:{},systems:Object.fromEntries(G.sys.filter(s=>hops.get(s.id)<=${n}&&(s!==T||${known})).map(s=>[s.id,{owner:s.owner,defense:0,colonies:0,capital:false,day:G.day}]))};
 var ins=newFleet(A,S.id,[{c:'ins'}]);
 function aday(){const before=RND_STATE;const c=aiConstructionCandidate(A,ins,{routes:30});if(RND_STATE!==before)throw Error('RNG');return {key:c?.key||null,pick:aiPickStruct(A,S),threat:aiDefenseThreat(A,S)};}`);return h;};

test('K1 · sürmekte olan savaşta bilinen düşman ≤6 hiperhat, başkent güvende: aday arama kalkanı döndürür ve gerçek iş başlar',()=>{
 for(const n of [3,6]){const h=world(n),r=J(h,'aday()');assert.equal(r.threat,0);assert.equal(r.pick,'yorunge_kalkani','n='+n+JSON.stringify(r));assert.equal(r.key,'yorunge_kalkani','n='+n+JSON.stringify(r));
  const s=J(h,`(()=>{const ene=A.res.ala,ok=startStruct(A,S,'yorunge_kalkani',ins);const again=(rich(),aday());const w=S.work.find(w=>w.key==='yorunge_kalkani');const paid=ok&&w;if(w){structTick(w.left+1);}rich();const done=S.built.yorunge_kalkani===A.id;return {ok:!!paid,again:again.key,done,after:aday().key,on:!!S.orbitalShieldOn};})()`);
  assert.equal(s.ok,true);assert.notEqual(s.again,'yorunge_kalkani','ikinci iş yok');assert.equal(s.done,true);assert.notEqual(s.after,'yorunge_kalkani','kuruluyken ikinci yok');assert.equal(s.on,false,'yakın tehdit yokken kapalı');}
});
test('K2 · spam yok: barış, 7+ hiperhat, bilinmeyen düşman konumu, enerji açığı / düşük depo, yetersiz alaşım',()=>{
 const no=(h,why)=>{const r=J(h,'aday()');assert.notEqual(r.pick,'yorunge_kalkani',why+JSON.stringify(r));assert.notEqual(r.key,'yorunge_kalkani',why);};
 no(world(3,{war:false}),'barış');no(world(8),'uzak');
 for(const [n,seed] of [[5,22],[6,22]]){const h=world(n,{known:false,seed});assert.equal(h.run('aiView(A).ctx.visible.has(T.id)'),false);no(h,'konumu bilinmiyor');
  assert.equal(J(world(n,{seed}),'aday()').pick,'yorunge_kalkani','aynı dünya, konum biliniyor');}
 let h=world(3);h.run('A.inc.ene=-5');no(h,'enerji açığı');h=world(3);h.run('A.inc.ene=8');no(h,'enerji neti sınırda');
 h=world(3);h.run('A.res.ene=250');no(h,'düşük enerji deposu');h=world(3);h.run('A.res.ala=60');no(h,'alaşım');h=world(3);h.run('delete A.techs.f_kalkan1');no(h,'teknoloji');
});
end();
