'use strict';
// KÜLTÜR-V3-AĞAÇLAR-3 — yeni düğümlerle ölçüm / N=R=R2 fikstürü (doğal oyun DEĞİL): her devlete iki yol, tesisler ve motorun kabul ettiği işler verilir.
// Bütün işler gerçek cultureCommand kapısından geçer; kapının reddettiği iş açılmaz.
// node etkin-kayit.cjs <kaynak.save> <çıkış.save>
const path=require('path'),fs=require('fs');const {runtime}=require(path.resolve(__dirname,'../../tests/helpers/runtime'));
const [src,dst]=process.argv.slice(2),h=runtime({root:path.resolve(__dirname,'../..')});
const o=JSON.parse(fs.readFileSync(src,'utf8'));o.cfg.culture=true;o.cfg.strategic=true;h.sb.S=JSON.stringify(o);if(!h.run('deserialize(S)'))throw Error('yükleme '+h.run('JSON.stringify(saveLoadReject())'));
const r=h.run(`(()=>{G.autoSave=false;const plans=[['ET1','ET2','ET3','DA1','DA2','DA3'],['AT1','AT3','DH1','DH2'],['AK1','AK2','BB1','BB3'],['BS1','BS3','SH1','SH2'],['AK1','AK2','BE3'],['SM1','SM2','SM3','IY3']],n={};let i=0;updateVision();
for(const e of G.emps){if(!cultureActor(e))continue;const st=cultureState(e);st.done=[];st.jobs=[];st.work=[];delete st.ops;st.k=0;st.in=st.out=0;
 const go=id=>{const x=CULTURE_BY_ID.get(id);if(!cultureAvailable(id))return;for(const r of x.req)go(r);if(!st.done.includes(id)){st.in+=x.k;st.out+=x.k;st.done.push(id);}};for(const id of plans[i++%plans.length])go(id);
 const res={...e.res};for(const k in e.res)e.res[k]+=5000;e.res.aet=(e.res.aet||0)+4;const own=G.sys.filter(s=>s.owner===e.id&&!s.cr).slice(0,2);
 for(const s of own){s.built=s.built||{};for(const k in STRUCTS)if(STRUCTS[k].culture&&cultureHas(e,STRUCTS[k].culture)&&(STRUCTS[k].on||[]).includes('sys'))s.built[k]=e.id;}G._structAt=-1;if(e.techs&&cultureHas(e,'BB0')){e.techs.f_sensor=1;cultureOpAdd(e,{t:'warp_tek',k:'warp'});if(cultureHas(e,'BB3'))cultureOpAdd(e,{t:'warp_tek',k:'kalib'});}
 const home=G.sys[e.home];if(home.owner===e.id)for(const c of ['nbt','bil','ykg','ksg','tem','dro','sen','szm','kru'])if(!SHIPS[c].culture||cultureHas(e,SHIPS[c].culture))newFleet(e,home.id,[{c}],'KV '+c);
 if(cultureHas(e,'BB0')){for(const s of G.sys)if(s!==home&&dist(s,home)<2*cultureWarpUnit(e)&&canEnter(e,s)){newFleet(e,s.id,[{c:'bil'}],'KV Göz');break;}}updateVision();
 if(e.techs)for(let r=0;r<2;r++)for(const op of Object.keys(CULTURE_OPS)){const O=CULTURE_OPS[op];if(!O.adds&&!['warp','dro'].includes(op)||!cultureHas(e,O.node))continue;let done=false;for(const g of (O.groups?O.groups(e):[['',[]]]).slice(0,6)){if(done)break;for(const x of (O.opts?O.opts(e,g[1]):[['',[]]]).slice(0,8))if(cultureCommand(e,op,[...g[1],...x[1]]).ok){n[op]=(n[op]||0)+1;done=true;break;}}}
 for(const k in e.res)e.res[k]=Math.max(res[k]||0,300);}
return JSON.stringify({n,isler:G.emps.reduce((a,e)=>a+(e.culture?.ops?.length||0),0)});})()`);
const out=h.run('serialize()');h.sb.S=out;if(!h.run('deserialize(S)'))throw Error('geri yükleme '+h.run('JSON.stringify(saveLoadReject())'));fs.writeFileSync(dst,out);console.log(r);
