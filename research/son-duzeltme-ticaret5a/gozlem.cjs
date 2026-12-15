'use strict';
/* SON-DÜZELTME-TİCARET5A B — olgun doğal kayıttan kısa doğal devam + salt okunur ticaret gözlemcisi.
   Gerçek gün adımı (teknik-kabul0/kampanya.cjs ile aynı: dailyTick/structTick/colonyBuildTick/autoExploreTick + monthTick).
   Gözlemci yalnız okur: sarmalayıcılar asıl işlevi aynı argümanla çağırıp sonucunu döndürür; sayaçlar G dışında (__O); RNG çekilmez.
   OBS=0 → hiçbir sarmalayıcı / ölçüm yok (açık / kapalı Save8 + RND_STATE eşitliği için; her ayın izi R.trace).
   Ölçülen:
    - aiTerms: çağrı / terim; dönen her terimde iki tarafın sınır bileşenleri (16, hat kapasitesi, ihraç·dönem, stok−rezerv),
      bağlayıcı bileşen, alıcının ihtiyacı·dönem; karşı-olgusal miktarlar (salt aritmetik, dünyaya yazılmaz):
        T32/T64 = sabit tavan 32 / 64, C = aylık hız tavanı (16/ay·dönem), D = ihtiyaç bağlı dinamik
        Dleg: her bacak kendi alıcısının ihtiyacıyla sınırlı (max(16, ceil(1,25·ihtiyaç·dönem))); D: anlaşma düzeyinde —
        ihtiyaç bacağı miktarı belirler, ödeme bacağı oranla izler: X = max(16, ceil(1,25·max(ihtiyaçV, ihtiyaçW/oran))),
        miktar = min(X, satıcı sınırı, karşı taraf sınırı/oran). İkisi de hiçbir zaman K0'ın 16'sının altına inmez; hat / ihraç / rezerv aynı.
    - AIDiagnostics.note kodları (trade-* / borsa-*), çağrı ve ay içi tekil (a,b,kod) sayısı (AIDiagnostics.enabled değişmez).
    - aiOpportunityTick: işlenmeye uygun AI / bu ay işlenen AI (created>=4 kesintisi) / yeni sözleşme.
    - dispatch: sonuç durumu (yüklendi / bekliyor+neden / engelli).
    - Aylık: açık sözleşme ve bacak, yeni sözleşme türü, kapanış (süre / iptal), yolda konvoy, Commerce.stats farkı kaynak başına,
      korunum farkı, AI enerji geliri ve negatif enerjili AI, kaynak başına ihtiyacı>0 AI.
   Kullanım: [OBS=0] node gozlem.cjs <kök> <kayıt.sav.gz> <ay> <çıkış.json> */
