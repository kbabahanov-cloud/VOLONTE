// Venom'un YENİ DÜZEN giriş dosyası (28 Aralık 2026, Patron). Eski Venom kodu (venom-bot.js) bu dosyaya HİÇ girmez:
// fabrika, repete, eksik listesi, SOLD OUT, silme, eski kişiler ve eski kanal işleri yüklenen kodda yoktur.
//  • VenomKapi.isKapisi : Kemal / Selin iç bağlantıyla sorar (kural 109). İnternetten erişilemez.
//  • Eski kapının diğer yolları (aktar, sesYazi, fabrikaKontrol, …) durur ama hiçbir iş yapmaz: "kapalı" cevabı verir
//    (kapalı botların eski bağlantıları kırılmasın diye adları korunur).
//  • fetch: 404 (botun dışarıya açık adresi yok). scheduled: dakikalık tur.
import { WorkerEntrypoint } from "cloudflare:workers";
import { yeniVenomZamanli, venomIsKapisiYeni } from "./venom-yeni.js";
const KAPALI = { ok: false, kapali: true, neden: "yeni düzen: bu yol kapalı (kural 101, 103)" };
export class VenomKapi extends WorkerEntrypoint {
  async isKapisi(g) { return venomIsKapisiYeni(this.env, g || {}); }
  async aktar() { return false; }
  async sesYazi() { return KAPALI; }
  async fabrikaKontrol() { return { ...KAPALI, izin: false }; }
  async elemanCagri() { return KAPALI; }
  async sorunSimdi() { return KAPALI; }
  async soldOutKontrol() { return { ...KAPALI, izin: false }; }
  async selinDurum() { return null; }
}
export default {
  async fetch() { return new Response("kapalı", { status: 404 }); },
  async scheduled(olay, env) { await yeniVenomZamanli(env); },
};
