// Simbiom uygulaması: taraf seçimi (satıcı / alıcı), firma seçimi ve sekmeli panel.
import { baglan, muzayedeBekcisi, ek, YEREL } from './kanal.js';
import { el, cihazId } from './ortak.js';
import { LOGO } from './logo.js';
import { saticiModulu } from './satici.js';
import { aliciModulu } from './alici.js';

const $ = (id) => document.getElementById(id);

// Provada her sekme ayrı bir cihaz sayılır.
function sekmeId() {
  try {
    let id = sessionStorage.getItem('simbiom-sekme');
    if (!id) { id = 's' + Math.random().toString(36).slice(2, 10); sessionStorage.setItem('simbiom-sekme', id); }
    return id;
  } catch (e) { return 's' + Math.random().toString(36).slice(2, 10); }
}
const cihaz = YEREL ? sekmeId() : cihazId();
const oku = (k) => { try { return YEREL ? sessionStorage.getItem(k) : localStorage.getItem(k); } catch (e) { return null; } };
const yaz = (k, v) => { try { (YEREL ? sessionStorage : localStorage)[v == null ? 'removeItem' : 'setItem'](k, v); } catch (e) { /* gizli sekme */ } };

$('logo').innerHTML = LOGO;
$('logoLink').href = ek('./');

// ---------- Ses, titreşim, ekran ----------
let sesCtx = null;
function sesAc() {
  try {
    if (!sesCtx) sesCtx = new (window.AudioContext || window.webkitAudioContext)();
    if (sesCtx.state === 'suspended') sesCtx.resume();
  } catch (e) { /* ses yok */ }
}
function cal(notalar, aralik = 0.13, guc = 0.25) {
  if (!sesCtx) return;
  notalar.forEach((f, i) => {
    const o = sesCtx.createOscillator(); const g = sesCtx.createGain();
    const t = sesCtx.currentTime + i * aralik;
    o.type = 'sine'; o.frequency.value = f;
    g.gain.setValueAtTime(0.0001, t);
    g.gain.exponentialRampToValueAtTime(guc, t + 0.02);
    g.gain.exponentialRampToValueAtTime(0.0001, t + aralik + 0.25);
    o.connect(g).connect(sesCtx.destination); o.start(t); o.stop(t + aralik + 0.3);
  });
}
let dokundu = false;
document.addEventListener('pointerdown', () => { dokundu = true; sesAc(); }, { once: true });
const titre = (desen) => { if (dokundu && navigator.vibrate) navigator.vibrate(desen); };
async function ekranAcik() { try { if ('wakeLock' in navigator) await navigator.wakeLock.request('screen'); } catch (e) { /* yok */ } }

// ---------- Ortak durum ----------
const durum = { kanal: null, ilanlar: [], kayitlar: [], ilanGeldi: false, taraf: null, firma: null, modul: null, sekme: null };

function haber(metin) {
  const b = $('haber');
  b.textContent = metin; b.hidden = false;
  b.style.animation = 'none'; void b.offsetWidth; b.style.animation = '';
  clearTimeout(haber.z); haber.z = setTimeout(() => { b.hidden = true; }, 4200);
}
function hediyeGoster(sinif, kart, dugmeYazi, dugmeIs) {
  const h = $('hediye');
  h.className = 'hediye ' + (sinif || '');
  h.replaceChildren(kart, el('div', { class: 'kapat2' }, el('button', {
    type: 'button', class: 'btn', text: dugmeYazi || 'Kapat', onclick: () => { h.hidden = true; dugmeIs?.(); }
  })));
  h.hidden = false;
}

const ctx = {
  cihaz,
  kanal: () => durum.kanal,
  ilanlar: () => durum.ilanlar,
  kayitlar: () => durum.kayitlar,
  firma: () => durum.firma,
  veriHazir: () => durum.ilanGeldi,
  cal, titre, haber, hediyeGoster,
  git: (sekme) => sekmeAc(sekme),
  yenile: () => sekmeyiYenile()
};

// ---------- Taraf ----------
const p = new URLSearchParams(location.search);
const urlTaraf = p.get('taraf') || (p.get('j') ? 'alici' : p.get('v') ? 'satici' : null);
const urlFirma = p.get('j') || p.get('v');

function ekranlar(goster) {
  for (const id of ['secim', 'firmaSec', 'uyg']) $(id).hidden = id !== goster;
  $('kim').hidden = goster !== 'uyg';
  $('alt').hidden = goster !== 'uyg';
  window.scrollTo(0, 0);
}

