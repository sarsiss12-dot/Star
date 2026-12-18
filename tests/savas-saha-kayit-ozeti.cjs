'use strict';
// Yerel kayıtlardan yalnız anonim sayaçlar, kimlikler ve SHA-256 üretir.
const assert=require('node:assert/strict'),fs=require('node:fs'),crypto=require('node:crypto');
const root=process.argv[2], {runtime}=require(root+'/tests/helpers/runtime');
const sha=s=>crypto.createHash('sha256').update(s).digest('hex');
for(const p of process.argv.slice(3)){
  const h=runtime({root}),raw=fs.readFileSync(p,'utf8'); h.sb.raw=raw;
  assert(h.run('deserialize(raw)'));
  const original=JSON.parse(raw),loaded=JSON.parse(h.run('serialize()'));
  const rawEvents=(original.events?.inbox||[]).reduce((a,n)=>{
    const key=(n.hidden?'hidden:':'')+n.kind;
    a[key]=(a[key]||0)+1;
    return a;
  },{});
  const rows=h.run(`JSON.stringify({
    day:G.day, systems:G.sys.length, fleets:G.fleets.length, startAI:G.cfg.aiCount,
    maxOwn:G.fleets.filter(f=>f.e===0).reduce((a,f)=>Math.max(a,f.ships.length),0),
    events:G.inbox.reduce((a,n)=>{let k=(n.hidden?'hidden:':'')+n.kind;a[k]=(a[k]||0)+1;return a},{}),
    gates:[1,3].map(id=>{const p=warDeclarationPreview(G.p,G.emps[id],'fetih');return {id,ok:p.ok,blockers:p.blockers}}),
    fronts:G.warLedger.fronts.filter(f=>f.id>=30&&f.id<=39).map(f=>({id:f.id,days:f.ended===null?null:+(f.ended-f.opened).toFixed(2),rounds:f.metrics.map(m=>m.rounds),loss:f.metrics.map(m=>m.shipsLost),end:f.endReason,ids:f.sides,roles:f.roles})),
    campaign30:warNewsReport(G.p,30)?.participants||[], rng:RND_STATE
  })`);
  console.log(JSON.stringify({sha:sha(raw),bytes:Buffer.byteLength(raw),rawEvents,...JSON.parse(rows),parts:Object.fromEntries(['rs','sys','emps','fl','warLedger','events'].map(k=>[k,sha(JSON.stringify(loaded[k])??'')]))}));
}
