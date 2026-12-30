'use strict';
/* KÜLTÜR-V3-KALİTE.3 — şirket dünyası: E (0) yatırımcı, A (1) ev sahibi (sistem 3), C (2) üçüncü devlet (sistem 5). Hat 0-1-2-3-4-5.
   Sistem 3'e gaz devi X ve asteroit kuşağı X2 eklenir; stoklar, temas ve ET2 fikstürdür. GEMİ = E'nin inşaat gemisi. */
const {trade}=require('./kultur-v3-kalite1-fixture');
const firma=(ids=['ET2'])=>{const h=trade(ids);h.run(`
 {const s=G.sys[3],b=JSON.parse(JSON.stringify(s.planets[1]));delete b.col;delete b.owner;for(const [k,n] of [['gaz','Dev'],['ast','Kuşak']])s.planets.push({...b,t:Object.keys(PLANETS).find(t=>PLANETS[t].k===k),name:n,i:s.planets.length});}
 var S3=G.sys[3],X=S3.planets.length-2,X2=X+1,RC=RemoteConstruction,K='maden_ist';for(const o of [E,A,C])o.pact={};G.fleets=G.fleets.filter(f=>f.e!==0);
 function ins(s,ad='Usta'){return newFleet(E,s,[{c:'ins',h:1}],ad);}
 function gun(n){for(let i=0;i<n;i++){G.day+=1;RC.tick();stepFleets(1);cultureTick(1);structTick(1);}}
 function basvur(b=X,m=40,r=20,y=5,s=3){must('sirket_izin',s,b,m,r,y);return cultureOps(E,'sirket_izin').at(-1).u;}
 function izin(b=X,m=40){const u=basvur(b,m);const r=cultureCommand(A,'yanit',[0,u,1]);if(!r.ok)throw Error(r.why);return u;}
 function fir(u){return cultureFirms(E,true).find(w=>w.u===u);}
 function kurulu(b=X){const u=izin(b),f=ins(3);must('sirket_kur',u);gun(260);if(fir(u).st!==2)throw Error('kurulmadı '+JSON.stringify(fir(u)));G.fleets=G.fleets.filter(x=>x!==f);return u;}
 function et(){return G.emps.reduce((n,o)=>n+o.res.etk+cultureOps(o).reduce((n,w)=>n+(w.esc||[]).reduce((n,x)=>n+(x?.etk||0),0),0),0);}
 function kartlar(o=E){return (G.inbox||[]).map(n=>n.title);}`);return h;};
module.exports={firma};
