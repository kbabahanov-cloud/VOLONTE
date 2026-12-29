// PELİN ve NORA — YENİ DÜZEN (Patron, 29 Aralık 2026 gece — kitap kural 67, 69, 70, 72–74, 102, 103).
//  • Kendi Telegram botu YOKTUR: Venom üzerinden çalışır, kartlarını Venom getirir. Bu dosyada Telegram çağrısı yoktur.
//  • Marka SADECE VOLONTE ROSE'dur (kural 102). Eski logo, eski adres ve başka marka adı hiçbir yazıya ya da isteme girmez;
//    eski Pelin'in kayıtlı çıktıları (üzerinde eski etiket var) yeniden kullanılmaz.
//  • Kaynak: mağazadan gelen net askı fotoğrafları (ön, arka, yakın detay) + kod. Kodsuz fotoğrafla iş yapmaz.
//    Fotoğraflardaki gerçek kişilerin yüzü kullanılmaz.
//  • Akış: askı fotoğrafı + kod → Nora'dan 2 senaryo + maliyet kartı → Patron onayı → üretim → önizleme → Patron onayı → kanal ve site.
//  • ÜRETİM: Patron'un onayı olmadan hiçbir üretim yoktur. BU DOSYADA ÜCRETLİ ÇAĞRI (üretim isteği) YOKTUR. Şimdilik:
//    beyin (kurallar ve onaylı kararlar), bağlantı kontrolü (SADECE OKUR, 0 $) ve maliyet kartı. Üretim adımı Patron ilk maliyet
//    kartını onaylayınca eklenir ve tek kapıdan (uretimIzni) geçer: hata olursa kendiliğinden tekrar denemez, başka ücretli araca geçmez (kural 67).
//  • Eski beyin SİLİNMEZ: eski Pelin'in deposu (PelinDO) yerinde durur; giriş dosyası sadece okur.
import { duzenAcik, isKapisi, defterKural } from "./yeni-duzen.js";
import { durdurulduMu } from "./durdurma.js";
import { seriBul, mankenSatiri } from "./manken.js";
import { renkCevir } from "./kanal-yazi.js";

export const MARKA = "VOLONTE ROSE", SLOGAN = "Live your life";

// ---------- BEYİN: Patron'un onayladığı kararlar (29 Aralık metni; eski beyinden taşındı) ----------
export const KARARLAR = [
  "Mankenler sabittir: VOLONTE mankenlerinin yüzü her üretimde aynıdır (kural 70).",
  "Büyük bedeni (46 ve üstü) olan model dolgun büyük beden mankenle, sadece küçük seri (38-44) küçük seri mankeniyle çekilir (kural 70).",
  "Hareket yavaş ve doğaldır: manken kameraya doğru birkaç yavaş adım atar; dönme, hızlı hareket ve dönen kamera yoktur.",
  "Etek ucu yerden 2-3 cm yukarıdadır; kıyafet yere değmez.",
  "Modelin kesimi, rengi ve deseni asla değişmez (kural 69).",
  "Kaynak sadece mağazadan gelen askı fotoğrafıdır (ön, arka, yakın detay); kodsuz fotoğrafla iş yapılmaz.",
  "Fotoğraflardaki gerçek kişilerin yüzü kullanılmaz.",
  `Marka sadece ${MARKA}'dur; eski logo, eski adres ve başka marka adı hiçbir çıktıda yer almaz (kural 102).`,
  "Patron'un onayı olmadan hiçbir üretim yapılmaz; hata olursa kendiliğinden tekrar denenmez, başka ücretli araca geçilmez (kural 67).",
];
// Aynı kararların üretim istemine girecek hali (eski beyindeki onaylı İngilizce cümleler, aynen):
export const HAREKET_KURALI = "Slow, natural, real-time movement only: she always walks FORWARD toward the camera, never backward and never away from the camera; no spinning, no twirling, no fast turns, no orbiting camera; the camera stays still or very slowly pushes in.";
export const HAREKET_YASAK = "morphing, warping, melting fabric, sliding sleeves, face distortion, walking backward, walking away from the camera, turning her back to the camera, spinning, twirling, fast turn, orbiting camera, sudden movement, jerky motion";
export const BOY_YERUSTU = "the hem ends 2-3 cm above the floor, covering the ankles, only the shoe tips visible; the dress NEVER touches the floor (a thin visible gap of floor under the hem)";

