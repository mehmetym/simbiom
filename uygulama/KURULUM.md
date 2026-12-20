# Simbiom uygulaması: kurulum ve sunum

Statik bir web uygulaması. Sayfalar Firebase Hosting'de, veriler Firestore'da duruyor. Sunucu kodu yok; her şey tarayıcıda çalışıyor.

Canlı adresler:

| Sayfa | Adres | Kim kullanır |
|---|---|---|
| Ürün sayfası | https://simbiom.firebaseapp.com | Herkes |
| Uygulama | https://simbiom.firebaseapp.com/uygulama.html | Jüri ve kullanıcılar (satıcı ya da alıcı) |
| Sahne | https://simbiom.firebaseapp.com/sahne.html | Projeksiyon: canlı ilanlar, müzayede, QR |
| Panel | `admin.html` | Sunucu: ilan gönderir, demoyu sıfırlar |

`*.web.app` adresi bazı okul ve yurt ağlarında sertifika hatası veriyor. Bütün linklerde `firebaseapp.com` kullan.

## Dosyalar

| Dosya | Ne yapar |
|---|---|
| `index.html`, `gorsel/`, `hero-kavanozlar.jpg` | Ürün sayfası |
| `uygulama.html`, `uygulama.js` | Telefon uygulaması: önce taraf (satıcı ya da alıcı), sonra firma seçilir |
| `satici.js` | Satıcı ekranları: özet, kantar fişi, ilan (yazıyla ya da sesle), yıl sonu raporu |
| `alici.js` | Alıcı ekranları: pazar, teklifler, teslim (kantar), tesis |
| `sahne.html`, `sahne.js` | Projeksiyon ekranı |
| `admin.html`, `admin.js` | Sunum paneli |
| `kanal.js` | Firestore bağlantısı, canlı akış, yedek yoklama, mini müzayede |
| `ortak.js` | Atık türleri, atık kodları, CO₂ katsayıları, örnek firmalar, mesaj çözümleyici |
| `logo.js` | simbiom logosu (SVG) |
| `stil.css` | Panel görünümü |
| `config.js` | Firebase web ayarı |
| `firebase.json`, `.firebaserc` | Hosting ayarı (site: `simbiom`, proje: `simbiom-9eea7`) |
| `firestore.rules` | Veritabanı kuralları |

`config.js` içindeki anahtar gizli değil; Firebase web uygulamalarında herkese açık durur. Erişimi `firestore.rules` sınırlar.

## Akış

1. Satıcı (örneğin bir mobilya atölyesi) ilan verir: "30 ton talaşım var". Panelden ya da uygulamanın İlan sekmesinden, yazıyla ya da sesle.
2. Atık türü ve atık kodu mesajdan çıkarılır. O atığı hammadde olarak alan tesislerin telefonuna bildirim düşer: tesise uzaklık ve taşıma sonrası net kazanç.
3. Alıcı "Teklif ver"e basar. İlk tekliften sonra 6 saniyelik mini müzayede açılır; taşıma sonrası net kazancı en yüksek tesis alır.
4. Kazananın ekranında önlenen CO₂ ve net kazanç görünür. Teslimat kantar tartısıyla kayda geçer ve satıcının yıl sonu raporuna işlenir.

Taşıma kazancı silen uzak bir tesis ilan görür ama teklif veremez; uygulama "ekonomik yarıçap" dışında olduğunu söyler.

Veriler Firestore'da dört koleksiyonda tutulur: `ilanlar`, `juri`, `kayitlar`, `sahne`.

## Kurulum

Gerekenler: Node.js ve Firebase CLI.

```
npm install -g firebase-tools
firebase login
```

Bu klasörde:

```
firebase deploy --only hosting,firestore:rules
```

Komut hem sayfaları hem veritabanı kurallarını yayınlar. Sadece sayfa değiştiyse `--only hosting` yeter.

Başka bir Firebase projesine kurmak için:

1. https://console.firebase.google.com üzerinden proje aç, Firestore'u oluştur.
2. Projeye bir web uygulaması ekle, çıkan `firebaseConfig` değerlerini `config.js` içine yaz.
3. `.firebaserc` içindeki proje kimliğini, `firebase.json` içindeki `site` adını kendi projene göre değiştir.
4. `firebase deploy --only hosting,firestore:rules`

## İnternetsiz prova

Adresin sonuna `?yerel=1` ekle:

```
uygulama.html?yerel=1
admin.html?yerel=1
sahne.html?yerel=1
```

Bu modda veri tarayıcının içinde kalır, canlı veritabanına hiçbir şey yazılmaz. Aynı tarayıcıdaki sekmeler birbirini görür. Salonun ağı çökerse demo bu modda tek bilgisayarda gösterilebilir.

Bilgisayarda denemek için klasörde basit bir sunucu aç:

```
python3 -m http.server 8000
```

Sonra `http://localhost:8000/uygulama.html?yerel=1`.

## Sunum günü

1. Başlamadan önce panelde **Demoyu sıfırla**.
2. Talaşı iki tesis alır: Yonga Levha (Isparta) ve Pelet (Bucak). Bu iki tesisi doğrudan açan QR'lar `qr/juri-levha.png` ve `qr/juri-pelet.png`; iki jüriye bunları ver. Diğerleri `qr/juri-qr.png` ile girip kendi seçer.
3. Panelden "30 ton talaşım var" gönder. İki tesisin telefonu çalar.
4. Teklif gelince 6 saniye bekle; sonuç bütün ekranlarda görünür.
5. Yeni ilan için panelde hazır mesajlar var: talaş, karton, demir, plastik, mermer çamuru, pancar küspesi.

Belirli bir firmayı doğrudan açan adres: `uygulama.html?j=<firma>`. Firma kodları `ortak.js` içindeki `ROLLER` listesinde: `levha`, `pelet`, `cimento`, `seramik`, `kagit`, `celik`, `granul`, `ciftlik`.

## Bilinen sınırlar

- Bildirim, sayfa açıkken düşer. Telefon kilitliyse ses gelmez; ilan listede bekler.
- iPhone titremez. Telefon sessizdeyse ses çıkmaz.
- Sesle ilan Chrome'un Türkçe konuşma tanımasını kullanır; Safari'de çalışmayabilir. Hazır mesaj düğmeleri her tarayıcıda çalışır.
- Kantar fişi fotoğrafından okuma şu an örnek değerlerle dolduruluyor; gerçek okuma yol haritasında.
- Okul ve yurt ağları canlı bağlantıyı kesebiliyor. Uygulama birkaç saniyede bir yeniden çeker; yine de sorun olursa jüriler mobil veriye geçsin.
- Kurallar demo süresince bu dört koleksiyona herkesin yazmasına izin veriyor ve 20 Ocak 2027'de kendiliğinden kapanıyor. Panel adresini bilen herkes ilan gönderebilir. Yarışmadan sonra kapatmak için `firestore.rules` içindeki koşulu `if false` yap ve yeniden yayınla.
