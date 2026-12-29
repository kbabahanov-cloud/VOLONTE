// YENİ SAMİ testleri (Patron, 29 Aralık 2026 akşam — kitap kural 103, 104, 124).
// Ortak depo GERÇEK StokDO'dur (bellekte). Bu testlerin ana soruları: Sami SADECE okuyor mu? Sadece VOLONTE'yi mi? Kimseye mesaj atabilir mi? (Hayır.)
import test from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { DatabaseSync } from "node:sqlite";
import { StokDO, CELAL_KODLAR as DEPO_CELAL } from "./stok.js";
import { kitapSurumu, kuralSayisi, kitapBellegiSil, kuralMetni, isTablosu } from "./kitap.js";
import { _durOnbellekSifirla } from "./durdurma.js";
import { CALISAN_BOTLAR, ACIK_BOTLAR, STOK_BOTLARI, isKurali } from "./yeni-duzen.js";
import { MAGAZA, STOK_KAYDI, NABIZ_KAYDI, KARTLAR_KAYDI, ESKI_SN, YENILE_SN, CELAL_KODLAR, stokListesi, stokYazisi, veriBasligi, veriEski, samiZamanli, kartKaydi } from "./sami-yeni.js";
import giris from "./sami-yeni-giris.js";

const kitap = readFileSync(new URL("../KURALLAR-PATRON.md", import.meta.url), "utf8");
const dersler = readFileSync(new URL("../DERSLER.md", import.meta.url), "utf8");
const T0 = Date.UTC(2026, 11, 29, 13, 0) / 1000; // 29 Aralık 2026 16:00 İstanbul
const VERI = Date.UTC(2026, 11, 18, 11, 58) / 1000; // köprünün son verisi: 18 Aralık 14:58 İstanbul

function ortam({ kv = {}, duzen = "yeni", kitapMetni = kitap } = {}) {
  kitapBellegiSil(); _durOnbellekSifirla();
  const depo = new Map(Object.entries({ "kitap:metin": kitapMetni, "kitap:dersler": dersler, "kitap:surum": JSON.stringify({ surum: kitapSurumu(kitapMetni), kural: kuralSayisi(kitapMetni) }), ...Object.fromEntries(Object.entries(kv).map(([k, v]) => [k, typeof v === "string" ? v : JSON.stringify(v)])) }));
  const yazilan = [];
  const KAYIT = { async get(k, tur) { const v = depo.get(k); return v == null ? null : tur === "json" ? JSON.parse(v) : v; }, async put(k, v) { yazilan.push(k); depo.set(k, String(v)); }, async delete(k) { depo.delete(k); } };
  const db = new DatabaseSync(":memory:");
  const sql = { exec(q, ...p) {
    if (!p.length && !/^\s*SELECT/i.test(q)) { db.exec(q); return { toArray: () => [] }; }
    const st = db.prepare(q);
    const satir = /^\s*SELECT/i.test(q) ? st.all(...p).map((r) => ({ ...r })) : (st.run(...p), []);
    return { toArray: () => satir };
  } };
  const stok = new StokDO({ storage: { sql } }), yollar = [];
  const iste = (yol, g) => stok.fetch(new Request(`https://stok${yol}`, { method: "POST", body: JSON.stringify(g) }));
  const STOK = { idFromName: () => "stok", get: () => ({ fetch: async (url, init) => { yollar.push(new URL(url).pathname); return stok.fetch(new Request(url, init)); } }) };
  const env = { DUZEN: duzen, BOT_ADI: "sami", KAYIT, STOK, ANTHROPIC_API_KEY: "ai-gizli", GOOGLE_SA: "google-gizli", WEBHOOK_SECRET: "w-gizli" };
  return { env, iste, yollar, yazilan, kv: (k) => { const v = depo.get(k); return v == null ? null : JSON.parse(v); }, defter: async () => (await (await iste("/isd-oku", { denemeDahil: true })).json()).map((r) => `${r.bot}: ${r.ozet}`), sayim: () => db.prepare("SELECT COUNT(*) AS n, SUM(adet) AS a FROM urun").get() };
}
// Köprünün bıraktığı veri: iki mağaza. Sami sadece VOLONTE'yi görmeli.
async function veriYukle(o, simdi = VERI) {
  await o.iste("/yaz", { magaza: "VOLONTE", simdi, urunler: [
    { kod: "5079", ad: "5079 CELAL", adet: 20, fiyat: 31, celal: true }, { kod: "9334", ad: "9334", adet: 19, fiyat: 30 }, { kod: "3537", ad: "3537 B", adet: 91, fiyat: 22, brAdet: 91 },
    { kod: "6404", ad: "6404", adet: 12, fiyat: 28, celal: true, ikiKart: true }, { kod: "600", ad: "600 M", adet: 96, fiyat: 9 }, { kod: "5068", ad: "5068 CELAL", adet: 0, fiyat: 30, celal: true }] });
  await o.iste("/yaz", { magaza: "BLACKROSE", simdi: simdi - 6 * 86400, urunler: [{ kod: "7777", ad: "7777 B", adet: 500, fiyat: 20, brAdet: 500 }, { kod: "5079", ad: "5079-1", adet: 40, fiyat: 31 }] });
}
const KEMAL = { zaman: T0, modeller: { "5079": { renkler: ["white"], bedenler: "44-46-48-50", medya: [["f", "x"]] }, "6404": { renkler: ["black", "coral", "cream"], bedenler: "44-46-48-50" }, "6428": { renkler: ["pink"], bedenler: "44-46-48-50" } } };

