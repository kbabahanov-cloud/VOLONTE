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
import { yeniVenomZamanli, venomIsKapisiYeni, yvOku, yvYaz, tg as venomTg, MODEL, CEKIRDEK, ARACLAR, temizle, YENI_DUZEN_BASI } from "./venom-yeni.js";

const kitap = readFileSync(new URL("../KURALLAR-PATRON.md", import.meta.url), "utf8");
const dersler = readFileSync(new URL("../DERSLER.md", import.meta.url), "utf8");
const SURUM = kitapSurumu(kitap);
const T0 = Date.UTC(2026, 11, 29, 10, 0) / 1000; // 29 Aralık 2026 13:00 İstanbul (sabah raporu saati dışında)
const GUN = "2026-12-29", AY = "2026-12";
const VBOT = 7101, KBOT = 7001, GRUP = -1002001, KANAL = -1003001;
const PATRON = { id: 501, first_name: "Patron" }, PATRON2 = { id: 502, first_name: "Patron", last_name: "İki" }, UCUNCU = { id: 503, first_name: "Üçüncü" }, KAMIL = { id: 601, first_name: "Kamil" }, YABANCI = { id: 901, first_name: "Biri" };
const KOD = "5512098734", KOD_KEMAL = "4821773596";
const ozet = (s) => createHash("sha256").update(s).digest("hex");
const YAZI = (kod) => altYaziGrup({ kod, renkler: [], bedenler: "44-46-48-50" });
const DUGME = (kod) => kanalDugmeleri(kod).inline_keyboard.flat().map((x) => `${x.text} → ${x.url}`);
const OZ = (kod) => yaziOzeti(YAZI(kod));
const KANAL_ACIK = { acik: true, site: true }; // kanal açık, site hazır (iki düğme — kural 125)
const KART = (kod, oz = OZ(kod)) => ({ inline_keyboard: [[{ text: "✅ Onay", callback_data: `vk:o:${kod}:${oz}` }, { text: "❌ Paylaşma", callback_data: `vk:x:${kod}:${oz}` }]] });
const G = (kod = "5068", ek = {}) => ({ bot: "kemal", is: "kanal_paylasimi", kod, yazi: YAZI(kod), dugmeler: DUGME(kod), kaynak: "grup", hedef: "t.me/volonte_official", medya: 1, bugun: 0, sonPaylasim: 0, ...ek });

