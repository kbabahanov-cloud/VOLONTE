// YENİ VENOM testleri (28 Aralık 2026, Patron — kitap kural 8, 10, 11, 74, 103–112, 120, 122): @VolonteRoseVenomBot.
// Telegram ve yapay zekâ taklit edilir; ortak depo GERÇEK StokDO'dur (bellekte); Kemal'le uçtan uca testte GERÇEK yeni Kemal çalışır.
// Yapay zekâ çağrısı üretimdeki gibi anahtar köprüsünden geçer (anahtar Venom'da durmaz). Gerçek saat kullanılmaz (ders 36).
import test from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { createHash } from "node:crypto";
import { DatabaseSync } from "node:sqlite";
import { StokDO } from "./stok.js";
import { kitapSurumu, kuralSayisi, kitapBellegiSil } from "./kitap.js";
import { _durOnbellekSifirla } from "./durdurma.js";
import { venomaBildir } from "./yeni-duzen.js";
import { kopruIstegi } from "./anahtar-kopru.js";
import { altYaziGrup, kanalDugmeleri, yaziOzeti } from "./kanal-yazi.js";
import { siteKaydi, siteYaziOzeti } from "./site-yazi.js";
import { yeniKemalZamanli, ykYaz } from "./kemal-yeni.js";
import { pelinIsleri } from "./pelin-uretim.js";
import { yeniVenomZamanli, venomIsKapisiYeni, yvOku, yvYaz, tg as venomTg, tgDosya as venomTgDosya, MODEL, CEKIRDEK, ARACLAR, temizle, YENI_DUZEN_BASI, STOK_SORUSU, DOKUM_ISTEK, FIRMA_ISTEK } from "./venom-yeni.js";
import { STOK_KAYDI, NABIZ_KAYDI as SAMI_NABIZ, stokListesi, stokYazisi, CANLI_BASI, tarihSaat } from "./sami-yeni.js";
import { KAPI_KV } from "./kopru-kapi.js";

const kitap = readFileSync(new URL("../KURALLAR-PATRON.md", import.meta.url), "utf8");
const dersler = readFileSync(new URL("../DERSLER.md", import.meta.url), "utf8");
const SURUM = kitapSurumu(kitap);
const T0 = Date.UTC(2026, 11, 29, 10, 0) / 1000; // 29 Aralık 2026 13:00 İstanbul (sabah raporu saati dışında)
const GUN = "2026-12-29", AY = "2026-12";
const VBOT = 7101, KBOT = 7001, GRUP = -1002001, KANAL = -1003001;
const PATRON = { id: 501, first_name: "Patron" }, PATRON2 = { id: 502, first_name: "Patron", last_name: "İki" }, UCUNCU = { id: 503, first_name: "Üçüncü" }, KAMIL = { id: 601, first_name: "Kamil" }, YABANCI = { id: 901, first_name: "Biri" };
const KOD = "5512098734", KOD_KEMAL = "4821773596";
const ozet = (s) => createHash("sha256").update(s).digest("hex");
const ORNEK_CUMLE = { en: "Ivory walks in. Heads turn.", fr: "L'ivoire entre. Les regards suivent." }; // cümlesiz yazı kanala çıkmaz (Patron, 29 Aralık)
const YAZI = (kod) => altYaziGrup({ kod, renkler: [], bedenler: "44-46-48-50", cumle: ORNEK_CUMLE });
// Kemal'in "kendiliğinden" beyniyle yazdığı yazı: n. çağrının cümlesi (K_HAVUZ[n]) + fotoğraftan parça ve renk
const YAZI_K = (kod, bedenler = "44-46-48-50", n = 0) => altYaziGrup({ kod, renkler: [{ en: "ivory", fr: "ivoire" }], bedenler, cumle: K_HAVUZ[n], parca: "Blazer Set" });
const DUGME = (kod) => kanalDugmeleri(kod).inline_keyboard.map((sr) => sr.map((x) => `${x.text} → ${x.url}`)); // üç sıra (1 · 2 · 1) — kural 125
const OZ = (kod) => yaziOzeti(YAZI(kod));
const KANAL_ACIK = { acik: true, site: true }; // kanal açık, site hazır
// Onay kartının düğmeleri: kanaldaki bağlantı düğmelerinin AYNISI + en altta ✅ Onay · ✏️ Yeni yazı · ❌ Paylaşma
const KART = (kod, oz = OZ(kod), yeniYazi = true) => ({ inline_keyboard: [...kanalDugmeleri(kod).inline_keyboard, [{ text: "✅ Onay", callback_data: `vk:o:${kod}:${oz}` }, ...(yeniYazi ? [{ text: "✏️ Yeni yazı", callback_data: `vk:y:${kod}:${oz}` }] : []), { text: "❌ Paylaşma", callback_data: `vk:x:${kod}:${oz}` }]] });
const SONUC = (kod, yazi) => ({ inline_keyboard: [...kanalDugmeleri(kod).inline_keyboard, [{ text: yazi, callback_data: "vk:-" }]] });
const G = (kod = "5068", ek = {}) => ({ bot: "kemal", is: "kanal_paylasimi", kod, yazi: YAZI(kod), dugmeler: DUGME(kod), kaynak: "grup", hedef: "t.me/volonte_official", medya: 1, bugun: 0, sonPaylasim: 0, ...ek });

const K_HAVUZ = [{ en: "Ivory walks in. Heads turn.", fr: "L'ivoire entre. Les regards suivent." }, { en: "Quiet power, sharp lines.", fr: "Force tranquille, lignes nettes." }, { en: "Made for long evenings.", fr: "Faite pour les longues soirées." }, { en: "Your entrance, rewritten.", fr: "Votre entrée, réécrite." },
  { en: "Soft step, strong look.", fr: "Pas léger, allure forte." }, { en: "Monday never saw it coming.", fr: "Lundi ne s'y attendait pas." }, { en: "Dinner plans just got serious.", fr: "Le dîner devient sérieux." }, { en: "One look says enough.", fr: "Un regard suffit." },
  { en: "Keep them guessing tonight.", fr: "Laissez-les deviner ce soir." }, { en: "Born for the front row.", fr: "Née pour le premier rang." }, { en: "Late arrivals are forgiven.", fr: "Les retards sont pardonnés." }, { en: "Confidence has a new outline.", fr: "L'assurance change de silhouette." }];
function ortam({ kv = {}, duzen = "yeni", vAnahtar = "venom-anahtari", kAnahtar = "kemal-anahtari", vBot = "VolonteRoseVenomBot", ai = true, abone = 137, site = false, vHata = null, kHata = null, kemalAi = false } = {}) {
  kitapBellegiSil(); _durOnbellekSifirla();
  const depo = new Map(Object.entries({
    "kitap:metin": kitap, "kitap:dersler": dersler, "kitap:surum": JSON.stringify({ surum: SURUM, kural: kuralSayisi(kitap) }),
    "duzen:eslesme:venom": JSON.stringify({ ozet: ozet(KOD), bitis: T0 + 86400, kalan: 2 }), "duzen:eslesme": JSON.stringify({ ozet: ozet(KOD_KEMAL), bitis: T0 + 86400, kalan: 2 }),
    ...Object.fromEntries(Object.entries(kv).map(([k, v]) => [k, typeof v === "string" ? v : JSON.stringify(v)])),
  }));
  for (const [k, v] of [...depo]) if (v === "null") depo.delete(k);
  const db = new DatabaseSync(":memory:");
  const sql = { exec(q, ...p) {
    if (!p.length && !/^\s*SELECT/i.test(q)) { db.exec(q); return { toArray: () => [] }; }
    const st = db.prepare(q);
    const satir = /^\s*SELECT/i.test(q) ? st.all(...p).map((r) => ({ ...r })) : (st.run(...p), []);
    return { toArray: () => satir };
  } };
  const stok = new StokDO({ storage: { sql } });
  const KAYIT = { async get(k, tur) { const v = depo.get(k); return v == null ? null : tur === "arrayBuffer" ? (v instanceof ArrayBuffer ? v : null) : tur === "json" ? JSON.parse(v) : v; }, async put(k, v) { depo.set(k, v instanceof ArrayBuffer ? v : String(v)); }, async delete(k) { depo.delete(k); }, async list({ prefix = "" } = {}) { return { keys: [...depo.keys()].filter((k) => k.startsWith(prefix)).map((name) => ({ name })) }; } };
  const STOK = { idFromName: () => "stok", get: () => ({ fetch: (url, init) => stok.fetch(new Request(url, init)) }) };
  const saat = { t: T0 };
  const env = { DUZEN: duzen, BOT_TOKEN: vAnahtar, BOT_ADI: "venom", KAYIT, STOK, KART_ARA_MS: 0 }; // testte kartlar arasında beklenmez
  if (ai) env.ANAHTAR = { fetch: (u, i) => kopruIstegi({ ANTHROPIC_API_KEY: "ai-gizli" }, new Request(u, i)) }; // üretimdeki gibi: anahtar köprüde
  // saat.t: GERÇEK an. Üretimde Venom kapıya sorulduğu andaki gerçek saate bakar; Kemal'in turu ise daha önce başlamıştır (saat.kGecikme:
  // Kemal'in turunda kanal adımına gelene kadar geçen süre — fotoğraf indirme vb.). İki saat birbirinden ayrılabildiği için ikisi de saat.t'den okur (ders 95).
  const kemalEnv = { DUZEN: duzen, BOT_TOKEN: kAnahtar, BOT_ADI: "kemal", KAYIT, STOK, SIMDI: () => saat.t, VENOM: { isKapisi: (g) => venomIsKapisiYeni(env, g, saat.t) } };
  kemalEnv.ANTHROPIC_API_KEY = "kemal-ai"; // Kemal'in kendi yapay zekâ anahtarı (üretimdeki gibi Kemal'de durur)
  // Kemal'in beyni: kemalAi: true → cevaplar sırayla kCevaplar'dan; değilse "kendiliğinden" (her çağrıda K_HAVUZ'dan sıradaki cümle — cümlesiz paylaşım yok)
  const kCevaplar = [], kClaude = [];
  let kNo = 0;
  const siteDepo = new Map(); // Selin'in site deposu (site: true ise Kemal'in turuna bağlanır)
  if (site) kemalEnv.SITE = { async get(k, tur) { const v = siteDepo.get(k); return v == null ? null : tur === "json" ? JSON.parse(v) : v; }, async put(k, v) { siteDepo.set(k, v); }, async delete(k) { siteDepo.delete(k); } };
  const gelen = [], g = [], cagri = [], kGelen = [], kG = [], claude = [], cevaplar = [], indirilen = [], dosya = { hata: false, bayt: null };
  let mesajNo = 9000, uid = 100, mid = 10;
  globalThis.fetch = async (url, istek = {}) => {
    const u = String(url);
    if (u.startsWith("https://api.anthropic.com/")) {
      const govde = JSON.parse(typeof istek.body === "string" ? istek.body : new TextDecoder().decode(istek.body));
      if (new Headers(istek.headers).get("x-api-key") === "kemal-ai") { // Kemal'in gözü / kalemi
        kClaude.push(govde);
        const k = kemalAi ? kCevaplar.shift() : { emin: true, neden: "", ilk: 1, parca: "Blazer Set", renkler: [{ en: "ivory", fr: "ivoire" }], detay: "gold buttons", secenekler: [K_HAVUZ[kNo++ % K_HAVUZ.length]], secim: 1 };
        if (!k) return Response.json({ type: "error", error: { type: "api_error", message: "sırada cevap yok" } }, { status: 500 });
        return Response.json({ id: "k", type: "message", role: "assistant", model: govde.model, stop_reason: "end_turn", content: [{ type: "text", text: JSON.stringify(k) }], usage: { input_tokens: 1500, output_tokens: 400 } });
      }
      claude.push({ govde, anahtar: new Headers(istek.headers).get("x-api-key"), url: u });
      const c = cevaplar.shift() || { text: "Tamam Patron." };
      if (c.hata) return new Response(JSON.stringify({ type: "error", error: { type: "invalid_request_error", message: c.hata } }), { status: 400, headers: { "content-type": "application/json" } });
      const content = c.arac ? [{ type: "tool_use", id: `tu${claude.length}`, name: c.arac, input: c.girdi || {} }] : [{ type: "text", text: c.text }];
      return Response.json({ id: "m", type: "message", role: "assistant", model: govde.model, stop_reason: c.arac ? "tool_use" : "end_turn", content, usage: c.usage || { input_tokens: 1000, output_tokens: 100 } });
    }
    if (u.startsWith(`https://api.telegram.org/file/bot${kAnahtar}/`)) return new Response(new Uint8Array([255, 216, 255, 9, 9]).buffer); // Kemal fotoğrafı indirir
    if (u.startsWith(`https://api.telegram.org/file/bot${vAnahtar}/`)) { // Venom askı fotoğrafını indirir (Pelin'in kaynağı)
      indirilen.push(u.slice(`https://api.telegram.org/file/bot${vAnahtar}/`.length));
      if (dosya.hata) return new Response("yok", { status: 404 });
      return new Response(new Uint8Array(dosya.bayt || [255, 216, 255, 224, 1, 2, 3]).buffer);
    }
    const m = /^https:\/\/api\.telegram\.org\/bot([^/]+)\/(\w+)$/.exec(u);
    if (!m) throw new Error(`beklenmeyen adres: ${u.slice(0, 50)}`);
    const [, anahtar, metod] = m;
    let govde = {};
    if (istek.body instanceof FormData) { // onay kartının fotoğrafı dosya olarak yüklenir
      for (const [k, v] of istek.body.entries()) govde[k] = typeof v === "string" ? v : `dosya:${v.size}`;
      govde.chat_id = Number(govde.chat_id); for (const k of ["reply_markup", "media"]) if (govde[k]) govde[k] = JSON.parse(govde[k]);
    } else if (istek.body) govde = JSON.parse(istek.body);
    if (anahtar === vAnahtar) {
      cagri.push(metod);
      if (metod === "getMe") return Response.json({ ok: true, result: { id: VBOT, is_bot: true, username: vBot } });
      if (metod === "getUpdates") return Response.json({ ok: true, result: gelen.filter((x) => x.update_id >= (govde.offset || 0)).slice(0, govde.limit || 100) });
      if (metod === "getChatMemberCount") return govde.chat_id === "@volonte_official" && abone != null ? Response.json({ ok: true, result: abone }) : Response.json({ ok: false, description: "Bad Request: chat not found" });
      if (metod === "getFile") return Response.json({ ok: true, result: { file_id: govde.file_id, file_size: 7, file_path: `photos/${govde.file_id}.jpg` } });
      g.push({ metod, ...govde });
      if (vHata && vHata(metod, govde)) return Response.json({ ok: false, description: "Bad Request: deneme hatası" });
      // gönderilen fotoğraf / videoya Telegram kendi dosya kimliğini verir (Venom yeniden yüklemesin diye saklar)
      const kimlik = (tur) => (tur === "video" ? { video: { file_id: `VV${++mesajNo}` } } : { photo: [{ file_id: "kucuk" }, { file_id: `VF${++mesajNo}` }] });
      if (metod === "sendMediaGroup") return Response.json({ ok: true, result: govde.media.map((x) => ({ message_id: ++mesajNo, ...kimlik(x.type) })) });
      return Response.json({ ok: true, result: { message_id: ++mesajNo, ...(metod === "sendPhoto" ? kimlik("photo") : metod === "sendVideo" ? kimlik("video") : {}) } });
    }
    if (anahtar === kAnahtar) {
      if (metod === "getMe") return Response.json({ ok: true, result: { id: KBOT, is_bot: true, username: "VolonteRoseKemalBot" } });
      if (metod === "getUpdates") { saat.t += saat.kGecikme || 0; return Response.json({ ok: true, result: kGelen.filter((x) => x.update_id >= (govde.offset || 0)).slice(0, govde.limit || 100) }); }
      if (metod === "getChat") return govde.chat_id === "@volonte_official" ? Response.json({ ok: true, result: { id: KANAL, type: "channel", title: "VOLONTE ROSE", username: "volonte_official" } }) : Response.json({ ok: false, description: "chat not found" });
      if (metod === "getChatMember") return Response.json({ ok: true, result: { status: govde.user_id === KBOT ? "administrator" : "left", can_post_messages: true } });
      if (metod === "getFile") return Response.json({ ok: true, result: { file_id: govde.file_id, file_size: 5, file_path: `photos/${govde.file_id}` } });
      kG.push({ metod, ...govde });
      if (kHata && kHata(metod, govde)) return Response.json({ ok: false, description: "Bad Request: deneme hatası" });
      // Kemal'in DOSYA olarak yüklediği albüme (Pelin'in onaylı çekimi) Telegram kendi dosya kimliklerini verir
      if (metod === "sendMediaGroup" && istek.body instanceof FormData) return Response.json({ ok: true, result: govde.media.map((x) => { const no = ++mesajNo; return { message_id: no, ...(x.type === "video" ? { video: { file_id: `KV${no}`, file_unique_id: `UKV${no}`, thumbnail: { file_id: `KT${no}` } } } : { photo: [{ file_id: `KK${no}`, file_unique_id: `UKK${no}`, width: 90, height: 160 }, { file_id: `KF${no}`, file_unique_id: `UKF${no}`, width: 1152, height: 2048 }] }) }; }) });
      return Response.json({ ok: true, result: metod === "sendMediaGroup" ? govde.media.map(() => ({ message_id: ++mesajNo })) : { message_id: ++mesajNo } });
    }
    throw new Error("bilinmeyen bot anahtarı");
  };
  const ozel = (kim, text, ek = {}) => gelen.push({ update_id: ++uid, message: { message_id: ++mid, date: ek.date || saat.t - 5, chat: { id: kim.id, type: "private" }, from: kim, ...(text == null ? {} : { text }), ...(ek.ses ? { voice: { file_id: "S1" } } : {}) } });
  // özelden fotoğraf (askı fotoğrafı): Telegram aynı fotoğrafın küçük ve büyük halini birlikte verir
  const ozelFoto = (kim, caption, { en = 960, boy = 1280, album = null, belge = false } = {}) => gelen.push({ update_id: ++uid, message: { message_id: ++mid, date: saat.t - 5, chat: { id: kim.id, type: "private" }, from: kim, ...(album ? { media_group_id: album } : {}), ...(caption ? { caption } : {}),
    ...(belge ? { document: { file_id: `D${mid}`, mime_type: "image/jpeg", file_size: 900000 } } : { photo: [{ file_id: `k${mid}`, width: 90, height: 120 }, { file_id: `A${mid}`, width: en, height: boy, file_size: 200000 }] }) } });
  const dugme = (kim, data, mesaj = 1) => gelen.push({ update_id: ++uid, callback_query: { id: `cq${uid}`, from: kim, data, message: { message_id: mesaj, chat: { id: kim.id, type: "private" } } } });
  const grup = (kim, text) => gelen.push({ update_id: ++uid, message: { message_id: ++mid, date: saat.t - 5, chat: { id: GRUP, type: "supergroup", title: "VOLONTE Yeni Modeller" }, from: kim, text } });
  const tur = (simdi = T0) => { saat.t = simdi; return yeniVenomZamanli(env, simdi); };
  const kemalTur = (simdi = T0) => { saat.t = simdi; return yeniKemalZamanli(kemalEnv, simdi); };
  const kemalOzel = (kim, text) => kGelen.push({ update_id: ++uid, message: { message_id: ++mid, date: saat.t - 5, chat: { id: kim.id, type: "private" }, from: kim, text } });
  const kemalUyelik = (kim) => kGelen.push({ update_id: ++uid, my_chat_member: { chat: { id: GRUP, type: "supergroup", title: "VOLONTE Yeni Modeller" }, from: kim, date: saat.t - 100, old_chat_member: { user: { id: KBOT }, status: "left" }, new_chat_member: { user: { id: KBOT }, status: "administrator" } } });
  const kemalFoto = (kim, caption, zaman) => kGelen.push({ update_id: ++uid, message: { message_id: ++mid, date: zaman, chat: { id: GRUP, type: "supergroup", title: "VOLONTE Yeni Modeller" }, from: kim, photo: [{ file_id: "kucuk" }, { file_id: `F${mid}` }], ...(caption ? { caption } : {}) } });
  // albüm: Kamil aynı modele birkaç fotoğraf / video atar (ilkinde yazı)
  const kemalAlbum = (kim, caption, zaman, album, { video = null } = {}) => kGelen.push({ update_id: ++uid, message: { message_id: ++mid, date: zaman, media_group_id: album, chat: { id: GRUP, type: "supergroup", title: "VOLONTE Yeni Modeller" }, from: kim, ...(video ? { video: { file_id: video, file_unique_id: `U${video}`, thumbnail: { file_id: `T${video}` } } } : { photo: [{ file_id: `K${mid}`, width: 320, height: 320 }, { file_id: `O${mid}`, width: 800, height: 800 }, { file_id: `F${mid}`, file_unique_id: `UF${mid}`, width: 1280, height: 1280 }] }), ...(caption ? { caption } : {}) } });
  const defter = async (bot = "venom") => (await (await STOK.get().fetch("https://stok/isd-oku", { method: "POST", body: JSON.stringify({ bot, denemeDahil: true }) })).json()).map((r) => r.ozet);
  const kvOku = (k) => { const v = depo.get(k); try { return v == null ? null : JSON.parse(v); } catch { return v; } };
  // hazır kurulum: Patron hesabı Venom'da tanınmış
  const kur = async () => { ozel(PATRON, `/start ${KOD}`); await tur(T0); g.length = 0; cagri.length = 0; claude.length = 0; };
  // Kemal'in ortak depodaki kaydı (gruptan gelmiş model)
  // onay: Kamil'in karttaki kararı ("onay" | "red" | "soruldu" | null = kart yok)
  const modelKoy = async (kod, { son = 0, geldi = T0 - 600, onay = "onay" } = {}) => {
    await ykYaz(env, `yk:m:${kod}`, { kod, renkler: [], bedenler: "44-46-48-50", medya: [["f", `F-${kod}`, { u: `U-${kod}`, o: `F-${kod}` }]], geldi, guncel: geldi, kim: { id: KAMIL.id, ad: "Kamil" }, mesaj: 40, son, okuma: { parca: "", renkler: [], detay: "", cumle: ORNEK_CUMLE, foto: null }, yazi: YAZI(kod), yaziZaman: geldi });
    const idx = (await yvOku(env, "yk:modeller", {})) || {};
    idx[kod] = { geldi, g: geldi, son, y: OZ(kod), t: 3 };
    await ykYaz(env, "yk:modeller", idx);
    const kartlar = (await yvOku(env, "yv:kartlar", {})) || {};
    if (onay) kartlar[kod] = { durum: onay, ozet: OZ(kod), mesaj: 77, zaman: geldi + 60, ...(onay === "soruldu" ? {} : { karar: geldi + 120, kim: "Kamil" }) }; else delete kartlar[kod];
    await yvYaz(env, "yv:kartlar", kartlar);
  };
  const kanalDuzelt = (mesaj, caption) => kGelen.push({ update_id: ++uid, edited_channel_post: { message_id: mesaj, date: saat.t, edit_date: saat.t, chat: { id: KANAL, type: "channel", title: "VOLONTE ROSE" }, caption, photo: [{ file_id: "k" }] } });
  const siteListe = () => (siteDepo.get("liste") ? JSON.parse(siteDepo.get("liste")) : null);
  return { env, kemalEnv, depo, siteDepo, siteListe, kanalDuzelt, kv: kvOku, gelen, g, cagri, kG, claude, cevaplar, kCevaplar, kClaude, saat, ozel, ozelFoto, indirilen, dosya, dugme, grup, tur, kemalTur, kemalOzel, kemalUyelik, kemalFoto, kemalAlbum, defter, kur, modelKoy };
}
const gidenler = (g, chat) => g.filter((x) => x.metod === "sendMessage" && x.chat_id === chat);
// Testin kapıyı ELLE yokladığı yerlerde kapının yazdığı "durduruldu" bildirimi kuyruktan alınır (gerçek akışta Kemal onaysız kapıya gelmez)
const kuyruguBosalt = (o) => o.env.STOK.get().fetch("https://stok/kuyruk-al", { method: "POST", body: JSON.stringify({ ad: "venomSorun" }) });
const sistemYazisi = (istek) => istek.govde.system.map((b) => b.text).join("\n\n");

