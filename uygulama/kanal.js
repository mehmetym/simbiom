// Veri kanalı: canlıda Firebase Firestore, provada tarayıcı içi yerel mod.
// Yerel mod: adresin sonuna ?yerel=1 ekleyin. Aynı tarayıcıdaki sekmeler birbirini görür,
// canlı veritabanına hiçbir şey yazılmaz.
import { firebaseConfig } from './config.js';

const FB = 'https://www.gstatic.com/firebasejs/10.12.2/';
export const MUZAYEDE_MS = 6000;

const parametre = new URLSearchParams(location.search);
export const YEREL = parametre.get('yerel') === '1';
// Sayfalar arası bağlantılarda yerel modu korumak için.
export const ek = (adres) => (YEREL ? adres + (adres.includes('?') ? '&' : '?') + 'yerel=1' : adres);

const ms = (ts) => (ts == null ? 0 : typeof ts === 'number' ? ts : ts.toMillis ? ts.toMillis() : 0);

// İlanın kazananını seç: en yüksek net kazanç, eşitlikte ilk teklif.
export function kazanan(teklifler) {
  const liste = Object.entries(teklifler || {}).map(([cihaz, t]) => ({ cihaz, ...t }));
  liste.sort((a, b) => (b.net - a.net) || (a.tsMs - b.tsMs));
  return liste[0] || null;
}

function sonucAlanlari(d, simdi) {
  const k = kazanan(d.teklifler);
  if (!k) return null;
  return {
    durum: 'eslesti', alanRol: k.rol, alanAd: k.ad, alanYer: k.yer, alanCihaz: k.cihaz,
    mesafe: k.km, net: k.net, eslesmeMs: simdi
  };
}

// ---------- Yerel mod ----------
function yerelKanal() {
  const ANAHTAR = 'simbiom-yerel';
  const bc = 'BroadcastChannel' in window ? new BroadcastChannel('simbiom-yerel') : null;
  const dinleyiciler = new Set();
  const oku = () => {
    try { return JSON.parse(localStorage.getItem(ANAHTAR)) || {}; } catch (e) { return {}; }
  };
  const durum = () => {
    const s = oku();
    return { ilanlar: s.ilanlar || {}, juri: s.juri || {}, kayitlar: s.kayitlar || {}, sahne: s.sahne || { faz: 'canli' } };
  };
  const haber = () => { const s = durum(); dinleyiciler.forEach((f) => f(s)); };
  const yaz = (degistir) => {
    const s = durum();
    degistir(s);
    localStorage.setItem(ANAHTAR, JSON.stringify(s));
    if (bc) bc.postMessage(1);
    haber();
  };
  if (bc) bc.onmessage = haber;
  window.addEventListener('storage', (e) => { if (e.key === ANAHTAR) haber(); });
  const izle = (f) => { dinleyiciler.add(f); f(durum()); };
  const id = () => 'y' + Date.now().toString(36) + Math.random().toString(36).slice(2, 6);

  return {
    mod: 'yerel',
    durumYaz: () => {},
    ilanlar: (cb) => izle((s) => cb(Object.entries(s.ilanlar).map(([k, v]) => ({ id: k, ...v })).sort((a, b) => b.tsMs - a.tsMs))),
    juriler: (cb) => izle((s) => cb(Object.entries(s.juri).map(([k, v]) => ({ id: k, ...v })))),
    kayitlar: (cb) => izle((s) => cb(Object.entries(s.kayitlar).map(([k, v]) => ({ id: k, ...v })).sort((a, b) => b.tsMs - a.tsMs))),
    kayitEkle: async (veri) => yaz((s) => { s.kayitlar[id()] = { ...veri, tsMs: Date.now() }; }),
    ilanGuncelle: async (ilanId, alanlar) => yaz((s) => { if (s.ilanlar[ilanId]) Object.assign(s.ilanlar[ilanId], alanlar); }),
    sahne: (cb) => izle((s) => cb(s.sahne)),
    ilanEkle: async (veri) => yaz((s) => { s.ilanlar[id()] = { ...veri, tsMs: Date.now() }; }),
    juriKaydet: async (cihaz, veri) => yaz((s) => { s.juri[cihaz] = { ...veri, tsMs: Date.now() }; }),
    sahneAyarla: async (veri) => yaz((s) => { s.sahne = { ...s.sahne, ...veri, tsMs: Date.now() }; }),
    teklifVer: async (ilanId, cihaz, teklif) => {
      let hata = null;
      yaz((s) => {
        const d = s.ilanlar[ilanId];
        if (!d) { hata = 'yok'; return; }
        if (d.durum === 'eslesti') { hata = 'alindi'; return; }
        d.teklifler = { ...(d.teklifler || {}), [cihaz]: { ...teklif, tsMs: Date.now() } };
        if (d.durum !== 'muzayede') { d.durum = 'muzayede'; d.bitisMs = Date.now() + MUZAYEDE_MS; }
      });
      if (hata) throw new Error(hata);
    },
    sonuclandir: async (ilanId) => yaz((s) => {
      const d = s.ilanlar[ilanId];
      if (!d || d.durum !== 'muzayede' || Date.now() < d.bitisMs) return;
      const alan = sonucAlanlari(d, Date.now());
      if (alan) Object.assign(d, alan);
    }),
    sifirla: async () => yaz((s) => { s.ilanlar = {}; s.juri = {}; s.kayitlar = {}; s.sahne = { faz: 'canli' }; })
  };
}

