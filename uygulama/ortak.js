// Jüri sayfası ile sunum panelinin ortak verisi ve hesapları.

const KISA_TON = 0.90718474;
// EPA WARM v16: geri dönüşüm ve depolama değerleri (kısa ton başına tCO2e).
// Kaçınılan = (depolama - geri dönüşüm) / 0,907 -> metrik ton başına.
const warm = (geriDonusum, depolama) => (depolama - geriDonusum) / KISA_TON;

// Sıra önemli: "demir talaşı" önce demir olarak tanınsın, talaş en sonda.
export const ATIKLAR = [
  { tur: 'demir', ad: 'Demir talaşı', kod: '12 01 01', ef: warm(-1.83, 0.02), kelimeler: ['demir', 'çelik', 'celik', 'hurda', 'sac', 'metal'] },
  { tur: 'aluminyum', ad: 'Alüminyum talaşı', kod: '12 01 03', ef: warm(-9.13, 0.02), kelimeler: ['alüminyum', 'aluminyum'] },
  // Mermer tozu: klinkerin yerine 1:1 girdiği varsayımıyla IPCC kalsinasyon varsayılanı (0,52 tCO2/t klinker), tahmini.
  { tur: 'mermer', ad: 'Mermer tozu', kod: '01 04 13', ef: 0.52, tahmini: true, kelimeler: ['mermer'] },
  { tur: 'karton', ad: 'Oluklu karton', kod: '15 01 01', ef: warm(-3.14, 0.18), kelimeler: ['karton', 'mukavva', 'koli', 'kağıt', 'kagit'] },
  { tur: 'plastik', ad: 'Plastik ambalaj', kod: '15 01 02', ef: warm(-0.93, 0.02), kelimeler: ['plastik', 'naylon', 'pet', 'streç', 'strec'] },
  { tur: 'cam', ad: 'Cam', kod: '15 01 07', ef: warm(-0.28, 0.02), kelimeler: ['cam', 'şişe', 'sise'] },
  { tur: 'kul', ad: 'Uçucu kül', kod: '10 01 02', ef: warm(-0.87, 0.02), kelimeler: ['kül'] },
  { tur: 'kuspe', ad: 'Pancar küspesi', kod: 'yan ürün', ef: null, kelimeler: ['küspe', 'kuspe', 'pancar'] },
  { tur: 'talas', ad: 'Ahşap talaşı', kod: '03 01 05', ef: warm(-1.66, -0.92), kelimeler: ['talaş', 'talas', 'yonga', 'ahşap', 'ahsap', 'odun', 'kereste'] }
];

export const atik = (tur) => ATIKLAR.find((a) => a.tur === tur);

// Jürilerin rolü: her biri farklı yerde bir alıcı fabrika. Adlar ve konumlar örnektir.
// Talaşı iki tesis ister (mini müzayede), mermer tozunu biri yakında biri uzakta ister (ekonomik yarıçap).
export const ROLLER = [
  { id: 'levha', ad: 'Örnek Yonga Levha Tesisi', yer: 'Isparta', lat: 37.764, lng: 30.556, alir: ['talas'] },
  { id: 'pelet', ad: 'Örnek Pelet Enerji Tesisi', yer: 'Bucak, Burdur', lat: 37.455, lng: 30.600, alir: ['talas'] },
  { id: 'cimento', ad: 'Örnek Çimento Fabrikası', yer: 'Isparta', lat: 37.790, lng: 30.520, alir: ['mermer', 'kul'] },
  { id: 'seramik', ad: 'Örnek Seramik Fabrikası', yer: 'Uşak', lat: 38.680, lng: 29.410, alir: ['mermer'] },
  { id: 'kagit', ad: 'Örnek Kağıt Fabrikası', yer: 'Antalya OSB', lat: 37.030, lng: 30.600, alir: ['karton'] },
  { id: 'celik', ad: 'Örnek Çelik Tesisi', yer: 'Antalya', lat: 36.960, lng: 30.760, alir: ['demir', 'aluminyum'] },
  { id: 'granul', ad: 'Örnek Plastik Granül Tesisi', yer: 'Denizli', lat: 37.780, lng: 29.090, alir: ['plastik', 'cam'] },
  { id: 'ciftlik', ad: 'Örnek Süt Çiftliği', yer: 'Bucak, Burdur', lat: 37.470, lng: 30.570, alir: ['kuspe'] }
];

