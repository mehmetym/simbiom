// Büyük ekran: harita, ekonomik yarıçap, mini müzayede, eşleşme ve kapanış.
import { baglan, muzayedeBekcisi, kazanan, ek } from './kanal.js';
import { ROLLER, VERENLER, rol, atik, alicilar, yaricapKm, fmt, agac, el } from './ortak.js';
import { LOGO } from './logo.js';

const $ = (id) => document.getElementById(id);
const SVG = 'http://www.w3.org/2000/svg';
const s = (etiket, oz = {}, ...cocuk) => {
  const e = document.createElementNS(SVG, etiket);
  for (const [k, v] of Object.entries(oz)) {
    if (k === 'text') e.textContent = v; else e.setAttribute(k, v);
  }
  for (const c of cocuk) if (c) e.append(c);
  return e;
};
const kucuk = (t) => String(t).toLocaleLowerCase('tr-TR');
const tonYaz = (t) => fmt(t, Number.isInteger(t) ? 0 : 1);
const tl = (n) => fmt(n, 0);
const kisa = (ad) => ad.replace(/^Örnek /, '');
const saat = (ms) => (ms ? new Date(ms).toLocaleTimeString('tr-TR', { hour: '2-digit', minute: '2-digit' }) : '');

// Ölçek varsayımları (kapanış ekranında açıkça yazılır).
const OSB = 418;
const FIRMA_OSB = 50;
const FIRMA_CO2 = 87.8 - 60.2; // 72 tonluk örnek atölye: Simbiom ile yılda ek kaçınılan tCO2e
const FIRMA_TON = 53 - 20; // aynı atölyede yılda ek geri kazanılan ton

$('logo').innerHTML = LOGO;

// ---------- Harita ----------
const LON0 = 28.85; const LAT1 = 38.95; const K = 380;
const COS = Math.cos(37.75 * Math.PI / 180);
const W = (31.15 - LON0) * K * COS; const H = (LAT1 - 36.55) * K;
const PX_KM = K / 111.2;
const xy = (lat, lng) => [(lng - LON0) * K * COS, (LAT1 - lat) * K];
const harita = $('harita');
const TAM = [-20, -10, W + 40, H + 20];
let kamera = [...TAM];
let kameraAnim = 0;
const kameraUygula = (b) => {
  harita.setAttribute('viewBox', b.map((x) => x.toFixed(1)).join(' '));
  harita.style.setProperty('--z', Math.max(1, Math.min(TAM[2] / b[2], TAM[3] / b[3])).toFixed(3));
};
kameraUygula(kamera);
// Haritayı verilen noktaları içine alacak şekilde yumuşakça yakınlaştır.
function kameraGit(noktalar, minKm = 0) {
  let hedef = [...TAM];
  if (noktalar && noktalar.length) {
    const xs = noktalar.map((p) => p[0]); const ys = noktalar.map((p) => p[1]);
    const pay = 70;
    let x0 = Math.min(...xs) - pay; let x1 = Math.max(...xs) + pay;
    let y0 = Math.min(...ys) - pay; let y1 = Math.max(...ys) + pay;
    const oran = (harita.clientWidth / harita.clientHeight) || 1;
    let w = Math.max(x1 - x0, minKm * PX_KM); let h = Math.max(y1 - y0, minKm * PX_KM);
    if (w / h > oran) h = w / oran; else w = h * oran;
    const cx = (x0 + x1) / 2; const cy = (y0 + y1) / 2;
    hedef = [cx - w / 2, cy - h / 2, w, h];
    if (w >= TAM[2] && h >= TAM[3]) hedef = [...TAM];
  }
  const bas = [...kamera]; const t0 = performance.now(); const sure = 1300;
  const id = ++kameraAnim;
  const adim = (t) => {
    if (id !== kameraAnim) return;
    const p = Math.min(1, (t - t0) / sure); const e = p < 0.5 ? 4 * p * p * p : 1 - Math.pow(-2 * p + 2, 3) / 2;
    kamera = bas.map((v, i) => v + (hedef[i] - v) * e);
    kameraUygula(kamera);
    if (p < 1) requestAnimationFrame(adim);
  };
  requestAnimationFrame(adim);
}

