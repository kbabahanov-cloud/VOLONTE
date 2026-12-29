// SAMİ — YENİ DÜZEN (Patron, 29 Aralık 2026 akşam — kitap kural 103): SADECE STOK OKUR.
//  • Kendi Telegram botu YOK, yapay zekâ YOK (0 $), dışarıya hiçbir çağrı YOK. Kimseye mesaj atmaz (ekip, fabrika, Patron dahil).
//  • Sadece VOLONTE mağazasının Vegawin verisini okur: mağaza köprüsünün ortak depoya bıraktığı kopyayı, TEK çağrıyla ("/magaza-liste";
//    mağaza adı bu dosyada sabittir). Öteki mağazanın tek satırı bile okunmaz. Vegawin'e hiçbir şey yazılmaz: bu kodda Vegawin'e
//    giden bir yol yoktur; ortak depoya yazdığı tek şey defter satırıdır.
//  • Stok listesini ortak kayda yazar ("ysami:stok"); Venom oradan okur ve Patron'a götürür (Sami, Venom üzerinden çalışır).
//  • Veri 2 saatten eskiyse liste "ESKİ VERİ" işaretiyle yazılır; kesin stok gibi gösterilmez (Patron, 29 Aralık 2026 akşam).
//  • Eksik listesi, fabrika / repete, mutabakat, Celal işleri ve SOLD OUT KAPALIDIR: bu dosyada o işlerin kodu yoktur.
//  • STOK KARTI DÖKÜMÜ (Patron, 29 Aralık 2026 akşam): kart sayıları (mal var / sıfır / eksi) ve kart adının sonundaki ekten "firma" dökümü
//    stok kaydına; kartların tamamı (fiyatsız) ayrı kayda ("ysami:kartlar") yazılır. Hesap kart-dokum.js'tedir; tahmin ve birleştirme yoktur.
import { duzenAcik, isKapisi, defterKural } from "./yeni-duzen.js";
import { durdurulduMu } from "./durdurma.js";
import { kartDokumu, DOKUM_SURUM } from "./kart-dokum.js";
import { firmaRaporu, FIRMA_SURUM } from "./firma-rapor.js";
import { sha256 } from "./sha256.js";

export const MAGAZA = "VOLONTE"; // sabit: Sami başka mağaza okumaz
export const STOK_KAYDI = "ysami:stok", NABIZ_KAYDI = "ysami:nabiz", KARTLAR_KAYDI = "ysami:kartlar";
export const ESKI_SN = 2 * 3600; // mağazadan 2 saattir veri gelmediyse liste "ESKİ VERİ"dir (Patron, 29 Aralık 2026 akşam)
export const YENILE_SN = 30 * 60; // stok değişmediyse kayıt en çok 30 dakikada bir yenilenir (ortak kaydın günlük yazma sınırı)
export const CANLI_BASI = Date.UTC(2026, 11, 29, 13, 53) / 1000; // mağaza köprüsünün kapısı açıldı (29.12.2026 16:53): bundan sonraki veri canlıdır
// Celal'in modelleri (kural 31). stok.js'teki listeyle aynıdır (test karşılaştırır); ayrıca köprünün "CELAL" işaretlediği kartlar.
export const CELAL_KODLAR = ["3000", "3002", "5068", "5067", "9334", "5074", "5076", "5078"];

export const tarihSaat = (t) => new Date((t + 3 * 3600) * 1000).toISOString().slice(0, 16).replace("T", " ").replace(/^(\d{4})-(\d{2})-(\d{2})/, "$3.$2.$1");
export const sayi = (n) => String(Math.round(Number(n) || 0)).replace(/\B(?=(\d{3})+(?!\d))/g, ".");
const kvOku = async (env, k) => { try { return await env.KAYIT.get(k, "json"); } catch { return null; } };
const depoOku = async (env) => (await env.STOK.get(env.STOK.idFromName("stok"), { locationHint: "enam" }).fetch("https://stok/magaza-liste", { method: "POST", body: JSON.stringify({ magaza: MAGAZA }) })).json();