function ortam({ kv = {}, duzen = "yeni", vAnahtar = "venom-anahtari", kAnahtar = "kemal-anahtari", vBot = "VolonteRoseVenomBot", ai = true, abone = 137, site = false } = {}) {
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
  const env = { DUZEN: duzen, BOT_TOKEN: vAnahtar, BOT_ADI: "venom", KAYIT, STOK };
  if (ai) env.ANAHTAR = { fetch: (u, i) => kopruIstegi({ ANTHROPIC_API_KEY: "ai-gizli" }, new Request(u, i)) }; // üretimdeki gibi: anahtar köprüde
  const kemalEnv = { DUZEN: duzen, BOT_TOKEN: kAnahtar, BOT_ADI: "kemal", KAYIT, STOK, VENOM: { isKapisi: (g) => venomIsKapisiYeni(env, g, saat.t) } };
  const siteDepo = new Map(); // Selin'in site deposu (site: true ise Kemal'in turuna bağlanır)
  if (site) kemalEnv.SITE = { async get(k, tur) { const v = siteDepo.get(k); return v == null ? null : tur === "json" ? JSON.parse(v) : v; }, async put(k, v) { siteDepo.set(k, v); } };
  const gelen = [], g = [], cagri = [], kGelen = [], kG = [], claude = [], cevaplar = [];
  let mesajNo = 9000, uid = 100, mid = 10;
  globalThis.fetch = async (url, istek = {}) => {
    const u = String(url);
    if (u.startsWith("https://api.anthropic.com/")) {
      const govde = JSON.parse(typeof istek.body === "string" ? istek.body : new TextDecoder().decode(istek.body));
      claude.push({ govde, anahtar: new Headers(istek.headers).get("x-api-key"), url: u });
      const c = cevaplar.shift() || { text: "Tamam Patron." };
      if (c.hata) return new Response(JSON.stringify({ type: "error", error: { type: "invalid_request_error", message: c.hata } }), { status: 400, headers: { "content-type": "application/json" } });
      const content = c.arac ? [{ type: "tool_use", id: `tu${claude.length}`, name: c.arac, input: c.girdi || {} }] : [{ type: "text", text: c.text }];
      return Response.json({ id: "m", type: "message", role: "assistant", model: govde.model, stop_reason: c.arac ? "tool_use" : "end_turn", content, usage: c.usage || { input_tokens: 1000, output_tokens: 100 } });
    }
    if (u.startsWith(`https://api.telegram.org/file/bot${kAnahtar}/`)) return new Response(new Uint8Array([255, 216, 255, 9, 9]).buffer); // Kemal fotoğrafı indirir
    const m = /^https:\/\/api\.telegram\.org\/bot([^/]+)\/(\w+)$/.exec(u);
    if (!m) throw new Error(`beklenmeyen adres: ${u.slice(0, 50)}`);
    const [, anahtar, metod] = m;
    let govde = {};
    if (istek.body instanceof FormData) { // onay kartının fotoğrafı dosya olarak yüklenir
      for (const [k, v] of istek.body.entries()) govde[k] = typeof v === "string" ? v : `dosya:${v.size}`;
      govde.chat_id = Number(govde.chat_id); if (govde.reply_markup) govde.reply_markup = JSON.parse(govde.reply_markup);
    } else if (istek.body) govde = JSON.parse(istek.body);
    if (anahtar === vAnahtar) {
      cagri.push(metod);
      if (metod === "getMe") return Response.json({ ok: true, result: { id: VBOT, is_bot: true, username: vBot } });
      if (metod === "getUpdates") return Response.json({ ok: true, result: gelen.filter((x) => x.update_id >= (govde.offset || 0)).slice(0, govde.limit || 100) });
      if (metod === "getChatMemberCount") return govde.chat_id === "@volonte_official" && abone != null ? Response.json({ ok: true, result: abone }) : Response.json({ ok: false, description: "Bad Request: chat not found" });
      g.push({ metod, ...govde });
      return Response.json({ ok: true, result: { message_id: ++mesajNo } });
    }
    if (anahtar === kAnahtar) {
      if (metod === "getMe") return Response.json({ ok: true, result: { id: KBOT, is_bot: true, username: "VolonteRoseKemalBot" } });
      if (metod === "getUpdates") return Response.json({ ok: true, result: kGelen.filter((x) => x.update_id >= (govde.offset || 0)).slice(0, govde.limit || 100) });
      if (metod === "getChat") return govde.chat_id === "@volonte_official" ? Response.json({ ok: true, result: { id: KANAL, type: "channel", title: "VOLONTE ROSE", username: "volonte_official" } }) : Response.json({ ok: false, description: "chat not found" });
      if (metod === "getChatMember") return Response.json({ ok: true, result: { status: govde.user_id === KBOT ? "administrator" : "left", can_post_messages: true } });
      if (metod === "getFile") return Response.json({ ok: true, result: { file_id: govde.file_id, file_size: 5, file_path: `photos/${govde.file_id}` } });
      kG.push({ metod, ...govde });
      return Response.json({ ok: true, result: metod === "sendMediaGroup" ? govde.media.map(() => ({ message_id: ++mesajNo })) : { message_id: ++mesajNo } });
    }
    throw new Error("bilinmeyen bot anahtarı");
  };
  const ozel = (kim, text, ek = {}) => gelen.push({ update_id: ++uid, message: { message_id: ++mid, date: ek.date || saat.t - 5, chat: { id: kim.id, type: "private" }, from: kim, ...(text == null ? {} : { text }), ...(ek.ses ? { voice: { file_id: "S1" } } : {}) } });
  const dugme = (kim, data, mesaj = 1) => gelen.push({ update_id: ++uid, callback_query: { id: `cq${uid}`, from: kim, data, message: { message_id: mesaj, chat: { id: kim.id, type: "private" } } } });
  const grup = (kim, text) => gelen.push({ update_id: ++uid, message: { message_id: ++mid, date: saat.t - 5, chat: { id: GRUP, type: "supergroup", title: "VOLONTE Yeni Modeller" }, from: kim, text } });
  const tur = (simdi = T0) => { saat.t = simdi; return yeniVenomZamanli(env, simdi); };
  const kemalTur = (simdi = T0) => { saat.t = simdi; return yeniKemalZamanli(kemalEnv, simdi); };
  const kemalOzel = (kim, text) => kGelen.push({ update_id: ++uid, message: { message_id: ++mid, date: saat.t - 5, chat: { id: kim.id, type: "private" }, from: kim, text } });
  const kemalUyelik = (kim) => kGelen.push({ update_id: ++uid, my_chat_member: { chat: { id: GRUP, type: "supergroup", title: "VOLONTE Yeni Modeller" }, from: kim, date: saat.t - 100, old_chat_member: { user: { id: KBOT }, status: "left" }, new_chat_member: { user: { id: KBOT }, status: "administrator" } } });
  const kemalFoto = (kim, caption, zaman) => kGelen.push({ update_id: ++uid, message: { message_id: ++mid, date: zaman, chat: { id: GRUP, type: "supergroup", title: "VOLONTE Yeni Modeller" }, from: kim, photo: [{ file_id: "kucuk" }, { file_id: `F${mid}` }], ...(caption ? { caption } : {}) } });
  const defter = async (bot = "venom") => (await (await STOK.get().fetch("https://stok/isd-oku", { method: "POST", body: JSON.stringify({ bot, denemeDahil: true }) })).json()).map((r) => r.ozet);
  const kvOku = (k) => { const v = depo.get(k); try { return v == null ? null : JSON.parse(v); } catch { return v; } };
  // hazır kurulum: Patron hesabı Venom'da tanınmış
  const kur = async () => { ozel(PATRON, `/start ${KOD}`); await tur(T0); g.length = 0; cagri.length = 0; claude.length = 0; };
  // Kemal'in ortak depodaki kaydı (gruptan gelmiş model)
  // onay: Kamil'in karttaki kararı ("onay" | "red" | "soruldu" | null = kart yok)
  const modelKoy = async (kod, { son = 0, geldi = T0 - 600, onay = "onay" } = {}) => {
    await ykYaz(env, `yk:m:${kod}`, { kod, renkler: [], bedenler: "44-46-48-50", medya: [["f", `F-${kod}`, { u: `U-${kod}`, o: `F-${kod}` }]], geldi, guncel: geldi, kim: { id: KAMIL.id, ad: "Kamil" }, mesaj: 40, son, okuma: null, yazi: YAZI(kod), yaziZaman: geldi });
    const idx = (await yvOku(env, "yk:modeller", {})) || {};
    idx[kod] = { geldi, g: geldi, son, y: OZ(kod) };
    await ykYaz(env, "yk:modeller", idx);
    const kartlar = (await yvOku(env, "yv:kartlar", {})) || {};
    if (onay) kartlar[kod] = { durum: onay, ozet: OZ(kod), mesaj: 77, zaman: geldi + 60, ...(onay === "soruldu" ? {} : { karar: geldi + 120, kim: "Kamil" }) }; else delete kartlar[kod];
    await yvYaz(env, "yv:kartlar", kartlar);
  };
  const kanalDuzelt = (mesaj, caption) => kGelen.push({ update_id: ++uid, edited_channel_post: { message_id: mesaj, date: saat.t, edit_date: saat.t, chat: { id: KANAL, type: "channel", title: "VOLONTE ROSE" }, caption, photo: [{ file_id: "k" }] } });
  const siteListe = () => (siteDepo.get("liste") ? JSON.parse(siteDepo.get("liste")) : null);
  return { env, kemalEnv, depo, siteDepo, siteListe, kanalDuzelt, kv: kvOku, gelen, g, cagri, kG, claude, cevaplar, saat, ozel, dugme, grup, tur, kemalTur, kemalOzel, kemalUyelik, kemalFoto, defter, kur, modelKoy };
}
const gidenler = (g, chat) => g.filter((x) => x.metod === "sendMessage" && x.chat_id === chat);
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

