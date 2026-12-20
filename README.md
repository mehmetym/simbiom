# Simbiom

**Bir atölyenin atığı, öbür fabrikanın hammaddesi.**

Simbiom, organize sanayi bölgelerindeki (OSB) küçük işletmelerin atığını kantar fişinden kayda geçirir, küçük miktarları bir havuzda birleştirir ve o atığı hammadde olarak kullanacak büyük tesise satar. Her teslimatta önlenen CO₂'yu ve işletmenin geri kazanım oranını hesaplar. Yıl sonunda işletmeye, 31 Mart atık beyanına hazır tek bir rapor verir.

KodRota Hackathon 2026 için geliştirildi. Tema: *Yeşil Rota*. Konu: iklim eylemi.

- Uygulama: https://simbiom.firebaseapp.com/uygulama.html
- Ürün sayfası: https://simbiom.firebaseapp.com
- Sunum ve konuşma metni: [`sunum/`](sunum/)

---

## Sorun

Büyük fabrikaların atığı kayıt altında. Küçük atölyelerinki değil.

TÜİK'in atık istatistikleri yalnızca 50 ve üzeri çalışanı olan imalat işyerlerini kapsıyor. 30 kişilik bir mobilya atölyesinin yılda kaç ton talaş çıkardığını, bunun nereye gittiğini kimse bilmiyor; çoğu zaman işletmenin kendisi de. Değeri olan atığı (metal, kağıt) hurdacı alıyor. Değeri düşük ya da alıcısı belli olmayan atık (talaş, mermer tozu, karışık plastik) depoda bekliyor ya da para verilerek bertarafa gönderiliyor.

| Gösterge | Değer |
|---|---|
| 2024'te imalat sanayi işyerlerinde oluşan atık | 24,4 milyon ton |
| Bu atığın düzenli depolamaya giden payı | %10,8 |
| Tesis bünyesinde geri kazanılan pay | %12,1 |
| TÜİK'in anket eşiği (imalat işyeri) | 50 ve üzeri çalışan |
| Türkiye geri kazanım oranı, 2025 | %37,53 |
| Türkiye geri kazanım hedefi, 2035 | %60 |
| Yeşil OSB belgeli OSB sayısı | 27 |

Değerlendirilemeyen atık doğaya da dökülüyor:

| Vaka | Ne oldu | Yaptırım |
|---|---|---|
| Hendek 2. OSB, Temmuz 2026 | Peynir fabrikası arıtılmamış atık suyu kaçak hatla kanalizasyona verdi | 2.153.000 TL idari para cezası, adli işlem |
| Bodrum | Koya beyaz maden tozu döküldü | 106.000 TL |
| Burdur, Kasım 2025 | 26 kamyon arıtma çamuru açık araziye döküldü; Bakanlık kaynağı plaka tanıma ve GPS kayıtlarıyla buldu | 48.612.876 TL, lisans iptali, suç duyurusu |

Burdur vakasında cezayı alan bir bertaraf firması.

## Çözüm

1. **Kayıt.** İşletme kantar fişini, irsaliyeyi ya da hurdacı makbuzunu girer. Atık kodu, ton ve işlem kodu yıl sonu raporuna gider.
2. **Havuz.** Küçük miktarlar birleştirilir. On sekiz atölyenin talaşı ayda 30 ton eder; levha tesisi bunu tek muhataptan, düzenli olarak alır.
3. **Eşleşme.** İlan, atığı hammadde olarak kullanan tesislerin telefonuna düşer: tesise uzaklık ve taşıma sonrası net kazanç. Birden çok tesis teklif verirse 6 saniyelik mini müzayede açılır; net kazancı en yüksek olan alır.
4. **Kanıt.** Her teslimat kaydında atık kodu, ton, alıcı, geri kazanım (R) ya da bertaraf (D) kodu ve önlenen CO₂ bulunur. Yıl sonunda işletme geri kazanım oranını, karbon kazancını ve atık beyanı tablosunu tek raporda alır.

