// PELİN — ÜRETİM AKIŞI (Patron, 29 Aralık 2026 sabah: "Eksikleri kur: Nora'nın 2 senaryosu, kartların Venom'la bana gelmesi, üretim adımı,
// önizleme" — kitap kural 67, 69, 70, 72–74, 103).
// Akış: askı fotoğrafı (ön, arka, detay) → Nora'dan 2 senaryo + maliyet kartı → Patron onayı → üretim → önizleme → Patron onayı → kanal ve site.
//  • Kayıtlar ortak depodadır (anında tutarlı; aynı adım iki kez gönderilmesin):
//      "yp:isler"   — Venom yazar: gelen askı fotoğrafları.            "yp:onaylar" — Venom yazar: Patron'un karta ve önizlemeye bastığı karar.
//      "yp:uretim"  — SADECE Pelin yazar: kart, adımlar, çıktılar.     "yp:harcama" — Pelin: gün gün harcama (kural 74: 10 $/gün, 100 $/ay).
//    Çıktı dosyaları ortak kayıtta "yp:cikti:<iş>:<ad>" olarak durur; önizlemeyi Venom götürür, onaylanınca Kemal alır.
//  • PARA: ücretli çağrı TEK yerdedir (falGonder). Her adım önce üretim kapısından (uretimIzni: kitap + Patron'un onayı + onaylanan tutar),
//    sonra günlük / aylık / deneme sınırından geçer; adım GÖNDERİLMEDEN ÖNCE kayda yazılır, bir adım iki kez gönderilmez.
//  • HATA: hata olursa Pelin kendiliğinden tekrar denemez, başka ücretli araca geçmez (kural 67): iş durur, Venom Patron'a yazar.
//  • NORA: iki senaryo hazır kalıptır (yapay zekâ çağrısı yok, 0 $); kıyafetin rengini, desenini, kesimini değiştirmez, fiyat yazmaz (kural 73).
//  • Bu dosyada Telegram çağrısı ve yapay zekâ çağrısı yoktur.
import { duzenAcik, isKapisi, defterKural } from "./yeni-duzen.js";
import { durdurulduMu } from "./durdurma.js";
import { seriBul } from "./manken.js";
import { GORSEL, VIDEO, VIDEO_SN, DENEME_TAVAN, HAREKET_KURALI, HAREKET_YASAK, BOY_YERUSTU, MARKA, maliyetKarti, para, uretimIzni, kaynakTamam, isCoz } from "./pelin-yeni.js";

// ---------- ortak depo ----------
const depo = (env) => env.STOK.get(env.STOK.idFromName("stok"), { locationHint: "enam" });
const depoIste = async (env, yol, g) => (await depo(env).fetch(`https://stok${yol}`, { method: "POST", body: JSON.stringify(g) })).json();
export const ypOku = async (env, k, bos = null) => { const r = await depoIste(env, "/ayar-oku", { k }); return r && r.v != null ? JSON.parse(r.v) : bos; };
export const ypYaz = (env, k, v) => depoIste(env, "/ayar-yaz", { k, v: JSON.stringify(v) });
const kvOku = async (env, k) => { try { return await env.KAYIT.get(k, "json"); } catch { return null; } };
const mikro = (x) => Math.round(Number(x || 0) * 1e6);
const sha = async (s) => [...new Uint8Array(await crypto.subtle.digest("SHA-256", new TextEncoder().encode(s)))].map((b) => b.toString(16).padStart(2, "0")).join("").slice(0, 12);
const istGun = (sn) => new Date((sn + 3 * 3600) * 1000).toISOString().slice(0, 10);

