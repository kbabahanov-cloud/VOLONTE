// STOK KARTI DÖKÜMÜ testleri (Patron, 29 Aralık 2026 akşam): kart sayıları, kart adındaki ekten "firma" dökümü, toplamların tutması, Venom'un tek mesajı.
// Buradaki ek yazıları UYDURMADIR (gerçek kart adları depoya yazılmaz).
import test from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { adKodu, kartEki, ekAilesi, kartDokumu, aileler, kartDokumYazisi, FOTO_GRUPLARI, BELLI_DEGIL } from "./kart-dokum.js";

const URUNLER = [
  { kod: "600", ad: "600 ZED", adet: 96 }, { kod: "601", ad: "601 ZED", adet: 0 },
  { kod: "3052", ad: "3052 X 20", adet: 16, bkart: 1 }, { kod: "3001", ad: "3001 X", adet: 0, bkart: 1 }, { kod: "3563", ad: "3563 X  20", adet: 20, bkart: 1 }, { kod: "3578", ad: "3578 20 X", adet: 26 },
  { kod: "3000", ad: "3000 CELAL INDIRIM", adet: 68, tedarikci: "CELAL" }, { kod: "3002", ad: "3002 CELAL İNDİRİM", adet: 28, tedarikci: "CELAL" }, { kod: "5067", ad: "5067 CELAL", adet: 4, tedarikci: "CELAL" },
  { kod: "6431", ad: "6431", adet: 12 }, { kod: "1010", ad: "", adet: 0 }, { kod: "3009", ad: "3099 X", adet: 0, bkart: 1 }, { kod: "7001", ad: "7001 QQ", adet: -3 },
  { kod: "6500", ad: "ETEK", adet: 5 }, { kod: "6501", ad: "ETEK", adet: 0 }, // adında numara yok: yazı ek sayılmaz
];

test("EK: kart adından baştaki numara çıkınca kalan yazı — kayıttaki yazılışıyla; tahmin ve birleştirme yok", () => {
  assert.deepEqual(["600 ZED", "3052 X 20", "3563 X  20", "3578 20 X", "3002 CELAL İNDİRİM", "6431", "", "  5067 CELAL  ", "ZED", null].map(kartEki), ["ZED", "X 20", "X  20", "20 X", "CELAL İNDİRİM", "", "", "CELAL", "", ""]);
  assert.deepEqual(["600 ZED", "6431", "", "ZED"].map(adKodu), ["600", "6431", "", ""]);
  // aile sadece benzer yazılışları yan yana getirir: rakam, boşluk, Türkçe harf farkı sayılmaz; ilk kelime
  assert.deepEqual(["X 20", "X", "X  20", "20 X", "CELAL İNDİRİM", "CELAL INDIRIM", "celal", "XM", "ER 000", "", "20"].map(ekAilesi), ["X", "X", "X", "X", "CELAL", "CELAL", "CELAL", "XM", "ER", "", ""]);
});

test("DÖKÜM: kart sayıları (mal var / sıfır / eksi) ve yazılış başına kart, model, adet; TOPLAMLAR TUTAR; fiyat yok", () => {
  const d = kartDokumu(URUNLER.map((u) => ({ ...u, fiyat: 25 })));
  assert.deepEqual(d.kart, { toplam: 15, mal: 9, sifir: 5, eksi: 1, malAdet: 275, eksiAdet: -3 });
  assert.deepEqual(d.fark, { kart: 0, model: 0, adet: 0 });
  const f = Object.fromEntries(d.firmalar.map((x) => [x.ek, [x.kart, x.model, x.adet]]));
  assert.deepEqual(f, { ZED: [2, 1, 96], "X 20": [1, 1, 16], X: [2, 0, 0], "X  20": [1, 1, 20], "20 X": [1, 1, 26], "CELAL INDIRIM": [1, 1, 68], "CELAL İNDİRİM": [1, 1, 28], CELAL: [1, 1, 4], "": [4, 2, 17], QQ: [1, 0, 0] });
  assert.equal(d.firmalar.reduce((s, x) => s + x.kart, 0), 15); assert.equal(d.firmalar.reduce((s, x) => s + x.model, 0), 9); assert.equal(d.firmalar.reduce((s, x) => s + x.adet, 0), 275);
  // adında numara olmayan kart: yazısı firma sayılmaz ama gizlenmez
  assert.deepEqual(d.firmalar.find((x) => x.ek === "").yazilar, [{ ad: "ETEK", kart: 2, model: 1, adet: 5 }]);
  assert.deepEqual(d.kartlar.filter((k) => k.numarasiz).map((k) => [k.kod, k.ek]), [["6500", ""], ["6501", ""]]);
  assert.equal(d.firmalar.find((x) => x.ek === "QQ").eksi, 1);
  assert.equal(d.kartlar.length, 15); assert.ok(d.kartlar.every((k) => !("fiyat" in k)));
  assert.deepEqual(d.kartlar.filter((k) => k.adKodFarkli).map((k) => [k.kod, k.ad]), [["3009", "3099 X"]], "adında başka numara yazan kart işaretlenir");
  assert.deepEqual(d.kartlar.slice(0, 3).map((k) => k.kod), ["600", "601", "1010"], "kod sırası sayı sırasıdır");
  assert.deepEqual(kartDokumu(null).kart, { toplam: 0, mal: 0, sifir: 0, eksi: 0, malAdet: 0, eksiAdet: 0 });
});

