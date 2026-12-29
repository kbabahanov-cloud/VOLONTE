// KEMAL — YENİ DÜZEN (28 Aralık 2026, Patron — kitap kural 101–117, 125). Yeni bot: @VolonteRoseKemalBot.
// Akış (Patron, 28 Aralık gece): Kamil "VOLONTE Yeni Modeller" grubuna fotoğrafı / videoyu koduyla ve bedeniyle atar → Kemal fotoğrafları
// BİR kez okur (Opus; kemal-goz.js): parça, renk, en net boy kare ve üç vurucu cümle seçeneği; en güçlüsüyle alt yazıyı yazar (yeni paylaşım
// tasarımı: EN + FR, alıntı kutusu, imza) → Venom denetler ve onay kartını (kanaldaki halin aynısı + Onay / Yeni yazı / Paylaşma) Kamil'e götürür
// → Kamil "Onay" deyince Kemal kanala paylaşır (her paylaşım yine Venom'un kapısından geçer). Kod, beden, sıra denetimi yapay zekâsızdır.
//  • "Yeni yazı": Kemal başka bir vurucu cümle yazar; fotoğrafı YENİDEN OKUTMAZ (kayıttaki parça / renk / detaydan). Model başına en fazla 2 (Venom sayar).
//  • Albümde modeli boydan ve en net gösteren kare ilk sıraya gelir; fotoğraf değiştirilmez, kesilmez.
//  • Fotoğraf net değilse / renk çıkmıyorsa UYDURMAZ: grupta Kamil'e sorar; o model bekler, sıradakine geçilir.
//  • Harcama tavanı dolduysa alt yazı bekleyen modeller SİLİNMEZ, sırada bekler (Venom Patron'a yazar).
//  • Kod / beden eksikse Patron'a DEĞİL, gruba (Kamil'e) sorar; cevap gelmeden paylaşmaz (kural 115). Renk sadece Kamil yazdıysa eklenir; uydurulmaz.
//  • Her paylaşımın altında üç sıra düğme (sipariş · fiyat sor + site · WhatsApp kanalı); albümde düğmeler albümün hemen altındaki kısa
//    mesajdadır (kural 125). O mesaj gidemezse her dakika yeniden denenir; gidene kadar (en çok 30 dk) araya başka model girmez.
//  • Kanal KAPALI başlar: Patron onaylayıp "duzen:kanal" kaydı açılana kadar kanala hiçbir şey gitmez; hazır modelin alt yazısı sadece
//    Patron'a "DENEME" diye gösterilir. Açılınca her paylaşım Venom'un kapısından geçer; Venom cevap vermezse paylaşım YAPILMAZ (kural 109).
//  • SOLD OUT, silme, düzeltme, eski kanal, eski kişiler: bu dosyada o çağrılar YOKTUR (Telegram'a sadece 4 gönderim çağrısı açık) ve
//    hedef sadece tanınan Patron hesabı, bağlı fotoğraf grubu ve (açıldıysa) yeni kanaldır.
//  • Telegram'ı dakikada bir kendisi yoklar (getUpdates); botun dışarıya açık adresi yoktur.
// Kimlikler depoda YOKTUR: Patron hesabı tek seferlik eşleşme koduyla tanınır, grup Patron hesabı botu ekleyince bağlanır (ortak depoda durur).
import { duzenAcik, isKapisi, venomKapisi, defterKural, venomaBildir, emirOku, emirGecerli, emirKapisi, emirYedek, emirKapsar } from "./yeni-duzen.js";
import { kopruYedegi } from "./kopru-kapi.js";
import { grupYazisiCoz, renkCevir, altYaziGrup, modelYazisi as kayitYazisi, modelRenkleri, yaziOzeti, kanalLint, kanalDugmeleri, albumNotu, dugmeDenetimi, dugmeAdlari, paylasimZamani, bugunNormal, geceModu, ozelModu, paylasimKilidi, KANAL_ADRESI, GUNLUK_HEDEF } from "./kanal-yazi.js";
import { claudeVar } from "./ai-istemci.js";
import { kitapKesin } from "./kitap.js";
import { butceDurumu, butceIzni, bakiyeHatasi, bakiyeKaydi } from "./butce.js";
import { fotoOku, cumleYaz, cumleSec } from "./kemal-goz.js";
import { durdurulduMu } from "./durdurma.js";
import { selinAdimi } from "./selin-yeni.js";

export const BOT_KULLANICI = "VolonteRoseKemalBot";
const TG_OKUMA = new Set(["getMe", "getUpdates", "getChat", "getChatMember", "getFile"]);
// Bu genel yolda silme / yazı düzenleme / webhook çağrısı YOK. editMessageReplyMarkup SADECE yeni kanalda, kendi paylaşımına site düğmesini sonradan eklemek içindir.
// Silme sadece Patron'un tek seferlik yazılı emriyle, ayrı ve dar bir yoldan yapılır (aşağıda: tgSil / kaldirmaAdimi).
const TG_YAZMA = new Set(["sendMessage", "sendPhoto", "sendVideo", "sendMediaGroup", "editMessageReplyMarkup"]);
const TUR_GONDERIM = 25, ALBUM_BEKLE = 30, ALBUM_OMUR = 3 * 86400, ESLESME_YANLIS = 10;
const KILIT_SN = 170, YAZI_TUR = 4, YAZI_SURE_MS = 35_000, YAZI_DENEME = 3, FOTO_EN_FAZLA = 6 * 1024 * 1024, KART_GUN = 14;
// Onay kartı için ortak kayda bırakılan medya: video en çok 20 MB (Telegram'ın bot indirme sınırı), bir modelin toplamı en çok 24 MB
// (Venom kartı yüklerken hepsini bellekte tutar). Sığmayan video kartta gösterilmez; kanala yine gider.
const VIDEO_EN_FAZLA = 20 * 1024 * 1024, KART_TOPLAM = 24 * 1024 * 1024, CUMLE_LISTE = 40, NOT_SURE = 1800, TASARIM = 3, YAZI_SON = 6; // TASARIM 3: son satır "En gros" (29 Aralık); YAZI_SON: bu kadar denemeden sonra model bekler
const KALDIR_TUR = 2, SIL_TUR = 24, SIL_DENEME = 3; // emirle kaldırma: tur başına en çok 2 model, 24 mesaj; silinemeyen mesaj 3 kez denenir
const usdTopla = (a, b) => Math.round(((Number(a) || 0) + (Number(b) || 0)) * 1e6) / 1e6;
const ORNEK = "Örnek: Code : 5068 / Size 44-46-48-50";
const kisiAdi = (f) => [f && f.first_name, f && f.last_name].filter(Boolean).join(" ") || (f && f.username) || "biri";

// ---------- ortak depo (StokDO "ayar": anında tutarlı; KV gibi gecikmeli değil → güncelleme iki kez işlenmez) ----------
const depo = (env) => env.STOK.get(env.STOK.idFromName("stok"), { locationHint: "enam" });
const depoIste = async (env, yol, g) => (await depo(env).fetch(`https://stok${yol}`, { method: "POST", body: JSON.stringify(g) })).json();
export const ykOku = async (env, k, bos = null) => { const r = await depoIste(env, "/ayar-oku", { k }); return r && r.v != null ? JSON.parse(r.v) : bos; };
export const ykYaz = (env, k, v) => depoIste(env, "/ayar-yaz", { k, v: JSON.stringify(v) });
const sha256 = async (s) => [...new Uint8Array(await crypto.subtle.digest("SHA-256", new TextEncoder().encode(s)))].map((b) => b.toString(16).padStart(2, "0")).join("");

// ---------- Telegram: dar kapı ----------
export async function tg(c, metod, govde = {}) {
  const env = c.env;
  if (!TG_OKUMA.has(metod) && !TG_YAZMA.has(metod)) return { ok: false, description: `yeni düzen: ${metod} kapalı` };
  if (TG_YAZMA.has(metod)) {
    if (!c.izinli.has(String(govde.chat_id))) { c.reddedilen.push(`${metod} → izinsiz hedef`); return { ok: false, description: "yeni düzen: hedef izinli değil (kural 101)" }; }
    if (metod === "editMessageReplyMarkup" && !(c.d.kanal && String(govde.chat_id) === String(c.d.kanal.id))) { c.reddedilen.push(`${metod} → kanal dışı`); return { ok: false, description: "yeni düzen: düğme sadece yeni kanalda eklenir (kural 125)" }; }
    if (c.gonderim >= TUR_GONDERIM) return { ok: false, description: "bu turun gönderim sınırı doldu" };
    c.gonderim++;
  }
  const anahtar = String(env.BOT_TOKEN || "").trim();
  try {
    const r = await fetch(`https://api.telegram.org/bot${anahtar}/${metod}`, { method: "POST", headers: { "content-type": "application/json" }, body: JSON.stringify(govde) });
    return await r.json().catch(() => ({ ok: false, description: `HTTP ${r.status}` }));
  } catch (e) { return { ok: false, description: String((e && e.message) || e).split(anahtar).join("***").slice(0, 120) }; }
}
// SİLME (Patron'un tek seferlik yazılı emri — kural 6, 104, 109). Genel "tg" yolunda silme yoktur. Bu çağrı SADECE yeni kanalda ve SADECE
// c.silinebilir içindeki mesajları siler: emirdeki modelin KENDİ kayıtlı paylaşım mesajları (albüm + düğmeli mesaj), Venom'un kapısından
// geçtikten sonra. Kanalın adı, logosu, açıklaması ve model olmayan mesajlar bu yoldan silinemez. Tur başına en çok SIL_TUR mesaj.
async function tgSil(c, mesaj) {
  const kanal = c.d.kanal && c.d.kanal.id, no = Number(mesaj);
  if (!kanal || !(no > 0) || !(c.silinebilir instanceof Set) || !c.silinebilir.has(no)) { c.reddedilen.push("silme → emirde olmayan mesaj"); return { ok: false, description: "silme reddedildi: emirdeki modelin kayıtlı paylaşımı değil" }; }
  if ((c.silinenSayi = (c.silinenSayi || 0) + 1) > SIL_TUR) return { ok: false, description: "silme reddedildi: bu turun silme sınırı doldu" };
  const anahtar = String(c.env.BOT_TOKEN || "").trim();
  try {
    const r = await fetch(`https://api.telegram.org/bot${anahtar}/deleteMessage`, { method: "POST", headers: { "content-type": "application/json" }, body: JSON.stringify({ chat_id: kanal, message_id: no }) });
    return await r.json().catch(() => ({ ok: false, description: `HTTP ${r.status}` }));
  } catch (e) { return { ok: false, description: String((e && e.message) || e).split(anahtar).join("***").slice(0, 120) }; }
}
const yaz = (c, chat, text, ek = {}) => tg(c, "sendMessage", { chat_id: chat, text: String(text).slice(0, 4000), ...ek });
const cevapla = (c, chat, mesaj, text) => yaz(c, chat, text, mesaj ? { reply_parameters: { message_id: mesaj, allow_sending_without_reply: true } } : {});
const patronlar = (c) => (c.k.patron || []).map((p) => p.id);
const patronMu = (c, id) => patronlar(c).some((p) => String(p) === String(id));
const patronaYaz = async (c, text) => { for (const p of patronlar(c)) await yaz(c, p, text); };

