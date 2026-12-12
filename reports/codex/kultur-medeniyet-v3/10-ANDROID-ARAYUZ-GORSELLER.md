# 10 — Android yatay arayüz ve görsel tasarım

**KESİNLEŞMİŞ.** Kültür üst kaynak çubuğunda, ağaç sol panelde, özel filo emirleri mevcut sağ panelde. **ÖNERİ.** 800×360, 844×390 ve 915×412 yatay ekran ve mevcut %80–125 UI ölçeği hedefleri. Harita, üst bar, araç rayı ve sağ panel kendi yerleşiminde. Ağaç açıkken sürükleme haritaya geçmez. [Mevcut HUD](../../../index.html#L1529) · [Kaynak çubuğu](../../../ui.js#L2156) · [Sağ filo paneli](../../../ui.js#L3035)

| Yüzey | Yerleşim ve etkileşim önerisi |
|---|---|
| Üst bar | Kültür ikonu, tam sayı stok ve aylık düzenli +K. Dar görünümde **KÜL** etiketi. Dokununca sol ağaç, aynı düğme veya geriyle kapatma. Kaynak çubuğunun yatay kaydırması kalır. |
| Giriş | Sol araç rayında **Kültür**. Üç satır × iki ana yol, seçili/rezerve çerçevesi. Açılırken son düğüm veya özet. Harita seçimi dönüşte korunur. |
| Ağaç | Giriş→ortak→uzmanlık→kardeşler→zirve. Sol-sağ akış, dar cihazda kardeşler alt alta. İnce bağlantı çizgileri, rengi destekleyen açık yazı/ikon. İki yol seçildiyse dört yolun kilit nedeni okunur. |
| Ayrıntı | Genişte ağaç yanında 230–270 CSS px kart. Dar ve yüksek ölçekte ağaç/ayrıntı ardışık. Fiyat, süre, ön koşul, bakım, gerçek rezerv ve etkiler. **40 K öde · Kalıcı seçim · 6 ay benimse** onayı. |
| Durum | Kilitli kırık çizgi/kilit, uygun satın alma, rezerve saat, tamamlanmış onay imi. **Benimseniyor 4 ay 12 gün** ve ilerleme çubuğu. Duraklatma veya bağlantı nedeni metinle. Kardeş kilidi rezervasyon anında görünür. |
| Bildirim | Uygunluk kartı sol özet, tamamlanma kartı ilgili düğüm. Nihai için belirgin, oyunu durdurmayan çerçeve. Ekran okuyucuda yeni önemli sonucu tek kez duyur. |
| Dokunma | 44–48 CSS px hedef. Tek parmak pan, çift parmak zoom, +/− ve “Sıfırla” alternatif. Geri önce onay/kart, sonra ağaç. Düğüm ve odak ölçek değişiminde korunur. |
| Filo | **Kültür emirleri** altında Warp AÇIK/KAPALI, Işınlan, Drone Harekâtı, Bakım Ata veya Koru. Yalnız yetkili filoda. İzin, bedel, hazırlık ve bekleme mevcut sağ panel ve harita hedef seçiminde. |

**ÖNERİ.** Ekonomi kehribar/terazi, Askerî mercan/kalkan, Bilim camgöbeği/mercek, İnşaat çivit/vinç, Diplomasi açık yeşil/mühür, İstihbarat mor/kesikli göz. İkon yönleri her ağaç kartında ve 15 sentez başlığında ayrı. Desen ve metinle renk ayrımına destek. Nihai görünümde kalın siluet, okuyucuyu engellemeyen çerçeve. Hareket azaltma ile geçiş efektleri durur. Warp düz rota, Teleportation izinli iki uçta halka. Drone tek soyut sürü işareti. Yıldız Topu menzilini yalnız seçiliyken göster. Şüpheli istihbarat izi gerçek filo seçme kimliği taşımaz. Normal gizlilik ve uyarı kuralları uygulanır.

**TEKNİK RİSK.** 92 düğüm her kare DOM olarak yeniden kurulmaz. Yalnız açık yolun 12–17 düğümü çizilir. Düğüm kimliği korunur, scroll ve odak sabit. Geri sayım yetkili host günü veya yerel simülasyon adımı değişince güncellenir. Kapalı panelde ağaç işi yok. Bekleyen komut ACK gelene kadar gösterilir, ret nedeni okunur. Bağlantı kuşağı değişince yeniden alıntı. Misafir para veya düğümü yerelde etkinleştirmez. Gizli hedef önizlemesinin görünürlüğü de host denetiminde. [Teknik ayna](11-TEKNIK-UYUM-RISKLER.md)

**ÖNERİ.** Sol raydan tek dokunuşla ağaç. Düğüm ve onay dahil en çok dört dokunuşta satın alma. Tamamlanmadan tek dokunuşla düğüm. Warp hedefi en çok dört dokunuş, pahalı işlemde ayrı onay. Yatay üç viewport, %80/100/125, uzun Türkçe ad, kontrast ve ekran okuyucu odak testi. Görsel, HTML prototipi, Android ve Chromium UX testleri **NOT RUN**.
