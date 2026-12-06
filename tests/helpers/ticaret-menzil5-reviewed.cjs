'use strict';
/* TİCARET-MENZİL-3TEN5E.0 koruma adaptörü (Claude).
   stripMenzil5(ad, kaynak): incelenmiş hunk'ları tam metinle geri alır → PR #96 (56a3805) baytları; özet denetlenir.
   Koruma zincirinin EN BAŞINDA çağrılır (perf1_equivalence: stripP60 önce bunu çağırır).
   keepMenzil5P1(ad, kaynak): PERF.1 eşdeğerlik kontrol kökü için "güncel oynanış eksi yalnız PERF.1" üretir:
   PERF.1 bloğundaki tek menzil satırı geçici geri alınır, stripReviewedP1 uygulanır, eski tradeLinks taramasına
   aynı TRADE_HOP_LIMIT sınırı tam metinle yeniden yazılır (kontrol ve aday aynı 5 sıçrama kuralıyla koşar). */
const assert=require('assert/strict'),crypto=require('crypto');
const reviewed=require('./ticaret-menzil5-reviewed.json');
const P1=require('./perf1-preservation');
const sha=s=>crypto.createHash('sha256').update(s).digest('hex');
function stripMenzil5(name,source){
 const r=reviewed[name];if(!r)return source;
 for(const h of r.hunks)assert.equal(source.split(h.after).length,2,name+' exact reviewed TİCARET-MENZİL-3TEN5E.0 hunk');
 for(const h of r.hunks)source=source.replace(h.after,()=>h.before);
 assert.equal(sha(source),r.beforeSha256,name+' exact source before the strategic pilot (TİCARET-MENZİL-3TEN5E.0 katmanı özeti, PR #96)');
 return source;
}
const BFS_NEW='    if (cur.d >= TRADE_HOP_LIMIT) continue;\n    for (const l of G.sys[cur.id].lanes){\n      if (vis.has(l)) continue;\n      vis.add(l);\n      ids.push(l); par.push(cur.i);';
const BFS_OLD='    if (cur.d >= 3) continue;\n    for (const l of G.sys[cur.id].lanes){\n      if (vis.has(l)) continue;\n      vis.add(l);\n      ids.push(l); par.push(cur.i);';
function keepMenzil5P1(name,source){
 if(name!=='economy.js')return P1.stripReviewedP1(name,source);
 assert.equal(source.split(BFS_NEW).length,2,'economy.js tek menzil5 PERF.1 tarama satırı');
 let out=P1.stripReviewedP1(name,source.replace(BFS_NEW,()=>BFS_OLD));
 assert.equal(out.split('if (cur.d >= 3)').length,2,'PERF.1 öncesi tradeLinks: tek 3 sıçrama koşulu');
 out=out.replace(/(\n\s*)if \(cur\.d >= 3\) continue;/,(m,ws)=>ws+'if (cur.d >= TRADE_HOP_LIMIT) continue;');
 assert.ok(!out.includes('cur.d >= 3')&&out.includes('const TRADE_HOP_LIMIT = 5;'),'kontrol kökü 5 sıçrama kuralını taşır');
 return out;
}
module.exports={stripMenzil5,keepMenzil5P1,reviewed};
