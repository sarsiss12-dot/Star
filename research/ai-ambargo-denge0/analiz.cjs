'use strict';
/* AI-OTOMATİK-AMBARGO-ÖLÇÜM.0 — kampanya çözümlemesi (salt okuma).
   node research/ai-otomatik-ambargo-olcum0/analiz.cjs <kampanya dizini> <çıkış.json>
   Girdi: kampanya.cjs obs çıktıları (<kol>-<boyut>-<ai>-<tohum>-obs.json). Çıktı: koşu başına ve dönem başına sayımlar,
   olay başına (AI_INITIAL) bağlam / önce-sonra ticaret, pakt / izin geri dönüş zaman çizgisi.
   Tanımlar raporda (AI-OTOMATIK-AMBARGO-OLCUM0-SONUC.md §2). Karşı-olgusal kazanç HESAPLANMAZ; yalnız gözlenen teslimler. */
const fs=require('node:fs'),path=require('node:path');
const [dir,out]=process.argv.slice(2);
const files=fs.readdirSync(dir).filter(f=>/-obs\.json$/.test(f)).sort();
const RES=['ene','min','yiy','ala','tuk'];
const q=(a,p)=>{if(!a.length)return null;const s=a.slice().sort((x,y)=>x-y);return s[Math.min(s.length-1,Math.floor(p*(s.length-1)+.5))];};
const med=a=>q(a,.5),p90=a=>q(a,.9);
const k2=(a,b)=>a<b?a+'_'+b:b+'_'+a;
const runs=[];
for(const f of files){
 const d=JSON.parse(fs.readFileSync(path.join(dir,f),'utf8'));const o=d.obs;
 const arm=f.split('-')[0],lastDay=d.rows.length*30,months=d.rows.length;
 const W=d.size==='ulu'?[[1,60],[61,120]]:[[1,120],[121,240]];
 const ais=new Set(d.alive.filter(x=>x[2]).map(x=>x[0]));
 const win=m=>W.findIndex(([a,b])=>m>=a&&m<=b);
 const ev=o.ev,ep=o.ep.concat(o.openAtEnd.map(e=>({...e,end:null,endCls:'ACIK'})));
 const delivered=o.fin.filter(x=>x[6]==='delivered');
 const between=(x,a,b)=>(x[1]===a&&x[2]===b)||(x[1]===b&&x[2]===a);
 /* pair timeline (ay sonu) */
 const pairAt=(a,b,m)=>{const t=o.pairs[k2(a,b)];if(!t)return null;const r=t.find(x=>x[0]===m);if(!r)return null;const s=r[1];
  return a<b?s:{...s,ta:s.tb,tb:s.ta,ea:s.eb,eb:s.ea,eoa:s.eob,eob:s.eoa,pactA:s.pactB,pactB:s.pactA,ptA:s.ptB,ptB:s.ptA,lnkA:s.lnkB,lnkB:s.lnkA,luxA:s.luxB,luxB:s.luxA,mulA:s.mulB,mulB:s.mulA,incA:s.incB,incB:s.incA,eneA:s.eneB,eneB:s.eneA};};
 const timeline=(a,b)=>{const t=o.pairs[k2(a,b)]||[];return t.map(r=>[r[0],pairAt(a,b,r[0])]);};
 const emp=(id,m)=>o.emp.find(x=>x[0]===m&&x[1]===id);
 const crisisM=new Set(o.council.filter(x=>x[5]).map(x=>x[0]));
 /* kriz dışı alt küme (Hiçlik Sürüsü sahnede değilken): payda ve ilk kararlar */
 const nc={elig:0,below:0,initial:0,initialFirst:0,reimpose:0,ret:0,retWould:0,months:0};
 for(const r of o.scan)if(!crisisM.has(r.m)&&!crisisM.has(r.m-1)){nc.elig+=r.elig;nc.below+=r.below;nc.months++;}
 /* --- payda --- */
 const scanW=W.map(()=>({aiPairs:0,elig:0,below:0,belowProt:0,belowOpen:0,belowParya:0,near10:0,actorsElig:new Set()}));
 for(const r of o.scan){const w=win(r.m);if(w<0)continue;const S=scanW[w];for(const k of ['aiPairs','elig','below','belowProt','belowOpen','belowParya','near10'])S[k]+=r[k];for(const id in r.byActor)if(r.byActor[id][0])S.actorsElig.add(+id);}
 /* --- olaylar --- */
 const initials=ev.filter(e=>e.cls==='AI_INITIAL'&&e.ok);
 const rets=ev.filter(e=>e.cls==='RETALIATION');
 const W2=W.map(()=>({initial:0,initialAI:0,initialHuman:0,initialFirstPair:0,reimpose:0,independentSecond:0,actors:new Set(),firstActors:new Set(),
  retWould:0,ret:0,retBlocked:0,retSameTickLift:0,retTargetAboveOwn:0,retTargetAboveLift:0,lifts:0,crisisLifts:0,bind:0,normalize:0}));
 const seenOrdered=new Set();
 const incidents=[];
 for(const e of ev){const w=win(e.m);if(w<0)continue;const S=W2[w];
  if(e.cls==='AI_INITIAL'&&e.ok){S.initial++;S.actors.add(e.a);const human=!e.pre.aiB;if(human)S.initialHuman++;else S.initialAI++;
   const key=e.a+'>'+e.b;if(!seenOrdered.has(key)){seenOrdered.add(key);S.initialFirstPair++;S.firstActors.add(e.a);}else S.reimpose++;
   if(e.revOpenCls==='AI_INITIAL'||e.revOpenCls==='UNSEEN')S.independentSecond++;
   if(e.retWould)S.retWould++;
   const r=ev[e.i+1]&&ev[e.i+1].cls==='RETALIATION'&&ev[e.i+1].a===e.b&&ev[e.i+1].b===e.a?ev[e.i+1]:null;
   if(e.retWould&&r){S.ret++;if(!r.ok)S.retBlocked++;
    const tOwn=r.pre.ta,thOwn=r.pre.tha;if(tOwn>thOwn)S.retTargetAboveOwn++;if(tOwn>thOwn+18)S.retTargetAboveLift++;
    const lift=ev.slice(r.i+1).find(x=>x.d===r.d&&x.cls==='AI_LIFT'&&x.a===e.b&&x.b===e.a&&x.ok);if(lift)S.retSameTickLift++;}
   incidents.push({e,r,w});
   if(!e.pre.crisis&&!crisisM.has(e.m)&&!crisisM.has(e.m-1)){nc.initial++;if(initials.some(x=>x.d<e.d&&x.a===e.a&&x.b===e.b))nc.reimpose++;else nc.initialFirst++;if(e.retWould){nc.retWould++;if(r)nc.ret++;}}}
  if(e.cls==='AI_LIFT'&&e.ok)S.lifts++;if(e.cls==='CRISIS_LIFT'&&e.ok)S.crisisLifts++;if(e.cls==='BIND')S.bind++;if(e.cls==='NORMALIZE')S.normalize++;
 }
 /* yeniden kurma: aynı yönlü çiftin önceki epizodu nasıl bitti, kaç gün sonra yeniden kuruldu */
 const reimp={};const gaps={};
 for(const e of initials){const prev=o.ep.filter(p=>p.a===e.a&&p.b===e.b&&p.end!==null&&p.end<=e.d).sort((x,y)=>y.end-x.end)[0];
  if(!prev)continue;const k=prev.endCls;reimp[k]=(reimp[k]||0)+1;(gaps[k]||(gaps[k]=[])).push(e.d-prev.end);}
 const reimpS=Object.fromEntries(Object.keys(reimp).map(k=>[k,{n:reimp[k],gapMed:med(gaps[k]),gapP90:p90(gaps[k])}]));
 const perPair={};for(const e of initials)perPair[e.a+'>'+e.b]=(perPair[e.a+'>'+e.b]||0)+1;
 const cyc=Object.values(perPair);
 /* --- epizot süreleri --- */
 const dur={};
 for(const p of ep){const k=p.cls==='RETALIATION'?'RET':p.cls==='AI_INITIAL'?'INI':'DIGER';const D=dur[k]||(dur[k]={closed:[],open:0,zero:0,end:{}});
  if(p.end===null){D.open++;D.end.ACIK=(D.end.ACIK||0)+1;continue;}const x=p.end-p.start;D.closed.push(x);if(x===0)D.zero++;D.end[p.endCls]=(D.end[p.endCls]||0)+1;}
 const durS=Object.fromEntries(Object.entries(dur).map(([k,D])=>[k,{list:D.closed,n:D.closed.length+D.open,closed:D.closed.length,open:D.open,zero:D.zero,med:med(D.closed),p90:p90(D.closed),max:D.closed.length?Math.max(...D.closed):null,end:D.end}]));
 /* çift ambargo örtüşmesi ve asimetri günleri (çift başına) */
 const byPair={};for(const p of ep)(byPair[k2(p.a,p.b)]||(byPair[k2(p.a,p.b)]=[])).push(p);
 let both=0,asym=0,anyDays=0;const bothDur=[];
 for(const [k,list] of Object.entries(byPair)){const [x,y]=k.split('_').map(Number);
  const iv=dirn=>list.filter(p=>p.a===dirn).map(p=>[p.start,p.end===null?lastDay:p.end]);
  const A=iv(x),B=iv(y);const pts=[...new Set(A.concat(B).flat())].sort((m,n)=>m-n);
  for(let i=0;i<pts.length-1;i++){const s=pts[i],t=pts[i+1],mid=(s+t)/2,ina=A.some(v=>mid>=v[0]&&mid<v[1]),inb=B.some(v=>mid>=v[0]&&mid<v[1]);
   if(ina||inb)anyDays+=t-s;if(ina&&inb)both+=t-s;else if(ina||inb)asym+=t-s;}
  for(const a of A)for(const b of B){const s=Math.max(a[0],b[0]),t=Math.min(a[1],b[1]);if(t>s)bothDur.push(t-s);}}
 /* --- olay başına ticaret / pakt / izin --- */
 const rows=[];
 for(const {e,r,w} of incidents){
  const a=e.a,b=e.b,d=e.d,pre=e.pre;
  const dl=(from,to,lo,hi)=>delivered.filter(x=>x[1]===from&&x[2]===to&&x[0]>lo&&x[0]<=hi);
  const sum=L=>{const s={};for(const x of L)s[x[3]]=(s[x[3]]||0)+x[5];return s;};
  const H=[30,90,180];
  const preIn30=dl(b,a,d-30,d),preIn90=dl(b,a,d-90,d),preOut90=dl(a,b,d-90,d);
  const post={};for(const h of H){const cens=d+h>lastDay;post[h]={cens,inN:cens?null:dl(b,a,d,d+h).length,inAmt:cens?null:sum(dl(b,a,d,d+h)),outN:cens?null:dl(a,b,d,d+h).length,
   allInN:cens?null:delivered.filter(x=>x[2]===a&&x[0]>d&&x[0]<=d+h).length,
   lost:cens?null:o.fin.filter(x=>between(x,a,b)&&x[6]!=='delivered'&&x[0]>d&&x[0]<=d+h).map(x=>x[6]+':'+x[3]+':'+x[4])};}
  const allPre90=delivered.filter(x=>x[2]===a&&x[0]>d-90&&x[0]<=d).length;
  const openMonthly=(pre.con||[]).filter(c=>!c.once&&!c.borsa);
  const working=preIn90.length+preOut90.length>0||openMonthly.some(c=>c.st==='active'||c.st==='waiting');
  /* geri dönüş zaman çizgisi */
  const tl=timeline(a,b).filter(x=>x[0]>=e.m);
  const clear=tl.find(x=>x[1].ea===0&&x[1].eb===0&&!x[1].blk);
  const clearFlags=tl.find(x=>x[1].ea===0&&x[1].eb===0);
  const pactBack=o.pact.find(x=>x[0]>d&&((x[1]===a&&x[2]===b)||(x[1]===b&&x[2]===a)));
  const firstDel=delivered.find(x=>x[0]>d&&between(x,a,b));
  const reimp=initials.find(x=>x.d>d&&x.a===a&&x.b===b);
  const notes=o.notes.filter(x=>x[0]>d&&(reimp?x[0]<reimp.d:true)&&((x[1]===a&&x[2]===b)||(x[1]===b&&x[2]===a)));
  const pb=o.pactBreak.filter(x=>x[0]===d&&((x[1]===a&&x[2]===b)||(x[1]===b&&x[2]===a)));
  const permit=[pre.ptA,pre.ptB].map(v=>v===null?'yok':v>d?(v>=9e15?'suresiz':'gecerli:'+Math.round(v-d)):'bitmis');
  const ea=emp(a,e.m-1),ea3=emp(a,e.m+3),ea6=emp(a,e.m+6);
  rows.push({run:f,arm,size:d.size,seed:d.seed,w,m:e.m,d,a,b,aiB:pre.aiB,pa:pre.pa,pb:pre.pb,ta:pre.ta,tb:pre.tb,tha:pre.tha,thb:pre.thb,
   reimpose:initials.some(x=>x.d<d&&x.a===a&&x.b===b),revOpen:e.revOpenCls,retWould:e.retWould,retWhy:e.retWhy,
   ret:r?{ok:r.ok,tOwnAfter:r.pre.ta,thOwn:r.pre.tha,relDropActor:+(r.pre.rb-r.post.rb).toFixed(1)}:null,
   relDropTarget:+(pre.rb-e.post.rb).toFixed(1),trustDropTarget:+(pre.tb-e.post.tb).toFixed(1),
   ctx:{war:pre.war,parA:pre.parA,parB:pre.parB,tic:pre.tic,yap:pre.yap,smug:pre.smug,crisis:pre.crisis,blkBefore:pre.blk,pactBefore:pre.pactA||pre.pactB?1:0,pactBoth:pre.pactA&&pre.pactB?1:0,
    permit,openMonthly:openMonthly.map(c=>c.st),once:(pre.con||[]).filter(c=>c.once).length,convoys:pre.cv,lnkA:pre.lnkA,luxA:pre.luxA,luxB:pre.luxB},
   pactBroken:pb.length?1:0,
   trade:{working,preIn30:preIn30.length,preIn90:preIn90.length,preIn90Amt:sum(preIn90),preOut90:preOut90.length,allPre90,post},
   econ:{mulBefore:ea?ea[6]:null,mul3:ea3?ea3[6]:null,mul6:ea6?ea6[6]:null,forBefore:ea?ea[7]:null,for3:ea3?ea3[7]:null,luxBefore:ea?ea[10]:null,lux3:ea3?ea3[10]:null,incBefore:ea?ea[5]:null,inc3:ea3?ea3[5]:null},
   back:{clearMonth:clear?clear[0]:null,clearFlagsMonth:clearFlags?clearFlags[0]:null,pactDay:pactBack?pactBack[0]:null,firstDelivery:firstDel?firstDel[0]:null,reimposeDay:reimp?reimp.d:null,
    notes:notes.reduce((s,x)=>(s[x[3]]=(s[x[3]]||0)+1,s),{}),
    permitAtClear:clear?[clear[1].ptA,clear[1].ptB].map(v=>v===null?'yok':v>clear[0]*30?'gecerli':'bitmis'):null}});
 }
 runs.push({file:f,arm,size:d.size,ai:d.ai,seed:d.seed,months,cut:d.cut,start:d.start,last:d.rows.at(-1),aiCount:ais.size,
  windows:W.map((x,i)=>({range:x,scan:{...scanW[i],actorsElig:scanW[i].actorsElig.size},ev:{...W2[i],actors:W2[i].actors.size,firstActors:W2[i].firstActors.size}})),
  reimpose:reimpS,orderedPairs:cyc.length,pairsMulti:cyc.filter(x=>x>1).length,maxPerPair:cyc.length?Math.max(...cyc):0,
  noCrisis:nc,crisisFrom:crisisM.size?Math.min(...crisisM):null,
  dur:durS,overlap:{bothList:bothDur,bothDays:both,asymDays:asym,anyDays,bothDurMed:med(bothDur),bothDurP90:p90(bothDur),bothN:bothDur.length},
  pactBreakCtx:o.pactBreak.reduce((s,x)=>(s[x[5]]=(s[x[5]]||0)+1,s),{}),deliveries:delivered.length,finAll:o.fin.length,pacts:o.pact.length,
  incidents:rows,
  wars:o.wars.at(-1)?o.wars.at(-1)[1].length:0,council:o.council.find(x=>x[1])?.[0]??null,crisisMonth:o.council.find(x=>x[5])?.[0]??null,
  cpuMs:d.cpuMs});
}
/* K0 ↔ K1 ilk ayrışma ayı */
const div=[];
for(const r of runs.filter(r=>r.arm==='K1')){const k0=runs.find(x=>x.arm==='K0'&&x.size===r.size&&x.seed===r.seed);if(!k0)continue;
 const A=JSON.parse(fs.readFileSync(path.join(dir,r.file),'utf8')).rows,B=JSON.parse(fs.readFileSync(path.join(dir,k0.file),'utf8')).rows;
 const i=A.findIndex((x,j)=>!B[j]||x[1]!==B[j][1]||x[2]!==B[j][2]);div.push({size:r.size,seed:r.seed,firstDiffMonth:i<0?null:A[i][0],startSame:r.start.save===k0.start.save});}
fs.writeFileSync(out,JSON.stringify({files,runs,div},null,1)+'\n');
console.log('koşu',runs.length,'olay',runs.reduce((n,r)=>n+r.incidents.length,0));
