/* Append to the P60 observer. No offers, votes, resources or RNG are created here. */
(() => {
 const log = T.councilAudit = {sessions:[], ballots:[]};
 let session = null;
 const readSession = () => aiWithPreservedPowerCache(() => {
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
 const snapshot = () => {
  const save = serialize(), rng = RND_STATE;
  const fields = [[G.council,'pariahs'],...G.emps.map(e => [e,'_prof'])]
   .map(([owner,key]) => [owner,key,Object.getOwnPropertyDescriptor(owner,key)]);
  let data;
  try { data = readSession(); }
  finally {
   for(const [owner,key,descriptor] of fields){
    if(descriptor)Object.defineProperty(owner,key,descriptor);
    else delete owner[key];
   }
  }
  if(serialize()!==save||RND_STATE!==rng)throw Error('Konsey gözlemcisi Save8 veya RNG yazdı');
  log.readOnlyChecks = (log.readOnlyChecks||0)+1;
  return data;
 };
 const prepare = prepareCouncilVote;
 prepareCouncilVote = function(){
  if(!G.council||G.council.dead||G.council.vote||G.council.campaign)return prepare.apply(this,arguments);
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
  const closing = session;
  session = null;
  const before = (G.council?.agenda||[]).map(a => a.key);
  const result = start.apply(this,arguments);
  const c = G.council;
  if(closing){
   closing.campaignEnd = G.day;
   closing.removed = before.filter(key => !(c.agenda||[]).some(a => a.key===key));
   closing.ballot = c.vote?.key??(c.lastVote?.ended===G.day?c.lastVote.key:null);
   closing.replacement = c.campaign?.key??null;
   closing.humansWaiting = c.vote ? c.members.filter(id => !G.emps[id].ai&&!c.vote.yes.includes(id)&&!c.vote.no.includes(id)) : [];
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