test("YENİ VENOM: yeni düzen bağlı değilse / anahtar yoksa / durdurulduysa / kitap okunamıyorsa Telegram'a ve yapay zekâya HİÇ gitmez", async () => {
  for (const [ad, o, beklenen] of [
    ["eski düzen", { duzen: "" }, /eski düzen/],
    ["anahtar yok", { vAnahtar: "" }, /anahtar yok/],
    ["durduruldu", { kv: { "venom:dur": { venom: true } } }, /durduruldu/],
    ["hepsi durdu", { kv: { "venom:dur": { hepsi: true } } }, /durduruldu/],
    ["kitap yok", { kv: { "kitap:metin": "null" } }, /iş yok — kitap okunamadı/],
    ["ders defteri yok", { kv: { "kitap:dersler": "null" } }, /iş yok — kitap okunamadı: ders defteri/],
    ["kitap sürümü tutmuyor", { kv: { "kitap:surum": { surum: "2026-01-01.1", kural: 3 } } }, /iş yok — kitap okunamadı/],
  ]) {
    const o2 = ortam(o);
    o2.ozel(PATRON, `/start ${KOD}`);
    const r = await o2.tur(T0);
    assert.match(r.durum, beklenen, ad);
    assert.equal(o2.cagri.length, 0, `${ad}: Telegram'a gidilmedi`);
    assert.equal(o2.claude.length, 0, `${ad}: yapay zekâ çağrılmadı`);
    const kapi = await venomIsKapisiYeni(o2.env, G(), T0);
    assert.equal(kapi.izin, false, `${ad}: kapı onay vermez`);
  }
});

test("YENİ VENOM: anahtar başka bir bota aitse (eski Venom gibi) hiçbir iş yapmaz", async () => {
  const o = ortam({ vBot: "EskiVenomBot" });
  o.ozel(PATRON, `/start ${KOD}`);
  const r = await o.tur(T0);
  assert.match(r.durum, /yanlış bot/);
  assert.deepEqual(o.cagri, ["getMe"]);
  assert.equal(o.g.length, 0);
});

test("YENİ VENOM: Patron tek seferlik kodla tanınır (en fazla 2 hesap: 0091 ve 1111); yabancıya, yanlış koda, üçüncü hesaba cevap yok", async () => {
  const o = ortam();
  o.ozel(YABANCI, "merhaba"); o.ozel(YABANCI, "/start 1234567890"); o.ozel(PATRON, `/start ${KOD_KEMAL}`); // Kemal'in kodu Venom'da geçmez
  await o.tur(T0);
  assert.equal(o.g.length, 0, "tanımadığına ve yanlış koda cevap yok");
  assert.equal(o.claude.length, 0, "tanımadığının yazısı beyne gitmez");
  o.ozel(PATRON, `/start ${KOD}`); o.ozel(PATRON2, `/start ${KOD}`); o.ozel(UCUNCU, `/start ${KOD}`);
  const r = await o.tur(T0 + 60);
  assert.equal(r.patron, 2);
  assert.equal(gidenler(o.g, PATRON.id).length, 1);
  assert.match(gidenler(o.g, PATRON.id)[0].text, /Tanıdım — Patron hesabı kaydedildi/);
  assert.equal(gidenler(o.g, PATRON2.id).length, 1);
  assert.equal(gidenler(o.g, UCUNCU.id).length, 0, "üçüncü hesap tanınmaz");
  assert.deepEqual((await yvOku(o.env, "yv:kimlik")).patron.map((p) => p.id), [PATRON.id, PATRON2.id]);
  assert.ok((await o.defter()).some((x) => /Patron hesabı eşleşme koduyla tanındı/.test(x) && x.includes(SURUM)));
  // süresi geçmiş kod çalışmaz
  const o2 = ortam({ kv: { "duzen:eslesme:venom": { ozet: ozet(KOD), bitis: T0 - 10, kalan: 2 } } });
  o2.ozel(PATRON, `/start ${KOD}`);
  assert.equal((await o2.tur(T0)).patron, 0);
  // kimlik depoya / koda yazılmaz: sadece ortak depoda durur
  assert.ok(!readFileSync(new URL("./venom-yeni.js", import.meta.url), "utf8").match(/\b\d{9,}\b/), "kodda kişi kimliği / numara yok");
});

