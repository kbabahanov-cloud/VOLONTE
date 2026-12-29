// MAĞAZA KÖPRÜSÜ KAPISI testleri (Patron, 29 Aralık 2026 akşam: "KAPIYI AÇ"): sadece VOLONTE stoğu, anahtarsız açılmaz,
// bozuk / boş / yarım veri yazılmaz, 18.12 yedeği, yeni anahtar, Black Rose ve para kayıtları kapalı, mesaj yok.
import test from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { DatabaseSync } from "node:sqlite";
import { StokDO, StokDeposu } from "./stok.js";
import { sha256 } from "./sha256.js";
import { govdeDenetimi, kapiIslem, kopruKapisi, kopruYedegi, kapiYoluMu, yedekOku, KAPI_KV, YEDEK_KV, YEDEK_ETIKET, ESKI_ANAHTAR_STOK_SN, KAPI_YOLLARI, PARA_YOLLARI, ANAHTAR_YOLU, KAPI_ACIK_YAZISI } from "./kopru-kapi.js";
import worker from "./worker.js";

const T0 = Date.UTC(2026, 11, 29, 14, 0) / 1000; // 29.12.2026 17:00 İstanbul
const ESKI = "eski-kopru-anahtari-0123456789", YENI = "yeni-anahtar-magaza-bilgisayarinda-uretildi";
function sqlKur() {
  const db = new DatabaseSync(":memory:");
  return { exec(q, ...p) {
    if (!p.length && !/^\s*SELECT/i.test(q)) { db.exec(q); return { toArray: () => [] }; }
    const st = db.prepare(q);
    const satir = /^\s*SELECT/i.test(q) ? st.all(...p).map((r) => ({ ...r })) : (st.run(...p), []);
    return { toArray: () => satir };
  } };
}
// 18.12 kaydı: 100 kart (40'ı stokta), bir açık stok sorusu ve bir "gizli" karar
function depoKur() {
  const d = new StokDeposu(sqlKur());
  const eski = [];
  for (let i = 0; i < 100; i++) eski.push({ kod: String(3000 + i), ad: `MODEL ${i}`, adet: i < 40 ? 10 + i : 0, fiyat: 20 + i, celal: i === 0, brAdet: i % 2 ? 5 : null });
  d.yaz("VOLONTE", eski, T0 - 11 * 86400);
  d.sql.exec("INSERT INTO karar (kod, durum, zaman) VALUES ('3050', 'soru', ?)", T0 - 12 * 86400);
  d.sql.exec("INSERT INTO karar (kod, durum, zaman) VALUES ('3051', 'gizli', ?)", T0 - 12 * 86400);
  return d;
}
const istek = (d, ek) => kapiIslem(d, { yol: "/kopru", magaza: "VOLONTE", eskiUydu: true, ozet: sha256(ESKI), simdi: T0, ulke: "TR", ...ek });
const adet = (d, kod) => (d.tek("SELECT adet FROM urun WHERE magaza = 'VOLONTE' AND kod = ?", kod) || {}).adet;
const tablo = (d) => JSON.stringify(d.hepsi("SELECT kod, ad, adet, fiyat, tedarikci, ikikart, bradet FROM urun ORDER BY magaza, kod"));

test("biçim denetimi: bozuk gönderimin hiçbir satırı geçmez; iç kartlar (0 ile başlayan) alınmaz", () => {
  assert.equal(govdeDenetimi(null).hata, "biçim bozuk: ürün listesi yok");
  assert.match(govdeDenetimi({ urunler: "x" }).hata, /ürün listesi yok/);
  assert.match(govdeDenetimi({ urunler: [{ kod: "3001", adet: 5 }, { kod: "ABC", adet: 1 }] }).hata, /model kodu/);
  assert.match(govdeDenetimi({ urunler: [{ kod: "3001", adet: "5" }] }).hata, /adet okunamadı \(3001\)/);
  assert.match(govdeDenetimi({ urunler: [{ kod: "3001", adet: NaN }] }).hata, /adet okunamadı/);
  assert.match(govdeDenetimi({ urunler: [{ kod: "3001", adet: 5 }, { kod: "3001", adet: 6 }] }).hata, /iki kez/);
  assert.match(govdeDenetimi({ urunler: [{ kod: "3001", adet: 5, fiyat: -1 }] }).hata, /kart bilgisi/);
  assert.match(govdeDenetimi({ urunler: [null] }).hata, /okunamadı/);
  assert.match(govdeDenetimi({ urunler: Array.from({ length: 2001 }, (_, i) => ({ kod: String(100000 + i), adet: 1 })) }).hata, /çok fazla ürün/);
  const r = govdeDenetimi({ urunler: [{ kod: " 3001 ", ad: "A", adet: 5, fiyat: 12.5, celal: true, brAdet: 3 }, { kod: "000123", adet: 9 }, { kod: "3002", yok: true }] });
  assert.deepEqual(r.urunler, [{ kod: "3001", ad: "A", adet: 5, fiyat: 12.5, celal: true, ikiKart: false, brAdet: 3, ozel: null }, { kod: "3002", yok: true }]);
  assert.deepEqual(govdeDenetimi({ urunler: [] }).urunler, []); // boş liste = köprünün "çalışıyorum" işareti
});

