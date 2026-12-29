// VENOM — YENİ DÜZEN (28 Aralık 2026, Patron — kitap kural 8, 10, 11, 74, 103–112, 120, 122). Yeni bot: @VolonteRoseVenomBot.
// Beyin: eski Venom'un modeli (Opus 5.5) ve hafıza kayıtları; kural kaynağı SADECE kitap (hafıza bilgidir, kural değildir).
//  • ONAY KARTI (Patron, 28 Aralık gece — kural 109): Kemal'in hazırladığı her alt yazıyı Venom denetler (yapay zekâsız) ve onay kartını
//    fotoğraf grubunun sahibi hesaba — Kamil'e — götürür. Kart kanaldaki halin aynısıdır (bütün fotoğraflar + yazı + bağlantı düğmeleri);
//    en altta Onay / Yeni yazı / Paylaşma. Kamil "Onay" demeden model kanala gitmez. Patron'a paylaşım onayı GİTMEZ.
//  • VENOM KAPISI (kural 109): Kemal'in her kanal paylaşımı buraya sorulur. Venom kitabı ve Kemal'in ortak depodaki kaydını KENDİSİ okur;
//    yazı (= Kamil'in onayladığı yazı), düğmeler, hedef, kaynak, saat, sıra kurala uyuyorsa geçirir ve deftere yazar. Yapay zekâ YOK (0 $).
//  • PATRON SOHBETİ (kural 10): tanınan Patron hesabının her yazısı beyne gider. Beyin önce kitaba bakar; kitapta olmayan konuda
//    "Kitapta yok, Patron'a soruyorum" der (kural 110); kitapla çelişen talimatı uygulamaz, sorar (kural 111); kitaba kural EKLEYEMEZ (kural 105).
//  • SORUN (kural 110): botların bildirdiği sorunu önce kendisi araştırır; çözemezse Patron'a tek mesaj: Sorun / Ne denedim / Önerim.
//  • SABAH RAPORU (kural 120): dün paylaşılan model sayısı, kanal abone sayısı, sorun var mı. Yapay zekâ YOK.
//  • PARA (kural 74, 122): aylık sınır kitaptan (Venom 70 $); %80'de Patron'a tek satır; sınır dolunca yapay zekâ durur. Üç botun
//    günlük toplamı kitaptaki tavanı (3 $) geçerse yapay zekâ durur ve Venom Patron'a sorar (düğme: "Bugün devam et").
//  • Eski düzenin HİÇBİR işi (fabrika, repete, eksik listesi, SOLD OUT, silme, eski kanal, eski kişiler) bu dosyada yoktur.
//  • Telegram'ı kendisi yoklar (getUpdates); dışarıya açık adresi yoktur. Hedef SADECE tanınan Patron hesaplarıdır (en fazla 2).
// Kimlikler depoda YOKTUR: Patron hesabı tek seferlik eşleşme koduyla tanınır (ortak depoda durur).
import { duzenAcik, isKurali, isKapisi, defterKural, ACIK_BOTLAR, CALISAN_BOTLAR, EMIR_ISLERI, emirKurali, emirOku, emirGecerli, emirYedek, emirKapsar } from "./yeni-duzen.js";
import { kartDokumYazisi } from "./kart-dokum.js";
import { firmaHazirMi, firmaMesajlari, firmaSorusu, FIRMA_SORUSU } from "./firma-rapor.js";
import { STOK_KAYDI, NABIZ_KAYDI as SAMI_NABIZ, stokYazisi, tarihSaat as stokTarihi, sayi as stokSayisi, CANLI_BASI, ESKI_SN as STOK_ESKI_SN } from "./sami-yeni.js";
import { bugunSessizlik } from "./magaza-saat.js";
import { KAPI_KV } from "./kopru-kapi.js";
import { KARARLAR, ASKI_REHBERI, KAYNAK_ACILARI, KAYNAK_EN_AZ_KENAR, KAYNAK_EN_COK_BAYT, kaynakYazisi, kaynakEkle, kaynakDurumu, kaynakTamam, kaynakOzeti, isCoz } from "./pelin-yeni.js";
import { kitapKesin, derslerOku } from "./kitap.js";
import { kanalLint, dugmeDenetimi, kanalDugmeleri, albumNotu, modelYazisi, yaziOzeti, paylasimZamani, bugunNormal, geceModu, ozelModu, kartHedefi, paylasimKilidi, istGun, istSaat, KANAL_ADRESI, GUNLUK_HEDEF } from "./kanal-yazi.js";
import { butceDurumu, bakiyeHatasi, bakiyeKaydi } from "./butce.js";
import { siteKaydi, siteSorunlari, siteYaziOzeti } from "./site-yazi.js";
import { durdurulduMu } from "./durdurma.js";
import { claudeVar, claudeIstemci, claudeTur } from "./ai-istemci.js";
import { harcamaEkle, maliyetUsd, UYARI_ORANI } from "./harcama.js";

export const BOT_KULLANICI = "VolonteRoseVenomBot";
export const MODEL = "claude-opus-5-5"; // Patron: "eski beyni, hafızası ve Opus 5.5 modeliyle"
const KANAL_KULLANICI = `@${KANAL_ADRESI.split("/")[1]}`;
const TG_OKUMA = new Set(["getMe", "getUpdates", "getChatMemberCount", "getFile"]); // getFile: sadece Pelin'in kaynağı olan askı fotoğrafını indirmek için
// Silme / yazı düzenleme / webhook çağrısı YOK. editMessageReplyMarkup sadece kendi onay kartının düğmesini "onaylandı / eski kart" yapmak
// içindir; fotoğraf ve video sadece onay kartında gider (tgDosya). Hedef her zaman tanınan hesaplardır.
const TG_YAZMA = new Set(["sendMessage", "sendChatAction", "answerCallbackQuery", "editMessageReplyMarkup"]);
// Yeni düzenin başladığı an (28 Aralık 2026 00:00 İstanbul): defterde ve sorun kuyruğunda bundan öncesi eski düzendir, beyne okutulmaz.
export const YENI_DUZEN_BASI = Date.UTC(2026, 11, 27, 21, 0) / 1000;
const TUR_GONDERIM = 30, ESLESME_YANLIS = 10, PATRON_EN_FAZLA = 2, KILIT_SN = 280, TUR_MESAJ = 5, INCELEME_GUN = 3, RAPOR_SAATI = 9, KART_TUR = 3;
const kisiAdi = (f) => [f && f.first_name, f && f.last_name].filter(Boolean).join(" ") || (f && f.username) || "biri";
const tarihSaat = (t) => new Date((t + 3 * 3600) * 1000).toISOString().slice(0, 16).replace("T", " ");
const kisaSaat = (t) => tarihSaat(t).slice(11);
const para = (x) => `${(Math.round(Number(x || 0) * 100) / 100).toFixed(2).replace(".", ",")} $`;

// ---------- ortak depo (StokDO "ayar": anında tutarlı) ----------
const depo = (env) => env.STOK.get(env.STOK.idFromName("stok"), { locationHint: "enam" });
const depoIste = async (env, yol, g) => (await depo(env).fetch(`https://stok${yol}`, { method: "POST", body: JSON.stringify(g) })).json();
export const yvOku = async (env, k, bos = null) => { const r = await depoIste(env, "/ayar-oku", { k }); return r && r.v != null ? JSON.parse(r.v) : bos; };
export const yvYaz = (env, k, v) => depoIste(env, "/ayar-yaz", { k, v: JSON.stringify(v) });
const kvOku = async (env, k, bos = null) => { try { const v = await env.KAYIT.get(k, "json"); return v == null ? bos : v; } catch { return bos; } };
const sha256 = async (s) => [...new Uint8Array(await crypto.subtle.digest("SHA-256", new TextEncoder().encode(s)))].map((b) => b.toString(16).padStart(2, "0")).join("");

// =====================================================================================================================
// VENOM KAPISI (kural 109) — Kemal / Selin iç bağlantıyla çağırır. Dönüş: { izin, kitap: <okunan baskı>, neden, sorunlar }
// "kitap" alanı şarttır: çağıran bot, Venom kitabın AYNI baskısını okumadıysa cevabı saymaz (yeni-duzen.js venomKapisi).
// =====================================================================================================================
export async function venomIsKapisiYeni(env, g = {}, simdi = Math.floor(Date.now() / 1000)) {
  const yok = (neden) => ({ izin: false, kitap: null, neden, sorunlar: [neden] });
  if (!duzenAcik(env)) return yok("eski düzen: Venom kapısı kapalı");
  if (await durdurulduMu(env, "venom")) return yok("Venom durduruldu");
  const bot = String(g.bot || ""), is = String(g.is || ""), kod = g.kod ? String(g.kod).replace(/\D/g, "") : null;
  // Silme / siteden kaldırma: Patron'un bu iş ve bu model için GEÇERLİ yazılı emri varsa emir denetimine girer; yoksa aşağıdaki olağan yoldan "kapalı iş" diye reddedilir.
  if (EMIR_ISLERI.has(is) && emirGecerli(await emirOku(env), is, kod, simdi)) return emirDenetimi(env, g, bot, is, kod, simdi);
  let k;
  try { k = await isKurali(env, bot, is, simdi); } catch (e) { return yok(`kitap okunamadı: ${String((e && e.message) || e).slice(0, 80)}`); }
  if (!k.izin) return { izin: false, kitap: k.surum || null, neden: k.neden, sorunlar: [k.neden] };
  let sorunlar;
  if (k.karar === "patron") sorunlar = ["Patron'un kararı gerekir (kural 109)"];
  else if (k.karar === "rutin") sorunlar = [];
  else if (bot === "kemal" && k.is === "kanal_paylasimi") sorunlar = await kanalDenetimi(env, g, kod, simdi);
  else if (bot === "selin" && k.is === "site_yeni_model") sorunlar = await siteDenetimi(env, g, kod);
  else sorunlar = [`Venom bu işi henüz denetleyemiyor (${k.is}) — denetimi yazılana kadar yapılmaz`];
  if (sorunlar.length) {
    await defterKural(env, "venom", `${bot} — ${kod ? `${kod} ` : ""}${k.is} ${sorunlar.bekle ? "BEKLİYOR" : "DURDURULDU"}: ${sorunlar[0]}`, { kod, neden: sorunlar.bekle ? "zamanı gelmedi" : "kurala uymuyor", kapi: k });
    // Tek eksik "zamanı gelmedi" ise (saat, günlük sayı, iki paylaşım arası) bu bir SORUN değildir: inceleme açılmaz (yapay zekâ harcaması yok), bot bekler (ders 95)
    if (sorunlar.bekle) return { izin: false, bekle: true, kitap: k.surum, neden: sorunlar[0], sorunlar: [...sorunlar] };
    await depoIste(env, "/kuyruk-ekle", { ad: "venomSorun", kayit: { tur: "venom_red", bot, anahtar: `red:${bot}:${k.is}:${kod || "-"}:${sorunlar[0]}`.slice(0, 120), konu: `${bot}: ${kod ? `${kod} ` : ""}${k.is} Venom kapısında durdu — ${sorunlar[0]}`.slice(0, 200), ayrinti: sorunlar.slice(0, 5).join("; ").slice(0, 600), kod, zaman: simdi } }).catch(() => null);
    return { izin: false, kitap: k.surum, neden: sorunlar[0], sorunlar };
  }
  if (k.karar === "venom") {
    const onaylar = (await yvOku(env, "yv:onaylar", [])) || [];
    await yvYaz(env, "yv:onaylar", [...onaylar, { bot, is: k.is, kod, zaman: simdi }].slice(-200));
    if (k.is === "site_yeni_model") await defterKural(env, "venom", `${kod} ${g.duzeltme ? "site yazısı düzeltmesi" : "siteye giriş"} kapıdan geçti (Selin → site)`, { kod, neden: "Kamil onayladı, kanala çıktı; site yazısı alt yazının aynısı", kapi: k });
    else await defterKural(env, "venom", `${kod} kanal paylaşımı kapıdan geçti (Kemal → ${KANAL_ADRESI})`, { kod, neden: `${g.kaynak === "pelin" ? "Patron Pelin'in önizlemesini onayladı (kaynak: Pelin'in onaylı çekimi)" : "Kamil onayladı"}; yazı, düğmeler, kaynak, saat, sıra kurala uyuyor`, kapi: k });
  }
  return { izin: true, kitap: k.surum, neden: "kurala uyuyor", sorunlar: [], an: simdi }; // an: Venom'un saati — Kemal paylaşımı BU saatle kaydeder (iki ayrı saat olmasın; ders 95)
}
// PATRON'UN YAZILI EMRİYLE SİLME / SİTEDEN KALDIRMA (29 Aralık sabah — kural 6, 104, 109). İş tablosunda bu işler KAPALI durur; Venom
// emri ("duzen:emir") ve kitabı KENDİSİ okur. Geçirmesi için: emir geçerli ve bu modeli sayıyor; kanalda silinecek mesajlar modelin KENDİ
// kayıtlı paylaşım mesajları (başka mesaj silinemez); paylaşım emirden ÖNCE çıkmış; modelin yedeği ortak kayıtta duruyor.
async function emirDenetimi(env, g, bot, is, kod, simdi) {
  let k;
  try { k = await emirKurali(env, bot, is, kod, simdi); } catch (e) { return { izin: false, kitap: null, neden: `kitap okunamadı: ${String((e && e.message) || e).slice(0, 80)}`, sorunlar: [] }; }
  if (!k.izin) return { izin: false, kitap: k.surum || null, neden: k.neden, sorunlar: [k.neden] };
  const s = [], emir = await emirOku(env), yedek = emirYedek(emir);
  if (!/^\d{3,6}$/.test(kod || "")) s.push("model kodu yok (kural 114)");
  if (!yedek) s.push("emirde yedek adı yok — yedeksiz silinmez (kural 6)");
  const m = kod ? await yvOku(env, `yk:m:${kod}`, null) : null, idx = (await yvOku(env, "yk:modeller", {})) || {};
  if (!s.length && (!m || !idx[kod])) s.push("model kaydı yok");
  if (!s.length && is === "paylasim_silme") {
    if (bot !== "kemal") s.push("kanal paylaşımını sadece Kemal siler");
    if (g.hedef !== KANAL_ADRESI) s.push(`hedef ${KANAL_ADRESI} değil (kural 113)`);
    if (!emirKapsar(emir, idx[kod].son)) s.push("bu paylaşım kanalda yok ya da emirden sonra çıkmış — emir sadece önceki paylaşımı kapsar");
    const kayitli = new Set([...(m.kanalMesaj || []), ...(m.dugme && m.dugme.mesaj ? [m.dugme.mesaj] : [])].map(Number)), istenen = [].concat(g.mesajlar || []).map(Number);
    if (!istenen.length || istenen.some((x) => !kayitli.has(x))) s.push("silinecek mesajlar modelin kayıtlı paylaşım mesajları değil — başka mesaj silinmez");
    const y = yedek ? await kvOku(env, `${yedek}model:${kod}`, null) : null;
    if (!y || !y.model || String(y.model.kod) !== kod) s.push("modelin yedeği alınmamış — yedeksiz silinmez (kural 6)");
  } else if (!s.length) {
    if (bot !== "selin") s.push("siteden kaldırmayı sadece Selin yapar");
    if (idx[kod].son) s.push("model kanalda duruyor — önce kanal paylaşımı kaldırılır");
    if (!idx[kod].kal) s.push("model kanaldan emirle kaldırılmamış — siteden de kaldırılmaz");
  }
  const ne = is === "paylasim_silme" ? "kanal paylaşımının silinmesi" : "siteden kaldırılması";
  if (s.length) {
    await defterKural(env, "venom", `${bot} — ${kod ? `${kod} ` : ""}${ne} DURDURULDU: ${s[0]}`, { kod, neden: "emre ya da kayda uymuyor", kapi: k });
    await depoIste(env, "/kuyruk-ekle", { ad: "venomSorun", kayit: { tur: "venom_red", bot, anahtar: `red:${bot}:${is}:${kod || "-"}:${s[0]}`.slice(0, 120), konu: `${bot}: ${kod ? `${kod} ` : ""}${ne} Venom kapısında durdu — ${s[0]}`.slice(0, 200), ayrinti: s.slice(0, 5).join("; ").slice(0, 600), kod, zaman: simdi } }).catch(() => null);
    return { izin: false, kitap: k.surum, neden: s[0], sorunlar: s };
  }
  await defterKural(env, "venom", `${kod} ${ne} kapıdan geçti (${bot === "kemal" ? `Kemal → ${KANAL_ADRESI}` : "Selin → site"})`, { kod, neden: `Patron'un yazılı emri: ${String(emir.metin).slice(0, 40)}`, kapi: k });
  return { izin: true, kitap: k.surum, neden: "Patron'un yazılı emri", sorunlar: [], an: simdi };
}
// Kanal paylaşımı denetimi (kural 109, 113, 114, 116, 117, 125). Kemal'in SÖYLEDİĞİNE değil, ortak depodaki KAYDA bakar:
// model gruptan mı geldi, alt yazı o kayıttan çıkan yazıyla aynı mı, KAMİL BU YAZIYI ONAYLADI MI, daha önce paylaşıldı mı, saat / sıra.
// Bu gece düzeni (geceModu) geçerliyken saat / günlük sayı / 60 dakika yerine 3 dakikalık ara aranır; süresi dolunca kural 116 aynen döner.
async function kanalDenetimi(env, g, kod, simdi) {
  const s = [], yazi = String(g.yazi || "");
  if (!/^\d{3,6}$/.test(kod || "")) return ["model kodu yok (kural 114)"];
  if (g.hedef !== KANAL_ADRESI) s.push(`hedef ${KANAL_ADRESI} değil (kural 113)`);
  if (g.kaynak !== "grup" && g.kaynak !== "pelin") s.push("kaynak fotoğraf grubu ya da Pelin'in onaylı çekimi değil (kural 114)");
  const kanal = await kvOku(env, "duzen:kanal", null), gece = geceModu(kanal, simdi) || ozelModu(kanal, simdi, kod); // özel liste: Patron'un seçtiği model hemen, kısa arayla
  const kilit = paylasimKilidi(kanal);
  if (!(kanal && kanal.acik === true)) s.push("kanal kapalı — Patron açmadı");
  if (kilit.dur) s.push("paylaşım durduruldu — Patron \"paylaşım başlasın\" demedi");
  const lint = kanalLint(yazi, { kod, cumleSart: true });
  if (!lint.ok) s.push(...lint.sorunlar.map((x) => `alt yazı: ${x} (kural 117)`));
  // düğmeler sıra sıra gelir: [["yazı → adres"], ["yazı → adres", "yazı → adres"], ["yazı → adres"]]
  const dugme = { inline_keyboard: (Array.isArray(g.dugmeler) ? g.dugmeler : []).map((sr) => [].concat(sr).map((x) => { const i = String(x).indexOf(" → "); return { text: i < 0 ? String(x) : String(x).slice(0, i), url: i < 0 ? "" : String(x).slice(i + 3) }; })) };
  const dd = dugmeDenetimi(dugme, { kod });
  if (!dd.ok) s.push(...dd.sorunlar.map((x) => `${x} (kural 125)`));
  const m = await yvOku(env, `yk:m:${kod}`, null), idx = (await yvOku(env, "yk:modeller", {})) || {}, kd = (await yvOku(env, "yk:durum", null)) || {};
  // Beklemedeki model çıkmaz; Patron'un önizlemede onayladığı Pelin çekimi (idx.pl) beklemeyi kaldırır.
  if (kod && kilit.beklet.has(kod) && !(idx[kod] && idx[kod].pl)) s.push("model beklemede — Patron seçmedi");
  // Kaynak "pelin" ise kayıt da öyle demeli: modelin medyası Patron'un önizlemede onayladığı çekim olmalı (kural 114).
  if (g.kaynak === "pelin" || (idx[kod] && idx[kod].pl)) {
    const po = (await yvOku(env, "yp:onaylar", {})) || {}, isler = Object.keys(po).filter((is) => isCoz(is).kod === kod && po[is].onizleme && po[is].onizleme.durum === "onay");
    if (!(idx[kod] && idx[kod].pl && isler.length && idx[kod].pl === isler.map((is) => `${is}:${po[is].onizleme.ozet}`).sort().join(","))) s.push("Pelin çekimi Patron'un önizlemede onayladığı çekim değil (kural 114)");
    else if (g.kaynak !== "pelin") s.push("modelin medyası Pelin çekimi ama kaynak öyle bildirilmedi (kural 114)");
  }
  if (!m || !(m.medya || []).length || !idx[kod]) s.push("model kaydı yok — fotoğraf grubundan gelmemiş (kural 114)");
  else {
    if (Number(g.medya) !== m.medya.length) s.push("medya sayısı kayıtla tutmuyor (kural 114)");
    if (!m.yazi || m.yazi !== yazi || modelYazisi(m) !== yazi) s.push("alt yazı gruptaki kayıttan çıkan yazıyla aynı değil (kural 117)");
    const kart = ((await yvOku(env, "yv:kartlar", {})) || {})[kod];
    if (!kart || kart.durum !== "onay" || kart.ozet !== yaziOzeti(yazi) || (kart.zaman || 0) < Math.max(idx[kod].g || 0, kilit.onayBasi)) s.push("Kamil bu yazıyı onaylamadı — onay kartı olmadan paylaşılmaz (kural 109)"); // onayBasi: durdurmadan önceki kart / onay geçersiz
    if (idx[kod].son) s.push("bu model daha önce paylaşıldı — aynı model iki kez çıkmaz (kural 116)");
  }
  const paylasimlar = Array.isArray(kd.paylasimlar) ? kd.paylasimlar : [], onaylar = (await yvOku(env, "yv:onaylar", [])) || [];
  const son = Math.max(0, ...paylasimlar.map((p) => p.zaman), ...onaylar.filter((o) => o.is === "kanal_paylasimi" && o.kod !== kod).map((o) => o.zaman));
  const z = paylasimZamani({ simdi, bugun: bugunNormal(paylasimlar, simdi), sonPaylasim: son, hedef: (kanal && kanal.hedef) || GUNLUK_HEDEF, gece });
  if (!z.izin) { if (!s.length) s.bekle = true; s.push(`${z.neden} (kural 116)`); } // başka eksik yoksa: sadece zamanı gelmemiş
  return s;
}

