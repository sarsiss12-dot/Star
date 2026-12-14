'use strict';/* ÇIKARIM-TERRAFORM.0 C17: olgun kayıtlarda Sensör Dizisi envanteri (salt okuma). Her sensör: sistem sahibi, kurucu, kurucunun
   kendi sistemi mi (orada görüş zaten var, ikmal zaten var → yapının hiçbir işlevi yok), sahipsiz mi (yalnız ileri ikmal), yabancı mı
   (C16 öncesi sızıntı). Ayrıca aynı sistemde karakol dışı başka yapı seçeneği kalmış mı (AI'nın son yedek seçimi mi).
   node sensor-envanter.cjs <kök> <kayıt...> */
const fs=require('fs'),path=require('path'),zlib=require('zlib'),{runtime}=require(path.resolve(__dirname,'../../tests/helpers/runtime'));
const [root,...files]=process.argv.slice(2);const out=[];
for(const f of files){const h=runtime({root:path.resolve(root)});const b=fs.readFileSync(f);h.sb.S=f.endsWith('.gz')?zlib.gunzipSync(b).toString('utf8'):b.toString('utf8');
 if(!h.run('deserialize(S)'))throw Error('yükleme '+f);
 const r=JSON.parse(h.run(`JSON.stringify((()=>{const rows=[];for(const s of G.sys){if(!s.built||s.built.sensor===undefined)continue;const b=s.built.sensor,e=G.emps[b];
  const kind=s.owner===b?'kendi':s.owner<0?'sahipsiz':'yabanci';const vis=e&&!e.dead?nativeSensorVision(e).has(s.id):null;
  const others=Object.keys(s.built).filter(k=>k!=='sensor');rows.push({sys:s.id,owner:s.owner,builder:b,ai:!!e?.ai,kind,visibleWithout:vis,others});}
  const by={};for(const r of rows)by[r.kind]=(by[r.kind]||0)+1;const per={};for(const r of rows)per[r.builder]=(per[r.builder]||0)+1;
  const done=(G.construction?.history||[]).filter(t=>t.key==='sensor').length;
  return {month:Math.floor(G.day/30),n:rows.length,by,perBuilder:per,historySensor:done,rows};})())`));
 out.push({file:path.basename(f),...r});console.log(JSON.stringify({file:path.basename(f),month:r.month,n:r.n,by:r.by,perBuilder:r.perBuilder,visibleOwnKind:r.rows.filter(x=>x.kind==='kendi').every(x=>x.visibleWithout)}));}
if(process.env.OUT)fs.writeFileSync(process.env.OUT,JSON.stringify(out,null,1));