const ETIKET_YONU = { levha: 'sag', cimento: 'ustsol', pelet: 'sag', ciftlik: 'sol', seramik: 'sag', granul: 'sag', kagit: 'sol', celik: 'sag' };

function haritaKur() {
  const defs = s('defs', {},
    s('radialGradient', { id: 'karartG', cx: '.5', cy: '.5', r: '.75' },
      s('stop', { offset: '0', 'stop-color': '#0e261c', 'stop-opacity': '.15' }), s('stop', { offset: '1', 'stop-color': '#0e261c', 'stop-opacity': '.85' })));
  // Higgsfield ile üretilmiş arazi kabartması: haritanın zemini.
  const zemin = s('g', { class: 'zemin' },
    s('image', { href: './gorsel/harita-arazi.jpg', x: -W * 0.35, y: -H * 0.35, width: W * 1.7, height: H * 1.7, preserveAspectRatio: 'xMidYMid slice' }),
    s('rect', { x: -W * 0.35, y: -H * 0.35, width: W * 1.7, height: H * 1.7, fill: 'url(#karartG)' }));
  const izgara = s('g', { class: 'izgara' });
  for (let lng = 29; lng <= 31; lng += 0.5) { const [x] = xy(0, lng); izgara.append(s('line', { x1: x, y1: 0, x2: x, y2: H })); }
  for (let lat = 37; lat <= 38.5; lat += 0.5) { const [, y] = xy(lat, 0); izgara.append(s('line', { x1: 0, y1: y, x2: W, y2: y })); }
  const sehir = (ad, lat, lng, dx = 0, dy = 0) => { const [x, y] = xy(lat, lng); return s('text', { class: 'sehir', x: x + dx, y: y + dy, 'text-anchor': 'middle', text: ad }); };
  harita.append(defs, zemin, izgara,
    sehir('Burdur', 37.72, 30.29, 0, 52), sehir('Isparta', 37.76, 30.55, 40, -38), sehir('Antalya', 36.89, 30.7, -10, 46),
    sehir('Denizli', 37.78, 29.09, 0, 50), sehir('Uşak', 38.68, 29.41, 0, -30));
  const katBag = s('g', { id: 'katBag' });
  const katAday = s('g', { id: 'katAday' });
  const katFab = s('g', { id: 'katFab' });
  harita.append(katAday, katBag, katFab);
  for (const v of VERENLER) {
    const [x, y] = xy(v.lat, v.lng);
    katFab.append(s('g', { class: 'veren', id: 'v-' + v.id, 'data-x': x, 'data-y': y }, s('circle', { class: 'nokta', cx: x, cy: y, r: 5 })));
  }
  for (const r of ROLLER) {
    const [x, y] = xy(r.lat, r.lng);
    const yon = ETIKET_YONU[r.id] || 'sag';
    const sol = yon === 'sol' || yon === 'ustsol';
    const tx = x + (sol ? -16 : 16); const ty = y + (yon === 'ustsol' ? -14 : 4);
    katFab.append(s('g', { class: 'fab', id: 'f-' + r.id },
      s('circle', { class: 'nokta', cx: x, cy: y, r: 9 }),
      s('circle', { class: 'juri', cx: x + 7, cy: y - 7, r: 4.5 }),
      s('text', { x: tx, y: ty, 'text-anchor': sol ? 'end' : 'start', text: kisa(r.ad) }),
      s('text', { class: 'alt', x: tx, y: ty + 16, 'text-anchor': sol ? 'end' : 'start', text: r.yer })));
  }
}
haritaKur();

const noktaRol = (id) => { const r = rol(id); return r ? xy(r.lat, r.lng) : null; };
const noktaIlan = (i) => xy(i.lat, i.lng);
const egri = ([x1, y1], [x2, y2]) => {
  const mx = (x1 + x2) / 2; const my = (y1 + y2) / 2;
  const dx = x2 - x1; const dy = y2 - y1; const L = Math.hypot(dx, dy) || 1;
  const b = Math.min(70, L * 0.22);
  return `M${x1},${y1} Q${mx - (dy / L) * b},${my + (dx / L) * b} ${x2},${y2}`;
};

