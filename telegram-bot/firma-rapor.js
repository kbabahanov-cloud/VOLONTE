// FİRMA FİRMA STOK RAPORU (Patron, 29 Aralık 2026 akşam — kalıcı okuma izni). Saf işlevler: dışarıya çağrı yok, kayıt yok.
//  • Mağaza köprüsü her kartın özel kod alanlarını da gönderir (kart kart: "adet<TAB>ALAN=değer…"). Fiyat, tutar, müşteri adı yoktur.
//  • Hangi alanın firma olduğu DOĞRULANIR: alandaki yazı ile kartın adındaki / kodundaki ek aynı harfle başlıyor mu, kart kart sayılır.
//    Yeterince kart tutmuyorsa alan "doğrulanmadı" sayılır; o zaman firma izi yine kart adındaki ektir (kaynak "ad").
//  • Aynı firmanın farklı yazılışları tek başlıkta toplanır: (1) harfleri aynı olanlar (boşluk, rakam, Türkçe harf farkı sayılmaz);
//    (2) "X Y" yazılışı, tek başına "X" diye bir firma da varsa ona katılır. Bundan ötesi tahmindir: ayrı bırakılır.
//  • Firması yazmayan kartlar en sonda "FİRMASI YAZMIYOR" başlığıyla gelir.
//  • Toplamlar tutmalıdır: firmaların toplamı genel toplama eşit değilse rapor GÖNDERİLMEZ (fark kayıtta durur).
import { kartEki } from "./kart-dokum.js";

const duzHarf = (s) => String(s ?? "").replace(/[İıi]/g, "I").toUpperCase().normalize("NFD").replace(/[\u0300-\u036f]/g, "");
const sayi = (n) => String(Math.round(Number(n) || 0)).replace(/\B(?=(\d{3})+(?!\d))/g, ".");
const tarihSaat = (t) => new Date((t + 3 * 3600) * 1000).toISOString().slice(0, 16).replace("T", " ").replace(/^(\d{4})-(\d{2})-(\d{2})/, "$3.$2.$1");
const duzAd = (s) => duzHarf(s).replace(/[^A-Z]+/g, ""); // sadece harfler
const ilkKelime = (s) => duzHarf(s).replace(/[^A-Z]+/g, " ").trim().split(" ")[0] || "";
const ilkHarf = (s) => (duzHarf(s).match(/[A-Z]/) || [""])[0];
export const YAZMIYOR = "FİRMASI YAZMIYOR";
export const FIRMA_SURUM = 1; // raporun biçimi değişince artırılır: Sami kaydı bir kez yeniden yazar

// Köprünün özel alan yazısı → kartlar: [{ adet, alan: { ALAN: değer } }]. Bozuk parça yok sayılır.
export function ozelCoz(ozel) {
  if (typeof ozel !== "string" || !ozel) return [];
  return ozel.split("\n").filter(Boolean).map((satir) => {
    const p = satir.split("\t"), adet = Number(p[0]), alan = {};
    for (const x of p.slice(1)) {
      const i = x.indexOf("="), ad = i > 0 ? x.slice(0, i) : "", v = i > 0 ? x.slice(i + 1).trim().slice(0, 60) : "";
      if (/^[A-Za-z0-9_]{1,40}$/.test(ad) && v) alan[ad] = v;
    }
    return { adet: Number.isFinite(adet) ? adet : 0, alan };
  });
}

// Depo satırları (model başına) → kart kart liste. Özel alanı olmayan ya da adedi tutmayan satır tek kart sayılır (adet depodaki adettir).
export function kartlariCoz(urunler) {
  const kartlar = []; let ozelli = 0, uyusmaz = 0, satir = 0;
  for (const u of Array.isArray(urunler) ? urunler : []) {
    satir++;
    const adet = Number(u.adet) || 0, ek = kartEki(u.ad), c = ozelCoz(u.ozel);
    if (c.length) ozelli++;
    const tutar = c.length > 0 && Math.abs(c.reduce((s, k) => s + k.adet, 0) - adet) < 0.001;
    if (c.length && !tutar) uyusmaz++;
    const l = tutar ? c : [{ adet, alan: c.length ? c[0].alan : {} }];
    l.forEach((k, i) => kartlar.push({ kod: String(u.kod), adet: k.adet, alan: k.alan, ref: (i === 0 && ek) || k.alan._EK || "", ilk: i === 0 }));
  }
  return { kartlar, ozelli, uyusmaz, satir };
}