test("kapı: sadece VOLONTE, sadece anahtarla; Black Rose ve para kayıtları kapalı", () => {
  const d = depoKur(), once = tablo(d);
  assert.equal(istek(d, { magaza: "BLACKROSE", govde: { urunler: [{ kod: "3001", adet: 1 }] } }).durum, 403);
  assert.equal(istek(d, { magaza: "BASKA", govde: { urunler: [] } }).durum, 403);
  assert.equal(istek(d, { eskiUydu: false, ozet: sha256("yanlış"), govde: { urunler: [{ kod: "3001", adet: 1 }] } }).durum, 401);
  assert.equal(istek(d, { eskiUydu: false, ozet: "", govde: { urunler: [] } }).durum, 401);
  for (const yol of PARA_YOLLARI) { const r = istek(d, { yol, govde: null }); assert.equal(r.durum, 410); assert.equal(r.cevap.neden, "para kayıtları kapalı"); }
  assert.equal(istek(d, { yol: "/kopru/baska", govde: {} }).durum, 404);
  assert.equal(tablo(d), once, "reddedilen hiçbir istek stok kaydını değiştirmez");
  assert.equal(d.tek("SELECT son FROM kopru WHERE magaza = 'VOLONTE'").son, T0 - 11 * 86400, "veri zamanı da değişmez");
  assert.equal(yedekOku(d, "VOLONTE", YEDEK_ETIKET), null, "yazım olmadıysa yedek de alınmaz");
  const say = d.hepsi("SELECT yol, durum, neden, n FROM kapi_sayac ORDER BY yol, durum, neden");
  assert.ok(say.some((x) => x.durum === 403 && x.neden === "Black Rose kapalı") && say.some((x) => x.durum === 401 && x.neden === "anahtar yanlış" && x.n === 2));
});

test("kapı: geçerli stok yazılır; ilk yazımdan ÖNCE 18.12 yedeği alınır; stok sorusu açılmaz, eski kararlar silinmez", () => {
  const d = depoKur();
  const r = istek(d, { govde: { urunler: [{ kod: "3005", ad: "MODEL 5", adet: 0, fiyat: 25 }, { kod: "3050", ad: "MODEL 50", adet: 7, fiyat: 70 }, { kod: "6431", ad: "YENI", adet: 30, fiyat: 40, brAdet: null }, { kod: "3099", yok: true }, { kod: "0001", adet: 3 }] } });
  assert.equal(r.durum, 200); assert.deepEqual(r.cevap, { ok: true, yazilan: 4 });
  assert.equal(adet(d, "3005"), 0); assert.equal(adet(d, "3050"), 7); assert.equal(adet(d, "6431"), 30); assert.equal(adet(d, "3099"), undefined); assert.equal(adet(d, "0001"), undefined);
  assert.equal(d.tek("SELECT son FROM kopru WHERE magaza = 'VOLONTE'").son, T0);
  const y = yedekOku(d, "VOLONTE", YEDEK_ETIKET);
  assert.equal(y.kart, 100); assert.equal(y.son, T0 - 11 * 86400);
  assert.equal(y.urunler.find((u) => u.kod === "3005").adet, 15, "yedekte eski adet durur");
  assert.ok(y.urunler.find((u) => u.kod === "3099") && !("fiyat" in y.urunler[0]), "silinen kart yedekte durur; kopyada fiyat yok");
  assert.equal(d.tek("SELECT fiyat FROM urun_yedek WHERE etiket = ? AND kod = '3005'", YEDEK_ETIKET).fiyat, 25, "depodaki tam yedekte fiyat da durur");
  // karar tablosu: yeni soru yok (3005 bitti ama soru açılmadı), eski soru (3050 stok geldi) ve gizli karar yerinde
  assert.deepEqual(d.hepsi("SELECT kod, durum FROM karar ORDER BY kod"), [{ kod: "3050", durum: "soru" }, { kod: "3051", durum: "gizli" }]);
  assert.deepEqual(d.hepsi("SELECT kod, tur FROM olay WHERE zaman = ? ORDER BY kod", T0).map((x) => `${x.kod}:${x.tur}`), ["3005:bitti", "3050:geldi", "6431:geldi"]);
  // ikinci yazım yedeği DEĞİŞTİRMEZ
  istek(d, { simdi: T0 + 300, govde: { urunler: [{ kod: "3006", ad: "MODEL 6", adet: 1, fiyat: 26 }] } });
  assert.equal(yedekOku(d, "VOLONTE", YEDEK_ETIKET).urunler.find((u) => u.kod === "3006").adet, 16);
  // boş liste: değişiklik yok, sadece köprü zamanı ilerler
  const once = tablo(d);
  assert.equal(istek(d, { simdi: T0 + 600, govde: { urunler: [] } }).durum, 200);
  assert.equal(tablo(d), once); assert.equal(d.tek("SELECT son, kalp FROM kopru WHERE magaza = 'VOLONTE'").kalp, T0 + 600);
});

