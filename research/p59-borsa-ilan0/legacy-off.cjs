'use strict';
// P59-BORSA-İLAN.0: tests/helpers/p59-legacy-instant.js listesindeki her eski paketi adaptörsüz
// (STARS_P59_LEGACY_OFF=1) ve adaptörlü koşar; adaptörsüz düşen her vakanın R1 kaynaklı olduğunu belgelemek için
// ilk FAIL satırlarını JSON'a yazar. Kullanım: node research/p59-borsa-ilan0/legacy-off.cjs <çıkış.json> [eşzamanlılık]
const {spawn}=require('child_process'),fs=require('fs'),path=require('path');
const root=path.resolve(__dirname,'../..');
const {LEGACY_INSTANT_SUITES,LEGACY_POLITICAL_SUITES}=require(path.join(root,'tests/helpers/p59-legacy-instant.js'));
const out=process.argv[2]||'legacy-off.json',par=+(process.argv[3]||4);
const jobs=[];for(const f of LEGACY_INSTANT_SUITES)for(const off of [true,false])jobs.push({f,off});
const res={};
function run(j){return new Promise(ok=>{const env={...process.env,...(j.off?{STARS_P59_LEGACY_OFF:'1'}:{})};
  const p=spawn(process.execPath,[path.join('tests',j.f)],{cwd:root,env});let s='';p.stdout.on('data',d=>s+=d);p.stderr.on('data',d=>s+=d);
  const t=setTimeout(()=>p.kill('SIGKILL'),600000);
  p.on('close',code=>{clearTimeout(t);const m=s.match(/GEÇEN:\s*(\d+)\s+KALAN:\s*(\d+)/g)||[];const last=m.at(-1)||'';
    const fails=s.split('\n').filter(l=>/^\s*(✗|FAIL)/.test(l)).map(l=>l.trim().slice(0,240));
    (res[j.f]=res[j.f]||{political:LEGACY_POLITICAL_SUITES.has(j.f)})[j.off?'off':'on']={code,summary:last,fails:fails.slice(0,12),failCount:fails.length};ok();});});}
(async()=>{const q=jobs.slice();await Promise.all(Array.from({length:par},async()=>{while(q.length)await run(q.shift());}));
  const rows=Object.keys(res).sort().map(f=>({f,...res[f]}));
  for(const r of rows){const offR1=r.off.fails.filter(l=>/Normal kaynak anlık|Aylık ödeme yalnız|anlık aktarılamaz/.test(l)).length;r.off.r1Mentions=offR1;}
  fs.writeFileSync(out,JSON.stringify(rows,null,1)+'\n');
  for(const r of rows)console.log(r.f.padEnd(44),'adaptörsüz',r.off.summary.padEnd(22),'adaptörlü',r.on.summary);})();
