'use strict';
/* P58 B1: uzak çiftte rotayı koparan koşul — kopya dünyada tek tek gevşetme (yalnız tanı; kayıt / dünya yazılmaz).
   Gevşetmeler: L = iki tarafa t_lojistik; K = bilinen sistem (known) her yer; P = yabancı toprakta geçiş / liman hakkı;
   R = ikmal noktası her sistemde. node research/p58-uzak-ticaret0/rota-gevset.cjs <kök> <kayıt.save> "s>b:mal" ... */
const fs=require('fs'),path=require('path'),{runtime}=require('../../tests/helpers/runtime');
const [root,save,...pairs]=process.argv.slice(2);const S=fs.readFileSync(save,'utf8');
const combos=['L','LK','LP','LR','LKP','LKR','LPR','LKPR'];
for(const pr of pairs){const out={pair:pr};
 for(const c of combos){const h=runtime({root:path.resolve(root)});h.sb.S=S;
  out[c]=h.run(`(()=>{deserialize(S);const [sb,key]='${pr}'.split(':'),[s,b]=sb.split('>').map(n=>G.emps[+n]);
   s.techs.t_lojistik=b.techs.t_lojistik=true;
   if('${c}'.includes('K'))Commerce.known=()=>true;
   if('${c}'.includes('P')){const pr0=Commerce.portRight;Commerce.portRight=function(o,c,g){return !!o&&!o.dead&&!o.war[c.id]&&!c.war[o.id]||pr0.call(this,o,c,g);};}
   if('${c}'.includes('R'))Commerce.relay=()=>true;
   Commerce._aiRouteMemo=null;const qty=Math.max(1,aiStrategicNeed(b,key)),n={from:b.id,to:s.id,give:[{t:'res',r:'etk',v:qty*20}],want:[{t:'cargo',r:key,v:qty}]};
   const plan=Commerce.freightPlan(n,{proposal:true}),l=plan.legs?.[0];if(!l)return 'yok';
   const p=Commerce.route(s,b,l.source,l.target,{avoidObserved:true,volume:qty,extended:!!l.extended});
   const eta=p?p.slice(1).reduce((sum,id,i)=>sum+Math.max(1,dist(G.sys[p[i]],G.sys[id])/Commerce.speed),2*Commerce.prepareDays):null;
   return p?(p.length-1)+' sıçrama / '+Math.round(eta)+' gün':'bacak var rota yok';})()`);}
 console.log(JSON.stringify(out));}