test("kapı: bozuk, boş ya da yarım veri eski kaydın üstüne YAZILMAZ", () => {
  const d = depoKur(), once = tablo(d), son = T0 - 11 * 86400;
  const degismedi = (ne) => { assert.equal(tablo(d), once, ne); assert.equal(d.tek("SELECT son FROM kopru WHERE magaza = 'VOLONTE'").son, son, ne); };
  // bozuk: bir satır bile okunamazsa geçerli satırlar da yazılmaz
  let r = istek(d, { govde: { urunler: [{ kod: "3001", ad: "X", adet: 99 }, { kod: "3002", adet: "bozuk" }] } });
  assert.equal(r.durum, 422); assert.match(r.cevap.neden, /adet okunamadı/); degismedi("bozuk satır");
  assert.equal(istek(d, { govde: null }).durum, 422); degismedi("okunamayan gövde");
  assert.equal(istek(d, { govde: { baska: 1 } }).durum, 422); degismedi("liste yok");
  // boş okuma: mağazada tablo boş okunursa bütün kartlar "yok" diye gelir
  r = istek(d, { govde: { urunler: Array.from({ length: 100 }, (_, i) => ({ kod: String(3000 + i), yok: true })) } });
  assert.equal(r.durum, 422); assert.match(r.cevap.neden, /çok fazla kart siliniyor/); degismedi("boş okuma");
  // yarım okuma: kartların üçte biri eksik
  r = istek(d, { govde: { urunler: Array.from({ length: 35 }, (_, i) => ({ kod: String(3060 + i), yok: true })) } });
  assert.equal(r.durum, 422); degismedi("yarım okuma");
  // stoktaki 40 modelin hepsi tek gönderimde sıfır
  r = istek(d, { govde: { urunler: Array.from({ length: 40 }, (_, i) => ({ kod: String(3000 + i), ad: `MODEL ${i}`, adet: 0, fiyat: 20 + i })) } });
  assert.equal(r.durum, 422); assert.match(r.cevap.neden, /neredeyse tamamı sıfıra/); degismedi("hepsi sıfır");
  assert.equal(yedekOku(d, "VOLONTE", YEDEK_ETIKET), null);
  // olağan büyük değişiklik geçer: stoktaki 40 modelin 30'u bitti, birkaç kart silindi
  r = istek(d, { govde: { urunler: [...Array.from({ length: 30 }, (_, i) => ({ kod: String(3000 + i), ad: `MODEL ${i}`, adet: 0, fiyat: 20 + i })), ...Array.from({ length: 10 }, (_, i) => ({ kod: String(3090 + i), yok: true }))] } });
  assert.equal(r.durum, 200); assert.equal(adet(d, "3000"), 0); assert.equal(adet(d, "3035"), 45);
});

