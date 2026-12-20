// Satıcı paneli: özet, kantar fişi kaydı, atık ilanı (sesle/yazıyla) ve yıl sonu raporu.
import { VERENLER, ATIKLAR, atik, alicilar, yaricapKm, EKONOMI, fmt, el, ilanTaslak, asistanMetni, konus } from './ortak.js';
import { LOGO } from './logo.js';

const kucuk = (s) => String(s).toLocaleLowerCase('tr-TR');
const tonYaz = (t) => fmt(t, Number.isInteger(t) ? 0 : 1);
const tl = (n) => fmt(n, 0);
const kisa = (ad) => String(ad || '').replace(/^Örnek /, '');
const saat = (ms) => (ms ? new Date(ms).toLocaleTimeString('tr-TR', { hour: '2-digit', minute: '2-digit' }) : '');
const tarihYaz = (iso) => (iso ? new Date(iso + 'T12:00:00').toLocaleDateString('tr-TR', { day: 'numeric', month: 'short' }) : '');
const bugun = () => new Date().toISOString().slice(0, 10);
const YIL = new Date().getFullYear();
const doldur = (kap, ...c) => kap.replaceChildren(...c.filter(Boolean));
const AYLAR = ['Oca', 'Şub', 'Mar', 'Nis', 'May', 'Haz', 'Tem', 'Ağu', 'Eyl', 'Eki', 'Kas', 'Ara'];

// Kantar fişinde seçilebilen atıklar: ilan türleri + depolamaya giden karışık atık.
const KAYIT_TURLERI = [...ATIKLAR, { tur: 'karisik', ad: 'Karışık atık', kod: '20 03 01', ef: null }];
const kayitTur = (tur) => KAYIT_TURLERI.find((a) => a.tur === tur);
// Atık Yönetimi Yönetmeliği Ek-2: geri kazanım (R) ve bertaraf (D) işlemleri.
const ISLEMLER = [
  { kod: 'R3', ad: 'organik madde geri kazanımı' }, { kod: 'R4', ad: 'metal geri kazanımı' },
  { kod: 'R5', ad: 'inorganik madde geri kazanımı' }, { kod: 'R1', ad: 'enerji geri kazanımı' },
  { kod: 'D1', ad: 'düzenli depolama' }, { kod: 'D10', ad: 'yakma' }
];
const geriKazanim = (islem) => /^R/.test(islem || '');
const varsayilanIslem = (tur) => { const r = (EKONOMI[tur] || {}).r; return r && /^R/.test(r) ? r : 'D1'; };

// ---------- Örnek geçmiş (yılbaşından bugüne kantar fişleri) ----------
// Mobilya atölyesi README'deki 72 tonluk örnek firmadır; diğerleri de örnek veridir.
const GECMIS = {
  mobilya: [['karton', 12, 'R3', 'Hurdacı, Burdur', 6], ['demir', 8, 'R4', 'Hurdacı, Burdur', 4], ['talas', 30, 'D1', 'Burdur düzenli depolama', 6],
    ['talas', 15, 'D1', 'Burdur düzenli depolama', 3], ['plastik', 3, 'D1', 'Burdur düzenli depolama', 2], ['karisik', 4, 'D1', 'Burdur düzenli depolama', 2]],
  mermer: [['mermer', 160, 'D1', 'Burdur düzenli depolama', 8], ['demir', 3, 'R4', 'Hurdacı, Burdur', 2], ['karisik', 6, 'D1', 'Burdur düzenli depolama', 2]],
  gida: [['karton', 40, 'R3', 'Hurdacı, Burdur', 8], ['plastik', 9, 'D1', 'Burdur düzenli depolama', 4], ['cam', 5, 'R5', 'Hurdacı, Burdur', 2], ['karisik', 12, 'D1', 'Burdur düzenli depolama', 4]],
  makine: [['demir', 60, 'R4', 'Hurdacı, Burdur', 8], ['aluminyum', 6, 'R4', 'Hurdacı, Burdur', 3], ['karisik', 5, 'D1', 'Burdur düzenli depolama', 2]],
  seker: [['kul', 120, 'D1', 'Burdur düzenli depolama', 5], ['kuspe', 400, 'R3', 'Çevre çiftlikleri', 6], ['karisik', 8, 'D1', 'Burdur düzenli depolama', 2]]
};
function gecmis(firma) {
  const satirlar = [];
  const sonAy = new Date().getMonth(); // içinde bulunulan ay dahil değil
  let no = 1;
  const aySay = Math.max(1, sonAy);
  (GECMIS[firma.id] || []).forEach(([tur, toplam, islem, alici, adet], sira) => {
    const parca = Math.round((toplam / adet) * 100) / 100;
    for (let i = 0; i < adet; i++) {
      const ay = Math.min(aySay - 1, Math.floor((((i + 0.5 + sira * 0.37) % adet) * aySay) / adet));
      const gun = 4 + ((i * 7 + tur.length * 3) % 22);
      const ton = i === adet - 1 ? Math.round((toplam - parca * (adet - 1)) * 100) / 100 : parca;
      const dara = 7200 + ((i * 431 + tur.length * 97) % 1300);
      satirlar.push({
        id: 'g' + firma.id + no, ornek: true, fisNo: 'KF-' + YIL + '-' + String(no++).padStart(4, '0'),
        tarih: YIL + '-' + String(Math.max(0, ay) + 1).padStart(2, '0') + '-' + String(gun).padStart(2, '0'),
        plaka: '15 ' + ['AB', 'KT', 'DR', 'SM'][i % 4] + ' ' + (210 + ((i * 37) % 700)),
        daraKg: dara, brutKg: dara + Math.round(ton * 1000), ton, tur, kod: kayitTur(tur).kod, islem, alici, kaynak: 'kantar'
      });
    }
  });
  return satirlar;
}