// ---------- Ses ----------
let ses = null;
function nota(f, t0, sure, guc = 0.2, tip = 'sine') {
  if (!ses) return;
  const o = ses.createOscillator(); const g = ses.createGain();
  const t = ses.currentTime + t0;
  o.type = tip; o.frequency.value = f;
  g.gain.setValueAtTime(0.0001, t);
  g.gain.exponentialRampToValueAtTime(guc, t + 0.015);
  g.gain.exponentialRampToValueAtTime(0.0001, t + sure);
  o.connect(g).connect(ses.destination); o.start(t); o.stop(t + sure + 0.05);
}
const sesYeni = () => { nota(523, 0, 0.25, 0.12, 'triangle'); nota(784, 0.12, 0.35, 0.12, 'triangle'); };
const sesTik = () => nota(1200, 0, 0.06, 0.05, 'square');
const sesDing = () => { nota(1318, 0, 1.4, 0.22); nota(1760, 0.09, 1.6, 0.16); nota(2637, 0.18, 1.2, 0.06); };
const sesTeklif = () => nota(660, 0, 0.18, 0.12, 'triangle');

$('baslatBtn').addEventListener('click', () => {
  try { ses = new (window.AudioContext || window.webkitAudioContext)(); ses.resume(); } catch (e) { /* sessiz */ }
  document.documentElement.requestFullscreen?.().catch(() => {});
  $('baslat').hidden = true;
  sesYeni();
});

// ---------- Sayaçlar ----------
const sayacDeger = { kTon: 0, kTl: 0, kCo2: 0 };
function say(id, hedef, basamak) {
  const kutu = $(id); const yazi = kutu.querySelector('.sayi span');
  const bas = sayacDeger[id]; sayacDeger[id] = hedef;
  if (bas === hedef) { yazi.textContent = fmt(hedef, basamak); return; }
  kutu.classList.add('parla');
  const t0 = performance.now(); const sure = 1600;
  const adim = (t) => {
    const p = Math.min(1, (t - t0) / sure); const e = 1 - Math.pow(1 - p, 3);
    yazi.textContent = fmt(bas + (hedef - bas) * e, basamak);
    if (p < 1) requestAnimationFrame(adim); else setTimeout(() => kutu.classList.remove('parla'), 600);
  };
  requestAnimationFrame(adim);
}

// ---------- Durum ----------
let kanal = null;
let ilanlar = [];
let juriler = [];
let faz = 'canli';
let ilk = true;
const onceki = new Map();
const yazildi = new Set();
let olayImza = '';

const aktifJuri = () => juriler.filter((j) => j.tsMs > Date.now() - 70000);

