// YENİ DÜZEN (28 Aralık 2026, Patron — kitap kural 101–124). Bütün botların ORTAK kapısı; "umarız okur" değil, kodla zorlama.
//  • isKapisi      : OKUMADAN İŞ YOK (kural 106). Bot her işten önce buraya sorar: kitap okunamıyorsa, iş kitabın İŞ TABLOSU'nda yoksa,
//                    tabloda KAPALI yazıyorsa ya da başka botun işiyse iş YAPILMAZ; sebep tek deftere yazılır, Venom'a bildirilir.
//  • venomKapisi   : VENOM KAPISI (kural 109). Tabloda "venom" yazan iş Venom'un onayı olmadan yapılmaz; Venom'a ulaşılamazsa da yapılmaz.
//  • defterKural   : TEK DEFTER (kural 107). Yapılan iş deftere "ne — neden — hangi kural (kitap sürümü)" diye yazılır.
//  • eskiYolKapali : ESKİ BAĞLANTI YOK (kural 101, 113). Yeni düzende eski kodun Telegram çıkışları tamamen kapalıdır.
// Kapı yüklemede DUZEN=yeni bağlıysa zorlar (yükleme betiği bağlar ve yükledikten sonra doğrular). Bağlı değilse (testlerdeki eski
// akışlar; eski "görev kâğıdı" KAGIT=1 ayrı bir şeydir) eski davranış görülür: { izin: true, zorlama: false }.
import { kitapKesin, kuralMetni } from "./kitap.js";
import { defterIs } from "./is-defteri.js";

export const duzenAcik = (env) => String((env && env.DUZEN) || "") === "yeni";
export const ACIK_BOTLAR = ["venom", "kemal", "selin"]; // kural 103 — yapay zekâ bütçesi ve günlük tavan bu üçü üzerinden sayılır (kural 74, 122)
// Patron, 29 Aralık 2026 gece (kural 103): Pelin ve Nora açıldı. Kendi Telegram botları yoktur; Venom üzerinden çalışırlar.
// Üretim harcamaları üç botun günlük yapay zekâ tavanına karışmasın diye ayrı listededirler.
export const URETIM_BOTLARI = ["pelin", "nora"];
// Patron, 29 Aralık 2026 akşam (kural 103): Sami SADECE stok okumak için açıldı. Kendi botu yoktur, yapay zekâ kullanmaz (0 $),
// kimseye mesaj atmaz; listeyi Venom'a verir. Öteki Sami işleri (eksik listesi, fabrika / repete, mutabakat) tabloda KAPALI durur.
export const STOK_BOTLARI = ["sami"];
export const CALISAN_BOTLAR = [...ACIK_BOTLAR, ...URETIM_BOTLARI, ...STOK_BOTLARI];
export const MARKA = "VOLONTE ROSE"; // kural 102
export const SLOGAN = "Live your life";
// Stok okunmadan yapılamayan işler (kural 104). Kitap tablosu açsa bile, yüklemede STOK_OKUNUR=1 bağlanmadıkça kapalıdır
// (Sami'nin stok okuması bu kilidi AÇMAZ; mağaza köprüsü güvenilir stok vermeye başlayınca Patron'un kararıyla bağlanır).
export const STOK_ISLERI = new Set(["sold_out", "back_in_stock", "model_silme", "paylasim_silme", "siteden_kaldirma", "site_stok_isareti"]);
const simdiSn = () => Math.floor(Date.now() / 1000);