// Kantar fişi "fotoğraftan okuma" demosu: firmaya uygun örnek fiş değerleri.
function ornekOkuma(firma) {
  const tur = firma.turler[0];
  const ton = { talas: 6.42, mermer: 18.3, karton: 2.86, demir: 3.14, kuspe: 24.6 }[tur] || 4.2;
  const dara = 7840;
  return { plaka: '15 SM 482', daraKg: dara, brutKg: dara + Math.round(ton * 1000), tur, islem: varsayilanIslem(tur), alici: geriKazanim(varsayilanIslem(tur)) ? 'Hurdacı, Burdur' : 'Burdur düzenli depolama' };
}

// ---------- Rapor hesabı ----------
function co2Kayit(k) {
  if (!geriKazanim(k.islem)) return 0;
  const a = kayitTur(k.tur);
  return a && a.ef != null ? k.ton * a.ef : null;
}
function rapor(kayitlar) {
  let toplam = 0; let r = 0; let co2 = 0; let co2Eksik = false; let bertaraf = 0;
  const aylik = Array.from({ length: 12 }, () => ({ r: 0, d: 0 }));
  const grup = new Map();
  for (const k of kayitlar) {
    toplam += k.ton;
    const rmi = geriKazanim(k.islem);
    if (rmi) { r += k.ton; bertaraf += (EKONOMI[k.tur]?.bertaraf || 0) * k.ton; }
    const c = co2Kayit(k);
    if (c == null) co2Eksik = true; else co2 += c;
    const ay = Number(String(k.tarih).slice(5, 7)) - 1;
    if (ay >= 0 && ay < 12) aylik[ay][rmi ? 'r' : 'd'] += k.ton;
    const anahtar = k.kod + '|' + k.islem + '|' + k.tur;
    const g = grup.get(anahtar) || { kod: k.kod, tur: k.tur, islem: k.islem, ton: 0, co2: 0, co2Eksik: false, alicilar: new Set() };
    g.ton += k.ton; if (c == null) g.co2Eksik = true; else g.co2 += c; g.alicilar.add(k.alici);
    grup.set(anahtar, g);
  }
  const satirlar = [...grup.values()].sort((a, b) => a.kod.localeCompare(b.kod) || b.ton - a.ton);
  return { toplam, r, oran: toplam ? r / toplam : 0, co2, co2Eksik, bertaraf, aylik, satirlar };
}