test("yeni anahtar: mağaza bilgisayarı özetini bırakır; sonra eski anahtar hiçbir işe yaramaz; ikinci deneme reddedilir", () => {
  const d = depoKur(), ozet = sha256(YENI);
  const anahtar = (ek) => kapiIslem(d, { yol: "/kopru/anahtar", magaza: "VOLONTE", eskiUydu: true, ozet: sha256(ESKI), simdi: T0, ulke: "TR", govde: { ozet }, ...ek });
  assert.equal(anahtar({ govde: { ozet: "kisa" } }).durum, 400);
  assert.equal(anahtar({ eskiUydu: false, ozet: sha256("x") }).durum, 401, "anahtarsız yeni anahtar kurulamaz");
  assert.equal(anahtar({ magaza: "BLACKROSE" }).durum, 403);
  let r = anahtar();
  assert.equal(r.durum, 200); assert.deepEqual(r.cevap, { ok: true, yenilendi: true }); assert.equal(r.kv.anahtar.yenilendi, T0);
  assert.deepEqual(anahtar({ simdi: T0 + 5 }).cevap, { ok: true, yenilendi: false }, "cevap yolda kaybolduysa aynı özet yeniden kabul edilir");
  r = anahtar({ simdi: T0 + 9, govde: { ozet: sha256("başkasının anahtarı") } });
  assert.equal(r.durum, 409); assert.equal(r.kv.sonRed.neden, "ikinci anahtar denemesi");
  // eski anahtar: stok, sürüm, dosya — hepsi kapalı
  for (const yol of ["/kopru", "/kopru/surum", "/kopru/dosya"]) assert.equal(istek(d, { yol, simdi: T0 + 20, govde: { urunler: [], surum: "2026111405", ad: "sami.ps1" } }).durum, 401);
  // yeni anahtar: stok yazılır, sürüm sorulur
  r = istek(d, { eskiUydu: false, ozet, simdi: T0 + 30, govde: { urunler: [{ kod: "3001", ad: "MODEL 1", adet: 3, fiyat: 21 }] } });
  assert.equal(r.durum, 200); assert.equal(adet(d, "3001"), 3); assert.equal(r.kv.kabul.anahtar, "yeni");
  assert.equal(istek(d, { yol: "/kopru/surum", eskiUydu: false, ozet, simdi: T0 + 40, govde: { surum: "2026122901" } }).gec, true);
  // kayıtta anahtarın kendisi YOK, sadece özeti
  const hepsi = JSON.stringify(d.hepsi("SELECT k, v FROM ayar"));
  assert.ok(!hepsi.includes(YENI) && !hepsi.includes(ESKI) && hepsi.includes(ozet));
});

test("ÇİFT GÖNDERİM: aynı kayıt iki kez (iki tetikten ya da eski bir kopyadan) gelse de stok iki kez sayılmaz — kapı adedi üstüne yazar, toplamaz", () => {
  const d = depoKur(), govde = { urunler: [{ kod: "3001", ad: "MODEL 1", adet: 4 }, { kod: "3002", ad: "MODEL 2", adet: 7 }] };
  for (const sn of [0, 67, 300, 367]) assert.equal(istek(d, { simdi: T0 + sn, govde }).durum, 200); // mağazadaki görevin iki ritmi
  assert.equal(adet(d, "3001"), 4); assert.equal(adet(d, "3002"), 7);
  assert.equal(d.tek("SELECT COUNT(*) AS n FROM urun WHERE magaza = 'VOLONTE' AND kod IN ('3001', '3002')").n, 2, "kart da çoğalmaz");
  // Black Rose köprüsü aynı kayıtla gelirse hiçbir şey yazılmaz
  assert.equal(istek(d, { magaza: "BLACKROSE", govde: { urunler: [{ kod: "3001", ad: "MODEL 1", adet: 90 }] } }).durum, 403); assert.equal(adet(d, "3001"), 4);
});

test("eski anahtarla stok sadece geçiş süresinde (ilk gönderimden sonra 24 saat); süre dolunca stok kapanır ama yeni anahtar yine kurulabilir", () => {
  // bilgisayar günler sonra açılsa da ilk gönderim kabul edilir: süre ilk kabul edilen gönderimle başlar (kilitlenme olmaz)
  const gecGelen = depoKur(), hafta = T0 + 7 * 86400;
  assert.equal(istek(gecGelen, { simdi: hafta, govde: { urunler: [{ kod: "3001", ad: "MODEL 1", adet: 4 }] } }).durum, 200); assert.equal(adet(gecGelen, "3001"), 4);
  assert.equal(istek(gecGelen, { simdi: hafta + ESKI_ANAHTAR_STOK_SN + 60, govde: { urunler: [] } }).durum, 401);
  const d = depoKur(), gec = T0 + ESKI_ANAHTAR_STOK_SN + 60;
  const ilk = istek(d, { simdi: T0, govde: { urunler: [] } });
  assert.equal(ilk.durum, 200); assert.equal(ilk.kv.anahtar.eskiAnahtarStokBitis, T0 + ESKI_ANAHTAR_STOK_SN);
  assert.equal(istek(d, { simdi: T0 + ESKI_ANAHTAR_STOK_SN - 60, govde: { urunler: [] } }).durum, 200);
  const r = istek(d, { simdi: gec, govde: { urunler: [{ kod: "3001", ad: "MODEL 1", adet: 3 }] } });
  assert.equal(r.durum, 401); assert.equal(r.cevap.neden, "eski anahtarın süresi doldu"); assert.equal(adet(d, "3001"), 11);
  assert.equal(istek(d, { yol: "/kopru/surum", simdi: gec, govde: { surum: "2026111405" } }).gec, true);
  assert.equal(kapiIslem(d, { yol: "/kopru/anahtar", magaza: "VOLONTE", eskiUydu: true, ozet: sha256(ESKI), simdi: gec, govde: { ozet: sha256(YENI) } }).durum, 200);
  assert.equal(istek(d, { eskiUydu: false, ozet: sha256(YENI), simdi: gec + 60, govde: { urunler: [{ kod: "3001", ad: "MODEL 1", adet: 3 }] } }).durum, 200);
});

