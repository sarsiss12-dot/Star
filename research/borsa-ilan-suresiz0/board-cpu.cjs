'use strict';
/* BORSA-İLAN-SÜRESİ-SÜRESİZ.0 — 64 açık ilanlı defterde boardView (her devlet) + boardTick + boardTrim CPU'su, ABBA.
   Kullanım: node research/borsa-ilan-suresiz0/board-cpu.cjs <K0 kök> <aday kök> <çıkış.json>
   K0 kolu: 64 sonlu (360 gün) ilan. Aday kolu: aynı 64 ilan, 32'si süresiz (until = 9e15), 32'si sonlu. Defter ve görünüm çıktısı
   (ilan kimlikleri) iki kolda aynı olmalı; yalnız until değeri farklı. Ölçüm: tur başına 200 × (boardView ×n devlet + boardTick + boardTrim). */
const path=require('node:path'),fs=require('node:fs');
const {fresh}=require('../../tests/helpers/dispatch-fixture');
const {setup}=require('../../tests/helpers/96a-fixture');
const [K0,AD,OUT]=process.argv.slice(2).map(x=>x&&path.resolve(x));
function arm(root,forever){
  const h=fresh(0,root);h.run(setup);
  h.run(`for(const e of G.emps){e.res.etk=400;}
    G.council={name:'T',founder:0,members:G.emps.map(e=>e.id),laws:{borsaKur:true},targeted:{},treasury:0,president:0,termStart:G.day,terms:{0:1},voteIn:12,vote:null,dead:false};
    Commerce.state();marketInit&&marketInit();    var BRD=G.market.board||(G.market.board={v:1,list:[],next:1});BRD.list=[];
    for(let i=0;i<64;i++)BRD.list.push({id:BRD.next++,by:i%4,side:i%2?'buy':'sell',r:['ene','min','yiy','ala'][i%4],v:10+i,mode:'once',price:null,born:G.day,
      until:${forever?'(i%2?9e15:G.day+360)':'G.day+360'},st:'open',rev:1,bids:[],due:true});
    function bench(n){let k=0;const t0=process.hrtime.bigint();for(let r=0;r<n;r++){for(const e of G.emps)k+=Commerce.boardView(e).length;Commerce.boardTick();Commerce.boardTrim();}
      return {ms:Number(process.hrtime.bigint()-t0)/1e6,k};}`);
  h.sb.process=process;
  return h;
}
const arms={k0:arm(K0,false),aday:arm(AD,true)};
const seen={k0:arms.k0.run('JSON.stringify(G.emps.map(e=>Commerce.boardView(e).map(L=>L.id)))'),aday:arms.aday.run('JSON.stringify(G.emps.map(e=>Commerce.boardView(e).map(L=>L.id)))')};
for(const a of Object.values(arms))a.run('bench(50)');   /* ısınma */
const res={k0:[],aday:[]};
for(let r=0;r<12;r++)for(const n of (r%2?['aday','k0','k0','aday']:['k0','aday','aday','k0']))res[n].push(JSON.parse(arms[n].run('JSON.stringify(bench(200))')).ms);
const med=a=>{const s=a.slice().sort((x,y)=>x-y);return s[Math.floor(s.length/2)];},p95=a=>{const s=a.slice().sort((x,y)=>x-y);return s[Math.min(s.length-1,Math.round(.95*(s.length-1)))];};
const out={sameView:seen.k0===seen.aday,open:{k0:arms.k0.run('G.market.board.list.filter(L=>L.st==="open").length'),aday:arms.aday.run('G.market.board.list.filter(L=>L.st==="open").length')},
  forever:arms.aday.run('G.market.board.list.filter(L=>Commerce.boardForever(L)).length'),
  ms:{k0:{med:med(res.k0),p95:p95(res.k0)},aday:{med:med(res.aday),p95:p95(res.aday)}},raw:res};
out.medDelta=+(100*(out.ms.aday.med/out.ms.k0.med-1)).toFixed(2);out.p95Delta=+(100*(out.ms.aday.p95/out.ms.k0.p95-1)).toFixed(2);
console.log(JSON.stringify({sameView:out.sameView,open:out.open,forever:out.forever,ms:out.ms,medDelta:out.medDelta,p95Delta:out.p95Delta}));
if(OUT)fs.writeFileSync(OUT,JSON.stringify(out,null,1));
