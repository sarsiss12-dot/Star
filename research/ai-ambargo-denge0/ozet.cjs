'use strict';
/* analiz.cjs çıktısından rapor tabloları (Markdown). node ozet.cjs <analiz.json> > tablolar.md */
const A=require(require('node:path').resolve(process.argv[2]));
const L=[],p=s=>L.push(s);
const q=(a,x)=>{if(!a.length)return '—';const s=a.slice().sort((m,n)=>m-n);return s[Math.min(s.length-1,Math.floor(x*(s.length-1)+.5))];};
const pc=(a,b)=>b?(100*a/b).toFixed(0)+'%':'—';
const per=(a,b)=>b?(1000*a/b).toFixed(1):'—';
const groups=[['ulu','K1'],['ulu','K0'],['s500','K1'],['s500','K0']];
const label=s=>s==='ulu'?'100 sistem / 9 AI (erken)':'500 sistem / 16 AI (orta)';
p('## T1 — Koşular\n');
p('| Kol | Boyut | Tohum | Ay | Kesim | AI (sonda, ayrılıkçı dahil) | Konsey ayı | Kriz ayı | Sonda savaş çifti | Teslim (tüm) | İlk karar | CPU s |');
p('|---|---|---|---|---|---|---|---|---|---|---|---|');
for(const r of A.runs)p(`| ${r.arm} | ${r.size} | ${r.seed} | ${r.months} | ${r.cut?r.cut.month+' ('+r.cut.why+')':'yok'} | ${r.aiCount} | ${r.council??'—'} | ${r.crisisFrom??'—'} | ${r.wars} | ${r.deliveries} | ${r.incidents.length} | ${Math.round(r.cpuMs/1000)} |`);
p('\nK0 ↔ K1 ilk ayrışma ayı (ay sonu Save8 SHA-256 veya RNG farkı; başlangıç Save8 aynı mı):\n');
p('| Boyut | Tohum | Başlangıç aynı | İlk farklı ay |');p('|---|---|---|---|');
for(const d of A.div)p(`| ${d.size} | ${d.seed} | ${d.startSame?'evet':'HAYIR'} | ${d.firstDiffMonth??'fark yok'} |`);
p('\n## T2 — Sıklık (dönem × kol; 5 tohum toplamı)\n');
p('Payda = embargoTick anındaki (çağrı öncesi) AI → temaslı devlet çifti-ayı, korunmamış (ittifak/vasallık/federasyon değil) ve o yönde açık ambargo yok. “İlk kez” = bu yönlü çiftin kampanyadaki ilk AI_INITIAL kararı; “yeniden” = aynı yönlü çiftin sonraki kararları (çoğu kriz kaldırmasından sonra).\n');
p('| Boyut | Kol | Ay aralığı | Uygun AI-çift-ay | Eşik altında | İlk karar (toplam) | ilk kez / yeniden | ‰ çift-ay | ≥1 ilk karar veren AI / AI | Misillemeye açık | Fiilî misilleme | Misillemeci kendi eşiğinin ÜSTÜNDE | …kaldırma eşiğinin (+18) üstünde | Aynı turda kalkan misilleme | Ters yön zaten AI_INITIAL ile açık | AI_LIFT | CRISIS_LIFT |');
p('|---|---|---|---|---|---|---|---|---|---|---|---|---|---|---|---|---|');
for(const [sz,arm] of groups){const rs=A.runs.filter(r=>r.size===sz&&r.arm===arm);if(!rs.length)continue;
 for(let w=0;w<2;w++){const S={},E={};let ai=0;for(const r of rs){const x=r.windows[w];for(const k in x.scan)S[k]=(S[k]||0)+(+x.scan[k]||0);for(const k in x.ev)E[k]=(E[k]||0)+(+x.ev[k]||0);ai+=r.aiCount;}
  const rng=rs[0].windows[w].range.join('–');
  p(`| ${sz} | ${arm} | ${rng} | ${S.elig} | ${S.below} | ${E.initial} | ${E.initialFirstPair} / ${E.reimpose} | ${per(E.initial,S.elig)} | ${E.actors} / ${ai} | ${E.retWould} | ${E.ret} (${pc(E.ret,E.retWould)}) | ${E.retTargetAboveOwn} (${pc(E.retTargetAboveOwn,E.ret)}) | ${E.retTargetAboveLift} (${pc(E.retTargetAboveLift,E.ret)}) | ${E.retSameTickLift} | ${E.independentSecond} | ${E.lifts} | ${E.crisisLifts} |`);}}