// Mağazaya gönderilecek askı fotoğrafı rehberi (Patron, 29 Aralık: "fon, ışık, boydan, ön/arka/detay")
export const ASKI_REHBERI = [
  `📸 ${MARKA} — ASKI FOTOĞRAFI REHBERİ (her model için 3 fotoğraf)`,
  "1) ÖN: kıyafet askıda, boydan — yakadan etek ucuna kadar hepsi görünsün.",
  "2) ARKA: aynı yerden, aynı uzaklıktan, boydan.",
  "3) YAKIN DETAY: yaka, işleme / kumaş dokusu, kol ucu ya da kemer (en az 1 fotoğraf).",
  "Fon: düz ve açık renk duvar; arkada başka kıyafet, yazı, etiket ya da insan olmasın.",
  "Işık: gündüz ışığı ya da güçlü beyaz ışık; flaş yok, gölge yok, renk olduğu gibi çıksın.",
  "Kıyafet ütülü ve düz asılı; telefon dik, tam karşıdan, kıyafetin ortası hizasından.",
  "Net olsun: bulanık fotoğraf, videodan alınmış görüntü ve ekran görüntüsü kabul edilmez.",
  "Gönderim: Telegram'da Venom'a (@VolonteRoseVenomBot) özelden, mağaza hesabından; fotoğraflar TEK TEK gönderilir (albüm ya da dosya olarak değil).",
  "Her fotoğrafın yazısına kod ve açı yazılır: \"5079 ön\", \"5079 arka\", \"5079 detay\". Kodsuz fotoğrafla iş yapılmaz.",
  "Venom her fotoğrafa \"alındı\" diye cevap verir; cevap gelmeyen fotoğraf ulaşmamıştır.",
].join("\n");

