'use strict';
// node dogal-fark.cjs <K0> <aday> <boyut> <AI> <tohum> <son ay> <çıktı.json>
// İki kesintisiz simülasyonda ilk ürün ayrışması ve ilişkiler dışındaki alanlar.
const fs=require('node:fs');
const {createHash}=require('node:crypto');
const {runtime}=require('../../tests/helpers/runtime');
const [k0,aday,size,ai,seed,last,out]=process.argv.slice(2);
const sha=x=>createHash('sha256').update(x).digest('hex');
const arms=[k0,aday].map(root=>{
  const h=runtime({root});
  h.run(`resetSetupNaming();setupGame({...CFG,seed:${Number(seed)},size:${JSON.stringify(size)},aiCount:${Number(ai)}});
    G.autoSave=false;
    function followMonth(){
      const target=Math.floor(G.day/30)+1;
      while(Math.floor(G.day/30)<target){
        G.day+=.5;dailyTick(.5);structTick(.5);colonyBuildTick(.5);autoExploreTick();
      }
      monthTick();
    }
    function relationFacts(pairs){
      return pairs.map(([id,n])=>{const e=G.emps[id],o=G.emps[n],value=e.rel[n];
        return {id,n,me:e.name,other:o.name,type:value===null?'null':typeof value,
          value:Number.isNaN(value)?'NaN':value,contact:!!e.contact[n],war:!!e.war[n]};});
    }
  `);
  return h;
});
function delta(a,b){
  const groups={}, pairs=[], examples=[];
  function walk(x,y,p){
    if(x===y)return;
    if(x&&y&&typeof x==='object'&&typeof y==='object'&&Array.isArray(x)===Array.isArray(y)){
      for(const k of new Set([...Object.keys(x),...Object.keys(y)]))walk(x[k],y[k],`${p}.${k}`);
      return;
    }
    const rel=p.match(/^\$\.emps\.(\d+)\.rel\.(\d+)$/);
    if(rel)pairs.push([Number(rel[1]),Number(rel[2])]);
    const key=p.replace(/\.\d+(?=\.|$)/g,'.#');
    groups[key]=(groups[key]||0)+1;
    if(examples.length<12)examples.push([p,x??null,y??null]);
  }
  walk(a,b,'$');
  return {groups,pairs,examples};
}
const result={size,ai:Number(ai),seed:Number(seed),months:[],first:null};
for(let m=1;m<=Number(last);m++){
  for(const h of arms)h.run('followMonth()');
  const raw=arms.map(h=>h.run('serialize()'));
  const info=raw.map(s=>JSON.parse(s));
  const {groups,pairs,examples}=raw[0]===raw[1]?{groups:{},pairs:[],examples:[]}:delta(...info);
  const row={month:m,day:info[0].day,sha:raw.map(sha),rng:info.map(s=>s.rs),groups};
  result.months.push(row);
  if(!result.first&&raw[0]!==raw[1]){
    result.first={...row,examples,facts:arms.map(h=>JSON.parse(h.run(`JSON.stringify(relationFacts(${JSON.stringify(pairs.slice(0,12))}))`)))};
  }
  if(m%30===0||m===Number(last)||result.first?.month===m){
    fs.writeFileSync(out,JSON.stringify(result,null,2)+'\n');
    console.log(JSON.stringify(row));
  }
}
