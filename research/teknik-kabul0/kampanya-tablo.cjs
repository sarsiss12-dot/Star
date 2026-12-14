'use strict';
/* TEKNİK-KABUL.0 C — kampanya.cjs çıktılarından Markdown tabloları (madde 5–10, 14).
   node kampanya-tablo.cjs <dizin> <ad1> <ad2> ...   (ad = <dizin>/<ad>.json) */
const fs=require('node:fs'),path=require('node:path');
const [dir,...names]=process.argv.slice(2);
const L=n=>JSON.parse(fs.readFileSync(path.join(dir,n+'.json'),'utf8'));
const runs=names.map(n=>({n,r:L(n)}));
const last=r=>r.cps[r.cps.length-1];
const out=[];const t=(h,rows)=>{out.push('| '+h.join(' | ')+' |','|'+h.map(()=>'---').join('|')+'|');for(const r of rows)out.push('| '+r.join(' | ')+' |');out.push('');};
out.push('### Genel (son nokta)');
t(['kol','ay','canlı AI','ölü','koloni','gemi','savaş','eksi enerji','kriz','süre sn'],runs.map(({n,r})=>{const c=last(r);return [n,c.month,c.aiAlive,c.dead,c.colonies,c.ships,c.wars,c.negEne,c.crisis,r.sec??c.sec];}));
out.push('### Her 60 ay');
t(['kol','ay','canlı','koloni','gemi','savaş','min','ene','ala','yiy','gelir ene'],runs.flatMap(({n,r})=>r.cps.map(c=>[n,c.month,c.alive,c.colonies,c.ships,c.wars,Math.round(c.res.min),Math.round(c.res.ene),Math.round(c.res.ala),Math.round(c.res.yiy),Math.round(c.inc.ene)])));
out.push('### Altyapı (madde 9, 12)');
t(['kol','röle','kapı','sensör','dyson','platform','aiRelayPlan evet/yok','aiGatePlan evet/yok'],runs.map(({n,r})=>{const c=last(r),T=c.T;return [n,c.built.role,c.built.kapi,c.built.sensor,c.built.dyson,c.built.platform,(T.relay.evet||0)+'/'+(T.relay.yok||0),(T.gate.evet||0)+'/'+(T.gate.yok||0)];}));
out.push('### Terraform (madde 8)');
t(['kol','t_koloni','t_habitat','t_terra1','t_terra2','m_gaia','başlatma','seviye/iş/gaia','eleme nedenleri'],runs.map(({n,r})=>{const c=last(r),T=c.T;const why=Object.entries(T.terra).filter(([k])=>k!=='BAŞLADI').map(([k,v])=>k+' '+v).join(', ');return [n,c.techs.t_koloni,c.techs.t_habitat,c.techs.t_terra1,c.techs.t_terra2,c.techs.m_gaia,T.terra.BAŞLADI||0,c.terra.lvl+'/'+c.terra.jobs+'/'+c.terra.gaia,why];}));
out.push('### Normal ticaret hacmi (madde 7) — sözleşme bacakları ve yüklenen konvoylar');
t(['kol','sözl. bacak','en büyük','≥20','≥50','≥100','≥150','AI–AI','borsa','konvoy en büyük','konvoy ≥20/50/100/150'],runs.map(({n,r})=>{const T=last(r).T;const cb=T.cargoBins,b=T.ctrBins||{};return [n,T.ctrN??'—',T.ctrMax??'—',b.ge20??'—',b.ge50??'—',b.ge100??'—',b.ge150??'—',T.ctrAiAi??'—',T.ctrBorsa??'—',T.cargoMax,[cb.ge20,cb.ge50,cb.ge100,cb.ge150].join('/')];}));
out.push('### Özel materyal (madde 6) — son nokta: yatak / orbital tesis / koloni tesisi / stok / sahip');
const MK=['nul','aet','qcr','neu','nan','exp','bio'];
t(['kol',...MK,'stratejik sözl. bacak','yüklenen'],runs.map(({n,r})=>{const c=last(r),T=c.T;return [n,...MK.map(k=>{const m=c.mats[k]||{};return [m.dep,m.orb,m.col,Math.round(m.stock||0),m.owners].join('/');}),T.ctrStrat??'—',Math.round(T.stratLoaded||0)];}));
out.push('### Savunma ve uyarılar (madde 10, 14)');
t(['kol','savaş turu','savunmalı tur','savunmalı sistem','not toplam','not tekrar ≤30g','say','say tekrar ≤30g','not türleri'],runs.map(({n,r})=>{const T=last(r).T;const nt=Object.values(T.notes).reduce((s,v)=>s+v,0);return [n,T.battles,T.battlesDef,Object.keys(T.defSys).length,nt,T.noteDup30,T.say,T.sayDup30,Object.entries(T.notes).map(([k,v])=>k+' '+v).join(', ')];}));
console.log(out.join('\n'));
