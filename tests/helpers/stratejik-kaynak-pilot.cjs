'use strict';

const strategicCorridor=`
  G.cfg.strategic=true;G.cfg.pirates=false;G.fleets=[];G.commerce=Commerce.empty();G.raids={};
  var seller=G.emps[1],buyer=G.emps[0],relayOwner=G.emps[2];
  for(const e of G.emps){e.colonies=[];e.war={};e.embargo={};e.contact={};e.pact={};e.portTransit={};e.intel={};e.aiTalk={};}
  for(const s of G.sys){
    s.lanes=[];s.owner=-1;delete s.nest;delete s.ruin;s.built={};s.cr=0;s.seen=[];s.surv=[];s.queue=[];s.rally={};
    for(const p of s.planets){p.owner=-1;p.col=null;delete p.strategic;}
  }
  for(let i=0;i<=18;i++){
    const s=G.sys[i];s.x=1000+90*i;s.y=1000;s.seen=[buyer.id,seller.id,relayOwner.id];s.surv=s.seen.slice();
    if(i>0){s.lanes.push(i-1);G.sys[i-1].lanes.push(i);}
    if(i>0&&i<18&&i%3===0)s.built.tic_ist=i===6?relayOwner.id:seller.id;
  }
  G.sys[6].owner=relayOwner.id;
  for(const [e,peer,id] of [[seller,buyer,0],[buyer,seller,18]]){
    const s=G.sys[id],pl=s.planets[0];s.owner=pl.owner=e.id;pl.t='oky';pl.col=JSON.parse(JSON.stringify(template));
    pl.col.pop=30;pl.col.b={tersane:1,liman:1,santral:2};pl.col.q=[];pl.col.e=e.id;
    e.colonies=[{s:id,p:0}];e.home=id;e.contact[peer.id]=e.pact[peer.id]=true;
    e.intel[peer.id]=e.intel[relayOwner.id]=3;e.rel[peer.id]=85;e.techs.t_lojistik=true;
    delete e.res.nul;delete e.res.aet;
  }
  seller.contact[relayOwner.id]=true;relayOwner.contact[seller.id]=true;relayOwner.portTransit[seller.id]=10000;
  var mine=G.sys[0].planets[0];mine.strategic='nul';mine.col.b.nullit_ocagi=1;
  EconomyLedger.start();
  function sailHalf(steps){for(let i=0;i<steps;i++){G.day+=.5;Commerce.tick(.5);}}
`;

module.exports={strategicCorridor};