// ---------- model alanları ----------
function alanEkle(alan, yazi) {
  const z = grupYazisiCoz(yazi);
  if (z.kodlar.length === 1) { alan.kod = z.kod; delete alan.cokKod; } else if (z.kodlar.length > 1 && !alan.kod) alan.cokKod = z.kodlar.slice(0, 4);
  if (z.renkler.length) alan.renkler = z.renkler.map((x) => x.anahtar);
  if (z.bilinmeyen.length) alan.bilinmeyen = z.bilinmeyen.slice(0, 4); else if (z.renkler.length || z.renkIsaretli) delete alan.bilinmeyen;
  // Renk ZORUNLU DEĞİL (Patron, 28 Aralık). Sadece "renk: …" diye yazılıp anlaşılamadıysa sorulur (uydurulmaz); "renk yok" cevabı soruyu kapatır.
  if ((alan.renkler || []).length) delete alan.renkSor; else if (z.renkIsaretli) { if (z.bilinmeyen.length) alan.renkSor = true; else delete alan.renkSor; }
  if (z.bedenler) alan.bedenler = z.bedenler;
  if (z.seri) alan.seri = z.seri; // seri bilgisi sadece Kamil yazdıysa (uydurulmaz)
  return alan;
}
export const eksikler = (alan) => [!alan.kod && (alan.cokKod ? "tek_kod" : "kod"), Boolean(alan.renkSor) && !(alan.renkler || []).length && "renk", !alan.bedenler && "beden"].filter(Boolean);
function eksikYazisi(alan) {
  const ad = { kod: "model kodu", tek_kod: `tek model kodu (yazıda birden fazla kod var: ${(alan.cokKod || []).join(", ")})`, renk: `renk (anlayamadım: "${(alan.bilinmeyen || []).join(" ")}"; renk yoksa "renk yok" yazın)`, beden: "beden" };
  return eksikler(alan).map((x) => ad[x]).join(", ");
}
function soruYazisi(alan) {
  if (!alan.kod && !alan.cokKod && !alan.bedenler && !alan.renkSor) return `Bu fotoğrafın kodu yok. Kodu ve bedeni bu mesaja cevap olarak yazın. ${ORNEK}`;
  return `${alan.kod ? `${alan.kod}: ` : "Bu fotoğrafta "}eksik: ${eksikYazisi(alan)}. Bu mesaja cevap olarak yazın. ${ORNEK}`;
}
const modelYazisi = (m) => altYaziGrup({ kod: m.kod, renkler: (m.renkler || []).map(renkCevir), bedenler: m.bedenler, seri: m.seri || null }); // cümlesiz kalıp (özel deneme)
// Medya: [tür, dosya, mesaj, { u: fotoğrafın değişmeyen kimliği, o: orta boy (~800 piksel: okuma ve onay kartı), k: küçük boy (~320 piksel) }].
// Beyne ilk kare orta boyda, öbür kareler küçük boyda okutulur (boy karesini seçmeye yeter, daha ucuz); videonun küçük görüntüsü okunur.
// Kanala her zaman en büyük boy gider; fotoğraf değiştirilmez, kesilmez.
function medyaAl(m) {
  if (m.photo && m.photo.length) {
    const boy = (x) => Math.max(x.width || 0, x.height || 0);
    const b = m.photo[m.photo.length - 1], orta = m.photo.filter((x) => boy(x) <= 1000).pop() || m.photo[0], kucuk = m.photo.filter((x) => boy(x) >= 200 && boy(x) <= 400).pop() || null;
    return ["f", b.file_id, m.message_id, { u: b.file_unique_id || b.file_id, o: orta.file_id, ...(kucuk && kucuk.file_id !== orta.file_id ? { k: kucuk.file_id } : {}) }];
  }
  if (m.video) { const k = m.video.thumbnail || m.video.thumb || null; return ["v", m.video.file_id, m.message_id, { u: m.video.file_unique_id || m.video.file_id, o: k ? k.file_id : null }]; }
  return null;
}
// Beyne okutulacak kareler: modelin BÜTÜN fotoğrafları (gruba atıldığı sırayla); hiç fotoğraf yoksa ilk videonun küçük görüntüsü.
// orta: true → bu kare onay kartı için indirilen orta boyla aynıdır (ikinci kez indirilmez).
function kareListesi(m) {
  const f = (m.medya || []).filter((x) => x[0] === "f" && x[2] && x[2].u).slice(0, 10);
  if (f.length) return f.map((x, i) => { const orta = i === 0 || !x[2].k; return { u: x[2].u, fid: orta ? x[2].o || x[1] : x[2].k, orta, foto: true }; });
  const v = (m.medya || []).find((x) => x[0] === "v" && x[2] && x[2].o);
  return v ? [{ u: v[2].u, fid: v[2].o, orta: false, foto: false }] : [];
}
const kanaldanIletilmis = (m) => Boolean((m.forward_origin && m.forward_origin.type === "channel") || m.forward_from_chat);
const STOK_ISTEGI = /sold\s*out|soldout|t[üu]kendi|stokta yok|sat[ıi]ld[ıi] bitti|kanaldan (sil|kald[ıi]r)|\bsil\b|sil(in|elim|sin)\b|kald[ıi]r/i;
// Medyayı gönderir. Tek medya → sendPhoto / sendVideo, düğmeler medyanın altında. Birden fazla → sendMediaGroup (yazı ilk medyada);
// albüme düğme konamadığı için hemen altına düğmeli tek kısa mesaj atılır (kural 125). Dönüş: medyanın Telegram cevabı (+ not: kısa mesajın cevabı).
// Yazı Telegram'a HTML biçimiyle gider (kalın / italik / alıntı kutusu).
// sec: { sayfa: site düğmesi modelin kendi sayfasına gitsin mi, sessiz: bildirim sessiz gitsin mi (gece modu), cevap: kısa mesaj şu mesaja cevap olsun }
const dugmeNotu = (c, chat, kod, sec = {}) => tg(c, "sendMessage", { chat_id: chat, text: albumNotu(kod), parse_mode: "HTML", reply_markup: kanalDugmeleri(kod, { sayfa: Boolean(sec.sayfa) }), link_preview_options: { is_disabled: true }, ...(sec.sessiz ? { disable_notification: true } : {}), ...(sec.cevap ? { reply_parameters: { message_id: sec.cevap, allow_sending_without_reply: true } } : {}) });
async function medyaGonder(c, chat, medya, yazi, kod = null, sec = {}) {
  const l = (medya || []).slice(0, 10), dugme = kod ? { reply_markup: kanalDugmeleri(kod, { sayfa: Boolean(sec.sayfa) }) } : {}, ses = sec.sessiz ? { disable_notification: true } : {};
  if (!l.length) return { ok: false, description: "medya yok" };
  if (l.length === 1) return tg(c, l[0][0] === "v" ? "sendVideo" : "sendPhoto", { chat_id: chat, [l[0][0] === "v" ? "video" : "photo"]: l[0][1], caption: yazi, parse_mode: "HTML", ...dugme, ...ses });
  const r = await tg(c, "sendMediaGroup", { chat_id: chat, media: l.map((x, i) => ({ type: x[0] === "v" ? "video" : "photo", media: x[1], ...(i === 0 ? { caption: yazi, parse_mode: "HTML" } : {}) })), ...ses });
  if (r.ok && kod) r.not = await dugmeNotu(c, chat, kod, sec);
  return r;
}
const denemeEki = (d, alan) => `Denetim (kural 117): ${d.ok ? "geçti" : `KALDI — ${d.sorunlar.join("; ")}`}\nDüğmeler: ${dugmeAdlari(alan.kod)}\nBu denemede vurucu cümle yok: cümleyi gruptaki modelde fotoğraftan yazarım.${(alan.renkler || []).length ? "" : "\nRenk yazılmamış: bu denemede renk yok (gruptaki modelde rengi fotoğraftan okurum)."}${(alan.bilinmeyen || []).length ? `\nAlt yazıya girmeyen söz: ${alan.bilinmeyen.join(" ")}` : ""}`;

// ---------- Patron'u ve grubu tanıma ----------
async function eslesmeDene(c, m) {
  if (c.eslesme === undefined) c.eslesme = await c.env.KAYIT.get("duzen:eslesme", "json").catch(() => null);
  const e = c.eslesme;
  if (!e || !e.ozet || !(c.simdi <= Number(e.bitis))) return false;
  if (!c.d.eslesme || c.d.eslesme.ozet !== e.ozet) c.d.eslesme = { ozet: e.ozet, yanlis: 0, kullanilan: 0 };
  const s = c.d.eslesme;
  if (s.kullanilan >= (Number(e.kalan) || 2) || s.yanlis >= ESLESME_YANLIS) return false;
  const rakam = String(m.text || "").replace(/\D/g, "");
  if (rakam.length < 8) return false;
  c.degisti = true;
  if ((await sha256(rakam)) !== e.ozet) { s.yanlis++; return false; }
  s.kullanilan++;
  c.k.patron = [...(c.k.patron || []), { id: m.from.id, ad: kisiAdi(m.from), zaman: c.simdi }];
  c.kDegisti = true; c.izinli.add(String(m.from.id));
  await defterKural(c.env, "kemal", "Patron hesabı eşleşme koduyla tanındı", { neden: "tek seferlik kod doğru", kapi: { kurallar: [101, 123], surum: c.kapi.surum } });
  await yaz(c, m.from.id, "Tanıdım — Patron hesabı kaydedildi.\n\nDeneme için bana kodlu bir fotoğraf gönder (yazısı örneğin: 3701 siyah kırmızı 38-44). Alt yazıyı sadece sana gösteririm.\n\nKanala paylaşım: gruptaki her modelin onay kartı Venom'dan gelir; onaylanmayan model paylaşılmaz.");
  for (const [id, a] of Object.entries(c.d.adayGrup || {})) if (String(a.ekleyen) === String(m.from.id) && !c.k.grup) await grupBagla(c, { id: Number(id), title: a.ad }, m.from, a.yonetici);
  return true;
}
async function grupBagla(c, sohbet, ekleyen, yonetici, neden = "Patron hesabı botu gruba ekledi") {
  c.k.grup = { id: sohbet.id, ad: sohbet.title || "", ekleyen: ekleyen.id, zaman: c.simdi, yonetici: Boolean(yonetici) };
  c.kDegisti = true; c.izinli.add(String(sohbet.id));
  if (c.d.adayGrup) delete c.d.adayGrup[String(sohbet.id)];
  await defterKural(c.env, "kemal", `Fotoğraf grubu bağlandı: ${String(sohbet.title || "").slice(0, 60)}`, { neden, kapi: { kurallar: [114], surum: c.kapi.surum } });
  await patronaYaz(c, `Fotoğraf grubuna bağlandım: "${sohbet.title || ""}". Modelleri sadece buradan alacağım.${yonetici ? "" : "\n\nDİKKAT: Grupta yönetici değilim, fotoğrafları göremem. Beni grupta yönetici yap."}`);
}
async function uyelikDegisti(c, u) {
  const sohbet = u.chat || {}, yeni = u.new_chat_member || {};
  if (!yeni.user || !c.d.bot || yeni.user.id !== c.d.bot.id) return;
  if (sohbet.type !== "group" && sohbet.type !== "supergroup") return;
  const icerde = yeni.status === "member" || yeni.status === "administrator", yonetici = yeni.status === "administrator";
  c.degisti = true;
  if (c.k.grup && c.k.grup.id === sohbet.id) {
    if (icerde) { if (c.k.grup.yonetici !== yonetici || c.k.grup.cikti) { c.k.grup.yonetici = yonetici; delete c.k.grup.cikti; c.kDegisti = true; if (yonetici) await patronaYaz(c, `Grupta yönetici oldum: "${sohbet.title || ""}". Artık fotoğrafları görüyorum.`); } }
    else { c.k.grup.cikti = c.simdi; c.kDegisti = true; await patronaYaz(c, `Fotoğraf grubundan çıkarıldım: "${sohbet.title || ""}". Yeni model alamıyorum.`); }
    return;
  }
  if (!icerde) { if (c.d.adayGrup) delete c.d.adayGrup[String(sohbet.id)]; return; }
  if (!c.k.grup && u.from && patronMu(c, u.from.id)) return grupBagla(c, sohbet, u.from, yonetici);
  const aday = (c.d.adayGrup = c.d.adayGrup || {});
  aday[String(sohbet.id)] = { ad: String(sohbet.title || "").slice(0, 80), ekleyen: u.from ? u.from.id : 0, ekleyenAd: kisiAdi(u.from), yonetici, zaman: c.simdi };
  for (const id of Object.keys(aday).sort((a, b) => aday[a].zaman - aday[b].zaman).slice(0, -5)) delete aday[id];
  if (c.k.grup) await patronaYaz(c, `Başka bir gruba eklendim: "${sohbet.title || ""}". Dinlemiyorum; fotoğraf grubu zaten bağlı ("${c.k.grup.ad}").`);
  else if (patronlar(c).length) await patronaYaz(c, `"${sohbet.title || ""}" grubuna tanımadığım bir hesap (${kisiAdi(u.from)}) beni ekledi. O hesap senin ise, o hesaptan da bana eşleşme kodunu gönder; grup o zaman bağlanır.`);
}

// ---------- stok işi istenirse: reddet (kural 104) ----------
async function stokIstegiReddet(c, chat, mesaj, metin) {
  const is = /sold\s*out|soldout|t[üu]kendi|stokta yok|bitti/i.test(metin) ? "sold_out" : "model_silme";
  const r = await isKapisi(c.env, "kemal", is, { kod: (grupYazisiCoz(metin).kodlar || [])[0] || null, simdi: c.simdi });
  if (r.izin) return false; // kitap bir gün açarsa bu yol yine de iş yapmaz; sadece ret yazısı vermez
  await cevapla(c, chat, mesaj, `Yapmıyorum: ${r.neden}.\nSOLD OUT ve silme şu an hiçbir botta yok.`);
  return true;
}

// ---------- gelen mesajlar ----------
async function ozelMesaj(c, m) {
  if (!m.from || m.from.is_bot) return;
  if (!patronMu(c, m.from.id)) { await eslesmeDene(c, m); return; } // tanımadığı kişiye cevap YOK
  const metin = String(m.text || m.caption || "").trim(), medya = medyaAl(m);
  if (medya && m.media_group_id && !m.caption) return; // albümün yazısız parçaları: yazılı parça zaten cevaplanır
  if (medya || grupYazisiCoz(metin).kodlar.length) {
    if (STOK_ISTEGI.test(metin) && (await stokIstegiReddet(c, m.chat.id, m.message_id, metin))) return;
    const k = await isKapisi(c.env, "kemal", "deneme_alt_yazisi", { simdi: c.simdi });
    if (!k.izin) return void (await cevapla(c, m.chat.id, m.message_id, `Yapmıyorum: ${k.neden}.`));
    const alan = alanEkle({}, metin), e = eksikler(alan);
    if (e.length) return void (await cevapla(c, m.chat.id, m.message_id, `Alt yazı yazamam — eksik: ${eksikYazisi(alan)}.\nFotoğrafı yazısıyla birlikte gönder. ${ORNEK}\n\n(Grupta böyle bir fotoğraf gelirse bunu sana değil, gruba — Kamil'e — sorarım; cevap gelmeden paylaşmam.)`));
    const yazi = modelYazisi(alan), d = kanalLint(yazi, { kod: alan.kod });
    const r = medya ? await medyaGonder(c, m.chat.id, [[medya[0], medya[1]]], yazi, alan.kod) : await yaz(c, m.chat.id, yazi, { parse_mode: "HTML", reply_markup: kanalDugmeleri(alan.kod), link_preview_options: { is_disabled: true } });
    if (!r.ok) return void (await cevapla(c, m.chat.id, m.message_id, `Deneme gösterilemedi: ${r.description}`));
    await yaz(c, m.chat.id, `DENEME — yukarıdaki sadece sana gösterildi; kanala gitmedi, kayda alınmadı.\n${denemeEki(d, alan)}${m.media_group_id ? "\nAlbümde bütün fotoğraflar birlikte gider; düğmeler albümün hemen altındaki kısa mesajda olur." : ""}\nModeller sadece fotoğraf grubundan alınır.`);
    await defterKural(c.env, "kemal", `${alan.kod} alt yazı ön gösterimi Patron'a yazıldı (kanala gitmedi)`, { kod: alan.kod, neden: "Patron özelden denedi", kapi: k });
    return;
  }
  if (STOK_ISTEGI.test(metin) && (await stokIstegiReddet(c, m.chat.id, m.message_id, metin))) return;
  if (/^\/?(durum|start)\b/i.test(metin)) return void (await yaz(c, m.chat.id, await durumYazisi(c)));
  await yaz(c, m.chat.id, "Ben Kemal. Tek işim: fotoğraf grubuna koduyla atılan yeni modellerin alt yazısını yazmak.\nDeneme: bana kodlu bir fotoğraf gönder. Durum için: durum\nBaşka işler Venom'dan geçer.");
}
async function durumYazisi(c) {
  const idx = (await ykOku(c.env, "yk:modeller", {})) || {}, kodlar = Object.keys(idx);
  return [
    `Kemal — kitap ${c.kapi.surum}`,
    `Fotoğraf grubu: ${c.k.grup ? `"${c.k.grup.ad}"${c.k.grup.cikti ? " (çıkarıldım)" : c.k.grup.yonetici ? "" : " — yönetici DEĞİLİM, fotoğrafları göremem"}` : "bağlı değil"}`,
    `Model: ${kodlar.length} (kanala çıkmış: ${kodlar.filter((k) => idx[k].son).length} · alt yazısı hazır, sırada: ${kodlar.filter((k) => idx[k].y && !idx[k].son).length} · alt yazı bekleyen: ${kodlar.filter((k) => !idx[k].y && !idx[k].son).length})`,
    `Cevap beklenen fotoğraf: ${Object.values(c.d.albumler || {}).filter((a) => a.soruldu).length}`,
    `Kanal: ${c.kilit.dur ? "DURDURULDU (Patron \"paylaşım başlasın\" diyene kadar)" : c.kanalAcik ? `AÇIK${c.gece ? " (bu gece: 3 dakikada bir, sessiz)" : ""}` : "KAPALI (Patron onayı bekleniyor)"}`,
  ].join("\n");
}
async function grupMesaji(c, m, duzenleme) {
  if (m.migrate_to_chat_id) { c.izinli.add(String(m.migrate_to_chat_id)); c.k.grup.id = m.migrate_to_chat_id; c.kDegisti = true; return; }
  const adsizYonetici = m.sender_chat && m.sender_chat.id === m.chat.id;
  if (!adsizYonetici && (!m.from || m.from.is_bot)) return;
  const kim = adsizYonetici ? { id: 0, ad: "grup yöneticisi" } : { id: m.from.id, ad: kisiAdi(m.from) };
  const albumler = (c.d.albumler = c.d.albumler || {}), medya = medyaAl(m);
  if (medya) {
    const a = m.media_group_id ? `g${m.media_group_id}` : `m${m.message_id}`;
    if (duzenleme && !albumler[a]) return; // sonuçlanmış fotoğrafın yazısı sonradan düzenlendi: yeniden atılmasını bekleriz
    const al = (albumler[a] = albumler[a] || { kim, mesajlar: [], medya: [], alan: {}, ilk: m.date, son: m.date, soruldu: 0 });
    if (!al.mesajlar.includes(m.message_id)) { al.mesajlar.push(m.message_id); al.medya.push(medya); al.son = Math.max(al.son, m.date); }
    if (m.caption) { alanEkle(al.alan, m.caption); if (duzenleme) al.son = c.simdi; }
    if (kanaldanIletilmis(m)) al.iletilmis = true;
    c.degisti = true;
    return;
  }
  if (m.document && /^(image|video)\//.test(String(m.document.mime_type || ""))) {
    if (await sorabilir(c)) await cevapla(c, m.chat.id, m.message_id, "Bunu dosya olarak attınız; alamıyorum. Fotoğraf (ya da video) olarak atın.");
    return;
  }
  const metin = String(m.text || "").trim();
  if (!metin || duzenleme) return;
  const cevapId = m.reply_to_message && m.reply_to_message.message_id;
  let hedef = cevapId ? Object.values(albumler).find((a) => a.soruMesaj === cevapId || a.mesajlar.includes(cevapId)) : null;
  if (!hedef && !cevapId) hedef = Object.values(albumler).filter((a) => a.kim.id === kim.id && eksikler(a.alan).length && !a.iletilmis).sort((x, y) => y.son - x.son)[0] || null;
  const z = grupYazisiCoz(metin);
  if (hedef && (z.kodlar.length || z.renkler.length || z.bedenler || z.renkIsaretli)) { alanEkle(hedef.alan, metin); hedef.son = Math.max(hedef.son, m.date); hedef.cevap = c.simdi; c.degisti = true; return; }
  if (await renkCevabi(c, z, metin, cevapId)) return;
  if (STOK_ISTEGI.test(metin) && z.kodlar.length) await stokIstegiReddet(c, m.chat.id, m.message_id, metin);
}
const sorabilir = async (c) => (await isKapisi(c.env, "kemal", "kodsuz_foto_sorusu", { simdi: c.simdi })).izin;
const idxAl = async (c) => (c.idx = c.idx || (await ykOku(c.env, "yk:modeller", {})) || {});
// Kemal fotoğraftan rengi okuyamayıp grupta sorduysa: Kamil'in cevabı (soruya cevap olarak ya da "5068 siyah" diye) modele yazılır.
// Renk Kamil'in yazdığıdır; fotoğraf yeniden okutulmaz, vurucu cümle o renkten yazılır.
async function renkCevabi(c, z, metin, cevapId) {
  const idx = await idxAl(c);
  const kod = Object.keys(idx).find((k) => idx[k].soru && !idx[k].son && ((cevapId && idx[k].soruMesaj === cevapId) || (z.kodlar.length === 1 && z.kod === k)));
  if (!kod || !z.renkler.length) return false; // "renk yok" soruyu KAPATMAZ (Patron, 29 Aralık: cümlesiz paylaşım yok) — model renk ya da daha net fotoğraf bekler
  const m = await ykOku(c.env, `yk:m:${kod}`, null);
  if (!m) return false;
  m.renkler = z.renkler.map((x) => x.anahtar); m.kalip = true; m.okuma = null; m.yazi = null; m.guncel = c.simdi;
  await ykYaz(c.env, `yk:m:${kod}`, m);
  delete idx[kod].soru; delete idx[kod].soruMesaj; delete idx[kod].y; delete idx[kod].yh; delete idx[kod].t; delete idx[kod].yr; c.idxDegisti = true;
  await defterKural(c.env, "kemal", `${kod} rengi grupta cevaplandı: ${m.renkler.length ? m.renkler.join(", ") : "renk yok"}`, { kod, neden: "renk Kamil'in yazdığıdır; uydurulmaz", kapi: { kurallar: [115, 117], surum: c.kapi.surum } });
  return true;
}

