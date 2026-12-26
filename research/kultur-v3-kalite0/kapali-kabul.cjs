'use strict';
// node kapali-kabul.cjs <#134 kökü> <#138 kökü> <aday kökü> <Save8> [tur=2]
// Aynı kayıt, yarım günlük motor adımları ve sabit emirler. Gerçek tarayıcı ölçümü değildir.
const assert=require('node:assert/strict'),fs=require('node:fs'),path=require('node:path'),crypto=require('node:crypto');
const {spawnSync}=require('node:child_process'),{runtime}=require('../../tests/helpers/runtime');
const hash=s=>crypto.createHash('sha256').update(s).digest('hex');
const frame=process.env.KALITE_ESKI_ADIM!=='1';
const STEP=`function ay(){
 const m=Math.floor(G.day/30);
 do{G.day+=.5;dailyTick(.5);structTick(.5);colonyBuildTick(.5);
 ${frame?'autoExploreTick();':''}
 if(Math.floor(G.day/30)>m)monthTick();}while(Math.floor(G.day/30)===m);
 }`;
function worker(root,file,n,months){
 const h=runtime({root:path.resolve(root),processGlobal:true});
 const raw=fs.readFileSync(file,'utf8');globalThis.__save=raw;
 h.run(STEP+`function loadK(){if(!deserialize(__save))throw Error(JSON.stringify(saveLoadReject()));
  G.autoSave=false;G.speed=0;}loadK();`);
 const shape=JSON.parse(h.run('JSON.stringify([G.sys.length,G.day,!!G.cfg.culture])'));
 const start=hash(h.run('serialize()'));h.run('ay()');
 const samples=[];
 for(let i=0;i<n;i++){
  h.run('loadK()');
  const cpu=process.cpuUsage(),t=process.hrtime.bigint();h.run('ay()');
  const usage=process.cpuUsage(cpu);samples.push({cpuMs:(usage.user+usage.system)/1000,wallMs:Number(process.hrtime.bigint()-t)/1e6});
 }
 const after=[{sha:hash(h.run('serialize()')),rng:h.run('RND_STATE')}];
 for(let i=1;i<months;i++){h.run('ay()');after.push({sha:hash(h.run('serialize()')),rng:h.run('RND_STATE')});}
 return {frame,shape,start,samples,after};
}
if(process.argv[2]==='worker'){
 console.log(JSON.stringify(worker(process.argv[3],process.argv[4],+process.argv[5],+(process.argv[6]||3))));
}else{
 const [pre,base,here,file,n='2']=process.argv.slice(2);
 const order=['A','B','B','A','A2','A','B','A2','A2','B','A','A2'];
 const roots={A:base,A2:base,B:here},arms={A:[],A2:[],B:[]};
 function exec(root,samples,months){
  const r=spawnSync(process.execPath,[__filename,'worker',root,file,samples,months],{encoding:'utf8'});
  if(r.status!==0)throw Error(r.stderr+r.stdout);
  return JSON.parse(r.stdout);
 }
 const earlier=exec(pre,1,3),reference=exec(base,1,3);
 for(const label of order){
  const r=exec(roots[label],+n,label==='B'&&!arms.B.length?3:1);arms[label].push(r);
  assert.deepEqual(r.shape,reference.shape);assert.equal(r.shape[2],false);
  assert.deepEqual(r.after,reference.after.slice(0,r.after.length),label+' / #138');assert.equal(r.start,reference.start,label+' / başlangıç');
  process.stderr.write(label+' '+JSON.stringify(r.samples)+'\n');
 }
 function stats(l){
  const s=l.flatMap(r=>r.samples).map(v=>v.cpuMs).sort((a,b)=>a-b);
  const q=p=>{const i=(s.length-1)*p,j=Math.floor(i);return s[j]+(s[Math.ceil(i)]-s[j])*(i-j);};
  return {p50:q(.5),p95:q(.95),n:s.length};
 }
 const times=Object.fromEntries(Object.entries(arms).map(([k,l])=>[k,stats(l)]));
 const result={frame,fixture:{sha256:hash(fs.readFileSync(file)),shape:reference.shape},order,earlier,reference,arms,times,
  equal134:earlier.start===reference.start&&JSON.stringify(earlier.after)===JSON.stringify(reference.after),
  p95DeltaAA:100*(times.A2.p95/times.A.p95-1),p95DeltaAB:100*(times.B.p95/times.A.p95-1)};
 console.log(JSON.stringify(result,null,2));
}
