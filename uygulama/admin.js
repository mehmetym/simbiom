// Sunum paneli: sesle ilan, sesli asistan, beyan taslağı, sahne kontrolü ve QR.
import { baglan, muzayedeBekcisi, ek } from './kanal.js';
import { ROLLER, VERENLER, atik, cozumle, alicilar, yaricapKm, fmt, el, ilanTaslak, asistanMetni, konus as seslendir } from './ortak.js';
import { LOGO } from './logo.js';

const $ = (id) => document.getElementById(id);
const kucuk = (s) => String(s).toLocaleLowerCase('tr-TR');
const tonYaz = (t) => fmt(t, Number.isInteger(t) ? 0 : 1);
const saat = (ms) => (ms ? new Date(ms).toLocaleTimeString('tr-TR', { hour: '2-digit', minute: '2-digit' }) : '');

$('logo').innerHTML = LOGO;
$('sahneLink').href = ek('./sahne.html');

let kanal = null;
let ilanlar = [];
let juriDocs = [];
let verenElle = false;
const durum = (metin, sinif) => { const d = $('baglanti'); d.textContent = metin; d.className = 'durum ' + (sinif || ''); };
const bilgi = (m) => { $('bilgi').textContent = m; };

// Veren firma listesi
for (const v of VERENLER) $('veren').append(el('option', { value: v.id, text: v.ad + ' · ' + v.yer }));
$('veren').addEventListener('change', () => { verenElle = true; onizle(); });

const taslak = (metin) => ilanTaslak(metin, verenElle ? $('veren').value : null);

function konus(metin) {
  if ($('sesli').checked) seslendir(metin);
}
if ('speechSynthesis' in window) speechSynthesis.getVoices();

function onizle() {
  const metin = $('mesaj').value.trim();
  const kutu = $('onizleme');
  if (!metin) { kutu.textContent = 'Örnek: “10 ton mermer çamurum var”'; kutu.className = 'onizleme'; return null; }
  const t = taslak(metin);
  if (t.hata) { kutu.textContent = t.hata; kutu.className = 'onizleme hata'; return null; }
  if (!verenElle) $('veren').value = t.v.id;
  const al = alicilar(t.ilan);
  kutu.className = 'onizleme';
  kutu.replaceChildren(
    el('b', { text: tonYaz(t.ton) + ' ton ' + kucuk(t.a.ad) }),
    ' · ', el('span', { class: 'mono', text: t.a.kod + ' · ' + t.ilan.rKod }),
    ' · ', t.c != null ? fmt(t.c) + ' t CO₂e' + (t.a.tahmini ? ' (tahmini)' : '') : 'CO₂ tesise özel',
    ' · ', al.filter((x) => x.uygun).length + ' alıcı yarıçap (' + fmt(yaricapKm(t.tur), 0) + ' km) içinde'
  );
  return t;
}
$('mesaj').addEventListener('input', onizle);
$('mesaj').addEventListener('keydown', (e) => { if (e.key === 'Enter' && !e.shiftKey) { e.preventDefault(); gonder(); } });

async function gonder() {
  const t = onizle();
  if (!t) return;
  if (!kanal) { bilgi('Bağlantı yok.'); return; }
  const yazi = asistanMetni(t, false);
  $('gonder').disabled = true;
  try {
    await kanal.ilanEkle({ ...t.ilan, asistan: yazi });
    konus(asistanMetni(t, true));
    const k = $('asistan');
    k.hidden = false;
    k.replaceChildren(el('b', { text: 'Simbiom asistanı' }), yazi,
      el('div', { class: 'beyan', text: 'Beyan taslağı\nAtık kodu: ' + t.a.kod + '   Miktar: ' + tonYaz(t.ton) + ' t\nİşlem: ' + t.ilan.rKod + ' (geri kazanım)   Üreten: ' + t.v.ad }));
    bilgi('Gönderildi: ' + tonYaz(t.ton) + ' ton ' + kucuk(t.a.ad) + '. Uygun fabrikaların telefonu çaldı.');
    $('mesaj').value = '';
    verenElle = false;
    onizle();
  } catch (e) {
    bilgi('Gönderilemedi: ' + e.message);
  }
  $('gonder').disabled = false;
}
$('gonder').addEventListener('click', gonder);

// Hazır mesajlar: sunum sırasıyla.
const HAZIR = ['10 ton mermer çamurum var', '30 ton talaşım var', '12 ton kartonum var', '8 ton demir talaşım var', '3 ton plastik ambalajım var', '40 ton pancar küspem var'];
for (const h of HAZIR) {
  $('hazirlar').append(el('button', { type: 'button', class: 'hazir', text: h, onclick: () => { $('mesaj').value = h; verenElle = false; onizle(); $('mesaj').focus(); } }));
}