// ---------- KAYNAK: mağazadan gelen askı fotoğrafları (Patron, 29 Aralık: "ön, arka, yakın detay"; "kodsuz fotoğrafla iş yapmaz") ----------
// Fotoğrafı Venom alır (Pelin'in Telegram'ı yoktur) ve ortak kayda bırakır: baytlar "yp:kaynak:<kod>:<açı>", liste "yp:isler".
// Yapay zekâ YOK: kod ve açı fotoğrafın yazısından okunur; yazıda yoksa tahmin edilmez, gönderene sorulur.
export const KAYNAK_ACILARI = { on: "ön", arka: "arka", detay: "detay" };
export const KAYNAK_EN_AZ_KENAR = 1000, KAYNAK_EN_COK_BAYT = 10 * 1024 * 1024, ISLER_EN_COK = 100;
const ACI_DESENI = [["on", /(^|[^a-zçğıöşü])(önden|onden|ön|on)(?![a-zçğıöşü])/], ["arka", /(^|[^a-zçğıöşü])(arkadan|arkası|arka)(?![a-zçğıöşü])/], ["detay", /(^|[^a-zçğıöşü])(yakın detay|yakin detay|detayı|detay|yakından|yakın|yakin)(?![a-zçğıöşü])/]];
const DOLGU = /(^|[^a-zçğıöşü])(askı|aski|askıda|fotoğrafı|fotoğraf|fotograf|foto|model|modeli|kod|kodu|taraf|tarafı|çekim)(?![a-zçğıöşü])/g;
// Dönüş: { ok: true, kod, aci, renk?, is } ya da { ok: false, neden: "kod" | "cok_kod" | "aci" | "cok_aci" | "baska", kod? }
//  "baska": yazı askı fotoğrafı yazısına benzemiyor (içinde başka sözler var) — askı fotoğrafı sayılmaz.
//  RENK (Patron, 29 Aralık sabah: "her model ve renk"): birden çok rengi olan modelde yazıya renk de yazılır ("2004 bordo ön"); her renk ayrı iştir.
//  Renk sadece bilinen renk adıysa alınır (tahmin yok). İş adı: "2004" ya da "2004-burgundy".
export const isAdi = (kod, renk = null) => (renk ? `${kod}-${renk}` : String(kod));
export const isCoz = (is) => { const m = /^(\d{3,6})(?:-([a-z_]{2,24}))?$/.exec(String(is || "")); return m ? { kod: m[1], renk: m[2] || null } : { kod: null, renk: null }; };
export function kaynakYazisi(yazi) {
  const s = String(yazi || "").toLocaleLowerCase("tr").replace(/\s+/g, " ").trim();
  if (!s) return { ok: false, neden: "kod" };
  const kodlar = [...new Set(s.match(/(?<![\d.,:])\d{3,6}(?![\d.,:])/g) || [])], acilar = ACI_DESENI.filter(([, d]) => d.test(s)).map(([a]) => a);
  let kalan = s.replace(/\d+/g, " ");
  for (const [, d] of ACI_DESENI) kalan = kalan.replace(new RegExp(d.source, "g"), " ");
  kalan = kalan.replace(DOLGU, " ").replace(/[^a-zçğıöşü]+/g, " ").trim();
  let renk = null;
  if (kalan) {
    const r = renkCevir(kalan), ad = r && r.en ? String(r.en).toLowerCase().replace(/[^a-z]+/g, "_").replace(/^_|_$/g, "") : "";
    if (!/^[a-z_]{2,24}$/.test(ad)) return { ok: false, neden: "baska" };
    renk = ad;
  }
  if (!kodlar.length) return { ok: false, neden: "kod" };
  if (kodlar.length > 1) return { ok: false, neden: "cok_kod" };
  if (acilar.length !== 1) return { ok: false, kod: kodlar[0], neden: acilar.length ? "cok_aci" : "aci" };
  return { ok: true, kod: kodlar[0], aci: acilar[0], ...(renk ? { renk } : {}), is: isAdi(kodlar[0], renk) };
}
export const kaynakTamam = (k) => Object.keys(KAYNAK_ACILARI).every((a) => k && k[a]);
export const kaynakDurumu = (k) => Object.entries(KAYNAK_ACILARI).map(([a, ad]) => `${ad} ${k && k[a] ? "✓" : "— bekleniyor"}`).join(" · ");
// isler: { <kod>: { kaynak: { <açı>: { zaman, boyut, en, boy } }, guncel } }. Aynı açının yeni fotoğrafı eskisinin yerine geçer.
// Liste en çok ISLER_EN_COK model tutar (en eski güncellenen listeden düşer; fotoğrafın kendisi SİLİNMEZ).
export function kaynakEkle(isler, { kod, aci, zaman, boyut = 0, en = 0, boy = 0 }) { // kod: iş adı ("5079" ya da "2004-burgundy")
  if (!isCoz(kod).kod || !KAYNAK_ACILARI[aci]) throw new Error("kaynak: kod ya da açı yok");
  const l = { ...(isler || {}) }, eski = l[kod] || {}, yenilendi = Boolean(eski.kaynak && eski.kaynak[aci]);
  l[kod] = { ...eski, kaynak: { ...(eski.kaynak || {}), [aci]: { zaman, boyut, en, boy } }, guncel: zaman };
  const fazla = Object.keys(l).length - ISLER_EN_COK;
  if (fazla > 0) for (const k of Object.keys(l).filter((x) => x !== kod).sort((x, y) => (l[x].guncel || 0) - (l[y].guncel || 0)).slice(0, fazla)) delete l[k];
  return { isler: l, yenilendi, kaynak: l[kod].kaynak };
}
export const kaynakOzeti = (isler, n = 20) => Object.keys(isler || {}).sort((a, b) => ((isler[b].guncel || 0) - (isler[a].guncel || 0)) || a.localeCompare(b)).slice(0, n).map((k) => `${k} (${kaynakDurumu(isler[k].kaynak)})`);

