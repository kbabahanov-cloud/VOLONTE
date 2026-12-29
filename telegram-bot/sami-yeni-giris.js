// Sami'nin YENİ DÜZEN giriş dosyası (Patron, 29 Aralık 2026 akşam — kitap kural 103). Eski Sami kodu (sami.js) bu dosyaya HİÇ girmez:
// eski Telegram botu, eski kişiler, eksik listesi, fabrika / repete, mutabakat ve yapay zekâ çağrıları yüklenen kodda yoktur.
//  • fetch: 404 (dışarıya açık adres yok). scheduled: stok okuma (sadece okur, 0 $) ve nabız.
import { samiZamanli } from "./sami-yeni.js";

export default {
  async fetch() { return new Response("kapalı", { status: 404 }); },
  async scheduled(olay, env) { await samiZamanli(env); },
};