// ---------- Firebase ----------
async function firebaseKanal(durumYaz) {
  if (!firebaseConfig || String(firebaseConfig.apiKey).includes('BURAYA')) throw new Error('ayar');
  const appMod = await import(FB + 'firebase-app.js');
  const fs = await import(FB + 'firebase-firestore.js');
  // Uzun yoklama: okul, yurt ve salon ağlarındaki vekil sunucular canlı akışı kesebiliyor.
  const db = fs.initializeFirestore(appMod.initializeApp(firebaseConfig), { experimentalForceLongPolling: true });
  const duz = (d) => {
    const v = d.data({ serverTimestamps: 'estimate' });
    const t = {};
    for (const [k, x] of Object.entries(v.teklifler || {})) t[k] = { ...x, tsMs: ms(x.ts) };
    return { id: d.id, ...v, teklifler: t, tsMs: ms(v.ts) };
  };
  // Canlı akış ve yedek yoklama: salon ağı akışı keserse birkaç saniyede bir yeniden çek.
  const izle = (q, donustur, cb) => {
    let imza = null;
    const isle = (snap) => {
      durumYaz(snap.metadata.fromCache ? 'Bağlanıyor' : 'Demo', snap.metadata.fromCache ? '' : 'acik');
      const veri = donustur(snap);
      const yeni = JSON.stringify(veri);
      if (yeni === imza) return;
      imza = yeni;
      cb(veri);
    };
    fs.onSnapshot(q, isle, () => durumYaz('Bağlantı hatası', 'kapali'));
    const cek = () => (q.type === 'document' ? fs.getDoc(q) : fs.getDocs(q)).then(isle).catch(() => {});
    setInterval(cek, 4000);
    document.addEventListener('visibilitychange', () => { if (!document.hidden) cek(); });
  };
  const qIlan = fs.query(fs.collection(db, 'ilanlar'), fs.orderBy('ts', 'desc'), fs.limit(40));
  const qKayit = fs.query(fs.collection(db, 'kayitlar'), fs.orderBy('ts', 'desc'), fs.limit(300));
  const sahneRef = fs.doc(db, 'sahne', 'durum');

  return {
    mod: 'canli',
    ilanlar: (cb) => izle(qIlan, (s) => s.docs.map(duz), cb),
    juriler: (cb) => izle(fs.collection(db, 'juri'), (s) => s.docs.map((d) => {
      const v = d.data({ serverTimestamps: 'estimate' });
      return { id: d.id, ...v, tsMs: ms(v.ts) };
    }), cb),
    sahne: (cb) => izle(sahneRef, (s) => (s.exists() ? s.data() : { faz: 'canli' }), cb),
    kayitlar: (cb) => izle(qKayit, (s) => s.docs.map((d) => { const v = d.data({ serverTimestamps: 'estimate' }); return { id: d.id, ...v, tsMs: ms(v.ts) }; }), cb),
    kayitEkle: (veri) => fs.addDoc(fs.collection(db, 'kayitlar'), { ...veri, ts: fs.serverTimestamp() }),
    ilanGuncelle: (ilanId, alanlar) => fs.updateDoc(fs.doc(db, 'ilanlar', ilanId), alanlar),
    ilanEkle: (veri) => fs.addDoc(fs.collection(db, 'ilanlar'), { ...veri, ts: fs.serverTimestamp() }),
    juriKaydet: (cihaz, veri) => fs.setDoc(fs.doc(db, 'juri', cihaz), { ...veri, ts: fs.serverTimestamp() }),
    sahneAyarla: (veri) => fs.setDoc(sahneRef, { ...veri, ts: fs.serverTimestamp() }, { merge: true }),
    teklifVer: (ilanId, cihaz, teklif) => fs.runTransaction(db, async (tx) => {
      const ref = fs.doc(db, 'ilanlar', ilanId);
      const s = await tx.get(ref);
      if (!s.exists()) throw new Error('yok');
      const d = s.data();
      if (d.durum === 'eslesti') throw new Error('alindi');
      const guncel = { ['teklifler.' + cihaz]: { ...teklif, ts: fs.Timestamp.now() } };
      if (d.durum !== 'muzayede') { guncel.durum = 'muzayede'; guncel.bitisMs = Date.now() + MUZAYEDE_MS; }
      tx.update(ref, guncel);
    }),
    // Süresi dolan müzayedeyi kapat. Birden çok ekran aynı anda denerse işlem tek sonuç yazar.
    sonuclandir: (ilanId) => fs.runTransaction(db, async (tx) => {
      const ref = fs.doc(db, 'ilanlar', ilanId);
      const s = await tx.get(ref);
      if (!s.exists()) return;
      const d = s.data();
      if (d.durum !== 'muzayede' || Date.now() < d.bitisMs) return;
      const t = {};
      for (const [k, x] of Object.entries(d.teklifler || {})) t[k] = { ...x, tsMs: ms(x.ts) };
      const alan = sonucAlanlari({ teklifler: t }, Date.now());
      if (alan) tx.update(ref, alan);
    }).catch(() => {}),
    sifirla: async () => {
      for (const ad of ['ilanlar', 'juri', 'kayitlar']) {
        const s = await fs.getDocs(fs.collection(db, ad));
        const b = fs.writeBatch(db);
        s.forEach((d) => b.delete(d.ref));
        await b.commit();
      }
      await fs.setDoc(sahneRef, { faz: 'canli', ts: fs.serverTimestamp() });
    }
  };
}

export async function baglan(durumYaz = () => {}) {
  if (YEREL) {
    durumYaz('Demo', 'acik');
    return yerelKanal();
  }
  return firebaseKanal(durumYaz);
}

// Süresi dolan müzayedeleri kapatan bekçi. Sahne, panel ve telefonlar hep birlikte çalıştırır.
export function muzayedeBekcisi(kanal, ilanlarGetir) {
  setInterval(() => {
    for (const i of ilanlarGetir()) {
      if (i.durum === 'muzayede' && Date.now() >= i.bitisMs) kanal.sonuclandir(i.id);
    }
  }, 700);
}