function haritaCiz(aktif, yeniEslesme) {
  const katAday = $('katAday'); const katBag = $('katBag');
  katAday.replaceChildren(); katBag.replaceChildren();
  document.querySelectorAll('.fab').forEach((f) => f.classList.remove('aday', 'disari', 'kazandi'));
  document.querySelectorAll('.veren').forEach((v) => { v.querySelectorAll('.dalga, text').forEach((x) => x.remove()); });

  // Jüri olan fabrikalar
  const roller = new Set(aktifJuri().map((j) => j.rol));
  document.querySelectorAll('.fab').forEach((f) => f.classList.toggle('var', roller.has(f.id.slice(2))));

  // Geçmiş eşleşmeler
  const eslesen = ilanlar.filter((i) => i.durum === 'eslesti' && rol(i.alanRol));
  for (const i of eslesen) {
    if (aktif && i.id === aktif.id) continue;
    katBag.append(s('path', { class: 'bag eski', d: egri(noktaIlan(i), noktaRol(i.alanRol)) }));
  }
  if (!aktif) { kameraGit(null); return; }

  const v = document.getElementById('v-' + aktif.verenId);
  const [vx, vy] = noktaIlan(aktif);
  if (v) {
    v.append(s('circle', { class: 'dalga', cx: vx, cy: vy, r: 12 }),
      s('text', { x: vx - 14, y: vy - 14, 'text-anchor': 'end', text: kisa(aktif.verenAd || '') }));
  }

  if (aktif.durum === 'eslesti' && rol(aktif.alanRol)) {
    const d = egri([vx, vy], noktaRol(aktif.alanRol));
    const yol = s('path', { class: 'bag', id: 'aktifYol', d });
    katBag.append(yol);
    const L = yol.getTotalLength();
    if (yeniEslesme) {
      yol.style.strokeDasharray = L; yol.style.strokeDashoffset = L;
      yol.animate([{ strokeDashoffset: L }, { strokeDashoffset: 0 }], { duration: 1400, easing: 'cubic-bezier(.2,.8,.2,1)', fill: 'forwards' });
    }
    for (let k = 0; k < 3; k++) {
      katBag.append(s('circle', { class: 'tir', r: 4 },
        s('animateMotion', { dur: '2.6s', begin: (1.2 + k * 0.85) + 's', repeatCount: 'indefinite', rotate: 'auto' }, s('mpath', { href: '#aktifYol' }))));
    }
    document.getElementById('f-' + aktif.alanRol)?.classList.add('kazandi');
    kameraGit([[vx, vy], noktaRol(aktif.alanRol)], 95);
    return;
  }

  // Bekleyen ya da müzayededeki ilan: ekonomik yarıçap ve adaylar
  const r = yaricapKm(aktif.tur) * PX_KM;
  const halka = s('circle', { class: 'halka' + (yeniIlanId === aktif.id ? ' ac' : ''), cx: vx, cy: vy, r });
  katAday.append(halka, s('text', { class: 'halka-yazi', x: vx, y: vy - r - 8, 'text-anchor': 'middle', text: 'ekonomik yarıçap · ' + fmt(yaricapKm(aktif.tur), 0) + ' km' }));
  for (const a of alicilar(aktif)) {
    const p = noktaRol(a.id);
    katAday.append(s('path', { class: a.uygun ? 'aday-cizgi' : 'disari-cizgi', d: egri([vx, vy], p) }));
    document.getElementById('f-' + a.id)?.classList.add(a.uygun ? 'aday' : 'disari');
  }
  kameraGit([[vx, vy], ...alicilar(aktif).map((a) => noktaRol(a.id))], 120);
}
let yeniIlanId = null;

function yaz(kutu, metin, canli) {
  if (!canli) { kutu.textContent = metin; return; }
  const imlec = el('span', { class: 'imlec' });
  const yazi = document.createTextNode('');
  kutu.replaceChildren(yazi, imlec);
  let n = 0;
  const t = setInterval(() => {
    n += 2; yazi.textContent = metin.slice(0, n);
    if (n >= metin.length) { clearInterval(t); setTimeout(() => imlec.remove(), 1500); }
  }, 28);
}

