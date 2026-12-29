// YENİ KEMAL testleri (28 Aralık 2026, Patron — kitap kural 101–117): @VolonteRoseKemalBot.
// Telegram taklit edilir (getUpdates kuyruğu + gönderim kaydı); ortak depo GERÇEK StokDO'dur (bellekte). Gerçek saat kullanılmaz (ders 36).
import test from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { createHash } from "node:crypto";
import { DatabaseSync } from "node:sqlite";
import { StokDO } from "./stok.js";
import { kitapSurumu, kuralSayisi, kitapBellegiSil } from "./kitap.js";
import { _durOnbellekSifirla } from "./durdurma.js";
import { yeniKemalZamanli, ykOku, ykYaz, tg } from "./kemal-yeni.js";
import { yaziOzeti, htmlDuz, ozelModu, kartHedefi, bugunNormal } from "./kanal-yazi.js";
import { emirGecerli, emirKapsar, emirYedek } from "./yeni-duzen.js";
import worker from "./worker.js";

const kitap = readFileSync(new URL("../KURALLAR-PATRON.md", import.meta.url), "utf8");
const dersler = readFileSync(new URL("../DERSLER.md", import.meta.url), "utf8");
const T0 = Date.UTC(2026, 11, 29, 8, 0) / 1000; // 29 Aralık 2026 11:00 İstanbul
const BOT = 7001, GRUP = -1002001, KANAL = -1003001, ESKI_KANAL = -1009999;
const PATRON = { id: 501, first_name: "Patron" }, PATRON2 = { id: 502, first_name: "Patron", last_name: "İki" }, KAMIL = { id: 601, first_name: "Kamil" }, YABANCI = { id: 901, first_name: "Biri" };
const KOD = "4821773596";
const ozet = (s) => createHash("sha256").update(s).digest("hex");
const IMZA = "<b>VOLONTE ROSE</b> · <i>Live your life</i>\nLaleli, Istanbul · Wholesale · En gros";
// Cümlesiz kalıp (kutu + imza): 29 Aralık'tan beri kanala ÇIKMAZ (cümlesiz paylaşım yok); sadece Patron'a özelden gösterilen denemede kalır.
const CUMLESIZ_3701 = `<blockquote><b>Nº 3701</b>\nBlack &amp; Red · Noir &amp; Rouge\n38 – 44</blockquote>\n\n${IMZA}`;
const CUMLESIZ_5068 = `<blockquote><b>Nº 5068</b>\n44 – 46 – 48 – 50</blockquote>\n\n${IMZA}`;
const DUGME = (kod, sayfa = false) => ({ inline_keyboard: [
  [{ text: `🛒 Order ${kod} · WhatsApp`, url: `https://wa.me/905362390091?text=Hello%2C%20I%20want%20to%20order%20model%20${kod}` }],
  [{ text: "💬 Price", url: `https://wa.me/905362390091?text=Hello%2C%20what%20is%20the%20price%20of%20model%20${kod}%3F` }, { text: "🌐 Website", url: sayfa ? `https://www.wearvolonte.com/#model/${kod}` : "https://wearvolonte.com" }],
  [{ text: "📢 WhatsApp Channel", url: "https://whatsapp.com/channel/0029VbDEqne3mFY4XGJsvC0b" }],
] });
const DUGME_ADLARI = (kod) => `🛒 Order ${kod} · WhatsApp · 💬 Price · 🌐 Website · 📢 WhatsApp Channel`;
const ORNEK = "Örnek: Code : 5068 / Size 44-46-48-50";

const AI_CEVAP = (o) => ({ id: "msg_1", type: "message", role: "assistant", model: "claude-opus-5-5", content: [{ type: "text", text: typeof o === "string" ? o : JSON.stringify(o) }], stop_reason: "end_turn", usage: { input_tokens: 1500, output_tokens: 400 } });
// Beynin okuması (yeni paylaşım tasarımı): boy karesi, parça, renk, detay ve ÜÇ vurucu cümle seçeneği
const CUMLE = { en: "Ivory walks in. Heads turn.", fr: "L'ivoire entre. Les regards suivent." };
const CUMLE2 = { en: "Gold buttons. Zero doubts.", fr: "Boutons dorés. Aucun doute." }, CUMLE3 = { en: "She came to be seen.", fr: "Elle est venue pour briller." };
const GORDU = { emin: true, neden: "", ilk: 1, parca: "Blazer Set", renkler: [{ en: "ivory", fr: "ivoire" }], detay: "gold buttons", secenekler: [CUMLE, CUMLE2, CUMLE3], secim: 1 };
const KUTU = (kod, beden, renk = "Ivory · Ivoire", parca = "Blazer Set") => `<blockquote><b>Nº ${kod}</b>${parca ? ` · ${parca}` : ""}${renk ? `\n${renk}` : ""}\n${beden.split(" / ").map((x) => x.split("-").join(" – ")).join("\n")}</blockquote>`;
// Beyin "kendiliğinden" modunda (ortam({ ai }) verilmediyse) her çağrıda sıradaki cümleyi verir: ilk model CUMLE, sonrakiler HAVUZ'dan (cümle tekrar etmez).
const HAVUZ = [CUMLE, { en: "Quiet power, sharp lines.", fr: "Force tranquille, lignes nettes." }, { en: "Made for long evenings.", fr: "Faite pour les longues soirées." }, { en: "Your entrance, rewritten.", fr: "Votre entrée, réécrite." },
  { en: "Soft step, strong look.", fr: "Pas léger, allure forte." }, { en: "Monday never saw it coming.", fr: "Lundi ne s'y attendait pas." }, { en: "Dinner plans just got serious.", fr: "Le dîner devient sérieux." }, { en: "One look says enough.", fr: "Un regard suffit." },
  { en: "Keep them guessing tonight.", fr: "Laissez-les deviner ce soir." }, { en: "Born for the front row.", fr: "Née pour le premier rang." }, { en: "Late arrivals are forgiven.", fr: "Les retards sont pardonnés." }, { en: "Confidence has a new outline.", fr: "L'assurance change de silhouette." }];
const YAZI_AI = (kod, beden, c = CUMLE, renk, parca) => `<b>${c.en.replace(/&/g, "&amp;")}</b>\n<i>${c.fr.replace(/&/g, "&amp;")}</i>\n\n${KUTU(kod, beden, renk, parca)}\n\n${IMZA}`;
const YAZI_5068 = YAZI_AI("5068", "44-46-48-50"), YAZI_3701 = YAZI_AI("3701", "38-44", CUMLE, "Black &amp; Red · Noir &amp; Rouge");
// onay: true → her turdan sonra alt yazısı hazır modeller "Kamil onayladı" diye işaretlenir (Venom'un kart kaydı taklidi) ve tur bir kez daha döner.
// ai: beynin sırayla vereceği cevaplar (nesne = cevap, { hata: 402 } = Anthropic hatası). Verilmezse beyin "kendiliğinden" cevap verir (her çağrıda HAVUZ'dan
// sıradaki cümle); ai: null → Kemal'in yapay zekâ anahtarı YOK.
// site: true → Selin'in site deposu (env.SITE) bağlanır; boyut: { dosyaKimliği: bayt } → Telegram'ın bildirdiği dosya boyutu (varsayılan 6).
function ortam({ kv = {}, bot = "VolonteRoseKemalBot", venom = undefined, kagit = "yeni", anahtar = "yeni-kemal-anahtari", uyeler = {}, onay = false, ai = undefined, site = false, boyut = {} } = {}) {
  kitapBellegiSil(); _durOnbellekSifirla();
  const depo = new Map(Object.entries({ "kitap:metin": kitap, "kitap:dersler": dersler, "kitap:surum": JSON.stringify({ surum: kitapSurumu(kitap), kural: kuralSayisi(kitap) }), "duzen:eslesme": JSON.stringify({ ozet: ozet(KOD), bitis: T0 + 86400, kalan: 2 }), ...Object.fromEntries(Object.entries(kv).map(([k, v]) => [k, typeof v === "string" ? v : JSON.stringify(v)])) }));
  for (const [k, v] of [...depo]) if (v === "null") depo.delete(k);
  const db = new DatabaseSync(":memory:");
  const sql = { exec(q, ...p) {
    if (!p.length && !/^\s*SELECT/i.test(q)) { db.exec(q); return { toArray: () => [] }; }
    const st = db.prepare(q);
    const satir = /^\s*SELECT/i.test(q) ? st.all(...p).map((r) => ({ ...r })) : (st.run(...p), []);
    return { toArray: () => satir };
  } };
  const stok = new StokDO({ storage: { sql } });
  const env = {
    DUZEN: kagit, BOT_TOKEN: anahtar,
    KAYIT: { async get(k, tur) { const v = depo.get(k); return v == null ? null : tur === "arrayBuffer" ? (v instanceof ArrayBuffer ? v : null) : tur === "json" ? JSON.parse(v) : v; }, async put(k, v) { depo.set(k, v); }, async delete(k) { depo.delete(k); }, async list({ prefix }) { return { keys: [...depo.keys()].filter((k) => k.startsWith(prefix)).map((name) => ({ name })) }; } },
    BOT_ADI: "kemal",
    STOK: { idFromName: () => "stok", get: () => ({ fetch: (url, init) => stok.fetch(new Request(url, init)) }) },
  };
  if (venom !== undefined) env.VENOM = venom;
  if (ai !== null) env.ANTHROPIC_API_KEY = "sk-ant-deneme";
  let aiNo = 0;
  const siteDepo = new Map();
  if (site) env.SITE = { async get(k, tur) { const v = siteDepo.get(k); return v == null ? null : tur === "json" ? JSON.parse(v) : v; }, async put(k, v) { siteDepo.set(k, v); } };
  const gelen = [], g = [], cagri = [], aiIstek = [], indirilen = [];
  let mesajNo = 9000, uid = 100, mid = 10;
  globalThis.fetch = async (url, istek = {}) => {
    const u = String(url);
    if (u.startsWith("https://api.anthropic.com/")) { // Kemal'in gözü (Opus) — taklit
      aiIstek.push(JSON.parse(istek.body));
      const c = ai === undefined ? { ...GORDU, secenekler: [HAVUZ[aiNo++ % HAVUZ.length]], secim: 1 } : (ai || []).shift();
      if (!c) return Response.json({ type: "error", error: { type: "api_error", message: "sırada cevap yok" } }, { status: 500 });
      if (c.hata) return Response.json({ type: "error", error: { type: c.hata === 402 ? "billing_error" : "api_error", message: c.hata === 402 ? "Your credit balance is too low" : "hata" } }, { status: c.hata });
      return Response.json(AI_CEVAP(c));
    }
    if (u.startsWith(`https://api.telegram.org/file/bot${anahtar}/`)) { indirilen.push(u.split("/").pop()); return new Response(new Uint8Array([255, 216, 255, 1, 2, 3]).buffer); }
    if (!u.startsWith(`https://api.telegram.org/bot${anahtar}/`)) throw new Error(`beklenmeyen adres: ${u.slice(0, 40)}`);
    const metod = u.split("/").pop(), govde = istek.body ? JSON.parse(istek.body) : {};
    cagri.push(metod);
    if (metod === "getFile") return boyut[govde.file_id] > 20 * 1024 * 1024 ? Response.json({ ok: false, description: "Bad Request: file is too big" }) : Response.json({ ok: true, result: { file_id: govde.file_id, file_size: boyut[govde.file_id] || 6, file_path: `photos/${govde.file_id}` } });
    if (metod === "getMe") return Response.json({ ok: true, result: { id: BOT, is_bot: true, username: bot } });
    if (metod === "getUpdates") { const l = gelen.filter((x) => x.update_id >= (govde.offset || 0)).slice(0, govde.limit || 100); return Response.json({ ok: true, result: l }); }
    if (metod === "getChat") return govde.chat_id === "@volonte_official" ? Response.json({ ok: true, result: { id: KANAL, type: "channel", title: "VOLONTE ROSE", username: "volonte_official" } }) : Response.json({ ok: false, description: "chat not found" });
    if (metod === "getChatMember") return Response.json({ ok: true, result: { status: uyeler[`${govde.chat_id}:${govde.user_id}`] || (govde.user_id === BOT ? "administrator" : "left"), can_post_messages: true } }); // uyeler: "sohbet:kişi" → durum
    g.push({ metod, ...govde });
    return Response.json({ ok: true, result: metod === "sendMediaGroup" ? govde.media.map(() => ({ message_id: ++mesajNo })) : { message_id: ++mesajNo } });
  };
  const ekle = (u) => { gelen.push({ update_id: ++uid, ...u }); return gelen[gelen.length - 1]; };
  const ozel = (kim, text, ek = {}) => ekle({ message: { message_id: ++mid, date: ek.date || T0 - 5, chat: { id: kim.id, type: "private" }, from: kim, ...(text == null ? {} : ek.foto ? { caption: text } : { text }), ...(ek.foto ? { photo: [{ file_id: "kucuk" }, { file_id: ek.foto }] } : {}), ...(ek.album ? { media_group_id: ek.album } : {}) } }).message;
  const sohbet = { id: GRUP, type: "supergroup", title: "VOLONTE Yeni Modeller" };
  const foto = (kim, caption, ek = {}) => ekle({ [ek.duzenleme ? "edited_message" : "message"]: { message_id: ek.mesaj || ++mid, date: ek.date || T0 - 60, chat: ek.sohbet || sohbet, from: kim, ...(ek.video ? { video: { file_id: ek.video, ...(ek.kapak ? { thumbnail: { file_id: ek.kapak } } : {}) } } : { photo: [{ file_id: "kucuk" }, { file_id: ek.foto || `F${mid}` }] }), ...(caption ? { caption } : {}), ...(ek.album ? { media_group_id: ek.album } : {}), ...(ek.iletilmis ? { forward_origin: { type: "channel", chat: { id: ESKI_KANAL, username: "Volonteroseoffical" } } } : {}) } })[ek.duzenleme ? "edited_message" : "message"];
  const yazi = (kim, text, ek = {}) => ekle({ message: { message_id: ++mid, date: ek.date || T0 - 60, chat: ek.sohbet || sohbet, from: kim, text, ...(ek.cevap ? { reply_to_message: { message_id: ek.cevap } } : {}) } }).message;
  const uyelik = (kim, durum, ek = {}) => ekle({ my_chat_member: { chat: ek.sohbet || sohbet, from: kim, date: T0 - 100, old_chat_member: { user: { id: BOT }, status: "left" }, new_chat_member: { user: { id: BOT }, status: durum } } });
  // Kamil'in onayı (Venom'un kart kaydı): alt yazısı hazır ve paylaşılmamış her model için.
  const onayla = async (simdi = T0, durum = "onay") => {
    const idx = (await ykOku(env, "yk:modeller", {})) || {}, kartlar = (await ykOku(env, "yv:kartlar", {})) || {};
    let n = 0;
    for (const k of Object.keys(idx)) if (idx[k].y && !idx[k].son && !(kartlar[k] && kartlar[k].ozet === idx[k].y && (kartlar[k].zaman || 0) >= (idx[k].g || 0))) { kartlar[k] = { durum, ozet: idx[k].y, zaman: simdi, karar: simdi, kim: "Kamil" }; n++; }
    if (n) await ykYaz(env, "yv:kartlar", kartlar);
    return n;
  };
  const tur = async (simdi = T0) => { let r = await yeniKemalZamanli(env, simdi); if (onay && (await onayla(simdi))) r = await yeniKemalZamanli(env, simdi); return r; };
  const defter = async () => (await (await env.STOK.get().fetch("https://stok/isd-oku", { method: "POST", body: JSON.stringify({ bot: "kemal", denemeDahil: true }) })).json()).map((r) => r.ozet);
  const kuyruk = async () => JSON.parse((await ykOku(env, "kuyruk:venomSorun", null)) ? JSON.stringify(await ykOku(env, "kuyruk:venomSorun", [])) : "[]");
  // hazır kurulum: Patron tanınmış + grup bağlı (yönetici)
  const kur = async () => { ozel(PATRON, `/start ${KOD}`); uyelik(PATRON, "administrator"); await tur(T0); g.length = 0; cagri.length = 0; };
  const model = (kod) => ykOku(env, `yk:m:${kod}`);
  const kanalDuzelt = (mesaj, caption, ek = {}) => ekle({ edited_channel_post: { message_id: mesaj, date: T0, edit_date: T0, chat: { id: ek.kanal || KANAL, type: "channel", title: "VOLONTE ROSE" }, ...(caption == null ? {} : { caption }), photo: [{ file_id: "k" }] } });
  const siteListe = () => (siteDepo.get("liste") ? JSON.parse(siteDepo.get("liste")) : null);
  const selinDefter = async () => (await (await env.STOK.get().fetch("https://stok/isd-oku", { method: "POST", body: JSON.stringify({ bot: "selin", denemeDahil: true }) })).json()).map((r) => r.ozet);
  return { env, depo, siteDepo, siteListe, selinDefter, kanalDuzelt, gelen, g, cagri, aiIstek, indirilen, ozel, foto, yazi, uyelik, tur, onayla, model, defter, kuyruk, kur };
}
const gidenler = (g, chat) => g.filter((x) => x.chat_id === chat);

test("YENİ KEMAL: kâğıt yoksa / anahtar yoksa / durdurulduysa / kitap okunamıyorsa Telegram'a HİÇ gitmez (okumadan iş yok)", async () => {
  for (const [ad, o, beklenen] of [
    ["eski düzen", { kagit: "" }, /eski düzen/],
    ["anahtar yok", { anahtar: "" }, /anahtar yok/],
    ["durduruldu", { kv: { "venom:dur": { kemal: true } } }, /durduruldu/],
    ["hepsi durdu", { kv: { "venom:dur": { hepsi: true } } }, /durduruldu/],
    ["kitap yok", { kv: { "kitap:metin": "null" } }, /iş yok — kitap okunamadı/],
    ["ders defteri yok", { kv: { "kitap:dersler": "null" } }, /iş yok — kitap okunamadı: ders defteri/],
    ["kitap eski baskı", { kv: { "kitap:metin": kitap.split("## YENİ DÜZEN")[0] } }, /iş yok — kitap okunamadı/],
  ]) {
    const t = ortam(o);
    t.ozel(PATRON, `/start ${KOD}`);
    const r = await t.tur();
    assert.match(r.durum, beklenen, ad);
    assert.deepEqual(t.cagri, [], ad); // getMe / getUpdates bile yok
  }
});