export const rol = (id) => ROLLER.find((r) => r.id === id);
export const aliciAdlari = (tur) => ROLLER.filter((r) => r.alir.includes(tur)).map((r) => r.ad);

// Örnek ekonomi (TL/ton, demo içindir): alıcının ham maddeye göre tasarrufu ve verenin
// kaçındığı bertaraf bedeli. Navlun ton·km başına. Kazancın sıfırlandığı mesafe = ekonomik yarıçap.
export const NAVLUN = 2.5;
export const EKONOMI = {
  talas: { deger: 450, bertaraf: 300, r: 'R3' },
  mermer: { deger: 120, bertaraf: 150, r: 'R5' },
  karton: { deger: 2500, bertaraf: 0, r: 'R3' },
  demir: { deger: 9000, bertaraf: 0, r: 'R4' },
  aluminyum: { deger: 45000, bertaraf: 0, r: 'R4' },
  plastik: { deger: 6000, bertaraf: 200, r: 'R3' },
  cam: { deger: 800, bertaraf: 150, r: 'R5' },
  kul: { deger: 300, bertaraf: 200, r: 'R5' },
  kuspe: { deger: 900, bertaraf: 100, r: 'yan ürün' }
};
export const yaricapKm = (tur) => {
  const e = EKONOMI[tur];
  return e ? (e.deger + e.bertaraf) / NAVLUN : 0;
};
// Teslimatın net kazancı (TL): malzeme değeri + kaçınılan bertaraf - navlun.
export const netKazanc = (tur, ton, km) => {
  const e = EKONOMI[tur];
  if (!e) return 0;
  return Math.round(ton * (e.deger + e.bertaraf - NAVLUN * km));
};
// Bir ağaç yılda yaklaşık 21 kg CO2 bağlar.
export const agac = (tco2) => Math.round((tco2 * 1000) / 21);

// Bir ilan için alıcıların durumu: yakın olanlar uygun, yarıçap dışındakiler değil.
export function alicilar(ilan) {
  return ROLLER.filter((r) => r.alir.includes(ilan.tur)).map((r) => {
    const km = Math.round(mesafeKm({ lat: ilan.lat, lng: ilan.lng }, r));
    const net = netKazanc(ilan.tur, ilan.ton, km);
    return { ...r, km, net, uygun: net > 0 };
  }).sort((a, b) => b.net - a.net);
}

// İlanı veren firmalar. Atık türüne göre otomatik seçilir, panelden değiştirilebilir.
export const VERENLER = [
  { id: 'mobilya', ad: 'Örnek Mobilya Atölyesi', yer: 'Burdur 1. OSB', lat: 37.700, lng: 30.250, turler: ['talas', 'karton'] },
  { id: 'mermer', ad: 'Örnek Mermer İşleme', yer: 'Burdur', lat: 37.720, lng: 30.290, turler: ['mermer'] },
  { id: 'gida', ad: 'Örnek Gıda Paketleme', yer: 'Burdur 2. OSB', lat: 37.690, lng: 30.200, turler: ['karton', 'plastik', 'cam'] },
  { id: 'makine', ad: 'Örnek Makine Atölyesi', yer: 'Burdur 1. OSB', lat: 37.705, lng: 30.245, turler: ['demir', 'aluminyum'] },
  { id: 'seker', ad: 'Örnek Şeker Fabrikası', yer: 'Burdur', lat: 37.725, lng: 30.280, turler: ['kuspe', 'kul'] }
];

export const veren = (id) => VERENLER.find((v) => v.id === id);
export const varsayilanVeren = (tur) => (VERENLER.find((v) => v.turler.includes(tur)) || VERENLER[0]).id;

