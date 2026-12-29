// MAĞAZA KÖPRÜSÜ KAPISI — YENİ DÜZEN (Patron, 29 Aralık 2026 akşam: "KAPIYI AÇ: EVET, ONAYLIYORUM").
//  • Kapı SADECE VOLONTE mağaza bilgisayarının STOK kaydını kabul eder. Black Rose, para kayıtları (satış, cari, ciro, gider)
//    ve mesaj gönderme KAPALIDIR: bu dosyada Telegram, yapay zekâ ya da başka bir yere giden çağrı yoktur.
//  • Kapı anahtarsız açılmaz. Eski anahtarı başkası da biliyor olabilir; bu yüzden mağaza bilgisayarı YENİ anahtarı kendi üretir,
//    kapıya sadece özetini (SHA-256) bırakır ("/kopru/anahtar"). Anahtarın kendisi hiçbir kayda, dosyaya, rapora yazılmaz; bulutta
//    sadece özeti durur. Yeni anahtar kurulunca eski anahtar hiçbir işe yaramaz. Eski anahtarla stok, yenisi kurulana kadar ve en geç
//    ilk kabul edilen gönderimden ESKI_ANAHTAR_STOK_SN (24 saat) sonrasına kadar kabul edilir (mağazada kimse elle iş yapmasın diye
//    geçiş süresi). Süre ilk gönderimle başlar: bilgisayar günler sonra açılsa da ilk gönderim kabul edilir, kilitlenme olmaz.
//  • Bozuk, boş ya da yarım gelen veri eski kaydın üstüne YAZILMAZ: gönderimin tamamı denetlenir, biri tutmazsa hiçbir satır yazılmaz.
//    İlk yazımdan önce mağazanın o anki kaydının yedeği alınır (18.12 kaydı).
//  • Stok soruları, eksik listesi, repete, SOLD OUT kapalıdır (kural 103, 104): kapı "karar" tablosuna dokunmaz, kimseye soru çıkmaz.
//  • Vegawin'e giden yol yoktur: köprü Vegawin'den sadece okur, kapı sadece köprünün gönderdiğini alır.
import { sha256 } from "./sha256.js";

export const KAPI_MAGAZA = "VOLONTE";
export const YEDEK_ETIKET = "2026-12-18"; // kapı açılmadan önceki son kayıt (mağazadan son veri 18.12.2026 14:58)
export const YEDEK_KV = "yedek:2026-12-29-aksam:stok-volonte-18-12"; // aynı yedeğin fiyatsız kopyası (ortak kayıt; Claude Code buradan okur)
export const KAPI_KV = "kapi:durum"; // kapının özeti (kim geldi, ne reddedildi) — anahtar ya da özet YOK
export const ESKI_ANAHTAR_STOK_SN = 24 * 3600; // eski anahtarla stok: ilk kabul edilen gönderimden sonra en çok 24 saat
export const KAPI_ACIK_YAZISI = "VOLONTE stok kapısı: AÇIK\n"; // tarayıcıdan bakana görünen tek yazı
export const STOK_YOLU = "/kopru", SURUM_YOLU = "/kopru/surum", DOSYA_YOLU = "/kopru/dosya", ANAHTAR_YOLU = "/kopru/anahtar";
export const PARA_YOLLARI = ["/kopru/satis", "/kopru/cari", "/kopru/ciro", "/kopru/gider-kesif"];
export const KAPI_YOLLARI = [STOK_YOLU, SURUM_YOLU, DOSYA_YOLU, ANAHTAR_YOLU, ...PARA_YOLLARI];
const EN_FAZLA_URUN = 2000, EN_FAZLA_ADET = 100000, EN_FAZLA_FIYAT = 10000000, GOVDE_EN_FAZLA = 2 * 1024 * 1024;
const KV_ARA_SN = 1800; // olağan kabulde ortak kayda en çok 30 dakikada bir yazılır (ücretsiz paketin günlük yazma sınırı)

