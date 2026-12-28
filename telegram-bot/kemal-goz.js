// KEMAL'İN GÖZÜ (Patron, 28 Aralık 2026 gece — kural 117, yeni paylaşım tasarımı): fotoğraf okuyan beyin, Venom ile aynı model (Opus 5.5).
// Modelin fotoğraflarını BİR kez okur ve şunları çıkarır:
//  • ilk       : modeli boydan ve en net gösteren kare (albümde ilk sıraya gelir; fotoğrafa dokunulmaz, sadece sıra)
//  • parca     : parça adı (İngilizce, "Jumpsuit & Blazer")      • renkler : ana renkler (EN + FR)      • detay : en dikkat çeken detay (iç not)
//  • secenekler: ÜÇ vurucu cümle seçeneği (her biri EN + FR, dil başına tek satır, en fazla 8 kelime) ve secim: en güçlüsü
// Vurucu cümle kıyafeti tarif etmez; giyen kadının nasıl hissedeceğini söyler; renge ya da en dikkat çeken detaya dayanır.
// Kod ve beden buradan GEÇMEZ: onlar Kamil'in yazısından, yapay zekâsız okunur (kanal-yazi.js). Kumaş, fiyat, abartı, marka yazılmaz;
// yazılırsa denetim o seçeneği düşürür. Emin değilse uydurmaz: "emin: false" der, Kemal grupta Kamil'e sorar.
// "Yeni yazı" (onay kartındaki düğme): cumleYaz — fotoğraf YENİDEN OKUTULMAZ; kayıttaki parça, renk ve detaydan başka cümle yazılır.
import { claudeIstemci } from "./ai-istemci.js";
import { harcamaEkle, maliyetUsd } from "./harcama.js";
import { cumleSorunu, parcaSorunu } from "./kanal-yazi.js";

export const GOZ_MODEL = "claude-opus-5-5";
const CUMLE_KURALI = `How to write a hook:
- Do not describe the garment. Say how the woman wearing it will feel, or what happens when she walks in. Build it on the colour or on the most eye-catching detail.
- Short, confident, memorable — the level of a luxury house campaign line. Example of the level expected: "All white. All eyes on you." / "Tout en blanc. Tous les regards sur vous."
- ONE line per language, at most 8 words per line.
- The French line is natural, chic French written for a French reader — never a word-for-word translation of the English.
- The three options must differ from each other in idea and in structure.
- Never reuse a sentence or a sentence pattern from the recent hooks listed in the message.
- Never use tired or lifeless words: elegant, elegance, timeless, chic, stylish, classy, sophisticated, stunning, gorgeous, perfect, effortless, must-have, "soft depth", "calm tone", or their French equivalents (élégant, élégance, intemporel, sophistiqué, parfait).

Hard rules:
- NEVER name a fabric or material (no cotton, silk, satin, linen, wool, tweed, lace, knit, leather, denim, velvet, chiffon or their French equivalents). A photo cannot prove the fabric.
- No price, discount, "cheapest", "guarantee", stock, sizes, numbers, model code, brand names, links, hashtags, emojis, exclamation marks or words in ALL CAPS.`;

export const GOZ_SISTEM = `You write the one-line hook for a post of VOLONTE ROSE, a wholesale women's fashion house in Laleli, Istanbul (slogan: "Live your life"). You receive the photos of ONE model (one outfit), numbered "Photo 1", "Photo 2" … in the order given. Answer with ONLY a JSON object, no other text, in exactly this shape:
{"emin": true, "neden": "", "ilk": 1, "parca": "", "renkler": [{"en": "", "fr": ""}], "detay": "", "secenekler": [{"en": "", "fr": ""}, {"en": "", "fr": ""}, {"en": "", "fr": ""}], "secim": 1}

Fields:
- ilk: the number of the photo that shows the whole outfit most clearly — full length (head to toe when a photo has it), sharp, facing the camera. Close-ups, crops and back views are never first.
- parca: the piece name in English, Title Case, at most 4 words; join two pieces with "&" (examples: "Jumpsuit & Blazer", "Midi Dress", "Three-Piece Suit", "Blazer & Trousers").
- renkler: the main colours of the outfit, 1 to 3, most dominant first, plain lowercase colour names in English and in French (example: {"en": "white", "fr": "blanc"}).
- detay: the single most eye-catching visible detail in a few English words (for example "gold buttons", "wide-leg trousers", "cape sleeves"). Internal note, never published.
- secenekler: THREE different hook options, each with one English line ("en") and one French line ("fr").
- secim: the number (1, 2 or 3) of the strongest option.

${CUMLE_KURALI}
- Describe only what is clearly visible. Never guess.
- If the team gives colours in the message, use exactly those colours in renkler.
- If the photos do not clearly show one outfit (no garment, blurred, several different outfits, colour cannot be told), answer {"emin": false, "neden": "<one short Turkish sentence: what is unclear>"} and nothing else.`;