// ---- giriş dosyası tarafı ----
function ortam() {
  const kv = new Map(), sql = sqlKur(), nesne = new StokDO({ storage: { sql } });
  const d = new StokDeposu(sql);
  d.yaz("VOLONTE", [{ kod: "3001", ad: "MODEL 1", adet: 11, fiyat: 21 }, { kod: "3002", ad: "MODEL 2", adet: 0, fiyat: 22, brAdet: 4 }], T0 - 11 * 86400);
  d.yaz("BLACKROSE", [{ kod: "3001", ad: "BR 1", adet: 50, fiyat: 21 }], T0 - 17 * 86400);
  const cagri = [];
  const env = {
    DUZEN: "yeni", BOT_TOKEN: "kemal-bot-anahtari", KOPRU_VOLONTE: ESKI, KOPRU_BLACKROSE: "br-kopru-anahtari-987654321",
    STOK: { idFromName: () => "stok", get: () => ({ fetch: (url, init) => nesne.fetch(new Request(url, init)) }) },
    KAYIT: { get: async (k, tur) => { const v = kv.get(k); return v == null ? null : tur === "json" ? JSON.parse(v) : v; }, put: async (k, v) => { kv.set(k, String(v)); } },
  };
  return { env, kv, d, cagri };
}
const gonder = (o, yol, govde, { magaza = "VOLONTE", anahtar = ESKI, method = "POST" } = {}) => kopruKapisi(new Request(`https://volonte-asistan.test${yol}`, {
  method, headers: { ...(magaza ? { "X-Magaza": magaza } : {}), ...(anahtar ? { Authorization: `Bearer ${anahtar}` } : {}), "content-type": "application/json" }, body: method === "POST" ? (typeof govde === "string" ? govde : JSON.stringify(govde)) : undefined,
}), o.env, T0);

test("giriş dosyası: kapı dışında hiçbir yol yok; anahtar hiçbir kayda yazılmaz; hiçbir yere çağrı gitmez", async () => {
  const o = ortam(), asil = globalThis.fetch, disari = [];
  globalThis.fetch = async (u) => { disari.push(String(u)); return new Response("{}"); };
  try {
    // tarayıcı denemesi: düz "AÇIK" yazısı; veri yok, kayıt değişmez; denemenin yapıldığı (saat, ülke) ortak kayıtta görünür
    const bak = await kopruKapisi(new Request("https://volonte-asistan.test/kopru", { cf: { country: "TR" } }), o.env, T0 - 60);
    assert.equal(bak.status, 200); assert.equal(await bak.text(), KAPI_ACIK_YAZISI); assert.match(bak.headers.get("content-type"), /^text\/plain/);
    assert.deepEqual(JSON.parse(o.kv.get(KAPI_KV)).bakis, { ilk: T0 - 60, n: 1, son: T0 - 60, ulke: "", kv: T0 - 60 });
    await kopruKapisi(new Request("https://volonte-asistan.test/kopru"), o.env, T0 - 30);
    assert.equal(JSON.parse(o.kv.get(KAPI_KV)).bakis.n, 1, "ortak kayıt her denemede yazılmaz (en çok 5 dakikada bir)");
    assert.equal(JSON.parse(o.kv.get(KAPI_KV)).ilkIstek, undefined, "tarayıcı denemesi köprü isteği sayılmaz");
    for (const yol of ["/kopru/surum", "/kopru/dosya", "/kopru/anahtar", "/kopru/satis", "/kopru/"]) assert.equal((await gonder(o, yol, null, { method: "GET" })).status, 404, yol);
    assert.equal((await gonder(o, "/kopru/baska", {})).status, 404);
    assert.equal((await gonder(o, "/kopru", { urunler: [] }, { anahtar: "" })).status, 401);
    assert.equal((await gonder(o, "/kopru", { urunler: [] }, { anahtar: "yanlis-anahtar" })).status, 401);
    assert.equal((await gonder(o, "/kopru", { urunler: [] }, { magaza: "" })).status, 403);
    // Black Rose: kendi anahtarı doğru olsa bile kapalı; kaydı değişmez
    assert.equal((await gonder(o, "/kopru", { urunler: [{ kod: "3001", ad: "BR", adet: 1 }] }, { magaza: "BLACKROSE", anahtar: o.env.KOPRU_BLACKROSE })).status, 403);
    assert.equal(o.d.tek("SELECT adet FROM urun WHERE magaza = 'BLACKROSE' AND kod = '3001'").adet, 50);
    for (const yol of PARA_YOLLARI) assert.equal((await gonder(o, yol, { satirlar: [{ tutar: 1000 }] })).status, 410);
    assert.equal((await gonder(o, "/kopru", "{bozuk json")).status, 422);
    // geçerli stok
    const r = await gonder(o, "/kopru", { urunler: [{ kod: "3001", ad: "MODEL 1", adet: 9, fiyat: 21, celal: false, ikiKart: false, brAdet: null }, { kod: "6431", ad: "YENI", adet: 20, fiyat: 30 }] });
    assert.equal(r.status, 200); assert.deepEqual(await r.json(), { ok: true, yazilan: 2 });
    assert.equal(o.d.tek("SELECT adet FROM urun WHERE magaza = 'VOLONTE' AND kod = '3001'").adet, 9);
    assert.equal(o.d.tek("SELECT adet FROM urun WHERE magaza = 'BLACKROSE' AND kod = '3001'").adet, 50, "öteki mağazanın satırına dokunulmaz");
    assert.deepEqual(disari, [], "kapı dışarıya hiçbir çağrı yapmaz (Telegram, yapay zekâ yok)");
    const ozet = JSON.parse(o.kv.get(KAPI_KV));
    assert.equal(ozet.kabul.ilk, T0); assert.equal(ozet.kabul.anahtar, "eski"); assert.ok(ozet.red["Black Rose kapalı"].n >= 1 && ozet.red["para kayıtları kapalı"].n === 4);
    const hepsi = JSON.stringify([...o.kv.entries()]) + JSON.stringify(o.d.hepsi("SELECT k, v FROM ayar")) + JSON.stringify(o.d.hepsi("SELECT * FROM kapi_sayac"));
    for (const gizli of [ESKI, o.env.KOPRU_BLACKROSE, "yanlis-anahtar", sha256(ESKI), "kemal-bot-anahtari"]) assert.ok(!hepsi.includes(gizli), "anahtar ya da özeti kayıtta olmamalı");
  } finally { globalThis.fetch = asil; }
});

