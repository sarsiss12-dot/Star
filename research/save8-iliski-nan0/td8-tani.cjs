'use strict';
// NODE_OPTIONS="--require=/.../td8-tani.cjs" MP8_SCEN=TD node tests/browser-mp8.cjs
// Bağlı oyun koduna yazmaz. Var olan TD8 sınırı geçilirse aynı hatayı yeniden fırlatır.
const fs=require('node:fs');
const Module=require('node:module');
const load=Module._extensions['.js'];
const marker="   await wait(B(),()=>{const t=[...document.querySelectorAll('#cargoEcon td[data-k]')];return t.length>=10&&t.every(td=>td.textContent==='?')&&!Object.keys(G.p.mpEcon||{}).length;},undefined,5000);const ms=Date.now()-t0;";
const observed=`   try {
${marker.replace('const ms=Date.now()-t0;','')}
   } catch (err) {
     for (const pause of [0,500,1000,1500]) {
       if (pause) await sleep(pause);
       const elapsed=Date.now()-t0;
       const [host,guest]=await Promise.all([
         H().evaluate(([b,z])=>({pact:!!G.emps[b].pact?.[z],reverse:!!G.emps[z].pact?.[b],
           rev:MP1Host.host.state.worldRevision,day:G.day}),[E.B,F.z]),
         B().evaluate(()=>{const cells=[...document.querySelectorAll('#cargoEcon td[data-k]')];
           return {cells:cells.length,unknown:cells.filter(x=>x.textContent==='?').length,
             econ:Object.keys(G.p.mpEcon||{}).length,level:document.querySelector('.cargoEconWho')?.dataset.level??null,
             hostOnline:MP1Join.hostOnline,socket:MP1Join.ws?.readyState??null,day:G.day};})
       ]);
       console.log('TD8 GÖZLEM '+JSON.stringify({elapsed,host,guest}));
     }
     throw err;
   }
   const ms=Date.now()-t0;`;
const cjs=Module._extensions['.cjs']??load;
Module._extensions['.cjs']=function(module,file){
  if(!file.endsWith('/tests/helpers/ticaret-saha-mp-donus.cjs'))return cjs(module,file);
  const source=fs.readFileSync(file,'utf8');
  if(source.split(marker).length!==2)throw new Error('TD8 tanı konumu değişti');
  module._compile(source.replace(marker,observed),file);
};
