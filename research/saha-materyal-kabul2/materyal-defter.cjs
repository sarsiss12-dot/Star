'use strict';
/* SAHA-MATERYAL-KABUL2 · yedi özel materyalin bağımsız muhasebesi, gerçek motorla N ay.
   node materyal-defter.cjs <kök> <kayıt[.gz]> <ay>   (OBS=0 gözlemsiz eşitlik; STARS_FORCE_BORSA=1 → "hedefli")
   Her devletin her özel materyal stoğu erişimciye (get/set) çevrilir; her yazma, o an çalışan motor işlevine göre sınıflanır:
   çıkarım / yükleme / teslim / yağma / iade / harcama. Sonra üç uzlaşma: (1) devlet×materyal stok farkı = sınıfların toplamı, (2) galaksi
   korunumu: stok + yoldaki + kayıp, (3) oyunun kendi defteri EconomyLedger.resourceSummary son 30 gün = bağımsız son 30 gün. */
const assert=require('node:assert/strict'),path=require('node:path'),fs=require('node:fs'),{gunzipSync}=require('node:zlib'),{createHash}=require('node:crypto');
const {runtime}=require(path.resolve(__dirname,'../../tests/helpers/runtime'));
const [root,file,months]=process.argv.slice(2),raw=fs.readFileSync(file),h=runtime({root:path.resolve(root),processGlobal:true});
globalThis.__s=(file.endsWith('.gz')?gunzipSync(raw):raw).toString('utf8');assert(h.run('deserialize(__s)'));
const obs=process.env.OBS!=='0',forced=process.env.STARS_FORCE_BORSA==='1';
h.run(`G.autoSave=false;if(${forced})G.council.laws.borsaKur=true;
 var HAD={},ORDER={},CTX=[],K7=STRATEGIC_IDS,ROW={},DAYS=[],START={},STACK={},LOST0={},WAY0={},NEG=0,BAD=[],SUM={signed:{},delivered:{},lostN:0,gift:0,borsa:0,ikili:0,deliveredBy:{borsa:{},ikili:{},hediye:{}}},CHK={n:0,skip:0};
 var way=()=>{const o={};for(const v of G.commerce?.convoys||[])if(K7.includes(v.r)&&!Commerce.terminal(v))o[v.r]=(o[v.r]||0)+v.amount;return o;};
 function cls(){const c=CTX.at(-1);if(c)return c;const st=new Error().stack.split('\\n').slice(3,9).map(l=>(/at (?:Object\\.)?([\\w$.]+)/.exec(l)||[])[1]).filter(x=>x&&!/^(set|cls|Proxy)/.test(x));const k=st[0]||'?';STACK[k]=(STACK[k]||0)+1;return 'harcama:'+k;}
 if(${obs}){
  const wrap=(o,n,tag)=>{const f=o[n];o[n]=function(){CTX.push(tag);try{return f.apply(this,arguments);}finally{CTX.pop();}};};
  {const f=strategicExtraction;strategicExtraction=function(){CTX.push('cikarim');try{return f.apply(this,arguments);}finally{CTX.pop();}};}
  wrap(Commerce,'dispatch','yukleme');wrap(Commerce,'finish','teslim');wrap(Commerce,'attack','yagma');
  {const f=Commerce.finish;Commerce.finish=function(v,s){const n=v.amount,r=f.apply(this,arguments);if(r&&K7.includes(v.r)){if(s==='delivered'){SUM.delivered[v.r]=(SUM.delivered[v.r]||0)+n;const c=this.state().contracts.find(c=>c.id===v.contract),t=v.borsa?'borsa':c?.gift?'hediye':'ikili';SUM.deliveredBy[t][v.r]=(SUM.deliveredBy[t][v.r]||0)+n;}else SUM.lostN+=n;}return r;};}
  for(const e of G.emps){if(e.wild)continue;HAD[e.id]=Object.keys(e.res);for(const k of K7){let val=e.res[k];const id=e.id+':'+k;START[id]=val??0;ROW[id]={};if(val!==undefined)(ORDER[e.id]||=[]).push(k);
    Object.defineProperty(e.res,k,{enumerable:val!==undefined,configurable:true,get(){return val;},set(n){const d=(n??0)-(val??0);if(val===undefined&&n!==undefined)(ORDER[e.id]||=[]).push(k),Object.defineProperty(e.res,k,{enumerable:true});val=n;if(!d)return;const c=cls();ROW[id][c]=(ROW[id][c]||0)+d;DAYS.push([G.day,id,c,d]);if(n<-1e-9)NEG++;}});}}
  WAY0=way();for(const v of G.commerce?.convoys||[])if(K7.includes(v.r))LOST0[v.r]=(LOST0[v.r]||0)+v.lost;
 }
 function denetle(){const cut=G.day-30;const acc={};for(const [d,id,c,n] of DAYS){if(d<=cut)continue;const a=acc[id]||={p:0,c:0,l:0,t:0};if(c==='cikarim')a.p+=n;else if(c==='yukleme')a.l-=n;else if(c==='teslim')a.t+=n;else if(n<0)a.c-=n;}
  for(const e of G.emps)if(!e.dead&&!e.wild)for(const k of K7){const r=EconomyLedger.resourceSummary(e,k);if(r.production===null){CHK.skip++;continue;}const a=acc[e.id+':'+k]||{p:0,c:0,l:0,t:0};CHK.n++;
   for(const [x,y,n] of [[r.production,a.p,'üretim'],[r.consumption,a.c,'tüketim'],[r.loaded,a.l,'yükleme'],[r.delivered,a.t,'teslim'],[r.stock,e.res[k]??0,'stok']])if(Math.abs(x-y)>1e-6&&BAD.length<20)BAD.push([Math.floor(G.day),e.id,k,n,x,y]);}}
 var ayS=Math.floor(G.day/30);
 for(let i=0;i<${+months}*60&&!G.over;i++){const m=Math.floor(G.day/30);G.day+=.5;dailyTick(.5);structTick(.5);colonyBuildTick(.5);autoExploreTick();if(Math.floor(G.day/30)>m){monthTick();if(${obs}&&m+1-ayS>=2)denetle();}}
 /* erişimciler kaldırılır; alanlar motorun ilk yazma sırasıyla geri konur (Save8 metni gözlemsiz koşuyla aynı) */
 if(${obs})for(const e of G.emps){if(e.wild||!ROW[e.id+':nul'])continue;const keep=Object.keys(e.res).filter(k=>K7.includes(k)),v={};for(const k of K7){v[k]=e.res[k];}
  const rest=Object.entries(e.res).filter(([k])=>!K7.includes(k)),had=HAD[e.id];const all=had.concat(keep.filter(k=>!had.includes(k)).sort((a,b)=>K7.includes(a)&&K7.includes(b)?ORDER[e.id].indexOf(a)-ORDER[e.id].indexOf(b):0));for(const k of [...Object.keys(e.res),...K7])delete e.res[k];const m=Object.fromEntries(rest);for(const k of all)e.res[k]=K7.includes(k)?v[k]:m[k];for(const [k,n] of rest)if(!(k in e.res))e.res[k]=n;}
 if(${obs})for(const c of G.commerce?.contracts||[])for(const l of c.legs)if(K7.includes(l.r)&&c.born>=ayS*30)SUM.signed[l.r]=(SUM.signed[l.r]||0)+1;`);
