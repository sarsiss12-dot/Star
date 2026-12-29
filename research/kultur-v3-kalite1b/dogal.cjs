'use strict';
/* KÜLTÜR-V3-KALİTE.1B — doğal kampanya ölçümü. Hiçbir devlete puan, kaynak ya da düğüm verilmez; oyuncu koltuğu (devlet 0) da AI'dır.
   node research/kultur-v3-kalite1b/dogal.cjs <boy> <ai> <tohum> <ay> [ozel|kapali] [çıktı.json]   ozel: özel materyal açık · kapali: kültür kapalı */
const path=require('path'),root=process.env.STARS_ROOT||path.resolve(__dirname,'../..'),{runtime}=require(path.join(root,'tests/helpers/runtime')),{STEP}=require(path.join(root,'tests/helpers/kultur-v3-fixture'));
const [,,boy='orta',ai='8',tohum='22',ay='120',kip='',cikti]=process.argv,h=runtime(root===path.resolve(__dirname,'../..')?undefined:{root});
h.run(STEP+`setupConfigError=()=>'';setupGame({...CFG,size:'${boy}',aiCount:${+ai},seed:${+tohum},${kip==='kapali'?'':'culture:true,'}strategic:${kip==='ozel'}});G.p.ai=true;G.autoSave=false;
 var K={komut:{},yapi:{},gemi:{},konsey:null,borsa:null,bb4:null,portal:null,habitat:0},dugum={},M=0;
 const c0=cultureCommand;cultureCommand=function(e,op,a){const r=c0(e,op,a);if(r.ok)K.komut[op]=(K.komut[op]||0)+1;return r;};
 const s0=cultureStructDone;cultureStructDone=function(e,s,k){if(STRUCTS[k].culture)K.yapi[k]=(K.yapi[k]||0)+1;return s0(e,s,k);};
 const h0=placeHabitat;placeHabitat=function(...a){K.habitat++;return h0(...a);};
 function gozle(){M++;for(const e of G.emps)for(const id of e.culture?.done||[]){const k=e.id+':'+id;if(!dugum[k])dugum[k]=M;}
  if(!K.konsey&&councilExists())K.konsey={ay:M,kurucu:G.council.byConvention?'kongre':personaKey(G.emps[G.council.founder]),hak:G.council.byConvention?null:councilRight(G.emps[G.council.founder]),uye:G.council.members.length};
  if(!K.borsa&&marketOpen())K.borsa=M;if(!K.portal&&G.portals?.length)K.portal=M;}`);
const t0=Date.now();for(let m=0;m<+ay;m++)h.run('step(1);gozle()');
const o=JSON.parse(h.run(`JSON.stringify({...K,devlet:G.emps.filter(e=>!e.wild&&!e.crisisSide).map(e=>{const c=e.culture,p=culturePaths(e);return {id:e.id,ol:!!e.dead,kisi:personaKey(e),hedef:e.aiStrategy?.objective?.kind,yol:p.trees.map(t=>p.specs[t]||t),in:c?.in||0,out:c?.out||0,k:c?.k||0,done:(c?.done||[]).map(id=>[id,dugum[e.id+':'+id]]),sur:(c?.jobs||[]).map(j=>j.id),is:(c?.ops||[]).map(w=>w.t),kol:e.colonies.length,etk:Math.round(e.res.etk),ara:Math.round(e.inc.ara||0),sens:!!e.techs.f_sensor,hak:councilRight(e)};}),kayit:cultureEnvelopeIssue(JSON.parse(serialize()))})`));
const out={boy,ai:+ai,tohum:+tohum,ay:+ay,kip,sn:Math.round((Date.now()-t0)/1000),...o};
if(cikti)require('fs').writeFileSync(cikti,JSON.stringify(out));
const say=(l)=>l.reduce((m,x)=>(m[x]=(m[x]||0)+1,m),{});
console.log(JSON.stringify({boy,ai:+ai,tohum:+tohum,ay:+ay,kip,sn:out.sn,konsey:o.konsey,borsa:o.borsa,portal:o.portal,komut:o.komut,yapi:o.yapi,habitat:o.habitat,secim:say(o.devlet.flatMap(d=>d.yol)),dugum:o.devlet.reduce((n,d)=>n+d.done.length,0),kayit:o.kayit}));
if(process.env.AYRINTI)for(const d of o.devlet)console.log([d.id,d.ol?'ölü':'',d.kisi,d.hedef,d.yol.join('+'),'in',d.in,'k',d.k,d.done.map(x=>x.join('@')).join(' '),'→',d.sur.join(),'kol',d.kol,'etk',d.etk,'ara',d.ara,d.sens?'sens':''].join(' '));