test("giriş dosyası: yeni anahtar kurulur, köprü kendini günceller (sürüm ve dosya ortak kayıttan)", async () => {
  const o = ortam();
  o.kv.set("kopru:surum", JSON.stringify({ surum: "2026122901", dosyalar: { "sami.ps1": "abc" } })); o.kv.set("kopru:dosya:sami.ps1", "QUJD");
  let r = await gonder(o, "/kopru/surum", { surum: "2026111405" });
  assert.deepEqual(await r.json(), { surum: "2026122901", dosyalar: { "sami.ps1": "abc" } });
  assert.equal(JSON.parse(o.kv.get(KAPI_KV)).kopruSurum, "2026111405");
  assert.deepEqual(await (await gonder(o, "/kopru/dosya", { ad: "sami.ps1" })).json(), { ad: "sami.ps1", b64: "QUJD" });
  assert.equal((await gonder(o, "/kopru/dosya", { ad: "ayar.json" })).status, 404);
  assert.equal((await gonder(o, "/kopru/surum", { surum: "1" }, { anahtar: "yanlis" })).status, 401);
  r = await gonder(o, "/kopru/anahtar", { ozet: sha256(YENI) });
  assert.deepEqual(await r.json(), { ok: true, yenilendi: true });
  assert.equal((await gonder(o, "/kopru", { urunler: [] })).status, 401, "eski anahtar artık geçmez");
  assert.equal((await gonder(o, "/kopru", { urunler: [] }, { anahtar: YENI })).status, 200);
  assert.equal((await gonder(o, "/kopru/surum", { surum: "2026122901" }, { anahtar: YENI })).status, 200);
  const ozet = JSON.parse(o.kv.get(KAPI_KV));
  assert.equal(ozet.anahtar.yenilendi, T0); assert.equal(ozet.kopruSurum, "2026122901");
  assert.ok(!JSON.stringify([...o.kv.entries()]).includes(YENI) && !JSON.stringify([...o.kv.entries()]).includes(sha256(YENI)));
});