// ---------- ARAÇLAR ve FİYATLAR (fal.ai; 29 Aralık 2026 gecesi fal.ai'den canlı okunan fiyatlar — bağlantı kontrolü yeni fiyat okursa o geçerlidir) ----------
export const GORSEL = { ad: "Nano Banana Pro", uc: "fal-ai/nano-banana-pro/edit", birim: 0.15 };
export const VIDEO = {
  veofast: { ad: "Google Veo 3.1 Fast, 1080p", uc: "fal-ai/veo3.1/fast/image-to-video", saniye: 0.15 },
  veo31: { ad: "Google Veo 3.1, 1080p", uc: "fal-ai/veo3.1/image-to-video", saniye: 0.4 },
  veolite: { ad: "Google Veo 3.1 Lite, 720p", uc: "fal-ai/veo3.1/lite/image-to-video", saniye: 0.05 },
  kling: { ad: "Kling 3.0 Pro", uc: "fal-ai/kling-video/v3/pro/image-to-video", saniye: 0.14 }, // Kasım'da 0,112 idi
};
export const ACILAR = { on: "ön", yan: "yan", arka: "arka" };
export const VIDEO_SN = 6, DENEME_TAVAN = 3; // Patron: "Deneme üst sınırı 3 $"
const mikro = (x) => Math.round(Number(x || 0) * 1e6);
export const para = (x) => `${(Math.round(Number(x || 0) * 100) / 100).toFixed(2).replace(".", ",")} $`;