function tarafSec(t, firmaId) {
  durum.taraf = t;
  yaz('simbiom-taraf', t);
  durum.modul = t === 'satici' ? saticiModulu(ctx) : aliciModulu(ctx);
  const kayitli = firmaId || oku('simbiom-firma-' + t);
  if (durum.modul.firmalar.some((f) => f.id === kayitli)) firmaAc(kayitli);
  else firmaListesi();
}

function firmaListesi() {
  const m = durum.modul;
  $('fsEtiket').textContent = durum.taraf === 'satici' ? 'Satıcı · atık üreten firma' : 'Alıcı · hammadde kullanan tesis';
  $('fsBaslik').textContent = durum.taraf === 'satici' ? 'Hangi firmasınız?' : 'Hangi tesissiniz?';
  $('fsNot').textContent = m.firmaNotu;
  $('fsListe').replaceChildren(...m.firmalar.map((f) => el('button', { type: 'button', class: 'firma', onclick: () => firmaAc(f.id) },
    el('span', { class: 'firma-harf ' + (durum.taraf === 'satici' ? 'kraft' : ''), text: f.ad.replace(/^Örnek /, '').charAt(0) }),
    el('span', {}, el('b', { text: f.ad }), el('span', { class: 'firma-alt', text: m.firmaAlt(f) })))));
  ekranlar('firmaSec');
}

function firmaAc(id) {
  const m = durum.modul;
  durum.firma = m.firmalar.find((f) => f.id === id);
  yaz('simbiom-firma-' + durum.taraf, id);
  ekranAcik();
  $('kimAd').textContent = durum.firma.ad;
  $('kimTaraf').textContent = durum.taraf === 'satici' ? 'Satıcı' : 'Alıcı';
  $('kimTaraf').className = 'kim-taraf ' + durum.taraf;
  m.ac();
  $('alt').replaceChildren(...m.sekmeler.map((s) => el('button', {
    type: 'button', class: 'alt-btn', 'data-sekme': s.id, onclick: () => sekmeAc(s.id)
  }, el('span', { class: 'alt-ikon', 'aria-hidden': 'true', text: s.ikon }), el('span', { text: s.ad }))));
  ekranlar('uyg');
  const hash = location.hash.slice(1);
  sekmeAc(m.sekmeler.some((s) => s.id === hash) ? hash : m.sekmeler[0].id);
  varlik();
}

function sekmeAc(id) {
  const s = durum.modul.sekmeler.find((x) => x.id === id);
  if (!s) return;
  durum.sekme = s;
  history.replaceState(null, '', location.pathname + location.search + '#' + id);
  document.querySelectorAll('.alt-btn').forEach((b) => b.setAttribute('aria-current', String(b.dataset.sekme === id)));
  const kap = $('sayfa');
  kap.replaceChildren();
  s.ciz(kap);
  window.scrollTo(0, 0);
}
function sekmeyiYenile() { if (durum.sekme && durum.sekme.guncelle) durum.sekme.guncelle(); }

function varlik() {
  if (!durum.kanal || !durum.firma) return;
  durum.kanal.juriKaydet(cihaz, { rol: durum.taraf === 'satici' ? 'satici' : durum.firma.id, ad: durum.firma.ad, taraf: durum.taraf }).catch?.(() => {});
}
setInterval(varlik, 25000);

// Menü: firma ya da taraf değiştir
$('kimBtn').addEventListener('click', () => { const m = $('menu'); m.hidden = !m.hidden; });
$('menuFirma').addEventListener('click', () => { $('menu').hidden = true; firmaListesi(); });
$('menuTaraf').addEventListener('click', () => { $('menu').hidden = true; yaz('simbiom-taraf', null); ekranlar('secim'); });
$('fsGeri').addEventListener('click', () => ekranlar('secim'));
document.querySelectorAll('[data-taraf]').forEach((b) => b.addEventListener('click', () => { sesAc(); tarafSec(b.dataset.taraf); }));

// ---------- Bağlantı ----------
const durumYaz = (m, c) => { const d = $('baglanti'); d.textContent = m; d.className = 'durum ' + (c || ''); };
baglan(durumYaz).then((k) => {
  durum.kanal = k;
  k.ilanlar((l) => { durum.ilanlar = l; durum.ilanGeldi = true; durum.modul?.ilanlar?.(l); sekmeyiYenile(); });
  k.kayitlar((l) => { durum.kayitlar = l; sekmeyiYenile(); });
  muzayedeBekcisi(k, () => durum.ilanlar);
  varlik();
}).catch(() => durumYaz('Bağlanamadı', 'kapali'));

// Açılış
const ilkTaraf = urlTaraf || oku('simbiom-taraf');
if (ilkTaraf === 'satici' || ilkTaraf === 'alici') tarafSec(ilkTaraf, urlFirma);
else ekranlar('secim');
