// SİTE testleri (28 Aralık 2026, Patron — kitap kural 118, 119): site-taslak/worker.js yeni düzende.
// Site kodu derlenir (derle.py + esbuild), Cloudflare parçaları taklit edilir; gerçek ağa çıkılmaz.
import test from "node:test";
import assert from "node:assert/strict";
import { execFileSync } from "node:child_process";
import { mkdtempSync, writeFileSync, readFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { pathToFileURL, fileURLToPath } from "node:url";
import { build } from "esbuild";
import { siteYazisi, siteKaydi, siteSorunlari, siteTemiz, duzeltmeRenkleri } from "./site-yazi.js";

const SITE = fileURLToPath(new URL("../site-taslak/", import.meta.url));
execFileSync("python3", [join(SITE, "derle.py")], { stdio: "pipe" });
const gecici = mkdtempSync(join(tmpdir(), "site-test-"));
writeFileSync(join(gecici, "cf.js"), "export class WorkerEntrypoint { constructor(ctx, env) { this.ctx = ctx; this.env = env; } }\n");
await build({ entryPoints: [join(SITE, "worker.js")], bundle: true, format: "esm", platform: "neutral", target: "es2022", outfile: join(gecici, "worker.mjs"), alias: { "cloudflare:workers": join(gecici, "cf.js") }, logLevel: "silent" });
const { default: worker, SiteIc } = await import(pathToFileURL(join(gecici, "worker.mjs")).href);
const D_SAYFA = readFileSync(join(SITE, "dist/d.html"), "utf8");

const MODEL = (kod, ek = {}) => ({ kod, bedenler: "38-40-42-44", renkler: [{ en: "ivory", fr: "ivoire", ru: "айвори" }], aciklama: { en: "Ivory blazer set — quiet elegance.", fr: "Ensemble blazer ivoire — élégance sereine.", ru: "Костюм цвета айвори." }, fotolar: [`yeni/${kod}/100-1.jpg`, `yeni/${kod}/100-2.jpg`], videolar: [`yeni/${kod}/100-v3.mp4`], eklenme: "2026-12-28T20:00:00.000Z", ...ek });
function ortam({ liste = null, dosyalar = {}, duzen = undefined, depo = null } = {}) {
  const kv = new Map(Object.entries(dosyalar));
  if (liste) kv.set("liste", JSON.stringify(liste));
  const okunan = [], depoIstek = [];
  const env = {
    CANLI: "1", YONLENDIR: "1", ...(duzen ? { SITE_DUZEN: duzen } : {}),
    SITE: { async get(k, sec) { okunan.push(k); const v = kv.get(k); const tur = typeof sec === "string" ? sec : sec && sec.type; return v == null ? null : tur === "json" ? JSON.parse(v) : v; } },
    IMAGES: { input: () => ({ transform: () => ({ output: async () => ({ response: () => new Response(new Uint8Array([9, 9, 9])) }) }) }) },
    SAYIM: { idFromName: () => "s", get: () => ({ fetch: async () => new Response("ok") }) },
    SELIN_DEPO: { async dosya(yol) { depoIstek.push(yol); const v = depo && depo[yol]; return v ? { ok: true, govde: v, tur: /json$/.test(yol) ? "application/json" : "image/jpeg" } : { ok: false, govde: null, tur: "text/plain" }; } },
  };
  const onbellek = new Map();
  globalThis.caches = { default: { async match(r) { const c = onbellek.get(r.url); return c ? c.clone() : undefined; }, async put(r, c) { onbellek.set(r.url, c); } } };
  const ctx = { waitUntil: (p) => p };
  const al = (yol, ust = {}) => worker.fetch(new Request(`https://www.wearvolonte.com${yol}`, { headers: { accept: "image/webp,*/*", ...ust } }), env, ctx);
  return { env, ctx, al, okunan, depoIstek, onbellek };
}
const bayt = (...b) => new Uint8Array(b).buffer;

test("SİTE (kural 118): eski modellerin HEPSİ gizli — /veri boş, eski fotoğraf adresleri kapalı (önbellekte kalsa da), eski depo hiç okunmaz; sayfada Black Rose ve eski kanal yok, 'coming soon' var", async () => {
  const eski = JSON.stringify([{ kod: "3627", baslik: "Eski", fotolar: ["galeri/3627/1.jpg"], bedenler: "38-44", aciklama: { en: "x" } }]);
  const t = ortam({ depo: { "veri/urunler.json": eski, "galeri/3627/1.jpg": bayt(1, 2, 3) } });
  assert.deepEqual(await (await t.al("/veri")).json(), []);
  t.onbellek.set("https://site-onbellek/galeri/3627/1.jpg?w=720&f=webp", new Response("eski önbellek"));
  for (const yol of ["/img/galeri/3627/1.jpg?w=720", "/galeri/3627/1.jpg", "/img/yeni/3627/1.jpg", "/yeni/3627/100-v1.mp4"]) assert.equal((await t.al(yol)).status, 404, yol);
  assert.deepEqual(t.depoIstek.filter((x) => /urunler|galeri/.test(x)), [], "eski model verisi ve fotoğrafı hiç istenmez");
  const sayfa = await (await t.al("/")).text();
  assert.match(sayfa, /window\.VOLONTE_VERI=\[\];window\.VOLONTE_SINEMA=\[\];/);
  for (const yok of [/black\s*rose/i, /Volonteroseoffical/i, /905363448488/, /"3627"/]) assert.doesNotMatch(sayfa, yok);
  for (const var_ of [/New collection coming soon/, /Nouvelle collection bientôt/, /https:\/\/t\.me\/volonte_official/, /siparisNo: "905362390091"/, /Live your life/]) assert.match(sayfa, var_);
  // eski site linkleri kırılmaz: model sayfasına yönlenir (orada "bu model artık sitede değil" yazar)
  const y = await t.al("/urun.html?kod=3627");
  assert.equal(y.status, 301); assert.equal(y.headers.get("location"), "https://www.wearvolonte.com/#model/3627");
  // iç denetim (canlıda Claude Code bununla bakar)
  const ic = new SiteIc(t.ctx, t.env), d = await ic.dene(["/", "/veri", "/img/galeri/3627/1.jpg"]);
  assert.deepEqual(d.map((x) => [x.yol, x.durum, x.model, x.blackRose, x.eskiKanal, x.duzen]), [["/", 200, 0, false, false, "yeni"], ["/veri", 200, 0, false, false, "yeni"], ["/img/galeri/3627/1.jpg", 404, 0, false, false, "yeni"]]);
  assert.equal(d[0].yakinda, true); assert.equal(d[0].yeniKanal, true); assert.equal(d[0].fiyat, false);
});

test("SİTE (kural 119): onaylı yeni modeller görünür — kod, renk, beden kendi alanlarında; yazı aynen; fiyat / Telegram bilgisi yok; fotoğraf ve video site deposundan (video parça parça istenebilir)", async () => {
  const video = new Uint8Array(1000).map((_, i) => i % 251).buffer;
  const t = ortam({ liste: [MODEL("5068"), MODEL("5070", { fiyat: 45, telegram: "x", fotolar: ["galeri/1/1.jpg", "yeni/5070/100-1.jpg"], videolar: ["selin/5070/0"] }), MODEL("abc"), MODEL("5071", { fotolar: [] })],
    dosyalar: { "f/5068/100-1.jpg": bayt(255, 216, 255), "f/5068/100-v3.mp4": video } });
  const l = await (await t.al("/veri")).json();
  assert.deepEqual(l.map((u) => u.kod), ["5068", "5070"], "kodu ya da fotoğrafı olmayan kayıt gösterilmez");
  assert.deepEqual(l[0], { d: 1, kod: "5068", baslik: "", kategori: "", bedenler: "38-40-42-44", renkler: [{ en: "ivory", fr: "ivoire", ru: "айвори" }], aciklama: MODEL("5068").aciklama, temiz: MODEL("5068").fotolar, fotolar: MODEL("5068").fotolar, videolar: MODEL("5068").videolar, eklenme: "2026-12-28T20:00:00.000Z" });
  assert.deepEqual([l[1].fotolar, l[1].videolar, l[1].fiyat, l[1].telegram], [["yeni/5070/100-1.jpg"], [], undefined, undefined], "eski yol ve fazladan alan dışarı çıkmaz");
  const sayfa = await (await t.al("/")).text();
  assert.match(sayfa, /window\.VOLONTE_VERI=\[\{"d":1,"kod":"5068"/); assert.match(sayfa, /window\.VOLONTE_SINEMA=\[\{"f":"yeni\/5068\/100-1\.jpg"/);
  // fotoğraf: küçültülmüş ve önbellekli; olmayan fotoğraf 404
  const f = await t.al("/img/yeni/5068/100-1.jpg?w=480");
  assert.equal(f.status, 200); assert.equal(f.headers.get("content-type"), "image/webp"); assert.deepEqual([...new Uint8Array(await f.arrayBuffer())], [9, 9, 9]);
  assert.equal((await t.al("/img/yeni/5068/100-9.jpg")).status, 404);
  const n = t.okunan.length; await t.al("/img/yeni/5068/100-1.jpg?w=480"); assert.equal(t.okunan.length, n, "ikinci istek önbellekten");
  // video: tamamı, parça, son parça, geçersiz parça
  const v = await t.al("/yeni/5068/100-v3.mp4");
  assert.deepEqual([v.status, v.headers.get("content-type"), v.headers.get("accept-ranges"), v.headers.get("content-length")], [200, "video/mp4", "bytes", "1000"]);
  const p = await t.al("/yeni/5068/100-v3.mp4", { range: "bytes=10-19" });
  assert.deepEqual([p.status, p.headers.get("content-range"), [...new Uint8Array(await p.arrayBuffer())]], [206, "bytes 10-19/1000", [10, 11, 12, 13, 14, 15, 16, 17, 18, 19]]);
  const s = await t.al("/yeni/5068/100-v3.mp4", { range: "bytes=990-" });
  assert.deepEqual([s.status, s.headers.get("content-range"), (await s.arrayBuffer()).byteLength], [206, "bytes 990-999/1000", 10]);
  const u = await t.al("/yeni/5068/100-v3.mp4", { range: "bytes=-5" });
  assert.deepEqual([u.status, u.headers.get("content-range")], [206, "bytes 995-999/1000"]);
  assert.equal((await t.al("/yeni/5068/100-v3.mp4", { range: "bytes=2000-" })).status, 416);
  assert.equal((await t.al("/yeni/5068/../liste")).status, 404);
});

test("SİTE: geri dönüş yolu — SITE_DUZEN=eski ile eski site aynen çalışır (eski veri depodan, eski fotoğraf açık, yeni depo okunmaz)", async () => {
  const eski = JSON.stringify([{ kod: "3627", baslik: "Eski", fotolar: ["galeri/3627/1.jpg", "galeri/3627/2.jpg"], bedenler: "38-44", aciklama: { en: "x" } }, { kod: "3628", gizli: true, fotolar: ["galeri/3628/1.jpg"] }]);
  const t = ortam({ duzen: "eski", liste: [MODEL("5068")], depo: { "veri/urunler.json": eski, "galeri/3627/1.jpg": bayt(1, 2, 3) } });
  const l = await (await t.al("/veri")).json();
  assert.deepEqual(l.map((u) => u.kod), ["3627"]); assert.equal(l[0].d, undefined);
  assert.equal((await t.al("/img/galeri/3627/1.jpg?w=320")).status, 200); assert.equal((await t.al("/galeri/3627/1.jpg")).status, 200);
  assert.equal((await t.al("/img/yeni/5068/100-1.jpg")).status, 404); assert.equal((await t.al("/yeni/5068/100-v3.mp4")).status, 404);
  assert.deepEqual(t.okunan, []);
});

test("SİTE SAYFASI: derlenen sayfada Black Rose yazısı, eski kanal linki ve ikinci telefon numarası yok; yeni adresler ve yeni model alanları var", () => {
  for (const yok of [/black\s*rose/i, /Volonteroseoffical/i, /905363448488/]) assert.doesNotMatch(D_SAYFA, yok);
  for (const var_ of [/telegram: "https:\/\/t\.me\/volonte_official"/, /siparisNo: "905362390091"/, /bilgiNo: "905362390091"/, /New collection coming soon/, /Nouvelle collection bientôt/, /<span>VOLONTE<\/span><span>ROSE<\/span>/, /© \$\{new Date\(\)\.getFullYear\(\)\} VOLONTE ROSE</, /class="model-yazi"/, /t\("colour"\)/]) assert.match(D_SAYFA, var_);
});

test("SİTE YAZISI (kural 119): alt yazıdan AYNEN ayrılır — cümle açıklamaya, beden beden yerine; başlık, düğme, bağlantı, etiket girmez; kısa kalıpta cümle yoktur; yasak söz yakalanır", () => {
  const cumle = "✦ VOLONTE ROSE ✦ · 3701\n\nEN · Ivory blazer set with gold buttons — quiet, confident elegance.\nSizes 38-40-42 · Wholesale\n\nFR · Ensemble blazer ivoire aux boutons dorés — une élégance sereine.\nTailles 38-40-42 · Vente en gros\n\nRU · Костюм с жакетом цвета айвори.\nРазмеры 38-40-42 · Опт";
  assert.deepEqual(siteYazisi(cumle), { aciklama: { en: "Ivory blazer set with gold buttons — quiet, confident elegance.", fr: "Ensemble blazer ivoire aux boutons dorés — une élégance sereine.", ru: "Костюм с жакетом цвета айвори." }, bedenler: "38-40-42" });
  const kisa = "✦ VOLONTE ROSE ✦ · 3701\nEN · Black, red · Sizes 38-44 · Wholesale\nFR · Noir, rouge · Tailles 38-44 · Vente en gros\nRU · Чёрный, красный · Размеры 38-44 · Опт";
  assert.deepEqual(siteYazisi(kisa), { aciklama: { en: "", fr: "", ru: "" }, bedenler: "38-44" });
  assert.deepEqual(siteYazisi("✦ VOLONTE ROSE ✦ · 5068\nEN · Sizes S-M-L · Wholesale\nFR · Tailles S-M-L · Vente en gros\nRU · Размеры S-M-L · Опт").bedenler, "S-M-L");
  assert.equal(siteYazisi(""), null); assert.equal(siteYazisi("✦ VOLONTE ROSE ✦ · 5068"), null);
  // kanalda elle yazılmış serbest yazı: başlık ve Telegram'a özel kısım atılır
  assert.deepEqual(siteYazisi("✦ VOLONTE ROSE ✦ · 3701\nA calm ivory set. #new t.me/volonte_official @volonte\nSizes 38-44 · Wholesale"), { aciklama: { en: "A calm ivory set.", fr: "A calm ivory set.", ru: "A calm ivory set." }, bedenler: "38-44" });
  assert.equal(siteTemiz("Soft set 💬 Order on WhatsApp https://wa.me/905362390091 🌐 Website #etiket"), "Soft set");
  // kayıt: kod, renk, beden kendi alanlarında; renk Kemal'in okumasından ya da Kamil'in yazdığından
  const m = { kod: "3701", yazi: cumle, bedenler: "38-40-42", renkler: [], okuma: { renkler: [{ en: "ivory", fr: "ivoire", ru: "айвори", anahtar: "x" }] } };
  const k = siteKaydi(m, { fotolar: ["yeni/3701/1-1.jpg"], eklenme: "t" });
  assert.deepEqual(k, { kod: "3701", bedenler: "38-40-42", renkler: [{ en: "ivory", fr: "ivoire", ru: "айвори" }], aciklama: siteYazisi(cumle).aciklama, fotolar: ["yeni/3701/1-1.jpg"], videolar: [], eklenme: "t" });
  assert.deepEqual(siteSorunlari(k), []);
  assert.deepEqual(siteKaydi({ kod: "3701", yazi: kisa, bedenler: "38-44", renkler: ["siyah", "kırmızı"] }).renkler.map((r) => r.en), ["black", "red"]);
  // düzeltmede yazıdan çıkarılan renk yerinden de çıkar; yazıda hiç geçmeyen renk kalır
  assert.deepEqual(duzeltmeRenkleri([{ en: "ivory" }, { en: "gold" }], "Ivory set with gold buttons.", "Ivory set.").map((r) => r.en), ["ivory"]);
  assert.deepEqual(duzeltmeRenkleri([{ en: "black" }], "Monochrome set.", "Tailored set.").map((r) => r.en), ["black"]);
  // yasaklar: kumaş, fiyat, abartı, eski marka, bağlantı, çok uzun yazı, kod / beden eksik
  const bozuk = (en) => siteSorunlari({ ...k, aciklama: { ...k.aciklama, en } }).join(" | ");
  assert.match(bozuk("Ivory set in pure silk."), /kumaş \/ malzeme adı var \("silk"\) \(EN\)/);
  assert.match(bozuk("Ivory set, 45 $."), /fiyat var/); assert.match(bozuk("Ivory set, best price."), /abartı sözü/); assert.match(bozuk("Black Rose ivory set."), /başka marka/);
  assert.match(bozuk("Ivory set t.me/volonte_official"), /Telegram'a özel kısım var \(EN\)/); assert.match(bozuk("x".repeat(401)), /çok uzun \(EN: 401 > 400\)/);
  assert.match(siteSorunlari({ ...k, kod: "", bedenler: "" }).join(" | "), /model kodu yok \| beden yok/);
  assert.deepEqual(siteSorunlari(null), ["site yazısı çıkarılamadı"]);
});