// Depodan gelen ham kayıt + Kemal'in model kaydı (renk / beden: sadece grup fotoğrafından bilinenler) → stok listesi. Saf işlev.
// Vegawin verisinde renk ve beden YOKTUR; bilinmeyen boş kalır, uydurulmaz.
export function stokListesi(ham, simdi, kemal = null) {
  const k = (ham && ham.kopru) || null, urunler = ham && ham.magaza === MAGAZA && Array.isArray(ham.urunler) ? ham.urunler : [];
  const km = (kemal && kemal.modeller) || {};
  const modeller = urunler.filter((u) => Number(u.adet) > 0).map((u) => {
    const kod = String(u.kod), g = km[kod] || null;
    return {
      kod, ad: String(u.ad || "").slice(0, 60), adet: Math.round(Number(u.adet)),
      celal: u.tedarikci === "CELAL" || CELAL_KODLAR.includes(kod) || /CELAL/i.test(String(u.ad || "")),
      ikiKart: Number(u.ikikart) === 1, bKart: Number(u.bkart) === 1,
      renkler: g && Array.isArray(g.renkler) ? g.renkler.map(String).slice(0, 8) : [], bedenler: g && g.bedenler ? String(g.bedenler).slice(0, 40) : "",
    };
  }).sort((a, b) => b.adet - a.adet || a.kod.localeCompare(b.kod));
  const son = k && Number(k.son) > 0 ? Number(k.son) : 0, topla = (l) => l.reduce((s, m) => s + m.adet, 0), celal = modeller.filter((m) => m.celal);
  const dk = kartDokumu(urunler), fr = firmaRaporu(urunler);
  return {
    // Firma firma stok raporu (Patron, 29.12.2026): köprünün gönderdiği özel kod alanından; alan doğrulanmadıysa kart adındaki ekten.
    firma: fr, firmaImza: sha256(FIRMA_SURUM + JSON.stringify([fr.kaynak, fr.alan, fr.satir, fr.ozelli, fr.uyusmaz, fr.toplam, fr.firmalar.map((f) => [f.ad, f.kodlar]), fr.yazmiyor && fr.yazmiyor.kodlar, fr.fark])).slice(0, 16),
    kart: dk.kart, firmalar: dk.firmalar, kartFark: dk.fark, // stok kartı dökümü: sayılar + kart adındaki ek (kayıttaki yazılışıyla)
    kartImza: sha256(DOKUM_SURUM + JSON.stringify(dk.kartlar.map((x) => [x.kod, x.ad, x.adet, x.celal, x.bKart, x.ikiKart]))).slice(0, 16),
    zaman: simdi, magaza: MAGAZA,
    veri: { son, degisim: (k && Number(k.degisim)) || 0, kart: (k && Number(k.adet)) || urunler.length, eski: !son || simdi - son > ESKI_SN, gun: son ? Math.max(0, Math.floor((simdi - son) / 86400)) : null },
    model: modeller.length, adet: topla(modeller), celal: { model: celal.length, adet: topla(celal) },
    ikiKart: modeller.filter((m) => m.ikiKart).map((m) => m.kod), modeller,
  };
}
// Kartların tamamı (fiyatsız): kod, kayıttaki ad, adet, ek, benzer yazılış anahtarı, köprünün işaretleri. Ayrı kayda yazılır (stok kaydı küçük kalsın).
export function kartKaydi(ham, simdi) {
  const k = (ham && ham.kopru) || null, urunler = ham && ham.magaza === MAGAZA && Array.isArray(ham.urunler) ? ham.urunler : [], dk = kartDokumu(urunler);
  const oz = new Map(urunler.map((u) => [String(u.kod), typeof u.ozel === "string" ? u.ozel : null])), fr = firmaRaporu(urunler);
  return { zaman: simdi, magaza: MAGAZA, veri: { son: k && Number(k.son) > 0 ? Number(k.son) : 0 }, kart: dk.kart, fark: dk.fark, firma: { kaynak: fr.kaynak, alan: fr.alan, adaylar: fr.adaylar, satir: fr.satir, ozelli: fr.ozelli, uyusmaz: fr.uyusmaz },
    kartlar: dk.kartlar.map(({ mal, eksi, ...x }) => ({ ...x, ozel: oz.get(x.kod) || null })) }; // ozel: köprünün gönderdiği özel kod alanları (kart kart), olduğu gibi
}
// Verinin yaşı listenin okunduğu ana değil, BAKILDIĞI ana göre hesaplanır (simdi verilmezse kaydın yazıldığı an).
export const veriEski = (l, simdi = null) => !l || !l.veri || !l.veri.son || (simdi == null ? Number(l.zaman) || 0 : simdi) - l.veri.son > ESKI_SN;
const yasYazisi = (sn) => (sn >= 2 * 86400 ? `${Math.floor(sn / 86400)} gün` : sn >= 3600 ? `${Math.floor(sn / 3600)} saat` : `${Math.max(0, Math.floor(sn / 60))} dakika`);
export const veriBasligi = (l, simdi = null) => (!l || !l.veri ? "Stok kaydı yok." : !l.veri.son ? "ESKİ VERİ — mağaza bilgisayarından hiç veri gelmemiş." : veriEski(l, simdi)
  ? `ESKİ VERİ — mağaza bilgisayarından son veri ${tarihSaat(l.veri.son)} (${yasYazisi((simdi == null ? l.zaman : simdi) - l.veri.son)} önce). Kesin stok DEĞİL.`
  : `Veri taze — mağaza bilgisayarından son veri ${tarihSaat(l.veri.son)}.`);