// fiyatlar: bağlantı kontrolünün okuduğu canlı fiyatlar { <uç>: { fiyat, birim } }. Birimi beklenenle tutmayan canlı fiyat KULLANILMAZ.
const canliFiyat = (fiyatlar, uc, birimDeseni) => { const f = fiyatlar && fiyatlar[uc]; return f && Number.isFinite(Number(f.fiyat)) && Number(f.fiyat) > 0 && birimDeseni.test(String(f.birim || "")) ? Number(f.fiyat) : null; };
// Dönüş: { kalemler: [{ ne, adet, birim, tutar, canli }], toplam } — tutarlar dolar; yuvarlama hatası olmasın diye milyonda birle toplanır.
export function maliyetHesabi({ acilar = Object.keys(ACILAR), video = "veofast", sn = VIDEO_SN, fiyatlar = null } = {}) {
  const kalemler = [];
  const a = acilar.filter((x) => ACILAR[x]);
  if (a.length) { const c = canliFiyat(fiyatlar, GORSEL.uc, /image|görsel/i), birim = c == null ? GORSEL.birim : c; kalemler.push({ ne: "fotograf", acilar: a, adet: a.length, birim, tutar: mikro(birim) * a.length / 1e6, canli: c != null, arac: GORSEL.ad }); }
  if (video) {
    const v = VIDEO[video];
    if (!v) throw new Error(`bilinmeyen video aracı: ${video}`);
    const s = Math.max(1, Math.floor(Number(sn) || VIDEO_SN)), c = canliFiyat(fiyatlar, v.uc, /second|saniye/i), birim = c == null ? v.saniye : c;
    kalemler.push({ ne: "video", adet: 1, sn: s, birim, tutar: mikro(birim) * s / 1e6, canli: c != null, arac: v.ad });
  }
  return { kalemler, toplam: kalemler.reduce((t, k) => t + mikro(k.tutar), 0) / 1e6 };
}
// Maliyet kartı (Patron'a Venom götürür). Tavanı aşan kart "ok: false" döner: o kapsamla üretim ÖNERİLMEZ.
export function maliyetKarti({ kod, bedenler = null, deneme = false, tavan = deneme ? DENEME_TAVAN : null, ...kapsam } = {}) {
  if (!/^\d{3,6}$/.test(String(kod || ""))) return { ok: false, neden: "kod yok — kodsuz fotoğrafla iş yapılmaz" };
  const h = maliyetHesabi(kapsam), asti = tavan != null && mikro(h.toplam) > mikro(tavan), hepsiCanli = h.kalemler.every((k) => k.canli);
  const satirlar = [
    `💳 PELİN — MALİYET KARTI · model ${kod}${deneme ? " (DENEME)" : ""}`,
    bedenler ? mankenSatiri(seriBul(bedenler), bedenler) : null,
    ...h.kalemler.map((k) => (k.ne === "fotograf"
      ? `📸 ${k.adet} fotoğraf (${k.acilar.map((x) => ACILAR[x]).join(", ")}) × ${para(k.birim)} = ${para(k.tutar)}`
      : `🎬 1 video, ${k.sn} sn (${k.arac}) × ${para(k.birim)}/sn = ${para(k.tutar)}`)),
    `Toplam: en fazla ${para(h.toplam)}${tavan != null ? ` (üst sınır ${para(tavan)}${asti ? " — AŞIYOR, bu kapsamla üretilmez" : ""})` : ""}`,
    hepsiCanli ? "Fiyatlar fal.ai'den bugün okundu." : "Fiyatlar kayıtlı fiyatlardır; fal.ai'den bugün doğrulanamadı.",
    "Hata olursa kendiliğinden tekrar denenmez, başka ücretli araca geçilmez.",
    "Onayınız olmadan üretim başlamaz.",
  ].filter(Boolean);
  return { ok: !asti, kod: String(kod), toplam: h.toplam, tavan, kalemler: h.kalemler, yazi: satirlar.join("\n"), ...(asti ? { neden: "üst sınırı aşıyor" } : {}) };
}

// ---------- ÜRETİM KAPISI ----------
// Bu dosyada üretim çağrısı yoktur; üretim adımı eklendiğinde SADECE bu kapıdan geçer. Kapı: kitapta iş açık mı (OKUMADAN İŞ YOK),
// bu iş için Patron'un onayı kayıtlı mı, onaylanan tutarı aşıyor mu, daha önce denenmiş mi (tekrar yok — kural 67).
export async function uretimIzni(env, is, simdi = Math.floor(Date.now() / 1000)) {
  const yok = (neden) => ({ izin: false, neden });
  if (await durdurulduMu(env, "pelin")) return yok("Pelin durduruldu");
  const kapi = await isKapisi(env, "pelin", "pelin_uretimi", { kod: (is && is.kod) || null, simdi });
  if (!kapi.izin) return yok(kapi.neden);
  if (kapi.karar !== "patron") return yok("kitapta üretim Patron kararına bağlı görünmüyor — üretim yok");
  const o = is && is.onay;
  if (!o || o.kim !== "patron" || !(o.zaman > 0) || o.kod !== is.kod) return yok("Patron'un onayı yok — üretim yok");
  if (!(mikro(is.tutar) > 0) || mikro(is.tutar) > mikro(o.tutar)) return yok("tutar Patron'un onayladığı tutarı aşıyor — üretim yok");
  if (is.denendi) return yok("bu iş bir kez denendi — kendiliğinden tekrar denenmez (kural 67)");
  return { izin: true, kapi };
}