test("BENZER YAZILIŞLAR: yan yana gösterilir, her yazılışın sayısı ayrı kalır; eki olmayan en sonda", () => {
  const a = aileler(kartDokumu(URUNLER).firmalar);
  assert.deepEqual(a.map((g) => [g.aile, g.yazilislar.length, g.kart, g.model, g.adet]), [["CELAL", 3, 3, 3, 100], ["ZED", 1, 2, 1, 96], ["X", 4, 5, 3, 62], ["QQ", 1, 1, 0, 0], ["", 1, 4, 2, 17]]);
  assert.equal(a.reduce((s, g) => s + g.kart, 0), 15);
});

test("VENOM'UN TEK MESAJI: kart sayıları, firmalar (yazılışıyla), fotoğraf durumu; toplam tutmuyorsa FARK yazılır; eski veri işaretlenir", () => {
  const d = kartDokumu(URUNLER), SON = Date.UTC(2026, 11, 29, 15, 28) / 1000;
  const l = { magaza: "VOLONTE", veri: { son: SON }, model: 9, adet: 275, kart: d.kart, firmalar: d.firmalar };
  const y = kartDokumYazisi(l, { kimlik: "a", foto: { hazir: 3, arsiv: 1, pelin: 2, bende: 1, yok: 2 }, stoktaYok: 2, not: "  firma alanı köprüden gelmiyor  " }, SON + 600);
  assert.deepEqual(y.split("\n"), [
    "Stok kartı dökümü — VOLONTE (Sami, salt-okunur). Veri: 29.12.2026 18:28.",
    "Kart: 15 — 9 tanesinde mal var (275 adet), 5 sıfır, 1 eksi (-3 adet).",
    "Firmalar (kart adının sonundaki ek, kayıttaki yazılışıyla; malı olanlar):",
    "• CELAL (3 ayrı yazılış — aynı firma olabilir): 3 kart, 3 model, 100 adet → \"CELAL INDIRIM\" 1/68 · \"CELAL İNDİRİM\" 1/28 · \"CELAL\" 1/4",
    "• ZED: 2 kart, 1 model, 96 adet",
    "• X (4 ayrı yazılış — aynı firma olabilir): 5 kart, 3 model, 62 adet → \"20 X\" 1/26 · \"X  20\" 1/20 · \"X 20\" 1/16",
    `• ${BELLI_DEGIL} (eki yok): 4 kart, 2 model, 17 adet; 2 kartın adında sadece şu yazıyor: "ETEK" 2`,
    "Malı olmayanlar (kart sayısı): QQ 1.",
    "Fotoğraf: 3 model hazır, 6 değil (arşivde iyi fotoğrafı var, onayını bekliyor 1 · Pelin yenileyecek 2 · sende 1 · fotoğrafı yok 2). Listelerindeki 2 kod stokta yok.",
    "Not: firma alanı köprüden gelmiyor",
    "Toplamlar tutuyor.",
    "Ayrıntı gizli resimli listede.",
  ]);
  assert.equal(FOTO_GRUPLARI.length, 5);
  // fotoğraf sayımı başka bir stok üzerinden yapılmışsa fark gizlenmez
  assert.match(kartDokumYazisi(l, { kimlik: "b", foto: { hazir: 3, arsiv: 1, pelin: 2, bende: 1, yok: 0 } }, SON), /FARK VAR: fotoğraf sayımı 7 model üzerinden yapıldı, stokta şimdi 9 model var\./);
  // firma toplamı genel toplama eşit değilse fark yazılır
  assert.match(kartDokumYazisi({ ...l, firmalar: d.firmalar.slice(1) }, { kimlik: "c" }, SON), /FARK VAR: firmaların toplamı 13 kart, 8 model, 179 adet — genel toplam 15 kart, 9 model, 275 adet\./);
  assert.match(kartDokumYazisi({ ...l, model: 10 }, { kimlik: "d" }, SON), /FARK VAR: kart dökümü 9 model, 275 adet — stok listesi 10 model, 275 adet\./);
  assert.match(kartDokumYazisi(l, { kimlik: "e" }, SON + 3 * 3600), /^Stok kartı dökümü — VOLONTE \(Sami, salt-okunur\)\. ESKİ VERİ: 29\.12\.2026 18:28\./);
});

test("KOD: döküm saf hesaptır — dışarıya çağrı, kayıt, fiyat ve sabit firma listesi yok", () => {
  const k = readFileSync(new URL("./kart-dokum.js", import.meta.url), "utf8").split("\n").filter((x) => !/^\s*\/\//.test(x)).join("\n");
  assert.ok(!/fetch\(|KAYIT|env\.|fiyat|https?:\/\//.test(k));
});
