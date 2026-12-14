'use strict';/* ÇIKARIM-TERRAFORM.0 C18 Hiper Röle inceleme (salt ölçüm; ürün hareket formülü / rota motoru değişmez).
   Olgun kayıttan M ay gerçek döngü; her yarım günde yeni başlayan filo bacakları (f.mv from→to) kaydedilir. Bacak başına:
   mevcut kural (devletin herhangi bir rölesi varsa galaksi geneli +0,40) ile kazanılan gün = d/v0 − d/v1 (v0 rölesiz, v1 röleli; diğer
   çarpanlar aynı). Koridor varsayımları (yalnız ölçüm): tek uç = bacağın bir ucu kendi rölesine ≤1 sıçrama; iki uç = iki ucu da ≤1.
   Rölesi olmayan devletler için aynı bacakların karşı-olgusal kazancı (1 röle kurulsaydı). Ticaret konvoyu sabit hızdadır (Commerce.speed).
   node role-koridor.cjs <kök> <kayıt> <ay> [çıktı.json] */
const fs=require('fs'),path=require('path'),zlib=require('zlib'),{runtime}=require(path.resolve(__dirname,'../../tests/helpers/runtime'));
const [root,src,months='3',out]=process.argv.slice(2);const M=+months;
const h=runtime({root:path.resolve(root)});const b=fs.readFileSync(src);h.sb.S=src.endsWith('.gz')?zlib.gunzipSync(b).toString('utf8'):b.toString('utf8');
if(!h.run('deserialize(S)'))throw Error('yükleme');
h.run(`G.autoSave=false;G.speed=0;var __seen=new Set(),__legs=[];
var __relays=e=>G.sys.filter(s=>s.built&&s.built.role===e.id&&(s.owner<0||s.owner===e.id)).map(s=>s.id);
var __near=(ids)=>{const d=new Map();const q=ids.map(id=>[id,0]);for(let i=0;i<q.length;i++){const [id,k]=q[i];if(d.has(id))continue;d.set(id,k);if(k<1)for(const n of G.sys[id].lanes)q.push([n,k+1]);}return d;};
var __scan=()=>{for(const f of G.fleets){if(!f.mv||!f.ships.length)continue;const key=f.id+':'+f.mv.from+':'+f.mv.to+':'+(f.mv.t0??'');if(__seen.has(key)||f.mv.t>.2)continue;__seen.add(key);
  const e=G.emps[f.e];if(!e||e.wild||e.crisisSide)continue;const d=f.mv.gate?.1:dist(G.sys[f.mv.from],G.sys[f.mv.to]);const hasRole=(e.structs&&e.structs.role>0);
  const sp=fleetSpeed(f);const k=1+e.mods.spdMul+(hasRole?.4:0)+((typeof fleetLeaderMul==='function')?fleetLeaderMul(f,'spdMul'):0);const base=sp/k;
  const v0=base*(k-(hasRole?.4:0)),v1=base*(k+(hasRole?0:.4));__legs.push({e:f.e,ai:!!e.ai,role:hasRole?1:0,from:f.mv.from,to:f.mv.to,d,gain:d/v0-d/v1,days:d/sp});}};
var __step=()=>{const m=Math.floor(G.day/30);let g=0;while(Math.floor(G.day/30)<=m&&g++<400){G.day+=.5;dailyTick(.5);structTick(.5);colonyBuildTick(.5);__scan();if(Math.floor(G.day/30)>m)monthTick();}};`);
for(let i=0;i<M;i++)h.run('__step()');
const r=JSON.parse(h.run(`JSON.stringify((()=>{const per={};for(const e of G.emps){if(e.wild||e.crisisSide||e.dead)continue;const rel=__relays(e),near=__near(rel);
  const L=__legs.filter(l=>l.e===e.id);const one=L.filter(l=>near.has(l.from)||near.has(l.to)),two=L.filter(l=>near.has(l.from)&&near.has(l.to));
  const s=a=>+a.reduce((n,l)=>n+l.gain,0).toFixed(1);const t=a=>+a.reduce((n,l)=>n+l.days,0).toFixed(1);
  per[e.id]={ai:!!e.ai,relays:rel.length,legs:L.length,travelDays:t(L),gainAll:s(L),legsOneEnd:one.length,gainOneEnd:s(one),legsTwoEnd:two.length,gainTwoEnd:s(two)};}
  return {month:Math.floor(G.day/30),legs:__legs.length,per,cost:STRUCTS.role.c};})())`));
const agg=k=>Object.values(r.per).filter(x=>k?x.relays>0:x.relays===0).reduce((a,x)=>({n:a.n+1,legs:a.legs+x.legs,travel:+(a.travel+x.travelDays).toFixed(1),gain:+(a.gain+x.gainAll).toFixed(1),one:+(a.one+x.gainOneEnd).toFixed(1),two:+(a.two+x.gainTwoEnd).toFixed(1)}),{n:0,legs:0,travel:0,gain:0,one:0,two:0});
const res={src:path.basename(src),months:M,endMonth:r.month,cost:r.cost,withRelay:agg(true),withoutRelay:agg(false),per:r.per};
console.log(JSON.stringify({src:res.src,endMonth:res.endMonth,withRelay:res.withRelay,withoutRelay:res.withoutRelay}));if(out)fs.writeFileSync(out,JSON.stringify(res,null,1));
