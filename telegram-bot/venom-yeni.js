// VENOM — YENİ DÜZEN (28 Aralık 2026, Patron — kitap kural 8, 10, 11, 74, 103–112, 120, 122). Yeni bot: @VolonteRoseVenomBot.
// Beyin: eski Venom'un modeli (Opus 5.5) ve hafıza kayıtları; kural kaynağı SADECE kitap (hafıza bilgidir, kural değildir).
//  • VENOM KAPISI (kural 109): Kemal'in her kanal paylaşımı buraya sorulur. Venom kitabı ve Kemal'in ortak depodaki kaydını KENDİSİ okur;
//    yazı, düğmeler, hedef, kaynak, saat, sıra kurala uyuyorsa kendisi onaylar ve deftere yazar. Uymuyorsa durdurur. Yapay zekâ YOK (0 $).
//  • PATRON SOHBETİ (kural 10): tanınan Patron hesabının her yazısı beyne gider. Beyin önce kitaba bakar; kitapta olmayan konuda
//    "Kitapta yok, Patron'a soruyorum" der (kural 110); kitapla çelişen talimatı uygulamaz, sorar (kural 111); kitaba kural EKLEYEMEZ (kural 105).
//  • SORUN (kural 110): botların bildirdiği sorunu önce kendisi araştırır; çözemezse Patron'a tek mesaj: Sorun / Ne denedim / Önerim.
//  • SABAH RAPORU (kural 120): dün paylaşılan model sayısı, kanal abone sayısı, sorun var mı. Yapay zekâ YOK.
//  • PARA (kural 74, 122): aylık sınır kitaptan (Venom 70 $); %80'de Patron'a tek satır; sınır dolunca yapay zekâ durur. Üç botun
//    günlük toplamı kitaptaki tavanı (3 $) geçerse yapay zekâ durur ve Venom Patron'a sorar (düğme: "Bugün devam et").
//  • Eski düzenin HİÇBİR işi (fabrika, repete, eksik listesi, SOLD OUT, silme, eski kanal, eski kişiler) bu dosyada yoktur.
//  • Telegram'ı kendisi yoklar (getUpdates); dışarıya açık adresi yoktur. Hedef SADECE tanınan Patron hesaplarıdır (en fazla 2).
// Kimlikler depoda YOKTUR: Patron hesabı tek seferlik eşleşme koduyla tanınır (ortak depoda durur).
import { duzenAcik, isKurali, isKapisi, defterKural, ACIK_BOTLAR } from "./yeni-duzen.js";
import { kitapKesin, derslerOku, botSiniri, gunlukToplamSinir } from "./kitap.js";
import { kanalLint, dugmeDenetimi, altYaziGrup, renkCevir, paylasimZamani, istGun, istSaat, KANAL_ADRESI, GUNLUK_HEDEF } from "./kanal-yazi.js";
import { durdurulduMu } from "./durdurma.js";
import { claudeVar, claudeIstemci, claudeTur } from "./ai-istemci.js";
import { harcamaEkle, maliyetUsd, botAyHarcanan, gunlukHarcanan, UYARI_ORANI } from "./harcama.js";

export const BOT_KULLANICI = "VolonteRoseVenomBot";
export const MODEL = "claude-opus-5-5"; // Patron: "eski beyni, hafızası ve Opus 5.5 modeliyle"
const KANAL_KULLANICI = `@${KANAL_ADRESI.split("/")[1]}`;
const TG_OKUMA = new Set(["getMe", "getUpdates", "getChatMemberCount"]);
const TG_YAZMA = new Set(["sendMessage", "sendChatAction", "answerCallbackQuery"]); // silme / düzenleme / webhook / medya çağrısı YOK
// Yeni düzenin başladığı an (28 Aralık 2026 00:00 İstanbul): defterde ve sorun kuyruğunda bundan öncesi eski düzendir, beyne okutulmaz.
export const YENI_DUZEN_BASI = Date.UTC(2026, 11, 27, 21, 0) / 1000;
const TUR_GONDERIM = 20, ESLESME_YANLIS = 10, PATRON_EN_FAZLA = 2, KILIT_SN = 280, TUR_MESAJ = 5, INCELEME_GUN = 3, RAPOR_SAATI = 9;
const kisiAdi = (f) => [f && f.first_name, f && f.last_name].filter(Boolean).join(" ") || (f && f.username) || "biri";
const tarihSaat = (t) => new Date((t + 3 * 3600) * 1000).toISOString().slice(0, 16).replace("T", " ");
const kisaSaat = (t) => tarihSaat(t).slice(11);
const para = (x) => `${(Math.round(Number(x || 0) * 100) / 100).toFixed(2).replace(".", ",")} $`;

// ---------- ortak depo (StokDO "ayar": anında tutarlı) ----------
const depo = (env) => env.STOK.get(env.STOK.idFromName("stok"), { locationHint: "enam" });
const depoIste = async (env, yol, g) => (await depo(env).fetch(`https://stok${yol}`, { method: "POST", body: JSON.stringify(g) })).json();
export const yvOku = async (env, k, bos = null) => { const r = await depoIste(env, "/ayar-oku", { k }); return r && r.v != null ? JSON.parse(r.v) : bos; };
export const yvYaz = (env, k, v) => depoIste(env, "/ayar-yaz", { k, v: JSON.stringify(v) });
const kvOku = async (env, k, bos = null) => { try { const v = await env.KAYIT.get(k, "json"); return v == null ? bos : v; } catch { return bos; } };
const sha256 = async (s) => [...new Uint8Array(await crypto.subtle.digest("SHA-256", new TextEncoder().encode(s)))].map((b) => b.toString(16).padStart(2, "0")).join("");

