# FitTrack

Expo (React Native) ve Firebase altyapısıyla geliştirilmiş tam kapsamlı mobil fitness ve aktivite takip uygulaması.

## Özellikler

- **Kullanıcı Kimlik Doğrulama:** Firebase Authentication ile e-posta/şifre tabanlı kayıt, giriş ve şifre sıfırlama.
- **Canlı Aktivite & GPS Takibi:** Yürüyüş, Koşu ve Bisiklet modları; ön plan GPS konum takibi, Haversine mesafe hesaplama, hız/doğruluk filtreleri ve harita üzerinde çoklu segment rota çizimi (`react-native-maps`).
- **Adım Sayar & Manuel Kayıt:** `expo-sensors` (`Pedometer` & `Accelerometer`) ile gerçek zamanlı adım sayımı veya sensör desteği olmayan durumlar için manuel aktivite girişi.
- **Hedef & İstatistikler:** SVG tabanlı dairesel günlük adım hedefi göstergesi, günlük/haftalık/aylık özet kartları, adım sütun grafiği ve aktivite türü dağılımı.
- **Otomatik Rozet & Seri Sistemi:** Firestore transaction yapısı ile tekil kazanılan 6 farklı başarı rozeti ve ardışık gün serisi takibi.
- **Yerel Bildirimler:** Günlük hareket hatırlatıcısı, hedef tamamlama ve yeni rozet bildirimleri (`expo-notifications`).

## Kullanılan Teknolojiler

- **Mobil Çatı:** React Native, Expo, Expo Router
- **Backend & Veritabanı:** Firebase Authentication, Cloud Firestore
- **Sensörler & Konum:** `expo-location`, `expo-sensors`, `react-native-maps`
- **Arayüz & Görselleştirme:** `react-native-svg`, `@expo/vector-icons`, `@react-native-async-storage/async-storage`

## Proje Yapısı

```text
fittrack/
├── app/                # Expo Router ekranları ((auth) ve (main) sekmeleri)
├── components/         # Ortak UI bileşenleri, HedefGostergesi, RotaHaritasi
├── config/             # Firebase yapılandırma dosyası
├── constants/          # Renk teması ve rozet tanımları
├── context/            # AuthContext oturum yönetimi
├── hooks/              # useWorkout (GPS/sensör) ve useFitTrack (Firestore)
├── services/           # Firestore CRUD ve yerel bildirim servisleri
└── utils/              # Haversine, hız, kalori ve tarih hesaplamaları
```
