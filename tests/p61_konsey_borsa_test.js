'use strict';

const assert = require('node:assert/strict');
const {fresh} = require('./helpers/dispatch-fixture');
const {setup} = require('./helpers/96a-fixture');
const {test,end} = require('./helpers/95e-fixture').harness();
const broad = process.env.STARS_P61_POLICY === 'broad';

function world(){
  const h = fresh(0,process.env.STARS_ROOT || undefined);
  h.run(setup);
  h.run(`
    port(G.emps[2],2);port(G.emps[3],1);
    G.cfg.council='normal';G.crisis={stage:0,over:false};
    G.council={name:'Konsey',members:[0,1,2,3],founder:0,president:0,laws:{},targeted:{},pariahs:{},terms:{0:1},treasury:0,voteIn:0,agenda:[]};
    for(const e of G.emps){e.res.etk=500;e.threat=0;}
    for(const id of [1,2]){G.emps[id].inc.ala=-20;G.emps[id].res.ala=0;}
    function proposal(key,age=22,backers=[1,2],by=1){return {key,age,backers,by,target:null};}
    function campaign(){prepareCouncilVote();return G.council.campaign?.key;}
    function putToVote(){const c=G.council.campaign;G.council.campaign=null;startCouncilVote(c);return G.council.vote?.key;}
    function cast(yes){return castCouncilVote(G.p,yes,councilVoteToken(G.council.vote));}
  `);
  return h;
}

test('A/E · İlk Ticaret Standardı ve gerçek kriz başka teklifi tüketmez',()=>{
  const h = world();
  h.run(`G.council.firstLaw='ticaretStd';G.council.agenda=[proposal('arastirma')];G.crisis.stage=1;`);
  assert.equal(h.run('campaign()'),'ticaretStd');
  assert.equal(h.run('G.council.campaign.agenda'),null);
  assert.equal(h.run('putToVote()'),'ticaretStd');
  assert.equal(h.run('G.council.agenda[0].key'),'arastirma');
  h.run('cast(true)');
  assert.equal(h.run('campaign()'),'birlesme');
  assert.equal(h.run('putToVote()'),'birlesme');
  assert.equal(h.run('G.council.agenda[0].key'),'arastirma');
  h.run('cast(true);G.crisis.over=true;');
  assert.equal(h.run('campaign()'),'arastirma');
});

test('B/C · Parya sırası kolun kuralına uyar, borsa kararı ret ve insan oyunu korur',()=>{
  const h = world();
  h.run(`G.council.agenda=[proposal('borsaKur')];G.emps[3].threat=100;`);
  assert.equal(h.run('campaign()'),'parya');
  assert.equal(h.run('putToVote()'),'parya');
  assert.equal(h.run('G.council.vote.target'),3);
  h.run('cast(true);G.emps[2].threat=150;');
  assert.equal(h.run('campaign()'),broad?'borsaKur':'parya');
  if(!broad){
    h.run('G.council.campaign=null;G.emps[2].threat=0;');
    assert.equal(h.run('campaign()'),'borsaKur');
  }
  assert.equal(h.run('putToVote()'),'borsaKur');
  assert.equal(h.run('G.council.vote.yes.includes(0)||G.council.vote.no.includes(0)'),false);
  assert(h.run("(()=>{const v=G.council.vote,ids=v.yes.concat(v.no);return new Set(ids).size===ids.length&&v.yes.includes(2);})()"),
    'Öneriyi destekleyen devletin tek EVET oyu var');
  h.run('G.p.res.etk=2500;G.p.civics=["council"];');
  assert(h.run('cast(false).ok'));
  assert(h.run('!G.council.lastVote.passed&&!marketOpen()&&borsaKurRejectedRecently()'));
  h.run('G.emps[2].threat=150;');
  assert.equal(h.run('campaign()'),'parya');
});

test('D · Limansız tüccar ve desteksiz otomatik son seçenek borsa açmaz',()=>{
  const h = world();
  h.run(`
    const o=G.emps[1];o._pers=o.mizac='tuccar';
    G.sys[3].planets[0].col.b.liman=0;G.sys[2].planets[0].col.b.liman=0;
    G.council.members=[0,1];G.council.agenda=[proposal('borsaKur',40,[1])];
  `);
  assert.equal(h.run("borsaKurNeed(G.emps[1]).d"),0);
  assert.equal(h.run("agendaDesire(G.emps[1],'borsaKur')"),0);
  assert.notEqual(h.run('campaign()'),'borsaKur');
  h.run('G.council.campaign=null;openResolutions=()=>["borsaKur"];');
  assert.equal(h.run('campaign()'),undefined);
  assert.equal(h.run('marketOpen()'),false);
});

