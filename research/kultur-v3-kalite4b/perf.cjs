'use strict';
/* KALİTE.4B maliyet: node perf.cjs <kontrol #153> <aday> <kayıt.save> <tur> <kollar> → ham örnekler (JSON).
     kollar: A:0,A2:0,B:0,A:200,B:20,B:200 — A ve A2 aynı #153 kökü (gürültü), B aday; sayı = sentetik kurulu şirket.
     Şirketlerin depo doluluğu kademelidir; B kolunda hepsinin yükleme izni ve otomatik sevkiyatı açıktır: mal gerçek konvoyla yürür (konvoy = tur sonunda yoldaki, sefer = ölçülen aylarda çıkan, rota = rota araması).
   node perf.cjs ozet <ham.json...> → ortanca / p95 / en kötü ve aynı turun A,A2 ortalamasına göre eşleştirilmiş fark.
   Her örnek aynı kayıttan başlar, bir ay ısınır, iki ay ölçülür (ay = 60 yarım günlük gerçek motor adımı). Kol sırası her turda döner.
   Birden çok süreç yan yana koşulabilir: karşılaştırma yalnız aynı sürecin aynı turu içindedir. */
const path=require('path'),fs=require('fs');
const st=a=>{const s=a.slice().sort((x,y)=>x-y),q=p=>+s[Math.min(s.length-1,Math.max(0,Math.ceil(p*s.length)-1))].toFixed(3);return {n:s.length,med:q(.5),p95:q(.95),max:q(1)};};
if(process.argv[2]==='ozet'){
 const all=process.argv.slice(3).map(f=>JSON.parse(fs.readFileSync(f,'utf8'))),out={kayit:all[0].kayit,surec:all.length,kurulan:all[0].kurulan,uretim:all[0].uretim};
 for(const k of ['ay','adim','ayna','bayt','aynaBayt']){const o={},pair={};for(const d of all)for(const row of d.tur){const mean=x=>x.reduce((a,b)=>a+b,0)/x.length,ref=(mean(row['A:0'][k])+mean(row['A2:0'][k]))/2;for(const [arm,r] of Object.entries(row)){(o[arm]||=[]).push(...r[k]);(pair[arm]||=[]).push((mean(r[k])/ref-1)*100);}}
  out[k]=Object.fromEntries(Object.entries(o).map(([arm,v])=>[arm,{...st(v),esliFarkYuzde:st(pair[arm]).med}]));
  for(const [arm,v] of Object.entries(out[k])){const ref=st([...o['A:0'],...o['A2:0']]);v.medYuzde=+((v.med/ref.med-1)*100).toFixed(1);v.p95Yuzde=+((v.p95/ref.p95-1)*100).toFixed(1);}}
 for(const k of ['konvoy','sefer','rota','kor']){out[k]={};for(const d of all)for(const row of d.tur)for(const [arm,r] of Object.entries(row))(out[k][arm]||=[]).push(...r[k]);}
 console.log(JSON.stringify(out,null,1));process.exit(0);
}
const {runtime}=require('../../tests/helpers/runtime'),[,,CTL,CAND,SAVE,R,LIST]=process.argv,save=fs.readFileSync(SAVE,'utf8'),ARMS=LIST.split(',').map(x=>x.split(':'));
const mk=root=>{const h=runtime({root:path.resolve(root)});h.sb.S0=save;h.sb.__now=()=>Number(process.hrtime.bigint())/1e6;h.run(`var KUR=0;
 function yukle(n){if(deserialize(S0)!==true)throw Error('kayıt');G.autoSave=false;G.speed=0;KUR=0;if(!n)return;G.cfg.culture=true;const l=G.emps.filter(e=>!e.dead&&!e.wild&&!e.crisisSide),gz=Object.keys(PLANETS).find(t=>PLANETS[t].k==='gaz'),land=G.sys.filter(s=>l.some(e=>e.id===s.owner));
  for(let i=0;i<n;i++){const s=land[i%land.length],a=l.findIndex(x=>x.id===s.owner);let e=null,yak=1e18;for(let j=1;j<l.length;j++){const x=l[(a+j+i)%l.length];if(x.id===s.owner||cultureFirms(x).length>=60||x.war[s.owner]||Commerce.pairBlock(x,G.emps[s.owner],true)?.[0])continue;const p=Commerce.terminals(x).filter(t=>Commerce.port(x,t)).reduce((m,t)=>Math.min(m,dist(s,G.sys[t])),1e17);if(p<yak){yak=p;e=x;}}if(!e)continue;
   const p=JSON.parse(JSON.stringify(s.planets[0]||{}));for(const k of ['col','hab','owner','shattered','strategic'])delete p[k];s.planets.push({...p,t:gz,name:'Yük',i:s.planets.length});e.res.ene=Math.max(e.res.ene||0,500);
   const w={t:'sirket',u:cultureNo(e),s:s.id,b:s.planets.length-1,k:'maden',st:2,m:40,e:s.owner,r:20,left:1800,c:{min:200,ala:40}},v=(i%4)*28000;cultureOpAdd(e,w);if(v){w.k='maden4a';w.prod={stock:v,total:v};}KUR++;
   if(typeof cultureFirmSv==='function'){const t=Commerce.terminals(e).filter(t=>Commerce.port(e,t)).sort((a,b)=>dist(s,G.sys[a])-dist(s,G.sys[b])||a-b)[0];if(t!==undefined){const y=cultureFirmSv(w);w.k='maden4b';y.t=t;y.oto=1;y.z={u:cultureNo(e),e:s.owner,t,a:21,m:10,d:G.day,end:G.day+1800};}}}}
 function ay(){const o=[],m=Math.floor(G.day/30);do{const q=__now();G.day+=.5;dailyTick(.5);structTick(.5);colonyBuildTick(.5);autoExploreTick();if(Math.floor(G.day/30)>m)monthTick();o.push(__now()-q);}while(Math.floor(G.day/30)===m);return o;}`);
 h.run(fs.readFileSync(path.join(path.resolve(root),'research/mp6/mirror.js'),'utf8'));h.run('var RO=0;{const r=Commerce.route;Commerce.route=function(){RO++;return r.apply(this,arguments);};}');return h;};
