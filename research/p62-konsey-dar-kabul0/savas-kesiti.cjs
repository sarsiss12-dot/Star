'use strict';

// Bir gerçek Save8 kesitinden sonra mevcut hedef bedellerini ve cepheleri okur.
const assert = require('node:assert/strict');
const fs = require('node:fs');
const {createHash} = require('node:crypto');
const {runtime} = require('../../tests/helpers/runtime');

const [root, input, month, output, mode] = process.argv.slice(2);
const hash = value => createHash('sha256').update(value).digest('hex');
const h = runtime({root, processGlobal:true});
const raw = fs.readFileSync(input, 'utf8');
h.sb.input = raw;
assert(h.run('deserialize(input)'));
const loaded = hash(h.run('serialize()'));
const start = h.run('G.day');
assert(Number.isInteger(+month) && +month * 30 > start);
h.run('G.autoSave=false; const charges=[];');
if (mode !== 'bare') h.run(`
  const applyGoal = setWarGoal;
  setWarGoal = function(actor, target, goal) {
    const before = actor?.res?.etk;
    const applied = applyGoal.apply(this, arguments);
    if (applied) charges.push({
      day:G.day, actor:actor.id, target:target.id, goal,
      before, after:actor.res.etk, paid:before-actor.res.etk,
      energy:actor.res.ene, netEnergy:actor.inc?.ene, fleetCost:actor.fleetUp
    });
    return applied;
  };
`);

const months = [];
while (h.run('Math.floor(G.day/30)') < +month && !h.run('G.over')) {
  const row = JSON.parse(h.run(`
    (() => {
      const month = Math.floor(G.day/30);
      do {
        G.day+=.5;
        dailyTick(.5);
        structTick(.5);
        colonyBuildTick(.5);
        autoExploreTick();
      } while (Math.floor(G.day/30)===month);
      monthTick();
      return JSON.stringify({day:G.day,rng:RND_STATE});
    })()
  `));
  row.save = hash(h.run('serialize()'));
  months.push(row);
}

const details = JSON.parse(h.run(`
  JSON.stringify({
    charges,
    fronts:(G.warLedger?.fronts||[]).map(f=>({
      sides:f.sides, opened:f.opened, ended:f.ended,
      kind:f.entryKind, campaign:f.campaign, reason:f.endReason
    })),
    end:G.over?.txt||null
  })
`));
details.fronts = details.fronts.filter(f => f.opened > start);
fs.writeFileSync(output, JSON.stringify({input:hash(raw),loaded,start,months,...details},null,2)+'\n');
