'use strict';
/* BORSA-İLAN-SÜRESİ-SÜRESİZ.0 T0 — kaynak / yaşam döngüsü yoklaması (salt okunur, verilen kökte).
   Kullanım: node research/borsa-ilan-suresiz0/t0-probe.cjs <kök> [çıkış.json]
   Ölçer: days 0 / 30 / 360 / 361 kabulü, 360 günlük ilanın until−1 / until sınırı, kayıtta abartılı until'li ilanın (born+5000, 1e300, 9e15)
   yüklemede kabul edilip edilmediği. K0'da abartılı until sessizce "hiç dolmayan" ilan olarak kalıyordu. */
const path=require('node:path'),fs=require('node:fs');
const root=path.resolve(process.argv[2]||'.');
const {fresh}=require(path.resolve(__dirname,'../../tests/helpers/dispatch-fixture'));
const {setup}=require(path.resolve(__dirname,'../../tests/helpers/96a-fixture'));
const J=(h,x)=>JSON.parse(h.run(`JSON.stringify(${x})`));
function world(){const h=fresh(0,root);h.run(setup);
  h.run(`for(const e of G.emps){e.res.yiy=500;e.res.ene=500;e.res.min=500;e.res.etk=400;}port(G.emps[2],2);port(G.emps[3],1);
    G.council={name:'T',founder:0,members:G.emps.map(e=>e.id),laws:{borsaKur:true},targeted:{},treasury:0,president:0,termStart:G.day,terms:{0:1},voteIn:12,vote:null,dead:false};`);return h;}
const h=world();
const out={root,days:J(h,`[0,30,360,361].map(d=>{const p=Commerce.boardPost(G.p,{side:'sell',r:'yiy',v:5+d%7,mode:'once',price:null,days:d});return [d,p.ok,p.why||'',p.ok?Commerce.boardGet(p.id).until-Commerce.boardGet(p.id).born:null];})`)};
out.edge=J(h,`(()=>{const L=G.market.board.list.find(L=>L.until-L.born===360);G.day=L.until-1;Commerce.boardTick();const a=[L.st,Commerce.boardView(G.emps[1]).some(x=>x.id===L.id)];G.day=L.until;const b=[Commerce.boardView(G.emps[1]).some(x=>x.id===L.id)];Commerce.boardTick();return {pre:a,at:b,st:L.st};})()`);
const s=h.run('serialize()');
out.restore=[];
for(const u of ['born+5000',1e300,9e15]){const j=JSON.parse(s),L=j.campaign.market.board.list[0];L.st='open';L.until=u==='born+5000'?L.born+5000:u;
  const h2=world();h2.sb.S=JSON.stringify(j);const ok=h2.run('deserialize(S)');
  out.restore.push({until:String(u),loaded:ok,kept:J(h2,`!!Commerce.boardGet(${L.id})`),openAfter5000:J(h2,`(()=>{const X=Commerce.boardGet(${L.id});if(!X)return null;G.day+=5000;Commerce.boardTick();return X.st;})()`)});}
console.log(JSON.stringify(out));
if(process.argv[3])fs.writeFileSync(process.argv[3],JSON.stringify(out,null,1));
