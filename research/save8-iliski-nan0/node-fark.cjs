'use strict';
// node node-fark.cjs <K0 summary.json> <aday summary.json> > node-fark.json
const fs = require('node:fs');
const read = file => JSON.parse(fs.readFileSync(file, 'utf8'));
const [k0, aday] = process.argv.slice(2).map(read);
const k0ByName = new Map(k0.results.map(row => [row.name,row]));
const adayByName = new Map(aday.results.map(row => [row.name,row]));
const brief = row => row ? {status:row.status,pass:row.pass,fail:row.fail,exit:row.exit} : null;
const statuses = ['PASS','FAIL','TIMEOUT','NOT RUN'];
const totals = arm => ({suites:arm.suites,pass:arm.pass,rawFail:arm.fail,durationMs:arm.durationMs,
  assertionFail:arm.results.filter(row=>row.status==='FAIL').reduce((n,row)=>n+row.fail,0),
  packages:Object.fromEntries(statuses.map(s=>[s,arm.results.filter(row=>row.status===s).length]))});
const signature = row => (row.details ?? '').replace(/\/workspace\/Star-save8-iliski-(?:k0|nan)\//g,'');
const change = (name, a, b) => ({name,k0:brief(a),aday:brief(b)});
const result={k0:totals(k0),aday:totals(aday),changed:[],differentFailures:[],removed:[],newTimeouts:[]};
for(const b of aday.results){
  const a=k0ByName.get(b.name);
  if(JSON.stringify(brief(a))!==JSON.stringify(brief(b)))result.changed.push(change(b.name,a,b));
  if(b.status==='FAIL'&&(a?.status!=='FAIL'||a.fail!==b.fail||signature(a)!==signature(b))){
    result.differentFailures.push({...change(b.name,a,b),k0Details:a?.details??null,adayDetails:b.details});
  }
  if(b.status==='TIMEOUT'&&a?.status!=='TIMEOUT')result.newTimeouts.push(change(b.name,a,b));
}
for(const a of k0.results)if(!adayByName.has(a.name))result.removed.push(a.name);
console.log(JSON.stringify(result,null,2));
