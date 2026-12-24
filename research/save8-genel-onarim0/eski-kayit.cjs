'use strict';
// SAVE8-GENEL-ONARIM.0 Kapı F (E4) — eski Save8 v8 kayıtları: yükle → kaydet1 → yükle → kaydet2, 30 gün devam; aday ve K0 aynı dosyada.
// node eski-kayit.cjs <adayKök> <K0kök> <çıkış.json> <dosya...>
// Ölçüt: yükleme başarısı iki kökte aynı; yükleme RNG'yi değiştirmez (rs); stok yüklemede değişmez (kaynak çoğaltma yok);
// kaydet2 = kaydet1 (normalize sonrası bayt kararlı); commerce / warLedger / world yüklemede aday = K0 (otoriter bölüm aynı);
// 30 gün sonra sonlu stok ve iki kökte aynı oyun günü; aday kaydet1 = dosya mı (bayt eşitliği bilgi amaçlı).
const fs=require('fs'),path=require('path'),zlib=require('zlib'),crypto=require('crypto');const {runtime}=require(path.resolve(__dirname,'../../tests/helpers/runtime'));
const [ca,k0,out,...files]=process.argv.slice(2);const sha=s=>crypto.createHash('sha256').update(s).digest('hex').slice(0,16);
const authorityOnly=process.env.ESKI_YETKI==='1';
const canonical=(value)=>{
  if(Array.isArray(value))return value.map(canonical);
  if(value===null||typeof value!=='object')return value;
  return Object.fromEntries(Object.keys(value).sort().map(key=>[key,canonical(value[key])]));
};
const canonicalJson=value=>JSON.stringify(canonical(value));
function authority(s){
  const rights=['war','ally','contact','passage','pact','embargo','visionFrom','shareVis','portTransit'];
  return Object.fromEntries([
    ...['commerce','warLedger','world','campaign','fl','nf'].map(key=>[key,s[key]]),
    ['rights',s.emps.map(e=>Object.fromEntries(rights.map(key=>[key,e[key]])))],
    ['ownership',s.sys.map(sys=>[sys.o,sys.p?.map(p=>p.o)])],
    ['charted',s.sys.map(sys=>[sys.se,sys.nc])]
  ]);
}
const HALF=`(function(){const m=Math.floor(G.day/30);G.day+=.5;dailyTick(.5);structTick(.5);colonyBuildTick(.5);autoExploreTick();if(Math.floor(G.day/30)>m)monthTick();})()`;
const read=f=>{const b=fs.readFileSync(f);let t=(f.endsWith('.gz')?zlib.gunzipSync(b):b).toString('utf8');return t;};
const rows=[];
for(const f of files){let raw;try{raw=read(f);}catch(e){continue;}let d;try{d=JSON.parse(raw);}catch(e){continue;}
  if(!d||d.v!==8||!Array.isArray(d.emps)||!Array.isArray(d.sys))continue;
  const row={file:path.relative(process.cwd(),f),day:d.day,sys:d.sys.length,emps:d.emps.length,mpVisible:Array.isArray(d.mpVisible)};
  const auth={};
  for(const [tag,root] of [['aday',ca],['k0',k0]]){const r={};try{
    const h=runtime({root:path.resolve(root)});h.sb.S=raw;r.load=h.run('deserialize(S)')===true;
    if(r.load){h.run('G.autoSave=false');r.rng=h.run('RND_STATE')===d.rs;
      r.stock=JSON.stringify(JSON.parse(h.run('JSON.stringify(G.emps.map(e=>e.res))')))===JSON.stringify(d.emps.map(e=>e.res));
      const s1=h.run('serialize()');
      if(authorityOnly){
        const parsed=JSON.parse(s1);
        auth[tag]=authority(parsed);
        const before=authority(d);
        r.changedFromInput=Object.keys(before).filter(key=>canonicalJson(before[key])!==canonicalJson(auth[tag][key]));
      }else{
        const h2=runtime({root:path.resolve(root)});h2.sb.S=s1;r.load2=h2.run('deserialize(S)')===true;const s2=h2.run('serialize()');
        r.sameFile=s1===raw;r.stable=s2===s1;const j=JSON.parse(s1);r.auth=sha(JSON.stringify([j.commerce,j.warLedger,j.world,j.campaign,j.fl,j.nf]));
        for(let i=0;i<60;i++)h.run(HALF);r.after=h.run('G.day');r.finite=h.run('G.emps.every(e=>e.dead||Object.values(e.res||{}).every(Number.isFinite))');
        r.end=sha(h.run('serialize()'))+':'+h.run('RND_STATE');
      }}
  }catch(e){r.error=String(e&&e.message||e).slice(0,200);}row[tag]=r;}
  if(authorityOnly){
    row.authDiff=auth.aday&&auth.k0?Object.keys(auth.aday).filter(key=>canonicalJson(auth.aday[key])!==canonicalJson(auth.k0[key])):null;
  }else row.authSame=row.aday.auth===row.k0.auth;
  row.loadSame=row.aday.load===row.k0.load;rows.push(row);
  console.log(JSON.stringify(row));}
fs.writeFileSync(out,JSON.stringify(rows,null,1)+'\n');