test("YENİ VENOM (beyin): kayıtlar araçtan okunur; not kaydedilir; yeni talimat kitaba YAZILMAZ, kural önerisi olarak bekler (kural 105)", async () => {
  const o = ortam();
  await o.kur();
  await o.modelKoy("5068", { son: T0 - 3600 }); await o.modelKoy("5070");
  await ykYaz(o.env, "yk:durum", { offset: 0, paylasimlar: [{ kod: "5068", zaman: T0 - 3600 }, { kod: "5001", zaman: T0 - 86400 }] });
  await o.env.KAYIT.put("yk:nabiz", JSON.stringify({ durum: "çalışıyor", kitap: SURUM, patron: 1, grup: "VOLONTE Yeni Modeller", yonetici: true, bekleyen: 1, hata: null, zaman: T0 }));
  // defterde eski düzenden kalan satır beyne okutulmaz
  await o.env.STOK.get().fetch("https://stok/isd-yaz", { method: "POST", body: JSON.stringify({ kayitlar: [{ zaman: YENI_DUZEN_BASI - 3600, bot: "kemal", tur: "is", ozet: "ESKİ DÜZEN satırı", deneme: false }, { zaman: T0 - 600, bot: "kemal", tur: "is", ozet: "5068 kanala paylaşıldı", deneme: false }, { zaman: T0 - 500, bot: "sami", tur: "is", ozet: "kapalı botun satırı", deneme: false }] }) });
  o.cevaplar.push({ arac: "kemal_durum" }, { arac: "defter_oku", girdi: { saat: 168 } }, { arac: "harcama" }, { arac: "kanal_abone" }, { arac: "sorunlar" }, { text: "Kemal çalışıyor; bugün 1 model paylaşıldı." });
  o.ozel(PATRON, "Kemal ne durumda?");
  await o.tur(T0 + 60);
  const sonuc = (i) => o.claude[i].govde.messages.at(-1).content[0].content;
  assert.match(sonuc(1), /Kemal: çalışıyor/); assert.match(sonuc(1), /Fotoğraf grubu: "VOLONTE Yeni Modeller"/); assert.match(sonuc(1), /Model: 2 \(kanala çıkmış: 1\) — 5068 ✓12-29 12:00, 5070 Kamil onayladı, sırada/);
  assert.match(sonuc(1), /Kanal: KAPALI \(Patron açmadı\) · site düğmesi: site hazır olunca eklenecek/); assert.match(sonuc(1), /Bugün paylaşılan: 1 \(5068 12:00\) · dün: 1 \(5001\)/);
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
  assert.deepEqual(r, { izin: true, kitap: SURUM, neden: "kurala uyuyor", sorunlar: [] });
  assert.equal(o.claude.length, 0); assert.equal(o.cagri.length, 0, "kapı Telegram'a da gitmez");
  assert.ok((await o.defter()).some((x) => /5068 kanal paylaşımı kapıdan geçti \(Kemal → t\.me\/volonte_official\) — neden: Kamil onayladı; yazı, düğmeler, kaynak, saat, sıra kurala uyuyor — kural 113, 114, 116, 117, 125/.test(x) && x.includes(SURUM)));
  assert.deepEqual((await yvOku(o.env, "yv:onaylar")).map((x) => [x.bot, x.is, x.kod, x.zaman]), [["kemal", "kanal_paylasimi", "5068", T0]]);
});