// Kitabı ve işin kuralını okur. Dönüş: { izin: true, zorlama, is, kurallar: [no], kuralYazisi: [metin], surum, karar }
//                              ya da { izin: false, zorlama: true, is, neden, sebep: "kitap" | "kitapta_yok" | "kapali" | "baska_bot" | "stok" }
export async function isKurali(env, bot, is, simdi = simdiSn()) {
  if (!duzenAcik(env)) return { izin: true, zorlama: false, is, kurallar: [], kuralYazisi: [], surum: null, karar: "rutin" };
  const red = (sebep, neden, ek = {}) => ({ izin: false, zorlama: true, is, sebep, neden, ...ek });
  if (!CALISAN_BOTLAR.includes(bot)) return red("kapali", `${bot} kapalı (kural 103)`, { kurallar: [103] });
  const k = await kitapKesin(env, simdi);
  if (!k.ok) return red("kitap", `kitap okunamadı: ${k.neden}`);
  const satir = k.tablo.get(String(is || ""));
  if (!satir) return red("kitapta_yok", `kitapta bu iş için kural yok (${is || "adı yok"})`, { surum: k.surum });
  const kuralYazisi = satir.kurallar.map((n) => kuralMetni(k.metin, n));
  if (!satir.kurallar.length || kuralYazisi.some((x) => !x)) return red("kitap", `iş tablosundaki kural kitapta bulunamadı (${is}: ${satir.kurallar.join(", ")})`, { surum: k.surum });
  if (satir.durum !== "AÇIK") return red("kapali", `kapalı iş (kural ${satir.kurallar.join(", ")})`, { kurallar: satir.kurallar, surum: k.surum });
  if (satir.bot !== "hepsi" && satir.bot !== bot) return red("baska_bot", `bu iş ${satir.bot} botunun işi (kural ${satir.kurallar.join(", ")})`, { kurallar: satir.kurallar, surum: k.surum });
  if (STOK_ISLERI.has(satir.is) && String(env.STOK_OKUNUR || "") !== "1") return red("stok", "stok kilidi kapalı (Patron açmadı) — SOLD OUT ve silme yok (kural 104)", { kurallar: [104], surum: k.surum });
  return { izin: true, zorlama: true, is: satir.is, kurallar: satir.kurallar, kuralYazisi, surum: k.surum, karar: satir.karar };
}

// Deftere "ne yaptı — neden — hangi kurala dayandı" (kural 107). kapi: isKurali / isKapisi sonucu.
export const kuralEki = (kapi) => (kapi && kapi.kurallar && kapi.kurallar.length ? ` — kural ${kapi.kurallar.join(", ")}${kapi.surum ? ` (kitap ${kapi.surum})` : ""}` : "");
export async function defterKural(env, bot, ne, { kod = null, neden = "", kapi = null } = {}) {
  return defterIs(env, bot, `${String(ne).slice(0, 150)}${neden ? ` — neden: ${String(neden).slice(0, 70)}` : ""}${kuralEki(kapi)}`, { kod }).catch(() => null);
}

// Venom'a sorun bildirir: sadece ortak kuyruğa ("venomSorun") yazar; Venom kendi turunda okur. Venom'u UYANDIRMAZ, yapay zekâ çağrısı yok
// (Venom kapalıyken ya da eski koduyla dururken bir botun onu çalıştırması = istenmeyen iş ve harcama).
export async function venomaBildir(env, bot, { anahtar, konu, ayrinti = "", tur = "kapi", kod = null }) {
  try {
    if (!env || !env.STOK) return false;
    await env.STOK.get(env.STOK.idFromName("stok"), { locationHint: "enam" }).fetch("https://stok/kuyruk-ekle", { method: "POST", body: JSON.stringify({ ad: "venomSorun", kayit: { tur, bot, anahtar: String(anahtar).slice(0, 120), konu: String(konu).slice(0, 200), ayrinti: String(ayrinti).slice(0, 600), kod, zaman: simdiSn() } }) });
    return true;
  } catch { return false; }
}

// Reddedilen işi deftere yazar ve Venom'a bildirir; aynı bot + iş + sebep 6 saatte bir kez yazılır (5 dakikalık zamanlı iş defteri doldurmaz).
// Kapalı iş (tabloda KAPALI / stok kilidi) beklenen durumdur: deftere yazılır, Venom'a sorun AÇILMAZ.
export async function kapiRed(env, bot, sonuc, { kod = null, simdi = simdiSn() } = {}) {
  try {
    const anahtar = `duzen:red:${bot}`;
    const d = (await env.KAYIT.get(anahtar, "json").catch(() => null)) || {};
    const ad = `${sonuc.is || "?"}:${kod || "-"}:${sonuc.sebep || "?"}`;
    if (d[ad] && simdi - d[ad] < 6 * 3600 && simdi >= d[ad]) return false;
    d[ad] = simdi;
    await env.KAYIT.put(anahtar, JSON.stringify(Object.fromEntries(Object.entries(d).filter(([, z]) => simdi - z < 2 * 86400).slice(-80))), { expirationTtl: 7 * 86400 }).catch(() => null);
    await defterIs(env, bot, `YAPILMADI (${sonuc.is || "iş"}): ${sonuc.neden}`, { kod }).catch(() => null);
    if (sonuc.sebep === "kitap" || sonuc.sebep === "kitapta_yok" || sonuc.sebep === "baska_bot") {
      await venomaBildir(env, bot, { tur: sonuc.sebep === "kitapta_yok" ? "kitapta_yok" : "kapi", kod, anahtar: `kapi:${bot}:${ad}`, konu: `${bot}: "${sonuc.is || "iş"}" yapılmadı — ${sonuc.neden}`, ayrinti: sonuc.sebep === "kitapta_yok" ? "Kitaba bakıldı: bu iş için kural yok. Kural 110: kitapta yok, Patron'a sorulur." : "Kural 106: kitap ve işin kuralı okunmadan iş yapılmaz." });
    }
    return true;
  } catch { return false; }
}