test('E/F · Geçersizleşen parya yerine gelen yasa kendi üç aylık kampanyasını alır',()=>{
  const h = world();
  h.run(`G.council.agenda=[proposal('borsaKur')];G.emps[3].threat=100;`);
  assert.equal(h.run('campaign()'),'parya');
  h.run('G.emps[3].threat=0;');
  assert.equal(h.run('putToVote()'),undefined);
  assert(h.run("!G.council.vote&&!marketOpen()&&G.council.campaign.key==='borsaKur'&&G.council.campaign.left===3"));
  assert.equal(h.run('putToVote()'),'borsaKur');
});

test('G · Destek ve yaş korunur, üye olmayanlar çift ağırlık yazamaz, geçersiz yasa masaya gelmez',()=>{
  const h = world();
  h.run(`
    G.cfg.council='seyrek';
    G.council.agenda=[proposal('arastirma',43,[1,1,2,4,0]),proposal('bilim',42,[2,3],2),
      proposal('gocSerbest',1,[1]),proposal('madenTekel',2,[1]),proposal('muhafiz',3,[1]),proposal('silahsiz',4,[1])];
    G.council.laws.bilim=true;
    agendaDesire=(e,key)=>key==='serbest'?1:0;
    agendaTick();
  `);
  assert(h.run("G.council.agenda.length<=6&&G.council.agenda.some(a=>a.key==='serbest')"),
    h.run('JSON.stringify(G.council.agenda)'));
  if(broad){
    assert.equal(h.run("G.council.agenda.length"),6);
    assert.equal(h.run("JSON.stringify(G.council.agenda[0].backers)"),'[1,2]');
    assert.equal(h.run('G.council.agenda[0].age'),44);
    assert.equal(h.run('topAgenda(openResolutions(),true).key'),'arastirma');
  }else{
    assert(h.run("!G.council.agenda.some(a=>a.key==='arastirma')"));
    assert(h.run("!['arastirma','bilim'].includes(topAgenda().key)"));
  }
  h.run('G.emps[1].dead=true;agendaTick();');
  assert.equal(h.run("G.council.agenda.some(a=>a.by===1)"),false);
});

test('G · Aktif kampanya Save8 üzerinden aynı harcamasız kararı ve oy sırasını üretir',()=>{
  const h = world();
  h.run(`G.council.agenda=[proposal('arastirma'),proposal('gocSerbest',1,[2],2)];
    campaign();if(!deserialize(serialize()))throw Error('Fikstür kaydı açılamadı');
    var raw=serialize(),rng=RND_STATE;`);
  assert.equal(h.run('G.council.campaign.key'),'arastirma');
  h.run('putToVote();cast(true);var after=serialize(),r1=RND_STATE;');
  assert(h.run("deserialize(raw)&&RND_STATE===rng"));
  h.run('putToVote();cast(true);');
  assert(h.run('after===serialize()&&RND_STATE===r1'),h.run(`JSON.stringify({
    rng:[r1,RND_STATE], diff:Object.keys(JSON.parse(after)).filter(k=>JSON.stringify(JSON.parse(after)[k])!==JSON.stringify(JSON.parse(serialize())[k]))
  })`));
  assert(h.run("!G.council.agenda.some(a=>a.key==='arastirma')&&G.council.agenda.some(a=>a.key==='gocSerbest')"));
});

test('F · İnsan bedelli tasarı sunar, kampanya yürür ve kayıtlı EVET/HAYIR yalnız doğru belirteçle işlenir',()=>{
  const h = world();
  h.run(`var start=G.p.res.etk,bill=proposeBill(G.p,'borsaKur');`);
  assert(h.run('bill.ok&&G.p.res.etk===start-120&&G.council.campaign.left===3'));
  assert(h.run('bribeVote(G.p,G.emps[1],50,"yes").ok'));
  h.run('putToVote();');
  assert(h.run('G.council.vote.key==="borsaKur"&&!G.council.vote.yes.includes(0)&&!G.council.vote.no.includes(0)'));
  assert.equal(h.run('castCouncilVote(G.p,true,"geçersiz").ok'),false);
  assert(h.run('cast(true).ok&&G.council.lastVote.yes.includes(0)&&!cast(true).ok'));
});

end();
