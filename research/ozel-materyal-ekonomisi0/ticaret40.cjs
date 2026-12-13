'use strict';
/* ÖZEL-MATERYAL-EKONOMİSİ.0 D (madde 40): kampanya son kaydında normal / özel ticaret biçimi (salt okunur).
   Konvoy geçmişi Commerce.historyLimit ile sınırlı → "son kayıttaki konvoylar" örneği. Sözleşme bacağı sefer miktarı,
   konvoy yük miktarı p50/p90/en büyük, durum (teslim / kayıp / yağma / yolda), AI–AI payı, borsa ilan / teklif sayısı,
   20 ve üstü (≥20) / ≥50 / ≥100 birimlik normal sefer sayısı.
   Kullanım: node ticaret40.cjs <kök> <kayıt.sav.gz> */
const fs=require('node:fs'),zlib=require('node:zlib'),path=require('node:path');
const {runtime}=require(path.resolve(__dirname,'../../tests/helpers/runtime'));
const [root,save]=process.argv.slice(2);
const h=runtime({root:path.resolve(root)});h.sb.raw=zlib.gunzipSync(fs.readFileSync(save)).toString();
if(!h.run('deserialize(raw)'))throw Error('kayıt açılmadı');
const out=JSON.parse(h.run(`JSON.stringify((()=>{const st=G.commerce||{contracts:[],convoys:[]};const S=r=>isStrategicResource(r);
 const q=(a,p)=>{if(!a.length)return 0;const s=a.slice().sort((x,y)=>x-y);return s[Math.min(s.length-1,Math.floor(p*(s.length-1)+.5))];};
 const d=a=>({n:a.length,p50:+q(a,.5).toFixed(2),p90:+q(a,.9).toFixed(2),max:+Math.max(0,...a).toFixed(2),ge20:a.filter(x=>x>=20).length,ge50:a.filter(x=>x>=50).length,ge100:a.filter(x=>x>=100).length});
 const aiai=v=>G.emps[v.e]?.ai&&G.emps[v.to]?.ai;
 const part=f=>{const cv=st.convoys.filter(v=>f(v.r));const status={};for(const v of cv)status[v.status]=(status[v.status]||0)+1;
  const legs=st.contracts.filter(c=>!Commerce.closed(c)).flatMap(c=>c.legs.filter(l=>f(l.r)).map(l=>l.v));
  return {convoyLoad:d(cv.map(v=>v.loaded)),convoyAiAi:cv.filter(aiai).length,delivered:cv.reduce((a,v)=>a+v.delivered,0),lost:cv.reduce((a,v)=>a+v.lost,0),status,activeLegPerTrip:d(legs)};};
 const b=G.market?.board;const bl=b?.list||[];
 return {day:G.day,historyLimit:Commerce.historyLimit,normal:part(r=>!S(r)),special:part(S),
  board:b?{open:bl.length,bids:bl.reduce((a,L)=>a+(L.bids?.length||0),0),special:bl.filter(L=>S(L.r)).length}:null,
  borsaKur:!!G.council?.laws?.borsaKur};})())`));
console.log(JSON.stringify(out,null,1));
