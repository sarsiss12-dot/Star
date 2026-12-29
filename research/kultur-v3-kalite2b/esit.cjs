'use strict';
/* KÜLTÜR-V3-KALİTE.2B eşitlik: node esit.cjs <kontrol #148> <aday> <kayıt.save | yeni:boy:ai:tohum[:ozel][:kultur]> <ay>
   Her ay Save8 ve RNG karşılaştırılır. ham = bayt bayt; net = yalnız yeni link.soz bağı, teminat kaydındaki u ve Gelen Kutusu sözleşme kayıt / kartları çıkarılmış. HEPAI=1: devlet 0 da AI. */
const fs=require('fs'),path=require('path'),cr=require('crypto'),{runtime}=require('../../tests/helpers/runtime');
const [,,CTL,CAND,SRC,M]=process.argv,sha=s=>cr.createHash('sha256').update(s).digest('hex').slice(0,16);
const mk=root=>{const h=runtime({root:path.resolve(root),processGlobal:false});
 if(SRC.startsWith('yeni:')){const [,boy,ai,tohum,...oz]=SRC.split(':');h.run(`Object.assign(CFG,{seed:${+tohum},size:'${boy}',aiCount:${+ai},strategic:${oz.includes('ozel')}});${oz.includes('kultur')?'CFG.culture=true;':'delete CFG.culture;'}setupGame({...CFG});${process.env.HEPAI?'G.p.ai=true;':''}`);}
 else{h.sb.S0=fs.readFileSync(SRC,'utf8');if(h.run('deserialize(S0)')!==true)throw Error('kayıt açılmadı');}
 h.run(`G.autoSave=false;G.speed=0;
 function ay(){const m=Math.floor(G.day/30);do{G.day+=.5;dailyTick(.5);structTick(.5);colonyBuildTick(.5);autoExploreTick();if(Math.floor(G.day/30)>m)monthTick();}while(Math.floor(G.day/30)===m);}`);return h;};
const a=mk(CTL),b=mk(CAND),net=s=>{const d=JSON.parse(s);for(const r of Object.values(d.economyHistory?.empires||{}))for(const e of r.events)if(e.link){delete e.link.soz;if(!Object.keys(e.link).length)e.link=null;}
 for(const e of d.emps)for(const w of e.culture?.ops||[])if(w.t==='guvence'||w.t==='teminat')delete w.u;
 /* kutu: sözleşme kayıtları ve sözleşme / kültür kartları dışındaki her kayıt ve kart sırasıyla aynı kalmalı; yalnız numara (id / uid) kayar */
 const D=d.diplomaticInbox;if(D){delete D.next;D.records=D.records.filter(r=>r.kind!=='sozlesme');for(const r of D.records){delete r.id;if(r.note)delete r.note.uid;}}
 const E=d.events;if(E?.inbox){delete E.inboxUid;E.inbox=E.inbox.filter(n=>n.kind!=='sozlesme'&&n.kind!=='kultur');for(const n of E.inbox){delete n.uid;delete n.rec;}}return JSON.stringify(d);};
let ham=0,mak=0,ilk=null;for(let i=0;i<=+M;i++){if(i){a.run('ay()');b.run('ay()');}const x=a.run('serialize()'),y=b.run('serialize()'),r=a.run('RND_STATE')===b.run('RND_STATE');if(x===y&&r)ham++;if(net(y)===net(x)&&r)mak++;else if(ilk===null)ilk=i;}
console.log(JSON.stringify({kayit:path.basename(SRC),kultur:b.run('G.cfg.culture===true'),gun:b.run('G.day'),ham:ham+'/'+(+M+1),net:mak+'/'+(+M+1),ilkFark:ilk,bag:(b.run('serialize()').match(/"soz":/g)||[]).length,makbuz:JSON.parse(b.run("JSON.stringify(G.emps.flatMap(e=>(e.culture?.rc||[]).map(r=>r.t+':'+r.s)))")),dugum:b.run('G.emps.reduce((n,e)=>n+(e.culture?.done?.length||0),0)'),son:sha(b.run('serialize()'))}));
