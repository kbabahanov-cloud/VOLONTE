// Firma firma stok raporu (uydurma firma adlarıyla; gerçek veri depoya yazılmaz).
import test from "node:test";
import assert from "node:assert/strict";
import { ozelCoz, kartlariCoz, firmaAlaniBul, firmaRaporu, firmaHazirMi, firmaMesajlari, firmaOzetYazisi, firmaSorusu, YAZMIYOR } from "./firma-rapor.js";

const T = "\t";
const u = (kod, ad, adet, ...kartlar) => ({ kod, ad, adet, ozel: kartlar.length ? kartlar.map(([n, ...a]) => [n, ...a].join(T)).join("\n") : null });
// Alan K1 = firma (ekle tutuyor), K2 = başka bir şey (ürün türü). ZEDA firması: "ZEDA", "ZEDA 20", "ZED A 15" → tek başlık. "QUX" ve "QUX INDIRIM" → tek başlık.
const LISTE = [
  u("5161", "5161 QUX", 48, [48, "_EK=QUX", "K1=QUX", "K2=ELBISE"]),
  u("5162", "5162 QUX", 24, [24, "K1=QUX INDIRIM", "K2=ELBISE"]),
  u("5163", "5163 QUX", 0, [0, "K1=QUX", "K2=ETEK"]),
  u("3001", "3001 Z 20", 10, [10, "K1=ZEDA 20", "K2=ELBISE"]),
  u("3002", "3002 Z", 7, [4, "K1=ZEDA", "K2=ETEK"], [3, "_EK=Z 15", "K1=ZED A 15", "K2=ETEK"]),
  u("3003", "3003 Z", 5, [9, "K1=ZEDA", "K2=ETEK"], [-4, "_EK=W", "K1=WIM", "K2=ETEK"]),
  u("3004", "3004 Z", 6, [2, "K1=ZEDA", "K2=TAKIM"], [4, "_EK=W", "K1=WIM", "K2=TAKIM"]),
  u("6401", "ELBISE", 30, [30, "K2=ELBISE"]),
  u("6402", "", 12, [12]),
  u("7001", "7001 W", -2, [-2, "K1=WIM"]),
  u("7002", "7002 V", 0, [0, "K1=VOX"]),
];

test("özel alan yazısı kart kart çözülür; bozuk parça yok sayılır", () => {
  assert.deepEqual(ozelCoz(`5${T}K1=A B${T}bozuk${T}=x${T}K2=`), [{ adet: 5, alan: { K1: "A B" } }]);
  assert.deepEqual(ozelCoz(`2${T}K1=X\n-1${T}_EK=B 20`), [{ adet: 2, alan: { K1: "X" } }, { adet: -1, alan: { _EK: "B 20" } }]);
  assert.deepEqual(ozelCoz(null), []); assert.deepEqual(ozelCoz(42), []);
  const k = kartlariCoz([{ kod: "1", ad: "1 Q", adet: 9, ozel: `5${T}K1=Q` }, { kod: "2", ad: "2 Q", adet: 3 }]);
  assert.deepEqual([k.satir, k.ozelli, k.uyusmaz], [2, 1, 1]);
  assert.deepEqual(k.kartlar.map((x) => [x.kod, x.adet, x.alan.K1 || ""]), [["1", 9, "Q"], ["2", 3, ""]], "adedi tutmayan satır depodaki adetle tek kart sayılır");
});

test("firma alanı doğrulanır: ekle aynı harfle başlayan alan seçilir; ürün türü yazan alan seçilmez", () => {
  const b = firmaAlaniBul(kartlariCoz(LISTE).kartlar);
  assert.equal(b.alan, "K1");
  const k1 = b.adaylar.find((x) => x.alan === "K1"), k2 = b.adaylar.find((x) => x.alan === "K2");
  assert.ok(k1.uyum === k1.kiyas && k1.kiyas >= 5); assert.ok(k2.uyum / k2.kiyas < 0.6);
  assert.equal(firmaAlaniBul(kartlariCoz(LISTE.map((x) => ({ ...x, ozel: String(x.adet) }))).kartlar).alan, null, "alan boşsa doğrulanmaz");
});

test("RAPOR: yazılışlar tek başlıkta; model iki firmadaysa payları ayrı; eksi kart en büyük paydan düşer; toplamlar tutar", () => {
  const r = firmaRaporu(LISTE);
  assert.equal(r.kaynak, "alan"); assert.equal(r.alan, "K1");
  assert.deepEqual(r.toplam, { model: 8, adet: 142 });
  assert.deepEqual(r.firmalar.map((f) => [f.ad, f.model, f.adet, f.kodlar]), [
    ["QUX", 2, 72, [["5161", 48], ["5162", 24]]],
    ["ZEDA", 4, 24, [["3001", 10], ["3002", 7], ["3003", 5], ["3004", 2]]],
    ["WIM", 1, 4, [["3004", 4]]],
  ]);
  assert.deepEqual(r.firmalar[1].yazilislar.sort(), ["ZED A 15", "ZEDA", "ZEDA 20"]);
  assert.deepEqual([r.yazmiyor.model, r.yazmiyor.adet, r.yazmiyor.kodlar], [2, 42, [["6401", 30], ["6402", 12]]]);
  assert.deepEqual(r.ikiFirmali, ["3004"]); assert.deepEqual(r.fark, { model: 0, adet: 0 });
  assert.deepEqual(r.bosFirmalar, ["VOX"]);
  assert.deepEqual(firmaHazirMi(r), { hazir: true });
});