// ---------- NORA: iki senaryo (hazır kalıp; Patron birini seçer) ----------
export const SENARYOLAR = [
  { no: 1, ad: "Butik salon", tr: "Aydınlık, sade bir butik salonu: sıcak ve yumuşak ışık, krem duvar, parlak açık zemin. Manken bir an durur, sonra kameraya doğru birkaç yavaş adım atar ve hafif bir gülümsemeyle durur.", sahneEn: "an elegant, bright boutique lounge with warm soft light, cream walls and a polished light floor", hareketEn: "She stands still for a moment, then takes a few slow, calm steps forward toward the camera and stops with a soft, confident smile." },
  { no: 2, ad: "Açık teras", tr: "Gün batımına yakın açık bir teras: yumuşak altın ışık, açık taş zemin, arkada hafif yeşillik. Manken kameraya doğru birkaç yavaş adım atar, durur ve bir elini beline koyar.", sahneEn: "an open terrace near sunset with soft golden light, a pale stone floor and gentle greenery in the background", hareketEn: "She takes a few slow steps forward toward the camera, pauses, and gently rests one hand on her waist." },
];
// Kural 72, 73: fiyat yok, başka marka yok, kıyafeti değiştiren söz yok; kural 103: dönme / hızlı hareket yok.
export function noraLint(s) {
  const t = [s.tr, s.sahneEn, s.hareketEn].join(" "), sorun = [];
  if (/[$₺€]|\b(tl|usd|fiyat|price|indirim|discount)\b/i.test(t)) sorun.push("fiyat");
  if (/black\s*rose/i.test(t)) sorun.push("başka marka");
  if (/\b(spin|twirl|dön(er|sün|me)|orbit)\b/i.test(t)) sorun.push("dönme hareketi");
  if (/\b(renk|rengi|desen|kesim|colou?r|print|pattern)\b/i.test(t)) sorun.push("kıyafetin rengi / deseni / kesimi");
  return sorun;
}

// ---------- KART: Nora'nın 2 senaryosu + maliyet (Patron'a Venom götürür) ----------
export const ADIMLAR = ["on", "yan", "arka", "video"]; // üretim sırası: ön fotoğraf → yan ve arka fotoğraf → video
const ADIM_AD = { on: "ön fotoğraf", yan: "yan fotoğraf", arka: "arka fotoğraf", video: "video" };
export function adimTutari(ad, fiyatlar = null) { // canlı fiyat okunmuşsa o, yoksa kayıtlı fiyat
  const f = (uc, d) => (fiyatlar && fiyatlar[uc] && Number(fiyatlar[uc].fiyat) > 0 && d.test(String(fiyatlar[uc].birim || "")) ? Number(fiyatlar[uc].fiyat) : null);
  if (ad === "video") { const c = f(VIDEO.veofast.uc, /second|saniye/i); return mikro(c == null ? VIDEO.veofast.saniye : c) * VIDEO_SN / 1e6; }
  const c = f(GORSEL.uc, /image|görsel/i); return c == null ? GORSEL.birim : c;
}
export async function pelinKarti({ is, bedenler, fiyatlar = null, deneme = false, tavan = DENEME_TAVAN, kaynakZaman = 0 }) {
  const { kod, renk } = isCoz(is), mk = maliyetKarti({ kod, bedenler, deneme, ...(deneme ? { tavan } : {}), fiyatlar });
  if (!mk.ok) return { ok: false, neden: mk.neden };
  const senaryolar = SENARYOLAR.map((s) => ({ ...s })), bozuk = senaryolar.flatMap((s) => noraLint(s));
  if (bozuk.length) return { ok: false, neden: `Nora senaryosu kurala uymuyor: ${bozuk[0]}` };
  const m = mk.yazi.split("\n");
  const yazi = [
    `🎬 PELİN — ÜRETİM KARTI · model ${kod}${renk ? ` · renk ${renk.replace(/_/g, " ")}` : ""}${deneme ? " (DENEME)" : ""}`, m[1],
    "📝 NORA — 2 SENARYO (kıyafetin rengi, deseni ve kesimi değişmez):", ...senaryolar.map((s) => `${s.no}) ${s.ad}: ${s.tr}`),
    "💳 MALİYET", ...m.slice(2, -1), "Senaryoyu seçince üretim başlar; seçmezseniz hiçbir şey üretilmez.",
  ].join("\n");
  return { ok: true, kart: { ozet: await sha(`${is}|${yazi}|${kaynakZaman}`), yazi, tutar: mk.toplam, senaryolar, zaman: 0, kaynakZaman, ...(deneme ? { deneme: true, tavan } : {}) } };
}