const H={};for(const [k] of ARMS)H[k]||=mk(k==='B'?CAND:CTL);
const J=(h,x)=>JSON.parse(h.run('JSON.stringify('+x+')')),out={kayit:path.basename(SAVE),kurulan:{},uretim:{},tur:[]};
for(let r=0;r<+R;r++){const row={};for(let i=0;i<ARMS.length;i++){const a=ARMS[(i*(r%2?-1:1)+r+ARMS.length*99)%ARMS.length],h=H[a[0]],k=a.join(':');h.run('yukle('+a[1]+')');out.kurulan[k]=h.run('KUR');h.run('ay();RO=0');const q0=h.run('G.commerce?.nextConvoy||0');const o={ay:[],adim:[]};
  for(let m=0;m<2;m++){const l=J(h,'ay()');o.ay.push(l.reduce((x,y)=>x+y,0));o.adim.push(...l.slice(0,-1));}
  o.konvoy=[h.run('(G.commerce?.convoys||[]).filter(v=>v.firma&&!Commerce.terminal(v)).length'),h.run('(G.commerce?.convoys||[]).filter(v=>!v.firma&&!Commerce.terminal(v)).length')];o.sefer=[h.run('(G.commerce?.convoys||[]).filter(v=>v.firma&&v.id>='+q0+').length')];o.rota=[h.run('RO')];o.kor=[h.run('typeof cultureFirmCargoIssue==="function"&&cultureFirmCargoIssue(G.commerce)')];
  out.uretim[k]=h.run('G.emps.reduce((n,e)=>n+cultureFirms(e).filter(w=>w.prod?.last).length,0)');
  o.ayna=J(h,"(()=>{const o=[];updateVision();for(let i=0;i<10;i++){const q=__now();StarsMirror.build(1,{cosmeticSeed:1,log:[],news:[]});o.push(__now()-q);}return o.slice(2);})()");o.bayt=[h.run('serialize().length')];o.aynaBayt=[h.run("JSON.stringify(StarsMirror.build(1,{cosmeticSeed:1,log:[],news:[]})).length")];row[k]=o;}
 out.tur.push(row);process.stderr.write(r+1+' ');}
console.log(JSON.stringify(out));
