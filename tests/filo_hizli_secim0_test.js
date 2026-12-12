'use strict';
const assert=require('node:assert/strict');
const {createHash}=require('node:crypto');
const {runtime}=require('./helpers/runtime');
const legacy=process.env.STARS_FQ_LEGACY;
const world=(size,ai,root)=>{
  const h=runtime({root});
  h.run(`setupGame({...CFG,size:${JSON.stringify(size)},aiCount:${ai},seed:11}); G.speed=0;
    const fqAdd=(name,ships=['kor'],e=G.p)=>newFleet(e,G.p.home,ships.map(c=>({c})),name);
    const fqMain=fqAdd('Muhafız',['kor','ins','kor']), fqNext=fqAdd('Keşif',['bil']),
      fqOther=fqAdd('Yedek'), fqEnemy=fqAdd('Yabancı',['kor'],G.emps[1]);
    const fqPin=f=>{View.sel=f;UI.act('fleetQuickPin',String(f.id));};
    const fqPick=f=>UI.act('fleetQuickSelect',String(f.id));`);
  return h;
};
const h=world('ulu',9);
const checks=[];
function check(name,fn){fn();checks.push(name);console.log('PASS '+name);}
check('Sivil ve yabancı filolar elenir; silahlı karma filo tek kayıt alır',()=>{
  assert.equal(h.run(`fqPin(fqEnemy);fqPin(fqNext);fqPin(fqMain);
    UI.fleetQuickRefresh();UI.fleetQuickState().pins.size`),1);
  assert.equal(h.run(`UI.fleetQuickState().pins.get(fqMain.id)===fqMain`),true);
  assert.equal(h.run(`UI.act('fleetQuickPin',String(fqOther.id));UI.fleetQuickState().pins.size`),1);
});
check('Seçim ve halkanın kimliği; kamera, pan ve takip aynı',()=>{
  assert.equal(h.run(`fqPin(fqOther);View.cam={x:91,y:124,z:.84};View._pan={x1:200};
    const fqCamera=JSON.stringify([View.cam,View._pan,View.aimFleet]);fqPick(fqMain);
    View.sel===fqMain&&UI.cur==='filo'&&UI.fleetQuickState().highlight===fqMain.id&&
    fqCamera===JSON.stringify([View.cam,View._pan,View.aimFleet])`),true);
});
check('Hareket, savaş, takviye ve yeniden adlandırmada kimlik korunur',()=>{
  assert.equal(h.run(`fqMain.name='Birinci & İkinci';fqMain.mv={to:fqMain.sys};fqMain.sys=-1;
    fqMain.combat=1;fqMain.ships.push({c:'kor',h:1});UI.fleetQuickRefresh();
    UI.fleetQuickState().pins.get(fqMain.id)===fqMain&&$('fleetQuickbar').innerHTML.includes('Birinci &amp; İkinci')`),true);
});
check('Ayırma, birleşme ve yeni filo kayıp bağlantıyı devralmaz',()=>{
  assert.equal(h.run(`fqMain.mv=null;fqMain.sys=G.p.home;fqMain.combat=0;
    View.sel=fqMain;UI.splitFleet();const fqSplit=G.fleets.at(-1);
    const fqS=!UI.fleetQuickState().pins.has(fqSplit.id)&&UI.fleetQuickState().pins.has(fqMain.id);
    const fqM=mergeFleetInto(G.p,fqOther,[fqMain]).ok;
    UI.fleetQuickRefresh();fqPick(fqMain);
    fqS&&fqM&&View.sel===fqOther&&UI.fleetQuickState().pins.size===1&&UI.fleetQuickState().pins.has(fqOther.id)`),true);
});
check('Tam kayıp ve sahiplik değişiminde eski bağ temizlenir',()=>{
  assert.equal(h.run(`const fqLost=fqAdd('Kayıp');fqPin(fqLost);fleetLost(fqLost,'combat');fqLost.ships=[];
    fqOther.e=G.emps[1].id;UI.fleetQuickRefresh();fqPick(fqLost);
    $('fleetQuickbar').hidden&&UI.fleetQuickState().pins.size===0`),true);
});
check('Terhis ve artı filo aynı toplam sayıda da eski bağı kaldırır',()=>{
  assert.equal(h.run(`const fqDis=fqAdd('Terhis');fqPin(fqDis);fleetLost(fqDis,'disband');
    G.fleets.splice(G.fleets.indexOf(fqDis),1);const fqCreated=fqAdd('Yeni');UI.fleetQuickRefresh();fqPick(fqDis);
    !UI.fleetQuickState().pins.has(fqDis.id)&&!UI.fleetQuickState().pins.has(fqCreated.id)`),true);
});
check('Kaydet/yükle ve aynı tohumla yeni galaksi kimlikleri eşleştirmez',()=>{
  assert.equal(h.run(`const fqSave=fqAdd('Kayıt');fqPin(fqSave);const fqRaw=serialize();
    const fqOk=deserialize(fqRaw);UI.fleetQuickRefresh();const fqEmpty=$('fleetQuickbar').hidden;
    const fqAgain=G.fleets.find(f=>f.id===fqSave.id);fqPin(fqAgain);
    setupGame({...CFG,size:'ulu',aiCount:9,seed:11});UI.fleetQuickRefresh();
    fqOk&&fqEmpty&&$('fleetQuickbar').hidden`),true);
});
for(const [size,ai] of [['ulu',9],['s500',16]])check(`${size}/${ai} üç ay sonunda Save8 ve RNG birebir eşit`,()=>{
  const a=world(size,ai),b=world(size,ai);
  const starting=a.run('serialize()');
  assert.equal(b.run('serialize()'),starting);
  a.run('fqPin(fqMain);fqPin(fqOther);fqPick(fqMain);fqPick(fqOther);fqPin(fqOther);');
  const run=`const fqSource=G.sys[fqMain.sys];
    const fqTarget=fqSource.lanes.find(id=>findPathAllowed(G.p,fqMain,fqSource.id,id)?.length);
    const fqOrdered=orderMove(fqMain,fqTarget);
    for(let d=0;d<90;d++){G.day++;dailyTick(1);structTick(1);colonyBuildTick(1);autoExploreTick();if(G.day%30===0)monthTick();}
    JSON.stringify([serialize(),RND_STATE,fqOrdered,fqTarget])`;
  const x=a.run(run),y=b.run(run);
  assert.equal(x,y);
  const [save,rng,ordered,target]=JSON.parse(x);
  assert.equal(ordered,true);
  console.log('  '+JSON.stringify({size,ai,days:90,target,saveSha256:createHash('sha256').update(save).digest('hex'),rng}));
});
if(legacy)check('PR #109 ile mevcut Save8 açılır; eski oynanabilir sürümün kısayol verisi yok',()=>{
  const k=world('ulu',9,legacy),raw=k.run('serialize()');
  assert.equal(h.run(`deserialize(${JSON.stringify(raw)})`),true);
  assert.equal(h.run(`UI.fleetQuickRefresh();$('fleetQuickbar').hidden`),true);
  assert.equal(JSON.parse(raw).v,8);
});
console.log(`GEÇEN: ${checks.length} KALAN: 0`);
