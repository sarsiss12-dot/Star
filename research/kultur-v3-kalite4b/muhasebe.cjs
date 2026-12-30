'use strict';
/* KALİTE.4B — ham muhasebe: gerçek dailyTick + monthTick ile 30 ay; üretim, rezerv, iptal, yükleme, teslim, konvoy kaybı, kapatma, donmuş depo tasfiyesi.
   Her satır bir ay sonu; birim 1/6.000 Mineral. toplam = depo + rezerv + yolda + teslim + kayıp her satırda denetlenir; defter olayları ayrıca yazılır. */
const {J}=require('../../tests/helpers/kultur-v3-fixture'),{sevk}=require('../../tests/helpers/kultur-v3-kalite4b-fixture');
const o=J(sevk({ham:true}),`(()=>{const S=[],L=[],mark=EconomyLedger.state().next;const say=(m,t)=>S.push([m,...kor(),fir(U).prod.total,E.res.min,t||'']);
 yuk();for(let m=1;m<=30;m++){let t='';
  if(m===6){el();ay();if(fir(U).prod.stock>=6000&&cultureCommand(E,'sirket_gonder',[U]).ok){const a=fir(U).prod.stock;cultureCommand(E,'sirket_sevk_iptal',[U]);t='rezerv ve iptal: depo '+a+' → '+fir(U).prod.stock;}must('sirket_sevkiyat',U,0,1);say(m,t);continue;}
  if(m===16){let n=0;while(!yol().length&&n++<120)gec(.5);if(yol().length){Commerce.finish(yol()[0],'destroyed','ölçüm: korsan');t='konvoy yok edildi';}}
  if(m===22){el();must('sirket_kapat',U);t='otomatik kapalı, şirket kapatıldı; depo donmuş';}
  if(m===26){must('sirket_sevkiyat',U,0,1);t='tasfiye: izin sürüyor, otomatik açıldı';}
  ay();say(m,t);}
 for(const t of EconomyLedger.view(E).events.filter(t=>t.id>=mark&&t.kind==='company'))L.push([Math.floor(t.day),t.label,t.changes,t.note]);
 return {S,L};})()`);
console.log('ay | depo | rezerv | yolda | teslim | kayıp | toplam | ana stok Mineral | olay');for(const r of o.S)console.log(r.map(x=>typeof x==='number'?+x.toFixed(3):x).join(' | '));
console.log('\nEkonomi Defteri (şirket olayları; gün · ad · ana stok farkı · not)');for(const r of o.L)console.log(r[0]+' · '+r[1]+' · '+JSON.stringify(r[2])+' · '+(r[3]||''));
