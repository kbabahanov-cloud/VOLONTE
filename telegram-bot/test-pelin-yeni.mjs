// YENİ PELİN testleri (Patron, 29 Aralık 2026 gece — kitap kural 67, 69, 70, 74, 102, 103).
// Dış servisler (fal.ai, Higgsfield) taklit edilir; gerçek saat kullanılmaz. Bu testlerin ana sorusu: PARA HARCANABİLİR Mİ? (Cevap: hayır.)
import test from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { kitapSurumu, kuralSayisi, kitapBellegiSil } from "./kitap.js";
import { _durOnbellekSifirla } from "./durdurma.js";
import { MARKA, KARARLAR, ASKI_REHBERI, HAREKET_KURALI, BOY_YERUSTU, GORSEL, VIDEO, DENEME_TAVAN, KONTROL_ARA, maliyetHesabi, maliyetKarti, uretimIzni, baglantiKontrol, mankenDurumu, pelinZamanli, baglantiOzeti, KAYNAK_ACILARI, ISLER_EN_COK, kaynakYazisi, kaynakEkle, kaynakTamam, kaynakDurumu, kaynakOzeti, isAdi, isCoz, para } from "./pelin-yeni.js";
import { SENARYOLAR, noraLint, pelinKarti, pelinIsleri, harcamaDurumu, fotoIstemi, videoIstemi, ADIM_BEKLEME, GUNLUK_SINIR, AYLIK_SINIR } from "./pelin-uretim.js";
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
  for (const [yazi, aci] of [["5079 ön", "on"], ["5079 ÖN", "on"], ["5079 on", "on"], ["ön 5079", "on"], ["5079-ön", "on"], ["5079 önden", "on"], ["5079 Arka", "arka"], ["Model 5079 - arka taraf", "arka"], ["5079 detay", "detay"], ["5079 YAKIN DETAY", "detay"], ["5079/detay", "detay"], ["5079 askı fotoğrafı ön", "on"]]) assert.deepEqual(kaynakYazisi(yazi), { ok: true, kod: "5079", aci, is: "5079" }, yazi);
  // RENK (Patron, 29 Aralık sabah: "her model ve renk"): yazıda bilinen bir renk varsa o renk ayrı iştir; iki renk ya da bilinmeyen söz kabul edilmez
  for (const [yazi, is, aci] of [["2004 bordo ön", "2004-burgundy", "on"], ["2004 koyu yeşil arka", "2004-forest_green", "arka"], ["6357 siyah detay", "6357-black", "detay"], ["6357 SİYAH ön", "6357-black", "on"]]) { const r = kaynakYazisi(yazi); assert.deepEqual([r.ok, r.is, r.aci, r.kod], [true, is, aci, is.split("-")[0]], yazi); }
  assert.deepEqual([kaynakYazisi("2004 bordo").ok, kaynakYazisi("2004 bordo").neden], [false, "aci"]); assert.equal(kaynakYazisi("2004 bordo siyah ön").ok, false, "iki renk tek fotoğrafta olmaz"); assert.equal(kaynakYazisi("2004 güzel ön").ok, false);
  assert.deepEqual([isAdi("2004", "burgundy"), isAdi("2004", null), isCoz("2004-forest_green"), isCoz("5079"), isCoz("abc").kod], ["2004-burgundy", "2004", { kod: "2004", renk: "forest_green" }, { kod: "5079", renk: null }, null]);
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