test("VENOM KAPISI: kurala uymayan paylaşımı durdurur — her sebep kendi kuralıyla; durdurulan iş deftere ve sorunlara yazılır", async () => {
  const dene = async (ad, hazirla, g, beklenen, simdi = T0) => {
    const o = ortam({ kv: { "duzen:kanal": KANAL_ACIK } });
    await o.modelKoy("5068");
    if (hazirla) await hazirla(o);
    const r = await venomIsKapisiYeni(o.env, typeof g === "function" ? g() : g, simdi);
    assert.equal(r.izin, false, ad);
    assert.equal(r.kitap, SURUM, `${ad}: kitabı okudu`);
    assert.ok(r.sorunlar.some((x) => beklenen.test(x)), `${ad}: ${r.sorunlar.join(" | ")}`);
    assert.ok((await o.defter()).some((x) => /DURDURULDU/.test(x)), `${ad}: deftere yazıldı`);
    return o;
  };
  await dene("kanal kapalı", (o) => o.env.KAYIT.delete("duzen:kanal"), G(), /kanal kapalı — Patron açmadı/);
  await dene("başka kanal", null, G("5068", { hedef: "t.me/Volonteroseoffical" }), /hedef t\.me\/volonte_official değil \(kural 113\)/);
  await dene("kaynak grup değil", null, G("5068", { kaynak: "arşiv" }), /kaynak fotoğraf grubu değil \(kural 114\)/);
  await dene("gruptan gelmemiş model", null, G("4999"), /model kaydı yok — fotoğraf grubundan gelmemiş \(kural 114\)/);
  await dene("yazı kayıttan farklı", null, G("5068", { yazi: YAZI("5068").replace("44-46-48-50", "36-38") }), /gruptaki kayıttan çıkan yazıyla aynı değil \(kural 117\)/);
  await dene("abartı", null, G("5068", { yazi: `${YAZI("5068")}\nLast chance!` }), /alt yazı: abartı sözü var/);
  await dene("başka marka", null, G("5068", { yazi: YAZI("5068").replace("VOLONTE ROSE", "BLACK ROSE") }), /alt yazı: (marka adı|başka marka)/);
  await dene("fazladan düğme", null, G("5068", { dugmeler: [...DUGME("5068"), "📷 Instagram → https://instagram.com/x"] }), /düğme sayısı 2 değil.*\(kural 125\)/);
  await dene("düğme yok", null, G("5068", { dugmeler: [] }), /\(kural 125\)/);
  await dene("medya sayısı tutmuyor", null, G("5068", { medya: 3 }), /medya sayısı kayıtla tutmuyor/);
  await dene("saat dışı (21:30)", null, G(), /saat 09:00–21:00 dışında \(kural 116\)/, T0 + 8.5 * 3600);
  await dene("60 dakika geçmedi (Kemal'in kaydı)", (o) => ykYaz(o.env, "yk:durum", { paylasimlar: [{ kod: "5001", zaman: T0 - 1800 }] }), G(), /60 dakika geçmedi \(kural 116\)/);
  await dene("60 dakika geçmedi (Venom'un kendi onayı)", (o) => yvYaz(o.env, "yv:onaylar", [{ bot: "kemal", is: "kanal_paylasimi", kod: "5001", zaman: T0 - 1200 }]), G(), /60 dakika geçmedi \(kural 116\)/);
  await dene("günlük hedef doldu", (o) => ykYaz(o.env, "yk:durum", { paylasimlar: [1, 2, 3, 4, 5].map((i) => ({ kod: `50${i}0`, zaman: T0 - i * 4000 })) }), G(), /bugünkü 5 model paylaşıldı \(kural 116\)/);
  await dene("tekrar", async (o) => { await o.modelKoy("5068", { son: T0 - 3 * 86400 }); await o.modelKoy("5070"); }, G(), /bu model daha önce paylaşıldı — aynı model iki kez çıkmaz \(kural 116\)/);
  // ONAY (Patron, 28 Aralık gece): Kamil'in onayı olmadan kapıdan geçmez
  const onaysiz = /Kamil bu yazıyı onaylamadı — onay kartı olmadan paylaşılmaz \(kural 109\)/;
  await dene("onay kartı yok", (o) => o.modelKoy("5068", { onay: null }), G(), onaysiz);
  await dene("kart cevaplanmadı", (o) => o.modelKoy("5068", { onay: "soruldu" }), G(), onaysiz);
  await dene("Kamil 'paylaşma' dedi", (o) => o.modelKoy("5068", { onay: "red" }), G(), onaysiz);
  await dene("onay başka bir yazıya ait", async (o) => { const k = await yvOku(o.env, "yv:kartlar"); k["5068"].ozet = "eskiyazi"; await yvYaz(o.env, "yv:kartlar", k); }, G(), onaysiz);
  await dene("onaydan sonra model yeniden atıldı", async (o) => { const i = await yvOku(o.env, "yk:modeller"); i["5068"].g = T0 - 100; await ykYaz(o.env, "yk:modeller", i); }, G(), onaysiz);
  await dene("kumaş adı", null, G("5068", { yazi: `${YAZI("5068")}\nSilk blend` }), /alt yazı: kumaş \/ malzeme adı var/);
  await dene("site hazır değilken site düğmesi", (o) => o.env.KAYIT.put("duzen:kanal", JSON.stringify({ acik: true })), G(), /düğme sayısı 1 değil \(2\) \(kural 125\)/);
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
    [{ bot: "sami", is: "kanal_paylasimi", kod: "5068" }, /sami kapalı \(kural 103\)/],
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

test("UÇTAN UCA (Patron, 28 Aralık gece): Kemal alt yazıyı hazırlar → Venom denetler, düğmeli onay kartını fotoğraf grubunun sahibi hesaba götürür (öbür Patron hesabına DEĞİL) → \"Onay\"a basılınca kapıdan geçip kanala gider", async () => {
  const o = ortam({ kv: { "duzen:kanal": KANAL_ACIK } });
  // Venom'da iki Patron hesabı tanınmış: PATRON = fotoğraf grubunun sahibi (Kamil'in kullandığı hesap), PATRON2 = öbür hesap
  o.ozel(PATRON, `/start ${KOD}`); o.ozel(PATRON2, KOD); await o.tur(T0); o.g.length = 0; o.cagri.length = 0;
  o.kemalOzel(PATRON, `/start ${KOD_KEMAL}`); o.kemalUyelik(PATRON);
  await o.kemalTur(T0); o.kG.length = 0;
  o.kemalFoto(KAMIL, "Code : 5068 / Size 44-46-48-50", T0 + 10); o.kemalFoto(KAMIL, "Code : 5070 / Size 36-38-40", T0 + 12); o.kemalFoto(KAMIL, "Code : 5071 / Size 36-38", T0 + 14);
  await o.kemalTur(T0 + 60);
  const kanalda = () => o.kG.filter((x) => x.chat_id === KANAL);
  assert.equal(o.kG.length, 0, "Kemal Patron'a ön gösterim / onay isteği göndermez; onaysız kanala da göndermez");
  assert.equal((await yvOku(o.env, "yv:onaylar", [])).length, 0, "onay yokken kapıya gelinmez");
  // Venom: denetler, kartı götürür
  const nabiz = await o.tur(T0 + 70);
  assert.equal(nabiz.kart, "hazır"); // nabızda: kartın gideceği hesap Venom'la eşleşmiş
  const kart = o.g.filter((x) => x.metod === "sendPhoto");
  assert.deepEqual(kart.map((x) => x.chat_id), [PATRON.id, PATRON.id, PATRON.id], "kartlar fotoğraf grubunun sahibi hesaba");
  assert.equal(kart[0].caption, `ONAY — 5068 · 1 medya\nKanala bu yazıyla gidecek:\n\n${YAZI("5068")}`);
  assert.deepEqual(kart[0].reply_markup, KART("5068")); assert.equal(kart[0].photo, "dosya:5"); // Kemal'in bıraktığı fotoğraf dosya olarak yüklendi
  assert.equal(o.g.filter((x) => x.chat_id === PATRON2.id).length, 0, "Patron'un öbür hesabına paylaşım onayı GİTMEZ");
  assert.equal(o.claude.length, 0, "kart denetimi yapay zekâsız");
  assert.ok((await o.defter("venom")).some((x) => /^5068 alt yazısı denetlendi, onay kartı Kamil'e gitti — neden: paylaşım onayı Kamil'den; Patron'a gitmez — kural 109, 112/.test(x)));
  await o.tur(T0 + 130); await o.kemalTur(T0 + 140);
  assert.equal(o.g.filter((x) => x.metod === "sendPhoto").length, 3, "aynı kart ikinci kez gitmez"); assert.equal(kanalda().length, 0, "cevap gelmeden paylaşım yok");
  // öbür Patron hesabı ya da yabancı basarsa SAYILMAZ; eski yazının düğmesi de sayılmaz
  o.dugme(PATRON2, `vk:o:5068:${OZ("5068")}`); o.dugme(YABANCI, `vk:o:5068:${OZ("5068")}`); o.dugme(PATRON, "vk:o:5068:eskiyazi1");
  await o.tur(T0 + 190); await o.kemalTur(T0 + 200);
  assert.equal((await yvOku(o.env, "yv:kartlar"))["5068"].durum, "soruldu"); assert.equal(kanalda().length, 0);
  // Kamil basar: 5068 ve 5071 "Onay", 5070 "Paylaşma"
  const kartMesaj = (await yvOku(o.env, "yv:kartlar"))["5068"].mesaj;
  o.g.length = 0;
  o.dugme(PATRON, `vk:o:5068:${OZ("5068")}`, kartMesaj); o.dugme(PATRON, `vk:x:5070:${yaziOzeti(altYaziGrup({ kod: "5070", renkler: [], bedenler: "36-38-40" }))}`); o.dugme(PATRON, `vk:o:5071:${yaziOzeti(altYaziGrup({ kod: "5071", renkler: [], bedenler: "36-38" }))}`);
  await o.tur(T0 + 250);
  const k = await yvOku(o.env, "yv:kartlar");
  assert.deepEqual([k["5068"].durum, k["5070"].durum, k["5071"].durum, k["5068"].kim], ["onay", "red", "onay", "Patron"]);
  assert.ok(o.g.some((x) => x.metod === "answerCallbackQuery" && x.text === "5068 onaylandı — sıraya girdi."));
  assert.deepEqual(o.g.find((x) => x.metod === "editMessageReplyMarkup" && x.message_id === kartMesaj).reply_markup, { inline_keyboard: [[{ text: "✅ Onaylandı — sırada", callback_data: "vk:-" }]] });
  assert.equal(gidenler(o.g, PATRON.id).length + gidenler(o.g, PATRON2.id).length, 0, "karar için ayrıca mesaj yazılmaz (botlar sohbet etmez)");
  o.dugme(PATRON, `vk:x:5068:${OZ("5068")}`); await o.tur(T0 + 260); // onaylanan kart sonradan değişmez
  assert.equal((await yvOku(o.env, "yv:kartlar"))["5068"].durum, "onay");
  // Kemal: onaylanan model kapıdan geçip kanala gider
  await o.kemalTur(T0 + 300);
  assert.equal(kanalda().length, 1);
  assert.deepEqual([kanalda()[0].metod, kanalda()[0].caption], ["sendPhoto", YAZI("5068")]); assert.deepEqual(kanalda()[0].reply_markup, kanalDugmeleri("5068"));
  assert.ok((await o.defter("venom")).some((x) => /5068 kanal paylaşımı kapıdan geçti/.test(x)));
  assert.ok((await o.defter("kemal")).some((x) => /5068 kanala paylaşıldı.*Kamil onayladı, Venom'dan geçti/.test(x)));
  // ikinci onaylı model 60 dakika bekler (kural 116); "paylaşma" denen model hiç gitmez
  await o.kemalTur(T0 + 1800);
  assert.equal(kanalda().length, 1);
  await o.kemalTur(T0 + 300 + 3600);
  assert.deepEqual(kanalda().map((x) => x.caption), [YAZI("5068"), altYaziGrup({ kod: "5071", renkler: [], bedenler: "36-38" })]);
  for (const sa of [3, 5, 7]) await o.kemalTur(T0 + sa * 3600);
  assert.equal(kanalda().length, 2, "5070: Kamil 'paylaşma' dedi");
  assert.equal((await yvOku(o.env, "yv:onaylar")).length, 2); assert.equal(o.claude.length, 0, "onay ve kapı yapay zekâ harcamaz");
  // Kamil 5070'i gruba yeniden atarsa YENİ kart gider (eski "paylaşma" sayılmaz)
  o.g.length = 0;
  o.kemalFoto(KAMIL, "Code : 5070 / Size 36-38-40", T0 + 7 * 3600 + 10);
  await o.kemalTur(T0 + 7 * 3600 + 60); await o.tur(T0 + 7 * 3600 + 70);
  assert.equal(o.g.filter((x) => x.metod === "sendPhoto" && /^ONAY — 5070/.test(x.caption)).length, 1);
  assert.equal((await yvOku(o.env, "yv:kartlar"))["5070"].durum, "soruldu");
  // Venom durdurulursa Kemal paylaşamaz (kural 109: Venom'dan geçmeden iş yok)
  await yvYaz(o.env, "yv:kartlar", { ...(await yvOku(o.env, "yv:kartlar")), 5070: { ...(await yvOku(o.env, "yv:kartlar"))["5070"], durum: "onay", karar: T0 + 7 * 3600 + 80 } });
  await o.env.KAYIT.put("venom:dur", JSON.stringify({ venom: true })); _durOnbellekSifirla();
  const r = await o.kemalTur(T0 + 7 * 3600 + 120);
  assert.equal(kanalda().length, 2, "Venom yokken paylaşım yok"); assert.match(r.bekleme, /Venom/);
});

test("ONAY KARTI: kurala uymayan yazı Kamil'e GİTMEZ (Venom durdurur, sorun yazar); grubun sahibi hesap Venom'la eşleşmemişse Patron'a günde BİR kez yazılır; fotoğraf yoksa kart yazıyla gider", async () => {
  // 1) kural dışı yazı (kumaş adı): kart gitmez
  const o = ortam({ kv: { "duzen:kanal": KANAL_ACIK } });
  await o.kur();
  await ykYaz(o.env, "yk:kimlik", { patron: [{ id: PATRON.id }], grup: { id: GRUP, ad: "VOLONTE Yeni Modeller", ekleyen: PATRON.id, yonetici: true } });
  await o.modelKoy("5068", { onay: null });
  const m = await yvOku(o.env, "yk:m:5068");
  m.okuma = { cumle: { en: "Ivory silk blazer set.", fr: "Ensemble blazer ivoire.", ru: "Костюм цвета айвори." } }; m.yazi = altYaziGrup({ kod: "5068", renkler: [], bedenler: "44-46-48-50", cumle: m.okuma.cumle });
  await ykYaz(o.env, "yk:m:5068", m);
  const idx = await yvOku(o.env, "yk:modeller"); idx["5068"].y = yaziOzeti(m.yazi); await ykYaz(o.env, "yk:modeller", idx);
  await o.tur(T0 + 60);
  assert.equal(o.g.filter((x) => x.metod === "sendPhoto" || /^ONAY/.test(x.text || "")).length, 0, "kural dışı yazı Kamil'e gitmez");
  assert.equal((await yvOku(o.env, "yv:kartlar"))["5068"].durum, "durdu");
  assert.ok((await o.defter()).some((x) => /^5068 alt yazısı denetimde durdu, onay kartı gitmedi: alt yazı: kumaş \/ malzeme adı var/.test(x)));
  assert.equal((await venomIsKapisiYeni(o.env, G("5068", { yazi: m.yazi }), T0 + 120)).izin, false, "durdurulan yazı kapıdan da geçmez");
  // 2) fotoğraf kaydı yoksa kart yazıyla gider (düğmeler aynı)
  await o.modelKoy("5070", { onay: null });
  await o.tur(T0 + 180);
  const y = gidenler(o.g, PATRON.id).filter((x) => /^ONAY — 5070/.test(x.text));
  assert.equal(y.length, 1); assert.deepEqual(y[0].reply_markup, KART("5070"));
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
});

test("BU GECE DÜZENİ (kapı ve para): gecede 3 dakikalık ara aranır, saat / günlük sayı aranmaz; süre dolunca kural 116 döner; gecenin tavanı 6 $ — dolunca Patron'a bekleyen model sayısıyla yazılır", async () => {
  const GB = Date.UTC(2026, 11, 29, 18, 0) / 1000, GS = Date.UTC(2026, 11, 30, 6, 0) / 1000; // 21:00 → 09:00 (İstanbul)
  const gece = { bas: GB, bitis: GS, aralikSn: 180, sessiz: true, tavanUsd: 6, bazUsd: 0.5 };
  const o = ortam({ kv: { "duzen:kanal": { acik: true, gece } } });
  await o.kur();
  await o.modelKoy("5068", { geldi: GB + 100 });
  const tek = [DUGME("5068")[0]]; // site hazır değil: tek düğme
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

test("YENİ VENOM: Telegram kapısı dar — silme / düzenleme / medya çağrısı yok; hedef sadece tanınan Patron; grup ve kanal dinlenmez; ses / dosya okunmaz", async () => {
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
  assert.ok(!/from "\.\/(venom-bot|venom-giris|worker|selin|sami|pelin)[^"]*"|Volonteroseoffic|deleteMessage|editMessage(?!ReplyMarkup)|setWebhook|sendMediaGroup/i.test(kod), "eski Venom kodu, eski kanal ve silme çağrısı yüklenen dosyada yok");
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
const YAZI_CUMLE = (kod, en = "Ivory blazer set with gold buttons — quiet, confident elegance.") => `✦ VOLONTE ROSE ✦ · ${kod}\n\nEN · ${en}\nSizes 44-46-48-50 · Wholesale\n\nFR · Ensemble blazer ivoire aux boutons dorés — une élégance sereine.\nTailles 44-46-48-50 · Vente en gros\n\nRU · Костюм с жакетом цвета айвори — спокойная элегантность.\nРазмеры 44-46-48-50 · Опт`;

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
  await ykYaz(o.env, "yk:m:5068", { ...m, kanalYazi: YAZI_CUMLE("5068", "Ivory blazer set in pure silk.") });
  const k = await sor("5068", { duzeltme: true, ozet: await ozet("5068", YAZI_CUMLE("5068", "Ivory blazer set in pure silk.")) });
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
  o.dugme(PATRON, `vk:o:5068:${OZ("5068")}`); o.dugme(PATRON, `vk:x:5070:${yaziOzeti(altYaziGrup({ kod: "5070", renkler: [], bedenler: "36-38-40" }))}`);
  await o.tur(T0 + 130);
  const nabiz = await o.kemalTur(T0 + 300); // kanala çıkar ve aynı turda siteye girer
  assert.equal(o.kG.filter((x) => x.chat_id === KANAL).length, 1);
  assert.deepEqual([nabiz.sitede, nabiz.siteBekleyen, nabiz.siteHata, nabiz.hata], [1, 0, null, null]);
  const son = T0 + 300;
  assert.deepEqual(o.siteListe(), [{ kod: "5068", bedenler: "44-46-48-50", renkler: [], aciklama: { en: "", fr: "", ru: "" }, fotolar: [`yeni/5068/${son}-1.jpg`], videolar: [], eklenme: new Date(son * 1000).toISOString() }]);
  assert.ok(o.siteDepo.get(`f/5068/${son}-1.jpg`) instanceof ArrayBuffer);
  assert.ok((await o.defter("venom")).some((x) => /^5068 siteye giriş kapıdan geçti/.test(x)));
  assert.ok((await o.defter("selin")).some((x) => /^5068 siteye girdi \(1 fotoğraf\)/.test(x)));
  for (const sa of [2, 4, 6]) { await o.kemalTur(T0 + sa * 3600); await o.tur(T0 + sa * 3600 + 30); }
  assert.deepEqual(o.siteListe().map((x) => x.kod), ["5068"], "5070: Kamil 'paylaşma' dedi — kanala da siteye de girmez");
  // kanalda yazı düzeltildi → sitede de düzelir (gerçek kapıdan geçerek)
  const kanalMesaj = (await yvOku(o.env, "yk:m:5068")).kanalMesaj[0];
  o.kanalDuzelt(kanalMesaj, YAZI_CUMLE("5068"));
  const n2 = await o.kemalTur(T0 + 7 * 3600);
  assert.equal(n2.siteHata, null);
  assert.equal(o.siteListe()[0].aciklama.en, "Ivory blazer set with gold buttons — quiet, confident elegance.");
  assert.ok((await o.defter("venom")).some((x) => /^5068 site yazısı düzeltmesi kapıdan geçti/.test(x)));
  assert.equal(o.claude.length, 0, "site işi yapay zekâ harcamaz");
  assert.equal(gidenler(o.g, PATRON.id).filter((x) => /site/i.test(x.text || "")).length, 0, "site için Patron'a mesaj gitmez");
});
