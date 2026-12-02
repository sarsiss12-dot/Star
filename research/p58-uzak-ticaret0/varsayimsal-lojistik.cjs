'use strict';
/* P58 B1: 4-lojistik / 5-ikmal çiftlerinde VARSAYIMSAL t_lojistik (yalnız bu süreçteki kopya dünya; kayıt yazılmaz).
   node research/p58-uzak-ticaret0/varsayimsal-lojistik.cjs <kök> <kayıt.save> "s>b:mal" ... */
const fs=require('fs'),path=require('path'),{runtime}=require('../../tests/helpers/runtime');
const [root,save,...pairs]=process.argv.slice(2);const h=runtime({root:path.resolve(root)});h.sb.S=fs.readFileSync(save,'utf8');
console.log(h.run(`(()=>{deserialize(S);const out=[];for(const pr of ${JSON.stringify(pairs)}){const [sb,key]=pr.split(':'),[s,b]=sb.split('>').map(n=>G.emps[+n]);
 const qty=Math.max(1,aiStrategicNeed(b,key)),n={from:b.id,to:s.id,give:[{t:'res',r:'etk',v:qty*20}],want:[{t:'cargo',r:key,v:qty}]};
 const before=Commerce.freightPlan(n,{proposal:true});const had=[!!s.techs.t_lojistik,!!b.techs.t_lojistik];s.techs.t_lojistik=b.techs.t_lojistik=true;Commerce._aiRouteMemo=null;
 const plan=Commerce.freightPlan(n,{proposal:true}),l=plan.legs?.[0],p=l&&Commerce.route(s,b,l.source,l.target,{avoidObserved:true,volume:qty,extended:!!l.extended});
 const eta=p?p.slice(1).reduce((sum,id,i)=>sum+Math.max(1,dist(G.sys[p[i]],G.sys[id])/Commerce.speed),2*Commerce.prepareDays):null;
 const stations=G.sys.filter(x=>x.built?.tic_ist!=null).length,ports=[tradeHubs(s).length,tradeHubs(b).length];
 out.push({pair:pr,had,before:before.why||'rota var',after:plan.why||'rota var',hops:p?p.length-1:null,eta:eta&&+eta.toFixed(1),fuel:l?.fuel||0,sellerEne:Math.round(s.res.ene),stations,ports});}
 return JSON.stringify(out);})()`));