// =====================================================================================================================
// ÜRETİM AKIŞI (Patron, 29 Aralık sabah): askı fotoğrafı → Nora'nın 2 senaryosu + maliyet → Patron onayı → üretim → önizleme → Patron onayı.
// fal.ai taklit edilir. Ana soru aynı: PATRON ONAYLAMADAN PARA HARCANABİLİR Mİ? (Hayır.) HATA OLUNCA KENDİLİĞİNDEN TEKRAR VAR MI? (Yok.)
// =====================================================================================================================
const JPEG = (n = 2000) => { const u = new Uint8Array(n); u.set([255, 216, 255, 224]); return u.buffer; };
const YUZ_NO = "aaaa1111bbbb2222cccc3333dddd4444";
const BAGLANTI = { manken: { buyuk: { hazir: true }, kucuk: { hazir: false, neden: "yüz görseli kayıtta yok" } }, fal: { fiyatlar: null } };
function ortamU({ kv = {}, ayar = {}, isler = ["6403"], bedenler = { 6403: "44-46-48-50" } } = {}) {
  kitapBellegiSil(); _durOnbellekSifirla();
  const depo = new Map(Object.entries({ "kitap:metin": kitap, "kitap:dersler": dersler, "kitap:surum": JSON.stringify({ surum: kitapSurumu(kitap), kural: kuralSayisi(kitap) }), "venom:pelinSecim": JSON.stringify({ yuzler: { buyuk: { ad: "büyük", url: `https://x/medya/${YUZ_NO}` } } }), ...Object.fromEntries(Object.entries(kv).map(([k, v]) => [k, typeof v === "string" ? v : JSON.stringify(v)])) }));
  depo.set(`pelinmedya:${YUZ_NO}`, JPEG(5000));
  const KAYIT = {
    async get(k, tur) { const v = depo.get(k); return v == null ? null : tur === "arrayBuffer" ? (v instanceof ArrayBuffer ? v : null) : tur === "json" ? JSON.parse(v) : v; },
    async put(k, v) { depo.set(k, v instanceof ArrayBuffer ? v : String(v)); }, async delete(k) { depo.delete(k); },
    async list({ prefix = "" } = {}) { return { keys: [...depo.keys()].filter((k) => k.startsWith(prefix)).map((name) => ({ name })) }; },
  };
  const ayarlar = new Map(), defter = [];
  const koy = (k, v) => ayarlar.set(k, JSON.stringify(v)), al = (k) => (ayarlar.has(k) ? JSON.parse(ayarlar.get(k)) : null);
  koy("yp:isler", Object.fromEntries(isler.map((is, i) => [is, { kaynak: { on: { zaman: 1 }, arka: { zaman: 2 }, detay: { zaman: 3 } }, guncel: 3 + i }])));
  for (const is of isler) for (const a of ["on", "arka", "detay"]) depo.set(`yp:kaynak:${is}:${a}`, JPEG(2000));
  for (const [kod, b] of Object.entries(bedenler)) koy(`yk:m:${kod}`, { kod, bedenler: b });
  for (const [k, v] of Object.entries(ayar)) koy(k, v);
  const STOK = { idFromName: () => "stok", get: () => ({ fetch: async (url, init) => {
    const g = JSON.parse(init.body), yol = new URL(url).pathname;
    if (yol === "/isd-yaz") defter.push(...g.kayitlar.map((x) => `${x.bot}: ${x.ozet}`));
    if (yol === "/ayar-oku") return Response.json({ v: ayarlar.has(g.k) ? ayarlar.get(g.k) : null });
    if (yol === "/ayar-yaz") ayarlar.set(g.k, g.v);
    return Response.json({ ok: true });
  } }) };
  // taklit fal.ai: POST = ücretli üretim isteği (sayılır); durum / sonuç / dosya indirme ücretsizdir
  const f = { post: [], bitti: new Set(), postHata: null, cagri: [] };
  const getir = async (url, istek = {}) => {
    const u = String(url), metod = istek.method || "GET";
    f.cagri.push({ url: u, metod, yetki: new Headers(istek.headers || {}).get("authorization") });
    if (u.startsWith("https://queue.fal.run/") && metod === "POST") {
      const no = f.post.length + 1; f.post.push({ uc: u.slice("https://queue.fal.run/".length), govde: JSON.parse(istek.body) });
      const h = f.postHata ? f.postHata(no) : null;
      if (h === "ağ") throw new Error(`bağlantı koptu (${FAL})`);
      if (h) return Response.json({ detail: h }, { status: 422 });
      return Response.json({ request_id: `r${no}`, status_url: `https://queue.fal.run/x/requests/r${no}/status`, response_url: `https://queue.fal.run/x/requests/r${no}` });
    }
    let m = /^https:\/\/queue\.fal\.run\/x\/requests\/r(\d+)\/status$/.exec(u);
    if (m) return Response.json({ status: f.bitti.has(Number(m[1])) ? "COMPLETED" : "IN_PROGRESS" });
    m = /^https:\/\/queue\.fal\.run\/x\/requests\/r(\d+)$/.exec(u);
    if (m) return Response.json(/veo/.test(f.post[m[1] - 1].uc) ? { video: { url: `https://v3.fal.media/files/v${m[1]}.mp4` } } : { images: [{ url: `https://v3.fal.media/files/f${m[1]}.jpg` }] });
    if (u.startsWith("https://v3.fal.media/files/")) return new Response(JPEG(3000));
    return new Response("beklenmeyen adres", { status: 500 });
  };
  const env = { DUZEN: "yeni", BOT_ADI: "pelin", KAYIT, STOK, FAL_KEY: FAL };
  const tur = (simdi) => pelinIsleri(env, simdi, { getir, baglanti: BAGLANTI });
  const onayla = (is, tur2, ek) => { const o = al("yp:onaylar") || {}; o[is] = { ...(o[is] || {}), [tur2]: { ozet: tur2 === "kart" ? al("yp:uretim")[is].kart.ozet : al("yp:uretim")[is].onizleme.ozet, durum: "onay", karar: T0 + 50, kim: "Patron", ...ek } }; koy("yp:onaylar", o); };
  return { env, tur, f, defter, depo, al, koy, onayla, u: (is = "6403") => al("yp:uretim")[is] };
}

