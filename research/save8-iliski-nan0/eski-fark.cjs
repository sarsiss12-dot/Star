'use strict';
// node eski-fark.cjs <K0 kökü> <aday kökü> <eski-42.json> <çıktı.json>
// Yalnız eski kayıt taramasında farklı 30. gün SHA veren vakaları alan düzeyinde izler.
const fs=require('node:fs');
const path=require('node:path');
const zlib=require('node:zlib');
const {runtime}=require('../../tests/helpers/runtime');
const [k0,aday,source,out]=process.argv.slice(2);
const rows=JSON.parse(fs.readFileSync(source,'utf8')).filter(r=>r.k0.end!==r.aday.end);

function open(root, raw){
  const h=runtime({root:path.resolve(root)});
  h.sb.S=raw;
  if(h.run('deserialize(S)')!==true)throw new Error('Yükleme reddedildi');
  delete h.sb.S;
  h.run('G.autoSave=false');
  return h;
}
function step(h){
  h.run(`(() => {const m=Math.floor(G.day/30);G.day+=.5;dailyTick(.5);structTick(.5);
    colonyBuildTick(.5);autoExploreTick();if(Math.floor(G.day/30)>m)monthTick();})()`);
}
function compare(a,b){
  const groups={}, examples=[];
  function walk(x,y,p){
    if(x===y)return;
    if(x&&y&&typeof x==='object'&&typeof y==='object'&&Array.isArray(x)===Array.isArray(y)){
      for(const k of new Set([...Object.keys(x),...Object.keys(y)]))walk(x[k],y[k],`${p}.${k}`);
      return;
    }
    const key=p.replace(/\.\d+(?=\.|$)/g,'.#');
    groups[key]=(groups[key]||0)+1;
    if(examples.length<20)examples.push({path:p,k0:x??null,aday:y??null});
  }
  walk(JSON.parse(a),JSON.parse(b),'$');
  return {sameBytes:a===b,groups,examples};
}
const result=[];
for(const row of rows){
  const bytes=fs.readFileSync(row.file);
  const raw=(row.file.endsWith('.gz')?zlib.gunzipSync(bytes):bytes).toString('utf8');
  const states=[open(k0,raw),open(aday,raw)];
  const atLoad=compare(...states.map(h=>h.run('serialize()')));
  const samples=[];
  for(let i=0;i<60;i++){
    for(const h of states)step(h);
    const day=states[0].run('G.day');
    if(day%30===0||i===59)samples.push({day,rng:states.map(h=>h.run('RND_STATE')),
      ...compare(...states.map(h=>h.run('serialize()')))});
  }
  result.push({file:row.file,mpVisible:row.mpVisible,atLoad,samples});
}
fs.writeFileSync(out,JSON.stringify(result,null,2)+'\n');