// Firma alanını bul ve doğrula: her aday alan için dolu kart, karşılaştırılabilen kart (hem alan hem ek var) ve tutan kart sayılır.
export function firmaAlaniBul(kartlar) {
  const m = new Map();
  for (const k of kartlar) for (const [a, v] of Object.entries(k.alan)) {
    if (a === "_EK") continue;
    const x = m.get(a) || { alan: a, dolu: 0, kiyas: 0, uyum: 0, cesit: new Set() };
    x.dolu++; x.cesit.add(duzHarf(v));
    const r = ilkHarf(k.ref), h = ilkHarf(v);
    if (r && h) { x.kiyas++; if (r === h) x.uyum++; }
    m.set(a, x);
  }
  const adaylar = [...m.values()].map((x) => ({ alan: x.alan, dolu: x.dolu, kiyas: x.kiyas, uyum: x.uyum, cesit: x.cesit.size }))
    .sort((p, q) => q.uyum - p.uyum || q.dolu - p.dolu || p.alan.localeCompare(q.alan, "en", { numeric: true }));
  const uygun = adaylar.filter((x) => x.kiyas >= 5 && x.uyum / x.kiyas >= 0.6 && x.cesit >= 2);
  return { alan: uygun.length ? uygun[0].alan : null, adaylar: adaylar.slice(0, 12) };
}

// Yazılışlar → firma anahtarı. kokler: bütün yazılışların harf kökleri (tek başına "X" firması var mı diye bakılır).
const firmaAnahtari = (yazi, kokler) => { const d = duzAd(yazi), ik = ilkKelime(yazi); return !d ? `#${String(yazi).trim()}` : ik !== d && kokler.has(ik) ? ik : d; };
const baslik = (yazi) => String(yazi).replace(/\d+/g, " ").replace(/\s+/g, " ").trim().toLocaleUpperCase("tr") || String(yazi).trim();