// ---------- BAĞLANTI KONTROLÜ: SADECE OKUR (GET), para harcamaz; üretim isteği atmaz ----------
const OKUNUR = /^https:\/\/(api\.fal\.ai|api\.higgsfield\.ai)\//;
const FAL_FIYAT = "https://api.fal.ai/v1/models/pricing?endpoint_id=";
const FAL_BAKIYE = "https://api.fal.ai/v1/account/billing?expand=credits";
const HF_DURUM = "https://api.higgsfield.ai/requests/00000000-0000-0000-0000-000000000000/status";
export const hfYetki = (env) => { const k = String(env.HF_API_KEY || "").trim().replace(/^key\s+/i, ""); if (!k) return ""; if (k.includes(":")) return k.split(":").map((x) => x.trim()).filter(Boolean).slice(0, 2).join(":"); const p = k.split(/[\s,;|]+/).filter(Boolean); return p.length >= 2 ? `${p[0]}:${p[1]}` : k; };
async function oku(getir, url, yetki) {
  if (!OKUNUR.test(url)) return { hata: "izinsiz adres" };
  try {
    const r = await getir(url, { method: "GET", headers: { authorization: `Key ${yetki}`, accept: "application/json" } });
    let govde = String(await r.text()).slice(0, 3000);
    for (const parca of [yetki, ...String(yetki).split(":")]) if (parca && parca.length > 5) govde = govde.split(parca).join("***"); // cevap anahtarı geri yazarsa kayda girmesin
    return { kod: r.status, govde };
  } catch (e) { return { hata: String((e && e.message) || e).split(yetki).join("***").slice(0, 120) }; }
}
const json = (s) => { try { return JSON.parse(s); } catch { return null; } };
const fiyatSatirlari = (j) => (Array.isArray(j) ? j : j && Array.isArray(j.prices) ? j.prices : j && Array.isArray(j.data) ? j.data : j && Array.isArray(j.items) ? j.items : []);
const sayiBul = (j, desen, derin = 0) => { // cevapta "balance / credits" adlı ilk sayı
  if (!j || typeof j !== "object" || derin > 4) return null;
  for (const [k, v] of Object.entries(j)) { if (desen.test(k) && (typeof v === "number" || (typeof v === "string" && v.trim() !== "" && Number.isFinite(Number(v))))) return Number(v); }
  for (const v of Object.values(j)) { const s = sayiBul(v, desen, derin + 1); if (s != null) return s; }
  return null;
};
const yetkiDurumu = (r) => (r.hata ? `ulaşılamadı (${r.hata})` : r.kod === 401 || r.kod === 403 ? `anahtar reddedildi (HTTP ${r.kod})` : null);
export async function baglantiKontrol(env, simdi = Math.floor(Date.now() / 1000), getir = fetch) {
  const falAnahtar = String(env.FAL_KEY || "").trim(), hf = hfYetki(env);
  const s = { zaman: simdi, fal: { anahtar: Boolean(falAnahtar), durum: "anahtar yok", fiyatlar: {}, bakiye: { okundu: false } }, higgsfield: { anahtar: Boolean(hf), durum: "anahtar yok" }, yapayZeka: Boolean(String(env.ANTHROPIC_API_KEY || "").trim()) };
  if (falAnahtar) {
    const uclar = [GORSEL.uc, ...Object.values(VIDEO).map((v) => v.uc)], kodlar = [];
    for (const uc of uclar) {
      const r = await oku(getir, FAL_FIYAT + encodeURIComponent(uc), falAnahtar);
      kodlar.push(r.hata ? "x" : r.kod);
      if (yetkiDurumu(r)) { s.fal.durum = yetkiDurumu(r); break; }
      const satir = r.kod === 200 ? fiyatSatirlari(json(r.govde)).find((x) => x && x.endpoint_id === uc && Number.isFinite(Number(x.unit_price))) : null;
      if (satir) s.fal.fiyatlar[uc] = { fiyat: Number(satir.unit_price), birim: String(satir.unit || ""), para: String(satir.currency || "") };
      else s.fal.fiyatHam = { ...(s.fal.fiyatHam || {}), [uc]: { kod: r.kod, govde: String(r.govde || "").slice(0, 300) } };
      s.fal.durum = r.kod === 200 ? "bağlı" : s.fal.durum === "bağlı" ? "bağlı" : `fiyat okunamadı (HTTP ${r.kod})`;
    }
    s.fal.fiyatKodlari = kodlar;
    if (!/reddedildi|ulaşılamadı/.test(s.fal.durum)) {
      const b = await oku(getir, FAL_BAKIYE, falAnahtar), j = b.kod === 200 ? json(b.govde) : null, deger = j ? sayiBul(j, /balance|credit/i) : null;
      s.fal.bakiye = { okundu: deger != null, ...(deger != null ? { deger } : {}), kod: b.hata ? null : b.kod, ham: String(b.hata || b.govde || "").slice(0, 300) };
      if (s.fal.durum !== "bağlı" && b.kod === 200) s.fal.durum = "bağlı";
    }
  }
  if (hf) {
    const r = await oku(getir, HF_DURUM, hf);
    // Olmayan bir işin durumu sorulur: 401 / 403 = anahtar reddedildi; 404 / 422 / 400 = anahtar kabul edildi (iş bulunamadı).
    s.higgsfield.durum = yetkiDurumu(r) || ([404, 422, 400, 200].includes(r.kod) ? "bağlı" : `belirsiz (HTTP ${r.kod})`);
    s.higgsfield.kod = r.hata ? null : r.kod; s.higgsfield.ham = String(r.hata || r.govde || "").slice(0, 300);
    s.higgsfield.bakiye = { okundu: false, neden: "Higgsfield bakiyeyi API'den vermiyor; panelden okunur" };
  }
  return s;
}