// ---------- ÜRETİM İSTEMLERİ (eski beynin onaylı cümleleri; marka sadece VOLONTE ROSE, çıktıda yazı / logo yok) ----------
const DEGISMEZ = "The garment's color, print, fabric texture, cut, neckline, sleeves and length stay IDENTICAL to the product photos; do not add, remove or restyle anything (no extra belt, no new buttons, no different sleeves).";
const BOY = `Keep the garment's real length exactly as in the product photos. If it is a long, floor-length garment, ${BOY_YERUSTU}.`;
const CERCEVE = "Vertical 9:16 fashion catalog photo, full-length: her whole body from the top of her head to her shoes is inside the frame, camera at hip height. Sharp, natural skin, professional soft makeup, elegant and confident. No text, no logo, no watermark, no label, no other people.";
export function fotoIstemi(aci, s, seri) {
  const beden = seri === "buyuk" ? "a curvy plus-size woman" : "a slim woman";
  if (aci === "on") return `IMAGE 1 is the model identity reference: use ONLY her face, hair, skin tone and body shape (${beden}); do NOT copy her clothes, pose or background. The other images are product photos of ONE garment on a hanger (front, back and a close-up detail). Dress her in EXACTLY this garment. ${DEGISMEZ} ${BOY} Setting: ${s.sahneEn}. She stands facing the camera in a calm, natural pose. ${CERCEVE}`;
  return `IMAGE 1 shows the woman, the garment and the setting: keep the SAME woman, the SAME garment and the SAME setting and light. The other images are product photos of the same garment on a hanger (use them for the ${aci === "arka" ? "back" : "side"} of the garment). Show her ${aci === "arka" ? "from the back, standing straight, her head slightly turned to the side" : "in a three-quarter side view, standing naturally"}. ${DEGISMEZ} ${BOY} ${CERCEVE}`;
}
export const videoIstemi = (s) => `Vertical 9:16, ${VIDEO_SN}-second fashion video of the same woman in exactly the same garment as in the first frame, in the same setting. Motion: ${s.hareketEn} ${HAREKET_KURALI} The fabric flows and sways naturally with her steps. Her face and the garment's color, print, cut and collar stay exactly as in the first frame in every frame; stable, consistent, smooth natural motion. No text, no logo, no music.`;
const VIDEO_YASAK = `${HAREKET_YASAK}, blur, distortion, color change, pattern change, extra limbs, text, logo, watermark`;

// ---------- fal.ai (kuyruk): gönder → durum → sonuç ----------
const FAL_KUYRUK = "https://queue.fal.run/";
const falBaslik = (env) => ({ authorization: `Key ${String(env.FAL_KEY || "").trim()}`, "content-type": "application/json" });
const falAdresi = (u) => { try { const x = new URL(u); return x.protocol === "https:" && x.host === "queue.fal.run"; } catch { return false; } };
const temiz = (env, s) => { const k = String(env.FAL_KEY || "").trim(); let t = String(s || ""); for (const p of [k, ...k.split(":")]) if (p && p.length > 5) t = t.split(p).join("***"); return t.slice(0, 300); };
// TEK ÜCRETLİ ÇAĞRI. Sadece adimGonder çağırır (o da üretim kapısından ve para sınırlarından geçtikten sonra).
async function falGonder(c, uc, girdi) {
  try {
    const r = await c.getir(`${FAL_KUYRUK}${uc}`, { method: "POST", headers: falBaslik(c.env), body: JSON.stringify(girdi) });
    const j = await r.json().catch(() => ({}));
    if (!r.ok || !j.request_id || !falAdresi(j.status_url) || !falAdresi(j.response_url)) return { hata: temiz(c.env, `fal.ai isteği kabul etmedi (HTTP ${r.status}): ${JSON.stringify(j.detail || j)}`) };
    return { durumUrl: j.status_url, sonucUrl: j.response_url };
  } catch (e) { return { hata: temiz(c.env, `fal.ai'ye ulaşılamadı: ${(e && e.message) || e}`), belirsiz: true }; }
}
// Dönüş: { bitti: false } | { bitti: true, url } | { bitti: true, hata }. Geçici ağ / sunucu hatası "bitmedi" sayılır (sormak ücretsizdir).
async function falDurum(c, a) {
  if (!falAdresi(a.durumUrl) || !falAdresi(a.sonucUrl)) return { bitti: true, hata: "fal.ai adresi tanınmıyor" };
  try {
    const r = await c.getir(a.durumUrl, { method: "GET", headers: falBaslik(c.env) });
    if (r.status >= 500 || r.status === 429) return { bitti: false };
    const j = await r.json().catch(() => ({}));
    if (j.status && j.status !== "COMPLETED") return { bitti: false };
    const s = await c.getir(a.sonucUrl, { method: "GET", headers: falBaslik(c.env) });
    if (s.status >= 500 || s.status === 429) return { bitti: false };
    const v = await s.json().catch(() => ({}));
    if (!s.ok) return { bitti: true, hata: temiz(c.env, `fal.ai sonuç vermedi (HTTP ${s.status}): ${JSON.stringify(v.detail || v)}`) };
    const url = a.ad === "video" ? v.video && v.video.url : ((v.images || [])[0] || v.image || {}).url;
    return url && /^https:\/\//.test(String(url)) ? { bitti: true, url: String(url) } : { bitti: true, hata: temiz(c.env, `fal.ai sonucunda dosya yok: ${JSON.stringify(v)}`) };
  } catch { return { bitti: false }; }
}
const b64 = (bayt) => { const u = new Uint8Array(bayt); let s = ""; for (let i = 0; i < u.length; i += 0x8000) s += String.fromCharCode.apply(null, u.subarray(i, i + 0x8000)); return btoa(s); };
const veriAdresi = (bayt) => `data:image/jpeg;base64,${b64(bayt)}`;
const jpegMi = (bayt) => { const b = new Uint8Array(bayt.slice(0, 3)); return b[0] === 0xff && b[1] === 0xd8 && b[2] === 0xff; };
const REF_EN_COK = 12 * 1024 * 1024, FOTO_EN_COK = 15 * 1024 * 1024, VIDEO_EN_COK = 20 * 1024 * 1024; // kural 71: video 20 MB altında
export const ADIM_BEKLEME = 45 * 60; // bir adım bu kadar sürede bitmezse iş durur (kendiliğinden yeniden gönderilmez)