// urunler: deponun mağaza listesi ({ kod, ad, adet, ozel }) → rapor. Sadece malı olan modeller (adet > 0) sayılır; fiyat yoktur.
export function firmaRaporu(urunler) {
  const { kartlar, ozelli, uyusmaz, satir } = kartlariCoz(urunler), bul = firmaAlaniBul(kartlar);
  const kaynak = bul.alan ? "alan" : "ad", deger = (k) => String((bul.alan ? k.alan[bul.alan] : k.ilk ? k.ref : "") || "").trim();
  const kokler = new Set(kartlar.map((k) => duzAd(deger(k))).filter(Boolean));
  const yazilis = new Map(); // anahtar → Map(yazılış → kart sayısı)
  for (const k of kartlar) { const v = deger(k); if (!v) continue; const a = firmaAnahtari(v, kokler), y = yazilis.get(a) || new Map(); y.set(v, (y.get(v) || 0) + 1); yazilis.set(a, y); }
  const adlar = new Map();
  for (const [a, y] of yazilis) {
    const l = [...y.entries()].sort((p, q) => (duzAd(q[0]) === a) - (duzAd(p[0]) === a) || q[1] - p[1] || p[0].localeCompare(q[0]));
    adlar.set(a, { ad: baslik(l[0][0]), yazilislar: l.map((x) => x[0]) });
  }
  // model → firma payları. Eksi kartlar en büyük paydan düşülür: modelin adedi korunur, toplam tutar.
  const model = new Map();
  for (const k of kartlar) { const v = deger(k), a = v ? firmaAnahtari(v, kokler) : ""; const x = model.get(k.kod) || new Map(); x.set(a, (x.get(a) || 0) + k.adet); model.set(k.kod, x); }
  const firma = new Map(), toplam = { model: 0, adet: 0 }, ikiFirmali = [];
  let ekstra = 0; // iki firmada birden sayılan model fazlası
  for (const [kod, paylar] of model) {
    const net = [...paylar.values()].reduce((s, n) => s + n, 0);
    if (!(net > 0)) continue;
    toplam.model++; toplam.adet += net;
    let arti = [...paylar.entries()].filter(([, n]) => n > 0).sort((p, q) => q[1] - p[1] || p[0].localeCompare(q[0]));
    const eksi = net - arti.reduce((s, [, n]) => s + n, 0);
    if (eksi < 0) { arti[0] = [arti[0][0], arti[0][1] + eksi]; if (!(arti[0][1] > 0)) arti = [[arti[0][0], net]]; }
    if (arti.length > 1) { ikiFirmali.push(kod); ekstra += arti.length - 1; }
    for (const [a, n] of arti) { const f = firma.get(a) || { anahtar: a, model: 0, adet: 0, kodlar: [] }; f.model++; f.adet += n; f.kodlar.push([kod, Math.round(n)]); firma.set(a, f); }
  }
  const sirala = (f) => { f.adet = Math.round(f.adet); f.kodlar.sort((p, q) => q[1] - p[1] || p[0].localeCompare(q[0], "en", { numeric: true })); return f; };
  const firmalar = [...firma.values()].filter((f) => f.anahtar !== "").map((f) => ({ ...(adlar.get(f.anahtar) || { ad: f.anahtar, yazilislar: [] }), ...sirala(f) }))
    .sort((p, q) => q.adet - p.adet || q.model - p.model || p.ad.localeCompare(q.ad, "tr"));
  const yazmiyor = firma.has("") ? sirala(firma.get("")) : null;
  toplam.adet = Math.round(toplam.adet);
  const hepsi = [...firmalar, ...(yazmiyor ? [yazmiyor] : [])], fazla = hepsi.reduce((s, f) => s + f.model, 0) - toplam.model;
  const fark = { model: fazla - ekstra, adet: toplam.adet - hepsi.reduce((x, f) => x + f.adet, 0) };
  return {
    surum: FIRMA_SURUM, kaynak, alan: bul.alan, adaylar: bul.adaylar, satir, ozelli, uyusmaz, toplam, firmalar, yazmiyor, ikiFirmali: ikiFirmali.sort((p, q) => p.localeCompare(q, "en", { numeric: true })), fark,
    bosFirmalar: [...adlar.entries()].filter(([a]) => !firma.has(a)).map(([, x]) => x.ad).sort((p, q) => p.localeCompare(q, "tr")), // kartı var, malı yok
  };
}

// Rapor gönderilebilir mi? Alan doğrulanmış, köprünün yeni verisi tam (her satırda özel alan var) ve toplamlar tutuyor olmalı.
export function firmaHazirMi(r) {
  if (!r || !r.toplam) return { hazir: false, neden: "firma raporu kayıtta yok" };
  if (!r.ozelli) return { hazir: false, neden: "köprü kartların firma alanını henüz göndermedi (eski sürüm çalışıyor)" };
  // Köprü kartları 200'lük partilerle gönderir: yarım gönderimde rapor çıkmaz. Birkaç eski satır özel alansız kalabilir (%10'a kadar): beklenmez,
  // o kartlar "firması yazmıyor" sayılır.
  if (r.ozelli < r.satir * 0.9) return { hazir: false, neden: `firma alanı kartların bir kısmında geldi (${sayi(r.ozelli)} / ${sayi(r.satir)}), gönderim sürüyor` };
  if (r.kaynak !== "alan") {
    const a = (r.adaylar || []).filter((x) => x.dolu > 0).slice(0, 4).map((x) => `${x.alan}: ${sayi(x.dolu)} kartta dolu, ${sayi(x.uyum)}/${sayi(x.kiyas)} kart adındaki ekle tutuyor`);
    return { hazir: false, neden: a.length ? `kartlardaki özel alanlarda firma adı doğrulanamadı (${a.join("; ")})` : "kartların özel kod alanları boş: firma hiçbir kartta yazmıyor" };
  }
  if (r.fark.model || r.fark.adet) return { hazir: false, neden: `firmaların toplamı genel toplamı tutmuyor (fark ${sayi(r.fark.model)} model, ${sayi(r.fark.adet)} adet)` };
  return { hazir: true };
}

