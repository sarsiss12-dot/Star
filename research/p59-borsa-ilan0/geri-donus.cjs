'use strict';
// P59-BORSA-İLAN.0 geri dönüş ölçümü (salt araştırma): node research/p59-borsa-ilan0/geri-donus.cjs <p58 kökü> [çıkış.json]
// p59'da (bu ağaç) 96a fikstüründe aylık borsa sözleşmesi (B1: 20 Enerji / 30 gün ⇄ 15 Mineral / 30 gün, 12 ay) ve açık bir ilan + teklif
// kurulur, iki sefer teslim edilir, Save8 alınır. Kayıt p58'de açılır ve 120 gün işletilir: ilan defteri, sözleşme durumu, teslimler ve
// toplam mal (depolar + yoldaki konvoylar) iki sürümde karşılaştırılır. Mal yaratılmamalı; p58'in borsa hakkını tanımaması beklenir.
const path=require('path'),fs=require('fs');const {fresh}=require('../../tests/helpers/dispatch-fixture');const {setup}=require('../../tests/helpers/96a-fixture');
const ROOT=path.resolve(__dirname,'../..'),OLD=path.resolve(process.argv[2]);
const SETUP=`for(const e of G.emps){e.res.yiy=500;e.res.ene=500;e.res.min=500;e.res.ala=500;e.res.tuk=500;e.res.etk=400;e.inc={ene:20,min:20,ala:5,yiy:5,tuk:2};}
 port(G.emps[2],2);port(G.emps[3],1);for(const id of [0,1,2,3])G.sys[id].planets[0].col.pop=120;`;
const PROBE=`JSON.stringify({board:!!(G.market&&G.market.board),open:typeof marketOpen==='function'&&marketOpen(),
 contracts:(G.commerce.contracts||[]).map(c=>({id:c.id,borsa:c.borsa??null,once:!!c.once,closed:typeof Commerce.closed==='function'?Commerce.closed(c):null,status:c.status??null,cycle:c.cycle})),
 delivered:(G.commerce.convoys||[]).filter(v=>v.status==='delivered').map(v=>v.r+':'+v.delivered),
 goods:['ene','min'].map(r=>Math.round((G.emps.reduce((n,e)=>n+(e.res[r]||0),0)+(G.commerce.convoys||[]).reduce((n,c)=>n+(c.r===r?c.amount:0),0))*10)/10),
 pact:!!G.p.pact[2]})`;
const a=fresh(0,ROOT);a.run(setup);a.run(`G.p.pact[1]=G.emps[1].pact[0]=false;${SETUP}
 G.council={name:'Test Konseyi',founder:0,members:G.emps.map(e=>e.id),laws:{borsaKur:true},targeted:{},treasury:0,president:0,termStart:G.day,terms:{0:1},voteIn:12,vote:null,dead:false};
 var P=Commerce.boardPost(G.emps[2],{side:'sell',r:'ene',v:20,mode:'monthly',every:30,months:12,price:{r:'min',v:15}});var B=Commerce.boardBid(G.p,P.id,null);Commerce.boardAccept(G.emps[2],P.id,B.id);
 var Q=Commerce.boardPost(G.emps[3],{side:'sell',r:'yiy',v:30,mode:'once',price:null});var QB=Commerce.boardBid(G.p,Q.id,{r:'etk',v:20});
 for(let i=0;i<70;i++)advanceCargo(1);`);
const save=a.run('serialize()'),p59at=JSON.parse(a.run(PROBE));
const run=(root)=>{const h=fresh(0,root);h.sb.S=save;const ok=h.run('deserialize(S)');const t0=JSON.parse(h.run(PROBE));
 h.run('for(let i=0;i<120;i++){G.day+=1;dailyTick(1);}');const t1=JSON.parse(h.run(PROBE));return {ok,t0,t1};};
const out={p59at,p59:run(ROOT),p58:run(OLD)};
const short=x=>({board:x.board,open:x.open,borsa:x.contracts.filter(c=>c.borsa!==null||c.id===1).map(c=>[c.id,c.borsa,c.closed,c.status,c.cycle]),deliv:x.delivered.length,goods:x.goods});
for(const k of ['p59','p58'])console.log(k,'yükleme',out[k].ok,'→',JSON.stringify(short(out[k].t0)),'| 120 gün sonra',JSON.stringify(short(out[k].t1)));
if(process.argv[3])fs.writeFileSync(process.argv[3],JSON.stringify(out,null,1)+'\n');