const sayiMi = (x) => typeof x === "number" && Number.isFinite(x);
const kodDuz = (k) => String(k == null ? "" : k).trim().toUpperCase();

// Gönderimin biçim denetimi (saf işlev). Biri tutmazsa { hata } döner ve HİÇBİR satır yazılmaz.
// "0" ile başlayan kodlar (000000, 001 TEKLEME gibi iç kartlar) model değildir: hata sayılmaz, alınmaz (eski kapıdaki gibi).
export function govdeDenetimi(govde) {
  if (!govde || typeof govde !== "object" || !Array.isArray(govde.urunler)) return { hata: "biçim bozuk: ürün listesi yok" };
  if (govde.urunler.length > EN_FAZLA_URUN) return { hata: `tek gönderimde çok fazla ürün (${govde.urunler.length})` };
  const urunler = [], gorulen = new Set();
  for (const u of govde.urunler) {
    if (!u || typeof u !== "object" || Array.isArray(u)) return { hata: "biçim bozuk: ürün satırı okunamadı" };
    const kod = kodDuz(u.kod);
    if (!/^\d{3,6}$/.test(kod)) return { hata: "biçim bozuk: model kodu rakam değil" };
    if (/^0/.test(kod)) continue;
    if (gorulen.has(kod)) return { hata: `aynı kod iki kez geldi (${kod})` };
    gorulen.add(kod);
    if (u.yok === true) { urunler.push({ kod, yok: true }); continue; }
    if (!sayiMi(u.adet) || Math.abs(u.adet) > EN_FAZLA_ADET) return { hata: `adet okunamadı (${kod})` };
    if (u.ad != null && (typeof u.ad !== "string" || u.ad.length > 200)) return { hata: `ürün adı okunamadı (${kod})` };
    if (u.fiyat != null && (!sayiMi(u.fiyat) || u.fiyat < 0 || u.fiyat > EN_FAZLA_FIYAT)) return { hata: `kart bilgisi okunamadı (${kod})` };
    if (u.brAdet != null && (!sayiMi(u.brAdet) || Math.abs(u.brAdet) > EN_FAZLA_ADET)) return { hata: `kart bilgisi okunamadı (${kod})` };
    urunler.push({ kod, ad: u.ad == null ? "" : u.ad, adet: u.adet, fiyat: u.fiyat == null ? null : u.fiyat, celal: u.celal === true, ikiKart: u.ikiKart === true, brAdet: u.brAdet == null ? null : u.brAdet,
      // Kartın özel kod alanları (firma; Patron 29.12.2026): köprü kart kart "adet<TAB>ALAN=değer" satırları gönderir. Bozuksa yok sayılır, stok satırı reddedilmez.
      ozel: typeof u.ozel === "string" && u.ozel ? u.ozel.slice(0, 4000) : null });
  }
  // Stok tablosunun sütun ADLARI (veri değil): doğru firma alanını bulmak için kapı özetine yazılır.
  const alanlar = typeof govde.alanlar === "string" && /^[A-Za-z0-9_,]{1,8000}$/.test(govde.alanlar) ? govde.alanlar : null;
  return { urunler, alanlar };
}

// Kapının kendi tabloları (ortak depoda). Sayaç: gün × yol × sonuç × neden → kaç kez (her istek ayrı satır tutulmaz).
export function kapiTablolari(sql) {
  sql.exec("CREATE TABLE IF NOT EXISTS kapi_sayac (gun TEXT NOT NULL, yol TEXT NOT NULL, durum INTEGER NOT NULL, neden TEXT NOT NULL, n INTEGER NOT NULL, ilk INTEGER, son INTEGER, PRIMARY KEY (gun, yol, durum, neden))");
  sql.exec("CREATE TABLE IF NOT EXISTS urun_yedek (etiket TEXT NOT NULL, magaza TEXT NOT NULL, kod TEXT NOT NULL, ad TEXT, adet REAL, fiyat REAL, guncel INTEGER, tedarikci TEXT, ikikart INTEGER, bradet REAL, PRIMARY KEY (etiket, magaza, kod))");
  sql.exec("CREATE TABLE IF NOT EXISTS yedek_bilgi (etiket TEXT NOT NULL, magaza TEXT NOT NULL, zaman INTEGER, kart INTEGER, son INTEGER, degisim INTEGER, kalp INTEGER, PRIMARY KEY (etiket, magaza))");
}