// OKUMADAN İŞ YOK — botların çağırdığı tek giriş. İzin yoksa kaydı da kendisi tutar.
export async function isKapisi(env, bot, is, { kod = null, simdi = simdiSn() } = {}) {
  let s;
  try { s = await isKurali(env, bot, is, simdi); } catch (e) { s = { izin: false, zorlama: true, is, sebep: "kitap", neden: `kitap okunamadı: ${String((e && e.message) || e).slice(0, 80)}` }; }
  if (!s.izin) await kapiRed(env, bot, s, { kod, simdi });
  return s;
}

// PATRON'UN TEK SEFERLİK YAZILI EMRİ (Patron, 29 Aralık sabah — kural 6, 104, 109: silme Patron'un gerçek kararıdır).
// İş tablosunda paylaşım silme ve siteden kaldırma KAPALI durur ve öyle kalır: botlar kendiliğinden silmez. Patron bir silmeyi yazıyla
// emrederse Claude Code ortak kayda "duzen:emir" yazar: { is: [işler], kodlar: [model kodları], metin, zaman, bitis }. Emir SADECE saydığı işler
// ve saydığı kodlar için, süresi dolana kadar (en çok 24 saat) geçerlidir; başka hiçbir işi açmaz. Kitap yine okunur: iş tabloda yoksa,
// kararı "patron" değilse ya da botun işi değilse emir de geçmez.
export const EMIR_KAYDI = "duzen:emir";
export const EMIR_ISLERI = new Set(["paylasim_silme", "siteden_kaldirma"]);
export function emirGecerli(emir, is, kod, simdi) {
  const e = emir && typeof emir === "object" ? emir : null;
  if (!e || !EMIR_ISLERI.has(String(is)) || !Array.isArray(e.is) || !e.is.includes(String(is)) || !Array.isArray(e.kodlar) || !String(e.metin || "").trim()) return false;
  if (!(Number(e.zaman) <= simdi) || !(Number(e.bitis) > simdi) || Number(e.bitis) - Number(e.zaman) > 86400) return false;
  return kod == null ? true : e.kodlar.map(String).includes(String(kod));
}
export const emirOku = async (env) => { try { return await env.KAYIT.get(EMIR_KAYDI, "json"); } catch { return null; } };
// Emirdeki yedek adı ("yedek:<gün>:"): silinecek her şey önce bu adla ortak kayda yedeklenir; adı olmayan emirle silme yapılmaz (kural 6).
export const emirYedek = (emir) => (emir && /^yedek:[\w.-]{4,40}:$/.test(String(emir.yedek || "")) ? String(emir.yedek) : null);
// Emir SADECE kendisinden ÖNCE çıkmış paylaşımı kapsar: emirden sonra (yeni onayla) çıkan paylaşım aynı kod için bile silinmez.
export const emirKapsar = (emir, zaman) => Boolean(emir && Number(zaman) > 0 && Number(zaman) < Number(emir.zaman));
export async function emirKurali(env, bot, is, kod, simdi = simdiSn()) {
  const red = (sebep, neden, ek = {}) => ({ izin: false, zorlama: true, is, sebep, neden, ...ek });
  if (!duzenAcik(env)) return red("kapali", "eski düzen: emir kapısı kapalı");
  if (!CALISAN_BOTLAR.includes(bot)) return red("kapali", `${bot} kapalı (kural 103)`, { kurallar: [103] });
  const k = await kitapKesin(env, simdi);
  if (!k.ok) return red("kitap", `kitap okunamadı: ${k.neden}`);
  const satir = k.tablo.get(String(is || ""));
  if (!satir || !EMIR_ISLERI.has(String(is))) return red("kitapta_yok", `kitapta bu iş için kural yok (${is || "adı yok"})`, { surum: k.surum });
  if (satir.karar !== "patron") return red("kapali", `bu iş Patron'un emriyle yapılan işlerden değil (${is})`, { surum: k.surum });
  if (satir.bot !== "hepsi" && satir.bot !== bot) return red("baska_bot", `bu iş ${satir.bot} botunun işi`, { kurallar: satir.kurallar, surum: k.surum });
  const emir = await emirOku(env);
  if (!emirGecerli(emir, is, kod, simdi)) return red("patron", `Patron'un bu iş${kod ? ` ve ${kod}` : ""} için geçerli yazılı emri yok — silme Patron'un kararıdır (kural 104)`, { kurallar: [104], surum: k.surum });
  return { izin: true, zorlama: true, is: satir.is, kurallar: [...new Set([6, ...satir.kurallar, 109])], surum: k.surum, karar: "patron", emir: String(emir.metin).slice(0, 80) };
}
// Emirle yapılan iş de Venom'dan geçer (kural 109): Venom emri ve kitabı KENDİSİ okur; ulaşılamazsa ya da kitabın başka baskısını okuduysa iş yapılmaz.
export async function emirKapisi(env, bot, is, g = {}, simdi = simdiSn()) {
  let k;
  try { k = await emirKurali(env, bot, is, g.kod || null, simdi); } catch (e) { k = { izin: false, zorlama: true, is, sebep: "kitap", neden: `kitap okunamadı: ${String((e && e.message) || e).slice(0, 80)}` }; }
  if (!k.izin) { await kapiRed(env, bot, k, { kod: g.kod || null, simdi }); return k; }
  let v = null;
  try { v = env.VENOM && typeof env.VENOM.isKapisi === "function" ? await env.VENOM.isKapisi({ ...g, bot, is }) : null; } catch { v = null; }
  if (!v || v.kitap !== k.surum) { const s = { ...k, izin: false, sebep: "venom_yok", neden: "Venom'a ulaşılamadı — iş Venom'dan geçmeden yapılmaz (kural 109)" }; await kapiRed(env, bot, s, { kod: g.kod || null, simdi }); return s; }
  if (!v.izin) return { ...k, izin: false, sebep: "venom_red", neden: `Venom durdurdu: ${v.neden}` };
  return { ...k, venom: true };
}