export function saticiModulu(ctx) {
  let firma = null;
  const sonuclanan = new Set();
  const teklifSay = new Map();
  let ilkGorus = true;

  // Firmanın tüm kayıtları: örnek geçmiş + kantar fişleri + Simbiom üzerinden teslim edilen ilanlar.
  function kayitlar() {
    const kantar = ctx.kayitlar().filter((k) => k.firmaId === firma.id);
    const teslim = ctx.ilanlar().filter((i) => i.verenId === firma.id && i.teslimTon).map((i) => ({
      id: 'i' + i.id, fisNo: i.teslimFisNo || 'SB-' + String(i.id).slice(-5).toUpperCase(), tarih: new Date(i.teslimMs || i.tsMs).toISOString().slice(0, 10),
      plaka: i.teslimPlaka || '', ton: i.teslimTon, tur: i.tur, kod: i.kod, islem: i.rKod && /^R/.test(i.rKod) ? i.rKod : 'R3',
      alici: kisa(i.alanAd) + ', ' + (i.alanYer || ''), kaynak: 'simbiom'
    }));
    return [...gecmis(firma), ...kantar, ...teslim].sort((a, b) => String(b.tarih).localeCompare(String(a.tarih)) || (b.tsMs || 0) - (a.tsMs || 0));
  }
  const benimIlanlar = () => ctx.ilanlar().filter((i) => i.verenId === firma.id);

  // ---------- Özet ----------
  const ozet = {
    id: 'ozet', ad: 'Özet', ikon: '◎',
    ciz(kap) { this.kap = kap; this.guncelle(); },
    guncelle() {
      const kap = this.kap; if (!kap || !kap.isConnected) return;
      const l = kayitlar(); const r = rapor(l);
      const ilanlar = benimIlanlar();
      const acik = ilanlar.filter((i) => i.durum !== 'eslesti').length;
      const bekleyenTeslim = ilanlar.filter((i) => i.durum === 'eslesti' && !i.teslimTon).length;
      const enCok = Math.max(1, ...r.aylik.map((a) => a.r + a.d));
      doldur(kap,
        el('div', { class: 'sayfa-ust' }, el('div', { class: 'etiket', text: YIL + ' · yılbaşından bugüne' }), el('h1', { text: 'Atık hesabınız' })),
        el('div', { class: 'kpi-kart' },
          el('div', { class: 'kpi-dev' }, el('b', { text: '%' + fmt(r.oran * 100, 1) }), el('span', { text: 'geri kazanım oranı' })),
          el('div', { class: 'cubuk', role: 'img', 'aria-label': 'Geri kazanım oranı yüzde ' + fmt(r.oran * 100, 1) }, el('i', { style: 'width:' + (r.oran * 100).toFixed(1) + '%' })),
          el('div', { class: 'kpi-ikili' },
            el('div', {}, el('b', { text: tonYaz(Math.round(r.toplam * 10) / 10) + ' t' }), el('span', { class: 'etiket', text: 'toplam atık' })),
            el('div', {}, el('b', { text: fmt(r.co2, 1) + ' t' }), el('span', { class: 'etiket', text: 'CO₂e önlendi' })))),
        el('div', { class: 'hizli' },
          el('button', { type: 'button', class: 'hizli-btn', onclick: () => ctx.git('kantar') }, el('b', { text: 'Kantar fişi gir' }), el('span', { text: 'Fotoğraftan ya da elle' })),
          el('button', { type: 'button', class: 'hizli-btn limon', onclick: () => ctx.git('ilan') }, el('b', { text: 'Atık ilanı ver' }), el('span', { text: acik ? acik + ' açık ilanınız var' : 'Alıcı bulalım' }))),
        bekleyenTeslim ? el('div', { class: 'uyari-kart', text: bekleyenTeslim + ' eşleşmenin teslimatı bekleniyor. Alıcı kantar tartısını girince raporunuza işlenir.' }) : null,
        el('h2', { class: 'baslik2', text: 'Aylık atık (ton)' }),
        el('div', { class: 'aylik' }, ...r.aylik.map((a, i) => el('div', { class: 'ay', title: AYLAR[i] + ': ' + fmt(a.r + a.d, 1) + ' t' },
          el('div', { class: 'ay-sutun' },
            el('i', { class: 'd', style: 'height:' + ((a.d / enCok) * 100).toFixed(1) + '%' }),
            el('i', { class: 'r', style: 'height:' + ((a.r / enCok) * 100).toFixed(1) + '%' })),
          el('span', { text: AYLAR[i] })))),
        el('div', { class: 'lejant' }, el('span', { class: 'r', text: 'Geri kazanım (R)' }), el('span', { class: 'd', text: 'Depolama / bertaraf (D)' })),
        el('h2', { class: 'baslik2', text: 'Son kayıtlar' }),
        el('ul', { class: 'kayit-liste' }, ...l.slice(0, 6).map(kayitSatir)),
        el('button', { type: 'button', class: 'btn acik', text: 'Yıl sonu raporunu aç', onclick: () => ctx.git('rapor') }));
    }
  };

  function kayitSatir(k) {
    const a = kayitTur(k.tur) || { ad: k.tur };
    return el('li', { class: 'kayit' },
      el('span', { class: 'kayit-islem ' + (geriKazanim(k.islem) ? 'r' : 'd'), text: k.islem }),
      el('div', {}, el('b', { text: fmt(k.ton, Number.isInteger(k.ton) ? 0 : Number.isInteger(k.ton * 10) ? 1 : 2) + ' t ' + kucuk(a.ad) }),
        el('span', { class: 'kayit-alt', text: tarihYaz(k.tarih) + ' · ' + k.alici + (k.kaynak === 'simbiom' ? ' · Simbiom eşleşmesi' : k.ornek ? '' : ' · yeni fiş') })),
      el('span', { class: 'kayit-kod', text: k.kod }));
  }

  // ---------- Kantar ----------
  const kantar = {
    id: 'kantar', ad: 'Kantar', ikon: '⚖',
    ciz(kap) {
      this.kap = kap;
      const no = 'KF-' + YIL + '-' + String(1000 + (ctx.kayitlar().filter((k) => k.firmaId === firma.id).length + 1)).padStart(4, '0');
      const alan = (etiket, girdi) => el('label', { class: 'alan' }, el('span', { class: 'etiket', text: etiket }), girdi);
      const g = {
        fis: el('input', { value: no, autocomplete: 'off' }),
        tarih: el('input', { type: 'date', value: bugun() }),
        plaka: el('input', { placeholder: '15 AB 123', autocomplete: 'off' }),
        brut: el('input', { type: 'number', inputmode: 'numeric', min: '0', placeholder: 'kg' }),
        dara: el('input', { type: 'number', inputmode: 'numeric', min: '0', placeholder: 'kg' }),
        tur: el('select', {}, ...KAYIT_TURLERI.map((a) => el('option', { value: a.tur, text: a.ad + ' · ' + a.kod }))),
        islem: el('select', {}, ...ISLEMLER.map((x) => el('option', { value: x.kod, text: x.kod + ' · ' + x.ad }))),
        alici: el('input', { list: 'aliciListe', placeholder: 'Atığı teslim alan', autocomplete: 'off' })
      };
      g.tur.value = firma.turler[0];
      g.islem.value = varsayilanIslem(firma.turler[0]);
      const net = el('div', { class: 'net' }, el('span', { class: 'etiket', text: 'Net' }), el('b', { text: '—' }));
      const netHesap = () => {
        const n = (Number(g.brut.value) || 0) - (Number(g.dara.value) || 0);
        net.querySelector('b').textContent = n > 0 ? fmt(n, 0) + ' kg · ' + fmt(n / 1000, 2) + ' t' : '—';
        kaydet.disabled = !(n > 0 && g.alici.value.trim());
        return n;
      };
      for (const x of [g.brut, g.dara, g.alici]) x.addEventListener('input', netHesap);
      g.tur.addEventListener('change', () => { g.islem.value = varsayilanIslem(g.tur.value); });
      const liste = el('datalist', { id: 'aliciListe' }, ...['Hurdacı, Burdur', 'Burdur düzenli depolama', 'Örnek Yonga Levha Tesisi, Isparta', 'Örnek Çimento Fabrikası, Isparta', 'Örnek Kağıt Fabrikası, Antalya OSB', 'Örnek Çelik Tesisi, Antalya', 'Örnek Plastik Granül Tesisi, Denizli'].map((v) => el('option', { value: v })));

      const foto = el('input', { type: 'file', accept: 'image/*', capture: 'environment', class: 'gizli', id: 'fisFoto' });
      const onizleme = el('div', { class: 'fis-onizle', hidden: true });
      foto.addEventListener('change', () => {
        const f = foto.files && foto.files[0];
        if (!f) return;
        const img = new Image(); img.alt = 'Yüklenen kantar fişi'; img.src = URL.createObjectURL(f);
        const o = ornekOkuma(firma);
        g.plaka.value = o.plaka; g.dara.value = o.daraKg; g.brut.value = o.brutKg; g.tur.value = o.tur; g.islem.value = o.islem; g.alici.value = o.alici;
        onizleme.hidden = false;
        onizleme.replaceChildren(img, el('div', {}, el('b', { text: 'Fiş okundu (demo)' }), el('span', { text: 'Demoda örnek değerler dolduruldu. Kaydetmeden önce kontrol edin.' })));
        netHesap(); ctx.titre(30);
      });

      const kaydet = el('button', { type: 'button', class: 'btn limon', text: 'Fişi kaydet', disabled: true });
      const sonuc = el('p', { class: 'kart-alt', role: 'status' });
      kaydet.addEventListener('click', async () => {
        const n = netHesap();
        const k = ctx.kanal();
        if (!(n > 0) || !k) return;
        const t = kayitTur(g.tur.value);
        kaydet.disabled = true; kaydet.textContent = 'Kaydediliyor';
        try {
          await k.kayitEkle({
            firmaId: firma.id, firmaAd: firma.ad, cihaz: ctx.cihaz, fisNo: g.fis.value.trim(), tarih: g.tarih.value || bugun(),
            plaka: g.plaka.value.trim().toLocaleUpperCase('tr-TR'), brutKg: Number(g.brut.value), daraKg: Number(g.dara.value),
            ton: Math.round(n) / 1000, tur: t.tur, kod: t.kod, islem: g.islem.value, alici: g.alici.value.trim(), kaynak: 'kantar'
          });
          ctx.cal([660, 990], 0.1, 0.2); ctx.titre(40);
          ctx.haber('Fiş kaydedildi: ' + fmt(n / 1000, 2) + ' t ' + kucuk(t.ad) + ' · ' + g.islem.value);
          this.ciz(kap);
        } catch (e) {
          sonuc.textContent = 'Kaydedilemedi: ' + e.message;
          kaydet.disabled = false; kaydet.textContent = 'Fişi kaydet';
        }
      });

      const fisler = el('ul', { class: 'kayit-liste' });
      this.liste = fisler;
      kap.replaceChildren(
        el('div', { class: 'sayfa-ust' }, el('div', { class: 'etiket', text: 'Kayıt' }), el('h1', { text: 'Kantar fişi' }),
          el('p', { text: 'Her çıkışın tartısı. Atık kodu ve işlem kodu yıl sonu raporuna ve 31 Mart beyanına buradan gider.' })),
        el('label', { class: 'foto-btn', for: 'fisFoto' }, el('span', { class: 'foto-ikon', 'aria-hidden': 'true', text: '▣' }),
          el('span', {}, el('b', { text: 'Fişin fotoğrafını çek' }), el('span', { text: 'Kantar fişi, irsaliye ya da hurdacı makbuzu' }))),
        foto, onizleme,
        el('div', { class: 'form' },
          el('div', { class: 'iki' }, alan('Fiş no', g.fis), alan('Tarih', g.tarih)),
          alan('Araç plakası', g.plaka),
          el('div', { class: 'iki' }, alan('Brüt (kg)', g.brut), alan('Dara (kg)', g.dara)),
          net,
          alan('Atık', g.tur),
          alan('İşlem', g.islem),
          alan('Teslim edilen', g.alici), liste,
          kaydet, sonuc),
        el('h2', { class: 'baslik2', text: 'Bu yılın fişleri' }), fisler);
      this.guncelle();
    },
    guncelle() {
      if (!this.liste || !this.liste.isConnected) return;
      this.liste.replaceChildren(...kayitlar().filter((k) => k.kaynak === 'kantar').slice(0, 30).map(kayitSatir));
    }
  };

  // ---------- İlan ----------
  const ORNEK = {
    talas: '30 ton talaşım var', karton: '12 ton kartonum var', mermer: '10 ton mermer çamurum var', plastik: '3 ton plastik ambalajım var',
    cam: '5 ton cam şişe atığım var', demir: '8 ton demir talaşım var', aluminyum: '2 ton alüminyum talaşım var', kuspe: '40 ton pancar küspem var', kul: '20 ton uçucu külüm var'
  };
  const ilan = {
    id: 'ilan', ad: 'İlan', ikon: '＋',
    ciz(kap) {
      this.kap = kap;
      let taslak = null;
      const metin = el('textarea', { id: 'sMetin', rows: '2', placeholder: 'Örnek: ' + (ORNEK[firma.turler[0]] || '10 ton atığım var') });
      const onizle = el('div', { class: 'onizle', hidden: true });
      const gonder = el('button', { type: 'button', class: 'btn limon', text: 'İlanı yayınla', disabled: true });
      const sesli = el('input', { type: 'checkbox', checked: true });
      const not = el('p', { class: 'kart-alt', role: 'status' });
      const asistan = el('div', { class: 'asistan2', hidden: true });

      const guncelOnizle = () => {
        const m = metin.value.trim();
        gonder.disabled = true;
        if (!m) { onizle.hidden = true; taslak = null; return; }
        const t = ilanTaslak(m, firma.id);
        onizle.hidden = false;
        if (t.hata) { onizle.className = 'onizle hata'; onizle.replaceChildren(el('span', { text: t.hata })); taslak = null; return; }
        t.ilan = { ...t.ilan, verenId: firma.id, verenAd: firma.ad, verenYer: firma.yer, lat: firma.lat, lng: firma.lng };
        taslak = t;
        const uygun = alicilar(t.ilan).filter((x) => x.uygun).length;
        onizle.className = 'onizle';
        onizle.replaceChildren(
          el('div', { class: 'etiket', text: 'Simbiom şöyle anladı' }),
          el('div', { class: 'on-baslik', text: tonYaz(t.ton) + ' ton ' + kucuk(t.a.ad) }),
          el('div', { class: 'cipler' },
            el('span', { class: 'cip', text: t.a.kod }), el('span', { class: 'cip', text: t.ilan.rKod + ' · geri kazanım' }),
            el('span', { class: 'cip', text: t.c != null ? '≈ ' + fmt(t.c) + ' t CO₂e' : 'CO₂ tesise özel' }),
            el('span', { class: 'cip ' + (uygun ? 'ok' : 'kotu'), text: uygun + ' alıcı · ' + fmt(yaricapKm(t.tur), 0) + ' km içinde' })));
        gonder.disabled = false;
      };
      metin.addEventListener('input', guncelOnizle);
      metin.addEventListener('keydown', (e) => { if (e.key === 'Enter' && !e.shiftKey) { e.preventDefault(); gonder.click(); } });

      gonder.addEventListener('click', async () => {
        const k = ctx.kanal();
        if (!taslak || !k) return;
        const t = taslak;
        gonder.disabled = true; gonder.textContent = 'Yayınlanıyor';
        const yazi = asistanMetni(t, false);
        try {
          await k.ilanEkle({ ...t.ilan, asistan: yazi, saticiCihaz: ctx.cihaz });
          ctx.titre([40, 40, 40]); ctx.cal([660, 990], 0.1, 0.2);
          if (sesli.checked) konus(asistanMetni(t, true));
          asistanGoster(asistan, t, yazi);
          metin.value = ''; guncelOnizle();
        } catch (e) { not.textContent = 'Yayınlanamadı: ' + e.message; }
        gonder.textContent = 'İlanı yayınla';
      });

      // Sesle yazma
      const SR = window.SpeechRecognition || window.webkitSpeechRecognition;
      const micYazi = el('span', { text: 'Sesle söyle' });
      const mic = el('button', { type: 'button', class: 'mic', 'aria-pressed': 'false', hidden: !SR }, el('span', { class: 'mic-nokta', 'aria-hidden': 'true' }), micYazi);
      let tanima = null; let dinliyor = false;
      const micDurum = () => { mic.setAttribute('aria-pressed', String(dinliyor)); micYazi.textContent = dinliyor ? 'Dinliyorum…' : 'Sesle söyle'; };
      mic.addEventListener('click', () => {
        if (dinliyor && tanima) { tanima.stop(); return; }
        if ('speechSynthesis' in window) speechSynthesis.cancel();
        tanima = new SR(); tanima.lang = 'tr-TR'; tanima.interimResults = true; tanima.maxAlternatives = 1;
        tanima.onresult = (e) => { metin.value = Array.from(e.results).map((r) => r[0].transcript).join(' '); guncelOnizle(); };
        tanima.onerror = (e) => { not.textContent = e.error === 'not-allowed' ? 'Mikrofon izni verilmedi. Yazarak da olur.' : 'Ses alınamadı. Yazarak da olur.'; };
        tanima.onend = () => { dinliyor = false; micDurum(); };
        tanima.start(); dinliyor = true; micDurum(); ctx.titre(20);
      });

      this.liste = el('ul', { class: 'ilanlar' });
      this.bos = el('p', { class: 'kart-alt', text: 'Henüz ilan vermediniz. İlk ilanınız burada adım adım takip edilir.' });
      kap.replaceChildren(
        el('div', { class: 'sayfa-ust' }, el('div', { class: 'etiket', text: 'Pazar' }), el('h1', { text: 'Atığınızı söyleyin' }),
          el('p', { text: 'Simbiom atığı sınıflandırır, beyan taslağını hazırlar ve yakındaki alıcıların telefonunu çaldırır.' })),
        el('div', { class: 'yaz' },
          el('label', { class: 'etiket', for: 'sMetin', text: 'Ne kadar, ne var?' }), metin,
          el('div', { class: 'yaz-alt' }, mic, el('label', { class: 'sesli' }, sesli, ' Asistan sesli'))),
        el('div', { class: 'hazirlar' }, ...firma.turler.map((t) => el('button', {
          type: 'button', class: 'hazir', text: ORNEK[t] || '10 ton ' + kucuk(atik(t).ad), onclick: (e) => { metin.value = e.currentTarget.textContent; guncelOnizle(); }
        }))),
        onizle, gonder, not, asistan,
        el('h2', { class: 'baslik2', text: 'İlanlarım' }), this.liste, this.bos);
      this.guncelle();
    },
    guncelle() {
      if (!this.liste || !this.liste.isConnected) return;
      const l = benimIlanlar();
      this.bos.hidden = l.length > 0;
      this.liste.replaceChildren(...l.map(ilanKarti));
    }
  };

  function asistanGoster(k, t, yazi) {
    const metin = el('p', { class: 'as-metin' });
    k.hidden = false;
    k.replaceChildren(el('div', { class: 'etiket', text: 'Simbiom asistanı' }), metin,
      el('div', { class: 'beyan' }, el('div', { class: 'etiket', text: 'Atık beyan taslağı · hazır' }),
        el('dl', {}, el('dt', { text: 'Atık kodu' }), el('dd', { text: t.a.kod }), el('dt', { text: 'Miktar' }), el('dd', { text: tonYaz(t.ton) + ' t' }),
          el('dt', { text: 'İşlem' }), el('dd', { text: t.ilan.rKod + ' (geri kazanım)' }), el('dt', { text: 'Üreten' }), el('dd', { text: firma.ad }))));
    let n = 0;
    const yaz = () => { n += 2; metin.textContent = yazi.slice(0, n); if (n < yazi.length) setTimeout(yaz, 18); };
    yaz();
    k.scrollIntoView({ behavior: 'smooth', block: 'start' });
  }

  const adim = (durum, baslik, ...ic) => el('li', { class: 'adim ' + durum }, el('span', { class: 'adim-nokta', 'aria-hidden': 'true' }), el('div', {}, el('b', { text: baslik }), ...ic));
  function ilanKarti(i) {
    const a = atik(i.tur) || { ad: i.tur, kod: '' };
    const al = alicilar(i);
    const uygun = al.filter((x) => x.uygun); const disari = al.filter((x) => !x.uygun);
    const teklifler = Object.values(i.teklifler || {}).sort((x, y) => y.net - x.net);
    const es = i.durum === 'eslesti';
    const ad = el('ol', { class: 'adimlar' });
    ad.append(adim('tamam', 'Sınıflandırıldı', el('span', { class: 'adim-alt', text: a.kod + ' · ' + (i.rKod || '') + ' · beyan taslağı hazır' })));
    ad.append(adim(uygun.length ? 'tamam' : 'bekle', uygun.length ? uygun.length + ' alıcının telefonu çaldı' : 'Yarıçap içinde alıcı yok',
      el('ul', { class: 'alicilar' },
        ...uygun.map((x) => el('li', {}, el('span', { text: kisa(x.ad) + ', ' + x.yer }), el('span', { class: 'ok', text: x.km + ' km · +' + tl(x.net) + ' ₺' }))),
        ...disari.map((x) => el('li', { class: 'disari' }, el('span', { text: kisa(x.ad) + ', ' + x.yer }), el('span', { text: x.km + ' km · sorulmadı' })))),
      disari.length ? el('span', { class: 'adim-alt', text: 'Uzaktakilere taşıma kazancı sildiği için sorulmadı (ekonomik yarıçap ' + fmt(yaricapKm(i.tur), 0) + ' km).' }) : null));
    if (es) {
      ad.append(adim('tamam', teklifler.length > 1 ? teklifler.length + ' teklif geldi' : 'Teklif geldi', el('span', { class: 'adim-alt', text: teklifler.map((x) => kisa(x.ad) + ' +' + tl(x.net) + ' ₺').join(' · ') })));
      ad.append(adim('tamam', 'Eşleşti: ' + kisa(i.alanAd), el('span', { class: 'adim-alt', text: (i.mesafe ?? '–') + ' km · ' + (i.co2 != null ? fmt(i.co2) + ' t CO₂e' : 'CO₂ tesise özel') })));
      ad.append(i.teslimTon
        ? adim('tamam son', 'Teslim edildi · ' + fmt(i.teslimTon, 2) + ' t', el('span', { class: 'adim-alt', text: 'Alıcının kantar tartısı · raporunuza işlendi' }))
        : adim('simdi', 'Teslimat bekleniyor', el('span', { class: 'adim-alt', text: 'Alıcı kantarda tartınca raporunuza işlenecek.' })));
    } else if (i.durum === 'muzayede') {
      ad.append(adim('simdi', 'Teklifler geliyor',
        el('div', { class: 'sayac' }, el('span', { class: 'sn', 'data-bitis': String(i.bitisMs || 0) }), el('span', { text: 'sn içinde en yüksek net kazanç alır' })),
        el('ul', { class: 'alicilar' }, ...teklifler.map((x, n) => el('li', { class: n === 0 ? 'onde' : '' }, el('span', { text: kisa(x.ad) }), el('span', { class: 'ok', text: '+' + tl(x.net) + ' ₺' }))))));
    } else if (uygun.length) {
      ad.append(adim('simdi', 'Alıcıların kararı bekleniyor', el('span', { class: 'adim-alt', text: 'İlk teklif gelince 6 saniyelik mini müzayede başlar.' })));
    }
    return el('li', { class: 'ilan' + (es ? ' bitti' : '') },
      el('div', { class: 'kart-ust' }, el('span', { text: a.kod }), el('span', { text: saat(i.tsMs) })),
      el('div', { class: 'kart-baslik', text: tonYaz(i.ton) + ' ton ' + kucuk(a.ad) }), ad);
  }

  // ---------- Rapor ----------
  const raporSekme = {
    id: 'rapor', ad: 'Rapor', ikon: '▤',
    ciz(kap) { this.kap = kap; this.guncelle(); },
    guncelle() {
      const kap = this.kap; if (!kap || !kap.isConnected) return;
      const l = kayitlar(); const r = rapor(l);
      const simbiomTon = l.filter((k) => k.kaynak === 'simbiom').reduce((s, k) => s + k.ton, 0);
      const logo = el('span', { class: 'rapor-logo' }); logo.innerHTML = LOGO;
      doldur(kap,
        el('div', { class: 'sayfa-ust yazdirma' }, el('div', { class: 'etiket', text: 'Kanıt' }), el('h1', { text: 'Yıl sonu raporu' }),
          el('p', { text: 'Her satır bir kantar fişinden ya da Simbiom teslimatından gelir. Oran tahmin değil, R ve D kodlarından hesaplanır.' })),
        el('article', { class: 'rapor' },
          el('div', { class: 'rapor-ust' }, logo, el('span', { class: 'damga', text: 'Beyana hazır' })),
          el('div', { class: 'etiket', text: 'Atık raporu · ' + YIL + ' · 1 Ocak – ' + new Date().toLocaleDateString('tr-TR', { day: 'numeric', month: 'long' }) }),
          el('h2', { class: 'rapor-ad', text: firma.ad }),
          el('div', { class: 'rapor-alt-ad', text: firma.yer }),
          el('div', { class: 'rapor-kpi' },
            el('div', {}, el('b', { text: tonYaz(Math.round(r.toplam * 10) / 10) + ' t' }), el('span', { text: 'toplam atık' })),
            el('div', {}, el('b', { text: '%' + fmt(r.oran * 100, 1) }), el('span', { text: 'geri kazanım' })),
            el('div', {}, el('b', { text: fmt(r.co2, 1) + ' t' }), el('span', { text: 'CO₂e önlendi' + (r.co2Eksik ? '*' : '') })),
            el('div', {}, el('b', { text: tl(r.bertaraf) + ' ₺' }), el('span', { text: 'kaçınılan bertaraf bedeli' }))),
          el('div', { class: 'tablo-kap' }, el('table', {},
            el('thead', {}, el('tr', {}, ...['Kod', 'Atık', 'Ton', 'İşlem', 'Alıcı', 'CO₂e'].map((x) => el('th', { text: x })))),
            el('tbody', {}, ...r.satirlar.map((s) => el('tr', { class: geriKazanim(s.islem) ? '' : 'd' },
              el('td', { text: s.kod }), el('td', { text: (kayitTur(s.tur) || {}).ad || s.tur }), el('td', { text: fmt(s.ton, 2) }),
              el('td', { text: s.islem }), el('td', { text: [...s.alicilar].map(kisa).join('; ') }),
              el('td', { text: geriKazanim(s.islem) ? (s.co2Eksik ? 'tesise özel' : fmt(s.co2, 1)) : '–' })))))),
          simbiomTon ? el('p', { class: 'rapor-not', text: 'Bu yıl ' + fmt(simbiomTon, 2) + ' t atık Simbiom eşleşmesiyle depolama yerine hammadde oldu.' }) : null,
          el('p', { class: 'rapor-not', text: 'Kaçınılan emisyon: ton × (depolama − geri dönüşüm faktörü), EPA WARM v16. ' + (r.co2Eksik ? '*Mermer tozu ve küspe gibi WARM’da faktörü olmayan atıklar alıcı tesisin verisiyle hesaplanır. ' : '') + 'Kayıtların bir kısmı örnek veridir.' })),
        el('div', { class: 'rapor-btn' },
          el('button', { type: 'button', class: 'btn', text: '31 Mart beyan tablosunu indir', onclick: () => csvIndir(l) }),
          el('button', { type: 'button', class: 'btn acik', text: 'Yazdır / PDF', onclick: () => window.print() })));
    }
  };

  function csvIndir(l) {
    const r = rapor(l);
    const satirlar = [['Atık kodu', 'Atık', 'Miktar (ton)', 'İşlem kodu', 'Teslim edilen', 'Dönem'],
      ...r.satirlar.map((s) => [s.kod, (kayitTur(s.tur) || {}).ad || s.tur, fmt(s.ton, 3), s.islem, [...s.alicilar].join('; '), String(YIL)])];
    const csv = '﻿' + satirlar.map((x) => x.map((h) => '"' + String(h).replace(/"/g, '""') + '"').join(';')).join('\r\n');
    const a = document.createElement('a');
    a.href = URL.createObjectURL(new Blob([csv], { type: 'text/csv;charset=utf-8' }));
    a.download = 'simbiom-atik-beyani-' + YIL + '-' + firma.id + '.csv';
    document.body.append(a); a.click(); a.remove();
    ctx.haber('Beyan tablosu indirildi.');
  }

  // ---------- Canlı olaylar ----------
  setInterval(() => {
    document.querySelectorAll('.sn[data-bitis]').forEach((s) => { s.textContent = String(Math.max(0, Math.ceil((Number(s.dataset.bitis) - Date.now()) / 1000))); });
  }, 200);

  function sonucKarti(i) {
    const a = atik(i.tur) || { ad: i.tur };
    const bertaraf = Math.round((EKONOMI[i.tur]?.bertaraf || 0) * i.ton);
    const logo = el('span'); logo.innerHTML = LOGO;
    ctx.hediyeGoster('satici', el('div', { class: 'kart2' },
      el('div', { class: 'etiket', text: 'Atığınız artık hammadde' }),
      el('h2', { text: tonYaz(i.ton) + ' ton ' + kucuk(a.ad) + ' çöpe gitmedi, hammadde oldu.' }),
      el('div', { class: 'alan', text: 'Alıcı: ' + kisa(i.alanAd) + ', ' + (i.alanYer || '') }),
      i.co2 != null ? el('div', { class: 'dev' }, fmt(i.co2, 1), el('small', { text: 't CO₂e' })) : el('div', { class: 'dev' }, tonYaz(i.ton), el('small', { text: 'ton' })),
      el('div', { class: 'denk', text: i.co2 != null ? 'önlendi. Yaklaşık ' + tl(Math.round(i.co2 * 1000 / 21)) + ' ağacın bir yılda emdiği karbona denk.' : 'Depolamaya gitmeden hammadde oldu.' }),
      el('div', { class: 'bosluk' }),
      el('div', { class: 'satirlar' },
        el('div', {}, el('b', { text: bertaraf ? '+' + tl(bertaraf) + ' ₺' : (i.mesafe ?? '–') + ' km' }), el('span', { class: 'etiket', text: bertaraf ? 'bertaraf bedelinden kurtuldunuz' : 'taşıma' })),
        el('div', {}, el('b', { text: '+' + tl(i.net || 0) + ' ₺' }), el('span', { class: 'etiket', text: 'zincirin net kazancı' }))),
      el('div', { class: 'imza' }, logo, el('span', { class: 'etiket', text: saat(i.eslesmeMs || Date.now()) + ' · ' + (i.alanYer || '') }))),
    'İlanlarıma dön', () => ctx.git('ilan'));
    ctx.titre([80, 60, 80, 60, 300]); ctx.cal([784, 1046, 1318, 1568], 0.12, 0.22);
  }

  return {
    firmalar: VERENLER,
    firmaNotu: 'İlanlarınız ve kantar fişleriniz bu firmanın adına kaydedilir. Alıcılara uzaklık firmanın konumundan hesaplanır.',
    firmaAlt: (f) => f.yer + ' · ' + f.turler.map((t) => kucuk(atik(t).ad)).join(', '),
    sekmeler: [ozet, kantar, ilan, raporSekme],
    ac() { firma = ctx.firma(); ilkGorus = true; sonuclanan.clear(); teklifSay.clear(); this.ilanlar(ctx.ilanlar()); },
    ilanlar(liste) {
      if (!firma || !ctx.veriHazir()) return;
      for (const i of liste) {
        if (i.verenId !== firma.id) continue;
        const sayi = Object.keys(i.teklifler || {}).length;
        const once = teklifSay.get(i.id);
        teklifSay.set(i.id, sayi);
        if (ilkGorus) { if (i.durum === 'eslesti') sonuclanan.add(i.id); continue; }
        if (once != null && sayi > once && i.durum !== 'eslesti') {
          const son = Object.values(i.teklifler).sort((x, y) => (y.tsMs || 0) - (x.tsMs || 0))[0];
          ctx.haber('Teklif geldi: ' + kisa(son.ad) + ' · +' + tl(son.net) + ' ₺');
          ctx.titre([120, 60, 120]); ctx.cal([880, 1175], 0.1, 0.2);
        }
        if (i.durum === 'eslesti' && !sonuclanan.has(i.id)) { sonuclanan.add(i.id); sonucKarti(i); }
        if (i.teslimTon && !sonuclanan.has('t' + i.id)) { sonuclanan.add('t' + i.id); if (once != null) ctx.haber('Teslim edildi: ' + fmt(i.teslimTon, 2) + ' t · raporunuza işlendi'); }
      }
      if (ilkGorus) for (const i of liste) if (i.teslimTon) sonuclanan.add('t' + i.id);
      ilkGorus = false;
    }
  };
}