const firmaSatirlari = (ad, f) => [ad, `${sayi(f.model)} model, toplam ${sayi(f.adet)} adet`, ...f.kodlar.map(([kod, n]) => `${kod} → ${sayi(n)} adet`)].join("\n");
export const firmaYazisi = (f) => firmaSatirlari(f.ad, f);
export function firmaOzetYazisi(r, veriSon = null) {
  return [
    `FİRMA RAPORU${r.kaynak === "alan" ? "" : " (kart adındaki eke göre)"}${veriSon ? ` — ${tarihSaat(veriSon)}` : ""}`,
    ...r.firmalar.map((f) => `${f.ad}: ${sayi(f.model)} model, ${sayi(f.adet)} adet`),
    r.yazmiyor ? `${YAZMIYOR}: ${sayi(r.yazmiyor.model)} model, ${sayi(r.yazmiyor.adet)} adet` : "",
    `TOPLAM: ${sayi(r.toplam.model)} model, ${sayi(r.toplam.adet)} adet`,
    r.ikiFirmali.length ? `${sayi(r.ikiFirmali.length)} model iki firmada da var: ${r.ikiFirmali.join(", ")}` : "",
  ].filter(Boolean).join("\n");
}
// Sırayla gidecek mesajlar: önce özet, sonra malı olan her firma (adedi çoktan aza), en sonda firması yazmayanlar.
export const firmaMesajlari = (r, veriSon = null) => [firmaOzetYazisi(r, veriSon), ...r.firmalar.map(firmaYazisi), ...(r.yazmiyor ? [firmaSatirlari(YAZMIYOR, r.yazmiyor)] : [])];

// Patron'un sorusu: "firma raporu" → hepsi; "Celal raporu" → o firma. Firma bulunamazsa null (soru başka bir şeydir, olağan sohbete gider).
export const FIRMA_SORUSU = /^\s*([^\n]{1,40}?)\s+raporu?\s*[.!?]*\s*$/i;
export function firmaSorusu(metin, r) {
  const m = FIRMA_SORUSU.exec(String(metin ?? ""));
  if (!m || !r || !r.toplam) return null;
  const s = duzAd(m[1]);
  if (s === "FIRMA" || s === "FIRMALAR" || s === "FIRMAFIRMA" || s === "FIRMAFIRMASTOK") return { tur: "hepsi" };
  if (s === duzAd(YAZMIYOR) || s === "FIRMASIZ" || s === "FIRMASIYAZMAYAN" || s === "FIRMASIYAZMAYANLAR") return r.yazmiyor ? { tur: "firma", yazi: firmaSatirlari(YAZMIYOR, r.yazmiyor) } : { tur: "yok", ad: YAZMIYOR };
  if (s.length < 1) return null;
  const tam = r.firmalar.filter((f) => f.anahtar === s || duzAd(f.ad) === s), on = tam.length ? tam : s.length >= 3 ? r.firmalar.filter((f) => duzAd(f.ad).startsWith(s) || f.yazilislar.some((y) => duzAd(y).startsWith(s))) : [];
  if (on.length) return { tur: "firma", yazi: on.map(firmaYazisi).join("\n\n") };
  const bos = (r.bosFirmalar || []).find((ad) => duzAd(ad) === s); // ad kayıttaki yazılışıyla döner (Patron'un yazdığı harflerle değil)
  if (bos) return { tur: "yok", ad: bos };
  return null;
}