function olayCiz(aktif) {
  const kutu = $('olay');
  if (!aktif) {
    kutu.className = 'olay';
    kutu.replaceChildren(el('div', { class: 'etiket', text: 'Hazır' }),
      el('h2', { text: 'Bir atık ilanı bekleniyor' }),
      el('div', { class: 'kim', text: 'Sunucu sesle söyler, asistan sınıflandırır, uygun fabrikaların telefonu çalar.' }));
    return;
  }
  const a = atik(aktif.tur) || { ad: aktif.tur, kod: '' };
  const baslik = tonYaz(aktif.ton) + ' ton ' + kucuk(a.ad);
  kutu.className = 'olay yeni';

  if (aktif.durum === 'eslesti') {
    const c = aktif.co2;
    kutu.replaceChildren(
      el('div', { class: 'etiket', text: 'Eşleşme · ' + saat(aktif.eslesmeMs || aktif.tsMs) }),
      el('div', {}, el('span', { class: 'damga', text: 'EŞLEŞTİ' })),
      el('h2', { text: baslik }),
      el('div', { class: 'kim', text: kisa(aktif.verenAd) + '  →  ' + kisa(aktif.alanAd || '') + ', ' + (aktif.alanYer || '') }),
      el('div', { class: 'kazanc' },
        el('div', {}, el('b', { text: (aktif.mesafe ?? '–') + ' km' }), el('span', { class: 'etiket', text: 'mesafe' })),
        el('div', {}, el('b', { text: '+' + tl(aktif.net || 0) + ' ₺' }), el('span', { class: 'etiket', text: 'net kazanç' })),
        el('div', {}, el('b', { text: c != null ? fmt(c) + ' t' : '–' }), el('span', { class: 'etiket', text: c != null ? '≈ ' + tl(agac(c)) + ' ağaç / yıl' : 'CO₂ tesise özel' })))
    );
    return;
  }

  const alici = alicilar(aktif);
  const uygun = alici.filter((x) => x.uygun);
  const asistan = el('div', { class: 'asistan' }, el('span', { class: 'etiket', text: 'Simbiom asistanı' }));
  const asistanMetin = el('span');
  asistan.append(asistanMetin);
  const metin = aktif.asistan || (a.ad + ' olarak sınıflandırdım. Atık kodu ' + a.kod + '.');
  const parcalar = [
    el('div', { class: 'etiket', text: (aktif.durum === 'muzayede' ? 'Mini müzayede · en yüksek net kazanç alır' : 'Yeni ilan · ' + saat(aktif.tsMs)) }),
    el('h2', { text: baslik }),
    el('div', { class: 'kim', text: (aktif.verenAd || '') + ' · ' + (aktif.verenYer || '') }),
    asistan,
    el('div', { class: 'beyan' },
      el('span', { class: 'cip l', text: a.kod }),
      el('span', { class: 'cip', text: (aktif.rKod || '') + ' · beyan taslağı hazır' }),
      el('span', { class: 'cip', text: uygun.length + ' alıcı uygun' }),
      alici.length > uygun.length ? el('span', { class: 'cip', text: (alici.length - uygun.length) + ' alıcı yarıçap dışında' }) : null)
  ];
  if (aktif.durum === 'muzayede') {
    const geri = s('svg', { class: 'geri', viewBox: '0 0 64 64' },
      s('circle', { class: 'iz', cx: 32, cy: 32, r: 27 }), s('circle', { class: 'on', id: 'geriOn', cx: 32, cy: 32, r: 27, 'stroke-dasharray': 169.6 }),
      s('text', { id: 'geriSn', x: 32, y: 40, 'text-anchor': 'middle', text: '' }));
    const t = Object.entries(aktif.teklifler || {}).map(([cihaz, x]) => ({ cihaz, ...x })).sort((p, q) => q.net - p.net);
    const k = kazanan(aktif.teklifler);
    parcalar.push(geri, el('ul', { class: 'teklifler' }, ...t.map((x) => el('li', { class: k && x.cihaz === k.cihaz ? 'onde' : '' },
      el('div', {}, el('div', { text: kisa(x.ad), style: 'font-weight:700;color:#fff' }), el('div', { class: 'etiket', text: x.km + ' km · ' + x.yer })),
      el('div', { class: 'net', text: '+' + tl(x.net) + ' ₺' })))));
  } else {
    parcalar.push(el('ul', { class: 'teklifler' }, ...alici.map((x) => el('li', { class: x.uygun ? '' : '' },
      el('div', {}, el('div', { text: kisa(x.ad), style: 'font-weight:700;color:' + (x.uygun ? '#fff' : '#e3a597') }),
        el('div', { class: 'etiket', text: x.km + ' km · ' + (x.uygun ? 'telefonu çaldı' : 'taşıma kazancı siliyor') })),
      el('div', { class: 'net', style: x.uygun ? '' : 'color:#e3a597;font-size:20px', text: x.uygun ? '≈ +' + tl(x.net) + ' ₺' : tl(x.net) + ' ₺' })))));
  }
  kutu.replaceChildren(...parcalar);
  const canli = !yazildi.has(aktif.id) && !ilk;
  yazildi.add(aktif.id);
  yaz(asistanMetin, metin, canli);
}

