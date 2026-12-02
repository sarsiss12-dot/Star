const fs=require('fs'),{runtime}=require('/home/user/Star/tests/helpers/runtime');
const [cand,old,savefile]=process.argv.slice(2);const S=fs.readFileSync(savefile,'utf8');
const c=runtime({root:cand});c.sb.S=S;c.run('deserialize(S)');
const info=JSON.parse(c.run(`JSON.stringify({strategic:!!G.cfg.strategic,nul:G.emps.reduce((n,e)=>n+(e.res.nul||0),0),aet:G.emps.reduce((n,e)=>n+(e.res.aet||0),0),mines:G.sys.flatMap(s=>s.planets).filter(p=>p.col?.b?.nullit_ocagi||p.col?.b?.aether_ayirici).length,deposits:G.sys.flatMap(s=>s.planets).filter(p=>p.strategic).length,convoys:(G.commerce?.convoys||[]).filter(v=>['nul','aet'].includes(v.r)&&!Commerce.terminal(v)).length})`));
const o=runtime({root:old});const before=o.run('serialize()');o.sb.S=S;const ok=o.run('deserialize(S)');
const rej=ok?null:JSON.parse(o.run('JSON.stringify(saveLoadReject())'));
let after=null;if(ok)after=JSON.parse(o.run(`JSON.stringify({nul:G.emps.reduce((n,e)=>n+(e.res.nul||0),0),deposits:G.sys.flatMap(s=>s.planets).filter(p=>p.strategic).length,mines:G.sys.flatMap(s=>s.planets).filter(p=>p.col?.b?.nullit_ocagi||p.col?.b?.aether_ayirici).length,build:BUILD_ID})`));
console.log(JSON.stringify({save:savefile.split('/').pop(),cand:info,p57:{loaded:ok,reject:rej,worldKept:ok?null:o.run('serialize()')===before,after}}));
