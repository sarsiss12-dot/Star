'use strict';
/* KALİTE.4A: yalnız şirket / kültür günlük adımının süresi. node yalitim.cjs <kontrol> <aday> <kayıt> <şirket>
   Dünyanın geri kalanı donuktur (cultureTick tek başına çağrılır); böylece iki sürümün AI kararlarının ayrışması ölçüme girmez. */
const fs=require('fs'),path=require('path'),{runtime}=require('../../tests/helpers/runtime'),[,,CTL,CAND,SAVE,N]=process.argv;
const src=fs.readFileSync(path.join(__dirname,'perf.cjs'),'utf8').match(/h\.run\(`(var KUR[\s\S]*?)`\);/)[1],H={};
for(const [k,root] of [['A',CTL],['B',CAND]]){const h=H[k]=runtime({root:path.resolve(root)});h.sb.S0=fs.readFileSync(SAVE,'utf8');h.sb.__now=()=>Number(process.hrtime.bigint())/1e6;h.run(src);h.run('yukle('+N+')');
 h.run(`function yalnizGun(n){const o=[];for(let i=0;i<n;i++){const q=__now();G.day+=.5;cultureTick(.5);o.push(__now()-q);if(i%30===29)for(const e of G.emps)for(const w of cultureFirms(e))if(w.prod)w.prod.stock=0,delete w.prod.last,delete w.prod.total;}return o;}`);h.run('yalnizGun(40)');}
const st=a=>{a.sort((x,y)=>x-y);const q=p=>+a[Math.ceil(p*a.length)-1].toFixed(3);return {n:a.length,med:q(.5),p95:q(.95),max:q(1)};},S={A:[],A2:[],B:[]};
for(let r=0;r<8;r++)for(const k of r%2?['B','A','A2']:['A','B','A2'])S[k].push(...JSON.parse(H[k[0]].run('JSON.stringify(yalnizGun(40))')));
console.log(JSON.stringify({kayit:path.basename(SAVE),kurulan:H.B.run('KUR'),birim:'ms / yarım gün, yalnız cultureTick',...Object.fromEntries(Object.entries(S).map(([k,a])=>[k,st(a)]))}));