```
Küçük işletme              Simbiom                       Büyük tesis
-------------              -------                       -----------
Fiş, ilan        ───►  Atık kodu + ton
                       Havuzda birleştirme
                       Bildirim            ───►   Teklif (mini müzayede)
Teslimat         ───►  Kayıt: kod, ton, R/D ◄───  Kantar tartısı
                       CO₂ ve oran hesabı
Yıl sonu         ◄───  Rapor + 31 Mart beyan tablosu
```

## Akla gelen iki soru

**Küçük işletmenin atığını hurdacı zaten toplamıyor mu?**
Yalnızca metal ve kağıt gibi belli atıkları. Geri kalanı depoda bekliyor ya da bertarafı için para ödeniyor. Simbiom ile işletme bu ücretten kurtulur, atığından gelir elde eder ve büyük bir tesisin tedarikçisi olur. Hurdacının fişi de Simbiom'a girer; o ton işletmenin geri kazanım oranına yazılır.

**Büyük tesis neden havuzla anlaşsın?**
Tek bir atölyenin veremeyeceği düzenli miktarı, birincil hammaddeden ucuza ve tek muhataptan alır. Ayrıca TSRS kapsamındaki şirketler için Kapsam 3 (tedarik zinciri) emisyonu muafiyeti ilk iki raporlama yılıyla (2024–2025) sınırlı; havuzdan gelen her alım belgeli, düşük karbonlu bir girdi.

## Kalite: her atığın bir alıcısı var

Her atık aynı kalitede değil; ama düşük kaliteli atığın da bir alıcısı var. Simbiom atığı sınıflandırır, puanlar ve sınıfına uygun alıcıya yönlendirir. Örnek olarak atık ahşapta Almanya'nın Atık Ahşap Yönetmeliği'ndeki (AltholzV) dört sınıf kullanılır:

| Sınıf | Ne | Örnek | Gideceği yer |
|---|---|---|---|
| A I | Temiz, işlenmemiş | Talaş, kesim artığı, palet | Yonga levha, MDF, pelet |
| A II | Tutkallı, boyalı, kaplamalı (PVC ve koruyucu içermez) | Mobilya parçaları | Yonga levha ya da enerji |
| A III | PVC kaplamalı | Kenar bantlı mobilya | Enerji geri kazanımı |
| A IV | Emprenyeli | Travers, direk | Lisanslı yakma tesisi |

Yönetmeliğe göre levha üretiminde yalnızca A I ve A II sınıfı ahşap kullanılabilir.

**Simbiom kalite puanı** (tasarım aşamasında):

1. Satıcı fotoğraf ve beyan girer: tür, temizlik, nem.
2. Sistem sınıf ve 0–100 arası puan verir.
3. Alıcı teslimde kantar ve kabulle onaylar; puan güncellenir.

Puan, ilanın hangi alıcıya gideceğini ve fiyatını belirler. Ağırlıklar pilotta belirlenecek.

## Örnek senaryo: Burdur'da 30 kişilik bir mobilya atölyesi

Firma ve tonlar örnek veridir; hesap yöntemi ve faktörler gerçektir.

| Atık | Kod | Ton | Bugün | Simbiom ile |
|---|---|---:|---|---|
| Oluklu karton | 15 01 01 | 12 | Hurdacı (geri kazanım) | Kağıt fabrikası |
| Demir talaşı | 12 01 01 | 8 | Hurdacı (geri kazanım) | Çelik tesisi, hurdacı üzerinden |
| Ahşap talaşı, temiz | 03 01 05 | 30 | Depolama | Yonga levha tesisi |
| Ahşap talaşı, karışık | 03 01 05 | 15 | Depolama | Depolama |
| Plastik ambalaj | 15 01 02 | 3 | Depolama | Plastik granül tesisi |
| Karışık atık | 20 03 01 | 4 | Depolama | Depolama |
| **Toplam** | | **72** | | |

| Sonuç | Bugün | Simbiom ile |
|---|---:|---:|
| Geri kazanıma giden | 20 t | 53 t |
| Geri kazanım oranı | %27,8 | %73,6 |
| Önlenen emisyon | 60,2 t CO₂e | 87,8 t CO₂e |

