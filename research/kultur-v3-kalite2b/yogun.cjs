'use strict';
/* KÜLTÜR-V3-KALİTE.2B yoğun teklif trafiği: node yogun.cjs <kök> <kayıt.save> <açık öneri>
   Bütün yaşayan AI'lar oyuncuyu ve üçüncü bir AI'yı imzacı yapan 'deneme' önerileri taşır (gerçek oyunda bu kadar öneri yoktur; üst sınır devlet başına 60).
   Ölçülen: günlük kutu uzlaşması, gelen liste + ekran satırları, tek yanıt, ay adımı (öneriler açıkken ve hiç yokken). Dünya yazılmaz / commit edilmez. */
const fs=require('fs'),path=require('path'),{runtime}=require('../../tests/helpers/runtime');const [,,ROOT,SRC,N]=process.argv;
const now=()=>Number(process.hrtime.bigint())/1e6,h=runtime({root:path.resolve(ROOT),processGlobal:false});h.sb.S0=fs.readFileSync(SRC,'utf8');if(h.run('deserialize(S0)')!==true)throw Error('kayıt açılmadı');
h.run(`G.autoSave=false;G.speed=0;G.cfg.culture=true;cultureTable('deneme',{n:'Deneme',node:'D1',days:9000,cost:{etk:5},quiet:true,emp:i=>i<2,terms:['v'],max:64,parties:(e,a)=>a.slice(0,-1),rec:(e,a)=>({v:a.at(-1)}),v:w=>w.v>0,say:(e,w)=>w.v+' Etki',ask:(e,w)=>w.v+' Etki ödersin.',why:()=>null,pays:(e,w)=>w.p.map(id=>({from:id,to:e.id,r:'etk',v:w.v})),agree:()=>false,sign:()=>null});
 var L=G.emps.filter(e=>e.ai&&!e.dead&&!e.wild&&!e.crisisSide);
 function ay(){const m=Math.floor(G.day/30);do{G.day+=.5;dailyTick(.5);structTick(.5);colonyBuildTick(.5);autoExploreTick();if(Math.floor(G.day/30)>m)monthTick();}while(Math.floor(G.day/30)===m);}`);
const med=(f,k=15)=>{const a=[];for(let i=0;i<k;i++){const t=now();f(i);a.push(now()-t);}return +a.sort((x,y)=>x-y)[k>>1].toFixed(2);};
const s=h.run('serialize()');h.run('ay()');let t=now();h.run('ay();ay()');const bos=+((now()-t)/2).toFixed(0);h.sb.S0=s;h.run('deserialize(S0);G.autoSave=false;L=G.emps.filter(e=>e.ai&&!e.dead&&!e.wild&&!e.crisisSide)');
h.sb.N=+N;h.run(`G.p.res.etk=1e6;for(let i=0;i<N;i++){const e=L[i%L.length],c=L[(i+1)%L.length],st=cultureState(e);(st.ops||(st.ops=[])).push({t:'deneme',u:5000+i,p:[G.p.id,c.id],q:[0,0],v:1+i,left:8000+i});}`);
const out={kok:path.basename(path.resolve(ROOT)),kayit:path.basename(SRC),sistem:h.run('G.sys.length'),ai:h.run('L.length'),oneri:+N,goren:h.run('cultureAsks(G.p).length')};
t=now();h.run('DiplomaticInbox.sync()');out.ilkKutu=+(now()-t).toFixed(1);out.kutu=med(()=>h.run('DiplomaticInbox.sync()'));out.liste=med(()=>h.run('cultureAsks(G.p)'));out.ekran=med(()=>h.run('UI.cultureAsksHtml()'));
out.yanit=med(i=>h.run(`cultureCommand(G.p,'yanit',[L[${i}%L.length].id,${5000+i},1])`));h.run('ay()');t=now();h.run('ay();ay()');out.ay=+((now()-t)/2).toFixed(0);out.ayBos=bos;out.kutuKaydi=h.run("DiplomaticInbox.state().records.filter(r=>r.kind==='sozlesme').length");console.log(JSON.stringify(out));