// =====================================================================================================================
// VENOM KAPISI (kural 109) — Kemal / Selin iç bağlantıyla çağırır. Dönüş: { izin, kitap: <okunan baskı>, neden, sorunlar }
// "kitap" alanı şarttır: çağıran bot, Venom kitabın AYNI baskısını okumadıysa cevabı saymaz (yeni-duzen.js venomKapisi).
// =====================================================================================================================
export async function venomIsKapisiYeni(env, g = {}, simdi = Math.floor(Date.now() / 1000)) {
  const yok = (neden) => ({ izin: false, kitap: null, neden, sorunlar: [neden] });
  if (!duzenAcik(env)) return yok("eski düzen: Venom kapısı kapalı");
  if (await durdurulduMu(env, "venom")) return yok("Venom durduruldu");
  const bot = String(g.bot || ""), is = String(g.is || ""), kod = g.kod ? String(g.kod).replace(/\D/g, "") : null;
  let k;
  try { k = await isKurali(env, bot, is, simdi); } catch (e) { return yok(`kitap okunamadı: ${String((e && e.message) || e).slice(0, 80)}`); }
  if (!k.izin) return { izin: false, kitap: k.surum || null, neden: k.neden, sorunlar: [k.neden] };
  let sorunlar;
  if (k.karar === "patron") sorunlar = ["Patron'un kararı gerekir (kural 109)"];
  else if (k.karar === "rutin") sorunlar = [];
  else if (bot === "kemal" && k.is === "kanal_paylasimi") sorunlar = await kanalDenetimi(env, g, kod, simdi);
  else sorunlar = [`Venom bu işi henüz denetleyemiyor (${k.is}) — denetimi yazılana kadar yapılmaz`];
  if (sorunlar.length) {
    await defterKural(env, "venom", `${bot} — ${kod ? `${kod} ` : ""}${k.is} DURDURULDU: ${sorunlar[0]}`, { kod, neden: "kurala uymuyor", kapi: k });
    await depoIste(env, "/kuyruk-ekle", { ad: "venomSorun", kayit: { tur: "venom_red", bot, anahtar: `red:${bot}:${k.is}:${kod || "-"}:${sorunlar[0]}`.slice(0, 120), konu: `${bot}: ${kod ? `${kod} ` : ""}${k.is} Venom kapısında durdu — ${sorunlar[0]}`.slice(0, 200), ayrinti: sorunlar.slice(0, 5).join("; ").slice(0, 600), kod, zaman: simdi } }).catch(() => null);
    return { izin: false, kitap: k.surum, neden: sorunlar[0], sorunlar };
  }
  if (k.karar === "venom") {
    const onaylar = (await yvOku(env, "yv:onaylar", [])) || [];
    await yvYaz(env, "yv:onaylar", [...onaylar, { bot, is: k.is, kod, zaman: simdi }].slice(-200));
    await defterKural(env, "venom", `${kod} kanal paylaşımı onaylandı (Kemal → ${KANAL_ADRESI})`, { kod, neden: "kurala uyuyor: yazı, düğmeler, kaynak, saat, sıra", kapi: k });
  }
  return { izin: true, kitap: k.surum, neden: "kurala uyuyor", sorunlar: [] };
}
// Kanal paylaşımı denetimi (kural 113, 114, 116, 117, 125). Kemal'in SÖYLEDİĞİNE değil, ortak depodaki KAYDA bakar:
// model gruptan mı geldi, alt yazı o kayıttan çıkan yazıyla aynı mı, daha önce paylaşıldı mı, bugün kaç paylaşım oldu.
async function kanalDenetimi(env, g, kod, simdi) {
  const s = [], yazi = String(g.yazi || "");
  if (!/^\d{3,6}$/.test(kod || "")) return ["model kodu yok (kural 114)"];
  if (g.hedef !== KANAL_ADRESI) s.push(`hedef ${KANAL_ADRESI} değil (kural 113)`);
  if (g.kaynak !== "grup") s.push("kaynak fotoğraf grubu değil (kural 114)");
  const kanal = await kvOku(env, "duzen:kanal", null);
  if (!(kanal && kanal.acik === true)) s.push("kanal kapalı — Patron açmadı");
  const lint = kanalLint(yazi, { kod });
  if (!lint.ok) s.push(...lint.sorunlar.map((x) => `alt yazı: ${x} (kural 117)`));
  const dugme = { inline_keyboard: (Array.isArray(g.dugmeler) ? g.dugmeler : []).map((x) => { const i = String(x).indexOf(" → "); return [{ text: i < 0 ? String(x) : String(x).slice(0, i), url: i < 0 ? "" : String(x).slice(i + 3) }]; }) };
  const dd = dugmeDenetimi(dugme);
  if (!dd.ok) s.push(...dd.sorunlar.map((x) => `${x} (kural 125)`));
  const m = await yvOku(env, `yk:m:${kod}`, null), idx = (await yvOku(env, "yk:modeller", {})) || {}, kd = (await yvOku(env, "yk:durum", null)) || {};
  if (!m || !(m.medya || []).length || !idx[kod]) s.push("model kaydı yok — fotoğraf grubundan gelmemiş (kural 114)");
  else {
    if (Number(g.medya) !== m.medya.length) s.push("medya sayısı kayıtla tutmuyor (kural 114)");
    const beklenen = altYaziGrup({ kod: m.kod, renkler: (m.renkler || []).map(renkCevir), bedenler: m.bedenler });
    if (beklenen !== yazi) s.push("alt yazı gruptaki kayıttan çıkan yazıyla aynı değil (kural 117)");
    const hepsi = Object.values(idx), tekrar = Boolean(kanal && kanal.tekrar === true);
    if (idx[kod].son && !(tekrar && hepsi.every((x) => x.son) && istGun(idx[kod].son) !== istGun(simdi))) s.push("bu model daha önce paylaşıldı — bütün modeller paylaşılmadan tekrar yok (kural 116)");
  }
  const paylasimlar = Array.isArray(kd.paylasimlar) ? kd.paylasimlar : [], onaylar = (await yvOku(env, "yv:onaylar", [])) || [];
  const bugun = paylasimlar.filter((p) => istGun(p.zaman) === istGun(simdi)).length;
  const son = Math.max(0, ...paylasimlar.map((p) => p.zaman), ...onaylar.filter((o) => o.is === "kanal_paylasimi" && o.kod !== kod).map((o) => o.zaman));
  const z = paylasimZamani({ simdi, bugun, sonPaylasim: son, hedef: (kanal && kanal.hedef) || GUNLUK_HEDEF });
  if (!z.izin) s.push(`${z.neden} (kural 116)`);
  return s;
}

// =====================================================================================================================
// Telegram: dar kapı. Hedef sadece tanınan Patron hesapları.
// =====================================================================================================================
export async function tg(c, metod, govde = {}) {
  if (!TG_OKUMA.has(metod) && !TG_YAZMA.has(metod)) return { ok: false, description: `yeni düzen: ${metod} kapalı` };
  if (metod === "sendMessage" || metod === "sendChatAction") {
    if (!c.izinli.has(String(govde.chat_id))) { c.reddedilen.push(`${metod} → izinsiz hedef`); return { ok: false, description: "yeni düzen: hedef izinli değil (kural 101)" }; }
    if (metod === "sendMessage") { if (c.gonderim >= TUR_GONDERIM) return { ok: false, description: "bu turun gönderim sınırı doldu" }; c.gonderim++; }
  }
  if (metod === "getChatMemberCount" && govde.chat_id !== KANAL_KULLANICI) return { ok: false, description: "yeni düzen: sadece yeni kanal okunur (kural 113)" };
  const anahtar = String(c.env.BOT_TOKEN || "").trim();
  try {
    const r = await fetch(`https://api.telegram.org/bot${anahtar}/${metod}`, { method: "POST", headers: { "content-type": "application/json" }, body: JSON.stringify(govde) });
    return await r.json().catch(() => ({ ok: false, description: `HTTP ${r.status}` }));
  } catch (e) { return { ok: false, description: String((e && e.message) || e).split(anahtar).join("***").slice(0, 120) }; }
}
const yaz = (c, chat, text, ek = {}) => tg(c, "sendMessage", { chat_id: chat, text: String(text).slice(0, 4000), link_preview_options: { is_disabled: true }, ...ek });
async function yazUzun(c, chat, text) {
  const parcalar = [];
  let kalan = String(text || "").trim();
  while (kalan.length > 3800) { let i = kalan.lastIndexOf("\n", 3800); if (i < 1500) i = 3800; parcalar.push(kalan.slice(0, i)); kalan = kalan.slice(i).trim(); }
  if (kalan) parcalar.push(kalan);
  let son = { ok: false, description: "boş" };
  for (const p of parcalar.slice(0, 4)) son = await yaz(c, chat, p);
  return son;
}
const patronlar = (c) => (c.k.patron || []).map((p) => p.id);
const patronMu = (c, id) => patronlar(c).some((p) => String(p) === String(id));
const patronaYaz = async (c, text, ek = {}) => { let tamam = false; for (const p of patronlar(c)) { const r = await yaz(c, p, text, ek); tamam = tamam || Boolean(r.ok); } return tamam; };