export const mesafeKm = (a, b) => {
  const r = Math.PI / 180;
  const dLat = (b.lat - a.lat) * r;
  const dLng = (b.lng - a.lng) * r;
  const h = Math.sin(dLat / 2) ** 2 + Math.cos(a.lat * r) * Math.cos(b.lat * r) * Math.sin(dLng / 2) ** 2;
  return 2 * 6371 * Math.asin(Math.sqrt(h));
};

export const fmt = (n, basamak = 1) =>
  Number(n).toLocaleString('tr-TR', { minimumFractionDigits: basamak, maximumFractionDigits: basamak });

const SAYILAR = {
  bir: 1, iki: 2, 'üç': 3, uc: 3, 'dört': 4, dort: 4, 'beş': 5, bes: 5, 'altı': 6, alti: 6, yedi: 7, sekiz: 8, dokuz: 9,
  on: 10, yirmi: 20, otuz: 30, 'kırk': 40, kirk: 40, elli: 50, 'altmış': 60, altmis: 60, 'yetmiş': 70, yetmis: 70,
  seksen: 80, doksan: 90, 'yüz': 100, yuz: 100, bin: 1000
};

// "30 ton talaşım var", "otuz beş ton karton", "1.200 kilo demir" -> { tur, ton }
export function cozumle(metin) {
  const kucuk = String(metin || '').toLocaleLowerCase('tr-TR');
  const kelimeler = kucuk.replace(/[^\p{L}\p{N}.,\s]/gu, ' ').split(/\s+/).filter(Boolean);

  let bulunan = null;
  for (const a of ATIKLAR) {
    if (kelimeler.some((k) => a.kelimeler.some((anahtar) => k.startsWith(anahtar)))) { bulunan = a; break; }
  }

  let ton = null;
  const rakam = kucuk.match(/(\d{1,3}(?:\.\d{3})+|\d+)(?:,(\d+))?\s*(ton|t\b|kilo|kg)?/);
  if (rakam) {
    const tam = rakam[1].replace(/\./g, '');
    let deger = parseFloat(tam + (rakam[2] ? '.' + rakam[2] : ''));
    if (rakam[3] === 'kilo' || rakam[3] === 'kg') deger = deger / 1000;
    ton = deger;
  } else {
    const tonYeri = kelimeler.findIndex((k) => k.startsWith('ton') || k.startsWith('kilo'));
    if (tonYeri > 0) {
      let toplam = 0; let i = tonYeri - 1; const parcalar = [];
      while (i >= 0 && SAYILAR[kelimeler[i]] !== undefined) { parcalar.unshift(SAYILAR[kelimeler[i]]); i--; }
      for (const p of parcalar) {
        if (p === 100) toplam = (toplam || 1) * 100;
        else if (p === 1000) toplam = (toplam || 1) * 1000;
        else toplam += p;
      }
      if (toplam > 0) ton = kelimeler[tonYeri].startsWith('kilo') ? toplam / 1000 : toplam;
    }
  }

  if (!bulunan && !ton) return { hata: 'Atık türü ve ton anlaşılamadı.' };
  if (!bulunan) return { hata: 'Atık türü anlaşılamadı. Örnek: "30 ton talaş".', ton };
  if (!ton || ton <= 0) return { hata: 'Miktar anlaşılamadı. Örnek: "30 ton talaş".', tur: bulunan.tur };
  return { tur: bulunan.tur, ton: Math.round(ton * 100) / 100 };
}

export const co2 = (tur, ton) => {
  const a = atik(tur);
  return a && a.ef != null ? ton * a.ef : null;
};

export function cihazId() {
  try {
    let id = localStorage.getItem('devir-cihaz');
    if (!id) { id = 'c' + Math.random().toString(36).slice(2, 10); localStorage.setItem('devir-cihaz', id); }
    return id;
  } catch (e) {
    return 'c' + Math.random().toString(36).slice(2, 10);
  }
}

export const saat = (ts) => {
  if (!ts || !ts.toDate) return '';
  return ts.toDate().toLocaleTimeString('tr-TR', { hour: '2-digit', minute: '2-digit' });
};

