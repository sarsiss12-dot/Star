'use strict';
/* dogal.cjs çıktılarının özeti: node ozet.cjs <dizin> [ayFiltresi] */
const fs=require('fs'),path=require('path'),[,,dir,ay]=process.argv,L=fs.readdirSync(dir).filter(f=>f.endsWith('.json')).map(f=>JSON.parse(fs.readFileSync(path.join(dir,f)))).filter(o=>!ay||o.ay===+ay);
const add=(m,k,n=1)=>{m[k]=(m[k]||0)+n;},sort=m=>Object.fromEntries(Object.entries(m).sort((a,b)=>b[1]-a[1])),med=a=>a.length?[...a].sort((x,y)=>x-y)[a.length>>1]:null;
const T={ilk:{},ikinci:{},cift:{},dugum:{},komut:{},yapi:{}};let dev=0,sag=0,harc=0,kazan=0,done=0,habitat=0,secmeyen=0;const ayl={};
for(const o of L){habitat+=o.habitat;for(const k in o.komut)add(T.komut,k,o.komut[k]);for(const k in o.yapi)add(T.yapi,k,o.yapi[k]);
 for(const d of o.devlet){dev++;if(!d.ol)sag++;if(!d.yol.length)secmeyen++;harc+=d.out;kazan+=d.in;done+=d.done.length;if(d.yol[0])add(T.ilk,d.yol[0]);if(d.yol[1])add(T.ikinci,d.yol[1]);add(T.cift,d.yol.join('+'));for(const [id,m] of d.done){add(T.dugum,id);(ayl[id]=ayl[id]||[]).push(m);}}}
console.log(JSON.stringify({kosu:L.length,devlet:dev,sag,secmeyen,kazanilan:kazan,harcanan:harc,oran:+(harc/kazan*100).toFixed(1),dugum:done,devletBasi:+(done/dev).toFixed(1),habitat}));
for(const k of ['ilk','ikinci','dugum','komut','yapi'])console.log(k,JSON.stringify(sort(T[k])));console.log('ayri cift',Object.keys(T.cift).length,'en sık',JSON.stringify(Object.entries(sort(T.cift)).slice(0,5)));
console.log('medyan ay',JSON.stringify(Object.fromEntries(Object.entries(ayl).map(([k,v])=>[k,med(v)]))));
for(const o of L)console.log([o.boy,o.ai,o.tohum,o.ay,o.kip,'konsey',o.konsey?o.konsey.ay+' '+o.konsey.kurucu+' '+(o.konsey.hak||'')+' üye '+o.konsey.uye:'-','borsa',o.borsa??'-','BB4',JSON.stringify(o.devlet.flatMap(d=>d.done.filter(x=>x[0]==='BB4').map(x=>d.id+'@'+x[1]))),'BB4 süren',o.devlet.filter(d=>d.sur.includes('BB4')).map(d=>d.id).join()||'-','portal',o.portal??'-','kayıt',o.kayit??'tamam',o.sn+' sn'].join(' '));