test("18.12 yedeği: kapı açılmadan önce bir kez alınır, ortak kayıttaki kopyada fiyat yok; sonradan değişmez", async () => {
  const o = ortam();
  assert.deepEqual(await kopruYedegi(o.env, T0), { kart: 2 });
  const y = JSON.parse(o.kv.get(YEDEK_KV));
  assert.equal(y.magaza, "VOLONTE"); assert.equal(y.kart, 2); assert.equal(y.son, T0 - 11 * 86400);
  assert.deepEqual(y.urunler.map((u) => [u.kod, u.adet, u.bkart]), [["3001", 11, 0], ["3002", 0, 1]]);
  assert.ok(!o.kv.get(YEDEK_KV).includes("fiyat") && !o.kv.get(YEDEK_KV).includes("BR 1"), "fiyat ve öteki mağaza kopyada yok");
  await gonder(o, "/kopru", { urunler: [{ kod: "3001", ad: "MODEL 1", adet: 1, fiyat: 21 }] });
  assert.equal(await kopruYedegi(o.env, T0 + 60), null, "ikinci kez yazılmaz");
  assert.equal(JSON.parse(o.kv.get(YEDEK_KV)).urunler[0].adet, 11);
  assert.equal(yedekOku(o.d, "VOLONTE", YEDEK_ETIKET).urunler[0].adet, 11);
});

test("Kemal'in bulut adresi: yeni düzende köprü kapısı dışında her yol kapalı (404)", async () => {
  const o = ortam();
  for (const [method, yol] of [["POST", "/telegram"], ["GET", "/"], ["POST", "/ofis"], ["GET", "/kopru/surum"], ["GET", "/koprux"], ["POST", "/kemal/guncelleme"], ["POST", "/stok"], ["POST", "/kopruX"]]) {
    const r = await worker.fetch(new Request(`https://volonte-asistan.test${yol}`, { method, body: method === "POST" ? "{}" : undefined }), o.env);
    assert.equal(r.status, 404, `${method} ${yol}`);
  }
  const r = await worker.fetch(new Request("https://volonte-asistan.test/kopru", { method: "POST", headers: { "X-Magaza": "VOLONTE", Authorization: `Bearer ${ESKI}` }, body: JSON.stringify({ urunler: [] }) }), o.env);
  assert.equal(r.status, 200);
  const bak = await worker.fetch(new Request("https://volonte-asistan.test/kopru"), o.env);
  assert.equal(bak.status, 200); assert.equal(await bak.text(), KAPI_ACIK_YAZISI);
  assert.equal(kapiYoluMu(new Request("https://x.test/kopru/satis")), true); assert.equal(kapiYoluMu(new Request("https://x.test/koprux")), false);
  // eski düzende (yeni düzen bağlı değilken) bu kapı devreye girmez
  assert.equal(KAPI_YOLLARI.length, 8);
});

