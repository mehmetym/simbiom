// Alıcı paneli: pazar (uygun ilanlar ve teklif), tekliflerim, kantarla teslim alma ve tesis özeti.
import { ROLLER, atik, mesafeKm, netKazanc, yaricapKm, agac, fmt, el } from './ortak.js';
import { LOGO } from './logo.js';

const kucuk = (s) => String(s).toLocaleLowerCase('tr-TR');
const tonYaz = (t) => fmt(t, Number.isInteger(t) ? 0 : 1);
const tl = (n) => fmt(n, 0);
const kisa = (ad) => String(ad || '').replace(/^Örnek /, '');
const saat = (ms) => (ms ? new Date(ms).toLocaleTimeString('tr-TR', { hour: '2-digit', minute: '2-digit' }) : '');
const alirYazi = (r) => r.alir.map((t) => kucuk(atik(t).ad)).join(', ');
const $ = (id) => document.getElementById(id);

// Örnek lisans bilgisi: gerçek sistemde Çevre İzni ve Lisansı belgesinden okunur.
const LISANS = {
  levha: 'Çevre izni · R3 · 2028’e kadar', pelet: 'Çevre izni · R1 · 2027’ye kadar', cimento: 'Çevre izni ve lisansı · R5 · 2029’a kadar',
  seramik: 'Çevre izni · R5 · 2028’e kadar', kagit: 'Çevre izni · R3 · 2027’ye kadar', celik: 'Çevre izni ve lisansı · R4 · 2029’a kadar',
  granul: 'Geri kazanım lisansı · R3 · 2027’ye kadar', ciftlik: 'Hayvancılık işletmesi · yem kullanımı'
};

