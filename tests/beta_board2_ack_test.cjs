'use strict';
/* SAHA-UX-ACİL.0: uzaktan inşaat penceresi kalktı. Eski güvence (geç gelen host yanıtı başka pencereyi kapatmaz) tek dokunuşluk düğmede korunur; art arda dokunuş tek komuttur. */
const fs=require('fs'),vm=require('vm'),assert=require('assert/strict');const s=fs.readFileSync('research/mp6/client/guest-stars.js','utf8'),i=s.indexOf('\n  autoBuild:');
try{assert.ok(i>0);assert.equal(s.includes('remoteConfirm:'),false);const j=s.indexOf('\n',i+1),body=s.slice(i+13,j).trim().replace(/,$/,'');let closed=0,sent=[],n=0;const waits={},UI={autoBuildRepeat:()=>n++>0,closeModal(){closed++;},refresh(){},buildRefresh(){}};
 const f=vm.runInNewContext('('+body+')',{UI,waits,send:c=>{sent.push(c);return 'cid';},toast(){},say(){},why:()=>'',STRUCTS:{bilim_ist:{n:'x'}},G:{fleets:[],p:{}},S:{},Math});
 f('3:bilim_ist');f('3:bilim_ist');assert.equal(JSON.stringify(sent),JSON.stringify([{kind:'remoteAuto',sys:3,key:'bilim_ist',queue:true}]));waits.cid({status:'ok',extra:{fleet:-1,queued:true,eta:null}});assert.equal(closed,0,'late ACK closed a different modal');console.log('GEÇEN: 1 KALAN: 0');}
catch(e){console.log(e.stack);console.log('GEÇEN: 0 KALAN: 1');process.exitCode=1;}