// Mağazanın o anki kaydının yedeği (bir etiketle BİR kez alınır; üstüne yazılmaz, silinmez). Dönüş: { etiket, kart, yeni }.
export function yedekAl(depo, magaza, etiket, simdi) {
  const m = kodDuz(magaza), e = String(etiket || "");
  if (!/^[A-Z0-9_]{2,20}$/.test(m) || !/^[0-9A-Za-z._-]{4,40}$/.test(e)) return { hata: "ad bozuk" };
  const var_ = depo.tek("SELECT zaman, kart, son, degisim, kalp FROM yedek_bilgi WHERE etiket = ? AND magaza = ?", e, m);
  if (var_) return { etiket: e, magaza: m, yeni: false, ...var_ };
  depo.sql.exec("INSERT INTO urun_yedek (etiket, magaza, kod, ad, adet, fiyat, guncel, tedarikci, ikikart, bradet) SELECT ?, magaza, kod, ad, adet, fiyat, guncel, tedarikci, ikikart, bradet FROM urun WHERE magaza = ?", e, m);
  const k = depo.tek("SELECT son, degisim, kalp FROM kopru WHERE magaza = ?", m) || {};
  const kart = depo.tek("SELECT COUNT(*) AS n FROM urun_yedek WHERE etiket = ? AND magaza = ?", e, m).n;
  depo.sql.exec("INSERT INTO yedek_bilgi (etiket, magaza, zaman, kart, son, degisim, kalp) VALUES (?, ?, ?, ?, ?, ?, ?)", e, m, simdi, kart, k.son ?? null, k.degisim ?? null, k.kalp ?? null);
  return { etiket: e, magaza: m, yeni: true, zaman: simdi, kart, son: k.son ?? null, degisim: k.degisim ?? null, kalp: k.kalp ?? null };
}
// Yedeğin FİYATSIZ kopyası (ortak kayda yazılır; kural 24: fiyat sadece Patron'a). Tam kayıt depodaki yedektedir.
export function yedekOku(depo, magaza, etiket) {
  const m = kodDuz(magaza), e = String(etiket || "");
  const bilgi = depo.tek("SELECT zaman, kart, son, degisim, kalp FROM yedek_bilgi WHERE etiket = ? AND magaza = ?", e, m);
  if (!bilgi) return null;
  return { etiket: e, magaza: m, ...bilgi, urunler: depo.hepsi("SELECT kod, ad, adet, guncel, tedarikci, ikikart, (bradet IS NOT NULL) AS bkart FROM urun_yedek WHERE etiket = ? AND magaza = ? ORDER BY kod", e, m) };
}