// ---------- ONAYLI MANKEN YÜZLERİ (eski beynin kaydı; kimlik ve dosya numarası koda yazılmaz) ----------
// "hazir": yüz görselinin kendisi ortak kayıtta duruyor mu. Sadece adı duran (görseli eski botun dosyasında kalan) yüz HAZIR DEĞİLDİR.
export async function mankenDurumu(env) {
  const sec = await env.KAYIT.get("venom:pelinSecim", "json").catch(() => null), y = (sec && sec.yuzler) || {}, s = {};
  for (const seri of ["kucuk", "buyuk"]) {
    const m = y[seri];
    if (!m) { s[seri] = { hazir: false, neden: "onaylı yüz kaydı yok" }; continue; }
    const no = (/\/medya\/([a-f0-9]{16,64})$/.exec(String(m.url || "")) || [])[1] || (/^[a-f0-9]{16,64}$/.test(String(m.anahtar || "")) ? m.anahtar : null);
    let var_ = false;
    if (no) { try { const l = await env.KAYIT.list({ prefix: `pelinmedya:${no}`, limit: 1 }); var_ = Boolean(l && l.keys && l.keys.length); } catch { var_ = false; } }
    s[seri] = { ad: String(m.ad || "").slice(0, 80), hazir: var_, ...(var_ ? {} : { neden: "yüz görseli kayıtta yok (eski botun dosyasında kalmış) — yeniden onay gerekir" }) };
  }
  return s;
}