p('\n“≥1 ilk karar veren AI” dönem başına tohum toplamıdır (aynı AI iki tohumda iki kez sayılır); payda tohum başına sondaki AI sayısının toplamı.\n');
p('### T2b — Kriz dışı aylar (Hiçlik Sürüsü sahnede değil; kriz ayı ve sonraki ay hariç)\n');
p('| Boyut | Kol | Kriz dışı ay (tohum toplamı) | Uygun AI-çift-ay | Eşik altında | İlk karar | ilk kez / yeniden | ‰ çift-ay | Misillemeye açık / fiilî |');p('|---|---|---|---|---|---|---|---|---|');
for(const [sz,arm] of groups){const rs=A.runs.filter(r=>r.size===sz&&r.arm===arm);if(!rs.length)continue;const N={};for(const r of rs)for(const k in r.noCrisis)N[k]=(N[k]||0)+r.noCrisis[k];
 p(`| ${sz} | ${arm} | ${N.months} | ${N.elig} | ${N.below} | ${N.initial} | ${N.initialFirst} / ${N.reimpose} | ${per(N.initial,N.elig)} | ${N.retWould} / ${N.ret} |`);}
p('\n## T3 — Süreler (gün; kapanmış epizot; açık kalanlar sağ sansürlü ayrı)\n');
p('| Boyut | Kol | Tür | n | kapandı | 0 gün (aynı tur) | medyan | p90 | en çok | açık (sansürlü) | Bitiş sınıfları |');p('|---|---|---|---|---|---|---|---|---|---|---|');
for(const [sz,arm] of groups){const rs=A.runs.filter(r=>r.size===sz&&r.arm===arm);if(!rs.length)continue;
 for(const k of ['INI','RET']){const list=[],end={};let n=0,open=0,zero=0;for(const r of rs){const D=r.dur[k];if(!D)continue;list.push(...D.list);n+=D.n;open+=D.open;zero+=D.zero;for(const e in D.end)end[e]=(end[e]||0)+D.end[e];}
  p(`| ${sz} | ${arm} | ${k==='INI'?'İlk karar (AI_INITIAL)':'Misilleme'} | ${n} | ${list.length} | ${zero} | ${q(list,.5)} | ${q(list,.9)} | ${list.length?Math.max(...list):'—'} | ${open} | ${Object.entries(end).map(([a,b])=>a+' '+b).join(', ')} |`);}
 const both=[],bd=[0,0,0];for(const r of rs){both.push(...r.overlap.bothList);bd[0]+=r.overlap.bothDays;bd[1]+=r.overlap.asymDays;bd[2]+=r.overlap.anyDays;}
 p(`| ${sz} | ${arm} | İki yön birlikte açık (örtüşme) | ${both.length} | — | — | ${q(both,.5)} | ${q(both,.9)} | ${both.length?Math.max(...both):'—'} | — | ambargolu çift-günlerinin ${pc(bd[0],bd[2])}'i iki yönlü, ${pc(bd[1],bd[2])}'i tek yönlü (asimetri) |`);}