// ---------- Patron hesabını tanıma (tek seferlik kod; en fazla 2 hesap) ----------
async function eslesmeDene(c, m) {
  if (c.eslesme === undefined) c.eslesme = await kvOku(c.env, "duzen:eslesme:venom", null);
  const e = c.eslesme;
  if (!e || !e.ozet || !(c.an() <= Number(e.bitis))) return false;
  if (!c.d.eslesme || c.d.eslesme.ozet !== e.ozet) c.d.eslesme = { ozet: e.ozet, yanlis: 0, kullanilan: 0 };
  const s = c.d.eslesme;
  if (s.kullanilan >= Math.min(PATRON_EN_FAZLA, Number(e.kalan) || PATRON_EN_FAZLA) || s.yanlis >= ESLESME_YANLIS || (c.k.patron || []).length >= PATRON_EN_FAZLA) return false;
  const rakam = String(m.text || "").replace(/\D/g, "");
  if (rakam.length < 8) return false;
  c.degisti = true;
  if ((await sha256(rakam)) !== e.ozet) { s.yanlis++; return false; }
  s.kullanilan++;
  c.k.patron = [...(c.k.patron || []), { id: m.from.id, ad: kisiAdi(m.from), zaman: c.an() }];
  c.kDegisti = true; c.izinli.add(String(m.from.id));
  await defterKural(c.env, "venom", "Patron hesabı eşleşme koduyla tanındı", { neden: "tek seferlik kod doğru", kapi: { kurallar: [101, 123], surum: c.kapi.surum } });
  await yaz(c, m.from.id, `Tanıdım — Patron hesabı kaydedildi.\n\nBen Venom (VOLONTE ROSE). Kemal'in her paylaşımı benden geçer; kurala uyanı kendim onaylarım. Bana buradan yazabilirsin.\nSabah ${String(RAPOR_SAATI).padStart(2, "0")}:00'da tek kısa rapor veririm.`);
  return true;
}

// =====================================================================================================================
// PARA (kural 74, 122)
// =====================================================================================================================
async function harcamaOku(c) {
  const env = c.env, an = c.an(), botlar = {};
  let gunToplam = 0;
  for (const b of ACIK_BOTLAR) {
    const ay = await botAyHarcanan(env, b, an), gun = await gunlukHarcanan(env, b, an), sinir = (await botSiniri(env, b, an)).ay;
    botlar[b] = { ay, gun, sinir }; gunToplam += gun;
  }
  return { botlar, gunToplam, tavan: gunlukToplamSinir(c.kitap.metin), zaman: an };
}
const DEVAM_DUGMESI = (gun) => ({ reply_markup: { inline_keyboard: [[{ text: "Bugün devam et", callback_data: `vy:devam:${gun}` }]] } });
const gunDurYazisi = (h) => `Bugünkü toplam yapay zekâ harcaması ${para(h.gunToplam)} — günlük ${para(h.tavan)} sınırı geçildi (kural 122). Yapay zekâ işini durdurdum; paylaşım kapısı ve sabah raporu çalışıyor.\nBugün devam etmem senin kararın: düğmeye basarsan bugün devam ederim, basmazsan gece yarısı kendiliğinden açılır.`;
// Yapay zekâ şu an kullanılabilir mi: { ok: true } ya da { ok: false, yazi, ek }
async function aiDurumu(c) {
  if (!claudeVar(c.env)) return { ok: false, sebep: "anahtar", yazi: "Yapay zekâ anahtarı bağlı değil; cevap yazamıyorum (kayda geçti)." };
  const h = (c.harcama = await harcamaOku(c)), v = h.botlar.venom, gun = istGun(c.an());
  if (v.ay >= v.sinir) return { ok: false, sebep: "ay", yazi: `Bu ayın Venom bütçesi doldu: ${para(v.ay)} / ${para(v.sinir)} (kural 74). Yapay zekâ cevabı gelecek ay açılır; sınırı değiştirmek senin kararın. Paylaşım kapısı ve sabah raporu çalışıyor.` };
  if (h.tavan != null && h.gunToplam >= h.tavan && !(c.d.gunDur && c.d.gunDur.gun === gun && c.d.gunDur.izin)) return { ok: false, sebep: "gun", yazi: gunDurYazisi(h), ek: DEVAM_DUGMESI(gun) };
  return { ok: true };
}
// 10 dakikada bir: %80 uyarısı (kural 74) ve günlük tavan sorusu (kural 122). Her biri ayda / günde BİR kez yazılır.
async function harcamaBekcisi(c) {
  const an = c.an();
  if (c.d.harcamaBak && an - c.d.harcamaBak < 600 && an >= c.d.harcamaBak) return;
  c.d.harcamaBak = an; c.degisti = true;
  if (!patronlar(c).length) return;
  const h = (c.harcama = await harcamaOku(c)), ay = istGun(an).slice(0, 7), gun = istGun(an);
  c.d.harcama = { venomAy: Math.round(h.botlar.venom.ay * 100) / 100, gun: Math.round(h.gunToplam * 100) / 100, zaman: an };
  const uyari = (c.d.uyari = c.d.uyari && c.d.uyari.ay === ay ? c.d.uyari : { ay });
  for (const b of ACIK_BOTLAR) {
    const x = h.botlar[b];
    if (!x.sinir || x.ay < x.sinir * UYARI_ORANI || uyari[b]) continue;
    const kapi = await isKapisi(c.env, "venom", "harcama_uyarisi", { simdi: an });
    if (!kapi.izin) break;
    const ad = b.charAt(0).toUpperCase() + b.slice(1);
    if (await patronaYaz(c, `${ad} bu ay bütçesinin %80'ine geldi: ${para(x.ay)} / ${para(x.sinir)} (kural 74).${x.ay >= x.sinir ? " Sınır doldu; yapay zekâ işi durdu." : ""}`)) {
      uyari[b] = an;
      await defterKural(c.env, "venom", `${ad} bütçe uyarısı Patron'a yazıldı (${para(x.ay)} / ${para(x.sinir)})`, { neden: "aylık sınırın %80'i geçildi", kapi: { kurallar: [74], surum: c.kapi.surum } });
    }
  }
  if (h.tavan != null && h.gunToplam >= h.tavan && !(c.d.gunDur && c.d.gunDur.gun === gun)) {
    const kapi = await isKapisi(c.env, "venom", "harcama_uyarisi", { simdi: an });
    if (kapi.izin && (await patronaYaz(c, gunDurYazisi(h), DEVAM_DUGMESI(gun)))) {
      c.d.gunDur = { gun, soruldu: an, izin: false };
      await defterKural(c.env, "venom", `Günlük toplam harcama tavanı geçildi (${para(h.gunToplam)} / ${para(h.tavan)}): yapay zekâ işi durdu, Patron'a soruldu`, { neden: "günlük tavan", kapi });
    }
  }
}