async function guncelleme(c, u) {
  if (u.my_chat_member) return uyelikDegisti(c, u.my_chat_member);
  if (u.edited_channel_post) return kanalDuzeltmesi(c, u.edited_channel_post);
  const m = u.message || u.edited_message;
  if (!m || !m.chat) return;
  if (m.chat.type === "private") { if (u.message) await ozelMesaj(c, m); return; }
  if (c.k.grup && !c.k.grup.cikti && m.chat.id === c.k.grup.id) return grupMesaji(c, m, Boolean(u.edited_message));
  if (!c.k.grup && (m.chat.type === "group" || m.chat.type === "supergroup") && (await grupTani(c, m.chat))) await grupMesaji(c, m, Boolean(u.edited_message));
}
// Kanalda bir paylaşımın yazısı sonradan düzeltildi (kanal yöneticisi değiştirdi): Kemal sadece NOT EDER; sitedeki yazıyı Selin'in
// adımı düzeltir (kural 119). Başka kanalın ya da tanımadığı bir paylaşımın düzeltmesi sayılmaz.
async function kanalDuzeltmesi(c, p) {
  if (!c.d.kanal || !p.chat || p.chat.id !== c.d.kanal.id || typeof p.caption !== "string") return;
  const idx = await idxAl(c), kod = Object.keys(idx).find((k) => idx[k].son && idx[k].km === p.message_id);
  if (!kod) return;
  c.d.duzeltme = { ...(c.d.duzeltme || {}), [kod]: { yazi: p.caption.slice(0, 1024), zaman: c.simdi } }; c.degisti = true;
}
// "Gruba eklendi" haberi kaçtıysa (bot, Patron hesabı tanınmadan önce eklenmiş ya da haber Telegram'da beklerken silinmiş — ders 94):
// grup bağlı değilken bir gruptan mesaj gelirse Telegram'a sorulur; o grubun SAHİBİ ya da YÖNETİCİSİ tanınan Patron hesabıysa grup bağlanır
// ve gelen mesaj işlenir. Başka kimsenin grubu bağlanmaz. Aynı grup için 10 dakikada bir kereden fazla sorulmaz.
async function grupTani(c, sohbet) {
  if (!patronlar(c).length || !c.d.bot) return false;
  const aday = (c.d.adayGrup = c.d.adayGrup || {}), a = aday[String(sohbet.id)] || {};
  if (a.bakildi && c.simdi - a.bakildi < 600 && c.simdi >= a.bakildi) return false;
  aday[String(sohbet.id)] = { ad: String(sohbet.title || "").slice(0, 80), ekleyen: 0, ekleyenAd: "", yonetici: false, zaman: c.simdi, ...a, bakildi: c.simdi }; c.degisti = true;
  for (const id of Object.keys(aday).sort((x, y) => aday[x].zaman - aday[y].zaman).slice(0, -5)) delete aday[id];
  let sahip = null;
  for (const p of c.k.patron || []) {
    const u = await tg(c, "getChatMember", { chat_id: sohbet.id, user_id: p.id });
    if (u.ok && u.result && (u.result.status === "creator" || u.result.status === "administrator")) { sahip = p; break; }
  }
  if (!sahip) return false;
  const ben = await tg(c, "getChatMember", { chat_id: sohbet.id, user_id: c.d.bot.id });
  await grupBagla(c, sohbet, { id: sahip.id }, Boolean(ben.ok && ben.result && ben.result.status === "administrator"), "grubun sahibi / yöneticisi tanınan Patron hesabı");
  return true;
}

// ---------- albümleri sonuçlandır: tamamsa model, eksikse gruba (Kamil'e) soru ----------
async function albumleriBitir(c) {
  const albumler = c.d.albumler || {};
  for (const [a, al] of Object.entries(albumler).sort((x, y) => x[1].ilk - y[1].ilk)) {
    if (c.simdi - al.son < ALBUM_BEKLE) continue;
    if (c.simdi - al.ilk > ALBUM_OMUR) { // 3 gündür sonuçlanmadı (kod gelmedi): bırakılır, paylaşılmaz
      await defterKural(c.env, "kemal", "Sonuçlanmayan fotoğraf bırakıldı (3 gün)", { neden: "kod / beden gelmedi; paylaşılmadı", kapi: { kurallar: [115], surum: c.kapi.surum } });
      delete albumler[a]; c.degisti = true; continue;
    }
    const ilkMesaj = Math.min(...al.mesajlar);
    if (al.iletilmis) {
      if (await sorabilir(c)) await cevapla(c, c.k.grup.id, ilkMesaj, "Bu fotoğraf başka bir kanaldan iletilmiş. Eski fotoğraf paylaşılmaz; yeni çekimi doğrudan buraya atın.");
      await defterKural(c.env, "kemal", "Kanaldan iletilmiş fotoğraf alınmadı", { neden: "eski fotoğraf paylaşılmaz", kapi: { kurallar: [114], surum: c.kapi.surum } });
      delete albumler[a]; c.degisti = true; continue;
    }
    const e = eksikler(al.alan);
    if (!e.length) { if (await modelKaydet(c, al)) { delete albumler[a]; c.degisti = true; } continue; }
    if (!al.soruldu || (al.cevap && al.cevap > al.soruldu)) { // ilk soru ya da cevap geldi ama hâlâ eksik: bir kez daha, neyin eksik kaldığını söyle
      const k = await isKapisi(c.env, "kemal", "kodsuz_foto_sorusu", { simdi: c.simdi });
      if (!k.izin) continue;
      const r = await cevapla(c, c.k.grup.id, ilkMesaj, soruYazisi(al.alan));
      if (!r.ok) { c.hata = `gruba soru gitmedi: ${r.description}`; continue; }
      al.soruldu = c.simdi; al.soruMesaj = r.result.message_id; c.degisti = true;
      await defterKural(c.env, "kemal", `Eksik (${e.join(", ")}) gruba — Kamil'e — soruldu${al.alan.kod ? `: ${al.alan.kod}` : ""}`, { kod: al.alan.kod || null, neden: "kod / beden olmadan paylaşılmaz; soru Patron'a gitmez", kapi: k });
    }
  }
}
async function modelKaydet(c, al) {
  const k = await isKapisi(c.env, "kemal", "grup_fotograf_alma", { kod: al.alan.kod, simdi: c.simdi });
  if (!k.izin) return false;
  const kod = al.alan.kod, idx = (c.idx = c.idx || (await ykOku(c.env, "yk:modeller", {})) || {});
  const eski = idx[kod] ? await ykOku(c.env, `yk:m:${kod}`, null) : null;
  const yeniMedya = al.medya.slice().sort((x, y) => x[2] - y[2]).map((x) => [x[0], x[1], x[3] || null]);
  const ekle = eski && !eski.son && c.simdi - eski.guncel < 1800; // aynı model yarım saat içinde ikinci kez geldi: fotoğraflar eklenir
  const ayni = ekle && eski.bedenler === al.alan.bedenler && JSON.stringify(eski.renkler || []) === JSON.stringify(al.alan.renkler || []) && JSON.stringify(eski.seri || null) === JSON.stringify(al.alan.seri || null); // bilgi değişmediyse yazı ve onay kalır
  const model = { kod, renkler: al.alan.renkler || [], ...((al.alan.bilinmeyen || []).length ? { bilinmeyen: al.alan.bilinmeyen } : {}), bedenler: al.alan.bedenler, ...(al.alan.seri ? { seri: al.alan.seri } : {}), medya: (ekle ? [...eski.medya, ...yeniMedya] : yeniMedya).slice(0, 10), geldi: eski ? eski.geldi : c.simdi, guncel: c.simdi, kim: al.kim, mesaj: Math.min(...al.mesajlar), son: eski ? eski.son : 0,
    ...(eski && (ekle || eski.son) && eski.kart ? { kart: eski.kart } : {}), ...(eski && eski.maliyet ? { maliyet: eski.maliyet } : {}),
    ...(eski && (eski.son || ayni) ? { okuma: eski.okuma || null, yazi: eski.yazi || null, yaziZaman: eski.yaziZaman || 0, ...(eski.kalip && eski.yazi ? { kalip: true } : {}), ...(eski.kanalMesaj ? { kanalMesaj: eski.kanalMesaj } : {}), ...(eski.dugme ? { dugme: eski.dugme } : {}) } : {}) };
  await ykYaz(c.env, `yk:m:${kod}`, model);
  // g: gruba SON geliş. Venom'un onay kartı bu andan eskiyse geçersizdir (model yeniden atıldı: yeni kart gider, eski onay / "paylaşma" sayılmaz).
  idx[kod] = { geldi: model.geldi, g: c.simdi, son: model.son, ...(model.yazi && idx[kod] && idx[kod].y ? { y: idx[kod].y, ...(idx[kod].t ? { t: idx[kod].t } : {}), ...(ekle ? { kme: 1 } : {}) } : {}), ...(idx[kod] && idx[kod].sd ? { sd: 1 } : {}), ...(idx[kod] && idx[kod].st ? { st: idx[kod].st } : {}), ...(idx[kod] && idx[kod].km ? { km: idx[kod].km } : {}) }; c.idxDegisti = true;
  await defterKural(c.env, "kemal", `${kod} gruptan alındı: ${model.renkler.length ? model.renkler.join(", ") : "renk yazılmamış"} · ${model.bedenler}${model.seri ? ` · seri ${model.seri.oran || model.seri.n}` : ""} · ${model.medya.length} medya`, { kod, neden: `${al.kim.ad} gruba koduyla attı`, kapi: k });
  return true;
}