test("kapının kodunda Telegram, yapay zekâ ya da dışarıya giden adres yok; Vegawin'e yazan yol yok", () => {
  const kod = readFileSync(new URL("./kopru-kapi.js", import.meta.url), "utf8").replace(/^\s*\/\/.*$/gm, "").replace(/([;{,)])\s+\/\/ .*$/gm, "$1");
  assert.ok(!/api\.telegram\.org|sendMessage|anthropic|openai|BOT_TOKEN/i.test(kod));
  assert.deepEqual([...kod.matchAll(/https?:\/\/[^\s"'`]+/g)].map((m) => m[0].replace(/\$\{.*$/, "")), ["https://stok"]);
  assert.ok(!/karar/.test(kod), "kapı karar tablosuna (stok soruları) dokunmaz");
});

test("mağaza bilgisayarındaki köprü dosyası: sadece stok; yeni anahtarı kendisi kurar, anahtar ekrana / günlüğe / panoya yazılmaz, buluta sadece özeti gider", () => {
  const ps = readFileSync(new URL("../sami/sami.ps1", import.meta.url), "utf8");
  assert.ok(Number(/^\$SURUM = "(\d+)"/m.exec(ps)[1]) >= 2026122902);
  assert.match(ps, /^\$SADECE_STOK = \$true$/m);
  const esitle = ps.slice(ps.indexOf("function Esitle("), ps.indexOf("function Bekle"));
  assert.ok(esitle.indexOf("if ($SADECE_STOK) { return") > 0 && esitle.indexOf("if ($SADECE_STOK) { return") < esitle.indexOf("SatisGonder"), "satış / cari / ciro / gider adımlarından önce döner");
  const yenile = ps.slice(ps.indexOf("function AnahtarYenile"), ps.indexOf("# Vegawin kodundaki ek"));
  assert.ok(yenile.includes(`"$($Ayar.venom)${ANAHTAR_YOLU}"`), "özet kapının anahtar yoluna gider");
  assert.match(yenile, /SHA256Managed/); assert.match(yenile, /@\{ ozet = \$ozet \}/);
  assert.ok(!/Write-Host|Set-Clipboard|Gunluge|Add-Content/.test(yenile), "yeni anahtar hiçbir yere yazdırılmaz");
  assert.ok(!/anahtar\s*=\s*\$yeni|yeni\s*=\s*\$yeni\s*\}/.test(yenile.replace(/Anahtar = \(ConvertTo-SecureString \$yeni[^)]*\)/g, "")), "yeni anahtar istek gövdesine konmaz");
  assert.match(yenile, /Sifre = \$g\.Sifre/); // Vegawin şifresi aynen geçer
  assert.ok(yenile.indexOf("Invoke-RestMethod") < yenile.indexOf('Move-Item "$GizliDosya.yeni"'), "kayıt ancak bulut kabul ettikten sonra değişir");
  // FİRMA ALANI (Patron, 29.12.2026): özel kod alanları okunur; fiyat artık sorguda yok; özel alanlı sorgu olmazsa stok yine gider
  const sorgu = ps.slice(ps.indexOf("function StokSorgusu"), ps.indexOf("# ---- Günlük satış"));
  assert.ok(!/SELECT TOP 1 B\.SATISFIYATI1/.test(ps), "satış fiyatı okunmaz");
  assert.match(sorgu, /CAST\(NULL AS FLOAT\) AS FIYAT/); assert.match(sorgu, /S\.\[\$sa\] AS \[OZ_\$sa\]/);
  assert.match(sorgu, /-notmatch '\(\?i\)\(FIYAT\|TUTAR\|MALIYET/, "para / muhasebe sütunları aday olamaz");
  const urunler = ps.slice(ps.indexOf("function Urunler("), ps.indexOf("function Gonder("));
  assert.match(urunler, /catch \{ \$q\.ozel = @\(\); \$tablo = Sorgu \$sifre \$q\.sqlTemel \}/);
  assert.match(ps, /function Imza\(\$u\) \{ return "[^"]*\|\$\(\$u\.ozel\)" \}/, "firma alanı değişince satır yeniden gider");
  // köprü Vegawin'e yazmaz: dosyada veri değiştiren SQL sözü yok (kilit: sadece SELECT)
  assert.match(ps, /KİLİT 1: sadece SELECT/);
});

test("FİRMA ALANI: kapı özel alanları saklar; bozuk özel alan stok satırını reddettirmez; boş gelen fiyat eski fiyatı silmez", () => {
  const d = govdeDenetimi({ urunler: [{ kod: "5161", ad: "5161 ZED", adet: 7, ozel: "7\tKOD1=ZED" }, { kod: "5162", adet: 1, ozel: 42 }], alanlar: "IND,STOKKODU,KOD1" });
  assert.equal(d.hata, undefined);
  assert.equal(d.urunler[0].ozel, "7\tKOD1=ZED"); assert.equal(d.urunler[1].ozel, null); assert.equal(d.alanlar, "IND,STOKKODU,KOD1");
  assert.equal(govdeDenetimi({ urunler: [], alanlar: "a b; DROP" }).alanlar, null, "sütun adı olmayan yazı alınmaz");
});

test("FİRMA ALANI depoda: özel alan yazılır ve Sami'nin listesinde döner; fiyatsız yeni gönderim eski fiyatı SİLMEZ, özel alansız gönderim eski özel alanı silmez", () => {
  const depo = new StokDeposu(sqlKur());
  const yaz = (urunler, simdi) => kapiIslem(depo, { yol: "/kopru", magaza: "VOLONTE", eskiUydu: true, simdi, govde: { urunler, alanlar: "IND,STOKKODU,KOD1" } });
  assert.equal(yaz([{ kod: "5161", ad: "5161 ZED", adet: 7, fiyat: 100 }], 1000).durum, 200);
  const r = yaz([{ kod: "5161", ad: "5161 ZED", adet: 6, fiyat: null, ozel: "6\tKOD1=ZED" }], 2000);
  assert.equal(r.durum, 200); assert.equal(r.kv.stokAlanlari, "IND,STOKKODU,KOD1"); assert.equal(r.kv.firmaIlk, 2000);
  assert.equal(depo.tek("SELECT fiyat FROM urun WHERE kod = '5161'").fiyat, 100, "fiyat silinmedi");
  assert.deepEqual(depo.magazaListe("VOLONTE").urunler.map((u) => [u.kod, u.adet, u.ozel]), [["5161", 6, "6\tKOD1=ZED"]]);
  yaz([{ kod: "5161", ad: "5161 ZED", adet: 5 }], 3000);
  assert.equal(depo.magazaListe("VOLONTE").urunler[0].ozel, "6\tKOD1=ZED");
  assert.ok(!("fiyat" in depo.magazaListe("VOLONTE").urunler[0]), "Sami'ye fiyat dönmez");
});