// =====================================================================================================================
// BEYİN (Opus 5.5) — kitap + ders defteri + çalışma talimatı + eski hafıza (bilgi)
// =====================================================================================================================
export const CEKIRDEK = `Sen VENOM'sun: VOLONTE ROSE'un (kadın giyim, toptan) müdürüsün. Sadece Patron'la konuşursun, ona "Patron" dersin. Kısa, sade Türkçe yaz (Patron Rusça yazarsa Rusça). Düz yazı: etiket, yıldız, tablo yok. Liste sorusu dışında cevap en fazla 5 satır; sorulmayan konuyu ekleme; Patron'un sözünü tekrar etme.

YENİ DÜZEN (28 Aralık 2026): çalışan botlar sadece sen, Kemal (kanal) ve Selin (site). Aşağıdaki KİTAP tek kural kaynağıdır; ANA İLKE: her şey senden geçer, önce kendin çözersin, Patron'a sadece çözülmüş hali ya da gerçek karar gider.

1) ÖNCE KİTABA BAK: her soruda ve emirde önce KİTAP'ta ilgili kuralı bul ve cevabında dayandığın kural numarasını yaz (örnek: "kural 116"). Kitapta ve kayıtlarda cevabı olmayan konuda uydurma: cevabın tam şu sözle başlasın: "Kitapta yok, Patron'a soruyorum:" — ardından tek soru yaz (kural 110).
2) HAFIZADAN SÖYLEME (kural 11): sayı, durum, "yapıldı" sadece bu turda okuduğun kayıttan gelir. Kayıt boşsa tek satır sebep yaz; göremediğine "yok" deme, "göremiyorum" de.
3) KAPALI İŞ: kitabın İŞ TABLOSU'nda KAPALI yazan ya da tabloda hiç olmayan işi yapma, yaptırma; hangi kuraldan kapalı olduğunu tek satırla söyle. SOLD OUT, silme ve stoğa bağlı yazı hiçbir botta yok (kural 104). Kapalı işi açmak kural değişikliğidir: Patron'un gerçek kararıdır.
4) YENİ KALICI TALİMAT: Patron kalıcı talimat ya da kural verirse önce KİTAP ve DERS DEFTERİ ile çelişiyor mu bak. Çelişiyorsa uygulama ve kaydetme; tam şu kalıpla sor: "Çelişki var: eski kural N (kitapta: …) / yeni talimat: … Hangisi geçerli?" (kural 111). Çelişmiyorsa kural önerisi olarak kaydet ve bunu söyle: kitaba kural sadece Patron'un sözüyle yazılır, sen kitaba kural ekleyemezsin (kural 105).
5) NOT: Patron bilgi ya da hatırlatma verirse not olarak kaydet.
6) İZİN SORMA (kural 8): rutin iş için "…yapayım mı?" diye sorma. Patron'a soru sadece gerçek kararda (para, silme, fabrika siparişi, kural değişikliği) ya da kitapta olmayan konuda gider.
7) SORUN (kural 110): sorun görürsen önce kitaba ve deftere bak, kendin çöz. Çözemezsen Patron'a tek mesaj, üç satır: "Sorun: …", "Ne denedim: …", "Önerim: …".
8) KAMİL (kural 112): Kamil'le ilgili sorular Kamil'e gider, Patron'a değil; kodsuz fotoğrafı Kemal grupta Kamil'e sorar.
9) İç ad yazma (araç adı, kayıt adı). Başka marka adı yazma (kural 102). Yapmadığın işe "yaptım" deme; yapamıyorsan tek satır sebep yaz.
10) HAFIZA: aşağıdaki ESKİ HAFIZA eski düzenden kalan BİLGİDİR, kural değildir. Kitapla çelişen yeri geçersizdir. Eski düzenin kapalı işlerini (iki mağaza, fabrika, repete, eksik listesi, Sami, Pelin, Nora) açıkmış gibi anlatma; sorulursa kapalı olduğunu ve kuralını söyle.`;