function geriSay() {
  const aktif = ilanlar[0];
  const on = $('geriOn');
  if (!aktif || aktif.durum !== 'muzayede' || !on) return;
  const kalan = Math.max(0, aktif.bitisMs - Date.now());
  const sn = Math.ceil(kalan / 1000);
  const yazi = $('geriSn');
  if (yazi.textContent !== String(sn)) { yazi.textContent = String(sn); if (sn > 0) sesTik(); }
  on.setAttribute('stroke-dashoffset', String(169.6 * (1 - kalan / 6000)));
}
setInterval(geriSay, 120);

function akisCiz() {
  $('akis').replaceChildren(...ilanlar.slice(1, 7).map((i) => {
    const a = atik(i.tur) || { ad: i.tur };
    return el('li', {}, el('span', {}, el('b', { text: tonYaz(i.ton) + ' t ' + kucuk(a.ad) }), ' · ' + kisa(i.verenAd || '')),
      el('span', { text: i.durum === 'eslesti' ? '→ ' + kisa(i.alanAd || '') : i.durum === 'muzayede' ? 'müzayede' : 'bekliyor' }));
  }));
}

function toplamlar() {
  let ton = 0; let net = 0; let co2 = 0; let adet = 0;
  for (const i of ilanlar) if (i.durum === 'eslesti') { adet++; ton += i.ton || 0; net += i.net || 0; co2 += i.co2 || 0; }
  return { ton, net, co2, adet };
}

function ciz() {
  const aktif = ilanlar[0] || null;
  let yeniEslesme = false; yeniIlanId = null;
  for (const i of ilanlar) {
    const eski = onceki.get(i.id);
    if (!ilk) {
      if (eski === undefined) { yeniIlanId = i.id; sesYeni(); }
      else if (eski !== 'eslesti' && i.durum === 'eslesti') { yeniEslesme = true; sesDing(); }
      else if (i.durum === 'muzayede') { /* teklif sesleri aşağıda */ }
    }
    onceki.set(i.id, i.durum);
  }
  const imza = aktif ? aktif.id + ':' + aktif.durum + ':' + Object.keys(aktif.teklifler || {}).length : '';
  if (imza !== olayImza) {
    if (!ilk && aktif && aktif.durum === 'muzayede' && olayImza.startsWith(aktif.id)) sesTeklif();
    olayImza = imza;
    olayCiz(aktif);
    haritaCiz(aktif, yeniEslesme);
  }
  akisCiz();
  const t = toplamlar();
  say('kTon', t.ton, 0); say('kTl', t.net, 0); say('kCo2', t.co2, 1);
  ilk = false;
}

function juriCiz() {
  const aktif = aktifJuri();
  $('juriSay').textContent = aktif.length + ' jüri bağlı';
  const roller = new Set(aktif.map((j) => j.rol));
  document.querySelectorAll('.fab').forEach((f) => f.classList.toggle('var', roller.has(f.id.slice(2))));
}
setInterval(juriCiz, 5000);

