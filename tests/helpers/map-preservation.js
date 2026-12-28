'use strict';
const {createHash}=require('crypto');
// 96D: shared Canvas character portrait prefix is reviewed; camera/input/fleet pins unchanged.
// 95D: reviewed procedural emblem renderer and identity tap; dedicated identity,
// map, war-preview tests and existing negative guards cover the extensions.
// 94C: sprite-prefix hash remains frozen. Authorized affine transform
// and screen-distance picking are covered by faz94c_camera_trade_test. Camera/input/frustum and fleet
// heading now use reviewed 94D hashes; dedicated gesture, inverse transform
// and native raster tests cover the authorized behavior changes.
// Historical referans-sha.json remains intact. Arbitrary changes still fail.
// SAVE8-GENEL-ONARIM.0: draw → _drawBody sarmalayıcısı + mapHideCache; tam metin hunk geri alımı (save8-genel-onarim0-reviewed).
function isMapInfrastructurePreserved(source){
  // KÜLTÜR-V3-BOYUTSAL.3 B: seçili filonun portal bacağı hat çizgisiyle bağlanmaz; tam metin hunk geri alımı → #143 (720dbffb) map.js baytları.
  {const b3=require('./kultur-v3-boyutsal3-map-reviewed.json'),h=s=>createHash('sha256').update(s).digest('hex');
   if(h(source)===b3.afterSha256){
    for(const {before,after} of b3.hunks){if(source.split(after).length!==2)return false;source=source.replace(after,()=>before);}
    if(h(source)!==b3.beforeSha256)return false;
   }}
  // KÜLTÜR-V3-AĞAÇLAR-3: fleetVisible sessiz filo ve warp satırları; tam metin hunk geri alımı → #137 (b3ebb7ee) map.js baytları.
  {const kv=require('./kultur-v3-agaclar3-map-reviewed.json'),h=s=>createHash('sha256').update(s).digest('hex');
   if(h(source)===kv.afterSha256){
    for(const {before,after} of kv.hunks){if(source.split(after).length!==2)return false;source=source.replace(after,()=>before);}
    if(h(source)!==kv.beforeSha256)return false;
   }}
  // SAVUNMA-BORSA-V1 (#133): kalkan / Nötronyum harita katmanı; tam metin hunk geri alımı → #132 (a165367c) map.js baytları.
  {const sb=require('./savunma-borsa-v1-map-reviewed.json'),h=s=>createHash('sha256').update(s).digest('hex');
   if(h(source)===sb.afterSha256){
    for(const {before,after} of sb.hunks){if(source.split(after).length!==2)return false;source=source.replace(after,()=>before);}
    if(h(source)!==sb.beforeSha256)return false;
   }}
  // TEKNİK-KABUL.0 B11: aktif hiper röle hattı katmanı (drawRelayLegs); tam metin hunk geri alımı → #118 (3bd83503) map.js baytları.
  {const tk=require('./teknik-kabul0-map-reviewed.json'),h=s=>createHash('sha256').update(s).digest('hex');
   if(h(source)===tk.afterSha256){
    for(const {before,after} of tk.hunks){if(source.split(after).length!==2)return false;source=source.replace(after,()=>before);}
    if(h(source)!==tk.beforeSha256)return false;
   }}
  // FED-HARITA-TICARET-UX.0 (34): orta ölçek materyal simgeleri; tam metin hunk geri alımı → PR #113 (f5bf7200) map.js baytları.
  // Yalnız aday SHA'sı tam eşleşince uygulanır; sonucun K0 SHA'sına dönmesi zorunlu (gevşek normalizasyon yok).
  {const fht=require('./fed-harita-ticaret-ux0-map-reviewed.json'),h=s=>createHash('sha256').update(s).digest('hex');
   if(h(source)===fht.afterSha256){
    for(const {before,after} of fht.hunks){if(source.split(after).length!==2)return false;source=source.replace(after,()=>before);}
    if(h(source)!==fht.beforeSha256)return false;
   }}
  source=require('./savas-diplomasi-federasyon0-reviewed.cjs').stripSavasDiplomasiFederasyon0('map.js',source);
  // ÖZEL MATERYALLER V2: yalnız gözden geçirilmiş etiket eki. Kamera, tıklama ve filo kısmı aynı hash'lerle sınanır.
  const label="        const systemLabel=s.name+(ports?' ⚓'+(ports>1?'×'+ports:''):'');";
  const ore=[
    "        let ore='';",
    "        if(z>.38&&G.cfg.strategic&&this.strategicLabels!==false){",
    "          for(const pl of s.planets){if(strategicDepositKnown(G.p,s,pl))ore+=' '+STRATEGIC[pl.strategic].ico;}",
    "        }",
    label.slice(0,-1)+'+ore;'
  ].join('\n');
  source=source.replace(ore,label);
  // FİLO-HIZLI-SEÇİM.0: görünür, seçili filo için tek Canvas halkası; kamera korumasına dahil değil.
  source=source.replace('      if (f === this.sel) UI.fleetQuickRing(g, f, p);\n','');
  source=require('./save8-genel-onarim0-reviewed.cjs').stripSave8Onarim0('map.js',source);
  // The pilot's shield variant reuses the exact battleship sprite.
  source=source.replace("    const art = ART_MAP[cls==='hzir'?'zir':cls] || ART_MAP.kor;",
    '    const art = ART_MAP[cls] || ART_MAP.kor;');
  const helpers=source.indexOf('// 91D: Harita ve sistem paneli');
  const start=source.indexOf('  init(){');
  const regions=source.indexOf('  // Yalnız keşfedilmiş sistemlerin');
  const fleet=source.indexOf('  drawFleet(');
  const end=regions<0?source.indexOf('\n\n  draw(t){'):regions;
  const prefixEnd=helpers<0?source.indexOf('const View ='):helpers;
  if(prefixEnd<0||start<0||end<=start||fleet<=end)return false;
  const parts=[source.slice(0,prefixEnd),source.slice(start,end),source.slice(fleet)];
  const expected=[
    ['d828073fbddcaedcb411f1a853b20fcfe1e7b63fb9a4872daf8da02403c0ca06', '46c321133ccf37c51079522637bc8e839663ac09cfb3ae696ccc14000f03537b', '3a9500d3af286a299bc8e783174af8d5a61e63c4bc607b44fd593e1ec64f6c65'],
    // Doğrulanmış p57 kaynağı a8c07e18; harita p56'dan beri değişmedi.
    ['6fcaaebc70b4dc62ca29b3368be963c87e7d6789075117b8c44288afe12109dd', 'f6e9224d8aa99a096491f98038dc88914e512f036d62afcdec226b7c99fa4b6c', '3a9500d3af286a299bc8e783174af8d5a61e63c4bc607b44fd593e1ec64f6c65']
  ];
  const hashes=parts.map(part=>createHash('sha256').update(part.trimEnd()).digest('hex'));
  return expected.some(reference=>reference.every((hash,i)=>hashes[i]===hash));
}
module.exports={isMapInfrastructurePreserved};
