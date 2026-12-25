'use strict';
/* HABITAT-KÜLTÜR-HAZIRLIK.0 D7: yeni habitat kurma genel erişimi kapandı (habitatAccess → "İnşaat kültürü ile açılacak").
   Eski paketlerin testleri habitatı FİKSTÜR olarak kullanıyordu (habitat + Aether Ayırıcısı ile yörünge toplayıcısı karşılıklı kilidi,
   habitat kolonisinde yatak binası reddi). Bu kurallar MEVCUT (eski kayıttaki) habitatlar için sürer; fikstür artık "eski kayıtta kurulu
   habitat" olarak, motorun kendi buildHabitat'ı ile ve yalnız erişim kapısı geçici açılarak kurulur. Erişim kapısı yoksa (K0 / STARS_ROOT)
   buildHabitat aynen çağrılır. Yeni habitatın reddi habitat_kultur_hazirlik0_d_test.js'de ayrıca sınanır.
   KÜLTÜR-V3-ÇEKİRDEK: yeni habitat etüt + İnşaat Gemisi + süre ister; "eski kayıtta kurulu" fikstür motorun değişmeyen yerleştirmesini
   (placeHabitat) aynı denetim ve aynı bedelle çağırır. */
exports.LEGACY_HABITAT=`function legacyHabitat(e,s,p){if(typeof canBuildNewHabitat!=='function')return buildHabitat(e,s,p);
  const k=canBuildNewHabitat;canBuildNewHabitat=()=>true;try{
   if(typeof placeHabitat!=='function')return buildHabitat(e,s,p);
   const c=BUILDINGS.habitat.c;if(!canHabitat(e,s,p)||Object.keys(c).some(r=>e.res[r]<c[r]))return false;
   for(const r in c)e.res[r]-=c[r];placeHabitat(e,s,p);return true;}finally{canBuildNewHabitat=k;}}`;
