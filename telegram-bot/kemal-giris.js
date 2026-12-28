// Kemal'in Cloudflare giriş dosyası: worker.js'in hepsi + Venom'un iç bağlantıyla kullandığı kapı (tek kapı, 5 Kasım).
// (Testler worker.js'i doğrudan kullanır; "cloudflare:workers" sadece burada.)
import { WorkerEntrypoint } from "cloudflare:workers";
import { botSagligi, sonHata } from "./saglik.js";
import { eskiYolKapali, duzenAcik } from "./yeni-duzen.js";
import { kopruIstegi } from "./anahtar-kopru.js";
import { venomDugme, venomMesaj, akisDenemesi, venomModelFoto, venomFotoTani, venomOzet, paylasimSil, paylasimDuzelt, venomCalistir, venomHatirlat, venomTasarim, venomSoldOut, venomMpIptal } from "./worker.js";
export * from "./worker.js";
export { default } from "./worker.js";
// YENİ DÜZEN (28 Aralık 2026, kural 101, 104): aşağıdaki eski kapının HİÇBİR yolu çalışmaz (silme, SOLD OUT, düzeltme, eski kanal işleri dahil).
// Yeni Kemal'in işi kemal-yeni.js'tedir; dışarıdan çağrılan kapısı yoktur.
const KAPALI = { ok: false, kapali: true, neden: "yeni düzen: bu yol kapalı (kural 101)" };
const eskiKapi = (C) => { for (const ad of Object.getOwnPropertyNames(C.prototype)) { if (ad === "constructor") continue; const asil = C.prototype[ad]; C.prototype[ad] = async function (...a) { return eskiYolKapali(this.env) ? KAPALI : asil.apply(this, a); }; } return C; };
export class VenomKapisi extends WorkerEntrypoint {
  async dugme(data, rid, kisi) { return venomDugme(this.env, data, rid, kisi || null); }
  async mesaj(metin, kisi) { return venomMesaj(this.env, metin, kisi || null); }
  async paylasimSil(g) { return paylasimSil(this.env, g || {}); } // 10 Kasım: Patron "sil" → onay kartı YOK
  async paylasimDuzelt(g) { return paylasimDuzelt(this.env, g || {}); } // 10 Kasım: aynı medya, doğru yazı
  async soldOut(kod) { return venomSoldOut(this.env, String(kod || "")); } // 13 Kasım: Patron "sil" + stok bitmiş → kartsız SOLD OUT
  async tasarimOrnek() { return venomTasarim(this.env, "tasarim-ornek"); } // 13 Kasım (B2): yeni kanal tasarımının örneği (kanala gitmez)
  async tasarimOnay(g) { return venomTasarim(this.env, "tasarim-onay", g || {}); } // Patron onayı → yeni tasarım açılır
  async mpIptal(g) { return venomMpIptal(this.env, g || {}); } // 15 Kasım: müşteri paylaşımı kartı iptali (kanala çıkmaz)
  async hatirlat() { return venomHatirlat(this.env); } // 13 Kasım: iş bekçisi — onay bekleyen öneri kartına tek hatırlatma
  async calistir(g) { return venomCalistir(this.env, g || {}); } // 13 Kasım: Patron "Kemal'i çalıştır"
  async ozet() { return venomOzet(this.env); } // 9 Kasım: Venom'un canlı sorusu
  async modelFoto(kod) { return venomModelFoto(this.env, kod); } // 9 Kasım: Venom kısa model kartı (markalı ön fotoğraf)
  async fotoTani(b64, ipucu) { return venomFotoTani(this.env, b64, ipucu); } // 9 Kasım: Patron maliyeti onaylayınca
  async saglik() { return botSagligi(this.env, async () => { const k = await this.env.KAYIT.get("kanal", "json"); if (!k || !k.id) return { sorun: "kanal kaydı yok" }; const h = (await sonHata(this.env, "kemal:sonHata")) || (await sonHata(this.env, "kemal:pelinTeslimHata")); if (h) return { sorun: h }; const a = await akisDenemesi(this.env).catch((e) => ({ ok: false, sorun: `akış denemesi: ${String(e && e.message).slice(0, 80)}` })); return a.ok ? { bilgi: `kanal bağlı · ${a.bilgi}` } : { sorun: a.sorun }; }); } // 6 Kasım: 09:30 testi
}
eskiKapi(VenomKapisi);
// YENİ DÜZEN (28 Aralık 2026, Patron: "Venom'u eski beyniyle kur"): Venom'un beyni yapay zekâ anahtarını bu iç bağlantıyla kullanır.
// Anahtar bu worker'dan ÇIKMAZ: istek buraya gelir, anahtar burada eklenir, sadece api.anthropic.com'a gider. İnternetten erişilemez
// (sadece servis bağlantısı). Kemal'in kendisi yapay zekâ KULLANMAZ; harcama Venom'un hesabına yazılır (kural 74).
export class AnahtarKopru extends WorkerEntrypoint {
  async fetch(istek) { return duzenAcik(this.env) && new URL(istek.url).pathname.startsWith("/anthropic/") ? kopruIstegi(this.env, istek) : new Response("kapalı", { status: 403 }); }
}
