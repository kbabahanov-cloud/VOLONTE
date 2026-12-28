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
import { altYaziGrup, kanalDugmeleri } from "./kanal-yazi.js";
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
const G = (kod = "5068", ek = {}) => ({ bot: "kemal", is: "kanal_paylasimi", kod, yazi: YAZI(kod), dugmeler: DUGME(kod), kaynak: "grup", hedef: "t.me/volonte_official", medya: 1, bugun: 0, sonPaylasim: 0, ...ek });

function ortam({ kv = {}, duzen = "yeni", vAnahtar = "venom-anahtari", kAnahtar = "kemal-anahtari", vBot = "VolonteRoseVenomBot", ai = true, abone = 137 } = {}) {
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
  const KAYIT = { async get(k, tur) { const v = depo.get(k); return v == null ? null : tur === "json" ? JSON.parse(v) : v; }, async put(k, v) { depo.set(k, String(v)); }, async delete(k) { depo.delete(k); }, async list({ prefix = "" } = {}) { return { keys: [...depo.keys()].filter((k) => k.startsWith(prefix)).map((name) => ({ name })) }; } };
  const STOK = { idFromName: () => "stok", get: () => ({ fetch: (url, init) => stok.fetch(new Request(url, init)) }) };
  const saat = { t: T0 };
  const env = { DUZEN: duzen, BOT_TOKEN: vAnahtar, BOT_ADI: "venom", KAYIT, STOK };
  if (ai) env.ANAHTAR = { fetch: (u, i) => kopruIstegi({ ANTHROPIC_API_KEY: "ai-gizli" }, new Request(u, i)) }; // üretimdeki gibi: anahtar köprüde
  const kemalEnv = { DUZEN: duzen, BOT_TOKEN: kAnahtar, BOT_ADI: "kemal", KAYIT, STOK, VENOM: { isKapisi: (g) => venomIsKapisiYeni(env, g, saat.t) } };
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
    const m = /^https:\/\/api\.telegram\.org\/bot([^/]+)\/(\w+)$/.exec(u);
    if (!m) throw new Error(`beklenmeyen adres: ${u.slice(0, 50)}`);
    const [, anahtar, metod] = m, govde = istek.body ? JSON.parse(istek.body) : {};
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
      kG.push({ metod, ...govde });
      return Response.json({ ok: true, result: metod === "sendMediaGroup" ? govde.media.map(() => ({ message_id: ++mesajNo })) : { message_id: ++mesajNo } });
    }
    throw new Error("bilinmeyen bot anahtarı");
  };
  const ozel = (kim, text, ek = {}) => gelen.push({ update_id: ++uid, message: { message_id: ++mid, date: ek.date || saat.t - 5, chat: { id: kim.id, type: "private" }, from: kim, ...(text == null ? {} : { text }), ...(ek.ses ? { voice: { file_id: "S1" } } : {}) } });
  const dugme = (kim, data) => gelen.push({ update_id: ++uid, callback_query: { id: `cq${uid}`, from: kim, data, message: { message_id: 1, chat: { id: kim.id, type: "private" } } } });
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
  const modelKoy = async (kod, { son = 0, geldi = T0 - 600 } = {}) => {
    await ykYaz(env, `yk:m:${kod}`, { kod, renkler: [], bedenler: "44-46-48-50", medya: [["f", `F-${kod}`]], geldi, guncel: geldi, kim: { id: KAMIL.id, ad: "Kamil" }, son, onizleme: 0 });
    const idx = (await yvOku(env, "yk:modeller", {})) || {};
    idx[kod] = { geldi, son, on: 0 };
    await ykYaz(env, "yk:modeller", idx);
  };
  return { env, kemalEnv, depo, kv: kvOku, gelen, g, cagri, kG, claude, cevaplar, saat, ozel, dugme, grup, tur, kemalTur, kemalOzel, kemalUyelik, kemalFoto, defter, kur, modelKoy };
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
  assert.match(sonuc(1), /Kemal: çalışıyor/); assert.match(sonuc(1), /Fotoğraf grubu: "VOLONTE Yeni Modeller"/); assert.match(sonuc(1), /Hazır model: 2 \(kanala çıkmış: 1\)/);
  assert.match(sonuc(1), /Kanal: KAPALI \(Patron açmadı\)/); assert.match(sonuc(1), /Bugün paylaşılan: 1 \(5068 12:00\) · dün: 1 \(5001\)/);
  assert.match(sonuc(2), /5068 kanala paylaşıldı/); assert.ok(!/ESKİ DÜZEN|kapalı botun/.test(sonuc(2)), "eski düzenin ve kapalı botun satırı okutulmaz");
  assert.match(sonuc(3), /venom: bugün .* sınır 70,00 \$ \(kural 74\)/); assert.match(sonuc(3), /günlük tavan 3,00 \$ \(kural 122\)/);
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

