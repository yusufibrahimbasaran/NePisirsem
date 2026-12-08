# 🍳 Ne Pişirsem? - Akıllı Dolap, Tarif & Mobil Mutfak Asistanı

[![React 19](https://img.shields.io/badge/React-19.2-61DAFB?logo=react&logoColor=black)](https://react.dev/)
[![Vite](https://img.shields.io/badge/Vite-8.3-646CFF?logo=vite&logoColor=white)](https://vite.dev/)
[![Capacitor](https://img.shields.io/badge/Capacitor-Android-119EFF?logo=capacitor&logoColor=white)](https://capacitorjs.com/)
[![Vitest](https://img.shields.io/badge/Vitest-5.0-FCC72B?logo=vitest&logoColor=black)](https://vitest.dev/)
[![PWA Ready](https://img.shields.io/badge/PWA-Ready-FF5722?logo=pwa&logoColor=white)](https://web.dev/progressive-web-apps/)
[![License: MIT](https://img.shields.io/badge/License-MIT-emerald.svg)](LICENSE)

> Evdeki malzemelerle "Bugün ne pişirsem?" derdine son veren; **300 özgün Türk mutfağı tarifi**, **331 malzeme**, çevrimdışı çalışan **PWA** ve **Capacitor Android** mobil uygulama desteğiyle tasarlanmış akıllı mutfak asistanı.

---

## ✨ Öne Çıkan Özellikler

1. 🧊 **Akıllı Dolap & Kiler (`PantrySection`):**
   - 13 kategori altında gruplanmış **331 gıda, sebze, et, süt ürünü, bakliyat ve baharat**.
   - Vektör ikonlu kompakt malzeme hapları, anlık Türkçe arama ve seçili malzemeler için ana sayfada doğrudan **"Hemen Pişirebileceklerin"** yatay karuseli.
2. 🎯 **Eşdeğerlik Destekli Eşleşme Motoru (`recipeMatcher.js`):**
   - Dolapta türev malzeme seçildiğinde (örn. `Tam Yağlı Süt`, `Baldo Pirinç`, `Ev Yoğurdu`, `Tam Buğday Unu`) tariflerdeki ana malzemeyle (`Süt`, `Pirinç`, `Yoğurt`, `Un`) otomatik tam eşleşme sağlar.
   - 🟢 **Tam Eşleşme**, 🟡 **1-2 Eksik Malzemeli** filtreleri ve Türkçe malzeme adıyla arama desteği.
3. ⚖️ **Dinamik Porsiyon Ölçekleyici (`portionScaler.js`):**
   - Kişi sayısı değiştiğinde adet, kaşık, bardak ve gramaj değerleri anlık oranlanır.
4. 🥗 **Besin Değerleri & Alerjen Koruması (`nutritionCalculator.js`):**
   - Kişi sayısına göre ölçeklenen kalori, protein, karbonhidrat, yağ ve lif değerleri + renkli makro dağılım çubuğu.
   - Gluten, süt/laktoz, yumurta, kuruyemiş, susam ve deniz ürünü alerjen tespiti; kullanıcı profilindeki diyet tercihleriyle (`Vejetaryen`, `Vegan`, `Glutensiz`, `Laktozsuz`) çakışma uyarısı.
5. 👨‍🍳 **Kategori Bazlı Akıllı Şef Asistanı (`aiChefAssistant.js`):**
   - Seçilen malzemelerin türüne göre tatlı/meyve, deniz ürünü, kahvaltılık, bakliyat veya et/sebze tavası kurgusu üretir.
6. 🎡 **Günün Şanslı Yemeği - Çarkıfelek (`WheelOfFood`):**
   - Kararsız kalındığında haptics (titreşim) ve konfeti efektli çark çevirme deneyimi.
7. 🛒 **Akıllı Pazar Listesi (`ShoppingListSection` & `shoppingListUtils.js`):**
   - Aynı ürün eklendiğinde tekrar satır açmak yerine aynı birimdeki miktarları toplar (`2 adet + 3 adet = 5 adet`), farklı birimleri tek satırda birleştirir.
   - Native paylaşım (`@capacitor/share`) ve WhatsApp doğrudan paylaşım desteği.
8. 🔐 **Misafir Modu & Şifreli Yerel Profil (`authManager.js`):**
   - Varsayılan olarak hesapsız (Misafir Modu) başlar.
   - Web Crypto API (SHA-256) ile şifreli kayıt/giriş, profil & diyet tercihi düzenleme, şifre değiştirme ve mağaza uyumlu **Hesabımı Sil** akışı.
9. 📱 **Native Android (Capacitor) & PWA Desteği:**
   - Android geri tuşu yönetimi (`@capacitor/app`), tema uyumlu status bar (`@capacitor/status-bar`), splash screen (`@capacitor/splash-screen`), haptics (`@capacitor/haptics`), kalıcı yerel depolama (`@capacitor/preferences`) ve native paylaşım (`@capacitor/share`).
   - GitHub Actions üzerinden otomatik Debug APK derlemesi (`.github/workflows/android-apk.yml`).

---

## 📁 Proje Klasör Yapısı

```text
nepisirsem-app/
├── .github/workflows/
│   └── android-apk.yml           # Otomatik Android Debug APK derleme workflow'u
├── android/                      # Capacitor Android native projesi
├── public/                       # Statik varlıklar, ikonlar & PWA dosyaları
│   ├── manifest.json             # PWA manifest yapılandırması
│   └── sw.js                     # Production Service Worker (çevrimdışı önbellek)
├── scripts/
│   └── validateData.js           # 300 tarif & 331 malzeme bütünlük doğrulayıcı
├── src/
│   ├── components/               # React UI Bileşenleri
│   │   ├── AuthModal.jsx               # Giriş, kayıt, profil/diyet düzenleme & hesap silme
│   │   ├── BottomNav.jsx               # Yüzen mobil alt gezinti çubuğu
│   │   ├── ChefAssistant.jsx           # Akıllı şef tavsiye asistanı
│   │   ├── CreateRecipeModal.jsx       # 13 kategorili özel tarif oluşturma/düzenleme (Lazy)
│   │   ├── Header.jsx                  # Üst başlık, logo, tema ve profil butonu
│   │   ├── IngredientThumb.jsx         # Kategori renkli vektör malzeme ikonu
│   │   ├── InstallAppBanner.jsx        # Mobil PWA yükleme bildirimi
│   │   ├── OnboardingModal.jsx         # İlk açılış 3 adımlı karşılama turu
│   │   ├── PantrySection.jsx           # Dolap malzeme seçici & anlık tarif karuseli
│   │   ├── RecipeCard.jsx              # Kategori kapaklı tarif kartı
│   │   ├── RecipeCover.jsx             # Ortak kapak gradyanı & vektör filigranı
│   │   ├── RecipeDetailModal.jsx       # Tarif detayı, zamanlayıcı, porsiyon & makro barı
│   │   ├── RecipeListSection.jsx       # 9 kategorili tarif listeleme, arama ve filtreleme
│   │   ├── ShoppingListSection.jsx     # İlerleme çubuklu pazar listesi & paylaşım
│   │   ├── UpdateNotification.jsx      # "Yeni Sürüm Hazır" PWA güncelleme bildirimi
│   │   └── WheelOfFood.jsx             # Şanslı yemek çarkı (Lazy)
│   ├── data/
│   │   ├── ingredientsData.js          # 13 kategori, 331 benzersiz malzeme
│   │   └── recipesData.js              # 9 kategori, 300 detaylı Türk mutfağı tarifi
│   ├── utils/
│   │   ├── __tests__/                  # Vitest birim testleri (7 dosya, 57 test)
│   │   ├── aiChefAssistant.js          # Kategori tabanlı şef öneri motoru
│   │   ├── authManager.js              # SHA-256 şifreli profil & misafir yöneticisi
│   │   ├── haptics.js                  # Native titreşim yardımcısı
│   │   ├── ingredientVisuals.js        # Malzeme ikon & kategori renk eşlemeleri
│   │   ├── nativeBridge.js             # Android geri tuşu & StatusBar senkronizasyonu
│   │   ├── nativeShare.js              # Capacitor Share / Web Share / Pano paylaşımı
│   │   ├── nutritionCalculator.js      # Makro, kalori, diyet ve alerjen motoru
│   │   ├── platform.js                 # Web / PWA / Native platform algılama
│   │   ├── portionScaler.js            # Dinamik porsiyon & ölçü ölçekleyici
│   │   ├── recipeMatcher.js            # Eşdeğerlik destekli eşleşme & arama motoru
│   │   ├── recipeVisuals.js            # Tarif kategori gradyan eşlemeleri
│   │   ├── shoppingListUtils.js        # Pazar listesi akıllı miktar birleştirici
│   │   ├── storage.js                  # LocalStorage + Capacitor Preferences motoru
│   │   └── textUtils.js                # Türkçe karakter normalizasyonu & arama
│   ├── App.jsx                   # Ana uygulama çatısı & Toast bildirimleri
│   ├── index.css                 # Modern mutfak tasarım sistemi
│   └── main.jsx                  # Native storage hydration, SplashScreen & SW kaydı
├── capacitor.config.json         # Capacitor uygulama yapılandırması
├── netlify.toml                  # Netlify SPA yönlendirme ve PWA header ayarları
├── package.json                  # Bağımlılıklar ve npm scriptleri
├── vercel.json                   # Vercel SPA routing ve PWA header ayarları
└── vite.config.js                # Vite React yapılandırması
```

---

## 🚀 Kurulum, Test ve Mobil Derleme

### Gereksinimler
- Node.js (v18.0 veya üzeri)
- npm
- *(Android yerel derleme için opsiyonel)* Android Studio / Android SDK

### Komutlar

1. **Bağımlılıkları Yükleyin:**
   ```bash
   npm install
   ```

2. **Geliştirme Sunucusunu Başlatın:**
   ```bash
   npm run dev
   ```
   Aynı Wi-Fi'daki telefonunuzdan test etmek için `npx vite --host` kullanabilirsiniz.

3. **Birim Testlerini Çalıştırın (Vitest):**
   ```bash
   npm test
   ```
   *7 test dosyasında 57 birim testini çalıştırır.*

4. **Veri Bütünlüğü Doğrulamasını Çalıştırın:**
   ```bash
   npm run validate
   ```
   *300 tarif ile 331 malzeme arasındaki tüm bağlantıları, yinelenen ID'leri ve alerjen tutarlılığını denetler.*

5. **Linter Kontrolü (Oxlint):**
   ```bash
   npm run lint
   ```

6. **Web Build & Capacitor Android Senkronizasyonu:**
   ```bash
   npm run mobile:sync
   ```
   Android Studio'da projeyi açmak için:
   ```bash
   npm run mobile:android
   ```

7. **GitHub Actions ile Buluttan APK Alma:**
   `main` dalına her push sonrasında **Actions → Build Android APK** iş akışı otomatik çalışır ve indirilebilir `nepisirsem-debug-apk` dosyasını üretir.

---

## 🌐 Canlıya Alma (Web Deploy)

Proje **Vercel** (`vercel.json`) ve **Netlify** (`netlify.toml`) için hazır SPA yönlendirme ve PWA header ayarlarıyla birlikte gelir:
- **Build Command:** `npm run build`
- **Output Directory:** `dist`

---

## 📄 Lisans

Bu proje [MIT Lisansı](LICENSE) kapsamında açık kaynak olarak sunulmaktadır.
Lezzetli ve keyifli yemekler dileriz! 👨‍🍳✨
