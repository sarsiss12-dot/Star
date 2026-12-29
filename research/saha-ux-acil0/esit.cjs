'use strict';
/* SAHA-UX-ACİL.0 eşitlik: node esit.cjs <kontrol #149> <aday> <kayıt.save | yeni:boy:ai:tohum[:kultur]> <ay>
   Her ay Save8 ve RNG karşılaştırılır. ham = bayt bayt; net = yalnız insanın kaldırılan "Kültür seçilebilir" kartları (kart, kart numarası, `told`) çıkarılmış.
   Üst kart listesi en çok 6 karttır: eski kartlar gerçek teklifi dışarı itiyordu; bu yüzden kart listesi bütünüyle net dışıdır, yeni listenin eskisindeki öteki kartları kapsadığı ayrıca denetlenir. */
const fs=require('fs'),path=require('path'),{runtime}=require('../../tests/helpers/runtime');
const [,,CTL,CAND,SRC,M]=process.argv;
const mk=root=>{const h=runtime({root:path.resolve(root),processGlobal:false});
 if(SRC.startsWith('yeni:')){const [,boy,ai,tohum,...oz]=SRC.split(':');h.run(`Object.assign(CFG,{seed:${+tohum},size:'${boy}',aiCount:${+ai},strategic:true});${oz.includes('kultur')?'CFG.culture=true;':'delete CFG.culture;'}setupGame({...CFG});`);}
 else{h.sb.S0=fs.readFileSync(SRC,'utf8');if(h.run('deserialize(S0)')!==true)throw Error('kayıt açılmadı');}
 h.run(`G.autoSave=false;G.speed=0;function ay(){const m=Math.floor(G.day/30);do{G.day+=.5;dailyTick(.5);structTick(.5);colonyBuildTick(.5);autoExploreTick();if(Math.floor(G.day/30)>m)monthTick();}while(Math.floor(G.day/30)===m);}`);return h;};
const net=s=>{const d=JSON.parse(s);for(const e of d.emps)if(e.culture)delete e.culture.told;const D=d.diplomaticInbox;if(D)for(const r of D.records||[])if(r.note)delete r.note.uid;
 const E=d.events;if(E){delete E.inboxUid;delete E.inbox;}return JSON.stringify(d);};
const kart=s=>(JSON.parse(s).events?.inbox||[]).map(n=>n.key||n.title).filter(k=>!String(k).startsWith('culture-eligible:'));
const a=mk(CTL),b=mk(CAND);let kayip=0,ham=0,mak=0,ilk=null;const T=[0,0];
for(let i=0;i<=+M;i++){if(i)for(const [h,k] of i%2?[[a,0],[b,1]]:[[b,1],[a,0]]){const t=process.hrtime.bigint();h.run('ay()');T[k]+=Number(process.hrtime.bigint()-t)/1e6;}const x=a.run('serialize()'),y=b.run('serialize()'),r=a.run('RND_STATE')===b.run('RND_STATE');if(x===y&&r)ham++;const Y=new Set(kart(y));kayip+=kart(x).filter(k=>!Y.has(k)).length;if(net(y)===net(x)&&r)mak++;else if(ilk===null){ilk=i;const p=JSON.parse(net(x)),q=JSON.parse(net(y));console.log('fark',Object.keys(p).filter(k=>JSON.stringify(p[k])!==JSON.stringify(q[k])));}}
console.log(JSON.stringify({kayit:path.basename(SRC),ham:ham+'/'+(+M+1),net:mak+'/'+(+M+1),ilkFark:ilk,kayipKart:kayip,msAy:T.map(t=>+(t/M).toFixed(1)),aiInsaat:b.run('RemoteConstruction.state().metrics.aiOrdered'),pool:b.run("'pool' in (G.construction||{})")}));
