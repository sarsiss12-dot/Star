/* KALİTE.4B — AI ev sahibi hangi izin ücretini kabul eder: limanı erişilen / erişilmeyen yatırımcı, başka saha / son saha, ilişki, süre, pay */
const {J}=require('../../tests/helpers/kultur-v3-fixture');const {firma}=require('../../tests/helpers/kultur-v3-kalite3-fixture');
const h=firma();
console.log(JSON.stringify(J(h,`(()=>{const o={};o.ports=cultureFirmPorts(E,3);o.lanes=G.sys.slice(0,6).map(s=>[s.owner,s.planets.map(p=>p.col?[p.owner,p.col.b.liman,p.col.pop]:0)]);
 o.iv=[5,10,20,40,60].map(m=>itemValue(A,{t:'res',r:'etk',v:m},E));o.mv=[1,10,50].map(m=>itemValue(A,{t:'res',r:'min',v:m},E));
 for(const line of [1,0]){const f0=cultureFirmLine;for(const alt of [true,false]){S3.planets[X2].shattered=!alt;for(const rel of [20,65]){A.rel[0]=rel;if(!line)Commerce.port=(p=>function(e,id){return e.id===0?false:p.call(this,e,id)})(Commerce.port);
  _cultureFirmPorts=null;for(const y of [5,10])for(const r of [20,30])o[[line?'liman':'limansız',alt?'baska':'son',rel,y,r].join()]=[20,40,60].filter(m=>cultureFirmWorth(E,A,{s:3,b:X,y,r,m}));}}}
 return o;})()`),null,0).replace(/("(liman|limans))/g,'\n$1'));