// ---------- PARA SINIRLARI (kural 74) ----------
export const GUNLUK_SINIR = 10, AYLIK_SINIR = 100;
export function harcamaDurumu(h, simdi) {
  const gun = istGun(simdi), ay = gun.slice(0, 7), g = (h && h.gun) || {};
  return { gun, bugun: (g[gun] || 0) / 1e6, buAy: Object.entries(g).filter(([k]) => k.startsWith(ay)).reduce((t, [, v]) => t + v, 0) / 1e6 };
}
function sinirSorunu(c, u, tutar) {
  const d = harcamaDurumu(c.harcama, c.simdi), t = mikro(tutar);
  if (mikro(u.harcanan) + t > mikro(u.onay.tutar)) return `bu adımla iş Patron'un onayladığı tutarı (${para(u.onay.tutar)}) aşar`;
  if (u.kart.deneme && mikro(u.harcanan) + t > mikro(u.kart.tavan)) return `bu adımla deneme üst sınırı (${para(u.kart.tavan)}) aşılır`;
  if (mikro(d.bugun) + t > mikro(GUNLUK_SINIR)) return `günlük sınır (${para(GUNLUK_SINIR)}) aşılır — bugün ${para(d.bugun)} harcandı`;
  if (mikro(d.buAy) + t > mikro(AYLIK_SINIR)) return `aylık sınır (${para(AYLIK_SINIR)}) aşılır — bu ay ${para(d.buAy)} harcandı`;
  return null;
}

