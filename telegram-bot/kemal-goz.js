// KEMAL'İN GÖZÜ (Patron, 28 Aralık 2026 gece — kural 117): fotoğraf okuyan beyin, Venom ile aynı model (Opus 5.5).
// Fotoğraftan SADECE şunu çıkarır: parça (ceket takım, elbise…), renkler ve her dilde (EN / FR / RU) renk uyumunu anlatan tek kısa cümle.
// Kod ve beden buradan GEÇMEZ: onlar Kamil'in yazısından, yapay zekâsız okunur (kanal-yazi.js). Kumaş, fiyat, abartı, marka yazılmaz;
// yazılırsa denetim (kanalLint) cümleyi düşürür ve kısa kalıp kullanılır. Emin değilse uydurmaz: "emin: false" der, Kemal grupta Kamil'e sorar.
// Aynı fotoğraf iki kez okutulmaz: sonuç fotoğrafın kimliğiyle saklanır (kemal-yeni.js).
import { claudeIstemci } from "./ai-istemci.js";
import { harcamaEkle, maliyetUsd } from "./harcama.js";
import { CUMLE_EN_FAZLA } from "./kanal-yazi.js";

export const GOZ_MODEL = "claude-opus-5-5";
export const GOZ_SISTEM = `You write short captions for VOLONTE ROSE, a wholesale women's fashion house in Istanbul. You are given ONE product photo. Look at the outfit shown and answer with ONLY a JSON object, no other text, in exactly this shape:
{"emin": true, "neden": "", "parca": {"en": "", "fr": "", "ru": ""}, "renkler": [{"en": "", "fr": "", "ru": ""}], "cumle": {"en": "", "fr": "", "ru": ""}}

Fields:
- parca: the garment type as a short lowercase noun phrase (for example "blazer set", "midi dress", "three-piece suit", "trouser suit").
- renkler: the main colours of the outfit, 1 to 3, most dominant first, plain lowercase colour names.
- cumle: ONE sentence per language, at most 110 characters each, the same meaning in English, French and Russian. Name the garment and describe how its colours work together. Tone: refined, calm, understated luxury.

Hard rules:
- NEVER name a fabric or material (no cotton, silk, satin, linen, wool, tweed, lace, knit, leather, denim, velvet, chiffon, "fabric", "material" or their French / Russian equivalents). A photo cannot prove the fabric.
- Never mention price, discount, stock, sizes, model code, any brand name, links, hashtags or emojis.
- No exaggeration and no superlatives (no "best", "perfect", "must-have", "exclusive", "guarantee", "unique"). No words in ALL CAPS. No exclamation marks.
- Describe only what is clearly visible. Do not guess.
- If the team gives colours in the message, use exactly those colours in renkler and in the sentences.
- If the photo does not clearly show one outfit (no garment, blurred, several different outfits, colour cannot be told), answer {"emin": false, "neden": "<one short Turkish sentence: what is unclear>"} and nothing else.`;

const temiz = (x) => String(x == null ? "" : x).replace(/\s+/g, " ").trim();
const ucDil = (o) => (o && typeof o === "object" ? { en: temiz(o.en), fr: temiz(o.fr), ru: temiz(o.ru) } : { en: "", fr: "", ru: "" });
const dolu = (o) => Boolean(o.en && o.fr && o.ru);
// Beynin cevabını çözer. Dönüş: { ok: true, emin: true, parca, renkler, cumle } | { ok: true, emin: false, neden } | { ok: false, neden }
export function gozCevabiCoz(metin) {
  const s = String(metin || ""), a = s.indexOf("{"), b = s.lastIndexOf("}");
  if (a < 0 || b <= a) return { ok: false, neden: "cevapta kayıt yok" };
  let j;
  try { j = JSON.parse(s.slice(a, b + 1)); } catch { return { ok: false, neden: "cevap çözülemedi" }; }
  if (!j || typeof j !== "object") return { ok: false, neden: "cevap çözülemedi" };
  if (j.emin === false) return { ok: true, emin: false, neden: temiz(j.neden).slice(0, 160) || "fotoğraf net değil" };
  const parca = ucDil(j.parca), cumle = ucDil(j.cumle);
  const renkler = (Array.isArray(j.renkler) ? j.renkler : []).map(ucDil).filter(dolu).slice(0, 3);
  if (!dolu(cumle)) return { ok: false, neden: "cümle eksik" };
  if ([cumle.en, cumle.fr, cumle.ru].some((x) => x.length > CUMLE_EN_FAZLA)) return { ok: false, neden: "cümle çok uzun" };
  return { ok: true, emin: true, parca, renkler, cumle };
}
const b64 = (bayt) => { const u = new Uint8Array(bayt); let s = ""; for (let i = 0; i < u.length; i += 0x8000) s += String.fromCharCode.apply(null, u.subarray(i, i + 0x8000)); return btoa(s); };

// Fotoğrafı beyne okutur. hesap: harcamanın yazılacağı an (butce.js). Dönüş: gozCevabiCoz sonucu + { usd }. Teknik hata fırlatılır.
export async function fotoOku(env, { bayt, renkYazisi = "", hesap }) {
  const client = claudeIstemci(env, { maxRetries: 1, timeout: 45_000 });
  if (!client) throw new Error("yapay zekâ anahtarı bağlı değil");
  const r = await client.messages.create({
    model: GOZ_MODEL, max_tokens: 4000, system: GOZ_SISTEM, output_config: { effort: "low" },
    messages: [{ role: "user", content: [
      { type: "image", source: { type: "base64", media_type: "image/jpeg", data: b64(bayt) } },
      { type: "text", text: renkYazisi ? `Colours written by the team (use exactly these): ${renkYazisi}` : "The team gave no colours." },
    ] }],
  });
  const usd = maliyetUsd(GOZ_MODEL, r.usage);
  await harcamaEkle(env, GOZ_MODEL, r.usage, hesap).catch(() => null);
  const yazi = (Array.isArray(r.content) ? r.content : []).filter((x) => x.type === "text").map((x) => x.text).join("\n");
  if (r.stop_reason === "refusal") return { ok: false, neden: "beyin cevap vermedi", usd };
  return { ...gozCevabiCoz(yazi), usd };
}