test("KİTAP: 103 Sami'yi SADECE stok okumaya açar; öteki Sami işleri ve SOLD OUT kapalı kalır; tabloda tek yeni satır", () => {
  const k103 = kuralMetni(kitap, 103);
  assert.match(k103, /Sami sadece stok okumak için açıktır.*kendi Telegram botu yoktur, Venom üzerinden çalışır.*sadece VOLONTE'nin Vegawin'ini salt-okunur okur.*Vegawin'e hiçbir şey yazmaz.*Black Rose'a bağlanmaz.*kimseye mesaj atmaz.*SOLD OUT işareti koymaz/);
  assert.match(k103, /Eksik listesi, fabrika \/ repete, cuma mutabakatı ve Celal işleri kapalıdır\.$/);
  assert.match(kuralMetni(kitap, 104), /hiçbir bot SOLD OUT yapmaz, model silmez/); // 104 değişmedi
  const t = isTablosu(kitap);
  assert.deepEqual({ ...t.get("sami_stok_okuma") }, { is: "sami_stok_okuma", bot: "sami", durum: "AÇIK", kurallar: [103], karar: "rutin" });
  for (const is of ["sami_isleri", "eksik_listesi", "fabrika_repete", "cuma_mutabakati", "celal_isleri", "sold_out", "back_in_stock", "model_silme", "site_stok_isareti"]) assert.equal(t.get(is).durum, "KAPALI", is);
  assert.deepEqual([...t.values()].filter((s) => s.bot === "sami").map((s) => s.is), ["sami_stok_okuma"]);
  assert.deepEqual(STOK_BOTLARI, ["sami"]); assert.ok(CALISAN_BOTLAR.includes("sami")); assert.ok(!ACIK_BOTLAR.includes("sami"), "Sami yapay zekâ bütçesi olan botlar arasında değil (0 $)");
  assert.deepEqual([...CELAL_KODLAR].sort(), [...DEPO_CELAL].sort()); // kural 31 listesi iki yerde aynı
});