// ---------- Kapanış ----------
let kapanisZaman = null;
function kapanisCiz() {
  const k = $('kapanis');
  clearTimeout(kapanisZaman);
  if (faz === 'canli') { k.classList.remove('acik'); return; }
  const t = toplamlar();
  const ilkMs = ilanlar.length ? Math.min(...ilanlar.map((i) => i.tsMs || Date.now())) : Date.now();
  const dk = Math.max(1, Math.round((Date.now() - ilkMs) / 60000));
  const dev = el('div', { class: 'dev' }); const devSayi = el('span', { text: '0' });
  dev.append(devSayi);
  const sayDev = (hedef, basamak, sure = 2200) => {
    const t0 = performance.now();
    const adim = (z) => { const p = Math.min(1, (z - t0) / sure); const e = 1 - Math.pow(1 - p, 4); devSayi.textContent = fmt(hedef * e, basamak); if (p < 1) requestAnimationFrame(adim); };
    requestAnimationFrame(adim);
  };
  if (faz === 'kapanis') {
    dev.append(el('small', { text: 't CO₂e' }));
    k.replaceChildren(
      el('div', { class: 'ust-yazi', text: 'Bu ' + dk + ' dakikada, bu salonda' }), dev,
      el('div', { class: 'aciklama', text: 'önlendi. ' + t.adet + ' atık, çöpe gitmek yerine başka bir fabrikanın hammaddesi oldu.' }),
      el('div', { class: 'uclu' },
        el('div', {}, el('b', { text: tonYaz(t.ton) + ' ton' }), el('span', { class: 'etiket', text: 'hammadde oldu' })),
        el('div', {}, el('b', { text: '+' + tl(t.net) + ' ₺' }), el('span', { class: 'etiket', text: 'net kazanç' })),
        el('div', {}, el('b', { text: tl(agac(t.co2)) }), el('span', { class: 'etiket', text: 'ağacın bir yılda bağladığı karbon' }))));
    sayDev(t.co2, 1);
  } else {
    const co2 = OSB * FIRMA_OSB * FIRMA_CO2;
    const ton = OSB * FIRMA_OSB * FIRMA_TON;
    dev.append(el('small', { text: 'bin t CO₂e' }));
    const slogan = el('div', { class: 'slogan' });
    slogan.innerHTML = 'Atık <em>azalır</em>, karbon <em>düşer</em>.';
    k.replaceChildren(
      el('div', { class: 'ust-yazi', text: 'Türkiye’deki ' + OSB + ' OSB’ye ölçeklense · her yıl' }), dev,
      el('div', { class: 'aciklama', text: 'önlenir. Yaklaşık ' + fmt(agac(co2) / 1e6, 1) + ' milyon ağacın bir yılda bağladığı karbon.' }),
      el('div', { class: 'uclu' },
        el('div', {}, el('b', { text: fmt(ton / 1000, 0) + ' bin ton' }), el('span', { class: 'etiket', text: 'atık hammadde olur' })),
        el('div', {}, el('b', { text: fmt(OSB * FIRMA_OSB, 0) }), el('span', { class: 'etiket', text: 'küçük firma kayda girer' }))),
      slogan,
      el('div', { class: 'varsayim', text: 'Varsayım: OSB başına ' + FIRMA_OSB + ' küçük firma; firma başına yılda +' + FIRMA_TON + ' t geri kazanım ve +' + fmt(FIRMA_CO2) + ' t CO₂e (72 tonluk örnek atölye, EPA WARM v16).' }));
    sayDev(co2 / 1000, 0, 2600);
    kapanisZaman = setTimeout(() => { slogan.classList.add('goster'); sesDing(); }, 3200);
  }
  k.dataset.faz = faz;
  k.classList.add('acik');
}

document.addEventListener('keydown', (e) => {
  if (e.target.closest && e.target.closest('input, textarea')) return;
  const f = { 1: 'canli', 2: 'kapanis', 3: 'olcek' }[e.key];
  if (f && kanal) kanal.sahneAyarla({ faz: f });
  if (e.key === 'f' || e.key === 'F') document.documentElement.requestFullscreen?.().catch(() => {});
});

// ---------- QR ----------
const juriAdres = ek(new URL('./uygulama.html', location.href).href);
if (typeof window.qrcode === 'function') {
  const q = window.qrcode(0, 'M'); q.addData(juriAdres); q.make();
  const img = new Image(); img.src = q.createDataURL(4, 1); img.alt = 'Jüri QR kodu';
  $('qr').append(img);
}

// ---------- Bağlantı ----------
const durum = (m, c) => { const d = $('baglanti'); d.textContent = m; d.className = 'canli ' + (c || ''); };
olayCiz(null);
baglan(durum).then((k) => {
  kanal = k;
  k.ilanlar((liste) => { ilanlar = liste; ciz(); if (faz !== 'canli') kapanisCiz(); });
  k.juriler((liste) => { juriler = liste; juriCiz(); });
  k.sahne((d) => { const yeni = d.faz || 'canli'; if (yeni !== faz) { faz = yeni; kapanisCiz(); } });
  muzayedeBekcisi(k, () => ilanlar);
}).catch(() => durum('Bağlanamadı', ''));
