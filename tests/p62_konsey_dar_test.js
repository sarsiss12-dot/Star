'use strict';

const assert=require('node:assert/strict');
const {fresh}=require('./helpers/dispatch-fixture');
const {setup}=require('./helpers/96a-fixture');
const {test,end}=require('./helpers/95e-fixture').harness();

function world(){
  const h=fresh(0,process.env.STARS_ROOT || undefined);
  h.run(setup);
  h.run(`
    G.cfg.council='normal';G.crisis={stage:0,over:false};
    G.council={name:'Konsey',members:[0,1,2,3],founder:0,president:0,laws:{},targeted:{},
      pariahs:{},terms:{0:1},treasury:0,voteIn:0,agenda:[]};
    for(const e of G.emps){e.res.etk=500;e.threat=0;}
    function proposal(key,age=2,backers=[1,2],by=1){return {key,age,backers,by,target:null};}
    function putToVote(){const c=G.council.campaign;G.council.campaign=null;startCouncilVote(c);}
  `);
  return h;
}

test('Eski kayıt yanlış bağlanmış gündemi saklar, başka yasa bu desteği ve sponsoru kullanamaz',()=>{
  const h=world();
  h.run(`G.council.firstLaw='ticaretStd';G.council.agenda=[proposal('arastirma')];
    prepareCouncilVote();G.council.campaign.agenda=G.council.agenda[0];
    if(!deserialize(serialize()))throw Error('Eski kampanya fikstürü açılamadı');
    var prior=JSON.stringify(G.council.agenda);putToVote();`);
  assert(h.run("G.council.vote.key==='ticaretStd'&&G.council.vote.sponsor===null"));
  assert(h.run('JSON.stringify(G.council.agenda)===prior'));
});

test('Mükerrer destek ve vasal aynı ağırlığı iki kez yazamaz',()=>{
  const h=world();
  h.run(`G.emps[3].overlord=2;
    G.council.agenda=[proposal('arastirma',4,[1,1,2,2,0,3,4])];
    prepareCouncilVote();putToVote();`);
  assert(h.run(`(()=>{
    const v=G.council.vote, ids=v.yes.concat(v.no);
    return v.key==='arastirma'&&v.yes.includes(1)&&v.yes.includes(2)&&
      new Set(ids).size===ids.length&&![0,3,4].some(id=>ids.includes(id));
  })()`),'yalnız üye 1 ve 2 destekçi oyu yazmalı');
});

test('Geçersiz parya eski ikna ve Etkiyi yeni tasarıya taşımaz',()=>{
  const h=world();
  h.run(`G.council.agenda=[proposal('arastirma')];G.emps[3].threat=100;
    prepareCouncilVote();var old=G.council.campaign;
    var paid=bribeVote(G.p,G.emps[1],50,'yes');
    var material=G.p.res.min, influence=G.p.res.etk;
    G.emps[3].threat=0;putToVote();`);
  assert(h.run("old.key==='parya'&&paid.ok&&!!old.bribed[1]"));
  assert(h.run(`!G.council.vote&&G.council.campaign.key==='arastirma'&&G.council.campaign.left===3&&
    !Object.keys(G.council.campaign.bribed).length&&!G.council.campaign.blackmailed.length&&
    G.p.res.min===material&&G.p.res.etk===influence`),'sonraki oylama yeni üç ay almalı, ikna ve ödeme taşınmamalı');
});

test('Konseyden ayrılan sponsorun tasarısı açık oya dönüşmez',()=>{
  const h=world();
  h.run(`G.council.agenda=[proposal('arastirma')];prepareCouncilVote();
    G.council.members=G.council.members.filter(id=>id!==1);putToVote();`);
  assert(h.run("!G.council.vote&&G.council.campaign.key!=='arastirma'&&G.council.campaign.left===3"));
});

test('Açık kampanya kuyruk yaş sınırını aşsa da yalnız kendi maddesini tüketir',()=>{
  const h=world();
  h.run(`G.council.agenda=[proposal('arastirma',36),proposal('bilim',8,[2],2)];
    prepareCouncilVote();agendaDesire=(e,key)=>key==='serbest'?1:0;agendaTick();
    var retained=G.council.agenda.some(a=>a.key==='arastirma');putToVote();`);
  assert(h.run("retained&&G.council.vote?.key==='arastirma'&&G.council.agenda.some(a=>a.key==='bilim')&&G.council.agenda.some(a=>a.key==='serbest')"));
});

test('Bozuk destek listesi boş oy ağırlığı alır',()=>{
  const h=world();
  h.run(`G.council.agenda=[proposal('bilim',3,{1:true}),proposal('arastirma')];prepareCouncilVote();putToVote();`);
  assert(h.run("G.council.vote.key==='arastirma'&&G.council.vote.yes.includes(1)"));
});

test('Borsa için ihtiyaç yoksa teklif yok, kampanya puanı ayrı kalır',()=>{
  const h=world();
  h.run(`G.emps[1]._pers=G.emps[1].mizac='tuccar';G.emps[1].colonies=[];`);
  assert.equal(h.run("borsaKurNeed(G.emps[1]).d"),0);
  assert.equal(h.run("agendaDesire(G.emps[1],'borsaKur')"),0);
  assert(h.run("agendaDesire(G.emps[1],'borsaKur',true)>.45"));
});

end();
