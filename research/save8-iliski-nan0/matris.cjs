'use strict';
// node matris.cjs <PR107 e2 dizini> <aday ek doğal koşuları> > matris.json
const fs = require('node:fs');
const path = require('node:path');
const [archive, candidate] = process.argv.slice(2);
const read = (dir, name) => JSON.parse(fs.readFileSync(path.join(dir, name + '.json'), 'utf8'));
const rows = [];
for (const name of ['ulu-42','ulu-123','s500-42','s500-123']) {
  const k0 = read(archive, name);
  const aday = read(candidate, name);
  if (aday.checkpoints.length !== 5) throw new Error(`Eksik aday koşusu: ${name}`);
  for (const c of aday.checkpoints) {
    const prior = k0.checkpoints.find(row => row.month === c.month);
    const samples = c.samples;
    const delta = samples.flatMap(s => {
      const k = prior.samples.find(row => row.day === s.day);
      return k ? [{day:s.day, same:[k.N,k.R,k.R2].map((hash, i) => hash === s.sha[i]),
        rng:s.rng.every((x, i) => x === k.rng[i])}] : [];
    });
    rows.push({name, month:c.month,
      saveDiffBefore:prior.samples.some(s => !s.NR.save || !s.NR2.save),
      saveDiffAfter:samples.some(s => !s.NR.save || !s.NR2.save),
      first:samples.find(s => !s.NR.save || !s.NR2.save)?.day ?? null,
      groups:[...new Set(samples.flatMap(x => Object.keys(x.NR.data?.groups || {})))],
      rng:samples.every(s => s.NR.rng && s.NR2.rng && s.RR2.rng),
      repeatBytes:samples.every(s => s.RR2.save),
      material:[...new Set(samples.flatMap(s => [...s.NR.material,...s.NR2.material]))],
      fleets:samples.every(s => s.NR.fleets && s.NR2.fleets),
      fronts:samples.every(s => s.NR.fronts && s.NR2.fronts),
      loadVis:samples[0].NR.vis, loadReach:samples[0].NR.reach, delta});
  }
}
console.log(JSON.stringify(rows,null,2));