p('\n### T3b — Aynı yönlü çiftte yeniden ambargo döngüsü\n');
p('| Boyut | Kol | Yönlü çift (≥1 ilk karar) | ≥2 karar alan çift | çift başına en çok | Önceki epizot CRISIS_LIFT ile bitti (n; gün medyan / p90) | AI_LIFT ile bitti | Diğer |');p('|---|---|---|---|---|---|---|---|');
for(const [sz,arm] of groups){const rs=A.runs.filter(r=>r.size===sz&&r.arm===arm);if(!rs.length)continue;let op=0,mu=0,mx=0;const R={};
 for(const r of rs){op+=r.orderedPairs;mu+=r.pairsMulti;mx=Math.max(mx,r.maxPerPair);for(const k in r.reimpose)(R[k]||(R[k]=[])).push(r.reimpose[k]);}
 const f=k=>R[k]?R[k].reduce((s,x)=>s+x.n,0)+' ('+R[k].map(x=>x.gapMed).join('/')+' ; '+R[k].map(x=>x.gapP90).join('/')+')':'0';
 const other=Object.keys(R).filter(k=>!['CRISIS_LIFT','AI_LIFT'].includes(k)).map(k=>k+' '+R[k].reduce((s,x)=>s+x.n,0)).join(', ')||'0';
 p(`| ${sz} | ${arm} | ${op} | ${mu} | ${mx} | ${f('CRISIS_LIFT')} | ${f('AI_LIFT')} | ${other} |`);}
p('\nGün medyan / p90 tohum başına listelenir (tohumlar “/” ile).\n');
p('\n## T4 — İlk kararın bağlamı (olay başına; tüm koşular)\n');
p('| Boyut | Kol | İlk karar | hedef insan | savaşta | parya (taraf) | kaçakçılık | kriz | önceden zaten engelli | önce pakt (en az bir yön) | pakt kırıldı | geçerli izin (en az bir yön) | açık düzenli sözleşme | yolda konvoy | önceki 90 g gerçek teslim (iki yön) | “çalışan ticaret” |');
p('|---|---|---|---|---|---|---|---|---|---|---|---|---|---|---|---|');
for(const [sz,arm] of groups){const I=A.runs.filter(r=>r.size===sz&&r.arm===arm).flatMap(r=>r.incidents);if(!I.length)continue;const c=f=>I.filter(f).length;
 p(`| ${sz} | ${arm} | ${I.length} | ${c(x=>!x.aiB)} | ${c(x=>x.ctx.war)} | ${c(x=>x.ctx.parA||x.ctx.parB)} | ${c(x=>x.ctx.smug)} | ${c(x=>x.ctx.crisis)} | ${c(x=>x.ctx.blkBefore)} | ${c(x=>x.ctx.pactBefore)} | ${c(x=>x.pactBroken)} | ${c(x=>x.ctx.permit.some(v=>/gecerli|suresiz/.test(v)))} | ${c(x=>x.ctx.openMonthly.length)} | ${c(x=>x.ctx.convoys)} | ${c(x=>x.trade.preIn90+x.trade.preOut90>0)} | ${c(x=>x.trade.working)} |`);}
p('\n## T5 — Ambargocunun kendi ithalatı (yalnız “çalışan ticaret” olayları; GÖZLENEN teslim makbuzu, karşı-olgusal değil)\n');
p('Ön = olaydan önceki 90 gün hedeften ambargocuya teslim; Son = olaydan sonraki pencerede aynı yön; “tüm” = ambargocunun herkesten aldığı teslim sayısı (ikame). Sağ sansürlü pencere “s”.\n');
p('| Koşu | Ay | a→b (mizaç) | t(a→b) / t(b→a) | Ön 90 g: hedeften gelen (adet; mal) | ambargocudan giden | Son 30 / 90 / 180 g hedeften gelen | Son 90 g tüm ithalat (ön 90 g) | Ticaret çarpanı önce → +3 ay | dış bağlantı | lüks ithal (adet) | Pakt yeniden (gün) | İlk yeni teslim (gün) | İki yön temiz (ay) |');
p('|---|---|---|---|---|---|---|---|---|---|---|---|---|---|');
for(const r of A.runs)for(const x of r.incidents.filter(x=>x.trade.working)){const P=x.trade.post,f=h=>P[h].cens?'s':P[h].inN;
 p(`| ${r.arm} ${r.size}/${r.seed} | ${x.m} | ${x.a}→${x.b} (${x.pa}/${x.pb}) | ${x.ta} / ${x.tb} | ${x.trade.preIn90}; ${JSON.stringify(x.trade.preIn90Amt).replace(/"/g,'')} | ${x.trade.preOut90} | ${f(30)} / ${f(90)} / ${f(180)} | ${P[90].cens?'s':P[90].allInN} (${x.trade.allPre90}) | ${x.econ.mulBefore} → ${x.econ.mul3} | ${x.econ.forBefore} → ${x.econ.for3} | ${x.econ.luxBefore} → ${x.econ.lux3} | ${x.back.pactDay!==null?Math.round(x.back.pactDay-x.d):'yok'} | ${x.back.firstDelivery!==null?Math.round(x.back.firstDelivery-x.d):'yok'} | ${x.back.clearMonth!==null?x.back.clearMonth-x.m:'yok'} |`);}
