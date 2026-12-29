// Pelin'in YENİ DÜZEN giriş dosyası (Patron, 29 Aralık 2026 gece — kitap kural 103). Eski Pelin kodu (pelin.js) bu dosyaya HİÇ girmez:
// eski Telegram botu, eski kişiler, eski marka yazıları ve eski üretim akışı yüklenen kodda yoktur.
//  • Telegram YOK: Pelin'in kendi botu yoktur; durumunu ortak kayda yazar, Venom oradan okur ve kartları Venom götürür.
//  • PelinDO: eski Pelin'in deposu (eski beyin). Sınıf yerinde durur ki depo SİLİNMESİN; tek yolu vardır ve o da sadece OKUR
//    (kayıt adlarının sayımı + onaylı seçim / ayar / öğrenme kayıtları). Yazma ve silme yolu yoktur.
//  • fetch: 404 (dışarıya açık adres yok). scheduled: bağlantı kontrolü (sadece okur, 0 $), üretim akışı (pelin-uretim.js: kart → Patron
//    onayı → üretim → önizleme; ücretli çağrı sadece orada ve sadece Patron'un onayıyla) ve nabız.
import { pelinZamanli } from "./pelin-yeni.js";
import { pelinIsleri } from "./pelin-uretim.js";

const ESKI_OKUNUR = ["pelin:secim", "pelin:ayar", "pelin:ogrenme", "pelin:beyin", "pelin:sablonlar"];
export class PelinDO {
  constructor(state, env) { this.state = state; this.env = env; }
  async fetch(istek) {
    if (istek.method !== "GET" || new URL(istek.url).pathname !== "/eski-ozet") return new Response("kapalı", { status: 404 });
    const gruplar = {}, degerler = {};
    let son = null, kayit = 0;
    for (let n = 0; n < 25; n++) { // 200'er 200'er okunur (bellek dolmasın); en çok 5000 kayıt sayılır
      const h = await this.state.storage.list({ prefix: "kv:pelin:", limit: 200, ...(son ? { startAfter: son } : {}) });
      for (const [ad, k] of h) {
        const anahtar = ad.slice(3), grup = anahtar.split(":").slice(0, 2).join(":");
        kayit++; gruplar[grup] = (gruplar[grup] || 0) + 1; son = ad;
        if (ESKI_OKUNUR.includes(anahtar)) degerler[anahtar] = String(k && k.v != null ? k.v : "").slice(0, 20000);
      }
      if (h.size < 200) break;
    }
    return Response.json({ kayit, gruplar, degerler });
  }
}
const eskiBeyin = async (env) => (await env.PELIN.get(env.PELIN.idFromName("pelin"), { locationHint: "enam" }).fetch("https://pelin/eski-ozet")).json();

export default {
  async fetch() { return new Response("kapalı", { status: 404 }); },
  async scheduled(olay, env) { await pelinZamanli(env, undefined, { eskiBeyin: env.PELIN ? () => eskiBeyin(env) : null, uretim: pelinIsleri }); },
};