export function aliciModulu(ctx) {
  let firma = null;
  let ilk = true;
  let filtre = 'uygun';
  let bilIlan = null;
  const gorulen = new Set();
  const gosterilen = new Set();

  function benimIcin(i) {
    if (!firma || !firma.alir.includes(i.tur) || i.lat == null) return null;
    const km = Math.round(mesafeKm({ lat: i.lat, lng: i.lng }, firma));
    const net = netKazanc(i.tur, i.ton, km);
    return { km, net, uygun: net > 0 };
  }
  const teklifim = (i) => (i.teklifler || {})[ctx.cihaz];
  const kazandim = (i) => i.durum === 'eslesti' && i.alanCihaz === ctx.cihaz && i.alanRol === firma.id;
  const kazandiklarim = () => ctx.ilanlar().filter(kazandim);

  // ---------- Teklif ----------
  async function teklifVer(i, btn) {
    const m = benimIcin(i);
    const k = ctx.kanal();
    if (!k || !m) return;
    btn.disabled = true; btn.textContent = 'Gönderiliyor';
    ctx.titre(40);
    try {
      await k.teklifVer(i.id, ctx.cihaz, { rol: firma.id, ad: firma.ad, yer: firma.yer, km: m.km, net: m.net });
      ctx.cal([880, 1175], 0.1, 0.18);
    } catch (e) {
      btn.textContent = e.message === 'alindi' ? 'Başka bir tesis aldı' : 'Olmadı, tekrar dene';
      setTimeout(() => { btn.disabled = false; btn.textContent = 'Teklif ver'; }, 1800);
    }
  }

  // ---------- Bildirim ----------
  function bildirimKapat() { $('bildirim').hidden = true; bilIlan = null; }
  function bildirimCiz(i, ilkKez) {
    const b = $('bildirim');
    const m = benimIcin(i);
    if (!m) return;
    const a = atik(i.tur) || { ad: i.tur, kod: '' };
    const baslik = tonYaz(i.ton) + ' ton ' + kucuk(a.ad);
    bilIlan = i.id;
    const kapat = el('button', { type: 'button', class: 'bil-kapat', 'aria-label': 'Kapat', text: '×', onclick: bildirimKapat });
    if (i.durum === 'eslesti') { bildirimKapat(); return; }
    if (!m.uygun) {
      b.className = 'bildirim uyari';
      b.replaceChildren(
        el('div', { class: 'bil-ust' }, el('span', { text: 'Size uygun, ama uzak' }), kapat),
        el('div', { class: 'bil-baslik', text: baslik }),
        el('div', { class: 'bil-alt', text: kisa(i.verenAd) + ' · ' + i.verenYer }),
        el('div', { class: 'bil-sayilar' },
          el('div', {}, el('b', { text: m.km + ' km' }), el('span', { class: 'etiket', text: 'size uzaklık' })),
          el('div', {}, el('b', { text: tl(m.net) + ' ₺', style: 'color:var(--kirmizi)' }), el('span', { class: 'etiket', text: 'taşıma sonrası' }))),
        el('p', { class: 'bil-not', text: 'Taşıma kazancı siliyor. ' + kucuk(a.ad) + ' için ekonomik yarıçap ' + fmt(yaricapKm(i.tur), 0) + ' km; Simbiom bu atığı daha yakın bir alıcıya yönlendirdi.' }),
        el('button', { type: 'button', class: 'btn acik', text: 'Anladım', onclick: bildirimKapat }));
    } else if (teklifim(i)) {
      b.className = 'bildirim';
      b.replaceChildren(
        el('div', { class: 'bil-ust' }, el('span', { text: 'Teklifiniz verildi' }), kapat),
        el('div', { class: 'bil-baslik', text: baslik }),
        el('div', { class: 'bekle' }, el('span', { class: 'sn', 'data-bitis': String(i.bitisMs || 0) }), el('span', { text: 'Başka tesis de teklif verirse en yüksek net kazanç alır.' })));
    } else {
      b.className = 'bildirim';
      b.replaceChildren(
        el('div', { class: 'bil-ust' }, el('span', { text: 'Senin hammadden' }), kapat),
        el('div', { class: 'bil-baslik', text: baslik }),
        el('div', { class: 'bil-alt', text: kisa(i.verenAd) + ' · ' + i.verenYer + ' · ' + a.kod }),
        el('div', { class: 'bil-sayilar' },
          el('div', {}, el('b', { text: m.km + ' km' }), el('span', { class: 'etiket', text: 'size uzaklık' })),
          el('div', {}, el('b', { text: '+' + tl(m.net) + ' ₺', style: 'color:var(--limon)' }), el('span', { class: 'etiket', text: 'net kazancınız' }))),
        el('button', { type: 'button', class: 'btn limon', text: 'Teklif ver', onclick: (e) => teklifVer(i, e.currentTarget) }));
    }
    b.hidden = false;
    if (ilkKez) {
      b.style.animation = 'none'; void b.offsetWidth; b.style.animation = '';
      if (m.uygun) { ctx.titre([220, 90, 220, 90, 380]); ctx.cal([660, 880, 1320]); } else { ctx.titre([120, 80, 120]); ctx.cal([440, 330], 0.18, 0.18); }
    }
  }

  // ---------- Sonuç kartları ----------
  function hediye(i, kazandi) {
    const a = atik(i.tur) || { ad: i.tur };
    if (kazandi) {
      const c = i.co2;
      const logo = el('span'); logo.innerHTML = LOGO;
      ctx.hediyeGoster('', el('div', { class: 'kart2' },
        el('div', { class: 'etiket', text: 'Sizin onayınızla' }),
        el('h2', { text: tonYaz(i.ton) + ' ton ' + kucuk(a.ad) + ' çöpe değil, sizin tesisinize geliyor.' }),
        c != null ? el('div', { class: 'dev' }, fmt(c, 1), el('small', { text: 't CO₂e' })) : el('div', { class: 'dev' }, tonYaz(i.ton), el('small', { text: 'ton hammadde' })),
        el('div', { class: 'denk', text: c != null ? 'önlendi. Yaklaşık ' + tl(agac(c)) + ' ağacın bir yılda emdiği karbona denk.' : 'Depolamaya gitmeden hammadde oldu.' }),
        el('div', { class: 'bosluk' }),
        el('div', { class: 'satirlar' },
          el('div', {}, el('b', { text: '+' + tl(i.net || 0) + ' ₺' }), el('span', { class: 'etiket', text: 'net kazanç' })),
          el('div', {}, el('b', { text: (i.mesafe ?? '–') + ' km' }), el('span', { class: 'etiket', text: 'taşıma' }))),
        el('div', { class: 'imza' }, logo, el('span', { class: 'etiket', text: saat(i.eslesmeMs || Date.now()) + ' · ' + kisa(i.verenAd) }))),
      'Teslimatı planla', () => ctx.git('teslim'));
      ctx.titre([80, 60, 80, 60, 300]); ctx.cal([784, 1046, 1318, 1568], 0.12, 0.22);
    } else {
      const ben = teklifim(i);
      ctx.hediyeGoster('kaybetti', el('div', { class: 'kart2' },
        el('div', { class: 'etiket', text: 'Mini müzayede sonucu' }),
        el('h2', { text: 'Bu sefer ' + kisa(i.alanAd) + ' aldı.' }),
        el('p', { class: 'denk', style: 'color:inherit', text: (i.mesafe ?? '–') + ' km uzakta, net kazancı +' + tl(i.net || 0) + ' ₺. Sizin teklifiniz +' + tl(ben ? ben.net : 0) + ' ₺ idi.' }),
        el('p', { class: 'kart-alt', text: 'Simbiom en yüksek net kazancı seçer. Yakın alıcı demek, daha kısa taşıma ve daha az karbon demek.' })), 'Pazara dön');
      ctx.titre(120);
    }
  }

  // ---------- Pazar ----------
  function pazarKarti(i) {
    const a = atik(i.tur) || { ad: i.tur, kod: '' };
    const m = benimIcin(i);
    const li = el('li', { class: 'kart' + (m && m.uygun ? ' benim' : !m ? ' soluk' : '') });
    li.append(
      el('div', { class: 'kart-ust' }, el('span', { text: a.kod + ' · ' + (i.rKod || '') }), el('span', { text: saat(i.tsMs) })),
      el('div', { class: 'kart-baslik', text: tonYaz(i.ton) + ' ton ' + kucuk(a.ad) }),
      el('div', { class: 'kart-alt', text: kisa(i.verenAd) + ' · ' + (i.verenYer || '') + (i.co2 != null ? ' · ≈ ' + fmt(i.co2) + ' t CO₂e' : '') }));
    if (i.durum === 'muzayede') li.append(el('div', { class: 'sayac' }, el('span', { class: 'sn', 'data-bitis': String(i.bitisMs || 0) }), el('span', { text: 'sn · mini müzayede · ' + Object.keys(i.teklifler || {}).length + ' teklif' })));
    if (!m) li.append(el('span', { class: 'cip', text: 'tesisinizin hammaddesi değil' }));
    else if (!m.uygun) li.append(el('span', { class: 'cip kotu', text: m.km + ' km · taşıma kazancı siliyor (' + tl(m.net) + ' ₺)' }));
    else if (teklifim(i)) li.append(el('span', { class: 'cip ok', text: 'teklifiniz verildi · +' + tl(teklifim(i).net) + ' ₺' }));
    else li.append(el('div', { class: 'kart-sayilar' }, el('span', { text: m.km + ' km' }), el('b', { text: '+' + tl(m.net) + ' ₺ net' })),
      el('button', { type: 'button', class: 'btn limon', text: 'Teklif ver', onclick: (e) => teklifVer(i, e.currentTarget) }));
    return li;
  }

  const pazar = {
    id: 'pazar', ad: 'Pazar', ikon: '◇',
    ciz(kap) {
      this.liste = el('ul', { class: 'liste' });
      this.bos = el('p', { class: 'kart-alt' });
      const sec = (f) => { filtre = f; this.ciz(kap); };
      kap.replaceChildren(
        el('div', { class: 'sayfa-ust' }, el('div', { class: 'etiket', text: 'Pazar' }), el('h1', { text: 'Açık ilanlar' }),
          el('p', { text: 'Tesisinize uygun ve ekonomik yarıçap içindeki atık çıktığında telefonunuz çalar.' })),
        el('div', { class: 'nabiz' }, el('span', { class: 'nabiz-nokta', 'aria-hidden': 'true' }), el('div', { text: 'Hattınız açık · hammaddeniz: ' + alirYazi(firma) })),
        el('div', { class: 'filtre', role: 'group', 'aria-label': 'İlan filtresi' },
          el('button', { type: 'button', 'aria-pressed': String(filtre === 'uygun'), text: 'Bana uygun', onclick: () => sec('uygun') }),
          el('button', { type: 'button', 'aria-pressed': String(filtre === 'tum'), text: 'Tüm ilanlar', onclick: () => sec('tum') })),
        this.liste, this.bos);
      this.guncelle();
    },
    guncelle() {
      if (!this.liste || !this.liste.isConnected) return;
      let l = ctx.ilanlar().filter((i) => i.durum !== 'eslesti');
      if (filtre === 'uygun') l = l.filter((i) => benimIcin(i));
      this.bos.textContent = filtre === 'uygun' ? 'Şu an tesisinize uygun açık ilan yok. Bir satıcı ilan verince burada görünür.' : 'Şu an açık ilan yok.';
      this.bos.hidden = l.length > 0;
      this.liste.replaceChildren(...l.slice(0, 30).map(pazarKarti));
    }
  };

  // ---------- Tekliflerim ----------
  const teklifler = {
    id: 'teklif', ad: 'Teklifler', ikon: '⇄',
    ciz(kap) {
      this.liste = el('ul', { class: 'liste' });
      this.bos = el('p', { class: 'kart-alt', text: 'Henüz teklif vermediniz. Pazardan uygun bir ilana teklif verin.' });
      kap.replaceChildren(el('div', { class: 'sayfa-ust' }, el('div', { class: 'etiket', text: 'Teklifler' }), el('h1', { text: 'Tekliflerim' })), this.liste, this.bos);
      this.guncelle();
    },
    guncelle() {
      if (!this.liste || !this.liste.isConnected) return;
      const l = ctx.ilanlar().filter((i) => teklifim(i));
      this.bos.hidden = l.length > 0;
      this.liste.replaceChildren(...l.map((i) => {
        const a = atik(i.tur) || { ad: i.tur };
        const t = teklifim(i);
        let cip;
        if (i.durum === 'muzayede') cip = el('div', { class: 'sayac' }, el('span', { class: 'sn', 'data-bitis': String(i.bitisMs || 0) }), el('span', { text: 'sn · müzayede sürüyor' }));
        else if (kazandim(i)) cip = el('span', { class: 'cip ok', text: 'Kazandınız · ' + (i.teslimTon ? 'teslim alındı' : 'teslimat bekliyor') });
        else if (i.durum === 'eslesti') cip = el('span', { class: 'cip', text: 'Kaybettiniz · ' + kisa(i.alanAd) + ' +' + tl(i.net || 0) + ' ₺ ile aldı' });
        else cip = el('span', { class: 'cip', text: 'Bekliyor' });
        return el('li', { class: 'kart' + (kazandim(i) ? ' benim' : '') },
          el('div', { class: 'kart-ust' }, el('span', { text: kisa(i.verenAd) }), el('span', { text: saat(t.tsMs || i.tsMs) })),
          el('div', { class: 'kart-baslik', text: tonYaz(i.ton) + ' ton ' + kucuk(a.ad) }),
          el('div', { class: 'kart-alt', text: 'Teklifiniz: ' + t.km + ' km · +' + tl(t.net) + ' ₺ net' }), cip);
      }));
    }
  };

  // ---------- Teslim ----------
  const teslim = {
    id: 'teslim', ad: 'Teslim', ikon: '⚖',
    ciz(kap) {
      this.kap = kap;
      this.liste = el('ul', { class: 'liste' });
      this.bos = el('p', { class: 'kart-alt', text: 'Kazandığınız bir eşleşme olunca teslimatı buradan kantar tartısıyla alırsınız.' });
      this.acik = new Map();
      kap.replaceChildren(el('div', { class: 'sayfa-ust' }, el('div', { class: 'etiket', text: 'Teslimat' }), el('h1', { text: 'Kantarla teslim al' }),
        el('p', { text: 'Araç tesisinize geldiğinde tartın. Net miktar satıcının raporuna ve atık beyanına doğrudan işlenir.' })), this.liste, this.bos);
      this.guncelle();
    },
    guncelle() {
      if (!this.liste || !this.liste.isConnected) return;
      const l = kazandiklarim();
      this.bos.hidden = l.length > 0;
      // Açık formları korumak için yalnızca değişen kartları yeniden çiz.
      const yeni = new Map();
      for (const i of l) {
        const anahtar = i.id + ':' + (i.teslimTon || '');
        const eski = this.acik.get(i.id);
        yeni.set(i.id, eski && eski.anahtar === anahtar ? eski : { anahtar, dugum: teslimKarti(i) });
      }
      this.acik = yeni;
      this.liste.replaceChildren(...[...yeni.values()].map((x) => x.dugum));
    }
  };

  function teslimKarti(i) {
    const a = atik(i.tur) || { ad: i.tur, kod: '' };
    const ust = [el('div', { class: 'kart-ust' }, el('span', { text: a.kod + ' · ' + (i.rKod || '') }), el('span', { text: saat(i.eslesmeMs) })),
      el('div', { class: 'kart-baslik', text: tonYaz(i.ton) + ' ton ' + kucuk(a.ad) }),
      el('div', { class: 'kart-alt', text: kisa(i.verenAd) + ' · ' + (i.verenYer || '') + ' → ' + (i.mesafe ?? '–') + ' km' })];
    if (i.teslimTon) {
      return el('li', { class: 'kart benim' }, ...ust,
        el('span', { class: 'cip ok', text: 'Teslim alındı · ' + fmt(i.teslimTon, 2) + ' t · ' + (i.teslimPlaka || '') }),
        el('p', { class: 'kart-alt', text: 'Kayıt satıcının raporuna ' + (i.rKod || 'R') + ' koduyla işlendi.' }));
    }
    const alan = (etiket, girdi) => el('label', { class: 'alan' }, el('span', { class: 'etiket', text: etiket }), girdi);
    const plaka = el('input', { placeholder: '15 AB 123', value: '15 SM 482', autocomplete: 'off' });
    const dara = el('input', { type: 'number', inputmode: 'numeric', value: '7840' });
    const brut = el('input', { type: 'number', inputmode: 'numeric', value: String(7840 + Math.round(i.ton * 1000 * 0.985)) });
    const net = el('b', { text: '' });
    const btn = el('button', { type: 'button', class: 'btn limon', text: 'Teslim aldım' });
    const hesap = () => {
      const n = (Number(brut.value) || 0) - (Number(dara.value) || 0);
      const fark = n / 1000 - i.ton;
      net.textContent = n > 0 ? fmt(n / 1000, 2) + ' t' + (Math.abs(fark) > 0.005 ? ' (ilandan ' + (fark > 0 ? '+' : '') + fmt(fark, 2) + ' t)' : '') : '—';
      btn.disabled = !(n > 0);
      return n;
    };
    brut.addEventListener('input', hesap); dara.addEventListener('input', hesap);
    btn.addEventListener('click', async () => {
      const n = hesap(); const k = ctx.kanal();
      if (!(n > 0) || !k) return;
      btn.disabled = true; btn.textContent = 'Kaydediliyor';
      try {
        await k.ilanGuncelle(i.id, { teslimTon: Math.round(n) / 1000, teslimMs: Date.now(), teslimPlaka: plaka.value.trim().toLocaleUpperCase('tr-TR'), teslimFisNo: 'TK-' + String(i.id).slice(-5).toUpperCase() });
        ctx.cal([660, 990, 1320], 0.1, 0.2); ctx.titre([40, 40, 120]);
        ctx.haber('Teslim alındı: ' + fmt(n / 1000, 2) + ' t · satıcının raporuna işlendi');
      } catch (e) { btn.disabled = false; btn.textContent = 'Olmadı, tekrar dene'; }
    });
    hesap();
    return el('li', { class: 'kart' }, ...ust,
      el('div', { class: 'form ic-form' },
        alan('Araç plakası', plaka),
        el('div', { class: 'iki' }, alan('Brüt (kg)', brut), alan('Dara (kg)', dara)),
        el('div', { class: 'net' }, el('span', { class: 'etiket', text: 'Net teslim' }), net), btn));
  }

  // ---------- Tesis ----------
  const tesis = {
    id: 'tesis', ad: 'Tesis', ikon: '◎',
    ciz(kap) { this.kap = kap; this.guncelle(); },
    guncelle() {
      const kap = this.kap; if (!kap || !kap.isConnected) return;
      const l = kazandiklarim();
      const ton = l.reduce((s, i) => s + (i.teslimTon || i.ton), 0);
      const net = l.reduce((s, i) => s + (i.net || 0), 0);
      const co2 = l.reduce((s, i) => s + (i.co2 || 0), 0);
      kap.replaceChildren(
        el('div', { class: 'sayfa-ust' }, el('div', { class: 'etiket', text: 'Tesis' }), el('h1', { text: kisa(firma.ad) }), el('p', { text: firma.yer })),
        el('div', { class: 'kpi-kart' },
          el('div', { class: 'kpi-dev' }, el('b', { text: tonYaz(Math.round(ton * 10) / 10) + ' t' }), el('span', { text: 'atıktan gelen hammadde' })),
          el('div', { class: 'kpi-ikili' },
            el('div', {}, el('b', { text: '+' + tl(net) + ' ₺' }), el('span', { class: 'etiket', text: 'net kazanç' })),
            el('div', {}, el('b', { text: fmt(co2, 1) + ' t' }), el('span', { class: 'etiket', text: 'CO₂e önlendi' })))),
        el('h2', { class: 'baslik2', text: 'Aldığınız hammaddeler' }),
        el('ul', { class: 'bilgi-liste' }, ...firma.alir.map((t) => {
          const a = atik(t);
          return el('li', {}, el('b', { text: a.ad }), el('span', { text: a.kod + ' · ekonomik yarıçap ' + fmt(yaricapKm(t), 0) + ' km' }));
        })),
        el('h2', { class: 'baslik2', text: 'Belge' }),
        el('ul', { class: 'bilgi-liste' }, el('li', {}, el('b', { text: LISANS[firma.id] || 'Çevre izni' }), el('span', { text: 'Örnek kayıt · satıcıya eşleşmede gösterilir' }))));
    }
  };

  setInterval(() => {
    document.querySelectorAll('.sn[data-bitis]').forEach((s) => { s.textContent = String(Math.max(0, Math.ceil((Number(s.dataset.bitis) - Date.now()) / 1000))); });
  }, 200);

  return {
    firmalar: ROLLER,
    firmaNotu: 'Size uygun ve yakın bir atık çıktığında telefonunuz çalar. Teklifi siz verirsiniz, teslimatı kantarla siz alırsınız.',
    firmaAlt: (f) => f.yer + ' · hammaddesi: ' + alirYazi(f),
    sekmeler: [pazar, teklifler, teslim, tesis],
    ac() {
      firma = ctx.firma(); ilk = true; gorulen.clear(); gosterilen.clear(); bildirimKapat();
      this.ilanlar(ctx.ilanlar());
    },
    ilanlar(liste) {
      if (!firma || !ctx.veriHazir()) return;
      for (const i of liste) {
        const yeni = !gorulen.has(i.id);
        gorulen.add(i.id);
        if (ilk) { if (i.durum === 'eslesti') gosterilen.add(i.id); continue; }
        if (yeni && benimIcin(i) && i.durum !== 'eslesti') bildirimCiz(i, true);
        if (i.durum === 'eslesti' && !gosterilen.has(i.id)) {
          gosterilen.add(i.id);
          if (kazandim(i)) { bildirimKapat(); hediye(i, true); } else if (teklifim(i)) { bildirimKapat(); hediye(i, false); }
        }
      }
      ilk = false;
      if (bilIlan) {
        const i = liste.find((x) => x.id === bilIlan);
        if (!i || i.durum === 'eslesti') bildirimKapat();
        else if (!$('bildirim').hidden && !$('bildirim').classList.contains('uyari')) bildirimCiz(i, false);
      }
    }
  };
}
