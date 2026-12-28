// YENİ PELİN testleri (Patron, 29 Aralık 2026 gece — kitap kural 67, 69, 70, 74, 102, 103).
// Dış servisler (fal.ai, Higgsfield) taklit edilir; gerçek saat kullanılmaz. Bu testlerin ana sorusu: PARA HARCANABİLİR Mİ? (Cevap: hayır.)
import test from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { kitapSurumu, kuralSayisi, kitapBellegiSil } from "./kitap.js";
import { _durOnbellekSifirla } from "./durdurma.js";
import { MARKA, KARARLAR, ASKI_REHBERI, HAREKET_KURALI, BOY_YERUSTU, GORSEL, VIDEO, DENEME_TAVAN, KONTROL_ARA, maliyetHesabi, maliyetKarti, uretimIzni, baglantiKontrol, mankenDurumu, pelinZamanli, baglantiOzeti, KAYNAK_ACILARI, ISLER_EN_COK, kaynakYazisi, kaynakEkle, kaynakTamam, kaynakDurumu, kaynakOzeti } from "./pelin-yeni.js";
import giris, { PelinDO } from "./pelin-yeni-giris.js";

const kitap = readFileSync(new URL("../KURALLAR-PATRON.md", import.meta.url), "utf8");
const dersler = readFileSync(new URL("../DERSLER.md", import.meta.url), "utf8");
const T0 = Date.UTC(2026, 11, 28, 23, 0) / 1000;
const FAL = "fal-gizli-anahtar-123456", HF = "hfkimlik123456:hfgizli654321";

function ortam({ kv = {}, duzen = "yeni", fal = FAL, hf = HF, cevap = null } = {}) {
  kitapBellegiSil(); _durOnbellekSifirla();
  const depo = new Map(Object.entries({ "kitap:metin": kitap, "kitap:dersler": dersler, "kitap:surum": JSON.stringify({ surum: kitapSurumu(kitap), kural: kuralSayisi(kitap) }), ...Object.fromEntries(Object.entries(kv).map(([k, v]) => [k, typeof v === "string" ? v : JSON.stringify(v)])) }));
  const KAYIT = {
    async get(k, tur) { const v = depo.get(k); return v == null ? null : tur === "json" ? JSON.parse(v) : v; },
    async put(k, v) { depo.set(k, String(v)); }, async delete(k) { depo.delete(k); },
    async list({ prefix = "", limit = 1000 } = {}) { return { keys: [...depo.keys()].filter((k) => k.startsWith(prefix)).slice(0, limit).map((name) => ({ name })) }; },
  };
  const defter = [];
  const STOK = { idFromName: () => "stok", get: () => ({ fetch: async (url, init) => { const g = JSON.parse(init.body); if (String(url).endsWith("/isd-yaz")) defter.push(...g.kayitlar.map((x) => `${x.bot}: ${x.ozet}`)); return Response.json({ ok: true }); } }) };
  const cagri = [];
  // Taklit ağ: her çağrı kaydedilir. Varsayılan: fal fiyatları okunur, fal bakiyesi 403, Higgsfield 401 (anahtarın süresi dolmuş).
  const getir = async (url, istek = {}) => {
    cagri.push({ url: String(url), metod: istek.method || "GET", yetki: new Headers(istek.headers).get("authorization"), govde: istek.body || null });
    if (cevap) { const r = await cevap(String(url), istek); if (r) return r; }
    const u = new URL(url);
    if (u.host === "api.fal.ai" && u.pathname === "/v1/models/pricing") { const uc = u.searchParams.get("endpoint_id"); return Response.json({ prices: [{ endpoint_id: uc, unit_price: uc === GORSEL.uc ? 0.15 : uc === VIDEO.veofast.uc ? 0.15 : uc === VIDEO.veo31.uc ? 0.4 : uc === VIDEO.veolite.uc ? 0.05 : 0.14, unit: uc === GORSEL.uc ? "images" : "seconds", currency: "USD" }], has_more: false }); }
    if (u.host === "api.fal.ai" && u.pathname === "/v1/account/billing") return Response.json({ error: { type: "authorization_error", message: `admin key required, got ${new Headers(istek.headers).get("authorization")}` } }, { status: 403 });
    if (u.host === "api.higgsfield.ai") return Response.json({ detail: "Invalid or expired API key" }, { status: 401 });
    return new Response("beklenmeyen adres", { status: 500 });
  };
  const env = { DUZEN: duzen, BOT_ADI: "pelin", KAYIT, STOK, FAL_KEY: fal, HF_API_KEY: hf, ANTHROPIC_API_KEY: "ai-gizli" };
  return { env, getir, cagri, defter, kv: (k) => { const v = depo.get(k); return v == null ? null : JSON.parse(v); }, depo };
}

