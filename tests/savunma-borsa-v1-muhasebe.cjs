'use strict';
/* SAVUNMA-BORSA-V1 · borsa muhasebesi, gerçek kayıtta N ay. node tests/savunma-borsa-v1-muhasebe.cjs <kayıt[.gz]> <ay>   (STARS_FORCE_BORSA=1 hedefli)
   Her yüklemede stok tam yüklenen kadar düşer, her varışta tam teslim kadar artar, konvoy bir kez kapanır, stok eksiye düşmez;
   borsa turunda (ilan / teklif / onay) stok yalnız onayla kurulan sözleşmenin o an yüklenen ilk konvoyu kadar düşer, hiçbir stok artmaz (ayrıca eşleşmede Etki ücreti). */
const assert=require('node:assert/strict');
const fs=require('node:fs');
const {gunzipSync}=require('node:zlib');
const {runtime}=require('./helpers/runtime');
const [file,months]=process.argv.slice(2),raw=fs.readFileSync(file),h=runtime({root:process.env.STARS_ROOT,processGlobal:true});
globalThis.__save=(file.endsWith('.gz')?gunzipSync(raw):raw).toString('utf8');
assert(h.run('deserialize(__save)'));
h.run(`G.autoSave=false;if(${process.env.STARS_FORCE_BORSA==='1'})G.council.laws.borsaKur=true;
 var K=['ene','min','yiy','ala','tuk'].concat(STRATEGIC_IDS),R={turn:0,load:0,arrive:0,loaded:0,delivered:0,bad:[],twice:0,negative:0,etk:0,closed:new Set(),post:0,match:0};
 var goods=()=>JSON.stringify(G.emps.map(e=>K.map(k=>e.res[k]||0)));
 {const f=Commerce.boardAiTick;Commerce.boardAiTick=function(a,b){const s=goods(),ids=new Set(this.state().convoys.map(v=>v.id)),q=G.emps.map(e=>e.res.etk||0),p=(G.market?.board?.list||[]).length,r=f.apply(this,arguments);R.turn++;
   {const X=JSON.parse(s),Y=JSON.parse(goods()),rows=this.state().convoys.filter(v=>!ids.has(v.id));
    X.forEach((x,i)=>x.forEach((v,j)=>{const w=rows.filter(c=>c.e===G.emps[i].id&&c.r===K[j]).reduce((n,c)=>n+c.loaded,0);if(Math.abs(v-Y[i][j]-w)>1e-6)R.bad.push('tur '+a.id+' '+K[j]);}));}const d=G.emps.reduce((n,e,i)=>n+q[i]-(e.res.etk||0),0);if(d<-1e-9)R.bad.push('etki');R.etk+=d;return r;};}
 {const f=Commerce.boardAccept;Commerce.boardAccept=function(){const r=f.apply(this,arguments);if(r.ok)R.match++;return r;};}
 {const f=Commerce.dispatch;Commerce.dispatch=function(c){const s=G.emps.map(e=>({...e.res})),old=new Set(this.state().convoys.map(v=>v.id)),r=f.apply(this,arguments);
   const rows=this.state().convoys.filter(v=>!old.has(v.id)),want={};for(const v of rows){const key=v.e+':'+v.r;want[key]=(want[key]||0)+v.loaded;if(c.borsa){R.load++;R.loaded+=v.loaded;}}
   G.emps.forEach((e,i)=>K.forEach(k=>{const d=(s[i][k]||0)-(e.res[k]||0);if(Math.abs(d-(want[e.id+':'+k]||0))>1e-6)R.bad.push('yük '+e.id+' '+k+' '+d);if((e.res[k]||0)<(s[i][k]||0)&&(e.res[k]||0)<-1e-7)R.negative++;}));return r;};}
 {const f=Commerce.finish;Commerce.finish=function(v,status){const pre=R.closed.has(v.id),s=G.emps.map(e=>({...e.res})),r=f.apply(this,arguments);if(!r)return r;
   if(pre)R.twice++;R.closed.add(v.id);const n=status==='delivered'?v.delivered:0;if(v.borsa&&n){R.arrive++;R.delivered+=n;}
   if(n>v.loaded+1e-9)R.bad.push('fazla teslim');
   G.emps.forEach((e,i)=>K.forEach(k=>{const d=(e.res[k]||0)-(s[i][k]||0),x=n&&e.id===v.to&&k===v.r?n:0;if(Math.abs(d-x)>1e-6)R.bad.push('varış '+status+' '+e.id+' '+k+' '+d+' '+x);}));return r;};}
 for(let i=0;i<${Number(months)}*60;i++){const m=Math.floor(G.day/30);G.day+=.5;dailyTick(.5);structTick(.5);colonyBuildTick(.5);autoExploreTick();if(Math.floor(G.day/30)>m)monthTick();}`);
const r=JSON.parse(h.run('JSON.stringify({...R,closed:R.closed.size,bad:R.bad.slice(0,12),badN:R.bad.length,fee:Commerce.boardFee()})'));
process.stdout.write(JSON.stringify(r)+'\n');
assert.equal(r.badN,0);assert.equal(r.twice,0);assert.equal(r.negative,0);assert.ok(r.turn>0&&r.load>0&&r.arrive>0);
process.stdout.write('PASS '+file.split('/').pop()+' · '+months+' ay · '+r.load+' yük, '+r.arrive+' varış, '+r.match+' eşleşme\n');