export const CUMLE_SISTEM = `You write the one-line hook for a post of VOLONTE ROSE, a wholesale women's fashion house in Laleli, Istanbul (slogan: "Live your life"). You do not see the photo; you get the facts of ONE model: piece, colours and its most eye-catching detail. An earlier hook for this model was turned down, so write something clearly different. Answer with ONLY a JSON object, no other text, in exactly this shape:
{"secenekler": [{"en": "", "fr": ""}, {"en": "", "fr": ""}, {"en": "", "fr": ""}], "secim": 1}

Fields:
- secenekler: THREE different hook options, each with one English line ("en") and one French line ("fr").
- secim: the number (1, 2 or 3) of the strongest option.

${CUMLE_KURALI}
- Use only the facts given. Never invent a detail.`;

const temiz = (x) => String(x == null ? "" : x).replace(/\s+/g, " ").trim();
const ikiDil = (o) => (o && typeof o === "object" ? { en: temiz(o.en), fr: temiz(o.fr) } : { en: "", fr: "" });
const RENK_ADI = /^[\p{L}][\p{L}' -]{1,29}$/u;
function kayitAl(metin) {
  const s = String(metin || ""), a = s.indexOf("{"), b = s.lastIndexOf("}");
  if (a < 0 || b <= a) return null;
  try { const j = JSON.parse(s.slice(a, b + 1)); return j && typeof j === "object" ? j : null; } catch { return null; }
}
const secenekAl = (j) => ({
  secenekler: (Array.isArray(j.secenekler) ? j.secenekler : []).map(ikiDil).filter((c) => c.en && c.fr).slice(0, 3),
  secim: Math.max(1, Math.min(3, Math.round(Number(j.secim)) || 1)),
});
// Beynin cevabını çözer (n: okutulan kare sayısı).
// Dönüş: { ok: true, emin: true, ilk, parca, renkler, detay, secenekler, secim } | { ok: true, emin: false, neden } | { ok: false, neden }
export function gozCevabiCoz(metin, n = 1) {
  const j = kayitAl(metin);
  if (!j) return { ok: false, neden: "cevap çözülemedi" };
  if (j.emin === false) return { ok: true, emin: false, neden: temiz(j.neden).slice(0, 160) || "fotoğraf net değil" };
  const s = secenekAl(j);
  if (!s.secenekler.length) return { ok: false, neden: "cümle seçeneği yok" };
  const ilk = Math.round(Number(j.ilk)), parca = temiz(j.parca);
  const renkler = (Array.isArray(j.renkler) ? j.renkler : []).map((r) => { const x = ikiDil(r); return { en: x.en.toLocaleLowerCase("en"), fr: x.fr.toLocaleLowerCase("fr") }; }).filter((r) => RENK_ADI.test(r.en) && RENK_ADI.test(r.fr)).slice(0, 3);
  return { ok: true, emin: true, ilk: ilk >= 1 && ilk <= n ? ilk : 1, parca: parcaSorunu(parca) ? "" : parca, renkler, detay: temiz(j.detay).slice(0, 80), ...s };
}
export function cumleCevabiCoz(metin) {
  const j = kayitAl(metin);
  if (!j) return { ok: false, neden: "cevap çözülemedi" };
  const s = secenekAl(j);
  return s.secenekler.length ? { ok: true, ...s } : { ok: false, neden: "cümle seçeneği yok" };
}
// Üç seçenekten kurala uyan en güçlüsü: önce beynin seçtiği, uymuyorsa sıradaki. onceki: tekrar edilmeyecek cümleler [{ en, fr }].
// Dönüş: { cumle: { en, fr } | null, dusen: [uymayan seçeneklerin sebepleri] }
export function cumleSec(secenekler, secim, onceki = []) {
  const l = secenekler || [], i0 = Math.max(0, Math.min(l.length - 1, (Number(secim) || 1) - 1)), dusen = [];
  for (const i of [i0, ...l.map((_, i) => i).filter((i) => i !== i0)]) {
    const s = cumleSorunu(l[i], onceki);
    if (!s) return { cumle: { en: l[i].en, fr: l[i].fr }, dusen };
    dusen.push(s);
  }
  return { cumle: null, dusen };
}
const b64 = (bayt) => { const u = new Uint8Array(bayt); let s = ""; for (let i = 0; i < u.length; i += 0x8000) s += String.fromCharCode.apply(null, u.subarray(i, i + 0x8000)); return btoa(s); };
const oncekiYazisi = (onceki) => ((onceki || []).length ? `Recent hooks (never reuse these sentences or their patterns):\n${onceki.slice(-30).map((o) => `- ${o.en} / ${o.fr}`).join("\n")}` : "No recent hooks yet.");
async function sor(env, { sistem, icerik, hesap }) {
  const client = claudeIstemci(env, { maxRetries: 1, timeout: 60_000 });
  if (!client) throw new Error("yapay zekâ anahtarı bağlı değil");
  const r = await client.messages.create({ model: GOZ_MODEL, max_tokens: 4000, system: sistem, output_config: { effort: "low" }, messages: [{ role: "user", content: icerik }] });
  const usd = maliyetUsd(GOZ_MODEL, r.usage);
  await harcamaEkle(env, GOZ_MODEL, r.usage, hesap).catch(() => null);
  const yazi = (Array.isArray(r.content) ? r.content : []).filter((x) => x.type === "text").map((x) => x.text).join("\n");
  return { yazi, usd, ret: r.stop_reason === "refusal" };
}

// Modelin karelerini beyne okutur. kareler: [ArrayBuffer] (gruba atıldığı sırayla). hesap: harcamanın yazılacağı an (butce.js).
// Dönüş: gozCevabiCoz sonucu + { usd }. Teknik hata fırlatılır.
export async function fotoOku(env, { kareler, renkYazisi = "", onceki = [], hesap }) {
  const icerik = [];
  kareler.forEach((bayt, i) => { icerik.push({ type: "text", text: `Photo ${i + 1}:` }, { type: "image", source: { type: "base64", media_type: "image/jpeg", data: b64(bayt) } }); });
  icerik.push({ type: "text", text: `${renkYazisi ? `Colours written by the team (use exactly these): ${renkYazisi}` : "The team gave no colours."}\n\n${oncekiYazisi(onceki)}` });
  const r = await sor(env, { sistem: GOZ_SISTEM, icerik, hesap });
  if (r.ret) return { ok: false, neden: "beyin cevap vermedi", usd: r.usd };
  return { ...gozCevabiCoz(r.yazi, kareler.length), usd: r.usd };
}
// "Yeni yazı": fotoğraf okutulmadan başka cümle. eski: bu modelin daha önce yazılmış cümleleri [{ en, fr }] (aynısı ve benzeri yazılmaz).
// Dönüş: cumleCevabiCoz sonucu + { usd }. Teknik hata fırlatılır.
export async function cumleYaz(env, { parca = "", renkler = [], detay = "", eski = [], onceki = [], hesap }) {
  const metin = [
    `Piece: ${parca || "not known"}`,
    `Colours: ${renkler.length ? renkler.map((r) => `${r.en} / ${r.fr}`).join(", ") : "not known"}`,
    `Most eye-catching detail: ${detay || "not known"}`,
    (eski || []).length ? `Hooks already turned down for this model (write something clearly different):\n${eski.map((o) => `- ${o.en} / ${o.fr}`).join("\n")}` : "",
    oncekiYazisi(onceki),
  ].filter(Boolean).join("\n\n");
  const r = await sor(env, { sistem: CUMLE_SISTEM, icerik: [{ type: "text", text: metin }], hesap });
  if (r.ret) return { ok: false, neden: "beyin cevap vermedi", usd: r.usd };
  return { ...cumleCevabiCoz(r.yazi), usd: r.usd };
}
