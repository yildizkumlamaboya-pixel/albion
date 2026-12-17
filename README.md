# Kervan
Albion Online oyuncuları için telefonda çalışan yardımcı: pazar fiyatları, şehirler arası fırsat tarama, üretim kârı, gümüş defteri, set maliyeti ve ada hatırlatıcısı.

Oyuna bağlanmaz, oyun dosyalarına dokunmaz. Fiyatlar [Albion Online Data Project](https://www.albion-online-data.com) üzerinden gelir. Eşya adları ve resimleri Sandbox Interactive GmbH'ye aittir; bu uygulamanın Sandbox Interactive ile bağlantısı yoktur.

- Eşya verisini yenilemek: `python3 tools/build_data.py <ao-bin-dumps klasörü> app/src/main/assets/data.js`
- `app/kervan.jks` yalnızca kişisel kurulum içindir. Play Store'a konacaksa gizli, yeni bir anahtar kullanılmalı.