// Köprüden gelen stok satırlarını yazar. Eski "yaz"dan farkı: "karar" tablosuna DOKUNMAZ (stok sorusu açılmaz, eski kararlar
// silinmez) — eksik listesi / repete / SOLD OUT kapalıdır. Stok satırı, olay kaydı (bitti / geldi) ve köprü zamanı yazılır.
export function kopruYaz(depo, magaza, urunler, simdi) {
  let yazilan = 0;
  const ilkMi = !depo.tek("SELECT magaza FROM kopru WHERE magaza = ?", magaza);
  for (const u of urunler) {
    const once = depo.toplam(u.kod);
    const onceFiyat = (depo.tek("SELECT MAX(fiyat) AS f FROM urun WHERE kod = ?", u.kod) || {}).f ?? null;
    if (u.yok) depo.sql.exec("DELETE FROM urun WHERE magaza = ? AND kod = ?", magaza, u.kod);
    else {
      depo.sql.exec(
        // Köprü artık fiyat okumuyor (Patron, 29.12.2026): boş gelen fiyat eski kaydı SİLMEZ. Özel alan gelmezse eskisi durur.
        `INSERT INTO urun (magaza, kod, ad, adet, fiyat, guncel, tedarikci, ikikart, bradet, ozel) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
         ON CONFLICT (magaza, kod) DO UPDATE SET ad = excluded.ad, adet = excluded.adet, fiyat = COALESCE(excluded.fiyat, urun.fiyat), guncel = excluded.guncel,
           tedarikci = excluded.tedarikci, ikikart = excluded.ikikart, bradet = excluded.bradet, ozel = COALESCE(excluded.ozel, urun.ozel)`,
        magaza, u.kod, String(u.ad || "").slice(0, 120), u.adet, u.fiyat, simdi, u.celal ? "CELAL" : null, u.ikiKart ? 1 : 0, u.brAdet, u.ozel == null ? null : u.ozel,
      );
    }
    yazilan += 1;
    if (!ilkMi) {
      const sonra = depo.toplam(u.kod);
      const olay = (tur, a, b) => depo.sql.exec("INSERT INTO olay (kod, tur, onceki, sonraki, zaman) VALUES (?, ?, ?, ?, ?)", u.kod, tur, a, b, simdi);
      if (once != null && once > 0 && (sonra == null || sonra <= 0)) olay("bitti", once, sonra);
      else if ((once == null || once <= 0) && sonra != null && sonra > 0) olay("geldi", once, sonra);
      const yeniFiyat = (depo.tek("SELECT MAX(fiyat) AS f FROM urun WHERE kod = ?", u.kod) || {}).f ?? null;
      if (onceFiyat != null && yeniFiyat != null && onceFiyat !== yeniFiyat) olay("fiyat", onceFiyat, yeniFiyat);
    }
  }
  const bos = !urunler.length;
  depo.sql.exec(
    `INSERT INTO kopru (magaza, son, adet, degisim, kalp) VALUES (?, ?, ?, ?, ?)
     ON CONFLICT (magaza) DO UPDATE SET son = excluded.son, adet = excluded.adet,
       degisim = COALESCE(excluded.degisim, kopru.degisim), kalp = COALESCE(excluded.kalp, kopru.kalp)`,
    magaza, simdi, depo.tek("SELECT COUNT(*) AS n FROM urun WHERE magaza = ?", magaza).n, bos ? null : simdi, bos ? simdi : null,
  );
  return { yazilan };
}

const istGun = (t) => new Date((t + 3 * 3600) * 1000).toISOString().slice(0, 10);
const ozetOku = (depo) => { try { return JSON.parse(depo.ayarOku("kapi:ozet") || "null") || {}; } catch { return {}; } };
const anahtarOku = (depo) => { try { return JSON.parse(depo.ayarOku("kapi:anahtar") || "null"); } catch { return null; } };

