'use strict';
/* ÖZEL-MATERYAL-EKONOMİSİ.0 D: kampanya.cjs JSON çıktılarından Markdown tablo. Kullanım: node ozet.cjs <json...> */
const fs=require('node:fs'),path=require('node:path');
const rows=process.argv.slice(2).map(f=>({f:path.basename(f,'.json'),j:JSON.parse(fs.readFileSync(f,'utf8'))}));
const out=['| Koşu | Ay | Üretilen tür (ilk gün) | Tesis | Proje (devlet:tür=adet) | Özel sözleşme imza / AI–AI / yükleme / teslim / birim / alıcı kullanımı / kayıp | Normal aktif sözleşme p50/p90/max | Aylık yüklenen normal p50/p90/max | ≥20 sözleşmeli ay | Save8 yükleme / RNG |',
 '|---|---|---|---|---|---|---|---|---|---|'];
for(const {f,j} of rows){const c=j.chain,t=j.trade;
 out.push(`| ${f} | ${Math.floor(j.elapsedDays/30)} | ${Object.entries(j.first).map(([k,v])=>k+' ('+v.day+')').join(', ')||'—'} | ${Object.keys(j.sites).length} | ${Object.entries(j.projects).map(([k,v])=>k+'='+v.n).join(', ')||'—'} | ${[c.signed,c.aiAi,c.loaded,c.delivered,Math.round(c.units*100)/100,c.used,c.lost].join(' / ')} | ${t.contracts.p50}/${t.contracts.p90}/${t.contracts.max} | ${t.loadedPerMonth.p50}/${t.loadedPerMonth.p90}/${t.loadedPerMonth.max} | ${t.atCap20} | ${j.loaded?'✓':'✗'} / ${j.rngAfterLoad?'✓':'✗'} |`);}
console.log(out.join('\n'));