// ---------- ÜRETİM ADIMI ----------
const durdur = async (c, is, u, hata) => {
  u.durum = "hata"; u.hata = String(hata).slice(0, 300); u.hataZaman = c.simdi; c.degisti = true;
  await defterKural(c.env, "pelin", `${is} üretimi DURDU: ${u.hata} — kendiliğinden tekrar denenmedi (harcanan en fazla ${para(u.harcanan)})`, { kod: isCoz(is).kod, neden: "hata olursa tekrar yok, başka ücretli araç yok", kapi: c.kapi });
};
async function refler(c, is, u, ad) { // adımın kaynak görselleri; dönüş: { urller } ya da { hata }
  const al = async (k) => { try { return await c.env.KAYIT.get(k, "arrayBuffer"); } catch { return null; } };
  const kaynak = {};
  for (const a of ["on", "arka", "detay"]) { const b = await al(`yp:kaynak:${is}:${a}`); if (!b || !jpegMi(b)) return { hata: `askı fotoğrafı kayıtta yok ya da okunamıyor (${a})` }; kaynak[a] = b; }
  if (ad === "on") {
    const yuz = c.yuz[u.seri] ? await al(c.yuz[u.seri]) : null;
    if (!yuz || !jpegMi(yuz)) return { hata: `${u.seri === "buyuk" ? "büyük beden" : "küçük seri"} manken yüzü kayıtta yok — üretim yapılmaz` };
    const l = [yuz, kaynak.on, kaynak.arka, kaynak.detay];
    if (l.reduce((t, b) => t + b.byteLength, 0) > REF_EN_COK) return { hata: "kaynak fotoğraflar çok büyük (toplam 12 MB üstü)" };
    return { urller: l.map(veriAdresi) };
  }
  const on = u.adim.on && u.adim.on.url;
  if (!on) return { hata: "ön fotoğraf hazır değil" };
  return { urller: [on, veriAdresi(ad === "arka" ? kaynak.arka : kaynak.on), veriAdresi(kaynak.detay)] };
}
// Bir adımı gönderir. Sıra: kapı → sınır → kayda yaz (gönderildi) → çağrı. Dönüş: true = gönderildi, false = iş durdu.
async function adimGonder(c, is, u, ad) {
  const tutar = adimTutari(ad, c.fiyatlar), kod = isCoz(is).kod;
  const izin = await uretimIzni(c.env, { kod, onay: u.onay, tutar: (mikro(u.harcanan) + mikro(tutar)) / 1e6, denendi: Boolean(u.adim[ad]) }, c.simdi);
  if (!izin.izin) { await durdur(c, is, u, `${ADIM_AD[ad]} gönderilmedi: ${izin.neden}`); return false; }
  const sorun = sinirSorunu(c, u, tutar);
  if (sorun) { await durdur(c, is, u, `${ADIM_AD[ad]} gönderilmedi: ${sorun}`); return false; }
  const r = await refler(c, is, u, ad);
  if (r.hata) { await durdur(c, is, u, `${ADIM_AD[ad]} gönderilmedi: ${r.hata}`); return false; }
  const s = u.kart.senaryolar.find((x) => x.no === u.onay.senaryo) || u.kart.senaryolar[0];
  const girdi = ad === "video"
    ? { prompt: videoIstemi(s), image_url: u.adim.on.url, duration: `${VIDEO_SN}s`, resolution: "1080p", aspect_ratio: "9:16", generate_audio: false, negative_prompt: VIDEO_YASAK, auto_fix: true }
    : { prompt: fotoIstemi(ad, s, u.seri), image_urls: r.urller, num_images: 1, aspect_ratio: "9:16", resolution: "2K", output_format: "jpeg" };
  // ÖNCE KAYIT: çağrı yarıda kalsa bile bu adım bir daha gönderilmez (kural 67). Harcama "en fazla" sayılır.
  u.adim[ad] = { ad, gonderildi: c.simdi, tutar }; u.harcanan = (mikro(u.harcanan) + mikro(tutar)) / 1e6;
  c.harcama.gun = { ...(c.harcama.gun || {}), [istGun(c.simdi)]: ((c.harcama.gun || {})[istGun(c.simdi)] || 0) + mikro(tutar) };
  await ypYaz(c.env, "yp:harcama", c.harcama); await ypYaz(c.env, "yp:uretim", c.uretim);
  const f = await falGonder(c, ad === "video" ? VIDEO.veofast.uc : GORSEL.uc, girdi);
  if (f.hata) {
    if (!f.belirsiz) { // fal.ai isteği almadı: para harcanmadı, sayaç geri alınır
      u.harcanan = (mikro(u.harcanan) - mikro(tutar)) / 1e6; u.adim[ad].red = true; u.adim[ad].tutar = 0;
      c.harcama.gun[istGun(c.simdi)] -= mikro(tutar); await ypYaz(c.env, "yp:harcama", c.harcama);
    }
    await durdur(c, is, u, `${ADIM_AD[ad]}: ${f.hata}`); return false;
  }
  Object.assign(u.adim[ad], { durumUrl: f.durumUrl, sonucUrl: f.sonucUrl }); c.degisti = true;
  await defterKural(c.env, "pelin", `${is}: ${ADIM_AD[ad]} üretime gönderildi (en fazla ${para(tutar)}; iş toplamı ${para(u.harcanan)} / onaylanan ${para(u.onay.tutar)})`, { kod, neden: `Patron kartı onayladı (${u.onay.senaryo}. senaryo)`, kapi: izin.kapi });
  return true;
}
// Gönderilmiş adımın sonucunu sorar; bittiyse dosyayı ortak kayda alır. Dönüş: "bitti" | "bekliyor" | "durdu"
async function adimSonuc(c, is, u, ad) {
  const a = u.adim[ad];
  if (a.bitti) return "bitti";
  if (!a.durumUrl) { await durdur(c, is, u, `${ADIM_AD[ad]}: istek yarıda kaldı (fal.ai cevabı alınamadı) — yeniden gönderilmedi`); return "durdu"; }
  const d = await falDurum(c, a);
  if (!d.bitti) {
    if (c.simdi - a.gonderildi > ADIM_BEKLEME) { await durdur(c, is, u, `${ADIM_AD[ad]} ${Math.round(ADIM_BEKLEME / 60)} dakikada bitmedi`); return "durdu"; }
    return "bekliyor";
  }
  if (d.hata) { await durdur(c, is, u, `${ADIM_AD[ad]}: ${d.hata}`); return "durdu"; }
  let bayt = null;
  try { const r = await c.getir(d.url, { method: "GET" }); bayt = r.ok ? await r.arrayBuffer() : null; } catch { bayt = null; } // dosya adresine anahtar GÖNDERİLMEZ
  if (!bayt || bayt.byteLength < 1000) { if (c.simdi - a.gonderildi > ADIM_BEKLEME) { await durdur(c, is, u, `${ADIM_AD[ad]}: dosya indirilemedi`); return "durdu"; } return "bekliyor"; }
  if (bayt.byteLength > (ad === "video" ? VIDEO_EN_COK : FOTO_EN_COK)) { await durdur(c, is, u, `${ADIM_AD[ad]}: dosya çok büyük (${Math.round(bayt.byteLength / 1048576)} MB)`); return "durdu"; }
  await c.env.KAYIT.put(`yp:cikti:${is}:${ad}`, bayt);
  Object.assign(a, { bitti: c.simdi, url: d.url, boyut: bayt.byteLength }); c.degisti = true;
  return "bitti";
}
async function uretimIlerle(c, is, u) {
  for (const grup of [["on"], ["yan", "arka"], ["video"]]) {
    let hepsi = true;
    for (const ad of grup) {
      if (!u.adim[ad] && !(await adimGonder(c, is, u, ad))) return;
      if ((await adimSonuc(c, is, u, ad)) === "durdu") return;
      if (!u.adim[ad].bitti) hepsi = false;
    }
    if (!hepsi) return; // bu grup bitmeden sonrakine geçilmez (yan / arka fotoğraf ve video ön fotoğraftan üretilir)
  }
  u.cikti = ADIMLAR.map((ad) => ({ ad, tur: ad === "video" ? "v" : "f", boyut: u.adim[ad].boyut }));
  u.onizleme = { ozet: await sha(`${is}|${u.kart.ozet}|${u.cikti.map((x) => `${x.ad}:${x.boyut}:${u.adim[x.ad].bitti}`).join("|")}`), zaman: c.simdi };
  u.durum = "onizleme"; c.degisti = true;
  await defterKural(c.env, "pelin", `${is}: üretim bitti (3 fotoğraf + 1 video, en fazla ${para(u.harcanan)}) — önizleme Patron'a gidecek`, { kod: isCoz(is).kod, neden: "önizleme onaylanmadan kanala ve siteye çıkmaz", kapi: c.kapi });
}

