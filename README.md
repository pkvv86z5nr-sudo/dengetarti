# DengeTartı

Akıllı tartı projesinin mobil uyumlu web uygulaması. Üyelik sistemi, başlangıç anketi (aile öyküsü dahil), sağlık göstergeleri (VKİ, bel/boy oranı, FINDRISC diyabet risk skoru), kişiye özel haftalık beslenme planı ve kalori takibi (yaklaşık 210 yiyecek, su, hareket, haftalık grafik) içerir. Gece/gündüz modu vardır.

- Arayüz: tek sayfalık statik uygulama (`index.html`, `app.js`), derleme gerektirmez.
- Üyelik ve veritabanı: [Supabase](https://supabase.com) (e-posta + şifre ile giriş, PostgreSQL, satır düzeyi güvenlik).
- Yayın: [Vercel](https://vercel.com) (statik site).

> Bu uygulama tanı koymaz; hekim veya diyetisyen değerlendirmesinin yerine geçmez. Tartı bağlantısı ve yemek fotoğrafından tanıma bu sürümde örnek/demo düzeyindedir. Fotoğraftan bel ve kalça ölçümü tahmindir, gerçek kişilerle doğrulanmamıştır.

## Dosyalar

| Dosya | Ne işe yarar |
|---|---|
| `index.html` | Tüm ekranlar ve tasarım |
| `app.js` | Uygulama mantığı, hesaplar, Supabase bağlantısı |
| `config.js` | Supabase adresi ve herkese açık anahtar (sizin dolduracağınız tek dosya) |
| `lib/supabase.js` | Supabase JavaScript kütüphanesi (v2.120.0, MIT lisanslı) |
| `supabase/schema.sql` | Veritabanı tabloları, güvenlik kuralları, hesap silme fonksiyonu |
| `vercel.json` | Vercel ayarları |

## Kurulum (yaklaşık 15 dakika)

### 1. Supabase projesi
1. [supabase.com](https://supabase.com) adresinde ücretsiz hesap açın (GitHub ile giriş yapabilirsiniz) ve **New project** deyin. Bölge olarak Avrupa'da bir bölge (ör. Frankfurt) seçin.
2. Proje açılınca sol menüden **SQL Editor → New query**'ye girin, `supabase/schema.sql` dosyasının tamamını yapıştırıp **Run** deyin. "Success" görmelisiniz.
3. **Authentication → Sign In / Providers** bölümünde **Email**'in açık olduğunu kontrol edin.
   - Hocaya gösterim için hızlı olsun derseniz **Confirm email** seçeneğini kapatabilirsiniz; o zaman kayıt olan kişi doğrudan giriş yapar.
   - Açık bırakırsanız kayıt sonrası onay e-postası gider. Supabase'in varsayılan e-posta servisi saatte çok az e-postaya izin verir; gerçek kullanımda kendi SMTP ayarınızı yapın.
4. **Project Settings → API** (veya üstteki **Connect** düğmesi) bölümünden **Project URL** ve **Publishable key** (eski adıyla *anon public key*) değerlerini kopyalayın.
5. `config.js` dosyasında bu iki değeri yerine yazın ve kaydedin. **service_role / secret** anahtarını asla bu dosyaya yazmayın.

### 2. Vercel'de yayınlama
1. [vercel.com](https://vercel.com) adresinde GitHub hesabınızla giriş yapın.
2. **Add New → Project** deyin, bu depoyu seçip **Import** edin.
3. **Framework Preset: Other** kalsın, derleme komutu gerekmez. **Deploy** deyin.
4. Birkaç saniye sonra uygulama `https://<proje-adı>.vercel.app` gibi bir adreste yayında olur.

### 3. Supabase'e site adresini tanıtın
Supabase panelinde **Authentication → URL Configuration**:
- **Site URL**: Vercel adresiniz (ör. `https://dengetarti.vercel.app`)
- **Redirect URLs**: aynı adresi ekleyin.

Bu adım, onay ve şifre sıfırlama e-postalarındaki bağlantıların doğru adrese gelmesi için gereklidir.

## Profil, bildirimler ve admin paneli (2. güncelleme)

Daha önce kurulum yaptıysanız Supabase SQL Editor'de `supabase/002_profil_admin.sql` dosyasını bir kez çalıştırın (yeni kurulumda `schema.sql` bunu zaten içerir). Bu güncelleme:
- profil fotoğrafı ve e-posta sütunlarını ekler,
- kullanıcıların kendini admin yapmasını ve KVKK kaydını değiştirmesini engeller,
- adminlerin tüm üyeleri **yalnızca okuyabilmesini** sağlar.

Kendinizi admin yapmak için SQL Editor'de (e-postayı değiştirerek):

```sql
update public.profiles set is_admin = true where email = 'sizin@epostaniz.com';
```

Admin paneli: `https://<site-adresi>/admin`. Üye sayıları, son 14 günün aktif üyeleri, risk ve VKİ dağılımı, üye listesi (arama, filtre, sıralama), üye ayrıntısı ve CSV dışa aktarma içerir; her dakika kendini yeniler.

## Nasıl çalışır?

- Kayıt olurken ad, e-posta, şifre ve KVKK açık rızası alınır. Rıza ve tarihi `profiles` tablosuna otomatik yazılır.
- Anket cevapları `profiles.form` alanında, günlük kalori/su/hareket kayıtları `day_logs` tablosunda tutulur.
- Satır düzeyi güvenlik (RLS) sayesinde her kullanıcı yalnızca kendi satırlarını okuyabilir ve değiştirebilir.
- Kullanıcı sağ üstteki hesap menüsünden **Hesabımı ve verilerimi sil** diyerek hesabını ve tüm verilerini kalıcı olarak silebilir.
- **Hesap açmadan dene** seçeneği hesap açmadan çalışır; veriler yalnızca o cihazın tarayıcısında kalır. `config.js` doldurulmadan da bu modla deneme yapılabilir.

## Ölçümler, rapor ve barkod

- `olcum-hesap.js`, `olcum.js`: önden ve yandan fotoğraftan bel/kalça tahmini. Model (MediaPipe Pose, Apache 2.0) `lib/pose` altından yüklenir ve telefonda çalışır; fotoğraf gönderilmez, kaydedilmez. 36 sanal MakeHuman gövdesinde ortalama mutlak hata bel için 2,0 cm, kalça için 2,0 cm; katsayılar aynı gövdelerle ayarlandı, gerçek kişilerle ölçülmedi.
- Vücut yağı: RFM formülü (Woolcott ve Bergman, 2018). 18 yaş altı, hamilelik, yeme bozukluğu öyküsü ve VKİ 18,5 altında ölçüm ekranı kapalıdır.
- Rapor: tek sayfa A4 PDF telefonda oluşturulur.
- `barkod.js`: barkod ZXing (`lib/zxing`, zxing-wasm, MIT) ile okunur, ürün bilgisi Open Food Facts'ten (ODbL) gelir.
- `lib/pose` ya da `lib/zxing` güncellenirse `sw.js` içindeki `LIB` adını da değiştirin.
- `supabase/013_olcum.sql` isteğe bağlıdır (etkinlik listesindeki fazladan satırı önler).

## Bilinmesi gerekenler

- Supabase'in ücretsiz projeleri bir hafta boyunca hiç kullanılmazsa duraklatılır; panelden tek tıkla yeniden açılır. Gösterimden önce bir kez giriş yapıp kontrol edin.
- Ailedeki hastalıklar ve vücut ölçüleri KVKK kapsamında sağlık verisidir. Uygulamayı gerçek kullanıcılara açmadan önce aydınlatma metninin hukuki olarak gözden geçirilmesi ve araştırma kapsamında kullanılacaksa etik kurul onayı alınması gerekir. Gösterimlerde örnek verilerle açılmış deneme hesapları kullanın.
- Yiyeceklerin kalori ve makro değerleri ortalama porsiyon için yaklaşıktır. Projenin sonraki aşamasında TÜRKOMP verisiyle değiştirilecektir.

## Yerelde çalıştırma

Derleme gerekmez. Klasörde basit bir sunucu açmanız yeterli:

```bash
npx serve .
# ya da
python3 -m http.server 8000
```

Sonra tarayıcıda `http://localhost:3000` (veya `:8000`) adresini açın. Yerelde e-posta bağlantılarının çalışması için bu adresi de Supabase'de **Redirect URLs** listesine ekleyin.

## Ana ekrana ekleme ve takvim

- Uygulama bir PWA'dır: iPhone'da Safari → Paylaş → **Ana Ekrana Ekle**, Android'de Chrome menüsü → **Uygulamayı yükle**. Android'de simgeye basılı tutunca Yemek / Egzersiz / Su / Kilo kısayolları çıkar (`manifest.webmanifest`).
- `sw.js` çevrimdışıyken son açılan sürümü gösterir; çevrimiçiyken her zaman güncel dosyayı alır.
- Plan sekmesindeki **Takvime aktar** haftalık menüyü, egzersiz hatırlatmasını ve haftalık tartılmayı `.ics` takvim dosyası olarak verir. iPhone'da doğrudan takvim ekranı açılsın diye dosya `api/ics.js` (Vercel fonksiyonu) üzerinden döndürülür; hiçbir veri saklanmaz.

## Etkinlik kaydı (admin paneli)

Supabase SQL Editor'de `supabase/003_etkinlik_kaydi.sql` dosyasını bir kez çalıştırın. Sonra admin panelinde **Etkinlik akışı** sekmesi açılır: kayıt, giriş, çıkış, anket, kilo, yemek, su, egzersiz, profil değişiklikleri ve takvime aktarma, kim/ne zaman bilgisiyle listelenir. Kayıt ve giriş olayları veritabanı tarafından yazılır; üyeler kayıtları okuyamaz, değiştiremez. Hesabını silen üyenin bütün kayıtları silinir, yalnızca e-postası maskelenmiş bir "hesap silindi" satırı kalır.

## Koşu kulübü

Supabase SQL Editor'de `supabase/004_kosu_kulubu.sql` dosyasını çalıştırın (003'ten sonra). Admin panelinde **Koşu kulübü** sekmesinden koşu oluşturulur, düzenlenir, iptal edilir; katılımcı listesi görülür ve CSV indirilir. Üyeler uygulamadaki **Kulüp** sekmesinden katılır ya da vazgeçer, koşuyu takvime ekler; koşudan sonra mesafeye göre kaloriyi egzersizlerine ekleyebilir. Kontenjan veritabanında kontrol edilir; üyeler birbirinin adını görmez, yalnızca katılımcı sayısını görür.

## Kişiye özel bildirimler

`supabase/007_ozel_bildirim.sql` dosyasını çalıştırın (006'dan sonra). Admin panelinde **Bildirimler** sekmesi açılır:
- Alıcıları tek tek seçin ya da arama ve hazır gruplarla (diyabet riski yüksek, anketi doldurmamış, bugün kayıt girmemiş, 7 gündür kayıt yok) toplu seçin; başlık ve mesaj yazıp gönderin.
- Gönderilen her bildirimde kaç kişinin okuduğu, alıcı bazında okundu / okunmadı bilgisi görünür; bildirim **Geri çek** ile üyelerin listesinden kaldırılabilir.
- Üye ayrıntısı penceresinde de o üyeye doğrudan bildirim yazılabilir ve geçmiş bildirimleri görülür.

Üye bildirimi uygulamadaki zil simgesinde görür; uygulama açıksa bildirim anında düşer ve ekranın altında kısa bir uyarı çıkar, kapalıysa bir sonraki açılışta zil ve ana ekran simgesinde sayı olarak görünür. Zili açınca bildirim "okundu" olur. Üyeler yalnızca kendi bildirimlerini görür; göndermeyi ve geri çekmeyi yalnızca yöneticiler yapabilir (veritabanında kontrol edilir).

## Üye kartı ve Apple Wallet

Her üyenin `DT-XXXXXXXX` biçiminde bir üye kodu vardır (hesap kimliğinden türetilir, değişmez). Uygulamada **Profil → Üye kartı** ya da **Kulüp → Üye kartım** ekranında ad, üye kodu, üyelik tarihi ve QR kod gösterilir; üye koşuya gelirken bunu görevliye gösterir. Admin panelinde üye listesinde kodla arama yapılabilir, üye ayrıntısında kod görünür. Kartta sağlık verisi yoktur.

**Apple Wallet'a Ekle** düğmesi kartı `.pkpass` olarak üretir (`api/pass.js`). Apple kartların imzalanmasını şart koştuğu için iki yoldan biri kurulmalıdır; kurulum yapılmadan düğme "çok yakında" der, ekrandaki kart yine kullanılır.

**Kolay yol: WalletWallet servisi (Apple Developer hesabı gerekmez).** Kartı servis kendi sertifikasıyla imzalar; ücretsiz planda ayda 1.000 kart oluşturulabilir (düğmeye her basış bir kart sayılır). Kart mavi hazır renkle çıkar; üyenin adı ve kodu servise gönderilir.
1. walletwallet.dev'den API anahtarı alın (`ww_live_…`).
2. Vercel → proje → **Settings → Environment Variables** → Name: `WALLETWALLET_API_KEY`, Value: anahtarınız → Save.
3. **Deployments → en üstteki yayın → ⋯ → Redeploy**.

**Kendi sertifikanızla (DengeTartı adıyla, veri üçüncü tarafa gitmez).** İkisi birden kuruluysa bu kullanılır.

1. [Apple Developer Program](https://developer.apple.com/programs/) üyeliği gerekir (yıllık ücretli).
2. developer.apple.com → **Certificates, IDs & Profiles → Identifiers → +** → **Pass Type IDs** → ör. `pass.com.dengetarti.uye`.
3. Bilgisayarınızda anahtar ve istek dosyası oluşturun:
   ```bash
   openssl req -new -newkey rsa:2048 -nodes -keyout pass.key -out pass.csr -subj "/CN=DengeTarti Pass"
   ```
   Pass Type ID'nin **Create Certificate** adımında `pass.csr`'ı yükleyin, `pass.cer`'i indirin ve dönüştürün:
   ```bash
   openssl x509 -inform DER -in pass.cer -out pass.pem
   ```
4. [Apple WWDR G4 sertifikasını](https://www.apple.com/certificateauthority/) (`AppleWWDRCAG4.cer`) indirin: `openssl x509 -inform DER -in AppleWWDRCAG4.cer -out wwdr.pem`
5. Vercel → proje → **Settings → Environment Variables**:
   - `PASS_TYPE_ID` = `pass.com.dengetarti.uye`
   - `APPLE_TEAM_ID` = Apple Developer hesabınızdaki Team ID (Membership sayfasında)
   - `PASS_CERT_PEM` = `pass.pem` dosyasının tamamı
   - `PASS_KEY_PEM` = `pass.key` dosyasının tamamı (gizli tutun, depoya koymayın)
   - `WWDR_CERT_PEM` = `wwdr.pem` dosyasının tamamı
6. **Deployments → Redeploy**. Artık iPhone'da düğmeye dokununca Cüzdan'ın "Ekle" ekranı açılır.

## Üyelik avantajları (anlaşmalı yerler)

`supabase/008_avantajlar.sql` dosyasını çalıştırın. Admin panelindeki **Avantajlar** sekmesinden anlaşmalı işletmeler (ad, indirim, kategori, adres, harita, koşullar) eklenir, düzenlenir, yayından kaldırılır. Liste herkese açık `/avantajlar` sayfasında görünür; uygulamada Üye kartı ekranından ve Profil'den, Wallet kartında "Üyelik avantajları" kutucuğundan (iOS 27+) ve kartın arka yüzünden açılır.

## Yetkiliyle görüş (destek)

`supabase/009_destek.sql` dosyasını çalıştırın (007'den sonra). Üyeler uygulamada Profil'den ya da bildirim panelindeki **Yetkiliyle görüş**'ten ekibe yazar. Admin panelindeki **Destek** sekmesinde tüm sohbetler son mesaja göre sıralı listelenir, okunmamışlar sayıyla işaretlenir; sohbeti açıp yanıt verilir. Yönetici yanıt verince üyenin ziline "Yetkili yanıt verdi" bildirimi düşer; uygulama açıksa mesaj anında görünür. Üye yalnızca kendi sohbetini görür. Üye ayrıntısındaki **Mesajlaş** düğmesi de o üyenin sohbetini açar.

## Telefon bildirimleri (web push)

1. Supabase SQL Editor'de `supabase/010_push.sql` dosyasını çalıştırın.
2. Vercel → Settings → Environment Variables: `VAPID_PUBLIC_KEY` ve `VAPID_PRIVATE_KEY` (bir kez üretilir: `npx web-push generate-vapid-keys`). Genel anahtar `app.js` içinde de yazılıdır (`config.js`'te `VAPID_PUBLIC_KEY` ile değiştirilebilir); ikisi aynı olmalıdır. Özel anahtarı kimseyle paylaşmayın.
3. Redeploy.

Üye uygulamada **Telefon bildirimlerini aç** der (Özet, zil paneli ya da Profil). iPhone'da bu yalnızca uygulama ana ekrana eklendiyse (iOS 16.4+) çalışır; uygulama kapalıyken de bildirim gelir. Admin panelinde Bildirimler sekmesindeki **Otomatik telefon bildirimleri** kutusundan hangi olayların telefona gideceği seçilir: Bildirimler sekmesinden gönderilenler, Destek yanıtları, yeni koşu. Gönderim `api/push.js` üzerinden yapılır; çalışmayan abonelikler kendiliğinden silinir.

## Koşu sohbeti

`supabase/006_kosu_sohbet.sql` dosyasını çalıştırın (005'ten sonra). Admin panelinde her koşunun kartında sohbet modu seçilir: **Kapalı**, **Sadece yönetici yazar**, **Herkes yazar**. Sohbeti yalnızca o koşuya katılanlar ve yöneticiler görür; üyeler birbirinin adını kısaltılmış görür, yönetici mesajları "Kulüp yöneticisi" olarak çıkar. Admin tam adları görür, mesaj gönderebilir ve uygunsuz mesajı silebilir. Yazma kuralları (mod, katılım, art arda mesaj sınırı) veritabanında kontrol edilir.


## Yürüyüş ve konum paylaşımı

Üye, Egzersiz sekmesindeki **Yürüyüş → Başla** ile yürüyüş başlatır; **Bitir** deyince süre ve kalori egzersizlerine eklenir.
Başla'ya basınca telefonun kendi konum izni istenir; izin verilirse başlangıç noktası yönetimle paylaşılır, verilmezse yürüyüş konumsuz başlar.
İzin verilirse yalnızca başlangıç ve bitiş noktası bir kez alınır; yürürken takip yapılmaz. 30 gün sonra koordinatlar otomatik silinir.

Yönetim panelinde **Yürüyüşler** sekmesi: şu an yürüyenler (yeşil), başlangıç (mavi) ve bitiş (gri) noktaları haritada (OpenStreetMap / Leaflet, `lib/leaflet`, BSD-2).

Kurulum: Supabase SQL Editor'de `supabase/011_yuruyus.sql` dosyasını çalıştırın.


## Ağırlık antrenmanı

Egzersiz sekmesindeki **Ağırlık antrenmanı**: üye hareketi/makineyi seçer, her set için kilo ve tekrar girer. Önceki değerler hazır gelir; dinlenme sayacı, rekorlar, gelişim grafiği, hazır programlar ve kendi programları vardır.

- `gym-data.js`: 60 hareket (yapılışı, çalışan kaslar) ve hazır programlar
- `gym-anim.js`: hareket animasyonları (kod ile çizilen özgün figürler, dış görsel yok)
- `gym.js`, `gym.css`: antrenman ekranı
- Kayıtlar önce telefona yazılır, internet gelince hesaba gönderilir. Yalnızca üyenin kendisi görür; yöneticiler etkinlik akışında sadece özet satırını (ad, süre, set, toplam kg) görür.

Kurulum: Supabase SQL Editor'de `supabase/012_antrenman.sql` dosyasını çalıştırın. Çalıştırılana kadar kayıtlar yalnızca telefonda tutulur.

## Görünüm

- `cam.css` cam tasarımının tamamını tutar (hareketli zemin, saydam kartlar, su küresi). Renkler dosyanın başındaki değişkenlerdedir.
- Önceki görünüm `yedek-eski-tasarim` dalında aynen durur.