Tek eşleşme, 30 ton talaşın levha tesisine gitmesi, 24,5 t CO₂e önler. Bu, beş otomobilin bir yıllık salımından fazladır (EPA: otomobil başına yılda yaklaşık 4,6 t CO₂).

## Hesap yöntemi

**Geri kazanım oranı**

```
geri kazanım oranı = R kodlu işleme giden ton ÷ toplam atık tonu
```

R (geri kazanım) ve D (bertaraf) kodları Atık Yönetimi Yönetmeliği EK-2/A ve EK-2/B listelerinden gelir. Oran tahminle değil, teslimat kaydındaki koddan hesaplanır.

**Önlenen emisyon**

```
önlenen tCO₂e = ton × (depolama faktörü − geri dönüşüm faktörü) ÷ 0,907
```

Faktörler ABD Çevre Koruma Ajansı'nın WARM v16 modelinden alınır. WARM değerleri kısa ton başınadır; 0,907'ye bölünerek metrik tona çevrilir.

| Malzeme | WARM geri dönüşüm | WARM depolama | Önlenen tCO₂e / metrik ton |
|---|---:|---:|---:|
| Oluklu karton | −3,14 | 0,18 | 3,66 |
| Karışık kağıt | −3,55 | 0,07 | 3,99 |
| Demir / çelik (EPA vekil malzemesi: Steel Cans) | −1,83 | 0,02 | 2,04 |
| Alüminyum | −9,13 | 0,02 | 10,09 |
| Karışık metal | −4,39 | 0,02 | 4,86 |
| Karışık plastik | −0,93 | 0,02 | 1,05 |
| HDPE | −0,76 | 0,02 | 0,86 |
| PET | −1,04 | 0,02 | 1,17 |
| Ahşap (Dimensional Lumber) | −1,66 | −0,92 | 0,82 |
| Uçucu kül | −0,87 | 0,02 | 0,98 |
| Cam | −0,28 | 0,02 | 0,33 |
| Gıda atığı (kompost) | −0,15 | 0,50 | 0,72 |

**Sınırlar**

- WARM ABD verisiyle hazırlanmıştır (ABD elektrik şebekesi, ABD depolama gazı toplama oranları). Bu yüzden sistemde değiştirilebilir parametre olarak tutulur; Türkiye'ye özel faktör geldiğinde yenisi girilir.
- Mermer tozu, tekstil kırpıntısı ve döküm kumu için WARM'da faktör yoktur. Bunlar alıcı tesisin verisiyle hesaplanır; uygulama bu atıklarda CO₂'yu "tesise özel" gösterir.

## Atık → hammadde eşleşmeleri

| Atık | Kod | Veren | Alan | Kanıt |
|---|---|---|---|---|
| Oluklu karton | 15 01 01 | Ambalaj açan her atölye | Kağıt fabrikası | Kipaş yılda 425 bin ton kağıdı %100 atık kağıttan üretiyor. |
| Demir talaşı | 12 01 01 | Metal işleme atölyeleri | Çelik tesisi, hurdacı üzerinden | Yerleşik pazar. |
| Mermer tozu | 01 04 13 | Burdur ve Isparta mermer tesisleri | Çimento fabrikası | SDÜ deneyinde Göltaş klinkerinin %10'u yerine mermer tozu konan çimento referansa en yakın dayanımı verdi. |
| Pancar küspesi | yan ürün | Şeker fabrikası | Hayvancılık (silaj) | Burdur'da küspe silaj olarak kullanılıyor. |
| Ahşap talaşı | 03 01 05 | Mobilya, doğrama | Yonga levha, biyokütle | Bölgedeki levha tesisleri teyit edilecek. |
| Plastik ambalaj | 15 01 02 | Gıda, montaj | Granül tesisi | Bursa'da sanayi atıklarını türüne göre ayıran kooperatif tesisi plastiği geri kazanıma gönderiyor. |
| Tekstil kırpıntısı | 04 02 22 | Konfeksiyon | Geri dönüştürülmüş elyaf | Aynı kooperatif tekstil atığını ayırıp geri kazanım tesislerine gönderiyor. |
| Arıtılmış su | m³ | OSB arıtma tesisi | Fabrika proses suyu | DOSAB arıtılan suyun yaklaşık 4 milyon metreküpünü yeniden üretimde kullanıyor. |

