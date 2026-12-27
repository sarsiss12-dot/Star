'use strict';
/* KÜLTÜR-V3-BOYUTSAL.1 — kontrollü hat: E limanı 0, A limanı 3; kuş uçuşu 2 D (180), hiperyol 0-1-2-3 = 8 D (720). D = 90 (6…20 arası bağımsız zincir).
   Üçüncü devlet C limanı 5. Stok, araştırma ve tesisler açık durum fikstürüdür; ticaret anlaşması yoktur. */
const {trade}=require('./kultur-v3-kalite1-fixture');
const hd=({ids=['BB2'],lanes=true,far=2,strategic=false}={})=>{const h=trade(ids);h.run(`
 for(const i of [0,1,2,3,4,5])G.sys[i].lanes=[];
 const join2=(a,b)=>{G.sys[a].lanes.push(b);G.sys[b].lanes.push(a);},xy=(i,x,y)=>{G.sys[i].x=x;G.sys[i].y=y;};
 xy(0,0,0);xy(1,0,270);xy(2,180,270);xy(3,${90*far},0);xy(4,2000,2000);xy(5,-90,0);
 if(${lanes}){join2(0,1);join2(1,2);join2(2,3);}for(let i=6;i<20;i++){xy(i,i*90,3000);}xy(20,1800,3000);for(let i=6;i<20;i++)join2(i,i+1);
 _cultureD.delete(G.sys);G.cfg.strategic=${strategic};if(${strategic}){Object.assign(E.res,{nul:12,aet:12});Object.assign(A.res,{nul:0,aet:0});}
 cultureOpAdd(E,{t:'warp_tek',k:'warp'});for(const s of [0,3,5])G.sys[s].planets[0].col.b.liman=6;(G.sys[0].built||(G.sys[0].built={})).nav_merkez=0;G._structAt=-1;Commerce.memoReset();
 const cargo=(r,v,x={})=>({from:0,to:1,give:[{t:'cargo',r,v,source:0,target:3,dim:true,...x}],want:[]});
 const canli=()=>G.commerce.convoys.filter(v=>!Commerce.terminal(v));
 function go(o){return executeDeal(o)?{ok:true}:{ok:false,why:dealQuote(o).reasons[0]||'red'};}`);return h;};
module.exports={hd};
