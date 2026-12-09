/* TE4 Node yeniden üretimi: gerçek s500/16 haritada MP host, B istasyonu + C limanı, TE4 ham hediye komutları; her komutta host Save8 aynı mı. Kullanım: node te4-repro.cjs <kök> [boyut ai tohum] */
const ROOT=process.argv[2],SIZE=process.argv[3]||'s500',AI=+(process.argv[4]||16),SEED=+(process.argv[5]||404);
const fs=require('fs'),path=require('path'),crypto=require('crypto');
const {runtime}=require(path.join(__dirname,'../../tests/helpers/runtime'));
const h=runtime({root:ROOT});let n=0;h.sb.out=[];h.sb.rand=k=>crypto.createHash('sha256').update(String(n++)).digest('hex').slice(0,k*2);
h.run(fs.readFileSync(path.join(ROOT,'research/mp0/mp-core.js'),'utf8'));h.run(fs.readFileSync(path.join(ROOT,'research/mp6/mirror.js'),'utf8'));
h.run(`var MP=StarsMP.createHost({roomId:'te4',random:rand,send:(c,t)=>out.push([c,t]),kick(){},lobby:{generate(s){setupGame({...CFG,...s});G.autoSave=false;return {ok:true}}}});MP.installGuards();MP.setCapacity(4);MP.configure({size:'${SIZE}',aiCount:${AI},seed:${SEED}});
 for(const [c,e]of [['B',1],['C',2]]){MP.onMessage(c,JSON.stringify({v:1,type:'hello',name:c}));MP.onMessage(c,JSON.stringify({v:1,type:'claim',empire:e}));MP.onMessage(c,JSON.stringify({v:1,type:'ready',value:true}));}
 if(!MP.start().ok)throw Error('start');var seq={};var b=G.emps[1],c=G.emps[2];
 const link=T=>{for(const x of T)for(const y of T)if(x!==y){for(const k of ['contact','rel','intel','war','pact','mem','ally','embargo'])x[k]=x[k]||{};x.contact[y.id]=true;x.rel[y.id]=90;x.intel[y.id]=2;delete x.war[y.id];delete x.ally[y.id];delete x.embargo[y.id];x.pact[y.id]=false;}};
 link([b,c]);(b.pact)[c.id]=c.pact[b.id]=true;
 const home=b.home,depth={[home]:0},q=[home];for(const id of q)for(const n of G.sys[id].lanes)if(depth[n]===undefined){depth[n]=depth[id]+1;q.push(n);}
 const free=id=>{const s=G.sys[id];return s.planets.length&&s.planets.every(p=>!p.col&&p.owner<0)&&s.owner<0&&!s.nest&&!(s.cr>0)&&!s.ruin&&!(s.built&&Object.keys(s.built).length);};
 var st=q.find(id=>depth[id]===1&&free(id));G.sys[st].built=G.sys[st].built||{};G.sys[st].built.tic_ist=b.id;
 for(const id of q.filter(id=>depth[id]<=5))for(const x of [b.id,c.id])for(const k of ['seen','surv'])if(!G.sys[id][k].includes(x))G.sys[id][k].push(x);
 if(typeof updateVision==='function')updateVision();const V=humanVisionContext(b).visible;
 var t1=q.find(id=>depth[id]>=2&&depth[id]<=3&&free(id)&&id!==st&&V.has(id));const sy=G.sys[t1],pl=sy.planets[0];doColonize(c,sy,pl);pl.col.b.liman=1;pl.col.pop=200;delete pl.col.shock;
 const hc=G.sys[home].planets.find(p=>p.col&&p.owner===b.id).col;hc.b.liman=Math.max(1,hc.b.liman||0);
 for(const e of [b,c]){for(const k of ['min','ene','ala','yiy','tuk'])e.res[k]=Math.max(e.res[k]||0,3000);e.res.etk=Math.max(e.res.etk||0,800);e.techs.t_lojistik=1;recalcMods(e);}
 MP.publish&&0;`);
function cmd(c,x){const s=h.run(`seq['${c}']=(seq['${c}']||0)+1`);const k=h.sb.out.length;h.sb.message=JSON.stringify({v:1,type:'cmd',seq:s,cid:'te4'+c+String(s).padStart(6,'0'),cmd:x});h.run(`MP.onMessage('${c}',message)`);
 return h.sb.out.slice(k).map(([to,t])=>({to,...JSON.parse(t)})).find(m=>m.to===c&&m.type==='result');}
const F=JSON.parse(h.run('JSON.stringify({st,t1,home:b.home,EB:b.id,EC:c.id})'));
const diff=(a,b)=>{const out=[];const walk=(x,y,p,d)=>{if(out.length>=30)return;if(JSON.stringify(x)===JSON.stringify(y))return;if(d>=7||typeof x!=='object'||typeof y!=='object'||!x||!y){out.push(p+': '+String(JSON.stringify(x)).slice(0,100)+' → '+String(JSON.stringify(y)).slice(0,100));return;}for(const k of new Set([...Object.keys(x),...Object.keys(y)]))walk(x[k],y[k],p+'.'+k,d+1);};walk(JSON.parse(a),JSON.parse(b),'',0);return out;};
for(const [who,c] of [['C',{kind:'gift',target:F.EB,r:'ene',v:20,source:F.st,port:F.home}],['B',{kind:'gift',target:F.EC,r:'ene',v:20,source:String(F.st),port:F.t1}],['B',{kind:'gift',target:F.EC,r:'ene',v:20,source:F.st,port:F.st}]]){
 const s0=h.run('serialize()');const r=cmd(who,c);const s1=h.run('serialize()');
 console.log(who,JSON.stringify(c),'→',r&&r.status,r&&r.code,'Save8',s0===s1?'AYNI':'FARKLI',s0===s1?'':JSON.stringify(diff(s0,s1)));}
