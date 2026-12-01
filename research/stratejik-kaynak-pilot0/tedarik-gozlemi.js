// Load after gozlem.js. This probe never supplies data to an AI decision.
const observePilotSupply = observe;
T.supplyWindows = [];
observe = function(){
 const rows = observePilotSupply();
 for(const key of STRATEGIC_IDS){
  const tech = STRATEGIC[key].apply;
  const required = key === 'nul' ? 4 : 3;
  const exporters = rows.filter(row => row.id !== 0 && row.strategic.some(product =>
   product.key === key && product.mines && product.stock >= required));
  if(!exporters.length)continue;
  for(const row of rows){
   const stock = row.strategic.find(product => product.key === key);
   if(row.id === 0 || stock.mines || stock.stock >= required)continue;
   const buyer = G.emps[row.id];
   const suppliers = new Set(aiStrategicSuppliers(buyer,key).map(seller => seller.id));
   for(const exporter of exporters){
    const seller = G.emps[exporter.id];
    T.supplyWindows.push({day:G.day,key,seller:seller.id,buyer:buyer.id,
     prereqMissing:TECHS[tech].r.filter(id => !buyer.techs[id]),
     application:stock.apply,physics:buyer.rq.fiz||null,
     economy:aiStrategicEconomyReady(buyer),ports:row.ports.length>0&&exporter.ports.length>0,
     gate:Commerce.pairGate(seller,buyer),observableProduction:suppliers.has(seller.id)});
   }
  }
 }
 return rows;
};