// ---------- ZAMANLI İŞ: bütün işleri bir adım ilerletir. Dönüş: nabız için özet ----------
export const TUR_IS = 4;
export async function pelinIsleri(env, simdi = Math.floor(Date.now() / 1000), { getir = fetch, baglanti = null } = {}) {
  if (!duzenAcik(env) || (await durdurulduMu(env, "pelin"))) return null;
  const isler = (await ypOku(env, "yp:isler", {})) || {};
  const uretim = (await ypOku(env, "yp:uretim", {})) || {}, onaylar = (await ypOku(env, "yp:onaylar", {})) || {};
  const ayar = (await kvOku(env, "yp:ayar")) || {}, b = baglanti || (await kvOku(env, "yp:baglanti")) || {};
  const sec = await kvOku(env, "venom:pelinSecim"), yuz = {};
  for (const seri of ["kucuk", "buyuk"]) { const m = sec && sec.yuzler && sec.yuzler[seri], no = m && ((/\/medya\/([a-f0-9]{16,64})$/.exec(String(m.url || "")) || [])[1] || (/^[a-f0-9]{16,64}$/.test(String(m.anahtar || "")) ? m.anahtar : null)); if (no && b.manken && b.manken[seri] && b.manken[seri].hazir) yuz[seri] = `pelinmedya:${no}`; }
  const c = { env, simdi, getir, uretim, onaylar, yuz, fiyatlar: (b.fal && b.fal.fiyatlar) || null, harcama: (await ypOku(env, "yp:harcama", {})) || {}, degisti: false, kapi: null };
  // İLK DENEME (Patron: "İlk deneme 5079 değil 6403 olsun", üst sınır 3 $): deneme modelinin önizlemesi onaylanana kadar başka modele kart çıkmaz.
  const dnm = ayar.deneme && /^\d{3,6}$/.test(String(ayar.deneme.kod || "")) ? { kod: String(ayar.deneme.kod), tavan: Number(ayar.deneme.tavan) > 0 ? Number(ayar.deneme.tavan) : DENEME_TAVAN } : null;
  const denemeBitti = !dnm || Object.entries(uretim).some(([k, x]) => isCoz(k).kod === dnm.kod && x.durum === "onayli");
  let n = 0;
  for (const is of Object.keys(isler).sort((x, y) => (isler[x].guncel || 0) - (isler[y].guncel || 0))) {
    if (n >= TUR_IS) break;
    const kay = isler[is], { kod } = isCoz(is), o = onaylar[is] || {};
    if (!kod || !kaynakTamam(kay.kaynak)) continue;
    const u = (uretim[is] = uretim[is] || {}), onceki = JSON.stringify(u);
    // 1) KART: üç fotoğraf tamam → Nora'nın 2 senaryosu + maliyet kartı. Fotoğraf yenilenirse (üretim başlamadıysa) kart da yenilenir.
    const kartYok = !u.kart || (["kart", "bekliyor", "red"].includes(u.durum) && u.kart.kaynakZaman !== kay.guncel);
    if (!u.durum || u.durum === "bekliyor" || kartYok) {
      const bekle = (neden) => { u.durum = "bekliyor"; u.neden = neden; };
      const m = await ypOku(env, `yk:m:${kod}`, null), bedenler = m && m.bedenler ? String(m.bedenler) : null;
      if (!denemeBitti && kod !== dnm.kod) bekle(`ilk deneme (${dnm.kod}) bitmeden başka modele kart çıkmaz`);
      else if (!bedenler) bekle("model fotoğraf grubunda yok — bedenleri bilinmiyor (manken seçilemez)");
      else if (!yuz[seriBul(bedenler)]) bekle(`${seriBul(bedenler) === "buyuk" ? "büyük beden" : "küçük seri"} manken yüzü hazır değil`);
      else {
        const kapi = await isKapisi(env, "nora", "nora_senaryo", { kod, simdi }), kapi2 = kapi.izin ? await isKapisi(env, "pelin", "pelin_maliyet_karti", { kod, simdi }) : kapi;
        if (!kapi2.izin) bekle(kapi2.neden);
        else {
          const k = await pelinKarti({ is, bedenler, fiyatlar: c.fiyatlar, deneme: Boolean(dnm && !denemeBitti), tavan: dnm ? dnm.tavan : DENEME_TAVAN, kaynakZaman: kay.guncel });
          if (!k.ok) bekle(k.neden);
          else if (!u.kart || u.kart.ozet !== k.kart.ozet) {
            Object.assign(u, { durum: "kart", kart: { ...k.kart, zaman: simdi }, seri: seriBul(bedenler), bedenler }); delete u.neden;
            await defterKural(env, "nora", `${is}: 2 senaryo yazıldı (hazır kalıp, 0 $): ${k.kart.senaryolar.map((s) => s.ad).join(" / ")}`, { kod, neden: "üç askı fotoğrafı tamam", kapi });
            await defterKural(env, "pelin", `${is}: üretim kartı hazır (en fazla ${para(k.kart.tutar)}) — Venom Patron'a götürecek; onay gelmeden üretim yok`, { kod, neden: "Patron'un onayı olmadan üretim yapılmaz", kapi: kapi2 });
          } else u.durum = u.durum === "bekliyor" ? "kart" : u.durum;
        }
      }
    }
    // 2) PATRON'UN KARARI (karta): onay → üretim başlar; vazgeç → iş durur (hiçbir şey silinmez)
    if (u.durum === "kart" && o.kart && o.kart.ozet === u.kart.ozet) {
      if (o.kart.durum === "red") { u.durum = "red"; await defterKural(env, "pelin", `${is}: Patron karttan vazgeçti — üretim yapılmadı`, { kod, neden: "Patron'un kararı" }); }
      else if (o.kart.durum === "onay" && u.kart.devam && u.onay) { // Patron "devam et" dedi: biten adımlar durur, bitmeyenler yeniden gönderilebilir (onaylı tekrar)
        for (const ad of ADIMLAR) if (u.adim[ad] && !u.adim[ad].bitti) delete u.adim[ad];
        Object.assign(u, { durum: "uretim", onay: { ...u.onay, zaman: o.kart.karar || simdi, tutar: u.kart.tutar } }); delete u.hata; delete u.hataZaman;
        await defterKural(env, "pelin", `${is}: Patron "devam et" dedi — kalan adımlar yeniden gönderilecek (iş toplamı en fazla ${para(u.kart.tutar)})`, { kod, neden: "tekrar sadece Patron'un onayıyla" });
      } else if (o.kart.durum === "onay" && !u.kart.devam && [1, 2].includes(o.kart.senaryo)) Object.assign(u, { durum: "uretim", onay: { kim: "patron", zaman: o.kart.karar || simdi, kod, tutar: u.kart.tutar, senaryo: o.kart.senaryo, ad: o.kart.kim || null }, adim: {}, harcanan: 0 });
    }
    // 3) ÜRETİM
    if (u.durum === "uretim") {
      c.kapi = await isKapisi(env, "pelin", "pelin_uretimi", { kod, simdi });
      if (c.kapi.izin) await uretimIlerle(c, is, u);
    }
    // 3b) HATA: Pelin kendiliğinden tekrar denemez (kural 67). Patron'a "devam edeyim mi" kartı çıkar: sorun, biten ve kalan adımlar, kalan tutar.
    //     Patron onaylamazsa iş burada kalır; hiçbir şey silinmez.
    if (u.durum === "hata" && u.devamKarti !== u.hataZaman) {
      const biten = ADIMLAR.filter((ad) => u.adim && u.adim[ad] && u.adim[ad].bitti), kalan = ADIMLAR.filter((ad) => !biten.includes(ad));
      const kalanTutar = kalan.reduce((t, ad) => t + mikro(adimTutari(ad, c.fiyatlar)), 0) / 1e6;
      const yazi = [
        `⚠️ PELİN — ÜRETİM DURDU · model ${kod}${isCoz(is).renk ? ` · renk ${isCoz(is).renk.replace(/_/g, " ")}` : ""}`, `Sorun: ${u.hata}`,
        `Biten: ${biten.length ? biten.map((ad) => ADIM_AD[ad]).join(", ") : "yok"} · Kalan: ${kalan.map((ad) => ADIM_AD[ad]).join(", ")}`,
        `Harcanan: en fazla ${para(u.harcanan)} · Kalanı bitirmek: en fazla ${para(kalanTutar)}`,
        "Kendiliğimden tekrar denemedim, başka ücretli araca geçmedim. \"Devam et\" derseniz kalan adımları bir kez daha gönderirim; demezseniz iş burada kalır (hiçbir şey silinmez).",
      ].join("\n");
      u.kart = { ...u.kart, ozet: await sha(`${is}|devam|${u.hataZaman}|${yazi}`), yazi, devam: true, tutar: (mikro(u.harcanan) + mikro(kalanTutar)) / 1e6, zaman: simdi };
      u.devamKarti = u.hataZaman; u.durum = "kart";
    }
    // 4) PATRON'UN KARARI (önizlemeye): onay → Kemal alır (kanal ve site); ret → çıkmaz (çıktılar kayıtta durur)
    if (u.durum === "onizleme" && o.onizleme && o.onizleme.ozet === u.onizleme.ozet && ["onay", "red"].includes(o.onizleme.durum)) {
      u.durum = o.onizleme.durum === "onay" ? "onayli" : "red";
      await defterKural(env, "pelin", `${is}: Patron önizlemeyi ${u.durum === "onayli" ? "onayladı — Kemal'in kaynağı oldu (kanal ve site)" : "reddetti — kanala ve siteye çıkmaz"}`, { kod, neden: "Patron'un kararı" });
    }
    if (JSON.stringify(u) !== onceki) { c.degisti = true; n++; }
  }
  if (c.degisti) { await ypYaz(env, "yp:uretim", uretim); await env.KAYIT.put("yp:uretim", JSON.stringify(uretim)).catch(() => null); }
  const d = harcamaDurumu(c.harcama, simdi);
  return { isler: Object.fromEntries(Object.entries(uretim).slice(-20).map(([k, x]) => [k, x.durum === "bekliyor" ? `bekliyor: ${x.neden}` : x.durum === "hata" ? `hata: ${x.hata}` : x.durum || "-"])), bugun: d.bugun, buAy: d.buAy, deneme: dnm ? (denemeBitti ? "bitti" : dnm.kod) : null, marka: MARKA };
}