test("NORA ve ÜRETİM KARTI: iki hazır senaryo (yapay zekâ yok, 0 $) kurala uyar; kart mankeni, 2 senaryoyu ve maliyeti yazar; her renk ayrı iştir", async () => {
  assert.equal(SENARYOLAR.length, 2); assert.deepEqual(SENARYOLAR.map((s) => noraLint(s)), [[], []]);
  assert.deepEqual(noraLint({ tr: "Sadece 500 TL", sahneEn: "", hareketEn: "" }), ["fiyat"]); assert.deepEqual(noraLint({ tr: "", sahneEn: "", hareketEn: "She does a slow spin." }), ["dönme hareketi"]);
  assert.deepEqual(noraLint({ tr: "Elbisenin rengi kırmızı olsun", sahneEn: "", hareketEn: "" }), ["kıyafetin rengi / deseni / kesimi"]);
  const k = await pelinKarti({ is: "6403", bedenler: "44-46-48-50", deneme: true, tavan: 3, kaynakZaman: 5 });
  assert.deepEqual([k.ok, k.kart.tutar, k.kart.deneme, k.kart.tavan, k.kart.senaryolar.length], [true, 1.35, true, 3, 2]);
  const s = k.kart.yazi.split("\n");
  assert.deepEqual([s[0], s[1], s[2]], ["🎬 PELİN — ÜRETİM KARTI · model 6403 (DENEME)", "👤 Manken: büyük beden (dolgun) yüzü — bedenler 44-46-48-50", "📝 NORA — 2 SENARYO (kıyafetin rengi, deseni ve kesimi değişmez):"]);
  assert.match(s[3], /^1\) Butik salon: /); assert.match(s[4], /^2\) Açık teras: /);
  assert.deepEqual(s.slice(5), ["💳 MALİYET", "📸 3 fotoğraf (ön, yan, arka) × 0,15 $ = 0,45 $", "🎬 1 video, 6 sn (Google Veo 3.1 Fast, 1080p) × 0,15 $/sn = 0,90 $", "Toplam: en fazla 1,35 $ (üst sınır 3,00 $)", "Fiyatlar kayıtlı fiyatlardır; fal.ai'den bugün doğrulanamadı.", "Hata olursa kendiliğinden tekrar denenmez, başka ücretli araca geçilmez.", "Senaryoyu seçince üretim başlar; seçmezseniz hiçbir şey üretilmez."]);
  assert.ok(!/\bkuma[şs]|black\s*rose/i.test(k.kart.yazi));
  const renkli = await pelinKarti({ is: "2004-burgundy", bedenler: "38-40-42-44", kaynakZaman: 5 });
  assert.match(renkli.kart.yazi, /^🎬 PELİN — ÜRETİM KARTI · model 2004 · renk burgundy\n👤 Manken: küçük seri yüzü/); assert.notEqual(renkli.kart.ozet, k.kart.ozet);
  assert.notEqual((await pelinKarti({ is: "6403", bedenler: "44-46-48-50", deneme: true, tavan: 3, kaynakZaman: 6 })).kart.ozet, k.kart.ozet, "askı fotoğrafı yenilenince kart da yenilenir");
  assert.equal((await pelinKarti({ is: "abc", bedenler: "44" })).ok, false);
  // istemler: kıyafet değişmez, yazı / logo yok, hareket yavaş; marka adı ve fiyat geçmez
  for (const p of [fotoIstemi("on", SENARYOLAR[0], "buyuk"), fotoIstemi("yan", SENARYOLAR[1], "kucuk"), fotoIstemi("arka", SENARYOLAR[0], "buyuk"), videoIstemi(SENARYOLAR[1])]) { assert.match(p, /No text, no logo/); assert.ok(!/black\s*rose|volonte|\$/i.test(p)); }
  assert.match(fotoIstemi("on", SENARYOLAR[0], "buyuk"), /curvy plus-size woman/); assert.match(fotoIstemi("on", SENARYOLAR[0], "kucuk"), /a slim woman/); assert.match(fotoIstemi("on", SENARYOLAR[0], "buyuk"), /stay IDENTICAL to the product photos/);
  assert.match(videoIstemi(SENARYOLAR[0]), /Slow, natural, real-time movement only/);
  assert.deepEqual(harcamaDurumu({ gun: { "2026-12-29": 1350000, "2026-12-03": 2000000, "2026-11-30": 9000000 } }, T0), { gun: "2026-12-29", bugun: 1.35, buAy: 3.35 });
});

