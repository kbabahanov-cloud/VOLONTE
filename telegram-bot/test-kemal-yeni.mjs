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
import { yeniKemalZamanli, ykOku, tg } from "./kemal-yeni.js";
import worker from "./worker.js";

const kitap = readFileSync(new URL("../KURALLAR-PATRON.md", import.meta.url), "utf8");
const dersler = readFileSync(new URL("../DERSLER.md", import.meta.url), "utf8");
const T0 = Date.UTC(2026, 11, 29, 8, 0) / 1000; // 29 Aralık 2026 11:00 İstanbul
const BOT = 7001, GRUP = -1002001, KANAL = -1003001, ESKI_KANAL = -1009999;
const PATRON = { id: 501, first_name: "Patron" }, PATRON2 = { id: 502, first_name: "Patron", last_name: "İki" }, KAMIL = { id: 601, first_name: "Kamil" }, YABANCI = { id: 901, first_name: "Biri" };
const KOD = "4821773596";
const ozet = (s) => createHash("sha256").update(s).digest("hex");
const YAZI_3701 = "✦ VOLONTE ROSE ✦ · 3701\nEN · Black, red · Sizes 38-44 · Wholesale\nFR · Noir, rouge · Tailles 38-44 · Vente en gros\nRU · Чёрный, красный · Размеры 38-44 · Опт";
const YAZI_5068 = "✦ VOLONTE ROSE ✦ · 5068\nEN · Sizes 44-46-48-50 · Wholesale\nFR · Tailles 44-46-48-50 · Vente en gros\nRU · Размеры 44-46-48-50 · Опт";
const DUGME = (kod) => ({ inline_keyboard: [[{ text: "💬 Order on WhatsApp", url: `https://wa.me/905362390091?text=Hello%20%2F%20Bonjour%2C%20${kod}%20%3F` }], [{ text: "🌐 Website", url: "https://wearvolonte.com" }]] });
const ORNEK = "Örnek: Code : 5068 / Size 44-46-48-50";

