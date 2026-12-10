'use strict';
/* SAVE8-GENEL-ONARIM.0 — kesintisiz oyun eşdeğerliği (kontrol = PR #106 HEAD, STARS_CONTROL_ROOT = git archive bbd24e3c; yoksa NOT RUN).
   Bu fazın çalışma zamanı değişikliği yalnız YÜKLEME (main.js loadKeep*, görüş yalnız görünüm, news / inbox / kuruluş restore alan sırası)
   ve SUNUM (UI.refresh, View.draw salt okuma; runRecovery eksik _reach) yollarındadır → kesintisiz oyun DEĞİŞMEMELİ. Kanıt:
   (1) tek oyunculu 3 tohum (11 / 23 / 42) × 36 ay (orta / 6) + 404 ulu / 9: her ay Save8 SHA-256 + RNG birebir
   (2) MP host yayın yolu: gerçek mp-core + mirror.js, host + 2 uzak insan, 3 günde bir MP.publish(); 36 ay her ay Save8 + RNG birebir
   (3) kontrolde ay ortasında alınmış kayıt adayda açılıp sürdürülür → kontrolün KESİNTİSİZ oyunuyla her yarım gün Save8 + RNG birebir
       (kontrolün kendi yüklemesi bu ölçütte ayrışır; negatif kontrol olarak aynı koşuda gösterilir)
   (4) kontrolde ay sonunda alınmış kayıt adayda açılır, yeniden kayıt bayt bayt aynı (eski kayıt uyumu; kontrolün kendi yüklemesi negatif kontrol) */
const assert=require('assert/strict'),crypto=require('crypto'),path=require('path'),fs=require('fs'),{runtime}=require('./helpers/runtime');
const CTL=process.env.STARS_CONTROL_ROOT;let pass=0,fail=0;const ROOT=path.resolve(__dirname,'..');const EQM=Number(process.env.STARS_EQ_MONTHS)||36;
const sha=s=>crypto.createHash('sha256').update(s).digest('hex');
const HALF=`(function(){const m=Math.floor(G.day/30);G.day+=.5;dailyTick(.5);structTick(.5);colonyBuildTick(.5);autoExploreTick();if(Math.floor(G.day/30)>m)monthTick();})()`;
const STEP=`var __step=(pub)=>{const m0=Math.floor(G.day/30);let g=0,k=0;while(Math.floor(G.day/30)<m0+1&&g++<20000){${HALF};if(pub&&++k%6===0)pub();}};`;
const setup=(root,seed,size,ais)=>{const h=runtime({root});h.run(`resetSetupNaming();Object.assign(CFG,{seed:${seed},size:'${size}',aiCount:${ais}});setupGame({...CFG});G.autoSave=false;`+STEP);return h;};
function sp(root,seed,size,ais,months){const h=setup(root,seed,size,ais);const out=[];for(let m=0;m<months;m++){h.run('__step()');out.push(sha(h.run('serialize()'))+':'+h.run('RND_STATE'));}return out;}
function mp(root,months){const h=runtime({root});let n=0;h.sb.rand=k=>crypto.createHash('sha256').update(String(n++)).digest('hex').slice(0,k*2);
  h.run(fs.readFileSync(path.join(root,'research/mp0/mp-core.js'),'utf8'));h.run(fs.readFileSync(path.join(root,'research/mp6/mirror.js'),'utf8'));
  h.run(`var MP=StarsMP.createHost({roomId:'s8eq',random:rand,send:()=>{},kick(){},lobby:{generate(s){setupGame({...CFG,...s});G.autoSave=false;return {ok:true}}}});MP.installGuards();MP.setCapacity(4);MP.configure({size:'orta',aiCount:5,seed:22});
    for(const [c,e]of [['B',1],['C',3]]){MP.onMessage(c,JSON.stringify({v:1,type:'hello',name:c}));MP.onMessage(c,JSON.stringify({v:1,type:'claim',empire:e}));MP.onMessage(c,JSON.stringify({v:1,type:'ready',value:true}));}
    if(!MP.start().ok)throw Error('start');G.autoSave=false;`+STEP);
  const out=[];for(let m=0;m<months;m++){h.run('__step(()=>MP.publish())');out.push(sha(h.run('serialize()'))+':'+h.run('RND_STATE'));}return out;}