const satir = (m) => `${m.kod} | ${m.renkler.length ? m.renkler.join(", ") : "—"} | ${m.bedenler || "—"} | ${m.adet}${m.ikiKart ? " ⚠ aynı kodla iki kart" : ""}${m.bKart ? " · B kartı" : ""}`;
// Venom'un Patron'a götürdüğü yazı. kod verilirse sadece o model.
export function stokYazisi(l, { kod = null, simdi = null } = {}) {
  if (!l || !Array.isArray(l.modeller)) return "Sami'nin stok kaydı henüz yok (ilk okuma bekleniyor).";
  const bas = `${veriBasligi(l, simdi)}\nSami — ${MAGAZA} mağazası stoğu (salt-okunur; okundu: ${tarihSaat(l.zaman)}).`;
  if (kod) {
    const m = l.modeller.find((x) => x.kod === String(kod).trim().toUpperCase());
    return `${bas}\n${m ? `${satir(m)}${m.celal ? " · Celal'in modeli" : ""}` : `${kod}: stokta görünmüyor (kartı yok ya da adedi 0).`}`;
  }
  const celal = l.modeller.filter((m) => m.celal), diger = l.modeller.filter((m) => !m.celal);
  return [
    bas,
    `Stoğu olan: ${sayi(l.model)} model, ${sayi(l.adet)} adet (Celal: ${sayi(l.celal.model)} model, ${sayi(l.celal.adet)} adet).`,
    l.kart ? `Stok kartı: ${sayi(l.kart.toplam)} — ${sayi(l.kart.mal)} tanesinde mal var, ${sayi(l.kart.sifir)} sıfır, ${sayi(l.kart.eksi)} eksi.` : "",
    "Renk ve beden Vegawin verisinde yok; sadece grup fotoğrafından bilinenler yazılı, bilinmeyen \"—\".",
    l.ikiKart.length ? `Aynı kodla iki kart: ${l.ikiKart.join(", ")}` : "",
    `\nkod | renkler | bedenler | adet\n${diger.map(satir).join("\n") || "(yok)"}`,
    `\nCELAL'İN MODELLERİ\n${celal.map(satir).join("\n") || "(yok)"}`,
  ].filter(Boolean).join("\n");
}

