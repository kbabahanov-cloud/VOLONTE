// YENİ DÜZEN testleri (28 Aralık 2026, Patron — kitap kural 101–125): okumadan iş yok, iş tablosu, Venom kapısı, tek defter (neden + kural),
// eski hedef yok, kanal yazısı (EN + FR + RU), denetim, sıra ve saat. Gerçek saat kullanılmaz (ders 36): her test kendi saatini verir.
import test from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { kitapKesin, isTablosu, kuralMetni, kuralSayisi, kitapSurumu, gunlukToplamSinir, kitapBolumu, kitapBellegiSil } from "./kitap.js";
import { duzenAcik, isKurali, isKapisi, venomKapisi, defterKural, eskiYolKapali, STOK_ISLERI, ACIK_BOTLAR } from "./yeni-duzen.js";
import { grupYazisiCoz, altYaziGrup, kanalLint, renkCevir, paylasimSirasi, paylasimZamani, emojiSayisi, kanalDugmeleri, dugmeDenetimi, albumNotu, SIPARIS_SATIRI, SIPARIS_SATIRI_VAR, MARKA, KANAL_ADRESI } from "./kanal-yazi.js";
import { SIPARIS_WA } from "./duzen.js";

const kitap = readFileSync(new URL("../KURALLAR-PATRON.md", import.meta.url), "utf8");
const dersler = readFileSync(new URL("../DERSLER.md", import.meta.url), "utf8");
const T0 = Date.UTC(2026, 11, 29, 8, 0) / 1000; // 29 Aralık 2026 11:00 İstanbul
// Ortam: KV (Map) + tek defter / kuyruk taklidi (StokDO çağrıları kaydedilir) + isteğe bağlı Venom
export function ortam({ kagit = "yeni", kv = {}, venom = undefined, ek = {} } = {}) {
  const m = new Map(Object.entries({ "kitap:metin": kitap, "kitap:dersler": dersler, "kitap:surum": JSON.stringify({ surum: kitapSurumu(kitap), kural: kuralSayisi(kitap) }), ...kv }));
  for (const [k, v] of [...m]) if (v === null) m.delete(k);
  const stok = [];
  const env = {
    m, stok, DUZEN: kagit,
    KAYIT: { get: async (k, t) => (m.has(k) ? (t === "json" ? JSON.parse(m.get(k)) : m.get(k)) : null), put: async (k, v) => { m.set(k, v); }, delete: async (k) => { m.delete(k); } },
    STOK: { idFromName: () => "stok", get: () => ({ fetch: async (url, o) => { stok.push({ yol: new URL(url).pathname, govde: JSON.parse((o && o.body) || "{}") }); return new Response("{}"); } }) },
    ...ek,
  };
  if (venom !== undefined) env.VENOM = venom;
  return env;
}
const defter = (env) => env.stok.filter((x) => x.yol === "/isd-yaz").flatMap((x) => x.govde.kayitlar).map((k) => k.ozet);
const kuyruk = (env) => env.stok.filter((x) => x.yol === "/kuyruk-ekle").map((x) => x.govde.kayit);

