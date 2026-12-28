// SİTE YAZISI (Patron, 28 Aralık 2026 gece — kural 119; yeni paylaşım tasarımı). Yapay zekâ YOK (0 $).
// Sitenin yazısı = Kemal'in yazdığı ve Kamil'in onayladığı kanal alt yazısı. Burada yazı ÜRETİLMEZ, sadece ayrılır:
//  • vurucu cümle (İngilizce / Fransızca) → sitenin açıklaması;  • parça adı ("Jumpsuit & Blazer") → sitenin başlığı;
//  • beden → sitenin beden yeri;  • kod ve renk kayıttan kendi yerlerine.
//  • İmza ("VOLONTE ROSE · Live your life"), adres satırı, düğmeler, bağlantılar ve etiketler site yazısına GİRMEZ.
// Aynı parça üç yerde kullanılır: Selin'in site adımı (selin-yeni.js), Venom'un kapısı (venom-yeni.js) ve testler.
import { MARKA, SLOGAN, ADRES_SATIRI, DUGME_FIYAT, DUGME_SITE, DUGME_WA_KANAL, duzSatirlar, bedenSatiriMi, metinYasaklari, modelRenkleri } from "./kanal-yazi.js";

export const SITE_YAZI_EN_FAZLA = 400; // bir dilin açıklaması (kanalda düzeltilmiş serbest yazı dahil)
const TG_OZEL = [/https?:\/\/\S+/gi, /(?:t|telegram|wa)\.me\/\S*/gi, /(?<![\p{L}\d])www\.\S+/giu, /#[\p{L}\d_]+/gu, /(?<![\p{L}\d])@[\p{L}\d_]+/gu, /🛒\s*Order\s+\d{3,6}\s*·\s*WhatsApp/gu];
const IMZA = [MARKA, SLOGAN, "Laleli", "Wholesale", "Vente en gros", "En gros"];
const imzaMi = (x) => x.includes(MARKA) || x === ADRES_SATIRI || /^Laleli\b/.test(x);
const NO = /^Nº\s*(\d{3,6})(?:\s*·\s*(.+))?$/;

// Telegram'a özel parçaları atar (bağlantı, etiket, @ad, düğme yazısı). Cümlenin kendisine dokunmaz.
export function siteTemiz(s) {
  let y = String(s || "");
  for (const k of TG_OZEL) y = y.replace(k, " ");
  for (const d of [DUGME_FIYAT, DUGME_SITE, DUGME_WA_KANAL]) y = y.split(d).join(" ");
  return y.replace(/[✦👆🛒💬🌐📢]/gu, " ").replace(/\s+/g, " ").replace(/\s+([.,;:])/g, "$1").trim();
}
const bedenCevir = (x) => x.split(/\s*[–-]\s*/).map((b) => b.trim()).filter(Boolean).join("-");

// Alt yazı → { aciklama: { en, fr, ru }, baslik, bedenler }. Kalıba uymayan (kanalda elle değiştirilmiş) yazıda: imza ve beden satırları
// dışındaki metin iki dile de aynen konur, beden bulunamazsa null döner (kayıttaki beden kullanılır). Hiç metin yoksa null.
// Rusça yoktur (ru: ""): site o dilde İngilizceyi gösterir.
export function siteYazisi(altYazi) {
  const satirlar = duzSatirlar(altYazi);
  if (!satirlar.length) return null;
  const no = satirlar.findIndex((x) => NO.test(x));
  if (no < 0) { // serbest yazı (kanalda elle düzeltilmiş): imza, adres ve beden satırları dışındaki metin
    const govde = satirlar.filter((x) => !imzaMi(x) && !bedenSatiriMi(x)).map(siteTemiz).filter(Boolean).join(" ");
    const beden = satirlar.filter(bedenSatiriMi).map(bedenCevir).join(" / ") || null;
    if (!govde && !beden) return null;
    return { aciklama: { en: govde, fr: govde, ru: "" }, baslik: "", bedenler: beden };
  }
  const ust = satirlar.slice(0, no).filter((x) => !imzaMi(x)).map(siteTemiz).filter(Boolean);
  const kutu = satirlar.slice(no + 1).filter((x) => !imzaMi(x));
  return {
    aciklama: { en: ust[0] || "", fr: ust.slice(1).join(" "), ru: "" },
    baslik: siteTemiz((NO.exec(satirlar[no])[2] || "").trim()),
    bedenler: kutu.filter(bedenSatiriMi).map(bedenCevir).join(" / ") || null,
  };
}

const renkSade = (r) => ({ en: String((r && r.en) || ""), fr: String((r && r.fr) || ""), ru: String((r && r.ru) || "") });
// Kanaldaki yazı düzeltildiyse: düzeltmeyle yazıdan ÇIKARILAN renk sitenin renk yerinden de çıkar (yazıda hiç geçmeyen renk kalır).
export function duzeltmeRenkleri(renkler, eskiYazi, yeniYazi) {
  const gecer = (yazi, r) => new RegExp(`(?<![\\p{L}])${String(r.en).replace(/[.*+?^${}()|[\]\\]/g, "\\$&")}(?![\\p{L}])`, "iu").test(String(yazi || ""));
  return (renkler || []).filter((r) => !(r.en && gecer(eskiYazi, r) && !gecer(yeniYazi, r)));
}
// Sitenin model kaydı (herkese açık; içinde kişi, fiyat, Telegram bilgisi yok). yazi: onaylanan alt yazı ya da kanalda düzeltilmiş hali.
export function siteKaydi(m, { yazi = null, fotolar = [], videolar = [], eklenme = null } = {}) {
  if (!m || !m.kod) return null;
  const kaynak = yazi || m.yazi, sy = siteYazisi(kaynak);
  if (!sy) return null;
  const renkler = duzeltmeRenkleri(modelRenkleri(m).map(renkSade), m.yazi, kaynak).filter((r) => r.en);
  return { kod: String(m.kod), baslik: sy.baslik || "", bedenler: sy.bedenler || m.bedenler || "", renkler, aciklama: sy.aciklama, fotolar, videolar, eklenme };
}
// Yazı kısmı (kapıda karşılaştırılır): Selin'in gönderdiği ile Venom'un kayıttan kendi çıkardığı aynı olmalı.
export const siteYaziOzeti = (k) => JSON.stringify(k ? [k.kod, k.baslik || "", k.bedenler, (k.renkler || []).map((r) => [r.en, r.fr, r.ru]), [k.aciklama.en, k.aciklama.fr, k.aciklama.ru]] : null);

// Denetim (kural 102, 117, 119). Dönüş: [tek satırlık Türkçe sebep]; boşsa yazı siteye girebilir.
export function siteSorunlari(k) {
  const s = [];
  if (!k) return ["site yazısı çıkarılamadı"];
  if (!/^\d{3,6}$/.test(String(k.kod || ""))) s.push("model kodu yok");
  if (!String(k.bedenler || "").trim()) s.push("beden yok");
  for (const dil of ["en", "fr", "ru"]) {
    const y = String((k.aciklama && k.aciklama[dil]) || "");
    if (y.length > SITE_YAZI_EN_FAZLA) s.push(`site yazısı çok uzun (${dil.toUpperCase()}: ${y.length} > ${SITE_YAZI_EN_FAZLA})`);
    if (y !== siteTemiz(y)) s.push(`site yazısında Telegram'a özel kısım var (${dil.toUpperCase()})`);
    if (IMZA.some((x) => y.includes(x))) s.push(`site yazısında imza / adres var (${dil.toUpperCase()})`);
    for (const x of metinYasaklari(y)) s.push(`site yazısı: ${x} (${dil.toUpperCase()})`);
  }
  const b = String(k.baslik || "");
  if (b.length > 60 || b !== siteTemiz(b) || IMZA.some((x) => b.includes(x))) s.push("site başlığı (parça adı) kurala uymuyor");
  for (const x of metinYasaklari([b, k.bedenler, ...(k.renkler || []).flatMap((r) => [r.en, r.fr, r.ru])].join(" "))) s.push(`site kaydı: ${x}`);
  return [...new Set(s)];
}
