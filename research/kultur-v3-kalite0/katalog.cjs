'use strict';
// Katalog, gerçek komut tablosu ve UI'nın gösterdiği çalışma zamanı tanımları.
const {runtime}=require('../../tests/helpers/runtime');
const h=runtime();
const rows=JSON.parse(h.run(`JSON.stringify(CULTURE_NODES.map(n=>({
 id:n.id, n:n.n, tree:n.tree, spec:n.spec, kind:n.kind, k:n.k, ay:n.ay, req:n.req,
 runtime:CULTURE_LIVE[n.id]||null, lock:CULTURE_LOCKED[n.id]||null,
 strategic:CULTURE_STRATEGIC.includes(n.id), specSheet:n.d,
 commands:Object.entries(CULTURE_OPS).filter(([,o])=>o.node===n.id).map(([key])=>key),
 ships:Object.entries(SHIPS).filter(([,s])=>s.culture===n.id).map(([id,s])=>[id,s.cost,s.days,s.up]),
 structures:Object.entries(STRUCTS).filter(([,s])=>s.culture===n.id).map(([id,s])=>[id,s.cost,s.days,s.up])
})))`));
if(rows.length!==77||rows.filter(r=>r.runtime).length!==61)throw Error('Katalog değişti');
console.log(JSON.stringify(rows,null,2));