// VENOM KAPISI (kural 109): tabloda kararı "venom" olan iş Venom'a sorulur. Venom bağlı değilse / cevap vermezse iş YAPILMAZ.
// g: { kod, yazi, kaynak, hedef, ozet, … } — Venom içerik denetimini kendi okumasıyla yapar (venom-bot.js venomIsKapisi).
export async function venomKapisi(env, bot, is, g = {}, simdi = simdiSn()) {
  const k = await isKapisi(env, bot, is, { kod: g.kod || null, simdi });
  if (!k.izin || !k.zorlama || k.karar === "rutin") return k;
  if (k.karar === "patron" && !g.patronOnayi) { const s = { ...k, izin: false, sebep: "patron", neden: "Patron'un kararı gerekir (kural 109)" }; await kapiRed(env, bot, s, { kod: g.kod || null, simdi }); return s; }
  let v = null;
  try { v = env.VENOM && typeof env.VENOM.isKapisi === "function" ? await env.VENOM.isKapisi({ ...g, bot, is }) : null; } catch { v = null; }
  if (!v) { const s = { ...k, izin: false, sebep: "venom_yok", neden: "Venom'a ulaşılamadı — iş Venom'dan geçmeden yapılmaz (kural 109)" }; await kapiRed(env, bot, s, { kod: g.kod || null, simdi }); return s; }
  // Venom'un cevabı ancak kitabın AYNI baskısını okuduysa geçerlidir (eski kodla duran Venom'un "olur"u sayılmaz — ders 84)
  if (v.kitap !== k.surum) { const s = { ...k, izin: false, sebep: "venom_yok", neden: `Venom kitabın bu baskısını (${k.surum}) okumadan cevap verdi — sayılmaz (kural 106, 109)` }; await kapiRed(env, bot, s, { kod: g.kod || null, simdi }); return s; }
  if (!v.izin) return { ...k, izin: false, sebep: "venom_red", bekle: v.bekle === true, neden: `Venom durdurdu: ${v.neden}`, sorunlar: v.sorunlar || [] }; // Venom kendi defterine yazdı; bekle: sadece zamanı gelmemiş
  return { ...k, venom: true, an: Number(v.an) || null }; // an: Venom'un saati (iş bu saatle kaydedilir; ders 95)
}

// ---------- ESKİ BAĞLANTI YOK (kural 101, 113) ----------
// Yeni düzende eski kodun Telegram'a giden BÜTÜN çıkışları kapalıdır (eski kanal, eski hesap, eski grup, eski kişiler dahil kimseye yazılmaz).
// Yeni işler kendi dar kapısından çıkar (kemal-yeni.js "tg": sadece tanınan Patron hesabı, fotoğraf grubu ve — açıldıysa — yeni kanal).
export const eskiYolKapali = (env) => duzenAcik(env);
export const ESKI_YOL_CEVABI = { ok: false, description: "yeni düzen: eski yol kapalı (kural 101)" };
