const fs=require('fs'),crypto=require('crypto');const {runtime}=require('/home/user/Star/tests/helpers/runtime');
const SAVE=fs.readFileSync('/home/user/Star/tests/fixtures/96h9/seed11-month66-siege.save','utf8');const sha=s=>crypto.createHash('sha256').update(s).digest('hex').slice(0,12);
const run=a=>{const h=runtime({root:'/home/user/Star'});h.sb.raw=SAVE;h.run('deserialize(raw);G.autoSave=false;G.speed=0');if(a)h.run(`UI.act('${a}');UI.closeModal()`);const t=[];
 for(let i=0;i<60;i++){h.run('(()=>{const m=Math.floor(G.day/30);G.day+=.5;dailyTick(.5);structTick(.5);colonyBuildTick(.5);autoExploreTick();if(Math.floor(G.day/30)>m)monthTick();})()');if(i%10==9)t.push(sha(h.run('serialize()'))+':'+h.run('RND_STATE'));}return t;};
const b=run(null);for(const a of ['opLogMenu','commerce','showEv','noteChoice']){const x=run(a);const i=x.findIndex((v,j)=>v!==b[j]);console.log(a,'ilk fark yarım-gün dilimi',i,'son eşit',x.at(-1)===b.at(-1));}