// ---------- İlan taslağı ve asistan ----------
const kucukHarf = (s) => String(s).toLocaleLowerCase('tr-TR');
// Metinden ilan: tür, ton, atık kodu, R kodu, CO₂ ve veren firma.
export function ilanTaslak(metin, verenId) {
  const p = cozumle(metin);
  if (p.hata) return p;
  const v = veren(verenId) || veren(varsayilanVeren(p.tur));
  const a = atik(p.tur);
  const c = co2(p.tur, p.ton);
  return {
    ...p, v, a, c,
    ilan: {
      metin: String(metin).trim(), tur: p.tur, ton: p.ton, kod: a.kod, rKod: (EKONOMI[p.tur] || {}).r || '',
      co2: c == null ? null : Math.round(c * 10) / 10,
      verenId: v.id, verenAd: v.ad, verenYer: v.yer, lat: v.lat, lng: v.lng, durum: 'bekliyor'
    }
  };
}

// Kodun okunuşu: "01 04 13" -> "sıfır bir, sıfır dört, on üç"
const RAKAM = ['sıfır', 'bir', 'iki', 'üç', 'dört', 'beş', 'altı', 'yedi', 'sekiz', 'dokuz'];
const ONLAR = ['', 'on', 'yirmi', 'otuz', 'kırk', 'elli', 'altmış', 'yetmiş', 'seksen', 'doksan'];
const ikiHane = (s) => (s[0] === '0' ? 'sıfır ' + RAKAM[+s[1]] : (ONLAR[+s[0]] + (s[1] !== '0' ? ' ' + RAKAM[+s[1]] : '')));
export const kodOku = (kod) => (/^\d\d \d\d \d\d$/.test(kod) ? kod.split(' ').map(ikiHane).join(', ') : kod);

// Asistanın cevabı: ekranda yazı; sesli=true ise kod okunacak biçimde.
export function asistanMetni(t, sesli) {
  const al = alicilar(t.ilan);
  const uygun = al.filter((x) => x.uygun);
  const disari = al.filter((x) => !x.uygun);
  const ad = /çamur/.test(kucukHarf(t.ilan.metin)) && t.tur === 'mermer' ? 'Mermer çamuru' : t.a.ad;
  const kod = sesli ? kodOku(t.a.kod) : t.a.kod;
  let m = ad + ' olarak sınıflandırdım, atık kodu ' + kod + '. ';
  if (uygun.length) m += (uygun.length === 1 ? 'Bir' : String(uygun.length)) + ' alıcı buldum. ';
  else m += 'Ekonomik yarıçap içinde alıcı bulamadım. ';
  if (disari.length) {
    const d = disari[0];
    m += d.yer + '’taki ' + kucukHarf(d.ad.replace(/^Örnek /, '')) + ' ' + d.km + ' kilometre uzakta; taşıma kazancı sildiği için ona sormadım. ';
  }
  m += 'Atık beyan taslağın da hazır.';
  return m;
}

// Türkçe sesle okuma (tarayıcı destekliyorsa).
export function konus(metin) {
  if (!('speechSynthesis' in window)) return;
  speechSynthesis.cancel();
  const u = new SpeechSynthesisUtterance(metin);
  u.lang = 'tr-TR'; u.rate = 1.03;
  const ses = speechSynthesis.getVoices().find((v) => v.lang && v.lang.toLowerCase().startsWith('tr'));
  if (ses) u.voice = ses;
  speechSynthesis.speak(u);
}

// Basit DOM yardımcısı: veriler hep textContent ile girer.
export function el(etiket, ozellik = {}, ...cocuklar) {
  const e = document.createElement(etiket);
  for (const [k, v] of Object.entries(ozellik)) {
    if (k === 'class') e.className = v;
    else if (k === 'text') e.textContent = v;
    else if (k.startsWith('on')) e.addEventListener(k.slice(2), v);
    else if (v !== false && v != null) e.setAttribute(k, v === true ? '' : v);
  }
  for (const c of cocuklar) if (c) e.append(c);
  return e;
}
