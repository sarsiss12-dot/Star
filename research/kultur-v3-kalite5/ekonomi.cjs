'use strict';
const {J}=require('../../tests/helpers/kultur-v3-fixture');
const {banka}=require('../../tests/helpers/kultur-v3-kalite5-fixture');
const cases=[
 {r:'min',pay:'min',rate:5,n:20,plan:3,kind:'early'},
 {r:'min',pay:'ene',rate:10,n:20,plan:106,kind:'schedule'},
 {r:'min',pay:'ene',rate:20,n:20,plan:12,kind:'late'},
 {r:'min',pay:'ene',rate:20,n:20,plan:12,kind:'unpaid'},
 {r:'min',pay:'min',rate:10,n:20,plan:6,kind:'lost'},
 {r:'min',pay:'min',rate:10,n:20,plan:6,kind:'trade'}
];
const rows=cases.map(c=>J(banka(),`(()=>{
 const c=${JSON.stringify(c)},b=bankState(E),out=[],start=G.day;
 use(E,'banka_urun',c.r,1,30,c.rate,24,200);
 if(c.kind==='trade'){
   const plan=cultureOffer(E,A,[{t:'cargo',r:c.r,v:c.n,source:0,target:3}],[{t:'cargo',r:'min',v:c.n,source:3,target:0}]);
   if(!executeDeal(plan))throw Error('Normal ticaret kurulmadı');
 }else{
   use(A,'banka_kredi',0,0,c.r,c.n,c.pay,c.rate,c.plan,3);
   imza(cultureOps(A,'banka_kredi').at(-1));freight(1);
   if(c.kind==='lost'){const v=cargo();Commerce.finish(v,'destroyed','Kontrollü sefer kaybı');}
   else travel();
   const l=loan();
   if(c.kind==='early'){use(A,'banka_ode',0,l.id,l.rev,l.p);travel();}
   if(c.kind==='schedule')use(A,'banka_otomatik',0,l.id,l.rev,1);
 }
 for(let m=1;m<=60;m++){
   const end=start+m*30;while(G.day<end)freight(1);
   const l=loan();
   if(c.kind==='late'&&l.status==='active'&&G.day>=l.due+90){const q=GalacticBank.due(l).total;use(A,'banka_ode',0,l.id,l.rev,q);travel();}
   if([12,24,60].includes(m)){
    const v=Commerce.state().stats;
    out.push({m,bank:{...b.cash},available:A.res[c.pay],status:l?.status??'trade',
     principal:l?.flows.principal,return:l?.flows.pay,earned:l?.earned,due:l?.status==='active'?GalacticBank.due(l).total:0,
     fuel:l?.fee??0,tradeReceived:v[A.id]?.received?.[c.r]??0});
   }
 }
 return {...c,points:out};
})()`));
console.log(JSON.stringify(rows,null,2));