// ---------- NABIZ ve ZAMANLI TUR ----------
export const KONTROL_ARA = 6 * 3600; // bağlantı kontrolü en çok 6 saatte bir (ya da istek kaydı gelince)
const kvOku = async (env, k) => { try { return await env.KAYIT.get(k, "json"); } catch { return null; } };
async function nabiz(env, simdi, v) {
  try {
    const eski = await kvOku(env, "yp:nabiz"), yeni = { ...v, zaman: simdi };
    if (eski && simdi - eski.zaman < 900 && simdi >= eski.zaman && JSON.stringify({ ...eski, zaman: 0 }) === JSON.stringify({ ...yeni, zaman: 0 })) return yeni;
    await env.KAYIT.put("yp:nabiz", JSON.stringify(yeni));
    return yeni;
  } catch { return v; }
}
export const baglantiOzeti = (b) => (b ? `fal.ai ${b.fal.durum}${b.fal.bakiye && b.fal.bakiye.okundu ? `, bakiye ${para(b.fal.bakiye.deger)}` : ", bakiye okunamıyor"} · Higgsfield ${b.higgsfield.durum}, bakiye okunamıyor` : "kontrol edilmedi");
// Dönüş: nabız kaydı. eskiBeyin: giriş dosyasının verdiği okuyucu (eski deponun özeti); testte verilmez.
export async function pelinZamanli(env, simdi = Math.floor(Date.now() / 1000), { getir = fetch, eskiBeyin = null, uretim = null } = {}) {
  if (!duzenAcik(env)) return null; // yeni düzen bağlı değilse hiçbir iş yok
  if (await durdurulduMu(env, "pelin")) return nabiz(env, simdi, { durum: "durduruldu" });
  const kapi = await isKapisi(env, "pelin", "pelin_baglanti_kontrolu", { simdi }); // OKUMADAN İŞ YOK (kural 106)
  if (!kapi.izin) return nabiz(env, simdi, { durum: "iş yok", neden: kapi.neden });
  let b = await kvOku(env, "yp:baglanti");
  const istek = await kvOku(env, "yp:istek");
  if (!b || !(simdi - b.zaman < KONTROL_ARA) || simdi < b.zaman || (istek && istek.baglanti)) {
    b = { ...(await baglantiKontrol(env, simdi, getir)), manken: await mankenDurumu(env) };
    await env.KAYIT.put("yp:baglanti", JSON.stringify(b));
    if (istek) await env.KAYIT.delete("yp:istek").catch(() => null);
    await defterKural(env, "pelin", `Bağlantı kontrolü (sadece okundu, 0 $): ${baglantiOzeti(b)}`, { neden: "Patron: bağlantıları ve bakiyeleri kontrol et, para harcama", kapi });
  }
  if (eskiBeyin && !(await kvOku(env, "yp:eski-beyin"))) { try { await env.KAYIT.put("yp:eski-beyin", JSON.stringify({ zaman: simdi, ...(await eskiBeyin()) })); } catch { /* sonraki turda yeniden denenir */ } }
  const m = b.manken || {}, isler = (await kvOku(env, "yp:isler")) || {}; // Venom'un aldığı askı fotoğrafları (ortak kaydın kopyası)
  // ÜRETİM AKIŞI (pelin-uretim.js): kart → Patron onayı → üretim → önizleme. Hata olursa tur bozulmaz; nabza yazılır.
  let u = null, uHata = null;
  if (uretim) { try { u = await uretim(env, simdi, { getir, baglanti: b }); } catch (e) { uHata = String((e && e.message) || e).split(String(env.FAL_KEY || "\u0000")).join("***").slice(0, 160); } }
  return nabiz(env, simdi, {
    durum: "çalışıyor", kitap: kapi.surum, marka: MARKA, baglanti: baglantiOzeti(b), baglantiZamani: b.zaman,
    manken: { buyuk: Boolean(m.buyuk && m.buyuk.hazir), kucuk: Boolean(m.kucuk && m.kucuk.hazir) },
    uretim: uretim ? "hazır — Patron'un onayı olmadan üretim yok" : "kapalı — Patron'un onayı olmadan üretim yok", telegram: "kendi botu yok — Venom üzerinden",
    ...(u ? { isler: u.isler, harcama: { bugun: u.bugun, buAy: u.buAy }, deneme: u.deneme } : {}), ...(uHata ? { uretimHata: uHata } : {}),
    kaynak: Object.fromEntries(Object.entries(isler).sort((x, y) => (y[1].guncel || 0) - (x[1].guncel || 0)).slice(0, 20).map(([k, v]) => [k, Object.keys(KAYNAK_ACILARI).filter((a) => v.kaynak && v.kaynak[a])])),
  });
}