test("MALİYET KARTI: 5079 denemesi (ön, yan, arka + 1 kısa video) 3 $ sınırının altında; sınırı aşan kapsam 'üretilmez' der; kodsuz kart yok", () => {
  const k = maliyetKarti({ kod: "5079", bedenler: "44-46-48-50", deneme: true });
  assert.deepEqual([k.ok, k.toplam, k.tavan], [true, 1.35, DENEME_TAVAN]);
  assert.equal(k.yazi, [
    "💳 PELİN — MALİYET KARTI · model 5079 (DENEME)",
    "👤 Manken: büyük beden (dolgun) yüzü — bedenler 44-46-48-50",
    "📸 3 fotoğraf (ön, yan, arka) × 0,15 $ = 0,45 $",
    "🎬 1 video, 6 sn (Google Veo 3.1 Fast, 1080p) × 0,15 $/sn = 0,90 $",
    "Toplam: en fazla 1,35 $ (üst sınır 3,00 $)",
    "Fiyatlar kayıtlı fiyatlardır; fal.ai'den bugün doğrulanamadı.",
    "Hata olursa kendiliğinden tekrar denenmez, başka ücretli araca geçilmez.",
    "Onayınız olmadan üretim başlamaz.",
  ].join("\n"));
  assert.deepEqual([maliyetKarti({ kod: "5079", deneme: true, video: "veo31" }).toplam, maliyetKarti({ kod: "5079", deneme: true, video: "veolite" }).toplam, maliyetKarti({ kod: "5079", deneme: true, video: "kling", sn: 5 }).toplam], [2.85, 0.75, 1.15]);
  const asan = maliyetKarti({ kod: "5079", deneme: true, video: "veo31", sn: 8 });
  assert.deepEqual([asan.ok, asan.toplam, asan.neden], [false, 3.65, "üst sınırı aşıyor"]); assert.match(asan.yazi, /AŞIYOR, bu kapsamla üretilmez/);
  assert.equal(maliyetKarti({ bedenler: "38-44", deneme: true }).ok, false); assert.match(maliyetKarti({ kod: "" }).neden, /kodsuz fotoğrafla iş yapılmaz/);
  assert.match(maliyetKarti({ kod: "6001", bedenler: "38-40-42-44" }).yazi, /Manken: küçük seri yüzü/);
  assert.throws(() => maliyetHesabi({ video: "baska-arac" }), /bilinmeyen video aracı/);
  // canlı fiyat: birimi tutuyorsa kullanılır ve kart "bugün okundu" der; birimi tutmayan canlı fiyat kullanılmaz
  const canli = maliyetKarti({ kod: "5079", deneme: true, fiyatlar: { [GORSEL.uc]: { fiyat: 0.2, birim: "image" }, [VIDEO.veofast.uc]: { fiyat: 0.1, birim: "second" } } });
  assert.equal(canli.toplam, 1.2); assert.match(canli.yazi, /Fiyatlar fal\.ai'den bugün okundu\./);
  const birimsiz = maliyetKarti({ kod: "5079", deneme: true, fiyatlar: { [GORSEL.uc]: { fiyat: 0.01, birim: "megapixel" }, [VIDEO.veofast.uc]: { fiyat: 0.1, birim: "second" } } });
  assert.equal(birimsiz.toplam, 1.05); assert.match(birimsiz.yazi, /bugün doğrulanamadı/);
});

test("BAĞLANTI KONTROLÜ: sadece OKUR (hepsi GET, sadece fal.ai ve Higgsfield); üretim isteği atmaz; anahtarlar kayda girmez", async () => {
  const o = ortam();
  const b = await baglantiKontrol(o.env, T0, o.getir);
  assert.ok(o.cagri.length >= 7 && o.cagri.every((c) => c.metod === "GET" && c.govde == null), "GET dışında çağrı var");
  assert.ok(o.cagri.every((c) => /^https:\/\/(api\.fal\.ai\/v1\/(models\/pricing|account\/billing)|api\.higgsfield\.ai\/requests\/0{8}-)/.test(c.url)), o.cagri.map((c) => c.url).join("\n"));
  assert.ok(!o.cagri.some((c) => /queue\.fal\.run|fal\.run|\/estimate\//.test(c.url)), "üretim / ücretli uç çağrıldı");
  assert.deepEqual([b.fal.anahtar, b.fal.durum, b.fal.bakiye.okundu, b.fal.bakiye.kod], [true, "bağlı", false, 403]);
  assert.deepEqual(b.fal.fiyatlar[GORSEL.uc], { fiyat: 0.15, birim: "images", para: "USD" }); assert.equal(Object.keys(b.fal.fiyatlar).length, 5);
  assert.deepEqual([b.higgsfield.anahtar, b.higgsfield.durum, b.higgsfield.kod], [true, "anahtar reddedildi (HTTP 401)", 401]);
  assert.equal(b.yapayZeka, true);
  const yazi = JSON.stringify(b);
  for (const gizli of [FAL, HF, ...HF.split(":"), "ai-gizli"]) assert.ok(!yazi.includes(gizli), "anahtar kayda girdi");
  assert.equal(baglantiOzeti(b), "fal.ai bağlı, bakiye okunamıyor · Higgsfield anahtar reddedildi (HTTP 401), bakiye okunamıyor");
  // canlı fiyatla kart: fiyatlar bugün okundu
  assert.match(maliyetKarti({ kod: "5079", deneme: true, fiyatlar: b.fal.fiyatlar }).yazi, /Toplam: en fazla 1,35 \$ \(üst sınır 3,00 \$\)\nFiyatlar fal\.ai'den bugün okundu\./);
  // anahtar yoksa hiçbir çağrı yapılmaz
  const bos = ortam({ fal: "", hf: "" }), b2 = await baglantiKontrol(bos.env, T0, bos.getir);
  assert.deepEqual([bos.cagri.length, b2.fal.durum, b2.higgsfield.durum], [0, "anahtar yok", "anahtar yok"]);
  // fal anahtarı reddedilirse ilk çağrıda durur; bakiye sorulmaz
  const red = ortam({ cevap: (u) => (u.includes("api.fal.ai") ? new Response("{}", { status: 401 }) : null) }), b3 = await baglantiKontrol(red.env, T0, red.getir);
  assert.equal(b3.fal.durum, "anahtar reddedildi (HTTP 401)"); assert.equal(red.cagri.filter((c) => c.url.includes("api.fal.ai")).length, 1);
  // bakiye okunabiliyorsa yazılır; Higgsfield "iş bulunamadı" derse anahtar kabul edilmiştir
  const acik = ortam({ cevap: (u) => (u.includes("/account/billing") ? Response.json({ username: "x", credits: { current_balance: 12.5, currency: "USD" } }) : u.includes("higgsfield") ? Response.json({ detail: "Request not found" }, { status: 404 }) : null) }), b4 = await baglantiKontrol(acik.env, T0, acik.getir);
  assert.deepEqual([b4.fal.bakiye.okundu, b4.fal.bakiye.deger, b4.higgsfield.durum], [true, 12.5, "bağlı"]);
  assert.equal(baglantiOzeti(b4), "fal.ai bağlı, bakiye 12,50 $ · Higgsfield bağlı, bakiye okunamıyor");
});

test("ZAMANLI TUR: kitabı okur, bağlantıyı 6 saatte bir kontrol eder, nabız ve defter yazar; Telegram'a ve üretime hiç gitmez", async () => {
  const o = ortam({ kv: { "venom:pelinSecim": { yuzler: { buyuk: { ad: "onaylı büyük beden yüzü", url: "https://eski.adres/medya/aaaa1111bbbb2222cccc3333dddd4444" }, kucuk: { ad: "küçük seri yüzü", anahtar: "eeee5555ffff6666aaaa7777bbbb8888" } } }, "pelinmedya:aaaa1111bbbb2222cccc3333dddd4444": "\"görsel\"" } });
  const n = await pelinZamanli(o.env, T0, { getir: o.getir, eskiBeyin: async () => ({ kayit: 3, gruplar: { "pelin:is": 2, "pelin:secim": 1 }, degerler: {} }) });
  assert.deepEqual([n.durum, n.kitap, n.marka, n.uretim, n.telegram], ["çalışıyor", kitapSurumu(kitap), "VOLONTE ROSE", "kapalı — Patron'un onayı olmadan üretim yok", "kendi botu yok — Venom üzerinden"]);
  assert.deepEqual(n.manken, { buyuk: true, kucuk: false }); assert.deepEqual(n.kaynak, {}, "askı fotoğrafı gelmediyse liste boş");
  assert.deepEqual(o.kv("yp:nabiz"), n); assert.equal(o.kv("yp:baglanti").zaman, T0); assert.equal(o.kv("yp:eski-beyin").kayit, 3);
  assert.match(o.kv("yp:baglanti").manken.kucuk.neden, /yüz görseli kayıtta yok/);
  assert.deepEqual(o.defter, [`pelin: Bağlantı kontrolü (sadece okundu, 0 $): fal.ai bağlı, bakiye okunamıyor · Higgsfield anahtar reddedildi (HTTP 401), bakiye okunamıyor — neden: Patron: bağlantıları ve bakiyeleri kontrol et, para harcama — kural 103 (kitap ${kitapSurumu(kitap)})`]);
  const ilk = o.cagri.length;
  await pelinZamanli(o.env, T0 + 300, { getir: o.getir }); await pelinZamanli(o.env, T0 + KONTROL_ARA - 1, { getir: o.getir });
  assert.equal(o.cagri.length, ilk, "6 saat dolmadan yeniden kontrol edildi"); assert.equal(o.defter.length, 1);
  await o.env.KAYIT.put("yp:istek", JSON.stringify({ baglanti: true }));
  await pelinZamanli(o.env, T0 + 600, { getir: o.getir });
  assert.equal(o.cagri.length, ilk * 2); assert.equal(o.kv("yp:istek"), null); assert.equal(o.kv("yp:baglanti").zaman, T0 + 600);
  await pelinZamanli(o.env, T0 + 600 + KONTROL_ARA, { getir: o.getir });
  assert.equal(o.cagri.length, ilk * 3);
  // Venom'un aldığı askı fotoğrafları nabızda görünür (Claude Code buradan okur)
  await o.env.KAYIT.put("yp:isler", JSON.stringify({ 5079: { kaynak: { on: { zaman: 1 }, detay: { zaman: 2 } }, guncel: 2 }, 5080: { kaynak: { arka: { zaman: 9 } }, guncel: 9 } }));
  assert.deepEqual((await pelinZamanli(o.env, T0 + 900 + KONTROL_ARA, { getir: o.getir })).kaynak, { 5080: ["arka"], 5079: ["on", "detay"] });
  assert.ok(o.cagri.every((c) => c.metod === "GET" && !/telegram|queue\.fal\.run|anthropic|openai/.test(c.url)), "okuma dışında çağrı var");
  // yeni düzen bağlı değilse, durdurulduysa ya da kitap okunamıyorsa hiçbir çağrı yok
  const kapali = ortam({ duzen: "" }); assert.equal(await pelinZamanli(kapali.env, T0, { getir: kapali.getir }), null); assert.equal(kapali.cagri.length, 0);
  const durdu = ortam({ kv: { "venom:dur": { pelin: true } } }); assert.equal((await pelinZamanli(durdu.env, T0, { getir: durdu.getir })).durum, "durduruldu"); assert.equal(durdu.cagri.length, 0);
  const kitapsiz = ortam(); kitapsiz.depo.delete("kitap:metin"); kitapBellegiSil();
  const r = await pelinZamanli(kitapsiz.env, T0, { getir: kitapsiz.getir }); assert.deepEqual([r.durum, kitapsiz.cagri.length], ["iş yok", 0]); assert.match(r.neden, /kitap/);
});

test("ÜRETİM KAPISI: Patron'un onayı olmadan, başka kodun onayıyla, onaylanan tutarı aşarak ya da ikinci kez — üretim YOK", async () => {
  const o = ortam(), is = (ek = {}) => ({ kod: "5079", tutar: 1.35, onay: { kim: "patron", zaman: T0 - 60, kod: "5079", tutar: 1.35 }, ...ek });
  const dene = async (x) => { kitapBellegiSil(); const r = await uretimIzni(o.env, x, T0); return [r.izin, r.neden || null]; };
  assert.deepEqual(await dene(is({ onay: null })), [false, "Patron'un onayı yok — üretim yok"]);
  assert.deepEqual(await dene(is({ onay: { kim: "kamil", zaman: T0, kod: "5079", tutar: 1.35 } })), [false, "Patron'un onayı yok — üretim yok"]);
  assert.deepEqual(await dene(is({ onay: { kim: "patron", zaman: T0, kod: "5068", tutar: 1.35 } })), [false, "Patron'un onayı yok — üretim yok"]);
  assert.deepEqual(await dene(is({ tutar: 1.36 })), [false, "tutar Patron'un onayladığı tutarı aşıyor — üretim yok"]);
  assert.deepEqual(await dene(is({ tutar: 0 })), [false, "tutar Patron'un onayladığı tutarı aşıyor — üretim yok"]);
  assert.deepEqual(await dene(is({ denendi: true })), [false, "bu iş bir kez denendi — kendiliğinden tekrar denenmez (kural 67)"]);
  assert.deepEqual(await dene(is()), [true, null]);
  const durdu = ortam({ kv: { "venom:dur": { pelin: true } } }); assert.deepEqual([(await uretimIzni(durdu.env, is(), T0)).izin, (await uretimIzni(durdu.env, is(), T0)).neden], [false, "Pelin durduruldu"]);
  // kitapta üretim satırı kapatılırsa (ya da kitap okunamazsa) onay olsa da üretim yok
  const kapaliKitap = ortam(); kapaliKitap.depo.set("kitap:metin", kitap.replace("- pelin_uretimi | pelin | AÇIK |", "- pelin_uretimi | pelin | KAPALI |")); kitapBellegiSil();
  assert.match((await uretimIzni(kapaliKitap.env, is(), T0)).neden, /kapalı iş/);
});

test("BEYİN ve KAYNAK KOD: Patron'un kararları yerinde; marka sadece VOLONTE ROSE; kodda Telegram, üretim çağrısı, eski marka ve eski Pelin kodu yok", async () => {
  assert.equal(MARKA, "VOLONTE ROSE");
  const kararlar = KARARLAR.join("\n");
  for (const d of [/Mankenler sabittir/, /dolgun büyük beden manken/, /yavaş ve doğal/, /yerden 2-3 cm yukarıda/, /kesimi, rengi ve deseni asla değişmez/, /askı fotoğrafı/, /gerçek kişilerin yüzü kullanılmaz/, /eski logo, eski adres/, /onayı olmadan hiçbir üretim yapılmaz/]) assert.match(kararlar, d);
  assert.match(HAREKET_KURALI, /^Slow, natural, real-time movement only/); assert.match(BOY_YERUSTU, /2-3 cm above the floor/);
  for (const d of [/Fon:/, /Işık:/, /boydan/, /ÖN:/, /ARKA:/, /YAKIN DETAY:/, /Kodsuz fotoğrafla iş yapılmaz/, /^📸 VOLONTE ROSE/, /Venom'a \(@VolonteRoseVenomBot\) özelden/, /TEK TEK/, /"5079 ön", "5079 arka", "5079 detay"/]) assert.match(ASKI_REHBERI, d);
  for (const dosya of ["pelin-yeni.js", "pelin-yeni-giris.js"]) {
    const kod = readFileSync(new URL(`./${dosya}`, import.meta.url), "utf8");
    assert.ok(!/api\.telegram\.org|BOT_TOKEN|queue\.fal\.run|method:\s*"POST"|api\.openai\.com|api\.anthropic\.com/.test(kod), `${dosya}: Telegram / üretim / yapay zekâ çağrısı var`);
    assert.ok(!/black\s*rose/i.test(kod), `${dosya}: eski marka adı geçiyor`);
    assert.ok(!/from "\.\/(pelin|worker|venom-bot|sami|selin)\.js"/.test(kod), `${dosya}: eski kod içeri alınmış`);
    assert.ok(!/[1-9]\d{8,}/.test(kod), `${dosya}: kimlik / numara var`); // (olmayan işin sıfırlardan oluşan numarası hariç)
  }
  // onaylı manken yüzleri: görseli kayıtta duran hazır; sadece adı duran hazır değil
  const o = ortam({ kv: { "venom:pelinSecim": { yuzler: { buyuk: { ad: "büyük", url: "https://x/medya/aaaa1111bbbb2222cccc3333dddd4444" }, kucuk: { ad: "küçük", anahtar: "eeee5555ffff6666aaaa7777bbbb8888" } } }, "pelinmedya:aaaa1111bbbb2222cccc3333dddd4444": "\"g\"" } });
  const m = await mankenDurumu(o.env);
  assert.deepEqual([m.buyuk.hazir, m.kucuk.hazir], [true, false]); assert.deepEqual(await mankenDurumu(ortam().env), { kucuk: { hazir: false, neden: "onaylı yüz kaydı yok" }, buyuk: { hazir: false, neden: "onaylı yüz kaydı yok" } });
});

test("KAYNAK: kod ve açı fotoğrafın yazısından okunur — tahmin yok; kodsuz iş yok; aynı açı yenilenir; liste en çok 100 model tutar", () => {
  assert.deepEqual(Object.keys(KAYNAK_ACILARI), ["on", "arka", "detay"], "Patron: ön, arka, yakın detay");
  for (const [yazi, aci] of [["5079 ön", "on"], ["5079 ÖN", "on"], ["5079 on", "on"], ["ön 5079", "on"], ["5079-ön", "on"], ["5079 önden", "on"], ["5079 Arka", "arka"], ["Model 5079 - arka taraf", "arka"], ["5079 detay", "detay"], ["5079 YAKIN DETAY", "detay"], ["5079/detay", "detay"], ["5079 askı fotoğrafı ön", "on"]]) assert.deepEqual(kaynakYazisi(yazi), { ok: true, kod: "5079", aci }, yazi);
  for (const [yazi, neden] of [["", "kod"], [null, "kod"], ["ön", "kod"], ["50795079 ön", "kod"], ["5079", "aci"], ["5079 ön arka", "cok_aci"], ["5079 5080 ön", "cok_kod"], ["5079 kanala çıktı mı?", "baska"], ["Bu ne?", "baska"], ["5079 ön tarafı güzel olmuş", "baska"]]) { const r = kaynakYazisi(yazi); assert.deepEqual([r.ok, r.neden], [false, neden], String(yazi)); }
  let l = {};
  for (const [aci, zaman] of [["on", 10], ["arka", 20]]) l = kaynakEkle(l, { kod: "5079", aci, zaman, boyut: 5, en: 960, boy: 1280 }).isler;
  assert.equal(kaynakTamam(l["5079"].kaynak), false); assert.equal(kaynakDurumu(l["5079"].kaynak), "ön ✓ · arka ✓ · detay — bekleniyor");
  const y = kaynakEkle(l, { kod: "5079", aci: "on", zaman: 30, boyut: 7, en: 960, boy: 1280 });
  assert.equal(y.yenilendi, true); assert.equal(y.isler["5079"].kaynak.on.zaman, 30); assert.equal(l["5079"].kaynak.on.zaman, 10, "verilen liste değiştirilmez");
  const t = kaynakEkle(y.isler, { kod: "5079", aci: "detay", zaman: 40 });
  assert.equal(t.yenilendi, false); assert.equal(kaynakTamam(t.kaynak), true); assert.deepEqual(kaynakOzeti(t.isler), ["5079 (ön ✓ · arka ✓ · detay ✓)"]);
  assert.throws(() => kaynakEkle({}, { kod: "", aci: "on", zaman: 1 }), /kod ya da açı yok/); assert.throws(() => kaynakEkle({}, { kod: "5079", aci: "yan", zaman: 1 }), /kod ya da açı yok/);
  let cok = {};
  for (let i = 0; i < ISLER_EN_COK + 5; i++) cok = kaynakEkle(cok, { kod: String(1000 + i), aci: "on", zaman: i }).isler;
  assert.equal(Object.keys(cok).length, ISLER_EN_COK); assert.equal(cok["1000"], undefined, "en eski listeden düşer"); assert.ok(cok[String(1000 + ISLER_EN_COK + 4)]);
});

test("ESKİ BEYİN: eski depo sadece okunur (sayım + onaylı seçimler); yazma / silme yolu yok; dış istek kapalı", async () => {
  const kayitlar = new Map([["kv:pelin:secim", { v: "{\"yuzler\":{}}", e: null }], ["kv:pelin:is:1", { v: "a", e: null }], ["kv:pelin:is:2", { v: "b", e: null }], ["kv:pelin:sohbet:5", { v: "gizli sohbet", e: null }]]);
  const yazma = [];
  const storage = { async list({ prefix, limit, startAfter }) { const s = [...kayitlar].filter(([k]) => k.startsWith(prefix) && (!startAfter || k > startAfter)).sort().slice(0, limit); return new Map(s); }, async put(...a) { yazma.push(a); }, async delete(...a) { yazma.push(a); }, async deleteAll() { yazma.push("hepsi"); } };
  const d = new PelinDO({ storage }, {});
  const r = await (await d.fetch(new Request("https://pelin/eski-ozet"))).json();
  assert.deepEqual(r, { kayit: 4, gruplar: { "pelin:is": 2, "pelin:secim": 1, "pelin:sohbet": 1 }, degerler: { "pelin:secim": "{\"yuzler\":{}}" } });
  for (const [yol, metod] of [["/eski-ozet", "POST"], ["/guncelleme", "POST"], ["/cron", "POST"], ["/sil", "GET"]]) assert.equal((await d.fetch(new Request(`https://pelin${yol}`, { method: metod }))).status, 404);
  assert.equal(yazma.length, 0, "eski depoya yazıldı / silindi"); assert.equal(kayitlar.size, 4);
  assert.equal((await giris.fetch()).status, 404);
});