// ---------- alt yazı: fotoğraflar BİR kez okunur (Opus), yazı kurulur, denetlenir; sonra Venom onay kartını Kamil'e götürür ----------
async function fotoIndir(c, fid, enFazla = FOTO_EN_FAZLA) {
  const f = await tg(c, "getFile", { file_id: fid });
  if (!f.ok || !f.result || !f.result.file_path) return { hata: `fotoğraf alınamadı: ${f.description || "yol yok"}` };
  if (Number(f.result.file_size) > enFazla) return { hata: "fotoğraf çok büyük" };
  const anahtar = String(c.env.BOT_TOKEN || "").trim();
  try {
    const r = await fetch(`https://api.telegram.org/file/bot${anahtar}/${f.result.file_path}`);
    if (!r.ok) return { hata: `fotoğraf indirilemedi (HTTP ${r.status})` };
    const bayt = await r.arrayBuffer();
    return bayt.byteLength && bayt.byteLength <= enFazla ? { bayt } : { hata: "fotoğraf boş ya da çok büyük" };
  } catch (e) { return { hata: `fotoğraf indirilemedi: ${String((e && e.message) || e).split(anahtar).join("***").slice(0, 80)}` }; }
}
// Onay kartı kanaldaki halin AYNISINI gösterir (Patron, 28 Aralık gece): Venom modelin bütün fotoğraf ve videolarını kendi anahtarıyla
// yükler (botların dosya kimlikleri birbirinde geçmez). Kemal her medyayı BİR kez indirir ve ortak kayda bırakır: fotoğrafın orta boyu,
// videonun kendisi. m.kart: { u: bayt sayısı | 0 (kartta gösterilemiyor: 20 MB'tan büyük video) }. zorunlu: false → inmeyen fotoğraf işi durdurmaz.
// Dönüş: { bayt: Map(u → ArrayBuffer) (bu turda inen fotoğraflar), degisti } | { hata }
export const kartAnahtari = (kod, u) => `yk:km:${kod}:${u}`;
async function kartMedyasi(c, m, { zorunlu = true } = {}) {
  const kart = (m.kart = m.kart || {}), bayt = new Map();
  let toplam = Object.values(kart).reduce((a, b) => a + (Number(b) || 0), 0), degisti = false;
  for (const x of (m.medya || []).slice(0, 10)) {
    const u = x[2] && x[2].u;
    if (!u || kart[u] != null) continue;
    const video = x[0] === "v", i = await fotoIndir(c, video ? x[1] : (x[2] && x[2].o) || x[1], video ? Math.min(VIDEO_EN_FAZLA, Math.max(1, KART_TOPLAM - toplam)) : FOTO_EN_FAZLA);
    if (i.hata && !video && zorunlu) return { hata: i.hata, degisti };
    if (i.hata) { kart[u] = 0; degisti = true; continue; } // büyük video (ya da üç denemede inmeyen fotoğraf) kartta gösterilemez; kanala yine gider
    await c.env.KAYIT.put(kartAnahtari(m.kod, u), i.bayt, { expirationTtl: KART_GUN * 86400 });
    kart[u] = i.bayt.byteLength; toplam += kart[u]; degisti = true;
    if (!video) bayt.set(u, i.bayt);
  }
  return { bayt, degisti };
}
// Son paylaşımların vurucu cümleleri (tekrar etmesin diye): [{ kod, en, fr, zaman }] — model başına son cümle, en çok 40 kayıt.
const cumleListesi = async (c) => (c.cumleler = c.cumleler || (await ykOku(c.env, "yk:cumleler", [])) || []);
async function cumleKaydet(c, kod, cumle) {
  if (!cumle) return;
  c.cumleler = [...(await cumleListesi(c)).filter((x) => x.kod !== kod), { kod, en: cumle.en, fr: cumle.fr, zaman: c.simdi }].slice(-CUMLE_LISTE);
  await ykYaz(c.env, "yk:cumleler", c.cumleler);
}
// Beyne gitmeden ÖNCE bütçe: tavan dolduysa model sırada bekler (silinmez). Dönüş: { ok } | { bekle: sebep }
async function butceVar(c) {
  const kitap = await kitapKesin(c.env, c.simdi);
  if (!kitap.ok) return { bekle: `kitap okunamadı: ${kitap.neden}` };
  const iz = butceIzni(await butceDurumu(c.env, c.simdi, kitap.metin, c.kanalAyar), "kemal", c.gunDur);
  if (!iz.ok) return { bekle: iz.neden };
  c.hesap = iz.b.hesap;
  return { ok: true };
}
const aiHatasi = (e) => String((e && e.message) || e).replace(/sk-[A-Za-z0-9_-]+/g, "***").slice(0, 100);
// Bir modelin alt yazısını üretir. Dönüş: { yazi, okuma, medya?, ai?, usd?, dusen?, kd } | { bekle: sebep, kd } | { sor: sebep, ai?, usd?, kd } | { hata, ai?, usd?, kd }
// kd: onay kartı medyası bu turda indi (model kaydı yazılmalı). medya: en net boy karesi ilk sıraya alınmış medya listesi.
async function yaziUret(c, m) {
  const km = await kartMedyasi(c, m, { zorunlu: !m.kalip }), kd = Boolean(km.degisti);
  if (km.hata) return { hata: km.hata, kd };
  // Cümlesiz kalıp: kutu + imza (fotoğraf okunamadı / yapay zekâ kapalı). okuma: varsa parça ve renk kalır, cümle yazılmaz.
  const kur = (okuma, ek = {}) => {
    let o = okuma, y = kayitYazisi({ ...m, okuma: o }), d = kanalLint(y, { kod: m.kod }), dusen = ek.dusen || null;
    if ((!y || !d.ok) && o && o.cumle) { dusen = dusen || (d.sorunlar || ["yazılamadı"])[0]; o = { ...o, cumle: null }; y = kayitYazisi({ ...m, okuma: o }); d = kanalLint(y, { kod: m.kod }); }
    if ((!y || !d.ok) && o) { dusen = dusen || (d.sorunlar || ["yazılamadı"])[0]; o = null; y = kayitYazisi({ ...m, okuma: null }); d = kanalLint(y, { kod: m.kod }); }
    return y && d.ok ? { yazi: y, okuma: o, ...ek, ...(dusen ? { dusen } : {}), kd } : { hata: `alt yazı kurala uymuyor: ${(d.sorunlar || ["yazılamadı"]).join("; ")}`, ...ek, kd };
  };
  if (!claudeVar(c.env)) return { bekle: "yapay zekâ anahtarı bağlı değil", kd }; // CÜMLESİZ PAYLAŞIM YOK (Patron, 29 Aralık): modeller bekler, silinmez
  const onceki = (await cumleListesi(c)).filter((x) => x.kod !== m.kod);
  if (m.kalip) { // Kamil rengi kendisi yazdı (fotoğraf net değildi) ya da fotoğraf üç kez okunamadı: fotoğraf okutulmaz; cümle Kamil'in renginden yazılır
    const renkler = (m.renkler || []).map(renkCevir).filter(Boolean).map((r) => ({ en: r.en, fr: r.fr }));
    if (!renkler.length) return { cumlesiz: "renk de yazılmamış", kd }; // cümle yazılacak bilgi yok: Kamil'e sorulur
    const b = await butceVar(c);
    if (b.bekle) return { bekle: b.bekle, kd };
    let r;
    try { r = await cumleYaz(c.env, { renkler, onceki, hesap: c.hesap || c.simdi }); }
    catch (e) { if (bakiyeHatasi(e)) { await bakiyeKaydi(c.env, "kemal", c.simdi); return { bekle: "yapay zekâ hesabının bakiyesi yok", kd }; } return { hata: `cümle yazılamadı: ${aiHatasi(e)}`, ai: true, kd }; }
    const s = r.ok ? cumleSec(r.secenekler, r.secim, onceki) : { cumle: null, dusen: [r.neden] };
    if (!s.cumle) return { hata: `vurucu cümle yazılamadı: ${s.dusen[0] || "seçenek yok"}`, ai: true, usd: r.usd || 0, kd }; // yeniden denenir
    return kur({ parca: "", renkler: [], detay: "", cumle: s.cumle, foto: null }, { ai: true, usd: r.usd || 0 });
  }
  const kareler = kareListesi(m);
  if (!kareler.length) return { sor: "okunacak fotoğraf yok", kd };
  const anahtar = `yk:o2:${yaziOzeti(kareler.map((x) => x.u).sort().join(","))}`;
  let o = await ykOku(c.env, anahtar, null), ai = false, usd = 0; // AYNI FOTOĞRAFLAR İKİ KEZ OKUTULMAZ
  if (!o) {
    const b = await butceVar(c);
    if (b.bekle) return { bekle: b.bekle, kd };
    const baytlar = [];
    for (const k of kareler) {
      let bayt = k.orta ? km.bayt.get(k.u) || (await c.env.KAYIT.get(kartAnahtari(m.kod, k.u), "arrayBuffer").catch(() => null)) : null;
      if (!bayt) { const i = await fotoIndir(c, k.fid); if (i.hata) return { hata: i.hata, kd }; bayt = i.bayt; }
      baytlar.push(bayt);
    }
    ai = true;
    try { o = await fotoOku(c.env, { kareler: baytlar, renkYazisi: (m.renkler || []).map((x) => (renkCevir(x) || {}).en).filter(Boolean).join(", "), onceki, hesap: c.hesap || c.simdi }); }
    catch (e) {
      if (bakiyeHatasi(e)) { await bakiyeKaydi(c.env, "kemal", c.simdi); return { bekle: "yapay zekâ hesabının bakiyesi yok", kd }; }
      return { hata: `fotoğraf okunamadı: ${aiHatasi(e)}`, ai, kd };
    }
    usd = o.usd || 0;
    if (o.ok && o.emin) o.ilkU = kareler[o.ilk - 1].foto ? kareler[o.ilk - 1].u : null;
    if (o.ok) await ykYaz(c.env, anahtar, { ...o, zaman: c.simdi });
  }
  if (!o.ok) return { hata: `beynin cevabı kullanılamadı: ${o.neden}`, ai, usd, kd };
  if (!o.emin) return { sor: o.neden, ai, usd, kd };
  const s = cumleSec(o.secenekler, o.secim, onceki);
  // Fotoğraf sırası: modeli boydan ve en net gösteren kare ilk sıraya; öbürleri gruba atıldığı sırayla (fotoğrafa dokunulmaz).
  const ilk = o.ilkU ? (m.medya || []).findIndex((x) => x[2] && x[2].u === o.ilkU) : -1;
  const medya = ilk > 0 ? [m.medya[ilk], ...m.medya.filter((_, i) => i !== ilk)] : null;
  return { ...kur({ parca: o.parca || "", renkler: o.renkler || [], detay: o.detay || "", cumle: s.cumle, foto: anahtar }, { ai, usd, ...(s.cumle ? {} : { dusen: s.dusen[0] || "cümle seçeneği yok" }) }), ...(medya ? { medya } : {}) };
}
// Fotoğraf okunamadı / vurucu cümle yazılamadı: grupta Kamil'e BİR soru (kural 115, 117). Gittiyse model "soruda" bekler; true döner.
const OKUNAMADI_SORUSU = (kod) => `${kod}: fotoğrafı okuyamadım, vurucu cümleyi yazamadım; cümlesiz paylaşmıyorum. Daha net bir fotoğraf atın ya da modelin rengini bu mesaja cevap olarak yazın (örnek: ${kod} siyah beyaz).`;
async function kamileSor(c, idx, kod, m, soru, ozet) {
  const k = await isKapisi(c.env, "kemal", "kodsuz_foto_sorusu", { kod, simdi: c.simdi });
  if (!k.izin) return false;
  const s = await cevapla(c, c.k.grup.id, m.mesaj || null, soru);
  if (!s.ok) { c.hata = `gruba soru gitmedi: ${s.description}`; return false; }
  idx[kod].soru = c.simdi; idx[kod].soruMesaj = s.result.message_id; c.idxDegisti = true;
  await defterKural(c.env, "kemal", ozet, { kod, neden: "şüpheli bilgi uydurulmaz, cümlesiz paylaşılmaz; model bekler", kapi: k });
  return true;
}
async function yazilariHazirla(c) {
  const idx = await idxAl(c);
  // Yeni paylaşım tasarımından ÖNCE yazılmış ve henüz paylaşılmamış yazılar geçersizdir: eski onay kartı da onunla birlikte düşer
  // (Venom kartı yazının özetiyle eşler). Bu modellerin yazısı yeni tasarımla yeniden yazılır; fotoğraflar yeniden İSTENMEZ.
  // 29 Aralık (son satır "En gros"): 2. tasarımla yazılmış, paylaşılmamış yazı AYNI okumadan yeniden kurulur — fotoğraf okutulmaz, yapay zekâ çağrılmaz.
  // Yazı değiştiği için eski onay kartı da düşer. Kurulamayan (cümlesi olmayan / denetimden geçmeyen) yazı aşağıdaki genel yola girer.
  for (const k of Object.keys(idx)) if (!idx[k].son && idx[k].y && idx[k].t === 2) {
    const m = await ykOku(c.env, `yk:m:${k}`, null), y = m && m.okuma && m.okuma.cumle ? kayitYazisi(m) : null;
    if (y && kanalLint(y, { kod: k, cumleSart: true }).ok) { m.yazi = y; m.duzen = TASARIM; await ykYaz(c.env, `yk:m:${k}`, m); idx[k].y = yaziOzeti(y); idx[k].t = TASARIM; delete idx[k].yr; delete idx[k].hata; c.idxDegisti = true; }
  }
  for (const k of Object.keys(idx)) if (!idx[k].son && idx[k].y && idx[k].t !== TASARIM) { delete idx[k].y; delete idx[k].yh; delete idx[k].yn; delete idx[k].yr; delete idx[k].hata; c.idxDegisti = true; }
  if (c.idxDegisti) { await ykYaz(c.env, "yk:modeller", idx); c.idxDegisti = false; }
  const sira = Object.keys(idx).filter((k) => !idx[k].y && !idx[k].son && !idx[k].soru && (idx[k].yn || 0) < YAZI_SON && !(idx[k].yh && c.simdi - idx[k].yh < 300 && c.simdi >= idx[k].yh)).sort((a, b) => idx[a].geldi - idx[b].geldi || a.localeCompare(b));
  const ekMedya = Object.keys(idx).filter((k) => idx[k].kme); // yazısı hazır modele yeni fotoğraf eklendi: onay kartı için o fotoğraflar da ortak kayda bırakılır (Venom kartı ondan sonra götürür)
  if (!sira.length && !ekMedya.length) return;
  const kapi = await isKapisi(c.env, "kemal", "kanal_paylasimi", { simdi: c.simdi });
  if (!kapi.izin) return;
  for (const kod of ekMedya) {
    const m = await ykOku(c.env, `yk:m:${kod}`, null);
    if (m && !m.son) {
      const km = await kartMedyasi(c, m, { zorunlu: (idx[kod].kmn || 0) < YAZI_DENEME - 1 });
      if (km.degisti) await ykYaz(c.env, `yk:m:${kod}`, m);
      if (km.hata) { idx[kod].kmn = (idx[kod].kmn || 0) + 1; c.idxDegisti = true; c.hata = `${kod}: ${km.hata}`; continue; }
    }
    delete idx[kod].kme; delete idx[kod].kmn; c.idxDegisti = true;
  }
  if (c.idxDegisti) { await ykYaz(c.env, "yk:modeller", idx); c.idxDegisti = false; }
  const bas = Date.now();
  let n = 0;
  for (const kod of sira) {
    if (n >= YAZI_TUR || Date.now() - bas > YAZI_SURE_MS) break;
    const m = await ykOku(c.env, `yk:m:${kod}`, null);
    if (!m || !(m.medya || []).length) { delete idx[kod]; c.idxDegisti = true; continue; }
    let r = await yaziUret(c, m);
    // CÜMLESİZ PAYLAŞIM YOK (Patron, 29 Aralık): vurucu cümlesi olmayan yazı hazır SAYILMAZ; grupta Kamil'e sorulur, model bekler.
    if (r.yazi && !(r.okuma && r.okuma.cumle)) r = { cumlesiz: r.dusen || "vurucu cümle yazılamadı", ai: r.ai, usd: r.usd, kd: r.kd };
    if (r.ai) n++;
    if (r.usd) m.maliyet = usdTopla(m.maliyet, r.usd);
    if (!r.yazi && (r.kd || r.usd)) await ykYaz(c.env, `yk:m:${kod}`, m); // inen kart medyası ve harcama kayda geçer (yeniden indirilmez)
    if (r.bekle) { c.bekleme = `alt yazı bekliyor (${sira.length} model sırada, silinmedi): ${r.bekle}`; break; }
    if (r.sor || r.cumlesiz) { // UYDURULMAZ, CÜMLESİZ PAYLAŞILMAZ: grupta Kamil'e sorulur; model bekler, sıradakine geçilir
      if (await kamileSor(c, idx, kod, m, r.sor ? `${kod}: fotoğraftan rengi net okuyamadım (${String(r.sor).slice(0, 120)}). Rengi bu mesaja cevap olarak yazın (örnek: ${kod} siyah beyaz).` : OKUNAMADI_SORUSU(kod), r.sor ? `${kod} rengi fotoğraftan okunamadı; gruba — Kamil'e — soruldu` : `${kod} için vurucu cümle yazılamadı (${String(r.cumlesiz).slice(0, 80)}); gruba — Kamil'e — soruldu, model bekliyor`)) continue;
      idx[kod].yh = c.simdi; c.idxDegisti = true; continue;
    }
    if (r.hata) {
      idx[kod].yh = c.simdi; idx[kod].yn = (idx[kod].yn || 0) + 1; c.idxDegisti = true; c.hata = `${kod}: ${r.hata}`;
      // Üç kez olmadı: CÜMLESİZ PAYLAŞILMAZ — grupta Kamil'e BİR kez sorulur, model bekler (Patron, 29 Aralık). Kamil rengi yazarsa cümle o renkten yazılır
      // (fotoğraf okutulmaz); daha net fotoğraf atarsa model baştan okunur. Cevaptan sonra da olmazsa (toplam YAZI_SON deneme) model bekler, Venom'a bildirilir.
      if (idx[kod].yn === YAZI_DENEME) {
        if (!(await kamileSor(c, idx, kod, m, OKUNAMADI_SORUSU(kod), `${kod} fotoğrafı ${YAZI_DENEME} kez okunamadı; gruba — Kamil'e — soruldu, model bekliyor`))) idx[kod].yn = YAZI_DENEME - 1; // soru gidemedi: sonraki denemede yeniden sorulur
        await venomaBildir(c.env, "kemal", { anahtar: `yazi:${kod}:${idx[kod].g || 0}`, kod, konu: `Kemal: ${kod} fotoğrafı ${YAZI_DENEME} kez okunamadı — cümlesiz paylaşılmıyor, grupta Kamil'e soruldu; model bekliyor`, ayrinti: String(r.hata).slice(0, 200) });
      } else if (idx[kod].yn === YAZI_SON) await venomaBildir(c.env, "kemal", { anahtar: `yazi-son:${kod}:${idx[kod].g || 0}`, kod, konu: `Kemal: ${kod} için vurucu cümle ${YAZI_SON} denemede yazılamadı — model bekliyor (gruba yeniden atılırsa baştan okunur)`, ayrinti: String(r.hata).slice(0, 200) });
      continue;
    }
    m.yazi = r.yazi; m.okuma = r.okuma; m.yaziZaman = c.simdi; m.duzen = TASARIM;
    if (r.medya) m.medya = r.medya;
    await ykYaz(c.env, `yk:m:${kod}`, m);
    idx[kod].y = yaziOzeti(r.yazi); idx[kod].t = TASARIM; delete idx[kod].yh; delete idx[kod].yn; delete idx[kod].yr; delete idx[kod].yyn; c.idxDegisti = true;
    await ykYaz(c.env, "yk:modeller", idx); c.idxDegisti = false; // hemen yazılır: Venom kartı aynı dakikada götürebilsin, tur yarıda kalırsa fotoğraf yeniden okutulmasın
    await cumleKaydet(c, kod, r.okuma && r.okuma.cumle);
    const o = r.okuma;
    await defterKural(c.env, "kemal", `${kod} alt yazısı hazır, Venom'a bırakıldı${r.usd ? ` · ${r.usd.toFixed(3)} $` : ""}${r.medya ? " · boy karesi öne alındı" : ""} — ${o && o.cumle ? `"${o.cumle.en}"` : "vurucu cümle yok"}${o && (o.parca || (o.renkler || []).length) ? ` (fotoğraftan: ${[o.parca, (o.renkler || []).map((x) => x.en).join(", ")].filter(Boolean).join(" · ")})` : ""}${r.dusen ? ` — düşen: ${r.dusen}` : ""}`, { kod, neden: "kod ve beden Kamil'in yazısından; onay Kamil'den", kapi });
  }
}
// "✏️ Yeni yazı" (Patron, 28 Aralık gece): Kamil karttaki düğmeye bastıysa (Venom'un kart kaydı: durum "yeni") Kemal BAŞKA bir vurucu cümle
// yazar. Fotoğraf yeniden OKUTULMAZ: kayıttaki parça, renk ve detay kullanılır. Yazılamazsa (üç deneme) Venom aynı yazıyla kartı yeniden götürür.
// Model başına en fazla 2 kez: sayıyı Venom tutar (kart düğmesini kaldırır).
async function yeniYazilar(c) {
  const idx = await idxAl(c), kartlar = (await ykOku(c.env, "yv:kartlar", {})) || {};
  const sira = Object.keys(idx).filter((k) => idx[k].y && !idx[k].son && kartlar[k] && kartlar[k].durum === "yeni" && kartlar[k].ozet === idx[k].y && (kartlar[k].zaman || 0) >= (idx[k].g || 0) && idx[k].yr !== idx[k].y && !(idx[k].yh && c.simdi - idx[k].yh < 120 && c.simdi >= idx[k].yh))
    .sort((a, b) => (kartlar[a].karar || 0) - (kartlar[b].karar || 0) || a.localeCompare(b));
  if (!sira.length) return;
  const kapi = await isKapisi(c.env, "kemal", "kanal_paylasimi", { simdi: c.simdi });
  if (!kapi.izin) return;
  for (const kod of sira.slice(0, YAZI_TUR)) {
    const m = await ykOku(c.env, `yk:m:${kod}`, null);
    if (!m) continue;
    const o = m.okuma || {}, renkler = modelRenkleri(m).map((r) => ({ en: r.en, fr: r.fr }));
    const birak = async (neden) => { // yeni cümle yazılamıyor: Venom aynı yazıyla kartı yeniden götürür
      idx[kod].yr = idx[kod].y; delete idx[kod].yyn; delete idx[kod].yh; c.idxDegisti = true;
      await defterKural(c.env, "kemal", `${kod} için yeni cümle yazılamadı (${String(neden).slice(0, 100)}) — kart aynı yazıyla yeniden gidecek`, { kod, neden: "Kamil \"Yeni yazı\" dedi", kapi });
    };
    if (!claudeVar(c.env) || (!renkler.length && !o.parca && !o.detay)) { await birak("fotoğraf okunmamış; cümlenin dayanacağı bilgi yok"); continue; }
    const b = await butceVar(c);
    if (b.bekle) { c.bekleme = `yeni yazı bekliyor (silinmedi): ${b.bekle}`; break; }
    const eski = [...(o.eski || []), ...(o.cumle ? [o.cumle] : [])].slice(-6), onceki = (await cumleListesi(c)).filter((x) => x.kod !== kod);
    let r;
    try { r = await cumleYaz(c.env, { parca: o.parca || "", renkler, detay: o.detay || "", eski, onceki, hesap: c.hesap || c.simdi }); }
    catch (e) {
      if (bakiyeHatasi(e)) { await bakiyeKaydi(c.env, "kemal", c.simdi); c.bekleme = "yeni yazı bekliyor (silinmedi): yapay zekâ hesabının bakiyesi yok"; break; }
      r = { ok: false, neden: `cümle yazılamadı: ${aiHatasi(e)}` };
    }
    const s = r.ok ? cumleSec(r.secenekler, r.secim, [...onceki, ...eski]) : { cumle: null, dusen: [r.neden] };
    const yeni = { ...m, maliyet: usdTopla(m.maliyet, r.usd), okuma: { parca: o.parca || "", renkler: o.renkler || [], detay: o.detay || "", foto: o.foto || null, cumle: s.cumle, eski } };
    const yazi = s.cumle ? kayitYazisi(yeni) : null, d = yazi ? kanalLint(yazi, { kod }) : { ok: false, sorunlar: s.dusen };
    if (!yazi || !d.ok) {
      if (r.usd) await ykYaz(c.env, `yk:m:${kod}`, { ...m, maliyet: yeni.maliyet });
      idx[kod].yh = c.simdi; idx[kod].yyn = (idx[kod].yyn || 0) + 1; c.idxDegisti = true;
      if (idx[kod].yyn >= YAZI_DENEME) await birak((d.sorunlar || ["yazılamadı"])[0]);
      continue;
    }
    yeni.yazi = yazi; yeni.yaziZaman = c.simdi; yeni.duzen = TASARIM; yeni.yeniYazi = (m.yeniYazi || 0) + 1;
    await ykYaz(c.env, `yk:m:${kod}`, yeni);
    idx[kod].y = yaziOzeti(yazi); idx[kod].t = TASARIM; delete idx[kod].yh; delete idx[kod].yyn; delete idx[kod].yr; c.idxDegisti = true;
    await ykYaz(c.env, "yk:modeller", idx); c.idxDegisti = false;
    await cumleKaydet(c, kod, s.cumle);
    await defterKural(c.env, "kemal", `${kod} için yeni cümle yazıldı — "${s.cumle.en}" (fotoğraf yeniden okutulmadı${r.usd ? ` · ${r.usd.toFixed(3)} $` : ""}) — yeni kart Venom'da`, { kod, neden: "Kamil \"Yeni yazı\" dedi", kapi });
  }
}

