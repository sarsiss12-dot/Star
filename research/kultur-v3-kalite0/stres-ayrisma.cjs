'use strict';
// node stres-ayrisma.cjs <runtime kökü> <stres Save8> [frame|eski]
const fs=require('node:fs'),path=require('node:path'),crypto=require('node:crypto');
const {runtime}=require('../../tests/helpers/runtime');
const [root,file,mode='frame']=process.argv.slice(2),h=runtime({root:path.resolve(root),processGlobal:true});
globalThis.checkpoint=fs.readFileSync(file,'utf8');
h.run(`function kayitYukle(s){if(!deserialize(s))throw Error(JSON.stringify(saveLoadReject()));G.autoSave=false;G.speed=0;}
 function ilerle(n){for(let i=0;i<n*2;i++){
  const m=Math.floor(G.day/30);G.day+=.5;dailyTick(.5);structTick(.5);colonyBuildTick(.5);
  ${mode==='frame'?'autoExploreTick();':''}
  if(Math.floor(G.day/30)>m)monthTick();
 }}
 kayitYukle(checkpoint);ilerle(15);`);
const digest=s=>crypto.createHash('sha256').update(s).digest('hex');
function compare(a,b,location,out){
 if(Object.is(a,b)||out.length>=16)return;
 if(a&&b&&typeof a==='object'&&typeof b==='object'&&Array.isArray(a)===Array.isArray(b)){
  for(const k of new Set([...Object.keys(a),...Object.keys(b)]))compare(a[k],b[k],location+'/'+k,out);
 }else out.push({path:location,from:a===undefined?'(yok)':typeof a==='object'&&a!==null?'(nesne)':a,to:b===undefined?'(yok)':typeof b==='object'&&b!==null?'(nesne)':b});
}
function diff(a,b){
 const out=[];compare(JSON.parse(a),JSON.parse(b),'',out);
 return {same:a===b,hashes:[digest(a),digest(b)],first:out};
}
const middle=h.run('serialize()');
globalThis.checkpoint=middle;
const before=h.run('RND_STATE'),n=h.run('ilerle(15);serialize()'),after=h.run('RND_STATE');
const r0=h.run('kayitYukle(checkpoint);serialize()'),restored=h.run('RND_STATE');
const r=h.run('ilerle(15);serialize()'),afterR=h.run('RND_STATE');
globalThis.checkpoint=r;
const r2=h.run('kayitYukle(checkpoint);serialize()'),afterR2=h.run('RND_STATE');
process.stdout.write(JSON.stringify({mode,atLoad:diff(middle,r0),after15:diff(n,r),secondLoad:diff(r,r2),rng:{before,restored,after,afterR,afterR2}},null,2)+'\n');