const sha=createHash('sha256').update(h.run('serialize()')).digest('hex').slice(0,16);
const o=JSON.parse(h.run('JSON.stringify({n:G.sys.length,day:G.day,over:!!G.over,rng:RND_STATE,ROW,START,WAY0,WAY:way(),STACK,NEG,BAD,CHK,SUM,open:Commerce.boardOpen(),END:Object.fromEntries(G.emps.filter(e=>!e.wild).flatMap(e=>K7.map(k=>[e.id+":"+k,e.res[k]??0]))),neutron:G.sys.reduce((n,s)=>n+(s.neutron?.units.length||0),0)})'));
const out={kayit:path.basename(file),ay:+months,sonGun:o.day,bitti:o.over,sistem:o.n,forced,borsa:o.open,sha,rng:o.rng};
if(obs){
 const t={};let kopuk=[];for(const [id,r] of Object.entries(o.ROW)){const k=id.split(':')[1],x=t[k]||={bas:0,cikarim:0,harcama:0,yukleme:0,teslim:0,yagma:0,iade:0,son:0};
  x.bas+=o.START[id];x.son+=o.END[id];let s=0;for(const [c,n] of Object.entries(r)){s+=n;const g=c.startsWith('harcama')?(n>0?'iade':'harcama'):c;x[g]=(x[g]||0)+n;}
  if(Math.abs(o.END[id]-o.START[id]-s)>1e-6)kopuk.push([id,o.END[id]-o.START[id],s]);}
 out.tablo=t;out.devletMateryalKopuk=kopuk;out.korunum={};for(const k of Object.keys(t)){const x=t[k];out.korunum[k]=+(-x.yukleme-x.teslim-x.yagma-((o.WAY[k]||0)-(o.WAY0[k]||0))).toFixed(6);}   /* = kalıcı kayıp */
 out.kayip=o.SUM.lostN;out.korunumFark=+(Object.values(out.korunum).reduce((a,b)=>a+b,0)-o.SUM.lostN).toFixed(6);
 Object.assign(out,{negatif:o.NEG,defterDenetim:o.CHK,defterFark:o.BAD,harcayan:o.STACK,teslimKanal:o.SUM.deliveredBy,imza:o.SUM.signed});
 out.gecti=!kopuk.length&&!o.NEG&&!o.BAD.length&&Math.abs(out.korunumFark)<1e-6&&o.CHK.n>0;
}
process.stdout.write(JSON.stringify(out)+'\n');