test("ONAYSIZ ÜRETİM YOK: kart Patron'u bekler, onay gelmeden fal.ai'ye tek istek gitmez; onaylanınca adımlar BİRER KEZ gönderilir (ön → yan + arka → video), önizleme Patron'u bekler", async () => {
  const o = ortamU();
  const n1 = await o.tur(T0);
  assert.deepEqual([n1.isler["6403"], o.f.cagri.length, o.u().durum], ["kart", 0, "kart"]);
  assert.deepEqual(o.defter, [`nora: 6403: 2 senaryo yazıldı (hazır kalıp, 0 $): Butik salon / Açık teras — neden: üç askı fotoğrafı tamam — kural 72, 73, 103 (kitap ${kitapSurumu(kitap)})`, `pelin: 6403: üretim kartı hazır (en fazla 1,35 $) — Venom Patron'a götürecek; onay gelmeden üretim yok — neden: Patron'un onayı olmadan üretim yapılmaz — kural 74, 103 (kitap ${kitapSurumu(kitap)})`]);
  for (const t of [300, 600, 86400]) await o.tur(T0 + t);
  assert.equal(o.f.cagri.length, 0, "onay yokken fal.ai'ye gidildi"); assert.equal(o.defter.length, 2, "kart yeniden yazıldı");
  // başka bir kartın onayı (özet tutmuyor), "soruldu" durumu ve senaryosuz onay üretim başlatmaz
  o.koy("yp:onaylar", { 6403: { kart: { ozet: "baska0000000", durum: "onay", senaryo: 1, karar: T0 } } }); await o.tur(T0 + 900);
  o.koy("yp:onaylar", { 6403: { kart: { ozet: o.u().kart.ozet, durum: "soruldu" } } }); await o.tur(T0 + 1200);
  o.koy("yp:onaylar", { 6403: { kart: { ozet: o.u().kart.ozet, durum: "onay", karar: T0 } } }); await o.tur(T0 + 1500);
  assert.deepEqual([o.f.post.length, o.u().durum], [0, "kart"]);
  // PATRON 2. SENARYOYU ONAYLADI → ön fotoğraf gönderilir (tek istek), para önce kayda yazılır
  o.onayla("6403", "kart", { senaryo: 2 }); await o.tur(T0 + 1800);
  assert.equal(o.f.post.length, 1); assert.equal(o.f.post[0].uc, GORSEL.uc); assert.equal(o.f.cagri[0].yetki, `Key ${FAL}`);
  const g1 = o.f.post[0].govde;
  assert.deepEqual([g1.image_urls.length, g1.image_urls.every((x) => x.startsWith("data:image/jpeg;base64,/9j/")), g1.num_images, g1.aspect_ratio, g1.output_format], [4, true, 1, "9:16", "jpeg"]);
  assert.match(g1.prompt, /open terrace near sunset/); assert.match(g1.prompt, /curvy plus-size woman/);
  assert.deepEqual([o.u().durum, o.u().harcanan, o.u().onay.senaryo, o.u().onay.kim, o.al("yp:harcama").gun["2026-12-29"]], ["uretim", 0.15, 2, "patron", 150000]);
  // sonuç gelmeden yeniden gönderilmez
  await o.tur(T0 + 2100); await o.tur(T0 + 2400);
  assert.equal(o.f.post.length, 1, "aynı adım iki kez gönderildi");
  // ön bitti → yan ve arka (ön fotoğraftan); onlar bitti → video (ön fotoğraftan, 6 sn, sessiz)
  o.f.bitti.add(1); await o.tur(T0 + 2700);
  assert.deepEqual(o.f.post.slice(1).map((p) => [p.uc, p.govde.image_urls[0], p.govde.image_urls.length]), [[GORSEL.uc, "https://v3.fal.media/files/f1.jpg", 3], [GORSEL.uc, "https://v3.fal.media/files/f1.jpg", 3]]);
  assert.match(o.f.post[1].govde.prompt, /three-quarter side view/); assert.match(o.f.post[2].govde.prompt, /from the back/);
  await o.tur(T0 + 3000); assert.equal(o.f.post.length, 3);
  o.f.bitti.add(2); await o.tur(T0 + 3300); assert.equal(o.f.post.length, 3, "arka bitmeden video gönderildi");
  o.f.bitti.add(3); await o.tur(T0 + 3600);
  assert.equal(o.f.post.length, 4); assert.equal(o.f.post[3].uc, VIDEO.veofast.uc);
  assert.deepEqual([o.f.post[3].govde.image_url, o.f.post[3].govde.duration, o.f.post[3].govde.generate_audio, o.f.post[3].govde.aspect_ratio], ["https://v3.fal.media/files/f1.jpg", "6s", false, "9:16"]);
  assert.match(o.f.post[3].govde.prompt, /rests one hand on her waist/); assert.match(o.f.post[3].govde.negative_prompt, /logo/);
  o.f.bitti.add(4); const n2 = await o.tur(T0 + 3900);
  assert.deepEqual([o.u().durum, o.u().harcanan, o.u().cikti.map((x) => `${x.ad}:${x.tur}`).join(" "), n2.bugun], ["onizleme", 1.35, "on:f yan:f arka:f video:v", 1.35]);
  for (const ad of ["on", "yan", "arka", "video"]) assert.equal(o.depo.get(`yp:cikti:6403:${ad}`).byteLength, 3000);
  assert.ok(o.f.cagri.filter((c) => c.url.startsWith("https://v3.fal.media/")).every((c) => c.yetki == null), "dosya adresine anahtar gönderildi");
  assert.ok(o.defter.some((x) => x.startsWith("pelin: 6403: üretim bitti (3 fotoğraf + 1 video, en fazla 1,35 $) — önizleme Patron'a gidecek")));
  assert.equal(JSON.parse(o.depo.get("yp:uretim"))["6403"].durum, "onizleme", "Claude Code'un okuduğu kopya");
  // önizleme Patron'u bekler; onay gelmeden Kemal'in kaynağı olmaz; yeni istek gitmez
  for (const t of [4200, 4500]) await o.tur(T0 + t);
  assert.deepEqual([o.u().durum, o.f.post.length], ["onizleme", 4]);
  o.onayla("6403", "onizleme"); await o.tur(T0 + 4800);
  assert.equal(o.u().durum, "onayli"); assert.ok(o.defter.some((x) => x.startsWith("pelin: 6403: Patron önizlemeyi onayladı — Kemal'in kaynağı oldu (kanal ve site)")));
  await o.tur(T0 + 5100); assert.equal(o.f.post.length, 4, "onaylanan iş yeniden üretildi");
  assert.ok(!JSON.stringify([o.defter, o.al("yp:uretim")]).includes(FAL), "anahtar kayda geçti");
  // Patron karttan vazgeçerse üretim yok; önizlemeyi reddederse çıkmaz
  const v = ortamU(); await v.tur(T0); v.koy("yp:onaylar", { 6403: { kart: { ozet: v.u().kart.ozet, durum: "red", karar: T0 } } }); await v.tur(T0 + 300); await v.tur(T0 + 600);
  assert.deepEqual([v.u().durum, v.f.cagri.length], ["red", 0]);
});

