// SAMİ — YENİ DÜZEN (Patron, 29 Aralık 2026 akşam — kitap kural 103): SADECE STOK OKUR.
//  • Kendi Telegram botu YOK, yapay zekâ YOK (0 $), dışarıya hiçbir çağrı YOK. Kimseye mesaj atmaz (ekip, fabrika, Patron dahil).
//  • Sadece VOLONTE mağazasının Vegawin verisini okur: mağaza köprüsünün ortak depoya bıraktığı kopyayı, TEK çağrıyla ("/magaza-liste";
//    mağaza adı bu dosyada sabittir). Öteki mağazanın tek satırı bile okunmaz. Vegawin'e hiçbir şey yazılmaz: bu kodda Vegawin'e
//    giden bir yol yoktur; ortak depoya yazdığı tek şey defter satırıdır.
//  • Stok listesini ortak kayda yazar ("ysami:stok"); Venom oradan okur ve Patron'a götürür (Sami, Venom üzerinden çalışır).
//  • Veri eskiyse liste "ESKİ VERİ" işaretiyle yazılır; kesin stok gibi gösterilmez.
//  • Eksik listesi, fabrika / repete, mutabakat, Celal işleri ve SOLD OUT KAPALIDIR: bu dosyada o işlerin kodu yoktur.
import { duzenAcik, isKapisi, defterKural } from "./yeni-duzen.js";
import { durdurulduMu } from "./durdurma.js";

export const MAGAZA = "VOLONTE"; // sabit: Sami başka mağaza okumaz
export const STOK_KAYDI = "ysami:stok", NABIZ_KAYDI = "ysami:nabiz";
export const ESKI_SN = 24 * 3600; // mağazadan 24 saattir veri gelmediyse liste "ESKİ VERİ"dir
// Celal'in modelleri (kural 31). stok.js'teki listeyle aynıdır (test karşılaştırır); ayrıca köprünün "CELAL" işaretlediği kartlar.
export const CELAL_KODLAR = ["3000", "3002", "5068", "5067", "9334", "5074", "5076", "5078"];

const tarihSaat = (t) => new Date((t + 3 * 3600) * 1000).toISOString().slice(0, 16).replace("T", " ").replace(/^(\d{4})-(\d{2})-(\d{2})/, "$3.$2.$1");
const sayi = (n) => String(Math.round(Number(n) || 0)).replace(/\B(?=(\d{3})+(?!\d))/g, ".");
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
  return {
    zaman: simdi, magaza: MAGAZA,
    veri: { son, degisim: (k && Number(k.degisim)) || 0, kart: (k && Number(k.adet)) || urunler.length, eski: !son || simdi - son > ESKI_SN, gun: son ? Math.max(0, Math.floor((simdi - son) / 86400)) : null },
    model: modeller.length, adet: topla(modeller), celal: { model: celal.length, adet: topla(celal) },
    ikiKart: modeller.filter((m) => m.ikiKart).map((m) => m.kod), modeller,
  };
}
export const veriBasligi = (l) => (!l || !l.veri ? "Stok kaydı yok." : !l.veri.son ? "ESKİ VERİ — mağaza bilgisayarından hiç veri gelmemiş." : l.veri.eski
  ? `ESKİ VERİ — mağaza bilgisayarından son veri ${tarihSaat(l.veri.son)} (${l.veri.gun} gün önce). Kesin stok DEĞİL.`
  : `Veri taze — mağaza bilgisayarından son veri ${tarihSaat(l.veri.son)}.`);
const satir = (m) => `${m.kod} | ${m.renkler.length ? m.renkler.join(", ") : "—"} | ${m.bedenler || "—"} | ${m.adet}${m.ikiKart ? " ⚠ aynı kodla iki kart" : ""}${m.bKart ? " · B kartı" : ""}`;
// Venom'un Patron'a götürdüğü yazı. kod verilirse sadece o model.
export function stokYazisi(l, { kod = null } = {}) {
  if (!l || !Array.isArray(l.modeller)) return "Sami'nin stok kaydı henüz yok (ilk okuma bekleniyor).";
  const bas = `${veriBasligi(l)}\nSami — ${MAGAZA} mağazası stoğu (salt-okunur; okundu: ${tarihSaat(l.zaman)}).`;
  if (kod) {
    const m = l.modeller.find((x) => x.kod === String(kod).trim().toUpperCase());
    return `${bas}\n${m ? `${satir(m)}${m.celal ? " · Celal'in modeli" : ""}` : `${kod}: stokta görünmüyor (kartı yok ya da adedi 0).`}`;
  }
  const celal = l.modeller.filter((m) => m.celal), diger = l.modeller.filter((m) => !m.celal);
  return [
    bas,
    `Stoğu olan: ${sayi(l.model)} model, ${sayi(l.adet)} adet (Celal: ${sayi(l.celal.model)} model, ${sayi(l.celal.adet)} adet).`,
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
const ozetImza = (l) => (l ? `${l.veri.son}|${l.veri.degisim}|${l.model}|${l.adet}|${l.veri.eski ? 1 : 0}|${l.modeller.map((m) => `${m.kod}:${m.adet}:${m.renkler.join("/")}:${m.bedenler}`).join(",")}` : "");

// Zamanlı tur. Dönüş: nabız kaydı (yeni düzen bağlı değilse null — hiçbir iş yok).
export async function samiZamanli(env, simdi = Math.floor(Date.now() / 1000)) {
  if (!duzenAcik(env)) return null;
  if (await durdurulduMu(env, "sami")) return nabiz(env, simdi, { durum: "durduruldu" });
  const kapi = await isKapisi(env, "sami", "sami_stok_okuma", { simdi }); // OKUMADAN İŞ YOK (kural 106)
  if (!kapi.izin) return nabiz(env, simdi, { durum: "iş yok", neden: kapi.neden });
  let l;
  try { l = stokListesi(await depoOku(env), simdi, await kvOku(env, "yk:liste")); }
  catch (e) { return nabiz(env, simdi, { durum: "okunamadı", kitap: kapi.surum, hata: String((e && e.message) || e).slice(0, 160) }); }
  const eski = await kvOku(env, STOK_KAYDI);
  if (ozetImza(eski) !== ozetImza(l)) {
    await env.KAYIT.put(STOK_KAYDI, JSON.stringify(l));
    await defterKural(env, "sami", `Stok okundu (${MAGAZA}, salt-okunur): ${sayi(l.model)} model, ${sayi(l.adet)} adet — ${l.veri.son ? `son veri ${tarihSaat(l.veri.son)}${l.veri.eski ? " (ESKİ VERİ)" : ""}` : "veri yok"}`, { neden: "Patron: Sami sadece stok okur, listeyi Venom'a verir", kapi });
  }
  return nabiz(env, simdi, {
    durum: "çalışıyor", kitap: kapi.surum, is: "sadece stok okur (salt-okunur)", magaza: MAGAZA, telegram: "kendi botu yok — Venom üzerinden", yapayZeka: "yok (0 $)",
    veri: l.veri.son ? tarihSaat(l.veri.son) : null, eski: l.veri.eski, model: l.model, adet: l.adet,
  });
}