// KAPININ KARARI (ortak deponun içinde, tek adımda). g: { yol, magaza, eskiUydu, ozet, govde, simdi, ulke }.
//  eskiUydu: gelen anahtar eski köprü anahtarıyla aynı mı (giriş dosyası gizli kayıtla karşılaştırır; anahtar buraya GELMEZ).
//  ozet: gelen anahtarın SHA-256 özeti. Dönüş: { durum, cevap, gec?, kv? } — kv doluysa giriş dosyası ortak kayda yazar.
export function kapiIslem(depo, g) {
  const simdi = Math.floor(Number(g.simdi) || Date.now() / 1000), yol = String(g.yol || ""), magaza = kodDuz(g.magaza);
  const oz = ozetOku(depo), kayitli = anahtarOku(depo);
  let kvYaz = false;
  if (g.bakis) {
    // Tarayıcıdan elle deneme ("adres mağazadan açılıyor mu?"): anahtarsız, veri alınmaz, veri verilmez; sadece "kapıya ulaşıldı" diye sayılır.
    const b = (oz.bakis = oz.bakis || { ilk: simdi, n: 0 });
    b.n++; b.son = simdi; b.ulke = String(g.ulke || "").slice(0, 2);
    const yaz = b.n === 1 || simdi - (b.kv || 0) >= 300; // ortak kayda en çok 5 dakikada bir
    if (yaz) b.kv = simdi;
    depo.ayarYaz("kapi:ozet", JSON.stringify(oz));
    return { durum: 200, cevap: null, kv: yaz ? { ...oz, anahtar: { yenilendi: kayitli ? kayitli.zaman : null } } : null };
  }
  if (!oz.ilkIstek) { oz.ilkIstek = simdi; kvYaz = true; }
  oz.sonIstek = simdi;
  const say = (durum, neden) => depo.sql.exec(
    "INSERT INTO kapi_sayac (gun, yol, durum, neden, n, ilk, son) VALUES (?, ?, ?, ?, 1, ?, ?) ON CONFLICT (gun, yol, durum, neden) DO UPDATE SET n = n + 1, son = excluded.son",
    istGun(simdi), yol, durum, neden, simdi, simdi);
  const bitir = (durum, cevap, ek = {}) => {
    if (!kvYaz && simdi - (oz.kvSon || 0) >= KV_ARA_SN) kvYaz = true;
    if (kvYaz) oz.kvSon = simdi;
    depo.ayarYaz("kapi:ozet", JSON.stringify(oz));
    return { durum, cevap, ...ek, kv: kvYaz ? { ...oz, anahtar: kayitliSon() } : null };
  };
  const eskiBitis = () => (oz.kabul && oz.kabul.ilk ? oz.kabul.ilk + ESKI_ANAHTAR_STOK_SN : null); // süre ilk kabul edilen gönderimle başlar
  const kayitliSon = () => { const k = anahtarOku(depo); return k ? { yenilendi: k.zaman } : { yenilendi: null, eskiAnahtarStokBitis: eskiBitis() }; };
  const red = (durum, neden) => {
    say(durum, neden);
    const ad = neden.replace(/\s*\([^)]*\)\s*$/, ""), r = (oz.red = oz.red || {});
    if (!r[ad] && Object.keys(r).length >= 24) delete r[Object.keys(r).sort((p, q) => (r[p].son || 0) - (r[q].son || 0))[0]];
    const x = (r[ad] = r[ad] || { ilk: simdi, n: 0 });
    if (!x.n || simdi - (x.kv || 0) >= 3600) { x.kv = simdi; kvYaz = true; } // yeni bir ret sebebi (ya da saatte bir) ortak kayda yazılır
    x.n += 1; x.son = simdi; x.yol = yol;
    oz.sonRed = { zaman: simdi, neden, yol };
    return bitir(durum, { ok: false, neden });
  };
  if (!KAPI_YOLLARI.includes(yol)) return red(404, "yol yok");
  if (magaza !== KAPI_MAGAZA) return red(403, magaza === "BLACKROSE" ? "Black Rose kapalı" : "başka mağaza");
  const yeniUydu = Boolean(kayitli && g.ozet && String(g.ozet) === kayitli.ozet), eskiUydu = g.eskiUydu === true;
  if (!yeniUydu && !eskiUydu) return red(401, "anahtar yanlış");
  if (PARA_YOLLARI.includes(yol)) return red(410, "para kayıtları kapalı");
  if (yol === ANAHTAR_YOLU) {
    const yeni = String((g.govde && g.govde.ozet) || "").toLowerCase();
    if (!/^[0-9a-f]{64}$/.test(yeni)) return red(400, "anahtar özeti okunamadı");
    if (!kayitli) {
      depo.ayarYaz("kapi:anahtar", JSON.stringify({ ozet: yeni, zaman: simdi, ulke: String(g.ulke || "").slice(0, 4) }));
      say(200, "yeni anahtar kuruldu"); oz.anahtarZaman = simdi; kvYaz = true;
      return bitir(200, { ok: true, yenilendi: true });
    }
    if (kayitli.ozet === yeni) { say(200, "anahtar zaten kurulu"); return bitir(200, { ok: true, yenilendi: false }); }
    return red(409, "ikinci anahtar denemesi");
  }
  if (!yeniUydu && kayitli) return red(401, "eski anahtar (yenisi kurulu)");
  if (yol === SURUM_YOLU || yol === DOSYA_YOLU) {
    const s = String((g.govde && g.govde.surum) || "");
    if (yol === SURUM_YOLU && /^\d{6,12}$/.test(s) && oz.kopruSurum !== s) { oz.kopruSurum = s; oz.kopruSurumZaman = simdi; kvYaz = true; }
    say(200, yol === SURUM_YOLU ? "sürüm soruldu" : "dosya indirildi");
    return bitir(200, null, { gec: true });
  }
  // ---- stok ----
  if (!yeniUydu && eskiBitis() && simdi > eskiBitis()) return red(401, "eski anahtarın süresi doldu");
  const d = govdeDenetimi(g.govde);
  if (d.hata) return red(422, d.hata);
  const mevcut = depo.tek("SELECT COUNT(*) AS n FROM urun WHERE magaza = ?", magaza).n;
  const yok = d.urunler.filter((u) => u.yok).length;
  if (yok > Math.max(30, Math.floor(mevcut * 0.15))) return red(422, "çok fazla kart siliniyor (veri boş ya da yarım olabilir)");
  // Stoğu olan modellerin neredeyse tamamı TEK gönderimde sıfıra düşüyorsa veri bozuk olabilir: yazılmaz, Patron'a sorulur.
  const stoktaki = depo.tek("SELECT COUNT(*) AS n FROM urun WHERE magaza = ? AND adet > 0", magaza).n;
  const biten = d.urunler.filter((u) => (u.yok || !(u.adet > 0)) && Number((depo.tek("SELECT adet FROM urun WHERE magaza = ? AND kod = ?", magaza, u.kod) || {}).adet) > 0).length;
  if (stoktaki >= 40 && biten >= stoktaki * 0.9) return red(422, "stoğun neredeyse tamamı sıfıra düşüyor (veri bozuk olabilir)");
  yedekAl(depo, magaza, YEDEK_ETIKET, simdi); // ilk yazımdan önce (bir kez)
  const s = kopruYaz(depo, magaza, d.urunler, simdi);
  say(200, d.urunler.length ? "stok yazıldı" : "değişiklik yok (köprü çalışıyor)");
  const kb = (oz.kabul = oz.kabul || { n: 0 });
  if (!kb.ilk) { kb.ilk = simdi; kvYaz = true; }
  kb.son = simdi; kb.n += 1; kb.anahtar = yeniUydu ? "yeni" : "eski";
  if (d.urunler.length) { kb.sonDegisim = simdi; kb.sonSatir = d.urunler.length; if (!kb.ilkDegisim) { kb.ilkDegisim = simdi; kvYaz = true; } }
  if (d.alanlar && oz.stokAlanlari !== d.alanlar) { oz.stokAlanlari = d.alanlar; kvYaz = true; }
  if (!oz.firmaIlk && d.urunler.some((u) => u.ozel)) { oz.firmaIlk = simdi; kvYaz = true; } // özel alanlı ilk gönderim: hemen ortak kayda
  return bitir(200, { ok: true, yazilan: s.yazilan });
}