// ---------- kanal (sadece Patron açınca): saat, sıra, Venom kapısı, tek paylaşım ----------
// Yeni kanalı bulur (6 saatte bir yeniden bakar) ve Kemal'in orada yönetici olduğunu doğrular. Dönüş: bulundu mu.
async function kanalBul(c) {
  const d = c.d;
  if (!d.kanal || c.simdi - d.kanal.zaman > 6 * 3600) {
    const s = await tg(c, "getChat", { chat_id: `@${KANAL_ADRESI.split("/")[1]}` });
    if (!s.ok || s.result.type !== "channel") { c.hata = `kanal bulunamadı: ${s.description || "kanal değil"}`; return false; }
    const u = await tg(c, "getChatMember", { chat_id: s.result.id, user_id: d.bot.id });
    if (!(u.ok && u.result.status === "administrator" && u.result.can_post_messages !== false)) { c.hata = "kanalda paylaşım yetkim yok"; return false; }
    d.kanal = { id: s.result.id, ad: s.result.title || "", zaman: c.simdi }; c.degisti = true;
  }
  return true;
}
// KALDIRMA (Patron'un tek seferlik yazılı emri — 29 Aralık sabah; kural 6, 104, 109). İş tablosunda paylaşım silme KAPALI durur: Kemal
// kendiliğinden hiçbir şeyi silmez. Ortak kayıtta Patron'un geçerli emri ("duzen:emir") varsa, emirde SAYILAN modellerin, emirden ÖNCE
// çıkmış kanal paylaşımı silinir: albümün mesajları + altındaki düğmeli mesaj — kayıtta yazan numaralar, başka hiçbir mesaj değil.
// Sıra: önce yedek (modelin kaydı, yazısı, kartı ortak kayda kopyalanır) → Venom'un kapısı → silme → kayıt ("kaldırıldı" diye saklanır,
// model SİLİNMEZ: fotoğrafları, yazısı ve okuması durur; yeni onayla yeniden paylaşılabilir). Paylaşım kilidinden bağımsızdır (durdurulmuşken de çalışır).
async function kaldirmaAdimi(c) {
  const emir = await emirOku(c.env);
  if (!emirGecerli(emir, "paylasim_silme", null, c.simdi)) return;
  const idx = await idxAl(c), yedek = emirYedek(emir);
  const sira = emir.kodlar.map(String).filter((k) => idx[k] && emirKapsar(emir, idx[k].son) && (idx[k].kalh || 0) < SIL_DENEME);
  if (!sira.length) return;
  if (!yedek) { c.hata = "kaldırma: emirde yedek adı yok — yedek alınmadan silinmez"; return; }
  if (!(await kanalBul(c))) return;
  const kartlar = (await ykOku(c.env, "yv:kartlar", {})) || {};
  if (c.idxDegisti) { await ykYaz(c.env, "yk:modeller", idx); c.idxDegisti = false; } // Venom kayda bakar
  for (const kod of sira.slice(0, KALDIR_TUR)) {
    const m = await ykOku(c.env, `yk:m:${kod}`, null);
    if (!m) { idx[kod].kalh = SIL_DENEME; c.idxDegisti = true; c.hata = `${kod}: model kaydı yok, silinemedi`; continue; }
    const mesajlar = [...new Set([...(m.kanalMesaj || []), ...(m.dugme && m.dugme.mesaj ? [m.dugme.mesaj] : [])].map(Number).filter((x) => x > 0))].sort((a, b) => a - b);
    await c.env.KAYIT.put(`${yedek}model:${kod}`, JSON.stringify({ zaman: c.simdi, emir: String(emir.metin).slice(0, 200), model: m, dizin: idx[kod], kart: kartlar[kod] || null }));
    const kapi = await emirKapisi(c.env, "kemal", "paylasim_silme", { kod, mesajlar, hedef: KANAL_ADRESI }, c.simdi);
    if (!kapi.izin) { c.hata = `${kod}: silinmedi — ${kapi.neden}`; break; }
    c.silinebilir = new Set(mesajlar);
    const kalan = [];
    for (const no of mesajlar) {
      const r = await tgSil(c, no);
      if (!(r.ok || /message to delete not found|MESSAGE_ID_INVALID/i.test(String(r.description || "")))) kalan.push({ no, neden: String(r.description || "cevap yok").slice(0, 80) }); // "bulunamadı" = zaten silinmiş
    }
    c.silinebilir = null;
    const silinen = mesajlar.filter((no) => !kalan.some((x) => x.no === no));
    if (kalan.length) { // bir kısmı silinemedi: kayıtta sadece kalanlar durur, sonraki turda yeniden denenir; 3 denemede olmazsa Venom'a bildirilir
      m.kanalMesaj = (m.kanalMesaj || []).filter((no) => kalan.some((x) => x.no === Number(no)));
      if (m.dugme && m.dugme.mesaj && !kalan.some((x) => x.no === Number(m.dugme.mesaj))) m.dugme = { ...m.dugme, mesaj: null };
      await ykYaz(c.env, `yk:m:${kod}`, m);
      idx[kod].kalh = (idx[kod].kalh || 0) + 1; c.idxDegisti = true; c.listeYenile = true;
      c.hata = `${kod}: ${kalan.length} mesaj silinemedi (${kalan[0].neden})`;
      await defterKural(c.env, "kemal", `${kod} paylaşımının ${silinen.length} mesajı silindi, ${kalan.length} mesajı SİLİNEMEDİ: ${kalan[0].neden}`, { kod, neden: "Patron'un yazılı emri", kapi });
      if (idx[kod].kalh >= SIL_DENEME) await venomaBildir(c.env, "kemal", { anahtar: `sil:${kod}:${emir.zaman}`, kod, konu: `Kemal: ${kod} paylaşımının ${kalan.length} mesajı kanaldan silinemedi — elle silinmeli`, ayrinti: `Mesaj numaraları: ${kalan.map((x) => x.no).join(", ")}. Telegram: ${kalan[0].neden}` });
      continue;
    }
    m.kaldirildi = [...(m.kaldirildi || []), { zaman: c.an(), son: m.son, kanalMesaj: mesajlar, ...(m.kanalYazi ? { kanalYazi: m.kanalYazi } : {}), emir: String(emir.metin).slice(0, 120) }].slice(-5);
    m.son = 0; delete m.kanalMesaj; delete m.dugme; delete m.kanalYazi; delete m.kanalYaziZaman;
    await ykYaz(c.env, `yk:m:${kod}`, m);
    // kal: kanaldan kaldırıldığı an (Selin siteden de kaldırınca düşer). Yazı (y, t) durur: fotoğraf yeniden okutulmaz; yeni onay kartı gerekir.
    idx[kod].son = 0; idx[kod].kal = c.simdi; for (const a of ["km", "sd", "sdh", "hata", "kalh"]) delete idx[kod][a];
    c.idxDegisti = true; c.listeYenile = true;
    if (c.d.duzeltme && c.d.duzeltme[kod]) { delete c.d.duzeltme[kod]; c.degisti = true; }
    if (c.d.notBekleyen && c.d.notBekleyen.kod === kod) { c.d.notBekleyen = null; c.degisti = true; }
    await defterKural(c.env, "kemal", `${kod} paylaşımı kanaldan silindi (${mesajlar.length} mesaj: albüm + düğmeli mesaj); model ve yazısı kayıtta duruyor, yedeği alındı`, { kod, neden: `Patron'un yazılı emri: ${String(emir.metin).slice(0, 40)}`, kapi });
  }
  if (c.idxDegisti) { await ykYaz(c.env, "yk:modeller", idx); c.idxDegisti = false; } // hemen yazılır: Selin'in kapısında Venom güncel kaydı görür
}
// PATRON'UN RENK DÜZELTMESİ (29 Aralık sabah: "5076'nın bordosu ve siyahı var: tek paylaşımda, iki renk birlikte yazılsın"). Ortak ayarda
// renk: { "5076": ["bordo", "siyah"] }. Paylaşılmamış modelin renk satırı Patron'un yazdığı renklerle YENİDEN KURULUR: fotoğraf okutulmaz,
// yapay zekâ çağrılmaz, vurucu cümle ve parça adı aynı kalır. Tanınmayan renk yazılmaz (uydurulmaz). Yazı değiştiği için eski onay kartı düşer.
async function patronRenkleri(c) {
  const r = c.kanalAyar && c.kanalAyar.renk;
  if (!r || typeof r !== "object") return;
  const idx = await idxAl(c);
  for (const kod of Object.keys(r).slice(0, 5)) {
    if (!idx[kod] || idx[kod].son) continue; // kanaldaki paylaşıma dokunulmaz
    const istek = [].concat(r[kod] || []), renkler = istek.map((x) => renkCevir(x)).filter(Boolean).map((x) => x.anahtar);
    if (!renkler.length || renkler.length !== istek.length) { c.hata = `${kod}: Patron'un yazdığı renk tanınmadı, yazı değiştirilmedi`; continue; }
    const m = await ykOku(c.env, `yk:m:${kod}`, null);
    if (!m || !m.okuma || !m.okuma.cumle) continue; // cümlesi olmayan modelin yazısı burada kurulmaz
    if (JSON.stringify(m.renkler || []) === JSON.stringify(renkler) && m.yazi && m.yazi === kayitYazisi(m) && idx[kod].y === yaziOzeti(m.yazi)) continue; // zaten öyle
    const kapi = await isKapisi(c.env, "kemal", "kanal_paylasimi", { kod, simdi: c.simdi });
    if (!kapi.izin) return;
    const y = kayitYazisi({ ...m, renkler });
    if (!y || !kanalLint(y, { kod, cumleSart: true }).ok) { c.hata = `${kod}: renk düzeltmesiyle yazı kurala uymadı, değiştirilmedi`; continue; }
    m.renkler = renkler; m.yazi = y; m.yaziZaman = c.simdi; m.duzen = TASARIM;
    await ykYaz(c.env, `yk:m:${kod}`, m);
    idx[kod].y = yaziOzeti(y); idx[kod].t = TASARIM; for (const a of ["yr", "yh", "yn", "hata", "soru", "soruMesaj"]) delete idx[kod][a];
    c.idxDegisti = true; c.listeYenile = true;
    await defterKural(c.env, "kemal", `${kod} renk satırı Patron'un yazdığı renklerle yeniden kuruldu: ${renkler.join(", ")} (fotoğraf okutulmadı, cümle aynı)`, { kod, neden: "Patron: renkler tek paylaşımda birlikte yazılsın", kapi });
  }
}
// PATRON'UN GRUP SORUSU (29 Aralık sabah: "iki AYRI modele aynı kod yazılmış… grupta Kamil'e iki fotoğrafla sor"). Ortak ayarda
// soru: { "6404": { foto: [0, 2], metin: "…" } }. Kemal modelin KAYITLI fotoğraflarından sayılanları gruba, modelin mesajına cevap olarak
// atar; yazısı Patron'un sorusudur. Aynı soru BİR kez gider. Yapay zekâ yok; model silinmez, kaydı değişmez (kod tahmin edilmez).
async function patronSorulari(c) {
  const s = c.kanalAyar && c.kanalAyar.soru;
  if (!s || typeof s !== "object" || !c.k.grup || c.k.grup.cikti) return;
  const idx = await idxAl(c);
  for (const kod of Object.keys(s).slice(0, 3)) {
    const istek = s[kod] || {}, metin = String(istek.metin || "").trim().slice(0, 400), ozet = metin ? yaziOzeti(metin) : null;
    if (!idx[kod] || !ozet || idx[kod].ps === ozet || (idx[kod].psh || 0) >= 3) continue;
    const m = await ykOku(c.env, `yk:m:${kod}`, null);
    const fotolar = [].concat(istek.foto || []).map((i) => ((m && m.medya) || [])[Number(i)]).filter((x) => x && x[0] === "f").slice(0, 4);
    if (!m || !fotolar.length) continue;
    const kapi = await isKapisi(c.env, "kemal", "kodsuz_foto_sorusu", { kod, simdi: c.simdi });
    if (!kapi.izin) return;
    const cevap = m.mesaj ? { reply_parameters: { message_id: m.mesaj, allow_sending_without_reply: true } } : {};
    const r = fotolar.length === 1 ? await tg(c, "sendPhoto", { chat_id: c.k.grup.id, photo: fotolar[0][1], caption: metin, ...cevap })
      : await tg(c, "sendMediaGroup", { chat_id: c.k.grup.id, media: fotolar.map((x, i) => ({ type: "photo", media: x[1], ...(i === 0 ? { caption: metin } : {}) })), ...cevap });
    if (!r.ok) { idx[kod].psh = (idx[kod].psh || 0) + 1; c.idxDegisti = true; c.hata = `${kod}: gruba soru gitmedi: ${String(r.description || "").slice(0, 80)}`; continue; }
    idx[kod].ps = ozet; delete idx[kod].psh; c.idxDegisti = true;
    await defterKural(c.env, "kemal", `${kod}: Patron'un sorusu ${fotolar.length} fotoğrafla gruba soruldu`, { kod, neden: "şüpheli bilgi uydurulmaz, grupta Kamil'e sorulur", kapi });
  }
}
// FOTOĞRAFIN ASLI ve KIRPILMIŞ HALİ (Patron, 29 Aralık sabah: "kenarları yapay zekâsız kırp (0 $), sonra kartını bana getir").
// Kemal görüntü işlemez; kırpma oturumda yapay zekâsız yapılır. İki adım, ikisi de ortak ayardan:
//  (1) asil: ["6424"] → modelin fotoğraflarının ASLI ortak kayda bırakılır (yk:asil:<kod>:<fotoğraf kimliği>, 7 gün). Sadece okur.
//  (2) kirp: { "6424": { "<fotoğraf kimliği>": "yk:kirpik:6424:1" } } → Kemal kırpılmış dosyayı ortak kayıttan alır ve Patron'un özeline
//      yükler (Telegram dosya kimliği ancak yüklenince oluşur; Patron da sonucu görür). Modelin o fotoğrafı yenisiyle değişir, aslı
//      m.medyaAsil'de durur (hiçbir şey silinmez). Yazı ve okuma aynı kalır; fotoğraf değiştiği için eski onay kartı sayılmaz, yenisi gider.
const jpegMi = (bayt) => { const b = new Uint8Array(bayt.slice(0, 3)); return b[0] === 0xff && b[1] === 0xd8 && b[2] === 0xff; };
async function tgFotoYukle(c, chat, bayt, caption) {
  if (!patronMu(c, chat)) { c.reddedilen.push("fotoğraf yükleme → izinsiz hedef"); return { ok: false, description: "yükleme reddedildi: hedef tanınan Patron hesabı değil" }; }
  if (c.gonderim >= TUR_GONDERIM) return { ok: false, description: "bu turun gönderim sınırı doldu" };
  c.gonderim++;
  const anahtar = String(c.env.BOT_TOKEN || "").trim(), f = new FormData();
  f.append("chat_id", String(chat)); f.append("caption", String(caption).slice(0, 900)); f.append("disable_notification", "true");
  f.append("photo", new Blob([bayt], { type: "image/jpeg" }), "foto.jpg");
  try {
    const r = await fetch(`https://api.telegram.org/bot${anahtar}/sendPhoto`, { method: "POST", body: f });
    return await r.json().catch(() => ({ ok: false, description: `HTTP ${r.status}` }));
  } catch (e) { return { ok: false, description: String((e && e.message) || e).split(anahtar).join("***").slice(0, 120) }; }
}
export const asilAnahtari = (kod, u) => `yk:asil:${kod}:${u}`;
async function asilBirak(c) {
  const l = c.kanalAyar && c.kanalAyar.asil;
  if (!Array.isArray(l) || !l.length) return;
  const idx = await idxAl(c);
  for (const kod of l.map(String).slice(0, 2)) {
    if (!idx[kod] || idx[kod].son || idx[kod].asl) continue;
    const m = await ykOku(c.env, `yk:m:${kod}`, null);
    if (!m) continue;
    const kapi = await isKapisi(c.env, "kemal", "grup_fotograf_alma", { kod, simdi: c.simdi });
    if (!kapi.izin) return;
    let n = 0, eksik = 0;
    for (const x of (m.medya || []).filter((y) => y[0] === "f" && y[2] && y[2].u).slice(0, 10)) {
      const i = await fotoIndir(c, x[1]);
      if (i.hata) { eksik++; c.hata = `${kod}: fotoğrafın aslı alınamadı: ${i.hata}`; continue; }
      await c.env.KAYIT.put(asilAnahtari(kod, x[2].u), i.bayt, { expirationTtl: 7 * 86400 }); n++;
    }
    if (eksik) continue; // sonraki turda yeniden denenir
    idx[kod].asl = c.simdi; c.idxDegisti = true;
    await defterKural(c.env, "kemal", `${kod}: ${n} fotoğrafın aslı kırpma için ortak kayda bırakıldı (fotoğrafa dokunulmadı)`, { kod, neden: "Patron: kenarları yapay zekâsız kırp", kapi });
  }
}
async function kirpilmisAl(c) {
  const k = c.kanalAyar && c.kanalAyar.kirp;
  if (!k || typeof k !== "object") return;
  const idx = await idxAl(c);
  for (const kod of Object.keys(k).slice(0, 2)) {
    if (!idx[kod] || idx[kod].son || (idx[kod].krh || 0) >= 3) continue;
    const m = await ykOku(c.env, `yk:m:${kod}`, null);
    if (!m) continue;
    // sadece modelin ŞU ANKİ fotoğrafları değişir; değişen fotoğrafın kimliği artık kayıtta olmadığı için iş ikinci kez yapılmaz
    const is = Object.entries(k[kod] || {}).filter(([u, ad]) => new RegExp(`^yk:kirpik:${kod}:[\\w-]{1,40}$`).test(String(ad)) && (m.medya || []).some((x) => x[0] === "f" && x[2] && x[2].u === u));
    if (!is.length) continue;
    const kapi = await isKapisi(c.env, "kemal", "grup_fotograf_alma", { kod, simdi: c.simdi });
    if (!kapi.izin) return;
    const hedef = patronlar(c).find((p) => String(p) !== String(c.k.grup && c.k.grup.ekleyen)) || patronlar(c)[0]; // Patron'un kendi hesabı; yoksa eldeki hesap
    if (!hedef) { c.hata = `${kod}: kırpılmış fotoğraf yüklenemedi — tanınan Patron hesabı yok`; return; }
    let n = 0;
    for (const [u, ad] of is) {
      const bayt = await c.env.KAYIT.get(ad, "arrayBuffer").catch(() => null);
      if (!bayt || bayt.byteLength < 1000 || bayt.byteLength > FOTO_EN_FAZLA || !jpegMi(bayt)) { c.hata = `${kod}: kırpılmış fotoğraf kayıtta yok ya da bozuk`; break; }
      const r = await tgFotoYukle(c, hedef, bayt, `${kod} — kenarları kırpıldı (yapay zekâ yok, 0 $). Onay kartı Venom'dan gelecek.`);
      const yeni = r.ok && r.result ? medyaAl(r.result) : null;
      if (!yeni) { c.hata = `${kod}: kırpılmış fotoğraf yüklenemedi: ${String(r.description || "cevap okunamadı").slice(0, 80)}`; break; }
      if (!m.medyaAsil) m.medyaAsil = m.medya.map((x) => x.slice());
      m.medya[m.medya.findIndex((x) => x[2] && x[2].u === u)] = [yeni[0], yeni[1], yeni[3] || null];
      if (m.kart) delete m.kart[u];
      n++;
    }
    if (!n) { idx[kod].krh = (idx[kod].krh || 0) + 1; c.idxDegisti = true; continue; }
    await ykYaz(c.env, `yk:m:${kod}`, m);
    idx[kod].g = c.simdi; idx[kod].kme = 1; delete idx[kod].krh; c.idxDegisti = true; c.listeYenile = true; // g: önceki onay kartı sayılmaz; kme: kart medyası yenilenir
    await defterKural(c.env, "kemal", `${kod}: ${n} fotoğraf kenarları kırpılmış haliyle değiştirildi (yapay zekâ yok; aslı kayıtta duruyor)`, { kod, neden: "Patron: kenarları yapay zekâsız kırp", kapi });
  }
}
// PELİN'İN ONAYLI ÇEKİMİ KAYNAK OLUR (Patron, 29 Aralık sabah — kural 114: "Pelin'in benim onayladığım işleri de kaynak olur").
// Patron önizlemeyi onaylayınca (Venom'un kaydı "yp:onaylar") Kemal çekimin dosyalarını ortak kayıttan alır, fotoğraf grubuna — modelin
// mesajına cevap olarak — yükler ve modelin fotoğraflarını bu çekimle değiştirir. Eski fotoğraflar m.medyaAsil'de durur (hiçbir şey silinmez).
// Yazı ve okuma aynı kalır (fotoğraf yeniden okutulmaz, 0 $). Birden çok rengi olan modelde bütün onaylı renkler birlikte girer; bir rengi
// hâlâ yoldaysa (kart / üretim / önizleme bekliyor) beklenir: model bütün renkleriyle bir kez çıkar. idx.pl = bu çekimin kimliği:
// Venom önizleme onayını paylaşım onayı sayar ve beklemedeki modeli serbest bırakır. Onaylanmamış çekim hiçbir zaman alınmaz.
const pelinKodu = (is) => (/^(\d{3,6})(?:-[a-z_]{2,24})?$/.exec(String(is || "")) || [])[1] || null;
async function tgAlbumYukle(c, chat, dosyalar, caption, cevapMesaj) {
  if (!(c.k.grup && !c.k.grup.cikti && String(chat) === String(c.k.grup.id))) { c.reddedilen.push("albüm yükleme → izinsiz hedef"); return { ok: false, description: "yükleme reddedildi: hedef fotoğraf grubu değil" }; }
  if (c.gonderim >= TUR_GONDERIM) return { ok: false, description: "bu turun gönderim sınırı doldu" };
  c.gonderim++;
  const anahtar = String(c.env.BOT_TOKEN || "").trim(), f = new FormData();
  f.append("chat_id", String(chat)); f.append("disable_notification", "true");
  if (cevapMesaj) f.append("reply_parameters", JSON.stringify({ message_id: cevapMesaj, allow_sending_without_reply: true }));
  f.append("media", JSON.stringify(dosyalar.map((d, i) => ({ type: d.tur === "v" ? "video" : "photo", media: `attach://f${i}`, ...(i === 0 ? { caption: String(caption).slice(0, 900) } : {}) }))));
  dosyalar.forEach((d, i) => f.append(`f${i}`, new Blob([d.bayt], { type: d.tur === "v" ? "video/mp4" : "image/jpeg" }), `f${i}.${d.tur === "v" ? "mp4" : "jpg"}`));
  try {
    const r = await fetch(`https://api.telegram.org/bot${anahtar}/sendMediaGroup`, { method: "POST", body: f });
    return await r.json().catch(() => ({ ok: false, description: `HTTP ${r.status}` }));
  } catch (e) { return { ok: false, description: String((e && e.message) || e).split(anahtar).join("***").slice(0, 120) }; }
}
async function pelinCiktisi(c) {
  if (!c.k.grup || c.k.grup.cikti) return;
  const po = (await ykOku(c.env, "yp:onaylar", null)) || null;
  const onayli = po ? Object.keys(po).filter((is) => pelinKodu(is) && po[is].onizleme && po[is].onizleme.durum === "onay") : [];
  if (!onayli.length) return;
  const idx = await idxAl(c), uretim = (await ykOku(c.env, "yp:uretim", {})) || {};
  for (const kod of [...new Set(onayli.map(pelinKodu))].slice(0, 5)) {
    if (!idx[kod] || idx[kod].son || (idx[kod].plh || 0) >= 3) continue;
    const isler = onayli.filter((is) => pelinKodu(is) === kod).sort(), hedef = isler.map((is) => `${is}:${po[is].onizleme.ozet}`).sort().join(",");
    if (idx[kod].pl === hedef) continue;
    if (Object.keys(uretim).some((is) => pelinKodu(is) === kod && ["kart", "uretim", "onizleme"].includes(uretim[is].durum))) continue; // başka rengi yolda
    const m = await ykOku(c.env, `yk:m:${kod}`, null);
    if (!m) continue;
    const kapi = await isKapisi(c.env, "kemal", "grup_fotograf_alma", { kod, simdi: c.simdi });
    if (!kapi.izin) return;
    m.pelin = m.pelin || {};
    let hata = null, yeni = 0;
    for (const is of isler) {
      const ozet = po[is].onizleme.ozet, u = uretim[is];
      if (m.pelin[is] && m.pelin[is].ozet === ozet) continue;
      if (!u || u.durum !== "onayli" || !u.onizleme || u.onizleme.ozet !== ozet || !Array.isArray(u.cikti) || !u.cikti.length) { hata = `${is}: onaylanan çekim Pelin'in kaydında yok`; break; }
      const dosyalar = [];
      for (const x of u.cikti) { const bayt = await c.env.KAYIT.get(`yp:cikti:${is}:${x.ad}`, "arrayBuffer").catch(() => null); if (!bayt || bayt.byteLength < 1000) { hata = `${is}: çekim dosyası kayıtta yok (${x.ad})`; break; } dosyalar.push({ tur: x.tur === "v" ? "v" : "f", bayt }); }
      if (hata) break;
      const renk = (/-([a-z_]+)$/.exec(is) || [])[1];
      const r = await tgAlbumYukle(c, c.k.grup.id, dosyalar, `${kod}${renk ? ` ${renk.replace(/_/g, " ")}` : ""} — Pelin'in onaylı çekimi (kanala ve siteye bu çıkar)`, m.mesaj);
      const medya = r.ok ? [].concat(r.result || []).map((x) => (x ? medyaAl(x) : null)).filter(Boolean).map((x) => [x[0], x[1], x[3] || null]) : [];
      if (medya.length !== dosyalar.length) { hata = `${is}: çekim gruba yüklenemedi: ${String(r.description || "cevap okunamadı").slice(0, 80)}`; break; }
      m.pelin[is] = { ozet, medya, zaman: c.simdi }; yeni++;
    }
    const tam = isler.every((is) => m.pelin[is] && m.pelin[is].ozet === po[is].onizleme.ozet);
    if (hata) { c.hata = hata; idx[kod].plh = (idx[kod].plh || 0) + 1; c.idxDegisti = true; }
    if (tam) { // bütün onaylı renkler yüklendi: modelin fotoğrafları bu çekimle değişir
      if (!m.medyaAsil) m.medyaAsil = (m.medya || []).map((x) => x.slice());
      m.medya = isler.flatMap((is) => m.pelin[is].medya.map((x) => x.slice())).slice(0, 10);
      m.kart = {};
      idx[kod].g = c.simdi; idx[kod].kme = 1; idx[kod].pl = hedef; delete idx[kod].plh; c.idxDegisti = true; c.listeYenile = true;
    }
    if (yeni || tam) await ykYaz(c.env, `yk:m:${kod}`, m);
    if (tam) await defterKural(c.env, "kemal", `${kod}: Pelin'in Patron onaylı çekimi kaynak oldu (${m.medya.length} medya gruba yüklendi; eski fotoğraflar kayıtta duruyor, yazı aynı)`, { kod, neden: "Patron önizlemeyi onayladı: kanala ve siteye bu çekim çıkar", kapi });
  }
}
async function kanalAdimi(c) {
  if (!c.kanalAcik || c.kilit.dur) return; // dur: Patron paylaşımı durdurdu ("paylaşım başlasın" diyene kadar)
  const d = c.d;
  if (!(await kanalBul(c))) return;
  c.izinli.add(String(d.kanal.id));
  const idx = (c.idx = c.idx || (await ykOku(c.env, "yk:modeller", {})) || {});
  // Bu gece düzeni herkese; ÖZEL LİSTE sadece Patron'un seçtiği modellere uygulanır (saat / günlük sayı / 60 dk yerine kısa ara, sessiz).
  const duzen = (k) => c.gece || ozelModu(c.kanalAyar, c.an(), k);
  let gece = c.gece, sessiz = Boolean(gece && gece.sessiz);
  if (d.notBekleyen) { // albümün düğmeli kısa mesajı gitmemişti: her tur yeniden denenir; gidene kadar (en çok 30 dk) ARAYA BAŞKA MODEL GİRMEZ
    const nb = d.notBekleyen, mm = await ykOku(c.env, `yk:m:${nb.kod}`, null);
    const r = await dugmeNotu(c, d.kanal.id, nb.kod, { sayfa: Boolean(idx[nb.kod] && idx[nb.kod].st), sessiz, cevap: mm && (mm.kanalMesaj || [])[0] });
    c.degisti = true;
    if (r.ok) {
      d.notBekleyen = null;
      if (mm) { mm.dugme = { mesaj: r.result.message_id, album: true }; await ykYaz(c.env, `yk:m:${nb.kod}`, mm); }
      await defterKural(c.env, "kemal", `${nb.kod} albümünün düğmeli mesajı yeniden denendi, gitti (${(nb.deneme || 1) + 1}. deneme)`, { kod: nb.kod, neden: "düğmeli mesaj gidemezse yeniden denenir", kapi: { kurallar: [125], surum: c.kapi.surum } });
    } else if (c.simdi - nb.zaman >= NOT_SURE) {
      d.notBekleyen = null;
      await venomaBildir(c.env, "kemal", { anahtar: `not:${nb.kod}:${nb.zaman}`, kod: nb.kod, konu: `Kemal: ${nb.kod} albümünün düğmeli mesajı 30 dakikadır kanala gitmiyor (${(nb.deneme || 1) + 1} deneme)`, ayrinti: String(r.description || "").slice(0, 120) });
    } else { nb.deneme = (nb.deneme || 1) + 1; c.hata = `${nb.kod}: düğmeli mesaj gitmedi, yeniden denenecek (${String(r.description || "").slice(0, 60)})`; return; }
  }
  d.paylasimlar = d.paylasimlar || [];
  if (d.yarim) { // önceki tur gönderirken yarıda kaldı: ikinci kez GÖNDERMEZ; paylaşılmış sayar, Venom'a bildirir
    if (idx[d.yarim.kod]) { idx[d.yarim.kod].son = d.yarim.zaman; c.idxDegisti = true; }
    d.paylasimlar.push({ kod: d.yarim.kod, zaman: d.yarim.zaman });
    await venomaBildir(c.env, "kemal", { anahtar: `yarim:${d.yarim.kod}:${d.yarim.zaman}`, kod: d.yarim.kod, konu: `Kemal: ${d.yarim.kod} paylaşımı yarıda kaldı — kanalda var mı bakılmalı`, ayrinti: "İki kez paylaşmamak için paylaşılmış sayıldı." });
    d.yarim = null; c.degisti = true;
  }
  // İki paylaşım arası GERÇEK saatle ölçülür (turun başladığı an değil) ve Venom'un son geçiş anı da sayılır: Venom da gerçek saatle ölçer;
  // iki ayrı saat olunca Venom yanlış yere "bekle" diyordu (ders 95).
  const an = c.an(), bugun = bugunNormal(d.paylasimlar, an), sonPaylasim = Math.max(0, d.sonKapi || 0, ...d.paylasimlar.map((p) => p.zaman));
  // Sıra: SADECE yeni tasarımla yazılmış, onaylanmış (Venom'un kart kaydı; onaylanan yazı = şimdiki yazı) ve daha önce paylaşılmamış modeller.
  const kartlar = (await ykOku(c.env, "yv:kartlar", {})) || {};
  const sira = Object.keys(idx).filter((k) => idx[k].y && idx[k].t === TASARIM && !idx[k].son && kartlar[k] && kartlar[k].durum === "onay" && kartlar[k].ozet === idx[k].y && (kartlar[k].zaman || 0) >= Math.max(idx[k].g || 0, c.kilit.onayBasi) && (!c.kilit.beklet.has(k) || idx[k].pl) && !(idx[k].hata && c.simdi - idx[k].hata < (duzen(k) ? 300 : 3600)))
    .sort((a, b) => (kartlar[a].karar || 0) - (kartlar[b].karar || 0) || idx[a].geldi - idx[b].geldi || a.localeCompare(b));
  // Sıradaki ilk model, zamanı gelmişse çıkar: özel listedeki model kısa arayla hemen; öbürleri kural 116'ya göre (saati gelmeyen model sırayı tıkamaz).
  const kod = sira.find((k) => paylasimZamani({ simdi: an, bugun, sonPaylasim, hedef: (c.kanalAyar && c.kanalAyar.hedef) || GUNLUK_HEDEF, gece: duzen(k) }).izin);
  if (!kod) return;
  gece = duzen(kod); sessiz = Boolean(gece && gece.sessiz);
  const m = await ykOku(c.env, `yk:m:${kod}`, null);
  const sorun = async (neden) => { idx[kod].hata = c.simdi; c.idxDegisti = true; c.hata = `${kod}: ${neden}`; await venomaBildir(c.env, "kemal", { anahtar: `kanal:${kod}:${neden}`.slice(0, 100), kod, konu: `Kemal: ${kod} kanala paylaşılamadı — ${neden}` }); };
  if (!m || !(m.medya || []).length) return sorun("model kaydı ya da medyası yok");
  const yazi = m.yazi, denetim = kanalLint(yazi, { kod, cumleSart: true });
  if (!yazi || yazi !== kayitYazisi(m) || yaziOzeti(yazi) !== idx[kod].y) return sorun("alt yazı kayıtla tutmuyor");
  if (!denetim.ok) return sorun(`alt yazı kurala uymuyor: ${(denetim.sorunlar || ["yazılamadı"]).join("; ")}`);
  const sayfa = Boolean(idx[kod].st), dugme = kanalDugmeleri(kod, { sayfa }), dugmeD = dugmeDenetimi(dugme, { kod });
  if (!dugmeD.ok) return sorun(`düğmeler kurala uymuyor: ${dugmeD.sorunlar.join("; ")}`);
  const kapi = await venomKapisi(c.env, "kemal", "kanal_paylasimi", { kod, yazi, dugmeler: dugme.inline_keyboard.map((sr) => sr.map((x) => `${x.text} → ${x.url}`)), kaynak: idx[kod].pl ? "pelin" : "grup", hedef: KANAL_ADRESI, medya: m.medya.length, bugun, sonPaylasim }, c.simdi);
  if (!kapi.izin) { c.bekleme = kapi.neden; if (kapi.sebep === "venom_red" && !kapi.bekle) { idx[kod].hata = c.simdi; c.idxDegisti = true; } return; } // bekle: sadece zamanı gelmemiş — model kenara alınmaz
  // Paylaşım anı = Venom'un geçiş anı (Venom'un saati); gelmediyse kendi gerçek saati. Geçiş anı ayrıca saklanır: gönderim bozulsa da ara ondan sayılır.
  const va = Number(kapi.an) || 0, zaman = va && Math.abs(va - c.an()) <= 600 ? Math.max(va, c.an()) : c.an();
  d.sonKapi = zaman;
  d.yarim = { kod, zaman };
  await ykYaz(c.env, "yk:durum", d); // gönderimden ÖNCE işaret: tur yarıda kalırsa aynı model ikinci kez gitmez
  const r = await medyaGonder(c, d.kanal.id, m.medya, yazi, kod, { sayfa, sessiz });
  d.yarim = null; c.degisti = true;
  if (!r.ok) return sorun(`Telegram: ${r.description}`);
  const album = Array.isArray(r.result);
  if (r.not && !r.not.ok) { d.notBekleyen = { kod, zaman: c.simdi, deneme: 1 }; c.hata = `${kod}: düğmeli mesaj gitmedi, yeniden denenecek (${String(r.not.description || "").slice(0, 60)})`; }
  m.son = zaman; m.kanalMesaj = [].concat(r.result).map((x) => x.message_id);
  m.dugme = { mesaj: album ? (r.not && r.not.ok ? r.not.result.message_id : null) : r.result.message_id, album, ...(sayfa ? { sayfa: true } : {}) };
  await ykYaz(c.env, `yk:m:${kod}`, m);
  idx[kod].son = zaman; idx[kod].km = m.kanalMesaj[0]; delete idx[kod].hata; if (!sayfa) idx[kod].sd = 1; c.idxDegisti = true;
  d.paylasimlar = [...d.paylasimlar, { kod, zaman, ...(gece ? (gece.ozel ? { ozel: true } : { gece: true }) : {}) }].slice(-400);
  await defterKural(c.env, "kemal", `${kod} kanala paylaşıldı (${KANAL_ADRESI}, ${m.medya.length} medya${gece ? (gece.ozel ? ", Patron'un seçtiği model: hemen, sessiz" : ", bu gece düzeni: sessiz") : `, bugün ${bugun + 1}.`})`, { kod, neden: idx[kod].pl ? "Pelin'in Patron onaylı çekimi (önizleme onayı), Venom'dan geçti" : "gruptan kodlu geldi, Kamil onayladı, Venom'dan geçti", kapi });
}
// Model siteye girince: paylaşımın "🌐 Website" düğmesi modelin sitedeki KENDİ sayfasına çevrilir (kural 125: "modelin kendi sayfası; yoksa
// wearvolonte.com"). Yazıya ve fotoğrafa dokunulmaz; sadece kendi paylaşımının düğmesi değişir.
async function siteDugmesi(c) {
  if (!c.kanalAcik || c.kilit.dur || !c.d.kanal || (c.d.notBekleyen && c.d.notBekleyen.kod)) return;
  const idx = await idxAl(c), l = Object.keys(idx).filter((k) => idx[k].sd && idx[k].son && idx[k].st).slice(0, 12);
  if (!l.length) return;
  const kapi = await isKapisi(c.env, "kemal", "kanal_paylasimi", { simdi: c.simdi });
  if (!kapi.izin) return;
  c.izinli.add(String(c.d.kanal.id));
  for (const kod of l) {
    const m = await ykOku(c.env, `yk:m:${kod}`, null);
    if (!m || !m.dugme || !m.dugme.mesaj) { delete idx[kod].sd; c.idxDegisti = true; continue; }
    const r = await tg(c, "editMessageReplyMarkup", { chat_id: c.d.kanal.id, message_id: m.dugme.mesaj, reply_markup: kanalDugmeleri(kod, { sayfa: true }) });
    if (r.ok || /not modified/i.test(String(r.description || ""))) {
      m.dugme.sayfa = true; await ykYaz(c.env, `yk:m:${kod}`, m);
      delete idx[kod].sd; delete idx[kod].sdh; c.idxDegisti = true;
      await defterKural(c.env, "kemal", `${kod} paylaşımının site düğmesi modelin kendi sayfasına çevrildi`, { kod, neden: "model siteye girdi", kapi });
    } else {
      idx[kod].sdh = (idx[kod].sdh || 0) + 1; c.idxDegisti = true; c.hata = `${kod}: site düğmesi çevrilemedi: ${r.description}`;
      if (idx[kod].sdh >= 3) { delete idx[kod].sd; await venomaBildir(c.env, "kemal", { anahtar: `sitedugme:${kod}`, kod, konu: `Kemal: ${kod} paylaşımının site düğmesi modelin sayfasına çevrilemedi`, ayrinti: String(r.description || "").slice(0, 120) }); }
      if (/too many requests|retry after/i.test(String(r.description || ""))) break;
    }
  }
}

