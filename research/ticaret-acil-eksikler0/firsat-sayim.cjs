// aiOpportunityTick içi çağrı sayımı (tek ay, salt gözlem): node firsat-sayim.cjs <kök> <kayıt>
const fs=require('fs'),path=require('path');const {runtime}=require(path.join(__dirname,'../../tests/helpers/runtime'));
const [root,save]=process.argv.slice(2);const h=runtime({root});h.sb.S=fs.readFileSync(save,'utf8');
h.sb.__now=()=>Number(process.hrtime.bigint())/1e6;
h.run(`deserialize(S);var C={};const W=(o,k,n)=>{const f=o[k];if(typeof f!=='function')return;o[k]=function(){if(__in)C[n]=(C[n]||0)+1;const t=__now();try{return f.apply(this,arguments);}finally{if(__in)C[n+'_ms']=(C[n+'_ms']||0)+__now()-t;}};};var __in=0;
 W(Commerce,'freightPlan','freightPlan');W(Commerce,'route','route');W(Commerce,'aiTerms','aiTerms');W(Commerce,'aiPlayerTerms','aiPlayerTerms');W(Commerce,'aiAltPorts','aiAltPorts');W(Commerce,'portRight','portRight');W(Commerce,'pactRight','pactRight');W(Commerce,'preview','preview');
 W(globalThis,'dealQuote','dealQuote');W(globalThis,'aiNegotiate','aiNegotiate');W(globalThis,'tradeBlocked','tradeBlocked');
 const o=Commerce.aiOpportunityTick;Commerce.aiOpportunityTick=function(){__in++;const t=__now();try{return o.apply(this,arguments);}finally{__in--;C.opp_ms=(C.opp_ms||0)+__now()-t;C.opp=(C.opp||0)+1;}};
 G.autoSave=false;const m=Math.floor(G.day/30);let g=0;while(Math.floor(G.day/30)<=m&&g++<200){G.day+=.5;dailyTick(.5);structTick(.5);colonyBuildTick(.5);if(Math.floor(G.day/30)>m)monthTick();}`);
const C=JSON.parse(h.run('JSON.stringify(C)'));for(const k of Object.keys(C))if(k.endsWith('_ms'))C[k]=+C[k].toFixed(1);console.log(path.basename(root),JSON.stringify(C));