test("YENİ VENOM (para): aylık 70 $ dolunca yapay zekâ çağrılmaz; %80'de Patron'a bir kez tek satır; sınırlar kitaptan okunur (kural 74)", async () => {
  // %80: 56 $ → uyarı (ayda bir kez), sohbet çalışır
  const o = ortam({ kv: { [`harcama-ay:venom:${AY}`]: String(56.2 * 1e6) } });
  await o.kur();
  await o.tur(T0 + 700);
  const u = gidenler(o.g, PATRON.id);
  assert.equal(u.length, 1);
  assert.equal(u[0].text, "Venom bu ay bütçesinin %80'ine geldi: 56,20 $ / 70,00 $ (kural 74).");
  await o.tur(T0 + 1400); await o.tur(T0 + 2100);
  assert.equal(gidenler(o.g, PATRON.id).length, 1, "uyarı ayda bir kez");
  assert.ok((await o.defter()).some((x) => /Venom bütçe uyarısı Patron'a yazıldı \(56,20 \$ \/ 70,00 \$\).*kural 74/.test(x)));
  o.ozel(PATRON, "selam"); await o.tur(T0 + 2160);
  assert.equal(o.claude.length, 1, "%80'de sohbet çalışmaya devam eder");
  // sınır doldu: yapay zekâ çağrılmaz
  const o2 = ortam({ kv: { [`harcama-ay:venom:${AY}`]: String(70.01 * 1e6) } });
  await o2.kur();
  o2.ozel(PATRON, "Kemal ne durumda?");
  await o2.tur(T0 + 60);
  assert.equal(o2.claude.length, 0, "sınır dolunca yapay zekâ çağrılmaz");
  assert.match(gidenler(o2.g, PATRON.id).at(-1).text, /Bu ayın Venom bütçesi doldu: 70,01 \$ \/ 70,00 \$ \(kural 74\)/);
  // kapı (yapay zekâsız) sınır dolsa da çalışır
  await o2.modelKoy("5068"); await o2.env.KAYIT.put("duzen:kanal", JSON.stringify({ acik: true }));
  assert.equal((await venomIsKapisiYeni(o2.env, G(), T0)).izin, true);
  // Selin 10 $ sınırının %80'i
  const o3 = ortam({ kv: { [`harcama-ay:selin:${AY}`]: String(8.5 * 1e6) } });
  await o3.kur(); await o3.tur(T0 + 700);
  assert.equal(gidenler(o3.g, PATRON.id)[0].text, "Selin bu ay bütçesinin %80'ine geldi: 8,50 $ / 10,00 $ (kural 74).");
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

test("VENOM KAPISI: kurala uyan paylaşımı kendisi onaylar (kitabın baskısıyla), deftere yazar; yapay zekâ kullanmaz", async () => {
  const o = ortam({ kv: { "duzen:kanal": { acik: true } } });
  await o.modelKoy("5068");
  const r = await venomIsKapisiYeni(o.env, G(), T0);
  assert.deepEqual(r, { izin: true, kitap: SURUM, neden: "kurala uyuyor", sorunlar: [] });
  assert.equal(o.claude.length, 0); assert.equal(o.cagri.length, 0, "kapı Telegram'a da gitmez");
  assert.ok((await o.defter()).some((x) => /5068 kanal paylaşımı onaylandı \(Kemal → t\.me\/volonte_official\) — neden: kurala uyuyor.*kural 113, 114, 116, 117, 125/.test(x) && x.includes(SURUM)));
  assert.deepEqual((await yvOku(o.env, "yv:onaylar")).map((x) => [x.bot, x.is, x.kod, x.zaman]), [["kemal", "kanal_paylasimi", "5068", T0]]);
});

test("VENOM KAPISI: kurala uymayan paylaşımı durdurur — her sebep kendi kuralıyla; durdurulan iş deftere ve sorunlara yazılır", async () => {
  const dene = async (ad, hazirla, g, beklenen, simdi = T0) => {
    const o = ortam({ kv: { "duzen:kanal": { acik: true } } });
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
  await dene("tekrar", async (o) => { await o.modelKoy("5068", { son: T0 - 3 * 86400 }); await o.modelKoy("5070"); }, G(), /daha önce paylaşıldı — bütün modeller paylaşılmadan tekrar yok \(kural 116\)/);
  const o = await dene("kod yok", null, G("", { kod: null }), /model kodu yok/);
  // Kemal'in söylediği sayıya değil kayda bakar: Kemal "bugün 0" dese de kayıtta 5 paylaşım varsa durur (yukarıda). Sorun kuyruğuna düşer:
  const kuyruk = await (await o.env.STOK.get().fetch("https://stok/kuyruk-al", { method: "POST", body: JSON.stringify({ ad: "venomSorun" }) })).json();
  assert.equal(kuyruk.length, 1); assert.equal(kuyruk[0].tur, "venom_red"); assert.match(kuyruk[0].konu, /Venom kapısında durdu/);
});

test("VENOM KAPISI + TEST 3: SOLD OUT, silme ve kapalı işler kapıdan geçmez; kapalı bot, bilinmeyen iş, denetimi olmayan iş de geçmez", async () => {
  const o = ortam({ kv: { "duzen:kanal": { acik: true } } });
  await o.modelKoy("5068");
  for (const [g, beklenen] of [
    [{ bot: "kemal", is: "sold_out", kod: "5068" }, /kapalı iş \(kural 104\)/],
    [{ bot: "kemal", is: "model_silme", kod: "5068" }, /kapalı iş/],
    [{ bot: "kemal", is: "paylasim_silme", kod: "5068" }, /kapalı iş/],
    [{ bot: "kemal", is: "eski_medya_paylasimi", kod: "5068" }, /kapalı iş/],
    [{ bot: "sami", is: "kanal_paylasimi", kod: "5068" }, /sami kapalı \(kural 103\)/],
    [{ bot: "selin", is: "kanal_paylasimi", kod: "5068" }, /bu iş kemal botunun işi/],
    [{ bot: "kemal", is: "indirim_duyurusu", kod: "5068" }, /kitapta bu iş için kural yok/],
    [{ bot: "selin", is: "site_yeni_model", kod: "5068" }, /Venom bu işi henüz denetleyemiyor/],
    [{ bot: "venom", is: "kural_onerisi" }, /Patron'un kararı gerekir \(kural 109\)/],
  ]) {
    const r = await venomIsKapisiYeni(o.env, g, T0);
    assert.equal(r.izin, false, JSON.stringify(g));
    assert.match(r.neden, beklenen, JSON.stringify(g));
  }
  assert.equal((await yvOku(o.env, "yv:onaylar", [])).length, 0, "hiçbiri onay kaydına girmedi");
});

test("UÇTAN UCA: gerçek yeni Kemal + gerçek Venom kapısı — kanal kapalıyken paylaşım yok; Patron açınca 5068 Venom'dan geçip kanala gider; ikinci model 60 dk bekler", async () => {
  const o = ortam();
  o.kemalOzel(PATRON, `/start ${KOD_KEMAL}`); o.kemalUyelik(PATRON);
  await o.kemalTur(T0);
  o.kemalFoto(KAMIL, "Code : 5068 / Size 44-46-48-50", T0 + 10); o.kemalFoto(KAMIL, "Code : 5070 / Size 36-38-40", T0 + 12);
  await o.kemalTur(T0 + 60);
  assert.equal(o.kG.filter((x) => x.chat_id === KANAL).length, 0, "kanal kapalı: paylaşım yok");
  assert.ok(o.kG.some((x) => x.chat_id === PATRON.id && x.metod === "sendPhoto" && x.caption === YAZI("5068")), "5068 önce Patron'a gösterildi");
  assert.equal((await yvOku(o.env, "yv:onaylar", [])).length, 0, "kanal kapalıyken Venom'a sorulmaz");
  // Patron "gönder" dedi → kanal açıldı
  await o.env.KAYIT.put("duzen:kanal", JSON.stringify({ acik: true }));
  await o.kemalTur(T0 + 120);
  const kanalda = o.kG.filter((x) => x.chat_id === KANAL);
  assert.equal(kanalda.length, 1);
  assert.equal(kanalda[0].metod, "sendPhoto"); assert.equal(kanalda[0].caption, YAZI("5068"));
  assert.deepEqual(kanalda[0].reply_markup, kanalDugmeleri("5068"));
  assert.ok((await o.defter("venom")).some((x) => /5068 kanal paylaşımı onaylandı/.test(x)), "Venom onayı defterde");
  assert.ok((await o.defter("kemal")).some((x) => /5068 kanala paylaşıldı.*Venom onayladı/.test(x)));
  // ikinci model: 60 dakika dolmadan gitmez; dolunca gider
  await o.kemalTur(T0 + 1800);
  assert.equal(o.kG.filter((x) => x.chat_id === KANAL).length, 1);
  await o.kemalTur(T0 + 120 + 3600);
  assert.equal(o.kG.filter((x) => x.chat_id === KANAL).length, 2);
  assert.equal(o.kG.filter((x) => x.chat_id === KANAL)[1].caption, altYaziGrup({ kod: "5070", renkler: [], bedenler: "36-38-40" }));
  assert.equal((await yvOku(o.env, "yv:onaylar")).length, 2);
  assert.equal(o.claude.length, 0, "paylaşım onayı yapay zekâ harcamaz");
  // Venom durdurulursa Kemal paylaşamaz (kural 109: Venom'dan geçmeden iş yok)
  o.kemalFoto(KAMIL, "Code : 5071 / Size 36-38", T0 + 7300);
  await o.env.KAYIT.put("venom:dur", JSON.stringify({ venom: true })); _durOnbellekSifirla();
  const r = await o.kemalTur(T0 + 120 + 7300);
  assert.equal(o.kG.filter((x) => x.chat_id === KANAL).length, 2, "Venom yokken paylaşım yok");
  assert.match(r.bekleme, /Venom/);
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
  for (const m of ["deleteMessage", "editMessageText", "editMessageCaption", "sendPhoto", "sendMediaGroup", "setWebhook", "forwardMessage", "copyMessage", "getChat", "banChatMember"]) assert.equal((await venomTg(c, m, { chat_id: PATRON.id })).ok, false, m);
  assert.equal((await venomTg(c, "sendMessage", { chat_id: GRUP, text: "x" })).ok, false, "gruba yazmaz");
  assert.equal((await venomTg(c, "sendMessage", { chat_id: "@Volonteroseoffical", text: "x" })).ok, false, "eski kanala yazmaz");
  assert.equal((await venomTg(c, "sendMessage", { chat_id: "@volonte_official", text: "x" })).ok, false, "yeni kanala da Venom yazmaz (kanal Kemal'in işi)");
  assert.equal((await venomTg(c, "getChatMemberCount", { chat_id: "@Volonteroseoffical" })).ok, false, "eski kanal okunmaz");
  assert.equal(c.reddedilen.length, 3);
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
  assert.ok(!/from "\.\/(venom-bot|venom-giris|worker|selin|sami|pelin)[^"]*"|Volonteroseoffic|deleteMessage|editMessage|setWebhook/i.test(kod), "eski Venom kodu, eski kanal ve silme çağrısı yüklenen dosyada yok");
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