// ---------- nabız: Claude Code / ofis buradan okur (bot dışarıya açık değil) ----------
async function nabiz(env, simdi, v) {
  try {
    const eski = await env.KAYIT.get("yk:nabiz", "json").catch(() => null);
    const yeni = { ...v, zaman: simdi };
    if (eski && simdi - eski.zaman < 900 && JSON.stringify({ ...eski, zaman: 0 }) === JSON.stringify({ ...yeni, zaman: 0 })) return yeni;
    await env.KAYIT.put("yk:nabiz", JSON.stringify(yeni));
    return yeni;
  } catch { return v; }
}

// ---------- dakikalık tur ----------
export async function yeniKemalZamanli(env, simdi = Math.floor(Date.now() / 1000)) {
  if (!duzenAcik(env)) return { durum: "eski düzen" };
  await kopruYedegi(env, simdi); // mağaza köprüsü kapısı: 18.12 stok kaydının yedeği (bir kez; Kemal durdurulmuş olsa da alınır)
  if (!String(env.BOT_TOKEN || "").trim()) return nabiz(env, simdi, { durum: "anahtar yok" });
  if (await durdurulduMu(env, "kemal")) return nabiz(env, simdi, { durum: "durduruldu" });
  const kapi = await isKapisi(env, "kemal", "grup_fotograf_alma", { simdi }); // OKUMADAN İŞ YOK: kitap okunamıyorsa Telegram'a hiç gidilmez
  if (!kapi.izin) return nabiz(env, simdi, { durum: `iş yok — ${kapi.neden}` });
  // Aynı anda iki tur çalışmaz (fotoğraf okuma uzun sürebilir): ikinci tur aynı fotoğrafı yeniden okutmasın, aynı modeli iki kez paylaşmasın.
  const kilit = await ykOku(env, "yk:kilit", null);
  if (kilit && simdi - kilit.zaman < KILIT_SN && simdi >= kilit.zaman) return { durum: "önceki tur sürüyor" };
  await ykYaz(env, "yk:kilit", { zaman: simdi });
  try { return await kemalTuru(env, simdi, kapi); } finally { await ykYaz(env, "yk:kilit", null).catch(() => null); }
}
async function kemalTuru(env, simdi, kapi) {
  const d = (await ykOku(env, "yk:durum", null)) || { offset: 0, albumler: {}, paylasimlar: [] };
  const k = (await ykOku(env, "yk:kimlik", null)) || { patron: [], grup: null };
  const kanalAyar = await env.KAYIT.get("duzen:kanal", "json").catch(() => null);
  const venomDurum = (await ykOku(env, "yv:durum", null)) || {}; // sadece OKUNUR: Patron günlük tavanda "bugün devam et" dedi mi
  const c = { env, simdi, d, k, kapi, kanalAyar, gece: geceModu(kanalAyar, simdi), siteHazir: Boolean(kanalAyar && kanalAyar.site === true), gunDur: venomDurum.gunDur || null, kanalAcik: Boolean(kanalAyar && kanalAyar.acik === true), izinli: new Set([...(k.patron || []).map((p) => String(p.id)), ...(k.grup ? [String(k.grup.id)] : [])]), gonderim: 0, reddedilen: [], degisti: false, kDegisti: false, idxDegisti: false, hata: null, bekleme: null };
  // Turun içindeki GERÇEK an: tur uzun sürebilir (fotoğraf indirme, okuma); iki paylaşım arası turun başladığı anla ölçülmez (ders 95).
  c.kilit = paylasimKilidi(kanalAyar);
  const t0 = Date.now(); c.an = typeof env.SIMDI === "function" ? () => Number(env.SIMDI()) || simdi : () => simdi + Math.floor((Date.now() - t0) / 1000);
  const bitir = async (durum) => {
    if (c.degisti) await ykYaz(env, "yk:durum", d);
    if (c.kDegisti) await ykYaz(env, "yk:kimlik", k);
    if (c.idxDegisti && c.idx) await ykYaz(env, "yk:modeller", c.idx);
    const idx = c.idx || (await ykOku(env, "yk:modeller", {})) || {};
    const kodlar = Object.keys(idx);
    const ozelKalan = kodlar.filter((x) => !idx[x].son && ozelModu(kanalAyar, simdi, x)); // Patron'un seçtiği, henüz çıkmamış modeller
    // Claude Code'un okuyabildiği özet: paylaşılmamış modellerin yazısı (medya sayısı, cümle var mı, gerçek maliyet $)
    const yazilar = {};
    for (const x of kodlar.filter((y) => !idx[y].son && simdi - (idx[y].g || 0) < 3 * 86400).sort((a, b) => idx[b].geldi - idx[a].geldi).slice(0, 15)) { const mm = await ykOku(env, `yk:m:${x}`, null).catch(() => null); if (mm) yazilar[x] = { medya: (mm.medya || []).length, hazir: Boolean(idx[x].y && idx[x].t === TASARIM), cumle: Boolean(mm.okuma && mm.okuma.cumle), usd: mm.maliyet || 0, yeniYazi: mm.yeniYazi || 0 }; }
    // MODEL LİSTESİ (Patron, 29 Aralık gece — fotoğraf ayıklama listesi): Claude Code'un linkleri çıkarabilmesi için modellerin grup / kanal mesaj
    // numaraları ortak kayda "yk:liste" diye bırakılır. SADECE OKUR (hiçbir kaydı değiştirmez); 30 dakikada bir ya da model / paylaşım sayısı değişince yenilenir.
    try {
      const l = await env.KAYIT.get("yk:liste", "json").catch(() => null);
      const cikan = kodlar.filter((x) => idx[x].son).length;
      if (durum === "çalışıyor" && (!l || c.listeYenile || simdi - (l.zaman || 0) >= 1800 || l.model !== kodlar.length || l.cikan !== cikan)) {
        const modeller = {};
        for (const x of kodlar) { const mm = await ykOku(env, `yk:m:${x}`, null).catch(() => null); modeller[x] = { geldi: idx[x].geldi || 0, son: idx[x].son || 0, sitede: Boolean(idx[x].st), yazi: Boolean(idx[x].y), soruda: Boolean(idx[x].soru), ...(idx[x].kal ? { kaldirildi: idx[x].kal } : {}), ...(idx[x].pl ? { pelin: true } : {}), bedenler: mm && mm.bedenler ? String(mm.bedenler) : null, renkler: mm ? modelRenkleri(mm).map((z) => z.en) : [], grupMesaj: mm ? mm.mesaj || null : null, kanalMesaj: mm && Array.isArray(mm.kanalMesaj) ? mm.kanalMesaj : idx[x].km ? [idx[x].km] : [], medya: mm ? (mm.medya || []).map((z) => [z[0], z[2] && z[2].u ? z[2].u : null]) : [] }; }
        await env.KAYIT.put("yk:liste", JSON.stringify({ zaman: simdi, model: kodlar.length, cikan, grup: k.grup ? k.grup.id : null, kanal: d.kanal ? d.kanal.kullanici || d.kanal.id || null : null, modeller }));
      }
    } catch { /* liste yazılamadıysa iş durmaz */ }
    return nabiz(env, simdi, { yazilar, durum, bot: d.bot ? d.bot.kullanici : null, kitap: kapi.surum, patron: (k.patron || []).length, grup: k.grup ? k.grup.ad : null, yonetici: k.grup ? Boolean(k.grup.yonetici) : null, adayGrup: Object.keys(d.adayGrup || {}).length, model: kodlar.length, bekleyen: Object.keys(d.albumler || {}).length, yaziBekleyen: kodlar.filter((x) => !idx[x].y && !idx[x].son).length, sirada: kodlar.filter((x) => idx[x].y && !idx[x].son).length, soruda: kodlar.filter((x) => idx[x].soru && !idx[x].son).length, kanal: c.kilit.dur ? "durduruldu (Patron)" : c.kanalAcik ? (c.gece ? "açık (bu gece düzeni)" : "açık") : "kapalı", ...(ozelKalan.length ? { ozel: ozelKalan.length } : {}), ...(kodlar.some((x) => idx[x].kal) ? { kaldirilan: kodlar.filter((x) => idx[x].kal).length } : {}), site: c.siteHazir, sitede: env.SITE ? kodlar.filter((x) => idx[x].st).length : null, siteBekleyen: env.SITE ? kodlar.filter((x) => idx[x].son && !idx[x].st).length : null, siteHata: c.siteHata || c.siteBekleme || null, yapayZeka: claudeVar(env) ? "bağlı" : "bağlı değil", paylasim: (d.paylasimlar || []).length, hata: c.hata, bekleme: c.bekleme, reddedilen: c.reddedilen.length });
  };
  if (!d.bot || simdi - d.bot.zaman > 6 * 3600) {
    const ben = await tg(c, "getMe");
    if (!ben.ok) { c.hata = `Telegram cevap vermedi: ${ben.description}`; return bitir("Telegram'a ulaşılamadı"); }
    if (ben.result.username !== (env.BOT_KULLANICI || BOT_KULLANICI)) { c.hata = `anahtar başka bota ait (@${ben.result.username})`; return bitir("yanlış bot — iş yok"); }
    d.bot = { id: ben.result.id, kullanici: ben.result.username, zaman: simdi }; c.degisti = true;
  }
  for (let tur = 0; tur < 3; tur++) {
    const r = await tg(c, "getUpdates", { offset: d.offset || 0, limit: 100, timeout: 0, allowed_updates: ["message", "edited_message", "my_chat_member", "edited_channel_post"] });
    if (!r.ok) { c.hata = `güncelleme alınamadı: ${r.description}`; break; }
    for (const u of r.result) {
      try { await guncelleme(c, u); } catch (e) { c.hata = `güncelleme işlenemedi: ${String((e && e.message) || e).slice(0, 100)}`; }
      d.offset = u.update_id + 1; c.degisti = true;
    }
    if (r.result.length < 100) break;
  }
  if (c.degisti) { await ykYaz(env, "yk:durum", d); c.degisti = false; } // önce okunanlar kaydedilir: sonraki adım patlasa da aynı mesaj iki kez işlenmez
  if (c.kDegisti) { await ykYaz(env, "yk:kimlik", k); c.kDegisti = false; }
  const adimlar = [["fotoğraflar", () => (k.grup && !k.grup.cikti ? albumleriBitir(c) : null)], ["kaldırma", () => kaldirmaAdimi(c)], ["renk düzeltmesi", () => patronRenkleri(c)], ["grup sorusu", () => patronSorulari(c)], ["fotoğrafın aslı", () => asilBirak(c)], ["kırpılmış fotoğraf", () => kirpilmisAl(c)], ["Pelin çekimi", () => pelinCiktisi(c)], ["kanal", () => kanalAdimi(c)], ["site düğmesi", () => siteDugmesi(c)], ["yeni yazı", () => (k.grup && !k.grup.cikti ? yeniYazilar(c) : null)], ["alt yazı", () => (k.grup && !k.grup.cikti ? yazilariHazirla(c) : null)],
    ["site (Selin)", () => selinAdimi(c, { ykOku, ykYaz, idxAl, indir: fotoIndir })]];
  for (const [ad, adim] of adimlar) { try { await adim(); } catch (e) { c.hata = `${ad}: ${String((e && e.message) || e).slice(0, 100)}`; } }
  return bitir("çalışıyor");
}
