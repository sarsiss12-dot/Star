/* Append to the P60 observer. No offers, votes, resources or RNG are created here. */
(() => {
 const log = T.councilAudit = {sessions:[], ballots:[]};
 let session = null;
 const snapshot = () => aiWithPreservedPowerCache(() => {
  const c = G.council;
  const open = openResolutions();
  const top = topAgenda();
  return {day:G.day, first:c.firstLaw||null, crisis:crisisActive(),
   pariah:pariahCandidate()?.id??null, open, top:top?.key??null, members:c.members.map(id => {
    const e = G.emps[id];
    return {id, human:!e.ai, weight:voteWeight(e), borsa:borsaKurNeed(e),
     scores:e.ai?Object.fromEntries(open.map(key => [key,agendaDesire(e,key)])):null};
   }),
   agenda:(c.agenda||[]).map(a => ({...a,backers:a.backers.slice(),
    weight:a.backers.reduce((sum,id) => sum+voteWeight(G.emps[id]),0)}))};
 });
 const prepare = prepareCouncilVote;
 prepareCouncilVote = function(){
  if(G.council?.dead||G.council?.vote||G.council?.campaign)return prepare.apply(this,arguments);
  const before = snapshot();
  const result = prepare.apply(this,arguments);
  const c = G.council.campaign;
  if(c){
   session = {...before, choice:c.key, sponsor:c.sponsor, linked:c.agenda?.key??null,
    rule:c.key===before.first?'ilk':c.key==='birlesme'&&before.crisis?'kriz':
     c.key==='parya'&&before.pariah!==null?'parya':c.agenda?.key===c.key?'gündem':'yedek'};
   log.sessions.push(session);
  }
  return result;
 };
 const start = startCouncilVote;
 startCouncilVote = function(campaign){
  const before = (G.council?.agenda||[]).map(a => a.key);
  const result = start.apply(this,arguments);
  const c = G.council;
  if(session){
   session.campaignEnd = G.day;
   session.removed = before.filter(key => !(c.agenda||[]).some(a => a.key===key));
   session.ballot = c.vote?.key??(c.lastVote?.ended===G.day?c.lastVote.key:null);
   session.humansWaiting = c.vote ? c.members.filter(id => !G.emps[id].ai&&!c.vote.yes.includes(id)&&!c.vote.no.includes(id)) : [];
   session = null;
  }
  return result;
 };
 const finish = finishCouncilVote;
 finishCouncilVote = function(){
  const previous = G.council?.lastVote;
  const result = finish.apply(this,arguments);
  const c = G.council;
  if(c?.lastVote&&c.lastVote!==previous)log.ballots.push({...c.lastVote,laws:{...c.laws},targeted:{...c.targeted}});
  return result;
 };
})();
