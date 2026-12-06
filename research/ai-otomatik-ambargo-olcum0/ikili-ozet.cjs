'use strict';
/* ikili.cjs çıktısını Markdown tabloya çevirir (salt okuma). node ikili-ozet.cjs <ikili.json> [etiket] */
const r=require(require('node:path').resolve(process.argv[2])),tag=process.argv[3]||'';
const L=[];const p=s=>L.push(s);
p(`### İki devletli kontrol ${tag} — kök \`${r.root.split('/').pop()}\`, ${r.size}/${r.ai}, Node ${r.node}`);
for(const c of r.cases){
 if(!c.pair){p(`- tohum ${c.seed}: ${c.months} ayda uygun çift bulunamadı`);continue;}
 const {a,b,contract}=c.pair;
 p(`\n**Tohum ${c.seed}, ay ${c.month}** — başlatıcı a=${a}, hedef b=${b}, düzenli sözleşme #${contract} (${c.pair.legs.map(l=>l[0]+'→'+l[1]+' '+l[2]+' '+l[3]+'/'+l[4]+'g').join(', ')})\n`);
 p('| Senaryo | Olaylar (a,b çifti; ok=uygulandı) | t(a→b) / t(b→a) önce → sonra | rel(b→a) | pakt a,b sonra | ambargo a→b,b→a sonra | tradeBlocked | portRight a→b,b→a | izin kaydı (gün) | aylık kapı | tek sefer kapı |');
 p('|---|---|---|---|---|---|---|---|---|---|---|');
 for(const [n,s] of Object.entries(c.scen)){
  const ev=s.events.filter(e=>[a,b,0].includes(e.a)&&[a,b,0].includes(e.b)&&(e.a===a||e.b===a));
  const evs=ev.map(e=>`${e.cls}${e.ok?'':'✗'} ${e.a}→${e.b}${e.retWhy?' ('+e.retWhy+')':''}`).join('; ')||'— (karar yok)';
  const t=s.tick.state,bf=s.before.state;
  const ini=ev.find(e=>e.cls==='AI_INITIAL'&&e.b===b);
  const tt=ini?`${ini.pre.ta} / ${ini.pre.tb} → ${ini.post.ta} / ${ev.filter(e=>e.cls==='RETALIATION').at(-1)?.post.ta??ini.post.tb}`:`${bf.ta} / ${bf.tb}`;
  p(`| ${n} | ${evs} | ${tt} | ${bf.rb} → ${t.rb} | ${t.pactA},${t.pactB} | ${t.ea},${t.eb} | ${t.blk} | ${s.tick.portRightAB?1:0},${s.tick.portRightBA?1:0} | ${t.ptA??'yok'} / ${t.ptB??'yok'} | ${s.tick.pairGateMonthly||'açık'} | ${s.tick.pairGateOnce||'açık'} |`);
 }
 p('\nGeri dönüş zaman çizgisi (kaldırma anından sonra ay sonu: pakt a,b / ambargo a→b,b→a / sözleşme durumu / portRight a→b):\n');
 for(const [n,s] of Object.entries(c.scen)){if(!s.liftPost)continue;
  const lp=s.liftPost,pr=s.liftPre;
  const pact=s.log.pact.find(x=>[a,b].includes(x[1])&&[a,b].includes(x[2]));
  const del=s.log.fin.find(f=>f[6]==='delivered'&&f[7]===contract);
  const pactNotes=s.log.notes.filter(x=>/pact/.test(x[3])).map(x=>x[0]+':'+x[3]);
  const ex=s.log.notes.filter(x=>x[3]==='trade-existing').length;
  p(`- **${n}**: kaldırma öncesi ambargo ${pr.state.ea},${pr.state.eb} → sonrası ${lp.state.ea},${lp.state.eb}; tradeBlocked ${lp.state.blk}; portRight ${lp.portRightAB?1:0},${lp.portRightBA?1:0}; pakt ${lp.state.pactA},${lp.state.pactB}; aylık kapı “${lp.pairGateMonthly||'açık'}”, tek sefer kapı “${lp.pairGateOnce||'açık'}”.`);
  p(`  - pakt yeniden: ${pact?('gün '+pact[0]+' (kaldırmadan '+Math.round(pact[0]-s.day0)+' gün sonra; yol '+(s.log.notes.some(x=>x[0]===pact[0]&&x[3]==='trade-pact-agreed')?'Commerce AI ticaret turu':'aiTurn genel pakt teklifi')+')'):'24 ayda YOK'}; pakt notları ${pactNotes.join(', ')||'yok'}; pakt eksikken “trade-existing” (kapanmamış sözleşme pakt teklifini atlattı) ${ex} ay.`);
  p(`  - sözleşme #${contract} ilk tekil teslim: ${del?('gün '+del[0]+' (kaldırmadan '+Math.round(del[0]-s.day0)+' gün)'):'24 ayda YOK'}; aylar: ${s.months.map(x=>x.m+':'+x.state.pactA+x.state.pactB+'/'+x.state.ea+x.state.eb+'/'+(x.contract?x.contract.st:'-')+'/'+(x.portRightAB?1:0)).join(' ')}`);
 }
 const c1=c.scen['C1-ilk-karar-ve-misilleme'],c1b=c.scen['C1b-misilleme-kalici'];
 for(const [n,s] of [['C1',c1],['C1b',c1b]])if(s&&s.months)p(`- ${n} sonraki iki ay sözleşme/konvoy: ${s.months.map(x=>(x.contract?x.contract.st+' “'+x.contract.why+'”':'-')+' konvoy '+JSON.stringify(x.convoys)).join(' | ')}`);
}
process.stdout.write(L.join('\n')+'\n');
