'use strict';
/* KALİTE.3 maliyet: node perf.cjs <kontrol #150> <aday> <kayıt.save> [tur=6]
   A ve A2 aynı #150 kökü (gürültü), B aday; aynı süreç, sıra her turda döner. Şirket sayıları (0 / 20 / 200) SENTETİK yük fikstürüdür:
   imza ve üretim yok, kurulmuş kayıtlar doğrudan yazılır; doğal oyunda bu yoğunluk gözlenmedi. ay = 30 günlük gerçek motor adımı, gun = dailyTick örnekleri, ayna = tek oyuncu aynası. */
const path=require('path'),fs=require('fs'),{runtime}=require('../../tests/helpers/runtime');
const [,,CTL,CAND,SAVE,R=6]=process.argv,save=fs.readFileSync(SAVE,'utf8');
const mk=root=>{const h=runtime({root:path.resolve(root)});h.sb.S0=save;h.sb.__now=()=>Number(process.hrtime.bigint())/1e6;h.run(`var KUR=0;
 function yukle(n){if(deserialize(S0)!==true)throw Error('kayıt');G.autoSave=false;G.speed=0;KUR=0;if(!n)return;G.cfg.culture=true;const l=G.emps.filter(e=>!e.dead&&!e.wild&&!e.crisisSide),gz=Object.keys(PLANETS).find(t=>PLANETS[t].k==='gaz');
  for(const s of G.sys){if(KUR>=n)break;if(s.owner<0||!l.some(e=>e.id===s.owner))continue;const e=l[(l.findIndex(x=>x.id===s.owner)+1+KUR%(l.length-1))%l.length];if(cultureFirms(e).length>=60)continue;
   const p=JSON.parse(JSON.stringify(s.planets[0]||{}));delete p.col;delete p.owner;s.planets.push({...p,t:gz,name:'Yük',i:s.planets.length});const C=cultureState(e);(C.ops||=[]).push({t:'sirket',u:cultureNo(),s:s.id,b:s.planets.length-1,k:'maden',st:2,m:40,e:s.owner,r:20,left:1800,rev:0,c:{min:200,ala:40}});KUR++;}}
 function ay(){const o=[],m=Math.floor(G.day/30);do{const q=__now();G.day+=.5;dailyTick(.5);structTick(.5);colonyBuildTick(.5);autoExploreTick();if(Math.floor(G.day/30)>m)monthTick();o.push(__now()-q);}while(Math.floor(G.day/30)===m);return o;}`);
 h.run(fs.readFileSync(path.join(root,'research/mp6/mirror.js'),'utf8'));return h;};
const st=a=>{const s=a.slice().sort((x,y)=>x-y);return {n:s.length,med:+s[s.length>>1].toFixed(3),p95:+s[Math.min(s.length-1,Math.floor(s.length*.95))].toFixed(3)};};
const H={A:mk(CTL),A2:mk(CTL),B:mk(CAND)},J=(h,x)=>JSON.parse(h.run('JSON.stringify('+x+')')),K={ay:{},adim:{},ayna:{}},kur={};
const ARMS=[['A',0],['A2',0],['B',0],['B',20],['B',200]];
for(let r=0;r<+R;r++)for(let i=0;i<ARMS.length;i++){const a=ARMS[(i*(r%2?-1:1)+r+ARMS.length*9)%ARMS.length],h=H[a[0]],k=a.join('/');h.run('yukle('+a[1]+')');kur[k]=h.run('KUR');h.run('ay()');for(let m=0;m<2;m++){const l=J(h,'ay()');(K.ay[k]||=[]).push(l.reduce((x,y)=>x+y,0));(K.adim[k]||=[]).push(...l);}
 const l=J(h,"(()=>{const o=[];updateVision();for(let i=0;i<12;i++){const q=__now();StarsMirror.build(1,{cosmeticSeed:1,log:[],news:[]});o.push(__now()-q);}return o;})()");(K.ayna[k]||=[]).push(...l.slice(2));}
const out={kayit:path.basename(SAVE),kurulan:kur};for(const k in K)out[k+'Ms']=Object.fromEntries(Object.entries(K[k]).map(([x,v])=>[x,st(v)]));
const y=(k,x,t,m)=>+((out[k+'Ms'][x][m]/((out[k+'Ms']['A/0'][m]+out[k+'Ms']['A2/0'][m])/2)-1)*100).toFixed(1);out.yuzde={};for(const k of ['ay','adim','ayna'])out.yuzde[k]=Object.fromEntries(['A2/0','B/0','B/20','B/200'].map(x=>[x,{med:y(k,x,0,'med'),p95:y(k,x,0,'p95')}]));
console.log(JSON.stringify(out,null,1));