// Site girişi denetimi (kural 109, 118, 119). Selin'in SÖYLEDİĞİNE değil, ortak depodaki KAYDA bakar: model gruptan geldi mi,
// Kamil onayladı mı, kanala çıktı mı; site yazısını kayıttaki alt yazıdan KENDİSİ çıkarır ve Selin'in gönderdiğiyle karşılaştırır
// (aynı yazı; Telegram'a özel kısım, kumaş, fiyat, abartı, başka marka yok). g.duzeltme: kanalda sonradan düzeltilmiş yazı.
async function siteDenetimi(env, g, kod) {
  if (!/^\d{3,6}$/.test(kod || "")) return ["model kodu yok (kural 114)"];
  const m = await yvOku(env, `yk:m:${kod}`, null), idx = (await yvOku(env, "yk:modeller", {})) || {};
  if (!m || !(m.medya || []).length || !idx[kod]) return ["model kaydı yok — fotoğraf grubundan gelmemiş (kural 114)"];
  const s = [];
  if (!idx[kod].son) s.push("model kanala çıkmamış — siteye kanaldan sonra girer (kural 119)");
  const kart = ((await yvOku(env, "yv:kartlar", {})) || {})[kod];
  if (!kart || kart.durum !== "onay" || kart.ozet !== yaziOzeti(m.yazi || "")) s.push("Kamil bu modelin yazısını onaylamadı — onaysız model siteye girmez (kural 109)");
  if (g.duzeltme && !String(m.kanalYazi || "").trim()) s.push("kanalda düzeltilmiş yazı kayıtta yok (kural 119)");
  const kayit = siteKaydi(m, { yazi: g.duzeltme ? m.kanalYazi || m.yazi : m.yazi });
  s.push(...siteSorunlari(kayit).map((x) => `${x} (kural 117, 119)`));
  if (kayit && String(g.ozet || "") !== siteYaziOzeti(kayit)) s.push("site yazısı kayıttaki alt yazıdan çıkan yazıyla aynı değil (kural 119)");
  if (!(Number(g.foto) + Number(g.video) >= 1)) s.push("sitede gösterilecek fotoğraf ya da video yok (kural 119)");
  return s;
}

// =====================================================================================================================
// Telegram: dar kapı. Hedef sadece tanınan Patron hesapları.
// =====================================================================================================================
export async function tg(c, metod, govde = {}) {
  if (!TG_OKUMA.has(metod) && !TG_YAZMA.has(metod)) return { ok: false, description: `yeni düzen: ${metod} kapalı` };
  if (metod === "sendMessage" || metod === "sendChatAction") {
    if (!c.izinli.has(String(govde.chat_id))) { c.reddedilen.push(`${metod} → izinsiz hedef`); return { ok: false, description: "yeni düzen: hedef izinli değil (kural 101)" }; }
    if (metod === "sendMessage") { if (c.gonderim >= TUR_GONDERIM) return { ok: false, description: "bu turun gönderim sınırı doldu" }; c.gonderim++; }
  }
  if (metod === "editMessageReplyMarkup" && !c.izinli.has(String(govde.chat_id))) { c.reddedilen.push(`${metod} → izinsiz hedef`); return { ok: false, description: "yeni düzen: hedef izinli değil (kural 101)" }; }
  if (metod === "getChatMemberCount" && govde.chat_id !== KANAL_KULLANICI) return { ok: false, description: "yeni düzen: sadece yeni kanal okunur (kural 113)" };
  const anahtar = String(c.env.BOT_TOKEN || "").trim();
  try {
    const r = await fetch(`https://api.telegram.org/bot${anahtar}/${metod}`, { method: "POST", headers: { "content-type": "application/json" }, body: JSON.stringify(govde) });
    return await r.json().catch(() => ({ ok: false, description: `HTTP ${r.status}` }));
  } catch (e) { return { ok: false, description: String((e && e.message) || e).split(anahtar).join("***").slice(0, 120) }; }
}
const yaz = (c, chat, text, ek = {}) => tg(c, "sendMessage", { chat_id: chat, text: String(text).slice(0, 4000), link_preview_options: { is_disabled: true }, ...ek });
// Onay kartının medyası: Kemal'in ortak kayda bıraktığı fotoğraf / video Telegram'a dosya olarak yüklenir (botların dosya kimlikleri
// birbirinde geçmez). Sadece üç çağrı açıktır; hedef yine sadece tanınan hesaplardır. alanlar: Telegram alanları; dosyalar: [{ ad, tur, bayt }].
const TG_DOSYA = new Set(["sendPhoto", "sendVideo", "sendMediaGroup"]);
export async function tgDosya(c, metod, chat, alanlar, dosyalar = []) {
  if (!TG_DOSYA.has(metod)) return { ok: false, description: `yeni düzen: ${metod} kapalı` };
  if (!c.izinli.has(String(chat))) { c.reddedilen.push(`${metod} → izinsiz hedef`); return { ok: false, description: "yeni düzen: hedef izinli değil (kural 101)" }; }
  if (c.gonderim >= TUR_GONDERIM) return { ok: false, description: "bu turun gönderim sınırı doldu" };
  c.gonderim++;
  const anahtar = String(c.env.BOT_TOKEN || "").trim(), f = new FormData();
  f.append("chat_id", String(chat));
  for (const [k, v] of Object.entries(alanlar || {})) f.append(k, typeof v === "string" ? v : JSON.stringify(v));
  for (const d of dosyalar) f.append(d.ad, new Blob([d.bayt], { type: d.tur === "video" ? "video/mp4" : "image/jpeg" }), d.tur === "video" ? `${d.ad}.mp4` : `${d.ad}.jpg`);
  try {
    const r = await fetch(`https://api.telegram.org/bot${anahtar}/${metod}`, { method: "POST", body: f });
    return await r.json().catch(() => ({ ok: false, description: `HTTP ${r.status}` }));
  } catch (e) { return { ok: false, description: String((e && e.message) || e).split(anahtar).join("***").slice(0, 120) }; }
}
// Askı fotoğrafını Telegram'dan indirir (Pelin'in kaynağı). Yol sadece getFile'ın verdiği yoldur; anahtar hata yazısına girmez.
async function tgIndir(c, dosyaKimligi) {
  const f = await tg(c, "getFile", { file_id: dosyaKimligi });
  const yol = f.ok && f.result ? String(f.result.file_path || "") : "";
  if (!yol) return { ok: false, neden: f.description || "dosya yolu yok" };
  if (!/^[\w./-]{1,200}$/.test(yol) || yol.includes("..")) return { ok: false, neden: "dosya yolu beklenmedik" };
  if (Number(f.result.file_size) > KAYNAK_EN_COK_BAYT) return { ok: false, neden: "dosya çok büyük" };
  const anahtar = String(c.env.BOT_TOKEN || "").trim();
  try {
    const r = await fetch(`https://api.telegram.org/file/bot${anahtar}/${yol}`);
    if (!r.ok) return { ok: false, neden: `HTTP ${r.status}` };
    const bayt = await r.arrayBuffer();
    if (!bayt.byteLength || bayt.byteLength > KAYNAK_EN_COK_BAYT) return { ok: false, neden: "dosya boş ya da çok büyük" };
    return { ok: true, bayt };
  } catch (e) { return { ok: false, neden: String((e && e.message) || e).split(anahtar).join("***").slice(0, 120) }; }
}
async function yazUzun(c, chat, text) {
  const parcalar = [];
  let kalan = String(text || "").trim();
  while (kalan.length > 3800) { let i = kalan.lastIndexOf("\n", 3800); if (i < 1500) i = 3800; parcalar.push(kalan.slice(0, i)); kalan = kalan.slice(i).trim(); }
  if (kalan) parcalar.push(kalan);
  let son = { ok: false, description: "boş" };
  for (const p of parcalar.slice(0, 4)) son = await yaz(c, chat, p);
  return son;
}
const patronlar = (c) => (c.k.patron || []).map((p) => p.id);
const patronMu = (c, id) => patronlar(c).some((p) => String(p) === String(id));
const patronaYaz = async (c, text, ek = {}) => { let tamam = false; for (const p of patronlar(c)) { const r = await yaz(c, p, text, ek); tamam = tamam || Boolean(r.ok); } return tamam; };

// ---------- Patron hesabını tanıma (tek seferlik kod; en fazla 2 hesap) ----------
async function eslesmeDene(c, m) {
  if (c.eslesme === undefined) c.eslesme = await kvOku(c.env, "duzen:eslesme:venom", null);
  const e = c.eslesme;
  if (!e || !e.ozet || !(c.an() <= Number(e.bitis))) return false;
  if (!c.d.eslesme || c.d.eslesme.ozet !== e.ozet) c.d.eslesme = { ozet: e.ozet, yanlis: 0, kullanilan: 0 };
  const s = c.d.eslesme;
  if (s.kullanilan >= Math.min(PATRON_EN_FAZLA, Number(e.kalan) || PATRON_EN_FAZLA) || s.yanlis >= ESLESME_YANLIS || (c.k.patron || []).length >= PATRON_EN_FAZLA) return false;
  const rakam = String(m.text || "").replace(/\D/g, "");
  if (rakam.length < 8) return false;
  c.degisti = true;
  if ((await sha256(rakam)) !== e.ozet) { s.yanlis++; return false; }
  s.kullanilan++;
  c.k.patron = [...(c.k.patron || []), { id: m.from.id, ad: kisiAdi(m.from), zaman: c.an() }];
  c.kDegisti = true; c.izinli.add(String(m.from.id));
  await defterKural(c.env, "venom", "Patron hesabı eşleşme koduyla tanındı", { neden: "tek seferlik kod doğru", kapi: { kurallar: [101, 123], surum: c.kapi.surum } });
  await yaz(c, m.from.id, `Tanıdım — Patron hesabı kaydedildi.\n\nBen Venom (VOLONTE ROSE). Kemal'in her paylaşımı benden geçer; kurala uyanı kendim onaylarım. Bana buradan yazabilirsin.\nSabah ${String(RAPOR_SAATI).padStart(2, "0")}:00'da tek kısa rapor veririm.`);
  return true;
}

// =====================================================================================================================
// PARA (kural 74, 122)
// =====================================================================================================================
// Venom ve Kemal AYNI hesabı okur (butce.js). Bu gece düzeninde tavan o gecenin tavanıdır; "gun" harcamanın yazıldığı gündür.
async function harcamaOku(c) {
  const h = await butceDurumu(c.env, c.an(), c.kitap.metin);
  c.hesap = h.hesap;
  return { ...h, zaman: c.an() };
}
const DEVAM_DUGMESI = (gun) => ({ reply_markup: { inline_keyboard: [[{ text: "Bugün devam et", callback_data: `vy:devam:${gun}` }]] } });
const gunDurYazisi = (h, bekleyen = null) => (h.gece
  ? `Bu geceki yapay zekâ harcaması ${para(h.geceHarcanan)} — bu gecenin ${para(h.gece.tavanUsd)} tavanına gelindi. Yapay zekâ işini durdurdum.${bekleyen ? ` Alt yazısı bekleyen ${bekleyen} model SİLİNMEDİ, sırada bekliyor.` : ""} Onaylı modellerin paylaşımı sürüyor.\nDevam etmek senin kararın: düğmeye basarsan bu gece devam ederim.`
  : `Bugünkü toplam yapay zekâ harcaması ${para(h.gunToplam)} — günlük ${para(h.tavan)} sınırı geçildi (kural 122). Yapay zekâ işini durdurdum; paylaşım kapısı ve sabah raporu çalışıyor.${bekleyen ? ` Alt yazısı bekleyen ${bekleyen} model silinmedi, sırada bekliyor.` : ""}\nBugün devam etmem senin kararın: düğmeye basarsan bugün devam ederim, basmazsan gece yarısı kendiliğinden açılır.`);