const fs=require('node:fs'),zlib=require('node:zlib'),path=require('node:path'),crypto=require('node:crypto');
const {runtime}=require(path.resolve(__dirname,'../../tests/helpers/runtime'));
const [root,src,months,out]=process.argv.slice(2);const M=+months;const OBS=process.env.OBS!=='0';
const sha=s=>crypto.createHash('sha256').update(s).digest('hex').slice(0,16);
const h=runtime({root:path.resolve(root)});
{const b=fs.readFileSync(src);h.sb.S=src.endsWith('.gz')?zlib.gunzipSync(b).toString('utf8'):b.toString('utf8');if(!h.run('deserialize(S)'))throw Error('yükleme');}
h.run('G.autoSave=false;G.speed=0;');
h.run(`function __adv(){const m=Math.floor(G.day/30);let g=0;while(Math.floor(G.day/30)===m&&g++<400){G.day+=.5;dailyTick(.5);structTick(.5);colonyBuildTick(.5);autoExploreTick();}monthTick();}`);
if(OBS)h.run(`var __O={terms:[],termCalls:0,termNull:0,notes:{},notesU:{},noteSeen:new Set(),noteMonth:-1,opp:[],disp:{},months:[]};
(function(){
 const RES=['ene','min','yiy','ala','tuk'];
 const t0=Commerce.aiTerms;Commerce.aiTerms=function(a,b,A,B,ports){const n=t0.apply(this,arguments);__O.termCalls++;if(!n){__O.termNull++;return n;}
  try{const g=n.give[0],w=n.want[0],every=g.every,cap=Math.min(routeVolume(a,ports.source,ports.target),routeVolume(b,ports.target,ports.source));
   const side=(S,r)=>({cap,exp:S[r].export*every/30,sr:S[r].stock-S[r].reserve});
   const sA=side(A,g.r),sB=side(B,w.r),ratio=w.v/g.v;
   const lim=(s,X)=>Math.min(X,s.cap,s.exp,s.sr);
   const amt=(XA,XB)=>{const v=Math.floor(Math.min(lim(sA,XA),lim(sB,XB)/ratio)*10)/10;return v<1?0:v;};
   const needV=B[g.r].need*every/30,needW=A[w.r].need*every/30;
   const arg=(s,v)=>{const o={t16:16,cap:s.cap,exp:s.exp,sr:s.sr};let k='t16',m=Infinity;for(const [x,y] of Object.entries(o))if(y<m){m=y;k=x;}return k;};
   const dyn=nd=>Math.max(16,Math.ceil(1.25*nd));
   __O.terms.push({m:Math.floor(G.day/30),a:a.id,b:b.id,r:g.r,q:w.r,v:g.v,w:w.v,every,cap,ratio:Math.round(ratio*1000)/1000,
    bindA:arg(sA),bindB:arg(sB),limA:Math.round(lim(sA,1e9)),limB:Math.round(lim(sB,1e9)),needV:Math.round(needV*10)/10,needW:Math.round(needW*10)/10,
    T32:amt(32,32),T64:amt(64,64),C:amt(16*every/30,16*every/30),Dleg:amt(dyn(needV),dyn(needW)),
    D:(()=>{const X=dyn(Math.max(needV,needW/ratio));const v=Math.floor(Math.min(X,lim(sA,1e9),lim(sB,1e9)/ratio)*10)/10;return v<1?0:v;})(),Nolim:amt(1e9,1e9)});
  }catch(err){__O.termErr=(__O.termErr||0)+1;}
  return n;};
 const n0=AIDiagnostics.note;AIDiagnostics.note=function(code,e,o){const c=String(code);if(/^(trade|borsa|board)/.test(c)){const m=Math.floor(G.day/30);if(m!==__O.noteMonth){__O.noteMonth=m;__O.noteSeen=new Set();}
  __O.notes[c]=(__O.notes[c]||0)+1;const k=(e&&e.id)+':'+(o&&o.id)+':'+c;if(!__O.noteSeen.has(k)){__O.noteSeen.add(k);__O.notesU[c]=(__O.notesU[c]||0)+1;}}
  return n0.apply(this,arguments);};
 const o0=Commerce.aiOpportunityTick;Commerce.aiOpportunityTick=function(){const st=this.state(),month=Math.floor(G.day/30);
  const normal=e=>e&&!e.dead&&!e.wild&&!e.crisisSide;const elig=G.emps.filter(e=>normal(e)&&e.ai&&e.id!==0&&st.aiAt[e.id]!==month).map(e=>e.id);
  const ids=new Set(st.contracts.map(c=>c.id));const r=o0.apply(this,arguments);
  const done=elig.filter(id=>st.aiAt[id]===month).length;const fresh=st.contracts.filter(c=>!ids.has(c.id)).length;
  __O.opp.push({m:month,elig:elig.length,done,starved:elig.length-done,fresh});return r;};
 const d0=Commerce.dispatch;Commerce.dispatch=function(c){const r=d0.apply(this,arguments);const k=c.status==='waiting'?'bekliyor:'+String(c.reason||'').slice(0,60):c.status==='blocked'?'engelli:'+String(c.reason||'').slice(0,60):(r?'yuklendi':'diger:'+c.status);__O.disp[k]=(__O.disp[k]||0)+1;return r;};
})();
function __mon(prev){const st=G.commerce||{contracts:[],convoys:[],stats:{}};const RES=['ene','min','yiy','ala','tuk'];const normal=e=>e&&!e.dead&&!e.wild&&!e.crisisSide;
 const ai=G.emps.filter(e=>normal(e)&&e.ai&&e.id!==0);const open=st.contracts.filter(c=>!Commerce.closed(c));
 const tot={};for(const s of Object.values(st.stats||{}))for(const k of ['loaded','sent','lost'])for(const [r,n] of Object.entries((s&&s[k])||{}))if(RES.includes(r))((tot[r]||(tot[r]={loaded:0,sent:0,lost:0}))[k]+=n);
 const fl={};for(const v of st.convoys)if(!Commerce.terminal(v)&&RES.includes(v.r))fl[v.r]=(fl[v.r]||0)+(v.loaded-v.delivered-v.lost);
 const cons={};for(const r of RES){const t=tot[r]||{loaded:0,sent:0,lost:0};cons[r]=Math.round((t.loaded-t.sent-t.lost-(fl[r]||0))*1000)/1000;}
 const status={};for(const c of st.contracts)status[c.id]=c.status;
 const closedNew={expired:0,cancelled:0};for(const [id,s] of Object.entries(status))if(prev.status[id]&&!['expired','cancelled'].includes(prev.status[id])&&['expired','cancelled'].includes(s))closedNew[s]++;
 const fresh=st.contracts.filter(c=>!(c.id in prev.status));
 const kind=c=>{const A=G.emps[c.a],B=G.emps[c.b];const strat=c.legs.some(l=>isStrategicResource(l.r));return (c.borsa?'borsa':(A&&A.ai&&B&&B.ai)?'aiai':'insan')+(strat?'-strat':'');};
 const fk={};for(const c of fresh){const k=kind(c);fk[k]=(fk[k]||0)+1;}
 const legsOpen=open.flatMap(c=>c.legs).filter(l=>!isStrategicResource(l.r));
 const needy={};for(const r of RES)needy[r]=0;for(const e of ai){const b=Commerce.aiBalance(e);for(const r of RES)if(b[r].need>0)needy[r]++;}
 return {snap:{m:Math.floor(G.day/30),open:open.length,legsOpen:legsOpen.length,legsOpenMonthly:Math.round(legsOpen.reduce((s,l)=>s+l.v*30/(l.every||30),0)*10)/10,
  fresh:fk,closed:closedNew,convoys:st.convoys.filter(v=>!Commerce.terminal(v)).length,tot:JSON.parse(JSON.stringify(tot)),cons,
  eneInc:Math.round(ai.reduce((s,e)=>s+(e.inc.ene||0),0)),eneNeg:ai.filter(e=>(e.inc.ene||0)<0).length,aiN:ai.length,needy,
  cols:ai.map(e=>e.colonies.length)},status};}
var __P={status:{}};{const st=G.commerce||{contracts:[]};for(const c of st.contracts)__P.status[c.id]=c.status;}`);
const J=x=>JSON.parse(h.run('JSON.stringify('+x+')'));
const R={root:path.basename(path.resolve(root)),src:path.basename(src),obs:OBS,trace:[],t0:Date.now(),startMonth:h.run('Math.floor(G.day/30)')};
for(let m=1;m<=M;m++){
 if(h.run('!!G.over')){R.endedEarly=m-1;break;}
 h.run('__adv()');
 if(OBS){h.run('{const x=__mon(__P);__P={status:x.status};__O.months.push(x.snap);}');}
 R.trace.push(sha(h.run('serialize()'))+':'+h.run('RND_STATE'));
}
R.sec=Math.round((Date.now()-R.t0)/1000);
if(OBS)R.O=J('(({noteSeen,noteMonth,...r})=>r)(__O)');
fs.writeFileSync(out,JSON.stringify(R));
console.log(JSON.stringify({src:R.src,obs:OBS,months:R.trace.length,sec:R.sec,last:R.trace.at(-1),terms:OBS?R.O.terms.length:null}));
