'use strict';
// node iliski-cpu.cjs <K0 kökü> <aday kökü> <çıktı.json>
// aiTurn'ın ilişki döngüsünü kaynak dosyadan alır. Oyun ve kayıt yazımı içermez.
const fs = require('node:fs');
const path = require('node:path');
const [control, candidate, out] = process.argv.slice(2);

function drift(root) {
  const ai = fs.readFileSync(path.join(root, 'ai.js'), 'utf8');
  const body = ai.match(/\/\* --- 8\. ilişki sürüklenmesi --- \*\/\s*([\s\S]*?)\n}\n\nfunction colonizeTargets/);
  if (!body) throw new Error('aiTurn ilişki döngüsü bulunamadı');
  return new Function('G', 'e', 'race', 'clamp', body[1]);
}

const clamp = (v, lo, hi) => v < lo ? lo : v > hi ? hi : v;
const iterations = 24000;
const samples = 12;
function one(tick, ai, birth) {
  const G = {emps: Array.from({length:ai + 3}, (_, id) => ({id, dead:id === 2}))};
  const pop = G.emps.slice(1, ai + 1).filter(e => !e.dead);
  for (const e of pop) {
    e.rel = Object.fromEntries(G.emps.map(o => [o.id, (e.id * 11 + o.id * 7) % 201 - 100]));
    e.war = Object.fromEntries(G.emps.map(o => [o.id, (e.id + o.id) % 7 === 0]));
  }
  const newcomer = pop.at(-1), target = G.emps.at(-1).id;
  const start = process.cpuUsage();
  for (let i = 0; i < iterations; i++) {
    if (birth) delete newcomer.rel[target];
    for (const e of pop) tick(G, e, {dip:e.id % 2}, clamp);
  }
  const {user, system} = process.cpuUsage(start);
  return {usPerMonth:(user + system) / iterations, relation:Number.isNaN(newcomer.rel[target]) ? 'NaN' : newcomer.rel[target]};
}

function run(A, B, ai, birth) {
  one(A, ai, birth);
  one(B, ai, birth);
  const left = [], right = [];
  for (let i = 0; i < samples; i++) {
    if (i % 2 === 0) {
      left.push(one(A, ai, birth));
      right.push(one(B, ai, birth));
    } else {
      right.push(one(B, ai, birth));
      left.push(one(A, ai, birth));
    }
  }
  function quantile(rows, p) {
    return rows.map(x => x.usPerMonth).sort((a,b) => a-b)[Math.round(p*(rows.length-1))];
  }
  function percentile(p) {
    const a=quantile(left,p), b=quantile(right,p);
    return {a,b,deltaPercent:(b/a-1)*100};
  }
  return {ai, birth, p50:percentile(.5), p95:percentile(.95), left, right};
}

const results = {iterations,samples,unit:'µs/sentetik ay',aa:[],ab:[]};
for (const ai of [9,16]) {
  for (const birth of [false,true]) {
    results.aa.push(run(drift(control),drift(control),ai,birth));
    results.ab.push(run(drift(control),drift(candidate),ai,birth));
  }
}
fs.writeFileSync(out, JSON.stringify(results, null, 2) + '\n');