test("KAPI: Sami sadece stok okuma işini yapabilir; öteki işler kapalı; SOLD OUT stok kilidinde kalır", async () => {
  const o = ortam();
  const dene = async (is) => { const s = await isKurali(o.env, "sami", is, T0); return [s.izin, s.sebep || null]; };
  assert.deepEqual(await dene("sami_stok_okuma"), [true, null]);
  for (const is of ["sami_isleri", "eksik_listesi", "fabrika_repete", "cuma_mutabakati", "celal_isleri", "sold_out", "model_silme"]) assert.deepEqual(await dene(is), [false, "kapali"], is);
  assert.deepEqual(await dene("kanal_paylasimi"), [false, "baska_bot"]);
  assert.deepEqual(await dene("patron_sohbeti"), [false, "baska_bot"]);
  const baska = await isKurali(o.env, "kemal", "sami_stok_okuma", T0); assert.deepEqual([baska.izin, baska.sebep], [false, "baska_bot"]);
  // eski kitapta (Sami satırı yok) Sami hiçbir iş yapmaz
  const eski = ortam({ kitapMetni: kitap.replace("- sami_stok_okuma | sami | AÇIK | 103 | rutin\n", "") });
  const s = await isKurali(eski.env, "sami", "sami_stok_okuma", T0); assert.deepEqual([s.izin, s.sebep], [false, "kitapta_yok"]);
  const n = await samiZamanli(eski.env, T0); assert.equal(n.durum, "iş yok"); assert.equal(eski.kv(STOK_KAYDI), null);
});

test("DEPO: /magaza-liste sadece istenen mağazayı verir; fiyat dönmez; öteki mağazanın tek satırı yok; hiçbir şey yazmaz", async () => {
  const o = ortam(); await veriYukle(o);
  const once = o.sayim();
  const r = await (await o.iste("/magaza-liste", { magaza: "VOLONTE" })).json();
  assert.equal(r.magaza, "VOLONTE"); assert.equal(r.kopru.son, VERI); assert.equal(r.kopru.adet, 6);
  assert.deepEqual(r.urunler.map((u) => u.kod), ["3537", "5068", "5079", "600", "6404", "9334"]);
  assert.ok(r.urunler.every((u) => !("fiyat" in u)), "fiyat döndü");
  assert.deepEqual(Object.keys(r.urunler[0]).sort(), ["ad", "adet", "bkart", "guncel", "ikikart", "kod", "ozel", "tedarikci"]);
  assert.ok(!JSON.stringify(r).includes("7777") && !JSON.stringify(r).includes("5079-1"), "öteki mağazanın satırı döndü");
  assert.deepEqual((await (await o.iste("/magaza-liste", { magaza: "volonte'; DROP TABLE urun; --" })).json()), { magaza: null, kopru: null, urunler: [] });
  assert.deepEqual((await (await o.iste("/magaza-liste", {})).json()).urunler, []);
  assert.deepEqual(o.sayim(), once);
});