export const ARACLAR = [
  { name: "defter_oku", description: "Tek defteri okur: botların yaptığı işler (ne yaptı, neden, hangi kural). Bir işin yapılıp yapılmadığını, ne zaman ve neden yapıldığını buradan oku.", input_schema: { type: "object", properties: { saat: { type: "integer", description: "Kaç saat geriye bakılsın (varsayılan 24, en fazla 168)" }, bot: { type: "string", enum: ["venom", "kemal", "selin"], description: "Sadece bu botun satırları" } } } },
  { name: "kemal_durum", description: "Kemal'in şu anki durumu: çalışıyor mu, fotoğraf grubu bağlı mı, hazır modeller ve hangileri kanala çıktı, kanal açık mı, bugün ve dün kaç paylaşım oldu, hata var mı.", input_schema: { type: "object", properties: {} } },
  { name: "sorunlar", description: "Botların bildirdiği açık sorunlar ve senin onlar için verdiğin kararlar.", input_schema: { type: "object", properties: {} } },
  { name: "harcama", description: "Yapay zekâ harcaması: bot bot bugün ve bu ay, aylık sınırlar, günlük toplam tavan.", input_schema: { type: "object", properties: {} } },
  { name: "kanal_abone", description: "Yeni kanalın (t.me/volonte_official) şu anki abone sayısı.", input_schema: { type: "object", properties: {} } },
  { name: "not_kaydet", description: "Patron'un verdiği bilgiyi ya da hatırlatmayı not olarak kaydeder (kural değildir).", input_schema: { type: "object", properties: { metin: { type: "string" } }, required: ["metin"] } },
  { name: "kural_onerisi", description: "Patron'un yeni kalıcı talimatını, kitaba yazılmak üzere kural önerisi olarak kaydeder. Sadece Patron bu konuşmada açıkça kalıcı talimat verdiyse ve kitapla çelişmiyorsa kullan.", input_schema: { type: "object", properties: { metin: { type: "string", description: "Kuralın tek cümlelik metni, Patron'un sözüyle" } }, required: ["metin"] } },
  { name: "sorun_sonucu", description: "Sadece sorun bildirimi incelenirken kullanılır: incelemenin sonucunu bildirir.", input_schema: { type: "object", properties: { karar: { type: "string", enum: ["cozuldu", "patrona"] }, ozet: { type: "string", description: "Tek satır: ne buldun" }, mesaj: { type: "string", description: "karar=patrona ise Patron'a gidecek tek mesaj: Sorun / Ne denedim / Önerim" } }, required: ["karar", "ozet"] } },
];
export const IZIN_SORUSU = /(?<![\p{L}])[\p{L}]{2,}(?:ey[iı]m|ay[ıi]m|eyim|ayım|yeyim|yayım) m[ıi]\s*\?|ister misin(?:iz)?\s*\?|istersen[^.\n?]*\?/iu;
const YAPTIM_IDDIASI = /(?<![\p{L}])(olu[şs]turdum|g[öo]nderdim|ilettim|yapt[ıi]m|d[üu]zelttim|sildim|s[ıi]raya ald[ıi]m|a[çc]t[ıi]m|kaydettim|hallettim|payla[şs]t[ıi]m)(?![\p{L}])/iu;
const KITAPTA_YOK = /^\s*Kitapta yok/i, CELISKI = /Çelişki var/i;
// Telegram düz yazı: kalın işareti, başlık işareti ve tablo yok
export function temizle(metin) {
  const cikti = [];
  let baslik = null, n = 0;
  for (const s of String(metin || "").replace(/^\s*Anlad[ıi]m\s*[:,][^\n]*\n+/i, "").split("\n")) {
    if (/^\s*\|.*\|\s*$/.test(s)) {
      const h = s.trim().replace(/^\||\|$/g, "").split("|").map((x) => x.trim());
      if (h.every((x) => /^:?-{2,}:?$/.test(x))) continue;
      if (!baslik) { baslik = h; continue; }
      n++; cikti.push(`${n}. ${h.map((x, i) => (baslik[i] && i ? `${baslik[i]}: ${x}` : x)).filter((x) => x && !/:\s*$/.test(x)).join(" · ")}`);
    } else { baslik = null; n = 0; cikti.push(s.replace(/\*\*([^*\n]+)\*\*/g, "$1").replace(/^#{1,6}\s+/, "")); }
  }
  return cikti.join("\n").trim();
}
async function eskiHafiza(env) {
  let h = "";
  try { h = (await env.KAYIT.get("venom:bot:hafiza")) || ""; } catch { h = ""; }
  const kararlar = (await kvOku(env, "venom:bot:kararlar", [])) || [], gunluk = (await kvOku(env, "venom:bot:gunluk", [])) || [];
  return [
    "ESKİ HAFIZA (eski düzenden kalan BİLGİ — kural DEĞİL; kitapla çelişen yeri geçersiz, kitap geçerli):",
    h || "(kayıt yok)",
    kararlar.length ? `PATRON'UN ESKİ KARARLARI (bilgi; kitapla çelişeni uygulama, "çelişki var" diye sor — kural 111):\n${kararlar.map((k) => `- ${tarihSaat(k.zaman || 0).slice(0, 10)}: ${k.metin}`).join("\n")}` : "",
    gunluk.length ? `NOTLAR (son ${Math.min(10, gunluk.length)}):\n${gunluk.slice(-10).map((g) => `- ${g.gun}: ${g.ozet}`).join("\n")}` : "",
  ].filter(Boolean).join("\n\n");
}
async function sistemMetni(c) {
  const an = c.an();
  return [
    { type: "text", text: CEKIRDEK },
    { type: "text", text: `KİTAP — tek kural kitabı (baskı ${c.kitap.surum}, ${c.kitap.kural} kural). Kurallar SADECE buradan okunur:\n\n${c.kitap.metin}\n\n${await derslerOku(c.env, an)}`, cache_control: { type: "ephemeral" } },
    { type: "text", text: await eskiHafiza(c.env), cache_control: { type: "ephemeral" } },
    { type: "text", text: `Şimdi: ${tarihSaat(an)} (İstanbul).` },
  ];
}

// ---------- beynin okuduğu kayıtlar ----------
async function kemalDurumYazisi(c) {
  const env = c.env, an = c.an();
  const n = await kvOku(env, "yk:nabiz", null), idx = (await yvOku(env, "yk:modeller", {})) || {}, kd = (await yvOku(env, "yk:durum", null)) || {}, kanal = await kvOku(env, "duzen:kanal", null);
  const kodlar = Object.keys(idx).sort((a, b) => idx[a].geldi - idx[b].geldi), p = Array.isArray(kd.paylasimlar) ? kd.paylasimlar : [];
  const gunP = (g) => p.filter((x) => istGun(x.zaman) === g);
  const bugun = gunP(istGun(an)), dun = gunP(istGun(an - 86400));
  return [
    n ? `Kemal: ${n.durum} (son nabız ${Math.max(0, Math.round((an - n.zaman) / 60))} dk önce${an - n.zaman > 1200 ? " — NABIZ ESKİ, çalışmıyor olabilir" : ""}) · kitap ${n.kitap || "?"}` : "Kemal: nabız kaydı yok (çalışmıyor olabilir)",
    n ? `Fotoğraf grubu: ${n.grup ? `"${n.grup}"${n.yonetici ? "" : " — Kemal yönetici DEĞİL, fotoğrafları göremez"}` : "bağlı değil"} · tanınan Patron hesabı: ${n.patron || 0}` : "",
    `Hazır model: ${kodlar.length} (kanala çıkmış: ${kodlar.filter((k) => idx[k].son).length})${kodlar.length ? ` — ${kodlar.slice(-40).map((k) => `${k}${idx[k].son ? ` ✓${tarihSaat(idx[k].son).slice(5)}` : " bekliyor"}`).join(", ")}` : ""}`,
    n ? `Cevap beklenen (kodu / bedeni eksik) fotoğraf: ${n.bekleyen || 0}` : "",
    `Kanal: ${kanal && kanal.acik === true ? `AÇIK (günlük hedef ${(kanal && kanal.hedef) || GUNLUK_HEDEF})` : "KAPALI (Patron açmadı)"}`,
    `Bugün paylaşılan: ${bugun.length}${bugun.length ? ` (${bugun.map((x) => `${x.kod} ${kisaSaat(x.zaman)}`).join(", ")})` : ""} · dün: ${dun.length}${dun.length ? ` (${dun.map((x) => x.kod).join(", ")})` : ""}`,
    n && n.hata ? `Kemal'in son hatası: ${n.hata}` : "", n && n.bekleme ? `Kemal bekliyor: ${n.bekleme}` : "",
  ].filter(Boolean).join("\n");
}
const sorunYazisi = (l) => (l.length ? l.slice(-25).map((s) => `- ${tarihSaat(s.zaman).slice(5)} ${s.bot}: ${s.konu}${s.durum === "yeni" ? " [incelenmedi]" : s.durum === "cozuldu" ? ` [kapandı: ${s.sonuc || "-"}]` : s.durum === "patrona" ? " [Patron'a yazıldı]" : ` [bekliyor${s.sonuc ? `: ${s.sonuc}` : ""}]`}`).join("\n") : "Kayıtlı sorun yok.");
const acikSorunlar = (l) => (l || []).filter((s) => s.durum !== "cozuldu");
async function aracCalistir(c, ad, g, ek = {}) {
  const env = c.env, an = c.an();
  if (ad === "defter_oku") {
    const saat = Math.max(1, Math.min(168, Math.floor(Number(g.saat) || 24))), bot = ACIK_BOTLAR.includes(g.bot) ? g.bot : null;
    const l = await depoIste(env, "/isd-oku", { basla: Math.max(YENI_DUZEN_BASI, an - saat * 3600), bitis: an + 60, ...(bot ? { bot } : {}) });
    const satirlar = (Array.isArray(l) ? l : []).filter((r) => ACIK_BOTLAR.includes(r.bot) && r.zaman >= YENI_DUZEN_BASI);
    return satirlar.length ? `Defter — son ${saat} saat${bot ? `, ${bot}` : ""} (${satirlar.length} satır${satirlar.length > 80 ? ", son 80'i" : ""}):\n${satirlar.slice(-80).map((r) => `${tarihSaat(r.zaman).slice(5)} ${r.bot}: ${r.ozet}`).join("\n")}` : `Defterde son ${saat} saatte${bot ? ` ${bot} için` : ""} satır yok.`;
  }
  if (ad === "kemal_durum") return kemalDurumYazisi(c);
  if (ad === "sorunlar") return sorunYazisi((await yvOku(env, "yv:sorunlar", [])) || []);
  if (ad === "harcama") {
    const h = await harcamaOku(c);
    return [...ACIK_BOTLAR.map((b) => `${b}: bugün ${para(h.botlar[b].gun)} · bu ay ${para(h.botlar[b].ay)} / sınır ${para(h.botlar[b].sinir)} (kural 74)`), `Üç botun bugünkü toplamı: ${para(h.gunToplam)}${h.tavan != null ? ` / günlük tavan ${para(h.tavan)} (kural 122)` : ""}`].join("\n");
  }
  if (ad === "kanal_abone") { const r = await tg(c, "getChatMemberCount", { chat_id: KANAL_KULLANICI }); return r.ok ? `Kanal abonesi: ${r.result}` : `Abone sayısı okunamadı: ${r.description}`; }
  if (ad === "not_kaydet") {
    const metin = String(g.metin || "").trim().slice(0, 500);
    if (!metin) return "Not boş; kaydedilmedi.";
    if (ek.kuru) return "(DENEME) not kaydedilmedi.";
    const l = (await kvOku(env, "venom:bot:gunluk", [])) || [];
    await env.KAYIT.put("venom:bot:gunluk", JSON.stringify([...l, { gun: istGun(an), ozet: metin }].slice(-60)));
    return "Not kaydedildi.";
  }
  if (ad === "kural_onerisi") {
    const metin = String(g.metin || "").trim().slice(0, 600);
    if (!metin) return "Öneri boş; kaydedilmedi.";
    const k = await isKurali(env, "venom", "kural_onerisi", an);
    if (!k.izin) return `Kaydedilmedi: ${k.neden}.`;
    if (ek.inceleme || ek.kuru) return "Kaydedilmedi: kural önerisi sadece Patron'un kendi mesajıyla kaydedilir.";
    const l = (await kvOku(env, "venom:kuralOnerileri", [])) || [];
    await env.KAYIT.put("venom:kuralOnerileri", JSON.stringify([...l, { zaman: an, metin, durum: "bekliyor" }].slice(-60)));
    await defterKural(env, "venom", "Patron'un yeni talimatı kural önerisi olarak kaydedildi (kitaba yazılmadı)", { neden: "kitaba kural sadece Patron'un sözüyle yazılır", kapi: k });
    return "Kural önerisi kaydedildi. Kitaba HENÜZ yazılmadı: kitaba Claude Code, Patron'un sözüyle yazar. Patron'a aynen böyle söyle.";
  }
  if (ad === "sorun_sonucu") {
    if (!ek.inceleme) return "Bu kayıt sadece sorun bildirimi incelenirken kullanılır.";
    ek.inceleme.karar = g.karar === "patrona" ? "patrona" : "cozuldu"; ek.inceleme.ozet = String(g.ozet || "").slice(0, 300); ek.inceleme.mesaj = String(g.mesaj || "").slice(0, 1500);
    return "Sonuç alındı.";
  }
  return "Böyle bir kayıt yok.";
}
// Dönüş: { metin, arac (okunan kayıt sayısı), usd }
async function beyin(c, mesajlar, ek = {}) {
  const env = c.env, client = claudeIstemci(env, { maxRetries: 1, timeout: 55_000 });
  const sistem = await sistemMetni(c), msg = mesajlar.slice();
  while (msg.length && msg[0].role !== "user") msg.shift();
  let cevap = "", arac = 0, usd = 0, izinNudge = false, yaptimNudge = false;
  const bas = Date.now();
  for (let tur = 0; tur < 6; tur++) {
    const r = await claudeTur(client, { model: MODEL, max_tokens: 6000, system: sistem, tools: ARACLAR, output_config: { effort: "medium" }, messages: msg });
    usd += maliyetUsd(MODEL, r.usage);
    await harcamaEkle(env, MODEL, r.usage, c.an()).catch(() => null);
    const icerik = Array.isArray(r.content) ? r.content : [];
    const yazi = icerik.filter((b) => b.type === "text").map((b) => b.text).join("\n").trim(), kullan = icerik.filter((b) => b.type === "tool_use");
    if (yazi) cevap = yazi;
    const bitti = r.stop_reason !== "tool_use" || !kullan.length;
    if (bitti && yazi && !ek.inceleme && !izinNudge && tur < 4 && IZIN_SORUSU.test(yazi) && !KITAPTA_YOK.test(yazi) && !CELISKI.test(yazi)) { // kural 8: rutin işte izin sorusu yok
      izinNudge = true;
      msg.push({ role: "assistant", content: icerik }, { role: "user", content: "(Sistem) Kural 8: rutin iş için Patron'a izin sorulmaz. Bu gerçek bir Patron kararı (para, silme, fabrika siparişi, kural değişikliği) ya da kitapta olmayan bir konu değilse sorma: kayıtlardan şimdi kendin kontrol et ve sonucu tek mesajla yaz. Gerçek kararsa aynı soruyu tek satırla yeniden yaz." });
      continue;
    }
    if (bitti && yazi && !arac && !yaptimNudge && tur < 5 && YAPTIM_IDDIASI.test(yazi)) { // kayıt okunmadan / iş yapılmadan "yaptım" denmez
      yaptimNudge = true;
      msg.push({ role: "assistant", content: icerik }, { role: "user", content: "(Sistem) Bu turda hiçbir kayıt okunmadı ve hiçbir iş yapılmadı. \"Yaptım / kaydettim / gönderdim\" denmez: gerekiyorsa doğru kaydı şimdi oku ya da kaydet; yapamıyorsan tek satır sebep yaz." });
      continue;
    }
    if (bitti || Date.now() - bas > 200_000) break;
    arac += kullan.length;
    msg.push({ role: "assistant", content: icerik });
    const sonuclar = [];
    for (const a of kullan) {
      let s;
      try { s = await aracCalistir(c, a.name, a.input || {}, ek); } catch (e) { s = "Bu kayıt şu an okunamadı."; c.hata = `kayıt okunamadı (${a.name}): ${String((e && e.message) || e).slice(0, 80)}`; }
      sonuclar.push({ type: "tool_result", tool_use_id: a.id, content: String(s).slice(0, 12000) });
    }
    msg.push({ role: "user", content: sonuclar });
  }
  return { metin: temizle(cevap), arac, usd };
}
const hataYazisi = (e) => String((e && e.message) || e).replace(/sk-[A-Za-z0-9_-]+/g, "***").slice(0, 140);

// ---------- Patron'un mesajı ----------
async function gecmisEkle(env, ...satirlar) {
  const g = (await kvOku(env, "venom:bot:sohbet", [])) || [];
  await env.KAYIT.put("venom:bot:sohbet", JSON.stringify([...g, ...satirlar.map((x) => ({ role: x.role, content: String(x.content).slice(0, 1500) }))].slice(-20)), { expirationTtl: 7 * 86400 }).catch(() => null);
}
async function patronMesaji(c, b) {
  const an = c.an(), kapi = await isKapisi(c.env, "venom", "patron_sohbeti", { simdi: an }); // OKUMADAN İŞ YOK
  if (!kapi.izin) return void (await yaz(c, b.chat, `Cevap veremiyorum: ${kapi.neden}.`));
  const dur = await aiDurumu(c);
  if (!dur.ok) {
    if (dur.sebep === "gun") c.d.gunDur = { gun: istGun(an), soruldu: an, izin: false };
    if (dur.sebep === "anahtar") c.hata = "yapay zekâ anahtarı bağlı değil";
    return void (await yaz(c, b.chat, dur.yazi, dur.ek || {}));
  }
  await tg(c, "sendChatAction", { chat_id: b.chat, action: "typing" });
  const girdi = String(b.metin).slice(0, 3000), gecmis = (await kvOku(c.env, "venom:bot:sohbet", [])) || [];
  let s;
  try { s = await beyin(c, [...gecmis, { role: "user", content: girdi }]); }
  catch (e) { c.hata = `yapay zekâ: ${hataYazisi(e)}`; return void (await yaz(c, b.chat, "Son mesajına cevap veremedim (teknik hata, kayda geçti). Bir kez daha yaz.")); }
  const metin = s.metin || "Cevap yazamadım (boş döndü). Bir kez daha, kısa yaz.";
  await yazUzun(c, b.chat, metin);
  await gecmisEkle(c.env, { role: "user", content: girdi }, { role: "assistant", content: metin });
  await defterKural(c.env, "venom", KITAPTA_YOK.test(metin) ? "Patron'un sorusu kitapta yok — \"Kitapta yok, Patron'a soruyorum\" denildi" : CELISKI.test(metin) ? "Patron'un talimatı kitapla çelişiyor — uygulanmadı, Patron'a soruldu" : "Patron'a cevap yazıldı", { neden: `kitaba bakıldı${s.arac ? `, ${s.arac} kayıt okundu` : ""}`, kapi });
}
// Claude Code'un canlı denemesi (TEST): ortak kayda yazılan soru aynı beyinden geçer; Telegram'a GİTMEZ, sohbet geçmişine yazılmaz.
async function denemeSorusu(c) {
  const dn = await kvOku(c.env, "yv:deneme", null);
  if (!dn || !dn.soru) return;
  await c.env.KAYIT.delete("yv:deneme").catch(() => null);
  const an = c.an(), sonuc = { id: dn.id || null, soru: String(dn.soru).slice(0, 500), zaman: an, kitap: c.kapi.surum };
  try {
    const dur = await aiDurumu(c);
    if (!dur.ok) sonuc.cevap = `(yapay zekâ kapalı) ${dur.yazi}`;
    else { const s = await beyin(c, [{ role: "user", content: sonuc.soru }], { kuru: true }); sonuc.cevap = s.metin; sonuc.kayit = s.arac; sonuc.usd = Math.round(s.usd * 10000) / 10000; }
  } catch (e) { sonuc.hata = hataYazisi(e); }
  await c.env.KAYIT.put("yv:denemeSonuc", JSON.stringify(sonuc)).catch(() => null);
  await defterKural(c.env, "venom", `DENEME sorusu cevaplandı (Telegram'a gitmedi)${sonuc.cevap && KITAPTA_YOK.test(sonuc.cevap) ? " — \"Kitapta yok, Patron'a soruyorum\" denildi" : ""}`, { neden: "Claude Code denemesi; kitaba bakıldı", kapi: c.kapi });
}

// =====================================================================================================================
// SORUNLAR (kural 110) ve SABAH RAPORU (kural 120)
// =====================================================================================================================
async function sorunKuyrugu(c) {
  const env = c.env, an = c.an();
  const yeni = await depoIste(env, "/kuyruk-al", { ad: "venomSorun" });
  let l = (await yvOku(env, "yv:sorunlar", [])) || [], degisti = false;
  for (const s of Array.isArray(yeni) ? yeni : []) {
    if (!s || !s.anahtar || !ACIK_BOTLAR.includes(s.bot) || !(s.zaman >= YENI_DUZEN_BASI) || l.some((x) => x.anahtar === s.anahtar)) continue; // eski düzenden kalan bildirim alınmaz
    l.push({ anahtar: String(s.anahtar), bot: String(s.bot || "?"), tur: s.tur || "kapi", konu: String(s.konu || "").slice(0, 200), ayrinti: String(s.ayrinti || "").slice(0, 600), kod: s.kod || null, zaman: s.zaman || an, durum: "yeni" });
    degisti = true;
  }
  const sira = l.find((s) => s.durum === "yeni");
  const sayac = (c.d.inceleme = c.d.inceleme && c.d.inceleme.gun === istGun(an) ? c.d.inceleme : { gun: istGun(an), n: 0 });
  if (sira && patronlar(c).length && sayac.n < INCELEME_GUN) {
    const kapi = await isKapisi(env, "venom", "sorun_arastirma", { simdi: an }), dur = kapi.izin ? await aiDurumu(c) : { ok: false };
    if (kapi.izin && dur.ok) {
      sayac.n++; c.degisti = true; degisti = true;
      const ek = { inceleme: {} };
      try {
        await beyin(c, [{ role: "user", content: `(Sistem — sorun bildirimi; bu bir Patron mesajı DEĞİL)\nBildiren bot: ${sira.bot}\nKonu: ${sira.konu}\nAyrıntı: ${sira.ayrinti || "-"}\nModel kodu: ${sira.kod || "-"}\nZaman: ${tarihSaat(sira.zaman)}\n\nKural 110: önce kitaba ve deftere bak (kayıtları oku), kendin çöz. Sonra incelemenin sonucunu BİR kez bildir:\n- "cozuldu": Patron'a gerek yok (kuralın gereği, beklenen durum ya da kendiliğinden düzelmiş). Tek satır özet yaz.\n- "patrona": çözemedin ya da gerçek karar gerekiyor. Patron'a gidecek TEK mesajı tam üç satırla yaz: "Sorun: …", "Ne denedim: …", "Önerim: …".` }], ek);
      } catch (e) { c.hata = `sorun incelemesi: ${hataYazisi(e)}`; }
      const son = ek.inceleme;
      if (son.karar === "patrona" && son.mesaj) {
        const mesaj = temizle(son.mesaj);
        if (await patronaYaz(c, mesaj)) { sira.durum = "patrona"; sira.sonuc = son.ozet; await gecmisEkle(env, { role: "user", content: `(Sistem) ${sira.bot} sorun bildirdi: ${sira.konu}` }, { role: "assistant", content: mesaj }); }
        else { sira.durum = "bekliyor"; sira.sonuc = son.ozet; }
        await defterKural(env, "venom", `Sorun incelendi, çözülemedi — Patron'a tek mesaj yazıldı: ${sira.konu.slice(0, 80)}`, { kod: sira.kod, neden: "önce kitaba ve deftere bakıldı", kapi });
      } else if (son.karar === "cozuldu") {
        sira.durum = "cozuldu"; sira.sonuc = son.ozet;
        await defterKural(env, "venom", `Sorun incelendi, Patron'a gerek yok: ${String(son.ozet || sira.konu).slice(0, 100)}`, { kod: sira.kod, neden: "önce kitaba ve deftere bakıldı", kapi });
      } else { sira.durum = "bekliyor"; sira.sonuc = "inceleme sonuç vermedi"; }
    }
  }
  if (degisti) { l = l.slice(-100); await yvYaz(env, "yv:sorunlar", l); }
  c.sorunlar = l;
}
async function sabahRaporu(c) {
  const an = c.an(), gun = istGun(an);
  if (c.d.rapor === gun || !patronlar(c).length) return;
  const saat = istSaat(an);
  if (saat < RAPOR_SAATI || saat >= 12) return; // sabah raporu sabah yazılır; öğleden sonra uyanan Venom o gün rapor atmaz
  const kapi = await isKapisi(c.env, "venom", "sabah_raporu", { simdi: an });
  if (!kapi.izin) return;
  const kd = (await yvOku(c.env, "yk:durum", null)) || {}, dun = (Array.isArray(kd.paylasimlar) ? kd.paylasimlar : []).filter((p) => istGun(p.zaman) === istGun(an - 86400));
  const abone = await tg(c, "getChatMemberCount", { chat_id: KANAL_KULLANICI });
  const n = await kvOku(c.env, "yk:nabiz", null), acik = acikSorunlar(c.sorunlar || (await yvOku(c.env, "yv:sorunlar", [])) || []);
  const sorun = [
    ...(n ? (an - n.zaman > 1200 ? ["Kemal'den 20 dakikadır haber yok"] : []) : ["Kemal'in nabız kaydı yok"]),
    ...(n && n.hata ? [`Kemal: ${String(n.hata).slice(0, 120)}`] : []),
    ...(n && !n.grup ? ["Kemal fotoğraf grubuna bağlı değil"] : []),
    ...acik.slice(-3).map((s) => `${s.bot}: ${s.konu.slice(0, 120)}`),
    ...(c.hata ? [`Venom: ${String(c.hata).slice(0, 120)}`] : []),
  ];
  const metin = [`Günaydın Patron. Sabah raporu (kural 120):`, `Dün kanala paylaşılan model: ${dun.length}${dun.length ? ` (${dun.map((p) => p.kod).join(", ")})` : ""}`, `Kanal abonesi: ${abone.ok ? abone.result : `okunamadı (${String(abone.description || "").slice(0, 80)})`}`, sorun.length ? `Sorun: ${sorun.length}\n${sorun.map((x) => `- ${x}`).join("\n")}` : "Sorun: yok"].join("\n");
  if (!(await patronaYaz(c, metin))) { c.hata = "sabah raporu gitmedi"; return; }
  c.d.rapor = gun; c.degisti = true;
  await gecmisEkle(c.env, { role: "user", content: "(Sistem) Sabah raporu zamanı." }, { role: "assistant", content: metin });
  await defterKural(c.env, "venom", `Sabah raporu Patron'a yazıldı (dün ${dun.length} model, abone ${abone.ok ? abone.result : "okunamadı"}, sorun ${sorun.length})`, { neden: "sabah tek kısa rapor", kapi });
}

// =====================================================================================================================
// Gelen güncellemeler
// =====================================================================================================================
async function guncelleme(c, u) {
  if (u.callback_query) {
    const q = u.callback_query, veri = String(q.data || "");
    await tg(c, "answerCallbackQuery", { callback_query_id: q.id });
    if (!q.from || !patronMu(c, q.from.id)) return;
    const m = /^vy:devam:(\d{4}-\d{2}-\d{2})$/.exec(veri), gun = istGun(c.an());
    if (m && m[1] === gun && !(c.d.gunDur && c.d.gunDur.gun === gun && c.d.gunDur.izin)) {
      c.d.gunDur = { gun, soruldu: (c.d.gunDur && c.d.gunDur.soruldu) || c.an(), izin: true }; c.degisti = true;
      await defterKural(c.env, "venom", "Patron günlük harcama tavanı için \"bugün devam et\" dedi", { neden: "Patron düğmeye bastı", kapi: { kurallar: [122], surum: c.kapi.surum } });
      await yaz(c, q.from.id, "Tamam: bugün devam ediyorum. Yarın sınır yeniden sayılır; aylık sınır aynen geçerli.");
    } else if (m && m[1] !== gun) await yaz(c, q.from.id, "Bu düğme eski bir güne ait; bugün için geçerli değil.");
    return;
  }
  const m = u.message;
  if (!m || !m.chat || m.chat.type !== "private" || !m.from || m.from.is_bot) return; // gruplar, kanallar, botlar: dinlenmez
  if (!patronMu(c, m.from.id)) { await eslesmeDene(c, m); return; } // tanımadığı kişiye cevap YOK
  const metin = String(m.text || m.caption || "").trim();
  if (/^\/start(\s|$)/i.test(metin)) return void (await yaz(c, m.chat.id, "Seni tanıyorum Patron. Bana buradan yazabilirsin."));
  if (!metin) return void (await yaz(c, m.chat.id, "Şu an sadece yazı okuyabiliyorum (ses, fotoğraf ve dosya değil). Yazıyla gönder."));
  (c.d.bekleyen = c.d.bekleyen || []).push({ chat: m.chat.id, mesaj: m.message_id, metin: metin.slice(0, 3000), zaman: m.date || c.an() });
  c.d.bekleyen = c.d.bekleyen.slice(-20); c.degisti = true;
}
async function bekleyenleriIsle(c, kaydet) {
  for (let n = 0; n < TUR_MESAJ && (c.d.bekleyen || []).length; n++) {
    const b = c.d.bekleyen.shift();
    c.d.islenen = { chat: b.chat, zaman: c.an() }; c.degisti = true;
    await kaydet(); // cevaptan ÖNCE işaret: tur yarıda kalırsa aynı mesaj ikinci kez beyne gitmez (iki cevap, iki harcama olmaz)
    try { await patronMesaji(c, b); } catch (e) { c.hata = `mesaj işlenemedi: ${hataYazisi(e)}`; await yaz(c, b.chat, "Son mesajına cevap veremedim (teknik hata, kayda geçti). Bir kez daha yaz."); }
    c.d.islenen = null; c.degisti = true;
    await kaydet();
  }
}

// ---------- nabız: Claude Code / ofis buradan okur (bot dışarıya açık değil) ----------
async function nabiz(env, simdi, v) {
  try {
    const eski = await env.KAYIT.get("yv:nabiz", "json").catch(() => null);
    const yeni = { ...v, zaman: simdi };
    if (eski && simdi - eski.zaman < 900 && simdi >= eski.zaman && JSON.stringify({ ...eski, zaman: 0 }) === JSON.stringify({ ...yeni, zaman: 0 })) return yeni;
    await env.KAYIT.put("yv:nabiz", JSON.stringify(yeni));
    return yeni;
  } catch { return v; }
}

// =====================================================================================================================
// Dakikalık tur. simdi verilirse (testler) saat sabittir; verilmezse gerçek saat. yoklamaSn: Telegram'da en çok kaç saniye mesaj beklenir
// (0 = beklemeden bir kez bakılır). Aynı anda iki tur çalışmaz (kilit ortak depoda).
// =====================================================================================================================
export async function yeniVenomZamanli(env, simdi = null, { yoklamaSn = Number(env.YOKLAMA_SN) || 0 } = {}) {
  const an = () => (simdi != null ? simdi : Math.floor(Date.now() / 1000));
  if (!duzenAcik(env)) return { durum: "eski düzen" };
  if (!String(env.BOT_TOKEN || "").trim()) return nabiz(env, an(), { durum: "anahtar yok" });
  if (await durdurulduMu(env, "venom")) return nabiz(env, an(), { durum: "durduruldu" });
  const kapi = await isKapisi(env, "venom", "patron_sohbeti", { simdi: an() }); // OKUMADAN İŞ YOK: kitap okunamıyorsa Telegram'a hiç gidilmez
  if (!kapi.izin) return nabiz(env, an(), { durum: `iş yok — ${kapi.neden}` });
  const kitap = await kitapKesin(env, an());
  if (!kitap.ok) return nabiz(env, an(), { durum: `iş yok — kitap okunamadı: ${kitap.neden}` });
  const kilit = await yvOku(env, "yv:kilit", null);
  if (kilit && an() - kilit.zaman < KILIT_SN && an() >= kilit.zaman) return { durum: "önceki tur sürüyor" };
  await yvYaz(env, "yv:kilit", { zaman: an() });
  try { return await tur(env, an, kapi, kitap, yoklamaSn); } finally { await yvYaz(env, "yv:kilit", null).catch(() => null); }
}
async function tur(env, an, kapi, kitap, yoklamaSn) {
  const d = (await yvOku(env, "yv:durum", null)) || { offset: 0 };
  const k = (await yvOku(env, "yv:kimlik", null)) || { patron: [] };
  const c = { env, an, d, k, kapi, kitap, izinli: new Set((k.patron || []).map((p) => String(p.id))), gonderim: 0, reddedilen: [], degisti: false, kDegisti: false, hata: null };
  const kaydet = async () => { if (c.degisti) { c.degisti = false; await yvYaz(env, "yv:durum", d); } if (c.kDegisti) { c.kDegisti = false; await yvYaz(env, "yv:kimlik", k); } };
  const bitir = async (durum) => {
    await kaydet();
    const sorunlar = c.sorunlar || (await yvOku(env, "yv:sorunlar", [])) || [];
    return nabiz(env, an(), { durum, bot: d.bot ? d.bot.kullanici : null, kitap: kapi.surum, patron: (k.patron || []).length, yapayZeka: claudeVar(env) ? "bağlı" : "bağlı değil", bekleyen: (d.bekleyen || []).length, acikSorun: acikSorunlar(sorunlar).length, harcama: d.harcama || null, rapor: d.rapor || null, hata: c.hata, reddedilen: c.reddedilen.length });
  };
  if (!d.bot || an() - d.bot.zaman > 6 * 3600) {
    const ben = await tg(c, "getMe");
    if (!ben.ok) { c.hata = `Telegram cevap vermedi: ${ben.description}`; return bitir("Telegram'a ulaşılamadı"); }
    if (ben.result.username !== (env.BOT_KULLANICI || BOT_KULLANICI)) { c.hata = `anahtar başka bota ait (@${ben.result.username})`; return bitir("yanlış bot — iş yok"); }
    d.bot = { id: ben.result.id, kullanici: ben.result.username, zaman: an() }; c.degisti = true;
  }
  if (d.islenen) { // önceki tur cevap yazarken yarıda kaldı: mesaj ikinci kez işlenmez, Patron'a söylenir
    await yaz(c, d.islenen.chat, "Son mesajına cevap veremedim (teknik hata, kayda geçti). Bir kez daha yaz.");
    d.islenen = null; c.degisti = true; await kaydet();
  }
  const adimlar = [["sorunlar", () => sorunKuyrugu(c)], ["harcama", () => harcamaBekcisi(c)], ["sabah raporu", () => sabahRaporu(c)], ["deneme", () => denemeSorusu(c)]];
  for (const [ad, adim] of adimlar) { try { await adim(); } catch (e) { c.hata = `${ad}: ${hataYazisi(e)}`; } }
  await kaydet();
  const bitis = Date.now() + Math.max(0, yoklamaSn) * 1000;
  for (let n = 0; n < 40; n++) {
    const kalan = Math.floor((bitis - Date.now()) / 1000);
    const r = await tg(c, "getUpdates", { offset: d.offset || 0, limit: 50, timeout: yoklamaSn > 0 ? Math.max(0, Math.min(25, kalan)) : 0, allowed_updates: ["message", "callback_query"] });
    if (!r.ok) { c.hata = `güncelleme alınamadı: ${r.description}`; break; }
    for (const u of r.result) {
      try { await guncelleme(c, u); } catch (e) { c.hata = `güncelleme işlenemedi: ${hataYazisi(e)}`; }
      d.offset = u.update_id + 1; c.degisti = true;
    }
    await kaydet(); // önce okunanlar kaydedilir: sonraki adım patlasa da aynı mesaj iki kez işlenmez
    await bekleyenleriIsle(c, kaydet);
    if (r.result.length >= 50) continue;
    if (!(yoklamaSn > 0) || Date.now() >= bitis) break;
  }
  return bitir("çalışıyor");
}
