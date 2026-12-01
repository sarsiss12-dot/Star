'use strict';

const assert = require('node:assert/strict');
const {fresh} = require('../../tests/helpers/dispatch-fixture');
const {strategicCorridor} = require('../../tests/helpers/stratejik-kaynak-pilot.cjs');

const game = fresh();
game.run(strategicCorridor.replace('buyer=G.emps[0]', 'buyer=G.emps[3]'));
game.run(`
  seller.ai=buyer.ai=true;
  var depositSystem=G.sys[0], otherSystem=G.sys[26], other=otherSystem.planets[0];
  territoryOwnerSet(otherSystem,seller.id);territoryOwnerSet(other,seller.id);
  other.col=JSON.parse(JSON.stringify(mine.col));other.col.b={};other.col.q=[];
  seller.colonies.push({s:otherSystem.id,p:other.i});seller.home=otherSystem.id;
  seller.techs.m_nullit=true;delete buyer.techs.m_nullit;
  for(let i=0;i<4;i++)strategicExtraction(seller);
  seller.contact[buyer.id]=buyer.contact[seller.id]=true;
  seller.war[buyer.id]=buyer.war[seller.id]=true;
  captureSystem(depositSystem,buyer.id);
  strategicExtraction(buyer);strategicExtraction(seller);
  var firstCapture={owner:mine.owner,seller:seller.res.nul,buyer:buyer.res.nul||0};
`);
assert(game.run(`mine.owner===buyer.id&&mine.col.b.nullit_ocagi===1
  &&seller.res.nul===4&&!(buyer.res.nul||0)&&!seller.dead`));
game.run(`
  buyer.techs.m_nullit=true;
  var expected=colonyStaffing(mine.col);
  strategicExtraction(buyer);
  captureSystem(depositSystem,seller.id);
  var expectedAfter=colonyStaffing(mine.col);
  strategicExtraction(buyer);strategicExtraction(seller);
`);
assert(game.run(`mine.owner===seller.id&&mine.col.b.nullit_ocagi===1
  &&buyer.res.nul===expected&&seller.res.nul===4+expectedAfter`));
assert(game.run(`seller.colonies.some(c=>c.s===0)&&buyer.colonies.every(c=>c.s!==0)`));
console.log(JSON.stringify(JSON.parse(game.run(`JSON.stringify({
  contestedSystem:depositSystem.id, seller:seller.id, buyer:buyer.id,
  originalStock:4, firstCapture,
  recapturedBy:mine.owner, deposits:mine.strategic,
  stocks:{seller:seller.res.nul,buyer:buyer.res.nul}, facility:mine.col.b.nullit_ocagi
})`)),null,2));