test("HATA OLURSA TEKRAR YOK: fal.ai reddederse / bağlantı koparsa / süre dolarsa iş DURUR, kendiliğinden yeniden gönderilmez, başka araca geçilmez; Patron'a \"devam edeyim mi\" kartı çıkar, sadece o onaylarsa bir kez daha gönderilir", async () => {
  // 1) fal.ai isteği reddetti (para harcanmadı: sayaç geri alınır)
  const o = ortamU(); await o.tur(T0); o.onayla("6403", "kart", { senaryo: 1 });
  o.f.postHata = () => "Exhausted balance"; await o.tur(T0 + 300);
  assert.deepEqual([o.f.post.length, o.u().durum, o.u().kart.devam, o.u().harcanan, o.al("yp:harcama").gun["2026-12-29"]], [1, "kart", true, 0, 0]);
  assert.match(o.u().kart.yazi, /^⚠️ PELİN — ÜRETİM DURDU · model 6403\nSorun: ön fotoğraf: fal\.ai isteği kabul etmedi \(HTTP 422\): "Exhausted balance"\nBiten: yok · Kalan: ön fotoğraf, yan fotoğraf, arka fotoğraf, video\nHarcanan: en fazla 0,00 \$ · Kalanı bitirmek: en fazla 1,35 \$\nKendiliğimden tekrar denemedim/);
  assert.ok(o.defter.some((x) => /^pelin: 6403 üretimi DURDU: ön fotoğraf: fal\.ai isteği kabul etmedi .* — kendiliğinden tekrar denenmedi/.test(x)));
  o.f.postHata = null;
  for (const t of [600, 900, 7200, 86400]) await o.tur(T0 + t);
  assert.equal(o.f.post.length, 1, "hata sonrası kendiliğinden yeniden gönderildi"); assert.ok(o.f.post.every((p) => p.uc === GORSEL.uc), "başka araca geçildi");
  // eski (ilk) kartın onayı devam kartını onaylamaz; Patron "devam et" derse kalan adımlar bir kez daha gönderilir
  assert.notEqual(o.al("yp:onaylar")["6403"].kart.ozet, o.u().kart.ozet);
  o.onayla("6403", "kart", {}); await o.tur(T0 + 86700);
  assert.deepEqual([o.f.post.length, o.u().durum, o.u().harcanan], [2, "uretim", 0.15]);
  assert.ok(o.defter.some((x) => x.startsWith("pelin: 6403: Patron \"devam et\" dedi — kalan adımlar yeniden gönderilecek")));
  // 2) bağlantı koptu (istek ulaşmış olabilir: para "harcandı" sayılır, yine tekrar yok)
  const a = ortamU(); await a.tur(T0); a.onayla("6403", "kart", { senaryo: 1 });
  a.f.postHata = () => "ağ"; await a.tur(T0 + 300); a.f.postHata = null;
  assert.deepEqual([a.f.post.length, a.u().durum, a.u().kart.devam, a.u().harcanan, a.al("yp:harcama").gun["2026-12-29"]], [1, "kart", true, 0.15, 150000]);
  assert.ok(!JSON.stringify([a.al("yp:uretim"), a.defter]).includes(FAL), "hata yazısında anahtar var");
  for (const t of [600, 900]) await a.tur(T0 + t);
  assert.equal(a.f.post.length, 1);
  // 3) adım 45 dakikada bitmedi → durur (yeniden gönderilmez); ön bittikten sonraki hatada biten adım kayıtta kalır
  const z = ortamU(); await z.tur(T0); z.onayla("6403", "kart", { senaryo: 1 }); await z.tur(T0 + 300);
  await z.tur(T0 + 300 + ADIM_BEKLEME - 10); assert.equal(z.u().durum, "uretim");
  await z.tur(T0 + 300 + ADIM_BEKLEME + 10);
  assert.deepEqual([z.u().durum, z.u().kart.devam, z.f.post.length], ["kart", true, 1]); assert.match(z.u().hata, /ön fotoğraf 45 dakikada bitmedi/);
  const y = ortamU(); await y.tur(T0); y.onayla("6403", "kart", { senaryo: 1 }); await y.tur(T0 + 300); y.f.bitti.add(1);
  y.f.postHata = (no) => (no === 3 ? "content policy" : null); await y.tur(T0 + 600);
  assert.deepEqual([y.f.post.length, y.u().durum, y.u().harcanan], [3, "kart", 0.3]); assert.match(y.u().kart.yazi, /Biten: ön fotoğraf · Kalan: yan fotoğraf, arka fotoğraf, video\nHarcanan: en fazla 0,30 \$ · Kalanı bitirmek: en fazla 1,20 \$/);
  y.f.postHata = null; await y.tur(T0 + 900); assert.equal(y.f.post.length, 3);
  y.onayla("6403", "kart", {}); await y.tur(T0 + 1200);
  assert.equal(y.f.post.length, 5, "devam onayında ön fotoğraf yeniden üretilmez; yan ve arka bir kez daha gönderilir"); assert.equal(y.u().adim.on.bitti > 0, true);
  // 4) istek yarıda kaldıysa (kayıtta gönderildi ama fal.ai cevabı yok) yeniden GÖNDERİLMEZ
  const k = ortamU(); await k.tur(T0); k.onayla("6403", "kart", { senaryo: 1 });
  const ur = k.al("yp:uretim"); Object.assign(ur["6403"], { durum: "uretim", onay: { kim: "patron", zaman: T0, kod: "6403", tutar: 1.35, senaryo: 1 }, adim: { on: { ad: "on", gonderildi: T0 + 10, tutar: 0.15 } }, harcanan: 0.15 }); k.koy("yp:uretim", ur);
  await k.tur(T0 + 300);
  assert.deepEqual([k.f.post.length, k.u().kart.devam], [0, true]); assert.match(k.u().hata, /istek yarıda kaldı/);
});