test("LİSTE: stoğu olanlar adede göre; Celal ayrı; iki kart ve B kartı işaretli; renk / beden sadece bilinenler; ESKİ VERİ işareti", async () => {
  const o = ortam(); await veriYukle(o);
  const ham = await (await o.iste("/magaza-liste", { magaza: MAGAZA })).json();
  const l = stokListesi(ham, T0, KEMAL);
  assert.deepEqual([l.magaza, l.model, l.adet], ["VOLONTE", 5, 238]);
  assert.deepEqual(l.modeller.map((m) => `${m.kod}:${m.adet}`), ["600:96", "3537:91", "5079:20", "9334:19", "6404:12"]);
  assert.deepEqual(l.celal, { model: 3, adet: 51 }); // 5079 (köprü işareti), 9334 (kural 31 listesi), 6404 (köprü işareti)
  assert.deepEqual(l.ikiKart, ["6404"]);
  assert.deepEqual(l.modeller.find((m) => m.kod === "3537"), { kod: "3537", ad: "3537 B", adet: 91, celal: false, ikiKart: false, bKart: true, renkler: [], bedenler: "" });
  assert.deepEqual(l.modeller.find((m) => m.kod === "5079").renkler, ["white"]); assert.equal(l.modeller.find((m) => m.kod === "5079").bedenler, "44-46-48-50");
  assert.deepEqual(l.veri, { son: VERI, degisim: VERI, kart: 6, eski: true, gun: 11 });
  assert.ok(!JSON.stringify(l).includes("fiyat") && !JSON.stringify(l).includes("7777"));
  assert.equal(veriBasligi(l), "ESKİ VERİ — mağaza bilgisayarından son veri 18.12.2026 14:58 (11 gün önce). Kesin stok DEĞİL.");
  const y = stokYazisi(l);
  assert.equal(y.split("\n")[0], veriBasligi(l)); // ilk satır her zaman veri tarihi
  assert.match(y, /Stoğu olan: 5 model, 238 adet \(Celal: 3 model, 51 adet\)\./);
  assert.match(y, /kod \| renkler \| bedenler \| adet\n600 \| — \| — \| 96\n3537 \| — \| — \| 91 · B kartı\n\nCELAL'İN MODELLERİ\n5079 \| white \| 44-46-48-50 \| 20\n9334 \| — \| — \| 19\n6404 \| black, coral, cream \| 44-46-48-50 \| 12 ⚠ aynı kodla iki kart$/);
  assert.match(y, /Aynı kodla iki kart: 6404/); assert.match(y, /Renk ve beden Vegawin verisinde yok/);
  assert.match(stokYazisi(l, { kod: "5079" }), /^ESKİ VERİ[^\n]*\n[^\n]*\n5079 \| white \| 44-46-48-50 \| 20 · Celal'in modeli$/);
  assert.match(stokYazisi(l, { kod: "6428" }), /6428: stokta görünmüyor/);
  assert.equal(stokYazisi(null), "Sami'nin stok kaydı henüz yok (ilk okuma bekleniyor).");
  // taze veri: işaret yok; 24 saati geçince eski
  assert.equal(stokListesi(ham, VERI + 3600, null).veri.eski, false); assert.match(veriBasligi(stokListesi(ham, VERI + 3600, null)), /^Veri taze — mağaza bilgisayarından son veri 18\.12\.2026 14:58\.$/);
  assert.equal(stokListesi(ham, VERI + ESKI_SN + 1, null).veri.eski, true);
  // veri hiç gelmemişse / başka mağazanın kaydı verilirse liste boş ve eski
  const bos = stokListesi({ magaza: "VOLONTE", kopru: null, urunler: [] }, T0, null); assert.deepEqual([bos.model, bos.adet, bos.veri.eski, bos.veri.gun], [0, 0, true, null]);
  assert.equal(stokListesi({ magaza: "BLACKROSE", kopru: { son: T0 }, urunler: [{ kod: "7777", adet: 5 }] }, T0, null).model, 0);
});

test("TUR: Sami depoya TEK okuma yapar (sadece VOLONTE), listeyi ortak kayda yazar, deftere tek satır; dışarıya çağrı ve mesaj YOK; depo değişmez", async () => {
  const o = ortam({ kv: { "yk:liste": KEMAL } }); await veriYukle(o);
  const once = o.sayim(), eskiFetch = globalThis.fetch; let dis = 0; globalThis.fetch = async () => { dis++; return new Response("{}"); };
  try {
    const n = await samiZamanli(o.env, T0);
    assert.deepEqual([n.durum, n.kitap, n.model, n.adet, n.eski, n.veri, n.magaza], ["çalışıyor", kitapSurumu(kitap), 5, 238, true, "18.12.2026 14:58", "VOLONTE"]);
    assert.equal(n.telegram, "kendi botu yok — Venom üzerinden"); assert.equal(n.yapayZeka, "yok (0 $)");
    const l = o.kv(STOK_KAYDI); assert.deepEqual([l.model, l.adet, l.veri.eski], [5, 238, true]);
    assert.deepEqual(o.yollar.filter((y) => y !== "/isd-yaz"), ["/magaza-liste"]); // depodan tek okuma; yazdığı tek şey defter satırı
    assert.deepEqual([...new Set(o.yazilan)].sort(), [KARTLAR_KAYDI, NABIZ_KAYDI, STOK_KAYDI].sort());
    assert.deepEqual((await o.defter()).filter((s) => s.startsWith("sami:")), [`sami: Stok okundu (VOLONTE, salt-okunur): 5 model, 238 adet — son veri 18.12.2026 14:58 (ESKİ VERİ) — neden: Patron: Sami sadece stok okur, listeyi Venom'a verir — kural 103 (kitap ${kitapSurumu(kitap)})`]);
    // ikinci tur: değişiklik yok → liste ve defter yeniden yazılmaz
    o.yazilan.length = 0; await samiZamanli(o.env, T0 + 600);
    assert.ok(!o.yazilan.includes(STOK_KAYDI)); assert.ok(!o.yazilan.includes(KARTLAR_KAYDI)); assert.equal((await o.defter()).filter((s) => s.startsWith("sami:")).length, 1);
    // köprü yeni veri getirirse liste yenilenir ve "taze" olur
    await o.iste("/yaz", { magaza: "VOLONTE", simdi: T0 + 900, urunler: [{ kod: "9334", ad: "9334", adet: 17, fiyat: 30 }] });
    const n2 = await samiZamanli(o.env, T0 + 1200); assert.deepEqual([n2.eski, n2.adet, n2.veri], [false, 236, "29.12.2026 16:15"]);
    assert.equal((await o.defter()).filter((s) => s.startsWith("sami:")).length, 2);
    assert.equal(dis, 0, "dışarıya çağrı yapıldı");
    assert.equal(o.sayim().n, once.n); // Sami hiçbir stok satırı eklemedi / silmedi
  } finally { globalThis.fetch = eskiFetch; }
});

test("STOK KARTI DÖKÜMÜ (Patron, 29 Aralık akşam): kart sayıları ve kart adındaki ekten firma dökümü stok kaydında; kartların TAMAMI (fiyatsız) ayrı kayıtta; toplamlar tutar", async () => {
  const o = ortam({ kv: { "yk:liste": KEMAL } }); await veriYukle(o);
  await samiZamanli(o.env, T0);
  const l = o.kv(STOK_KAYDI), k = o.kv(KARTLAR_KAYDI);
  assert.deepEqual(l.kart, { toplam: 6, mal: 5, sifir: 1, eksi: 0, malAdet: 238, eksiAdet: 0 });
  assert.deepEqual(Object.fromEntries(l.firmalar.map((x) => [x.ek, [x.kart, x.model, x.adet]])), { M: [1, 1, 96], B: [1, 1, 91], "": [2, 2, 31], CELAL: [2, 1, 20] });
  assert.deepEqual(l.kartFark, { kart: 0, model: 0, adet: 0 });
  assert.equal(l.firmalar.reduce((t, x) => t + x.model, 0), l.model); assert.equal(l.firmalar.reduce((t, x) => t + x.adet, 0), l.adet);
  // kartların tamamı: sıfır adetli kart da var; sadece VOLONTE; fiyat yok
  assert.deepEqual(k.kartlar.map((x) => [x.kod, x.ad, x.adet, x.ek]), [["600", "600 M", 96, "M"], ["3537", "3537 B", 91, "B"], ["5068", "5068 CELAL", 0, "CELAL"], ["5079", "5079 CELAL", 20, "CELAL"], ["6404", "6404", 12, ""], ["9334", "9334", 19, ""]]);
  assert.ok(!/fiyat|7777|BLACKROSE/.test(JSON.stringify(k))); assert.deepEqual(k.kart, l.kart); assert.equal(k.veri.son, VERI);
  assert.deepEqual(k.kartlar.find((x) => x.kod === "3537"), { kod: "3537", ad: "3537 B", adet: 91, ek: "B", aile: "B", adKodFarkli: false, numarasiz: false, celal: false, bKart: true, ikiKart: false, guncel: VERI, ozel: null });
  // FİRMA RAPORU (Patron, 29.12.2026): köprü özel alan göndermediyse kaynak kart adındaki ektir; toplamlar yine tutar; kayıtta fiyat yok
  assert.equal(l.firma.kaynak, "ad"); assert.equal(l.firma.ozelli, 0); assert.deepEqual(l.firma.fark, { model: 0, adet: 0 });
  assert.deepEqual([l.firma.toplam.model, l.firma.toplam.adet], [l.model, l.adet]);
  assert.ok(l.firmaImza && !/fiyat/i.test(JSON.stringify(l.firma)));
  assert.deepEqual(Object.keys(k.firma).sort(), ["adaylar", "alan", "kaynak", "ozelli", "satir", "uyusmaz"]);
  assert.match(stokYazisi(l), /\nStok kartı: 6 — 5 tanesinde mal var, 1 sıfır, 0 eksi\.\n/);
  // malı olmayan bir kartın adı değişirse (stok aynı) kart kaydı yenilenir
  await o.iste("/yaz", { magaza: "VOLONTE", simdi: T0 + 60, urunler: [{ kod: "5068", ad: "5068 CELAL X", adet: 0, fiyat: 30, celal: true }] });
  o.yazilan.length = 0; await samiZamanli(o.env, T0 + 600);
  assert.ok(o.yazilan.includes(KARTLAR_KAYDI)); assert.equal(o.kv(KARTLAR_KAYDI).kartlar.find((x) => x.kod === "5068").ek, "CELAL X");
  assert.equal(kartKaydi({ magaza: "BLACKROSE", urunler: [{ kod: "1", ad: "1 B", adet: 3 }] }, T0).kartlar.length, 0, "başka mağazanın kartı dökülmez");
});

test("TUR: yeni düzen bağlı değilse iş yok; durdurulduysa okumaz; depo okunamazsa nabza yazar", async () => {
  const kapali = ortam({ duzen: "" }); await veriYukle(kapali);
  assert.equal(await samiZamanli(kapali.env, T0), null); assert.deepEqual(kapali.yazilan, []); assert.ok(!kapali.yollar.includes("/magaza-liste"));
  const dur = ortam({ kv: { "venom:dur": { sami: true } } }); await veriYukle(dur);
  assert.equal((await samiZamanli(dur.env, T0)).durum, "durduruldu"); assert.equal(dur.kv(STOK_KAYDI), null);
  const hepsi = ortam({ kv: { "venom:dur": { hepsi: true } } }); assert.equal((await samiZamanli(hepsi.env, T0)).durum, "durduruldu");
  const bozuk = ortam(); bozuk.env.STOK = { idFromName: () => "stok", get: () => ({ fetch: async (url) => { if (String(url).endsWith("/magaza-liste")) throw new Error("depo yok"); return Response.json({ ok: true }); } }) };
  const n = await samiZamanli(bozuk.env, T0); assert.deepEqual([n.durum, n.hata], ["okunamadı", "depo yok"]); assert.equal(bozuk.kv(STOK_KAYDI), null);
});

test("KOD: yeni Sami'de Telegram, yapay zekâ, dış adres, eski Sami kodu ve stok yazan yol YOK; giriş dışarıya kapalı", async () => {
  assert.equal((await giris.fetch()).status, 404); assert.equal(typeof giris.scheduled, "function");
  for (const dosya of ["sami-yeni.js", "sami-yeni-giris.js"]) {
    const k = readFileSync(new URL(`./${dosya}`, import.meta.url), "utf8"), kod = k.split("\n").filter((s) => !/^\s*\/\//.test(s)).join("\n");
    assert.doesNotMatch(kod, /api\.telegram\.org|sendMessage|BOT_TOKEN|api\.anthropic\.com|ANTHROPIC|claude|GOOGLE_SA|googleapis|workers\.dev/i, dosya);
    assert.doesNotMatch(kod, /from "\.\/(sami|sami-beyin|worker|venom-bot|stoksorgu|stok)\.js"/, dosya);
    assert.deepEqual([...kod.matchAll(/https:\/\/[a-z0-9.-]+[^"`\s]*/gi)].map((m) => m[0]).filter((u) => u !== "https://stok/magaza-liste"), [], dosya);
    assert.doesNotMatch(kod, /\/yaz\b|\/karar|\/gizle|\/satis-yaz|\/ayar-yaz|\/kuyruk-ekle|BLACKROSE|Black Rose/i, dosya);
  }
  assert.equal(MAGAZA, "VOLONTE");
});

test("2 SAAT KURALI (Patron, 29 Aralık akşam): veri 2 saatten eskiyse \"ESKİ VERİ\"; yaş bakıldığı ana göre; köprü \"çalışıyorum\" dedikçe kayıt en çok 30 dakikada bir yenilenir, defter dolmaz", async () => {
  assert.equal(ESKI_SN, 2 * 3600);
  const ham = (son) => ({ magaza: "VOLONTE", kopru: { son, degisim: T0, adet: 1 }, urunler: [{ kod: "5079", ad: "5079", adet: 20 }] });
  const l = stokListesi(ham(T0), T0 + 60, null);
  assert.equal(l.veri.eski, false); assert.equal(veriBasligi(l), "Veri taze — mağaza bilgisayarından son veri 29.12.2026 16:00.");
  // aynı kayıt 3 saat sonra okunursa başlık "ESKİ VERİ" olur (kayıt yeniden yazılmamış olsa da)
  assert.equal(veriEski(l, T0 + 2 * 3600 - 1), false); assert.equal(veriEski(l, T0 + 2 * 3600 + 1), true);
  assert.equal(veriBasligi(l, T0 + 3 * 3600 + 5), "ESKİ VERİ — mağaza bilgisayarından son veri 29.12.2026 16:00 (3 saat önce). Kesin stok DEĞİL.");
  assert.match(stokYazisi(l, { simdi: T0 + 3 * 86400 }), /^ESKİ VERİ[^\n]*\(3 gün önce\)/); assert.match(stokYazisi(l, { simdi: T0 + 600 }), /^Veri taze/);
  // tur: köprü 5 dakikada bir boş gönderim yapar (stok aynı) → kayıt ve defter her turda yazılmaz
  const o = ortam(); await veriYukle(o, T0);
  await samiZamanli(o.env, T0 + 60);
  const satir = async () => (await o.defter()).filter((x) => x.startsWith("sami:")).length;
  assert.equal(await satir(), 1); assert.equal(o.kv(STOK_KAYDI).veri.eski, false);
  for (const dk of [10, 20]) { await o.iste("/yaz", { magaza: "VOLONTE", simdi: T0 + dk * 60, urunler: [] }); o.yazilan.length = 0; const n = await samiZamanli(o.env, T0 + dk * 60 + 30); assert.ok(!o.yazilan.includes(STOK_KAYDI), `${dk}. dakika`); assert.equal(n.eski, false); }
  await o.iste("/yaz", { magaza: "VOLONTE", simdi: T0 + YENILE_SN + 60, urunler: [] }); o.yazilan.length = 0; await samiZamanli(o.env, T0 + YENILE_SN + 90);
  assert.ok(o.yazilan.includes(STOK_KAYDI), "30 dakika sonra kayıt yenilenir"); assert.equal(o.kv(STOK_KAYDI).veri.son, T0 + YENILE_SN + 60);
  assert.equal(await satir(), 1, "stok değişmedikçe deftere yeni satır yazılmaz");
  // bilgisayar kapandı: 2 saat sonra nabız "eski" der, kayıt "ESKİ VERİ" olarak yenilenir (deftere bir satır)
  const n = await samiZamanli(o.env, T0 + YENILE_SN + 60 + ESKI_SN + 120);
  assert.equal(n.eski, true); assert.equal(o.kv(STOK_KAYDI).veri.eski, true); assert.equal(await satir(), 2);
});
