'use strict';
/* TİCARET-ACİL-EKSİKLER.0 — CPU ölçümü için kayıt hazırlığı: Save8'e k adet Ticaret İstasyonu (built.tic_ist) ekler.
   node istasyon-ekle.cjs <kök> <girdi.sav.json> <k> <çıkış.sav.json>
   Seçim deterministik: sahipsiz ya da sahibinin kendi sistemi, yapısız, kolonisiz; sistem kimliği sırasıyla, sahipler canlı devletler arasında
   sırayla (sistemin sahibi varsa o devlet). Yalnız sys.built yazılır; başka alan / RNG değişmez. */
const fs=require('fs'),path=require('path');const {runtime}=require(path.resolve(__dirname,'../../tests/helpers/runtime'));
const [root,inp,k,out]=process.argv.slice(2);const h=runtime({root:path.resolve(root)});h.sb.S=fs.readFileSync(inp,'utf8');h.sb.K=+k;
if(!h.run('deserialize(S)'))throw Error('yükleme');
const n=h.run(`(()=>{const live=G.emps.filter(e=>!e.dead&&!e.wild&&!e.crisisSide);let n=0,i=0;
 for(const s of G.sys){if(n>=K)break;if(s.built&&Object.keys(s.built).length||s.planets.some(p=>p.col)||s.nest||s.cr>0)continue;
  const e=s.owner>=0?G.emps[s.owner]:live[i++%live.length];if(!e||e.dead)continue;s.built=s.built||{};s.built.tic_ist=e.id;n++;}return n;})()`);
fs.writeFileSync(out,h.run('serialize()'));console.log(path.basename(out),'istasyon',n);
