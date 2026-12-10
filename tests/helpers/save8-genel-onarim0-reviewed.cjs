'use strict';
/* SAVE8-GENEL-ONARIM.0 koruma adaptörü (Claude).
   stripSave8Onarim0(ad, kaynak): incelenmiş hunk'ları tam metinle geri alır → PR #106 (bbd24e3c) baytları; özet denetlenir.
   Koruma zincirinin EN BAŞINDA çağrılır (map-preservation: isMapInfrastructurePreserved). Hunk'lar
   `node tools/save8-onarim0-reviewed-gen.cjs bbd24e3c tests/helpers/save8-genel-onarim0-reviewed.json main.js map.js ui.js news.js inbox.js diplomacy.js`
   ile üretilir; serbest normalizasyon değildir, incelenmemiş her değişiklik özet denetiminde FAIL verir. */
const assert=require('assert/strict'),crypto=require('crypto');
const reviewed=require('./save8-genel-onarim0-reviewed.json');
const sha=s=>crypto.createHash('sha256').update(s).digest('hex');
function stripSave8Onarim0(name,source){
 const r=reviewed[name];if(!r)return source;
 if(sha(source)!==r.afterSha256)return source;   /* incelenen aday baytları değilse dokunma: eski kilit kendi hash'iyle karar verir */
 for(const h of r.hunks)assert.equal(source.split(h.after).length,2,name+' exact reviewed SAVE8-GENEL-ONARIM.0 hunk');
 for(const h of r.hunks)source=source.replace(h.after,()=>h.before);
 assert.equal(sha(source),r.beforeSha256,name+' exact source before SAVE8-GENEL-ONARIM.0 (PR #106 bbd24e3c)');
 return source;
}
module.exports={stripSave8Onarim0,reviewed};
