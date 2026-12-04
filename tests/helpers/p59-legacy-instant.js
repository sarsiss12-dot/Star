'use strict';
// P59-BORSA-İLAN.0 R1 — eski anlaşma / gelen kutusu / MP köprüsü testleri için
// YALNIZ TEST TARAFI uyum adaptörü.
//
// P59 ile normal kaynak (ene/min/yiy/ala/tuk) iki devlet arasında siyasi
// bağlam dışında ANLIK aktarılamaz (diplomacy.js dealInstantGoodsIssue).
// Aşağıdaki eski paketler işlem atomikliğini, çift kabul / geri alma,
// gelen kutusu kimliği, MP teklif köprüsü, kayıt / yükleme sürekliliği gibi
// KENDİ konularını, `{t:'res',r:'min'|'ala'|...}` maddesini yalnız elverişli
// bir "test para birimi" olarak kullanarak sınar. Bu paketlerde R1 kapısı
// sandbox içinde nötrlenir; ürün kodu DEĞİŞMEZ ve ürün kapısı atlanamaz
// (ürün tarafında bayrak / ortam değişkeni yok).
//
// R1'in kendisi tests/p59_borsa_ilan_test.js (A1–A5) ve
// tests/p59_borsa_ilan_mp_test.js ile sınanır. research/p59-borsa-ilan0/legacy-off.cjs
// her paketi adaptörsüz (STARS_P59_LEGACY_OFF=1) ve adaptörlü koşup ilk FAIL
// satırlarını kanıt olarak yazar; tests/p59_legacy_instant_guard_test.js
// adaptörün yalnız iki işlevi nötrlediğini ve ürün kodunda atlama bayrağı
// olmadığını denetler.
const path = require('node:path');

const LEGACY_INSTANT_SUITES = new Set([
  'faz95e_news_test.js',
  'faz95c1_diplomacy_test.js',
  'faz86e_diplomacy_center_test.js',
  'faz85e_event_inbox_continuity_test.js',
  'faz86b_deal_engine_test.js',
  'faz86c_1_quote_effective_plan_test.js',
  'faz86c_2_transaction_test.js',
  'faz86c_3_ai_negotiation_test.js',
  'faz86c_4_reciprocal_offers_test.js',
  'faz86c_6_transaction_acceptance_test.js',
  'faz86c_strict_deal_ai_test.js',
  'faz86f_ai_balance_test.js',
  'faz87d_offer_repetition_test.js',
  'faz94c_camera_trade_test.js',
  'faz95e2_regression_test.js',
  'faz95e_inbox_test.js',
  'faz95e_ui_save_test.js',
  'faz96b_economy_test.js',
  'faz96c3_ui_test.js',
  'faz96h52_politics_test.js',
  'mp3_core_test.js',
  'mp4_core_test.js',
  'mp71_bridge_test.js',
  'mp74_notice_test.js',
  'mp84_notice_identity_test.js',
  'mp_deal_sys0_test.js',
  'mp_diplo5_lux_mp_test.js',
  'mp_diplo5_spynet_test.js',
  'mp_emir_guvence0_test.js',
  'mp_sync_fed0_peacewith_test.js',
  'mp_sync_fed0_resume_test.js',
  'mp_techlux0_intel_test.js',
  'mp_techlux0_test.js',
  'ticaret_ag2_tx_test.js',
]);

const LEGACY_INSTANT_SOURCE =
  'if(typeof dealInstantGoodsIssue==="function"){dealInstantGoodsIssue=function(){return null;};}';

// AI pazarlık algoritmasının (aiProposeTerms karşılık miktarı, aiRespond açık
// kapatma sırası, aiCounterBudget tavanı, tekrar / ret belleği) P59 ÖNCESİ
// maden / enerji / alaşım cinsinden karşılıkla sınandığı paketler. P59'da bu
// algoritma siyasi paketlerde (barış, vasallık, savaşa katılım…) aynen
// kullanılır; siyasi olmayan pakette karşılık Etki'ye döner (ai.js aiSweetEtk,
// aiProposeTerms / aiRespond P59 dalı — tests/p59_borsa_ilan_test.js A5).
// Bu paketlerde sandbox içinde her paket "siyasi" sayılır: algoritmanın eski
// para birimiyle davranışı korunur, Etki dalı burada sınanmaz.
const LEGACY_POLITICAL_SUITES = new Set([
  'faz86e_diplomacy_center_test.js',   // masa önizlemesi / AI karşı teklif içeriği (UI R1 kargo dönüşümü + Etki karşılığı)
  'faz86c_3_ai_negotiation_test.js',
  'faz86c_4_reciprocal_offers_test.js',
  'faz86c_strict_deal_ai_test.js',
  'faz86f_ai_balance_test.js',
  'faz87d_offer_repetition_test.js',
]);
const LEGACY_POLITICAL_SOURCE =
  'if(typeof dealPolitical==="function"){dealPolitical=function(){return true;};}';

function mainName() {
  if (process.env.STARS_P59_LEGACY_OFF === '1') return '';   // koruma testi: adaptörsüz koşu
  const main = require.main && require.main.filename;
  return main ? path.basename(main) : '';
}
function legacySuite() { return LEGACY_INSTANT_SUITES.has(mainName()); }

function applyLegacyInstant(run) {
  const name = mainName();
  if (LEGACY_INSTANT_SUITES.has(name)) run(LEGACY_INSTANT_SOURCE, {filename: 'p59-legacy-instant.js'});
  if (LEGACY_POLITICAL_SUITES.has(name)) run(LEGACY_POLITICAL_SOURCE, {filename: 'p59-legacy-political.js'});
}

module.exports = {LEGACY_INSTANT_SUITES, LEGACY_POLITICAL_SUITES, LEGACY_INSTANT_SOURCE,
  LEGACY_POLITICAL_SOURCE, legacySuite, applyLegacyInstant};
