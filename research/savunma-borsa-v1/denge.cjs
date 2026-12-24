'use strict';
/* SAVUNMA-BORSA-V1: Nötroniyum platformu ↔ eşdeğer maliyetli saldırı filosu. Gerçek combatTick; sonuç = başabaş maliyet oranı R*
   (platformu yenmek için saldırganın harcaması gereken değer / platform değeri; > 1 → platform avantajlı).
   Maliyet: referans piyasa kuru (min 1,4 · ala 3,2 · ene 1; marketPrice tabanı). Nötroniyumun kuru yoktur: "neusuz" sütun onu saymaz,
   ayrıca yalnız alaşım oranı verilir. İkmal her iki tarafa tam (saldırgan lehine korumacı).
   node denge.cjs [def=1200,...] [platform sayısı=2,10,30] ; TUR=her noktada tohum sayısı (varsayılan 6) */
const path=require('node:path');
const root=process.env.STARS_ROOT||path.resolve(__dirname,'../..');
const {runtime}=require(path.join(root,'tests/helpers/runtime'));
const defs=(process.argv[2]||'360,1200').split(',').map(Number),counts=(process.argv[3]||'2,10,30').split(',').map(Number),TUR=+process.env.TUR||6;
const h=runtime({root});
h.run(`setupGame({...CFG,size:'orta',aiCount:3,seed:11,strategic:true,pirates:false,randomEvents:false});G.autoSave=false;
 var D=G.emps[1],A=G.emps[2];
 var S=G.sys.find(s=>s.owner<0&&!s.nest&&!s.ruin&&!s.pulsar&&!s.planets.some(p=>p.col)&&!G.fleets.some(f=>f.sys===s.id));
 fleetSupply=()=>1;say=()=>{};fx=()=>{};
 var KUR={min:1.4,ala:3.2,ene:1},val=c=>Object.keys(c).reduce((n,r)=>n+(KUR[r]||0)*c[r],0);
 var MIX={kor:{kor:1},kru:{kru:1},zir:{zir:1},karma:{kor:4,muh:2,kru:1,zir:1}};
 var TECHSET={erken:['m_zirh2','m_kruvazor','m_zirhli','m_muhrip'],gec:Object.keys(TECHS)};
 function arm(set){for(const e of [D,A]){e.techs={};const add=k=>{if(!TECHS[k]||e.techs[k])return;for(const p of [].concat(TECHS[k].req||TECHS[k].r||[]))add(p);e.techs[k]=true;};TECHSET[set].forEach(add);recalcMods(e);}}
 function ships(mix,value){const out=[],m=MIX[mix],unit=Object.entries(m).reduce((n,[c,k])=>n+k*val(SHIPS[c].cost),0);let left=value;
  while(left>=unit){for(const c in m)for(let i=0;i<m[c];i++)out.push({c});left-=unit;}
  for(const c of ['zir','kru','muh','kor'])while(m[c]&&left>=val(SHIPS[c].cost)){out.push({c});left-=val(SHIPS[c].cost);}
  while(left>=val(SHIPS.kor.cost)*.5){out.push({c:'kor'});left-=val(SHIPS.kor.cost);}return out;}   // artık değer tam korvetle (kısmi gövdeli büyük gemi tam ateş ettiği için kullanılmaz)
 function duel(n,mix,ratio,seed,shield){
  G.fleets=[];S.owner=D.id;S.built=shield?{yorunge_kalkani:D.id}:{};S.neutron={next:n+1,units:Array.from({length:n},(_,i)=>({id:i+1,damage:0}))};
  delete S.orbitDamage;delete S.battleReport;delete S._battleExchanges;S.cr=0;if(shield)S.orbitalShieldOn=true;else delete S.orbitalShieldOn;D.res.ene=1e6;
  A.war[D.id]=D.war[A.id]=1;rndSeed(seed*7919);
  const c=STRUCTS.notron_kale.c,f=newFleet(A,S.id,ships(mix,n*val(c)*ratio));const before=f.ships.length;let t=0;
  while(t++<200){G.day+=1;combatTick(1);if(!G.fleets.includes(f)||!S.neutron.units.length)break;}
  if(!f.ships.length)return 0;return G.fleets.includes(f)&&f.ships.some(s=>SHIPS[s.c].dmg)&&!S.neutron.units.length?1:0;}
 function even(n,mix,T,shield){let lo=.1,hi=12;for(let k=0;k<8;k++){const r=Math.sqrt(lo*hi);let w=0;for(let s=1;s<=T;s++)w+=duel(n,mix,r,s,shield);if(w*2>=T)hi=r;else lo=r;}return Math.sqrt(lo*hi);}
`);
const c=JSON.parse(h.run('JSON.stringify(STRUCTS.notron_kale.c)'));
console.log(JSON.stringify({maliyet:c,deger:h.run('val(STRUCTS.notron_kale.c)'),alasim:c.ala}));
for(const def of defs){h.run('STRUCTS.notron_kale.def='+def);for(const set of ['erken','gec']){h.run(`arm('${set}')`);for(const n of counts){const row={def,teknoloji:set,platform:n};
 for(const m of ['kor','kru','zir','karma']){const r=h.run(`even(${n},'${m}',${TUR},false)`);row[m]=+r.toFixed(2);}
 row.karmaKalkanli=+h.run(`even(${n},'karma',${TUR},true)`).toFixed(2);
 row.alasimOrani=+(row.karma*h.run('val(STRUCTS.notron_kale.c)')/3.2/c.ala).toFixed(2);console.log(JSON.stringify(row));}}}