function ortam({ kv = {}, bot = "VolonteRoseKemalBot", venom = undefined, kagit = "yeni", anahtar = "yeni-kemal-anahtari", uyeler = {} } = {}) {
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
    KAYIT: { async get(k, tur) { const v = depo.get(k); return v == null ? null : tur === "json" ? JSON.parse(v) : v; }, async put(k, v) { depo.set(k, v); }, async delete(k) { depo.delete(k); } },
    STOK: { idFromName: () => "stok", get: () => ({ fetch: (url, init) => stok.fetch(new Request(url, init)) }) },
  };
  if (venom !== undefined) env.VENOM = venom;
  const gelen = [], g = [], cagri = [];
  let mesajNo = 9000, uid = 100, mid = 10;
  globalThis.fetch = async (url, istek = {}) => {
    const u = String(url);
    if (!u.startsWith(`https://api.telegram.org/bot${anahtar}/`)) throw new Error(`beklenmeyen adres: ${u.slice(0, 40)}`);
    const metod = u.split("/").pop(), govde = istek.body ? JSON.parse(istek.body) : {};
    cagri.push(metod);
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
  const foto = (kim, caption, ek = {}) => ekle({ [ek.duzenleme ? "edited_message" : "message"]: { message_id: ek.mesaj || ++mid, date: ek.date || T0 - 60, chat: ek.sohbet || sohbet, from: kim, ...(ek.video ? { video: { file_id: ek.video } } : { photo: [{ file_id: "kucuk" }, { file_id: ek.foto || `F${mid}` }] }), ...(caption ? { caption } : {}), ...(ek.album ? { media_group_id: ek.album } : {}), ...(ek.iletilmis ? { forward_origin: { type: "channel", chat: { id: ESKI_KANAL, username: "Volonteroseoffical" } } } : {}) } })[ek.duzenleme ? "edited_message" : "message"];
  const yazi = (kim, text, ek = {}) => ekle({ message: { message_id: ++mid, date: ek.date || T0 - 60, chat: ek.sohbet || sohbet, from: kim, text, ...(ek.cevap ? { reply_to_message: { message_id: ek.cevap } } : {}) } }).message;
  const uyelik = (kim, durum, ek = {}) => ekle({ my_chat_member: { chat: ek.sohbet || sohbet, from: kim, date: T0 - 100, old_chat_member: { user: { id: BOT }, status: "left" }, new_chat_member: { user: { id: BOT }, status: durum } } });
  const tur = (simdi = T0) => yeniKemalZamanli(env, simdi);
  const defter = async () => (await (await env.STOK.get().fetch("https://stok/isd-oku", { method: "POST", body: JSON.stringify({ bot: "kemal", denemeDahil: true }) })).json()).map((r) => r.ozet);
  const kuyruk = async () => JSON.parse((await ykOku(env, "kuyruk:venomSorun", null)) ? JSON.stringify(await ykOku(env, "kuyruk:venomSorun", [])) : "[]");
  // hazır kurulum: Patron tanınmış + grup bağlı (yönetici)
  const kur = async () => { ozel(PATRON, `/start ${KOD}`); uyelik(PATRON, "administrator"); await tur(T0); g.length = 0; cagri.length = 0; };
  return { env, depo, gelen, g, cagri, ozel, foto, yazi, uyelik, tur, defter, kuyruk, kur };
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
  assert.equal(t.g.length, 1); assert.equal(t.g[0].chat_id, PATRON.id); assert.match(t.g[0].text, /Tanıdım — Patron hesabı kaydedildi/); assert.match(t.g[0].text, /Kanal kapalı/);
  assert.ok((await t.defter()).some((x) => /Patron hesabı eşleşme koduyla tanındı — neden: tek seferlik kod doğru — kural 101, 123 \(kitap 2026-12-28\.3\)/.test(x)));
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
  assert.ok(t.g.some((x) => x.chat_id === PATRON.id && x.metod === "sendPhoto" && x.caption === YAZI_5068), "5068 alt yazısı Patron'a gösterildi");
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

test("YENİ KEMAL (ana akış): kodlu fotoğraf gruptan alınır; alt yazı sadece Patron'a DENEME diye gösterilir; kanala ve gruba hiçbir şey gitmez", async () => {
  const t = ortam();
  await t.kur();
  t.foto(KAMIL, "3701 siyah kırmızı 38-44", { foto: "FOTO-A" });
  const r = await t.tur(T0);
  assert.equal(r.model, 1); assert.equal(r.kanal, "kapalı"); assert.equal(r.hata, null);
  assert.equal(gidenler(t.g, GRUP).length, 0); assert.equal(gidenler(t.g, KANAL).length, 0);
  assert.equal(t.g.length, 2);
  assert.deepEqual([t.g[0].metod, t.g[0].chat_id, t.g[0].photo, t.g[0].caption], ["sendPhoto", PATRON.id, "FOTO-A", YAZI_3701]);
  assert.deepEqual(t.g[0].reply_markup, DUGME("3701")); // tek fotoğrafta düğmeler fotoğrafın altında (kural 125)
  assert.match(t.g[1].text, /^DENEME — 3701 kanala GİTMEDİ; sadece sana gösterildi\./); assert.match(t.g[1].text, /Gruba atan: Kamil/); assert.match(t.g[1].text, /Denetim \(kural 117\): geçti/); assert.match(t.g[1].text, /Düğmeler: 💬 Order on WhatsApp · 🌐 Website/); assert.match(t.g[1].text, /sen onaylamadan paylaşım yok/);
  assert.ok(!t.cagri.includes("getChat")); // kanal kapalıyken kanala bakmaz bile
  const d = await t.defter();
  assert.ok(d.some((x) => x === "3701 gruptan alındı: siyah, kırmızı · 38-44 · 1 medya — neden: Kamil gruba koduyla attı — kural 114 (kitap 2026-12-28.3)"), d.join("\n"));
  assert.ok(d.some((x) => /3701 alt yazı ön gösterimi Patron'a yazıldı \(kanala gitmedi\) — neden: kanal kapalı — Patron onayı bekleniyor — kural 117/.test(x)));
  t.g.length = 0;
  await t.tur(T0 + 60); await t.tur(T0 + 120); // aynı model ikinci kez gösterilmez, aynı mesaj ikinci kez işlenmez
  assert.equal(t.g.length, 0);
  const m = await ykOku(t.env, "yk:m:3701");
  assert.deepEqual([m.kod, m.renkler, m.bedenler, m.medya, m.son], ["3701", ["siyah", "kırmızı"], "38-44", [["f", "FOTO-A"]], 0]);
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
  assert.equal(t.g[0].metod, "sendMediaGroup"); assert.equal(t.g[0].chat_id, PATRON.id);
  assert.deepEqual(t.g[0].media.map((x) => [x.type, x.media]), [["photo", "F1"], ["photo", "F2"], ["video", "V3"]]);
  assert.match(t.g[0].media[0].caption, /^✦ VOLONTE ROSE ✦ · 3702\nEN · Beige, navy · Sizes 46-48-50-52 · Wholesale\n/); assert.equal(t.g[0].media[1].caption, undefined);
  assert.equal(t.g[0].reply_markup, undefined); // albüme düğme konamaz → hemen altına düğmeli tek kısa satır
  assert.deepEqual([t.g[1].metod, t.g[1].chat_id, t.g[1].text, t.g[1].parse_mode], ["sendMessage", PATRON.id, "<b>Order 3702</b>", "HTML"]);
  assert.deepEqual(t.g[1].reply_markup, DUGME("3702"));
  assert.match(t.g[2].text, /^DENEME — 3702 kanala GİTMEDİ/); assert.equal(t.g.length, 3);
  assert.equal(gidenler(t.g, GRUP).length, 0);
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
  assert.equal(t.g[0].chat_id, PATRON.id); assert.equal(t.g[0].photo, "KODSUZ"); assert.match(t.g[0].caption, /^✦ VOLONTE ROSE ✦ · 3703\nEN · Black · Sizes 36-42 · Wholesale/);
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
  assert.match(gidenler(t.g, PATRON.id)[0].caption, /^✦ VOLONTE ROSE ✦ · 3704\nEN · Sizes 38-44 · Wholesale\n/);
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
  const p = gidenler(t.g, PATRON.id);
  assert.deepEqual([p[0].metod, p[0].media.length, p[0].media[0].caption], ["sendMediaGroup", 2, YAZI_5068]);
  assert.deepEqual([p[1].text, p[1].parse_mode], ["<b>Order 5068</b>", "HTML"]); assert.deepEqual(p[1].reply_markup, DUGME("5068"));
  assert.match(p[2].text, /^DENEME — 5068 kanala GİTMEDİ; sadece sana gösterildi\.\nGruba atan: Kamil · 2 medya\nDenetim \(kural 117\): geçti\nDüğmeler: 💬 Order on WhatsApp · 🌐 Website\nRenk yazılmamış: alt yazıda renk yok\.\nKanal kapalı: sen onaylamadan paylaşım yok\.$/);
  assert.deepEqual([p[3].metod, p[3].photo], ["sendPhoto", "K2"]); assert.match(p[3].caption, /^✦ VOLONTE ROSE ✦ · 5069\nEN · Sizes 44-46-48-50 · Wholesale\n/); assert.deepEqual(p[3].reply_markup, DUGME("5069"));
  assert.match(p[4].text, /Alt yazıya girmeyen söz: krep elbise/);
  const m = await ykOku(t.env, "yk:m:5068");
  assert.deepEqual([m.kod, m.renkler, m.bedenler, m.medya.length], ["5068", [], "44-46-48-50", 2]);
  assert.ok((await t.defter()).some((x) => x.startsWith("5068 gruptan alındı: renk yazılmamış · 44-46-48-50 · 2 medya — neden: Kamil gruba koduyla attı")));
  // Patron özelden sadece yazıyla da deneyebilir: aynı yazı, aynı düğmeler
  t.g.length = 0;
  t.ozel(PATRON, "Code : 5068 / Size 44-46-48-50", { date: T0 + 30 });
  await t.tur(T0 + 60);
  assert.deepEqual([t.g[0].metod, t.g[0].chat_id, t.g[0].text], ["sendMessage", PATRON.id, YAZI_5068]); assert.deepEqual(t.g[0].reply_markup, DUGME("5068"));
  assert.match(t.g[1].text, /^DENEME — yukarıdaki sadece sana gösterildi; kanala gitmedi, kayda alınmadı\./);
});

test("KANAL: albümün düğmeli kısa satırı gitmezse sonraki turda BİR kez daha denenir; albüm ikinci kez GİTMEZ", async () => {
  const venom = { isKapisi: async () => ({ izin: true, kitap: "2026-12-28.3" }), sorunSimdi: async () => { throw new Error("Venom uyandırılmamalı"); } };
  const t = ortam({ venom, kv: { "duzen:kanal": { acik: true } } });
  await t.kur();
  t.foto(KAMIL, "Code : 5068 / Size 44-46-48-50", { album: "N1", foto: "N1A" }); t.foto(KAMIL, null, { album: "N1", foto: "N1B" });
  const asil = globalThis.fetch;
  let kes = true;
  globalThis.fetch = async (url, istek) => { if (kes && String(url).endsWith("/sendMessage") && JSON.parse(istek.body).chat_id === KANAL) return Response.json({ ok: false, description: "Too Many Requests" }); return asil(url, istek); };
  await t.tur(T0);
  let k = gidenler(t.g, KANAL);
  assert.deepEqual(k.map((x) => x.metod), ["sendMediaGroup"]); assert.equal(k[0].media[0].caption, YAZI_5068); // albüm gitti, kısa satır gitmedi
  kes = false;
  await t.tur(T0 + 60);
  k = gidenler(t.g, KANAL);
  assert.deepEqual(k.map((x) => x.metod), ["sendMediaGroup", "sendMessage"]); assert.equal(k[1].text, "<b>Order 5068</b>"); assert.deepEqual(k[1].reply_markup, DUGME("5068"));
  for (const dk of [2, 3, 70, 200]) await t.tur(T0 + dk * 60);
  assert.deepEqual(gidenler(t.g, KANAL).map((x) => x.metod), ["sendMediaGroup", "sendMessage"]); // ne albüm ne satır ikinci kez
  globalThis.fetch = asil;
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
  assert.deepEqual([t.g[0].metod, t.g[0].photo, t.g[0].caption], ["sendPhoto", "OZEL", YAZI_3701]); assert.deepEqual(t.g[0].reply_markup, DUGME("3701")); // fotoğrafıyla, düğmeleriyle: kanalda nasıl görünecekse öyle
  assert.match(t.g[1].text, /^DENEME — yukarıdaki sadece sana gösterildi; kanala gitmedi, kayda alınmadı\.\nDenetim \(kural 117\): geçti\nDüğmeler: 💬 Order on WhatsApp · 🌐 Website/);
  assert.match(t.g[2].text, /^Alt yazı yazamam — eksik: model kodu, beden\./); assert.match(t.g[2].text, /sana değil, gruba — Kamil'e — sorarım/);
  assert.match(t.g[3].text, /^Kemal — kitap 2026-12-28\.3\nFotoğraf grubu: "VOLONTE Yeni Modeller"\nHazır model: 0 \(kanala çıkmış: 0\)\nCevap beklenen fotoğraf: 0\nKanal: KAPALI \(Patron onayı bekleniyor\)$/);
  assert.match(t.g[4].text, /^Ben Kemal\. Tek işim/);
});

test("KANAL KİLİDİ: kanal kaydı açılmadan kanala paylaşım YOK; açılınca da Venom'un kapısı cevap vermezse YOK (deftere yazılır)", async () => {
  const t = ortam();
  await t.kur();
  t.foto(KAMIL, "3701 siyah kırmızı 38-44", { foto: "FA" });
  for (let i = 0; i < 5; i++) await t.tur(T0 + i * 3600);
  assert.equal(gidenler(t.g, KANAL).length, 0); assert.ok(!t.cagri.includes("getChat"));
  for (const ayar of [{ acik: false }, { acik: "evet" }, { acik: 1 }, {}]) { t.depo.set("duzen:kanal", JSON.stringify(ayar)); await t.tur(T0 + 6 * 3600); assert.equal(gidenler(t.g, KANAL).length, 0, JSON.stringify(ayar)); }
  t.depo.set("duzen:kanal", JSON.stringify({ acik: true })); // Patron açtı ama Venom bağlı değil
  const r = await t.tur(T0 + 7 * 3600);
  assert.equal(r.kanal, "açık"); assert.match(r.bekleme, /Venom'a ulaşılamadı — iş Venom'dan geçmeden yapılmaz \(kural 109\)/);
  t.env.VENOM = { isKapisi: async () => ({ izin: true }) }; // eski kodla duran Venom "olur" dese de (kitap baskısı yok) paylaşılmaz
  const r2 = await t.tur(T0 + 8 * 3600);
  assert.match(r2.bekleme, /Venom kitabın bu baskısını \(2026-12-28\.3\) okumadan cevap verdi — sayılmaz/); assert.equal(gidenler(t.g, KANAL).length, 0);
  assert.equal(gidenler(t.g, KANAL).length, 0);
  assert.ok((await t.defter()).some((x) => /YAPILMADI \(kanal_paylasimi\): Venom'a ulaşılamadı/.test(x)));
});

test("KANAL (açıkken): Venom onaylarsa günde hedef kadar, 09:00–21:00, en az 60 dk arayla, her model bir kez; yazı kurallı; deftere neden + kural yazılır", async () => {
  const sorular = [];
  const venom = { isKapisi: async (g) => { sorular.push(g); return g.kod === "3799" ? { izin: false, kitap: "2026-12-28.3", neden: "deneme: durduruldu" } : { izin: true, kitap: "2026-12-28.3" }; }, sorunSimdi: async () => { throw new Error("Venom uyandırılmamalı"); } };
  const t = ortam({ venom, kv: { "duzen:kanal": { acik: true, hedef: 2 } } });
  await t.kur();
  t.foto(KAMIL, "3701 siyah kırmızı 38-44", { foto: "FA", date: T0 - 300 });
  t.foto(KAMIL, "3702 bej 46-52", { foto: "FB1", album: "B", date: T0 - 200 }); t.foto(KAMIL, null, { foto: "FB2", album: "B", date: T0 - 200 });
  t.foto(KAMIL, "3703 haki 38-44", { foto: "FC", date: T0 - 100 });
  let r = await t.tur(T0); // 11:00
  assert.equal(r.model, 3); assert.equal(r.hata, null);
  let k = gidenler(t.g, KANAL);
  assert.equal(k.length, 1); // bir turda tek paylaşım
  assert.deepEqual([k[0].metod, k[0].photo, k[0].caption], ["sendPhoto", "FA", YAZI_3701]); assert.deepEqual(k[0].reply_markup, DUGME("3701"));
  assert.equal(gidenler(t.g, PATRON.id).length, 0); // kanal açıkken Patron'a ön gösterim / onay isteği GİTMEZ
  assert.deepEqual(sorular[0], { kod: "3701", yazi: YAZI_3701, dugmeler: ["💬 Order on WhatsApp → https://wa.me/905362390091?text=Hello%20%2F%20Bonjour%2C%203701%20%3F", "🌐 Website → https://wearvolonte.com"], kaynak: "grup", hedef: "t.me/volonte_official", medya: 1, bugun: 0, sonPaylasim: 0, bot: "kemal", is: "kanal_paylasimi" });
  assert.ok((await t.defter()).includes("3701 kanala paylaşıldı (t.me/volonte_official, 1 medya, bugün 1.) — neden: gruptan kodlu geldi, Venom onayladı — kural 113, 114, 116, 117, 125 (kitap 2026-12-28.3)"));
  const paylasim = () => gidenler(t.g, KANAL).filter((x) => x.metod !== "sendMessage"); // albümün düğmeli kısa satırı ayrı mesajdır; paylaşım sayılmaz
  for (const dk of [1, 30, 59]) await t.tur(T0 + dk * 60);
  assert.equal(gidenler(t.g, KANAL).length, 1); // 60 dk dolmadan ikinci paylaşım yok
  await t.tur(T0 + 60 * 60);
  k = gidenler(t.g, KANAL);
  assert.equal(k.length, 3); assert.equal(k[1].metod, "sendMediaGroup"); assert.deepEqual(k[1].media.map((x) => x.media), ["FB1", "FB2"]); assert.equal(k[1].media[0].caption, "✦ VOLONTE ROSE ✦ · 3702\nEN · Beige · Sizes 46-52 · Wholesale\nFR · Beige · Tailles 46-52 · Vente en gros\nRU · Бежевый · Размеры 46-52 · Опт");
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
  const venom = { isKapisi: async () => ({ izin: true, kitap: "2026-12-28.3" }), sorunSimdi: async () => { throw new Error("Venom uyandırılmamalı"); } };
  const t = ortam({ venom, kv: { "duzen:kanal": { acik: true } } });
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
  const y = ortam({ venom, kv: { "duzen:kanal": { acik: true } } });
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
  for (const [yol, baslik] of [["/telegram", { "X-Telegram-Bot-Api-Secret-Token": "gizli" }], ["/kopru", {}], ["/kopru/satis", {}], ["/ofis-sohbet", {}]]) {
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