test("KİTAP 28 Aralık baskısı: YENİ DÜZEN 101–125 ve İŞ TABLOSU var; her bot bunları da okur", () => {
  assert.equal(kitapSurumu(kitap), "2026-12-28.4");
  assert.equal(kuralSayisi(kitap), 125);
  assert.match(kuralMetni(kitap, 104), /hiçbir bot SOLD OUT yapmaz, model silmez/);
  assert.match(kuralMetni(kitap, 117), /✦ VOLONTE ROSE ✦ · KOD/); assert.match(kuralMetni(kitap, 117), /renk sadece Kamil yazdıysa eklenir/); assert.match(kuralMetni(kitap, 117), /Kumaş yazılmaz\./); assert.match(kuralMetni(kitap, 117), /aynı fotoğraf iki kez okutulmaz/);
  assert.match(kuralMetni(kitap, 109), /onay kartını Kamil'e götürür.*Paylaşım onayı Patron'a gitmez; Hemra'ya ve Merdan'a hiçbir onay ya da mesaj gitmez/); assert.match(kuralMetni(kitap, 119), /Kemal'in yazdığı ve onaylanan alt yazı aynen kullanılır/); assert.match(kuralMetni(kitap, 74), /Venom 30 \$\/ay · Kemal 15 \$\/ay · Selin 10 \$\/ay/);
  assert.match(kuralMetni(kitap, 125), /"💬 Order on WhatsApp".*"🌐 Website".*Instagram düğmesi yoktur/);
  assert.equal(gunlukToplamSinir(kitap), 3);
  for (const bot of ["kemal", "selin"]) {
    const b = kitapBolumu(kitap, bot);
    assert.match(b, /## YENİ DÜZEN\n/); assert.match(b, /## İŞ TABLOSU\n/); assert.match(b, /106\. OKUMADAN İŞ YOK/);
  }
  const t = isTablosu(kitap);
  assert.deepEqual(t.get("kanal_paylasimi"), { is: "kanal_paylasimi", bot: "kemal", durum: "AÇIK", kurallar: [113, 114, 116, 117, 125], karar: "venom" });
  assert.equal(t.get("sold_out").durum, "KAPALI");
  assert.equal(t.get("site_yeni_model").karar, "venom");
  for (const [, s] of t) for (const n of s.kurallar) assert.ok(kuralMetni(kitap, n), `${s.is}: kural ${n} kitapta yok`);
  for (const is of STOK_ISLERI) assert.equal(t.get(is).durum, "KAPALI", is);
  for (const is of ["eksik_listesi", "fabrika_repete", "cuma_mutabakati", "celal_isleri", "sami_isleri", "pelin_uretimi", "ofis_sohbeti", "eski_medya_paylasimi"]) assert.equal(t.get(is).durum, "KAPALI", is);
  assert.doesNotMatch(kitap.split("## YENİ DÜZEN")[1], /\d{9,}/, "yeni bölümde numara / kimlik yok");
});

test("OKUMADAN İŞ YOK — kitapKesin: sadece ortak kayıttan okur; boş, bozuk, sürümü tutmayan kitap ya da okunamayan ders defteri = iş yok (gömülü kopyaya DÜŞMEZ)", async () => {
  kitapBellegiSil();
  const iyi = await kitapKesin(ortam(), T0);
  assert.equal(iyi.ok, true); assert.equal(iyi.surum, "2026-12-28.4"); assert.equal(iyi.kural, 125); assert.ok(iyi.dersSayisi >= 82);
  const bozuklar = [
    [{ "kitap:metin": null }, /kitap kayıtta yok/],
    [{ "kitap:metin": "bozuk kayıt" }, /kitap bozuk/],
    [{ "kitap:metin": kitap.split("## İŞ TABLOSU")[0] }, /kitap bozuk/],
    [{ "kitap:surum": null }, /sürüm kaydıyla tutmuyor/],
    [{ "kitap:surum": JSON.stringify({ surum: "2026-11-17.8", kural: 100 }) }, /sürüm kaydıyla tutmuyor/],
    [{ "kitap:metin": kitap.replace("124. Black Rose mağaza köprüsü", "999. Black Rose mağaza köprüsü").replace(/^123\. .+\n/m, "") }, /sürüm kaydıyla tutmuyor/],
    [{ "kitap:dersler": null }, /ders defteri okunamadı/],
    [{ "kitap:dersler": "boş" }, /ders defteri okunamadı/],
  ];
  for (const [kv, kalip] of bozuklar) {
    kitapBellegiSil();
    const r = await kitapKesin(ortam({ kv }), T0);
    assert.equal(r.ok, false); assert.match(r.neden, kalip);
  }
  kitapBellegiSil();
  const patlak = ortam(); patlak.KAYIT.get = async () => { throw new Error("KV kapalı"); };
  const r = await kitapKesin(patlak, T0);
  assert.equal(r.ok, false); assert.match(r.neden, /okunamadı/);
  // başarısız okuma bellekte tutulmaz: kayıt düzelince hemen okunur; başarılı okuma 5 dakika bellekte durur
  kitapBellegiSil();
  const e = ortam({ kv: { "kitap:metin": null } });
  assert.equal((await kitapKesin(e, T0)).ok, false);
  e.m.set("kitap:metin", kitap);
  assert.equal((await kitapKesin(e, T0 + 1)).ok, true);
  e.m.delete("kitap:metin");
  assert.equal((await kitapKesin(e, T0 + 200)).ok, true);
  assert.equal((await kitapKesin(e, T0 + 400)).ok, false);
  kitapBellegiSil();
});

test("İŞ KAPISI: tablodaki açık iş geçer (kurallarıyla); kapalı iş, tabloda olmayan iş, başka botun işi, kapalı bot ve okunamayan kitap geçmez", async () => {
  kitapBellegiSil();
  assert.deepEqual(ACIK_BOTLAR, ["venom", "kemal", "selin"]);
  assert.equal(duzenAcik({}), false); assert.equal(eskiYolKapali({}), false); assert.equal(eskiYolKapali({ DUZEN: "yeni" }), true); assert.equal(eskiYolKapali({ KAGIT: "1" }), false); // eski görev kâğıdı ayrı
  const eski = await isKurali(ortam({ kagit: "" }), "kemal", "sold_out", T0); // DUZEN bağlı değil: eski davranış (testlerdeki eski akışlar)
  assert.deepEqual([eski.izin, eski.zorlama], [true, false]);
  const env = ortam();
  const p = await isKurali(env, "kemal", "kanal_paylasimi", T0);
  assert.deepEqual([p.izin, p.zorlama, p.karar, p.surum], [true, true, "venom", "2026-12-28.4"]);
  assert.deepEqual(p.kurallar, [113, 114, 116, 117, 125]);
  assert.match(p.kuralYazisi[3], /^Alt yazı \(Patron, 28 Aralık 2026 gece\)/); assert.match(p.kuralYazisi[4], /iki düğme/);
  const dene = async (bot, is) => { const r = await isKurali(env, bot, is, T0); return [r.izin, r.sebep]; };
  assert.deepEqual(await dene("kemal", "sold_out"), [false, "kapali"]);
  assert.deepEqual(await dene("venom", "model_silme"), [false, "kapali"]);
  assert.deepEqual(await dene("selin", "site_stok_isareti"), [false, "kapali"]);
  assert.deepEqual(await dene("venom", "cuma_mutabakati"), [false, "kapali"]);
  assert.deepEqual(await dene("kemal", "indirim_duyurusu"), [false, "kitapta_yok"]);
  assert.deepEqual(await dene("selin", "kanal_paylasimi"), [false, "baska_bot"]);
  assert.deepEqual(await dene("sami", "eksik_listesi"), [false, "kapali"]);
  assert.deepEqual(await dene("pelin", "pelin_uretimi"), [false, "kapali"]);
  assert.deepEqual(await dene("venom", "sabah_raporu"), [true, undefined]);
  // kitap SOLD OUT'u yanlışlıkla açsa bile stok okunur bağlantısı (STOK_OKUNUR=1) olmadan yapılmaz (kural 104)
  kitapBellegiSil();
  const acik = kitap.replace("- sold_out | hepsi | KAPALI | 104 | patron", "- sold_out | hepsi | AÇIK | 104 | patron");
  const e2 = ortam({ kv: { "kitap:metin": acik } });
  const s = await isKurali(e2, "kemal", "sold_out", T0);
  assert.deepEqual([s.izin, s.sebep], [false, "stok"]); assert.match(s.neden, /Sami kapalı/);
  kitapBellegiSil();
  const e3 = ortam({ kv: { "kitap:metin": null } });
  const k = await isKurali(e3, "kemal", "kanal_paylasimi", T0);
  assert.deepEqual([k.izin, k.sebep], [false, "kitap"]);
  kitapBellegiSil();
});

test("İŞ KAPISI: reddedilen iş tek deftere yazılır ve Venom'a bildirilir; aynı red 6 saatte bir kez yazılır; kapalı iş sorun AÇMAZ", async () => {
  kitapBellegiSil();
  const env = ortam({ kv: { "kitap:metin": null } });
  const r = await isKapisi(env, "kemal", "kanal_paylasimi", { kod: "3701", simdi: T0 });
  assert.equal(r.izin, false);
  assert.equal(defter(env).length, 1); assert.match(defter(env)[0], /YAPILMADI \(kanal_paylasimi\): kitap okunamadı: kitap kayıtta yok/);
  assert.equal(kuyruk(env).length, 1); assert.equal(kuyruk(env)[0].tur, "kapi"); assert.match(kuyruk(env)[0].konu, /kemal: "kanal_paylasimi" yapılmadı/);
  await isKapisi(env, "kemal", "kanal_paylasimi", { kod: "3701", simdi: T0 + 300 }); // 5 dk sonra aynı red: yeniden yazılmaz
  assert.equal(defter(env).length, 1); assert.equal(kuyruk(env).length, 1);
  await isKapisi(env, "kemal", "kanal_paylasimi", { kod: "3701", simdi: T0 + 7 * 3600 });
  assert.equal(defter(env).length, 2);
  kitapBellegiSil();
  const e2 = ortam();
  const s = await isKapisi(e2, "kemal", "sold_out", { kod: "3629", simdi: T0 });
  assert.equal(s.izin, false);
  assert.match(defter(e2)[0], /YAPILMADI \(sold_out\): kapalı iş \(kural 104\)/);
  assert.equal(kuyruk(e2).length, 0); // beklenen durum: sorun açılmaz
  const y = await isKapisi(e2, "kemal", "indirim_duyurusu", { simdi: T0 });
  assert.equal(y.sebep, "kitapta_yok");
  assert.equal(kuyruk(e2).length, 1); assert.equal(kuyruk(e2)[0].tur, "kitapta_yok"); assert.match(kuyruk(e2)[0].ayrinti, /kitapta yok, Patron'a sorulur/);
  kitapBellegiSil();
});

test("VENOM KAPISI: 'venom' işi Venom onaylamadan yapılmaz; Venom yoksa / cevap vermezse / durdurursa yapılmaz; rutin iş Venom'a sorulmaz", async () => {
  kitapBellegiSil();
  const sorular = [];
  const venom = (cevap) => ({ isKapisi: async (g) => { sorular.push(g); if (cevap === "patla") throw new Error("x"); return cevap; }, sorunSimdi: async () => null });
  const yok = await venomKapisi(ortam(), "kemal", "kanal_paylasimi", { kod: "3701" }, T0);
  assert.deepEqual([yok.izin, yok.sebep], [false, "venom_yok"]);
  const patla = await venomKapisi(ortam({ venom: venom("patla") }), "kemal", "kanal_paylasimi", { kod: "3701" }, T0);
  assert.deepEqual([patla.izin, patla.sebep], [false, "venom_yok"]);
  const S = "2026-12-28.4";
  const eskiVenom = await venomKapisi(ortam({ venom: venom({ izin: true }) }), "kemal", "kanal_paylasimi", { kod: "3701" }, T0); // eski kodla duran Venom "olur" dese de sayılmaz
  assert.deepEqual([eskiVenom.izin, eskiVenom.sebep], [false, "venom_yok"]); assert.match(eskiVenom.neden, /kitabın bu baskısını \(2026-12-28\.4\) okumadan/);
  const baskaBaski = await venomKapisi(ortam({ venom: venom({ izin: true, kitap: "2026-11-17.8" }) }), "kemal", "kanal_paylasimi", { kod: "3701" }, T0);
  assert.equal(baskaBaski.izin, false);
  const hayir = await venomKapisi(ortam({ venom: venom({ izin: false, kitap: S, neden: "son satır yok", sorunlar: ["son satır yok"] }) }), "kemal", "kanal_paylasimi", { kod: "3701", yazi: "x" }, T0);
  assert.deepEqual([hayir.izin, hayir.sebep, hayir.neden], [false, "venom_red", "Venom durdurdu: son satır yok"]);
  sorular.length = 0;
  const evet = await venomKapisi(ortam({ venom: venom({ izin: true, kitap: S }) }), "kemal", "kanal_paylasimi", { kod: "3701", yazi: "x" }, T0);
  assert.deepEqual([evet.izin, evet.venom], [true, true]);
  assert.deepEqual(sorular[0], { kod: "3701", yazi: "x", bot: "kemal", is: "kanal_paylasimi" });
  sorular.length = 0;
  const rutin = await venomKapisi(ortam({ venom: venom({ izin: true }) }), "kemal", "grup_fotograf_alma", {}, T0);
  assert.equal(rutin.izin, true); assert.equal(sorular.length, 0);
  const kapali = await venomKapisi(ortam({ venom: venom({ izin: true }) }), "kemal", "sold_out", { kod: "3629" }, T0);
  assert.equal(kapali.izin, false); assert.equal(sorular.length, 0); // kapalı iş Venom'a bile gitmez
  const patron = await venomKapisi(ortam({ venom: venom({ izin: true }) }), "venom", "kural_onerisi", {}, T0);
  assert.deepEqual([patron.izin, patron.sebep], [false, "patron"]);
  kitapBellegiSil();
});

test("TEK DEFTER (kural 107): yapılan iş 'ne — neden — hangi kural (kitap sürümü)' diye yazılır", async () => {
  kitapBellegiSil();
  const env = ortam();
  const kapi = await isKurali(env, "kemal", "kanal_paylasimi", T0);
  await defterKural(env, "kemal", "3701 kanala paylaşıldı (mesaj 12)", { kod: "3701", neden: "Kamil gruba koduyla attı, Venom onayladı", kapi });
  assert.equal(defter(env)[0], "3701 kanala paylaşıldı (mesaj 12) — neden: Kamil gruba koduyla attı, Venom onayladı — kural 113, 114, 116, 117, 125 (kitap 2026-12-28.4)");
  assert.ok(defter(env)[0].length <= 300); // defter satırı kesilmeden sığar
  kitapBellegiSil();
});

test("KAMİL'İN YAZISI: kod, renk, beden her yazılışta anlaşılır (TR / RU / EN / FR; \"Code : 5068 / Size 44-46-48-50\"); renk zorunlu değil; bilinmeyen renk uydurulmaz", () => {
  const dene = (y) => { const r = grupYazisiCoz(y); return [r.kod, r.renkler.map((x) => x.anahtar).join("+"), r.bedenler, r.eksik.join("+")]; };
  assert.deepEqual(dene("3701 siyah kırmızı 38-44"), ["3701", "siyah+kırmızı", "38-44", ""]);
  assert.deepEqual(dene("Kod: 3701, renk: siyah, bordo. Beden 38/40/42/44"), ["3701", "siyah+bordo", "38-40-42-44", ""]);
  assert.deepEqual(dene("#3701 чёрный, красный 46-52"), ["3701", "siyah+kırmızı", "46-52", ""]);
  assert.deepEqual(dene("арт 3701 черный и бежевый размеры 38 40 42"), ["3701", "siyah+bej", "38-40-42", ""]);
  assert.deepEqual(dene("3701 black / navy S M L"), ["3701", "siyah+lacivert", "S-M-L", ""]);
  assert.deepEqual(dene("model 3701 koyu bordo 38-44"), ["3701", "koyu bordo", "38-44", ""]);
  assert.deepEqual(dene("3701\nbleu marine\n38-44"), ["3701", "lacivert", "38-44", ""]);
  assert.deepEqual(dene("600 beyaz std"), ["600", "beyaz", "STD", ""]);
  assert.deepEqual(dene("siyah 38-44"), [null, "siyah", "38-44", "kod"]);
  assert.deepEqual(dene(""), [null, "", null, "kod+beden"]);
  assert.deepEqual(dene("3701"), ["3701", "", null, "beden"]);
  // Patron, 28 Aralık: gruptaki yazım şekli okunur; renk yazılmadıysa eksik sayılmaz
  assert.deepEqual(dene("Code : 5068 / Size 44-46-48-50"), ["5068", "", "44-46-48-50", ""]);
  assert.deepEqual(dene("Code : 5068\nSize 44-46-48-50"), ["5068", "", "44-46-48-50", ""]);
  assert.deepEqual(dene("CODE: 5068 SIZE: 44/46/48/50"), ["5068", "", "44-46-48-50", ""]);
  assert.deepEqual(dene("Code:5068 Size:S-M-L-XL"), ["5068", "", "S-M-L-XL", ""]);
  assert.deepEqual(dene("Code : 5068 / Size 44-46-48-50 / Color : Black-White"), ["5068", "siyah+beyaz", "44-46-48-50", ""]);
  assert.deepEqual(dene("CODE 5068 SIZE 44-46 COLOR: WHITE, PINK, LIGHT GREY"), ["5068", "beyaz+pembe+açık gri", "44-46", ""]);
  assert.deepEqual(dene("Kod 5068 renk kirmizi yesil beden 44"), ["5068", "kırmızı+yeşil", "44", ""]); // Türkçe harfsiz yazılış
  assert.deepEqual(dene("Code : 5068 / Size 44-46-48-50 / Color :"), ["5068", "", "44-46-48-50", ""]); // renk yeri boş: renk yok
  assert.deepEqual(dene("Code 5068 renk yok 44-46"), ["5068", "", "44-46", ""]);
  assert.deepEqual(dene("Size 44-46-48-50"), [null, "", "44-46-48-50", "kod"]);
  const s6 = grupYazisiCoz("Code : 5068 / Size 44-46-48-50 / 6 pcs krep elbise");
  assert.deepEqual([s6.eksik, s6.bilinmeyen], [[], ["krep", "elbise"]]); // renk sözü olmadan anlaşılmayan söz soru açmaz; alt yazıya da girmez
  assert.deepEqual(dene("3701 3702 siyah 38-44"), [null, "siyah", "38-44", "tek_kod"]);
  const b = grupYazisiCoz("3701 renk: gökkuşağı 38-44"); // "renk: …" diye yazılmış ama anlaşılmamış: sorulur, uydurulmaz
  assert.deepEqual([b.eksik, b.bilinmeyen], [["renk"], ["gökkuşağı"]]);
  const b2 = grupYazisiCoz("3701 gökkuşağı 38-44");
  assert.deepEqual([b2.eksik, b2.bilinmeyen, b2.renkler], [[], ["gökkuşağı"], []]);
  assert.equal(renkCevir("gökkuşağı"), null);
  assert.deepEqual(renkCevir("açık gri"), { anahtar: "açık gri", en: "light grey", fr: "gris clair", ru: "светло-серый" });
  assert.equal(renkCevir("açık mavi").en, "sky blue");
  assert.deepEqual(dene("3701,siyah-beyaz,38-44"), ["3701", "siyah+beyaz", "38-44", ""]);
  assert.deepEqual(dene("3701 gül kurusu ve kırık beyaz 36-42"), ["3701", "gül kurusu+kırık beyaz", "36-42", ""]);
  assert.deepEqual(dene("3701 zeytin 38-44 45 $"), ["3701", "zeytin", "38-44", ""]); // fiyat beden sayılmaz
  assert.deepEqual(dene("3701 тёмно-синий 42-48"), ["3701", "lacivert", "42-48", ""]);
  assert.deepEqual(dene("3701 siyah 2XL 3XL"), ["3701", "siyah", "2XL-3XL", ""]);
  assert.equal(renkCevir("koyu haki").ru, "тёмный хаки");
});

test("ALT YAZI (kural 117, Patron'un 28 Aralık kalıbı): ✦ VOLONTE ROSE ✦ · kod; EN + FR + RU; renk sadece yazıldıysa; kendi denetiminden geçer", () => {
  const y5068 = altYaziGrup(grupYazisiCoz("Code : 5068 / Size 44-46-48-50"));
  assert.equal(y5068, [
    "✦ VOLONTE ROSE ✦ · 5068",
    "EN · Sizes 44-46-48-50 · Wholesale",
    "FR · Tailles 44-46-48-50 · Vente en gros",
    "RU · Размеры 44-46-48-50 · Опт",
  ].join("\n"));
  assert.deepEqual(kanalLint(y5068, { kod: "5068" }), { ok: true, sorunlar: [] });
  assert.equal(emojiSayisi(y5068), 0);
  const y = altYaziGrup(grupYazisiCoz("3701 siyah kırmızı 38-44")); // Kamil renk yazdıysa: her dil satırında bedenden önce
  assert.equal(y, [
    "✦ VOLONTE ROSE ✦ · 3701",
    "EN · Black, red · Sizes 38-44 · Wholesale",
    "FR · Noir, rouge · Tailles 38-44 · Vente en gros",
    "RU · Чёрный, красный · Размеры 38-44 · Опт",
  ].join("\n"));
  assert.deepEqual(kanalLint(y, { kod: "3701" }), { ok: true, sorunlar: [] });
  assert.match(altYaziGrup(grupYazisiCoz("3702 bej 46-52")), /EN · Beige · Sizes 46-52 · Wholesale/);
  assert.equal(altYaziGrup({ kod: "3701", renkler: [], bedenler: "38-44" }).split("\n")[1], "EN · Sizes 38-44 · Wholesale"); // renk yoksa renk yazılmaz
  assert.equal(altYaziGrup({ kod: "3701", renkler: ["gökkuşağı"], bedenler: "38-44" }), null); // bilinmeyen renk uydurulmaz
  assert.equal(altYaziGrup({ kod: null, renkler: ["siyah"], bedenler: "38-44" }), null);
  assert.equal(altYaziGrup({ kod: "3701", renkler: [], bedenler: null }), null);
  // Sipariş bağlantısı yazıda değil düğmede (Patron, 28 Aralık). Satır istenirse tek ayarla geri gelir ve denetim onu arar.
  assert.equal(SIPARIS_SATIRI_VAR, false);
  assert.equal(SIPARIS_SATIRI, `Order: ${SIPARIS_WA.replace("https://", "")}`); // sitedeki / koddaki sipariş hattıyla aynı
  const satirli = altYaziGrup(grupYazisiCoz("3701 siyah 38-44"), { siparisSatiri: true });
  assert.equal(satirli.split("\n").pop(), SIPARIS_SATIRI);
  assert.deepEqual(kanalLint(satirli, { kod: "3701", siparisSatiri: true }), { ok: true, sorunlar: [] });
  assert.match(kanalLint(y, { kod: "3701", siparisSatiri: true }).sorunlar.join("|"), /son satır/);
  assert.equal(MARKA, "VOLONTE ROSE"); assert.equal(KANAL_ADRESI, "t.me/volonte_official");
});

test("DÜĞMELER (kural 125): tam iki düğme — sipariş (WhatsApp, model koduyla) ve site; Instagram yok; albümde düğmeli kısa satır", () => {
  const d = kanalDugmeleri("5068");
  assert.deepEqual(d, { inline_keyboard: [
    [{ text: "💬 Order on WhatsApp", url: "https://wa.me/905362390091?text=Hello%20%2F%20Bonjour%2C%205068%20%3F" }],
    [{ text: "🌐 Website", url: "https://wearvolonte.com" }],
  ] });
  assert.deepEqual(dugmeDenetimi(d), { ok: true, sorunlar: [] });
  assert.equal(kanalDugmeleri(null).inline_keyboard[0][0].url, "https://wa.me/905362390091");
  assert.ok(!JSON.stringify(d).toLowerCase().includes("instagram"));
  assert.equal(albumNotu("5068"), "<b>Order 5068</b>");
  const boz = (f) => { const k = JSON.parse(JSON.stringify(d)); f(k.inline_keyboard); return dugmeDenetimi(k).sorunlar.join(" | "); };
  assert.match(boz((k) => k.push([{ text: "📸 Instagram", url: "https://instagram.com/x" }])), /düğme sayısı 2 değil \(3\)/);
  assert.match(boz((k) => { k[0][0].url = "https://wa.me/900000000000"; }), /sipariş düğmesi kurala uymuyor/);
  assert.match(boz((k) => { k[1][0].url = "https://t.me/Volonteroseoffical"; }), /site düğmesi kurala uymuyor/);
  assert.match(boz((k) => { k[0][0].text = "ORDER NOW"; }), /sipariş düğmesi kurala uymuyor/);
  assert.match(dugmeDenetimi(null).sorunlar.join("|"), /düğme sayısı 2 değil \(0\)/);
});

test("DENETİM (kural 102, 117): abartı, bağırma, 3'ten fazla emoji, başka marka, fiyat, eksik dil, eksik marka, izinsiz bağlantı yakalanır", () => {
  const iyi = altYaziGrup(grupYazisiCoz("3701 siyah 38-44"));
  const boz = (f) => kanalLint(f(iyi), { kod: "3701" }).sorunlar.join(" | ");
  assert.match(boz((y) => y.replace("Wholesale", "Wholesale, cheapest in Istanbul")), /abartı sözü var \("cheapest"\)/);
  assert.match(boz((y) => y.replace("Vente en gros", "Vente en gros, garantie")), /abartı sözü var/);
  assert.match(boz((y) => y.replace("Опт", "Опт, последний шанс")), /abartı sözü var/);
  assert.match(boz((y) => `EN UCUZ\n${y}`), /abartı sözü var/);
  assert.match(boz((y) => y.replace("Wholesale", "WHOLESALE")), /"Wholesale" yok.*büyük harfle yazılmış söz var \("WHOLESALE"\)/);
  assert.match(boz((y) => y.replace("Опт", "ОПТОМ")), /büyük harfle yazılmış söz var \("ОПТОМ"\)/);
  assert.match(boz((y) => `🔥🔥✨💃 ${y}`), /emoji 3'ten fazla \(4\)/);
  assert.equal(boz((y) => `✨🖤✨ ${y}`), ""); // 3 emoji serbest
  assert.match(boz((y) => y.replace("VOLONTE ROSE", "VOLONTE ROSE x Black Rose")), /başka marka/);
  assert.match(boz((y) => y.replace("VOLONTE ROSE", "VOLONTE")), /marka adı \(VOLONTE ROSE\) yok/);
  assert.match(boz((y) => y.replace("Wholesale", "Wholesale 25 $")), /fiyat var/);
  assert.match(boz((y) => y.replace("Wholesale", "Wholesale 1200 TL")), /fiyat var/);
  assert.match(boz((y) => y.split("\n").filter((s) => !s.startsWith("RU")).join("\n")), /Rusça satır yok/);
  assert.match(boz((y) => y.split("\n").filter((s) => !s.startsWith("FR")).join("\n")), /Fransızca satır yok/);
  assert.match(boz((y) => y.replace("Sizes 38-44 · ", "")), /beden yok/);
  assert.equal(boz((y) => y.replace("Black · ", "")), ""); // renk zorunlu değil
  assert.match(boz((y) => `${y}\nOrder: wa.me/900000000000`), /izinsiz bağlantı/);
  assert.match(boz((y) => `${y}\ninstagram.com/volonte`), /izinsiz bağlantı/);
  assert.match(boz((y) => y.replace("Wholesale", "Wholesale t.me/Volonteroseoffical")), /başka marka \/ eski kanal adı var.*izinsiz bağlantı/);
  assert.match(kanalLint(iyi, { kod: "3702" }).sorunlar.join("|"), /model kodu yok/);
  assert.match(kanalLint("", {}).sorunlar[0], /yazı boş/);
  assert.equal(boz((y) => y.replace("· 3701", "· 3701 · t.me/volonte_official")), ""); // kendi kanal adresi serbest
  assert.equal(emojiSayisi("🇹🇷🇫🇷 ab ✨"), 3);
});

test("SIRA ve SAAT (kural 116): 09:00–21:00, günde 5 (üst sınır 12), arası en az 60 dk; bütün modeller paylaşılmadan tekrar yok", () => {
  const ist = (s, dk = 0) => Date.UTC(2026, 11, 29, s - 3, dk) / 1000;
  assert.deepEqual(paylasimZamani({ simdi: ist(8, 59) }), { izin: false, neden: "saat 09:00–21:00 dışında" });
  assert.deepEqual(paylasimZamani({ simdi: ist(21, 0) }), { izin: false, neden: "saat 09:00–21:00 dışında" });
  assert.deepEqual(paylasimZamani({ simdi: ist(9, 0) }), { izin: true });
  assert.deepEqual(paylasimZamani({ simdi: ist(20, 59), bugun: 4, sonPaylasim: ist(19, 59) }), { izin: true });
  assert.match(paylasimZamani({ simdi: ist(12), bugun: 1, sonPaylasim: ist(11, 1) }).neden, /60 dakika geçmedi/);
  assert.match(paylasimZamani({ simdi: ist(18), bugun: 5, sonPaylasim: ist(16) }).neden, /bugünkü 5 model paylaşıldı/);
  assert.equal(paylasimZamani({ simdi: ist(18), bugun: 5, sonPaylasim: ist(16), hedef: 12 }).izin, true);
  assert.match(paylasimZamani({ simdi: ist(20), bugun: 12, sonPaylasim: ist(18), hedef: 40 }).neden, /günlük üst sınır doldu \(12\)/);
  assert.equal(paylasimSirasi([]), null);
  const m = [{ kod: "3701", geldi: 10, son: 500 }, { kod: "3702", geldi: 20, son: 0 }, { kod: "3703", geldi: 15, son: 0 }, { kod: "3704", geldi: 5, son: 300 }];
  assert.equal(paylasimSirasi(m).kod, "3703"); // hiç paylaşılmamışlar önce, gruba geliş sırasıyla
  m[2].son = 600;
  assert.equal(paylasimSirasi(m).kod, "3702");
  m[1].son = 700;
  assert.equal(paylasimSirasi(m).kod, "3704"); // hepsi paylaşıldı → en eski paylaşılan (tur yeniden başlar)
});