async function nabiz(env, simdi, v) {
  try {
    const eski = await kvOku(env, NABIZ_KAYDI), yeni = { ...v, zaman: simdi };
    if (eski && simdi - eski.zaman < 900 && simdi >= eski.zaman && JSON.stringify({ ...eski, zaman: 0 }) === JSON.stringify({ ...yeni, zaman: 0 })) return yeni;
    await env.KAYIT.put(NABIZ_KAYDI, JSON.stringify(yeni));
    return yeni;
  } catch { return v; }
}
// İçerik imzası: veri zamanı YOK (köprü 5 dakikada bir "çalışıyorum" der; her seferinde kayıt ve defter yazılmaz).
const ozetImza = (l) => (l ? `${l.veri.degisim}|${l.model}|${l.adet}|${l.veri.eski ? 1 : 0}|${l.modeller.map((m) => `${m.kod}:${m.adet}:${m.renkler.join("/")}:${m.bedenler}:${m.celal ? 1 : 0}${m.bKart ? 1 : 0}${m.ikiKart ? 1 : 0}`).join(",")}|${l.kartImza || ""}|${l.firmaImza || ""}` : "");

// Zamanlı tur. Dönüş: nabız kaydı (yeni düzen bağlı değilse null — hiçbir iş yok).
export async function samiZamanli(env, simdi = Math.floor(Date.now() / 1000)) {
  if (!duzenAcik(env)) return null;
  if (await durdurulduMu(env, "sami")) return nabiz(env, simdi, { durum: "durduruldu" });
  const kapi = await isKapisi(env, "sami", "sami_stok_okuma", { simdi }); // OKUMADAN İŞ YOK (kural 106)
  if (!kapi.izin) return nabiz(env, simdi, { durum: "iş yok", neden: kapi.neden });
  let l, ham;
  try { ham = await depoOku(env); l = stokListesi(ham, simdi, await kvOku(env, "yk:liste")); }
  catch (e) { return nabiz(env, simdi, { durum: "okunamadı", kitap: kapi.surum, hata: String((e && e.message) || e).slice(0, 160) }); }
  const eski = await kvOku(env, STOK_KAYDI), degisti = ozetImza(eski) !== ozetImza(l);
  const yaz = degisti || !eski || !eski.veri || l.veri.son - (Number(eski.veri.son) || 0) >= YENILE_SN;
  if (degisti || !eski) await env.KAYIT.put(KARTLAR_KAYDI, JSON.stringify(kartKaydi(ham, simdi))); // kartların tamamı: sadece bir kart değişince
  if (yaz) await env.KAYIT.put(STOK_KAYDI, JSON.stringify(l));
  else l = eski; // kayıttaki liste geçerli (stok aynı); nabız kayıttakini anlatır
  if (degisti) {
    await defterKural(env, "sami", `Stok okundu (${MAGAZA}, salt-okunur): ${sayi(l.model)} model, ${sayi(l.adet)} adet — ${l.veri.son ? `son veri ${tarihSaat(l.veri.son)}${l.veri.eski ? " (ESKİ VERİ)" : ""}` : "veri yok"}`, { neden: "Patron: Sami sadece stok okur, listeyi Venom'a verir", kapi });
  }
  return nabiz(env, simdi, {
    durum: "çalışıyor", kitap: kapi.surum, is: "sadece stok okur (salt-okunur)", magaza: MAGAZA, telegram: "kendi botu yok — Venom üzerinden", yapayZeka: "yok (0 $)",
    veri: l.veri.son ? tarihSaat(l.veri.son) : null, eski: veriEski(l, simdi), model: l.model, adet: l.adet,
  });
}
