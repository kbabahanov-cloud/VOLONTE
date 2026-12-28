// BÜTÇE (kural 74, 122) — Venom ve Kemal AYNI hesabı okur; yapay zekâ çağrısından ÖNCE buraya bakılır.
//  • Aylık sınır bot bot kitaptan (kural 74). Günlük toplam tavan kitaptan (kural 122: 3 $).
//  • BU GECE (Patron, 28 Aralık gece — tek gecelik, kendiliğinden biter): tavan o gecenin harcaması için tavanUsd (6 $);
//    gece yarısından sonraki harcama gecenin başladığı güne yazılır, ertesi günün 3 $'ına karışmaz (kanal-yazi.js hesapAni).
//  • Patron günlük tavanda "Bugün devam et" dediyse (Venom'un kaydı: gunDur) o gün için tavan beklemez.
//  • Yapay zekâ hesabının bakiyesi bittiyse (Anthropic 402 / "credit balance") kayıt düşülür; Venom Patron'a yazar.
import { ACIK_BOTLAR } from "./yeni-duzen.js";
import { botSiniri, gunlukToplamSinir } from "./kitap.js";
import { botAyHarcanan, gunlukHarcanan } from "./harcama.js";
import { geceModu, hesapAni, istGun } from "./kanal-yazi.js";

const kvJson = async (env, k) => { try { return await env.KAYIT.get(k, "json"); } catch { return null; } };
// Dönüş: { gece, hesap (harcamanın yazılacağı an), gun, botlar: { bot: { ay, gun, sinir } }, gunToplam, tavan, geceHarcanan }
export async function butceDurumu(env, simdi, kitapMetin, kanalAyar = undefined) {
  const ayar = kanalAyar === undefined ? await kvJson(env, "duzen:kanal") : kanalAyar;
  const gece = geceModu(ayar, simdi), hesap = hesapAni(simdi, gece), botlar = {};
  let gunToplam = 0;
  for (const b of ACIK_BOTLAR) {
    const ay = await botAyHarcanan(env, b, hesap), gun = await gunlukHarcanan(env, b, hesap), sinir = (await botSiniri(env, b, simdi)).ay;
    botlar[b] = { ay, gun, sinir }; gunToplam += gun;
  }
  const kitapTavan = gunlukToplamSinir(kitapMetin);
  return { gece, hesap, gun: istGun(hesap), botlar, gunToplam, tavan: gece && gece.tavanUsd ? gece.tavanUsd + gece.bazUsd : kitapTavan, geceHarcanan: gece ? Math.max(0, gunToplam - gece.bazUsd) : null };
}
// Bu bot şimdi yapay zekâ çağırabilir mi: { ok: true, b } ya da { ok: false, sebep: "ay" | "gun", neden, b }. gunDur: Venom'un "bugün devam" kaydı.
export function butceIzni(b, bot, gunDur = null) {
  const x = b.botlar[bot] || { ay: 0, sinir: 0 };
  if (x.sinir && x.ay >= x.sinir) return { ok: false, sebep: "ay", neden: `${bot} bu ayın bütçesini doldurdu (kural 74)`, b };
  if (b.tavan != null && b.gunToplam >= b.tavan && !(gunDur && gunDur.gun === b.gun && gunDur.izin)) return { ok: false, sebep: "gun", neden: b.gece ? "bu gecenin harcama tavanı doldu" : "günlük harcama tavanı doldu (kural 122)", b };
  return { ok: true, b };
}
// Yapay zekâ hesabının bakiyesi: çağrı "bakiye yok" diye reddedilirse kayıt düşülür (Venom okur, Patron'a yazar).
export const bakiyeHatasi = (e) => Boolean(e && (e.status === 402 || /credit balance|billing/i.test(String((e && e.message) || ""))));
export async function bakiyeKaydi(env, bot, simdi) { try { await env.KAYIT.put("duzen:apiBakiye", JSON.stringify({ bot, zaman: simdi }), { expirationTtl: 3 * 86400 }); } catch { /* kayıt yazılamazsa iş durmaz */ } }