// ---- giriş dosyası tarafı (Kemal'in bulut adresi) ----
function gizliEsit(a, b) {
  const x = String(a || ""), y = String(b || "");
  if (!x || !y || x.length !== y.length) return false;
  let f = 0;
  for (let i = 0; i < x.length; i++) f |= x.charCodeAt(i) ^ y.charCodeAt(i);
  return f === 0;
}
const depoIste = async (env, yol, g) => (await env.STOK.get(env.STOK.idFromName("stok"), { locationHint: "enam" }).fetch(`https://stok${yol}`, { method: "POST", body: JSON.stringify(g) })).json();
export const kapiYoluMu = (istek) => { try { const y = new URL(istek.url).pathname; return y === STOK_YOLU || y.startsWith(`${STOK_YOLU}/`); } catch { return false; } };

// Dışarıdan gelen köprü isteği. Kapının yolu değilse 404 (depoya hiç gidilmez). Anahtar hiçbir kayda yazılmaz.
export async function kopruKapisi(istek, env, simdi = Math.floor(Date.now() / 1000)) {
  const yol = new URL(istek.url).pathname;
  if (istek.method === "GET" && yol === STOK_YOLU && env.STOK) {
    // Tarayıcı denemesi (Patron, 29 Aralık 2026: "Chrome'da açılacak adres ve ne görmesi gerektiği"): düz yazı, veri yok, anahtar yok.
    const b = await depoIste(env, "/kapi", { bakis: true, simdi, ulke: (istek.cf && istek.cf.country) || "" }).catch(() => null);
    if (b && b.kv && env.KAYIT) { try { await env.KAYIT.put(KAPI_KV, JSON.stringify(b.kv)); } catch { /* sonraki denemede yazılır */ } }
    return new Response(KAPI_ACIK_YAZISI, { status: 200, headers: { "content-type": "text/plain; charset=utf-8", "cache-control": "no-store" } });
  }
  if (istek.method !== "POST" || !KAPI_YOLLARI.includes(yol) || !env.STOK) return new Response("kapalı", { status: 404 });
  if (Number(istek.headers.get("content-length") || 0) > GOVDE_EN_FAZLA) return new Response("çok büyük", { status: 413 });
  const magaza = String(istek.headers.get("X-Magaza") || "").toUpperCase().slice(0, 24);
  const anahtar = String(istek.headers.get("Authorization") || "").replace(/^Bearer\s+/i, "");
  let govde = null;
  try { const metin = await istek.text(); if (metin.length <= GOVDE_EN_FAZLA) govde = JSON.parse(metin); } catch { govde = null; }
  const para = PARA_YOLLARI.includes(yol); // para kayıtlarının içeriği depoya hiç gönderilmez
  const r = await depoIste(env, "/kapi", {
    yol, magaza, simdi, ulke: (istek.cf && istek.cf.country) || "",
    eskiUydu: magaza === KAPI_MAGAZA && gizliEsit(anahtar, env[`KOPRU_${KAPI_MAGAZA}`]),
    ozet: anahtar && anahtar.length <= 200 ? sha256(anahtar) : "", govde: para ? null : govde,
  });
  if (r.kv && env.KAYIT) { try { await env.KAYIT.put(KAPI_KV, JSON.stringify(r.kv)); } catch { /* özet bir sonraki istekte yazılır */ } }
  if (r.gec) { // köprünün kendini güncellemesi: yayındaki sürüm ve dosyalar ortak kayıttan
    const liste = (await env.KAYIT.get("kopru:surum", "json").catch(() => null)) || { surum: "0", dosyalar: {} };
    if (yol === SURUM_YOLU) return Response.json(liste);
    const ad = String((govde && govde.ad) || "");
    if (!Object.prototype.hasOwnProperty.call(liste.dosyalar || {}, ad)) return new Response("yok", { status: 404 });
    const b64 = await env.KAYIT.get(`kopru:dosya:${ad}`);
    return b64 ? Response.json({ ad, b64 }) : new Response("yok", { status: 404 });
  }
  return Response.json(r.cevap, { status: r.durum });
}

// Kapı açılmadan önce: 18.12 kaydının yedeği depoda alınır ve fiyatsız kopyası ortak kayda yazılır (bir kez). Kemal'in turu çağırır.
export async function kopruYedegi(env, simdi = Math.floor(Date.now() / 1000)) {
  try {
    if (!env.STOK || !env.KAYIT || (await env.KAYIT.get(YEDEK_KV))) return null;
    const r = await depoIste(env, "/magaza-yedek", { magaza: KAPI_MAGAZA, etiket: YEDEK_ETIKET, simdi });
    if (!r || !Array.isArray(r.urunler)) return null;
    await env.KAYIT.put(YEDEK_KV, JSON.stringify(r));
    return { kart: r.urunler.length };
  } catch { return null; }
}
