'use strict';
// Genesis'ten kesintisiz N. Ayrı VM'lerde aynı anın R / R2 devamı.
// node nr-dogal.cjs <kök> <tohum> <boyut> <ai> <ay,ay,...> <çıktı.json>
// OFSET: ay kontrolünden sonraki gün (varsayılan 15.5). UFUK: kayıttan sonraki gün (60).
// KILIT_ADIM=1: ilk ayrışmayı her yarım günde gözle, saklanmayan görüş farkını da yaz.
const fs=require('node:fs');
const {createHash}=require('node:crypto');
const {runtime}=require('../../tests/helpers/runtime');
const [root,seed,size,ai,monthsArg,out]=process.argv.slice(2);
const offset=Number(process.env.OFSET??15.5),horizon=Number(process.env.UFUK??60);
const dense=process.env.KILIT_ADIM==='1';
const checkpoints=monthsArg.split(',').map(Number);
const sha=value=>createHash('sha256').update(value).digest('hex');
const advance=`
function advanceTo(day){
  while(G.day<day){
    const month=Math.floor(G.day/30);
    G.day+=.5;dailyTick(.5);structTick(.5);colonyBuildTick(.5);autoExploreTick();
    if(Math.floor(G.day/30)>month)monthTick();
  }
}
`;
function context(raw){
  const h=runtime({root});
  h.run(advance);
  if(raw===undefined){
    h.run(`resetSetupNaming();setupGame({...CFG,seed:${Number(seed)},size:${JSON.stringify(size)},aiCount:${Number(ai)}});`);
  }else{
    h.sb.source=raw;
    if(!h.run('deserialize(source)'))throw Error('Save8 yüklenemedi');
    delete h.sb.source;
  }
  h.run('G.autoSave=false;');
  return h;
}
function snapshot(h,raw=h.run('serialize()')){
  const state=JSON.parse(raw);
  const unrecorded=JSON.parse(h.run(`JSON.stringify({
    reach:G.sys.map(s=>s._reach??null),
    vis:[...(G.vis||[])].sort((a,b)=>a-b),
    svis:[...(G._sensorVision||[])].sort(([a],[b])=>a-b).map(([id,systems])=>[id,[...systems].sort((a,b)=>a-b)])
  })`));
  return {
    state,sha256:sha(raw),rng:state.rs,reach:unrecorded.reach,vis:unrecorded.vis,svis:unrecorded.svis,
    fronts:state.warLedger?.fronts?.length??0,fleets:state.fl.length,
    energy:state.emps.map(e=>e.res.ene),influence:state.emps.map(e=>e.res.etk)
  };
}
const eq=(a,b)=>JSON.stringify(a)===JSON.stringify(b);
function differences(a,b){
  const fields={},examples=[];
  function visit(x,y,path){
    if(x===y)return;
    if(x&&y&&typeof x==='object'&&typeof y==='object'&&Array.isArray(x)===Array.isArray(y)){
      for(const key of new Set([...Object.keys(x),...Object.keys(y)]))visit(x[key],y[key],`${path}.${key}`);
      return;
    }
    const group=path.replace(/\.\d+(?=\.|$)/g,'.#');
    fields[group]=(fields[group]||0)+1;
    if(examples.length<15)examples.push([path,[x,y].map(v=>JSON.stringify(v)?.slice(0,120))]);
  }
  visit(a,b,'$');
  return {fields,examples};
}
const delta=(a,b)=>({
  save:a.sha256===b.sha256,rng:a.rng===b.rng,
  reach:a.reach.reduce((n,x,i)=>n+Number(x!==b.reach[i]),0),vis:eq(a.vis,b.vis),svis:eq(a.svis,b.svis),
  fronts:a.fronts===b.fronts,fleets:a.fleets===b.fleets,
  energy:eq(a.energy,b.energy),influence:eq(a.influence,b.influence)
});
const N=context();
const result={seed:Number(seed),size,ai:Number(ai),offset,horizon,dense,checkpoints:[],systems:N.run('G.sys.length')};
for(const month of checkpoints){
  const day=month*30+offset;
  if(N.run('G.day')>day)throw Error('Önceki ölçüm ufku sonraki kayıt anını geçiyor');
  N.run(`advanceTo(${day})`);
  const raw=N.run('serialize()'),R=context(raw),R2=context(R.run('serialize()'));
  const targets=dense?Array.from({length:Math.floor(horizon*2)+1},(_,i)=>day+i*.5):
    [...new Set([day,day+.5,(Math.floor(day/30)+1)*30,day+30,day+horizon])].filter(x=>x<=day+horizon).sort((a,b)=>a-b);
  const samples=[];
  for(const d of targets){
    for(const h of [N,R,R2])h.run(`advanceTo(${d})`);
    const [n,r,r2]=[N,R,R2].map(h=>snapshot(h));
    const sample={day:d,N:n.sha256,R:r.sha256,R2:r2.sha256,rng:[n.rng,r.rng,r2.rng],NR:delta(n,r),NR2:delta(n,r2),RR2:delta(r,r2)};
    if(dense&&!sample.NR.vis)sample.visionNR={onlyN:n.vis.filter(x=>!r.vis.includes(x)),onlyR:r.vis.filter(x=>!n.vis.includes(x))};
    if(n.sha256!==r.sha256)sample.diffNR=differences(n.state,r.state);
    if(n.sha256!==r2.sha256&&r.sha256!==r2.sha256)sample.diffNR2=differences(n.state,r2.state);
    samples.push(sample);
  }
  result.checkpoints.push({month,day,samples});
  fs.writeFileSync(out,JSON.stringify(result,null,2)+'\n');
  const first=samples.find(s=>!s.NR.save||!s.NR.rng||!s.NR2.save||!s.NR2.rng);
  console.log(JSON.stringify({seed:Number(seed),size,month,day,first:first?.day??null,load:samples[0].NR,last:samples.at(-1).NR}));
}