Kaynak linkleri `veri/simbiyoz_kanit_veri_seti.json` dosyasında her satırın `kanit` alanında.

## Neden iklim eylemi

- **Azaltım (SKA 13.2):** Depolamaya gitmeyen her ton, yeni hammadde üretimini ve depolama emisyonunu önler. Simbiom bunu teslimat bazında ölçer ve belgeler.
- **Uyum ve kaynak verimliliği (SKA 13.1):** Simbiyoz yalnız katı atık değil; arıtılmış suyun proses suyu olarak yeniden kullanımı kuraklıkta yeraltı suyu üzerindeki baskıyı azaltır.
- **Kapasite ve veri (SKA 13.3):** İstatistikte görünmeyen küçük işletmeler ilk kez kendi atık ve karbon verisine sahip olur.
- Türkiye'nin hedefi geri kazanım oranını 2035'te %60'a çıkarmak.

## İş modeli

| Taraf | Ne alır | Ne öder (öneri) |
|---|---|---|
| Küçük işletme | Bertaraf ücreti yerine gelir, büyük tesise tedarikçilik, yıl sonu raporu | Ücretsiz |
| Büyük tesis | Havuza erişim, düzenli tedarik, Kapsam 3 için belgeli girdi raporu | Yıllık 90.000 TL abonelik (ayda 7.500 TL; ilk 3 ay ücretsiz) |
| OSB yönetimi | Yeşil OSB belge süreci için atık ve karbon verisi, yıllık rapor | Firma başına ayda 400 TL (150 firmalı OSB'de yıllık 720.000 TL) |

Yeşil OSB belgesini Sanayi ve Teknoloji Bakanlığı ile TSE'nin programında TSE verir; Simbiom belgeyi değil, başvurunun istediği veriyi sağlar. 150 firmalı bir OSB ayda 60.000 TL öder.

**Fiyatlar neye göre?** Uyum için zaten yapılan harcamaya ve yurt dışındaki karbon yazılımlarının fiyatlarına göre (1 € = 55,27 TL, 12.12.2026):

| Fiyat | Aylık karşılığı | Kıyas |
|---|---|---|
| Büyük tesis, yıllık 90.000 TL | 7.500 TL | Karbon muhasebesi yazılımları yılda 2.000–7.500 € (110–415 bin TL; CarbonTool, Capterra 2026), Greenly kullanıcı başına yılda 1.950 $. Bunlar yalnızca hesap yapar; Simbiom hammaddeyi de getirir. Çevre görevlisinin 2026 ortalama maaşı ayda 67.917 TL (kariyer.net). |
| OSB, firma başına ayda 400 TL | 150 firmalı OSB'de 60.000 TL | Tek bir çevre görevlisinin ortalama maaşı ayda 67.917 TL. KOBİ'ye yönelik karbon yazılımı tek başına yılda yaklaşık 1.200 € (66 bin TL; Carbo, G2 2026); Simbiom'da firma başına yılda 4.800 TL. |

**Maliyet ve başa baş (ilk yıl, 3 kişilik ekip, plan):**

| Kalem | Yıllık |
|---|---|
| 3 kişi asgari ücretten bordro (işverene maliyeti 39.223,13 TL/ay, ÇSGB 2026) | 1.412.033 TL |
| Muhasebe (limited şirket asgari 7.985 TL/ay, 2026 SMMM tarifesi) | yaklaşık 96.000 TL |
| Sunucu, alan adı, fiş okuma | yaklaşık 60.000 TL (tahmin) |
| OSB'lere saha yolu | yaklaşık 120.000 TL (tahmin) |
| Kuruluş, sigorta, tanıtım | yaklaşık 100.000 TL (tahmin) |
| **Toplam** | **yaklaşık 1,8 milyon TL** |

Her OSB yılda 720.000 TL paket ve yanındaki bir büyük tesis 90.000 TL getirir; başa baş noktası 3 OSB (3 × 810.000 = 2,43 milyon TL). Pilot ilk altı ay sürdüğü için ödemeler ikinci yarıda başlar; aradaki açık için TÜBİTAK BiGG (1812) %3 hisse karşılığında 1.350.000 TL yatırım yapıyor; KOSGEB Girişimci Destek Programı 2 milyon TL'ye kadar faizsiz, geri ödemeli destek veriyor.

**Dağıtım kanalı:** Çevre danışmanlık firmaları. Küçük işletmeyle ilişkiyi zaten onlar yürütüyor.

**Rakiplerin geliri:** Atık Nakit ve ÇATOM gelirlerini açıklamıyor. Dijital atık ve iklim girişimlerinin ölçeği için: Fazla 43 milyon $ değerlemeyle (2023), Sustable 5 milyon $ değerlemeyle (2023) yatırım aldı; Evreka 2,2 milyon $ yatırım aldı (2022).

**Pazar:** OSB'lerde üretimdeki 61.500 fabrika (Sanayi ve Teknoloji Bakanlığı, 2026) × firma başına yılda 4.800 TL = yıllık yaklaşık 295 milyon TL (büyük tesis abonelikleri hariç). Plan (OSB başına bir büyük tesis varsayımıyla): 1. yıl Burdur ve Kütahya'da 3 OSB, 2,4 milyon TL, başa baş; 2. yıl 10 OSB, 8,1 milyon TL; 3. yıl 30 OSB, 24,3 milyon TL. Fiyatlar pilotta doğrulanacak.

## Rakipler ve fark

| | Ne yapıyor | Kime | Hangi atık | Simbiom ile ilişkisi |
|---|---|---|---|---|
| Atık Nakit | Geri dönüşüm toplama yazılımı ve donanımı; randevuyla atık alımı | Belediyeler ve haneler | Evsel geri dönüştürülebilir atık | Ortak adayı: toplama ve taşıma |
| ÇATOM | Toplama, ayırma, geri dönüşüm; palet ve iadeli kasa yönetimi | Üretimden satışa zincirdeki firmalar | Ambalaj atığı, palet, kasa | Ortak adayı: toplama ve ayırma |
| Simbiyoz programları (İZKA, BEBKA) | Kolaylaştırıcılar firmaların atık ve ihtiyaçlarını veri sistemine girip eşleştirir | Bölgedeki sanayi firmaları | Yan ürün, atık buhar, enerji | Proje bazlı; Simbiom aynı işi uygulamayla her gün yapar |
| **Simbiom** | Fişten kayıt, havuz, mini müzayede, teslimat belgesi, CO₂ hesabı | OSB'deki küçük işletmeler ve büyük tesisler | Hurdacının almadığı atık: talaş, mermer tozu, karışık plastik | |

Toplama yapan var, büyük sanayiyi eşleştiren program var. Küçük işletmenin teslimatını belgeleyen bir çözüm görmedik.

## Model işler mi

- İngiltere'nin ulusal simbiyoz programı NISP, beş yılda 1.000'den fazla eşleşmeyle 35 milyon ton CO₂ tasarrufu sağladı ve 39 milyon ton malzemeyi depolamadan kurtardı.
- Kanada'daki NISP pilotu 18 ayda 253.800 ton atığı depolamadan kurtardı ve 23.800 ton CO₂e önledi.
- Eskişehir Endüstriyel Simbiyoz Projesi'nde 464 potansiyel simbiyoz olanağı ve 112 farklı atık türünün değerlendirilme potansiyeli tespit edildi.

## Uygulama

Statik sayfalar Firebase Hosting'de, veriler Firestore'da. Her telefon ilan listesini canlı bağlantıyla dinler; ağ bağlantıyı keserse birkaç saniyede bir yeniden çeker. Mesafe haversine formülüyle, CO₂ yukarıdaki yöntemle telefonda hesaplanır. Sesle ilan tarayıcının Türkçe konuşma tanımasını kullanır (Chrome).

Çalışan özellikler:

- Satıcı: kantar fişi kaydı, yazıyla ya da sesle ilan, aylık atık grafiği, beyana hazır yıl sonu raporu
- Alıcı: uygun ilan bildirimi, taşıma sonrası net kazanç, teklif, mini müzayede, kantarla teslim alma
- Sahne ekranı: canlı ilanlar, müzayede ve QR
- Sunum paneli: hazır mesajlar, sesle ilan, demoyu sıfırlama
- İnternetsiz prova modu: `?yerel=1`

Kurulum, yayınlama ve sunum adımları: [`uygulama/KURULUM.md`](uygulama/KURULUM.md)

Yayınlamak için `uygulama` klasöründe:

```
firebase deploy --only hosting,firestore:rules
```

## Proje dosyaları

```
README.md
uygulama/                      Web uygulaması (Firebase Hosting + Firestore)
  index.html, gorsel/            Ürün sayfası
  uygulama.html, uygulama.js     Telefon uygulaması: satıcı ya da alıcı
  satici.js, alici.js            Satıcı ve alıcı ekranları
  sahne.html, sahne.js           Projeksiyon ekranı
  admin.html, admin.js           Sunum paneli
  kanal.js                       Firestore bağlantısı, mini müzayede, prova modu
  ortak.js, logo.js              Atık türleri, CO₂ katsayıları, firmalar, logo
  config.js, firebase.json,
  .firebaserc, firestore.rules   Firebase ayarları
  KURULUM.md                     Kurulum ve sunum adımları
sunum/
  Simbiom_KodRota_Sunum.pptx     Sunum (konuşma metni slayt notlarında)
  Simbiom_KodRota_Sunum.pdf      Sunumun PDF'i
  konusma-metni.md               3 dakikalık konuşma ve soru-cevap
veri/
  simbiyoz_kanit_veri_seti.json  Faktörler, eşleşmeler, örnek işletme, kaynaklar
  simbiyoz_kanit_veri_seti.csv   Eşleşmeler, tablo olarak
qr/
  juri-qr.png, juri-qr.svg       Uygulamayı açan QR
  juri-levha.png, juri-pelet.png Doğrudan talaş alan tesisi açan QR'lar
```

## Sınırlar ve açık noktalar

- Uygulamadaki firma adları, konumlar ve tonlar örnek veridir.
- Kantar fişi fotoğrafından okuma şu an örnek değerlerle dolduruluyor; gerçek okuma yol haritasında.
- Bölgedeki yonga levha tesisleri ve kağıt fabrikalarının atık karton alımı teyit edilecek.
- CO₂ faktörleri ABD kaynaklıdır; Türkiye'ye özel faktörle güncellenecek.
- Fiyatlar öneridir; pilotta doğrulanacak.

## Yol haritası

| Ne zaman | Ne |
|---|---|
| Bugün | Çalışan prototip: ilan, bildirim, mini müzayede, CO₂ hesabı, yıl sonu raporu |
| 2027, 1. yarı | Pilot: Burdur ve Kütahya'da 3 OSB, 10 küçük işletme; fişten otomatik okuma, kalite puanı |
| 2027, 2. yarı | Su modülü: OSB arıtma çıkış suyu ve proses yıkama suyunun başka tesiste proses suyu olarak kullanımı; m³ ve CO₂ ölçümü |
| 2028 | 10 OSB, Ege ve Göller Bölgesi; atık beyan sistemine birebir aktarım |
| 2029 | 30 OSB; Türkiye'ye özel emisyon faktörleri, Yeşil OSB paneli |

**Neden su:** 2026/11 sayılı Tekstil Tesisleri Genelgesi, günde 10 ton ve üzeri kapasiteli tekstil tesislerinde atık suyun en az %10'unun geri kazanılmasını zorunlu kıldı. OSB merkezi arıtmasında bu oran sağlanırsa işletmeler ayrı yatırım yapmak zorunda kalmıyor; OSB'lere 31 Aralık 2032'ye kadar süre verildi.

## Ekip

Mehmet Yıldırım, Amira Şahin, İltan Uğur · Kütahya Dumlupınar Üniversitesi

KodRota Hackathon 2026 · Burdur Mehmet Akif Ersoy Üniversitesi · 19–20 Aralık 2026

## Kaynaklar

**Sorun ve hedefler**
- TÜİK Atık İstatistikleri 2024: https://www.alomaliye.com/2025/11/10/atik-istatistikleri-2024/
- TÜİK 2024, imalat sanayi dağılımı ve anket kapsamı: https://www.ekonomigazetesi.com/sektor-haberleri/gecen-yil-422-milyon-ton-tehlikeli-atik-olustu-64255
- Geri kazanım oranı 2025 ve 2035 hedefi: https://www.dha.com.tr/foto-galeri/sifir-atik-ile-geri-kazanim-orani-yuzde-37-53e-yukseldi-2845450
- Yeşil OSB, TSE ve 27 belgeli OSB: https://www.trthaber.com/haber/turkiye/yesil-osb-sertifikasi-alan-bolge-sayisi-27ye-ulasti-927729.html
- Yeşil OSB, 40 kriter: https://www.dunya.com/sektorler/turkiyenin-sanayi-uretiminin-yuzde-45ini-gerceklestiriyoruz-haberi-751640
- OSB sayısı (toplam 416, işletmede 300): https://sanayigazetesi.com.tr/?p=205690
- TSRS uygulama kapsamı ve Kapsam 3 geçiş hükmü (KGK): https://www.kgk.gov.tr/Portalv2Uploads/files/Duyurular/v2/Kurul%20Kararları/TMS%20Kurul%20Kararları/Türkiye%20Sürdürülebilirlik%20Raporlama%20Standartlarının%20Uygulama%20Kapsamına%20ilişkin%20Kurul%20Kararı.pdf
- Atık beyanı 1 Ocak – 31 Mart: https://webdosya.csb.gov.tr/db/samsun/menu/atik-motor-yagi-beyan-islemleri_20250320101217.pdf

**Vakalar**
- Hendek, peynir fabrikası: https://www.tgrthaber.com/gundem/peynir-fabrikasinda-kacak-atik-skandali-ortaya-cikti-2-milyon-liradan-fazla-ceza-kesi-3349530
- Hendek 2. OSB (AA): https://www.gzt.com/gundem/peynir-fabrikasinda-skandal-cevreyi-kirlettigi-tespit-edildi-milyonluk-ceza-kesildi-4244649
- Bodrum, maden tozu: https://www.sozcu.com.tr/cennet-koyu-maden-tozuyla-mahvettiler-p43176
- Burdur, arıtma çamuru (DHA): https://www.dha.com.tr/gundem/antalyadaki-aritma-camurunu-burdura-doken-firmaya-48-6-milyon-lira-ceza-2767342
- Burdur, tarih aralığı ve suç duyurusu: https://www.gazetebirlik.com/yerel-haberler/aritma-camurunu-acik-araziye-dokene-rekor-ceza/915399

**Hesap**
- EPA WARM v16, yönetim uygulamaları: https://www.epa.gov/system/files/documents/2024-01/warm_management_practices_v16_dec.pdf
- EPA WARM v16, inşaat malzemeleri (ahşap, Exhibit 12-3): https://19january2025snapshot.epa.gov/system/files/documents/2023-12/warm_construction_materials_v16_dec.pdf
- EPA vekil malzeme önerileri: https://archive.epa.gov/epawaste/conserve/tools/warm/pdfs/chapter8.pdf
- EPA, tipik bir otomobilin yıllık salımı: https://www.epa.gov/greenvehicles/greenhouse-gas-emissions-typical-passenger-vehicle

**Eşleşmeler**
- Kipaş Kağıt: https://kipas.com.tr/en/?p=5787
- SDÜ, mermer tozu ve Göltaş klinkeri: https://dergipark.org.tr/tr/download/article-file/254742
- Burdur küspe ve silaj: https://www.sozcu.com.tr/burdur-da-kuspe-isyani-40-bin-silaj-kenti-kokuttu-belediye-cezayi-kesti-p339096
- Bursa sanayi atık ayırma kooperatifi: https://www.dha.com.tr/foto-galeri/atiklar-ekonomiye-kadinlar-istihdama-kazandiriliyor-2956277
- DOSAB su geri kazanımı: https://www.ekonomigazetesi.com/sehirler/bursanin-osbleri-yesillenmek-icin-harekete-gecti-27038

**Fiyat kıyasları**
- Çevre görevlisi maaşı 2026: https://www.kariyer.net/pozisyonlar/cevre+gorevlisi/maas
- Çevre yönetimi hizmeti asgari fiyatı: https://www.milligazete.com.tr/cevrede-yeni-kurallar-devrede-sartlar-ve-cezalar-sil-bastan
- 2026 net asgari ücret: https://csgb.gov.tr/cgm/tr/haberler/23122025/
- Fazla: https://www.paradergi.com.tr/girisimcilik/2023/06/07/fazla-6-milyon-dolar-yatirim-aldi/amp
- Sustable: https://webrazzi.com/2023/12/18/sustable-5-milyon-dolar-degerleme-ile-yatirim-aldi/
- Evreka: https://www.paradergi.com.tr/girisimcilik/2022/01/06/evreka-30-milyon-tl-yatirim-aldi/amp

**Fiyat ve pazar kıyasları**
- CarbonTool paketleri (Capterra): https://www.capterra.com/p/10048981/CarbonTool/
- Greenly fiyatı (Capterra): https://www.capterra.com/p/219931/Greenly-Climate-Dashboard/pricing/
- Carbo fiyatı (G2): https://www.g2.com/products/carbo/pricing
- Euro kuru, 12.12.2026: https://finans.mynet.com/haber/detay/doviz/12-aralik-2026-dolar-bugun-kac-tl-serbest-piyasa-dolar-kuru/586460/
- OSB'lerde üretimdeki fabrika sayısı: https://www.dha.com.tr/politika/bakan-kacir-osb-sayisini-374e-cikardik-2984049

**Maliyet**
- 2026 asgari ücret ve işverene maliyeti (ÇSGB): https://csgb.gov.tr/poco-pages/asgari-ucret/
- 2026 SMMM asgari ücret tarifesi, limited şirket: https://vergimerkezi.com.tr/2026-mali-musavirlik-ucret-tarifesi
- TÜBİTAK BiGG 2026-2 çağrısı: https://tubitak.gov.tr/tr/duyuru/turkiyenin-ilk-yatirim-tabanli-girisimcilik-destek-programi-olan-bigg-yatirim-programinin-2026-2-cagrisi-acildi
- KOSGEB Girişimci Destek Programı: https://www.ntv.com.tr/ntvpara/bakan-kacir-acikladi-girisimcilere-2-milyon-liraya-kadar-destek-1705910
- Kütahya OSB Yeşil OSB belgesi: https://www.ekonomigazetesi.com/sehirler/kutahya-osb-yesil-osb-belgesi-aldi-90387

**Kalite ve su**
- Almanya Atık Ahşap Yönetmeliği (AltholzV): https://www.gesetze-im-internet.de/altholzv/
- Levha üretiminde A I ve A II (UBA): https://www.umweltbundesamt.de/altholz
- Tekstil Tesisleri Genelgesi 2026/11: https://www.dunya.com/sehirler/bursa-sanayisi-suyunu-yeniden-kullanacak-haberi-839396

**Rakipler ve örnek programlar**
- Atık Nakit: https://atiknakit.com/
- ÇATOM: https://www.catom.com.tr/
- İzmir Bölgesinde Endüstriyel Simbiyoz Projesi (İZKA): https://endustriyelsimbiyoz.ikvp.izka.org.tr/
- Eskişehir Endüstriyel Simbiyoz Projesi (BEBKA): https://www.kalkinmakutuphanesi.gov.tr/assets/upload/dosyalar/bebka-endustriyel-simbiyoz-raporu-web_1586429752.pdf
- NISP sonuçları: https://www.fastcompany.com/1678894/industrial-symbiosis-companies-reclaiming-each-others-waste
- NISP Kanada pilotu: https://is4ie.org/announcements/836