const yaziBekleyenSayisi = async (env) => { const idx = (await yvOku(env, "yk:modeller", {})) || {}; return Object.keys(idx).filter((k) => !idx[k].y && !idx[k].son).length; };
// Yapay zekâ şu an kullanılabilir mi: { ok: true } ya da { ok: false, yazi, ek }
async function aiDurumu(c) {
  if (!claudeVar(c.env)) return { ok: false, sebep: "anahtar", yazi: "Yapay zekâ anahtarı bağlı değil; cevap yazamıyorum (kayda geçti)." };
  const h = (c.harcama = await harcamaOku(c)), v = h.botlar.venom, gun = h.gun;
  if (v.ay >= v.sinir) return { ok: false, sebep: "ay", yazi: `Bu ayın Venom bütçesi doldu: ${para(v.ay)} / ${para(v.sinir)} (kural 74). Yapay zekâ cevabı gelecek ay açılır; sınırı değiştirmek senin kararın. Paylaşım kapısı ve sabah raporu çalışıyor.` };
  if (h.tavan != null && h.gunToplam >= h.tavan && !(c.d.gunDur && c.d.gunDur.gun === gun && c.d.gunDur.izin)) return { ok: false, sebep: "gun", yazi: gunDurYazisi(h), ek: DEVAM_DUGMESI(gun) };
  return { ok: true };
}
// 10 dakikada bir: %80 uyarısı (kural 74) ve günlük tavan sorusu (kural 122). Her biri ayda / günde BİR kez yazılır.
async function harcamaBekcisi(c) {
  const an = c.an();
  if (c.d.harcamaBak && an - c.d.harcamaBak < 600 && an >= c.d.harcamaBak) return;
  c.d.harcamaBak = an; c.degisti = true;
  if (!patronlar(c).length) return;
  const h = (c.harcama = await harcamaOku(c)), ay = istGun(an).slice(0, 7), gun = h.gun;
  c.d.harcama = { venomAy: Math.round(h.botlar.venom.ay * 100) / 100, gun: Math.round(h.gunToplam * 100) / 100, zaman: an };
  const uyari = (c.d.uyari = c.d.uyari && c.d.uyari.ay === ay ? c.d.uyari : { ay });
  for (const b of ACIK_BOTLAR) {
    const x = h.botlar[b];
    if (!x.sinir || x.ay < x.sinir * UYARI_ORANI || uyari[b]) continue;
    const kapi = await isKapisi(c.env, "venom", "harcama_uyarisi", { simdi: an });
    if (!kapi.izin) break;
    const ad = b.charAt(0).toUpperCase() + b.slice(1);
    if (await patronaYaz(c, `${ad} bu ay bütçesinin %80'ine geldi: ${para(x.ay)} / ${para(x.sinir)} (kural 74).${x.ay >= x.sinir ? " Sınır doldu; yapay zekâ işi durdu." : ""}`)) {
      uyari[b] = an;
      await defterKural(c.env, "venom", `${ad} bütçe uyarısı Patron'a yazıldı (${para(x.ay)} / ${para(x.sinir)})`, { neden: "aylık sınırın %80'i geçildi", kapi: { kurallar: [74], surum: c.kapi.surum } });
    }
  }
  if (h.tavan != null && h.gunToplam >= h.tavan && !(c.d.gunDur && c.d.gunDur.gun === gun)) {
    const kapi = await isKapisi(c.env, "venom", "harcama_uyarisi", { simdi: an });
    if (kapi.izin && (await patronaYaz(c, gunDurYazisi(h, await yaziBekleyenSayisi(c.env)), DEVAM_DUGMESI(gun)))) {
      c.d.gunDur = { gun, soruldu: an, izin: false };
      await defterKural(c.env, "venom", `${h.gece ? "Bu gecenin" : "Günlük toplam"} harcama tavanı geçildi (${para(h.gunToplam)} / ${para(h.tavan)}): yapay zekâ işi durdu, Patron'a soruldu`, { neden: h.gece ? "gece tavanı" : "günlük tavan", kapi });
    }
  }
  // Yapay zekâ hesabının bakiyesi bitti (çağrı "bakiye yok" diye reddedildi): para kararıdır, Patron'a bir kez yazılır.
  const bk = await kvOku(c.env, "duzen:apiBakiye", null);
  if (bk && bk.zaman && !(Number(c.d.bakiyeUyari) >= bk.zaman)) {
    const kapi = await isKapisi(c.env, "venom", "harcama_uyarisi", { simdi: an });
    if (kapi.izin && (await patronaYaz(c, `Yapay zekâ hesabının bakiyesi bitti: ${bk.bot === "kemal" ? "Kemal'in fotoğraf okuması" : "benim cevabım"} reddedildi. Hesaba yükleme yapılmadan yeni alt yazı yazılamaz; alt yazısı bekleyen modeller silinmez, onaylı modellerin paylaşımı sürer. Yükleme para kararıdır: senin kararın.`))) {
      c.d.bakiyeUyari = bk.zaman;
      await defterKural(c.env, "venom", "Yapay zekâ hesabının bakiyesi bitti: Patron'a yazıldı", { neden: "para kararı Patron'undur", kapi });
    }
  }
}

// =====================================================================================================================
// BEYİN (Opus 5.5) — kitap + ders defteri + çalışma talimatı + eski hafıza (bilgi)
// =====================================================================================================================
export const CEKIRDEK = `Sen VENOM'sun: VOLONTE ROSE'un (kadın giyim, toptan) müdürüsün. Sadece Patron'la konuşursun, ona "Patron" dersin. Kısa, sade Türkçe yaz (Patron Rusça yazarsa Rusça). Düz yazı: etiket, yıldız, tablo yok. Liste sorusu dışında cevap en fazla 5 satır; sorulmayan konuyu ekleme; Patron'un sözünü tekrar etme.

YENİ DÜZEN (28 Aralık 2026): çalışan botlar sen, Kemal (kanal), Selin (site) ve — 29 Aralık'tan beri — Pelin ile Nora'dır (kural 103). Pelin askı fotoğrafından manken fotoğrafı ve video hazırlar, Nora senaryosunu yazar; kendi botları yoktur, senin üzerinden çalışırlar ve kartlarını Patron'a sen götürürsün. Patron'un onayı olmadan hiçbir üretim yapılmaz. Sami 29 Aralık akşamından beri SADECE stok okur (kural 103): kendi botu yoktur, VOLONTE mağazasının Vegawin verisini salt-okunur okur ve stok listesini sana verir; kimseye mesaj atmaz, Vegawin'e hiçbir şey yazmaz. Mağaza bilgisayarı stoğu köprü kapısından gönderir (29 Aralık akşamı açıldı: sadece VOLONTE stoğu; Black Rose, para kayıtları, eksik listesi, repete ve SOLD OUT kapalı). Stok sorulursa stok kaydını oku ve sayıları kayıttan aynen al; veri 2 saatten eskiyse cevabın "ESKİ VERİ" ve tarihle başlasın, kesin stok gibi yazma. Aşağıdaki KİTAP tek kural kaynağıdır; ANA İLKE: her şey senden geçer, önce kendin çözersin, Patron'a sadece çözülmüş hali ya da gerçek karar gider.

1) ÖNCE KİTABA BAK: her soruda ve emirde önce KİTAP'ta ilgili kuralı bul ve cevabında dayandığın kural numarasını yaz (örnek: "kural 116"). Kitapta ve kayıtlarda cevabı olmayan konuda uydurma: cevabın tam şu sözle başlasın: "Kitapta yok, Patron'a soruyorum:" — ardından tek soru yaz (kural 110).
2) HAFIZADAN SÖYLEME (kural 11): sayı, durum, "yapıldı" sadece bu turda okuduğun kayıttan gelir. Kayıt boşsa tek satır sebep yaz; göremediğine "yok" deme, "göremiyorum" de.
3) KAPALI İŞ: kitabın İŞ TABLOSU'nda KAPALI yazan ya da tabloda hiç olmayan işi yapma, yaptırma; hangi kuraldan kapalı olduğunu tek satırla söyle. SOLD OUT, silme ve stoğa bağlı yazı hiçbir botta yok (kural 104); Sami'nin stok okuması bunu açmaz. Kapalı işi açmak kural değişikliğidir: Patron'un gerçek kararıdır.
4) YENİ KALICI TALİMAT: Patron kalıcı talimat ya da kural verirse önce KİTAP ve DERS DEFTERİ ile çelişiyor mu bak. Çelişiyorsa uygulama ve kaydetme; tam şu kalıpla sor: "Çelişki var: eski kural N (kitapta: …) / yeni talimat: … Hangisi geçerli?" (kural 111). Çelişmiyorsa kural önerisi olarak kaydet ve bunu söyle: kitaba kural sadece Patron'un sözüyle yazılır, sen kitaba kural ekleyemezsin (kural 105).
5) NOT: Patron bilgi ya da hatırlatma verirse not olarak kaydet.
6) İZİN SORMA (kural 8): rutin iş için "…yapayım mı?" diye sorma. Patron'a soru sadece gerçek kararda (para, silme, fabrika siparişi, kural değişikliği) ya da kitapta olmayan konuda gider.
7) SORUN (kural 110): sorun görürsen önce kitaba ve deftere bak, kendin çöz. Çözemezsen Patron'a tek mesaj, üç satır: "Sorun: …", "Ne denedim: …", "Önerim: …".
8) KAMİL (kural 109, 112): Kamil'le ilgili sorular Kamil'e gider, Patron'a değil; kodsuz ya da rengi okunamayan fotoğrafı Kemal grupta Kamil'e sorar. Paylaşım onayı Patron'a GELMEZ: her modelin düğmeli onay kartını sen Kamil'e götürürsün, Kamil "Onay" deyince Kemal kanala paylaşır. Patron'dan paylaşım onayı isteme.
9) İç ad yazma (araç adı, kayıt adı). Başka marka adı yazma (kural 102). Yapmadığın işe "yaptım" deme; yapamıyorsan tek satır sebep yaz.
10) HAFIZA: aşağıdaki ESKİ HAFIZA eski düzenden kalan BİLGİDİR, kural değildir. Kitapla çelişen yeri geçersizdir. Eski düzenin kapalı işlerini (iki mağaza, fabrika, repete, eksik listesi, mutabakat) açıkmış gibi anlatma; sorulursa kapalı olduğunu ve kuralını söyle.`;