test("MESAJLAR: önce özet, sonra her firmaya ayrı mesaj (kod → adet, çoktan aza), en sonda FİRMASI YAZMIYOR; teknik söz, not, soru yok", () => {
  const r = firmaRaporu(LISTE), m = firmaMesajlari(r, 1798567200);
  assert.equal(m.length, 5);
  assert.equal(m[0], ["FİRMA RAPORU — 29.12.2026 21:00", "QUX: 2 model, 72 adet", "ZEDA: 4 model, 24 adet", "WIM: 1 model, 4 adet", `${YAZMIYOR}: 2 model, 42 adet`, "TOPLAM: 8 model, 142 adet", "1 model iki firmada da var: 3004"].join("\n"));
  assert.equal(m[1], "QUX\n2 model, toplam 72 adet\n5161 → 48 adet\n5162 → 24 adet");
  assert.equal(m[4], `${YAZMIYOR}\n2 model, toplam 42 adet\n6401 → 30 adet\n6402 → 12 adet`);
  for (const x of m) assert.ok(!/\?|fotoğraf|not:|köprü|alan|K1|K2|kart/i.test(x), x);
  assert.equal(firmaOzetYazisi(r), m[0].replace(" — 29.12.2026 21:00", ""));
});

test("HAZIR DEĞİLSE GÖNDERİLMEZ: eski köprü, yarım gönderim, doğrulanmayan alan, tutmayan toplam — sebebi tek cümle", () => {
  assert.match(firmaHazirMi(firmaRaporu(LISTE.map((x) => ({ ...x, ozel: null })))).neden, /henüz göndermedi/);
  assert.match(firmaHazirMi(firmaRaporu(LISTE.map((x, i) => (i > 2 ? x : { ...x, ozel: null })))).neden, /bir kısmında geldi \(8 \/ 11\)/);
  assert.deepEqual(firmaHazirMi(firmaRaporu(LISTE.map((x, i) => (i === 9 ? { ...x, ozel: null } : x)))), { hazir: true }, "tek eski satır raporu bekletmez");
  const bos = firmaRaporu(LISTE.map((x) => ({ ...x, ozel: String(x.adet) })));
  assert.equal(bos.kaynak, "ad"); assert.match(firmaHazirMi(bos).neden, /özel kod alanları boş/);
  const tur = firmaRaporu(LISTE.map((x) => ({ ...x, ozel: x.ozel && x.ozel.replace(/\tK1=[^\t\n]*/g, "") })));
  assert.match(firmaHazirMi(tur).neden, /doğrulanamadı \(K2: /);
  assert.match(firmaHazirMi({ ...firmaRaporu(LISTE), fark: { model: 0, adet: 3 } }).neden, /tutmuyor/);
  // alan doğrulanmasa da kart adındaki ekten rapor çıkar (Patron sorunca cevap gelsin); toplamlar yine tutar
  assert.deepEqual(bos.firmalar.map((f) => [f.ad, f.model, f.adet]), [["QUX", 2, 72], ["Z", 4, 28]]);
  assert.deepEqual([bos.yazmiyor.model, bos.yazmiyor.adet, bos.fark], [2, 42, { model: 0, adet: 0 }]);
});

test("PATRON SORUNCA: 'firma raporu' hepsi; 'Qux raporu' o firma (yazılışı farklı olsa da); bilinmeyen ad olağan sohbete kalır", () => {
  const r = firmaRaporu(LISTE);
  assert.deepEqual(firmaSorusu("Firma raporu", r), { tur: "hepsi" });
  assert.deepEqual(firmaSorusu("firma raporu.", r), { tur: "hepsi" });
  assert.equal(firmaSorusu("qux raporu", r).yazi, "QUX\n2 model, toplam 72 adet\n5161 → 48 adet\n5162 → 24 adet");
  assert.match(firmaSorusu("Zeda raporu", r).yazi, /^ZEDA\n4 model, toplam 24 adet/);
  assert.deepEqual(firmaSorusu("vox raporu", r), { tur: "yok", ad: "VOX" });
  const b = firmaRaporu([...LISTE, u("7003", "7003 K", 0, [0, "K1=KIWI"])]);
  assert.deepEqual(firmaSorusu("kiwi raporu", b), { tur: "yok", ad: "KIWI" }, "ad kayıttaki yazılışıyla döner (küçük i, İ olmaz)");
  assert.equal(firmaSorusu("sabah raporu", r), null); assert.equal(firmaSorusu("harcama raporu ver", r), null); assert.equal(firmaSorusu("qux", r), null);
  assert.equal(firmaSorusu("firma raporu", null), null);
});
