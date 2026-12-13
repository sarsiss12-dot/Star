'use strict';
/* UZAY-ALTYAPI.0 A5 — AI beş yeni çıkarma yapısını kontrollü fikstürde kullanır (doğal yatak dağılımında bu yollar yok: A4-doğal tablo).
   Yörünge (nul / nan / bio): aiPickStruct yalnız taranmış, kendi / sahipsiz, araştırması olan, kullanımı planlı yatakta, enerji (+ Biyomadde
   yiyecek) geliri yetiyorsa seçer. Koloni (neu / exp): aiStrategicBuild kolonileştirilebilir dünyadaki kendi kolonisine kuyruklar; habitat
   kolonisine kuyruklamaz. aiStrategicResearch çıkarma araştırmasını seçer. STARS_ROOT=<K0> negatif kontrol. */
const assert=require('node:assert/strict'),path=require('node:path');
const {fresh}=require('./helpers/dispatch-fixture');
const H=require('./helpers/95e-fixture').harness(),end=H.end;
const test=(n,f)=>H.test(n,()=>{const r=f();if(r!==undefined)console.log('  ↳ '+n.split(' ')[0]+' '+JSON.stringify(r));});
const root=process.env.STARS_ROOT?path.resolve(process.env.STARS_ROOT):path.resolve(__dirname,'..');
const J=(h,x)=>JSON.parse(h.run('JSON.stringify('+x+')'));
const mk=()=>{const h=fresh(0,root);h.run(`G.cfg.strategic=true;STRATEGIC_V2_WORLDS.set(G.sys,true);
  var A=G.emps[1];A.ai=true;A.techs={};A.crisis=null;A.shortage=false;A.aiStrategy=null;A.colonies=[];A.aiTalk={};
  Object.assign(A.res,{min:5000,ala:2000,ene:3000,yiy:3000,ara:0,etk:500,tuk:500});A.inc={ene:30,min:20,ala:6,yiy:8,ara:40,etk:2,tuk:2};
  for(const k of STRATEGIC_IDS)A.res[k]=0;
  function site(id,key,t,who=[A.id]){const s=G.sys[id],p=s.planets[0];s.owner=-1;s.surv=who.slice();s.seen=who.slice();s.cr=0;s.built={};s.work=[];
   for(const q of s.planets){delete q.strategic;q.owner=-1;q.col=null;}p.strategic=key;p.t=t;delete p.hab;delete p.shattered;
   if(typeof AI_DEPOSIT_INDEX!=='undefined')AI_DEPOSIT_INDEX.delete(G.sys);return {s,p};}
  function colony(s,p,e=A){territoryOwnerSet(p,e.id);p.col=JSON.parse(JSON.stringify(template));p.col.b={santral:1};p.col.pop=30;p.col.q=[];p.col.e=e.id;
   if(s.owner<0)territoryOwnerSet(s,e.id);e.colonies.push({s:s.id,p:p.i});}`);return h;};
const ORB={nul:['nul_platformu','cor'],nan:['nano_madeni','cor'],bio:['biyomadde_istasyonu','cor']};
for(const [k,[key,t]] of Object.entries(ORB))test('A5-'+k+' yörünge · aiPickStruct '+key+' seçer; düşük enerji / yabancı / taranmamış / araştırmasız / stoklu'+(k==='bio'?' / yiyeceksiz':'')+' seçmez',()=>{
 const h=mk();h.sb.k=k;h.sb.t=t;
 h.run(`var M=STRATEGIC[k],n={};A.techs[M.extract]=true;A.techs[M.apply]=true;var g=site(25,k,t);var P=()=>aiPickStruct(A,g.s,aiEconomyPlan(A));
  n.pick=P();A.inc.ene=4;n.lowEnergy=P();A.inc.ene=30;
  if(M.food){A.inc.yiy=1;n.noFood=P();A.inc.yiy=8;}
  G.sys[25].owner=0;n.foreign=P();G.sys[25].owner=-1;g.s.surv=[];n.unknown=P();g.s.surv=[A.id];
  A.res[k]=strategicBatch(k)+1;n.stocked=P();A.res[k]=0;delete A.techs[M.extract];n.noTech=P();A.techs[M.extract]=true;
  G.cfg.strategic=false;n.off=P();G.cfg.strategic=true;
  /* ÇIKARIM-TERRAFORM.0 A7: sınıf kilidi kalktı — kolonileştirilebilir dünyada da yörünge adayı; aynı yatakta koloni tesisi
     (kurulu) varsa ikinci çıkarıcı seçilmez. */
  g.p.t='col';n.colonizable=P();colony(g.s,g.p);g.p.col.b[M.mine]=1;n.mineHeld=P();`);
 const n=J(h,'n');
 assert.equal(n.pick,key);assert.equal(n.colonizable,key);for(const x of ['lowEnergy','noFood','foreign','unknown','stocked','noTech','mineHeld','off'])if(x in n)assert.notEqual(n[x],key,x);
 return n;
});
const COL={neu:['notron_isleme','col'],exp:['plazma_ayirici','col']};
for(const [k,[key,t]] of Object.entries(COL))test('A5-'+k+' koloni · aiStrategicBuild '+key+' kuyruklar; habitat kolonisinde / araştırmasız / kapalı kuyruklamaz',()=>{
 const h=mk();h.sb.k=k;h.sb.t=t;
 h.run(`var M=STRATEGIC[k],n={};A.techs[M.extract]=true;A.techs[M.apply]=true;var c=site(26,k,t);colony(c.s,c.p);
  var q=()=>(c.p.col.q||[]).map(x=>x.k||x.key||x.b||x).filter(x=>x===M.mine).length;
  delete A.techs[M.extract];aiStrategicBuild(A);n.noTech=q();A.techs[M.extract]=true;
  G.cfg.strategic=false;aiStrategicBuild(A);n.off=q();G.cfg.strategic=true;
  aiStrategicBuild(A);n.queued=q();n.queue=JSON.stringify(c.p.col.q);
  var h2=site(27,k,'vol');A.colonies=A.colonies.filter(x=>x.s!==26);c.p.col.q=[];h2.p.hab=true;colony(h2.s,h2.p);aiStrategicBuild(A);
  n.habitat=(h2.p.col.q||[]).length;`);
 const n=J(h,'n');
 assert.equal(n.noTech,0);assert.equal(n.off,0);assert.equal(n.queued,1,n.queue);assert.equal(n.habitat,0);
 return {queued:n.queued,habitat:n.habitat};
});
test('A5-araştırma · yatak yalnız yeni yolla işlenebilirken aiStrategicResearch çıkarma araştırmasını seçer (nul cor, neu col, exp col, nan cor, bio cor)',()=>{
 const out={};
 for(const [k,t,col] of [['nul','cor',0],['neu','col',1],['exp','col',1],['nan','cor',0],['bio','cor',0]]){
  const h=mk();h.sb.k=k;h.sb.t=t;h.sb.col=col;
  out[k]=J(h,`(()=>{const M=STRATEGIC[k];A.techs[M.apply]=true;for(const x of TECHS[M.extract].r||[])A.techs[x]=true;const g=site(28,k,t);if(col)colony(g.s,g.p);
   const r=[];for(const b of ['muh','fiz','sos','top'])r.push(aiStrategicResearch(A,b));return {want:M.extract,got:r};})()`);
 }
 for(const [k,v] of Object.entries(out))assert.ok(v.got.includes(v.want),k+' '+JSON.stringify(v));
 return out;
});
end();