const load=(root,raw)=>{const h=runtime({root});h.sb.S=raw;assert.equal(h.run('deserialize(S)'),true,'yükleme');h.run('G.autoSave=false');return h;};
if(!CTL||!fs.existsSync(path.join(CTL,'main.js'))){console.log('NOT RUN: STARS_CONTROL_ROOT (PR #106 sabit kopya kökü, git archive bbd24e3c) verilmedi');console.log('GEÇEN: 0 KALAN: 0');}
else{
 for(const [seed,size,ais] of [[11,'orta',6],[23,'orta',6],[42,'orta',6],[404,'ulu',9]])try{const a=sp(CTL,seed,size,ais,EQM),b=sp(ROOT,seed,size,ais,EQM);
   const d=b.findIndex((x,k)=>x!==a[k]);assert.equal(d,-1,'seed '+seed+': '+(d+1)+'. ay Save8/RNG ayrıştı');
   pass++;console.log('PASS (1) tek oyunculu seed '+seed+' '+size+'/'+ais+': '+EQM+' ay her ay Save8 + RNG birebir');}
  catch(e){fail++;console.log('FAIL (1) tek oyunculu seed '+seed+'\n'+(e&&e.stack||e).slice(0,1500));}
 try{const a=mp(CTL,EQM),b=mp(ROOT,EQM);const d=b.findIndex((x,k)=>x!==a[k]);assert.equal(d,-1,'MP host '+(d+1)+'. ay Save8/RNG ayrıştı');
   pass++;console.log('PASS (2) MP host (orta/5 + 2 uzak insan, 3 günde bir MP.publish): '+EQM+' ay her ay Save8 + RNG birebir');}
  catch(e){fail++;console.log('FAIL (2) MP host yayın\n'+(e&&e.stack||e).slice(0,1500));}
 for(const seed of [11,23,42])try{const N=setup(CTL,seed,'orta',6);for(let i=0;i<(10*30+15.5)*2;i++)N.run(HALF);const raw=N.run('serialize()');
   const R=load(ROOT,raw),K=load(CTL,raw);let kd=null;
   for(let i=0;i<120;i++){N.run(HALF);R.run(HALF);K.run(HALF);const n=sha(N.run('serialize()'))+N.run('RND_STATE');
     assert.equal(sha(R.run('serialize()'))+R.run('RND_STATE'),n,'seed '+seed+' aday yüklemesi gün '+N.run('G.day'));
     if(kd===null&&sha(K.run('serialize()'))+K.run('RND_STATE')!==n)kd=N.run('G.day');}
   pass++;console.log('PASS (3) seed '+seed+': kontrol ay ortası kaydı (gün '+(10*30+15.5)+') adayda sürdürüldü, 60 gün her yarım gün kontrolün kesintisiz oyunuyla Save8 + RNG birebir'+
     (kd===null?' (kontrolün kendi yüklemesi de aynı)':'; kontrolün kendi yüklemesi gün '+kd+'\'de ayrıştı (negatif kontrol)'));}
  catch(e){fail++;console.log('FAIL (3) seed '+seed+'\n'+(e&&e.stack||e).slice(0,1500));}
 try{const a=setup(CTL,11,'ulu',9);for(let m=0;m<60;m++)a.run('__step()');const save=a.run('serialize()');
   const c=load(ROOT,save).run('serialize()'),k=load(CTL,save).run('serialize()');assert.equal(c,save,'aday: yükle → kaydet = kayıt');assert.equal(load(ROOT,c).run('serialize()'),save,'aday: ikinci yük');
   pass++;console.log('PASS (4) kontrol Save8 (ulu/9, 60 ay sonu) adayda açılır, yeniden kayıt bayt bayt aynı (ikinci yük de); kontrolün kendi yükle → kaydet\'i '+(k===save?'de aynı':'farklı (negatif kontrol)'));}
  catch(e){fail++;console.log('FAIL (4) eski kayıt uyumu\n'+(e&&e.stack||e).slice(0,1500));}
 console.log(`GEÇEN: ${pass} KALAN: ${fail}`);if(fail)process.exitCode=1;}
