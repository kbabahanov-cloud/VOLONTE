// SELİN — YENİ DÜZEN: site adımı (Patron, 28 Aralık 2026 gece — kitap kural 118, 119). Yapay zekâ YOK (0 $).
//  • Kamil'in onayladığı model kanala çıkınca Selin onu siteye koyar. Yazı = Kemal'in yazdığı ve onaylanan alt yazı
//    (site-yazi.js sadece ayırır: vurucu cümle açıklamaya, parça adı başlığa, beden beden yerine; kod ve renk kayıttan kendi yerlerine).
//    İmza, adres, düğmeler, bağlantılar ve etiketler site yazısına girmez (Patron, 28 Aralık gece — yeni paylaşım tasarımı).
//  • Her site girişi ve her yazı düzeltmesi Venom'un kapısından geçer (kural 109): Venom kaydı kendisi okur, aynı yazıyı kendisi çıkarıp karşılaştırır.
//  • Kanalda bir paylaşımın yazısı sonradan düzeltilirse sitedeki yazı da düzelir (fotoğraflara dokunulmaz).
//  • Site kaydı ayrı ve HERKESE AÇIK bir depodur (env.SITE): içinde sadece model kodu, beden, renk, yazı, fotoğraf ve video vardır
//    (kişi, fiyat, Telegram bilgisi yok). Asıl liste ortak depoda (anında tutarlı) durur; site deposuna her değişiklikte tam liste yazılır.
//  • Bu adım Kemal'in turunda koşar: gruptaki fotoğrafı Telegram'dan sadece o gruba üye botun anahtarı indirebilir. İşin sahibi
//    Selin'dir: kapı, defter ve bütçe "selin" adına tutulur. Selin kimseye mesaj yazmaz, kendiliğinden hiçbir şeyi silmez, SOLD OUT yapmaz.
//  • SİTEDEN KALDIRMA sadece Patron'un tek seferlik yazılı emriyle yapılır (29 Aralık sabah — kural 6, 104, 109): emirde sayılan ve kanaldan
//    kaldırılmış model listeden çıkar; fotoğraf / video dosyaları ANCAK yedeği ortak kayıtta duruyorsa site deposundan kaldırılır.
import { venomKapisi, defterKural, venomaBildir, emirOku, emirGecerli, emirKapisi, emirYedek } from "./yeni-duzen.js";
import { siteKaydi, siteSorunlari, siteYaziOzeti } from "./site-yazi.js";
import { duzSatirlar } from "./kanal-yazi.js";

export const SITE_LISTE = "ys:liste"; // ortak depoda asıl liste: [{ kod, baslik, bedenler, renkler, aciklama, fotolar, videolar, eklenme }]
const ayniYazi = (a, b) => duzSatirlar(a).join("\n") === duzSatirlar(b).join("\n"); // biçim (kalın / italik / kutu) ve boş satır farkı düzeltme sayılmaz
const TUR_MODEL = 1, DENEME = 3, MEDYA_EN_FAZLA = 10;
export const SITE_FOTO_EN_FAZLA = 10 * 1024 * 1024, SITE_VIDEO_EN_FAZLA = 20 * 1024 * 1024; // Telegram bot dosya sınırı 20 MB
const iso = (t) => new Date(t * 1000).toISOString();
const kisa = (x) => String(x || "").slice(0, 120);

async function yayinla(c, a, liste) {
  liste.sort((x, y) => String(y.eklenme || "").localeCompare(String(x.eklenme || "")) || String(x.kod).localeCompare(String(y.kod)));
  await a.ykYaz(c.env, SITE_LISTE, liste);
  await c.env.SITE.put("liste", JSON.stringify(liste));
}