test("PARA SINIRLARI ve BEKLEYEN İŞLER: günlük 10 $ / aylık 100 $ / deneme 3 $ aşılmaz; ilk deneme bitmeden başka modele kart çıkmaz; bedeni bilinmeyen ya da manken yüzü hazır olmayan iş bekler; Pelin durdurulmuşsa hiçbir şey olmaz", async () => {
  assert.deepEqual([GUNLUK_SINIR, AYLIK_SINIR], [10, 100]);
  const g = ortamU({ ayar: { "yp:harcama": { gun: { "2026-12-29": 9900000 } } } }); await g.tur(T0); g.onayla("6403", "kart", { senaryo: 1 }); await g.tur(T0 + 300);
  assert.equal(g.f.post.length, 0); assert.match(g.u().hata, /ön fotoğraf gönderilmedi: günlük sınır \(10,00 \$\) aşılır — bugün 9,90 \$ harcandı/);
  const ay = ortamU({ ayar: { "yp:harcama": { gun: { "2026-12-05": 99900000 } } } }); await ay.tur(T0); ay.onayla("6403", "kart", { senaryo: 1 }); await ay.tur(T0 + 300);
  assert.equal(ay.f.post.length, 0); assert.match(ay.u().hata, /aylık sınır \(100,00 \$\) aşılır/);
  // Patron'un onayladığı tutar aşılmaz (kayıt elle büyütülse bile kapı durdurur)
  const t = ortamU(); await t.tur(T0); t.onayla("6403", "kart", { senaryo: 1 });
  await t.tur(T0 + 300); const ur = t.al("yp:uretim"); ur["6403"].harcanan = 1.3; t.koy("yp:uretim", ur); t.f.bitti.add(1); await t.tur(T0 + 600);
  assert.equal(t.f.post.length, 1); assert.match(t.u().hata, /yan fotoğraf gönderilmedi: tutar Patron'un onayladığı tutarı aşıyor/);
  // İLK DENEME: 6403 bitmeden 5079'a kart çıkmaz; 6403 kartı "DENEME"dir (üst sınır 3 $)
  const d = ortamU({ kv: { "yp:ayar": { deneme: { kod: "6403", tavan: 3 } } }, isler: ["5079", "6403", "2004-burgundy", "7001"], bedenler: { 6403: "44-46-48-50", 5079: "44-46-48-50", 2004: "38-40-42-44" } });
  const n = await d.tur(T0);
  assert.deepEqual(n.isler, { 5079: "bekliyor: ilk deneme (6403) bitmeden başka modele kart çıkmaz", 6403: "kart", "2004-burgundy": "bekliyor: ilk deneme (6403) bitmeden başka modele kart çıkmaz", 7001: "bekliyor: ilk deneme (6403) bitmeden başka modele kart çıkmaz" });
  assert.equal(n.deneme, "6403"); assert.match(d.u("6403").kart.yazi, /\(DENEME\)/); assert.equal(d.u("6403").kart.tavan, 3);
  // deneme onaylanınca ötekiler ilerler: 5079 kart alır; 2004 bordo küçük seri — yüzü hazır değil; 7001 fotoğraf grubunda yok
  const ur2 = d.al("yp:uretim"); ur2["6403"].durum = "onayli"; d.koy("yp:uretim", ur2);
  const n2 = await d.tur(T0 + 300);
  assert.deepEqual(n2.isler, { 5079: "kart", 6403: "onayli", "2004-burgundy": "bekliyor: küçük seri manken yüzü hazır değil", 7001: "bekliyor: model fotoğraf grubunda yok — bedenleri bilinmiyor (manken seçilemez)" });
  assert.equal(n2.deneme, "bitti"); assert.ok(!/DENEME/.test(d.u("5079").kart.yazi)); assert.equal(d.f.cagri.length, 0);
  // eksik askı fotoğrafı: iş hiç başlamaz
  const e = ortamU(); const is = e.al("yp:isler"); delete is["6403"].kaynak.detay; e.koy("yp:isler", is);
  assert.deepEqual((await e.tur(T0)).isler, {});
  // Pelin durdurulmuşsa / yeni düzen bağlı değilse hiçbir şey olmaz
  const dur = ortamU({ kv: { "venom:dur": { pelin: true } } }); assert.equal(await dur.tur(T0), null); assert.equal(dur.al("yp:uretim"), null);
  const kapali = ortamU(); kapali.env.DUZEN = ""; assert.equal(await kapali.tur(T0), null);
});

test("ÜRETİM KODU: ücretli çağrı TEK yerdedir ve sadece fal.ai kuyruğuna gider; Telegram, yapay zekâ, eski marka ve kişi kimliği yok", () => {
  const kod = readFileSync(new URL("./pelin-uretim.js", import.meta.url), "utf8");
  assert.equal((kod.match(/c\.getir\([^\n]*method: "POST"/g) || []).length, 1, "dışarıya yazan tek çağrı olmalı");
  assert.equal((kod.match(/falGonder\(/g) || []).length, 2, "falGonder bir kez tanımlanır, bir kez çağrılır");
  assert.equal((kod.match(/\bfetch\(/g) || []).length, 1, "ortak depo dışında doğrudan çağrı yok"); assert.match(kod, /depo\(env\)\.fetch\(`https:\/\/stok\$\{yol\}`/);
  assert.ok(!/api\.telegram\.org|BOT_TOKEN|api\.openai\.com|api\.anthropic\.com|higgsfield/i.test(kod)); assert.ok(!/black\s*rose/i.test(kod)); assert.ok(!/[1-9]\d{8,}/.test(kod));
  assert.ok(!/from "\.\/(pelin|worker|venom-bot|sami|selin)\.js"/.test(kod), "eski kod içeri alınmış");
});
