# 🚕 Durak Defteri

Taksi durağında yolculuk ücretini hesaplayan ve günlük kazancı gösteren, mobil uyumlu bir web sayfası.

## Problem

Şoförler günlük yolculukları deftere yazıyor. Gece tarifesi ve bekleme ücreti yüzünden hesaplar tutmuyor. Durak Defteri bu hesabı otomatik yapar.

## Özellikler

- 12 taksiden plaka seçimi
- Plakaya göre günlük kazanç raporu
- Mesafe ve bekleme süresine göre ücret hesabı
- Gece tarifesi (00.00–06.00 arası %50 fazla)
- Kısa mesafe için en az ücret
- Ücretin kalem kalem gösterilmesi
- Açılır pencereden tarih ve saat seçimi
- Seçilen güne ait toplam kazanç, yolculuk sayısı, km ve bekleme süresi
- Yolculuk listesi ve kayıt silme

## Tarife

| Kalem | Tutar |
|---|---|
| Açılış | 45 TL |
| Km başı | 32 TL |
| Bekleme (dakikası) | 6 TL |
| Kısa mesafe en az | 120 TL |
| Gece (00.00–06.00) | %50 fazla |

## Hesaplama

1. Ara toplam = 45 + (km × 32) + (bekleme dakikası × 6)
2. Ara toplam 120 TL'nin altındaysa 120 TL alınır.
3. Biniş saati 00.00–05.59 arasındaysa sonuç 1,5 ile çarpılır.

| Örnek | Ücret |
|---|---|
| 8 km, 5 dk bekleme, gündüz | 331 TL |
| 8 km, 5 dk bekleme, gece | 496,50 TL |
| 1 km, bekleme yok, gündüz | 120 TL |
| 1 km, bekleme yok, gece | 180 TL |

## Kullanım

1. Taksi plakasını seçin.
2. Tarih ve biniş saatini seçin (açılışta bugünün tarihi ve o anki saat hazır gelir).
3. Mesafeyi ve varsa bekleme dakikasını yazın.
4. **Deftere kaydet** düğmesine basın.
5. Günlük toplamı ve plaka kazançlarını **Günlük kazanç** bölümünden takip edin.

## Dosyalar

| Dosya | Görevi |
|---|---|
| `index.html` | Sayfa yapısı |
| `style.css` | Görünüm ve mobil uyum |
| `script.js` | Ücret hesabı, kayıt, rapor, tarih ve saat pencereleri |

## Kurulum

Kurulum ve ek kütüphane gerekmez.

- **Bilgisayarda:** `index.html` dosyasını tarayıcıda açın.
- **cPanel'de:** Üç dosyayı `public_html` klasörüne yükleyin.

## Kullanılan teknolojiler

HTML, CSS ve JavaScript. Veriler tarayıcının `localStorage` alanında saklanır.

## Bilinen sınırlar

- Veritabanı yoktur; her cihaz yalnızca kendi kayıtlarını görür.
- Tarayıcı verileri silinirse kayıtlar da silinir.
- Rapor plakaya göredir; her taksiyi tek şoförün kullandığı varsayılır.
- Plakalar örnektir; `script.js` içindeki `PLAKALAR` listesinden değiştirilir.
- Tarife, yolculuğun biniş saatine göre belirlenir.