// Bir modeli siteye koyar: kapı → fotoğraf / video indir → site deposuna yaz → liste. Yarıda kalırsa sonraki tur baştan yapar (aynı adlar).
async function siteyeKoy(c, a, idx, kod) {
  const env = c.env, m = await a.ykOku(env, `yk:m:${kod}`, null);
  const dur = async (neden) => {
    idx[kod].sth = c.simdi; idx[kod].stn = (idx[kod].stn || 0) + 1; c.idxDegisti = true; c.siteHata = `${kod}: ${neden}`;
    if (idx[kod].stn === DENEME) await venomaBildir(env, "selin", { anahtar: `site:${kod}:${neden}`.slice(0, 100), kod, konu: `Selin: ${kod} siteye konamadı — ${neden}`.slice(0, 200) });
  };
  if (!m || !(m.medya || []).length) return dur("model kaydı ya da medyası yok");
  const kaynak = m.kanalYazi || m.yazi, taslak = siteKaydi(m, { yazi: kaynak }), sorunlar = siteSorunlari(taslak);
  if (sorunlar.length) return dur(`site yazısı kurala uymuyor: ${sorunlar[0]}`);
  const medya = m.medya.slice(0, MEDYA_EN_FAZLA), nFoto = medya.filter((x) => x[0] === "f").length;
  // Venom kayda bakar: bu turda kanala çıkan modelin "kanala çıktı" işareti kapıya sormadan ÖNCE ortak depoya yazılır.
  if (c.idxDegisti) { await a.ykYaz(env, "yk:modeller", idx); c.idxDegisti = false; }
  const kapi = await venomKapisi(env, "selin", "site_yeni_model", { kod, ozet: siteYaziOzeti(taslak), duzeltme: Boolean(m.kanalYazi), foto: nFoto, video: medya.length - nFoto }, c.simdi);
  if (!kapi.izin) { idx[kod].sth = c.simdi; if (kapi.sebep === "venom_red") idx[kod].stn = DENEME; c.idxDegisti = true; c.siteBekleme = kapi.neden; return; }
  const damga = m.son || idx[kod].son, fotolar = [], videolar = [];
  let buyuk = 0, n = 0;
  for (const x of medya) {
    n++;
    if (x[0] === "f") {
      const r = await a.indir(c, x[1], SITE_FOTO_EN_FAZLA);
      if (r.hata) return dur(kisa(r.hata));
      await env.SITE.put(`f/${kod}/${damga}-${n}.jpg`, r.bayt);
      fotolar.push(`yeni/${kod}/${damga}-${n}.jpg`);
    } else {
      const r = await a.indir(c, x[1], SITE_VIDEO_EN_FAZLA);
      if (r.hata) { buyuk++; continue; } // 20 MB'tan büyük ya da inmedi: video siteye girmez, fotoğraflar girer
      await env.SITE.put(`f/${kod}/${damga}-v${n}.mp4`, r.bayt);
      videolar.push(`yeni/${kod}/${damga}-v${n}.mp4`);
    }
  }
  if (!fotolar.length) { // sadece video gelmiş: sitede kapak fotoğrafı olarak videonun küçük görüntüsü kullanılır
    const k = medya.find((x) => x[0] === "v" && x[2] && x[2].o), r = k ? await a.indir(c, k[2].o, SITE_FOTO_EN_FAZLA) : { hata: "videonun kapak görüntüsü yok" };
    if (r.hata) return dur(`sitede gösterilecek fotoğraf yok (${kisa(r.hata)})`);
    await env.SITE.put(`f/${kod}/${damga}-k.jpg`, r.bayt);
    fotolar.push(`yeni/${kod}/${damga}-k.jpg`);
  }
  const kayit = { ...taslak, fotolar, videolar, eklenme: iso(damga) };
  const liste = ((await a.ykOku(env, SITE_LISTE, [])) || []).filter((x) => String(x.kod) !== String(kod));
  await yayinla(c, a, [...liste, kayit]);
  idx[kod].st = c.simdi; delete idx[kod].sth; delete idx[kod].stn;
  if ((m.kanalMesaj || []).length) idx[kod].km = m.kanalMesaj[0];
  await a.ykYaz(env, "yk:modeller", idx); c.idxDegisti = false; // hemen yazılır: tur yarıda kalsa da aynı model ikinci kez indirilmez
  await defterKural(env, "selin", `${kod} siteye girdi (${fotolar.length} fotoğraf${videolar.length ? `, ${videolar.length} video` : ""}${buyuk ? `; ${buyuk} video siteye alınamadı (20 MB'tan büyük ya da inmedi)` : ""})`, { kod, neden: "Kamil onayladı, kanala çıktı; site yazısı onaylanan alt yazının aynısı", kapi });
}

// Kanalda düzeltilen yazılar (Kemal not eder: yk:durum.duzeltme[kod] = { yazi, zaman }). Sitedeki yazı düzelir; fotoğraflar aynı kalır.
async function duzeltmeAdimi(c, a, idx) {
  const env = c.env, bekleyen = c.d.duzeltme || {};
  for (const kod of Object.keys(bekleyen).slice(0, 5)) {
    const birak = () => { delete bekleyen[kod]; c.degisti = true; };
    const yeni = String(bekleyen[kod].yazi || "").trim(), m = await a.ykOku(env, `yk:m:${kod}`, null);
    if (!m || !idx[kod] || !yeni || ayniYazi(yeni, m.kanalYazi || m.yazi || "")) { birak(); continue; }
    const taslak = siteKaydi(m, { yazi: yeni }), sorunlar = siteSorunlari(taslak);
    if (sorunlar.length) { // kurala uymayan düzeltme siteye alınmaz: sitede onaylanan yazı kalır, Venom'a bildirilir
      c.siteHata = `${kod}: kanaldaki düzeltme siteye alınmadı — ${sorunlar[0]}`;
      await venomaBildir(env, "selin", { anahtar: `duzeltme:${kod}:${bekleyen[kod].zaman}`, kod, konu: `Selin: ${kod} kanaldaki yazı düzeltmesi siteye alınmadı — ${sorunlar[0]}`.slice(0, 200), ayrinti: "Sitede onaylanan yazı duruyor." });
      birak(); continue;
    }
    m.kanalYazi = yeni; m.kanalYaziZaman = bekleyen[kod].zaman || c.simdi;
    await a.ykYaz(env, `yk:m:${kod}`, m);
    if (!idx[kod].st) { birak(); continue; } // henüz sitede değil: siteye girerken düzeltilmiş yazıyla girer
    const kapi = await venomKapisi(env, "selin", "site_yeni_model", { kod, ozet: siteYaziOzeti(taslak), duzeltme: true, foto: 1, video: 0 }, c.simdi);
    if (!kapi.izin) { if (kapi.sebep === "venom_red") birak(); else c.siteBekleme = kapi.neden; continue; } // Venom'a ulaşılamadıysa sonraki tur yeniden denenir
    const liste = (await a.ykOku(env, SITE_LISTE, [])) || [], i = liste.findIndex((x) => String(x.kod) === String(kod));
    if (i >= 0) { liste[i] = { ...liste[i], baslik: taslak.baslik, bedenler: taslak.bedenler, renkler: taslak.renkler, aciklama: taslak.aciklama }; await yayinla(c, a, liste); }
    birak();
    await defterKural(env, "selin", `${kod} site yazısı düzeltildi (kanaldaki düzeltmeye göre)`, { kod, neden: "kanalda yazı düzeltildi; sitede de aynı yazı durur", kapi });
  }
}

// Patron'un yazılı emriyle siteden kaldırma. Model önce KANALDAN kaldırılmış olmalıdır (Kemal: idx.son = 0, idx.kal dolu); emirden sonra
// yeniden siteye giren model (yeni onayla) kapsam dışıdır. Liste hemen yayınlanır: liste boşsa site "New collection coming soon" gösterir.
const KALDIR_TUR = 2;
async function sitedenKaldir(c, a, idx) {
  const env = c.env, emir = await emirOku(env);
  if (!emirGecerli(emir, "siteden_kaldirma", null, c.simdi)) return;
  const yedek = emirYedek(emir);
  let liste = (await a.ykOku(env, SITE_LISTE, [])) || [];
  const sitede = (k) => liste.some((x) => String(x.kod) === k);
  const sira = emir.kodlar.map(String).filter((k) => idx[k] && !idx[k].son && idx[k].kal && (idx[k].st || sitede(k)) && !(idx[k].st > Number(emir.zaman)));
  if (!sira.length) return;
  if (!yedek) { c.siteHata = "siteden kaldırma: emirde yedek adı yok"; return; }
  if (c.idxDegisti) { await a.ykYaz(env, "yk:modeller", idx); c.idxDegisti = false; } // Venom kayda bakar
  for (const kod of sira.slice(0, KALDIR_TUR)) {
    const kapi = await emirKapisi(env, "selin", "siteden_kaldirma", { kod }, c.simdi);
    if (!kapi.izin) { c.siteHata = `${kod}: siteden kaldırılmadı — ${kapi.neden}`; break; }
    const kayit = liste.find((x) => String(x.kod) === kod) || null;
    if (kayit) await env.KAYIT.put(`${yedek}sitekaydi:${kod}`, JSON.stringify({ zaman: c.simdi, kayit })); // site yazısının yedeği
    liste = liste.filter((x) => String(x.kod) !== kod);
    await yayinla(c, a, liste);
    // Dosyalar: sadece yedeği ortak kayıtta duranlar site deposundan kaldırılır; yedeği olmayan dosya yerinde kalır (listede görünmez).
    const dosyalar = kayit ? [...(kayit.fotolar || []), ...(kayit.videolar || [])].map((y) => `f/${String(y).replace(/^yeni\//, "")}`).filter((y) => y.startsWith(`f/${kod}/`)) : [];
    let kalkan = 0, duran = 0;
    if (dosyalar.length && typeof env.SITE.delete === "function") {
      const var_ = new Set(((await env.KAYIT.list({ prefix: `${yedek}site:f/${kod}/` }).catch(() => null)) || { keys: [] }).keys.map((y) => y.name.slice(`${yedek}site:`.length)));
      for (const y of dosyalar) { if (var_.has(y)) { await env.SITE.delete(y); kalkan++; } else duran++; }
    } else duran = dosyalar.length;
    for (const x of ["st", "sth", "stn", "kal"]) delete idx[kod][x];
    await a.ykYaz(env, "yk:modeller", idx); c.idxDegisti = false; c.listeYenile = true;
    await defterKural(env, "selin", `${kod} siteden kaldırıldı (${kalkan} dosya kaldırıldı${duran ? `, ${duran} dosyanın yedeği olmadığı için dosya yerinde bırakıldı` : ""}; yedeği alındı)`, { kod, neden: `Patron'un yazılı emri: ${String(emir.metin).slice(0, 40)}`, kapi });
  }
}

// a: Kemal'in araçları { ykOku, ykYaz, idxAl, indir(c, dosyaKimliği, enFazlaBayt) → { bayt } | { hata } }
export async function selinAdimi(c, a) {
  if (!c.env.SITE || typeof c.env.SITE.put !== "function") return; // site deposu bağlı değil: iş yok
  const idx = await a.idxAl(c);
  await sitedenKaldir(c, a, idx);
  await duzeltmeAdimi(c, a, idx);
  const bekler = (k) => idx[k].sth && c.simdi - idx[k].sth < ((idx[k].stn || 0) >= DENEME ? 3600 : 120);
  if (c.kilit && c.kilit.dur) return; // Patron paylaşımı durdurdu: siteye YENİ model girmez (sitedekilere dokunulmaz; kanaldaki düzeltme yukarıda işlendi)
  const sira = Object.keys(idx).filter((k) => idx[k].son && !idx[k].st && !bekler(k)).sort((x, y) => idx[x].son - idx[y].son || x.localeCompare(y));
  for (const kod of sira.slice(0, TUR_MODEL)) await siteyeKoy(c, a, idx, kod);
}