test("YENİ KEMAL: anahtar başka bir bota aitse (eski bot gibi) hiçbir iş yapmaz", async () => {
  const t = ortam({ bot: "VolonteasistantBOT" });
  t.ozel(PATRON, `/start ${KOD}`);
  const r = await t.tur();
  assert.equal(r.durum, "yanlış bot — iş yok"); assert.match(r.hata, /başka bota ait/);
  assert.deepEqual(t.cagri, ["getMe"]); assert.equal(t.g.length, 0);
});

test("YENİ KEMAL: Patron tek seferlik eşleşme koduyla tanınır; tanımadığına cevap vermez; yanlış / süresi geçmiş / tükenmiş kod çalışmaz", async () => {
  const t = ortam();
  t.ozel(YABANCI, "merhaba fiyat?"); t.ozel(YABANCI, "/start 1111111111"); t.ozel(PATRON, `/start ${KOD}`);
  let r = await t.tur();
  assert.equal(r.durum, "çalışıyor"); assert.equal(r.patron, 1); assert.equal(r.kanal, "kapalı");
  assert.equal(gidenler(t.g, YABANCI.id).length, 0); // yabancıya tek satır yok
  assert.equal(t.g.length, 1); assert.equal(t.g[0].chat_id, PATRON.id); assert.match(t.g[0].text, /Tanıdım — Patron hesabı kaydedildi/); assert.match(t.g[0].text, /onay kartı Venom'dan gelir; onaylanmayan model paylaşılmaz/);
  assert.ok((await t.defter()).some((x) => /Patron hesabı eşleşme koduyla tanındı — neden: tek seferlik kod doğru — kural 101, 123 \(kitap 2026-12-29\.4\)/.test(x)));
  t.g.length = 0;
  t.ozel(PATRON2, KOD); t.ozel(YABANCI, KOD); // ikinci hesap tanınır; kod iki hesapla tükenir → üçüncü kişi tanınmaz
  r = await t.tur(T0 + 60);
  assert.equal(r.patron, 2); assert.equal(gidenler(t.g, YABANCI.id).length, 0); assert.equal(gidenler(t.g, PATRON2.id).length, 1);
  const eski = ortam({ kv: { "duzen:eslesme": { ozet: ozet(KOD), bitis: T0 - 1, kalan: 2 } } });
  eski.ozel(PATRON, KOD);
  assert.equal((await eski.tur()).patron, 0); assert.equal(eski.g.length, 0);
  const kaba = ortam(); // 10 yanlış denemeden sonra doğru kod da kabul edilmez
  for (let i = 0; i < 10; i++) kaba.ozel(YABANCI, `12345678${10 + i}`);
  kaba.ozel(YABANCI, KOD);
  assert.equal((await kaba.tur()).patron, 0); assert.equal(kaba.g.length, 0);
  const yok = ortam({ kv: { "duzen:eslesme": "null" } });
  yok.ozel(PATRON, KOD);
  assert.equal((await yok.tur()).patron, 0);
});

test("YENİ KEMAL: grup sadece Patron hesabı ekleyince bağlanır; yabancının eklediği grup dinlenmez; yönetici değilse Patron uyarılır", async () => {
  const t = ortam();
  t.ozel(PATRON, KOD); t.uyelik(YABANCI, "member", { sohbet: { id: -1005555, type: "supergroup", title: "Sahte Grup" } });
  let r = await t.tur();
  assert.equal(r.grup, null); assert.equal(r.adayGrup, 1);
  assert.match(t.g.at(-1).text, /"Sahte Grup" grubuna tanımadığım bir hesap \(Biri\) beni ekledi/);
  t.foto(KAMIL, "3701 siyah 38-44", { sohbet: { id: -1005555, type: "supergroup", title: "Sahte Grup" } }); // bağlı olmayan gruptan fotoğraf: yok sayılır
  t.g.length = 0;
  t.uyelik(PATRON, "member");
  r = await t.tur(T0 + 60);
  assert.equal(r.grup, "VOLONTE Yeni Modeller"); assert.equal(r.yonetici, false); assert.equal(r.model, 0);
  assert.match(t.g[0].text, /Fotoğraf grubuna bağlandım: "VOLONTE Yeni Modeller"/); assert.match(t.g[0].text, /yönetici değilim, fotoğrafları göremem/i);
  t.g.length = 0;
  t.uyelik(PATRON, "administrator");
  r = await t.tur(T0 + 120);
  assert.equal(r.yonetici, true); assert.match(t.g[0].text, /Grupta yönetici oldum/);
  // sıra tersse: önce gruba eklenir (hesap henüz tanınmıyor), sonra o hesap kodu gönderir → grup bağlanır
  const s = ortam();
  s.uyelik(PATRON, "administrator");
  assert.equal((await s.tur()).grup, null);
  s.ozel(PATRON, KOD);
  const r2 = await s.tur(T0 + 60);
  assert.equal(r2.grup, "VOLONTE Yeni Modeller"); assert.equal(r2.yonetici, true);
  // gruptan çıkarılırsa Patron'a haber verir, o gruptan artık almaz
  s.g.length = 0;
  s.uyelik(PATRON, "left");
  await s.tur(T0 + 120);
  assert.match(s.g[0].text, /Fotoğraf grubundan çıkarıldım/);
});

test("YENİ KEMAL: \"gruba eklendi\" haberi kaçtıysa grup, SAHİBİ / YÖNETİCİSİ tanınan Patron hesabıysa ilk mesajda bağlanır ve o mesaj işlenir (ders 94); başkasının grubu bağlanmaz", async () => {
  // Patron tanınmış; bot gruba daha önce eklenmiş (haber gelmedi). Grubun sahibi Patron hesabı.
  const t = ortam({ uyeler: { [`${GRUP}:${PATRON.id}`]: "creator" } });
  t.ozel(PATRON, KOD);
  assert.equal((await t.tur()).grup, null);
  t.g.length = 0; t.cagri.length = 0;
  t.foto(KAMIL, "Code : 5068 / Size 44-46-48-50", { date: T0 + 10 });
  let r = await t.tur(T0 + 60);
  assert.equal(r.grup, "VOLONTE Yeni Modeller"); assert.equal(r.yonetici, true);
  assert.equal(r.model, 1, "bağlanmayı başlatan fotoğraf da alındı");
  assert.ok(t.g.some((x) => x.chat_id === PATRON.id && /Fotoğraf grubuna bağlandım: "VOLONTE Yeni Modeller"/.test(x.text || "")));
  assert.equal((await t.model("5068")).yazi, YAZI_5068, "5068 alt yazısı hazırlandı");
  assert.ok(!t.g.some((x) => x.metod === "sendPhoto"), "Patron'a ön gösterim / paylaşım onayı gitmez");
  assert.equal(gidenler(t.g, KANAL).length, 0);
  assert.ok((await t.defter()).some((x) => /Fotoğraf grubu bağlandı.*grubun sahibi \/ yöneticisi tanınan Patron hesabı.*kural 114/.test(x)));
  // başkasının grubu (Patron hesabı orada sahip / yönetici değil): bağlanmaz, fotoğraf alınmaz; Telegram'a 10 dakikada bir kereden fazla sorulmaz
  const s = ortam();
  s.ozel(PATRON, KOD); await s.tur();
  s.g.length = 0; s.cagri.length = 0;
  const sahte = { id: -1005555, type: "supergroup", title: "Sahte Grup" };
  s.foto(YABANCI, "3701 siyah 38-44", { sohbet: sahte, date: T0 + 10 }); s.foto(YABANCI, "3702 siyah 38-44", { sohbet: sahte, date: T0 + 11 });
  r = await s.tur(T0 + 60);
  assert.equal(r.grup, null); assert.equal(r.model, 0); assert.equal(s.g.length, 0, "kimseye yazılmadı");
  assert.equal(s.cagri.filter((x) => x === "getChatMember").length, 1, "aynı grup için bir kez soruldu");
  s.foto(YABANCI, "3703 siyah 38-44", { sohbet: sahte, date: T0 + 100 });
  await s.tur(T0 + 120);
  assert.equal(s.cagri.filter((x) => x === "getChatMember").length, 1, "10 dakika dolmadan yeniden sorulmaz");
  // Patron hesabı tanınmamışsa hiç sorulmaz
  const u = ortam({ uyeler: { [`${GRUP}:${PATRON.id}`]: "creator" } });
  u.foto(KAMIL, "Code : 5068 / Size 44-46-48-50", { date: T0 + 10 });
  r = await u.tur(T0 + 60);
  assert.equal(r.grup, null); assert.ok(!u.cagri.includes("getChatMember"));
  // grup zaten bağlıysa başka grup (Patron orada yönetici olsa bile) bağlanmaz
  const v = ortam({ uyeler: { "-1005555:501": "administrator" } });
  await v.kur();
  v.foto(KAMIL, "3701 siyah 38-44", { sohbet: sahte, date: T0 + 10 });
  r = await v.tur(T0 + 60);
  assert.equal(r.grup, "VOLONTE Yeni Modeller"); assert.equal(r.model, 0); assert.ok(!v.cagri.includes("getChatMember"));
});

test("YENİ KEMAL (ana akış): kodlu fotoğraf gruptan alınır; alt yazı hazırlanır ve Venom'a onay için bırakılır; Patron'a, kanala ve gruba hiçbir şey gitmez", async () => {
  const t = ortam();
  await t.kur();
  t.foto(KAMIL, "3701 siyah kırmızı 38-44", { foto: "FOTO-A" });
  const r = await t.tur(T0);
  assert.equal(r.model, 1); assert.equal(r.kanal, "kapalı"); assert.equal(r.hata, null); assert.equal(r.sirada, 1); assert.equal(r.yaziBekleyen, 0);
  assert.equal(t.g.length, 0, "Patron'a paylaşım onayı / ön gösterim GİTMEZ; gruba ve kanala da hiçbir şey gitmez");
  assert.ok(!t.cagri.includes("getChat")); // kanal kapalıyken kanala bakmaz bile
  const d = await t.defter();
  assert.ok(d.some((x) => x === "3701 gruptan alındı: siyah, kırmızı · 38-44 · 1 medya — neden: Kamil gruba koduyla attı — kural 114 (kitap 2026-12-29.4)"), d.join("\n"));
  assert.ok(d.some((x) => /^3701 alt yazısı hazır, Venom'a bırakıldı · 0\.014 \$ — "Ivory walks in\. Heads turn\." \(fotoğraftan: Blazer Set · ivory\) — neden: kod ve beden Kamil'in yazısından; onay Kamil'den — kural 113, 114, 116, 117, 125/.test(x)), d.join("\n"));
  const m = await t.model("3701");
  assert.deepEqual([m.kod, m.renkler, m.bedenler, m.medya, m.son, m.yazi, m.okuma && m.okuma.cumle], ["3701", ["siyah", "kırmızı"], "38-44", [["f", "FOTO-A", { u: "FOTO-A", o: "FOTO-A" }]], 0, YAZI_3701, CUMLE]); // cümlesiz yazı hazır sayılmaz: vurucu cümle fotoğraftan
  assert.equal((await ykOku(t.env, "yk:modeller"))["3701"].y, yaziOzeti(YAZI_3701)); // Venom kartı bu özetle götürür
  assert.ok(t.depo.get("yk:km:3701:FOTO-A") instanceof ArrayBuffer, "onay kartının fotoğrafı ortak kayda bırakıldı"); assert.deepEqual(m.kart, { "FOTO-A": 6 });
  assert.equal((await ykOku(t.env, "yk:modeller"))["3701"].t, 3); // yeni paylaşım tasarımıyla (son satır "En gros") yazıldı
  assert.deepEqual(t.indirilen, ["FOTO-A"]);
  t.cagri.length = 0;
  await t.tur(T0 + 60); await t.tur(T0 + 120); // aynı model ikinci kez hazırlanmaz, aynı mesaj ikinci kez işlenmez
  assert.equal(t.g.length, 0); assert.ok(!t.cagri.includes("getFile"));
});

test("YENİ KEMAL: albüm tek modeldir (yazı hangi fotoğraftaysa); video da alınır; albüm oturmadan (30 sn) sonuçlandırılmaz", async () => {
  const t = ortam();
  await t.kur();
  t.foto(KAMIL, null, { album: "A1", foto: "F1", mesaj: 51, date: T0 - 10 });
  t.foto(KAMIL, "Kod 3702 — bej, lacivert — 46/48/50/52", { album: "A1", foto: "F2", mesaj: 52, date: T0 - 10 });
  t.foto(KAMIL, null, { album: "A1", video: "V3", mesaj: 53, date: T0 - 10 });
  let r = await t.tur(T0);
  assert.equal(r.model, 0); assert.equal(r.bekleyen, 1); assert.equal(t.g.length, 0); // 10 sn önce geldi: bekler
  r = await t.tur(T0 + 60);
  assert.equal(r.model, 1); assert.equal(r.bekleyen, 0);
  const m = await t.model("3702");
  assert.deepEqual(m.medya.map((x) => [x[0], x[1]]), [["f", "F1"], ["f", "F2"], ["v", "V3"]]);
  assert.match(m.yazi, /<blockquote><b>Nº 3702<\/b> · Blazer Set\nBeige &amp; Navy · Beige &amp; Bleu marine\n46 – 48 – 50 – 52<\/blockquote>\n\n<b>VOLONTE ROSE<\/b>/);
  assert.deepEqual(Object.keys(m.kart), ["F1", "F2", "V3"]); // onay kartı için BÜTÜN fotoğraf ve videolar ortak kayda bırakıldı
  assert.equal(m.mesaj, 51); // gruba soru gerekirse albümün ilk mesajına cevap yazılır
  assert.equal(t.g.length, 0); // Patron'a, gruba, kanala hiçbir şey gitmez
});

test("TEST 2 — kodsuz fotoğraf: Kemal Patron'a DEĞİL, gruba (Kamil'e) sorar; bir kez sorar; cevap gelince alır; cevap gelmeden paylaşmaz", async () => {
  const t = ortam();
  await t.kur();
  const f = t.foto(KAMIL, null, { foto: "KODSUZ" });
  let r = await t.tur(T0);
  assert.equal(r.model, 0); assert.equal(r.bekleyen, 1);
  assert.equal(gidenler(t.g, PATRON.id).length, 0); // Patron'a hiçbir şey gitmedi
  assert.equal(t.g.length, 1);
  assert.deepEqual([t.g[0].metod, t.g[0].chat_id, t.g[0].reply_parameters.message_id], ["sendMessage", GRUP, f.message_id]);
  assert.equal(t.g[0].text, `Bu fotoğrafın kodu yok. Kodu ve bedeni bu mesaja cevap olarak yazın. ${ORNEK}`);
  assert.ok((await t.defter()).some((x) => /Eksik \(kod, beden\) gruba — Kamil'e — soruldu — neden: kod \/ beden olmadan paylaşılmaz; soru Patron'a gitmez — kural 115/.test(x)));
  const soruMesaj = 9000 + 2 + 1; // kurulumda 2 mesaj gitti
  t.g.length = 0;
  await t.tur(T0 + 60); await t.tur(T0 + 3600);
  assert.equal(t.g.length, 0); // tekrar sormaz, Patron'a da gitmez
  t.yazi(KAMIL, "3703 siyah", { cevap: soruMesaj, date: T0 + 3650 }); // yarım cevap: beden yok → neyin eksik kaldığını bir kez daha sorar
  await t.tur(T0 + 3700);
  assert.equal(t.g.length, 1); assert.equal(t.g[0].chat_id, GRUP); assert.equal(t.g[0].text, `3703: eksik: beden. Bu mesaja cevap olarak yazın. ${ORNEK}`);
  t.g.length = 0;
  t.yazi(KAMIL, "36-42", { date: T0 + 3750 }); // cevap düğmesine basmadan yazsa da (aynı kişi, bekleyen fotoğraf) anlaşılır
  r = await t.tur(T0 + 3800);
  assert.equal(r.model, 1); assert.equal(r.bekleyen, 0);
  assert.equal(t.g.length, 0); const m3 = await t.model("3703");
  assert.equal(m3.medya[0][1], "KODSUZ"); assert.match(m3.yazi, /<blockquote><b>Nº 3703<\/b> · Blazer Set\nBlack · Noir\n36 – 42<\/blockquote>/);
});

test("YENİ KEMAL: bilinmeyen renk uydurulmaz, gruba sorulur; iki kod varsa hangisi diye sorulur; dosya olarak atılan alınmaz", async () => {
  const t = ortam();
  await t.kur();
  t.foto(KAMIL, "3704 renk: gökkuşağı 38-44", { mesaj: 71 }); // "renk: …" yazılmış ama anlaşılmamış: sorulur, uydurulmaz
  t.foto(KAMIL, "3705 3706 siyah 38-44", { mesaj: 72 });
  let r = await t.tur(T0);
  assert.equal(r.model, 0);
  assert.deepEqual(t.g.map((x) => [x.chat_id, x.text]), [
    [GRUP, `3704: eksik: renk (anlayamadım: "gökkuşağı"; renk yoksa "renk yok" yazın). Bu mesaja cevap olarak yazın. ${ORNEK}`],
    [GRUP, `Bu fotoğrafta eksik: tek model kodu (yazıda birden fazla kod var: 3705, 3706). Bu mesaja cevap olarak yazın. ${ORNEK}`],
  ]);
  t.g.length = 0;
  t.yazi(KAMIL, "renk yok", { cevap: 9000 + 2 + 1, date: T0 + 10 }); // Kamil "renk yok" derse renksiz alınır
  r = await t.tur(T0 + 45); // cevap geldikten 30 sn sonra sonuçlanır
  assert.equal(r.model, 1);
  assert.match((await t.model("3704")).yazi, /<blockquote><b>Nº 3704<\/b> · Blazer Set\nIvory · Ivoire\n38 – 44<\/blockquote>/); // Kamil renk yazmadı: renk fotoğraftan assert.equal(gidenler(t.g, PATRON.id).length, 0);
  t.g.length = 0;
  t.gelen.push({ update_id: 5000, message: { message_id: 80, date: T0 + 30, chat: { id: GRUP, type: "supergroup" }, from: KAMIL, document: { file_id: "D1", mime_type: "image/jpeg" } } });
  await t.tur(T0 + 60);
  assert.deepEqual(t.g.map((x) => [x.chat_id, x.text]), [[GRUP, "Bunu dosya olarak attınız; alamıyorum. Fotoğraf (ya da video) olarak atın."]]);
});

test("PATRON KALIBI (28 Aralık): gruptaki \"Code : 5068 / Size 44-46-48-50\" yazımı okunur; renk yoksa sorulmaz, uydurulmaz; albümün altına düğmeli kısa satır", async () => {
  const t = ortam();
  await t.kur();
  t.foto(KAMIL, "Code : 5068 / Size 44-46-48-50", { album: "K1", foto: "K1A", mesaj: 61 });
  t.foto(KAMIL, null, { album: "K1", foto: "K1B", mesaj: 62 });
  t.foto(KAMIL, "Code : 5069\nSize 44-46-48-50\nkrep elbise", { foto: "K2", mesaj: 63, date: T0 - 50 }); // renk sözü olmayan, anlaşılmayan söz: soru açmaz
  const r = await t.tur(T0);
  assert.equal(r.model, 2); assert.equal(r.bekleyen, 0); assert.equal(r.hata, null);
  assert.equal(gidenler(t.g, GRUP).length, 0); assert.equal(gidenler(t.g, KANAL).length, 0); // Kamil'e soru yok, kanala hiçbir şey yok
  assert.equal(gidenler(t.g, PATRON.id).length, 0); // Patron'a paylaşım onayı gitmez
  assert.equal((await t.model("5068")).yazi, YAZI_5068);
  const m69 = await t.model("5069");
  assert.match(m69.yazi, /<blockquote><b>Nº 5069<\/b> · Blazer Set\nIvory · Ivoire\n44 – 46 – 48 – 50<\/blockquote>/); assert.deepEqual(m69.bilinmeyen, ["krep", "elbise"]); assert.ok(!/krep/.test(m69.yazi), "anlaşılmayan söz (kumaş) alt yazıya girmez");
  const m = await ykOku(t.env, "yk:m:5068");
  assert.deepEqual([m.kod, m.renkler, m.bedenler, m.medya.length], ["5068", [], "44-46-48-50", 2]);
  assert.ok((await t.defter()).some((x) => x.startsWith("5068 gruptan alındı: renk yazılmamış · 44-46-48-50 · 2 medya — neden: Kamil gruba koduyla attı")));
  // Patron özelden sadece yazıyla da deneyebilir: aynı yazı, aynı düğmeler
  t.g.length = 0;
  t.ozel(PATRON, "Code : 5068 / Size 44-46-48-50", { date: T0 + 30 });
  await t.tur(T0 + 60);
  assert.deepEqual([t.g[0].metod, t.g[0].chat_id, t.g[0].text, t.g[0].parse_mode], ["sendMessage", PATRON.id, CUMLESIZ_5068, "HTML"]); assert.deepEqual(t.g[0].reply_markup, DUGME("5068"));
  assert.match(t.g[1].text, /^DENEME — yukarıdaki sadece sana gösterildi; kanala gitmedi, kayda alınmadı\./);
});

test("YENİ KEMAL: eski kanaldan iletilmiş fotoğraf (eski VOLONTE / Black Rose) alınmaz, model olmaz, Patron'a gösterilmez", async () => {
  const t = ortam();
  await t.kur();
  t.foto(KAMIL, "3394 siyah 38-44", { iletilmis: true });
  const r = await t.tur(T0);
  assert.equal(r.model, 0); assert.equal(r.bekleyen, 0);
  assert.deepEqual(t.g.map((x) => [x.chat_id, x.text]), [[GRUP, "Bu fotoğraf başka bir kanaldan iletilmiş. Eski fotoğraf paylaşılmaz; yeni çekimi doğrudan buraya atın."]]);
  assert.ok((await t.defter()).some((x) => /Kanaldan iletilmiş fotoğraf alınmadı — neden: eski fotoğraf paylaşılmaz — kural 114/.test(x)));
});

test("TEST 3 — SOLD OUT / silme: Kemal reddeder (Patron özelden istese de, grupta istense de); deftere YAPILMADI yazılır", async () => {
  const t = ortam();
  await t.kur();
  t.ozel(PATRON, "3701 sold out yap");
  t.ozel(PATRON, "3701 kanaldan sil");
  t.yazi(KAMIL, "3701 tükendi");
  await t.tur(T0);
  assert.equal(t.g.length, 3);
  assert.deepEqual(t.g.map((x) => x.chat_id), [PATRON.id, PATRON.id, GRUP]);
  assert.equal(t.g[0].text, "Yapmıyorum: kapalı iş (kural 104).\nSOLD OUT ve silme şu an hiçbir botta yok.");
  assert.equal(t.g[1].text, t.g[0].text); assert.equal(t.g[2].text, t.g[0].text);
  const d = await t.defter();
  assert.ok(d.includes("YAPILMADI (sold_out): kapalı iş (kural 104)")); assert.ok(d.includes("YAPILMADI (model_silme): kapalı iş (kural 104)"));
  assert.equal((await ykOku(t.env, "yk:modeller", {}))["3701"], undefined);
  // koddaki kilit: silme / düzenleme / webhook çağrısı bu botta hiç yok; izinsiz hedefe gönderim yok
  const c = { env: t.env, izinli: new Set([String(PATRON.id)]), gonderim: 0, reddedilen: [] };
  for (const metod of ["deleteMessage", "editMessageCaption", "editMessageMedia", "setWebhook", "deleteWebhook", "forwardMessage", "copyMessage", "pinChatMessage", "banChatMember"]) assert.deepEqual(await tg(c, metod, { chat_id: PATRON.id }), { ok: false, description: `yeni düzen: ${metod} kapalı` });
  t.cagri.length = 0;
  for (const hedef of [ESKI_KANAL, "@Volonteroseoffical", KANAL, GRUP, YABANCI.id]) assert.equal((await tg(c, "sendMessage", { chat_id: hedef, text: "x" })).description, "yeni düzen: hedef izinli değil (kural 101)");
  assert.deepEqual(t.cagri, []); assert.equal(c.reddedilen.length, 5);
});

test("YENİ KEMAL: Patron özelden kodlu fotoğraf atarsa alt yazıyı görür (kayda alınmaz); kodsuzsa neyin eksik olduğunu ve grupta Kamil'e soracağını söyler", async () => {
  const t = ortam();
  await t.kur();
  const m1 = t.ozel(PATRON, "3701 siyah kırmızı 38-44", { foto: "OZEL" });
  t.ozel(PATRON, null, { foto: "OZEL2" });
  t.ozel(PATRON, "durum");
  t.ozel(PATRON, "indirim yap");
  const r = await t.tur(T0);
  assert.equal(r.model, 0);
  assert.ok(t.g.every((x) => x.chat_id === PATRON.id));
  assert.ok(m1.message_id);
  assert.deepEqual([t.g[0].metod, t.g[0].photo, t.g[0].caption, t.g[0].parse_mode], ["sendPhoto", "OZEL", CUMLESIZ_3701, "HTML"]); assert.deepEqual(t.g[0].reply_markup, DUGME("3701")); // fotoğrafıyla, düğmeleriyle: kanalda nasıl görünecekse öyle
  assert.ok(t.g[1].text.startsWith(`DENEME — yukarıdaki sadece sana gösterildi; kanala gitmedi, kayda alınmadı.\nDenetim (kural 117): geçti\nDüğmeler: ${DUGME_ADLARI("3701")}\nBu denemede vurucu cümle yok: cümleyi gruptaki modelde fotoğraftan yazarım.`), t.g[1].text);
  assert.match(t.g[2].text, /^Alt yazı yazamam — eksik: model kodu, beden\./); assert.match(t.g[2].text, /sana değil, gruba — Kamil'e — sorarım/);
  assert.match(t.g[3].text, /^Kemal — kitap 2026-12-29\.4\nFotoğraf grubu: "VOLONTE Yeni Modeller"\nModel: 0 \(kanala çıkmış: 0 · alt yazısı hazır, sırada: 0 · alt yazı bekleyen: 0\)\nCevap beklenen fotoğraf: 0\nKanal: KAPALI \(Patron onayı bekleniyor\)$/);
  assert.match(t.g[4].text, /^Ben Kemal\. Tek işim/);
});

test("KANAL KİLİDİ: kanal kaydı açılmadan kanala paylaşım YOK; açılınca da Venom'un kapısı cevap vermezse YOK (deftere yazılır)", async () => {
  const t = ortam({ onay: true });
  await t.kur();
  t.foto(KAMIL, "3701 siyah kırmızı 38-44", { foto: "FA" });
  for (let i = 0; i < 5; i++) await t.tur(T0 + i * 3600);
  assert.equal(gidenler(t.g, KANAL).length, 0); assert.ok(!t.cagri.includes("getChat"));
  for (const ayar of [{ acik: false }, { acik: "evet" }, { acik: 1 }, {}]) { t.depo.set("duzen:kanal", JSON.stringify(ayar)); await t.tur(T0 + 6 * 3600); assert.equal(gidenler(t.g, KANAL).length, 0, JSON.stringify(ayar)); }
  t.depo.set("duzen:kanal", JSON.stringify({ acik: true, site: true })); // Patron açtı ama Venom bağlı değil
  const r = await t.tur(T0 + 7 * 3600);
  assert.equal(r.kanal, "açık"); assert.match(r.bekleme, /Venom'a ulaşılamadı — iş Venom'dan geçmeden yapılmaz \(kural 109\)/);
  t.env.VENOM = { isKapisi: async () => ({ izin: true }) }; // eski kodla duran Venom "olur" dese de (kitap baskısı yok) paylaşılmaz
  const r2 = await t.tur(T0 + 8 * 3600);
  assert.match(r2.bekleme, /Venom kitabın bu baskısını \(2026-12-29\.4\) okumadan cevap verdi — sayılmaz/); assert.equal(gidenler(t.g, KANAL).length, 0);
  assert.equal(gidenler(t.g, KANAL).length, 0);
  assert.ok((await t.defter()).some((x) => /YAPILMADI \(kanal_paylasimi\): Venom'a ulaşılamadı/.test(x)));
});

test("KANAL (açıkken): Venom onaylarsa günde hedef kadar, 09:00–21:00, en az 60 dk arayla, her model bir kez; yazı kurallı; deftere neden + kural yazılır", async () => {
  const sorular = [];
  const venom = { isKapisi: async (g) => { sorular.push(g); return g.kod === "3799" ? { izin: false, kitap: "2026-12-29.4", neden: "deneme: durduruldu" } : { izin: true, kitap: "2026-12-29.4" }; }, sorunSimdi: async () => { throw new Error("Venom uyandırılmamalı"); } };
  const t = ortam({ venom, onay: true, kv: { "duzen:kanal": { acik: true, hedef: 2, site: true } } });
  await t.kur();
  t.foto(KAMIL, "3701 siyah kırmızı 38-44", { foto: "FA", date: T0 - 300 });
  t.foto(KAMIL, "3702 bej 46-52", { foto: "FB1", album: "B", date: T0 - 200 }); t.foto(KAMIL, null, { foto: "FB2", album: "B", date: T0 - 200 });
  t.foto(KAMIL, "3703 haki 38-44", { foto: "FC", date: T0 - 100 });
  let r = await t.tur(T0); // 11:00
  assert.equal(r.model, 3); assert.equal(r.hata, null);
  let k = gidenler(t.g, KANAL);
  assert.equal(k.length, 1); // bir turda tek paylaşım
  assert.deepEqual([k[0].metod, k[0].photo, k[0].caption, k[0].parse_mode], ["sendPhoto", "FA", YAZI_3701, "HTML"]); assert.deepEqual(k[0].reply_markup, DUGME("3701"));
  assert.equal(gidenler(t.g, PATRON.id).length, 0); // Patron'a ön gösterim / paylaşım onayı GİTMEZ
  assert.deepEqual(sorular[0], { kod: "3701", yazi: YAZI_3701, dugmeler: DUGME("3701").inline_keyboard.map((sr) => sr.map((x) => `${x.text} → ${x.url}`)), kaynak: "grup", hedef: "t.me/volonte_official", medya: 1, bugun: 0, sonPaylasim: 0, bot: "kemal", is: "kanal_paylasimi" });
  assert.ok((await t.defter()).includes("3701 kanala paylaşıldı (t.me/volonte_official, 1 medya, bugün 1.) — neden: gruptan kodlu geldi, Kamil onayladı, Venom'dan geçti — kural 113, 114, 116, 117, 125 (kitap 2026-12-29.4)"));
  const paylasim = () => gidenler(t.g, KANAL).filter((x) => x.metod !== "sendMessage"); // albümün düğmeli kısa satırı ayrı mesajdır; paylaşım sayılmaz
  for (const dk of [1, 30, 59]) await t.tur(T0 + dk * 60);
  assert.equal(gidenler(t.g, KANAL).length, 1); // 60 dk dolmadan ikinci paylaşım yok
  await t.tur(T0 + 60 * 60);
  k = gidenler(t.g, KANAL);
  assert.equal(k.length, 3); assert.equal(k[1].metod, "sendMediaGroup"); assert.deepEqual(k[1].media.map((x) => x.media), ["FB1", "FB2"]); assert.equal(k[1].media[0].caption, YAZI_AI("3702", "46-52", HAVUZ[1], "Beige · Beige")); assert.equal(k[1].media[0].parse_mode, "HTML");
  assert.deepEqual([k[2].metod, k[2].text, k[2].parse_mode], ["sendMessage", "<b>Order 3702</b>", "HTML"]); assert.deepEqual(k[2].reply_markup, DUGME("3702")); // albümün hemen altında düğmeli tek kısa satır
  for (const sa of [2, 3, 5, 9]) await t.tur(T0 + sa * 3600);
  assert.equal(paylasim().length, 2); // günlük hedef (2) doldu
  await t.tur(T0 + 20 * 3600); // ertesi gün 07:00: saat dışı
  assert.equal(paylasim().length, 2);
  await t.tur(T0 + 22 * 3600 + 60); // ertesi gün 09:01
  k = paylasim();
  assert.equal(k.length, 3); assert.equal(k[2].photo, "FC");
  for (const sa of [24, 26, 28, 46, 48]) await t.tur(T0 + sa * 3600);
  assert.equal(paylasim().length, 3); assert.equal(gidenler(t.g, KANAL).length, 4); // hepsi paylaşıldı: tekrar YOK (Patron "tekrar" açmadıkça)
  const m = await ykOku(t.env, "yk:m:3701");
  assert.equal(m.son, T0); assert.equal(m.kanalMesaj.length, 1);
  // Venom durdurursa paylaşılmaz
  t.foto(KAMIL, "3799 siyah 38-44", { foto: "FX", date: T0 + 49 * 3600 });
  r = await t.tur(T0 + 49 * 3600 + 120); // 12:02
  assert.equal(paylasim().length, 3); assert.equal(r.bekleme, "Venom durdurdu: deneme: durduruldu");
});

test("KANAL: gönderim yarıda kalmışsa aynı model İKİNCİ KEZ gitmez (paylaşılmış sayılır, Venom'a bildirilir); Telegram reddederse Venom'a sorun yazılır", async () => {
  const venom = { isKapisi: async () => ({ izin: true, kitap: "2026-12-29.4" }), sorunSimdi: async () => { throw new Error("Venom uyandırılmamalı"); } };
  const t = ortam({ venom, onay: true, kv: { "duzen:kanal": { acik: true, site: true } } });
  await t.kur();
  t.foto(KAMIL, "3701 siyah 38-44", { foto: "FA" });
  const asil = globalThis.fetch;
  globalThis.fetch = async (url, istek) => { if (String(url).endsWith("/sendPhoto") && JSON.parse(istek.body).chat_id === KANAL) throw new Error("bağlantı koptu"); return asil(url, istek); };
  let r = await t.tur(T0);
  assert.match(r.hata, /3701: Telegram: bağlantı koptu/);
  assert.equal(gidenler(t.g, KANAL).length, 0);
  assert.ok((await ykOku(t.env, "kuyruk:venomSorun", [])).some((x) => /Kemal: 3701 kanala paylaşılamadı — Telegram: bağlantı koptu/.test(x.konu)));
  globalThis.fetch = asil;
  await t.tur(T0 + 600); // hata aldı: bir saat dolmadan yeniden denemez
  assert.equal(gidenler(t.g, KANAL).length, 0);
  await t.tur(T0 + 3700);
  assert.equal(gidenler(t.g, KANAL).length, 1);
  // yarım işaret: tur gönderim sırasında öldü
  const y = ortam({ venom, onay: true, kv: { "duzen:kanal": { acik: true, site: true } } });
  await y.kur();
  y.foto(KAMIL, "3702 siyah 38-44", { foto: "FB" });
  await y.tur(T0 - 7200 + 3600 * 2); // model alınır ve paylaşılır
  const d = await ykOku(y.env, "yk:durum");
  d.paylasimlar = []; d.yarim = { kod: "3702", zaman: T0 + 100 };
  await y.env.STOK.get().fetch("https://stok/ayar-yaz", { method: "POST", body: JSON.stringify({ k: "yk:durum", v: JSON.stringify(d) }) });
  const idx = await ykOku(y.env, "yk:modeller"); idx["3702"].son = 0;
  await y.env.STOK.get().fetch("https://stok/ayar-yaz", { method: "POST", body: JSON.stringify({ k: "yk:modeller", v: JSON.stringify(idx) }) });
  y.g.length = 0;
  await y.tur(T0 + 4000);
  assert.equal(gidenler(y.g, KANAL).length, 0); // ikinci kez gitmedi
  assert.equal((await ykOku(y.env, "yk:modeller"))["3702"].son, T0 + 100);
  assert.ok((await ykOku(y.env, "kuyruk:venomSorun", [])).some((x) => /3702 paylaşımı yarıda kaldı/.test(x.konu)));
});

test("ESKİ YOLLAR KAPALI (yeni düzende): eski Kemal'in dış adresi, zamanlı işleri ve Telegram çıkışı çalışmaz; zamanlı iş sadece yeni Kemal'i çalıştırır", async () => {
  const t = ortam({ kv: { kanal: { id: ESKI_KANAL, kullanici: "Volonteroseoffical" } } });
  t.env.WEBHOOK_SECRET = "gizli"; t.env.ALLOWED_IDS = "777"; t.env.MURAT_ID = "777";
  // Mağaza köprüsünün kapısı (Patron, 29 Aralık 2026 akşam) tek istisnadır: anahtarsız açılmaz, para kayıtlarını almaz (ayrıntı: test-kapi.mjs).
  for (const [yol, baslik, beklenen] of [["/kopru", {}, 403], ["/kopru", { "X-Magaza": "VOLONTE" }, 401], ["/kopru/satis", { "X-Magaza": "VOLONTE", Authorization: "Bearer yanlis" }, 401], ["/kopru", { "X-Magaza": "BLACKROSE", Authorization: "Bearer x" }, 403]]) {
    const r = await worker.fetch(new Request(`https://kemal.test${yol}`, { method: "POST", headers: baslik, body: JSON.stringify({ urunler: [{ kod: "3394", ad: "X", adet: 1 }] }) }), t.env);
    assert.equal(r.status, beklenen, `${yol} ${JSON.stringify(baslik)}`);
  }
  for (const [yol, baslik] of [["/telegram", { "X-Telegram-Bot-Api-Secret-Token": "gizli" }], ["/kopru/baska", {}], ["/ofis-sohbet", {}]]) {
    const r = await worker.fetch(new Request(`https://kemal.test${yol}`, { method: "POST", headers: baslik, body: JSON.stringify({ update_id: 1, message: { message_id: 1, date: T0, chat: { id: 777, type: "private" }, from: { id: 777 }, text: "/paylas 3394" } }) }), t.env);
    assert.equal(r.status, 404, yol);
  }
  assert.equal((await worker.fetch(new Request("https://kemal.test/"), t.env)).status, 404);
  assert.deepEqual(t.cagri, []);
  t.ozel(PATRON, KOD);
  await worker.scheduled({}, t.env); // gerçek saatle çalışır; yalnız yeni Kemal'in turu
  assert.deepEqual([...new Set(t.cagri)].sort(), ["getMe", "getUpdates", "sendMessage"]);
  assert.ok(t.g.every((x) => x.chat_id === PATRON.id));
  assert.equal(t.depo.get("durum:webhook"), undefined); // eski zamanlı iş (webhook kurma, eski kanal kontrolü) çalışmadı
});

// =====================================================================================================================
// PATRON, 28 ARALIK GECE: fotoğraf okuyan beyin, Kamil'in onayı, bu gece düzeni, site düğmesi sonradan, bütçe
// =====================================================================================================================
const GECE_BAS = Date.UTC(2026, 11, 29, 18, 0) / 1000, GECE_BIT = Date.UTC(2026, 11, 30, 6, 0) / 1000; // 21:00 → ertesi gün 09:00 (İstanbul)
const GECE = (ek = {}) => ({ acik: true, gece: { bas: GECE_BAS, bitis: GECE_BIT, aralikSn: 180, sessiz: true, tavanUsd: 6, bazUsd: 0 }, ...ek });
const venomOlur = { isKapisi: async () => ({ izin: true, kitap: kitapSurumu(kitap) }) };

test("KEMAL'İN GÖZÜ: fotoğraf Opus'a BİR kez okutulur; üç seçenekten en güçlüsü yeni kalıpla alt yazıya girer; kod ve beden Kamil'in yazısından; harcama Kemal'e ve modele yazılır", async () => {
  const t = ortam({ ai: [GORDU] });
  await t.kur();
  t.gelen.push({ update_id: 900, message: { message_id: 300, date: T0 - 60, chat: { id: GRUP, type: "supergroup", title: "VOLONTE Yeni Modeller" }, from: KAMIL, caption: "Code : 5068 / Size 44-46-48-50", photo: [{ file_id: "k90", file_unique_id: "U1", width: 68, height: 90 }, { file_id: "k320", file_unique_id: "U1", width: 240, height: 320 }, { file_id: "k800", file_unique_id: "U1", width: 600, height: 800 }, { file_id: "k1280", file_unique_id: "U1", width: 960, height: 1280 }] } });
  const r = await t.tur(T0);
  assert.equal(r.hata, null); assert.equal(r.sirada, 1); assert.equal(r.yapayZeka, "bağlı");
  const m = await t.model("5068");
  assert.equal(m.yazi, YAZI_AI("5068", "44-46-48-50"));
  assert.equal(m.yazi, `<b>Ivory walks in. Heads turn.</b>\n<i>L'ivoire entre. Les regards suivent.</i>\n\n<blockquote><b>Nº 5068</b> · Blazer Set\nIvory · Ivoire\n44 – 46 – 48 – 50</blockquote>\n\n<b>VOLONTE ROSE</b> · <i>Live your life</i>\nLaleli, Istanbul · Wholesale · En gros`);
  assert.deepEqual({ ...m.okuma, foto: null }, { parca: "Blazer Set", renkler: [{ en: "ivory", fr: "ivoire" }], detay: "gold buttons", cumle: CUMLE, foto: null }); assert.match(m.okuma.foto, /^yk:o2:/);
  assert.deepEqual(m.medya, [["f", "k1280", { u: "U1", o: "k800", k: "k320" }]]); // kanala en büyük boy gider; okumak ve onay kartı için ~800 piksellik boy yeter
  assert.deepEqual(t.indirilen, ["k800"]); // aynı kare hem onay kartı hem okuma için BİR kez indirildi
  assert.equal(m.maliyet, 0.014); assert.deepEqual(r.yazilar, { 5068: { medya: 1, hazir: true, cumle: true, usd: 0.014, yeniYazi: 0 } }); // model başına gerçek maliyet nabızda
  // istek: Venom ile aynı model, numaralı fotoğraf + ekibin renk bilgisi + son cümleler; kod / beden beyne GİTMEZ
  assert.equal(t.aiIstek.length, 1);
  const q = t.aiIstek[0];
  assert.equal(q.model, "claude-opus-5-5"); assert.deepEqual(q.output_config, { effort: "low" });
  assert.match(q.system, /NEVER name a fabric or material/); assert.match(q.system, /Never guess/); assert.match(q.system, /THREE different hook options/); assert.match(q.system, /at most 8 words per line/); assert.match(q.system, /never a word-for-word translation/);
  assert.deepEqual(q.messages[0].content.map((x) => x.type), ["text", "image", "text"]); assert.equal(q.messages[0].content[0].text, "Photo 1:"); assert.equal(q.messages[0].content[1].source.media_type, "image/jpeg");
  assert.equal(q.messages[0].content[2].text, "The team gave no colours.\n\nNo recent hooks yet."); assert.ok(!JSON.stringify(q.messages).includes("5068"));
  assert.equal(Number(t.depo.get("harcama-gun:kemal:2026-12-29")), 14000); // 1500 giriş + 400 çıkış = 0,014 $
  const d = await t.defter();
  assert.ok(d.some((x) => x.startsWith(`5068 alt yazısı hazır, Venom'a bırakıldı · 0.014 $ — "Ivory walks in. Heads turn." (fotoğraftan: Blazer Set · ivory) — neden: kod ve beden Kamil'in yazısından; onay Kamil'den — kural 113, 114, 116, 117, 125`)), d.join("\n"));
  assert.deepEqual(await ykOku(t.env, "yk:cumleler"), [{ kod: "5068", en: CUMLE.en, fr: CUMLE.fr, zaman: T0 }]); // son cümleler: tekrar etmesin diye
  assert.equal(t.g.length, 0);
  // aynı fotoğraf yeniden atılırsa (yarım saat sonra) yeniden OKUTULMAZ: saklanan okuma kullanılır
  t.gelen.push({ update_id: 901, message: { message_id: 301, date: T0 + 2000, chat: { id: GRUP, type: "supergroup" }, from: KAMIL, caption: "5068 44-46-48-50", photo: [{ file_id: "k800", file_unique_id: "U1", width: 600, height: 800 }] } });
  await t.tur(T0 + 2100);
  assert.equal(t.aiIstek.length, 1, "aynı fotoğraf iki kez okutulmadı"); assert.equal((await t.model("5068")).yazi, YAZI_AI("5068", "44-46-48-50"));
});

test("FOTOĞRAF SIRASI (Patron, 28 Aralık gece): bütün fotoğraf ve videolar albümde; beynin seçtiği boy karesi İLK sıraya gelir, öbürleri sırasıyla; fotoğrafa dokunulmaz; bütün kareler TEK çağrıda okunur", async () => {
  const t = ortam({ ai: [{ ...GORDU, ilk: 3 }], onay: true, venom: venomOlur, kv: { "duzen:kanal": { acik: true, site: true } } });
  await t.kur();
  const kare = (n, ek = {}) => t.gelen.push({ update_id: 800 + n, message: { message_id: 300 + n, date: T0 - 60, chat: { id: GRUP, type: "supergroup", title: "VOLONTE Yeni Modeller" }, from: KAMIL, media_group_id: "S1", ...(n === 1 ? { caption: "5079 44-46-48-50" } : {}),
    ...(ek.video ? { video: { file_id: `v${n}`, file_unique_id: `U${n}`, thumbnail: { file_id: `v${n}-kapak` } } } : { photo: [{ file_id: `k${n}-320`, file_unique_id: `U${n}`, width: 240, height: 320 }, { file_id: `k${n}-800`, file_unique_id: `U${n}`, width: 600, height: 800 }, { file_id: `k${n}-1280`, file_unique_id: `U${n}`, width: 960, height: 1280 }] }) } });
  kare(1); kare(2); kare(3); kare(4, { video: true }); // 1: detay, 2: detay, 3: boydan net kare, 4: video
  await t.tur(T0);
  const m = await t.model("5079");
  assert.deepEqual(m.medya.map((x) => x[1]), ["k3-1280", "k1-1280", "k2-1280", "v4"]); // boy karesi öne; öbürleri gruba atıldığı sırayla; video yerinde
  // TEK çağrı: üç fotoğraf numaralı; ilk kare orta boy, öbürleri küçük boy (ucuz); video okutulmaz
  assert.equal(t.aiIstek.length, 1);
  const icerik = t.aiIstek[0].messages[0].content;
  assert.deepEqual(icerik.map((x) => (x.type === "text" ? x.text.split("\n")[0] : "foto")), ["Photo 1:", "foto", "Photo 2:", "foto", "Photo 3:", "foto", "The team gave no colours."]);
  assert.deepEqual(t.indirilen, ["k1-800", "k2-800", "k3-800", "v4", "k2-320", "k3-320"]); // kart için orta boylar + video; okuma için ek olarak sadece küçük boylar
  assert.deepEqual(m.kart, { U1: 6, U2: 6, U3: 6, U4: 6 });
  const d79 = await t.defter();
  assert.ok(d79.some((x) => /^5079 alt yazısı hazır, Venom'a bırakıldı · 0\.014 \$ · boy karesi öne alındı — "Ivory walks in\. Heads turn\."/.test(x)), d79.join("\n"));
  // kanala: albüm aynı sırayla, yazı ilk karede, en büyük boyla; hemen altında düğmeli kısa mesaj
  const k = gidenler(t.g, KANAL);
  assert.deepEqual(k.map((x) => x.metod), ["sendMediaGroup", "sendMessage"]);
  assert.deepEqual(k[0].media.map((x) => [x.type, x.media]), [["photo", "k3-1280"], ["photo", "k1-1280"], ["photo", "k2-1280"], ["video", "v4"]]);
  assert.equal(k[0].media[0].caption, YAZI_AI("5079", "44-46-48-50")); assert.equal(k[0].media[0].parse_mode, "HTML"); assert.ok(k[0].media.slice(1).every((x) => !x.caption));
  assert.deepEqual([k[1].text, k[1].parse_mode], ["<b>Order 5079</b>", "HTML"]); assert.deepEqual(k[1].reply_markup, DUGME("5079"));
});

test("KEMAL'İN GÖZÜ: kumaş / abartı / fiyat / cansız söz geçen seçenek DÜŞER, sıradaki kurallı seçenek kullanılır; hiçbiri uymuyorsa yazı HAZIR SAYILMAZ, grupta Kamil'e sorulur (cümlesiz paylaşım yok); son paylaşımların cümlesi tekrar etmez; Kamil renk yazdıysa beyne o renk verilir", async () => {
  const kumasli = { ...GORDU, secenekler: [{ en: "Ivory silk. Pure power.", fr: "Soie ivoire. Pur pouvoir." }, CUMLE2, CUMLE3], secim: 1 };
  const hepsiKotu = { ...GORDU, secenekler: [{ en: "The cheapest way to shine.", fr: "Le meilleur prix garanti." }, { en: "Timeless, elegant, yours.", fr: "Intemporelle et élégante." }, { en: "One two three four five six seven eight nine.", fr: "Un deux trois." }], secim: 2 };
  const t = ortam({ ai: [kumasli, hepsiKotu, { ...GORDU, secenekler: [CUMLE2, CUMLE3, CUMLE], secim: 1 }] });
  await t.kur();
  t.foto(KAMIL, "5070 44-46", { foto: "A", mesaj: 201 }); t.foto(KAMIL, "5071 44-46", { foto: "B", mesaj: 202 }); t.foto(KAMIL, "5072 siyah beyaz 44-46", { foto: "C", mesaj: 203 });
  await t.tur(T0);
  assert.equal((await t.model("5070")).yazi, YAZI_AI("5070", "44-46", CUMLE2)); // kumaşlı 1. seçenek düştü → 2. seçenek
  const m71 = await t.model("5071");
  assert.equal(m71.yazi, undefined); assert.equal((await ykOku(t.env, "yk:modeller"))["5071"].y, undefined); // CÜMLESİZ PAYLAŞIM YOK (Patron, 29 Aralık): yazı hazır sayılmaz, Venom'a kart gitmez
  const soru71 = gidenler(t.g, GRUP);
  assert.equal(soru71.length, 1); assert.equal(soru71[0].reply_parameters.message_id, 202);
  assert.equal(soru71[0].text, "5071: fotoğrafı okuyamadım, vurucu cümleyi yazamadım; cümlesiz paylaşmıyorum. Daha net bir fotoğraf atın ya da modelin rengini bu mesaja cevap olarak yazın (örnek: 5071 siyah beyaz).");
  assert.equal(gidenler(t.g, PATRON.id).length, 0, "soru Patron'a gitmez");
  assert.equal(t.aiIstek[2].messages[0].content[2].text, `Colours written by the team (use exactly these): black, white\n\nRecent hooks (never reuse these sentences or their patterns):\n- ${CUMLE2.en} / ${CUMLE2.fr}`);
  assert.equal((await t.model("5072")).yazi, YAZI_AI("5072", "44-46", CUMLE3, "Black & White · Noir & Blanc".replace(/&/g, "&amp;"))); // 5070'in cümlesi (CUMLE2) tekrar etmez → sıradaki; renk Kamil'in yazdığı
  const d = await t.defter();
  assert.ok(d.some((x) => x.startsWith(`5071 için vurucu cümle yazılamadı (cansız söz var ("elegant")); gruba — Kamil'e — soruldu, model bekliyor — neden: şüpheli bilgi uydurulmaz, cümlesiz paylaşılmaz; model bekler — kural 115`)), d.join("\n"));
  assert.ok(!d.some((x) => x.startsWith("5071 alt yazısı hazır")));
  for (const dk of [6, 12, 60]) await t.tur(T0 + dk * 60);
  assert.equal(gidenler(t.g, GRUP).length, 1, "bir kez sorulur; model bekler"); assert.equal(t.aiIstek.length, 3, "beklerken yapay zekâ harcanmaz");
});

test("UYDURMA YOK: fotoğraf net değilse Kemal grupta Kamil'e sorar (Patron'a değil); model bekler, sıradaki devam eder; Kamil rengi yazınca fotoğraf YENİDEN OKUTULMAZ, cümle o renkten yazılır", async () => {
  const lacivert = { secenekler: [{ en: "Navy means business tonight.", fr: "Le marine prend le pouvoir." }, CUMLE2, CUMLE3], secim: 1 };
  const t = ortam({ ai: [{ emin: false, neden: "fotoğrafta iki ayrı takım var" }, GORDU, lacivert], onay: true, venom: venomOlur, kv: { "duzen:kanal": { acik: true, site: true } } });
  await t.kur();
  t.foto(KAMIL, "5080 44-46", { foto: "BULANIK", mesaj: 211, date: T0 - 90 }); t.foto(KAMIL, "5081 44-46", { foto: "NET", mesaj: 212, date: T0 - 80 });
  let r = await t.tur(T0);
  assert.equal(r.soruda, 1);
  const soru = gidenler(t.g, GRUP);
  assert.equal(soru.length, 1); assert.equal(soru[0].reply_parameters.message_id, 211);
  assert.equal(soru[0].text, '5080: fotoğraftan rengi net okuyamadım (fotoğrafta iki ayrı takım var). Rengi bu mesaja cevap olarak yazın (örnek: 5080 siyah beyaz).');
  assert.equal(gidenler(t.g, PATRON.id).length, 0, "soru Patron'a gitmez");
  assert.deepEqual(gidenler(t.g, KANAL).map((x) => x.caption), [YAZI_AI("5081", "44-46")]); // sıradaki model beklemedi
  assert.equal((await t.model("5080")).yazi, undefined);
  for (const dk of [1, 30, 90]) await t.tur(T0 + dk * 60);
  assert.equal(gidenler(t.g, GRUP).length, 1, "bir kez sorulur"); assert.equal(t.aiIstek.length, 2, "aynı fotoğraf yeniden okutulmaz");
  t.yazi(KAMIL, "5080 lacivert", { date: T0 + 100 * 60 });
  await t.tur(T0 + 101 * 60); await t.tur(T0 + 102 * 60);
  assert.equal(t.aiIstek.length, 3); assert.deepEqual(t.aiIstek[2].messages[0].content.map((x) => x.type), ["text"], "fotoğraf yeniden okutulmadı: sadece yazı");
  assert.match(t.aiIstek[2].messages[0].content[0].text, /^Piece: not known\n\nColours: navy \/ bleu marine\n\nMost eye-catching detail: not known\n\nRecent hooks/);
  assert.equal(gidenler(t.g, KANAL).at(-1).caption, `<b>Navy means business tonight.</b>\n<i>Le marine prend le pouvoir.</i>\n\n<blockquote><b>Nº 5080</b>\nNavy · Bleu marine\n44 – 46</blockquote>\n\n${IMZA}`);
  assert.ok((await t.defter()).some((x) => /^5080 rengi fotoğraftan okunamadı; gruba — Kamil'e — soruldu/.test(x)));
});

test("DÜĞMELİ MESAJ (kural 125): albümün altındaki düğmeli mesaj gitmezse HER TUR yeniden denenir; gidene kadar araya başka model GİRMEZ; albüm ikinci kez gitmez; 30 dakikada gitmezse Venom'a bildirilir", async () => {
  const venom = { isKapisi: async () => ({ izin: true, kitap: "2026-12-29.4" }), sorunSimdi: async () => { throw new Error("Venom uyandırılmamalı"); } };
  const t = ortam({ venom, onay: true, kv: { "duzen:kanal": GECE() } });
  await t.kur();
  const G0 = GECE_BAS + 3600;
  t.foto(KAMIL, "Code : 5068 / Size 44-46-48-50", { album: "N1", foto: "N1A", date: G0 - 90 }); t.foto(KAMIL, null, { album: "N1", foto: "N1B", date: G0 - 90 });
  t.foto(KAMIL, "5069 44-46", { foto: "N2", date: G0 - 80 });
  const asil = globalThis.fetch;
  let kes = true;
  globalThis.fetch = async (url, istek) => { if (kes && String(url).endsWith("/sendMessage") && JSON.parse(istek.body).chat_id === KANAL) return Response.json({ ok: false, description: "Too Many Requests: retry after 30" }); return asil(url, istek); };
  let r = await t.tur(G0);
  let k = gidenler(t.g, KANAL);
  assert.deepEqual(k.map((x) => x.metod), ["sendMediaGroup"]); assert.equal(k[0].media[0].caption, YAZI_5068); // albüm gitti, düğmeli mesaj gitmedi
  assert.match(r.hata, /5068: düğmeli mesaj gitmedi, yeniden denenecek/);
  for (const dk of [1, 2, 3, 4]) r = await t.tur(G0 + dk * 60); // 3. dakikada sıradaki modelin vakti geldi ama düğmeli mesaj hâlâ gitmedi: BEKLER
  assert.deepEqual(gidenler(t.g, KANAL).map((x) => x.metod), ["sendMediaGroup"], "araya başka model girmedi; albüm ikinci kez gitmedi");
  assert.match(r.hata, /5068: düğmeli mesaj gitmedi/);
  kes = false;
  await t.tur(G0 + 5 * 60);
  k = gidenler(t.g, KANAL);
  assert.deepEqual(k.map((x) => x.metod), ["sendMediaGroup", "sendMessage", "sendPhoto"]); // önce düğmeli mesaj, SONRA sıradaki model
  assert.equal(k[1].text, "<b>Order 5068</b>"); assert.deepEqual(k[1].reply_markup, DUGME("5068"));
  const m = await t.model("5068");
  assert.deepEqual(k[1].reply_parameters, { message_id: m.kanalMesaj[0], allow_sending_without_reply: true }); // albümün ilk karesine bağlı: araya bir şey girse de kimin düğmesi olduğu belli
  assert.equal(m.dugme.album, true); assert.ok(m.dugme.mesaj > m.kanalMesaj[1]);
  assert.ok((await t.defter()).some((x) => /^5068 albümünün düğmeli mesajı yeniden denendi, gitti \(6\. deneme\)/.test(x)), (await t.defter()).join("\n"));
  for (const dk of [6, 9, 30, 200]) await t.tur(G0 + dk * 60);
  assert.deepEqual(gidenler(t.g, KANAL).map((x) => x.metod), ["sendMediaGroup", "sendMessage", "sendPhoto"]); // ne albüm ne mesaj ikinci kez
  // 30 dakikadır gitmiyorsa: Venom'a bildirilir, sıra kilitli kalmaz
  const u = ortam({ venom, onay: true, kv: { "duzen:kanal": GECE() } });
  await u.kur();
  u.foto(KAMIL, "Code : 5068 / Size 44-46-48-50", { album: "N1", foto: "N1A", date: G0 - 90 }); u.foto(KAMIL, null, { album: "N1", foto: "N1B", date: G0 - 90 }); u.foto(KAMIL, "5069 44-46", { foto: "N2", date: G0 - 80 });
  const asil2 = globalThis.fetch;
  globalThis.fetch = async (url, istek) => { if (String(url).endsWith("/sendMessage") && JSON.parse(istek.body).chat_id === KANAL) return Response.json({ ok: false, description: "Bad Request: hata" }); return asil2(url, istek); };
  for (let dk = 0; dk <= 31; dk++) await u.tur(G0 + dk * 60);
  assert.ok((await u.kuyruk()).some((x) => x.bot === "kemal" && /5068 albümünün düğmeli mesajı 30 dakikadır kanala gitmiyor/.test(x.konu)), JSON.stringify(await u.kuyruk()));
  assert.deepEqual(gidenler(u.g, KANAL).map((x) => x.metod), ["sendMediaGroup", "sendPhoto"]); // 30 dakika sonra sıra açıldı: sıradaki model çıktı
  globalThis.fetch = asil;
});

test("YENİ YAZI (Patron, 28 Aralık gece): Kamil kartta \"Yeni yazı\" derse Kemal BAŞKA bir vurucu cümle yazar; fotoğraf YENİDEN OKUTULMAZ; eski cümleler tekrar etmez; yazılamazsa kart aynı yazıyla yeniden gider", async () => {
  const yeni1 = { secenekler: [CUMLE, { en: "Quiet entrance. Loud effect.", fr: "Entrée discrète. Effet immédiat." }, CUMLE3], secim: 1 }; // 1. seçenek eski cümlenin aynısı: düşer
  const kotu = { secenekler: [{ en: "Timeless ivory for you.", fr: "Ivoire intemporel pour vous." }], secim: 1 };
  const t = ortam({ ai: [GORDU, yeni1, kotu, kotu, kotu], venom: venomOlur, kv: { "duzen:kanal": { acik: true, site: true } } });
  await t.kur();
  t.foto(KAMIL, "5079 44-46-48-50", { foto: "FY" });
  await t.tur(T0);
  const ilk = await t.model("5079"), oz1 = (await ykOku(t.env, "yk:modeller"))["5079"].y;
  assert.equal(ilk.yazi, YAZI_AI("5079", "44-46-48-50")); assert.deepEqual(t.indirilen, ["FY"]);
  // Kamil "Yeni yazı" dedi (Venom'un kart kaydı)
  await ykYaz(t.env, "yv:kartlar", { 5079: { durum: "yeni", yeni: 1, ozet: oz1, mesaj: 77, zaman: T0 + 10, karar: T0 + 20, kim: "Kamil" } });
  const r = await t.tur(T0 + 60);
  assert.equal(r.hata, null);
  const m = await t.model("5079"), oz2 = (await ykOku(t.env, "yk:modeller"))["5079"].y;
  assert.equal(m.yazi, YAZI_AI("5079", "44-46-48-50", yeni1.secenekler[1])); assert.notEqual(oz2, oz1); assert.equal(oz2, yaziOzeti(m.yazi));
  assert.deepEqual(m.okuma.eski, [CUMLE]); assert.equal(m.okuma.parca, "Blazer Set"); assert.equal(m.yeniYazi, 1); assert.equal(m.maliyet, 0.028); // okuma 0,014 + yeni cümle 0,014
  // fotoğraf yeniden okutulmadı: ikinci çağrı SADECE yazı; fotoğraf yeniden indirilmedi
  assert.equal(t.aiIstek.length, 2); assert.deepEqual(t.aiIstek[1].messages[0].content.map((x) => x.type), ["text"]); assert.deepEqual(t.indirilen, ["FY"]);
  assert.equal(t.aiIstek[1].messages[0].content[0].text, `Piece: Blazer Set\n\nColours: ivory / ivoire\n\nMost eye-catching detail: gold buttons\n\nHooks already turned down for this model (write something clearly different):\n- ${CUMLE.en} / ${CUMLE.fr}\n\nNo recent hooks yet.`);
  assert.match(t.aiIstek[1].system, /You do not see the photo/);
  assert.deepEqual((await ykOku(t.env, "yk:cumleler")).map((x) => [x.kod, x.en]), [["5079", "Quiet entrance. Loud effect."]]);
  assert.ok((await t.defter()).some((x) => x.startsWith(`5079 için yeni cümle yazıldı — "Quiet entrance. Loud effect." (fotoğraf yeniden okutulmadı · 0.014 $) — yeni kart Venom'da — neden: Kamil "Yeni yazı" dedi`)), (await t.defter()).join("\n"));
  assert.equal(gidenler(t.g, KANAL).length, 0); assert.equal(t.g.length, 0); // onay yok: kanala hiçbir şey çıkmaz; Kemal kimseye yazmaz
  await t.tur(T0 + 120); assert.equal(t.aiIstek.length, 2, "eski kart kaydı yeni yazıya ait değil: yeniden yazılmaz");
  // ikinci istek: beyin üç kez kurala uymayan cümle verirse yeni yazı yazılamaz → yazı AYNI kalır, Venom kartı aynı yazıyla yeniden götürür (işaret: yr)
  await ykYaz(t.env, "yv:kartlar", { 5079: { durum: "yeni", yeni: 2, ozet: oz2, mesaj: 78, zaman: T0 + 130, karar: T0 + 140, kim: "Kamil" } });
  await t.tur(T0 + 180); await t.tur(T0 + 301); await t.tur(T0 + 422);
  const idx = (await ykOku(t.env, "yk:modeller"))["5079"];
  assert.equal(t.aiIstek.length, 5); assert.equal(idx.y, oz2); assert.equal(idx.yr, oz2); assert.equal((await t.model("5079")).yazi, m.yazi);
  assert.ok((await t.defter()).some((x) => /^5079 için yeni cümle yazılamadı \(cansız söz var \("Timeless"\)\) — kart aynı yazıyla yeniden gidecek/.test(x)), (await t.defter()).join("\n"));
  await t.tur(T0 + 543); assert.equal(t.aiIstek.length, 5, "yazılamadı işaretinden sonra yeniden denenmez");
});

test("BEKLEYENLER (Patron, 28 Aralık gece): eski tasarımla yazılmış ve paylaşılmamış yazılar geçersiz olur, yeni tasarımla YENİDEN yazılır (fotoğraf yeniden istenmez); eski onay / \"Paylaşma\" sayılmaz; onay almadan kanala hiçbir şey çıkmaz", async () => {
  const t = ortam({ ai: [GORDU, { ...GORDU, parca: "Midi Dress", secenekler: [CUMLE2, CUMLE3, CUMLE], secim: 1 }], venom: venomOlur, kv: { "duzen:kanal": { acik: true, site: true } } });
  await t.kur();
  const eskiYazi = (kod) => `✦ VOLONTE ROSE ✦ · ${kod}\n\nEN · Ivory blazer set with gold buttons.\nSizes 44-46-48-50 · Wholesale\n\nFR · Ensemble blazer ivoire.\nTailles 44-46-48-50 · Vente en gros\n\nRU · Костюм.\nРазмеры 44-46-48-50 · Опт`;
  const eskiModel = (kod, f, ek = {}) => ({ kod, renkler: [], bedenler: "44-46-48-50", medya: [["f", f, { u: `U-${f}`, o: `${f}-o` }]], geldi: T0 - 3600, guncel: T0 - 3600, kim: { id: KAMIL.id, ad: "Kamil" }, mesaj: 40, son: 0, okuma: { parca: { en: "blazer set", fr: "ensemble blazer", ru: "костюм" }, renkler: [{ en: "ivory", fr: "ivoire", ru: "айвори" }], cumle: { en: "Ivory blazer set with gold buttons.", fr: "Ensemble blazer ivoire.", ru: "Костюм." }, foto: `U-${f}` }, yazi: eskiYazi(kod), yaziZaman: T0 - 3500, ...ek });
  await ykYaz(t.env, "yk:m:5079", eskiModel("5079", "E1")); await ykYaz(t.env, "yk:m:5078", eskiModel("5078", "E2")); await ykYaz(t.env, "yk:m:5001", eskiModel("5001", "E3", { son: T0 - 1800, kanalMesaj: [900] }));
  await ykYaz(t.env, "yk:modeller", {
    5079: { geldi: T0 - 3600, g: T0 - 3600, son: 0, y: yaziOzeti(eskiYazi("5079")) },
    5078: { geldi: T0 - 3500, g: T0 - 3500, son: 0, y: yaziOzeti(eskiYazi("5078")) },
    5001: { geldi: T0 - 7200, g: T0 - 7200, son: T0 - 1800, y: yaziOzeti(eskiYazi("5001")), km: 900 }, // kanala ÇIKMIŞ model: dokunulmaz
  });
  // eski kartlar: 5079'a "Paylaşma" basılmış, 5078 eski yazıyla ONAYLANMIŞ ama henüz kanala çıkmamış
  await ykYaz(t.env, "yv:kartlar", { 5079: { durum: "red", ozet: yaziOzeti(eskiYazi("5079")), mesaj: 61, zaman: T0 - 3400, karar: T0 - 3300 }, 5078: { durum: "onay", ozet: yaziOzeti(eskiYazi("5078")), mesaj: 62, zaman: T0 - 3400, karar: T0 - 3300 } });
  const r = await t.tur(T0);
  assert.equal(r.hata, null);
  assert.equal(gidenler(t.g, KANAL).length, 0, "eski yazıyla verilmiş onay sayılmaz: kanala hiçbir şey çıkmadı");
  const idx = await ykOku(t.env, "yk:modeller"), m79 = await t.model("5079"), m78 = await t.model("5078");
  assert.equal(m79.yazi, YAZI_AI("5079", "44-46-48-50")); assert.equal(m78.yazi, YAZI_AI("5078", "44-46-48-50", CUMLE2, undefined, "Midi Dress")); // ikisi de yeni tasarımla (önce gelen önce); cümleler birbirini tekrar etmez
  assert.deepEqual([idx["5079"].t, idx["5078"].t], [3, 3]); assert.equal(idx["5079"].y, yaziOzeti(m79.yazi)); assert.notEqual(idx["5079"].y, yaziOzeti(eskiYazi("5079")));
  assert.ok(!/✦|RU ·|Размеры/.test(m79.yazi + m78.yazi));
  assert.deepEqual(t.indirilen.sort(), ["E1-o", "E2-o"]); assert.equal(t.aiIstek.length, 2); // fotoğraflar kayıttaki kimliklerle okundu: Kamil'den yeniden İSTENMEDİ
  assert.equal(gidenler(t.g, GRUP).length, 0); assert.equal(gidenler(t.g, PATRON.id).length, 0);
  // kanala çıkmış eski model olduğu gibi durur
  assert.equal((await t.model("5001")).yazi, eskiYazi("5001")); assert.equal(idx["5001"].y, yaziOzeti(eskiYazi("5001"))); assert.equal(idx["5001"].t, undefined);
  // eski kart kayıtları yeni yazıya ait değil: sonraki turlarda da kanala çıkmaz; yeni kart onaylanınca çıkar
  for (const dk of [1, 2, 61]) await t.tur(T0 + dk * 60);
  assert.equal(gidenler(t.g, KANAL).length, 0);
  assert.equal(await t.onayla(T0 + 62 * 60), 2); // Kamil YENİ kartları onayladı
  await t.tur(T0 + 63 * 60);
  assert.deepEqual(gidenler(t.g, KANAL).map((x) => x.caption), [m79.yazi]); // eski kartına "Paylaşma" basılmış 5079 YENİ kartı onaylanınca çıktı; 5078 sırada
});

test("ONAY ŞART: Kamil onaylamadan kanala paylaşım YOK; \"paylaşma\" denirse YOK; onaylanan yazı değiştiyse YOK", async () => {
  const t = ortam({ venom: venomOlur, kv: { "duzen:kanal": { acik: true, site: true } } });
  await t.kur();
  t.foto(KAMIL, "3701 siyah 38-44", { foto: "FA" });
  for (const dk of [0, 1, 61, 200]) await t.tur(T0 + dk * 60);
  assert.equal(gidenler(t.g, KANAL).length, 0, "onay kartı cevaplanmadı: paylaşım yok");
  await t.onayla(T0 + 201 * 60, "red");
  await t.tur(T0 + 202 * 60);
  assert.equal(gidenler(t.g, KANAL).length, 0, "Kamil 'paylaşma' dedi");
  const kartlar = await ykOku(t.env, "yv:kartlar");
  kartlar["3701"] = { durum: "onay", ozet: "baskabiryazi", zaman: T0 + 203 * 60, karar: T0 + 203 * 60 };
  await ykYaz(t.env, "yv:kartlar", kartlar);
  await t.tur(T0 + 203 * 60);
  assert.equal(gidenler(t.g, KANAL).length, 0, "onay başka bir yazıya aitti");
  kartlar["3701"].ozet = (await ykOku(t.env, "yk:modeller"))["3701"].y;
  await ykYaz(t.env, "yv:kartlar", kartlar);
  await t.tur(T0 + 204 * 60);
  assert.equal(gidenler(t.g, KANAL).length, 1);
  // onaydan SONRA model gruba yeniden atılırsa eski onay sayılmaz (yeni kart gerekir)
  const u = ortam({ venom: venomOlur, kv: { "duzen:kanal": { acik: true, site: true } } });
  await u.kur();
  u.foto(KAMIL, "3702 siyah 38-44", { foto: "FB", date: T0 - 60 });
  await u.tur(T0); await u.onayla(T0 + 10);
  u.foto(KAMIL, "3702 siyah 38-44", { foto: "FB2", date: T0 + 20 });
  await u.tur(T0 + 60); await u.tur(T0 + 120);
  assert.equal(gidenler(u.g, KANAL).length, 0, "model yeniden geldi: eski onay geçmez");
  assert.equal(await u.onayla(T0 + 130), 1); // yeni kart onaylandı
  await u.tur(T0 + 180);
  assert.deepEqual(gidenler(u.g, KANAL).map((x) => x.metod), ["sendMediaGroup", "sendMessage"]); // iki fotoğrafıyla, bir kez
});

test("BU GECE DÜZENİ: saat / günlük sayı / 60 dk aranmaz; 3 dakikada bir, sessiz; düğmeler tam (site düğmesi wearvolonte.com); süresi dolunca kural 116 kendiliğinden döner", async () => {
  const t = ortam({ venom: venomOlur, onay: true, kv: { "duzen:kanal": GECE() } });
  await t.kur();
  const G0 = GECE_BAS + 2.5 * 3600; // 23:30 — normalde saat dışı
  for (let i = 0; i < 8; i++) t.foto(KAMIL, `37${10 + i} siyah 38-44`, { foto: `G${i}`, mesaj: 400 + i, date: G0 - 100 + i });
  let r = await t.tur(G0);
  assert.equal(r.kanal, "açık (bu gece düzeni)"); assert.equal(r.hata, null);
  const k = () => gidenler(t.g, KANAL);
  assert.equal(k().length, 1); assert.equal(k()[0].disable_notification, true);
  assert.deepEqual(k()[0].reply_markup, DUGME("3710")); // model henüz sitede değil: site düğmesi wearvolonte.com
  await t.tur(G0 + 60); await t.tur(G0 + 120);
  assert.equal(k().length, 1, "3 dakika dolmadan ikincisi yok");
  for (let dk = 3; dk <= 15; dk++) await t.tur(G0 + dk * 60);
  assert.deepEqual(k().map((x) => x.photo), ["G0", "G1", "G2", "G3", "G4", "G5"]); // 0, 3, 6, 9, 12, 15. dakika: günlük 5 sınırı yok
  assert.ok(k().every((x) => x.disable_notification === true));
  assert.ok((await t.defter()).some((x) => /^3710 kanala paylaşıldı \(t\.me\/volonte_official, 1 medya, bu gece düzeni: sessiz\) — neden/.test(x)));
  // gece bitti (09:00): kalan iki model normal kurala göre, sesli; geceki paylaşımlar bugünün 5'ine sayılmaz
  await t.tur(GECE_BIT - 30);
  assert.equal(k().length, 7);
  r = await t.tur(GECE_BIT + 60); // 09:01 — son paylaşımdan 60 dk geçmedi
  assert.equal(k().length, 7); assert.equal(r.kanal, "açık");
  await t.tur(GECE_BIT + 3600);
  assert.equal(k().length, 8); assert.equal(k()[7].disable_notification, undefined);
  assert.equal((await ykOku(t.env, "yk:durum")).paylasimlar.filter((p) => p.gece).length, 7);
  // Model siteye girmeden site düğmesi çevrilmez (modelin kendi sayfası yok); yazıya ve düğmelere dokunulmaz
  t.depo.set("duzen:kanal", JSON.stringify({ acik: true, site: true }));
  t.g.length = 0;
  await t.tur(GECE_BIT + 3700); await t.tur(GECE_BIT + 3800);
  assert.equal(t.g.filter((x) => x.metod === "editMessageReplyMarkup").length, 0);
  assert.equal((await ykOku(t.env, "yk:modeller"))["3710"].sd, 1); // siteye girince çevrilecek (işaretli bekliyor)
  // düğme düzenleme SADECE kanalda: başka hedefe kapalı
  const c = { env: t.env, d: { kanal: { id: KANAL } }, izinli: new Set([String(PATRON.id), String(KANAL)]), gonderim: 0, reddedilen: [] };
  assert.match((await tg(c, "editMessageReplyMarkup", { chat_id: PATRON.id, message_id: 1 })).description, /sadece yeni kanalda/);
});

test("BÜTÇE: gecenin tavanı dolunca fotoğraf OKUTULMAZ, modeller silinmez, sırada bekler; Patron 'devam' deyince okunur; bakiye biterse kayıt düşülür", async () => {
  const t = ortam({ ai: [GORDU, { hata: 402 }, GORDU], kv: { "duzen:kanal": GECE(), "harcama-gun:venom:2026-12-29": "6100000" } });
  await t.kur();
  const G0 = GECE_BAS + 3600;
  t.foto(KAMIL, "5090 44-46", { foto: "P1", mesaj: 501, date: G0 - 90 }); t.foto(KAMIL, "5091 44-46", { foto: "P2", mesaj: 502, date: G0 - 80 });
  let r = await t.tur(G0);
  assert.equal(t.aiIstek.length, 0, "tavan dolu: yapay zekâ çağrısı yok");
  assert.equal(r.model, 2); assert.equal(r.yaziBekleyen, 2); assert.match(r.bekleme, /alt yazı bekliyor \(2 model sırada, silinmedi\): bu gecenin harcama tavanı doldu/);
  // Patron "devam et" dedi (Venom'un kaydı)
  await ykYaz(t.env, "yv:durum", { gunDur: { gun: "2026-12-29", izin: true } });
  r = await t.tur(G0 + 60);
  assert.equal(t.aiIstek.length, 2); assert.equal((await t.model("5090")).yazi, YAZI_AI("5090", "44-46"));
  assert.match(r.bekleme, /yapay zekâ hesabının bakiyesi yok/); assert.equal((await t.model("5091")).yazi, undefined, "bakiye yok: model bekler, kısa kalıba düşmez, silinmez");
  assert.equal(JSON.parse(t.depo.get("duzen:apiBakiye")).bot, "kemal");
  r = await t.tur(G0 + 120);
  assert.equal((await t.model("5091")).yazi, YAZI_AI("5091", "44-46", CUMLE2)); // 5090'ın cümlesi tekrar etmez: sıradaki seçenek
  // gece yarısından sonra da harcama gecenin başladığı güne yazılır (ertesi günün 3 $'ına karışmaz)
  const u = ortam({ ai: [GORDU], kv: { "duzen:kanal": GECE() } });
  await u.kur();
  u.foto(KAMIL, "5092 44-46", { foto: "P3", date: GECE_BAS + 5 * 3600 - 60 });
  await u.tur(GECE_BAS + 5 * 3600); // 02:00
  assert.equal(Number(u.depo.get("harcama-gun:kemal:2026-12-29")), 14000); assert.equal(u.depo.get("harcama-gun:kemal:2026-12-30"), undefined);
  // Kemal'in aylık bütçesi (kitap: 15 $) dolduysa da okutulmaz
  const a = ortam({ ai: [GORDU], kv: { "harcama-ay:kemal:2026-12": "15000000" } });
  await a.kur();
  a.foto(KAMIL, "5093 44-46", { foto: "P4" });
  r = await a.tur(T0);
  assert.equal(a.aiIstek.length, 0); assert.match(r.bekleme, /kemal bu ayın bütçesini doldurdu \(kural 74\)/);
});

test("TEK TUR: önceki tur sürerken ikinci tur çalışmaz (aynı fotoğraf iki kez okutulmaz, aynı model iki kez gitmez); kilit 170 sn sonra kendiliğinden düşer", async () => {
  const t = ortam();
  await t.kur();
  await ykYaz(t.env, "yk:kilit", { zaman: T0 });
  t.foto(KAMIL, "3701 siyah 38-44", { foto: "FA" });
  assert.deepEqual(await t.tur(T0 + 60), { durum: "önceki tur sürüyor" });
  assert.equal((await t.tur(T0 + 171)).model, 1);
});

// =====================================================================================================================
// SELİN — SİTE ADIMI (Patron, 28 Aralık gece — kural 118, 119): onaylanan ve kanala çıkan model siteye girer; yazı aynen; yapay zekâ yok
// =====================================================================================================================
const SITE_KANAL = { "duzen:kanal": { acik: true, site: true } };
const albumFoto = (t, n, caption, ek = {}) => t.gelen.push({ update_id: 800 + n, message: { message_id: 300 + n, date: T0 - 60, chat: { id: GRUP, type: "supergroup", title: "VOLONTE Yeni Modeller" }, from: KAMIL, media_group_id: ek.album || "A1", ...(caption ? { caption } : {}),
  ...(ek.video ? { video: { file_id: ek.video, file_unique_id: `U${n}`, ...(ek.kapak ? { thumbnail: { file_id: ek.kapak } } : {}) } } : { photo: [{ file_id: `k${n}-800`, file_unique_id: `U${n}`, width: 600, height: 800 }, { file_id: `k${n}-1280`, file_unique_id: `U${n}`, width: 960, height: 1280 }] }) } });

test("SELİN (site, kural 119): Kamil onaylayıp kanala çıkan model siteye girer — AYNI vurucu cümle ve parça adı; kod, renk, beden kendi yerinde; imza, adres, düğme siteye girmez; yapay zekâ yok; ikinci kez girmez; site düğmesi modelin sayfasına çevrilir", async () => {
  const sorular = [];
  const venom = { isKapisi: async (g) => { sorular.push(g); return { izin: true, kitap: kitapSurumu(kitap) }; } };
  const t = ortam({ ai: [GORDU], venom, site: true, kv: SITE_KANAL });
  await t.kur();
  albumFoto(t, 1, "Code : 5068 / Size 44-46-48-50"); albumFoto(t, 2, null); albumFoto(t, 3, null, { video: "V3", kapak: "T3" });
  const r1 = await t.tur(T0);
  assert.equal(r1.sirada, 1); assert.equal(r1.sitede, 0); assert.equal(t.siteListe(), null, "onaylanıp kanala çıkmadan siteye girmez");
  await t.onayla(T0 + 30);
  const r = await t.tur(T0 + 60); // onaylandı → kanala çıkar → aynı turda Selin siteye koyar
  assert.equal(r.hata, null); assert.equal(r.siteHata, null); assert.equal(r.sitede, 1); assert.equal(r.siteBekleyen, 0);
  assert.equal(gidenler(t.g, KANAL).filter((x) => x.metod === "sendMediaGroup").length, 1);
  const son = (await t.model("5068")).son;
  assert.deepEqual(t.siteListe(), [{
    kod: "5068", baslik: "Blazer Set", bedenler: "44-46-48-50", renkler: [{ en: "ivory", fr: "ivoire", ru: "" }], // parça adı sitenin başlığında
    aciklama: { en: CUMLE.en, fr: CUMLE.fr, ru: "" }, // Kemal'in onaylanan vurucu cümlesi, harfi harfine (Rusça yok: site o dilde İngilizceyi gösterir)
    fotolar: [`yeni/5068/${son}-1.jpg`, `yeni/5068/${son}-2.jpg`], videolar: [`yeni/5068/${son}-v3.mp4`], eklenme: new Date(son * 1000).toISOString(),
  }]);
  const yazi = JSON.stringify(t.siteListe());
  for (const yok of ["✦", "VOLONTE ROSE", "Live your life", "Laleli", "Wholesale", "Vente en gros", "En gros", "wa.me", "t.me", "WhatsApp", "Ask price", "Price", "Website", "#", "http", "Nº", "<b>", "blockquote"]) assert.ok(!yazi.includes(yok), `site kaydında "${yok}" olmamalı`);
  assert.deepEqual([...t.siteDepo.keys()].sort(), [`f/5068/${son}-1.jpg`, `f/5068/${son}-2.jpg`, `f/5068/${son}-v3.mp4`, "liste"]);
  assert.equal(new Uint8Array(t.siteDepo.get(`f/5068/${son}-1.jpg`))[0], 255);
  assert.deepEqual(t.indirilen, ["k1-800", "k2-800", "V3", "k1-1280", "k2-1280", "V3"]); // onay kartı + okuma için orta boy (BİR kez); site için en büyük boy
  assert.equal(t.aiIstek.length, 1, "site için ayrı yapay zekâ çağrısı YOK"); assert.equal(t.depo.get("harcama-gun:selin:2026-12-29"), undefined);
  // kapı: Selin adına, site_yeni_model; yazının özeti gider
  const s = sorular.filter((x) => x.is === "site_yeni_model");
  assert.equal(s.length, 1); assert.deepEqual([s[0].bot, s[0].kod, s[0].foto, s[0].video, s[0].duzeltme], ["selin", "5068", 2, 1, false]);
  assert.ok((await t.selinDefter()).some((x) => /^5068 siteye girdi \(2 fotoğraf, 1 video\) — neden: Kamil onayladı, kanala çıktı; site yazısı onaylanan alt yazının aynısı — kural 119/.test(x)), (await t.selinDefter()).join("\n"));
  assert.deepEqual(await ykOku(t.env, "ys:liste"), t.siteListe(), "asıl liste ortak depoda da aynı");
  // sonraki tur: paylaşımın "🌐 Website" düğmesi modelin sitedeki KENDİ sayfasına çevrilir (sadece düğme; yazıya dokunulmaz)
  t.g.length = 0; const n = t.indirilen.length;
  await t.tur(T0 + 120);
  const dm = (await t.model("5068")).dugme;
  assert.deepEqual(t.g.map((x) => [x.metod, x.chat_id, x.message_id]), [["editMessageReplyMarkup", KANAL, dm.mesaj]]); assert.deepEqual(t.g[0].reply_markup, DUGME("5068", true));
  assert.equal(t.g[0].reply_markup.inline_keyboard[1][1].url, "https://www.wearvolonte.com/#model/5068"); assert.equal(dm.sayfa, true);
  // sonraki turlar: yeniden indirmez, yeniden sormaz, mesaj atmaz, düğmeyi ikinci kez çevirmez
  t.g.length = 0;
  await t.tur(T0 + 180); await t.tur(T0 + 240);
  assert.equal(t.indirilen.length, n); assert.equal(sorular.filter((x) => x.is === "site_yeni_model").length, 1); assert.equal(t.g.length, 0);
});

test("SELİN (site): Venom durdurursa ya da Venom'a ulaşılamazsa model siteye GİRMEZ; site deposu bağlı değilse adım çalışmaz; onaylanmayan model hiç girmez", async () => {
  const venom = (site) => ({ isKapisi: async (g) => (g.is === "site_yeni_model" ? site : { izin: true, kitap: kitapSurumu(kitap) }) });
  for (const [ad, v, bekleme] of [["Venom durdurdu", { izin: false, kitap: kitapSurumu(kitap), neden: "deneme: durduruldu" }, /Venom durdurdu: deneme: durduruldu/], ["Venom yok", null, /Venom'a ulaşılamadı/], ["Venom eski baskı", { izin: true, kitap: "2020-01-01.1" }, /okumadan cevap verdi/]]) {
    const t = ortam({ onay: true, venom: venom(v), site: true, kv: SITE_KANAL });
    await t.kur();
    t.foto(KAMIL, "Code : 5068 / Size 44-46-48-50");
    const r = await t.tur(T0); // onay: true → aynı çağrıda onaylanır, kanala çıkar, Selin kapıya sorar
    assert.equal(gidenler(t.g, KANAL).length, 1, ad); // kanala çıktı
    assert.equal(t.siteListe(), null, ad); assert.equal(r.sitede, 0, ad); assert.equal(r.siteBekleyen, 1, ad); assert.match(r.siteHata, bekleme, ad);
    assert.equal([...t.siteDepo.keys()].length, 0, `${ad}: kapıdan geçmeden fotoğraf da yazılmaz`);
  }
  // site deposu bağlı değil: Kemal'in işi aynen sürer, site alanları boş
  const u = ortam({ onay: true, venom: venomOlur, kv: SITE_KANAL });
  await u.kur(); u.foto(KAMIL, "Code : 5068 / Size 44-46-48-50");
  await u.tur(T0); const ru = await u.tur(T0 + 60);
  assert.equal(gidenler(u.g, KANAL).length, 1); assert.equal(ru.sitede, null); assert.equal(ru.hata, null);
  // "Paylaşma" denen model kanala da siteye de girmez
  const w = ortam({ venom: venomOlur, site: true, kv: SITE_KANAL });
  await w.kur(); w.foto(KAMIL, "Code : 5068 / Size 44-46-48-50");
  await w.tur(T0); await w.onayla(T0, "red"); await w.tur(T0 + 60); await w.tur(T0 + 120);
  assert.equal(gidenler(w.g, KANAL).length, 0); assert.equal(w.siteListe(), null);
});

test("SELİN (site): sadece video gelen modelde kapak = videonun küçük görüntüsü; 20 MB'tan büyük video siteye alınmaz ama fotoğraflar girer; fotoğraf inmezse model bekler, Venom'a bildirilir", async () => {
  const t = ortam({ onay: true, venom: venomOlur, site: true, kv: SITE_KANAL, boyut: { VBUYUK: 30 * 1024 * 1024 } });
  await t.kur();
  t.foto(KAMIL, "Code : 5068 / Size 44-46-48-50", { video: "V1", kapak: "T1" });
  await t.tur(T0); await t.tur(T0 + 60);
  const son = (await t.model("5068")).son;
  assert.deepEqual([t.siteListe()[0].fotolar, t.siteListe()[0].videolar], [[`yeni/5068/${son}-k.jpg`], [`yeni/5068/${son}-v1.mp4`]]);
  assert.deepEqual(t.siteListe()[0].aciklama, { en: CUMLE.en, fr: CUMLE.fr, ru: "" }); // vurucu cümle videonun küçük görüntüsünden; beden ve kod yine yerinde
  assert.equal(t.siteListe()[0].bedenler, "44-46-48-50");
  // ikinci model: fotoğraf + çok büyük video
  albumFoto(t, 1, "Code : 5070 / Size 36-38", { album: "B1" }); albumFoto(t, 2, null, { album: "B1", video: "VBUYUK", kapak: "T2" });
  await t.tur(T0 + 3700); await t.tur(T0 + 3760);
  const m2 = t.siteListe().find((x) => x.kod === "5070");
  assert.equal(m2.fotolar.length, 1); assert.deepEqual(m2.videolar, []);
  assert.ok((await t.selinDefter()).some((x) => /^5070 siteye girdi \(1 fotoğraf; 1 video siteye alınamadı/.test(x)));
  assert.deepEqual(t.siteListe().map((x) => x.kod), ["5070", "5068"], "en yeni model başta");
  // üçüncü model: fotoğrafın kendisi çok büyük bildirilirse inmez → Kemal üç kez dener, sonra CÜMLESİZ PAYLAŞMAZ (Patron, 29 Aralık): grupta Kamil'e sorar,
  // model bekler (kanala da siteye de çıkmaz), Venom'a bildirilir
  const z = ortam({ onay: true, venom: venomOlur, site: true, kv: SITE_KANAL, boyut: { DEV: 15 * 1024 * 1024 } });
  await z.kur(); z.foto(KAMIL, "Code : 5071 / Size 36-38", { foto: "DEV" });
  let rz = await z.tur(T0);
  assert.match(rz.hata, /^5071: fotoğraf çok büyük/); assert.equal(rz.yaziBekleyen, 1); assert.equal(gidenler(z.g, KANAL).length, 0);
  await z.tur(T0 + 301); await z.tur(T0 + 602);
  assert.ok((await z.kuyruk()).some((x) => x.bot === "kemal" && /5071 fotoğrafı 3 kez okunamadı — cümlesiz paylaşılmıyor, grupta Kamil'e soruldu; model bekliyor/.test(x.konu)), JSON.stringify(await z.kuyruk()));
  const zs = gidenler(z.g, GRUP);
  assert.equal(zs.length, 1); assert.match(zs[0].text, /^5071: fotoğrafı okuyamadım, vurucu cümleyi yazamadım; cümlesiz paylaşmıyorum\. Daha net bir fotoğraf atın/);
  for (const sn of [903, 1300, 4000, 8000]) rz = await z.tur(T0 + sn); // sonraki turlar: model bekler — yazı yok, kanala ve siteye çıkmaz, yeniden sorulmaz
  assert.equal(rz.soruda, 1); assert.equal((await z.model("5071")).yazi, undefined);
  assert.equal(gidenler(z.g, KANAL).length, 0); assert.equal(z.siteListe(), null); assert.equal(gidenler(z.g, GRUP).length, 1);
  assert.equal(z.g.filter((x) => x.chat_id !== GRUP).length, 0, "Patron'a ve kanala hiçbir şey gitmez");
});

test("KANALDA DÜZELTME (kural 119): kanaldaki yazı sonradan düzeltilirse sitedeki yazı da düzelir (kapıdan geçerek); fotoğraflar aynı kalır; kurala uymayan düzeltme siteye alınmaz", async () => {
  const sorular = [];
  const venom = { isKapisi: async (g) => { sorular.push(g); return { izin: true, kitap: kitapSurumu(kitap) }; } };
  const t = ortam({ ai: [GORDU], onay: true, venom, site: true, kv: SITE_KANAL });
  await t.kur();
  t.foto(KAMIL, "Code : 5068 / Size 44-46-48-50");
  await t.tur(T0); await t.tur(T0 + 60);
  const m = await t.model("5068"), once = t.siteListe()[0];
  assert.equal(once.aciklama.en, CUMLE.en); assert.equal(once.baslik, "Blazer Set");
  // düğme eklenmesi gibi yazıyı değiştirmeyen düzenleme (Telegram yazıyı düz haliyle bildirir): iş yok
  t.kanalDuzelt(m.kanalMesaj[0], htmlDuz(m.yazi)); await t.tur(T0 + 120);
  assert.equal(sorular.filter((x) => x.is === "site_yeni_model").length, 1);
  // gerçek düzeltme: cümle ve beden değişti, renk satırı yazıdan çıkarıldı
  const yeni = "Tailored to turn every head.\nTaillé pour faire tourner les têtes.\n\nNº 5068 · Blazer Set\n44 – 46 – 48\n\nVOLONTE ROSE · Live your life\nLaleli, Istanbul · Wholesale · En gros";
  t.kanalDuzelt(m.kanalMesaj[0], yeni); t.kanalDuzelt(m.kanalMesaj[0], yeni, { kanal: ESKI_KANAL }); t.kanalDuzelt(99999, "Other.\nAutre.\n\nNº 5068\n44");
  const r = await t.tur(T0 + 180);
  assert.equal(r.siteHata, null);
  const sonra = t.siteListe()[0];
  assert.deepEqual(sonra.aciklama, { en: "Tailored to turn every head.", fr: "Taillé pour faire tourner les têtes.", ru: "" }); assert.equal(sonra.baslik, "Blazer Set");
  assert.equal(sonra.bedenler, "44-46-48"); assert.deepEqual(sonra.renkler, [], "yazıdan çıkarılan renk sitenin renk yerinden de çıkar");
  assert.deepEqual([sonra.fotolar, sonra.eklenme], [once.fotolar, once.eklenme]);
  const d = sorular.filter((x) => x.is === "site_yeni_model" && x.duzeltme);
  assert.equal(d.length, 1); assert.equal((await t.model("5068")).kanalYazi, yeni); assert.equal((await t.model("5068")).yazi, m.yazi, "onaylanan yazı kayıtta durur");
  assert.ok((await t.selinDefter()).some((x) => /^5068 site yazısı düzeltildi \(kanaldaki düzeltmeye göre\)/.test(x)));
  // kurala uymayan düzeltme (kumaş adı): site DEĞİŞMEZ, Venom'a bildirilir
  t.kanalDuzelt(m.kanalMesaj[0], yeni.replace("to turn every head", "in pure silk"));
  const r2 = await t.tur(T0 + 240);
  assert.match(r2.siteHata, /5068: kanaldaki düzeltme siteye alınmadı — site yazısı: kumaş/);
  assert.deepEqual(t.siteListe()[0].aciklama, sonra.aciklama);
  assert.ok((await t.kuyruk()).some((x) => x.bot === "selin" && /5068 kanaldaki yazı düzeltmesi siteye alınmadı/.test(x.konu)));
  assert.equal(t.g.filter((x) => x.chat_id !== KANAL).length, 0, "düzeltme için kimseye mesaj yazılmaz");
});

// =====================================================================================================================
// PATRON, 29 ARALIK GECE: paylaşım kilidi · son satır "En gros" geçişi · cümlesiz paylaşım yok
// =====================================================================================================================
test("PAYLAŞIM KİLİDİ (Patron, 29 Aralık gece): 'dur' varken kanal AÇIK ve model onaylı olsa da Kemal paylaşmaz, Selin siteye yeni model koymaz; hiçbir şey silinmez; kilit kalkınca ESKİ onay sayılmaz (yeni kart gerekir); beklemeye alınan model çıkmaz", async () => {
  const DUR = { acik: true, site: true, dur: { zaman: T0 - 100, neden: "Patron durdurdu" } };
  const t = ortam({ venom: venomOlur, site: true, kv: { "duzen:kanal": DUR } });
  await t.kur();
  t.foto(KAMIL, "3701 siyah 38-44", { foto: "FA", date: T0 - 90 }); t.foto(KAMIL, "3702 bej 46-52", { foto: "FB", date: T0 - 80 });
  let r = await t.tur(T0);
  assert.equal(r.kanal, "durduruldu (Patron)"); assert.equal(r.sirada, 2, "modeller silinmedi, sırada bekliyor");
  await t.onayla(T0 + 10); // eski onaylar (durdurmadan önce / durdurulmuşken verilmiş)
  for (const dk of [1, 61, 200]) r = await t.tur(T0 + dk * 60);
  assert.equal(gidenler(t.g, KANAL).length, 0, "durdurulmuşken kanala hiçbir şey çıkmaz"); assert.equal(t.siteListe(), null); assert.ok(!t.cagri.includes("getChat"), "kanala bakmaz bile");
  assert.equal(r.sirada, 2); assert.equal(r.hata, null);
  // durdurulmuşken kanala ÇIKMIŞ ama siteye girmemiş model varsa Selin onu da koymaz (yeni model = bekler)
  const idx0 = await ykOku(t.env, "yk:modeller"), m0 = await t.model("3701");
  await ykYaz(t.env, "yk:m:3799", { ...m0, kod: "3799", son: T0 - 500, kanalMesaj: [777], yazi: m0.yazi.replace("3701", "3799") });
  await ykYaz(t.env, "yk:modeller", { ...idx0, 3799: { geldi: T0 - 900, g: T0 - 900, son: T0 - 500, y: yaziOzeti(m0.yazi.replace("3701", "3799")), t: 3, km: 777 } });
  r = await t.tur(T0 + 201 * 60);
  assert.equal(t.siteListe(), null, "durdurulmuşken siteye yeni model girmez"); assert.equal(r.siteBekleyen, 1);
  // Patron "paylaşım başlasın" dedi: dur kalkar; onayBasi = o an → önceki onaylar GEÇERSİZ
  const BAS = T0 + 300 * 60;
  await t.env.KAYIT.put("duzen:kanal", JSON.stringify({ acik: true, site: true, onayBasi: BAS, beklet: ["3702"] }));
  r = await t.tur(BAS + 60);
  assert.equal(r.kanal, "açık"); assert.equal(gidenler(t.g, KANAL).length, 0, "eski onayla kanala çıkmaz");
  assert.deepEqual(t.siteListe().map((x) => x.kod), ["3799"], "kilit kalkınca kanaldaki model siteye girer");
  // yeni kartlar onaylandı (zamanı onayBasi'ndan sonra): 3701 çıkar; 3702 beklemede (Patron seçmedi) — çıkmaz, silinmez
  const kartlar = await ykOku(t.env, "yv:kartlar");
  for (const k of ["3701", "3702"]) kartlar[k] = { ...kartlar[k], zaman: BAS + 100, karar: BAS + 110 };
  await ykYaz(t.env, "yv:kartlar", kartlar);
  for (const dk of [2, 63, 125, 190]) r = await t.tur(BAS + dk * 60);
  const cikan = () => gidenler(t.g, KANAL).filter((x) => x.metod === "sendPhoto").map((x) => x.caption);
  assert.deepEqual(cikan(), [YAZI_AI("3701", "38-44", CUMLE, "Black · Noir")]);
  assert.ok((await t.model("3702")).yazi, "beklemedeki model silinmedi"); assert.equal(r.sirada, 1);
  // bekletme kalkınca o da çıkar
  await t.env.KAYIT.put("duzen:kanal", JSON.stringify({ acik: true, site: true, onayBasi: BAS }));
  await t.tur(BAS + 260 * 60);
  assert.deepEqual(cikan().map((x) => x.split("\n")[3]), ["<blockquote><b>Nº 3701</b> · Blazer Set", "<blockquote><b>Nº 3702</b> · Blazer Set"]);
});

test("GEÇİŞ (Patron, 29 Aralık gece — son satır \"En gros\"): 28 Aralık tasarımıyla yazılmış, paylaşılmamış yazı AYNI cümleyle yeniden kurulur — fotoğraf okutulmaz, yapay zekâ çağrılmaz; yazı değiştiği için eski onay sayılmaz; kanala çıkmış yazıya dokunulmaz", async () => {
  const t = ortam({ ai: [], venom: venomOlur, kv: { "duzen:kanal": { acik: true, site: true } } });
  await t.kur();
  const eskiSon = "Laleli, Istanbul · Wholesale · Vente en gros";
  const eski = (kod) => YAZI_AI(kod, "44-46-48-50").replace("Laleli, Istanbul · Wholesale · En gros", eskiSon);
  const kayit = (kod, f, ek = {}) => ({ kod, renkler: [], bedenler: "44-46-48-50", medya: [["f", f, { u: `U-${f}`, o: `${f}-o` }]], geldi: T0 - 3600, guncel: T0 - 3600, kim: { id: KAMIL.id, ad: "Kamil" }, mesaj: 40, son: 0, okuma: { parca: "Blazer Set", renkler: [{ en: "ivory", fr: "ivoire" }], detay: "gold buttons", cumle: CUMLE, foto: "x" }, yazi: eski(kod), yaziZaman: T0 - 3500, duzen: 2, kart: { [`U-${f}`]: 6 }, ...ek });
  await ykYaz(t.env, "yk:m:6001", kayit("6001", "G1")); await ykYaz(t.env, "yk:m:6002", kayit("6002", "G2", { son: T0 - 1800, kanalMesaj: [901] }));
  await ykYaz(t.env, "yk:modeller", { 6001: { geldi: T0 - 3600, g: T0 - 3600, son: 0, y: yaziOzeti(eski("6001")), t: 2 }, 6002: { geldi: T0 - 7200, g: T0 - 7200, son: T0 - 1800, y: yaziOzeti(eski("6002")), t: 2, km: 901, sd: 1, st: T0 - 1700 } });
  await ykYaz(t.env, "yv:kartlar", { 6001: { durum: "onay", ozet: yaziOzeti(eski("6001")), mesaj: 61, zaman: T0 - 3400, karar: T0 - 3300 } }); // eski yazıyla ONAYLI
  const r = await t.tur(T0);
  assert.equal(r.hata, null); assert.equal(t.aiIstek.length, 0, "geçiş yapay zekâsız"); assert.deepEqual(t.indirilen, [], "fotoğraf yeniden indirilmedi / okutulmadı");
  const m = await t.model("6001"), idx = await ykOku(t.env, "yk:modeller");
  assert.equal(m.yazi, YAZI_AI("6001", "44-46-48-50")); assert.ok(m.yazi.endsWith("Laleli, Istanbul · Wholesale · En gros")); assert.deepEqual(m.okuma.cumle, CUMLE);
  assert.deepEqual([idx["6001"].t, idx["6001"].y], [3, yaziOzeti(m.yazi)]);
  assert.equal(gidenler(t.g, KANAL).length, 0, "eski yazıya verilmiş onay yeni yazı için sayılmaz"); assert.equal(gidenler(t.g, GRUP).length, 0);
  // kanala çıkmış model olduğu gibi durur (kanaldaki yazı ve düğmeler değiştirilmez)
  assert.equal((await t.model("6002")).yazi, eski("6002")); assert.equal(idx["6002"].t, 2); assert.equal(t.g.filter((x) => /^edit/.test(x.metod)).length, 0);
  // yeni kart onaylanınca yeni son satırla ve "💬 Price" düğmesiyle çıkar
  await t.onayla(T0 + 30);
  await t.tur(T0 + 60);
  const k = gidenler(t.g, KANAL);
  assert.equal(k.length, 1); assert.equal(k[0].caption, YAZI_AI("6001", "44-46-48-50")); assert.deepEqual(k[0].reply_markup, DUGME("6001")); assert.equal(k[0].reply_markup.inline_keyboard[1][0].text, "💬 Price");
});

test("CÜMLESİZ PAYLAŞIM YOK (Patron, 29 Aralık gece): yapay zekâ yoksa modeller bekler; fotoğraf okunamazsa grupta Kamil'e BİR kez sorulur ve model bekler; \"renk yok\" soruyu kapatmaz; Kamil rengi yazarsa cümle o renkten, daha net fotoğraf atarsa baştan okunur; Patron'a hiçbir şey gitmez", async () => {
  // 1) Kemal'in yapay zekâ anahtarı yok: cümlesiz yazı hazırlanmaz; model silinmez, bekler; kimseye mesaj gitmez
  const a = ortam({ ai: null, onay: true, venom: venomOlur, kv: { "duzen:kanal": { acik: true, site: true } } });
  await a.kur();
  a.foto(KAMIL, "3701 siyah 38-44", { foto: "FA" });
  let r;
  for (const dk of [0, 1, 61]) r = await a.tur(T0 + dk * 60);
  assert.equal((await a.model("3701")).yazi, undefined); assert.equal(r.yaziBekleyen, 1); assert.equal(r.sirada, 0);
  assert.match(r.bekleme, /alt yazı bekliyor \(1 model sırada, silinmedi\): yapay zekâ anahtarı bağlı değil/);
  assert.equal(a.g.length, 0, "kanala, gruba, Patron'a hiçbir şey gitmez");
  // 2) beynin cevabı üç kez kullanılamadı → 3. denemede gruba TEK soru; model bekler (yeniden denenmez, kanala çıkmaz)
  const mavi = { secenekler: [{ en: "Blue enough to stop traffic.", fr: "Un bleu qui arrête la rue." }, CUMLE2, CUMLE3], secim: 1 };
  const t = ortam({ ai: [{ hata: 400 }, { hata: 400 }, { hata: 400 }, mavi, GORDU], onay: true, venom: venomOlur, kv: { "duzen:kanal": { acik: true, site: true } } });
  await t.kur();
  t.foto(KAMIL, "5090 44-46", { foto: "KOTU", mesaj: 221, date: T0 - 90 });
  await t.tur(T0); await t.tur(T0 + 301);
  assert.equal(gidenler(t.g, GRUP).length, 0, "ilk iki denemede sorulmaz");
  r = await t.tur(T0 + 602);
  const soru = gidenler(t.g, GRUP);
  assert.equal(soru.length, 1); assert.equal(soru[0].reply_parameters.message_id, 221);
  assert.equal(soru[0].text, "5090: fotoğrafı okuyamadım, vurucu cümleyi yazamadım; cümlesiz paylaşmıyorum. Daha net bir fotoğraf atın ya da modelin rengini bu mesaja cevap olarak yazın (örnek: 5090 siyah beyaz).");
  assert.equal(r.soruda, 1); assert.equal((await t.model("5090")).yazi, undefined);
  assert.ok((await t.kuyruk()).some((x) => x.bot === "kemal" && /5090 fotoğrafı 3 kez okunamadı — cümlesiz paylaşılmıyor, grupta Kamil'e soruldu; model bekliyor/.test(x.konu)));
  for (const dk of [20, 60, 300]) await t.tur(T0 + dk * 60);
  assert.equal(gidenler(t.g, GRUP).length, 1, "bir kez sorulur (hatırlatma yok)"); assert.equal(t.aiIstek.length, 3, "beklerken yapay zekâ harcanmaz"); assert.equal(gidenler(t.g, KANAL).length, 0);
  // 3) "renk yok" cevabı soruyu KAPATMAZ: model beklemeye devam eder (eskiden cümlesiz paylaşılırdı)
  t.yazi(KAMIL, "renk yok", { date: T0 + 301 * 60, cevap: soru[0].message_id || 9001 });
  t.yazi(KAMIL, "5090 renk yok", { date: T0 + 301 * 60 });
  r = await t.tur(T0 + 302 * 60);
  assert.equal(r.soruda, 1); assert.equal(t.aiIstek.length, 3); assert.equal(gidenler(t.g, KANAL).length, 0);
  // 4) Kamil rengi yazdı → fotoğraf okutulmadan cümle o renkten yazılır; onaylanınca kanala cümleli çıkar
  t.yazi(KAMIL, "5090 mavi", { date: T0 + 303 * 60 });
  await t.tur(T0 + 304 * 60); await t.tur(T0 + 305 * 60);
  assert.equal(t.aiIstek.length, 4); assert.deepEqual(t.aiIstek[3].messages[0].content.map((x) => x.type), ["text"], "fotoğraf okutulmadı: sadece yazı");
  assert.equal(gidenler(t.g, KANAL).at(-1).caption, `<b>Blue enough to stop traffic.</b>\n<i>Un bleu qui arrête la rue.</i>\n\n<blockquote><b>Nº 5090</b>\nBlue · Bleu\n44 – 46</blockquote>\n\n${IMZA}`);
  assert.equal(gidenler(t.g, PATRON.id).length, 0, "Patron'a hiçbir şey gitmez");
  // 5) soruda bekleyen modele Kamil DAHA NET FOTOĞRAF atarsa model baştan okunur (cümle fotoğraftan)
  const u = ortam({ ai: [{ hata: 400 }, { hata: 400 }, { hata: 400 }, GORDU], venom: venomOlur, kv: { "duzen:kanal": { acik: true, site: true } } });
  await u.kur();
  u.foto(KAMIL, "5091 44-46", { foto: "KOTU2", mesaj: 231, date: T0 - 90 });
  await u.tur(T0); await u.tur(T0 + 301); await u.tur(T0 + 602);
  assert.equal(gidenler(u.g, GRUP).length, 1);
  u.foto(KAMIL, "5091 44-46", { foto: "NET2", mesaj: 232, date: T0 + 700 });
  r = await u.tur(T0 + 760);
  assert.equal(u.aiIstek.length, 4); assert.ok(u.aiIstek[3].messages[0].content.some((x) => x.type === "image"), "yeni fotoğraf okundu");
  assert.equal((await u.model("5091")).yazi, YAZI_AI("5091", "44-46")); assert.equal(r.soruda, 0); assert.equal(r.sirada, 1);
});

test("MODEL LİSTESİ (Patron, 29 Aralık gece): Kemal modellerin grup / kanal mesaj numaralarını ortak kayda bırakır (fotoğraf ayıklama listesinin linkleri); sadece okur, 30 dakikada bir yeniler", async () => {
  const t = ortam({ onay: true, venom: venomOlur, kv: { "duzen:kanal": { acik: true, site: true } } });
  await t.kur();
  t.foto(KAMIL, "3701 siyah 38-44", { foto: "FA", mesaj: 301, date: T0 - 90 }); t.foto(KAMIL, "3702 bej 46-52", { foto: "FB", mesaj: 302, date: T0 - 80 });
  await t.tur(T0);
  const l = JSON.parse(t.depo.get("yk:liste"));
  assert.deepEqual([l.zaman, l.model, l.cikan, l.grup], [T0, 2, 1, GRUP]);
  assert.deepEqual(Object.keys(l.modeller).sort(), ["3701", "3702"]);
  const a = l.modeller["3701"], b = l.modeller["3702"];
  assert.deepEqual([a.grupMesaj, a.son > 0, a.kanalMesaj.length, a.medya], [301, true, 1, [["f", "FA"]]]); // 3701 kanala çıktı: kanal mesaj numarası listede
  assert.deepEqual([b.grupMesaj, b.son, b.kanalMesaj, b.yazi, b.soruda], [302, 0, [], true, false]); // 3702 sırada
  const once = t.depo.get("yk:liste");
  await t.tur(T0 + 600);
  assert.equal(t.depo.get("yk:liste"), once, "değişiklik yokken 30 dakika dolmadan yeniden yazılmaz");
  await t.tur(T0 + 3700); // 60 dk geçti: 3702 de çıktı; liste yenilendi
  const l2 = JSON.parse(t.depo.get("yk:liste"));
  assert.equal(l2.zaman, T0 + 3700); assert.ok(l2.modeller["3702"].son > 0); assert.equal(l2.modeller["3702"].kanalMesaj.length, 1);
});

test("PATRON'UN RENK DÜZELTMESİ (29 Aralık sabah — \"bordosu ve siyahı var: iki renk birlikte yazılsın\"): renk satırı Patron'un renkleriyle yeniden kurulur; fotoğraf okutulmaz, cümle aynı kalır; eski onay düşer; tanınmayan renk yazılmaz; paylaşılmış modele dokunulmaz", async () => {
  const t = ortam({ venom: venomOlur, kv: SITE_KANAL });
  await t.kur();
  t.foto(KAMIL, "Code : 5076 / Size 44-46-48-50", { foto: "FA", date: T0 - 90 }); t.foto(KAMIL, "Code : 5077 / Size 38-40", { foto: "FB", date: T0 - 80 });
  await t.tur(T0);
  const m0 = await t.model("5076"), ai0 = t.aiIstek.length;
  assert.equal(m0.yazi, YAZI_AI("5076", "44-46-48-50")); // fotoğraftan okunan renk: Ivory
  await t.onayla(T0 + 5); // eski onay (renk düzeltmesinden önce)
  await t.env.KAYIT.put("duzen:kanal", JSON.stringify({ acik: false, site: true, renk: { 5076: ["bordo", "siyah"], 5077: ["bordo", "gökkuşağı"], 9999: ["siyah"] } }));
  let r = await t.tur(T0 + 60);
  const m1 = await t.model("5076"), idx = await ykOku(t.env, "yk:modeller");
  assert.equal(m1.yazi, YAZI_AI("5076", "44-46-48-50", CUMLE, "Burgundy &amp; Black · Bordeaux &amp; Noir"), "iki renk tek satırda; cümle ve parça adı aynı");
  assert.deepEqual(m1.renkler, ["bordo", "siyah"]); assert.equal(idx["5076"].y, yaziOzeti(m1.yazi)); assert.equal(idx["5076"].t, 3);
  assert.equal(t.aiIstek.length, ai0, "fotoğraf yeniden okutulmaz, yapay zekâ çağrılmaz");
  assert.notEqual((await ykOku(t.env, "yv:kartlar"))["5076"].ozet, idx["5076"].y, "yazı değişti: eski onay bu yazı için sayılmaz (yeni kart gider)");
  assert.equal((await t.model("5077")).yazi, YAZI_AI("5077", "38-40", HAVUZ[1]), "tanınmayan renk: yazı değişmez (uydurulmaz)"); assert.match(r.hata, /5077: Patron'un yazdığı renk tanınmadı/);
  assert.ok((await t.defter()).some((x) => /^5076 renk satırı Patron'un yazdığı renklerle yeniden kuruldu: bordo, siyah \(fotoğraf okutulmadı, cümle aynı\) — neden: Patron: renkler tek paylaşımda birlikte yazılsın — kural 113, 114, 116, 117, 125/.test(x)));
  const n = (await t.defter()).length;
  await t.tur(T0 + 120);
  assert.equal((await t.defter()).filter((x) => /5076 renk satırı/.test(x)).length, 1, "aynı düzeltme ikinci kez yazılmaz"); assert.ok((await t.defter()).length >= n);
  // paylaşılmış modele dokunulmaz
  const idx2 = await ykOku(t.env, "yk:modeller"); idx2["5076"].son = T0 + 130; await ykYaz(t.env, "yk:modeller", idx2);
  await t.env.KAYIT.put("duzen:kanal", JSON.stringify({ acik: false, site: true, renk: { 5076: ["kırmızı"] } }));
  await t.tur(T0 + 180);
  assert.equal((await t.model("5076")).yazi, m1.yazi);
});

test("ÖZEL LİSTE ve PATRON EMRİ (29 Aralık sabah) — kurallar: özel düzen sadece listedeki kod ve süresi içinde; kart hedefi; emir sadece saydığı iş + kod + süre (en çok 24 saat) ve kendisinden ÖNCEKİ paylaşım için geçerli", () => {
  const ayar = { ozel: { kodlar: ["5079", 5076], bas: T0, bitis: T0 + 86400, aralikSn: 180, sessiz: true }, kart: { patron: ["6424"] } };
  assert.deepEqual(ozelModu(ayar, T0 + 10, "5076"), { ozel: true, bas: T0, bitis: T0 + 86400, aralikSn: 180, sessiz: true, tavanUsd: 0, bazUsd: 0 });
  for (const [a, simdi, kod] of [[ayar, T0 + 10, "5068"], [ayar, T0 - 1, "5079"], [ayar, T0 + 86400, "5079"], [{ ozel: { ...ayar.ozel, bitis: T0 + 4 * 86400 } }, T0 + 10, "5079"], [{ ozel: { ...ayar.ozel, kodlar: "5079" } }, T0 + 10, "5079"], [null, T0, "5079"], [{}, T0, "5079"]]) assert.equal(ozelModu(a, simdi, kod), null, JSON.stringify([a, simdi - T0, kod]));
  assert.equal(ozelModu({ ozel: { ...ayar.ozel, aralikSn: 5 } }, T0 + 10, "5079").aralikSn, 60, "ara 1 dakikadan kısa olamaz");
  assert.deepEqual(["5079", "6424", "5068"].map((k) => kartHedefi(ayar, T0 + 10, k)), ["iki", "patron", "magaza"]);
  assert.equal(kartHedefi(ayar, T0 + 86400, "5079"), "magaza", "özel liste bitince kart olağan hesaba gider");
  assert.equal(bugunNormal([{ kod: "1", zaman: T0 }, { kod: "2", zaman: T0 + 60, ozel: true }, { kod: "3", zaman: T0 + 120, gece: true }], T0 + 200), 1, "özel listeden çıkan paylaşım günün 4–5'ine sayılmaz");
  const e = { is: ["paylasim_silme"], kodlar: ["5068"], metin: "Patron 29.12", zaman: T0, bitis: T0 + 7200, yedek: "yedek:2026-12-29-sabah:" };
  assert.equal(emirGecerli(e, "paylasim_silme", "5068", T0 + 10), true); assert.equal(emirGecerli(e, "paylasim_silme", null, T0 + 10), true);
  for (const [emir, is, kod, simdi] of [[e, "paylasim_silme", "5069", T0 + 10], [e, "siteden_kaldirma", "5068", T0 + 10], [e, "model_silme", "5068", T0 + 10], [e, "sold_out", "5068", T0 + 10], [e, "paylasim_silme", "5068", T0 + 7200], [e, "paylasim_silme", "5068", T0 - 1],
    [{ ...e, bitis: T0 + 86401 }, "paylasim_silme", "5068", T0 + 10], [{ ...e, metin: " " }, "paylasim_silme", "5068", T0 + 10], [{ ...e, kodlar: "5068" }, "paylasim_silme", "5068", T0 + 10], [{ ...e, is: ["model_silme"] }, "model_silme", "5068", T0 + 10], [null, "paylasim_silme", "5068", T0 + 10]]) assert.equal(emirGecerli(emir, is, kod, simdi), false, JSON.stringify([emir, is, kod, simdi - T0]));
  assert.deepEqual([emirKapsar(e, T0 - 1), emirKapsar(e, T0), emirKapsar(e, T0 + 1), emirKapsar(e, 0)], [true, false, false, false]);
  assert.deepEqual([emirYedek(e), emirYedek({ ...e, yedek: "kayit:" }), emirYedek({ ...e, yedek: "yedek:a b:" }), emirYedek({})], ["yedek:2026-12-29-sabah:", null, null, null]);
});

test("PATRON'UN GRUP SORUSU ve KIRPMA (29 Aralık sabah): aynı kodla gelen iki ayrı model gruba iki fotoğrafla BİR kez sorulur; kenarı kırpılacak fotoğrafın aslı ortak kayda bırakılır, kırpılmış hali Patron'un özeline yüklenip modelin fotoğrafıyla değişir (aslı durur, yazı aynı, eski onay düşer); yapay zekâ yok", async () => {
  const t = ortam({ venom: venomOlur, kv: { "duzen:kanal": { acik: true, site: true, beklet: ["6404", "6424"] } } });
  await t.kur();
  t.foto(KAMIL, "Code : 6424 / Size 38-40", { foto: "FK", date: T0 - 70, mesaj: 350 });
  albumFoto(t, 1, "Code : 6404 / Size 44-46-48-50"); albumFoto(t, 2, null, { video: "V2", kapak: "T2" }); albumFoto(t, 3, null); // 6404: iki ayrı elbise (1. ve 3. fotoğraf)
  await t.tur(T0);
  const ai0 = t.aiIstek.length, m04 = await t.model("6404"), m24 = await t.model("6424");
  assert.equal(m04.medya.length, 3); assert.equal(m24.medya.length, 1);
  const SORU = "6404: iki ayrı model aynı kodla gelmiş. Etikete bak, hangisinin kodu ne?";
  const AYAR = { acik: true, site: true, beklet: ["6404", "6424"], soru: { 6404: { foto: [0, 2, 1], metin: SORU }, 9999: { foto: [0], metin: "x" } }, asil: ["6424", "9999"] };
  await t.env.KAYIT.put("duzen:kanal", JSON.stringify(AYAR));
  t.g.length = 0; t.indirilen.length = 0;
  let r = await t.tur(T0 + 60);
  assert.equal(r.hata, null);
  // soru: gruba, modelin mesajına cevap olarak, SADECE sayılan fotoğraflarla (video sayılmaz)
  const soru = gidenler(t.g, GRUP);
  assert.deepEqual(soru.map((x) => [x.metod, x.media.map((y) => [y.type, y.media, y.caption]), x.reply_parameters.message_id]), [["sendMediaGroup", [["photo", m04.medya[0][1], SORU], ["photo", m04.medya[2][1], undefined]], m04.mesaj]]);
  assert.equal(t.g.length, 1, "başka hiçbir yere bir şey gitmedi");
  assert.ok((await t.defter()).some((x) => /^6404: Patron'un sorusu 2 fotoğrafla gruba soruldu — neden: şüpheli bilgi uydurulmaz, grupta Kamil'e sorulur — kural 115/.test(x)));
  // fotoğrafın aslı ortak kayda bırakıldı
  const u24 = m24.medya[0][2].u;
  assert.ok(t.depo.get(`yk:asil:6424:${u24}`) instanceof ArrayBuffer); assert.deepEqual(t.indirilen, ["FK"]);
  assert.deepEqual((await t.model("6424")).medya, m24.medya, "fotoğrafa dokunulmadı");
  await t.tur(T0 + 120);
  assert.equal(gidenler(t.g, GRUP).length, 1, "aynı soru ikinci kez gitmez"); assert.deepEqual(t.indirilen, ["FK"], "aslı ikinci kez indirilmez");
  // kırpılmış dosya ortak kayda kondu → Kemal Patron'un özeline yükler ve fotoğrafı değiştirir
  await t.onayla(T0 + 130); // eski kart onayı
  t.depo.set("yk:kirpik:6424:1", new Uint8Array([255, 216, 255, ...new Array(1200).fill(7)]).buffer);
  await t.env.KAYIT.put("duzen:kanal", JSON.stringify({ ...AYAR, kirp: { 6424: { [u24]: "yk:kirpik:6424:1", baska: "yk:kirpik:6424:2" }, 6404: { x: "yk:km:6404:x" } } }));
  t.g.length = 0;
  const istekler = [], asilFetch = globalThis.fetch;
  globalThis.fetch = async (url, istek = {}) => { // yükleme çok parçalıdır (dosya): Telegram cevabını taklit et
    if (istek.body instanceof FormData) { istekler.push({ url: String(url).split("/").pop(), chat: istek.body.get("chat_id"), caption: istek.body.get("caption"), boyut: istek.body.get("photo").size }); return Response.json({ ok: true, result: { message_id: 9900, photo: [{ file_id: "KK", file_unique_id: "UKK", width: 320, height: 300 }, { file_id: "KB", file_unique_id: "UKB", width: 590, height: 1050 }] } }); }
    return asilFetch(url, istek);
  };
  r = await t.tur(T0 + 180);
  globalThis.fetch = asilFetch;
  assert.deepEqual(istekler, [{ url: "sendPhoto", chat: String(PATRON.id), caption: "6424 — kenarları kırpıldı (yapay zekâ yok, 0 $). Onay kartı Venom'dan gelecek.", boyut: 1203 }]);
  const y24 = await t.model("6424"), idx = await ykOku(t.env, "yk:modeller");
  assert.deepEqual(y24.medya.map((x) => [x[0], x[1], x[2].u]), [["f", "KB", "UKB"]]); assert.deepEqual(y24.medyaAsil, m24.medya, "aslı kayıtta durur");
  assert.equal(y24.yazi, m24.yazi, "yazı aynı kalır"); assert.equal(t.aiIstek.length, ai0, "yapay zekâ çağrılmadı (0 $)");
  assert.ok(idx["6424"].g >= T0 + 180 && (await ykOku(t.env, "yv:kartlar"))["6424"].zaman < idx["6424"].g, "fotoğraf değişti: eski onay kartı sayılmaz");
  assert.ok(t.depo.get("yk:km:6424:UKB") instanceof ArrayBuffer, "onay kartı için yeni fotoğraf ortak kayda bırakıldı"); assert.equal(idx["6424"].kme, undefined);
  assert.deepEqual((await t.model("6404")).medya, m04.medya, "başka adla verilen kayıt alınmaz");
  assert.ok((await t.defter()).some((x) => /^6424: 1 fotoğraf kenarları kırpılmış haliyle değiştirildi \(yapay zekâ yok; aslı kayıtta duruyor\) — neden: Patron: kenarları yapay zekâsız kırp — kural 114/.test(x)));
  await t.tur(T0 + 240);
  assert.equal((await t.model("6424")).medya[0][1], "KB", "ikinci kez yüklenmez");
  assert.equal(gidenler(t.g, KANAL).length, 0, "beklemedeki model kanala çıkmaz");
});