p('\n## T6 — Pakt / izin geri dönüş sırası (paktı kıran ilk kararlar)\n');
p('| Boyut | Kol | Paktı kıran karar | İki yön temizlendi (gözlem içinde) | …temizlenmeden yeniden ambargo | Pakt yeniden kuruldu | pakt ≤ temizlik+90 g | İlk yeni gerçek teslim | Temizlikte izin kaydı geçerli | Temizlik ay farkı medyan / p90 | Pakt gün medyan | Teslim gün medyan | pakt notları (agreed / rejected / unavailable / player-pending) | pakt eksikken “trade-existing” ay |');
p('|---|---|---|---|---|---|---|---|---|---|---|---|---|---|');
for(const [sz,arm] of groups){const I=A.runs.filter(r=>r.size===sz&&r.arm===arm).flatMap(r=>r.incidents).filter(x=>x.pactBroken);if(!I.length)continue;
 const cl=I.filter(x=>x.back.clearMonth!==null),pact=I.filter(x=>x.back.pactDay!==null),del=I.filter(x=>x.back.firstDelivery!==null);
 const n=k=>I.reduce((s,x)=>s+(x.back.notes[k]||0),0);
 p(`| ${sz} | ${arm} | ${I.length} | ${cl.length} | ${I.filter(x=>x.back.reimposeDay!==null&&(x.back.clearMonth===null||x.back.reimposeDay<x.back.clearMonth*30)).length} | ${pact.length} | ${cl.filter(x=>x.back.pactDay!==null&&x.back.pactDay<=x.back.clearMonth*30+90).length} | ${del.length} | ${cl.filter(x=>x.back.permitAtClear&&x.back.permitAtClear.includes('gecerli')).length} | ${q(cl.map(x=>x.back.clearMonth-x.m),.5)} / ${q(cl.map(x=>x.back.clearMonth-x.m),.9)} | ${q(pact.map(x=>Math.round(x.back.pactDay-x.d)),.5)} | ${q(del.map(x=>Math.round(x.back.firstDelivery-x.d)),.5)} | ${n('trade-pact-agreed')} / ${n('trade-pact-rejected')} / ${n('trade-pact-unavailable')} / ${n('trade-pact-player-pending')} | ${n('trade-existing')} |`);}
p('\n## T7 — Hedefin güveni ve ilişki etkisi (ilk karar + misilleme)\n');
p('| Boyut | Kol | İlk karar (hedef AI) | Hedefin güven düşüşü medyan | hedefin rel düşüşü | Misilleme | misillemecinin güveni (misilleme anı) medyan | misillemecinin eşiği | ambargocunun rel düşüşü (misillemeden) medyan |');
p('|---|---|---|---|---|---|---|---|---|');
for(const [sz,arm] of groups){const I=A.runs.filter(r=>r.size===sz&&r.arm===arm).flatMap(r=>r.incidents).filter(x=>x.aiB);if(!I.length)continue;const R=I.filter(x=>x.ret);
 p(`| ${sz} | ${arm} | ${I.length} | ${q(I.map(x=>x.trustDropTarget),.5)} | ${q(I.map(x=>x.relDropTarget),.5)} | ${R.length} | ${q(R.map(x=>x.ret.tOwnAfter),.5)} | ${[...new Set(R.map(x=>x.ret.thOwn))].join('/')} | ${q(R.map(x=>x.ret.relDropActor),.5)} |`);}
process.stdout.write(L.join('\n')+'\n');
