'use strict';
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const { createHash } = require('node:crypto');
const { runtime } = require('../../tests/helpers/runtime');

const [mode, control, file, count='2'] = process.argv.slice(2);
const repo = path.resolve(__dirname,'../..');
const save = fs.readFileSync(file,'utf8');
const sha = s => createHash('sha256').update(s).digest('hex');
const rounds = Number(count);
const measure = ms => {
  const v=ms.slice().sort((a,b)=>a-b), rank=p=>v[Math.max(0,Math.ceil(p*v.length)-1)];
  return {n:v.length,median:rank(.5),p95:rank(.95),max:v.at(-1),raw:ms};
};
function load(root) {
  const h = runtime({root:path.resolve(root)});
  h.sb.kayit=save;
  h.sb.now=()=>Number(process.hrtime.bigint())/1e6;
  assert.equal(h.run('deserialize(kayit)'),true);
  h.run(`
    G.autoSave=false;
    function cycle(){
      const days=[],m=Math.floor(G.day/30);
      do{
        const t=now();G.day+=.5;dailyTick(.5);structTick(.5);colonyBuildTick(.5);autoExploreTick();
        if(Math.floor(G.day/30)>m)monthTick();
        days.push(now()-t);
      }while(Math.floor(G.day/30)===m);
      return days;
    }
    function companyLoad(n){
      G.cfg.culture=true;
      const states=G.emps.filter(e=>!e.dead&&!e.wild&&!e.crisisSide);
      const sites=G.sys.filter(s=>states.some(e=>e.id===s.owner)&&s.planets.length);
      const gas=Object.keys(PLANETS).find(t=>PLANETS[t].k==='gaz');
      function done(e,id){
        const x=CULTURE_BY_ID.get(id);for(const r of x.req)done(e,r);
        const c=cultureState(e);if(!c.done.includes(id)){c.done.push(id);c.out+=x.k;c.in+=x.k;}
      }
      for(let i=0;i<n;i++){
        const sys=sites[i%sites.length],host=G.emps[sys.owner],
         e=states[(states.indexOf(host)+1+i%(states.length-1))%states.length];
        const p={...sys.planets[0],t:gas,name:'Denetim sahası',i:sys.planets.length};delete p.col;delete p.hab;delete p.shattered;delete p.owner;delete p.strategic;
        sys.planets.push(p);done(e,'ET2');e.contact[host.id]=host.contact[e.id]=true;
        delete e.war[host.id];delete host.war[e.id];if(e.embargo)delete e.embargo[host.id];if(host.embargo)delete host.embargo[e.id];sys.cr=0;
        e.res.ene=Math.max(1000,e.res.ene||0);
        cultureOpAdd(e,{t:'sirket',u:cultureNo(e),s:sys.id,b:p.i,k:CULTURE_FIRM.k,st:2,m:40,e:host.id,r:i%2?20:30,left:1800,c:{min:220,ala:40}});
      }
      return G.emps.reduce((n,e)=>n+cultureFirms(e).length,0);
    }
  `);
  return h;
}
const record=h=>{
  const save=h.run('serialize()');
  return {sha:sha(save),rng:h.run('RND_STATE'),bytes:Buffer.byteLength(save)};
};
function compare() {
  const rows=[];
  for(const on of [false,true]){
    const a=load(control),b=load(repo);
    for(const h of [a,b])h.run('G.cfg.culture='+on);
    for(let i=0;i<=rounds;i++){
      if(i)for(const h of [a,b])h.run('cycle()');
      const left=record(a),right=record(b);
      assert.deepEqual(right,left, 'Kültür '+on+', ay '+i);
      rows.push({on,month:i,...right});
    }
  }
  return {input:path.basename(file),sha:sha(save),rows};
}
function benchmark() {
  const size=load(repo).run('G.sys.length'),loads=size>=500?[0,20,100,200]:[0,20,100],out=[];
  for(const n of loads){
    const groups={A:{},A2:{},B:{}},order=['A','A2','B'];
    for(const row of Object.values(groups))Object.assign(row,{months:[],days:[],mirrors:[],size:[]});
    for(let turn=0;turn<rounds;turn++)for(let j=0;j<order.length;j++){
      const k=order[(j+turn)%order.length],root=k==='B'?repo:control,h=load(root);
      assert.equal(h.run('companyLoad('+n+')'),n);
      h.run(fs.readFileSync(path.join(path.resolve(root),'research/mp6/mirror.js'),'utf8'));
      h.run('cycle()');
      const row=groups[k];
      for(let m=0;m<2;m++){
        const d=h.run('cycle()');row.months.push(d.reduce((a,b)=>a+b,0));row.days.push(...d.slice(0,-1));
        row.size.push(h.run('serialize().length'));
      }
      row.active=h.run('G.emps.reduce((n,e)=>n+cultureFirms(e).filter(w=>w.st===2&&!w.h).length,0)');
      row.mirrors.push(...h.run(`(()=>{const vals=[];for(let i=0;i<8;i++){const t=now(),m=StarsMirror.build(1,{cosmeticSeed:1,log:[],news:[]});vals.push([now()-t,JSON.stringify(m).length]);}return vals.slice(2);})()`));
    }
    out.push({n,arms:Object.fromEntries(Object.entries(groups).map(([k,v])=>[k,{...v,months:measure(v.months),days:measure(v.days),mirror:measure(v.mirrors.map(t=>t[0]))}]))});
  }
  return {input:path.basename(file),sha:sha(save),size,rounds,out};
}
assert(['compare','bench'].includes(mode));
console.log(JSON.stringify(mode==='compare'?compare():benchmark(),null,2));
