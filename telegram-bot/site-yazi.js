// SİTE YAZISI (Patron, 28 Aralık 2026 gece — kural 119). Yapay zekâ YOK (0 $).
// Sitenin yazısı = Kemal'in yazdığı ve Kamil'in onayladığı kanal alt yazısı, AYNEN. Burada yazı ÜRETİLMEZ, sadece ayrılır:
//  • her dilin cümlesi (EN / FR / RU) → sitenin açıklaması;  • beden → sitenin beden yeri;  • kod ve renk kayıttan kendi yerlerine.
//  • Telegram'a özel kısımlar (✦ başlık satırı, düğmeler, kanal / sipariş linki, etiketler) site yazısına GİRMEZ.
// Aynı parça üç yerde kullanılır: Selin'in site adımı (selin-yeni.js), Venom'un kapısı (venom-yeni.js) ve testler.
import { MARKA, DUGME_SIPARIS, DUGME_SITE, SIPARIS_SATIRI, metinYasaklari, modelRenkleri } from "./kanal-yazi.js";

const DILLER = [
  ["en", "EN", /^(?:(.*?)\s+·\s+)?Sizes?\s+(.+?)\s+·\s+Wholesale$/i],
  ["fr", "FR", /^(?:(.*?)\s+·\s+)?Tailles?\s+(.+?)\s+·\s+Vente en gros$/i],
  ["ru", "RU", /^(?:(.*?)\s+·\s+)?Размеры?\s+(.+?)\s+·\s+Опт$/i],
];
export const SITE_YAZI_EN_FAZLA = 400; // bir dilin açıklaması (kanalda düzeltilmiş serbest yazı dahil)
const TG_OZEL = [/https?:\/\/\S+/gi, /(?:t|telegram|wa)\.me\/\S*/gi, /(?<![\p{L}\d])www\.\S+/giu, /#[\p{L}\d_]+/gu, /(?<![\p{L}\d])@[\p{L}\d_]+/gu];

// Telegram'a özel parçaları atar (bağlantı, etiket, @ad, düğme yazısı, ✦). Cümlenin kendisine dokunmaz.
export function siteTemiz(s) {
  let y = String(s || "");
  for (const k of TG_OZEL) y = y.replace(k, " ");
  for (const d of [DUGME_SIPARIS, DUGME_SITE, SIPARIS_SATIRI]) y = y.split(d).join(" ");
  return y.replace(/[✦👆]/gu, " ").replace(/\s+/g, " ").replace(/\s+([.,;:])/g, "$1").trim();
}

// Alt yazı → { aciklama: { en, fr, ru }, bedenler }. Kalıba uymayan (kanalda elle değiştirilmiş) yazıda: başlık satırı dışındaki
// metin üç dile de aynen konur, beden bulunamazsa null döner (kayıttaki beden kullanılır). Hiç metin yoksa null.
export function siteYazisi(altYazi) {
  const satirlar = String(altYazi || "").split("\n").map((x) => x.trim()).filter(Boolean);
  if (!satirlar.length) return null;
  const aciklama = { en: "", fr: "", ru: "" };
  let bedenler = null, kalip = 0;
  for (let i = 0; i < satirlar.length; i++) {
    for (const [dil, ek, beden] of DILLER) {
      if (!satirlar[i].startsWith(`${ek} · `)) continue;
      kalip++;
      const govde = satirlar[i].slice(ek.length + 3).trim(), kisa = govde.match(beden);
      if (kisa) { if (!bedenler || dil === "en") bedenler = kisa[2].trim(); continue; } // kısa kalıp: cümle yok; renk kendi yerinde gösterilir
      aciklama[dil] = siteTemiz(govde);
      const alt = satirlar[i + 1] ? satirlar[i + 1].match(beden) : null;
      if (alt && !alt[1]) { if (!bedenler || dil === "en") bedenler = alt[2].trim(); i++; }
    }
  }
  if (!kalip) { // serbest yazı (kanalda elle düzeltilmiş): marka + kod başlığı ve beden satırları dışındaki metin
    const govde = satirlar.filter((x) => !x.includes(MARKA) && !DILLER.some(([, , b]) => b.test(x))).map(siteTemiz).filter(Boolean).join(" ");
    for (const x of satirlar) { const m = DILLER[0][2].exec(x); if (m) bedenler = m[2].trim(); }
    if (!govde && !bedenler) return null;
    aciklama.en = aciklama.fr = aciklama.ru = govde;
  }
  return { aciklama, bedenler };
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
  return { kod: String(m.kod), bedenler: sy.bedenler || m.bedenler || "", renkler, aciklama: sy.aciklama, fotolar, videolar, eklenme };
}
// Yazı kısmı (kapıda karşılaştırılır): Selin'in gönderdiği ile Venom'un kayıttan kendi çıkardığı aynı olmalı.
export const siteYaziOzeti = (k) => JSON.stringify(k ? [k.kod, k.bedenler, (k.renkler || []).map((r) => [r.en, r.fr, r.ru]), [k.aciklama.en, k.aciklama.fr, k.aciklama.ru]] : null);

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
    for (const x of metinYasaklari(y)) s.push(`site yazısı: ${x} (${dil.toUpperCase()})`);
  }
  for (const x of metinYasaklari([k.bedenler, ...(k.renkler || []).flatMap((r) => [r.en, r.fr, r.ru])].join(" "))) s.push(`site kaydı: ${x}`);
  return [...new Set(s)];
}