export const ARACLAR = [
  { name: "defter_oku", description: "Tek defteri okur: botların yaptığı işler (ne yaptı, neden, hangi kural). Bir işin yapılıp yapılmadığını, ne zaman ve neden yapıldığını buradan oku.", input_schema: { type: "object", properties: { saat: { type: "integer", description: "Kaç saat geriye bakılsın (varsayılan 24, en fazla 168)" }, bot: { type: "string", enum: ["venom", "kemal", "selin", "pelin", "nora", "sami"], description: "Sadece bu botun satırları" } } } },
  { name: "kemal_durum", description: "Kemal'in şu anki durumu: çalışıyor mu, fotoğraf grubu bağlı mı, hazır modeller ve hangileri kanala çıktı, kanal açık mı, bugün ve dün kaç paylaşım oldu, hata var mı.", input_schema: { type: "object", properties: {} } },
  { name: "pelin_durum", description: "Pelin'in (ve Nora'nın) şu anki durumu: çalışıyor mu, fal.ai ve Higgsfield bağlantısı, bakiye okunabiliyor mu, onaylı manken yüzleri hazır mı, üretim açık mı; hangi modelin askı fotoğrafı geldi (ön / arka / detay); Patron'un onayladığı kararlar ve mağazaya gönderilecek askı fotoğrafı rehberi.", input_schema: { type: "object", properties: {} } },
  { name: "stok_listesi", description: "Sami'nin stok kaydı (sadece VOLONTE mağazası, salt-okunur): mağaza bilgisayarından son verinin tarihi (eskiyse ESKİ VERİ), stoğu olan model ve toplam adet, her model için kod | renkler | bedenler | adet, Celal'in modelleri ayrı, aynı kodla iki kartı olanlar işaretli. Stokla ilgili her soruda bunu oku; sayıyı hafızadan söyleme.", input_schema: { type: "object", properties: { kod: { type: "string", description: "Sadece bu modelin stoğu (boşsa bütün liste)" } } } },
  { name: "sorunlar", description: "Botların bildirdiği açık sorunlar ve senin onlar için verdiğin kararlar.", input_schema: { type: "object", properties: {} } },
  { name: "harcama", description: "Yapay zekâ harcaması: bot bot bugün ve bu ay, aylık sınırlar, günlük toplam tavan.", input_schema: { type: "object", properties: {} } },
  { name: "kanal_abone", description: "Yeni kanalın (t.me/volonte_official) şu anki abone sayısı.", input_schema: { type: "object", properties: {} } },
  { name: "not_kaydet", description: "Patron'un verdiği bilgiyi ya da hatırlatmayı not olarak kaydeder (kural değildir).", input_schema: { type: "object", properties: { metin: { type: "string" } }, required: ["metin"] } },
  { name: "kural_onerisi", description: "Patron'un yeni kalıcı talimatını, kitaba yazılmak üzere kural önerisi olarak kaydeder. Sadece Patron bu konuşmada açıkça kalıcı talimat verdiyse ve kitapla çelişmiyorsa kullan.", input_schema: { type: "object", properties: { metin: { type: "string", description: "Kuralın tek cümlelik metni, Patron'un sözüyle" } }, required: ["metin"] } },
  { name: "sorun_sonucu", description: "Sadece sorun bildirimi incelenirken kullanılır: incelemenin sonucunu bildirir.", input_schema: { type: "object", properties: { karar: { type: "string", enum: ["cozuldu", "patrona"] }, ozet: { type: "string", description: "Tek satır: ne buldun" }, mesaj: { type: "string", description: "karar=patrona ise Patron'a gidecek tek mesaj: Sorun / Ne denedim / Önerim" } }, required: ["karar", "ozet"] } },
];
export const IZIN_SORUSU = /(?<![\p{L}])[\p{L}]{2,}(?:ey[iı]m|ay[ıi]m|eyim|ayım|yeyim|yayım) m[ıi]\s*\?|ister misin(?:iz)?\s*\?|istersen[^.\n?]*\?/iu;
const YAPTIM_IDDIASI = /(?<![\p{L}])(olu[şs]turdum|g[öo]nderdim|ilettim|yapt[ıi]m|d[üu]zelttim|sildim|s[ıi]raya ald[ıi]m|a[çc]t[ıi]m|kaydettim|hallettim|payla[şs]t[ıi]m)(?![\p{L}])/iu;
const KITAPTA_YOK = /^\s*Kitapta yok/i, CELISKI = /Çelişki var/i;
// Telegram düz yazı: kalın işareti, başlık işareti ve tablo yok
export function temizle(metin) {
  const cikti = [];
  let baslik = null, n = 0;
  for (const s of String(metin || "").replace(/^\s*Anlad[ıi]m\s*[:,][^\n]*\n+/i, "").split("\n")) {
    if (/^\s*\|.*\|\s*$/.test(s)) {
      const h = s.trim().replace(/^\||\|$/g, "").split("|").map((x) => x.trim());
      if (h.every((x) => /^:?-{2,}:?$/.test(x))) continue;
      if (!baslik) { baslik = h; continue; }
      n++; cikti.push(`${n}. ${h.map((x, i) => (baslik[i] && i ? `${baslik[i]}: ${x}` : x)).filter((x) => x && !/:\s*$/.test(x)).join(" · ")}`);
    } else { baslik = null; n = 0; cikti.push(s.replace(/\*\*([^*\n]+)\*\*/g, "$1").replace(/^#{1,6}\s+/, "")); }
  }
  return cikti.join("\n").trim();
}
async function eskiHafiza(env) {
  let h = "";
  try { h = (await env.KAYIT.get("venom:bot:hafiza")) || ""; } catch { h = ""; }
  const kararlar = (await kvOku(env, "venom:bot:kararlar", [])) || [], gunluk = (await kvOku(env, "venom:bot:gunluk", [])) || [];
  return [
    "ESKİ HAFIZA (eski düzenden kalan BİLGİ — kural DEĞİL; kitapla çelişen yeri geçersiz, kitap geçerli):",
    h || "(kayıt yok)",
    kararlar.length ? `PATRON'UN ESKİ KARARLARI (bilgi; kitapla çelişeni uygulama, "çelişki var" diye sor — kural 111):\n${kararlar.map((k) => `- ${tarihSaat(k.zaman || 0).slice(0, 10)}: ${k.metin}`).join("\n")}` : "",
    gunluk.length ? `NOTLAR (son ${Math.min(10, gunluk.length)}):\n${gunluk.slice(-10).map((g) => `- ${g.gun}: ${g.ozet}`).join("\n")}` : "",
  ].filter(Boolean).join("\n\n");
}
async function sistemMetni(c) {
  const an = c.an();
  return [
    { type: "text", text: CEKIRDEK },
    { type: "text", text: `KİTAP — tek kural kitabı (baskı ${c.kitap.surum}, ${c.kitap.kural} kural). Kurallar SADECE buradan okunur:\n\n${c.kitap.metin}\n\n${await derslerOku(c.env, an)}`, cache_control: { type: "ephemeral" } },
    { type: "text", text: await eskiHafiza(c.env), cache_control: { type: "ephemeral" } },
    { type: "text", text: `Şimdi: ${tarihSaat(an)} (İstanbul).` },
  ];
}

// ---------- beynin okuduğu kayıtlar ----------
async function kemalDurumYazisi(c) {
  const env = c.env, an = c.an();
  const n = await kvOku(env, "yk:nabiz", null), idx = (await yvOku(env, "yk:modeller", {})) || {}, kd = (await yvOku(env, "yk:durum", null)) || {}, kanal = await kvOku(env, "duzen:kanal", null);
  const kodlar = Object.keys(idx).sort((a, b) => idx[a].geldi - idx[b].geldi), p = Array.isArray(kd.paylasimlar) ? kd.paylasimlar : [];
  const gunP = (g) => p.filter((x) => istGun(x.zaman) === g), kartlar = (await yvOku(env, "yv:kartlar", {})) || {};
  const bugun = gunP(istGun(an)), dun = gunP(istGun(an - 86400));
  return [
    n ? `Kemal: ${n.durum} (son nabız ${Math.max(0, Math.round((an - n.zaman) / 60))} dk önce${an - n.zaman > 1200 ? " — NABIZ ESKİ, çalışmıyor olabilir" : ""}) · kitap ${n.kitap || "?"}` : "Kemal: nabız kaydı yok (çalışmıyor olabilir)",
    n ? `Fotoğraf grubu: ${n.grup ? `"${n.grup}"${n.yonetici ? "" : " — Kemal yönetici DEĞİL, fotoğrafları göremez"}` : "bağlı değil"} · tanınan Patron hesabı: ${n.patron || 0}` : "",
    `Model: ${kodlar.length} (kanala çıkmış: ${kodlar.filter((k) => idx[k].son).length})${kodlar.length ? ` — ${kodlar.slice(-40).map((k) => `${k}${idx[k].son ? ` ✓${tarihSaat(idx[k].son).slice(5)}` : !idx[k].y ? (idx[k].soru ? " rengi Kamil'e soruldu" : " alt yazı bekliyor") : kartDurumu(kartlar[k], idx[k].y, idx[k].g || 0)}`).join(", ")}` : ""}`,
    n ? `Cevap beklenen (kodu / bedeni eksik) fotoğraf: ${n.bekleyen || 0}` : "",
    `Kanal: ${kanal && kanal.acik === true ? (geceModu(kanal, an) ? `AÇIK — bu gece düzeni (Patron'un tek gecelik talimatı): 3 dakikada bir, sessiz; ${tarihSaat(geceModu(kanal, an).bitis)}'da kural 116'ya döner` : `AÇIK (günlük hedef ${(kanal && kanal.hedef) || GUNLUK_HEDEF})`) : "KAPALI (Patron açmadı)"} · düğmeler: sipariş, fiyat, site, WhatsApp kanalı (kural 125)`,
    `Bugün paylaşılan: ${bugun.length}${bugun.length ? ` (${bugun.map((x) => `${x.kod} ${kisaSaat(x.zaman)}`).join(", ")})` : ""} · dün: ${dun.length}${dun.length ? ` (${dun.map((x) => x.kod).join(", ")})` : ""}`,
    n && n.hata ? `Kemal'in son hatası: ${n.hata}` : "", n && n.bekleme ? `Kemal bekliyor: ${n.bekleme}` : "",
  ].filter(Boolean).join("\n");
}
// Pelin'in kendi botu yoktur: durumunu ortak kayda yazar, Venom buradan okur (Patron, 29 Aralık gece — kural 103).
async function pelinDurumYazisi(c) {
  const an = c.an(), n = await kvOku(c.env, "yp:nabiz", null), b = await kvOku(c.env, "yp:baglanti", null), m = (b && b.manken) || {};
  const aski = kaynakOzeti((await yvOku(c.env, "yp:isler", {})) || {});
  const yuz = (x, ad) => `${ad}: ${x && x.hazir ? "hazır" : `HAZIR DEĞİL${x && x.neden ? ` (${x.neden})` : ""}`}`;
  return [
    n ? `Pelin: ${n.durum}${n.neden ? ` — ${n.neden}` : ""} (son nabız ${Math.max(0, Math.round((an - n.zaman) / 60))} dk önce${an - n.zaman > 1200 ? " — NABIZ ESKİ, çalışmıyor olabilir" : ""}) · kitap ${n.kitap || "?"} · kendi botu yok, kartlarını Venom götürür` : "Pelin: nabız kaydı yok (çalışmıyor olabilir)",
    b ? `Bağlantı (${tarihSaat(b.zaman)}; sadece okundu, 0 $): fal.ai ${b.fal.durum}${b.fal.bakiye && b.fal.bakiye.okundu ? `, bakiye ${para(b.fal.bakiye.deger)}` : ", bakiyesi buradan okunamıyor (panelden bakılır)"} · Higgsfield ${b.higgsfield.durum}, bakiyesi buradan okunamıyor (panelden bakılır)` : "Bağlantı: henüz kontrol edilmedi",
    b ? `Onaylı manken yüzleri — ${yuz(m.buyuk, "büyük beden")} · ${yuz(m.kucuk, "küçük seri")}` : "",
    aski.length ? `Askı fotoğrafı gelen modeller (bana özelden, yazısında kod + açı ile gönderilir; yapay zekâsız alırım): ${aski.join(", ")}` : "Askı fotoğrafı gelen model yok (bana özelden, yazısında kod + açı ile gönderilir: \"5079 ön\").",
    "Üretim: Patron'un onayı olmadan yok (kural 103); hata olursa kendiliğinden tekrar denenmez (kural 67).",
    `Patron'un onayladığı kararlar:\n${KARARLAR.map((x) => `- ${x}`).join("\n")}`,
    `Mağazaya gönderilecek rehber:\n${ASKI_REHBERI}`,
  ].filter(Boolean).join("\n");
}
// Sami'nin kendi botu yoktur: stok listesini ortak kayda yazar, Venom buradan okur (Patron, 29 Aralık akşam — kural 103).
// Yazı Sami'nin kaydından AYNEN gelir (sayılar yapay zekâdan geçmez); veri eskiyse ilk satır "ESKİ VERİ"dir.
async function samiStokYazisi(c, kod = null) {
  const an = c.an(), n = await kvOku(c.env, SAMI_NABIZ, null), l = await kvOku(c.env, STOK_KAYDI, null);
  const durum = !n ? "Sami: nabız kaydı yok (çalışmıyor olabilir)." : an - n.zaman > 3600 ? `Sami: son nabız ${Math.round((an - n.zaman) / 60)} dk önce — NABIZ ESKİ, çalışmıyor olabilir.` : n.durum !== "çalışıyor" ? `Sami: ${n.durum}${n.neden ? ` — ${n.neden}` : ""}${n.hata ? ` — ${n.hata}` : ""}` : "";
  return [durum, stokYazisi(l, { kod, simdi: an })].filter(Boolean).join("\n"); // verinin yaşı (2 saatten eskiyse "ESKİ VERİ") şu ana göre
}
// MAĞAZA KÖPRÜSÜ HABERLERİ (Patron, 29 Aralık 2026 akşam). Yapay zekâ yok (0 $); sayılar Sami'nin kaydından aynen gelir.
//  (1) Köprü kapısı açıldıktan sonra ilk canlı veri gelince Patron'a TEK mesaj: "Canlı stok geldi: tarih-saat, X model, Y adet".
//  (2) Mağaza açıkken (hafta içi 09–20) bilgisayardan 2 saattir veri yoksa günde en fazla BİR kez haber verilir.
// Kapının reddettiği gönderim varsa (bozuk / yarım veri eski kaydın üstüne yazılmaz) sebep aynı tek mesajda söylenir.
// STOK KARTI DÖKÜMÜ (Patron, 29 Aralık 2026 akşam): "Venom bana tek kısa mesaj atsın: kaç stok kartı, hangi firmalar, firma başına model ve
// adet, kaç modelin fotoğrafı hazır, kaçının değil." Yapay zekâ yok (0 $). Kart ve firma sayıları Sami'nin kaydından AYNEN gelir; fotoğraf
// sayımı oturumda (yapay zekâsız) yapılıp "yv:dokumIstek" kaydına yazılır. Her istek (kimlik) için TEK mesaj. Toplamlar tutmuyorsa fark yazılır.
export const DOKUM_ISTEK = "yv:dokumIstek";
async function kartDokumHaberi(c) {
  const an = c.an();
  if (c.d.dokumBak && an - c.d.dokumBak < 60 && an >= c.d.dokumBak) return;
  c.d.dokumBak = an; c.degisti = true;
  if (!patronlar(c).length) return;
  const istek = await kvOku(c.env, DOKUM_ISTEK, null);
  if (!istek || !istek.kimlik || c.d.dokum === String(istek.kimlik)) return;
  const l = await kvOku(c.env, STOK_KAYDI, null);
  if (!l || !l.kart || !Array.isArray(l.firmalar)) return; // Sami'nin kart dökümü henüz yok: beklenir
  const kapi = await isKapisi(c.env, "venom", "sorun_arastirma", { simdi: an });
  if (kapi.izin && (await patronaYaz(c, kartDokumYazisi(l, istek, an)))) {
    c.d.dokum = String(istek.kimlik);
    try { await c.env.KAYIT.put(DOKUM_ISTEK, JSON.stringify({ ...istek, gonderildi: an })); } catch { /* makbuz yazılamadıysa mesaj yine tek kalır: kimlik kayıtta */ }
    await defterKural(c.env, "venom", `Stok kartı dökümü Patron'a yazıldı (${stokSayisi(l.kart.toplam)} kart, ${stokSayisi(l.model)} model, ${stokSayisi(l.adet)} adet)`, { neden: "Patron: stok kartı dökümü tek kısa mesaj; sayılar Sami'nin kaydından", kapi });
  }
}
// FİRMA FİRMA STOK RAPORU (Patron, 29 Aralık 2026 akşam): mağazadan firma alanlı ilk yeni veri gelince Venom raporu KENDİLİĞİNDEN gönderir —
// önce tek özet, sonra malı olan her firmaya ayrı mesaj (sadece kod ve adet), en sonda firması yazmayanlar. İstek kaydı başına BİR kez;
// her gün kendiliğinden gelmez (sonrası: Patron "firma raporu" / "<firma> raporu" yazınca). Toplam tutmuyorsa ya da alan doğrulanmadıysa
// GÖNDERİLMEZ. İstekteki son saate kadar gidemediyse sebebi TEK satır yazılır; veri gelince rapor yine gider. Sadece Patron'a; yapay zekâ yok (0 $).
export const FIRMA_ISTEK = "yv:firmaIstek"; // { kimlik, zaman, sonSaat }
async function firmaRaporHaberi(c) {
  const an = c.an();
  if (c.d.firmaBak && an - c.d.firmaBak < 60 && an >= c.d.firmaBak) return;
  c.d.firmaBak = an; c.degisti = true;
  if (!patronlar(c).length) return;
  const istek = await kvOku(c.env, FIRMA_ISTEK, null), kim = istek && istek.kimlik ? String(istek.kimlik) : "";
  if (!kim || c.d.firmaRapor === kim) return;
  const l = await kvOku(c.env, STOK_KAYDI, null), son = l && l.veri ? Number(l.veri.son) || 0 : 0, bas = Number(istek.zaman) || 0;
  const yeniVeri = son > bas, h = l && l.firma ? firmaHazirMi(l.firma) : { hazir: false, neden: "Sami'nin kaydında firma raporu henüz yok" };
  const kapi = await isKapisi(c.env, "venom", "sorun_arastirma", { simdi: an });
  if (!kapi.izin) return;
  if (yeniVeri && h.hazir) {
    const mesajlar = firmaMesajlari(l.firma, son), sira = c.d.firmaSira && c.d.firmaSira.kim === kim ? c.d.firmaSira : (c.d.firmaSira = { kim, n: 0 });
    while (sira.n < mesajlar.length) { // yarıda kalırsa sonraki turda kaldığı mesajdan sürer: aynı mesaj iki kez gitmez
      let tamam = false;
      for (const p of patronlar(c)) { const r = await yazUzun(c, p, mesajlar[sira.n]); tamam = Boolean(r && r.ok) || tamam; }
      if (!tamam) return;
      sira.n += 1;
    }
    c.d.firmaRapor = kim; c.d.firmaSira = null;
    try { await c.env.KAYIT.put(FIRMA_ISTEK, JSON.stringify({ ...istek, gonderildi: an, mesaj: mesajlar.length, veri: son })); } catch { /* makbuz yazılamadıysa rapor yine tek kalır: kimlik kayıtta */ }
    await defterKural(c.env, "venom", `Firma firma stok raporu Patron'a yazıldı (${stokSayisi(l.firma.firmalar.length)} firma, ${stokSayisi(l.firma.toplam.model)} model, ${stokSayisi(l.firma.toplam.adet)} adet; ${mesajlar.length} mesaj)`, { neden: "Patron: firma alanlı ilk yeni veri gelince rapor kendiliğinden; sayılar Sami'nin kaydından", kapi });
    return;
  }
  if (Number(istek.sonSaat) > 0 && an >= Number(istek.sonSaat) && c.d.firmaGec !== kim) {
    const neden = !yeniVeri ? `mağaza bilgisayarından ${stokTarihi(bas).slice(11)}'den beri veri gelmedi (son veri ${son ? stokTarihi(son) : "yok"}) — bilgisayar açılmamış, Windows oturumu açılmamış ya da internet yok` : h.neden;
    if (await patronaYaz(c, `Firma raporu henüz gönderilemedi: ${neden}. Veri gelince kendiliğinden gönderirim.`)) {
      c.d.firmaGec = kim;
      try { await c.env.KAYIT.put(FIRMA_ISTEK, JSON.stringify({ ...istek, gecikme: an, neden: String(neden).slice(0, 300) })); } catch { /* makbuz */ }
      await defterKural(c.env, "venom", `Firma raporu süresinde gidemedi, sebebi Patron'a tek satır yazıldı: ${String(neden).slice(0, 160)}`, { neden: "Patron: 20:30'a kadar veri gelmezse sebebi tek satır", kapi });
    }
  }
}
const MAGAZA_REDDI = /veri|kart|biçim|adet|ürün|stoğun|kod|ikinci anahtar|eski anahtar/;
async function stokHaberi(c) {
  const an = c.an(), ara = c.d.canliStok ? 600 : 60;
  if (c.d.stokBak && an - c.d.stokBak < ara && an >= c.d.stokBak) return;
  c.d.stokBak = an; c.degisti = true;
  if (!patronlar(c).length) return;
  const l = await kvOku(c.env, STOK_KAYDI, null), son = l && l.veri ? Number(l.veri.son) || 0 : 0;
  if (!c.d.canliStok) {
    // Sami'nin okuması son gönderimden en az yarım dakika sonra olmalı (ilk eşitleme birkaç parça gelir; yarısı okunmuş liste yazılmaz)
    if (son >= CANLI_BASI && (Number(l.zaman) - son >= 30 || an - son >= 900)) {
      const kapi = await isKapisi(c.env, "venom", "sorun_arastirma", { simdi: an });
      if (kapi.izin && (await patronaYaz(c, `Canlı stok geldi: ${stokTarihi(son)}, ${stokSayisi(l.model)} model, ${stokSayisi(l.adet)} adet`))) {
        c.d.canliStok = { zaman: an, son };
        await defterKural(c.env, "venom", `İlk canlı stok Patron'a yazıldı (${stokTarihi(son)}, ${stokSayisi(l.model)} model, ${stokSayisi(l.adet)} adet)`, { neden: "Patron: mağazadan veri gelince tek mesaj; sayılar Sami'nin kaydından", kapi });
      }
      return;
    }
    if (an < CANLI_BASI + 86400) return; // ilk gün: canlı veri beklenirken "veri gelmiyor" haberi yazılmaz
  }
  const gun = istGun(an);
  if (c.d.stokSessiz === gun || bugunSessizlik(son, an) <= STOK_ESKI_SN) return;
  const kd = await kvOku(c.env, KAPI_KV, null), redler = Object.entries((kd && kd.red) || {}).filter(([ad, x]) => MAGAZA_REDDI.test(ad) && an - (x.son || 0) < STOK_ESKI_SN).sort((a, b) => b[1].son - a[1].son);
  const kapi = await isKapisi(c.env, "venom", "sorun_arastirma", { simdi: an });
  if (!kapi.izin) return;
  const sonYazi = son ? `Son geçerli veri: ${stokTarihi(son)}.` : "Bugüne kadar hiç veri gelmedi.";
  const yazi = redler.length
    ? `Mağaza bilgisayarı stok gönderiyor ama kayda alınmıyor: ${redler[0][0]}. Eski kayıt duruyor, üstüne yazılmadı. ${sonYazi} Stok listesi "ESKİ VERİ" olarak görünür.`
    : `Mağaza bilgisayarından 2 saattir stok verisi gelmiyor. ${sonYazi} Bilgisayar kapalı ya da uykuda olabilir; açılınca kendiliğinden devam eder. O zamana kadar stok listesi "ESKİ VERİ" olarak görünür.`;
  if (await patronaYaz(c, yazi)) {
    c.d.stokSessiz = gun;
    await defterKural(c.env, "venom", redler.length ? `Mağaza verisi kayda alınmıyor (${redler[0][0]}): Patron'a yazıldı` : "Mağaza bilgisayarından 2 saattir veri yok: Patron'a yazıldı", { neden: "Patron: bilgisayar kapanırsa günde en fazla bir kez haber", kapi });
  }
}
export const STOK_SORUSU = /^\s*(?:sami\s+)?(?:stok|stok\s+listesi|stok\s+raporu|сток|остатки)\s*[?.!]*\s*$/iu;
const kartDurumu = (k, ozet, g = 0) => (!k || k.ozet !== ozet || (k.zaman || 0) < g ? " onay kartı hazırlanıyor" : k.durum === "onay" ? " Kamil onayladı, sırada" : k.durum === "red" ? " Kamil \"paylaşma\" dedi" : k.durum === "yeni" ? ` Kamil "yeni yazı" dedi (${k.yeni || 1}. kez), Kemal yazıyor` : k.durum === "durdu" ? ` denetimde durdu (${k.neden || "-"})` : " Kamil'in onayını bekliyor");
const sorunYazisi = (l) => (l.length ? l.slice(-25).map((s) => `- ${tarihSaat(s.zaman).slice(5)} ${s.bot}: ${s.konu}${s.durum === "yeni" ? " [incelenmedi]" : s.durum === "cozuldu" ? ` [kapandı: ${s.sonuc || "-"}]` : s.durum === "patrona" ? " [Patron'a yazıldı]" : ` [bekliyor${s.sonuc ? `: ${s.sonuc}` : ""}]`}`).join("\n") : "Kayıtlı sorun yok.");
const acikSorunlar = (l) => (l || []).filter((s) => s.durum !== "cozuldu");
async function aracCalistir(c, ad, g, ek = {}) {
  const env = c.env, an = c.an();
  if (ad === "defter_oku") {
    const saat = Math.max(1, Math.min(168, Math.floor(Number(g.saat) || 24))), bot = CALISAN_BOTLAR.includes(g.bot) ? g.bot : null;
    const l = await depoIste(env, "/isd-oku", { basla: Math.max(YENI_DUZEN_BASI, an - saat * 3600), bitis: an + 60, ...(bot ? { bot } : {}) });
    const satirlar = (Array.isArray(l) ? l : []).filter((r) => CALISAN_BOTLAR.includes(r.bot) && r.zaman >= YENI_DUZEN_BASI);
    return satirlar.length ? `Defter — son ${saat} saat${bot ? `, ${bot}` : ""} (${satirlar.length} satır${satirlar.length > 80 ? ", son 80'i" : ""}):\n${satirlar.slice(-80).map((r) => `${tarihSaat(r.zaman).slice(5)} ${r.bot}: ${r.ozet}`).join("\n")}` : `Defterde son ${saat} saatte${bot ? ` ${bot} için` : ""} satır yok.`;
  }
  if (ad === "kemal_durum") return kemalDurumYazisi(c);
  if (ad === "pelin_durum") return pelinDurumYazisi(c);
  if (ad === "stok_listesi") return samiStokYazisi(c, g.kod ? String(g.kod).slice(0, 12) : null);
  if (ad === "sorunlar") return sorunYazisi((await yvOku(env, "yv:sorunlar", [])) || []);
  if (ad === "harcama") {
    const h = await harcamaOku(c);
    return [...ACIK_BOTLAR.map((b) => `${b}: bugün ${para(h.botlar[b].gun)} · bu ay ${para(h.botlar[b].ay)} / sınır ${para(h.botlar[b].sinir)} (kural 74)`), h.gece ? `Bu gece düzeni (Patron'un tek gecelik talimatı, ${tarihSaat(h.gece.bitis)}'da kendiliğinden biter): bu gecenin harcaması ${para(h.geceHarcanan)} / tavan ${para(h.gece.tavanUsd)}` : `Üç botun bugünkü toplamı: ${para(h.gunToplam)}${h.tavan != null ? ` / günlük tavan ${para(h.tavan)} (kural 122)` : ""}`].join("\n");
  }
  if (ad === "kanal_abone") { const r = await tg(c, "getChatMemberCount", { chat_id: KANAL_KULLANICI }); return r.ok ? `Kanal abonesi: ${r.result}` : `Abone sayısı okunamadı: ${r.description}`; }
  if (ad === "not_kaydet") {
    const metin = String(g.metin || "").trim().slice(0, 500);
    if (!metin) return "Not boş; kaydedilmedi.";
    if (ek.kuru) return "(DENEME) not kaydedilmedi.";
    const l = (await kvOku(env, "venom:bot:gunluk", [])) || [];
    await env.KAYIT.put("venom:bot:gunluk", JSON.stringify([...l, { gun: istGun(an), ozet: metin }].slice(-60)));
    return "Not kaydedildi.";
  }
  if (ad === "kural_onerisi") {
    const metin = String(g.metin || "").trim().slice(0, 600);
    if (!metin) return "Öneri boş; kaydedilmedi.";
    const k = await isKurali(env, "venom", "kural_onerisi", an);
    if (!k.izin) return `Kaydedilmedi: ${k.neden}.`;
    if (ek.inceleme || ek.kuru) return "Kaydedilmedi: kural önerisi sadece Patron'un kendi mesajıyla kaydedilir.";
    const l = (await kvOku(env, "venom:kuralOnerileri", [])) || [];
    await env.KAYIT.put("venom:kuralOnerileri", JSON.stringify([...l, { zaman: an, metin, durum: "bekliyor" }].slice(-60)));
    await defterKural(env, "venom", "Patron'un yeni talimatı kural önerisi olarak kaydedildi (kitaba yazılmadı)", { neden: "kitaba kural sadece Patron'un sözüyle yazılır", kapi: k });
    return "Kural önerisi kaydedildi. Kitaba HENÜZ yazılmadı: kitaba Claude Code, Patron'un sözüyle yazar. Patron'a aynen böyle söyle.";
  }
  if (ad === "sorun_sonucu") {
    if (!ek.inceleme) return "Bu kayıt sadece sorun bildirimi incelenirken kullanılır.";
    ek.inceleme.karar = g.karar === "patrona" ? "patrona" : "cozuldu"; ek.inceleme.ozet = String(g.ozet || "").slice(0, 300); ek.inceleme.mesaj = String(g.mesaj || "").slice(0, 1500);
    return "Sonuç alındı.";
  }
  return "Böyle bir kayıt yok.";
}
// Dönüş: { metin, arac (okunan kayıt sayısı), usd }
async function beyin(c, mesajlar, ek = {}) {
  const env = c.env, client = claudeIstemci(env, { maxRetries: 1, timeout: 55_000 });
  const sistem = await sistemMetni(c), msg = mesajlar.slice();
  while (msg.length && msg[0].role !== "user") msg.shift();
  let cevap = "", arac = 0, usd = 0, izinNudge = false, yaptimNudge = false;
  const bas = Date.now();
  for (let tur = 0; tur < 6; tur++) {
    const r = await claudeTur(client, { model: MODEL, max_tokens: 6000, system: sistem, tools: ARACLAR, output_config: { effort: "medium" }, messages: msg });
    usd += maliyetUsd(MODEL, r.usage);
    await harcamaEkle(env, MODEL, r.usage, c.hesap || c.an()).catch(() => null);
    const icerik = Array.isArray(r.content) ? r.content : [];
    const yazi = icerik.filter((b) => b.type === "text").map((b) => b.text).join("\n").trim(), kullan = icerik.filter((b) => b.type === "tool_use");
    if (yazi) cevap = yazi;
    const bitti = r.stop_reason !== "tool_use" || !kullan.length;
    if (bitti && yazi && !ek.inceleme && !izinNudge && tur < 4 && IZIN_SORUSU.test(yazi) && !KITAPTA_YOK.test(yazi) && !CELISKI.test(yazi)) { // kural 8: rutin işte izin sorusu yok
      izinNudge = true;
      msg.push({ role: "assistant", content: icerik }, { role: "user", content: "(Sistem) Kural 8: rutin iş için Patron'a izin sorulmaz. Bu gerçek bir Patron kararı (para, silme, fabrika siparişi, kural değişikliği) ya da kitapta olmayan bir konu değilse sorma: kayıtlardan şimdi kendin kontrol et ve sonucu tek mesajla yaz. Gerçek kararsa aynı soruyu tek satırla yeniden yaz." });
      continue;
    }
    if (bitti && yazi && !arac && !yaptimNudge && tur < 5 && YAPTIM_IDDIASI.test(yazi)) { // kayıt okunmadan / iş yapılmadan "yaptım" denmez
      yaptimNudge = true;
      msg.push({ role: "assistant", content: icerik }, { role: "user", content: "(Sistem) Bu turda hiçbir kayıt okunmadı ve hiçbir iş yapılmadı. \"Yaptım / kaydettim / gönderdim\" denmez: gerekiyorsa doğru kaydı şimdi oku ya da kaydet; yapamıyorsan tek satır sebep yaz." });
      continue;
    }
    if (bitti || Date.now() - bas > 200_000) break;
    arac += kullan.length;
    msg.push({ role: "assistant", content: icerik });
    const sonuclar = [];
    for (const a of kullan) {
      let s;
      try { s = await aracCalistir(c, a.name, a.input || {}, ek); } catch (e) { s = "Bu kayıt şu an okunamadı."; c.hata = `kayıt okunamadı (${a.name}): ${String((e && e.message) || e).slice(0, 80)}`; }
      sonuclar.push({ type: "tool_result", tool_use_id: a.id, content: String(s).slice(0, 12000) });
    }
    msg.push({ role: "user", content: sonuclar });
  }
  return { metin: temizle(cevap), arac, usd };
}
const hataYazisi = (e) => String((e && e.message) || e).replace(/sk-[A-Za-z0-9_-]+/g, "***").slice(0, 140);

// ---------- Patron'un mesajı ----------
async function gecmisEkle(env, ...satirlar) {
  const g = (await kvOku(env, "venom:bot:sohbet", [])) || [];
  await env.KAYIT.put("venom:bot:sohbet", JSON.stringify([...g, ...satirlar.map((x) => ({ role: x.role, content: String(x.content).slice(0, 1500) }))].slice(-20)), { expirationTtl: 7 * 86400 }).catch(() => null);
}
async function patronMesaji(c, b) {
  const an = c.an(), kapi = await isKapisi(c.env, "venom", "patron_sohbeti", { simdi: an }); // OKUMADAN İŞ YOK
  if (!kapi.izin) return void (await yaz(c, b.chat, `Cevap veremiyorum: ${kapi.neden}.`));
  // "stok" / "stok listesi": Sami'nin listesi kayıttan AYNEN yazılır — yapay zekâ çağrısı yok (0 $), sayı değişmez.
  if (STOK_SORUSU.test(String(b.metin))) {
    await yazUzun(c, b.chat, await samiStokYazisi(c));
    return void (await defterKural(c.env, "venom", "Patron'a Sami'nin stok listesi yazıldı (kayıttan aynen, yapay zekâsız)", { neden: "Patron stok listesini istedi", kapi: { kurallar: [103], surum: c.kapi.surum } }));
  }
  // "firma raporu" / "<firma> raporu": o anki stoktan, Sami'nin kaydından AYNEN — yapay zekâ yok (0 $). Sadece Patron'a (bu sohbet).
  if (FIRMA_SORUSU.test(String(b.metin))) {
    const l = await kvOku(c.env, STOK_KAYDI, null), fs = firmaSorusu(b.metin, l && l.firma);
    if (fs) {
      const fk = l.firma.fark || {}, tutmuyor = Boolean(fk.model || fk.adet);
      if (tutmuyor) await yaz(c, b.chat, `Firma raporu şu an gönderilemiyor: firmaların toplamı genel toplamı tutmuyor (fark ${stokSayisi(fk.model)} model, ${stokSayisi(fk.adet)} adet). Düzeltilince yazarım.`);
      else if (fs.tur === "hepsi") for (const m of firmaMesajlari(l.firma, l.veri && l.veri.son)) await yazUzun(c, b.chat, m);
      else if (fs.tur === "firma") await yazUzun(c, b.chat, fs.yazi);
      else await yaz(c, b.chat, `${fs.ad}: stokta malı yok.`);
      return void (await defterKural(c.env, "venom", `Patron'a firma raporu yazıldı (${fs.tur === "hepsi" ? "bütün firmalar" : "tek firma"}; kayıttan aynen, yapay zekâsız)`, { neden: "Patron firma raporunu istedi", kapi: { kurallar: [103], surum: c.kapi.surum } }));
    }
  }
  const dur = await aiDurumu(c);
  if (!dur.ok) {
    if (dur.sebep === "gun") c.d.gunDur = { gun: c.harcama ? c.harcama.gun : istGun(an), soruldu: an, izin: false };
    if (dur.sebep === "anahtar") c.hata = "yapay zekâ anahtarı bağlı değil";
    return void (await yaz(c, b.chat, dur.yazi, dur.ek || {}));
  }
  await tg(c, "sendChatAction", { chat_id: b.chat, action: "typing" });
  const girdi = String(b.metin).slice(0, 3000), gecmis = (await kvOku(c.env, "venom:bot:sohbet", [])) || [];
  let s;
  try { s = await beyin(c, [...gecmis, { role: "user", content: girdi }]); }
  catch (e) { c.hata = `yapay zekâ: ${hataYazisi(e)}`; if (bakiyeHatasi(e)) await bakiyeKaydi(c.env, "venom", an); return void (await yaz(c, b.chat, "Son mesajına cevap veremedim (teknik hata, kayda geçti). Bir kez daha yaz.")); }
  const metin = s.metin || "Cevap yazamadım (boş döndü). Bir kez daha, kısa yaz.";
  await yazUzun(c, b.chat, metin);
  await gecmisEkle(c.env, { role: "user", content: girdi }, { role: "assistant", content: metin });
  await defterKural(c.env, "venom", KITAPTA_YOK.test(metin) ? "Patron'un sorusu kitapta yok — \"Kitapta yok, Patron'a soruyorum\" denildi" : CELISKI.test(metin) ? "Patron'un talimatı kitapla çelişiyor — uygulanmadı, Patron'a soruldu" : "Patron'a cevap yazıldı", { neden: `kitaba bakıldı${s.arac ? `, ${s.arac} kayıt okundu` : ""}`, kapi });
}
// Claude Code'un canlı denemesi (TEST): ortak kayda yazılan soru aynı beyinden geçer; Telegram'a GİTMEZ, sohbet geçmişine yazılmaz.
async function denemeSorusu(c) {
  const dn = await kvOku(c.env, "yv:deneme", null);
  if (!dn || !dn.soru) return;
  await c.env.KAYIT.delete("yv:deneme").catch(() => null);
  const an = c.an(), sonuc = { id: dn.id || null, soru: String(dn.soru).slice(0, 500), zaman: an, kitap: c.kapi.surum };
  try {
    const dur = await aiDurumu(c);
    if (!dur.ok) sonuc.cevap = `(yapay zekâ kapalı) ${dur.yazi}`;
    else { const s = await beyin(c, [{ role: "user", content: sonuc.soru }], { kuru: true }); sonuc.cevap = s.metin; sonuc.kayit = s.arac; sonuc.usd = Math.round(s.usd * 10000) / 10000; }
  } catch (e) { sonuc.hata = hataYazisi(e); }
  await c.env.KAYIT.put("yv:denemeSonuc", JSON.stringify(sonuc)).catch(() => null);
  await defterKural(c.env, "venom", `DENEME sorusu cevaplandı (Telegram'a gitmedi)${sonuc.cevap && KITAPTA_YOK.test(sonuc.cevap) ? " — \"Kitapta yok, Patron'a soruyorum\" denildi" : ""}`, { neden: "Claude Code denemesi; kitaba bakıldı", kapi: c.kapi });
}

// =====================================================================================================================
// SORUNLAR (kural 110) ve SABAH RAPORU (kural 120)
// =====================================================================================================================
async function sorunKuyrugu(c) {
  const env = c.env, an = c.an();
  const yeni = await depoIste(env, "/kuyruk-al", { ad: "venomSorun" });
  let l = (await yvOku(env, "yv:sorunlar", [])) || [], degisti = false;
  for (const s of Array.isArray(yeni) ? yeni : []) {
    if (!s || !s.anahtar || !CALISAN_BOTLAR.includes(s.bot) || !(s.zaman >= YENI_DUZEN_BASI) || l.some((x) => x.anahtar === s.anahtar)) continue; // eski düzenden kalan bildirim alınmaz
    l.push({ anahtar: String(s.anahtar), bot: String(s.bot || "?"), tur: s.tur || "kapi", konu: String(s.konu || "").slice(0, 200), ayrinti: String(s.ayrinti || "").slice(0, 600), kod: s.kod || null, zaman: s.zaman || an, durum: "yeni" });
    degisti = true;
  }
  const sira = l.find((s) => s.durum === "yeni");
  const sayac = (c.d.inceleme = c.d.inceleme && c.d.inceleme.gun === istGun(an) ? c.d.inceleme : { gun: istGun(an), n: 0 });
  if (sira && patronlar(c).length && sayac.n < INCELEME_GUN) {
    const kapi = await isKapisi(env, "venom", "sorun_arastirma", { simdi: an }), dur = kapi.izin ? await aiDurumu(c) : { ok: false };
    if (kapi.izin && dur.ok) {
      sayac.n++; c.degisti = true; degisti = true;
      const ek = { inceleme: {} };
      try {
        await beyin(c, [{ role: "user", content: `(Sistem — sorun bildirimi; bu bir Patron mesajı DEĞİL)\nBildiren bot: ${sira.bot}\nKonu: ${sira.konu}\nAyrıntı: ${sira.ayrinti || "-"}\nModel kodu: ${sira.kod || "-"}\nZaman: ${tarihSaat(sira.zaman)}\n\nKural 110: önce kitaba ve deftere bak (kayıtları oku), kendin çöz. Sonra incelemenin sonucunu BİR kez bildir:\n- "cozuldu": Patron'a gerek yok (kuralın gereği, beklenen durum ya da kendiliğinden düzelmiş). Tek satır özet yaz.\n- "patrona": çözemedin ya da gerçek karar gerekiyor. Patron'a gidecek TEK mesajı tam üç satırla yaz: "Sorun: …", "Ne denedim: …", "Önerim: …".` }], ek);
      } catch (e) { c.hata = `sorun incelemesi: ${hataYazisi(e)}`; }
      const son = ek.inceleme;
      if (son.karar === "patrona" && son.mesaj) {
        const mesaj = temizle(son.mesaj);
        if (await patronaYaz(c, mesaj)) { sira.durum = "patrona"; sira.sonuc = son.ozet; await gecmisEkle(env, { role: "user", content: `(Sistem) ${sira.bot} sorun bildirdi: ${sira.konu}` }, { role: "assistant", content: mesaj }); }
        else { sira.durum = "bekliyor"; sira.sonuc = son.ozet; }
        await defterKural(env, "venom", `Sorun incelendi, çözülemedi — Patron'a tek mesaj yazıldı: ${sira.konu.slice(0, 80)}`, { kod: sira.kod, neden: "önce kitaba ve deftere bakıldı", kapi });
      } else if (son.karar === "cozuldu") {
        sira.durum = "cozuldu"; sira.sonuc = son.ozet;
        await defterKural(env, "venom", `Sorun incelendi, Patron'a gerek yok: ${String(son.ozet || sira.konu).slice(0, 100)}`, { kod: sira.kod, neden: "önce kitaba ve deftere bakıldı", kapi });
      } else { sira.durum = "bekliyor"; sira.sonuc = "inceleme sonuç vermedi"; }
    }
  }
  if (degisti) { l = l.slice(-100); await yvYaz(env, "yv:sorunlar", l); }
  c.sorunlar = l;
}
async function sabahRaporu(c) {
  const an = c.an(), gun = istGun(an);
  if (c.d.rapor === gun || !patronlar(c).length) return;
  const saat = istSaat(an);
  if (saat < RAPOR_SAATI || saat >= 12) return; // sabah raporu sabah yazılır; öğleden sonra uyanan Venom o gün rapor atmaz
  const kapi = await isKapisi(c.env, "venom", "sabah_raporu", { simdi: an });
  if (!kapi.izin) return;
  const kd = (await yvOku(c.env, "yk:durum", null)) || {}, dun = (Array.isArray(kd.paylasimlar) ? kd.paylasimlar : []).filter((p) => istGun(p.zaman) === istGun(an - 86400));
  const abone = await tg(c, "getChatMemberCount", { chat_id: KANAL_KULLANICI });
  const n = await kvOku(c.env, "yk:nabiz", null), acik = acikSorunlar(c.sorunlar || (await yvOku(c.env, "yv:sorunlar", [])) || []);
  const sorun = [
    ...(n ? (an - n.zaman > 1200 ? ["Kemal'den 20 dakikadır haber yok"] : []) : ["Kemal'in nabız kaydı yok"]),
    ...(n && n.hata ? [`Kemal: ${String(n.hata).slice(0, 120)}`] : []),
    ...(n && !n.grup ? ["Kemal fotoğraf grubuna bağlı değil"] : []),
    ...acik.slice(-3).map((s) => `${s.bot}: ${s.konu.slice(0, 120)}`),
    ...(c.hata ? [`Venom: ${String(c.hata).slice(0, 120)}`] : []),
  ];
  const metin = [`Günaydın Patron. Sabah raporu (kural 120):`, `Dün kanala paylaşılan model: ${dun.length}${dun.length ? ` (${dun.map((p) => p.kod).join(", ")})` : ""}`, `Kanal abonesi: ${abone.ok ? abone.result : `okunamadı (${String(abone.description || "").slice(0, 80)})`}`, sorun.length ? `Sorun: ${sorun.length}\n${sorun.map((x) => `- ${x}`).join("\n")}` : "Sorun: yok"].join("\n");
  if (!(await patronaYaz(c, metin))) { c.hata = "sabah raporu gitmedi"; return; }
  c.d.rapor = gun; c.degisti = true;
  await gecmisEkle(c.env, { role: "user", content: "(Sistem) Sabah raporu zamanı." }, { role: "assistant", content: metin });
  await defterKural(c.env, "venom", `Sabah raporu Patron'a yazıldı (dün ${dun.length} model, abone ${abone.ok ? abone.result : "okunamadı"}, sorun ${sorun.length})`, { neden: "sabah tek kısa rapor", kapi });
}

// =====================================================================================================================
// ONAY KARTI (kural 109, 112 — Patron, 28 Aralık gece; yeni paylaşım tasarımı): Kemal'in hazırladığı alt yazıyı Venom denetler (yapay zekâsız)
// ve onay kartını fotoğraf grubunun sahibi hesaba — Kamil'e — götürür. Patron'un öbür hesabına, başka kimseye paylaşım onayı GİTMEZ.
// Kart KANALDAKİ HALİN AYNISINI gösterir: bütün fotoğraf ve videolar + yazı + bütün bağlantı düğmeleri; en altta ✅ Onay · ✏️ Yeni yazı · ❌ Paylaşma.
//  • Tek medya: fotoğraf + yazı + düğmeler tek mesajda. Albüm: önce albüm (yazı ilk karede), hemen altında düğmeli kısa mesaj ("Order KOD").
//  • "Yeni yazı": Kemal başka bir vurucu cümle yazar (fotoğrafı yeniden okutmaz); yeni yazıyla yeni kart gider. Model başına en fazla 2 kez.
//  • Yazı değişince (yeni tasarım, yeni cümle, model yeniden atıldı) eski kart geçersizdir: düğmesi "Eski kart" yapılır, eski karar sayılmaz.
// Kayıt ortak depoda "yv:kartlar": { kod: { durum: soruldu | onay | red | yeni | durdu, ozet (kartın yazısının özeti), mesaj (düğmeli mesaj),
//   zaman, karar, kim, yeni (kaç kez "Yeni yazı" denildi), dosya: { fotoğraf kimliği: Venom'un dosya kimliği } } }.
// Kemal bu kaydı sadece OKUR; kapı da (kanalDenetimi) paylaşımdan önce aynı kayda bakar.
// =====================================================================================================================
export const YENI_YAZI_EN_FAZLA = 2;
const kartKlavye = (kod, ozet, yeniYazi = true) => ({ inline_keyboard: [...kanalDugmeleri(kod).inline_keyboard, [{ text: "✅ Onay", callback_data: `vk:o:${kod}:${ozet}` }, ...(yeniYazi ? [{ text: "✏️ Yeni yazı", callback_data: `vk:y:${kod}:${ozet}` }] : []), { text: "❌ Paylaşma", callback_data: `vk:x:${kod}:${ozet}` }]] });
const kartSonuc = (kod, yazi) => ({ inline_keyboard: [...kanalDugmeleri(kod).inline_keyboard, [{ text: yazi, callback_data: "vk:-" }]] });
function kartDenetimi(m, kod) {
  const s = [];
  if (!/^\d{3,6}$/.test(kod)) s.push("model kodu yok (kural 114)");
  if (!(m.medya || []).length) s.push("medya yok (kural 114)");
  if (!m.bedenler) s.push("beden yok (kural 117)");
  if (!m.yazi || modelYazisi(m) !== m.yazi) s.push("alt yazı kayıttan çıkan yazıyla aynı değil (kural 117)");
  const lint = kanalLint(m.yazi, { kod, cumleSart: true });
  if (!lint.ok) s.push(...lint.sorunlar.map((x) => `alt yazı: ${x} (kural 117)`));
  const dd = dugmeDenetimi(kanalDugmeleri(kod), { kod });
  if (!dd.ok) s.push(...dd.sorunlar.map((x) => `${x} (kural 125)`));
  return s;
}
// Kartı gönderir. Medya: Kemal'in ortak kayda bıraktığı baytlar (yk:km:<kod>:<fotoğraf kimliği>) ya da — aynı model için daha önce kart
// gittiyse — Venom'un o zaman aldığı dosya kimliği (yeniden yüklenmez). Video yüklenemezse fotoğraflarla, o da olmazsa yazıyla gider:
// kart HER durumda ulaşır. Dönüş: { ok, mesaj: düğmeli mesajın numarası, dosya, gosterilen, eksik, description }
async function kartGonder(c, hedef, kod, m, klavye, eskiDosya = {}) {
  const hepsi = [];
  for (const x of (m.medya || []).slice(0, 10)) {
    const u = x[2] && x[2].u, tur = x[0] === "v" ? "video" : "photo";
    if (u && eskiDosya[u]) { hepsi.push({ tur, u, kimlik: eskiDosya[u] }); continue; }
    const bayt = u && m.kart && Number(m.kart[u]) > 0 ? await c.env.KAYIT.get(`yk:km:${kod}:${u}`, "arrayBuffer").catch(() => null) : null;
    hepsi.push(bayt ? { tur, u, bayt } : { tur, u, yok: true });
  }
  const dosya = { ...eskiDosya };
  const kimlikAl = (l, sonuc) => [].concat(sonuc || []).forEach((r, i) => { const k = r && (r.video ? r.video.file_id : Array.isArray(r.photo) && r.photo.length ? r.photo[r.photo.length - 1].file_id : null); if (k && l[i] && l[i].u) dosya[l[i].u] = k; });
  const dene = async (l) => {
    const eksik = hepsi.length - l.length, tek = hepsi.length === 1 && l.length === 1;
    const not = eksik ? `\n<i>${eksik} ${l.length ? "medya" : "fotoğraf / video"} kartta gösterilemedi; kanala hepsi gider.</i>` : "";
    if (!l.length) { const r = await yaz(c, hedef, `${m.yazi}${not}`, { parse_mode: "HTML", reply_markup: klavye }); return { ok: r.ok, mesaj: r.ok ? r.result.message_id : null, gosterilen: 0, eksik, description: r.description }; }
    const alan = (x, i) => (x.kimlik ? x.kimlik : `attach://f${i}`), dosyalar = l.map((x, i) => (x.kimlik ? null : { ad: `f${i}`, tur: x.tur, bayt: x.bayt })).filter(Boolean);
    // Tek medya: dosya, Telegram'ın belgelediği gibi kendi alan adıyla ("photo" / "video") yüklenir; daha önce yüklendiyse dosya kimliği yazılır
    const tekAlan = (x) => (x.kimlik ? { [x.tur]: x.kimlik } : {}), tekDosya = (x) => (x.kimlik ? [] : [{ ad: x.tur, tur: x.tur, bayt: x.bayt }]);
    if (tek) {
      const r = await tgDosya(c, l[0].tur === "video" ? "sendVideo" : "sendPhoto", hedef, { ...tekAlan(l[0]), caption: m.yazi, parse_mode: "HTML", reply_markup: klavye }, tekDosya(l[0]));
      if (r.ok) kimlikAl(l, r.result);
      return { ok: r.ok, mesaj: r.ok ? r.result.message_id : null, gosterilen: 1, eksik, description: r.description };
    }
    const r = l.length === 1
      ? await tgDosya(c, l[0].tur === "video" ? "sendVideo" : "sendPhoto", hedef, { ...tekAlan(l[0]), caption: m.yazi, parse_mode: "HTML" }, tekDosya(l[0]))
      : await tgDosya(c, "sendMediaGroup", hedef, { media: l.map((x, i) => ({ type: x.tur, media: alan(x, i), ...(i === 0 ? { caption: m.yazi, parse_mode: "HTML" } : {}) })) }, dosyalar);
    if (!r.ok) return { ok: false, description: r.description };
    kimlikAl(l, r.result);
    const n = await yaz(c, hedef, `${albumNotu(kod)}${not}`, { parse_mode: "HTML", reply_markup: klavye });
    return { ok: n.ok, mesaj: n.ok ? n.result.message_id : null, gosterilen: l.length, eksik, description: n.description, yarim: !n.ok };
  };
  const var_ = hepsi.filter((x) => !x.yok);
  let r = await dene(var_);
  if (!r.ok && !r.yarim && var_.some((x) => x.tur === "video")) r = await dene(var_.filter((x) => x.tur !== "video")); // video yüklenemedi: fotoğraflarla
  if (!r.ok && !r.yarim && var_.length) r = await dene([]); // fotoğraflar da yüklenemedi: kart yazıyla gider
  return { ...r, dosya };
}
async function onayKartlari(c) {
  const env = c.env, an = c.an();
  const idx = (await yvOku(env, "yk:modeller", {})) || {};
  // PAYLAŞIM KİLİDİ (Patron, 29 Aralık gece): durdurulmuşken onay kartı GİTMEZ; beklemeye alınan modele kart gitmez; durdurmadan önceki kart sayılmaz.
  const ayar = await kvOku(env, "duzen:kanal", null), kilit = paylasimKilidi(ayar);
  if (kilit.dur) return;
  const aday = Object.keys(idx).filter((k) => idx[k].y && !idx[k].son && !idx[k].kme && (!kilit.beklet.has(k) || idx[k].pl)); // kme: modele yeni fotoğraf eklendi, Kemal kart medyasını bırakıyor
  if (!aday.length) return;
  const kartlar = (await yvOku(env, "yv:kartlar", {})) || {};
  // PELİN ÇEKİMİ (Patron, 29 Aralık sabah: "önizleme → onayım → kanal ve site"): modelin medyası Patron'un önizlemede onayladığı Pelin çekimiyse
  // ve yazı önizlemede gösterilen yazıyla aynıysa, o onay paylaşım onayıdır — ikinci kart gitmez. Yazı sonradan değiştiyse olağan kart gider.
  if (aday.some((k) => idx[k].pl)) {
    const po = (await yvOku(env, "yp:onaylar", {})) || {};
    let sayildi = false;
    for (const k of aday.filter((x) => idx[x].pl)) {
      if (kartlar[k] && kartlar[k].ozet === idx[k].y && (kartlar[k].zaman || 0) >= Math.max(idx[k].g || 0, kilit.onayBasi)) continue;
      const isler = Object.keys(po).filter((is) => isCoz(is).kod === k && po[is].onizleme && po[is].onizleme.durum === "onay");
      if (!isler.length || idx[k].pl !== isler.map((is) => `${is}:${po[is].onizleme.ozet}`).sort().join(",") || !isler.every((is) => po[is].onizleme.yazi === idx[k].y)) continue;
      const kapi = await isKapisi(env, "venom", "onay_karti", { kod: k, simdi: an });
      if (!kapi.izin) break;
      kartlar[k] = { durum: "onay", ozet: idx[k].y, zaman: an, karar: an, kim: po[isler[0]].onizleme.kim || "Patron", pelin: idx[k].pl }; sayildi = true;
      await defterKural(env, "venom", `${k}: Patron'un Pelin önizlemesindeki onayı paylaşım onayı sayıldı — ikinci kart gitmedi, paylaşım sırasına girdi`, { kod: k, neden: "Patron: önizleme → onayım → kanal ve site", kapi });
    }
    if (sayildi) await yvYaz(env, "yv:kartlar", kartlar);
  }
  const guncel = (k) => Boolean(kartlar[k] && kartlar[k].ozet === idx[k].y && (kartlar[k].zaman || 0) >= Math.max(idx[k].g || 0, kilit.onayBasi)); // yazı değiştiyse / model yeniden atıldıysa / paylaşım durdurulduysa eski kart sayılmaz
  const ayniyle = (k) => guncel(k) && kartlar[k].durum === "yeni" && idx[k].yr === idx[k].y; // Kemal yeni cümle yazamadı: kart aynı yazıyla yeniden gider
  const sira = aday.filter((k) => (!guncel(k) || ayniyle(k)) && !(kartlar[k] && kartlar[k].hataOzet === idx[k].y && an - kartlar[k].hata < 300 && an >= kartlar[k].hata)).sort((a, b) => idx[a].geldi - idx[b].geldi || a.localeCompare(b));
  // İki hesaba giden kartın bir kopyası gidemediyse (kalan) sonraki turlarda yeniden denenir (en çok 3 kez); kart o arada geçerlidir.
  const eksik = aday.filter((k) => guncel(k) && kartlar[k].durum === "soruldu" && (kartlar[k].kalan || []).length && (kartlar[k].kalanDeneme || 0) < 3);
  if (!sira.length && !eksik.length) return;
  const kapi = await isKapisi(env, "venom", "onay_karti", { simdi: an });
  if (!kapi.izin) return;
  const kk = (await yvOku(env, "yk:kimlik", null)) || {}, magaza = kk.grup && kk.grup.ekleyen, hedef = magaza && patronMu(c, magaza) ? magaza : null;
  // KART KİME GİDER (Patron, 29 Aralık sabah): olağan düzende fotoğraf grubunun sahibi hesaba (Kamil'in kullandığı hesap). Patron'un seçtiği
  // modelde (özel liste) tanınan İKİ hesaba da gider, birinden basılan onay yeter. Patron "kartını bana getir" dediyse sadece Patron'un
  // kendi hesabına (grubun sahibi olmayan tanınan hesap; öyle bir hesap yoksa eldeki hesaba).
  const alicilar = (kod) => {
    const tur = kartHedefi(ayar, an, kod), oburleri = patronlar(c).filter((x) => String(x) !== String(hedef));
    if (tur === "iki") return { tur, kime: [...(hedef ? [hedef] : []), ...oburleri] };
    if (tur === "patron") return { tur, kime: oburleri.length ? oburleri : hedef ? [hedef] : [] };
    return { tur, kime: hedef ? [hedef] : [] };
  };
  const ESKI_KART = { inline_keyboard: [[{ text: "⛔ Eski kart — yenisi aşağıda", callback_data: "vk:-" }]] };
  if (!sira.some((k) => alicilar(k).kime.length) && !eksik.length) { // kart gidemiyor: Venom'un kendi çözemeyeceği tek durum — Patron'a günde bir kez
    c.hata = "onay kartı gidemiyor: fotoğraf grubunun sahibi hesap Venom'la eşleşmemiş";
    if (c.d.kartUyari !== istGun(an) && (await patronaYaz(c, `Sorun: ${sira.length} modelin onay kartını götüremiyorum.\nNe denedim: fotoğraf grubunun sahibi hesaba (Kamil'in kullandığı hesap) yazmayı denedim; o hesap bana eşleşmemiş.\nÖnerim: o hesaptan bana eşleşme bağlantısıyla bir kez yazılsın; kartlar kendiliğinden gider.`))) { c.d.kartUyari = istGun(an); c.degisti = true; }
    return;
  }
  let n = 0, degisti = false;
  const ara = () => new Promise((r) => setTimeout(r, c.kartAra == null ? 1200 : c.kartAra));
  for (const kod of eksik) { // gidemeyen ikinci kopya
    if (n >= KART_TUR || c.gonderim >= TUR_GONDERIM - 4) break;
    const k = kartlar[kod], m = await yvOku(env, `yk:m:${kod}`, null);
    if (!m || !m.yazi || yaziOzeti(m.yazi) !== k.ozet) continue;
    const kalan = [];
    for (const h of k.kalan) {
      if (!patronMu(c, h)) continue;
      if (n) await ara();
      const r = await kartGonder(c, h, kod, m, kartKlavye(kod, k.ozet, (k.yeni || 0) < YENI_YAZI_EN_FAZLA), k.dosya || {});
      n++;
      if (r.ok) k.mesajlar = { ...(k.mesajlar || {}), [String(h)]: r.mesaj }; else kalan.push(h);
    }
    k.kalan = kalan; k.kalanDeneme = (k.kalanDeneme || 0) + 1; if (!kalan.length) { delete k.kalan; delete k.kalanDeneme; }
    degisti = true;
  }
  for (const kod of sira) {
    if (n >= KART_TUR || c.gonderim >= TUR_GONDERIM - 4) break;
    const al = alicilar(kod);
    if (!al.kime.length) continue;
    const m = await yvOku(env, `yk:m:${kod}`, null), ozet = idx[kod].y;
    if (!m || !m.yazi || yaziOzeti(m.yazi) !== ozet) continue; // Kemal o an yazıyor olabilir: sonraki turda
    const eski = kartlar[kod] || null, ayniGelis = Boolean(eski && (eski.zaman || 0) >= (idx[kod].g || 0)), tekrar = ayniyle(kod);
    // "Yeni yazı" sayısı model gruba yeniden atılana kadar taşınır; Kemal yazamadıysa o istek sayılmaz
    const yeniSayi = ayniGelis ? Math.max(0, (eski.yeni || 0) - (tekrar ? 1 : 0)) : 0;
    const sorunlar = kartDenetimi(m, kod);
    if (sorunlar.length) { // Venom kontrol eder: kurala uymayan yazı Kamil'e GİTMEZ
      kartlar[kod] = { durum: "durdu", ozet, zaman: an, neden: sorunlar[0].slice(0, 120), ...(yeniSayi ? { yeni: yeniSayi } : {}), ...(eski && eski.dosya ? { dosya: eski.dosya } : {}) }; degisti = true;
      await defterKural(env, "venom", `${kod} alt yazısı denetimde durdu, onay kartı gitmedi: ${sorunlar[0]}`, { kod, neden: "kurala uymuyor", kapi });
      await depoIste(env, "/kuyruk-ekle", { ad: "venomSorun", kayit: { tur: "venom_red", bot: "kemal", anahtar: `kart:${kod}:${ozet}`, konu: `kemal: ${kod} alt yazısı denetimde durdu — ${sorunlar[0]}`.slice(0, 200), ayrinti: sorunlar.slice(0, 5).join("; ").slice(0, 600), kod, zaman: an } }).catch(() => null);
      continue;
    }
    // Kart sırayla alıcılara gider; ilk gönderimde yüklenen dosyalar ikinci hesaba dosya kimliğiyle gider (yeniden yüklenmez).
    let r = null, dosya = ayniGelis && eski.dosya ? eski.dosya : {}, sonHata = null;
    const mesajlar = {}, kalan = [];
    for (const h of al.kime) {
      if (n) await ara(); // art arda albüm: Telegram'ın hız sınırına takılmasın
      const rr = await kartGonder(c, h, kod, m, kartKlavye(kod, ozet, yeniSayi < YENI_YAZI_EN_FAZLA), dosya);
      n++;
      if (Object.keys(rr.dosya || {}).length) dosya = rr.dosya;
      if (rr.ok) { mesajlar[String(h)] = rr.mesaj; r = r || rr; } else { kalan.push(h); sonHata = rr.description; }
    }
    if (!r) { kartlar[kod] = { ...(eski || {}), hata: an, hataOzet: ozet, ...(Object.keys(dosya).length ? { dosya } : {}) }; degisti = true; c.hata = `onay kartı gitmedi: ${sonHata}`; break; }
    if (kalan.length) c.hata = `${kod}: onay kartı bir hesaba gitmedi, yeniden denenecek (${String(sonHata || "").slice(0, 60)})`;
    // Eski kart iptal: düğmesi "Eski kart" yapılır (eski karar — "Paylaşma" dahil — zaten sayılmaz: kart yazının özetiyle eşlenir)
    const eskiMesajlar = eski ? eski.mesajlar || (eski.mesaj && hedef ? { [String(hedef)]: eski.mesaj } : {}) : {};
    for (const [h, no] of Object.entries(eskiMesajlar)) if (no && no !== mesajlar[h]) await tg(c, "editMessageReplyMarkup", { chat_id: patronlar(c).find((x) => String(x) === h) || h, message_id: no, reply_markup: ESKI_KART }).catch(() => null);
    kartlar[kod] = { durum: "soruldu", ozet, mesaj: r.mesaj, zaman: an, ...(al.tur !== "magaza" ? { kime: al.tur, mesajlar, ...(kalan.length ? { kalan } : {}) } : {}), ...(yeniSayi ? { yeni: yeniSayi } : {}), ...(Object.keys(dosya).length ? { dosya } : {}) }; degisti = true;
    c.sonKart = c.d.sonKart = { kod, zaman: an, medya: r.gosterilen, eksik: r.eksik }; c.degisti = true;
    const kimeYazi = al.tur === "iki" ? `tanınan ${Object.keys(mesajlar).length} hesaba gitti (Patron'un seçtiği model; birinden basılan onay yeter)` : al.tur === "patron" ? "Patron'un hesabına gitti" : "Kamil'e gitti";
    await defterKural(env, "venom", `${kod} alt yazısı denetlendi, onay kartı ${kimeYazi} (${r.gosterilen} medya${r.eksik ? `, ${r.eksik} gösterilemedi` : ""}${tekrar ? "; yeni cümle yazılamadı, aynı yazı" : eski && eski.mesaj ? "; eski kart iptal" : ""})`, { kod, neden: al.tur === "magaza" ? "paylaşım onayı Kamil'den; Patron'a gitmez" : "Patron böyle istedi (29 Aralık)", kapi });
  }
  if (degisti) { // 400'den fazla kart tutulmaz: en eski sonuçlanmışlar atılır (paylaşılmış modelin kartı işini bitirmiştir)
    const fazla = Object.keys(kartlar).length - 400;
    if (fazla > 0) for (const k of Object.keys(kartlar).filter((x) => !idx[x] || idx[x].son).sort((x, y) => (kartlar[x].zaman || 0) - (kartlar[y].zaman || 0)).slice(0, fazla)) delete kartlar[k];
    await yvYaz(env, "yv:kartlar", kartlar);
  }
}
// Kamil karta bastı. Sadece kartın gittiği hesap (fotoğraf grubunun sahibi) karar verebilir; kart eskidiyse (yazı değişti) sayılmaz.
// karar: "o" onay · "x" paylaşma · "y" yeni yazı (Kemal başka cümle yazar; model başına en fazla 2 kez)
async function kartKarari(c, q, karar, kod, ozet) {
  const env = c.env, an = c.an();
  const cevap = (text) => tg(c, "answerCallbackQuery", { callback_query_id: q.id, ...(text ? { text } : {}) });
  const kk = (await yvOku(env, "yk:kimlik", null)) || {}, hedef = kk.grup && kk.grup.ekleyen;
  const kartlar = (await yvOku(env, "yv:kartlar", {})) || {}, k = kartlar[kod], idx = (await yvOku(env, "yk:modeller", {})) || {};
  // Karar verebilen: kartın GİTTİĞİ hesap(lar). Olağan kartta fotoğraf grubunun sahibi; Patron'un seçtiği modelde kartı alan iki hesaptan biri.
  const basabilir = k && k.mesajlar ? Object.keys(k.mesajlar) : [String(hedef)];
  if (!q.from || !patronMu(c, q.from.id) || !basabilir.includes(String(q.from.id))) return cevap("");
  const kilit = paylasimKilidi(await kvOku(env, "duzen:kanal", null));
  if (kilit.dur || (k && (k.zaman || 0) < kilit.onayBasi)) return cevap("Paylaşım durduruldu: bu kart geçersiz. Yeni kart gelecek."); // eski karta basılan "Onay" sayılmaz
  if (!k || k.ozet !== ozet || !idx[kod] || idx[kod].y !== ozet || (k.zaman || 0) < (idx[kod].g || 0)) return cevap("Bu kart eski: yazı değişti, yeni kart gelir.");
  if (idx[kod].son) return cevap("Bu model zaten paylaşıldı.");
  if (k.durum === "onay" || k.durum === "red") return cevap(k.durum === "onay" ? "Zaten onaylandı, sırada." : "Zaten \"paylaşma\" denildi.");
  if (k.durum === "yeni") return cevap("Yeni yazı hazırlanıyor; yeni kart gelecek.");
  if (k.durum !== "soruldu") return cevap("Bu kart geçerli değil.");
  if (karar === "y" && (k.yeni || 0) >= YENI_YAZI_EN_FAZLA) return cevap(`Yeni yazı model başına en fazla ${YENI_YAZI_EN_FAZLA} kez istenir. Onay ya da Paylaşma seçin.`);
  const kapi = await isKapisi(env, "venom", "onay_karti", { kod, simdi: an });
  if (!kapi.izin) return cevap("Şu an kayda geçiremiyorum.");
  k.durum = karar === "o" ? "onay" : karar === "y" ? "yeni" : "red"; k.karar = an; k.kim = kisiAdi(q.from);
  if (karar === "y") k.yeni = (k.yeni || 0) + 1;
  await yvYaz(env, "yv:kartlar", kartlar);
  await cevap(karar === "o" ? `${kod} onaylandı — sıraya girdi.` : karar === "y" ? `${kod}: yeni yazı hazırlanıyor, yeni kart birazdan gelir.` : `${kod} paylaşılmayacak. Düzeltmek için modeli gruba yeniden atın.`);
  const sonucYazi = karar === "o" ? "✅ Onaylandı — sırada" : karar === "y" ? "✏️ Yeni yazı hazırlanıyor" : "❌ Paylaşılmayacak";
  if (q.message && q.message.chat) await tg(c, "editMessageReplyMarkup", { chat_id: q.message.chat.id, message_id: q.message.message_id, reply_markup: kartSonuc(kod, sonucYazi) });
  // Kartın öbür hesaptaki kopyası da sonuçlanır: ikinci kez basılamaz
  for (const [h, no] of Object.entries(k.mesajlar || {})) if (no && String(h) !== String(q.from.id)) await tg(c, "editMessageReplyMarkup", { chat_id: patronlar(c).find((x) => String(x) === h) || h, message_id: no, reply_markup: kartSonuc(kod, `${sonucYazi} (öbür hesaptan)`) }).catch(() => null);
  await defterKural(env, "venom", `${kod} onay kartı: ${k.kime ? k.kim : "Kamil"} ${karar === "o" ? "onayladı — paylaşım sırasına girdi" : karar === "y" ? `"yeni yazı" dedi (${k.yeni}. kez) — Kemal başka cümle yazacak, fotoğraf yeniden okutulmaz` : "\"paylaşma\" dedi — paylaşılmayacak"}`, { kod, neden: "karta basıldı", kapi });
}

// =====================================================================================================================
// PELİN'İN KARTLARI (Patron, 29 Aralık sabah: "kartların Venom'la bana gelmesi … önizleme" — kural 103)
// Pelin'in kendi botu yoktur: üretim kartını (Nora'nın 2 senaryosu + maliyet) ve önizlemeyi (3 fotoğraf + video + kanala çıkacak yazı)
// Patron'a Venom götürür. Üretim ve yayın Patron'un kararıdır: kart Patron'un kendi hesabına gider (fotoğraf grubunun sahibi olmayan
// tanınan hesap; öyle bir hesap yoksa eldeki hesap). Karar ortak depoda "yp:onaylar"a yazılır; Pelin oradan okur.
//  yp:onaylar: { <iş>: { kart: { ozet, durum: soruldu | onay | red, senaryo, kim, zaman, karar, mesajlar }, onizleme: { ozet, durum, yazi, … } } }
// Yapay zekâ YOK (0 $). Venom üretim çağrısı yapmaz.
// =====================================================================================================================
const pelinAlicilar = (c, kk) => { const magaza = kk.grup && kk.grup.ekleyen, o = patronlar(c).filter((x) => String(x) !== String(magaza)); return o.length ? o : patronlar(c).slice(0, 1); };
const pkKlavye = (is, k) => ({ inline_keyboard: k.devam ? [[{ text: "✅ Devam et", callback_data: `vp:d:${is}:${k.ozet}` }, { text: "❌ Vazgeç", callback_data: `vp:x:${is}:${k.ozet}` }]] : [[{ text: "✅ 1. senaryo — üret", callback_data: `vp:1:${is}:${k.ozet}` }, { text: "✅ 2. senaryo — üret", callback_data: `vp:2:${is}:${k.ozet}` }], [{ text: "❌ Vazgeç", callback_data: `vp:x:${is}:${k.ozet}` }]] });
const poKlavye = (is, ozet) => ({ inline_keyboard: [[{ text: "✅ Onayla — kanala ve siteye", callback_data: `vo:o:${is}:${ozet}` }, { text: "❌ Reddet", callback_data: `vo:x:${is}:${ozet}` }]] });
const pSonuc = (yazi) => ({ inline_keyboard: [[{ text: yazi, callback_data: "vk:-" }]] });
const PELIN_TUR = 2;
async function pelinKartlari(c) {
  const env = c.env, an = c.an();
  const uretim = (await yvOku(env, "yp:uretim", {})) || {}, bekleyen = Object.keys(uretim).filter((is) => ["kart", "onizleme"].includes(uretim[is].durum));
  if (!bekleyen.length) return;
  const onaylar = (await yvOku(env, "yp:onaylar", {})) || {}, kk = (await yvOku(env, "yk:kimlik", null)) || {}, kime = pelinAlicilar(c, kk);
  if (!kime.length) return;
  const kapat = async (eski) => { for (const [h, no] of Object.entries((eski && eski.mesajlar) || {})) if (no) await tg(c, "editMessageReplyMarkup", { chat_id: patronlar(c).find((x) => String(x) === h) || h, message_id: no, reply_markup: pSonuc("⛔ Eski kart — yenisi aşağıda") }).catch(() => null); };
  let degisti = false, n = 0;
  for (const is of bekleyen) {
    if (n >= PELIN_TUR || c.gonderim >= TUR_GONDERIM - 8) break;
    const u = uretim[is], o = (onaylar[is] = onaylar[is] || {}), { kod } = isCoz(is);
    if (!kod) continue;
    if (u.durum === "kart" && u.kart && !(o.kart && o.kart.ozet === u.kart.ozet)) { // ÜRETİM KARTI: Nora'nın 2 senaryosu + maliyet
      const kapi = await isKapisi(env, "venom", "onay_karti", { kod, simdi: an });
      if (!kapi.izin) return;
      const mesajlar = {};
      for (const h of kime) { const r = await yaz(c, h, u.kart.yazi, { reply_markup: pkKlavye(is, u.kart) }); if (r.ok) mesajlar[String(h)] = r.result.message_id; else c.hata = `Pelin kartı gitmedi: ${String(r.description || "").slice(0, 80)}`; }
      n++;
      if (!Object.keys(mesajlar).length) continue;
      if (o.kart && o.kart.durum === "soruldu") await kapat(o.kart);
      o.kart = { ozet: u.kart.ozet, durum: "soruldu", zaman: an, mesajlar, tutar: u.kart.tutar, ...(u.kart.devam ? { devam: true } : {}) }; degisti = true;
      await defterKural(env, "venom", `${is}: Pelin'in ${u.kart.devam ? "\"devam edeyim mi\" kartı" : "üretim kartı (Nora'nın 2 senaryosu + maliyet)"} Patron'a gitti (en fazla ${para(u.kart.tutar)})`, { kod, neden: "üretim Patron'un onayına bağlı; onay gelmeden üretim yok", kapi });
    }
    if (u.durum === "onizleme" && u.onizleme && !(o.onizleme && o.onizleme.ozet === u.onizleme.ozet)) { // ÖNİZLEME: çıktılar + kanala çıkacak yazı
      const kapi = await isKapisi(env, "venom", "onay_karti", { kod, simdi: an });
      if (!kapi.izin) return;
      const dosyalar = [];
      for (const x of u.cikti || []) { const bayt = await env.KAYIT.get(`yp:cikti:${is}:${x.ad}`, "arrayBuffer").catch(() => null); if (bayt) dosyalar.push({ tur: x.tur === "v" ? "video" : "photo", bayt }); }
      if (!dosyalar.length || dosyalar.length !== (u.cikti || []).length) { c.hata = `${is}: önizleme dosyaları kayıtta eksik`; continue; }
      const m = await yvOku(env, `yk:m:${kod}`, null), idx = (await yvOku(env, "yk:modeller", {})) || {};
      const yazi = [`🎬 PELİN — ÖNİZLEME · model ${kod}${isCoz(is).renk ? ` · renk ${isCoz(is).renk.replace(/_/g, " ")}` : ""}`, `${dosyalar.filter((d) => d.tur === "photo").length} fotoğraf + ${dosyalar.filter((d) => d.tur === "video").length} video · harcanan en fazla ${para(u.harcanan)}`,
        ...(m && m.yazi && idx[kod] && !idx[kod].son ? ["Onaylarsanız kanala ve siteye bu çekimle ve şu yazıyla çıkar:", "", m.yazi] : ["Bu model fotoğraf grubunda paylaşılmaya hazır değil: onaylasanız da kanala kendiliğinden çıkmaz."])].join("\n");
      const mesajlar = {};
      let kimlik = null;
      for (const h of kime) {
        const r = await tgDosya(c, "sendMediaGroup", h, { media: dosyalar.map((d, i) => ({ type: d.tur, media: kimlik ? kimlik[i] : `attach://f${i}` })) }, kimlik ? [] : dosyalar.map((d, i) => ({ ad: `f${i}`, tur: d.tur, bayt: d.bayt })));
        if (!r.ok) { c.hata = `${is}: önizleme gitmedi: ${String(r.description || "").slice(0, 80)}`; continue; }
        const k2 = [].concat(r.result || []).map((x) => (x && x.video ? x.video.file_id : x && Array.isArray(x.photo) && x.photo.length ? x.photo[x.photo.length - 1].file_id : null));
        if (!kimlik && k2.length === dosyalar.length && k2.every(Boolean)) kimlik = k2; // ikinci hesaba dosya kimliğiyle gider (yeniden yüklenmez)
        const t = await yaz(c, h, yazi, { parse_mode: "HTML", reply_markup: poKlavye(is, u.onizleme.ozet) });
        if (t.ok) mesajlar[String(h)] = t.result.message_id;
      }
      n++;
      if (!Object.keys(mesajlar).length) continue;
      if (o.onizleme && o.onizleme.durum === "soruldu") await kapat(o.onizleme);
      o.onizleme = { ozet: u.onizleme.ozet, durum: "soruldu", zaman: an, mesajlar, yazi: (idx[kod] && idx[kod].y) || null }; degisti = true;
      await defterKural(env, "venom", `${is}: Pelin'in önizlemesi Patron'a gitti (${dosyalar.length} dosya; harcanan en fazla ${para(u.harcanan)})`, { kod, neden: "önizleme onaylanmadan kanala ve siteye çıkmaz", kapi });
    }
  }
  if (degisti) { await yvYaz(env, "yp:onaylar", onaylar); await env.KAYIT.put("yp:onaylar", JSON.stringify(onaylar)).catch(() => null); }
}
// Patron Pelin kartına / önizlemesine bastı. Sadece kartın gittiği hesap karar verebilir; eski kart sayılmaz.
// tur: "kart" (karar: "1" | "2" senaryo, "d" devam, "x" vazgeç) · "onizleme" (karar: "o" onay, "x" ret)
async function pelinKarari(c, q, tur, karar, is, ozet) {
  const env = c.env, an = c.an(), { kod } = isCoz(is);
  const cevap = (text) => tg(c, "answerCallbackQuery", { callback_query_id: q.id, ...(text ? { text } : {}) });
  const onaylar = (await yvOku(env, "yp:onaylar", {})) || {}, o = onaylar[is] && onaylar[is][tur], u = ((await yvOku(env, "yp:uretim", {})) || {})[is];
  if (!q.from || !patronMu(c, q.from.id) || !o || !Object.keys(o.mesajlar || {}).includes(String(q.from.id))) return cevap("");
  const gecerliKarar = tur === "kart" ? (u && u.kart && u.kart.devam ? ["d", "x"] : ["1", "2", "x"]) : ["o", "x"];
  const guncel = u && (tur === "kart" ? u.durum === "kart" && u.kart && u.kart.ozet === ozet : u.durum === "onizleme" && u.onizleme && u.onizleme.ozet === ozet);
  if (o.ozet !== ozet || !guncel || !gecerliKarar.includes(karar)) return cevap("Bu kart eski; geçerli değil.");
  if (o.durum !== "soruldu") return cevap(o.durum === "onay" ? "Zaten onaylandı." : "Zaten vazgeçildi.");
  if (await durdurulduMu(env, "pelin")) return cevap("Pelin durduruldu; karar kaydedilmedi.");
  const kapi = await isKapisi(env, "venom", "onay_karti", { kod, simdi: an });
  if (!kapi.izin) return cevap("Şu an kayda geçiremiyorum.");
  o.durum = karar === "x" ? "red" : "onay"; o.karar = an; o.kim = kisiAdi(q.from);
  if (karar === "1" || karar === "2") o.senaryo = Number(karar);
  await yvYaz(env, "yp:onaylar", onaylar); await env.KAYIT.put("yp:onaylar", JSON.stringify(onaylar)).catch(() => null);
  const sonuc = tur === "kart" ? (karar === "x" ? "❌ Vazgeçildi — üretim yok" : karar === "d" ? "✅ Devam — kalan adımlar gönderilecek" : `✅ ${karar}. senaryo onaylandı — üretim başlıyor`) : karar === "o" ? "✅ Onaylandı — kanala ve siteye" : "❌ Reddedildi — çıkmayacak";
  await cevap(`${is}: ${sonuc.replace(/^\S+ /, "")}`);
  for (const [h, no] of Object.entries(o.mesajlar || {})) if (no) await tg(c, "editMessageReplyMarkup", { chat_id: patronlar(c).find((x) => String(x) === h) || h, message_id: no, reply_markup: pSonuc(String(h) === String(q.from.id) ? sonuc : `${sonuc} (öbür hesaptan)`) }).catch(() => null);
  await defterKural(env, "venom", `${is}: Patron Pelin'in ${tur === "kart" ? "kartına" : "önizlemesine"} bastı — ${sonuc.replace(/^\S+ /, "")}${tur === "kart" && karar !== "x" ? ` (en fazla ${para(o.tutar)})` : ""}`, { kod, neden: "üretim ve yayın Patron'un kararı", kapi });
}

// =====================================================================================================================
// PELİN'İN KAYNAĞI: askı fotoğrafı (Patron, 29 Aralık gece — kural 103)
// =====================================================================================================================
// Tanınan hesap Venom'a ÖZELDEN fotoğraf atar; yazısında kod + açı vardır ("5079 ön"). Venom fotoğrafı indirir, ortak kayda bırakır
// (Pelin'in Telegram'ı yoktur) ve "alındı" der. Yapay zekâ YOK (0 $). Kodsuz fotoğrafla iş yapılmaz; kod ve açı tahmin edilmez.
// Dönüş: true = fotoğraf burada sonuçlandı (alındı ya da gönderene nedeni yazıldı); false = askı fotoğrafı değil, mesaj eski yoluna gider.
const ASKI_ORNEK = "Her fotoğrafı ayrı gönderin; yazısına kod ve açı yazın. Örnek: 5079 ön";
const fotoMu = (bayt) => { const b = new Uint8Array(bayt.slice(0, 4)); return (b[0] === 0xff && b[1] === 0xd8 && b[2] === 0xff) || (b[0] === 0x89 && b[1] === 0x50 && b[2] === 0x4e && b[3] === 0x47); };
async function askiFotosu(c, m, metin) {
  const env = c.env, an = c.an(), chat = m.chat.id, belge = !m.photo && m.document && /^image\//i.test(String(m.document.mime_type || ""));
  if (!(Array.isArray(m.photo) && m.photo.length) && !belge) return false;
  const cevap = async (yazi) => { await yaz(c, chat, yazi); return true; };
  const y = kaynakYazisi(metin);
  if (!y.ok && y.neden === "baska") return false; // yazısı soru / başka söz: askı fotoğrafı sayılmaz
  if (!y.ok && y.neden === "kod" && !metin && m.media_group_id) { // albümün yazısız fotoğrafları: albüm başına BİR uyarı
    if (c.d.askiAlbum === String(m.media_group_id)) return true;
    c.d.askiAlbum = String(m.media_group_id); c.degisti = true;
    return cevap(`Albümdeki yazısız fotoğrafları alamadım: kod ve açı yok. ${ASKI_ORNEK}`);
  }
  if (!y.ok) {
    const neden = y.neden === "kod" ? "Bu fotoğrafı alamadım: yazısında model kodu yok. Kodsuz fotoğrafla iş yapılmaz." : y.neden === "cok_kod" ? "Bu fotoğrafı alamadım: yazısında birden fazla kod var. Her fotoğraf tek modele aittir."
      : y.neden === "aci" ? `${y.kod}: bu fotoğrafı alamadım, açı yazılmamış (ön, arka ya da detay).` : `${y.kod}: bu fotoğrafı alamadım, yazısında birden fazla açı var. Her fotoğrafta tek açı olur (ön, arka ya da detay).`;
    return cevap(`${neden}\n${ASKI_ORNEK}`);
  }
  const ad = `${y.renk ? `${y.renk.replace(/_/g, " ")} · ` : ""}${KAYNAK_ACILARI[y.aci]}`;
  if (belge) return cevap(`${y.kod} · ${ad}: alamadım — fotoğraf dosya olarak gönderilmiş. Fotoğraf olarak (sıkıştırılmış) yeniden gönderin.`);
  if (await durdurulduMu(env, "pelin")) return cevap(`${y.kod} · ${ad}: alınmadı — Pelin durduruldu.`);
  const kapi = await isKapisi(env, "pelin", "pelin_uretimi", { kod: y.kod, simdi: an }); // OKUMADAN İŞ YOK: Pelin kitapta kapalıysa fotoğraf alınmaz
  if (!kapi.izin) return cevap(`${y.kod} · ${ad}: alınmadı — ${kapi.neden}.`);
  const p = m.photo.reduce((a, b) => ((b.width || 0) * (b.height || 0) >= (a.width || 0) * (a.height || 0) ? b : a));
  if (Math.max(p.width || 0, p.height || 0) < KAYNAK_EN_AZ_KENAR) return cevap(`${y.kod} · ${ad}: alınmadı — fotoğraf küçük (${p.width || 0}×${p.height || 0}). Net ve boydan çekip yeniden gönderin; ekran görüntüsü ve videodan alınmış görüntü olmaz.`);
  const d = await tgIndir(c, p.file_id);
  if (!d.ok || !fotoMu(d.bayt)) { c.hata = `askı fotoğrafı indirilemedi: ${d.ok ? "dosya fotoğraf değil" : d.neden}`; return cevap(`${y.kod} · ${ad}: fotoğrafı indiremedim. Bir kez daha gönderin.`); }
  await env.KAYIT.put(`yp:kaynak:${y.is}:${y.aci}`, d.bayt); // iş adı: kod ya da kod-renk (her renk ayrı iştir)
  const s = kaynakEkle((await yvOku(env, "yp:isler", {})) || {}, { kod: y.is, aci: y.aci, zaman: an, boyut: d.bayt.byteLength, en: p.width || 0, boy: p.height || 0 });
  await yvYaz(env, "yp:isler", s.isler);
  await env.KAYIT.put("yp:isler", JSON.stringify(s.isler)).catch(() => null); // kopya: Pelin ve Claude Code buradan okur
  await defterKural(env, "venom", `${y.kod} askı fotoğrafı alındı (${ad}${s.yenilendi ? ", öncekinin yerine" : ""}) — Pelin'in kaydına bırakıldı (${kaynakDurumu(s.kaynak)})`, { kod: y.kod, neden: "kaynak: kod + açı yazılı askı fotoğrafı", kapi });
  await yaz(c, chat, `${y.kod} · ${ad} askı fotoğrafı alındı${s.yenilendi ? " (öncekinin yerine geçti)" : ""}.\n${kaynakTamam(s.kaynak) ? "Üç fotoğraf tamam (ön, arka, detay): Pelin'in kaydında." : `Durum: ${kaynakDurumu(s.kaynak)}`}`);
  return true;
}

// =====================================================================================================================
// Gelen güncellemeler
// =====================================================================================================================
async function guncelleme(c, u) {
  if (u.callback_query) {
    const q = u.callback_query, veri = String(q.data || "");
    const mk = /^vk:([oxy]):(\d{3,6}):([a-z0-9]{4,30})$/.exec(veri);
    if (mk) return kartKarari(c, q, mk[1], mk[2], mk[3]);
    const mp = /^v([po]):([12dxo]):(\d{3,6}(?:-[a-z_]{2,24})?):([a-f0-9]{6,16})$/.exec(veri);
    if (mp) return pelinKarari(c, q, mp[1] === "p" ? "kart" : "onizleme", mp[2], mp[3], mp[4]);
    await tg(c, "answerCallbackQuery", { callback_query_id: q.id });
    if (!q.from || !patronMu(c, q.from.id)) return;
    const m = /^vy:devam:(\d{4}-\d{2}-\d{2})$/.exec(veri), gun = m ? (await harcamaOku(c)).gun : istGun(c.an());
    if (m && m[1] === gun && !(c.d.gunDur && c.d.gunDur.gun === gun && c.d.gunDur.izin)) {
      c.d.gunDur = { gun, soruldu: (c.d.gunDur && c.d.gunDur.soruldu) || c.an(), izin: true }; c.degisti = true;
      await defterKural(c.env, "venom", "Patron günlük harcama tavanı için \"bugün devam et\" dedi", { neden: "Patron düğmeye bastı", kapi: { kurallar: [122], surum: c.kapi.surum } });
      await yaz(c, q.from.id, geceModu(await kvOku(c.env, "duzen:kanal", null), c.an()) ? "Tamam: bu gece devam ediyorum. Sabah 09:00'da günlük sınır yeniden sayılır; aylık sınır aynen geçerli." : "Tamam: bugün devam ediyorum. Yarın sınır yeniden sayılır; aylık sınır aynen geçerli.");
    } else if (m && m[1] !== gun) await yaz(c, q.from.id, "Bu düğme eski bir güne ait; bugün için geçerli değil.");
    return;
  }
  const m = u.message;
  if (!m || !m.chat || m.chat.type !== "private" || !m.from || m.from.is_bot) return; // gruplar, kanallar, botlar: dinlenmez
  if (!patronMu(c, m.from.id)) { await eslesmeDene(c, m); return; } // tanımadığı kişiye cevap YOK
  const metin = String(m.text || m.caption || "").trim();
  if (/^\/start(\s|$)/i.test(metin)) return void (await yaz(c, m.chat.id, "Seni tanıyorum Patron. Bana buradan yazabilirsin."));
  if (await askiFotosu(c, m, metin)) return; // Pelin'in kaynağı: kod + açı yazılı askı fotoğrafı (yapay zekâsız)
  if (!metin) return void (await yaz(c, m.chat.id, "Şu an sadece yazı okuyabiliyorum (ses ve dosya değil). Yazıyla gönder."));
  (c.d.bekleyen = c.d.bekleyen || []).push({ chat: m.chat.id, mesaj: m.message_id, metin: metin.slice(0, 3000), zaman: m.date || c.an() });
  c.d.bekleyen = c.d.bekleyen.slice(-20); c.degisti = true;
}
async function bekleyenleriIsle(c, kaydet) {
  for (let n = 0; n < TUR_MESAJ && (c.d.bekleyen || []).length; n++) {
    const b = c.d.bekleyen.shift();
    c.d.islenen = { chat: b.chat, zaman: c.an() }; c.degisti = true;
    await kaydet(); // cevaptan ÖNCE işaret: tur yarıda kalırsa aynı mesaj ikinci kez beyne gitmez (iki cevap, iki harcama olmaz)
    try { await patronMesaji(c, b); } catch (e) { c.hata = `mesaj işlenemedi: ${hataYazisi(e)}`; await yaz(c, b.chat, "Son mesajına cevap veremedim (teknik hata, kayda geçti). Bir kez daha yaz."); }
    c.d.islenen = null; c.degisti = true;
    await kaydet();
  }
}

// ---------- nabız: Claude Code / ofis buradan okur (bot dışarıya açık değil) ----------
async function nabiz(env, simdi, v) {
  try {
    const eski = await env.KAYIT.get("yv:nabiz", "json").catch(() => null);
    const yeni = { ...v, zaman: simdi };
    if (eski && simdi - eski.zaman < 900 && simdi >= eski.zaman && JSON.stringify({ ...eski, zaman: 0 }) === JSON.stringify({ ...yeni, zaman: 0 })) return yeni;
    await env.KAYIT.put("yv:nabiz", JSON.stringify(yeni));
    return yeni;
  } catch { return v; }
}

// =====================================================================================================================
// Dakikalık tur. simdi verilirse (testler) saat sabittir; verilmezse gerçek saat. yoklamaSn: Telegram'da en çok kaç saniye mesaj beklenir
// (0 = beklemeden bir kez bakılır). Aynı anda iki tur çalışmaz (kilit ortak depoda).
// =====================================================================================================================
export async function yeniVenomZamanli(env, simdi = null, { yoklamaSn = Number(env.YOKLAMA_SN) || 0 } = {}) {
  const an = () => (simdi != null ? simdi : Math.floor(Date.now() / 1000));
  if (!duzenAcik(env)) return { durum: "eski düzen" };
  if (!String(env.BOT_TOKEN || "").trim()) return nabiz(env, an(), { durum: "anahtar yok" });
  if (await durdurulduMu(env, "venom")) return nabiz(env, an(), { durum: "durduruldu" });
  const kapi = await isKapisi(env, "venom", "patron_sohbeti", { simdi: an() }); // OKUMADAN İŞ YOK: kitap okunamıyorsa Telegram'a hiç gidilmez
  if (!kapi.izin) return nabiz(env, an(), { durum: `iş yok — ${kapi.neden}` });
  const kitap = await kitapKesin(env, an());
  if (!kitap.ok) return nabiz(env, an(), { durum: `iş yok — kitap okunamadı: ${kitap.neden}` });
  const kilit = await yvOku(env, "yv:kilit", null);
  if (kilit && an() - kilit.zaman < KILIT_SN && an() >= kilit.zaman) return { durum: "önceki tur sürüyor" };
  await yvYaz(env, "yv:kilit", { zaman: an() });
  try { return await tur(env, an, kapi, kitap, yoklamaSn); } finally { await yvYaz(env, "yv:kilit", null).catch(() => null); }
}
async function tur(env, an, kapi, kitap, yoklamaSn) {
  const d = (await yvOku(env, "yv:durum", null)) || { offset: 0 };
  const k = (await yvOku(env, "yv:kimlik", null)) || { patron: [] };
  const c = { env, an, d, k, kapi, kitap, izinli: new Set((k.patron || []).map((p) => String(p.id))), gonderim: 0, reddedilen: [], degisti: false, kDegisti: false, hata: null, kartAra: env.KART_ARA_MS == null ? null : Number(env.KART_ARA_MS) || 0 };
  const kaydet = async () => { if (c.degisti) { c.degisti = false; await yvYaz(env, "yv:durum", d); } if (c.kDegisti) { c.kDegisti = false; await yvYaz(env, "yv:kimlik", k); } };
  const bitir = async (durum) => {
    await kaydet();
    const sorunlar = c.sorunlar || (await yvOku(env, "yv:sorunlar", [])) || [];
    // onay kartı kime gider: fotoğraf grubunun sahibi hesap (Kemal'in kaydı) Venom'la eşleşmiş olmalı
    const kk = (await yvOku(env, "yk:kimlik", null).catch(() => null)) || {}, sahip = kk.grup && !kk.grup.cikti ? kk.grup.ekleyen : null;
    const kartHazir = !sahip ? "fotoğraf grubu bağlı değil" : patronMu(c, sahip) ? "hazır" : "grubun sahibi hesap Venom'la eşleşmemiş";
    // onay kartlarının özeti (Claude Code buradan okur): paylaşılmamış modellerin kartı hangi durumda
    const kIdx = (await yvOku(env, "yk:modeller", {}).catch(() => null)) || {}, kKart = (await yvOku(env, "yv:kartlar", {}).catch(() => null)) || {}, kartlar = {};
    const kKilit = paylasimKilidi(await kvOku(env, "duzen:kanal", null).catch(() => null));
    for (const x of Object.keys(kIdx).filter((y) => !kIdx[y].son && kIdx[y].y).slice(-30)) kartlar[x] = kKilit.beklet.has(x) && !kIdx[x].pl ? "beklemede" : kKart[x] && kKart[x].ozet === kIdx[x].y && (kKart[x].zaman || 0) >= Math.max(kIdx[x].g || 0, kKilit.onayBasi) ? `${kKart[x].durum}${kKart[x].yeni ? ` (yeni yazı ${kKart[x].yeni})` : ""}` : "kart bekliyor";
    return nabiz(env, an(), { kartlar, sonKart: c.sonKart || (d.sonKart || null), durum, bot: d.bot ? d.bot.kullanici : null, kitap: kapi.surum, patron: (k.patron || []).length, kart: kKilit.dur ? "durduruldu (Patron)" : kartHazir, yapayZeka: claudeVar(env) ? "bağlı" : "bağlı değil", bekleyen: (d.bekleyen || []).length, acikSorun: acikSorunlar(sorunlar).length, harcama: d.harcama || null, rapor: d.rapor || null, hata: c.hata, reddedilen: c.reddedilen.length });
  };
  if (!d.bot || an() - d.bot.zaman > 6 * 3600) {
    const ben = await tg(c, "getMe");
    if (!ben.ok) { c.hata = `Telegram cevap vermedi: ${ben.description}`; return bitir("Telegram'a ulaşılamadı"); }
    if (ben.result.username !== (env.BOT_KULLANICI || BOT_KULLANICI)) { c.hata = `anahtar başka bota ait (@${ben.result.username})`; return bitir("yanlış bot — iş yok"); }
    d.bot = { id: ben.result.id, kullanici: ben.result.username, zaman: an() }; c.degisti = true;
  }
  if (d.islenen) { // önceki tur cevap yazarken yarıda kaldı: mesaj ikinci kez işlenmez, Patron'a söylenir
    await yaz(c, d.islenen.chat, "Son mesajına cevap veremedim (teknik hata, kayda geçti). Bir kez daha yaz.");
    d.islenen = null; c.degisti = true; await kaydet();
  }
  const adimlar = [["onay kartları", () => onayKartlari(c)], ["Pelin kartları", () => pelinKartlari(c)], ["sorunlar", () => sorunKuyrugu(c)], ["harcama", () => harcamaBekcisi(c)], ["mağaza stoğu", () => stokHaberi(c)], ["stok kartı dökümü", () => kartDokumHaberi(c)], ["firma raporu", () => firmaRaporHaberi(c)], ["sabah raporu", () => sabahRaporu(c)], ["deneme", () => denemeSorusu(c)]];
  for (const [ad, adim] of adimlar) { try { await adim(); } catch (e) { c.hata = `${ad}: ${hataYazisi(e)}`; } }
  await kaydet();
  const bitis = Date.now() + Math.max(0, yoklamaSn) * 1000;
  for (let n = 0; n < 40; n++) {
    const kalan = Math.floor((bitis - Date.now()) / 1000);
    const r = await tg(c, "getUpdates", { offset: d.offset || 0, limit: 50, timeout: yoklamaSn > 0 ? Math.max(0, Math.min(25, kalan)) : 0, allowed_updates: ["message", "callback_query"] });
    if (!r.ok) { c.hata = `güncelleme alınamadı: ${r.description}`; break; }
    for (const u of r.result) {
      try { await guncelleme(c, u); } catch (e) { c.hata = `güncelleme işlenemedi: ${hataYazisi(e)}`; }
      d.offset = u.update_id + 1; c.degisti = true;
    }
    await kaydet(); // önce okunanlar kaydedilir: sonraki adım patlasa da aynı mesaj iki kez işlenmez
    try { await onayKartlari(c); } catch (e) { c.hata = `onay kartları: ${hataYazisi(e)}`; }
    await kaydet();
    await bekleyenleriIsle(c, kaydet);
    if (r.result.length >= 50) continue;
    if (!(yoklamaSn > 0) || Date.now() >= bitis) break;
  }
  return bitir("çalışıyor");
}