// Sesle yazma (Chrome ve Edge'de çalışır)
const SR = window.SpeechRecognition || window.webkitSpeechRecognition;
let tanima = null;
let dinliyor = false;
function micDurum() {
  $('mic').setAttribute('aria-pressed', String(dinliyor));
  $('micYazi').textContent = dinliyor ? 'Dinliyorum, durdur' : 'Konuş';
}
if (!SR) {
  $('mic').disabled = true;
  $('micYazi').textContent = 'Ses için Chrome açın';
} else {
  $('mic').addEventListener('click', () => {
    if (dinliyor && tanima) { tanima.stop(); return; }
    speechSynthesis?.cancel();
    tanima = new SR();
    tanima.lang = 'tr-TR';
    tanima.interimResults = true;
    tanima.maxAlternatives = 1;
    let sonMetin = '';
    tanima.onresult = (e) => {
      sonMetin = Array.from(e.results).map((r) => r[0].transcript).join(' ');
      $('mesaj').value = sonMetin;
      onizle();
    };
    tanima.onerror = (e) => { bilgi(e.error === 'not-allowed' ? 'Mikrofon izni verilmedi. Yazarak da olur.' : 'Ses alınamadı (' + e.error + '). Yazarak da olur.'); };
    tanima.onend = () => {
      dinliyor = false;
      micDurum();
      if ($('oto').checked && sonMetin && !cozumle(sonMetin).hata) gonder();
      else if (sonMetin) bilgi('Anlaşılmadı. Kutuya yazıp Enter’a basın.');
    };
    tanima.start();
    dinliyor = true;
    micDurum();
    bilgi('Konuşun: “10 ton mermer çamurum var”');
  });
}

// Sahne fazı
document.querySelectorAll('.faz').forEach((b) => b.addEventListener('click', () => kanal && kanal.sahneAyarla({ faz: b.dataset.faz })));

// Jüri QR kodları
function qrResim(metin, hucre) {
  if (typeof window.qrcode !== 'function') return el('p', { class: 'kucuk', text: 'QR kütüphanesi yüklenemedi.' });
  const q = window.qrcode(0, 'M');
  q.addData(metin); q.make();
  const img = new Image();
  img.src = q.createDataURL(hucre, 2);
  img.alt = 'QR kod: ' + metin;
  return img;
}
const juriAdres = ek(new URL('./uygulama.html', location.href).href);
$('adres').textContent = juriAdres;
$('qrAna').append(qrResim(juriAdres, 8));
for (const r of ROLLER) {
  const adres = new URL('./uygulama.html', location.href).href + '?j=' + r.id + (juriAdres.includes('yerel=1') ? '&yerel=1' : '');
  $('qrler').append(el('figure', {}, qrResim(adres, 5), el('figcaption', { text: r.ad + ' · ' + r.yer })));
}
$('kopyala').addEventListener('click', async () => {
  try { await navigator.clipboard.writeText(juriAdres); bilgi('Bağlantı kopyalandı.'); } catch (e) { bilgi(juriAdres); }
});

function ciz() {
  let topCo2 = 0; let topEs = 0; let topTon = 0;
  for (const i of ilanlar) if (i.durum === 'eslesti') { topEs++; topTon += i.ton || 0; if (i.co2) topCo2 += i.co2; }
  $('topCo2').textContent = fmt(topCo2);
  $('topEs').textContent = String(topEs);
  $('topTon').textContent = fmt(topTon, 0);
  $('bos').hidden = ilanlar.length > 0;
  $('akis').replaceChildren(...ilanlar.map((i) => {
    const a = atik(i.tur) || { ad: i.tur, kod: '' };
    const sag = el('div', { class: 'sag-uc' });
    if (i.durum === 'eslesti') {
      sag.append(el('span', { class: 'damga', text: 'EŞLEŞTİ' }), el('div', { class: 'alt', text: i.alanAd + ' · ' + (i.mesafe != null ? i.mesafe + ' km' : '') + (i.net ? ' · +' + fmt(i.net, 0) + ' ₺' : '') }));
    } else if (i.durum === 'muzayede') {
      sag.append(el('div', { class: 'alt', text: 'Müzayede · ' + Object.keys(i.teklifler || {}).length + ' teklif' }));
    } else {
      sag.append(el('div', { class: 'alt', text: 'Bekliyor' }));
    }
    return el('li', {},
      el('div', {},
        el('div', { class: 'ad', text: tonYaz(i.ton) + ' ton ' + kucuk(a.ad) }),
        el('div', { class: 'alt', text: i.verenAd + ' · ' + saat(i.tsMs) + ' · ' + (i.co2 != null ? fmt(i.co2) + ' t CO₂e' : 'CO₂ tesise özel') })),
      sag);
  }));
}

function juriCiz() {
  const aktif = juriDocs.filter((d) => d.tsMs > Date.now() - 70000);
  $('juriSay').textContent = String(aktif.length);
  const adlar = [...new Set(aktif.map((d) => d.ad))];
  $('juriler').textContent = adlar.length ? 'Bağlı: ' + adlar.join(', ') : 'Jüriler kodu okuttukça burada görünecek.';
}
setInterval(juriCiz, 10000);

$('sifirla').addEventListener('click', async () => {
  if (!kanal) return;
  const ne = kanal.mod === 'yerel' ? 'Prova verisi' : 'CANLI veritabanındaki tüm ilanlar ve jüri kayıtları';
  if (!window.confirm(ne + ' silinsin mi? Bu geri alınamaz.')) return;
  await kanal.sifirla();
  bilgi('Demo sıfırlandı.');
});

onizle();
juriCiz();
baglan(durum).then((k) => {
  kanal = k;
  k.ilanlar((l) => { ilanlar = l; ciz(); });
  k.juriler((l) => { juriDocs = l; juriCiz(); });
  k.sahne((d) => document.querySelectorAll('.faz').forEach((b) => b.setAttribute('aria-pressed', String(b.dataset.faz === (d.faz || 'canli')))));
  muzayedeBekcisi(k, () => ilanlar);
}).catch(() => { durum('Bağlanamadı', 'kapali'); bilgi('config.js ayarlarını kontrol edin ya da prova için adrese ?yerel=1 ekleyin.'); });
