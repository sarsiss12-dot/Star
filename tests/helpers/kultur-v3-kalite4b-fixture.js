'use strict';
/* KÜLTÜR-V3-KALİTE.4B — sevkiyat dünyası: E (0) sistem 0'da limanlı, A (1) sistem 3'ün sahibi; U = kurulu gaz devi şirketi. Devletler insan:
   zaman yalnız gerçek dailyTick (yarım gün) ve monthTick ile akar, sonuç AI kararına bağlı değildir. */
const {firma}=require('./kultur-v3-kalite3-fixture');
const LIB=`for(const e of G.emps)e.ai=false;for(const r of ['min','ala','ene','etk'])E.res[r]=5e4;
 function gec(n){const N=G.day+n;while(G.day<N-1e-9){const m=Math.floor(G.day/30);G.day+=.5;dailyTick(.5);structTick(.5);colonyBuildTick(.5);if(Math.floor(G.day/30)>m)monthTick();}}
 function ay(n=1){gec((Math.floor(G.day/30+1e-9)+n)*30-G.day);}
 function yuk(u=U,m=5,a=21,y=5,h=0,o=A){must('sirket_yukleme',u,h,m,a,y);const q=cultureOps(E,'sirket_yukleme').at(-1),r=cultureCommand(o,'yanit',[0,q.u,1]);if(!r.ok||cultureOps(E,'sirket_yukleme').some(x=>x.u===q.u))throw Error('yükleme imzası '+(r.why||r.text));return q.u;}
 function el(u=U){must('sirket_sevkiyat',u,0,0);}
 function sv(u=U){return fir(u).sv;}
 function yol(u=U){return G.commerce.convoys.filter(v=>v.firma&&v.firma[0]===u&&!Commerce.terminal(v));}
 /* korunum ve iki kaydın eşitliği */
 function kor(u=U){const w=fir(u),p=w.prod,s=w.sv||{},n=yol(u).reduce((n,v)=>n+cultureFirmUnits(v.amount),0);if(p.total!==p.stock+(s.r?.v||0)+(s.air||0)+(s.del||0)+(p.lost||0))throw Error('korunum '+JSON.stringify([p,s]));if(n!==(s.air||0))throw Error('yol '+n+' ≠ '+s.air);if(p.stock+(s.r?.v||0)>126000)throw Error('depo');const i=cultureEnvelopeIssue(JSON.parse(serialize()));if(i)throw Error(i);if(cultureFirmCargoIssue(G.commerce))throw Error('konvoy kaydı');return [p.stock,s.r?.v||0,s.air||0,s.del||0,p.lost||0];}
 function yukle(t){if(!deserialize(t))throw Error(JSON.stringify(saveLoadReject()));E=G.p;A=G.emps[1];C=G.emps[2];S3=G.sys[3];}`;
const sevk=(o={})=>{const h=firma();h.run('A.ai=C.ai=false;var U=kurulu();'+LIB+(o.ham?'':'ay('+(o.ay??3)+');'));return h;};
module.exports={sevk};