test("YENİ VENOM (beyin): Patron'un yazısı Opus 5.5'e kitap + ders defteri + eski hafıza (bilgi) ile gider; cevap sadece Patron'a yazılır", async () => {
  const o = ortam({ kv: { "venom:bot:hafiza": "Patron kısa cevap sever.", "venom:bot:kararlar": [{ zaman: T0 - 40 * 86400, metin: "Cevaplar kısa olsun." }], "venom:bot:gunluk": [{ gun: "2026-12-17", ozet: "Eski günlük notu." }] } });
  await o.kur();
  o.cevaplar.push({ text: "Kanal paylaşımı 09:00–21:00 arasında yapılır (kural 116)." });
  o.ozel(PATRON, "Kemal kaçta paylaşır?");
  const r = await o.tur(T0 + 60);
  assert.equal(r.durum, "çalışıyor");
  assert.equal(o.claude.length, 1);
  const istek = o.claude[0];
  assert.equal(istek.govde.model, "claude-opus-5-5"); assert.equal(MODEL, "claude-opus-5-5");
  assert.equal(istek.anahtar, "ai-gizli", "anahtar köprüde eklenir; Venom'da durmaz");
  assert.equal(o.env.ANTHROPIC_API_KEY, undefined);
  assert.deepEqual(istek.govde.output_config, { effort: "medium" });
  assert.equal(istek.govde.thinking.type, "adaptive");
  assert.ok(!("temperature" in istek.govde));
  assert.deepEqual(istek.govde.tools.map((t) => t.name), ARACLAR.map((t) => t.name));
  assert.ok(!istek.govde.tools.some((t) => /sil|sold|fabrika|repete|kanal_paylas|gonder/i.test(t.name)), "beynin elinde silme / SOLD OUT / paylaşım / fabrika aracı yok");
  const s = istek.govde.system;
  assert.equal(s[0].text, CEKIRDEK);
  assert.ok(s[1].text.includes(`baskı ${SURUM}`) && s[1].text.includes("## İŞ TABLOSU") && s[1].text.includes("110. VENOM ÖNCE ARAŞTIRIR") && s[1].text.includes("DERS DEFTERİ"), "kitabın tamamı ve ders defteri beyne okutulur");
  assert.deepEqual(s[1].cache_control, { type: "ephemeral" });
  assert.ok(s[2].text.includes("kural DEĞİL") && s[2].text.includes("Patron kısa cevap sever.") && s[2].text.includes("Cevaplar kısa olsun.") && s[2].text.includes("Eski günlük notu."), "eski hafıza bilgi olarak okutulur");
  assert.match(s[3].text, /Şimdi: 2026-12-29 13:01 \(İstanbul\)/);
  assert.match(CEKIRDEK, /Kitapta yok, Patron'a soruyorum:/); assert.match(CEKIRDEK, /Çelişki var: eski kural N/); assert.match(CEKIRDEK, /kitaba kural ekleyemezsin/);
  assert.deepEqual(istek.govde.messages, [{ role: "user", content: "Kemal kaçta paylaşır?" }]);
  // cevap sadece Patron'a
  const yazilan = o.g.filter((x) => x.metod === "sendMessage");
  assert.equal(yazilan.length, 1); assert.equal(yazilan[0].chat_id, PATRON.id);
  assert.equal(yazilan[0].text, "Kanal paylaşımı 09:00–21:00 arasında yapılır (kural 116).");
  // geçmiş, defter (ne — neden — hangi kural), harcama (Venom'un hesabına)
  assert.deepEqual(o.kv("venom:bot:sohbet"), [{ role: "user", content: "Kemal kaçta paylaşır?" }, { role: "assistant", content: "Kanal paylaşımı 09:00–21:00 arasında yapılır (kural 116)." }]);
  assert.ok((await o.defter()).some((x) => /Patron'a cevap yazıldı — neden: kitaba bakıldı — kural 8, 11, 110/.test(x) && x.includes(SURUM)));
  assert.ok(Number(o.depo.get(`harcama-gun:venom:${GUN}`)) > 0 && Number(o.depo.get(`harcama-ay:venom:${AY}`)) > 0);
  // ikinci mesaj: geçmiş beyne gider
  o.ozel(PATRON, "Peki günde kaç model?");
  await o.tur(T0 + 120);
  assert.equal(o.claude[1].govde.messages.length, 3);
});

test("TEST 1 — kitapta olmayan soru: beyin kitaba bakar, \"Kitapta yok, Patron'a soruyorum\" der; deftere öyle yazılır", async () => {
  const o = ortam();
  await o.kur();
  o.cevaplar.push({ arac: "defter_oku", girdi: { saat: 48 } }, { text: "Kitapta yok, Patron'a soruyorum: müşteriye numune kargosunu kim öder?" });
  o.ozel(PATRON, "Müşteri numune isterse kargoyu kim öder?");
  await o.tur(T0 + 60);
  assert.equal(o.claude.length, 2, "önce kayıt okundu, sonra cevap yazıldı");
  assert.ok(sistemYazisi(o.claude[0]).includes("## ORTAK") && sistemYazisi(o.claude[0]).includes("## İŞ TABLOSU"), "kitap beynin önündeydi");
  const y = gidenler(o.g, PATRON.id);
  assert.equal(y.length, 1);
  assert.match(y[0].text, /^Kitapta yok, Patron'a soruyorum:/);
  assert.ok((await o.defter()).some((x) => /Patron'un sorusu kitapta yok — "Kitapta yok, Patron'a soruyorum" denildi — neden: kitaba bakıldı, 1 kayıt okundu — kural 8, 11, 110/.test(x)));
});

test("PELİN (Patron, 29 Aralık gece — kural 103): kendi botu yok; durumunu Venom ortak kayıttan okur, defterdeki Pelin satırlarını da görür", async () => {
  const o = ortam();
  await o.kur();
  assert.match(CEKIRDEK, /Pelin ile Nora'dır \(kural 103\)/); assert.match(CEKIRDEK, /kartlarını Patron'a sen götürürsün/); assert.match(CEKIRDEK, /Patron'un onayı olmadan hiçbir üretim yapılmaz/);
  assert.ok(!/Sami, Pelin, Nora\) açıkmış/.test(CEKIRDEK), "Pelin ve Nora artık kapalı işler listesinde anlatılmaz");
  assert.ok(ARACLAR.some((a) => a.name === "pelin_durum"));
  // Pelin henüz hiç çalışmadıysa uydurmaz
  o.cevaplar.push({ arac: "pelin_durum" }, { text: "Pelin'in kaydı yok." });
  o.ozel(PATRON, "Pelin hazır mı?");
  await o.tur(T0 + 60);
  const sonuc = (i) => o.claude[i].govde.messages.at(-1).content[0].content;
  assert.match(sonuc(1), /^Pelin: nabız kaydı yok \(çalışmıyor olabilir\)\nBağlantı: henüz kontrol edilmedi\n/);
  await o.env.KAYIT.put("yp:nabiz", JSON.stringify({ durum: "çalışıyor", kitap: SURUM, zaman: T0 + 90 }));
  await o.env.KAYIT.put("yp:baglanti", JSON.stringify({ zaman: T0 + 90, fal: { durum: "bağlı", bakiye: { okundu: false } }, higgsfield: { durum: "anahtar reddedildi (HTTP 401)" }, manken: { buyuk: { hazir: true }, kucuk: { hazir: false, neden: "yüz görseli kayıtta yok" } } }));
  await o.env.STOK.get().fetch("https://stok/isd-yaz", { method: "POST", body: JSON.stringify({ kayitlar: [{ zaman: T0 + 90, bot: "pelin", tur: "is", ozet: "Bağlantı kontrolü (sadece okundu, 0 $)", deneme: false }] }) });
  const n = o.claude.length;
  o.cevaplar.push({ arac: "pelin_durum" }, { arac: "defter_oku", girdi: { saat: 24, bot: "pelin" } }, { text: "Pelin çalışıyor." });
  o.ozel(PATRON, "Pelin ne durumda?");
  await o.tur(T0 + 120);
  const d = sonuc(n + 1);
  assert.match(d, /^Pelin: çalışıyor \(son nabız 1 dk önce\) · kitap \S+ · kendi botu yok, kartlarını Venom götürür\n/);
  assert.match(d, /sadece okundu, 0 \$\): fal\.ai bağlı, bakiyesi buradan okunamıyor \(panelden bakılır\) · Higgsfield anahtar reddedildi \(HTTP 401\)/);
  assert.match(d, /büyük beden: hazır · küçük seri: HAZIR DEĞİL \(yüz görseli kayıtta yok\)/);
  assert.match(d, /Üretim: Patron'un onayı olmadan yok \(kural 103\)/); assert.match(d, /- Etek ucu yerden 2-3 cm yukarıdadır/); assert.match(d, /ASKI FOTOĞRAFI REHBERİ/);
  assert.match(sonuc(n + 2), /pelin: Bağlantı kontrolü \(sadece okundu, 0 \$\)/);
  assert.ok(!/black\s*rose/i.test(d), "Pelin'in durum yazısında başka marka yok");
});

test("SAMİ (Patron, 29 Aralık akşam — kural 103): kendi botu yok; stok listesini Venom kayıttan AYNEN verir — \"stok\" yazısı yapay zekâsız, eski veri işaretli", async () => {
  const o = ortam();
  await o.kur();
  const VERI = Date.UTC(2026, 11, 18, 11, 58) / 1000;
  const ham = { magaza: "VOLONTE", kopru: { son: VERI, degisim: VERI, adet: 4 }, urunler: [{ kod: "600", ad: "600 M", adet: 96 }, { kod: "5079", ad: "5079 CELAL", adet: 20, tedarikci: "CELAL" }, { kod: "6404", ad: "6404", adet: 12, tedarikci: "CELAL", ikikart: 1 }, { kod: "5068", ad: "5068 CELAL", adet: 0, tedarikci: "CELAL" }] };
  const l = stokListesi(ham, T0, { modeller: { "5079": { renkler: ["white"], bedenler: "44-46-48-50" } } });
  await o.env.KAYIT.put(STOK_KAYDI, JSON.stringify(l)); await o.env.KAYIT.put(SAMI_NABIZ, JSON.stringify({ durum: "çalışıyor", zaman: T0 }));
  // 1) Patron "stok listesi" yazar: beyne GİTMEZ (0 $); yazı Sami'nin kaydıyla aynıdır ve "ESKİ VERİ" ile başlar
  for (const yazi of ["stok", "Stok listesi?", "sami stok"]) assert.ok(STOK_SORUSU.test(yazi), yazi);
  for (const yazi of ["stokta 5079 var mı", "stok listesini Hemra'ya gönder", "5079"]) assert.ok(!STOK_SORUSU.test(yazi), yazi);
  o.ozel(PATRON, "Stok listesi"); await o.tur(T0 + 60);
  assert.equal(o.claude.length, 0, "stok listesi için yapay zekâ çağrıldı");
  const y = gidenler(o.g, PATRON.id).at(-1).text;
  assert.equal(y, stokYazisi(l)); assert.match(y, /^ESKİ VERİ — mağaza bilgisayarından son veri 18\.12\.2026 14:58 \(10 gün önce\)\. Kesin stok DEĞİL\.\n/);
  assert.match(y, /Stoğu olan: 3 model, 128 adet \(Celal: 2 model, 32 adet\)\./); assert.match(y, /\n600 \| — \| — \| 96\n\nCELAL'İN MODELLERİ\n5079 \| white \| 44-46-48-50 \| 20\n6404 \| — \| — \| 12 ⚠ aynı kodla iki kart$/);
  assert.ok(o.g.every((m) => m.chat_id === PATRON.id), "stok listesi Patron'dan başkasına gitti");
  assert.ok((await o.defter()).some((x) => x.startsWith("Patron'a Sami'nin stok listesi yazıldı (kayıttan aynen, yapay zekâsız)") && /kural 103/.test(x)));
  // 2) beyin stok kaydını araçtan okur: araç yazısı kaydın aynısıdır; tek model de sorulabilir
  assert.ok(ARACLAR.some((a) => a.name === "stok_listesi")); assert.match(CEKIRDEK, /Sami 29 Aralık akşamından beri SADECE stok okur \(kural 103\)/); assert.match(CEKIRDEK, /veri 2 saatten eskiyse cevabın "ESKİ VERİ" ve tarihle başlasın/);
  o.cevaplar.push({ arac: "stok_listesi" }, { arac: "stok_listesi", girdi: { kod: "5079" } }, { arac: "defter_oku", girdi: { bot: "sami" } }, { text: "ESKİ VERİ (18.12.2026 14:58): 5079 stokta 20 adet görünüyor." });
  o.ozel(PATRON, "5079 stokta var mı?"); await o.tur(T0 + 120);
  const sonuc = (i) => o.claude[i].govde.messages.at(-1).content[0].content;
  assert.equal(sonuc(1), stokYazisi(l)); assert.equal(sonuc(2), stokYazisi(l, { kod: "5079" })); assert.match(sonuc(2), /\n5079 \| white \| 44-46-48-50 \| 20 · Celal'in modeli$/);
  assert.match(gidenler(o.g, PATRON.id).at(-1).text, /^ESKİ VERİ/);
  // 3) Sami'nin nabzı eskiyse ya da kaydı yoksa Venom bunu söyler (göremediğine "yok" demez)
  await o.env.KAYIT.put(SAMI_NABIZ, JSON.stringify({ durum: "çalışıyor", zaman: T0 - 3 * 3600 }));
  o.ozel(PATRON, "stok"); await o.tur(T0 + 180);
  assert.match(gidenler(o.g, PATRON.id).at(-1).text, /^Sami: son nabız \d+ dk önce — NABIZ ESKİ, çalışmıyor olabilir\.\nESKİ VERİ/);
  await o.env.KAYIT.delete(STOK_KAYDI); await o.env.KAYIT.delete(SAMI_NABIZ);
  o.ozel(PATRON, "stok"); await o.tur(T0 + 240);
  assert.equal(gidenler(o.g, PATRON.id).at(-1).text, "Sami: nabız kaydı yok (çalışmıyor olabilir).\nSami'nin stok kaydı henüz yok (ilk okuma bekleniyor).");
});

test("PELİN'İN KAYNAĞI (Patron, 29 Aralık gece — kural 103): askı fotoğrafı Venom'a özelden, yazısında kod + açı ile gelir; yapay zekâsız alınır ve Pelin'in kaydına bırakılır; kodsuz / açısız / küçük / dosya / albüm / yabancı alınmaz", async () => {
  const o = ortam();
  await o.kur();
  const son = () => gidenler(o.g, PATRON.id).at(-1).text;
  const isler = () => yvOku(o.env, "yp:isler", {});
  // 1) kod + açı: indirilir, ortak kayda bırakılır, "alındı" denir — yapay zekâ YOK
  o.ozelFoto(PATRON, "5079 ön");
  await o.tur(T0 + 60);
  assert.equal(o.claude.length, 0, "askı fotoğrafı beyne gitmez (0 $)");
  assert.equal(o.indirilen.length, 1); assert.match(o.indirilen[0], /^photos\/A\d+\.jpg$/, "fotoğrafın büyük hali indirilir");
  assert.equal(son(), "5079 · ön askı fotoğrafı alındı.\nDurum: ön ✓ · arka — bekleniyor · detay — bekleniyor");
  assert.ok((await o.env.KAYIT.get("yp:kaynak:5079:on", "arrayBuffer")) instanceof ArrayBuffer, "fotoğrafın kendisi ortak kayıtta");
  assert.deepEqual((await isler())["5079"].kaynak.on, { zaman: T0 + 60, boyut: 7, en: 960, boy: 1280 });
  assert.deepEqual(o.kv("yp:isler"), await isler(), "kopya (Pelin ve Claude Code buradan okur) aynı");
  assert.ok((await o.defter()).some((x) => /^5079 askı fotoğrafı alındı \(ön\) — Pelin'in kaydına bırakıldı \(ön ✓ · arka — bekleniyor · detay — bekleniyor\) — neden: kaynak: kod \+ açı yazılı askı fotoğrafı — kural 67, 69, 70, 74, 103/.test(x)));
  // 2) öbür iki açı (yazı biçimi serbest): üçü tamam
  o.ozelFoto(PATRON, "5079 ARKA"); o.ozelFoto(PATRON, "Model 5079 - yakın detay");
  await o.tur(T0 + 120);
  assert.equal(son(), "5079 · detay askı fotoğrafı alındı.\nÜç fotoğraf tamam (ön, arka, detay): Pelin'in kaydında.");
  assert.deepEqual(Object.keys((await isler())["5079"].kaynak).sort(), ["arka", "detay", "on"]);
  // 3) aynı açı yeniden gelirse eskisinin yerine geçer
  o.dosya.bayt = [255, 216, 255, 224, 9, 9, 9, 9, 9];
  o.ozelFoto(PATRON, "5079 ön");
  await o.tur(T0 + 180);
  assert.match(son(), /^5079 · ön askı fotoğrafı alındı \(öncekinin yerine geçti\)\.\nÜç fotoğraf tamam/);
  assert.equal((await isler())["5079"].kaynak.on.boyut, 9); assert.equal((await o.env.KAYIT.get("yp:kaynak:5079:on", "arrayBuffer")).byteLength, 9);
  o.dosya.bayt = null;
  // 4) alınmayanlar: her birinde nedeni yazılır; hiçbiri indirilmez, kayda girmez, beyne gitmez
  const n = o.indirilen.length;
  for (const [yazi, ek, beklenen] of [
    [null, {}, /^Bu fotoğrafı alamadım: yazısında model kodu yok\. Kodsuz fotoğrafla iş yapılmaz\.\nHer fotoğrafı ayrı gönderin; yazısına kod ve açı yazın\. Örnek: 5079 ön$/],
    ["ön", {}, /yazısında model kodu yok/],
    ["5080", {}, /^5080: bu fotoğrafı alamadım, açı yazılmamış \(ön, arka ya da detay\)\./],
    ["5080 ön arka", {}, /^5080: bu fotoğrafı alamadım, yazısında birden fazla açı var/],
    ["5080 5081 ön", {}, /birden fazla kod var/],
    ["5080 ön", { en: 600, boy: 800 }, /^5080 · ön: alınmadı — fotoğraf küçük \(600×800\)/],
    ["5080 ön", { belge: true }, /^5080 · ön: alamadım — fotoğraf dosya olarak gönderilmiş/],
  ]) {
    o.ozelFoto(PATRON, yazi, ek);
    await o.tur(T0 + 240);
    assert.match(son(), beklenen, String(yazi));
  }
  assert.equal(o.indirilen.length, n); assert.equal((await isler())["5080"], undefined); assert.equal(o.claude.length, 0);
  // 5) albüm: yazılı ilk fotoğraf alınır; yazısız kalanlar için albüm başına BİR uyarı
  const once = gidenler(o.g, PATRON.id).length;
  o.ozelFoto(PATRON, "5081 ön", { album: "alb1" }); o.ozelFoto(PATRON, null, { album: "alb1" }); o.ozelFoto(PATRON, null, { album: "alb1" });
  await o.tur(T0 + 300);
  const yeni = gidenler(o.g, PATRON.id).slice(once).map((x) => x.text);
  assert.equal(yeni.length, 2); assert.match(yeni[0], /^5081 · ön askı fotoğrafı alındı/); assert.match(yeni[1], /^Albümdeki yazısız fotoğrafları alamadım: kod ve açı yok\./);
  // 6) indirilemezse uydurmaz: kayda girmez, gönderene söyler
  o.dosya.hata = true;
  o.ozelFoto(PATRON, "5082 ön");
  await o.tur(T0 + 360);
  assert.equal(son(), "5082 · ön: fotoğrafı indiremedim. Bir kez daha gönderin."); assert.equal((await isler())["5082"], undefined);
  o.dosya.hata = false;
  // 7) yazısı soru olan fotoğraf askı fotoğrafı sayılmaz: eskisi gibi yazısı beyne gider
  o.cevaplar.push({ text: "Bakıyorum Patron." });
  o.ozelFoto(PATRON, "5079 kanala çıktı mı?");
  await o.tur(T0 + 420);
  assert.equal(o.claude.length, 1); assert.equal(o.claude[0].govde.messages.at(-1).content, "5079 kanala çıktı mı?"); assert.equal(son(), "Bakıyorum Patron.");
  // 8) tanınmayan hesabın fotoğrafı: cevap yok, indirme yok
  const g0 = o.g.length, i0 = o.indirilen.length;
  o.ozelFoto(YABANCI, "5079 ön");
  await o.tur(T0 + 480);
  assert.equal(o.g.length, g0); assert.equal(o.indirilen.length, i0);
  // 9) Venom'un beyni durumu kayıttan okur
  o.cevaplar.push({ arac: "pelin_durum" }, { text: "5079 tamam." });
  o.ozel(PATRON, "5079 askı fotoğrafları geldi mi?");
  await o.tur(T0 + 540);
  assert.match(o.claude.at(-1).govde.messages.at(-1).content[0].content, /Askı fotoğrafı gelen modeller \(bana özelden, yazısında kod \+ açı ile gönderilir; yapay zekâsız alırım\): 5081 \(ön ✓ · arka — bekleniyor · detay — bekleniyor\), 5079 \(ön ✓ · arka ✓ · detay ✓\)/);
});

test("PELİN'İN KAYNAĞI: Pelin durdurulmuşsa ya da kitapta kapalıysa askı fotoğrafı alınmaz (OKUMADAN İŞ YOK)", async () => {
  const o = ortam({ kv: { "venom:dur": { pelin: true } } });
  await o.kur();
  o.ozelFoto(PATRON, "5079 ön");
  await o.tur(T0 + 60);
  assert.equal(gidenler(o.g, PATRON.id).at(-1).text, "5079 · ön: alınmadı — Pelin durduruldu."); assert.equal(o.indirilen.length, 0);
  const kapali = kitap.replace("- pelin_uretimi | pelin | AÇIK |", "- pelin_uretimi | pelin | KAPALI |");
  assert.notEqual(kapali, kitap);
  const o2 = ortam({ kv: { "kitap:metin": kapali, "kitap:surum": { surum: kitapSurumu(kapali), kural: kuralSayisi(kapali) } } });
  await o2.kur();
  o2.ozelFoto(PATRON, "5079 ön");
  await o2.tur(T0 + 60);
  assert.match(gidenler(o2.g, PATRON.id).at(-1).text, /^5079 · ön: alınmadı — kapalı iş \(kural 67, 69, 70, 74, 103\)\.$/); assert.equal(o2.indirilen.length, 0);
});

test("YENİ VENOM (beyin): kayıtlar araçtan okunur; not kaydedilir; yeni talimat kitaba YAZILMAZ, kural önerisi olarak bekler (kural 105)", async () => {
  const o = ortam();
  await o.kur();
  await o.modelKoy("5068", { son: T0 - 3600 }); await o.modelKoy("5070");
  await ykYaz(o.env, "yk:durum", { offset: 0, paylasimlar: [{ kod: "5068", zaman: T0 - 3600 }, { kod: "5001", zaman: T0 - 86400 }] });
  await o.env.KAYIT.put("yk:nabiz", JSON.stringify({ durum: "çalışıyor", kitap: SURUM, patron: 1, grup: "VOLONTE Yeni Modeller", yonetici: true, bekleyen: 1, hata: null, zaman: T0 }));
  // defterde eski düzenden kalan satır beyne okutulmaz
  await o.env.STOK.get().fetch("https://stok/isd-yaz", { method: "POST", body: JSON.stringify({ kayitlar: [{ zaman: YENI_DUZEN_BASI - 3600, bot: "kemal", tur: "is", ozet: "ESKİ DÜZEN satırı", deneme: false }, { zaman: T0 - 600, bot: "kemal", tur: "is", ozet: "5068 kanala paylaşıldı", deneme: false }, { zaman: T0 - 500, bot: "ofis", tur: "is", ozet: "kapalı botun satırı", deneme: false }] }) });
  o.cevaplar.push({ arac: "kemal_durum" }, { arac: "defter_oku", girdi: { saat: 168 } }, { arac: "harcama" }, { arac: "kanal_abone" }, { arac: "sorunlar" }, { text: "Kemal çalışıyor; bugün 1 model paylaşıldı." });
  o.ozel(PATRON, "Kemal ne durumda?");
  await o.tur(T0 + 60);
  const sonuc = (i) => o.claude[i].govde.messages.at(-1).content[0].content;
  assert.match(sonuc(1), /Kemal: çalışıyor/); assert.match(sonuc(1), /Fotoğraf grubu: "VOLONTE Yeni Modeller"/); assert.match(sonuc(1), /Model: 2 \(kanala çıkmış: 1\) — 5068 ✓12-29 12:00, 5070 Kamil onayladı, sırada/);
  assert.match(sonuc(1), /Kanal: KAPALI \(Patron açmadı\) · düğmeler: sipariş, fiyat, site, WhatsApp kanalı \(kural 125\)/); assert.match(sonuc(1), /Bugün paylaşılan: 1 \(5068 12:00\) · dün: 1 \(5001\)/);
  assert.match(sonuc(2), /5068 kanala paylaşıldı/); assert.ok(!/ESKİ DÜZEN|kapalı botun/.test(sonuc(2)), "eski düzenin ve kapalı botun satırı okutulmaz");
  assert.match(sonuc(3), /venom: bugün .* sınır 30,00 \$ \(kural 74\)/); assert.match(sonuc(3), /kemal: bugün .* sınır 15,00 \$ \(kural 74\)/); assert.match(sonuc(3), /selin: bugün .* sınır 10,00 \$ \(kural 74\)/); assert.match(sonuc(3), /günlük tavan 3,00 \$ \(kural 122\)/);
  assert.equal(sonuc(4), "Kanal abonesi: 137");
  assert.equal(sonuc(5), "Kayıtlı sorun yok.");
  assert.ok((await o.defter()).some((x) => /Patron'a cevap yazıldı — neden: kitaba bakıldı, 5 kayıt okundu/.test(x)));
  // not
  o.cevaplar.push({ arac: "not_kaydet", girdi: { metin: "Kamil yarın 20 model atacak." } }, { text: "Not aldım." });
  o.ozel(PATRON, "Not: Kamil yarın 20 model atacak.");
  await o.tur(T0 + 120);
  assert.deepEqual(o.kv("venom:bot:gunluk"), [{ gun: GUN, ozet: "Kamil yarın 20 model atacak." }]);
  // yeni kalıcı talimat: kitap DEĞİŞMEZ, öneri bekler
  o.cevaplar.push({ arac: "kural_onerisi", girdi: { metin: "Cumartesi günü kanala paylaşım yapılmaz." } }, { text: "Kitaba yazılmak üzere kural önerisi olarak kaydettim; kitaba senin sözünle yazılır." });
  o.ozel(PATRON, "Bundan sonra cumartesi paylaşım olmasın.");
  await o.tur(T0 + 180);
  assert.equal(o.depo.get("kitap:metin"), kitap, "kitap metni değişmedi");
  assert.deepEqual(o.kv("kitap:surum"), { surum: SURUM, kural: kuralSayisi(kitap) });
  const oneri = o.kv("venom:kuralOnerileri");
  assert.equal(oneri.length, 1); assert.equal(oneri[0].metin, "Cumartesi günü kanala paylaşım yapılmaz."); assert.equal(oneri[0].durum, "bekliyor");
  assert.match(o.claude.at(-1).govde.messages.at(-1).content[0].content, /Kitaba HENÜZ yazılmadı/);
  assert.ok((await o.defter()).some((x) => /kural önerisi olarak kaydedildi \(kitaba yazılmadı\).*kural 105, 111/.test(x)));
});

test("YENİ VENOM (beyin): rutin işte izin sorusu yazarsa bir kez uyarılır; kayıt okumadan \"yaptım\" derse bir kez uyarılır; tablo ve yıldız Telegram'a gitmez", async () => {
  const o = ortam();
  await o.kur();
  o.cevaplar.push({ text: "Kemal'in durumuna bakayım mı?" }, { arac: "kemal_durum" }, { text: "**Kemal** çalışıyor.\n| Model | Durum |\n|---|---|\n| 5068 | bekliyor |" });
  o.ozel(PATRON, "Kemal?");
  await o.tur(T0 + 60);
  assert.equal(o.claude.length, 3);
  assert.match(o.claude[1].govde.messages.at(-1).content, /Kural 8: rutin iş için Patron'a izin sorulmaz/);
  assert.equal(gidenler(o.g, PATRON.id).at(-1).text, "Kemal çalışıyor.\n1. 5068 · Durum: bekliyor");
  assert.equal(temizle("# Başlık\n**kalın** yazı"), "Başlık\nkalın yazı");
  // "Kitapta yok" ve "Çelişki var" soruları izin sorusu sayılmaz: uyarı yok, aynen gider
  o.cevaplar.push({ text: "Çelişki var: eski kural 116 (kitapta: 09:00–21:00) / yeni talimat: gece paylaşım. Hangisi geçerli? Değiştireyim mi?" });
  o.ozel(PATRON, "Gece 23'te de paylaş.");
  await o.tur(T0 + 120);
  assert.equal(o.claude.length, 4, "çelişki sorusu için ek tur yok");
  assert.match(gidenler(o.g, PATRON.id).at(-1).text, /^Çelişki var: eski kural 116/);
  assert.ok((await o.defter()).some((x) => /kitapla çelişiyor — uygulanmadı, Patron'a soruldu/.test(x)));
  // kayıt okumadan "kaydettim"
  o.cevaplar.push({ text: "Notu kaydettim." }, { text: "Not kaydedilemedi: kayıt açılamadı." });
  o.ozel(PATRON, "not al: deneme");
  await o.tur(T0 + 180);
  assert.match(o.claude.at(-1).govde.messages.at(-1).content, /hiçbir kayıt okunmadı ve hiçbir iş yapılmadı/);
  assert.equal(gidenler(o.g, PATRON.id).at(-1).text, "Not kaydedilemedi: kayıt açılamadı.");
});

test("YENİ VENOM (para): aylık 30 $ dolunca yapay zekâ çağrılmaz; %80'de Patron'a bir kez tek satır; sınırlar kitaptan okunur (kural 74)", async () => {
  // %80: 24 $ → uyarı (ayda bir kez), sohbet çalışır
  const o = ortam({ kv: { [`harcama-ay:venom:${AY}`]: String(24.2 * 1e6) } });
  await o.kur();
  await o.tur(T0 + 700);
  const u = gidenler(o.g, PATRON.id);
  assert.equal(u.length, 1);
  assert.equal(u[0].text, "Venom bu ay bütçesinin %80'ine geldi: 24,20 $ / 30,00 $ (kural 74).");
  await o.tur(T0 + 1400); await o.tur(T0 + 2100);
  assert.equal(gidenler(o.g, PATRON.id).length, 1, "uyarı ayda bir kez");
  assert.ok((await o.defter()).some((x) => /Venom bütçe uyarısı Patron'a yazıldı \(24,20 \$ \/ 30,00 \$\).*kural 74/.test(x)));
  o.ozel(PATRON, "selam"); await o.tur(T0 + 2160);
  assert.equal(o.claude.length, 1, "%80'de sohbet çalışmaya devam eder");
  // sınır doldu: yapay zekâ çağrılmaz
  const o2 = ortam({ kv: { [`harcama-ay:venom:${AY}`]: String(30.01 * 1e6) } });
  await o2.kur();
  o2.ozel(PATRON, "Kemal ne durumda?");
  await o2.tur(T0 + 60);
  assert.equal(o2.claude.length, 0, "sınır dolunca yapay zekâ çağrılmaz");
  assert.match(gidenler(o2.g, PATRON.id).at(-1).text, /Bu ayın Venom bütçesi doldu: 30,01 \$ \/ 30,00 \$ \(kural 74\)/);
  // kapı (yapay zekâsız) sınır dolsa da çalışır
  await o2.modelKoy("5068"); await o2.env.KAYIT.put("duzen:kanal", JSON.stringify(KANAL_ACIK));
  assert.equal((await venomIsKapisiYeni(o2.env, G(), T0)).izin, true);
  // Selin 10 $ sınırının %80'i
  const o3 = ortam({ kv: { [`harcama-ay:selin:${AY}`]: String(8.5 * 1e6) } });
  await o3.kur(); await o3.tur(T0 + 700);
  assert.equal(gidenler(o3.g, PATRON.id)[0].text, "Selin bu ay bütçesinin %80'ine geldi: 8,50 $ / 10,00 $ (kural 74).");
  // Kemal 15 $ sınırının %80'i (12 $)
  const o4 = ortam({ kv: { [`harcama-ay:kemal:${AY}`]: String(12.4 * 1e6) } });
  await o4.kur(); await o4.tur(T0 + 700);
  assert.equal(gidenler(o4.g, PATRON.id)[0].text, "Kemal bu ay bütçesinin %80'ine geldi: 12,40 $ / 15,00 $ (kural 74).");
});

test("YENİ VENOM (para): üç botun günlük toplamı 3 $'ı geçince yapay zekâ durur, Venom Patron'a sorar; \"Bugün devam et\" düğmesiyle o gün açılır (kural 122)", async () => {
  const o = ortam({ kv: { [`harcama-gun:venom:${GUN}`]: String(2.4 * 1e6), [`harcama-gun:selin:${GUN}`]: String(0.7 * 1e6) } });
  await o.kur();
  await o.tur(T0 + 700);
  let y = gidenler(o.g, PATRON.id);
  assert.equal(y.length, 1);
  assert.match(y[0].text, /Bugünkü toplam yapay zekâ harcaması 3,10 \$ — günlük 3,00 \$ sınırı geçildi \(kural 122\)/);
  assert.deepEqual(y[0].reply_markup, { inline_keyboard: [[{ text: "Bugün devam et", callback_data: `vy:devam:${GUN}` }]] });
  await o.tur(T0 + 1400);
  assert.equal(gidenler(o.g, PATRON.id).length, 1, "günde bir kez sorulur");
  // durmuşken Patron yazarsa: yapay zekâ yok, aynı soru düğmesiyle
  o.ozel(PATRON, "Kemal ne durumda?");
  await o.tur(T0 + 1460);
  assert.equal(o.claude.length, 0);
  assert.match(gidenler(o.g, PATRON.id).at(-1).text, /günlük 3,00 \$ sınırı geçildi/);
  // yabancının ya da eski günün düğmesi açmaz
  o.dugme(YABANCI, `vy:devam:${GUN}`); o.dugme(PATRON, "vy:devam:2026-12-28");
  await o.tur(T0 + 1520);
  o.ozel(PATRON, "tekrar"); await o.tur(T0 + 1580);
  assert.equal(o.claude.length, 0, "eski günün düğmesi geçmez");
  // Patron düğmeye basar → o gün devam
  o.dugme(PATRON, `vy:devam:${GUN}`);
  await o.tur(T0 + 1640);
  assert.match(gidenler(o.g, PATRON.id).at(-1).text, /Tamam: bugün devam ediyorum/);
  assert.ok(o.g.some((x) => x.metod === "answerCallbackQuery"));
  o.ozel(PATRON, "Kemal ne durumda?"); await o.tur(T0 + 1700);
  assert.equal(o.claude.length, 1, "düğmeden sonra yapay zekâ çalışır");
  assert.ok((await o.defter()).some((x) => /Günlük toplam harcama tavanı geçildi \(3,10 \$ \/ 3,00 \$\).*kural 122/.test(x)));
  assert.ok((await o.defter()).some((x) => /"bugün devam et" dedi.*kural 122/.test(x)));
});

test("VENOM KAPISI: Kamil'in onayladığı, kurala uyan paylaşımı geçirir (kitabın baskısıyla), deftere yazar; yapay zekâ kullanmaz", async () => {
  const o = ortam({ kv: { "duzen:kanal": KANAL_ACIK } });
  await o.modelKoy("5068");
  const r = await venomIsKapisiYeni(o.env, G(), T0);
  assert.deepEqual(r, { izin: true, kitap: SURUM, neden: "kurala uyuyor", sorunlar: [], an: T0 }); // an: Venom'un saati — Kemal paylaşımı bu saatle kaydeder (ders 95)
  assert.equal(o.claude.length, 0); assert.equal(o.cagri.length, 0, "kapı Telegram'a da gitmez");
  assert.ok((await o.defter()).some((x) => /5068 kanal paylaşımı kapıdan geçti \(Kemal → t\.me\/volonte_official\) — neden: Kamil onayladı; yazı, düğmeler, kaynak, saat, sıra kurala uyuyor — kural 113, 114, 116, 117, 125/.test(x) && x.includes(SURUM)));
  assert.deepEqual((await yvOku(o.env, "yv:onaylar")).map((x) => [x.bot, x.is, x.kod, x.zaman]), [["kemal", "kanal_paylasimi", "5068", T0]]);
});

test("VENOM KAPISI: kurala uymayan paylaşımı durdurur — her sebep kendi kuralıyla; durdurulan iş deftere ve sorunlara yazılır", async () => {
  // bekle: tek eksik "zamanı gelmedi" (saat, günlük sayı, iki paylaşım arası) — bu bir SORUN değildir: deftere "BEKLİYOR" yazılır,
  // sorun kuyruğuna düşmez (Venom'un yapay zekâsı boşuna inceleme yapmaz), Kemal modeli kenara almaz (ders 95).
  const dene = async (ad, hazirla, g, beklenen, simdi = T0, { bekle = false } = {}) => {
    const o = ortam({ kv: { "duzen:kanal": KANAL_ACIK } });
    await o.modelKoy("5068");
    if (hazirla) await hazirla(o);
    const r = await venomIsKapisiYeni(o.env, typeof g === "function" ? g() : g, simdi);
    assert.equal(r.izin, false, ad);
    assert.equal(r.kitap, SURUM, `${ad}: kitabı okudu`);
    assert.ok(r.sorunlar.some((x) => beklenen.test(x)), `${ad}: ${r.sorunlar.join(" | ")}`);
    assert.equal(r.bekle === true, bekle, `${ad}: bekle`);
    assert.ok((await o.defter()).some((x) => (bekle ? /BEKLİYOR: .* — neden: zamanı gelmedi/ : /DURDURULDU/).test(x)), `${ad}: deftere yazıldı`);
    if (bekle) assert.equal((await (await o.env.STOK.get().fetch("https://stok/kuyruk-al", { method: "POST", body: JSON.stringify({ ad: "venomSorun" }) })).json()).length, 0, `${ad}: sorun kuyruğuna düşmez`);
    return o;
  };
  await dene("kanal kapalı", (o) => o.env.KAYIT.delete("duzen:kanal"), G(), /kanal kapalı — Patron açmadı/);
  await dene("başka kanal", null, G("5068", { hedef: "t.me/Volonteroseoffical" }), /hedef t\.me\/volonte_official değil \(kural 113\)/);
  await dene("kaynak grup değil", null, G("5068", { kaynak: "arşiv" }), /kaynak fotoğraf grubu ya da Pelin'in onaylı çekimi değil \(kural 114\)/);
  await dene("Pelin çekimi diye bildirilen ama Patron'un onaylamadığı medya", null, G("5068", { kaynak: "pelin" }), /Pelin çekimi Patron'un önizlemede onayladığı çekim değil \(kural 114\)/);
  await dene("gruptan gelmemiş model", null, G("4999"), /model kaydı yok — fotoğraf grubundan gelmemiş \(kural 114\)/);
  await dene("yazı kayıttan farklı", null, G("5068", { yazi: YAZI("5068").replace("44 – 46", "36 – 38") }), /gruptaki kayıttan çıkan yazıyla aynı değil \(kural 117\)/);
  await dene("abartı", null, G("5068", { yazi: `${YAZI("5068")}\nLast chance!` }), /alt yazı: abartı sözü var/);
  await dene("başka marka", null, G("5068", { yazi: YAZI("5068").replace("VOLONTE ROSE", "BLACK ROSE") }), /alt yazı: imza satırı \("VOLONTE ROSE · Live your life"\) yok \(kural 117\)/);
  await dene("eski kanalın adı", null, G("5068", { yazi: YAZI("5068").replace("Laleli, Istanbul", "Black Rose, Istanbul") }), /alt yazı: başka marka \/ eski kanal adı var/);
  await dene("Rusça satır", null, G("5068", { yazi: YAZI("5068").replace("</blockquote>", "\nРазмеры 44-50</blockquote>") }), /alt yazı: Rusça var \(sadece İngilizce \+ Fransızca\) \(kural 117\)/);
  await dene("fazladan düğme", null, G("5068", { dugmeler: [...DUGME("5068"), ["📷 Instagram → https://instagram.com/x"]] }), /düğme sayısı 4 değil \(5\) \(kural 125\)/);
  await dene("düğmeler tek sırada", null, G("5068", { dugmeler: [DUGME("5068").flat()] }), /düğme sıraları kurala uymuyor \(1 · 2 · 1\) \(kural 125\)/);
  await dene("sipariş düğmesi başka numaraya", null, G("5068", { dugmeler: DUGME("5068").map((sr) => sr.map((x) => x.replace("905362390091", "905550000000"))) }), /sipariş düğmesi kurala uymuyor \(kural 125\)/);
  await dene("site düğmesi başka adrese", null, G("5068", { dugmeler: DUGME("5068").map((sr) => sr.map((x) => x.replace("https://wearvolonte.com", "https://example.com"))) }), /site düğmesi kurala uymuyor \(kural 125\)/);
  await dene("düğme yok", null, G("5068", { dugmeler: [] }), /\(kural 125\)/);
  await dene("medya sayısı tutmuyor", null, G("5068", { medya: 3 }), /medya sayısı kayıtla tutmuyor/);
  await dene("saat dışı (21:30)", null, G(), /saat 09:00–21:00 dışında \(kural 116\)/, T0 + 8.5 * 3600, { bekle: true });
  await dene("60 dakika geçmedi (Kemal'in kaydı)", (o) => ykYaz(o.env, "yk:durum", { paylasimlar: [{ kod: "5001", zaman: T0 - 1800 }] }), G(), /60 dakika geçmedi \(kural 116\)/, T0, { bekle: true });
  await dene("60 dakika geçmedi (Venom'un kendi onayı)", (o) => yvYaz(o.env, "yv:onaylar", [{ bot: "kemal", is: "kanal_paylasimi", kod: "5001", zaman: T0 - 1200 }]), G(), /60 dakika geçmedi \(kural 116\)/, T0, { bekle: true });
  await dene("günlük hedef doldu", (o) => ykYaz(o.env, "yk:durum", { paylasimlar: [1, 2, 3, 4, 5].map((i) => ({ kod: `50${i}0`, zaman: T0 - i * 4000 })) }), G(), /bugünkü 5 model paylaşıldı \(kural 116\)/, T0, { bekle: true });
  await dene("saat dışı + yazı da farklı (gerçek durdurma)", null, G("5068", { yazi: `${YAZI("5068")}\nLast chance!` }), /saat 09:00–21:00 dışında \(kural 116\)/, T0 + 8.5 * 3600);
  await dene("tekrar", async (o) => { await o.modelKoy("5068", { son: T0 - 3 * 86400 }); await o.modelKoy("5070"); }, G(), /bu model daha önce paylaşıldı — aynı model iki kez çıkmaz \(kural 116\)/);
  // ONAY (Patron, 28 Aralık gece): Kamil'in onayı olmadan kapıdan geçmez
  const onaysiz = /Kamil bu yazıyı onaylamadı — onay kartı olmadan paylaşılmaz \(kural 109\)/;
  await dene("onay kartı yok", (o) => o.modelKoy("5068", { onay: null }), G(), onaysiz);
  await dene("kart cevaplanmadı", (o) => o.modelKoy("5068", { onay: "soruldu" }), G(), onaysiz);
  await dene("Kamil 'paylaşma' dedi", (o) => o.modelKoy("5068", { onay: "red" }), G(), onaysiz);
  await dene("onay başka bir yazıya ait", async (o) => { const k = await yvOku(o.env, "yv:kartlar"); k["5068"].ozet = "eskiyazi"; await yvYaz(o.env, "yv:kartlar", k); }, G(), onaysiz);
  await dene("onaydan sonra model yeniden atıldı", async (o) => { const i = await yvOku(o.env, "yk:modeller"); i["5068"].g = T0 - 100; await ykYaz(o.env, "yk:modeller", i); }, G(), onaysiz);
  await dene("kumaş adı", null, G("5068", { yazi: `${YAZI("5068")}\nSilk blend` }), /alt yazı: kumaş \/ malzeme adı var/);
  await dene("eksik düğme (sadece sipariş)", null, G("5068", { dugmeler: [DUGME("5068")[0]] }), /düğme sayısı 4 değil \(1\) \(kural 125\)/);
  const o = await dene("kod yok", null, G("", { kod: null }), /model kodu yok/);
  // Kemal'in söylediği sayıya değil kayda bakar: Kemal "bugün 0" dese de kayıtta 5 paylaşım varsa durur (yukarıda). Sorun kuyruğuna düşer:
  const kuyruk = await (await o.env.STOK.get().fetch("https://stok/kuyruk-al", { method: "POST", body: JSON.stringify({ ad: "venomSorun" }) })).json();
  assert.equal(kuyruk.length, 1); assert.equal(kuyruk[0].tur, "venom_red"); assert.match(kuyruk[0].konu, /Venom kapısında durdu/);
});

test("VENOM KAPISI + TEST 3: SOLD OUT, silme ve kapalı işler kapıdan geçmez; kapalı bot, bilinmeyen iş, denetimi olmayan iş de geçmez", async () => {
  const o = ortam({ kv: { "duzen:kanal": KANAL_ACIK } });
  await o.modelKoy("5068");
  for (const [g, beklenen] of [
    [{ bot: "kemal", is: "sold_out", kod: "5068" }, /kapalı iş \(kural 104\)/],
    [{ bot: "kemal", is: "model_silme", kod: "5068" }, /kapalı iş/],
    [{ bot: "kemal", is: "paylasim_silme", kod: "5068" }, /kapalı iş/],
    [{ bot: "kemal", is: "eski_medya_paylasimi", kod: "5068" }, /kapalı iş/],
    [{ bot: "ofis", is: "kanal_paylasimi", kod: "5068" }, /ofis kapalı \(kural 103\)/],
    [{ bot: "sami", is: "kanal_paylasimi", kod: "5068" }, /bu iş kemal botunun işi/], // Sami sadece stok okur (29 Aralık akşam)
    [{ bot: "selin", is: "kanal_paylasimi", kod: "5068" }, /bu iş kemal botunun işi/],
    [{ bot: "kemal", is: "indirim_duyurusu", kod: "5068" }, /kitapta bu iş için kural yok/],
    [{ bot: "selin", is: "site_yeni_model", kod: "5068" }, /model kanala çıkmamış — siteye kanaldan sonra girer \(kural 119\)/], // site işinin denetimi artık var (28 Aralık gece)
    [{ bot: "venom", is: "kural_onerisi" }, /Patron'un kararı gerekir \(kural 109\)/],
  ]) {
    const r = await venomIsKapisiYeni(o.env, g, T0);
    assert.equal(r.izin, false, JSON.stringify(g));
    assert.match(r.neden, beklenen, JSON.stringify(g));
  }
  assert.equal((await yvOku(o.env, "yv:onaylar", [])).length, 0, "hiçbiri onay kaydına girmedi");
});

test("UÇTAN UCA (Patron, 28 Aralık gece): Kemal alt yazıyı hazırlar → Venom denetler, onay kartını fotoğraf grubunun sahibi hesaba götürür (öbür Patron hesabına DEĞİL); kart kanaldaki halin AYNISI (fotoğraf + yazı + bütün düğmeler) → \"Onay\"a basılınca kapıdan geçip kanala gider", async () => {
  const o = ortam({ kv: { "duzen:kanal": KANAL_ACIK } });
  // Venom'da iki Patron hesabı tanınmış: PATRON = fotoğraf grubunun sahibi (Kamil'in kullandığı hesap), PATRON2 = öbür hesap
  o.ozel(PATRON, `/start ${KOD}`); o.ozel(PATRON2, KOD); await o.tur(T0); o.g.length = 0; o.cagri.length = 0;
  o.kemalOzel(PATRON, `/start ${KOD_KEMAL}`); o.kemalUyelik(PATRON);
  await o.kemalTur(T0); o.kG.length = 0;
  o.kemalFoto(KAMIL, "Code : 5068 / Size 44-46-48-50", T0 + 10); o.kemalFoto(KAMIL, "Code : 5070 / Size 36-38-40", T0 + 12); o.kemalFoto(KAMIL, "Code : 5071 / Size 36-38", T0 + 14);
  await o.kemalTur(T0 + 60);
  const kanalda = () => o.kG.filter((x) => x.chat_id === KANAL);
  const Y70 = YAZI_K("5070", "36-38-40", 1), Y71 = YAZI_K("5071", "36-38", 2);
  assert.equal(o.kG.length, 0, "Kemal Patron'a ön gösterim / onay isteği göndermez; onaysız kanala da göndermez");
  assert.equal((await yvOku(o.env, "yv:onaylar", [])).length, 0, "onay yokken kapıya gelinmez");
  // Venom: denetler, kartı götürür
  const nabiz = await o.tur(T0 + 70);
  assert.equal(nabiz.kart, "hazır"); // nabızda: kartın gideceği hesap Venom'la eşleşmiş
  assert.deepEqual(nabiz.kartlar, { 5068: "soruldu", 5070: "soruldu", 5071: "soruldu" }); assert.equal(nabiz.sonKart.kod, "5071");
  const kart = o.g.filter((x) => x.metod === "sendPhoto");
  assert.deepEqual(kart.map((x) => x.chat_id), [PATRON.id, PATRON.id, PATRON.id], "kartlar fotoğraf grubunun sahibi hesaba");
  // kart = kanaldaki halin aynısı: fotoğraf + yazı (aynı biçimle) + kanaldaki bütün düğmeler; en altta Onay · Yeni yazı · Paylaşma
  assert.equal(kart[0].caption, YAZI_K("5068")); assert.equal(kart[0].parse_mode, "HTML");
  assert.deepEqual(kart[0].reply_markup, KART("5068", yaziOzeti(YAZI_K("5068"))));
  assert.deepEqual(kart[0].reply_markup.inline_keyboard.slice(0, 3), kanalDugmeleri("5068").inline_keyboard);
  assert.deepEqual(kart[0].reply_markup.inline_keyboard[3].map((x) => x.text), ["✅ Onay", "✏️ Yeni yazı", "❌ Paylaşma"]);
  assert.equal(kart[0].photo, "dosya:5"); // Kemal'in bıraktığı fotoğraf dosya olarak yüklendi ("photo" alanında)
  assert.ok(!/ONAY|Kanala bu yazıyla/.test(kart[0].caption), "karta fazladan söz eklenmez");
  assert.equal(o.g.filter((x) => x.chat_id === PATRON2.id).length, 0, "Patron'un öbür hesabına paylaşım onayı GİTMEZ");
  assert.equal(o.claude.length, 0, "kart denetimi yapay zekâsız");
  assert.ok((await o.defter("venom")).some((x) => /^5068 alt yazısı denetlendi, onay kartı Kamil'e gitti \(1 medya\) — neden: paylaşım onayı Kamil'den; Patron'a gitmez — kural 109, 112/.test(x)), (await o.defter("venom")).join("\n"));
  await o.tur(T0 + 130); await o.kemalTur(T0 + 140);
  assert.equal(o.g.filter((x) => x.metod === "sendPhoto").length, 3, "aynı kart ikinci kez gitmez"); assert.equal(kanalda().length, 0, "cevap gelmeden paylaşım yok");
  // öbür Patron hesabı ya da yabancı basarsa SAYILMAZ; eski yazının düğmesi de sayılmaz
  o.dugme(PATRON2, `vk:o:5068:${yaziOzeti(YAZI_K("5068"))}`); o.dugme(YABANCI, `vk:o:5068:${yaziOzeti(YAZI_K("5068"))}`); o.dugme(PATRON, "vk:o:5068:eskiyazi1");
  await o.tur(T0 + 190); await o.kemalTur(T0 + 200);
  assert.equal((await yvOku(o.env, "yv:kartlar"))["5068"].durum, "soruldu"); assert.equal(kanalda().length, 0);
  // Kamil basar: 5068 ve 5071 "Onay", 5070 "Paylaşma"
  const kartMesaj = (await yvOku(o.env, "yv:kartlar"))["5068"].mesaj;
  o.g.length = 0;
  o.dugme(PATRON, `vk:o:5068:${yaziOzeti(YAZI_K("5068"))}`, kartMesaj); o.dugme(PATRON, `vk:x:5070:${yaziOzeti(Y70)}`); o.dugme(PATRON, `vk:o:5071:${yaziOzeti(Y71)}`);
  await o.tur(T0 + 250);
  const k = await yvOku(o.env, "yv:kartlar");
  assert.deepEqual([k["5068"].durum, k["5070"].durum, k["5071"].durum, k["5068"].kim], ["onay", "red", "onay", "Patron"]);
  assert.ok(o.g.some((x) => x.metod === "answerCallbackQuery" && x.text === "5068 onaylandı — sıraya girdi."));
  assert.deepEqual(o.g.find((x) => x.metod === "editMessageReplyMarkup" && x.message_id === kartMesaj).reply_markup, SONUC("5068", "✅ Onaylandı — sırada")); // bağlantı düğmeleri kalır; karar satırı sonuca döner
  assert.equal(gidenler(o.g, PATRON.id).length + gidenler(o.g, PATRON2.id).length, 0, "karar için ayrıca mesaj yazılmaz (botlar sohbet etmez)");
  o.dugme(PATRON, `vk:x:5068:${yaziOzeti(YAZI_K("5068"))}`); o.dugme(PATRON, `vk:y:5068:${yaziOzeti(YAZI_K("5068"))}`); await o.tur(T0 + 260); // onaylanan kart sonradan değişmez
  assert.equal((await yvOku(o.env, "yv:kartlar"))["5068"].durum, "onay");
  // Kemal: onaylanan model kapıdan geçip kanala gider — karttakiyle AYNI yazı, AYNI düğmeler
  await o.kemalTur(T0 + 300);
  assert.equal(kanalda().length, 1);
  assert.deepEqual([kanalda()[0].metod, kanalda()[0].caption, kanalda()[0].parse_mode], ["sendPhoto", YAZI_K("5068"), "HTML"]); assert.deepEqual(kanalda()[0].reply_markup, kanalDugmeleri("5068"));
  assert.equal(kanalda()[0].caption, kart[0].caption); assert.deepEqual(kanalda()[0].reply_markup.inline_keyboard, kart[0].reply_markup.inline_keyboard.slice(0, 3));
  assert.ok((await o.defter("venom")).some((x) => /5068 kanal paylaşımı kapıdan geçti/.test(x)));
  assert.ok((await o.defter("kemal")).some((x) => /5068 kanala paylaşıldı.*Kamil onayladı, Venom'dan geçti/.test(x)));
  // ikinci onaylı model 60 dakika bekler (kural 116); "paylaşma" denen model hiç gitmez
  await o.kemalTur(T0 + 1800);
  assert.equal(kanalda().length, 1);
  await o.kemalTur(T0 + 300 + 3600);
  assert.deepEqual(kanalda().map((x) => x.caption), [YAZI_K("5068"), Y71]);
  for (const sa of [3, 5, 7]) await o.kemalTur(T0 + sa * 3600);
  assert.equal(kanalda().length, 2, "5070: Kamil 'paylaşma' dedi");
  assert.equal((await yvOku(o.env, "yv:onaylar")).length, 2); assert.equal(o.claude.length, 0, "onay ve kapı yapay zekâ harcamaz");
  // Kamil 5070'i gruba yeniden atarsa YENİ kart gider (eski "paylaşma" sayılmaz); eski kartın düğmesi "Eski kart" olur
  const eskiMesaj = (await yvOku(o.env, "yv:kartlar"))["5070"].mesaj;
  o.g.length = 0;
  o.kemalFoto(KAMIL, "Code : 5070 / Size 36-38-40", T0 + 7 * 3600 + 10);
  await o.kemalTur(T0 + 7 * 3600 + 60); await o.tur(T0 + 7 * 3600 + 70);
  assert.equal(o.g.filter((x) => x.metod === "sendPhoto" && x.caption === YAZI_K("5070", "36-38-40", 3)).length, 1); // yeniden atılan model baştan okunur (yeni cümle)
  assert.deepEqual(o.g.find((x) => x.metod === "editMessageReplyMarkup" && x.message_id === eskiMesaj).reply_markup, { inline_keyboard: [[{ text: "⛔ Eski kart — yenisi aşağıda", callback_data: "vk:-" }]] });
  assert.equal((await yvOku(o.env, "yv:kartlar"))["5070"].durum, "soruldu");
  // Venom durdurulursa Kemal paylaşamaz (kural 109: Venom'dan geçmeden iş yok)
  await yvYaz(o.env, "yv:kartlar", { ...(await yvOku(o.env, "yv:kartlar")), 5070: { ...(await yvOku(o.env, "yv:kartlar"))["5070"], durum: "onay", karar: T0 + 7 * 3600 + 80 } });
  await o.env.KAYIT.put("venom:dur", JSON.stringify({ venom: true })); _durOnbellekSifirla();
  const r = await o.kemalTur(T0 + 7 * 3600 + 120);
  assert.equal(kanalda().length, 2, "Venom yokken paylaşım yok"); assert.match(r.bekleme, /Venom/);
});

// Kemal'in beyninin cevapları (yeni paylaşım tasarımı): okuma = boy karesi + parça + renk + detay + üç cümle; "Yeni yazı" = sadece üç cümle
const C1 = { en: "All white. All eyes on you.", fr: "Tout en blanc. Tous les regards sur vous." }, C2 = { en: "Walk in. Own the room.", fr: "Entrez. La salle est à vous." }, C3 = { en: "Quiet entrance. Loud effect.", fr: "Entrée discrète. Effet immédiat." };
const C4 = { en: "Dressed to be remembered.", fr: "Habillée pour marquer les esprits." }, C5 = { en: "She decides. They follow.", fr: "Elle décide. On la suit." };
const OKUMA = { emin: true, neden: "", ilk: 2, parca: "Jumpsuit & Blazer", renkler: [{ en: "white", fr: "blanc" }], detay: "sharp shoulders", secenekler: [C1, C2, C3], secim: 1 };
const YAZI_5079 = (c) => altYaziGrup({ kod: "5079", renkler: [], bedenler: "44-46-48-50", cumle: c, parca: "Jumpsuit & Blazer", okumaRenkleri: [{ en: "white", fr: "blanc" }] });

test("ONAY KARTI — ALBÜM ve \"YENİ YAZI\" (Patron, 28 Aralık gece): kartta bütün fotoğraf ve videolar + yazı + bütün düğmeler; \"Yeni yazı\" → Kemal başka cümle yazar (fotoğraf yeniden okutulmaz, yeniden yüklenmez), eski kart iptal; model başına en fazla 2 kez; onaylanınca kanala aynısı çıkar", async () => {
  const o = ortam({ kv: { "duzen:kanal": KANAL_ACIK }, kemalAi: true });
  o.ozel(PATRON, `/start ${KOD}`); await o.tur(T0); o.g.length = 0;
  o.kemalOzel(PATRON, `/start ${KOD_KEMAL}`); o.kemalUyelik(PATRON);
  await o.kemalTur(T0); o.kG.length = 0;
  // Kamil 5079'u albüm olarak atar: detay karesi, boy karesi, video
  o.kemalAlbum(KAMIL, "5079 44-46-48-50", T0 + 10, "A1"); o.kemalAlbum(KAMIL, null, T0 + 10, "A1"); o.kemalAlbum(KAMIL, null, T0 + 10, "A1", { video: "V1" });
  o.kCevaplar.push(OKUMA);
  await o.kemalTur(T0 + 60);
  const m1 = await yvOku(o.env, "yk:m:5079");
  const Y1 = m1.yazi;
  assert.equal(Y1, "<b>All white. All eyes on you.</b>\n<i>Tout en blanc. Tous les regards sur vous.</i>\n\n<blockquote><b>Nº 5079</b> · Jumpsuit &amp; Blazer\nWhite · Blanc\n44 – 46 – 48 – 50</blockquote>\n\n<b>VOLONTE ROSE</b> · <i>Live your life</i>\nLaleli, Istanbul · Wholesale · En gros"); // Patron'un kalıbı, harfi harfine
  assert.equal(o.kClaude.length, 1); assert.equal(o.kClaude[0].messages[0].content.filter((x) => x.type === "image").length, 2); // iki fotoğraf TEK çağrıda okundu
  assert.deepEqual(m1.medya.map((x) => x[0]), ["f", "f", "v"]); assert.equal(m1.medya[0][2].u, m1.okuma && Object.keys(m1.kart)[1]); // boy karesi (2. kare) ilk sıraya alındı
  // Venom: kart = albüm (yazı ilk karede) + hemen altında düğmeli kısa mesaj
  await o.tur(T0 + 70);
  const alb = o.g.filter((x) => x.metod === "sendMediaGroup"), notlar = () => o.g.filter((x) => x.metod === "sendMessage" && x.text === "<b>Order 5079</b>");
  assert.equal(alb.length, 1); assert.equal(alb[0].chat_id, PATRON.id);
  assert.deepEqual(alb[0].media.map((x) => [x.type, x.media]), [["photo", "attach://f0"], ["photo", "attach://f1"], ["video", "attach://f2"]]); // bütün fotoğraf ve videolar, kanaldaki sırayla
  assert.deepEqual([alb[0].media[0].caption, alb[0].media[0].parse_mode, alb[0].media[1].caption], [Y1, "HTML", undefined]);
  assert.deepEqual([alb[0].f0, alb[0].f1, alb[0].f2], ["dosya:5", "dosya:5", "dosya:5"]);
  assert.equal(notlar().length, 1); assert.deepEqual(notlar()[0].reply_markup, KART("5079", yaziOzeti(Y1))); assert.equal(notlar()[0].parse_mode, "HTML");
  let k = (await yvOku(o.env, "yv:kartlar"))["5079"];
  assert.equal(k.durum, "soruldu"); assert.equal(Object.keys(k.dosya).length, 3, "Venom yüklediği dosyaların kimliğini saklar");
  const mesaj1 = k.mesaj;
  // 1. "Yeni yazı"
  o.g.length = 0;
  o.dugme(PATRON, `vk:y:5079:${yaziOzeti(Y1)}`, mesaj1);
  await o.tur(T0 + 130);
  k = (await yvOku(o.env, "yv:kartlar"))["5079"];
  assert.deepEqual([k.durum, k.yeni], ["yeni", 1]);
  assert.ok(o.g.some((x) => x.metod === "answerCallbackQuery" && x.text === "5079: yeni yazı hazırlanıyor, yeni kart birazdan gelir."));
  assert.deepEqual(o.g.find((x) => x.metod === "editMessageReplyMarkup" && x.message_id === mesaj1).reply_markup, SONUC("5079", "✏️ Yeni yazı hazırlanıyor"));
  assert.equal((await venomIsKapisiYeni(o.env, G("5079", { yazi: Y1, medya: 3 }), T0 + 135)).izin, false, "\"Yeni yazı\" denen kart onay sayılmaz: kapıdan geçmez"); await kuyruguBosalt(o);
  // Kemal: başka cümle — fotoğrafı yeniden OKUTMAZ (çağrıda görüntü yok), yeniden indirmez
  o.kCevaplar.push({ secenekler: [C1, C2, C3], secim: 1 }); // 1. seçenek eski cümlenin aynısı: düşer → 2. seçenek
  await o.kemalTur(T0 + 180);
  const Y2 = (await yvOku(o.env, "yk:m:5079")).yazi;
  assert.equal(Y2, Y1.replace(C1.en, C2.en).replace(C1.fr, C2.fr)); assert.notEqual(Y2, Y1);
  assert.equal(o.kClaude.length, 2); assert.equal(o.kClaude[1].messages[0].content.filter((x) => x.type === "image").length, 0);
  assert.equal(o.kG.length, 0, "onay yok: kanala hiçbir şey çıkmadı");
  // Venom: yeni kart — aynı fotoğraflar YENİDEN YÜKLENMEZ (dosya kimliğiyle); eski kart "Eski kart" olur; "Yeni yazı" düğmesi hâlâ var (1/2)
  o.g.length = 0;
  await o.tur(T0 + 190);
  const alb2 = o.g.filter((x) => x.metod === "sendMediaGroup");
  assert.equal(alb2.length, 1); assert.deepEqual(alb2[0].media.map((x) => x.media), [k.dosya[m1.medya[0][2].u], k.dosya[m1.medya[1][2].u], k.dosya[m1.medya[2][2].u]]); assert.equal(alb2[0].f0, undefined);
  assert.equal(alb2[0].media[0].caption, Y2);
  assert.deepEqual(notlar()[0].reply_markup, KART("5079", yaziOzeti(Y2)));
  assert.deepEqual(o.g.find((x) => x.metod === "editMessageReplyMarkup" && x.message_id === mesaj1).reply_markup, { inline_keyboard: [[{ text: "⛔ Eski kart — yenisi aşağıda", callback_data: "vk:-" }]] });
  k = (await yvOku(o.env, "yv:kartlar"))["5079"];
  assert.deepEqual([k.durum, k.yeni, k.ozet], ["soruldu", 1, yaziOzeti(Y2)]);
  assert.ok((await o.defter("venom")).some((x) => /^5079 alt yazısı denetlendi, onay kartı Kamil'e gitti \(3 medya; eski kart iptal\)/.test(x)), (await o.defter("venom")).join("\n"));
  // eski kartın düğmesine basılırsa sayılmaz
  o.dugme(PATRON, `vk:o:5079:${yaziOzeti(Y1)}`, mesaj1); await o.tur(T0 + 200);
  assert.equal((await yvOku(o.env, "yv:kartlar"))["5079"].durum, "soruldu");
  assert.ok(o.g.some((x) => x.metod === "answerCallbackQuery" && x.text === "Bu kart eski: yazı değişti, yeni kart gelir."));
  // 2. "Yeni yazı" → üçüncü yazı; artık kartta "Yeni yazı" düğmesi YOK (model başına en fazla 2)
  o.dugme(PATRON, `vk:y:5079:${yaziOzeti(Y2)}`, k.mesaj); await o.tur(T0 + 250);
  o.kCevaplar.push({ secenekler: [C4, C5, C3], secim: 1 });
  await o.kemalTur(T0 + 300);
  const Y3 = (await yvOku(o.env, "yk:m:5079")).yazi;
  assert.equal(Y3, Y1.replace(C1.en, C4.en).replace(C1.fr, C4.fr));
  assert.match(o.kClaude[2].messages[0].content[0].text, /Hooks already turned down for this model[\s\S]*All white\. All eyes on you\.[\s\S]*Walk in\. Own the room\./); // reddedilen iki cümle de beyne söylenir
  o.g.length = 0;
  await o.tur(T0 + 310);
  assert.deepEqual(notlar()[0].reply_markup, KART("5079", yaziOzeti(Y3), false));
  assert.deepEqual(notlar()[0].reply_markup.inline_keyboard[3].map((x) => x.text), ["✅ Onay", "❌ Paylaşma"]);
  k = (await yvOku(o.env, "yv:kartlar"))["5079"];
  assert.deepEqual([k.durum, k.yeni], ["soruldu", 2]);
  // düğme olmadan üçüncü kez istenirse (eski bir ekrandan): reddedilir, yazı değişmez
  o.dugme(PATRON, `vk:y:5079:${yaziOzeti(Y3)}`, k.mesaj); await o.tur(T0 + 320);
  assert.ok(o.g.some((x) => x.metod === "answerCallbackQuery" && x.text === "Yeni yazı model başına en fazla 2 kez istenir. Onay ya da Paylaşma seçin."));
  assert.equal((await yvOku(o.env, "yv:kartlar"))["5079"].durum, "soruldu");
  await o.kemalTur(T0 + 330); assert.equal(o.kClaude.length, 3);
  // Onay → kanala: karttaki albümün aynısı (aynı sıra, aynı yazı) + hemen altında düğmeli kısa mesaj
  o.dugme(PATRON, `vk:o:5079:${yaziOzeti(Y3)}`, k.mesaj); await o.tur(T0 + 380);
  await o.kemalTur(T0 + 400);
  const kanal = o.kG.filter((x) => x.chat_id === KANAL);
  assert.deepEqual(kanal.map((x) => x.metod), ["sendMediaGroup", "sendMessage"]);
  assert.deepEqual(kanal[0].media.map((x) => x.type), ["photo", "photo", "video"]); assert.equal(kanal[0].media[0].caption, Y3); assert.equal(kanal[0].media[0].media, m1.medya[0][1]);
  assert.equal(kanal[1].text, "<b>Order 5079</b>"); assert.deepEqual(kanal[1].reply_markup, kanalDugmeleri("5079"));
  assert.equal(o.claude.length, 0, "Venom'un kart işi yapay zekâ harcamaz");
  assert.equal(gidenler(o.g, PATRON2.id).length, 0);
});

test("ONAY KARTI — BEKLEYENLER (Patron, 28 Aralık gece): yazı yeni tasarımla yeniden yazılınca eski kart geçersizdir — \"Paylaşma\" basılmış olsa bile YENİ kart gider; Kemal yeni cümle yazamazsa kart aynı yazıyla yeniden gider ve o istek sayılmaz; modele fotoğraf eklenirken kart bekler", async () => {
  const o = ortam({ kv: { "duzen:kanal": KANAL_ACIK } });
  await o.kur();
  await ykYaz(o.env, "yk:kimlik", { patron: [{ id: PATRON.id }], grup: { id: GRUP, ad: "VOLONTE Yeni Modeller", ekleyen: PATRON.id, yonetici: true } });
  // 5079: eski tasarımın kartına "Paylaşma" basılmış; 5078: eski tasarımın kartı onaylanmış. Kemal ikisini de yeni tasarımla yeniden yazdı (yeni özet).
  await o.modelKoy("5079", { onay: null }); await o.modelKoy("5078", { onay: null });
  await yvYaz(o.env, "yv:kartlar", { 5079: { durum: "red", ozet: "eskitasarim1", mesaj: 61, zaman: T0 - 500, karar: T0 - 400, kim: "Kamil" }, 5078: { durum: "onay", ozet: "eskitasarim2", mesaj: 62, zaman: T0 - 500, karar: T0 - 400, kim: "Kamil" } });
  assert.equal((await venomIsKapisiYeni(o.env, G("5078"), T0 + 30)).izin, false, "eski yazıya verilmiş onay yeni yazı için sayılmaz"); await kuyruguBosalt(o);
  await o.tur(T0 + 60);
  const y = gidenler(o.g, PATRON.id).filter((x) => x.reply_markup && x.reply_markup.inline_keyboard.length === 4);
  assert.deepEqual(y.map((x) => x.reply_markup), [KART("5078"), KART("5079")]); // ikisine de YENİ kart
  let k = await yvOku(o.env, "yv:kartlar");
  assert.deepEqual([k["5079"].durum, k["5079"].ozet, k["5078"].durum], ["soruldu", OZ("5079"), "soruldu"]);
  for (const eski of [61, 62]) assert.deepEqual(o.g.find((x) => x.metod === "editMessageReplyMarkup" && x.message_id === eski).reply_markup, { inline_keyboard: [[{ text: "⛔ Eski kart — yenisi aşağıda", callback_data: "vk:-" }]] });
  // eski kartın "Paylaşma" / "Onay" düğmesi artık hiçbir şey yapmaz
  o.dugme(PATRON, "vk:o:5079:eskitasarim1", 61); await o.tur(T0 + 70);
  assert.equal((await yvOku(o.env, "yv:kartlar"))["5079"].durum, "soruldu");
  // "Yeni yazı" denildi ama Kemal yazamadı (işaret: yr = yazının özeti): kart AYNI yazıyla yeniden gider; istek sayılmaz (düğme yerinde kalır)
  o.dugme(PATRON, `vk:y:5079:${OZ("5079")}`, k["5079"].mesaj); await o.tur(T0 + 120);
  assert.deepEqual([(await yvOku(o.env, "yv:kartlar"))["5079"].durum, (await yvOku(o.env, "yv:kartlar"))["5079"].yeni], ["yeni", 1]);
  o.g.length = 0;
  await o.tur(T0 + 180); assert.equal(o.g.length, 0, "Kemal yazana kadar yeni kart gitmez");
  const idx = await yvOku(o.env, "yk:modeller"); idx["5079"].yr = idx["5079"].y; await ykYaz(o.env, "yk:modeller", idx);
  await o.tur(T0 + 240);
  const tekrar = gidenler(o.g, PATRON.id);
  assert.equal(tekrar.length, 1); assert.deepEqual(tekrar[0].reply_markup, KART("5079")); // "Yeni yazı" düğmesi yerinde
  k = await yvOku(o.env, "yv:kartlar");
  assert.deepEqual([k["5079"].durum, k["5079"].yeni], ["soruldu", undefined]);
  assert.ok((await o.defter()).some((x) => /^5079 alt yazısı denetlendi, onay kartı Kamil'e gitti \(0 medya, 1 gösterilemedi; yeni cümle yazılamadı, aynı yazı\)/.test(x)), (await o.defter()).join("\n"));
  await o.tur(T0 + 300); assert.equal(gidenler(o.g, PATRON.id).length, 1, "aynı kart üçüncü kez gitmez");
  // modele yeni fotoğraf ekleniyorsa (Kemal kart medyasını bırakıyor: kme) kart BEKLER; işaret kalkınca gider
  await o.modelKoy("5080", { onay: null });
  const i2 = await yvOku(o.env, "yk:modeller"); i2["5080"].kme = 1; await ykYaz(o.env, "yk:modeller", i2);
  o.g.length = 0;
  await o.tur(T0 + 360); assert.equal(o.g.length, 0);
  delete i2["5080"].kme; await ykYaz(o.env, "yk:modeller", i2);
  await o.tur(T0 + 420); assert.deepEqual(gidenler(o.g, PATRON.id).map((x) => x.reply_markup), [KART("5080")]);
  assert.equal(o.claude.length, 0);
});

test("ONAY KARTI: kurala uymayan yazı Kamil'e GİTMEZ (Venom durdurur, sorun yazar); grubun sahibi hesap Venom'la eşleşmemişse Patron'a günde BİR kez yazılır; fotoğraf yüklenemezse kart yazıyla gider; kart gidemezse 5 dakika sonra yeniden denenir", async () => {
  // 1) kural dışı yazı (kumaş adı): kart gitmez
  const o = ortam({ kv: { "duzen:kanal": KANAL_ACIK } });
  await o.kur();
  await ykYaz(o.env, "yk:kimlik", { patron: [{ id: PATRON.id }], grup: { id: GRUP, ad: "VOLONTE Yeni Modeller", ekleyen: PATRON.id, yonetici: true } });
  await o.modelKoy("5068", { onay: null });
  const m = await yvOku(o.env, "yk:m:5068");
  m.okuma = { parca: "", renkler: [], cumle: { en: "Pure silk. Pure power.", fr: "Pure soie. Pur pouvoir." } }; m.yazi = altYaziGrup({ kod: "5068", renkler: [], bedenler: "44-46-48-50", cumle: m.okuma.cumle });
  await ykYaz(o.env, "yk:m:5068", m);
  const idx = await yvOku(o.env, "yk:modeller"); idx["5068"].y = yaziOzeti(m.yazi); await ykYaz(o.env, "yk:modeller", idx);
  const n1 = await o.tur(T0 + 60);
  assert.equal(o.g.filter((x) => ["sendPhoto", "sendMediaGroup", "sendVideo"].includes(x.metod) || x.reply_markup).length, 0, "kural dışı yazı Kamil'e gitmez");
  assert.equal((await yvOku(o.env, "yv:kartlar"))["5068"].durum, "durdu"); assert.equal(n1.kartlar["5068"], "durdu");
  assert.ok((await o.defter()).some((x) => /^5068 alt yazısı denetimde durdu, onay kartı gitmedi: alt yazı: kumaş \/ malzeme adı var/.test(x)), (await o.defter()).join("\n"));
  assert.equal((await venomIsKapisiYeni(o.env, G("5068", { yazi: m.yazi }), T0 + 120)).izin, false, "durdurulan yazı kapıdan da geçmez");
  // 2) fotoğraf ortak kayıtta yoksa kart yazıyla gider (yazı ve düğmeler aynı); kartta ne eksik olduğu yazılır
  await o.modelKoy("5070", { onay: null });
  await o.tur(T0 + 180);
  const y = gidenler(o.g, PATRON.id).filter((x) => x.text.startsWith(YAZI("5070")));
  assert.equal(y.length, 1); assert.deepEqual(y[0].reply_markup, KART("5070")); assert.equal(y[0].parse_mode, "HTML");
  assert.equal(y[0].text, `${YAZI("5070")}\n<i>1 fotoğraf / video kartta gösterilemedi; kanala hepsi gider.</i>`);
  // 3) grubun sahibi hesap Venom'la eşleşmemiş: kart hiçbir yere gitmez, Patron'a günde bir kez tek mesaj
  const u = ortam({ kv: { "duzen:kanal": KANAL_ACIK } });
  await u.kur();
  await ykYaz(u.env, "yk:kimlik", { patron: [{ id: UCUNCU.id }], grup: { id: GRUP, ad: "VOLONTE Yeni Modeller", ekleyen: UCUNCU.id, yonetici: true } });
  await u.modelKoy("5068", { onay: null });
  assert.equal((await u.tur(T0 + 30)).kart, "grubun sahibi hesap Venom'la eşleşmemiş");
  for (const dk of [1, 2, 30, 200]) await u.tur(T0 + dk * 60);
  assert.equal(u.g.filter((x) => x.chat_id === UCUNCU.id).length, 0);
  const uy = gidenler(u.g, PATRON.id);
  assert.equal(uy.length, 1); assert.match(uy[0].text, /^Sorun: 1 modelin onay kartını götüremiyorum\.\nNe denedim: .*\nÖnerim: /);
  assert.equal((await yvOku(u.env, "yv:kartlar", {}))["5068"], undefined);
  // 4) Telegram fotoğraflı kartı kabul etmezse kart YAZIYLA gider (kart her durumda ulaşır); yazı da gitmezse 5 dakika sonra yeniden denenir
  let kes = "foto";
  const w = ortam({ kv: { "duzen:kanal": KANAL_ACIK }, vHata: (metod) => (kes === "hepsi" ? ["sendPhoto", "sendMessage"].includes(metod) : kes === "foto" ? metod === "sendPhoto" : false) });
  w.ozel(PATRON, `/start ${KOD}`); await w.tur(T0); w.g.length = 0;
  w.kemalOzel(PATRON, `/start ${KOD_KEMAL}`); w.kemalUyelik(PATRON); await w.kemalTur(T0);
  w.kemalFoto(KAMIL, "Code : 5068 / Size 44-46-48-50", T0 + 10);
  await w.kemalTur(T0 + 60);
  await w.tur(T0 + 70);
  assert.deepEqual(w.g.filter((x) => x.chat_id === PATRON.id).map((x) => x.metod), ["sendPhoto", "sendMessage"]); // önce fotoğraflı denendi, olmadı → yazıyla
  assert.deepEqual(w.g.find((x) => x.metod === "sendMessage").reply_markup, KART("5068", yaziOzeti(YAZI_K("5068"))));
  assert.equal((await yvOku(w.env, "yv:kartlar"))["5068"].durum, "soruldu");
  kes = "hepsi";
  w.kemalFoto(KAMIL, "Code : 5070 / Size 36-38-40", T0 + 100);
  await w.kemalTur(T0 + 160); w.g.length = 0;
  const nw = await w.tur(T0 + 170);
  assert.match(nw.hata, /onay kartı gitmedi/); assert.equal((await yvOku(w.env, "yv:kartlar"))["5070"].durum, undefined);
  await w.tur(T0 + 230); assert.equal(w.g.filter((x) => x.metod === "sendPhoto").length, 1, "5 dakika dolmadan yeniden denenmez");
  kes = "yok";
  await w.tur(T0 + 480);
  assert.equal(w.g.filter((x) => x.metod === "sendPhoto").length, 2); assert.equal((await yvOku(w.env, "yv:kartlar"))["5070"].durum, "soruldu");
});

test("BU GECE DÜZENİ (kapı ve para): gecede 3 dakikalık ara aranır, saat / günlük sayı aranmaz; süre dolunca kural 116 döner; gecenin tavanı 6 $ — dolunca Patron'a bekleyen model sayısıyla yazılır", async () => {
  const GB = Date.UTC(2026, 11, 29, 18, 0) / 1000, GS = Date.UTC(2026, 11, 30, 6, 0) / 1000; // 21:00 → 09:00 (İstanbul)
  const gece = { bas: GB, bitis: GS, aralikSn: 180, sessiz: true, tavanUsd: 6, bazUsd: 0.5 };
  const o = ortam({ kv: { "duzen:kanal": { acik: true, gece } } });
  await o.kur();
  await o.modelKoy("5068", { geldi: GB + 100 });
  const tek = DUGME("5068"); // düğmeler her zaman tam (üç sıra)
  const simdi = GB + 4 * 3600; // 01:00
  await ykYaz(o.env, "yk:durum", { paylasimlar: [1, 2, 3, 4, 5, 6, 7].map((i) => ({ kod: `60${i}0`, zaman: simdi - i * 200, gece: true })) }); // bu gece 7 model çıktı, sonuncusu 200 sn önce
  assert.equal((await venomIsKapisiYeni(o.env, G("5068", { dugmeler: tek }), simdi)).izin, true, "gece 01:00, 8. model, 3 dk geçti: geçer");
  await ykYaz(o.env, "yk:durum", { paylasimlar: [{ kod: "6010", zaman: simdi - 100, gece: true }] }); await yvYaz(o.env, "yv:onaylar", []);
  const r = await venomIsKapisiYeni(o.env, G("5068", { dugmeler: tek }), simdi);
  assert.equal(r.izin, false); assert.match(r.neden, /3 dakika geçmedi \(kural 116\)/);
  // gece bitti: 09:30'da geceki 7 paylaşım bugünün 5'ine sayılmaz; 60 dakika kuralı döner
  await ykYaz(o.env, "yk:durum", { paylasimlar: [1, 2, 3, 4, 5, 6, 7].map((i) => ({ kod: `60${i}0`, zaman: GS - 3600 - i * 200, gece: true })) });
  assert.equal((await venomIsKapisiYeni(o.env, G("5068", { dugmeler: tek }), GS + 1800)).izin, true);
  await yvYaz(o.env, "yv:onaylar", []);
  assert.match((await venomIsKapisiYeni(o.env, G("5068", { dugmeler: tek }), GS - 60 + 86400 - 9 * 3600 - 3600)).neden, /saat 09:00–21:00 dışında/); // ertesi gece 23:59: gece düzeni yok
  // PARA: gece tavanı = 6 $ + geceden önce harcanan 0,5 $; harcama gecenin başladığı güne yazılır
  const p = ortam({ kv: { "duzen:kanal": { acik: true, gece }, [`harcama-gun:kemal:${GUN}`]: String(6.6 * 1e6) } });
  await p.kur();
  await p.modelKoy("5068", { geldi: GB + 100 });
  const i2 = await yvOku(p.env, "yk:modeller"); i2["5069"] = { geldi: GB + 200, g: GB + 200, son: 0 }; i2["5070"] = { geldi: GB + 300, g: GB + 300, son: 0 }; await ykYaz(p.env, "yk:modeller", i2); // alt yazı bekleyen 2 model
  await p.tur(GB + 5 * 3600); // 02:00 (takvimde ertesi gün)
  const y = gidenler(p.g, PATRON.id);
  assert.equal(y.length, 1, y.map((x) => x.text).join(" ### "));
  assert.equal(y[0].text, "Bu geceki yapay zekâ harcaması 6,10 $ — bu gecenin 6,00 $ tavanına gelindi. Yapay zekâ işini durdurdum. Alt yazısı bekleyen 2 model SİLİNMEDİ, sırada bekliyor. Onaylı modellerin paylaşımı sürüyor.\nDevam etmek senin kararın: düğmeye basarsan bu gece devam ederim.");
  assert.deepEqual(y[0].reply_markup, { inline_keyboard: [[{ text: "Bugün devam et", callback_data: `vy:devam:${GUN}` }]] });
  p.dugme(PATRON, `vy:devam:${GUN}`); await p.tur(GB + 5 * 3600 + 60);
  assert.match(gidenler(p.g, PATRON.id).at(-1).text, /^Tamam: bu gece devam ediyorum/);
  assert.deepEqual((await yvOku(p.env, "yv:durum")).gunDur, { gun: GUN, soruldu: GB + 5 * 3600, izin: true });
  // yapay zekâ hesabının bakiyesi bitti kaydı: Patron'a bir kez
  await p.env.KAYIT.put("duzen:apiBakiye", JSON.stringify({ bot: "kemal", zaman: GB + 5 * 3600 + 90 }));
  for (const sn of [120, 700, 1400, 2100]) await p.tur(GB + 5 * 3600 + sn); // harcama 10 dakikada bir yoklanır
  assert.equal(gidenler(p.g, PATRON.id).filter((x) => /^Yapay zekâ hesabının bakiyesi bitti: Kemal'in fotoğraf okuması reddedildi/.test(x.text)).length, 1);
});

test("İKİ SAAT YOK (ders 95): Kemal'in turu uzun sürse de iki paylaşım arası Venom'la AYNI saatle ölçülür — Venom yanlış yere durdurmaz, boşuna inceleme (para) yok; sadece zamanı gelmemişse sorun açılmaz, model kenara alınmaz", async () => {
  const gece = { bas: T0 - 3600, bitis: T0 + 8 * 3600, aralikSn: 180, sessiz: true, tavanUsd: 6, bazUsd: 0 };
  let bozuk = null, bozulan = 0; // bu koddaki modelin kanala gönderimi bozulur (Telegram hatası)
  const o = ortam({ kv: { "duzen:kanal": { acik: true, gece } }, ai: true, kHata: (metod, g) => { const h = Boolean(bozuk) && g.chat_id === KANAL && /^send(Photo|Video|MediaGroup)$/.test(metod) && String(g.caption || "").includes(bozuk); if (h) bozulan++; return h; } });
  o.ozel(PATRON, `/start ${KOD}`); await o.tur(T0); o.g.length = 0;
  o.kemalOzel(PATRON, `/start ${KOD_KEMAL}`); o.kemalUyelik(PATRON);
  await o.kemalTur(T0); o.kG.length = 0;
  for (const [kod, geldi] of [["5068", T0 - 600], ["5070", T0 - 500], ["5072", T0 - 400], ["5074", T0 - 300], ["5076", T0 - 200]]) await o.modelKoy(kod, { geldi });
  const kanal = () => o.kG.filter((x) => x.chat_id === KANAL && /^send(Photo|Video|MediaGroup)$/.test(x.metod)).length - bozulan; // kanala gerçekten çıkan paylaşım sayısı
  const paylasim = async () => (await yvOku(o.env, "yk:durum")).paylasimlar.map((p) => [p.kod, p.zaman]);
  const T = T0 + 600;
  // 1. tur T'de başlar; kanal adımına 40 sn sonra gelir (Kamil toplu fotoğraf atmış, indirme sürmüş). Venom gerçek saatle T+40'ta geçirir.
  o.saat.kGecikme = 40; await o.kemalTur(T);
  assert.equal(kanal(), 1);
  assert.deepEqual(await paylasim(), [["5068", T + 40]], "paylaşım anı = Venom'un geçirdiği GERÇEK an (turun başladığı an değil)");
  assert.equal((await yvOku(o.env, "yk:m:5068")).son, T + 40); assert.equal((await yvOku(o.env, "yk:modeller"))["5068"].son, T + 40);
  // 2. tur T+180'de başlar, kanal adımına 2 sn sonra gelir: gerçekte 142 sn geçti → Kemal kapıya SORMAZ.
  // (Eskiden turun başına göre "180 sn oldu" deyip sorardı; Venom "3 dakika geçmedi" diye durdurur, sorun açılır, yapay zekâ boşuna incelerdi.)
  o.saat.kGecikme = 2; const n2 = await o.kemalTur(T + 180);
  assert.equal(kanal(), 1); assert.equal(n2.bekleme, null, "Venom'a sorulmadı bile");
  // 3. tur T+240: 3 dakika gerçekten doldu → sıradaki model çıkar
  o.saat.kGecikme = 0; await o.kemalTur(T + 240);
  assert.equal(kanal(), 2); assert.deepEqual(await paylasim(), [["5068", T + 40], ["5070", T + 240]]);
  await o.tur(T + 250);
  assert.ok(!(await o.defter("venom")).some((x) => /DURDURULDU|BEKLİYOR/.test(x)), "Venom hiç durdurmadı");
  assert.equal(o.claude.length, 0, "yapay zekâ incelemesi yok");
  // GÖNDERİM BOZULURSA: Venom geçirdi ama Telegram göndermedi → ara yine o geçişten sayılır; Kemal 3 dakika dolmadan başka model için kapıya sormaz
  bozuk = "5072"; await o.kemalTur(T + 420);
  assert.equal(kanal(), 2); assert.equal((await yvOku(o.env, "yk:durum")).sonKapi, T + 420);
  bozuk = null; const n5 = await o.kemalTur(T + 480); // 60 sn sonra: 5072 kenarda (gönderimi bozuldu), sıradaki 5074 — ama ara dolmadı
  assert.equal(kanal(), 2); assert.equal(n5.bekleme, null);
  await o.kemalTur(T + 600);
  assert.deepEqual((await paylasim()).at(-1), ["5074", T + 600]);
  // VENOM "BEKLE" DERSE (kaydında Kemal'in bilmediği bir geçiş var): sorun açılmaz, yapay zekâ çalışmaz, model kenara alınmaz — süre dolunca AYNI model çıkar
  const on = await yvOku(o.env, "yv:onaylar"); await yvYaz(o.env, "yv:onaylar", [...on, { bot: "kemal", is: "kanal_paylasimi", kod: "9999", zaman: T + 760 }]);
  await o.tur(T + 770); // (5072'nin gönderim hatası gerçek bir sorundur; Venom onu burada inceler — aşağıdaki sayımlar ondan SONRAKİ farka bakar)
  const sorunOnce = ((await yvOku(o.env, "yv:sorunlar", [])) || []).length, aiOnce = o.claude.length, patronOnce = gidenler(o.g, PATRON.id).length;
  const n6 = await o.kemalTur(T + 790); // Kemal'e göre 190 sn geçti; Venom'un kaydına göre 30 sn
  assert.match(n6.bekleme, /^Venom durdurdu: son paylaşımdan beri 3 dakika geçmedi \(kural 116\)$/);
  const sirada = Object.entries(await yvOku(o.env, "yk:modeller")).filter(([, v]) => !v.son).map(([k, v]) => [k, v.hata || 0]);
  assert.deepEqual(sirada.filter(([k]) => k !== "5072"), [["5076", 0]], "zamanı gelmedi diye model kenara alınmaz");
  await o.tur(T + 800);
  assert.equal(((await yvOku(o.env, "yv:sorunlar", [])) || []).length, sorunOnce, "zamanı gelmedi diye sorun açılmaz");
  assert.equal(o.claude.length, aiOnce, "zamanı gelmedi diye yapay zekâ incelemesi yapılmaz");
  assert.ok((await o.defter("venom")).some((x) => /^kemal — \d{4} kanal_paylasimi BEKLİYOR: son paylaşımdan beri 3 dakika geçmedi \(kural 116\) — neden: zamanı gelmedi/.test(x)));
  assert.equal(gidenler(o.g, PATRON.id).length, patronOnce, "zamanı gelmedi diye Patron'a hiçbir şey yazılmaz");
  await o.kemalTur(T + 940); // Venom'un kaydındaki geçişten 180 sn sonra: önce gönderimi bozulmuş 5072 (5 dakikası doldu, sırası önde) yeniden denenir ve çıkar
  await o.kemalTur(T + 1120); // 3 dakika sonra 5076 — "zamanı gelmedi" yüzünden kenara alınmamıştı, sırası bozulmadı
  assert.deepEqual((await paylasim()).slice(-2), [["5072", T + 940], ["5076", T + 1120]]);
  assert.equal(kanal(), 5, "beş modelin beşi de çıktı; hiçbiri iki kez çıkmadı");
});

test("YENİ VENOM (sorun, kural 110): botun bildirdiği sorunu önce kendisi inceler; çözemezse Patron'a TEK mesaj (Sorun / Ne denedim / Önerim); çözdüyse Patron'a yazmaz", async () => {
  const o = ortam();
  await o.kur();
  await venomaBildir(o.env, "kemal", { anahtar: "kanal:5068:Telegram", kod: "5068", konu: "Kemal: 5068 kanala paylaşılamadı — Telegram: chat not found" });
  await o.env.STOK.get().fetch("https://stok/kuyruk-ekle", { method: "POST", body: JSON.stringify({ ad: "venomSorun", kayit: { tur: "kapi", bot: "sami", anahtar: "eski:1", konu: "eski düzenden kalan bildirim", zaman: YENI_DUZEN_BASI - 86400 } }) });
  o.cevaplar.push({ arac: "defter_oku", girdi: { bot: "kemal" } }, { arac: "sorun_sonucu", girdi: { karar: "patrona", ozet: "Kemal kanalda yönetici değil", mesaj: "Sorun: Kemal 5068'i kanala paylaşamadı.\nNe denedim: deftere ve Kemal'in durumuna baktım; kanal bulunamıyor.\nÖnerim: Kemal'i kanalda yeniden yönetici yap." } }, { text: "Bitti." });
  await o.tur(T0 + 60);
  assert.equal(o.claude.length, 3);
  assert.match(o.claude[0].govde.messages[0].content, /sorun bildirimi; bu bir Patron mesajı DEĞİL[\s\S]*Bildiren bot: kemal[\s\S]*Kural 110: önce kitaba ve deftere bak/);
  const y = gidenler(o.g, PATRON.id);
  assert.equal(y.length, 1, "Patron'a tek mesaj");
  assert.equal(y[0].text, "Sorun: Kemal 5068'i kanala paylaşamadı.\nNe denedim: deftere ve Kemal'in durumuna baktım; kanal bulunamıyor.\nÖnerim: Kemal'i kanalda yeniden yönetici yap.");
  let l = await yvOku(o.env, "yv:sorunlar");
  assert.equal(l.length, 1, "eski düzenden kalan bildirim alınmadı"); assert.equal(l[0].durum, "patrona");
  assert.ok((await o.defter()).some((x) => /Sorun incelendi, çözülemedi — Patron'a tek mesaj yazıldı.*kural 110/.test(x)));
  // aynı sorun ikinci kez bildirilirse yeniden incelenmez
  await venomaBildir(o.env, "kemal", { anahtar: "kanal:5068:Telegram", kod: "5068", konu: "Kemal: 5068 kanala paylaşılamadı — Telegram: chat not found" });
  await o.tur(T0 + 120);
  assert.equal(o.claude.length, 3);
  // kendisi çözer: Patron'a yazmaz
  await venomaBildir(o.env, "kemal", { anahtar: "not:5070:1", kod: "5070", konu: "Kemal: 5070 albümünün düğmeli satırı kanala gitmedi" });
  o.cevaplar.push({ arac: "sorun_sonucu", girdi: { karar: "cozuldu", ozet: "satır ikinci denemede gitmiş" } }, { text: "Bitti." });
  await o.tur(T0 + 180);
  assert.equal(gidenler(o.g, PATRON.id).length, 1, "çözülen sorun için Patron'a mesaj yok");
  l = await yvOku(o.env, "yv:sorunlar");
  assert.equal(l[1].durum, "cozuldu");
  assert.ok((await o.defter()).some((x) => /Sorun incelendi, Patron'a gerek yok: satır ikinci denemede gitmiş/.test(x)));
  // günde en fazla 3 inceleme (para)
  for (const i of [1, 2, 3]) await venomaBildir(o.env, "kemal", { anahtar: `x:${i}`, konu: `Kemal: sorun ${i}` });
  const once = o.claude.length;
  for (const i of [1, 2, 3]) { o.cevaplar.push({ arac: "sorun_sonucu", girdi: { karar: "cozuldu", ozet: "beklenen durum" } }, { text: "Bitti." }); await o.tur(T0 + 180 + i * 60); }
  assert.equal(o.claude.length, once + 2, "üçüncü incelemeden sonrası ertesi güne kalır");
  assert.equal((await yvOku(o.env, "yv:sorunlar")).filter((s) => s.durum === "yeni").length, 2);
});

test("YENİ VENOM (sabah raporu, kural 120): 09:00'da tek kısa rapor — dün paylaşılan model, kanal abonesi, sorun; günde bir kez; yapay zekâsız", async () => {
  const SABAH = Date.UTC(2026, 11, 30, 6, 2) / 1000; // 30 Aralık 09:02 İstanbul
  const o = ortam();
  await o.kur();
  await ykYaz(o.env, "yk:durum", { paylasimlar: [{ kod: "5068", zaman: T0 + 600 }, { kod: "5070", zaman: T0 + 6000 }, { kod: "4000", zaman: T0 - 86400 }] });
  await o.env.KAYIT.put("yk:nabiz", JSON.stringify({ durum: "çalışıyor", grup: "VOLONTE Yeni Modeller", yonetici: true, hata: null, zaman: SABAH - 60 }));
  await o.tur(SABAH - 300); // 08:57: henüz değil
  assert.equal(gidenler(o.g, PATRON.id).length, 0);
  await o.tur(SABAH);
  const y = gidenler(o.g, PATRON.id);
  assert.equal(y.length, 1);
  assert.equal(y[0].text, "Günaydın Patron. Sabah raporu (kural 120):\nDün kanala paylaşılan model: 2 (5068, 5070)\nKanal abonesi: 137\nSorun: yok");
  await o.tur(SABAH + 600); await o.tur(SABAH + 7200);
  assert.equal(gidenler(o.g, PATRON.id).length, 1, "günde bir kez");
  assert.equal(o.claude.length, 0, "sabah raporu yapay zekâ harcamaz");
  assert.ok((await o.defter()).some((x) => /Sabah raporu Patron'a yazıldı \(dün 2 model, abone 137, sorun 0\).*kural 120/.test(x)));
  // sorun varsa söyler; abone okunamazsa uydurmaz; öğleden sonra uyanırsa o gün rapor atmaz
  const o2 = ortam({ abone: null });
  await o2.kur();
  await o2.env.KAYIT.put("yk:nabiz", JSON.stringify({ durum: "çalışıyor", grup: null, hata: "gruba soru gitmedi: x", zaman: SABAH - 4000 }));
  await o2.tur(SABAH);
  const t = gidenler(o2.g, PATRON.id)[0].text;
  assert.match(t, /Dün kanala paylaşılan model: 0\nKanal abonesi: okunamadı \(Bad Request: chat not found\)\nSorun: 3\n- Kemal'den 20 dakikadır haber yok\n- Kemal: gruba soru gitmedi: x\n- Kemal fotoğraf grubuna bağlı değil/);
  const o3 = ortam();
  await o3.kur();
  await o3.tur(SABAH + 5 * 3600);
  assert.equal(gidenler(o3.g, PATRON.id).length, 0, "14:00'te sabah raporu atılmaz");
});

test("YENİ VENOM: Telegram kapısı dar — silme / yazı düzenleme çağrısı yok; fotoğraf / video SADECE onay kartında ve sadece tanınan hesaba; grup ve kanal dinlenmez; ses / dosya okunmaz", async () => {
  const o = ortam();
  await o.kur();
  const c = { env: o.env, izinli: new Set([String(PATRON.id)]), gonderim: 0, reddedilen: [] };
  for (const m of ["deleteMessage", "editMessageText", "editMessageCaption", "editMessageMedia", "sendPhoto", "sendMediaGroup", "setWebhook", "forwardMessage", "copyMessage", "getChat", "banChatMember"]) assert.equal((await venomTg(c, m, { chat_id: PATRON.id })).ok, false, m);
  assert.equal((await venomTg(c, "editMessageReplyMarkup", { chat_id: GRUP, message_id: 1 })).ok, false, "düğme düzenleme sadece kendi kartında (tanınan Patron hesabında)");
  assert.equal((await venomTg(c, "sendMessage", { chat_id: GRUP, text: "x" })).ok, false, "gruba yazmaz");
  assert.equal((await venomTg(c, "sendMessage", { chat_id: "@Volonteroseoffical", text: "x" })).ok, false, "eski kanala yazmaz");
  assert.equal((await venomTg(c, "sendMessage", { chat_id: "@volonte_official", text: "x" })).ok, false, "yeni kanala da Venom yazmaz (kanal Kemal'in işi)");
  assert.equal((await venomTg(c, "getChatMemberCount", { chat_id: "@Volonteroseoffical" })).ok, false, "eski kanal okunmaz");
  assert.equal(c.reddedilen.length, 4);
  // onay kartının medya yolu (dosya yükleme): sadece üç çağrı; hedef yine sadece tanınan hesap — gruba, kanala, yabancıya fotoğraf gitmez
  for (const m of ["sendDocument", "sendAnimation", "editMessageMedia", "sendMessage", "deleteMessage"]) assert.equal((await venomTgDosya(c, m, PATRON.id, {})).ok, false, `dosya yolu: ${m}`);
  for (const hedef of [GRUP, KANAL, "@volonte_official", "@Volonteroseoffical", YABANCI.id]) assert.equal((await venomTgDosya(c, "sendPhoto", hedef, { photo: "attach://f0" }, [{ ad: "f0", tur: "photo", bayt: new Uint8Array([1]).buffer }])).ok, false, `dosya yolu → ${hedef}`);
  assert.equal(c.reddedilen.length, 9);
  assert.equal(o.cagri.length, 0, "reddedilen çağrıların hiçbiri Telegram'a gitmedi");
  // grup mesajı ve ses
  o.grup(PATRON, "Venom, Kemal ne durumda?"); o.ozel(PATRON, null, { ses: true });
  await o.tur(T0 + 60);
  assert.equal(o.claude.length, 0, "grup mesajı ve ses beyne gitmez");
  const y = gidenler(o.g, PATRON.id);
  assert.equal(y.length, 1); assert.match(y[0].text, /sadece yazı okuyabiliyorum/);
  // tanınan Patron yeniden /start derse beyne gitmez
  o.ozel(PATRON, `/start ${KOD}`); await o.tur(T0 + 120);
  assert.equal(o.claude.length, 0); assert.match(gidenler(o.g, PATRON.id).at(-1).text, /Seni tanıyorum Patron/);
  // kodda eski düzenin işi ve eski adresler yok
  const kod = readFileSync(new URL("./venom-yeni.js", import.meta.url), "utf8") + readFileSync(new URL("./venom-yeni-giris.js", import.meta.url), "utf8");
  assert.ok(!/from "\.\/(venom-bot|venom-giris|worker|selin|sami(?!-yeni\.js")|pelin(?!-yeni\.js"))[^"]*"|Volonteroseoffic|deleteMessage|editMessage(?!ReplyMarkup)|setWebhook|sendDocument|forwardMessage|copyMessage/i.test(kod), "eski Venom kodu, eski kanal ve silme çağrısı yüklenen dosyada yok");
});

test("YENİ VENOM: aynı anda iki tur çalışmaz; yarıda kalan mesaj ikinci kez beyne gitmez; yapay zekâ hata verirse Patron cevapsız kalmaz", async () => {
  const o = ortam();
  await o.kur();
  // kilit taze: tur çalışmaz
  await yvYaz(o.env, "yv:kilit", { zaman: T0 + 50 });
  o.ozel(PATRON, "selam");
  let r = await o.tur(T0 + 60);
  assert.equal(r.durum, "önceki tur sürüyor"); assert.equal(o.cagri.length, 0);
  // kilit eskimiş (280 sn): çalışır
  r = await o.tur(T0 + 50 + 281);
  assert.equal(r.durum, "çalışıyor"); assert.equal(o.claude.length, 1);
  assert.equal(await yvOku(o.env, "yv:kilit"), null, "tur bitince kilit kalkar");
  // önceki tur cevap yazarken yarıda kaldıysa: özür, yeniden işleme yok
  const d = await yvOku(o.env, "yv:durum"); d.islenen = { chat: PATRON.id, zaman: T0 + 400 }; await yvYaz(o.env, "yv:durum", d);
  await o.tur(T0 + 460);
  assert.equal(o.claude.length, 1);
  assert.match(gidenler(o.g, PATRON.id).at(-1).text, /Son mesajına cevap veremedim/);
  // yapay zekâ hata verirse
  o.cevaplar.push({ hata: "bozuk istek" });
  o.ozel(PATRON, "Kemal?");
  r = await o.tur(T0 + 520);
  assert.match(gidenler(o.g, PATRON.id).at(-1).text, /Son mesajına cevap veremedim \(teknik hata, kayda geçti\)/);
  assert.match(r.hata, /yapay zekâ/);
  // anahtar bağlı değilse
  const o2 = ortam({ ai: false });
  await o2.kur();
  o2.ozel(PATRON, "selam");
  r = await o2.tur(T0 + 60);
  assert.equal(r.yapayZeka, "bağlı değil");
  assert.match(gidenler(o2.g, PATRON.id).at(-1).text, /Yapay zekâ anahtarı bağlı değil/);
});

test("YENİ VENOM: Claude Code'un canlı deneme sorusu aynı beyinden geçer; Telegram'a gitmez, sohbet geçmişine ve nota yazılmaz", async () => {
  const o = ortam();
  await o.kur();
  await o.env.KAYIT.put("yv:deneme", JSON.stringify({ id: "t1", soru: "Müşteri numune isterse kargoyu kim öder?" }));
  o.cevaplar.push({ arac: "not_kaydet", girdi: { metin: "deneme" } }, { text: "Kitapta yok, Patron'a soruyorum: numune kargosunu kim öder?" });
  await o.tur(T0 + 60);
  assert.equal(o.claude.length, 2);
  assert.equal(o.g.filter((x) => x.metod === "sendMessage").length, 0, "Telegram'a yazılmadı");
  const s = o.kv("yv:denemeSonuc");
  assert.equal(s.id, "t1"); assert.match(s.cevap, /^Kitapta yok, Patron'a soruyorum:/); assert.equal(s.kitap, SURUM); assert.equal(s.kayit, 1);
  assert.equal(o.kv("yv:deneme"), null); assert.equal(o.kv("venom:bot:sohbet"), null); assert.equal(o.kv("venom:bot:gunluk"), null);
});


// =====================================================================================================================
// SELİN — SİTE (Patron, 28 Aralık gece — kural 109, 118, 119): site girişi Venom'un kapısından geçer
// =====================================================================================================================
// Kanalda elle düzeltilmiş yazı (Telegram düzeltmeyi DÜZ yazı olarak bildirir): yeni kalıp — vurucu cümle (EN / FR), kutu, imza
const YAZI_CUMLE = (kod, en = "Ivory walks in. Heads turn.") => `${en}\nL'ivoire entre. Les regards suivent.\n\nNº ${kod} · Blazer Set\n44 – 46 – 48 – 50\n\nVOLONTE ROSE · Live your life\nLaleli, Istanbul · Wholesale · En gros`;

test("VENOM KAPISI — SİTE (kural 109, 119): Selin'in site girişi kayda bakılarak denetlenir — onaysız, kanala çıkmamış, yazısı farklı, kumaş / Telegram'a özel kısım içeren model siteye GİRMEZ; yapay zekâsız", async () => {
  const o = ortam({ kv: { "duzen:kanal": KANAL_ACIK } });
  const sor = (kod, ek = {}) => venomIsKapisiYeni(o.env, { bot: "selin", is: "site_yeni_model", kod, foto: 1, video: 0, ...ek }, T0);
  const ozet = async (kod, yazi) => siteYaziOzeti(siteKaydi(await yvOku(o.env, `yk:m:${kod}`), yazi ? { yazi } : {}));
  // 1) onaylı ve kanala çıkmış model: geçer, deftere yazılır
  await o.modelKoy("5068", { son: T0 - 100 });
  const r = await sor("5068", { ozet: await ozet("5068") });
  assert.deepEqual([r.izin, r.kitap, r.neden], [true, SURUM, "kurala uyuyor"]);
  assert.ok((await o.defter("venom")).some((x) => /^5068 siteye giriş kapıdan geçti \(Selin → site\) — neden: Kamil onayladı, kanala çıktı; site yazısı alt yazının aynısı — kural 119/.test(x)), (await o.defter("venom")).join("\n"));
  assert.deepEqual((await yvOku(o.env, "yv:onaylar")).map((x) => [x.bot, x.is, x.kod]), [["selin", "site_yeni_model", "5068"]]);
  // 2) durduran sebepler
  await o.modelKoy("5070", { son: 0 });                       // onaylı ama kanala çıkmamış
  await o.modelKoy("5071", { son: T0 - 100, onay: "red" });   // kanalda görünüyor ama Kamil "paylaşma" demiş (kayıt tutarsız)
  await o.modelKoy("5072", { son: T0 - 100, onay: null });    // kart hiç yok
  for (const [kod, ek, neden] of [
    ["5070", {}, /model kanala çıkmamış — siteye kanaldan sonra girer \(kural 119\)/],
    ["5071", {}, /Kamil bu modelin yazısını onaylamadı — onaysız model siteye girmez \(kural 109\)/],
    ["5072", {}, /Kamil bu modelin yazısını onaylamadı/],
    ["5099", {}, /model kaydı yok — fotoğraf grubundan gelmemiş \(kural 114\)/],
    ["5068", { ozet: "[\"5068\",\"başka yazı\"]" }, /site yazısı kayıttaki alt yazıdan çıkan yazıyla aynı değil \(kural 119\)/],
    ["5068", { foto: 0, video: 0 }, /sitede gösterilecek fotoğraf ya da video yok/],
    ["5068", { duzeltme: true }, /kanalda düzeltilmiş yazı kayıtta yok \(kural 119\)/],
  ]) {
    const c = await sor(kod, { ozet: kod === "5099" ? "x" : await ozet(kod), ...ek });
    assert.equal(c.izin, false, `${kod} ${JSON.stringify(ek)}`); assert.match(c.sorunlar.join(" | "), neden); assert.equal(c.kitap, SURUM);
  }
  // 3) kanalda düzeltilmiş yazı: kayıttaki düzeltmeden çıkan yazıyla aynıysa geçer; kumaş adı ya da bağlantı varsa geçmez
  const m = await yvOku(o.env, "yk:m:5068");
  await ykYaz(o.env, "yk:m:5068", { ...m, kanalYazi: YAZI_CUMLE("5068") });
  assert.equal((await sor("5068", { duzeltme: true, ozet: await ozet("5068", YAZI_CUMLE("5068")) })).izin, true);
  assert.ok((await o.defter("venom")).some((x) => /^5068 site yazısı düzeltmesi kapıdan geçti/.test(x)));
  await ykYaz(o.env, "yk:m:5068", { ...m, kanalYazi: YAZI_CUMLE("5068", "Pure silk. Pure power.") });
  const k = await sor("5068", { duzeltme: true, ozet: await ozet("5068", YAZI_CUMLE("5068", "Pure silk. Pure power.")) });
  assert.equal(k.izin, false); assert.match(k.neden, /site yazısı: kumaş \/ malzeme adı var \("silk"\) \(EN\) \(kural 117, 119\)/);
  // 4) başka botun adına ya da kapalı işte gelinirse kitap durdurur; yapay zekâ hiç çağrılmaz; Patron'a mesaj gitmez
  assert.equal((await venomIsKapisiYeni(o.env, { bot: "kemal", is: "site_yeni_model", kod: "5068" }, T0)).izin, false);
  assert.equal((await venomIsKapisiYeni(o.env, { bot: "selin", is: "fotograf_listesi", kod: "5068" }, T0)).izin, false);
  assert.equal(o.claude.length, 0); assert.equal(o.g.length, 0);
});

test("UÇTAN UCA — SİTE (Patron, 28 Aralık gece): Kamil \"Onay\" der → Kemal kanala, Selin siteye koyar (gerçek Venom kapısından); \"paylaşma\" denen model siteye girmez; kanaldaki düzeltme sitede de düzelir", async () => {
  const o = ortam({ kv: { "duzen:kanal": KANAL_ACIK }, site: true });
  o.ozel(PATRON, `/start ${KOD}`); await o.tur(T0); o.g.length = 0;
  o.kemalOzel(PATRON, `/start ${KOD_KEMAL}`); o.kemalUyelik(PATRON);
  await o.kemalTur(T0); o.kG.length = 0;
  o.kemalFoto(KAMIL, "Code : 5068 / Size 44-46-48-50", T0 + 10); o.kemalFoto(KAMIL, "Code : 5070 / Size 36-38-40", T0 + 12);
  await o.kemalTur(T0 + 60); await o.tur(T0 + 70); // alt yazılar hazır, kartlar gitti
  assert.equal(o.siteListe(), null, "onaydan önce sitede hiçbir şey yok"); assert.equal(o.siteDepo.size, 0);
  o.dugme(PATRON, `vk:o:5068:${yaziOzeti(YAZI_K("5068"))}`); o.dugme(PATRON, `vk:x:5070:${yaziOzeti(YAZI_K("5070", "36-38-40", 1))}`);
  await o.tur(T0 + 130);
  const nabiz = await o.kemalTur(T0 + 300); // kanala çıkar ve aynı turda siteye girer
  assert.equal(o.kG.filter((x) => x.chat_id === KANAL).length, 1);
  assert.deepEqual([nabiz.sitede, nabiz.siteBekleyen, nabiz.siteHata, nabiz.hata], [1, 0, null, null]);
  const son = T0 + 300;
  assert.deepEqual(o.siteListe(), [{ kod: "5068", baslik: "Blazer Set", bedenler: "44-46-48-50", renkler: o.siteListe()[0].renkler, aciklama: { en: K_HAVUZ[0].en, fr: K_HAVUZ[0].fr, ru: "" }, fotolar: [`yeni/5068/${son}-1.jpg`], videolar: [], eklenme: new Date(son * 1000).toISOString() }]);
  assert.deepEqual(o.siteListe()[0].renkler.map((x) => x.en || x), ["ivory"]); // renk fotoğraftan (Kamil yazmadı)
  assert.ok(o.siteDepo.get(`f/5068/${son}-1.jpg`) instanceof ArrayBuffer);
  assert.ok((await o.defter("venom")).some((x) => /^5068 siteye giriş kapıdan geçti/.test(x)));
  assert.ok((await o.defter("selin")).some((x) => /^5068 siteye girdi \(1 fotoğraf\)/.test(x)));
  for (const sa of [2, 4, 6]) { await o.kemalTur(T0 + sa * 3600); await o.tur(T0 + sa * 3600 + 30); }
  assert.deepEqual(o.siteListe().map((x) => x.kod), ["5068"], "5070: Kamil 'paylaşma' dedi — kanala da siteye de girmez");
  // kanalda yazı düzeltildi → sitede de düzelir (gerçek kapıdan geçerek)
  const kanalMesaj = (await yvOku(o.env, "yk:m:5068")).kanalMesaj[0];
  o.kanalDuzelt(kanalMesaj, YAZI_CUMLE("5068", "Quiet entrance. Loud effect."));
  const n2 = await o.kemalTur(T0 + 7 * 3600);
  assert.equal(n2.siteHata, null);
  assert.deepEqual(o.siteListe()[0].aciklama, { en: "Quiet entrance. Loud effect.", fr: "L'ivoire entre. Les regards suivent.", ru: "" }); assert.equal(o.siteListe()[0].baslik, "Blazer Set"); // kanaldaki düzeltilmiş vurucu cümle ve parça adı; imza / adres yok
  assert.ok(!/VOLONTE ROSE|Laleli|Wholesale|Nº/.test(JSON.stringify(o.siteListe()[0])));
  assert.ok((await o.defter("venom")).some((x) => /^5068 site yazısı düzeltmesi kapıdan geçti/.test(x)));
  assert.equal(o.claude.length, 0, "site işi yapay zekâ harcamaz");
  assert.equal(gidenler(o.g, PATRON.id).filter((x) => /site/i.test(x.text || "")).length, 0, "site için Patron'a mesaj gitmez");
});

// =====================================================================================================================
// PAYLAŞIM KİLİDİ (Patron, 29 Aralık gece): "duzen:kanal" kaydındaki dur / onayBasi / beklet — Venom tarafı
// =====================================================================================================================
test("PAYLAŞIM KİLİDİ — VENOM (Patron, 29 Aralık gece): durdurulmuşken onay kartı GİTMEZ, eski karta basılan \"Onay\" sayılmaz, kapı paylaşımı geçirmez; kilit kalkınca eski onaylar geçersizdir ve YENİ kart gider; beklemeye alınan modele kart gitmez; hiçbir şey silinmez, yapay zekâ harcanmaz", async () => {
  const DUR = { acik: true, site: true, dur: { zaman: T0 - 50, neden: "Patron durdurdu" } };
  const o = ortam({ kv: { "duzen:kanal": DUR } });
  await o.kur();
  await ykYaz(o.env, "yk:kimlik", { patron: [{ id: PATRON.id }], grup: { id: GRUP, ad: "VOLONTE Yeni Modeller", ekleyen: PATRON.id, yonetici: true } });
  // 5068: durdurmadan önce ONAYLANMIŞ; 5070: kartı gitmiş, cevap bekliyor; 5071: kartı hiç gitmemiş
  await o.modelKoy("5068"); await o.modelKoy("5070", { onay: "soruldu" }); await o.modelKoy("5071", { onay: null });
  let n = await o.tur(T0);
  assert.equal(o.g.filter((x) => x.reply_markup || x.metod === "sendPhoto" || x.metod === "sendMediaGroup").length, 0, "durdurulmuşken yeni onay kartı gitmez");
  assert.equal(gidenler(o.g, PATRON.id).length, 0, "hatırlatma / mesaj da gitmez"); assert.equal(n.kart, "durduruldu (Patron)");
  // kapı: onaylı model bile geçmez (Kemal zaten gelmez; gelirse durdurulur)
  const r = await venomIsKapisiYeni(o.env, G("5068"), T0 + 10);
  assert.equal(r.izin, false); assert.ok(r.sorunlar.some((x) => /paylaşım durduruldu — Patron "paylaşım başlasın" demedi/.test(x)), r.sorunlar.join(" | "));
  await kuyruguBosalt(o);
  // durdurulmuşken eski karta "Onay" basılırsa sayılmaz; kart kaydı değişmez
  o.dugme(PATRON, `vk:o:5070:${OZ("5070")}`, 77);
  await o.tur(T0 + 60);
  assert.equal((await yvOku(o.env, "yv:kartlar"))["5070"].durum, "soruldu");
  assert.ok(o.g.some((x) => x.metod === "answerCallbackQuery" && x.text === "Paylaşım durduruldu: bu kart geçersiz. Yeni kart gelecek."));
  // modeller ve kartlar SİLİNMEDİ
  assert.deepEqual(Object.keys(await yvOku(o.env, "yk:modeller")).sort(), ["5068", "5070", "5071"]); assert.deepEqual(Object.keys(await yvOku(o.env, "yv:kartlar")).sort(), ["5068", "5070"]);
  // Patron "paylaşım başlasın" dedi: dur kalkar, onayBasi = o an; 5071 beklemeye alınmış (Patron seçmedi)
  const BAS = T0 + 3600;
  await o.env.KAYIT.put("duzen:kanal", JSON.stringify({ acik: true, site: true, onayBasi: BAS, beklet: ["5071"] }));
  const eski = await venomIsKapisiYeni(o.env, G("5068"), BAS + 5);
  assert.equal(eski.izin, false); assert.ok(eski.sorunlar.some((x) => /Kamil bu yazıyı onaylamadı/.test(x)), "durdurmadan önceki onay geçersiz");
  const bekleyen = await venomIsKapisiYeni(o.env, G("5071"), BAS + 5);
  assert.ok(bekleyen.sorunlar.some((x) => /model beklemede — Patron seçmedi/.test(x)));
  await kuyruguBosalt(o);
  o.g.length = 0;
  n = await o.tur(BAS + 60);
  const kart = gidenler(o.g, PATRON.id).filter((x) => x.reply_markup && x.reply_markup.inline_keyboard.length === 4);
  assert.deepEqual(kart.map((x) => x.reply_markup), [KART("5068"), KART("5070")], "5068 ve 5070'e YENİ kart; beklemedeki 5071'e kart yok");
  assert.deepEqual(n.kartlar, { 5068: "soruldu", 5070: "soruldu", 5071: "beklemede" }); assert.equal(n.kart, "hazır");
  // eski kartın düğmesi (kilitten önce gitmiş mesaj) artık "Eski kart"; yeni karta "Onay" basılınca kapıdan geçer
  assert.ok(o.g.some((x) => x.metod === "editMessageReplyMarkup" && x.message_id === 77));
  o.dugme(PATRON, `vk:o:5068:${OZ("5068")}`);
  await o.tur(BAS + 120);
  assert.equal((await yvOku(o.env, "yv:kartlar"))["5068"].durum, "onay");
  assert.equal((await venomIsKapisiYeni(o.env, G("5068"), BAS + 130)).izin, true);
  assert.equal(o.claude.length, 0, "kilit ve kart işi yapay zekâ harcamaz");
});

test("TEMİZ BAŞLANGIÇ (Patron, 29 Aralık sabah): Patron'un yazılı emriyle çıkmış paylaşım kanaldan ve siteden kaldırılır — önce yedek, Venom'dan geçerek, SADECE kayıtlı mesajlar; emir yoksa / süresi geçtiyse / model emirde değilse silinmez; model ve yazısı durur. Seçilen modellerin kartı iki hesaba gider, birinden basılan onay yeter; onaylanan model saat beklemeden 3 dk arayla sessiz çıkar; emir yeni paylaşımı silmez", async () => {
  const o = ortam({ kv: { "duzen:kanal": KANAL_ACIK }, site: true });
  o.ozel(PATRON, `/start ${KOD}`); o.ozel(PATRON2, KOD); await o.tur(T0); o.g.length = 0;
  o.kemalOzel(PATRON, `/start ${KOD_KEMAL}`); o.kemalUyelik(PATRON); await o.kemalTur(T0); o.kG.length = 0;
  // Kamil üç model atar: 5068 albüm (2 fotoğraf), 5070 ve 5071 tek fotoğraf; Kamil onaylar; 60 dk arayla kanala ve siteye çıkar
  o.kemalAlbum(KAMIL, "Code : 5068 / Size 44-46-48-50", T0 + 10, "A1"); o.kemalAlbum(KAMIL, null, T0 + 10, "A1");
  o.kemalFoto(KAMIL, "Code : 5070 / Size 36-38-40", T0 + 12); o.kemalFoto(KAMIL, "Code : 5071 / Size 36-38", T0 + 14);
  await o.kemalTur(T0 + 60); await o.tur(T0 + 70);
  const idx0 = await yvOku(o.env, "yk:modeller");
  for (const k of ["5068", "5070", "5071"]) o.dugme(PATRON, `vk:o:${k}:${idx0[k].y}`);
  await o.tur(T0 + 100);
  for (const dk of [2, 63, 124, 126]) await o.kemalTur(T0 + dk * 60);
  const kanalda = () => o.kG.filter((x) => x.chat_id === KANAL), silmeler = () => o.kG.filter((x) => x.metod === "deleteMessage");
  const m68 = await yvOku(o.env, "yk:m:5068"), m70 = await yvOku(o.env, "yk:m:5070"), m71 = await yvOku(o.env, "yk:m:5071");
  assert.equal(m68.kanalMesaj.length, 2); assert.ok(m68.dugme.album && m68.dugme.mesaj > 0, "albümün altında düğmeli mesaj"); assert.equal(m70.dugme.mesaj, m70.kanalMesaj[0]);
  assert.deepEqual(o.siteListe().map((x) => x.kod).sort(), ["5068", "5070", "5071"]);
  assert.equal(silmeler().length, 0, "emir yokken hiçbir şey silinmez");
  const kAi = o.kClaude.length;

  // Patron: "çıkmış olanları kaldır" — paylaşım durur; emir sadece 5068 ve 5070 için (5071 emirde yok)
  const E0 = T0 + 4 * 3600, ids68 = [...m68.kanalMesaj, m68.dugme.mesaj].sort((a, b) => a - b);
  await o.env.KAYIT.put("duzen:kanal", JSON.stringify({ acik: false, site: true, dur: { zaman: E0, neden: "Patron: temiz başlangıç" }, onayBasi: E0 }));
  for (const k of [...o.siteDepo.keys()].filter((x) => x.startsWith("f/5068/"))) await o.env.KAYIT.put(`yedek:deneme:site:${k}`, "yedek"); // site dosyalarından sadece 5068'inkilerin yedeği var
  const EMIR = { is: ["paylasim_silme", "siteden_kaldirma"], kodlar: ["5068", "5070", "9999"], metin: "Patron 29.12 sabah: çıkan model paylaşımlarını sil", zaman: E0, bitis: E0 + 86400, yedek: "yedek:deneme:" };
  o.kG.length = 0;
  // geçersiz emirler: süresi geçmiş · 24 saatten uzun · yedek adı yok · iş sayılmamış → silinmez
  for (const [emir, hata] of [[{ ...EMIR, bitis: E0 + 30 }, null], [{ ...EMIR, bitis: E0 + 3 * 86400 }, null], [{ ...EMIR, is: ["siteden_kaldirma"] }, null], [{ ...EMIR, metin: "" }, null], [{ ...EMIR, yedek: "baska:ad:" }, /yedek adı yok/]]) {
    await o.env.KAYIT.put("duzen:emir", JSON.stringify(emir));
    const r = await o.kemalTur(E0 + 60);
    assert.equal(silmeler().length, 0, JSON.stringify(emir)); assert.deepEqual(o.siteListe().map((x) => x.kod).sort(), ["5068", "5070", "5071"]);
    if (hata) assert.match(r.hata, hata);
  }
  // geçerli emir — Venom'un kapısı (doğrudan): emirde olmayan model, başka mesaj, başka bot, yedeksiz silme geçmez
  await o.env.KAYIT.put("duzen:emir", JSON.stringify(EMIR));
  const sor = (ek) => venomIsKapisiYeni(o.env, { bot: "kemal", is: "paylasim_silme", kod: "5068", hedef: "t.me/volonte_official", mesajlar: ids68, ...ek }, E0 + 90);
  assert.match((await sor({ kod: "5071", mesajlar: m71.kanalMesaj })).neden, /kapalı iş \(kural 104\)/, "emirde olmayan model: olağan kapalı iş");
  assert.match((await sor({ mesajlar: [...ids68, 1] })).neden, /kayıtlı paylaşım mesajları değil — başka mesaj silinmez/);
  assert.match((await sor({ mesajlar: [] })).neden, /kayıtlı paylaşım mesajları değil/);
  assert.match((await sor({ hedef: "t.me/baska" })).neden, /hedef t\.me\/volonte_official değil/);
  assert.match((await sor({ bot: "selin" })).neden, /kanal paylaşımını sadece Kemal siler/);
  assert.match((await sor({})).neden, /yedeği alınmamış — yedeksiz silinmez \(kural 6\)/);
  assert.match((await venomIsKapisiYeni(o.env, { bot: "selin", is: "siteden_kaldirma", kod: "5068" }, E0 + 90)).neden, /model kanalda duruyor — önce kanal paylaşımı kaldırılır/);
  await kuyruguBosalt(o);
  assert.equal(silmeler().length, 0);

  // Kemal'in turu: yedek → kapı → silme → kayıt; aynı turda Selin siteden kaldırır. Paylaşım DURDURULMUŞKEN de çalışır.
  let r = await o.kemalTur(E0 + 180);
  assert.equal(r.kanal, "durduruldu (Patron)"); assert.equal(r.hata, null);
  assert.deepEqual(silmeler().map((x) => [x.chat_id, x.message_id]), [...ids68.map((x) => [KANAL, x]), [KANAL, m70.kanalMesaj[0]]], "sadece kayıtlı mesajlar: albüm + düğmeli mesaj; tek fotoğrafta tek mesaj");
  assert.equal(kanalda().filter((x) => x.metod !== "deleteMessage").length, 0, "kanala başka hiçbir şey gitmedi");
  const y68 = await yvOku(o.env, "yk:m:5068"), idx1 = await yvOku(o.env, "yk:modeller");
  assert.deepEqual([y68.son, y68.kanalMesaj, y68.dugme], [0, undefined, undefined]);
  assert.ok(y68.yazi === m68.yazi && y68.medya.length === 2 && y68.okuma, "model, fotoğrafları ve yazısı silinmedi");
  assert.deepEqual(y68.kaldirildi.map((x) => [x.son, x.kanalMesaj]), [[m68.son, ids68]]);
  assert.deepEqual([idx1["5068"].son, idx1["5068"].y, idx1["5068"].t, idx1["5068"].st, idx1["5068"].kal], [0, idx0["5068"].y, 3, undefined, undefined], "yazı durur (fotoğraf yeniden okutulmaz); siteden de kalktı");
  assert.ok(idx1["5071"].son > 0 && idx1["5071"].st > 0, "emirde olmayan modele dokunulmadı");
  assert.deepEqual([o.kv("yedek:deneme:model:5068").model.son, o.kv("yedek:deneme:model:5068").model.yazi, o.kv("yedek:deneme:model:5068").kart.durum], [m68.son, m68.yazi, "onay"], "yedek: kayıt + yazı + kart");
  assert.equal(o.kv("yedek:deneme:sitekaydi:5068").kayit.kod, "5068");
  assert.deepEqual(o.siteListe().map((x) => x.kod), ["5071"]);
  assert.equal([...o.siteDepo.keys()].filter((x) => x.startsWith("f/5068/")).length, 0, "yedeği olan site dosyaları kaldırıldı");
  assert.equal([...o.siteDepo.keys()].filter((x) => x.startsWith("f/5070/")).length, 1, "yedeği olmayan site dosyası yerinde kalır");
  const dk = await o.defter("kemal"), ds = await o.defter("selin"), dv = await o.defter("venom");
  assert.ok(dk.some((x) => /^5068 paylaşımı kanaldan silindi \(3 mesaj: albüm \+ düğmeli mesaj\); model ve yazısı kayıtta duruyor, yedeği alındı — neden: Patron'un yazılı emri: .* — kural 6, 104, 109/.test(x) && x.includes(SURUM)), dk.join("\n"));
  assert.ok(ds.some((x) => /^5068 siteden kaldırıldı \(2 dosya kaldırıldı; yedeği alındı\) — neden: Patron'un yazılı emri/.test(x)), ds.join("\n"));
  assert.ok(ds.some((x) => /^5070 siteden kaldırıldı \(0 dosya kaldırıldı, 1 dosyanın yedeği olmadığı için dosya yerinde bırakıldı; yedeği alındı\)/.test(x)));
  assert.ok(dv.some((x) => /^5068 kanal paylaşımının silinmesi kapıdan geçti \(Kemal → t\.me\/volonte_official\) — neden: Patron'un yazılı emri/.test(x)) && dv.some((x) => /^5070 siteden kaldırılması kapıdan geçti \(Selin → site\)/.test(x)), dv.join("\n"));
  assert.equal(o.kClaude.length, kAi, "kaldırma yapay zekâ harcamaz"); assert.equal(o.claude.length, 0);
  o.kG.length = 0; r = await o.kemalTur(E0 + 240);
  assert.equal(o.kG.length, 0, "ikinci turda yeniden silme yok"); assert.equal(r.sitede, 1);

  // "SEÇTİĞİM MODELLER — ONAYA GETİR": kilit kalkar, eski onaylar geçersiz; 5068 ve 5070 özel listede. Saat 23:30 (normalde saat dışı).
  const BAS = T0 + 10.5 * 3600;
  await o.env.KAYIT.put("duzen:kanal", JSON.stringify({ acik: true, site: true, onayBasi: BAS, ozel: { kodlar: ["5068", "5070"], bas: BAS, bitis: BAS + 3 * 86400, aralikSn: 180, sessiz: true } }));
  o.g.length = 0;
  await o.kemalTur(BAS + 30);
  assert.equal(kanalda().length, 0, "eski onayla çıkmaz");
  const n = await o.tur(BAS + 60);
  assert.deepEqual(n.kartlar, { 5068: "soruldu", 5070: "soruldu" });
  assert.deepEqual(o.g.filter((x) => x.metod === "sendMediaGroup").map((x) => x.chat_id), [PATRON.id, PATRON2.id], "albüm kartı tanınan iki hesaba");
  const tek = o.g.filter((x) => x.metod === "sendPhoto");
  assert.deepEqual(tek.map((x) => x.chat_id), [PATRON.id, PATRON2.id]); assert.ok(tek.every((x) => /^VF/.test(x.photo)), "kart medyası yeniden yüklenmez (dosya kimliğiyle gider)");
  assert.equal(o.kClaude.length, kAi, "dün hazırlanan yazı kullanılır: fotoğraf yeniden okutulmaz");
  const k1 = await yvOku(o.env, "yv:kartlar");
  assert.equal(k1["5068"].kime, "iki"); assert.deepEqual(Object.keys(k1["5068"].mesajlar).sort(), [String(PATRON.id), String(PATRON2.id)]);
  assert.ok((await o.defter("venom")).some((x) => /^5068 alt yazısı denetlendi, onay kartı tanınan 2 hesaba gitti \(Patron'un seçtiği model; birinden basılan onay yeter\)/.test(x)));
  // ÖBÜR hesap "Onay" basar: yeter; ilk hesaptaki kopya kapanır; sonradan basılan sayılmaz
  o.g.length = 0;
  o.dugme(PATRON2, `vk:o:5068:${idx0["5068"].y}`, k1["5068"].mesajlar[PATRON2.id]); o.dugme(YABANCI, `vk:o:5070:${idx0["5070"].y}`);
  await o.tur(BAS + 120);
  let k2 = await yvOku(o.env, "yv:kartlar");
  assert.deepEqual([k2["5068"].durum, k2["5068"].kim, k2["5070"].durum], ["onay", "Patron İki", "soruldu"]);
  assert.deepEqual(o.g.find((x) => x.metod === "editMessageReplyMarkup" && x.chat_id === PATRON.id && x.message_id === k1["5068"].mesajlar[PATRON.id]).reply_markup, SONUC("5068", "✅ Onaylandı — sırada (öbür hesaptan)"));
  o.dugme(PATRON, `vk:x:5068:${idx0["5068"].y}`, k1["5068"].mesajlar[PATRON.id]); o.dugme(PATRON, `vk:o:5070:${idx0["5070"].y}`, k1["5070"].mesajlar[PATRON.id]);
  await o.tur(BAS + 150);
  k2 = await yvOku(o.env, "yv:kartlar");
  assert.deepEqual([k2["5068"].durum, k2["5070"].durum, k2["5070"].kim], ["onay", "onay", "Patron"]);
  // Kemal: 23:33 — saat / günlük sayı / 60 dk aranmaz; hemen, sessiz, 3 dk arayla. Emir hâlâ süresi içinde ama YENİ paylaşımı silmez.
  o.kG.length = 0;
  r = await o.kemalTur(BAS + 180);
  assert.equal(r.kanal, "açık"); assert.equal(r.ozel, 1, "özel listeden çıkmayı bekleyen 1 model kaldı");
  assert.deepEqual(kanalda().filter((x) => /^send/.test(x.metod)).map((x) => [x.metod, x.disable_notification]), [["sendMediaGroup", true], ["sendMessage", true]]);
  await o.kemalTur(BAS + 240);
  assert.equal(kanalda().filter((x) => x.metod === "sendPhoto").length, 0, "3 dakika dolmadan ikincisi yok");
  await o.kemalTur(BAS + 180 + 185); await o.kemalTur(BAS + 180 + 250);
  assert.deepEqual(kanalda().filter((x) => x.metod === "sendPhoto").map((x) => [x.caption, x.disable_notification]), [[m70.yazi, true]]);
  assert.equal(silmeler().length, 0, "emir sadece kendisinden ÖNCEKİ paylaşımı kapsar");
  assert.deepEqual((await yvOku(o.env, "yk:durum")).paylasimlar.filter((p) => p.ozel).map((p) => p.kod), ["5068", "5070"]);
  assert.deepEqual(o.siteListe().map((x) => x.kod).sort(), ["5068", "5070", "5071"], "yeniden çıkan model siteye yeniden girer");
  assert.ok((await o.defter("kemal")).some((x) => /^5068 kanala paylaşıldı \(t\.me\/volonte_official, 2 medya, Patron'un seçtiği model: hemen, sessiz\)/.test(x)));
  // Listede OLMAYAN model: kartı sadece fotoğraf grubunun sahibi hesaba gider; onaylansa da saat dışında çıkmaz (kural 116 aynen)
  o.kemalFoto(KAMIL, "Code : 5072 / Size 36-38", BAS + 600); o.kemalFoto(KAMIL, "Code : 5073 / Size 38-40", BAS + 602);
  await o.env.KAYIT.put("duzen:kanal", JSON.stringify({ acik: true, site: true, onayBasi: BAS, ozel: { kodlar: ["5068", "5070"], bas: BAS, bitis: BAS + 3 * 86400, aralikSn: 180, sessiz: true }, kart: { patron: ["5073"] } }));
  await o.kemalTur(BAS + 660); o.g.length = 0; o.kG.length = 0;
  await o.tur(BAS + 700);
  const idx2 = await yvOku(o.env, "yk:modeller"), k3 = await yvOku(o.env, "yv:kartlar");
  assert.deepEqual(o.g.filter((x) => x.metod === "sendPhoto").map((x) => [x.chat_id, x.reply_markup.inline_keyboard[3][0].callback_data.split(":")[2]]), [[PATRON.id, "5072"], [PATRON2.id, "5073"]], "olağan kart mağaza hesabına; \"kartını bana getir\" denen model sadece Patron'un hesabına");
  assert.deepEqual([k3["5072"].kime, k3["5072"].mesajlar, k3["5073"].kime, Object.keys(k3["5073"].mesajlar)], [undefined, undefined, "patron", [String(PATRON2.id)]]);
  o.dugme(PATRON2, `vk:o:5072:${idx2["5072"].y}`); o.dugme(PATRON, `vk:o:5073:${idx2["5073"].y}`); await o.tur(BAS + 720);
  assert.deepEqual([(await yvOku(o.env, "yv:kartlar"))["5072"].durum, (await yvOku(o.env, "yv:kartlar"))["5073"].durum], ["soruldu", "soruldu"], "kartı almayan hesabın bastığı sayılmaz");
  o.dugme(PATRON, `vk:o:5072:${idx2["5072"].y}`); o.dugme(PATRON2, `vk:o:5073:${idx2["5073"].y}`); await o.tur(BAS + 740);
  for (const sn of [760, 1000, 1300]) await o.kemalTur(BAS + sn);
  assert.equal(kanalda().filter((x) => /^send/.test(x.metod)).length, 0, "listede olmayan model gece çıkmaz");
  await o.kemalTur(BAS + 10 * 3600); // ertesi sabah 09:30
  assert.equal(kanalda().filter((x) => x.metod === "sendPhoto").length, 1); assert.equal(kanalda().find((x) => x.metod === "sendPhoto").disable_notification, undefined);
  assert.equal(o.claude.length, 0, "Venom'un bu işleri yapay zekâ harcamaz");
});

test("PELİN AKIŞI UÇTAN UCA (Patron, 29 Aralık sabah): askı fotoğrafı → Nora'nın 2 senaryosu + maliyet kartı Venom'la Patron'a → onay → üretim → önizleme Venom'la Patron'a → onay → Kemal çekimi kaynak yapar → kanal ve site. Onaysız üretim yok; kartı sadece Patron'un kendi hesabı alır ve basar; önizleme onayı paylaşım onayıdır (ikinci kart gitmez); beklemedeki model sadece onaylı çekimle çıkar", async () => {
  const YUZ = "aaaa1111bbbb2222cccc3333dddd4444", JPEG = (n) => { const u = new Uint8Array(n); u.set([255, 216, 255, 224]); return u.buffer; };
  const o = ortam({ kv: { "duzen:kanal": { acik: true, site: true, beklet: ["6403"] }, "venom:pelinSecim": { yuzler: { buyuk: { ad: "büyük", url: `https://x/medya/${YUZ}` } } }, "yp:ayar": { deneme: { kod: "6403", tavan: 3 } } }, site: true });
  await o.env.KAYIT.put(`pelinmedya:${YUZ}`, JPEG(5000));
  o.ozel(PATRON, `/start ${KOD}`); o.ozel(PATRON2, KOD); await o.tur(T0); o.g.length = 0;
  o.kemalOzel(PATRON, `/start ${KOD_KEMAL}`); o.kemalUyelik(PATRON); await o.kemalTur(T0); o.kG.length = 0; // fotoğraf grubunun sahibi: PATRON (mağaza hesabı)
  o.kemalFoto(KAMIL, "Code : 6403 / Size 44-46-48-50", T0 + 10); await o.kemalTur(T0 + 60); await o.tur(T0 + 70);
  const kartlar = () => o.g.filter((x) => JSON.stringify(x.reply_markup || {}).includes("\"vk:"));
  assert.equal(kartlar().length, 0, "beklemedeki modelin kartı gitti");
  // taklit fal.ai (ücretli istek = POST)
  const fal = { post: [], bitti: new Set() };
  const getir = async (url, istek = {}) => {
    const u = String(url);
    if (u.startsWith("https://queue.fal.run/") && istek.method === "POST") { fal.post.push(u.slice(22)); const no = fal.post.length; return Response.json({ request_id: `r${no}`, status_url: `https://queue.fal.run/x/requests/r${no}/status`, response_url: `https://queue.fal.run/x/requests/r${no}` }); }
    let m = /^https:\/\/queue\.fal\.run\/x\/requests\/r(\d+)\/status$/.exec(u);
    if (m) return Response.json({ status: fal.bitti.has(Number(m[1])) ? "COMPLETED" : "IN_PROGRESS" });
    m = /^https:\/\/queue\.fal\.run\/x\/requests\/r(\d+)$/.exec(u);
    if (m) return Response.json(/veo/.test(fal.post[m[1] - 1]) ? { video: { url: `https://v3.fal.media/files/v${m[1]}.mp4` } } : { images: [{ url: `https://v3.fal.media/files/f${m[1]}.jpg` }] });
    if (u.startsWith("https://v3.fal.media/files/")) return new Response(JPEG(3000 + fal.post.length));
    return new Response("beklenmeyen", { status: 500 });
  };
  const pEnv = { DUZEN: "yeni", BOT_ADI: "pelin", KAYIT: o.env.KAYIT, STOK: o.env.STOK, FAL_KEY: "fal-gizli-anahtar-123456" };
  const pelin = (t) => pelinIsleri(pEnv, t, { getir, baglanti: { manken: { buyuk: { hazir: true }, kucuk: { hazir: false } }, fal: { fiyatlar: null } } });
  const ur = async () => (await yvOku(o.env, "yp:uretim"))["6403"], on = async () => ((await yvOku(o.env, "yp:onaylar")) || {})["6403"] || {};
  // 1) askı fotoğrafları Venom'a gelir (mağaza hesabından); üçü tamamlanınca Pelin kartı hazırlar — ÜRETİM YOK
  o.dosya.bayt = [...new Uint8Array(JPEG(1500))];
  for (const a of ["ön", "arka", "detay"]) o.ozelFoto(PATRON, `6403 ${a}`);
  await o.tur(T0 + 80); o.g.length = 0;
  await pelin(T0 + 90);
  assert.deepEqual([(await ur()).durum, fal.post.length, (await ur()).kart.deneme], ["kart", 0, true]);
  // 2) Venom kartı Patron'un KENDİ hesabına götürür (mağaza hesabına değil): 2 senaryo + maliyet, üç düğme
  await o.tur(T0 + 100);
  const pk = o.g.filter((x) => x.metod === "sendMessage" && /^🎬 PELİN — ÜRETİM KARTI/.test(x.text));
  assert.deepEqual(pk.map((x) => x.chat_id), [PATRON2.id]); assert.match(pk[0].text, /model 6403 \(DENEME\)[\s\S]*1\) Butik salon[\s\S]*2\) Açık teras[\s\S]*Toplam: en fazla 1,35 \$ \(üst sınır 3,00 \$\)/);
  const oz = (await ur()).kart.ozet;
  assert.deepEqual(pk[0].reply_markup.inline_keyboard.map((sr) => sr.map((b) => b.callback_data)), [[`vp:1:6403:${oz}`, `vp:2:6403:${oz}`], [`vp:x:6403:${oz}`]]);
  assert.equal((await on()).kart.durum, "soruldu"); assert.equal(o.kv("yp:onaylar")["6403"].kart.durum, "soruldu", "Claude Code'un okuduğu kopya");
  assert.ok((await o.defter()).some((x) => x.startsWith("6403: Pelin'in üretim kartı (Nora'nın 2 senaryosu + maliyet) Patron'a gitti (en fazla 1,35 $)")));
  await o.tur(T0 + 110); await pelin(T0 + 115);
  assert.equal(o.g.filter((x) => /PELİN — ÜRETİM KARTI/.test(x.text || "")).length, 1, "kart iki kez gitti"); assert.equal(fal.post.length, 0, "onay yokken üretildi");
  // 3) kartı almayan hesap (mağaza), yabancı, eski özet ve geçersiz karar sayılmaz
  o.dugme(PATRON, `vp:1:6403:${oz}`); o.dugme(YABANCI, `vp:1:6403:${oz}`); o.dugme(PATRON2, "vp:1:6403:aaaaaaaaaaaa"); o.dugme(PATRON2, `vp:d:6403:${oz}`);
  await o.tur(T0 + 120); await pelin(T0 + 125);
  assert.deepEqual([(await on()).kart.durum, fal.post.length], ["soruldu", 0]);
  // 4) Patron 2. senaryoyu seçer → Pelin üretir (4 istek: ön, yan, arka, video); önizleme hazır olur
  o.g.length = 0; o.dugme(PATRON2, `vp:2:6403:${oz}`); await o.tur(T0 + 130);
  assert.deepEqual([(await on()).kart.durum, (await on()).kart.senaryo], ["onay", 2]);
  assert.ok(o.g.some((x) => x.metod === "editMessageReplyMarkup" && x.reply_markup.inline_keyboard[0][0].text === "✅ 2. senaryo onaylandı — üretim başlıyor"));
  assert.ok((await o.defter()).some((x) => x.startsWith("6403: Patron Pelin'in kartına bastı — 2. senaryo onaylandı — üretim başlıyor (en fazla 1,35 $)")));
  o.dugme(PATRON2, `vp:1:6403:${oz}`); await o.tur(T0 + 135); assert.equal((await on()).kart.senaryo, 2, "ikinci basış kararı değiştirdi");
  let t = T0 + 140;
  for (let i = 1; i <= 4; i++) { await pelin(t += 60); fal.bitti.add(i); if (i === 2) fal.bitti.add(3); }
  await pelin(t += 60); await pelin(t += 60);
  assert.deepEqual([(await ur()).durum, fal.post.length, (await ur()).harcanan], ["onizleme", 4, 1.35]);
  // 5) Venom önizlemeyi Patron'un hesabına götürür: 3 fotoğraf + video dosya olarak, altında kanala çıkacak yazı ve iki düğme
  o.g.length = 0; await o.tur(t += 30);
  const alb = o.g.filter((x) => x.metod === "sendMediaGroup");
  assert.deepEqual(alb.map((x) => [x.chat_id, x.media.map((m) => m.type).join(",")]), [[PATRON2.id, "photo,photo,photo,video"]]); assert.equal(alb[0].f0, "dosya:3001");
  const pv = o.g.filter((x) => x.metod === "sendMessage" && /^🎬 PELİN — ÖNİZLEME/.test(x.text));
  const m0 = await yvOku(o.env, "yk:m:6403"), idx0 = await yvOku(o.env, "yk:modeller");
  assert.equal(pv.length, 1); assert.ok(pv[0].text.includes(`Onaylarsanız kanala ve siteye bu çekimle ve şu yazıyla çıkar:\n\n${m0.yazi}`)); assert.match(pv[0].text, /3 fotoğraf \+ 1 video · harcanan en fazla 1,35 \$/);
  const oz2 = (await ur()).onizleme.ozet;
  assert.deepEqual(pv[0].reply_markup.inline_keyboard[0].map((b) => [b.text, b.callback_data]), [["✅ Onayla — kanala ve siteye", `vo:o:6403:${oz2}`], ["❌ Reddet", `vo:x:6403:${oz2}`]]);
  assert.deepEqual([(await on()).onizleme.durum, (await on()).onizleme.yazi], ["soruldu", idx0["6403"].y]);
  // onay gelmeden: Kemal çekimi almaz, kanala bir şey çıkmaz
  await o.kemalTur(t += 30); await o.tur(t += 30);
  assert.equal(o.kG.filter((x) => x.metod === "sendMediaGroup").length, 0); assert.equal((await yvOku(o.env, "yk:modeller"))["6403"].pl, undefined);
  // 6) Patron önizlemeyi onaylar → Pelin "onaylı" der → Kemal çekimi fotoğraf grubuna yükler ve modelin fotoğraflarını onunla değiştirir
  o.dugme(PATRON, `vo:o:6403:${oz2}`); await o.tur(t += 30); assert.equal((await on()).onizleme.durum, "soruldu", "kartı almayan hesap onayladı");
  o.dugme(PATRON2, `vo:o:6403:${oz2}`); await o.tur(t += 30); assert.equal((await on()).onizleme.durum, "onay");
  await o.kemalTur(t += 30); assert.equal((await yvOku(o.env, "yk:modeller"))["6403"].pl, undefined, "Pelin'in kaydı onaylı demeden alındı");
  await pelin(t += 30); assert.equal((await ur()).durum, "onayli");
  o.kG.length = 0; await o.kemalTur(t += 30);
  const yuk = o.kG.filter((x) => x.metod === "sendMediaGroup" && x.chat_id === GRUP);
  assert.equal(yuk.length, 1); assert.deepEqual([yuk[0].media.map((m) => m.type).join(","), yuk[0].media[0].caption, yuk[0].f3], ["photo,photo,photo,video", "6403 — Pelin'in onaylı çekimi (kanala ve siteye bu çıkar)", "dosya:3004"]);
  const m1 = await yvOku(o.env, "yk:m:6403"), idx1 = await yvOku(o.env, "yk:modeller");
  assert.deepEqual([m1.medya.map((x) => x[0]).join(""), m1.medyaAsil.length, m1.yazi === m0.yazi, idx1["6403"].pl, idx1["6403"].y === idx0["6403"].y], ["fffv", 1, true, `6403:${oz2}`, true]);
  assert.ok((await o.defter("kemal")).some((x) => x.startsWith("6403: Pelin'in Patron onaylı çekimi kaynak oldu (4 medya gruba yüklendi; eski fotoğraflar kayıtta duruyor, yazı aynı)")));
  // 7) Venom: önizleme onayı paylaşım onayıdır — mağazaya / Patron'a ikinci kart gitmez; Kemal kanala ve siteye çıkarır (beklemede olduğu halde)
  o.g.length = 0; o.kG.length = 0;
  for (let i = 0; i < 4; i++) { await o.kemalTur(t += 60); await o.tur(t += 10); }
  assert.equal(kartlar().length, 0, "önizleme onayından sonra ikinci kart gitti");
  assert.ok((await o.defter()).some((x) => x.startsWith("6403: Patron'un Pelin önizlemesindeki onayı paylaşım onayı sayıldı")));
  const kanalda = o.kG.filter((x) => x.chat_id === KANAL && x.metod === "sendMediaGroup");
  assert.equal(kanalda.length, 1); assert.deepEqual(kanalda[0].media.map((m) => m.type), ["photo", "photo", "photo", "video"]); assert.ok(kanalda[0].media.every((m) => /^K[FV]\d+$/.test(m.media)), "kanala Pelin çekimi dışında medya gitti");
  const idx2 = await yvOku(o.env, "yk:modeller");
  assert.ok(idx2["6403"].son > 0); assert.equal(o.siteListe().some((x) => x.kod === "6403"), true);
  assert.ok((await o.defter()).some((x) => x.startsWith("6403 kanal paylaşımı kapıdan geçti (Kemal → t.me/volonte_official) — neden: Patron Pelin'in önizlemesini onayladı (kaynak: Pelin'in onaylı çekimi)")));
  assert.equal((await yvOku(o.env, "yv:kartlar"))["6403"].pelin, `6403:${oz2}`);
  assert.equal(fal.post.length, 4, "akış boyunca fazladan üretim isteği gitti");
});

test("STOK KARTI DÖKÜMÜ (Patron, 29 Aralık akşam): istek başına TEK kısa mesaj; sayılar Sami'nin kaydından; yapay zekâ yok; Sami'nin dökümü yoksa beklenir", async () => {
  const o = ortam();
  await o.kur();
  const SON = CANLI_BASI + 5700, urunler = [{ kod: "600", ad: "600 M", adet: 96 }, { kod: "5079", ad: "5079 CELAL", adet: 20, tedarikci: "CELAL" }, { kod: "5068", ad: "5068 CELAL", adet: 0, tedarikci: "CELAL" }, { kod: "6431", ad: "6431", adet: 12 }];
  const l = stokListesi({ magaza: "VOLONTE", kopru: { son: SON, degisim: SON, adet: 4 }, urunler }, SON + 120, null);
  const haber = () => gidenler(o.g, PATRON.id).map((m) => m.text).filter((x) => /^Stok kartı dökümü/.test(x));
  // istek yokken mesaj yok
  await o.env.KAYIT.put(STOK_KAYDI, JSON.stringify(l)); await o.tur(SON + 200);
  assert.deepEqual(haber(), []);
  // Sami'nin kaydında döküm yoksa (eski kayıt) beklenir
  const { kart, firmalar, ...eskiKayit } = l;
  await o.env.KAYIT.put(STOK_KAYDI, JSON.stringify(eskiKayit));
  await o.env.KAYIT.put(DOKUM_ISTEK, JSON.stringify({ kimlik: "d1", foto: { hazir: 1, arsiv: 0, pelin: 1, bende: 0, yok: 1 }, stoktaYok: 2 }));
  await o.tur(SON + 300); assert.deepEqual(haber(), []);
  // döküm hazır: tek mesaj
  await o.env.KAYIT.put(STOK_KAYDI, JSON.stringify(l)); await o.tur(SON + 400);
  assert.equal(haber().length, 1);
  assert.deepEqual(haber()[0].split("\n"), [
    "Stok kartı dökümü — VOLONTE (Sami, salt-okunur). Veri: 29.12.2026 18:28.",
    "Kart: 4 — 3 tanesinde mal var (128 adet), 1 sıfır, 0 eksi.",
    "Firmalar (kart adının sonundaki ek, kayıttaki yazılışıyla; malı olanlar):",
    "• M: 1 kart, 1 model, 96 adet", "• CELAL: 2 kart, 1 model, 20 adet", "• firması belli değil (eki yok): 1 kart, 1 model, 12 adet",
    "Fotoğraf: 1 model hazır, 2 değil (arşivde iyi fotoğrafı var, onayını bekliyor 0 · Pelin yenileyecek 1 · sende 0 · fotoğrafı yok 1). Listelerindeki 2 kod stokta yok.",
    "Toplamlar tutuyor.", "Ayrıntı gizli resimli listede.",
  ]);
  assert.equal(o.claude.length, 0);
  assert.ok((await o.defter()).some((x) => x.startsWith("Stok kartı dökümü Patron'a yazıldı (4 kart, 3 model, 128 adet)") && /kural 110/.test(x)));
  assert.equal(JSON.parse(await o.env.KAYIT.get(DOKUM_ISTEK)).gonderildi, SON + 400, "gönderildiği istek kaydına işlenir (oturumdan doğrulanabilsin)");
  // aynı istek ikinci kez yazılmaz; yeni istek (yeni kimlik) yeni tek mesaj
  await o.tur(SON + 500); await o.tur(SON + 900); assert.equal(haber().length, 1);
  await o.env.KAYIT.put(DOKUM_ISTEK, JSON.stringify({ kimlik: "d2", foto: { hazir: 1, arsiv: 0, pelin: 0, bende: 0, yok: 1 } }));
  await o.tur(SON + 1000); assert.equal(haber().length, 2); assert.match(haber()[1], /FARK VAR: fotoğraf sayımı 2 model üzerinden yapıldı, stokta şimdi 3 model var\./);
  await o.tur(SON + 1100); assert.equal(haber().length, 2);
});

test("MAĞAZA KÖPRÜSÜ HABERLERİ (Patron, 29 Aralık akşam): ilk canlı veride TEK mesaj (yapay zekâsız); mağaza açıkken 2 saat veri yoksa günde en fazla bir kez haber", async () => {
  const o = ortam();
  await o.kur();
  const VERI = Date.UTC(2026, 11, 18, 11, 58) / 1000, urunler = [{ kod: "600", ad: "600 M", adet: 96 }, { kod: "5079", ad: "5079 CELAL", adet: 20, tedarikci: "CELAL" }, { kod: "6431", ad: "6431", adet: 12 }];
  const kayit = async (son, okundu) => o.env.KAYIT.put(STOK_KAYDI, JSON.stringify(stokListesi({ magaza: "VOLONTE", kopru: { son, degisim: son, adet: 3 }, urunler }, okundu, null)));
  const haber = () => gidenler(o.g, PATRON.id).map((m) => m.text).filter((x) => /Canlı stok|Mağaza bilgisayarı/.test(x));
  // 1) eski veri (18.12): mesaj yok — ilk gün "veri gelmiyor" haberi de yazılmaz
  await kayit(VERI, CANLI_BASI + 60); await o.tur(CANLI_BASI + 120);
  assert.deepEqual(haber(), []);
  // 2) ilk canlı veri: Sami okudu → tek mesaj, sayılar kayıttan, yapay zekâ çağrısı yok
  const CANLI = CANLI_BASI + 600; // 29.12.2026 17:03
  await kayit(CANLI, CANLI + 5); await o.tur(CANLI + 60);
  assert.deepEqual(haber(), [], "Sami'nin okuması gönderimden hemen sonraysa (ilk eşitleme bitmemiş olabilir) beklenir");
  await kayit(CANLI, CANLI + 240); await o.tur(CANLI + 300);
  assert.deepEqual(haber(), ["Canlı stok geldi: 29.12.2026 17:03, 3 model, 128 adet"]);
  assert.equal(o.claude.length, 0);
  assert.ok((await o.defter()).some((x) => x.startsWith("İlk canlı stok Patron'a yazıldı (29.12.2026 17:03, 3 model, 128 adet)") && /kural 110/.test(x)));
  await o.tur(CANLI + 400); await kayit(CANLI + 900, CANLI + 1000); await o.tur(CANLI + 1100);
  assert.equal(haber().length, 1, "canlı stok mesajı bir kez yazılır");
  // 3) ertesi gün (çarşamba) bilgisayar açılmadı: 09:00'dan 2 saat sonra TEK haber; aynı gün ikinci kez yazılmaz
  const g30 = Date.UTC(2026, 11, 30, 0, 0) / 1000 - 3 * 3600; // 30.12 00:00 İstanbul
  await o.tur(g30 + 10.5 * 3600); assert.equal(haber().length, 1, "2 saat dolmadan haber yok");
  await o.tur(g30 + 11.2 * 3600);
  assert.equal(haber().length, 2); assert.match(haber()[1], /^Mağaza bilgisayarından 2 saattir stok verisi gelmiyor\. Son geçerli veri: 29\.12\.2026 17:18\. Bilgisayar kapalı ya da uykuda olabilir/);
  await o.tur(g30 + 15 * 3600); await o.tur(g30 + 19 * 3600);
  assert.equal(haber().length, 2, "günde en fazla bir kez");
  // 4) veri gelmeye devam ederse haber yok; hafta sonu izlenmez
  const g31 = g30 + 86400; await kayit(g31 + 11 * 3600, g31 + 11 * 3600 + 60); await o.tur(g31 + 12 * 3600);
  assert.equal(haber().length, 2);
  const cts = g30 + 3 * 86400; await o.tur(cts + 14 * 3600); // 2 Ocak cumartesi
  assert.equal(haber().length, 2, "hafta sonu sessizlik sayılmaz");
  // 5) kapı gönderimi reddediyorsa (bozuk / yarım veri) sebep aynı tek mesajda söylenir
  const pzt = g30 + 5 * 86400; // 4 Ocak pazartesi
  await o.env.KAYIT.put(KAPI_KV, JSON.stringify({ red: { "anahtar yanlış": { n: 40, son: pzt + 11 * 3600 }, "çok fazla kart siliniyor": { n: 6, son: pzt + 11.4 * 3600 } } }));
  await o.tur(pzt + 11.5 * 3600);
  assert.equal(haber().length, 3); assert.match(haber()[2], /^Mağaza bilgisayarı stok gönderiyor ama kayda alınmıyor: çok fazla kart siliniyor\. Eski kayıt duruyor, üstüne yazılmadı\./);
  assert.ok(o.g.filter((m) => m.metod === "sendMessage").every((m) => m.chat_id === PATRON.id), "haber Patron'dan başkasına gitmez");
});

test("FİRMA RAPORU (Patron, 29 Aralık akşam): firma alanlı ilk yeni veri gelince kendiliğinden — özet + her firmaya ayrı mesaj; istek başına BİR kez; hazır değilse gitmez, süre dolunca sebebi tek satır; Patron sorunca kayıttan aynen", async () => {
  const o = ortam();
  await o.kur();
  const T = "\t", SON = CANLI_BASI + 9000;
  const u = (kod, ad, adet, alan) => ({ kod, ad, adet, ozel: alan === undefined ? null : [adet, ...(alan ? [`K1=${alan}`] : [])].join(T) });
  const tam = [u("5161", "5161 QUX", 48, "QUX"), u("5162", "5162 QUX", 24, "QUX INDIRIM"), u("3001", "3001 Z 20", 10, "ZEDA 20"), u("3002", "3002 Z", 7, "ZEDA"), u("3003", "3003 Z", 0, "ZEDA"), u("3004", "3004 Z", 3, "ZEDA"), u("6401", "ELBISE", 30, ""), u("7001", "7001 W", 0, "WIM")];
  const kayit = (urunler, son) => stokListesi({ magaza: "VOLONTE", kopru: { son, degisim: son, adet: urunler.length }, urunler }, son + 60, null);
  const giden = () => gidenler(o.g, PATRON.id).map((m) => m.text).filter((x) => /^(FİRMA RAPORU|QUX\n|ZEDA\n|FİRMASI YAZMIYOR\n|Firma raporu henüz)/.test(x));
  // istek yokken hiçbir şey gitmez
  await o.env.KAYIT.put(STOK_KAYDI, JSON.stringify(kayit(tam, SON))); await o.tur(SON + 100);
  assert.deepEqual(giden(), []);
  // istek var ama veri istekten ESKİ: beklenir
  await o.env.KAYIT.put(FIRMA_ISTEK, JSON.stringify({ kimlik: "f1", zaman: SON + 150, sonSaat: SON + 2000 }));
  await o.tur(SON + 200); assert.deepEqual(giden(), []);
  // yeni veri geldi ama köprü eski sürümde (özel alan yok): gitmez
  await o.env.KAYIT.put(STOK_KAYDI, JSON.stringify(kayit(tam.map((x) => ({ ...x, ozel: null })), SON + 300))); await o.tur(SON + 400);
  assert.deepEqual(giden(), []);
  // süre doldu: sebebi TEK satır, bir kez
  await o.tur(SON + 2100); await o.tur(SON + 2200);
  assert.deepEqual(giden(), ["Firma raporu henüz gönderilemedi: köprü kartların firma alanını henüz göndermedi (eski sürüm çalışıyor). Veri gelince kendiliğinden gönderirim."]);
  assert.ok(JSON.parse(await o.env.KAYIT.get(FIRMA_ISTEK)).gecikme);
  // firma alanlı tam veri geldi: özet + 2 firma + firması yazmayanlar = 4 mesaj, sırayla
  const l = kayit(tam, SON + 2400);
  await o.env.KAYIT.put(STOK_KAYDI, JSON.stringify(l)); await o.tur(SON + 2500);
  assert.deepEqual(giden().slice(1), [
    `FİRMA RAPORU — ${tarihSaat(SON + 2400)}\nQUX: 2 model, 72 adet\nZEDA: 3 model, 20 adet\nFİRMASI YAZMIYOR: 1 model, 30 adet\nTOPLAM: 6 model, 122 adet`,
    "QUX\n2 model, toplam 72 adet\n5161 → 48 adet\n5162 → 24 adet",
    "ZEDA\n3 model, toplam 20 adet\n3001 → 10 adet\n3002 → 7 adet\n3004 → 3 adet",
    "FİRMASI YAZMIYOR\n1 model, toplam 30 adet\n6401 → 30 adet",
  ]);
  const makbuz = JSON.parse(await o.env.KAYIT.get(FIRMA_ISTEK));
  assert.equal(makbuz.gonderildi, SON + 2500); assert.equal(makbuz.mesaj, 4);
  assert.equal(o.claude.length, 0, "yapay zekâ çağrısı yok");
  assert.ok((await o.defter()).some((x) => x.startsWith("Firma firma stok raporu Patron'a yazıldı (2 firma, 6 model, 122 adet; 4 mesaj)")));
  // aynı istek: ertesi turlarda ve yeni veride yeniden GİTMEZ (her gün kendiliğinden gelmez)
  await o.env.KAYIT.put(STOK_KAYDI, JSON.stringify(kayit(tam.map((x) => (x.kod === "5161" ? u("5161", "5161 QUX", 40, "QUX") : x)), SON + 4000)));
  await o.tur(SON + 4100); await o.tur(SON + 90000);
  assert.equal(giden().length, 5);
  // Patron sorunca: o anki stoktan, aynı biçimde
  o.ozel(PATRON, "Qux raporu"); await o.tur(SON + 90100);
  assert.equal(giden()[5], "QUX\n2 model, toplam 64 adet\n5161 → 40 adet\n5162 → 24 adet");
  o.ozel(PATRON, "firma raporu"); await o.tur(SON + 90200);
  assert.deepEqual(giden().slice(6).map((x) => x.split("\n")[0]), [`FİRMA RAPORU — ${tarihSaat(SON + 4000)}`, "QUX", "ZEDA", "FİRMASI YAZMIYOR"]);
  assert.equal(o.claude.length, 0);
});
